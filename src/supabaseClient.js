// supabaseClient.js
// Requires: npm install @supabase/supabase-js
// Requires env vars (see .env.example): VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

if (!isSupabaseConfigured) {
  console.warn(
    "[supabaseClient] Missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY. " +
    "The assessment flow and guest mode will still work fine, but Student/Parent/" +
    "Teacher/School/Institution/Company login will not work until these are set " +
    "in a .env file — see .env.example."
  );
}

// createClient() throws SYNCHRONOUSLY if given an empty/invalid URL string —
// and since this file is imported at the very top of App.jsx, that throw
// would crash the entire app before React ever mounts (blank white screen,
// nothing in the DOM, easy to miss unless you check the browser console).
// A syntactically valid placeholder avoids that: the client constructs fine,
// and any actual network calls made against it will just fail gracefully —
// every place in the app that calls supabase already wraps calls in try/catch.
const FALLBACK_URL = "https://placeholder.supabase.co";
const FALLBACK_KEY = "placeholder-anon-key";

export const supabase = createClient(url || FALLBACK_URL, anonKey || FALLBACK_KEY);
