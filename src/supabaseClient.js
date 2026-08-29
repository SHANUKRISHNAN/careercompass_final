-- ════════════════════════════════════════════════════════════════════════
-- CareerCompass — Supabase schema for Student/Parent accounts + linking
-- Run this once in your Supabase project's SQL Editor (Dashboard → SQL Editor).
-- ════════════════════════════════════════════════════════════════════════

-- 1. PROFILES — one row per auth.users, holds role + display name + family code
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('student','parent','teacher','school','institution','company')),
  display_name text,
  family_code text unique,          -- only set for role='student'
  created_at timestamptz default now()
);

alter table profiles enable row level security;

-- A user can always see & edit their own profile.
drop policy if exists "profiles: self read" on profiles;
create policy "profiles: self read" on profiles
  for select using (auth.uid() = id);
drop policy if exists "profiles: self update" on profiles;
create policy "profiles: self update" on profiles
  for update using (auth.uid() = id);
drop policy if exists "profiles: self insert" on profiles;
create policy "profiles: self insert" on profiles
  for insert with check (auth.uid() = id);


-- 2. FAMILY_LINKS — parent ↔ student relationship
create table if not exists family_links (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references profiles(id) on delete cascade,
  student_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz default now(),
  unique(parent_id, student_id)
);

alter table family_links enable row level security;

-- (Added now that family_links exists) A parent can see the (limited) profile of a student they're linked to.
drop policy if exists "profiles: parent reads linked student" on profiles;
create policy "profiles: parent reads linked student" on profiles
  for select using (
    exists (
      select 1 from family_links fl
      where fl.student_id = profiles.id
        and fl.parent_id = auth.uid()
    )
  );

drop policy if exists "family_links: parties can read" on family_links;
create policy "family_links: parties can read" on family_links
  for select using (auth.uid() = parent_id or auth.uid() = student_id);

-- Direct inserts are NOT allowed — linking must go through the
-- link_family_by_code() function below, so a parent can never guess/enumerate
-- other students' rows. No insert policy is created on purpose.


-- 3. RESULTS — assessment results, owned by the student
create table if not exists results (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references profiles(id) on delete cascade,
  type text not null check (type in ('career_basic','course_basic','career_advanced','course_advanced','study_planner')),
  data jsonb not null,
  created_at timestamptz default now(),
  unique(student_id, type)   -- one latest row per result-type per student (upserted)
);

alter table results enable row level security;

drop policy if exists "results: student full access" on results;
create policy "results: student full access" on results
  for all using (auth.uid() = student_id) with check (auth.uid() = student_id);

drop policy if exists "results: linked parent can read" on results;
create policy "results: linked parent can read" on results
  for select using (
    exists (
      select 1 from family_links fl
      where fl.student_id = results.student_id
        and fl.parent_id = auth.uid()
    )
  );


-- 4. link_family_by_code() — the ONLY way a parent can create a family_links row.
-- Runs as SECURITY DEFINER so it can look up the student by code without the
-- parent needing broad SELECT access to every profile's family_code.
create or replace function link_family_by_code(code text)
returns table(student_id uuid, student_name text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_student_id uuid;
  v_display_name text;
begin
  select id, display_name into v_student_id, v_display_name
  from profiles
  where family_code = code and role = 'student';

  if v_student_id is null then
    raise exception 'Invalid family code';
  end if;

  insert into family_links(parent_id, student_id)
  values (auth.uid(), v_student_id)
  on conflict (parent_id, student_id) do nothing;

  return query select v_student_id, v_display_name;
end;
$$;

-- Only logged-in users may call this function.
revoke all on function link_family_by_code(text) from public;
grant execute on function link_family_by_code(text) to authenticated;


-- ════════════════════════════════════════════════════════════════════════
-- TEACHER PORTAL — classes, rosters, class-scoped access to student results
-- ════════════════════════════════════════════════════════════════════════

-- 5. CLASSES — created by a teacher, students join via class_code
create table if not exists classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references profiles(id) on delete cascade,
  name text not null,
  class_code text unique not null,
  created_at timestamptz default now()
);

alter table classes enable row level security;

drop policy if exists "classes: teacher full access" on classes;
create policy "classes: teacher full access" on classes
  for all using (auth.uid() = teacher_id) with check (auth.uid() = teacher_id);


-- 6. CLASS_STUDENTS — roster membership
create table if not exists class_students (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references classes(id) on delete cascade,
  student_id uuid not null references profiles(id) on delete cascade,
  joined_at timestamptz default now(),
  unique(class_id, student_id)
);

alter table class_students enable row level security;

-- (Added now that class_students exists) A student can read the classes they're a member of.
-- Uses SECURITY DEFINER helpers (not direct queries) to avoid infinite
-- recursion — this policy and the one below it would otherwise each need
-- to evaluate the other table's RLS policy to answer their own check.
create or replace function public.is_student_of_class(p_class_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists(
    select 1 from class_students cs
    where cs.class_id = p_class_id and cs.student_id = auth.uid()
  );
$$;

create or replace function public.is_teacher_of_class(p_class_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists(
    select 1 from classes c
    where c.id = p_class_id and c.teacher_id = auth.uid()
  );
$$;

drop policy if exists "classes: member students can read" on classes;
create policy "classes: member students can read" on classes
  for select using ( public.is_student_of_class(classes.id) );

drop policy if exists "class_students: teacher can read own roster" on class_students;
create policy "class_students: teacher can read own roster" on class_students
  for select using ( public.is_teacher_of_class(class_students.class_id) );

drop policy if exists "class_students: student can read own membership" on class_students;
create policy "class_students: student can read own membership" on class_students
  for select using (auth.uid() = student_id);

-- Direct inserts are NOT allowed — joining must go through join_class_by_code()
-- below, so a student can never guess/enumerate other classes' codes.


-- 7. join_class_by_code() — the ONLY way a student can join a class.
create or replace function join_class_by_code(code text)
returns table(class_id uuid, class_name text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_class_id uuid;
  v_class_name text;
begin
  select id, name into v_class_id, v_class_name
  from classes
  where class_code = code;

  if v_class_id is null then
    raise exception 'Invalid class code';
  end if;

  insert into class_students(class_id, student_id)
  values (v_class_id, auth.uid())
  on conflict (class_id, student_id) do nothing;

  return query select v_class_id, v_class_name;
end;
$$;

revoke all on function join_class_by_code(text) from public;
grant execute on function join_class_by_code(text) to authenticated;


-- 8. Extra policies so a TEACHER can read their students' names & results
drop policy if exists "profiles: teacher reads roster students" on profiles;
create policy "profiles: teacher reads roster students" on profiles
  for select using (
    exists (
      select 1 from class_students cs
      join classes c on c.id = cs.class_id
      where cs.student_id = profiles.id and c.teacher_id = auth.uid()
    )
  );

drop policy if exists "results: teacher reads roster students' results" on results;
create policy "results: teacher reads roster students' results" on results
  for select using (
    exists (
      select 1 from class_students cs
      join classes c on c.id = cs.class_id
      where cs.student_id = results.student_id and c.teacher_id = auth.uid()
    )
  );


-- ════════════════════════════════════════════════════════════════════════
-- SCHOOL / COLLEGE PORTAL — schools, teacher affiliation, school-wide rollup
-- ════════════════════════════════════════════════════════════════════════

-- 9. SCHOOLS — created by a school-admin account, teachers join via school_code
create table if not exists schools (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references profiles(id) on delete cascade,
  name text not null,
  school_code text unique not null,
  created_at timestamptz default now()
);

alter table schools enable row level security;

drop policy if exists "schools: admin full access" on schools;
create policy "schools: admin full access" on schools
  for all using (auth.uid() = admin_id) with check (auth.uid() = admin_id);


-- 10. SCHOOL_TEACHERS — teacher affiliation with a school
create table if not exists school_teachers (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references schools(id) on delete cascade,
  teacher_id uuid not null references profiles(id) on delete cascade,
  joined_at timestamptz default now(),
  unique(school_id, teacher_id)
);

alter table school_teachers enable row level security;

-- (Now that school_teachers exists) A teacher can read the school(s) they belong to.
-- Uses a SECURITY DEFINER helper (not a direct query) to avoid infinite
-- recursion — this policy and the one below it would otherwise each need
-- to evaluate the other table's RLS policy to answer their own check.
create or replace function public.is_teacher_of_school(p_school_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists(
    select 1 from school_teachers st
    where st.school_id = p_school_id and st.teacher_id = auth.uid()
  );
$$;

create or replace function public.is_admin_of_school(p_school_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists(
    select 1 from schools s
    where s.id = p_school_id and s.admin_id = auth.uid()
  );
$$;

drop policy if exists "schools: member teachers can read" on schools;
create policy "schools: member teachers can read" on schools
  for select using ( public.is_teacher_of_school(schools.id) );

drop policy if exists "school_teachers: admin can read own roster" on school_teachers;
create policy "school_teachers: admin can read own roster" on school_teachers
  for select using ( public.is_admin_of_school(school_teachers.school_id) );

drop policy if exists "school_teachers: teacher can read own membership" on school_teachers;
create policy "school_teachers: teacher can read own membership" on school_teachers
  for select using (auth.uid() = teacher_id);

-- Direct inserts are NOT allowed — joining must go through join_school_by_code()
-- below, so a teacher can never guess/enumerate other schools' codes.


-- 11. join_school_by_code() — the ONLY way a teacher can affiliate with a school.
create or replace function join_school_by_code(code text)
returns table(school_id uuid, school_name text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_school_id uuid;
  v_school_name text;
begin
  select id, name into v_school_id, v_school_name
  from schools
  where school_code = code;

  if v_school_id is null then
    raise exception 'Invalid school code';
  end if;

  insert into school_teachers(school_id, teacher_id)
  values (v_school_id, auth.uid())
  on conflict (school_id, teacher_id) do nothing;

  return query select v_school_id, v_school_name;
end;
$$;

revoke all on function join_school_by_code(text) from public;
grant execute on function join_school_by_code(text) to authenticated;


-- 12. Extra policies so a SCHOOL ADMIN can read their teachers' classes,
--     rosters, student profiles, and results — chained through school_teachers.
drop policy if exists "profiles: school admin reads member teachers" on profiles;
create policy "profiles: school admin reads member teachers" on profiles
  for select using (
    exists (
      select 1 from school_teachers st
      join schools s on s.id = st.school_id
      where st.teacher_id = profiles.id and s.admin_id = auth.uid()
    )
  );

drop policy if exists "classes: school admin reads member teachers' classes" on classes;
create policy "classes: school admin reads member teachers' classes" on classes
  for select using (
    exists (
      select 1 from school_teachers st
      join schools s on s.id = st.school_id
      where st.teacher_id = classes.teacher_id and s.admin_id = auth.uid()
    )
  );

drop policy if exists "class_students: school admin reads rosters" on class_students;
create policy "class_students: school admin reads rosters" on class_students
  for select using (
    exists (
      select 1 from classes c
      join school_teachers st on st.teacher_id = c.teacher_id
      join schools s on s.id = st.school_id
      where c.id = class_students.class_id and s.admin_id = auth.uid()
    )
  );

drop policy if exists "profiles: school admin reads roster students" on profiles;
create policy "profiles: school admin reads roster students" on profiles
  for select using (
    exists (
      select 1 from class_students cs
      join classes c on c.id = cs.class_id
      join school_teachers st on st.teacher_id = c.teacher_id
      join schools s on s.id = st.school_id
      where cs.student_id = profiles.id and s.admin_id = auth.uid()
    )
  );

drop policy if exists "results: school admin reads roster students' results" on results;
create policy "results: school admin reads roster students' results" on results
  for select using (
    exists (
      select 1 from class_students cs
      join classes c on c.id = cs.class_id
      join school_teachers st on st.teacher_id = c.teacher_id
      join schools s on s.id = st.school_id
      where cs.student_id = results.student_id and s.admin_id = auth.uid()
    )
  );


-- ════════════════════════════════════════════════════════════════════════
-- INSTITUTION PORTAL — outreach/admissions partner, aggregate-only insights
-- Institutions never see individual students. They only get anonymized
-- counts (e.g. "how many students match each career category") via
-- SECURITY DEFINER functions that bypass row-level detail entirely.
-- ════════════════════════════════════════════════════════════════════════

-- 13. INSTITUTIONS — one profile per institution-admin account
create table if not exists institutions (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references profiles(id) on delete cascade,
  org_name text not null,
  sector text,
  description text,
  created_at timestamptz default now()
);

alter table institutions enable row level security;

drop policy if exists "institutions: admin full access" on institutions;
create policy "institutions: admin full access" on institutions
  for all using (auth.uid() = admin_id) with check (auth.uid() = admin_id);


-- 14. get_platform_stats() — total students & completed assessments, no PII.
create or replace function get_platform_stats()
returns table(total_students bigint, total_assessments bigint)
language sql
security definer
set search_path = public
as $$
  select
    (select count(*) from profiles where role = 'student') as total_students,
    (select count(*) from results where type = 'career_basic') as total_assessments;
$$;

revoke all on function get_platform_stats() from public;
grant execute on function get_platform_stats() to authenticated;


-- 15. get_category_insights() — student count per top-matched career category.
-- Only ever returns (category, count) pairs — never a student_id or name.
create or replace function get_category_insights()
returns table(category text, student_count bigint)
language sql
security definer
set search_path = public
as $$
  select
    (data->'top'->0->>'Category') as category,
    count(distinct student_id) as student_count
  from results
  where type = 'career_basic'
    and data->'top'->0->>'Category' is not null
  group by category
  order by student_count desc;
$$;

revoke all on function get_category_insights() from public;
grant execute on function get_category_insights() to authenticated;


-- ════════════════════════════════════════════════════════════════════════
-- COMPANY PORTAL — post opportunities; see only students who opt in
-- Unlike Institution (pure aggregate), a Company can see a student's name
-- and results ONLY after that specific student voluntarily expresses
-- interest in one of the company's own postings. No blanket visibility.
-- ════════════════════════════════════════════════════════════════════════

-- 16. COMPANIES — one profile per company-admin account
create table if not exists companies (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references profiles(id) on delete cascade,
  org_name text not null,
  industry text,
  description text,
  created_at timestamptz default now()
);

alter table companies enable row level security;

drop policy if exists "companies: admin full access" on companies;
create policy "companies: admin full access" on companies
  for all using (auth.uid() = admin_id) with check (auth.uid() = admin_id);

drop policy if exists "companies: any authenticated can read" on companies;
create policy "companies: any authenticated can read" on companies
  for select using (auth.role() = 'authenticated');


-- 17. OPPORTUNITIES — internship/entry-level postings, publicly browsable
create table if not exists opportunities (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  title text not null,
  description text,
  skills_needed text,
  created_at timestamptz default now()
);

alter table opportunities enable row level security;

drop policy if exists "opportunities: company admin full access" on opportunities;
create policy "opportunities: company admin full access" on opportunities
  for all using (
    exists (select 1 from companies c where c.id = opportunities.company_id and c.admin_id = auth.uid())
  ) with check (
    exists (select 1 from companies c where c.id = opportunities.company_id and c.admin_id = auth.uid())
  );

drop policy if exists "opportunities: any authenticated can read" on opportunities;
create policy "opportunities: any authenticated can read" on opportunities
  for select using (auth.role() = 'authenticated');


-- 18. OPPORTUNITY_INTERESTS — a student's own, explicit opt-in
create table if not exists opportunity_interests (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references opportunities(id) on delete cascade,
  student_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz default now(),
  unique(opportunity_id, student_id)
);

alter table opportunity_interests enable row level security;

drop policy if exists "opportunity_interests: student manages own" on opportunity_interests;
create policy "opportunity_interests: student manages own" on opportunity_interests
  for all using (auth.uid() = student_id) with check (auth.uid() = student_id);

drop policy if exists "opportunity_interests: company reads interest in own postings" on opportunity_interests;
create policy "opportunity_interests: company reads interest in own postings" on opportunity_interests
  for select using (
    exists (
      select 1 from opportunities o
      join companies c on c.id = o.company_id
      where o.id = opportunity_interests.opportunity_id and c.admin_id = auth.uid()
    )
  );


-- 19. Consent-scoped visibility: a company can see the NAME and RESULTS of a
-- student ONLY for students who have expressed interest in one of its own
-- opportunities. No other visibility exists.
drop policy if exists "profiles: company reads interested students" on profiles;
create policy "profiles: company reads interested students" on profiles
  for select using (
    exists (
      select 1 from opportunity_interests oi
      join opportunities o on o.id = oi.opportunity_id
      join companies c on c.id = o.company_id
      where oi.student_id = profiles.id and c.admin_id = auth.uid()
    )
  );

drop policy if exists "results: company reads interested students' results" on results;
create policy "results: company reads interested students' results" on results
  for select using (
    exists (
      select 1 from opportunity_interests oi
      join opportunities o on o.id = oi.opportunity_id
      join companies c on c.id = o.company_id
      where oi.student_id = results.student_id and c.admin_id = auth.uid()
    )
  );


-- ════════════════════════════════════════════════════════════════════════
-- ADMIN-PROVISIONED ACCOUNTS — no public self-signup.
--
-- Accounts are created ONLY by you, manually, in the Supabase Dashboard:
--   Authentication → Users → Add User
--
-- In that form's "User Metadata" field, enter JSON like:
--   {"role": "teacher", "display_name": "Jane Doe"}
--
-- role must be one of: student, parent, teacher, school, institution, company
-- display_name is optional (falls back to the part of their email before @).
--
-- The trigger below fires automatically the moment you create that user and
-- builds their `profiles` row from that metadata — generating a Family Code
-- automatically if role is "student". You never need to touch the profiles
-- table by hand.
--
-- IMPORTANT — this trigger alone does NOT stop public self-signup. You must
-- ALSO go to Authentication → Providers → Email and turn OFF "Allow new
-- users to sign up". Without that, anyone can still call the signup API
-- directly (bypassing the app's UI entirely) since the anon key is public.
--
-- NOTE — some Supabase dashboard versions' "Add User" form has no metadata
-- field at all (just email/password). If that's what you see: create the
-- user first (they'll get a default 'student' profile from this trigger),
-- then run this in the SQL Editor to set their real role:
--
--   update auth.users
--   set raw_user_meta_data = raw_user_meta_data
--     || jsonb_build_object('role', 'teacher', 'display_name', 'Their Name')
--   where email = 'their-email@example.com';
--
-- That UPDATE re-fires this same trigger and corrects their profile.
-- ════════════════════════════════════════════════════════════════════════

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text;
  v_name text;
begin
  v_role := coalesce(new.raw_user_meta_data->>'role', 'student');
  v_name := coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1));

  insert into public.profiles (id, role, display_name, family_code)
  values (
    new.id,
    v_role,
    v_name,
    case when v_role = 'student' then upper(substr(md5(random()::text || new.id::text), 1, 6)) else null end
  )
  on conflict (id) do update set
    role = excluded.role,
    display_name = excluded.display_name,
    family_code = case
      when excluded.role = 'student' and public.profiles.family_code is null
        then upper(substr(md5(random()::text || public.profiles.id::text), 1, 6))
      when excluded.role = 'student'
        then public.profiles.family_code
      else null
    end;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert or update of raw_user_meta_data on auth.users
  for each row execute function public.handle_new_user();
