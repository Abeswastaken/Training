/* ============ LADDER: every symbol you can draw, what it stands for and how it behaves ============
 T[type]: name, short (what a new one is called), cat, kind "in" a switch or contact, "out" a load, "x" something the drawing brings along
  sym        its symbol in lad_sym.js, or sym(p,B)      sub(p,B) the small text under it
  coil       contacts follow it: all those with the same name. pulled(s): are its contacts thrown, timed(s): are its timed contacts thrown
  on(p,B)    is this contact closed, as long as nothing is wrong with it
  el, step, init, set, vis, do, flip, hold   the same as in wire_parts.js. In set, a list of values or [from,to,step,unit]
 Every symbol has two ends: 1 on the left, 2 on the right.
 The model of the electricity is wire_sim.js. Ohms and amps are those of the same parts on the Wiring Board, coils scaled to their volts. */
const TM2=[["1",-26,0,"left side"],["2",26,0,"right side"]];
function termsOf(p){return p.tm||T[p.type].terms}

/* who belongs to whom on this drawing: coils by their name and in their order (no), overload heaters by their name, the thermostat, and all parts by their kind */
function LC(B){const c=B._lc;if(c&&c.v===B.ver)return c;const m={v:B.ver,coil:new Map(),no:new Map(),olh:new Map(),by:new Map(),th:null,line:null};
 B.parts.forEach(p=>{const t=T[p.type],l=m.by.get(p.type);if(l)l.push(p);else m.by.set(p.type,[p]);if(t.coil){m.no.set(p.id,m.no.size);if(!m.coil.has(p.label))m.coil.set(p.label,p)}if(p.type==="olh"&&!m.olh.has(p.label))m.olh.set(p.label,p);if(p.type==="tstat")m.th=p;if(p.type==="line")m.line=p});return B._lc=m}
const byT=(B,t)=>LC(B).by.get(t)||[];
/* is a motor of one of these kinds turning. slip: it turns, but what it drives doesn't */
const turns=(B,...k)=>k.some(t=>byT(B,t).some(p=>(p.st.w||0)>.45&&!p.st.slip));
/* the coil a contact belongs to */
const coilFor=(p,B)=>LC(B).coil.get(p.label)||null;

/* ---------- what is around the drawing: weather, rooms, pressures, flames, water ---------- */
/* pressures in psig at a saturation temperature, from the property tables the refrigeration pages use: R-410A for air conditioners and heat pumps, R-404A for coolers and freezers */
const PT410=[[-20,26.9],[0,48.9],[20,78.7],[40,118.4],[60,170.1],[80,235.6],[100,317.2],[120,417.7],[140,541.2],[150,611.5],[160,693]],
 PT404=[[-40,4.3],[-30,9.6],[-20,16],[-10,23.6],[0,32.6],[10,43.1],[20,55.3],[30,69.3],[40,85.4],[50,103.6],[60,124.2],[70,147.4],[80,173.4],[90,202.4],[100,234.7],[110,270.4],[120,309.9],[130,353.6],[150,455]];
const psat=(a,t)=>{t=clampv(t,a[0][0],a[a.length-1][0]);for(let i=1;i<a.length;i++)if(t<=a[i][0]){const [x,p]=a[i-1],[y,q]=a[i];return p+(q-p)*(t-x)/(y-x)}return a[a.length-1][1]};
const newEnv=o=>Object.assign({Tout:95,room:77,pd:236,ps:236,duct:75,coil:75,frost:0,box:38,water:150,min:600,flame:false,gas:true,flow:false,wet:false,low:false,smoke:false},o||{});

const T={};
/* ---------- switches and contacts ---------- */
const swEl=(p,c,B)=>{const s=p.st;c.sw("1","2",T[p.type].on(p,B)&&!s.fail||!!s.stuck,{r:s.r1||RON,k:"c",sym:"no",nm:p.label})};
const tIn=(type,name,short,cat,sym,o)=>{T[type]={name,short,cat,kind:"in",sym,terms:TM2,w:0,h:0,init:()=>({}),vis:()=>"",el:swEl,...o}};

/* contacts of a relay, a contactor, a timer or a clock */
const relOn=(p,B)=>{const c=coilFor(p,B);return !!c&&!!T[c.type].pulled(c.st)},timOn=(p,B)=>{const c=coilFor(p,B);return !!c&&!!(T[c.type].timed||T[c.type].pulled)(c.st)};
tIn("no","Contact, normally open","CR","Contacts","no",{on:relOn});
tIn("nc","Contact, normally closed","CR","Contacts","nc",{on:(p,B)=>!relOn(p,B)});
/* a timer that waits when it starts moves its contacts up late, one that waits when it stops lets them fall late: the arrow says which */
const late=(p,B)=>{const c=B&&coilFor(p,B);return c&&c.type==="tdo"};
tIn("tno","Timed contact, normally open","TD","Contacts",(p,B)=>late(p,B)?"tnoD":"tnoU",{on:timOn,sub:(p,B)=>{const c=coilFor(p,B);return c&&c.st.s?secTxt(c.st.s):""}});
tIn("tnc","Timed contact, normally closed","TD","Contacts",(p,B)=>late(p,B)?"tncD":"tncU",{on:(p,B)=>!timOn(p,B),sub:(p,B)=>{const c=coilFor(p,B);return c&&c.st.s?secTxt(c.st.s):""}});
tIn("es","End switch of a damper or a valve","DM","Contacts","es",{on:relOn,sub:()=>"opens it"});
tIn("ol","Overload contact","OL","Safeties","nc",{init:()=>({h:0}),on:p=>!p.st.trip,
 /* its heater lies in the motor's line: x is how many times the motor's own amps go through it. Class 20: a stalled motor trips it in about 15 s */
 step(p,S,B){const s=p.st,q=LC(B).olh.get(p.label),m=q?null:B.parts.find(r=>r.label===s.mot&&T[r.type].mot)||B.parts.find(r=>T[r.type].mot);if(s.trip)return;const fla=q?q.st.fla||7.2:m?motFla(m):0,i=q?S.i(q,"h"):m?S.i(m,"m"):0;s.h=fla?heatUp(s.h||0,i/fla,S.dt,270):0;if(s.h>(s.weak?.65:1.35)){s.trip=true;s.h=0;S.flip();B.say(`${p.label} tripped: the motor drew too much current for too long.`,"warn")}},
 vis:p=>p.st.trip?"its reset button has popped out":"its reset button is in",do:[["Push the reset button",p=>{p.st.trip=false;p.st.h=0},p=>p.st.trip]]});
tIn("olh","Overload heater","OL","Loads","ol",{init:()=>({fla:7.2}),series:1,el(p,c){c.sw("1","2",!p.st.open,{r:.05,k:"h",sym:"ol",nm:p.label})},set:[["fla","Set to",[1,30,.1,"A"]]],on:p=>!p.st.open,
 vis:p=>`its dial stands at ${p.st.fla} A`});

/* buttons and switches for a hand. seen: their position can be seen from outside, whatever their contacts do */
tIn("pbno","Push button, normally open","START","Switches","pbno",{on:p=>!!p.st.in,hold:true,seen:true});
tIn("pbnc","Push button, normally closed","STOP","Switches","pbnc",{on:p=>!p.st.in,hold:true,seen:true});
tIn("sw","Switch","SW","Switches","tog",{seen:true,init:()=>({in:false}),on:p=>!!p.st.in,flip:p=>{p.st.in=!p.st.in},vis:p=>p.st.in?"on":"off"});
/* a selector has one contact for each position. They share the knob: turning one turns all with the same name */
const selT=(type,at,list,name,short)=>tIn(type,name,short,"Switches","sel",{seen:true,init:()=>({pos:list[list.length>2?1:0]}),at,list,on:p=>p.st.pos===at,sub:()=>at,flips:p=>list.map(q=>[p.st.pos===q?`It is on ${q}`:`Turn it to ${q}`,(r,B)=>T[type].turn(r,q,B)]),
 turn(p,q,B){B.parts.forEach(r=>{if(r.label===p.label&&T[r.type].list===list)r.st.pos=q})},vis:p=>`on ${p.st.pos}`});
const HOA=["HAND","OFF","AUTO"],RJ=["RUN","JOG"];
selT("hand","HAND",HOA,"Hand-off-auto switch, HAND contact","HOA");selT("auto","AUTO",HOA,"Hand-off-auto switch, AUTO contact","HOA");
selT("srun","RUN",RJ,"Run-jog switch, RUN contact","SEL");selT("sjog","JOG",RJ,"Run-jog switch, JOG contact","SEL");
tIn("tclk","Time clock contact","CLOCK","Switches","tclk",{seen:true,init:()=>({in:true}),on:p=>!!p.st.in,flip:p=>{p.st.in=!p.st.in},vis:p=>p.st.in?"on":"off"});
tIn("door","Door switch","DOOR","Switches","ls",{seen:true,init:()=>({in:true}),on:p=>!!p.st.in,flip:p=>{p.st.in=!p.st.in},vis:p=>p.st.in?"the door holds it in":"the door is open"});

/* the contacts of the thermostat: they all belong to one thermostat (type tstat), which has no line of its own */
const thC=(type,k,l,name,sym)=>tIn(type,name,"TSTAT","Thermostat",sym,{on:(p,B)=>{const h=LC(B).th;return !!h&&!!h.st[k]},sub:()=>l,letter:l,noname:1});
thC("ty","y","Y","Thermostat Y: cooling","tc");thC("tg","g","G","Thermostat G: fan","fan");thC("tw","wh","W","Thermostat W: heating","th");thC("ty2","y2","Y2","Thermostat Y2: second stage of cooling","tc");thC("tw2","w2","W2","Thermostat W2: more heat","th");thC("to","o","O","Thermostat O: reversing valve in cooling","tc");thC("tb","b","B","Thermostat B: reversing valve in heating","th");
T.tstat={name:"Thermostat",short:"TSTAT",cat:"",kind:"x",terms:[],w:0,h:0,init:()=>({mode:"cool",fan:"auto",sp:72}),el(){},
 step(p,S,B){const s=p.st,t=S.env?S.env.room:75,by=LC(B).by,hp=by.has("to")||by.has("tb"),k=()=>[s.y,s.y2,s.g,s.o,s.b,s.wh,s.w2].map(x=>x?1:0).join(""),was=k();if(s.dead){s.y=s.y2=s.g=s.o=s.b=s.wh=s.w2=false;if(k()!==was)S.flip();return}
  const cl=s.mode==="cool",ht=s.mode==="heat",em=s.mode==="em heat",c=cl&&(s.c1?t>s.sp-.4:t>=s.sp+.6),c2=c&&(s.y2?t>s.sp+.9:t>=s.sp+2.5),h=(ht||em)&&(s.h1?t<s.sp+.4:t<=s.sp-.6),h2=h&&(s.w2?t<s.sp-.9:t<=s.sp-2.5);
  s.c1=c;s.h1=h;s.y=c||hp&&ht&&h;s.y2=c2;s.o=cl;s.b=ht;s.wh=hp?false:h;s.w2=hp?em?h:h2:h2;s.g=s.fan==="on"||c||hp&&h;if(k()!==was)S.flip()},
 vis:p=>`${p.st.mode}${p.st.mode==="off"?"":`, set to ${p.st.sp}`}${p.st.fan==="on"?", fan on":""}`};

/* switches that something else moves. x(e,B,p): what they sense, rise: they close when it rises (otherwise they open), hi and lo: where they act,
   hand: they stay open until somebody resets them, was: closed on a machine at rest.
   Faults: st.dial the number its dial really stands at (the drawing goes on showing hi), st.drift so many units off */
const degF=v=>(v<0?"−":"")+Math.abs(Math.round(v))+"°F",psi=v=>Math.round(v)+" psig";
const sens=(type,name,short,cat,sym,o)=>tIn(type,name,short,cat,sym,{init:()=>({in:!o.rise,hi:o.hi,lo:o.lo}),on:p=>!!p.st.in,safe:o.safe,x:o.x,rise:o.rise,u:o.u,set:[["hi",o.rise?"Closes at":"Opens at",[...o.r,o.u===psi?"psig":"°F"]],["lo",o.rise?"Opens at":"Closes at",[...o.r,o.u===psi?"psig":"°F"]]].slice(0,o.hand?1:2),
 sub:p=>o.u(p.st.hi),
 step(p,S,B){const s=p.st,x=o.x(S.env||{},B,p);if(x==null)return;const hi=(s.dial||s.hi)+(s.drift||0),lo=Math.min(s.lo+(s.dial?s.dial-s.hi:0),hi-.5),n=o.rise?(s.in?x>lo:x>=hi):s.in?x<hi:!o.hand&&x<=lo;if(n===!!s.in)return;s.in=n;S.flip();if(o.safe)B.say(n?`${p.label} has closed again at ${o.u(x)}.`:`${p.label} opened at ${o.u(x)}.`,n?"":"warn")},
 ...(o.hand?{vis:p=>p.st.in?"its reset button is in":"its reset button has popped out",do:[["Push the reset button",p=>{p.st.in=true},p=>!p.st.in]]}:{}),...o.more});
/* a yes or no instead of a number */
const flagT=(type,name,short,cat,sym,o)=>tIn(type,name,short,cat,sym,{init:()=>({in:!!o.was}),on:p=>!!p.st.in,safe:o.safe,step(p,S,B){const s=p.st,n=!!o.x(S.env||{},B,p);if(n===!!s.in){s.td=0;return}s.td=(s.td||0)+S.dt;B.slow=true;if(s.td<(o.t||.05))return;s.in=n;s.td=0;S.flip();if(o.safe)B.say(`${p.label} ${n?"has closed again":o.say||"opened"}.`,n?"":"warn")},...o.more});

sens("hps","High pressure switch","HPS","Safeties","ph",{x:e=>e.pd,hi:610,lo:420,r:[100,650,5],u:psi,safe:1});
sens("lps","Low pressure switch","LPS","Safeties","pl",{x:e=>e.ps,rise:1,hi:95,lo:50,r:[0,150,1],u:psi,safe:1,more:{init:()=>({in:true,hi:95,lo:50}),sub:p=>psi(p.st.lo)}});
sens("lpc","Low pressure control","LPC","Controls","pl",{x:e=>e.ps,rise:1,hi:20,lo:3,r:[0,90,1],u:psi,more:{sub:p=>`${p.st.lo} to ${psi(p.st.hi)}`,vis:p=>`set to ${p.st.hi} and ${p.st.lo}`}});
sens("fcc","Fan cycling control on the high side","FCC","Controls","plO",{x:e=>e.pd,rise:1,hi:300,lo:200,r:[80,450,5],u:psi});
sens("lim","High limit in a furnace or a duct heater","LIMIT","Safeties","tl",{x:e=>e.duct,hi:200,lo:175,r:[100,250,5],u:degF,safe:1});
sens("roll","Rollout switch, manual reset","ROLLOUT","Safeties","tl",{x:e=>e.roll?400:80,hi:300,lo:100,r:[200,400,10],u:degF,safe:1,hand:1,more:{sub:()=>"manual reset",set:undefined}});
sens("fsw","Fan switch of a fan and limit control","FAN","Controls","tc",{x:e=>e.duct,rise:1,hi:130,lo:90,r:[70,160,5],u:degF});
sens("hl","High limit on a boiler, manual reset","HI LIMIT","Safeties","tl",{x:e=>e.water,hi:200,lo:160,r:[140,240,5],u:degF,safe:1,hand:1});
sens("op","Operating control on a boiler","OPER","Controls","tl",{x:e=>e.water,hi:180,lo:170,r:[100,220,5],u:degF,more:{vis:p=>`its dial stands at ${degF(p.st.dial||p.st.hi)}`}});
sens("tsc","Cooling thermostat, line voltage","T'STAT","Controls","tc",{x:e=>e.room,rise:1,hi:76,lo:74,r:[50,95,1],u:degF,more:{vis:p=>`set to ${p.st.hi}`}});
sens("tsh","Heating thermostat, line voltage","T'STAT","Controls","th",{x:e=>e.room,hi:70,lo:68,r:[40,90,1],u:degF,more:{sub:p=>degF(p.st.lo),vis:p=>`set to ${p.st.lo}`}});
sens("ods","Outdoor thermostat, closes in the cold","ODT","Controls","th",{x:e=>e.Tout,hi:45,lo:40,r:[-10,80,1],u:degF,more:{sub:p=>degF(p.st.lo)}});
sens("bts","Box thermostat","T'STAT","Controls","tc",{x:e=>e.box,rise:1,hi:-6,lo:-10,r:[-30,60,1],u:degF,more:{sub:p=>degF(p.st.lo),vis:p=>`set to ${degF(p.st.lo)}`}});
sens("dft","Defrost thermostat, closes on a cold coil","DFT","Controls","tc2",{x:e=>e.coil,hi:55,lo:31,r:[10,90,1],u:degF,more:{init:()=>({in:false,hi:55,lo:31}),sub:p=>degF(p.st.lo)}});
sens("dtt","Defrost termination, closes on a warm coil","TERM","Controls","tc",{x:e=>e.coil,rise:1,hi:55,lo:40,r:[10,90,1],u:degF});
sens("fdt","Fan delay thermostat, closes on a cold coil","FAN DLY","Controls","tc2",{x:e=>e.coil,hi:40,lo:25,r:[0,70,1],u:degF,more:{init:()=>({in:false,hi:40,lo:25}),sub:p=>degF(p.st.lo)}});
sens("fzs","Freezestat, manual reset","FREEZE","Safeties","pl",{x:e=>e.duct,rise:1,hi:50,lo:38,r:[30,70,1],u:degF,safe:1,more:{sym:"tcF",init:()=>({in:true,hi:50,lo:38}),sub:p=>degF(p.st.lo),
 step(p,S,B){const s=p.st,x=(S.env||{}).duct;if(s.in&&x<=s.lo+(s.drift||0)){s.in=false;S.flip();B.say(`${p.label} opened at ${degF(x)}.`,"warn")}},vis:p=>p.st.in?"its reset button is in":"its reset button has popped out",do:[["Push the reset button",(p,B)=>{if(!B.env||B.env.duct>p.st.lo)p.st.in=true},p=>!p.st.in]]}});
flagT("aps","Air proving switch","AIR PS","Safeties","pd",{x:(e,B)=>e.air===false?false:turns(B,...byT(B,"inducer").length?["inducer"]:byT(B,"exh").length?["exh"]:["blower","mtr"]),t:.7});
flagT("fs","Flow switch, closes on flow","FLOW","Safeties","fsO",{x:e=>e.flow,t:.6});
flagT("fsn","Flow switch, opens on flow","FLOW","Controls","fsC",{x:e=>!e.flow,t:.6,was:1});
flagT("lwco","Low water cutoff","LWCO","Safeties","fl2",{x:e=>!e.low,was:1,safe:1,t:.6});
flagT("lwn","Low water cutoff, alarm contact","LWCO","Safeties","flA",{x:e=>e.low,t:.6});
flagT("fl","Float switch in the drain pan","FLOAT","Safeties","fl",{x:e=>!e.wet,was:1,safe:1,more:{vis:p=>p.st.in?"the drain pan is dry":"the drain pan is full of water"}});
flagT("sd","Smoke detector contact","SMOKE","Safeties","sd",{x:e=>!e.smoke,was:1,safe:1});

/* ---------- loads ---------- */
const VLT=["v","Made for",[24,120,208,240],"V"];
const tOut=(type,name,short,cat,sym,o)=>{T[type]={name,short,cat,kind:"out",sym,terms:TM2,w:0,h:0,init:()=>({v:24}),set:[VLT],vis:()=>"",...o}};
/* coils at 24 V: ohms and reactance while the iron stands open and once it has closed, the ohms a meter finds, volts to pull in and to let go */
const COILS={relay:{out:[17.5,19.5],in:[20,57],dc:17.5,pick:19,drop:9},starter:{out:[11,26.6],in:[18,126.7],dc:11,pick:18,drop:11},lock:{out:[230,250],in:[260,300],dc:230,pick:16,drop:6}};
const coilT=(K,o)=>({coil:1,pulled:s=>!!((s.in||s.push)&&!s.jam||s.weld),K,
 /* a coil whose iron can't close goes on taking the current of the first moment */
 el(p,c){const s=p.st,q=(s.v/24)**2,z=s.in&&!s.jam||s.weld?K.in:K.out;if(s.coil==="open")return;c.z("1","2",s.coil==="short"?{r:.6*q,x:0,dc:.6*q,k:"coil",sym:"coil",nm:p.label}:{r:z[0]*q,x:z[1]*q,dc:K.dc*q,k:"coil",sym:"coil",nm:p.label})},
 step(p,S,B){const s=p.st,v=S.v(p,"1","2")*24/s.v,n=LC(B).no.get(p.id);
  /* no two coils are equally fast. Otherwise two relays that lock each other out would buzz for ever when both get their voltage at the same moment */
  s.tw=!s.in&&v>=K.pick?(s.tw||0)+S.dt:0;if(!s.coil&&s.tw&&n&&s.tw<n*.012+.001)B.moved=true;else if(!s.coil)pullIn(p,S,B,v,K.pick,K.drop);else if(s.in){s.in=false;S.flip()}
  if(s.coil!=="open"&&(v>38||s.coil==="short"&&s.v>24&&v>12)){s.hc=(s.hc||0)+S.dt*(v/38)**2*(s.coil==="short"?4:1);if(s.hc>1.2){s.coil="open";s.burnt=true;S.flip();B.say(`Smoke. The ${s.v} V coil of ${p.label} burned out.`,"bad")}}},
 vis:p=>((p.st.in||p.st.push)&&!p.st.jam||p.st.weld?"pulled in":"out")+(p.st.burnt?", coil burnt":""),...o});
tOut("coil","Relay coil","CR","Coils","coil",coilT(COILS.relay));
tOut("mcoil","Contactor or starter coil","M","Coils","coil",coilT(COILS.starter,{do:[["Push it in with an insulated tool",p=>{p.st.push=true},p=>!p.st.in&&!p.st.push],["Let go",p=>{p.st.push=false},p=>p.st.push]]}));
tOut("lock","Lockout relay coil, high ohms","LR","Coils","coil",coilT(COILS.lock));
const secTxt=s=>s<90?`${+s.toFixed(1)} s`:s%60?`${Math.floor(s/60)} min ${Math.round(s%60)} s`:`${s/60} min`;
const DLYS=["s","Delay",[2,5,10,15,20,30,45,60,90,120,180,300,600,1800,3600,5400],secTxt];
/* timers have a small light. It blinks while they count */
tOut("td","Timer coil, delay on start","TD","Coils","coil",{coil:1,init:()=>({v:24,s:30,t:0}),set:[DLYS,VLT],pulled:s=>!!s.in,timed:s=>!!s.out,sub:p=>secTxt(p.st.s),
 el(p,c){const s=p.st,q=(s.v/24)**2;if(!s.open)c.z("1","2",{r:300*q,x:0,dc:300*q,k:"coil",sym:"coil",nm:p.label})},
 step(p,S,B){const s=p.st,on=S.v(p,"1","2")>s.v*.75&&!s.open;if(on!==!!s.in){s.in=on;s.t=0;S.flip()}if(on&&!s.out&&!s.jam){s.t+=S.dt;if(s.s<900)B.slow=true;if(s.t>=s.s-1e-6){s.out=true;S.flip()}}if(!on&&s.out){s.out=false;S.flip()}},
 vis:p=>p.st.in?p.st.out?"its light is on":"its light blinks":"its light is off"});
tOut("tdo","Timer coil, delay on stop","TD","Coils","coil",{coil:1,init:()=>({v:24,s:30,t:0}),set:[DLYS,VLT],pulled:s=>!!s.in,timed:s=>!!s.out,sub:p=>secTxt(p.st.s),
 el:(p,c)=>T.td.el(p,c),
 step(p,S,B){const s=p.st,on=S.v(p,"1","2")>s.v*.75&&!s.open;if(on!==!!s.in){s.in=on;s.t=0;S.flip()}if(on&&!s.out&&!s.jam){s.out=true;S.flip()}if(!on&&s.out){s.t+=S.dt;if(s.s<900)B.slow=true;if(s.t>=s.s-1e-6){s.out=false;S.flip()}}},
 vis:p=>p.st.in?"its light is on":p.st.out?"its light blinks":"its light is off"});
/* a defrost clock: a motor turns a dial, its pins throw the contacts. The other coil lets it go back early */
tOut("ck","Defrost clock motor","DT","Coils","tm",{coil:1,init:()=>({v:240,d:false,t:0,fs:45}),set:[["fs","Ends at the latest after",[15,30,45,60,75,90,105],"min"],VLT],pulled:s=>!!s.d,sub:()=>"clock motor",
 el(p,c){const s=p.st,q=(s.v/240)**2;if(!s.open)c.z("1","2",{r:9000*q,x:9000*q,dc:7600*q,k:"coil",sym:"tm",nm:p.label})},
 step(p,S,B){const s=p.st,e=S.env,run=S.v(p,"1","2")>s.v*.7&&!s.dead&&!s.open;if(run&&e){e.min=((e.min||0)+S.dt/60)%1440;const q=e.min%360;if(!s.d&&q>=240&&q<240+S.dt/60+1e-6)T.ck.go(p,S,B)}if(s.d&&run){s.t+=S.dt/60;if(s.t>=s.fs){s.d=false;S.flip();B.say(`The clock ended the defrost at its limit of ${s.fs} min.`)}}},
 go(p,S,B){const s=p.st;s.d=true;s.t=0;if(S)S.flip();else B.changed();B.say("The clock has started a defrost.")},vis:p=>p.st.d?"its pointer is in defrost":"its pointer is in refrigeration",
 do:[["Turn the dial to start a defrost",(p,B)=>T.ck.go(p,null,B),p=>!p.st.d],["Turn the dial past the defrost",p=>{p.st.d=false},p=>p.st.d]]});
tOut("ckr","Release solenoid of a defrost clock","DT","Loads","sol",{init:()=>({v:240}),sub:()=>"ends defrost",
 el(p,c){const q=(p.st.v/240)**2;if(!p.st.open)c.z("1","2",{r:900*q,x:600*q,dc:620*q,k:"coil",sym:"sol",nm:p.label})},
 step(p,S,B){const s=p.st,on=S.v(p,"1","2")>s.v*.7&&!s.open;if(on!==!!s.on){s.on=on;S.flip()}const c=LC(B).coil.get(p.label);if(on&&c&&c.type==="ck"&&c.st.d){c.st.d=false;S.flip();B.say(`Defrost ended by temperature after ${Math.round(c.st.t)} min.`)}}});
/* a motor that opens a damper or a valve in 15 s. Its end switch closes when it is all the way open */
tOut("dmp","Damper motor with an end switch","DM","Loads","mo",{coil:1,init:()=>({v:120,pos:0}),pulled:s=>!!s.end&&!s.endfail||!!s.endstuck,sub:()=>"opens in 15 s",
 el(p,c){const q=(p.st.v/24)**2;if(!p.st.open)c.z("1","2",{r:58*q,x:47*q,dc:52*q,k:"m",sym:"mot1",nm:p.label})},
 step(p,S,B){const s=p.st,on=S.v(p,"1","2")>s.v*.7&&!s.open&&!s.stuck,q=clampv(s.pos+(on?S.dt/15:-S.dt/10),0,1);if(q!==s.pos){s.pos=q;B.slow=true}const e=s.end?q>.9:q>=.99;if(e!==!!s.end){s.end=e;S.flip()}},
 vis:p=>p.st.pos>.95?"open":p.st.pos>.05?"half open":"closed"});
/* intermittent pilot: it sparks, lights the pilot, proves its flame, and only then closes the contact for the main valve. It gives up after 90 s */
tOut("ign","Ignition control","IGN","Loads","box",{coil:1,init:()=>({v:24,t:0}),set:undefined,pulled:s=>!!s.prov,sub:p=>p.st.lock?"locked out":p.st.prov?"pilot lit":"",
 el(p,c){if(!p.st.open)c.z("1","2",{r:110,x:0,dc:null,k:"coil",sym:"box",nm:p.label})},
 step(p,S,B){const s=p.st,on=S.v(p,"1","2")>17&&!s.open;if(!on){if(s.t||s.prov||s.lock){s.t=0;s.prov=s.lock=false;S.flip()}return}if(s.prov||s.lock)return;s.t+=S.dt;B.slow=true;if(s.t>4&&(S.env||{}).gas&&!s.nospark){s.prov=true;S.flip()}else if(s.t>90){s.lock=true;S.flip();B.say(`${p.label} has locked out: no pilot flame after 90 s.`,"warn")}},
 vis:p=>p.st.prov?"its pilot is lit":p.st.t>0&&!p.st.lock&&!p.st.nospark?"it sparks":"no spark, no pilot"});

/* motors. run and lock: ohms and reactance at full speed and stalled, at their own volts. up: seconds until it runs.
   st.drag: it turns hard, so many times the normal current. st.slip: it turns, but what it drives doesn't. Without load a motor takes a good half of its current */
const MOTORS={comp:{n:"Compressor",sh:"COMP",v:240,run:[16,7.7],lock:[2.4,2.3],dc:.9,up:.5,c:"Motors"},cfan:{n:"Condenser fan",sh:"COND FAN",v:240,run:[146,90],lock:[55,62],dc:32,up:1},blower:{n:"Blower",sh:"BLOWER",v:240,run:[60,37],lock:[18.4,21],dc:6.8,up:1.4},
 efan:{n:"Evaporator fan",sh:"EVAP FAN",v:240,run:[260,310],lock:[190,180],dc:70,up:1.2},inducer:{n:"Inducer",sh:"INDUCER",v:120,run:[70,60],lock:[30,42],dc:14,up:1},pump:{n:"Pump",sh:"PUMP",v:120,run:[14,9],lock:[2.2,2.5],dc:1.1,up:.7},
 circ:{n:"Circulator",sh:"CIRC",v:120,run:[145,80],lock:[70,72],dc:28,up:.7},exh:{n:"Fan",sh:"FAN",v:120,run:[17.5,11],lock:[2.8,3],dc:1.6,up:1.2},mtr:{n:"Motor",sh:"MTR",v:120,run:[14,9],lock:[2.2,2.5],dc:1.1,up:.7}};
const motZ=(p,a)=>{const m=MOTORS[p.type],q=(p.st.v/m.v)**2;return [a[0]*q,a[1]*q]},motFla=p=>p.st.v/Math.hypot(...motZ(p,MOTORS[p.type].run));
Object.keys(MOTORS).forEach(k=>{const m=MOTORS[k];tOut(k,m.n,m.sh,"Motors","mtr",{mot:1,init:()=>({v:m.v,w:0,h:0}),set:[["v","Made for",[120,208,240],"V"]],
 el(p,c){const s=p.st,q=(s.v/m.v)**2;if(s.open||s.ol)return;const on=s.w>.45&&!s.stuck,z=motZ(p,on?m.run:m.lock),k=on?(s.drag||1)*(s.slip?.6:1):1;c.z("1","2",{r:z[0]/k,x:z[1]/k,dc:m.dc*q,k:"m",sym:"mot1",nm:p.label})},
 step(p,S,B){const s=p.st,v=S.v(p,"1","2"),live=!s.open&&!s.ol&&v>s.v*.25,on=live&&v>s.v*.65&&!s.stuck,w=clampv((s.w||0)+(on?S.dt/m.up:-S.dt/(m.up*2.2)),0,1);s.hum=live&&!on;if(w!==s.w){if((w>.45)!==(s.w>.45))S.flip();s.w=w;B.moved=true}
  /* most small motors protect themselves: they switch off hot and come back once they have cooled */
  if(s.noself)return;s.h=s.ol?s.h*Math.exp(-S.dt/300):heatUp(s.h||0,S.i(p,"m")/motFla(p),S.dt,k==="comp"?80:240);if(!s.ol&&s.h>(k==="comp"?2.2:1.9)){s.ol=true;S.flip();B.say(`${p.label} got hot and its own overload opened.`,"warn")}else if(s.ol&&s.h<.4){s.ol=false;S.flip()}},
 vis:p=>p.st.w>.45?"running":p.st.hum?"hums, but doesn't turn":"standing still"})});

const COLL={red:["Red","#e2372a"],green:["Green","#35b25a"],amber:["Amber","#f5a623"],white:["White","#f3efe0"],blue:["Blue","#3b82f6"]};
tOut("lamp","Pilot light","LIGHT","Loads","lamp",{init:()=>({v:120,l:0,c:"green"}),set:[["c","Color",Object.keys(COLL),v=>COLL[v][0]],VLT],
 el(p,c){const s=p.st;if(!s.open)c.z("1","2",{r:s.v*s.v/(s.v===24?6:3),x:0,dc:s.v*s.v/(s.v===24?60:30),k:"h",sym:"lamp",nm:p.label})},
 step(p,S,B){const s=p.st,v=S.v(p,"1","2");s.l=s.open?0:clampv(v/s.v,0,1.5);if(!s.open&&v>s.v*1.5){s.hb=(s.hb||0)+S.dt;if(s.hb>1){s.open=s.burnt=true;S.flip();B.say(`${p.label} burned out. It is made for ${s.v} V.`,"bad")}}},vis:p=>p.st.l>.75?"lit":p.st.l>.3?"dim":"dark"});
tOut("horn","Alarm horn","HORN","Loads","horn",{init:()=>({v:120}),el(p,c){const s=p.st;if(!s.open)c.z("1","2",{r:s.v*s.v/10,x:0,dc:s.v*s.v/40,k:"h",sym:"box",nm:p.label})},step(p,S){const s=p.st,on=S.v(p,"1","2")>s.v*.7&&!s.open;if(on!==!!s.on){s.on=on;S.flip()}},vis:p=>p.st.on?"sounds":"silent"});
/* valves with a coil. It takes about 70% of its volts to lift them */
const valT=(type,name,short,o)=>tOut(type,name,short,"Loads","sol",{init:()=>({v:o.v}),el(p,c){const s=p.st,q=(s.v/o.v)**2;if(!s.open)c.z("1","2",{r:o.z[0]*q,x:o.z[1]*q,dc:o.dc*q,k:"coil",sym:"sol",nm:p.label})},
 step(p,S,B){const s=p.st,v=S.v(p,"1","2"),on=v>s.v*.7&&!s.open&&!s.stuck;if(on!==!!s.on){s.on=on;S.flip()}if(!s.open&&v>s.v*1.6){s.hb=(s.hb||0)+S.dt;if(s.hb>2){s.open=s.burnt=true;S.flip();B.say(`Smoke. The coil of ${p.label} burned out: too many volts.`,"bad")}}},...o.more});
valT("lls","Liquid line solenoid valve","LLS",{v:240,z:[900,2600],dc:480});
valT("gv","Gas valve","GAS VALVE",{v:24,z:[52,40],dc:44,more:{vis:(p)=>p.st.lit?"the burners are lit":"no flame at the burners"}});
valT("rvv","Reversing valve","RV",{v:24,z:[22,62],dc:14});
valT("sol","Solenoid valve","SOL",{v:120,z:[225,650],dc:120});
/* heaters */
const heatT=(type,name,short,o)=>tOut(type,name,short,"Loads","heat",{init:()=>({v:240}),set:[["v","Made for",[120,208,240],"V"]],W:o.W,el(p,c){const s=p.st;if(!s.open)c.z("1","2",{r:s.v*s.v/o.W,x:0,k:"h",sym:"heat",nm:p.label})},step(p,S){const s=p.st,on=S.i(p,"h")>o.W/s.v*.4;if(on!==!!s.on){s.on=on;S.flip()}},vis:p=>p.st.on?o.hot||"hot":"cold",...o.more});
heatT("strip","Electric heat strip, 5 kW","HEAT",{W:5000,hot:"glowing"});
heatT("dheat","Defrost heater, 2 kW","DEF HTR",{W:2000,hot:"glowing"});
heatT("cch","Crankcase heater, 70 W","CCH",{W:70,hot:"warm"});

/* ---------- power: these belong to the drawing itself ---------- */
/* the transformer has its primary in a line of its own. Its other side, with a fuse, feeds the 24 V lines */
tOut("xfmr","Control transformer, 24 V, 40 VA","TRANS","Power","xf",{kind:"out",init:()=>({v:240,h:0}),set:undefined,terms:[["1",-26,0,"left side"],["2",26,0,"right side"],["S1",-26,0,"24 V side, before the fuse"],["C",26,0,"24 V side, C"]],
 el(p,c){const s=p.st;c.xf("1","2","S1","C",27/s.v,s.open?1e9:1.45,.7,s.open==="pri"?0:.0216/s.v,{dc:[s.open==="pri"?null:14*(s.v/120)**2,s.open==="sec"?null:.7],k:"t",sym:"xf",nm:p.label})},
 step(p,S,B){const s=p.st,e=S.e(p,"t");if(s.open)return;const i=cx.abs(e.I2)/1.67;s.h=heatUp(s.h||0,i,S.dt,40);if(s.h>14){s.open="pri";s.burnt=true;s.h=0;S.flip();B.say("Smoke. The transformer burned out: its 24 V side was shorted and had no fuse.","bad")}},vis:p=>p.st.burnt?"burnt":""});
T.fu={name:"Fuse of the 24 V side, 3 A",short:"FU",cat:"Power",kind:"x",sym:"fuse",terms:[["R",-26,0,"R side"],["2",26,0,"transformer side"]],w:0,h:0,init:()=>({amps:3,h:0}),el(p,c){c.sw("R","2",!p.st.blown&&!p.st.fail,{k:"f",sym:"fuse",nm:p.label})},
 step(p,S,B){const s=p.st;if(s.blown)return;const x=S.i(p,"f")/s.amps;s.h=heatUp(s.h||0,x,S.dt,4);if(s.h>1.35||x>12){s.blown=true;S.flip();B.say(`The ${s.amps} A fuse blew.`,"bad")}},vis:p=>p.st.blown?"blown: the strip inside is burnt through":"the strip inside is whole",do:[["Put in a new fuse",p=>{p.st.blown=false;p.st.h=0},p=>p.st.blown]]};
/* the breaker the two rails hang on. Its ends are the tops of the rails */
T.line={name:"Breaker",short:"Breaker",cat:"",kind:"x",terms:[],inner:["_a","_b"],w:0,h:0,init:()=>({on:true,v:240,amps:20,h:0}),set:[["amps","Breaker",[15,20,25,30,35,40,50,60],"A"]],
 el(p,c){const s=p.st,q=s.v,k=s.low||1;if(q===24){c.src("_a","C",27*k,0,1.45,.7);c.sw("_a","R",s.on&&!s.lost,{k:"b1"});return}if(q===120){c.src("_a","gnd",120*k,0,.05,.02);c.sw("_a","L1",s.on&&!s.lost,{k:"b1"});c.z("N","gnd",{r:.02,x:0});c.z("G","gnd",{r:.005,x:0});return}
  c.src("_a","gnd",120*k,0,.028,.018);c.src("_b","gnd",120*k,q===208?120:180,.028,.018);c.sw("_a","L1",s.on&&s.lost!=="L1",{k:"b1"});c.sw("_b","L2",s.on&&s.lost!=="L2",{k:"b2"});c.z("G","gnd",{r:.005,x:0})},
 step(p,S,B){const s=p.st;if(!s.on)return;const x=Math.max(S.i(p,"b1"),S.i(p,"b2"))/s.amps;s.h=heatUp(s.h||0,x,S.dt,60);if(x>9||s.h>1.35){s.on=false;s.trip=true;s.h=0;S.flip();B.say(s.v===24?"The fuse blew: that was a short.":x>9?"Bang. The breaker tripped at once: something is shorted.":x>4?"The breaker tripped within seconds: far too much current.":"The breaker tripped. It carried too much current for too long.","bad")}},
 vis:p=>p.st.trip?"tripped":p.st.on?"on":"off",flip:p=>{const s=p.st;s.on=!s.on;s.trip=false;s.h=0}};
/* a point where lines meet. nm: what it is called */
T.jn={name:"Line",short:"",cat:"",kind:"x",terms:[["1",0,0,""]],w:0,h:0,init:()=>({}),el(){},vis:()=>"",say:p=>p.nm||""};
const railNames=v=>v===24?["R","C"]:v===120?["L1","N"]:["L1","L2"];

/* ---------- the machine: what running parts do to the room, the refrigerant, the furnace, the boiler, the water ---------- */
function ladWorld(B,dt){const e=B.env;if(!e)return;const L=LC(B),has=t=>L.by.has(t),l=t=>L.by.get(t)||[],go=(k,tg,tau)=>{e[k]+=(tg-e[k])*(1-Math.exp(-dt/tau))};
 const run=turns(B,"comp"),cf=turns(B,"cfan"),bl=turns(B,"blower"),ef=turns(B,"efan"),lls=l("lls")[0],flow=!lls||lls.st.on||lls.st.leak,rv=l("rvv")[0],heatMode=!!rv&&!rv.st.on,air=has("efan")?ef:has("blower")?bl:true;
 if(has("comp")){const out=has("cfan")?cf:true;
  if(e.lost){go("ps",run?4:12,20);go("pd",run?40:12,20)}
  else if(e.kind==="box"){go("ps",flow?psat(PT404,run?e.box-(air?12:40):e.box):run?-3:Math.min(e.ps+.4,8),flow?run?18:25:run?9:400);/* one step of time never runs past the pressure at which the switch opens */const q=l("lpc")[0];if(run&&!flow&&q&&!q.st.stuck&&isShut(q,B))e.ps=Math.max(e.ps,q.st.lo-.3);go("pd",psat(PT404,run?e.Tout+(out?25:75):e.Tout),run?25:90)}
  else{/* e.dirt: a dirty condenser, e.thin: too little refrigerant */const Tc=(heatMode?e.room+(air?28:75):e.Tout+(out?e.dirt?60:18:62))-(e.thin?10:0),Te=(heatMode?e.Tout-(cf?12:40):e.room-(air?36:78))-(e.thin?50:0),rest=psat(PT410,(e.Tout+e.room)/2);go("pd",run?psat(PT410,Tc):rest,run?(out||heatMode&&air?14:60):32);go("ps",run?psat(PT410,Te):rest,run?(air?12:75):30)}}
 /* burners: they light when the gas valve opens and there is a pilot. An ignition control makes its own */
 const gv=l("gv")[0],ig=l("ign")[0],lit=!!(gv&&gv.st.on&&e.gas&&(ig?ig.st.prov:e.pilot!==false));if(gv){if(lit!==!!e.flame){e.flame=lit;B.moved=true}gv.st.lit=lit}
 const strips=l("strip").filter(p=>p.st.on).length,boiler=e.kind==="boil";
 if(e.kind==="vent")go("duct",turns(B,"exh")&&(!has("dmp")||l("dmp")[0].st.pos>.5)?e.Tout+(e.steam===false?0:e.lift||0):70,turns(B,"exh")?25:120);
 else if(!boiler&&(gv||strips||has("fsw")||has("lim")))go("duct",e.flame?(bl?e.choke?235:128:330):strips?(bl?e.room+18*strips:330):bl?e.room:75,e.flame||strips?(bl?40:95):bl?30:220);
 if(boiler){const pu=turns(B,"circ","pump");e.water=clampv(e.water+dt*((e.flame?.19:0)-(pu?.13*(e.water-70)/110:0)-.004),60,240)}
 if(e.kind==="box"){const dh=l("dheat")[0],heat=dh&&dh.st.on;go("coil",heat?(e.frost>.02?34:75):run&&flow?e.box-12:e.box,heat?(e.frost>.02?200:400):150);if(heat)e.frost=Math.max(0,e.frost-dt/900);else if(run&&flow)e.frost=Math.min(1,e.frost+dt/20000);e.box+=dt/3600*(.03*(e.Tout-e.box)*2.4-(run&&flow&&ef?(e.frost>.9?3:16):0)+(heat?6:0))}
 else if(rv){const hot=run&&rv.st.on;go("coil",hot?(e.frost>.02?36:e.Tout+(cf?15:55)):heatMode&&run?e.Tout-(cf?12:25):e.Tout,hot?60:120);if(hot)e.frost=Math.max(0,e.frost-dt/240);else if(heatMode&&run&&e.Tout<40)e.frost=Math.min(1,e.frost+dt/(cf?7200:2400))}
 const cap=run&&air?(heatMode?1:-1):0,fur=e.flame&&bl?2:0;if(e.hold!=null)e.room=e.hold;else if(!["box","vent","flow"].includes(e.kind))e.room+=dt/3600*(.045*(e.Tout-e.room)*2.2+cap*9+strips*2.4*(air?1:.2)+fur*5+(boiler&&turns(B,"circ","pump")?(e.water-e.room)*.11:0));
 e.flow=turns(B,"pump","circ")}
