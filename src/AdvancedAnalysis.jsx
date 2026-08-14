// AdvancedAnalysis.jsx — CareerCompass AI v5
// 15 cognitive modules + visual SVG questions + task-based puzzles
// Props: basicCareerScores, basicCourseScores, basicCareerResults, basicCourseResults,
//        CAREER_DATA, ABROAD_DATA, CAT_META, onCareerComplete, onCourseComplete, onNavigate

import { useState, useRef } from "react";


const QBox=({children})=>(
  <div style={{background:`#60a5fa0d`,border:`1px solid #60a5fa44`,borderRadius:"16px",padding:"12px 14px",marginBottom:"9px"}}>
    <div style={{fontSize:"10px",color:"#60a5fa",fontWeight:600,letterSpacing:"1px",textTransform:"uppercase",marginBottom:"6px"}}>Solve this first</div>
    {children}
  </div>
);

const Shape=({type,color,size=34,rotate=0})=>{
  const s=size,cx=s/2,cy=s/2,r=s*0.4;
  const st2={transform:`rotate(${rotate}deg)`,transformOrigin:"center",display:"block"};
  if(type==="circle")return <svg width={s} height={s} style={st2}><circle cx={cx} cy={cy} r={r} fill={color}/></svg>;
  if(type==="square")return <svg width={s} height={s} style={st2}><rect x={s*.1} y={s*.1} width={s*.8} height={s*.8} fill={color}/></svg>;
  if(type==="triangle")return <svg width={s} height={s} style={st2}><polygon points={`${cx},${s*.08} ${s*.92},${s*.92} ${s*.08},${s*.92}`} fill={color}/></svg>;
  if(type==="diamond")return <svg width={s} height={s} style={st2}><polygon points={`${cx},${s*.05} ${s*.95},${cy} ${cx},${s*.95} ${s*.05},${cy}`} fill={color}/></svg>;
  if(type==="star")return <svg width={s} height={s} style={st2}><polygon points={`${cx},${s*.05} ${s*.61},${s*.35} ${s*.95},${s*.35} ${s*.68},${s*.57} ${s*.79},${s*.95} ${cx},${s*.73} ${s*.21},${s*.95} ${s*.32},${s*.57} ${s*.05},${s*.35} ${s*.39},${s*.35}`} fill={color}/></svg>;
  if(type==="arrow")return <svg width={s} height={s} style={st2}><polygon points={`${cx},${s*.05} ${s*.95},${cy} ${s*.7},${cy} ${s*.7},${s*.95} ${s*.3},${s*.95} ${s*.3},${cy} ${s*.05},${cy}`} fill={color}/></svg>;
  if(type==="hexagon")return <svg width={s} height={s} style={st2}><polygon points={`${cx},${s*.05} ${s*.9},${s*.27} ${s*.9},${s*.73} ${cx},${s*.95} ${s*.1},${s*.73} ${s*.1},${s*.27}`} fill={color}/></svg>;
  return <svg width={s} height={s} style={st2}><circle cx={cx} cy={cy} r={r} fill={color}/></svg>;
};

const SeqRow=({items,size=30})=>(
  <div style={{display:"flex",alignItems:"center",gap:"5px",background:"#0f0f17",padding:"8px 12px",borderRadius:"10px",border:`1.5px solid ${"#18182a"}`,flexWrap:"wrap",marginBottom:"8px"}}>
    {items.map((item,i)=>(
      <span key={i} style={{display:"flex",alignItems:"center",gap:"5px"}}>
        {item==="?"
          ?<div style={{width:size,height:size,borderRadius:"5px",border:`2px dashed "#58587a"`,display:"flex",alignItems:"center",justifyContent:"center"}}><span style={{color:"#58587a",fontSize:"13px",fontWeight:700}}>?</span></div>
          :item}
        {i<items.length-1&&<span style={{color:"#58587a",fontSize:"10px"}}>→</span>}
      </span>
    ))}
  </div>
);

// Category names below MUST match CAREER_DATA's actual "Category" field values:
// Agriculture, Arts & Media, Aviation, Business & Finance, Education, Engineering,
// Government, Healthcare, Hospitality, Law, Science, Social Services, Sports, Technology, Trades
const TRAIT_WEIGHTS = {
  cognitive:     {"Technology":1.2,"Science":1.3,"Engineering":1.2,"Healthcare":1.1,"Government":1.1},
  analytical:    {"Technology":1.2,"Business & Finance":1.2,"Engineering":1.2,"Science":1.2},
  spatial:       {"Engineering":1.3,"Aviation":1.3,"Technology":1.1,"Trades":1.2},
  memory:        {"Healthcare":1.2,"Law":1.2,"Education":1.1,"Government":1.1},
  creative:      {"Arts & Media":1.3,"Technology":1.1,"Hospitality":1.1},
  learning:      {"Science":1.2,"Technology":1.1,"Education":1.2,"Healthcare":1.1},
  curiosity:     {"Science":1.3,"Technology":1.2,"Education":1.1},
  drive:         {"Business & Finance":1.2,"Sports":1.2,"Law":1.1,"Government":1.1},
  workstyle:     {"Business & Finance":1.1,"Technology":1.1,"Arts & Media":1.1},
  problemsolving:{"Technology":1.2,"Engineering":1.2,"Science":1.1,"Trades":1.2},
  environment:   {"Government":1.2,"Law":1.2,"Education":1.1,"Healthcare":1.1,"Agriculture":1.1},
  mindset:       {"Science":1.1,"Business & Finance":1.1,"Sports":1.2},
  values:        {"Healthcare":1.2,"Education":1.2,"Social Services":1.3,"Law":1.1},
  skills:        {"Technology":1.2,"Arts & Media":1.1,"Trades":1.2},
  technical:     {"Technology":1.4,"Engineering":1.3,"Aviation":1.2,"Trades":1.2},
};

export const ADV_MODULES = [
  {id:"cognitive_puzzle",title:"Cognitive Puzzles",icon:"⬡",color:"#60a5fa",trait:"cognitive",desc:"Abstract reasoning & logical deduction",
    _allQuestions:[
      {type:"visual",q:"Which colour fills the '?' — each row uses 3 different colours",
        visual:()=><div style={{marginBottom:"9px"}}><div style={{display:"inline-grid",gridTemplateColumns:"repeat(3,34px)",gap:"3px",background:"#0f0f17",padding:"7px",borderRadius:"9px",border:`1.5px solid ${"#18182a"}`}}>
          {["#60a5fa","#fbbf24","#f04060","#fbbf24","#f04060","#60a5fa","#f04060","?","#fbbf24"].map((cell,i)=><div key={i} style={{width:34,height:34,background:cell==="?"?"#0f0f17":cell,borderRadius:"4px",border:cell==="?"?`2px dashed #58587a`:"none",display:"flex",alignItems:"center",justifyContent:"center"}}>{cell==="?"&&<span style={{color:"#58587a",fontSize:"14px",fontWeight:700}}>?</span>}</div>)}
        </div></div>,
        opts:["Gold","Blue","Red","Purple"],ans:2},
      {type:"visual",q:"Arrow rotates 90° clockwise each step. What direction next?",
        visual:()=><SeqRow items={[<Shape type="arrow" color={"#4ade80"} size={30} rotate={0}/>,<Shape type="arrow" color={"#4ade80"} size={30} rotate={90}/>,<Shape type="arrow" color={"#4ade80"} size={30} rotate={180}/>,<Shape type="arrow" color={"#4ade80"} size={30} rotate={270}/>,"?"]}/>,
        opts:["Pointing left","Pointing right","Pointing up","Pointing down"],ans:2},
      {type:"visual",q:"Which is the odd one out?",
        visual:()=><div style={{display:"flex",gap:"12px",marginBottom:"8px",flexWrap:"wrap"}}>
          {[{t:"diamond",label:"A"},{t:"diamond",label:"B"},{t:"square",label:"C"},{t:"diamond",label:"D"}].map(({t,label})=>(
            <div key={label} style={{textAlign:"center"}}><Shape type={t} color={"#c084fc"} size={38}/><div style={{fontSize:"11px",color:"#9898b8",marginTop:"2px"}}>{label}</div></div>
          ))}
        </div>,
        opts:["A","B","C — it is a square","D"],ans:2},
      {type:"text",q:"Number series: 3→7→13→21→31→? (gaps: +4,+6,+8,+10...)",opts:["41","43","45","47"],ans:1},
      {type:"visual",q:"Shapes gain one side each step: triangle→square→pentagon→?",
        visual:()=><SeqRow items={[<Shape type="triangle" color={"#60a5fa"} size={30}/>,<Shape type="square" color={"#60a5fa"} size={30}/>,<Shape type="hexagon" color={"#60a5fa"} size={30} opacity={0.5}/>,"?"]}/>,
        opts:["Circle","Hexagon","Star","Diamond"],ans:1},
      {type:"text",q:"A box has 6 faces. A shape of 3 connected boxes — how many internal shared faces?",opts:["2","4","6","8"],ans:1},
      // ── Very Hard Analytical ──
      {type:"text",q:"In a tournament, every team plays every other team once. 45 games total. How many teams?",opts:["8","9","10","12"],ans:2},
      {type:"text",q:"A snail is at bottom of 20m well. Climbs 5m/day, slips 3m/night. On which day does it escape?",opts:["8th","9th","10th","11th"],ans:2},
      {type:"text",q:"Series: 1, 1, 2, 3, 5, 8, 13, 21, 34, ? (Fibonacci)",opts:["54","55","56","57"],ans:1},
      {type:"text",q:"If you have 3 red, 4 blue, 5 green balls and pick without looking, minimum balls needed to guarantee 2 of same colour?",opts:["2","3","4","5"],ans:2},
      {type:"text",q:"A clock gains 5 min every hour. Set correctly at 9AM. What time does it show at actual 5PM?",opts:["5:36 PM","5:40 PM","6:00 PM","6:20 PM"],ans:1},
      {type:"text",q:"If all Bloops are Razzles and all Razzles are Lazzles, are all Bloops definitely Lazzles?",opts:["Yes","No","Only some","Cannot determine"],ans:0},
      {type:"text",q:"A number when divided by 3 gives remainder 1, by 4 gives remainder 2, by 5 gives remainder 3. Smallest such number?",opts:["22","34","47","58"],ans:2},
      {type:"text",q:"How many squares are in a 4×4 grid (count all sizes)?",opts:["16","20","24","30"],ans:3},
      {type:"text",q:"P, Q, R, S sit around a round table. P is left of Q. R is not next to P. S is right of R. Who sits opposite P?",opts:["Q","R","S","Cannot determine"],ans:1},
      {type:"text",q:"I have two coins totalling ₹6. One is NOT a ₹5 coin. What are the two coins?",opts:["₹5 and ₹1","₹4 and ₹2","₹3 and ₹3","₹2 and ₹4"],ans:0},
      {type:"text",q:"Five friends ran a race. Amit finished before Bala but after Chitra. Deepa finished last. Who finished first?",opts:["Amit","Bala","Chitra","Deepa"],ans:2},
      {type:"text",q:"If some Xs are Ys and all Ys are Zs, which must be true?",opts:["All Xs are Zs","Some Xs are Zs","No Xs are Zs","Cannot determine"],ans:1},
      {type:"text",q:"A father is 3 times as old as his son. In 12 years he will be twice as old. Son's current age?",opts:["10","12","14","16"],ans:1},
      {type:"text",q:"Series: 4, 9, 19, 39, 79, ? (double and add 1)",opts:["149","159","169","179"],ans:1},
    ]},
  {id:"pattern_recognition",title:"Pattern Recognition",icon:"◈",color:"#2dd4bf",trait:"analytical",desc:"Detect rules and sequences in visual data",
    _allQuestions:[
      {type:"visual",q:"Size: big→small. Colour: Red→Blue→Gold. What is shape 6?",
        visual:()=><div style={{display:"flex",gap:"6px",alignItems:"center",flexWrap:"wrap",background:"#0f0f17",padding:"8px",borderRadius:"10px",border:`1.5px solid ${"#18182a"}`,marginBottom:"8px"}}>
          <Shape type="circle" color={"#f04060"} size={38}/><Shape type="circle" color={"#60a5fa"} size={22}/><Shape type="circle" color={"#fbbf24"} size={38}/><Shape type="circle" color={"#f04060"} size={22}/><Shape type="circle" color={"#60a5fa"} size={38}/>
          <div style={{width:30,height:30,borderRadius:"5px",border:`2px dashed #58587a`,display:"flex",alignItems:"center",justifyContent:"center"}}><span style={{color:"#58587a",fontSize:"12px",fontWeight:700}}>?</span></div>
        </div>,
        opts:["Small gold circle","Large gold circle","Small red circle","Large blue circle"],ans:0},
      {type:"visual",q:"Shading moves clockwise in each 2×2 grid. What comes next?",
        visual:()=><div style={{display:"flex",gap:"8px",alignItems:"center",flexWrap:"wrap",background:"#0f0f17",padding:"8px",borderRadius:"10px",border:`1.5px solid ${"#18182a"}`,marginBottom:"8px"}}>
          {[[1,0,0,0],[0,1,0,0],[0,0,1,0],[0,0,0,1]].map((row,ri)=>(
            <svg key={ri} width="36" height="36">
              <rect x="1" y="1" width="16" height="16" fill={row[0]?"#2dd4bf":"#18182a"} rx="2"/>
              <rect x="19" y="1" width="16" height="16" fill={row[1]?"#2dd4bf":"#18182a"} rx="2"/>
              <rect x="1" y="19" width="16" height="16" fill={row[2]?"#2dd4bf":"#18182a"} rx="2"/>
              <rect x="19" y="19" width="16" height="16" fill={row[3]?"#2dd4bf":"#18182a"} rx="2"/>
            </svg>
          ))}
          <div style={{width:36,height:36,border:`2px dashed #58587a`,borderRadius:"4px",display:"flex",alignItems:"center",justifyContent:"center"}}><span style={{color:"#58587a",fontSize:"12px"}}>?</span></div>
        </div>,
        opts:["Top-left shaded","Top-right shaded","Bottom-left shaded","Bottom-right shaded"],ans:0},
      {type:"visual",q:"Inner shape is the next shape after the outer. What fills the last gap?",
        visual:()=><div style={{display:"flex",gap:"12px",marginBottom:"8px",flexWrap:"wrap",alignItems:"center",background:"#0f0f17",padding:"8px",borderRadius:"10px",border:`1.5px solid ${"#18182a"}`}}>
          {[{outer:"triangle",inner:"square",col:"#60a5fa"},{outer:"square",inner:"hexagon",col:"#fbbf24"},{outer:"hexagon",inner:null,col:"#f04060"}].map(({outer,inner,col},i)=>(
            <div key={i} style={{position:"relative",width:52,height:52,display:"flex",alignItems:"center",justifyContent:"center"}}>
              <Shape type={outer} color={col} size={52}/><div style={{position:"absolute"}}>
                {inner?<Shape type={inner} color={col} size={20}/>:<div style={{width:20,height:20,border:`2px dashed #58587a`,borderRadius:"4px",display:"flex",alignItems:"center",justifyContent:"center"}}><span style={{color:"#58587a",fontSize:"10px"}}>?</span></div>}
              </div>
            </div>
          ))}
        </div>,
        opts:["A triangle","A circle","A square","A star"],ans:0},
      {type:"text",q:"Letter pattern (gaps +2,+3,+4,+5...): A, C, F, J, O, ?",opts:["T","U","V","W"],ans:1},
      {type:"visual",q:"Stars increase by 1 each row (1,2,3...). How many in row 4?",
        visual:()=><div style={{background:"#0f0f17",padding:"9px 12px",borderRadius:"10px",border:`1.5px solid ${"#18182a"}`,marginBottom:"8px"}}>
          {[1,2,3].map(row=><div key={row} style={{display:"flex",gap:"3px",marginBottom:"4px"}}>{Array(row).fill(0).map((_,i)=><Shape key={i} type="star" color={"#fbbf24"} size={18}/>)}</div>)}
          <div style={{display:"flex",gap:"4px",alignItems:"center"}}><span style={{fontSize:"11px",color:"#58587a",marginRight:"3px"}}>Row 4:</span><div style={{width:22,height:22,border:`2px dashed #58587a`,borderRadius:"4px",display:"flex",alignItems:"center",justifyContent:"center"}}><span style={{color:"#58587a",fontSize:"11px",fontWeight:700}}>?</span></div></div>
        </div>,
        opts:["3 stars","4 stars","5 stars","6 stars"],ans:1},
      {type:"text",q:"ABCD : DCBA :: LMNO : ?",opts:["ONML","MNOL","NOML","OLMN"],ans:0},
      // ── Very Hard Analytical Patterns ──
      {type:"text",q:"Find pattern: 2, 12, 36, 80, 150, ?  (n²×(n+1))",opts:["220","245","252","260"],ans:2},
      {type:"text",q:"In a 3×3 magic square where rows, columns & diagonals sum to 15, centre cell must be?",opts:["3","4","5","6"],ans:2},
      {type:"text",q:"Series: 0, 6, 24, 60, 120, 210, ? (n³−n)",opts:["290","316","336","360"],ans:2},
      {type:"text",q:"If 2+3=10, 4+3=24, 6+3=42, 8+3=?  (pattern: a×(a+b))",opts:["55","66","72","88"],ans:1},
      {type:"text",q:"How many triangles in a Star of David (6-pointed star)?",opts:["6","8","12","20"],ans:2},
      {type:"text",q:"Next: AZ, BY, CX, DW, ?",opts:["EV","FU","EW","DX"],ans:0},
      {type:"text",q:"If 1/3 of a number exceeds 1/4 by 15, what is the number?",opts:["120","150","180","210"],ans:2},
      {type:"text",q:"A man walks 5km N, 3km E, 5km S, 3km W. Net displacement?",opts:["0 km","6 km","3 km","16 km"],ans:0},
      {type:"text",q:"Pattern: 1, 8, 27, 64, 125, ? (perfect cubes)",opts:["196","210","216","225"],ans:2},
      {type:"text",q:"Odd one out in sequence: 2, 5, 10, 17, 26, 37, 50, 64  (n²+1)",opts:["37","50","64","26"],ans:2},
      {type:"text",q:"Pattern: A1, C3, E5, G7, ? (letters skip 1, numbers skip 1)",opts:["I9","H8","I8","J9"],ans:0},
      {type:"text",q:"Series: 100, 95, 85, 70, 50, ? (gaps grow by 5)",opts:["20","25","30","35"],ans:2},
      {type:"text",q:"Which number completes: 7, 14, 28, 56, ?, 224",opts:["100","104","112","120"],ans:2},
      {type:"text",q:"Pattern: 1a, 2b, 4c, 8d, ? (numbers double, letters advance)",opts:["16e","12e","16f","10e"],ans:0},
    ]},
  {id:"spatial_reasoning",title:"Spatial Reasoning",icon:"⬢",color:"#c084fc",trait:"spatial",desc:"3D visualisation and spatial manipulation",
    _allQuestions:[
      {type:"visual",q:"Which option shows the triangle rotated 180°?",
        visual:()=><div style={{marginBottom:"9px"}}>
          <div style={{fontSize:"11px",color:"#9898b8",marginBottom:"7px"}}>Original:</div>
          <Shape type="triangle" color={"#c084fc"} size={40}/>
          <div style={{fontSize:"11px",color:"#9898b8",margin:"8px 0 5px"}}>Options:</div>
          <div style={{display:"flex",gap:"12px",flexWrap:"wrap"}}>
            {[0,90,180,270].map((rot,i)=><div key={i} style={{textAlign:"center"}}><Shape type="triangle" color={"#c084fc"} size={34} rotate={rot}/><div style={{fontSize:"10px",color:"#9898b8",marginTop:"2px"}}>{["A","B","C","D"][i]}</div></div>)}
          </div>
        </div>,
        opts:["A (0°)","B (90°)","C (180°)","D (270°)"],ans:2},
      {type:"text",q:"A cube painted red on all faces, cut into 27 equal cubes. How many have exactly 2 red faces?",opts:["8","12","6","4"],ans:1},
      {type:"visual",q:"Paper folded once vertically, hole punched. How many holes when unfolded?",
        visual:()=><div style={{display:"flex",gap:"12px",alignItems:"center",marginBottom:"9px",flexWrap:"wrap"}}>
          <div style={{textAlign:"center"}}><svg width="70" height="56"><rect x="4" y="4" width="62" height="48" fill="none" stroke={"#c084fc"} strokeWidth="2" rx="3"/><line x1="35" y1="4" x2="35" y2="52" stroke={"#c084fc"} strokeWidth="1.5" strokeDasharray="4 3"/></svg><div style={{fontSize:"10px",color:"#9898b8"}}>fold</div></div>
          <span style={{color:"#58587a"}}>→</span>
          <div style={{textAlign:"center"}}><svg width="42" height="56"><rect x="4" y="4" width="34" height="48" fill="none" stroke={"#c084fc"} strokeWidth="2" rx="3"/><circle cx="21" cy="28" r="5" fill={"#f04060"}/></svg><div style={{fontSize:"10px",color:"#9898b8"}}>punch</div></div>
          <span style={{color:"#58587a"}}>→</span>
          <div style={{width:70,height:56,border:`2px dashed #58587a`,borderRadius:"6px",display:"flex",alignItems:"center",justifyContent:"center"}}><span style={{color:"#58587a",fontSize:"11px"}}>unfold?</span></div>
        </div>,
        opts:["1 hole","2 holes","3 holes","4 holes"],ans:1},
      {type:"text",q:"You face North. Turn right 90°, left 180°, right 90°. Which direction now?",opts:["North","South","East","West"],ans:1},
      {type:"visual",q:"Which is the correct mirror image? (dot moves to opposite side)",
        visual:()=><div style={{marginBottom:"9px"}}>
          <div style={{fontSize:"11px",color:"#9898b8",marginBottom:"6px"}}>Original (dot top-right):</div>
          <svg width="48" height="48"><rect x="2" y="2" width="44" height="44" fill="none" stroke={"#c084fc"} strokeWidth="2" rx="3"/><polygon points="14,42 34,42 24,10" fill={"#c084fc"} opacity="0.5"/><circle cx="38" cy="10" r="5" fill={"#f04060"}/></svg>
          <div style={{fontSize:"11px",color:"#9898b8",margin:"8px 0 5px"}}>Mirror options:</div>
          <div style={{display:"flex",gap:"10px",flexWrap:"wrap"}}>
            {[{dotX:10,dotY:10,label:"A"},{dotX:38,dotY:38,label:"B"},{dotX:10,dotY:38,label:"C"},{dotX:38,dotY:10,label:"D"}].map(({dotX,dotY,label})=>(
              <div key={label} style={{textAlign:"center"}}>
                <svg width="42" height="42"><rect x="2" y="2" width="38" height="38" fill="none" stroke={"#c084fc"} strokeWidth="1.5" rx="2"/><polygon points="34,38 14,38 24,8" fill={"#c084fc"} opacity="0.5"/><circle cx={dotX} cy={dotY} r="4" fill={"#f04060"}/></svg>
                <div style={{fontSize:"10px",color:"#9898b8",marginTop:"2px"}}>{label}</div>
              </div>
            ))}
          </div>
        </div>,
        opts:["A","B","C","D"],ans:0},
      {type:"text",q:"How many edges does a triangular prism have?",opts:["6","8","9","12"],ans:2},
      {type:"text",q:"A cube has how many faces, edges and vertices in total?",opts:["18","20","22","26"],ans:3},
      {type:"text",q:"You face East. Turn 90° right, then 90° right again. Which direction now?",opts:["North","South","West","East"],ans:2},
      {type:"text",q:"How many vertices does a square pyramid have?",opts:["4","5","6","8"],ans:1},
      {type:"text",q:"A die shows 1 on top and 2 facing you. If opposite faces sum to 7, what is at the bottom?",opts:["5","6","4","3"],ans:1},
      {type:"text",q:"Which shape, when unfolded (net), forms a cube?",opts:["A cross of 6 squares","A row of 6 triangles","A single hexagon","3 overlapping circles"],ans:0},
      {type:"text",q:"A rectangular block is cut into 2 equal halves by a single straight cut. Maximum new faces created?",opts:["1","2","3","4"],ans:1},
      {type:"text",q:"Looking at a clock face from behind (through the back), what does 3 o'clock appear as?",opts:["3 o'clock","9 o'clock","6 o'clock","12 o'clock"],ans:1},
      {type:"text",q:"How many small cubes touch the centre cube in a 3×3×3 cube arrangement?",opts:["4","6","8","12"],ans:1},
      {type:"text",q:"A ladder leans against a wall at 60° to the ground. As it slides down, the angle:",opts:["Increases","Decreases","Stays the same","Becomes 90°"],ans:1},
    ]},
  {id:"memory_test",title:"Memory & Attention",icon:"◉",color:"#4ade80",trait:"memory",desc:"Working memory, attention to detail and recall",
    _allQuestions:[
      {type:"text",q:"Market opens 9AM, closes 6PM, except Sundays when it closes 2PM. What time Sunday?",opts:["6 PM","2 PM","9 AM","Closed"],ans:1},
      {type:"text",q:"Which word was NOT in: CAT, DOG, FISH, BIRD, LION, TIGER?",opts:["FISH","BEAR","TIGER","BIRD"],ans:1},
      {type:"text",q:"Phone: 984-726-3051. Last 4 digits?",opts:["3051","2630","7263","0512"],ans:0},
      {type:"text",q:"Sequence: 7,2,9,4,6,1. What is the 4th number?",opts:["9","4","6","2"],ans:1},
      {type:"text",q:"How many times does E appear in: EXPERIENCE TEACHES EXCELLENCE?",opts:["4","5","6","7"],ans:2},
      {type:"text",q:"Today is Wednesday. Meeting in 10 days. What day?",opts:["Friday","Saturday","Sunday","Monday"],ans:1},
      {type:"text",q:"List: PEN, BOOK, CLOCK, LAMP, CHAIR, DESK. Which item was 3rd?",opts:["BOOK","CLOCK","LAMP","CHAIR"],ans:1},
      {type:"text",q:"A code was shown for 3 seconds: 7X9Q2. What was the 2nd character?",opts:["7","X","9","Q"],ans:1},
      {type:"text",q:"Grocery list: milk, eggs, bread, butter, rice, sugar. How many items in total?",opts:["4","5","6","7"],ans:2},
      {type:"text",q:"Which of these was NOT one of the earlier listed colours: RED, BLUE, GREEN, YELLOW?",opts:["RED","PURPLE","BLUE","YELLOW"],ans:1},
      {type:"text",q:"A meeting was rescheduled from 3PM to 2 hours later. What time is it now?",opts:["4 PM","5 PM","1 PM","6 PM"],ans:1},
      {type:"text",q:"Numbers shown briefly: 4, 8, 15, 16, 23. What was the sum of the first and last?",opts:["25","27","31","39"],ans:1},
      {type:"text",q:"You memorised a route: left, right, right, left. To retrace it back, the reverse order is:",opts:["right, left, left, right","left, right, right, left","right, right, left, left","left, left, right, right"],ans:0},
      {type:"text",q:"A shopping bill listed 5 items priced ₹20, ₹35, ₹10, ₹50, ₹15. Which item cost the most?",opts:["₹20 item","₹35 item","₹50 item","₹15 item"],ans:2},
    ]},
  {id:"creative_analysis",title:"Creative Analysis",icon:"⌘",color:"#f04060",trait:"creative",desc:"Originality, visual thinking and creative problem solving",
    _allQuestions:[
      {type:"visual",q:"Rule: each colour appears with only one shape. Which breaks the rule?",
        visual:()=><div style={{marginBottom:"9px"}}>
          <div style={{display:"flex",gap:"12px",flexWrap:"wrap"}}>
            {[{shape:"circle",col:"#60a5fa",label:"A"},{shape:"square",col:"#fbbf24",label:"B"},{shape:"triangle",col:"#4ade80",label:"C"},{shape:"circle",col:"#fbbf24",label:"D"}].map(({shape,col,label})=>(
              <div key={label} style={{textAlign:"center"}}><Shape type={shape} color={col} size={38}/><div style={{fontSize:"10px",color:"#9898b8",marginTop:"2px"}}>{label}</div></div>
            ))}
          </div>
          <div style={{fontSize:"10px",color:"#58587a",marginTop:"7px"}}>Rule: Blue=circle, Gold=square, Green=triangle only</div>
        </div>,
        opts:["A — Blue circle","B — Gold square","C — Green triangle","D — Gold circle (breaks rule)"],ans:3},
      {type:"visual",q:"Which set has the most balanced composition (size variety)?",
        visual:()=><div style={{display:"flex",gap:"9px",marginBottom:"9px",flexWrap:"wrap"}}>
          {[{items:[38,38,38],label:"A",type:"circle"},{items:[38,24],label:"B",type:"square"},{items:[44,28,18],label:"C",type:"diamond"},{items:[34,34,34,34],label:"D",type:"hexagon"}].map(({items,label,type:t})=>(
            <div key={label} style={{textAlign:"center"}}>
              <div style={{display:"flex",alignItems:"center",gap:"2px",background:"#0f0f17",padding:"5px",borderRadius:"7px",border:`1.5px solid ${"#18182a"}`,minHeight:"48px",justifyContent:"center"}}>
                {items.map((s,i)=><Shape key={i} type={t} color={"#c084fc"} size={s}/>)}
              </div>
              <div style={{fontSize:"10px",color:"#9898b8",marginTop:"2px"}}>{label}</div>
            </div>
          ))}
        </div>,
        opts:["A — 3 same size","B — 2 shapes","C — varied sizes (balanced)","D — 4 same size"],ans:2},
      {type:"visual",q:"Sequence repeats every 3: star→circle→? Fill all 3 gaps",
        visual:()=><div style={{display:"flex",gap:"4px",alignItems:"center",flexWrap:"wrap",background:"#0f0f17",padding:"8px 11px",borderRadius:"10px",border:`1.5px solid ${"#18182a"}`,marginBottom:"8px"}}>
          {[1,2,3].map(g=>[<Shape key={`s${g}`} type="star" color={"#f04060"} size={26}/>,<Shape key={`c${g}`} type="circle" color={"#60a5fa"} size={26}/>,<div key={`q${g}`} style={{width:26,height:26,borderRadius:"4px",border:`2px dashed #58587a`,display:"flex",alignItems:"center",justifyContent:"center"}}><span style={{color:"#58587a",fontSize:"11px",fontWeight:700}}>?</span></div>]).flat()}
        </div>,
        opts:["Square fills all gaps","Triangle fills all gaps","Diamond fills all gaps","Pentagon fills all gaps"],ans:1},
      {type:"visual",q:"Which uses the most creative combination?",
        visual:()=><div style={{display:"flex",gap:"9px",flexWrap:"wrap",marginBottom:"8px"}}>
          {[{label:"A",items:[["circle","#2dd4bf",28],["circle","#2dd4bf",28],["circle","#2dd4bf",28]]},{label:"B",items:[["star","#fbbf24",34],["diamond","#c084fc",26],["hexagon","#f04060",20]]},{label:"C",items:[["square","#60a5fa",30],["square","#60a5fa",30]]},{label:"D",items:[["triangle","#4ade80",34],["triangle","#4ade80",34],["triangle","#4ade80",34]]}].map(({label,items})=>(
            <div key={label} style={{textAlign:"center"}}>
              <div style={{display:"flex",alignItems:"center",gap:"2px",background:"#0f0f17",padding:"5px",borderRadius:"7px",border:`1.5px solid ${"#18182a"}`,minHeight:"44px",justifyContent:"center"}}>
                {items.map(([t,c,s],i)=><Shape key={i} type={t} color={c} size={s}/>)}
              </div>
              <div style={{fontSize:"10px",color:"#9898b8",marginTop:"2px"}}>{label}</div>
            </div>
          ))}
        </div>,
        opts:["A — all circles","B — varied shapes & colours","C — blue squares","D — all triangles"],ans:1},
      {type:"text",q:"A company's sales are falling. Most creative solution:",opts:["Cut prices","Copy competitors","Repackage with completely new identity","Run more ads"],ans:2},
      {type:"text",q:"What do a clock, river, and story all have in common?",opts:["They all have hands","They have beginnings","They all flow in one direction","They are measurable"],ans:2},
      {type:"text",q:"A brand wants to stand out in a crowded market. Most creative approach:",opts:["Lower prices","Copy the market leader","Build a distinctive story and identity","Increase ad spend only"],ans:2},
      {type:"text",q:"Which pairing shows the most unusual, creative connection?",opts:["Sun and heat","Umbrella and rain","Clock and time management as a metaphor for life","Ice and cold"],ans:2},
      {type:"text",q:"You're asked to redesign a chair. The most innovative first step is:",opts:["Copy an existing bestseller","Ask what problem the chair should solve differently","Change only the colour","Make it cheaper"],ans:1},
      {type:"text",q:"Two unrelated objects: a book and a mirror. A creative connection between them is:",opts:["Both are rectangular","Both can be heavy","Both can 'show' you something — words or your reflection","Both are found at home"],ans:2},
      {type:"text",q:"When brainstorming, the most creative mindset is to:",opts:["Judge ideas immediately","Stick to one 'safe' idea","Generate many ideas before evaluating","Copy what worked before"],ans:2},
      {type:"text",q:"A photographer wants an original shot of a common object. Best approach:",opts:["Use the standard angle everyone uses","Change perspective, lighting, or context","Add a filter only","Photograph it exactly as seen"],ans:1},
      {type:"text",q:"Which idea shows the most original thinking for reducing plastic waste?",opts:["Print more awareness posters","Design edible packaging from food waste","Ban plastic entirely overnight","Ask people to recycle more"],ans:1},
      {type:"text",q:"A story needs an unexpected twist. Which fits best?",opts:["The hero wins exactly as expected","A background character turns out to be central to the plot","Nothing changes","The story simply ends"],ans:1},
    ]},
  {id:"learning_ability",title:"Learning Agility",icon:"⊛",color:"#fbbf24",trait:"learning",desc:"How quickly you learn new rules and apply them",
    _allQuestions:[
      {type:"task",q:"In ZORO language: + means subtract, − means add. What is 10 + 4?",
        visual:()=><QBox><div style={{fontFamily:"monospace",fontSize:"13px",color:"#f0f0fa",lineHeight:2}}>ZORO: <span style={{color:"#fbbf24"}}>+</span>=subtract <span style={{color:"#fbbf24"}}>−</span>=add <span style={{color:"#fbbf24"}}>×</span>=divide<br/>10 <span style={{color:"#fbbf24"}}>+</span> 4 = <span style={{color:"#58587a"}}>?</span></div></QBox>,
        opts:["14","6","40","2.5"],ans:1},
      {type:"task",q:"Same ZORO rules: × means divide. What is 20 × 4?",
        visual:()=><QBox><div style={{fontFamily:"monospace",fontSize:"13px",color:"#f0f0fa",lineHeight:2}}>20 <span style={{color:"#fbbf24"}}>×</span> 4 = <span style={{color:"#58587a"}}>?</span></div></QBox>,
        opts:["80","16","5","24"],ans:2},
      {type:"task",q:"Red=1, Blue=2, Yellow=3. Blue-Yellow-Red as 3-digit number?",
        visual:()=><QBox><div style={{fontSize:"14px",lineHeight:2.2}}><span style={{color:"#f04060"}}>Red</span>=1 <span style={{color:"#60a5fa"}}>Blue</span>=2 <span style={{color:"#fbbf24"}}>Yellow</span>=3<br/><span style={{color:"#60a5fa"}}>Blue</span>-<span style={{color:"#fbbf24"}}>Yellow</span>-<span style={{color:"#f04060"}}>Red</span> = <span style={{color:"#58587a"}}>?</span></div></QBox>,
        opts:["6","321","231","123"],ans:2},
      {type:"task",q:"Scoring: correct=+3, skip=0, wrong=−1. Score: 8 correct, 2 skip, 5 wrong?",
        visual:()=><QBox><div style={{fontFamily:"monospace",fontSize:"12px",color:"#f0f0fa",lineHeight:2}}>8×(+3)=24<br/>2×0=0<br/>5×(−1)=−5<br/>Total=<span style={{color:"#fbbf24"}}>?</span></div></QBox>,
        opts:["19","24","29","11"],ans:0},
      {type:"task",q:"Decode A=1,B=2...Z=26: 8-5-12-12-15",
        visual:()=><QBox><div style={{fontFamily:"monospace",fontSize:"13px",color:"#f0f0fa",lineHeight:2.2}}>8=H 5=E 12=L 12=L 15=O<br/>Word: <span style={{color:"#fbbf24"}}>_____</span></div></QBox>,
        opts:["WORLD","HELLO","HELP","HOTEL"],ans:1},
      {type:"task",q:"Value = sides × colour_number (R=1,B=2,G=3). Blue square value?",
        visual:()=><QBox><div style={{fontSize:"13px",color:"#f0f0fa",lineHeight:2}}>Square=4 sides × <span style={{color:"#60a5fa"}}>Blue</span>=2<br/>Value = <span style={{color:"#fbbf24"}}>?</span></div></QBox>,
        opts:["4","6","8","2"],ans:2},
      {type:"text",q:"New rule: 'glim' means multiply by 2, 'dorp' means subtract 3. What is 5 glim dorp?",opts:["7","10","4","13"],ans:0},
      {type:"text",q:"In language KELVO: nouns end in -o, verbs end in -ka. Which word is a verb: runka, treeo, blueo?",opts:["runka","treeo","blueo","None"],ans:0},
      {type:"text",q:"New scoring: win=+2, draw=+1, loss=0. A team has 4 wins, 3 draws, 2 losses. Total points?",opts:["10","11","12","13"],ans:1},
      {type:"text",q:"If 'flip' swaps the first and last letter, what does 'flip' do to CAT?",opts:["TAC","ATC","CTA","TCA"],ans:0},
      {type:"text",q:"Rule: even position numbers double, odd stay same. Apply to 1,2,3,4 → ?",opts:["1,4,3,8","2,4,6,8","1,2,3,4","1,4,9,16"],ans:0},
      {type:"text",q:"New rule learned: a 'trib' is a 3-sided shape with all sides equal. Which shape is a trib?",opts:["Rectangle","Equilateral triangle","Circle","Square"],ans:1},
      {type:"text",q:"Currency X: 1 zed = 4 rin. You have 3 zed and 6 rin. Total in rin?",opts:["12","14","18","20"],ans:2},
      {type:"text",q:"Given the rule 'every 3rd item is removed' from 1-10, which numbers remain after one pass?",opts:["1,2,4,5,7,8,10","3,6,9","1,3,5,7,9","2,4,6,8,10"],ans:0},
      {type:"text",q:"A new symbol ⊕ means 'add then square': a⊕b = (a+b)². What is 2⊕3?",opts:["13","25","36","10"],ans:1},
    ]},
  {id:"curiosity_openness",title:"Curiosity & Openness",icon:"⊕",color:"#f472b6",trait:"curiosity",desc:"Intellectual curiosity and openness to new experiences",
    _allQuestions:[
      {type:"text",q:"When you read about an unfamiliar topic, you feel:",opts:["Bored","Slightly interested","Excited to learn more","Overwhelmed"],ans:2},
      {type:"text",q:"How often do you explore topics outside your syllabus?",opts:["Rarely","Occasionally","Frequently","Almost daily"],ans:2},
      {type:"text",q:"When you meet someone from a very different background:",opts:["Keep to yourself","Make polite conversation","Ask lots of questions","Feel uncomfortable"],ans:2},
      {type:"text",q:"Reaction to an unexpected experiment result:",opts:["Mark as wrong","Ignore it","Get curious about why","Redo to eliminate it"],ans:2},
      {type:"text",q:"How often do you ask Why or How when learning?",opts:["Rarely","Sometimes","Often","Almost always"],ans:3},
      {type:"text",q:"Which best describes you?",opts:["I prefer routine","I mix old and new","I seek new experiences constantly","I prefer what works"],ans:2},
      {type:"text",q:"When a documentary covers a subject you know nothing about, you:",opts:["Change the channel","Watch a little then lose interest","Watch the whole thing","Look up more about it afterward"],ans:3},
      {type:"text",q:"You find a strange gadget with no manual. You:",opts:["Leave it alone","Wait for someone to explain it","Try pressing buttons to figure it out","Look it up online immediately"],ans:2},
      {type:"text",q:"Your reaction to a subject you initially find boring:",opts:["Avoid it completely","Do the minimum required","Try to find an angle that interests you","Complain about it"],ans:2},
      {type:"text",q:"How do you usually pick what to read or watch next?",opts:["Same genre every time","Whatever is popular","Something completely different each time","Whatever a friend suggests"],ans:2},
      {type:"text",q:"When a teacher goes off-topic to share something interesting, you:",opts:["Zone out","Mildly listen","Get engaged and ask questions","Wish they'd get back to the syllabus"],ans:2},
      {type:"text",q:"Trying a completely new cuisine or activity feels:",opts:["Uncomfortable, avoid it","Neutral","Exciting","Depends heavily on mood"],ans:2},
    ]},
  {id:"goal_clarity",title:"Goal Clarity & Drive",icon:"◎",color:"#2dd4bf",trait:"drive",desc:"How clearly you define and pursue your goals",
    _allQuestions:[
      {type:"text",q:"When you set a goal, you typically:",opts:["Think vaguely","Write it with a deadline","Tell someone for accountability","Forget it quickly"],ans:1},
      {type:"text",q:"How far ahead do you plan your career?",opts:["I don't think about it","1–2 years","5–10 years","Clear vision but flexible"],ans:3},
      {type:"text",q:"When you face an obstacle in reaching a goal:",opts:["Give up","Look for a workaround","Revise the goal","Push through regardless"],ans:1},
      {type:"text",q:"How often do you review your progress?",opts:["Never","Occasionally","Monthly","Weekly or more"],ans:3},
      {type:"text",q:"Your motivation to achieve goals comes from:",opts:["External rewards","Fear of failure","Personal satisfaction","What others expect"],ans:2},
      {type:"text",q:"Your current career direction:",opts:["Very unclear","Somewhat clear","Fairly clear","Very clear with a plan"],ans:3},
      {type:"text",q:"When you achieve a goal, you usually:",opts:["Move on without reflecting","Feel briefly satisfied then forget it","Celebrate then set the next goal","Feel unsure what to do next"],ans:2},
      {type:"text",q:"If a goal feels too big, you:",opts:["Abandon it","Wait for motivation","Break it into smaller steps","Complain it's unrealistic"],ans:2},
      {type:"text",q:"Your typical response to a missed deadline you set yourself:",opts:["Ignore it","Feel guilty and stop","Analyse why and reset a new one","Blame external factors only"],ans:2},
      {type:"text",q:"How specific are your short-term (this month) goals?",opts:["No specific goals","Vague ideas","Written but flexible","Clear and measurable"],ans:3},
      {type:"text",q:"When distracted from a goal, you:",opts:["Give in easily","Struggle but eventually refocus","Refocus quickly","Rarely get distracted"],ans:2},
      {type:"text",q:"You define success mainly by:",opts:["Comparing to others","Meeting your own targets","Avoiding failure","External validation"],ans:1},
      {type:"text",q:"When starting something new and hard, your first move is:",opts:["Wait for the right moment","Jump in without a plan","Make a rough plan and start","Ask others to do it with you"],ans:2},
    ]},
  {id:"work_style",title:"Work Style & Personality",icon:"⬡",color:"#f59e0b",trait:"workstyle",desc:"Your natural working style and environment preferences",
    _allQuestions:[
      {type:"text",q:"You work best:",opts:["Alone with full focus","In a small team","In a large group","It changes by task"],ans:3},
      {type:"text",q:"When given a project, you prefer:",opts:["Clear step-by-step instructions","A goal with freedom","Collaborate on the plan","Observe others first"],ans:1},
      {type:"text",q:"Your ideal workday has:",opts:["Fixed routine","Variety","Long deep focus","Mix of meetings and solo"],ans:3},
      {type:"text",q:"Under deadline pressure, you:",opts:["Panic","Work intensely","Ask for help","Try to extend deadline"],ans:1},
      {type:"text",q:"You prefer feedback:",opts:["In real time","At end of project","In formal reviews","From peers"],ans:0},
      {type:"text",q:"Which environment would you thrive in?",opts:["Startup — fast, creative","Corporate — structured","Research — deep","Field — outdoors"],ans:0},
      {type:"text",q:"When leading a group task, you tend to:",opts:["Take full control","Delegate and check in","Let others lead","Avoid leading"],ans:1},
      {type:"text",q:"Your preferred way to communicate at work:",opts:["Face-to-face","Written (email/chat)","Quick calls","Whatever the situation needs"],ans:3},
      {type:"text",q:"When plans change suddenly, you:",opts:["Get stressed","Adapt after a short adjustment","Adapt instantly","Resist the change"],ans:1},
      {type:"text",q:"Your ideal pace of work is:",opts:["Slow and thorough","Fast and high-output","Balanced, steady","Bursts of intense then rest"],ans:2},
      {type:"text",q:"How do you handle repetitive tasks?",opts:["Get bored quickly","Push through without much thought","Find ways to make it more efficient","Delegate if possible"],ans:2},
      {type:"text",q:"When working with a difficult teammate, you:",opts:["Avoid them","Address it directly and calmly","Complain to others","Let it slide indefinitely"],ans:1},
      {type:"text",q:"Your relationship with structure and rules at work:",opts:["Need them clearly defined","Prefer some structure with flexibility","Prefer minimal structure","Rules don't matter to me"],ans:1},
    ]},
  {id:"problem_solving",title:"Problem Solving",icon:"⊗",color:"#60a5fa",trait:"problemsolving",desc:"Actual problem-solving through mini-tasks",
    _allQuestions:[
      {type:"task",q:"Find the bug — function should return largest number. What is wrong?",
        visual:()=><QBox><div style={{fontFamily:"monospace",fontSize:"12px",color:"#f0f0fa",lineHeight:1.9}}><span style={{color:"#c084fc"}}>function</span> findMax(a,b,c) {"{"}<br/>&nbsp;&nbsp;<span style={{color:"#c084fc"}}>if</span> (a {">"} b && a {">"} <span style={{color:"#f04060"}}>b</span>) <span style={{color:"#c084fc"}}>return</span> a;<br/>&nbsp;&nbsp;<span style={{color:"#c084fc"}}>if</span> (b {">"} c) <span style={{color:"#c084fc"}}>return</span> b;<br/>&nbsp;&nbsp;<span style={{color:"#c084fc"}}>return</span> c;<br/>{"}"}</div></QBox>,
        opts:["Missing return statement","First condition checks a>b twice instead of a>c","Wrong variable names","Function never runs"],ans:1},
      {type:"task",q:"3L jug + 5L jug. Get exactly 4L in the 5L jug.",
        visual:()=><QBox><div style={{fontSize:"13px",color:"#f0f0fa",lineHeight:2}}>3L jug + 5L jug + unlimited water<br/>Goal: exactly <span style={{color:"#fbbf24"}}>4L</span> in the 5L jug</div></QBox>,
        opts:["Fill 5L, pour into 3L → 2L left. Empty 3L, pour 2L in, fill 5L, top up → 4L remains","Fill 3L twice into 5L → 1L space. Fill 3L, top up 5L → 4L left","Fill 5L twice","Not possible"],ans:1},
      {type:"task",q:"Which month had the highest GROWTH RATE (not absolute amount)?",
        visual:()=><QBox><table style={{fontSize:"12px",color:"#f0f0fa",borderCollapse:"collapse",width:"100%"}}>
          <thead><tr style={{color:"#9898b8"}}><th style={{textAlign:"left",padding:"3px 8px"}}>Month</th><th style={{padding:"3px 8px"}}>Sales</th><th style={{padding:"3px 8px"}}>Prev</th><th style={{padding:"3px 8px",color:"#fbbf24"}}>Growth%</th></tr></thead>
          <tbody>{[["Jan","₹100","₹80","25%"],["Feb","₹130","₹100","30%"],["Mar","₹150","₹130","15%"],["Apr","₹180","₹150","20%"]].map(([m,s,p,g])=>(<tr key={m} style={{borderTop:`1px solid ${"#18182a"}`}}><td style={{padding:"3px 8px"}}>{m}</td><td style={{padding:"3px 8px",textAlign:"center"}}>{s}</td><td style={{padding:"3px 8px",textAlign:"center",color:"#58587a"}}>{p}</td><td style={{padding:"3px 8px",textAlign:"center",color:"#fbbf24"}}>{g}</td></tr>))}</tbody>
        </table></QBox>,
        opts:["Jan — ₹20 gain","Feb — 30% growth","Mar — 15%","Apr — 20%"],ans:1},
      {type:"task",q:"Alex>Bob>Carol>Dan. Who is second tallest?",
        visual:()=><QBox><div style={{fontFamily:"monospace",fontSize:"13px",color:"#f0f0fa",lineHeight:2}}>Alex {">"} Bob {">"} Carol {">"} Dan<br/>2nd = <span style={{color:"#fbbf24"}}>?</span></div></QBox>,
        opts:["Alex","Bob","Carol","Dan"],ans:1},
      {type:"task",q:"Product ₹200, +50% markup, then −50% discount. Final price?",
        visual:()=><QBox><div style={{fontFamily:"monospace",fontSize:"13px",color:"#f0f0fa",lineHeight:2}}>₹200 + 50% = ₹300<br/>₹300 − 50% = ₹<span style={{color:"#fbbf24"}}>?</span></div></QBox>,
        opts:["₹200","₹150","₹100","₹175"],ans:1},
      {type:"task",q:"Find pattern: Input 2→5, 4→9, 6→13, 8→?",
        visual:()=><QBox><table style={{fontSize:"13px",color:"#f0f0fa",borderCollapse:"collapse"}}><tbody>{[["Input","2","4","6","8"],["Output","5","9","13","?"]].map((row,i)=>(<tr key={i}>{row.map((cell,j)=>(<td key={j} style={{padding:"5px 10px",border:`1.5px solid ${"#18182a"}`,color:cell==="?"?"#fbbf24":j===0?"#9898b8":"#f0f0fa",fontWeight:cell==="?"?700:"normal"}}>{cell}</td>))}</tr>))}</tbody></table></QBox>,
        opts:["15","17","19","21"],ans:1},
      {type:"text",q:"A team of 6 finishes a job in 12 days. How many days for a team of 4 at the same rate?",opts:["16","18","20","24"],ans:1},
      {type:"text",q:"A website's load time doubled after adding a new image. Most likely first fix to try:",opts:["Remove all images","Compress the image file size","Rewrite the whole site","Add more images to balance it"],ans:1},
      {type:"text",q:"Two trains 60km apart move toward each other at 20km/h and 40km/h. Time to meet?",opts:["45 min","1 hour","1.5 hours","2 hours"],ans:1},
      {type:"text",q:"A queue has people numbered 1-20. Every 3rd person leaves. Who leaves first?",opts:["Person 1","Person 2","Person 3","Person 4"],ans:2},
      {type:"text",q:"A shop's profit dropped despite more customers. Most useful next step:",opts:["Panic and cut all costs","Check if average spend per customer fell","Close the shop","Ignore it, customers are up"],ans:1},
      {type:"text",q:"You need to sort 100 numbers. Which is generally fastest for large sorted-ish data?",opts:["Bubble sort","Insertion sort on nearly-sorted data","Random guessing","Manual sorting"],ans:1},
    ]},
  {id:"work_environment",title:"Work Environment Fit",icon:"⊘",color:"#4ade80",trait:"environment",desc:"The environment where you perform best",
    _allQuestions:[
      {type:"text",q:"Which sector appeals most?",opts:["Government / Public","Private corporate","Startup","Academia / Research"],ans:0},
      {type:"text",q:"Preferred work output:",opts:["Tangible products","Services to people","Data / Research","Creative content"],ans:0},
      {type:"text",q:"How important is job security?",opts:["Top priority","Important but not only","Moderate risk ok","Not important — value freedom"],ans:1},
      {type:"text",q:"Which work perk matters most?",opts:["High salary","Work-life balance","Learning opportunities","Prestige"],ans:1},
      {type:"text",q:"You prefer working with:",opts:["Data and numbers","People and relationships","Ideas and concepts","Physical objects"],ans:0},
      {type:"text",q:"Ideal team size:",opts:["Solo / freelance","2–5 people","10–20 people","Large 50+"],ans:1},
      {type:"text",q:"Your ideal physical workspace:",opts:["Quiet private office","Open collaborative space","Outdoors / field work","Fully remote, anywhere"],ans:1},
      {type:"text",q:"Which pace of industry excites you most?",opts:["Slow, stable, traditional","Steadily evolving","Fast-changing, cutting-edge","Doesn't matter"],ans:2},
      {type:"text",q:"How much travel would you want in your career?",opts:["None — stay local","Occasional trips","Frequent travel","Constant travel / relocation"],ans:1},
      {type:"text",q:"Which management style helps you thrive?",opts:["Close supervision","Occasional check-ins","Full autonomy","Peer-only accountability"],ans:2},
      {type:"text",q:"Your ideal balance between routine and novelty at work:",opts:["Mostly routine","Mostly novelty","Even split","Depends on the week"],ans:2},
      {type:"text",q:"How do you feel about high-pressure, high-stakes environments?",opts:["Avoid them","Tolerate occasionally","Perform well under pressure","Seek them out"],ans:2},
      {type:"text",q:"Which best describes your ideal company size?",opts:["Solo/freelance","Small startup (under 50)","Mid-size company","Large enterprise (1000+)"],ans:1},
    ]},
  {id:"growth_mindset",title:"Growth Mindset",icon:"⊛",color:"#c084fc",trait:"mindset",desc:"Belief in growth through effort and resilience",
    _allQuestions:[
      {type:"text",q:"Intelligence and talent are:",opts:["Fixed — born with them","Mostly fixed","Developed through effort","Only by opportunity"],ans:2},
      {type:"text",q:"When you fail at something important:",opts:["Devastated long time","Briefly upset then improve","Indifferent","Motivated immediately"],ans:1},
      {type:"text",q:"Criticism from a mentor makes you:",opts:["Defensive","Upset but reflect later","Grateful and apply it","Depends on mentor"],ans:2},
      {type:"text",q:"You see challenges as:",opts:["Threats","Necessary evils","Opportunities to grow","Too stressful"],ans:2},
      {type:"text",q:"When someone is better than you:",opts:["Feel inferior","Feel competitive","Feel inspired and learn","Feel indifferent"],ans:2},
      {type:"text",q:"After a major setback, recovery time:",opts:["Weeks to months","A few weeks","A few days","A day or less"],ans:2},
      {type:"text",q:"When learning a new skill and progress is slow, you:",opts:["Quit early","Push through with frustration","Keep going, trusting the process","Blame the method"],ans:2},
      {type:"text",q:"Your view on effort vs natural talent for success:",opts:["Talent matters most","Talent decides your ceiling","Effort matters more than talent","Both are irrelevant, luck decides"],ans:2},
      {type:"text",q:"When a plan fails completely, you tend to:",opts:["See it as proof you can't do it","Feel stuck for a long time","Analyse what went wrong and retry","Never attempt it again"],ans:2},
      {type:"text",q:"Watching someone struggle and eventually improve makes you feel:",opts:["Indifferent","Slightly inspired","Motivated to also keep trying","Doubtful it will last"],ans:2},
      {type:"text",q:"Your response to repeated failure at the same task:",opts:["Assume you're just bad at it","Try the same approach again","Change strategy and try again","Ask someone else to do it"],ans:2},
      {type:"text",q:"How do you view constructive feedback overall?",opts:["An attack on your ability","Something to tolerate","A tool to improve faster","Only useful from experts"],ans:2},
      {type:"text",q:"When you see someone younger outperform you, you feel:",opts:["Threatened","Dismissive","Curious what they're doing differently","Indifferent"],ans:2},
    ]},
  {id:"value_system",title:"Values & Motivation",icon:"✦",color:"#fbbf24",trait:"values",desc:"What drives you and what you value in a career",
    _allQuestions:[
      {type:"text",q:"Most important thing in a career:",opts:["Financial security","Making a positive impact","Creative expression","Continuous learning"],ans:1},
      {type:"text",q:"Which resonates most?",opts:["I want financial independence","I want to solve big problems","I want to create beautiful things","I want to understand everything"],ans:0},
      {type:"text",q:"Success to you means:",opts:["Being wealthy","Being recognized","Achieving personal goals","Helping others succeed"],ans:2},
      {type:"text",q:"Which work gives most satisfaction?",opts:["Complex technical challenges","Helping someone","Creating something original","Leading a team"],ans:0},
      {type:"text",q:"You feel most fulfilled when:",opts:["You earn a promotion","You solve a hard problem","You make someone's life easier","You learn something new"],ans:2},
      {type:"text",q:"Which value guides your decisions most?",opts:["Integrity","Ambition","Creativity","Compassion"],ans:0},
      {type:"text",q:"If forced to choose, you'd pick a career that:",opts:["Pays very well but feels meaningless","Pays modestly but feels meaningful","Is easy but boring","Is prestigious but stressful"],ans:1},
      {type:"text",q:"Which matters more to you long-term?",opts:["Job title","Impact of your work","Salary growth","Office comfort"],ans:1},
      {type:"text",q:"When making a tough career decision, you weigh most:",opts:["What pays the most","What aligns with your values","What's easiest","What others expect"],ans:1},
      {type:"text",q:"You'd rather work for:",opts:["A company with high pay, unclear purpose","A company with fair pay, strong purpose","Whichever offers first","A famous brand regardless of purpose"],ans:1},
      {type:"text",q:"Which achievement would feel most meaningful?",opts:["Being the highest earner in your batch","Solving a problem that helps many people","Getting a prestigious title","Winning a competition"],ans:1},
      {type:"text",q:"If you had financial security, you'd still want to work because of:",opts:["Nothing — I'd stop working","Boredom avoidance only","A sense of purpose and contribution","Social status"],ans:2},
      {type:"text",q:"Your ideal legacy would be:",opts:["Being remembered as wealthy","Being remembered as influential","Being remembered as someone who helped others","Not thought about it"],ans:2},
    ]},
  {id:"skill_exposure",title:"Skill Exposure",icon:"◈",color:"#2dd4bf",trait:"skills",desc:"Your real-world skill exposure across domains",
    _allQuestions:[
      {type:"text",q:"Which tools have you used? (most advanced)",opts:["MS Word/Excel only","Programming language (Python/Java)","Design tools (Figma/Photoshop)","Data tools (SQL/Tableau)"],ans:1},
      {type:"text",q:"Have you done any project or internship?",opts:["No experience yet","School/college project","Internship","Freelance / real client work"],ans:1},
      {type:"text",q:"Your coding knowledge:",opts:["None","Basic (HTML/scripts)","Intermediate (small apps)","Advanced (full-stack/ML)"],ans:1},
      {type:"text",q:"Experience with public speaking:",opts:["Very limited","Class presentations","Regular seminars","Competitions / professional"],ans:1},
      {type:"text",q:"Which area have you explored most on your own?",opts:["Technology / Coding","Business / Finance","Arts / Design","Science / Research"],ans:0},
      {type:"text",q:"Online courses or certifications completed:",opts:["None","1–2","3–5","6+"],ans:1},
      {type:"text",q:"Have you ever led or organised a team activity/event?",opts:["Never","Once","A few times","Regularly"],ans:1},
      {type:"text",q:"Experience with data or numbers-heavy work (spreadsheets, analysis):",opts:["None","Basic Excel/Sheets","Comfortable with formulas & charts","Advanced (pivot tables, analysis tools)"],ans:1},
      {type:"text",q:"Have you built or created something people actually used (app, product, content)?",opts:["No","A small class project","Something a few people used","Something with real users/audience"],ans:1},
      {type:"text",q:"Experience with writing (essays, blogs, reports beyond schoolwork):",opts:["None","Occasional school writing","Regular personal writing","Published or shared writing"],ans:1},
      {type:"text",q:"Have you managed money or a budget (personal, event, or project)?",opts:["Never","Occasionally track personal spending","Managed a small budget","Managed a significant budget"],ans:1},
      {type:"text",q:"Exposure to teamwork in competitive settings (hackathons, sports, debates):",opts:["None","Watched others do it","Participated occasionally","Participate regularly / competitively"],ans:1},
      {type:"text",q:"Have you taught or explained something to someone else?",opts:["Rarely","Helped a friend occasionally","Tutored or explained regularly","Formally taught/mentored others"],ans:1},
      {type:"text",q:"Comfort level with public-facing work (presenting, pitching, selling ideas):",opts:["Very uncomfortable","Manageable with preparation","Fairly comfortable","Very comfortable, enjoy it"],ans:1},
    ]},
  {id:"coding_knowledge",title:"Technical & Coding",icon:"⟨⟩",color:"#38bdf8",trait:"technical",desc:"Technical thinking and coding aptitude",
    _allQuestions:[
      {type:"text",q:"What does a loop do in programming?",opts:["Stops program","Repeats a block of code","Defines a variable","Creates a function"],ans:1},
      {type:"text",q:"Which is first in, first out?",opts:["Stack","Queue","Tree","Graph"],ans:1},
      {type:"text",q:"Output of: print(2 ** 3) in Python?",opts:["6","8","9","23"],ans:1},
      {type:"text",q:"HTML stands for:",opts:["High Tech Markup Language","HyperText Markup Language","HyperText Modern Language","High Transfer Markup Language"],ans:1},
      {type:"text",q:"Which is NOT a programming language?",opts:["Python","Java","Linux","Swift"],ans:2},
      {type:"text",q:"What is a function in programming?",opts:["A type of variable","A reusable block of code","A loop structure","A data type"],ans:1},
      {type:"text",q:"What does CSS control on a webpage?",opts:["Logic and behaviour","Structure/content","Visual styling","Server data"],ans:2},
      {type:"text",q:"In programming, what is a 'variable'?",opts:["A fixed constant value","A named container for storing data","A type of error","A comment"],ans:1},
      {type:"text",q:"Which data structure uses key-value pairs?",opts:["Array","Dictionary/Object/Map","Stack","Queue"],ans:1},
      {type:"text",q:"What does SQL primarily do?",opts:["Style webpages","Query and manage databases","Compile code","Design graphics"],ans:1},
      {type:"text",q:"Output of: print(10 % 3) in Python?",opts:["3","1","0","3.33"],ans:1},
      {type:"text",q:"What is 'debugging'?",opts:["Writing new features","Finding and fixing errors in code","Deleting a program","Designing UI"],ans:1},
      {type:"text",q:"Which is a version control tool?",opts:["Git","Excel","Photoshop","Word"],ans:0},
      {type:"text",q:"What does 'API' stand for?",opts:["Application Programming Interface","Advanced Program Instruction","App Process Integration","Automated Program Interaction"],ans:0},
      {type:"text",q:"What is the purpose of an 'if statement' in code?",opts:["Repeat code","Make a decision based on a condition","Store data","Define a function"],ans:1},
    ]},
  {id:"numerical_display",title:"Numerical Ability",icon:"🔢",color:"#2dd4bf",trait:"numeric_display",desc:"Advanced math & quantitative reasoning (scored in basic test)",
    _displayOnly:true,
    questions:[]},
];

export default function AdvancedAnalysis({
  basicCareerScores={}, basicCourseScores={},
  basicCareerResults=[], basicCourseResults=[],
  CAREER_DATA=[], ABROAD_DATA=[], CAT_META={},
  onCareerComplete, onCourseComplete, onNavigate,
  fontSize=15
}) {  // ── Theme & styles — light only, matches the main app's warm paper palette ──
  const C = {
    bg:"#f7f4ed", card:"#ffffff", cardBorder:"#e8e2d2",
    accent:"#d22b44", teal:"#0b8a80", gold:"#c47d0e",
    lavender:"#6d28d9", mint:"#047857", sky:"#1d4ed8",
    pink:"#be185d", orange:"#c2410c",
    textPrimary:"#211d17", textSecondary:"#5c5648", textMuted:"#9c9584",
  };
  const headingPrimary = "#211d17";

  const st = {
    card:(b=C.cardBorder)=>({background:C.card,border:`1.5px solid ${b}`,borderRadius:"18px",
      padding:"18px",marginBottom:"12px",
      boxShadow:"0 1px 2px rgba(33,29,23,0.04), 0 10px 28px -14px rgba(33,29,23,0.12)"}),
    btn:(col=C.accent)=>({background:col,color:"#fff",border:"none",borderRadius:"12px",
      padding:"11px 22px",fontSize:"13.5px",fontWeight:700,cursor:"pointer",
      fontFamily:"inherit",letterSpacing:"0.01em",
      boxShadow:`0 3px 14px ${col}44`,transition:"all 0.18s ease"}),
    btnOut:{background:"transparent",color:C.textSecondary,
      border:`1.5px solid ${C.cardBorder}`,borderRadius:"12px",padding:"9px 18px",
      fontSize:"13px",cursor:"pointer",fontFamily:"inherit",fontWeight:500,
      transition:"all 0.18s ease"},
    tag:(on,col=C.accent)=>({padding:"6px 14px",borderRadius:"20px",fontSize:"12px",
      cursor:"pointer",border:`1.5px solid ${on?col:C.cardBorder}`,
      background:on?`${col}18`:"transparent",color:on?col:C.textSecondary,
      fontWeight:on?700:500,fontFamily:"inherit",letterSpacing:"0.01em"}),
    input:{background:C.card,border:`1.5px solid ${C.cardBorder}`,borderRadius:"12px",
      padding:"10px 14px",color:C.textPrimary,fontSize:"14px",width:"100%",
      outline:"none",fontFamily:"inherit"},
    opt:(sel,col=C.accent)=>({background:sel?`${col}22`:C.bg,
      border:sel?`1px solid ${col}`:`1.5px solid ${C.cardBorder}`,borderRadius:"12px",
      padding:"11px 14px",fontSize:"13px",color:sel?col:C.textPrimary,
      cursor:sel?"default":"pointer",textAlign:"left",fontFamily:"inherit",
      width:"100%",marginBottom:"7px"}),
  };
  
  const PBar=({pct,col=C.lavender})=>(
    <div style={{height:"4px",background:C.cardBorder,borderRadius:"2px",overflow:"hidden",marginBottom:"16px"}}>
      <div style={{height:"100%",width:`${pct}%`,background:`linear-gradient(90deg,${col},"#8b5cf6")`,transition:"width .4s",borderRadius:"2px"}}/>
    </div>
  );


  const [phase, setPhase]       = useState("intro");   // intro | field | test | done
  const [fieldChoice, setFieldChoice] = useState(null); // "career" | "course"
  const [modIdx, setModIdx]     = useState(0);
  const [qIdx,   setQIdx]       = useState(0);
  const [answers, setAnswers]   = useState({});
  const [traits, setTraits]     = useState({});
  const [results, setResults]   = useState([]);

  // ── Shuffle helper — Fisher-Yates ─────────────────────────────────────────
  const shuffleArr=(arr)=>{
    const a=[...arr];
    for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
    return a;
  };
  // How many questions to draw per module each attempt (from the larger pool)
  const MODULE_TEST_COUNT = {cognitive_puzzle:8,pattern_recognition:8};
  const DEFAULT_TEST_COUNT = 6;

  // Shuffled question set — built ONCE per test attempt (see "Start 15 Modules →")
  const [shuffledAdvMods, setShuffledAdvMods] = useState(null);
  const shuffledAdvModsRef = useRef(null);

  const buildShuffledAdvMods=()=>{
    return ADV_MODULES.filter(m=>!m._displayOnly).map(m=>{
      const pool=m._allQuestions||m.questions||[];
      const n=MODULE_TEST_COUNT[m.id]||DEFAULT_TEST_COUNT;
      const picked=shuffleArr([...pool]).slice(0,n);
      return{...m,questions:picked};
    });
  };

  // Only active (non-display-only) modules — use the shuffled set once built,
  // otherwise fall back to a safe default slice so nothing ever renders empty.
  const BASE_ACTIVE_MODS = ADV_MODULES.filter(m => !m._displayOnly);
  const safeMods=(mods)=>mods.map(m=>(m.questions&&m.questions.length)?m:{...m,questions:(m._allQuestions||[]).slice(0,MODULE_TEST_COUNT[m.id]||DEFAULT_TEST_COUNT)});
  const ACTIVE_MODS = safeMods(shuffledAdvModsRef.current||shuffledAdvMods||BASE_ACTIVE_MODS);
  const TOTAL = ACTIVE_MODS.length;
  const totalQ = ACTIVE_MODS.reduce((s,m)=>s+m.questions.length,0);
  const doneQ  = ACTIVE_MODS.slice(0,modIdx).reduce((s,m)=>s+m.questions.length,0)+qIdx;
  const pct    = totalQ>0?Math.round((doneQ/totalQ)*100):0;

  const hasBasicCareer = basicCareerResults.length>0;
  const hasBasicCourse = basicCourseResults.length>0;

  const handleAnswer=(optIdx)=>{
    const mod=ACTIVE_MODS[modIdx];
    const key=`${mod.id}_${qIdx}`;
    // NO correct answer color shown — just store
    const newAns={...answers,[key]:{selected:optIdx,correct:optIdx===mod.questions[qIdx].ans}};
    setAnswers(newAns);
    setTimeout(()=>{
      if(qIdx<mod.questions.length-1){setQIdx(i=>i+1);return;}
      const modScore=Object.entries(newAns).filter(([k])=>k.startsWith(mod.id)).filter(([,v])=>v.correct).length;
      const newTraits={...traits,[mod.trait]:Math.round((modScore/mod.questions.length)*100)};
      setTraits(newTraits);
      const isLast=modIdx>=TOTAL-1;
      if(!isLast){setModIdx(m=>m+1);setQIdx(0);}
      else{computeResults(newAns,newTraits);}
    },350);
  };

  const computeResults=(allAns,t)=>{
    const ts={};
    Object.entries(t).forEach(([k,v])=>{ts[k]=v/100;});

    if(fieldChoice==="course"){
      // Refine ABROAD_DATA using the basic course match as the anchor,
      // with advanced traits applying a bounded modifier (not an independent score).
      const scored=ABROAD_DATA.map((prog,i)=>{
        const analDiff=Math.abs((ts.analytical||0.5)-(prog.analytical_score||5)/10);
        const mathDiff=Math.abs((ts.analytical||0.5)-(prog.math_score||5)/10);
        const creatDiff=Math.abs((ts.creative||0.5)-(prog.creativity_score||5)/10);
        const commDiff=Math.abs((ts.learning||0.5)-(prog.communication_score||5)/10);
        const socDiff=Math.abs((ts.workstyle||0.5)-(prog.social_score||5)/10);
        const avg=(analDiff+mathDiff+creatDiff+commDiff+socDiff)/5; // 0 (great fit) .. 1 (poor fit)
        // basic result (matched by id, not array position) is the anchor
        const basicScore=basicCourseResults.find(p=>p.id===`abroad_${i}`)?.match||50;
        // advanced fit nudges the anchor by at most ±25%, it never overrides it
        const modifier=Math.max(0.8,Math.min(1.25,1+(0.5-avg)*0.5));
        const advMatch=Math.min(99,Math.max(1,Math.round(basicScore*modifier)));
        return{...prog,id:`abroad_${i}`,advMatch};
      }).sort((a,b)=>b.advMatch-a.advMatch);
      setResults(scored);
      setPhase("done");
      if(onCourseComplete)onCourseComplete(scored,t);
    } else {
      // Refine CAREER_DATA using the basic career match as the anchor,
      // with advanced trait/category fit applying a bounded modifier.
      const scored=CAREER_DATA.map(career=>{
        let boostSum=0,boostCount=0;
        Object.entries(TRAIT_WEIGHTS).forEach(([trait,catMap])=>{
          const catBoost=catMap[career.Category];
          if(catBoost){
            const tScore=ts[trait]||0.5;
            // weighted between neutral(1.0) and this trait's full boost, based on how well the person scored
            boostSum+=1+(catBoost-1)*tScore;
            boostCount++;
          }
        });
        const boost=boostCount>0?boostSum/boostCount:1.0; // bounded ~1.0–1.4
        // basic result is the anchor
        const basicMatch=basicCareerResults.find(c=>c.id===career.id)?.match||50;
        // advanced fit nudges the anchor by at most ±25%, it never overrides it
        const modifier=Math.max(0.8,Math.min(1.25,boost));
        const advMatch=Math.min(99,Math.max(1,Math.round(basicMatch*modifier)));
        return{...career,advMatch,boost:Math.round(boost*100)/100};
      }).sort((a,b)=>b.advMatch-a.advMatch);
      setResults(scored);
      setPhase("done");
      if(onCareerComplete)onCareerComplete(scored,t);
    }
  };

  // ── INTRO ─────────────────────────────────────────────────────────────────
  if(phase==="intro")return(
    <div style={{fontFamily:"Plus Jakarta Sans, DM Sans, Inter, system-ui, sans-serif",
      fontSize:`${fontSize}px`,background:C.bg,color:C.textPrimary,minHeight:"60vh",
      transition:"background 0.2s ease, color 0.2s ease"}}>
      <div style={{padding:"18px 20px 16px",borderBottom:`1.5px solid ${C.cardBorder}`,
        background:C.card,marginBottom:"12px"}}>
        <div style={{display:"inline-flex",alignItems:"center",gap:"7px",
          background:`${C.lavender}15`,border:`1.5px solid ${C.lavender}30`,
          borderRadius:"100px",padding:"4px 12px",marginBottom:"10px"}}>
          <span style={{width:"5px",height:"5px",borderRadius:"50%",background:C.lavender,display:"inline-block"}}/>
          <span style={{color:C.lavender,fontSize:"10px",fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase"}}>Advanced Skill Analysis</span>
        </div>
        <h1 style={{color:headingPrimary,margin:"0 0 6px",fontSize:"22px",fontWeight:800,letterSpacing:"-0.02em"}}>Advanced Analysis</h1>
        <p style={{color:C.textSecondary,fontSize:"13px",margin:0,lineHeight:1.6}}>
          15 skill modules — visual reasoning, cognitive tasks, spatial thinking. No answer hints shown.
        </p>
        <div style={{marginTop:"16px"}}>
          <button style={st.btn(C.lavender)} onClick={()=>setPhase("field")}>Choose Test Type →</button>
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))",gap:"7px",marginTop:"6px"}}>
        {ADV_MODULES.map(m=>(
          <div key={m.id} style={{...st.card(m.color+"44"),borderLeft:`3px solid ${m.color}`,padding:"10px"}}>
            <div style={{fontSize:"14px",marginBottom:"3px"}}>{m.icon}</div>
            <div style={{fontWeight:600,fontSize:"10px",marginBottom:"2px"}}>{m.title}</div>
            <div style={{fontSize:"9px",color:C.textSecondary,lineHeight:1.5}}>{m.desc}</div>
            {m._displayOnly&&<div style={{fontSize:"8px",color:m.color,marginTop:"3px",fontWeight:600}}>Scored in Basic Test</div>}
          </div>
        ))}
      </div>
    </div>
  );

  // ── FIELD CHOICE ──────────────────────────────────────────────────────────
  if(phase==="field")return(
    <div style={{maxWidth:"460px",margin:"0 auto",padding:"20px 0"}}>
      <h2 style={{fontSize:"19px",fontWeight:700,marginBottom:"6px"}}>What are you testing for?</h2>
      <p style={{color:C.textSecondary,fontSize:"12px",marginBottom:"16px"}}>Advanced analysis builds on your basic test results — select what to improve</p>
      <div style={{display:"flex",flexDirection:"column",gap:"10px",marginBottom:"18px"}}>
        {[
          ["career","💼 Career Roles","Advanced matching for career roles — builds on your Career Assessment",C.teal,hasBasicCareer,"Complete Career Assessment first to unlock"],
          ["course","✈ Study Abroad","Advanced matching for abroad programs — builds on your Course Test",C.lavender,hasBasicCourse,"Complete Course Test first to unlock"],
        ].map(([id,title,desc,col,unlocked,lockMsg])=>(
          <div key={id} onClick={()=>unlocked&&setFieldChoice(id)}
            style={{...st.card(fieldChoice===id?col:unlocked?C.cardBorder:"#333355"),borderLeft:`3px solid ${fieldChoice===id?col:unlocked?C.cardBorder:"#333355"}`,cursor:unlocked?"pointer":"not-allowed",padding:"14px 16px",background:fieldChoice===id?`${col}10`:C.card,opacity:unlocked?1:0.6,transition:"all .2s"}}>
            <div style={{display:"flex",alignItems:"center",gap:"10px",marginBottom:"4px"}}>
              <div style={{width:"14px",height:"14px",borderRadius:"50%",border:`2px solid ${col}`,background:fieldChoice===id?col:"transparent",flexShrink:0}}/>
              <div style={{fontWeight:600,fontSize:"13px",color:fieldChoice===id?col:C.textPrimary}}>{title}</div>
              {!unlocked&&<span style={{fontSize:"10px",color:"#ef4444",marginLeft:"auto"}}>🔒 Locked</span>}
            </div>
            <div style={{fontSize:"11px",color:C.textSecondary,paddingLeft:"24px"}}>{unlocked?desc:lockMsg}</div>
          </div>
        ))}
      </div>
      <div style={{display:"flex",gap:"8px"}}>
        <button style={st.btnOut} onClick={()=>setPhase("intro")}>← Back</button>
        <button style={{...st.btn(C.lavender),opacity:fieldChoice?1:0.5}} disabled={!fieldChoice}
          onClick={()=>{
            const sm=buildShuffledAdvMods();
            shuffledAdvModsRef.current=sm;
            setShuffledAdvMods(sm);
            setModIdx(0);setQIdx(0);setAnswers({});setTraits({});setPhase("test");
          }}>
          Start 15 Modules →
        </button>
      </div>
    </div>
  );

  // ── TEST ──────────────────────────────────────────────────────────────────
  if(phase==="test"){
    const mod=ACTIVE_MODS[modIdx];
    const q=mod.questions[qIdx];
    const answered=answers[`${mod.id}_${qIdx}`];
    const Visual=q.visual;
    return(
      <div style={{fontFamily:"Plus Jakarta Sans, DM Sans, Inter, system-ui, sans-serif",fontSize:`${fontSize}px`,background:C.bg,color:C.textPrimary,minHeight:"60vh"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"4px"}}>
          <div style={{fontSize:"10px",letterSpacing:"2px",textTransform:"uppercase",color:mod.color}}>{mod.title}</div>
          <div style={{fontSize:"10px",color:C.textSecondary}}>Mod {modIdx+1}/{TOTAL} · Q{qIdx+1}/{mod.questions.length} · {pct}%</div>
        </div>
        <PBar pct={pct} col={mod.color}/>
        <div style={{...st.card(mod.color+"55"),borderLeft:`3px solid ${mod.color}`,marginBottom:"10px"}}>
          <div style={{fontSize:"10px",color:mod.color,marginBottom:"5px",fontWeight:600}}>{mod.icon} {mod.title}</div>
          {Visual&&<Visual/>}
          <div style={{fontSize:"14px",fontWeight:600,lineHeight:1.5,color:C.textPrimary}}>{q.q}</div>
          {q.hint&&<div style={{fontSize:"10px",color:C.textMuted,marginTop:"5px"}}>💡 {q.hint}</div>}
        </div>
        <div>
          {q.opts.map((opt,i)=>{
            const sel=answered?.selected===i;
            // NO correct answer color — only selected highlight
            return(
              <button key={i} disabled={!!answered} onClick={()=>handleAnswer(i)}
                style={st.opt(sel,mod.color)}>
                <span style={{opacity:0.4,marginRight:"8px"}}>{["A","B","C","D"][i]}.</span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>
        <div style={{display:"flex",gap:"4px",justifyContent:"center",marginTop:"12px",flexWrap:"wrap"}}>
          {ACTIVE_MODS.map((m,i)=>(
            <div key={m.id} style={{width:"6px",height:"6px",borderRadius:"50%",background:i<modIdx?C.mint:i===modIdx?m.color:C.cardBorder,transition:"background .3s"}}/>
          ))}
        </div>
      </div>
    );
  }

  // ── DONE ──────────────────────────────────────────────────────────────────
  if(phase==="done"){
    const top=results.slice(0,10);
    const strongTraits=[...Object.entries(traits)].sort((a,b)=>b[1]-a[1]).slice(0,5);
    const isAbroad=fieldChoice==="course";
    return(
      <div>
        <div style={{textAlign:"center",marginBottom:"14px"}}>
          <div style={{fontSize:"28px",marginBottom:"5px"}}>🎯</div>
          <h2 style={{fontSize:"18px",fontWeight:700,margin:"0 0 3px"}}>Analysis Complete — {isAbroad?"Study Abroad":"Career"} Results</h2>
          <p style={{color:C.textSecondary,fontSize:"11px"}}>Results saved to Adv. Results tab</p>
        </div>
        {/* Trait scores mini grid */}
        <div style={{...st.card(),marginBottom:"10px"}}>
          <div style={{fontWeight:600,fontSize:"11px",marginBottom:"8px"}}>Your Cognitive Profile</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(110px,1fr))",gap:"5px"}}>
            {ACTIVE_MODS.slice(0,8).map(m=>{
              const score=traits[m.trait]||0;
              return(<div key={m.id} style={{background:C.bg,borderRadius:"12px",padding:"7px",textAlign:"center"}}>
                <div style={{fontSize:"11px",marginBottom:"2px"}}>{m.icon}</div>
                <div style={{fontSize:"8px",color:C.textSecondary,marginBottom:"3px"}}>{m.title.split(" ")[0]}</div>
                <div style={{height:"3px",background:C.cardBorder,borderRadius:"2px",overflow:"hidden",marginBottom:"2px"}}><div style={{height:"100%",width:`${score}%`,background:m.color,borderRadius:"2px"}}/></div>
                <div style={{fontSize:"10px",fontWeight:700,color:m.color}}>{score}%</div>
              </div>);
            })}
          </div>
        </div>
        {/* Top 5 results */}
        <div style={{fontWeight:600,fontSize:"12px",marginBottom:"7px"}}>Top {isAbroad?"Study Abroad Programs":"Career Matches"} — Advanced Score</div>
        {top.slice(0,5).map((item,i)=>{
          if(isAbroad)return(
            <div key={i} style={{...st.card(`${C.lavender}44`),display:"flex",alignItems:"center",gap:"9px",borderLeft:`3px solid ${C.lavender}`,marginBottom:"7px",padding:"11px 13px",cursor:"pointer"}}
              onClick={()=>onNavigate&&onNavigate("abroad")}>
              <div style={{width:"22px",height:"22px",borderRadius:"50%",background:`${C.lavender}22`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"10px",flexShrink:0}}>✈</div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontWeight:600,fontSize:"12px"}}>{item.degree_name}</div>
                <div style={{fontSize:"10px",color:C.textSecondary,marginTop:"1px"}}>{item.major} · {item.field} · {item.program_level}</div>
                <div style={{fontSize:"10px",color:C.mint,fontWeight:600,marginTop:"1px"}}>{item.estimated_salary}</div>
              </div>
              <div style={{textAlign:"right",flexShrink:0}}>
                <div style={{fontSize:"16px",fontWeight:700,color:C.lavender}}>{item.advMatch}%</div>
                <div style={{fontSize:"9px",color:C.textMuted}}>tap → abroad</div>
              </div>
            </div>
          );
          const meta=CAT_META[item.Category]||{color:C.textMuted,icon:"◉"};
          return(
            <div key={item.id} style={{...st.card(meta.color+"44"),display:"flex",alignItems:"center",gap:"9px",borderLeft:`3px solid ${meta.color}`,marginBottom:"7px",padding:"11px 13px",cursor:"pointer"}}
              onClick={()=>onNavigate&&onNavigate("pathway",item.Career_name)}>
              <div style={{width:"22px",height:"22px",borderRadius:"50%",background:`${meta.color}22`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"10px",flexShrink:0}}>{meta.icon}</div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontWeight:600,fontSize:"12px"}}>{item.Career_name}</div>
                <div style={{fontSize:"10px",color:C.textSecondary,marginTop:"1px"}}>{item.Category} · {item.salary_range_india||"–"}</div>
              </div>
              <div style={{textAlign:"right",flexShrink:0}}>
                <div style={{fontSize:"16px",fontWeight:700,color:meta.color}}>{item.advMatch}%</div>
                <div style={{fontSize:"9px",color:C.textMuted}}>tap → pathway</div>
              </div>
            </div>
          );
        })}
        <div style={{display:"flex",gap:"8px",marginTop:"10px",flexWrap:"wrap"}}>
          <button style={st.btn(C.lavender)} onClick={()=>onNavigate&&onNavigate("advresults")}>View in Adv. Results →</button>
          <button style={st.btn(isAbroad?C.lavender:C.teal)} onClick={()=>{shuffledAdvModsRef.current=null;setShuffledAdvMods(null);setPhase("field");setResults([]);setTraits({});setFieldChoice(null);}}>Test Other Type</button>
        </div>
      </div>
    );
  }
  // Fallback
  return null;
}
