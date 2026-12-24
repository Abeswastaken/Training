/* ============ PID tuning on the Controls page (model: pid_sim.js, drawings: pid_art.js) ============
 Five steps, one after the other, all on the same room and the same 70 minute test: moving a slider runs the whole test again and draws it at once.
 Then "Read the trend": a room with a complaint, five things to look at, a diagnosis that needs its proof, and the repair. Then free play with the clock running.
 STEPS and CASES hold all the texts. A goal passes when the slider or the line on the trend is let go */
(()=>{
const $=id=>document.getElementById(id),M=PIDM,A=PIDA,f0=x=>String(Math.round(x)),f1=x=>(Math.abs(x)<.05?0:x).toFixed(1),F="\u00b0F",abs=Math.abs,cl=M.cl,plural=(n,w)=>`${n} ${w}${n===1?"":"s"}`;
const list=(...p)=>p.flatMap(([a,b,s])=>{const o=[];for(let v=a;v<=b+1e-9;v+=s)o.push(+v.toFixed(2));return o});
/* every slider runs over a list of values: fine steps where it matters, big ones where it doesn't */
const SL={diff:["Differential",list([.5,4,.5]),F],pb:["Proportional band",list([1,10,.5],[11,20,1],[22,40,2],[45,60,5]),F],ti:["Reset time",list([1,4,.5],[5,30,1],[35,60,5])," min"],td:["Rate",list([0,3,.1])," min"],oat:["Outdoor air",list([0,60,1]),F],sp:["Setpoint",list([60,78,.5]),F]};
const near=(l,v)=>l.reduce((b,x,i)=>abs(x-v)<abs(l[b]-v)?i:b,0),unit=(k,v)=>(k==="td"?v.toFixed(1):String(v))+SL[k][2];
const note={pb:c=>`gain: ${+(100/c.pb).toFixed(1)}% of the valve per ${F}`,ti:c=>`${+(1/c.ti).toFixed(2)} repeats a minute`,td:c=>c.td?"":"0 = off"};
const swing=(R,a,b)=>M.span(R.H.filter(r=>r[0]>=a&&r[0]<=b),1);
/* ---------- the steps ----------
 goals: t the task, live what it is now, ok(s) passes it, ask: a question on top [text, [answer, right, reply]…], why: what was learned */
const STEPS=[
{n:"On/off",c:{mode:"onoff",diff:1},o:{door:false},use:()=>["diff"],
 t:"The valve is all open or shut, nothing in between. The controller opens it when the sensor is half the differential under setpoint, and shuts it when it is half over.",
 goals:[{t:`Try a small differential (0.5${F}) and a large one (3${F} or more). Compare how far the room swings.`,
   see(s){const w=swing(s.R,20,70),d=s.c.diff;if(d<=.5)s.lo=[d,w,s.R.starts];if(d>=3)s.hi=[d,w,s.R.starts]},
   live:s=>[s.lo,s.hi].filter(Boolean).map(([d,w,n])=>`${d}${F}: the room swings ${f1(w)}${F}, the valve opens or shuts ${f0(n)} times an hour`).join("<br>"),ok:s=>s.lo&&s.hi,
   why:"A small differential makes the valve work more often. A large one makes the room swing more. And the room always swings further than the differential."},
  {t:"Drag the line on the trend to a moment when the room is at its warmest. Is the valve open then?",ok:s=>{const t=M.tops(s.R.H).find(x=>abs(x-s.m)<=1);if(t==null)return false;const r=s.R.H.filter(r=>r[0]<=t&&r[3]>50).pop();s.lag=r?t-r[0]:0;return s.lag>0},
   live:s=>`At minute ${f0(s.m)}: valve ${A.near(s.R.H,s.m)[3]>50?"all open":"shut"}`,
   why:s=>`It has been shut for ${f1(s.lag||2.7)} minutes, and the room still got warmer. The coil is still hot, and the sensor on the wall is late too. On/off can't see that coming. This room needs the valve about 70% open all day, and on/off only has 0 and 100.`}]},
{n:"P only",c:{mode:"p",pb:2},o:{},use:s=>s.g>1?["pb","oat"]:["pb"],
 t:"Now the valve moves in step with the error. The proportional band is how many degrees it takes from shut to all open. Right at setpoint the valve stands at 50%.",
 goals:[{t:`Make the room calm, with the narrowest band you can: less than 0.5${F} of swing in the last 10 minutes, band 8${F} or less.`,live:s=>`Swing in the last 10 minutes: ${f1(s.R.pp)}${F}`,ok:s=>s.R.pp<.5&&s.c.pb<=8,
   why:"Narrow band: a small error moves the valve a lot, and the room hunts. Wide band: a gentle push, and it settles."},
  {t:"Now it's calm, but look where. Put the line on a calm minute from 25 to 35 and read the error in the sum.",live:s=>`Minute ${f0(s.m)}: ${f1(abs(s.r[2]-s.r[1]))}${F} ${s.r[2]>s.r[1]?"too cold":"too warm"}, valve ${f0(s.r[3])}%`,ok:s=>s.m>=25&&s.m<=35&&s.R.pp<.6&&s.r[2]-s.r[1]>.4,
   ask:["The room stays too cold, and the valve could open more. Why doesn't it?",["P can't: a wider open valve takes a bigger error",1,"Right. This room needs about 70% to stay at 72"+F+", and P only gives more than 50% while the room is too cold."],["The valve is too small",0,"It has 30% left. Nobody asks for it."],["The sensor reads too warm",0,"The sensor is right. The room really is that cold."]],
   why:"The error that stays is called offset, or droop."},
  {t:"Change the outdoor temperature until the room settles right at setpoint.",live:s=>`At the end: ${abs(s.R.end)<.05?"right on setpoint":`${f1(abs(s.R.end))}${F} ${s.R.end<0?"too cold":"too warm"}`}`,ok:s=>abs(s.R.end)<.2&&s.R.pp<.6,
   why:s=>`At ${s.oat||42}${F} outside this room needs exactly half the valve. That's the only weather where P alone lands on setpoint. Colder than that it stays too cold, warmer and it stays too warm.`,pass:s=>{s.oat=s.c.oat}}]},
{n:"Add I",c:{mode:"pi",pb:6,ti:2},o:{},use:()=>["pb","ti"],
 t:"Reset (the I) keeps adding to the valve for as long as there is an error, so the offset goes away. The reset time is how long it takes to add as much as P does. Short time: strong reset.",
 goals:[{t:`Get rid of the offset without a swing: within 0.3${F} of setpoint at the end, and less than 0.5${F} of swing.`,live:s=>`At the end: ${f1(abs(s.R.end))}${F} off setpoint, swing ${f1(s.R.pp)}${F}`,ok:s=>abs(s.R.end)<.3&&s.R.pp<.5,
   why:"With too short a reset time the valve keeps opening while the heat is already on its way. The room swings too, but slower than with a band that's too narrow."},
  {t:"Put the line on a minute when the room sits right at setpoint and stays there. Look at the bars.",live:s=>`Minute ${f0(s.m)}: error ${f1(abs(s.r[2]-s.r[1]))}${F}, valve ${f0(s.r[3])}%`,ok:s=>s.m>12&&!s.r[4]&&abs(s.r[2]-s.r[1])<.25&&M.span(s.R.H.filter(r=>abs(r[0]-s.m)<=2),1)<.35,
   ask:["There is no error now. What keeps the valve open?",["What the reset has added up so far",1,"Right. P adds nothing without an error. The reset has found out how much this room needs, and holds it there."],["P",0,"P is error times gain. No error, no P. Look at the blue bar."],["Nothing, the valve is shut",0,"Look at the red bar: it's well open."]],why:"P reacts to the error now. I remembers all the error there was."},
  {t:`Now make it lazy on purpose: calm, but more than 20 minutes from the setpoint change until the room is within 1${F}.`,live:s=>{const x=M.reach(s.R.H,5);return x==null?`Never gets within 1${F}`:`Within 1${F} after ${f0(x)} minutes`},ok:s=>{const x=M.reach(s.R.H,5);return (x==null||x>20)&&s.R.pp<1},
   why:"Nobody notices a lazy loop on the roof, only the people in the room do. Too strong swings, too weak crawls. The job is to land in between."}]},
{n:"Add D",c:{mode:"pid",pb:4,ti:5,td:0},o:{},use:s=>s.g>1?["pb","ti","td"]:["td"],flick:s=>s.g>0,
 t:"Rate (the D) looks at how fast the room changes and pushes against it. It starts to close the valve before the room gets there, like easing off the gas before a stop sign.",
 goals:[{t:`Add rate until the room goes over setpoint by 0.7${F} or less, and is calm at the end (less than 0.3${F} of swing).`,live:s=>`Over setpoint by ${f1(s.R.os)}${F}, swing at the end ${f1(s.R.pp)}${F}`,ok:s=>s.c.td>0&&s.R.os<=.7&&s.R.pp<.3,
   why:"Rate calms a loop that is tuned too hot. On paper that looks great."},
  {t:"A real sensor flickers by a tenth or two all the time. Switch that on, and look at the valve.",live:s=>`The stem travels ${f0(s.R.trav)} full strokes an hour`,ok:s=>s.c.noise&&s.c.td>=.4,
   why:"To rate, every flicker looks like a fast change. It jerks the valve back and forth all day: the actuator wears out, and the room gains nothing."},
  {t:`Leave the flicker on. Find settings with a calm valve (less than 15 full strokes an hour) and a calm room (less than 0.7${F} of swing).`,live:s=>`${f0(s.R.trav)} strokes an hour, swing at the end ${f1(s.R.pp)}${F}`,ok:s=>s.c.noise&&s.R.trav<15&&s.R.pp<.7&&abs(s.R.end)<.5,
   why:"That's why nearly every room loop runs on P and I, with the rate at 0."}]},
{n:"Tune it",c:{mode:"pi",pb:12,ti:3},o:{},use:s=>s.c.mode==="p"?["pb"]:s.c.mode==="pi"?["pb","ti"]:["pb","ti","td"],modes:["p","pi","pid"],door:s=>s.g>2,
 t:"This loop came with factory settings, and it hunts. Here is a recipe that works on the job. Change one thing at a time.",
 goals:[{t:"Reset off: switch to P only. Then narrow the band until the room just keeps swinging, top after top about the same height.",live:s=>s.c.mode!=="p"?"Not on P only yet":M.tops(s.R.H).length<3?"It doesn't swing yet":`First swings ${f1(swing(s.R,25,45))}${F} high, last ones ${f1(swing(s.R,50,70))}${F}`,ok:s=>s.c.mode==="p"&&s.c.pb>=2.5&&swing(s.R,50,70)>=.6*swing(s.R,25,45)&&swing(s.R,50,70)>.8,
   hint:s=>s.c.mode==="p"&&s.c.pb<2.5?"It swings, but the valve slams from end to end. You want the widest band that still keeps swinging.":"",why:"Now the loop itself shows you how slow it is."},
  {t:"Tap two tops next to each other on the trend. The time between them is one swing.",mark:1,live:s=>s.marks.length>1?`${f1(abs(s.marks[1]-s.marks[0]))} minutes from top to top`:s.marks.length?"One top marked. Now the next one.":"No top marked yet",ok:s=>{const t=M.tops(s.R.H),i=s.marks.map(x=>t.indexOf(x));if(s.marks.length<2||abs(i[0]-i[1])!==1)return false;s.per=abs(s.marks[1]-s.marks[0]);return true},
   hint:s=>s.marks.length>1?"Those two aren't next to each other. Mark two in a row.":"",why:s=>`One swing takes ${f1(s.per||9.9)} minutes. Write that down, you need it in a minute.`},
  {t:"Widen the band until the swing dies out after a few tops. Then go another 10 to 30% wider.",live:s=>`Last swings ${f1(swing(s.R,50,70))}${F} high, band ${s.c.pb}${F}`,ok:s=>s.c.mode==="p"&&s.c.pb>=5&&s.c.pb<=10,hint:s=>s.c.pb>10?"That's wider than it needs to be. It costs you offset now, and speed later.":"",why:"That's your band. What stays now is the offset, and the reset takes care of that."},
  {t:s=>`Switch reset on (PI). Start with a reset time of 2 \u00d7 one swing, about ${f0(2*(s.per||9.9))} minutes. From now on the test has the door in it.`,live:s=>marks3(s),ok:s=>s.c.mode!=="p"&&good(s.R),hint:s=>s.c.mode==="p"?"":fixHint(s),
   why:s=>`Tuned in ${plural(s.tries,"test")}. On a real job that's ${hours(s.tries)}. Write the settings and the date on the inside of the panel door.`}]}];
const good=R=>R.hold1<=1&&R.hold2<=1&&R.os<=1;
const marks3=s=>[[s.R.os<=1,`goes over by 1${F} or less (${f1(s.R.os)}${F})`],[s.R.hold1<=1,`within 1${F} from 15 minutes after the change (${f1(s.R.hold1)}${F} off at most)`],[s.R.hold2<=1,`within 1${F} from 10 minutes after the door shuts (${f1(s.R.hold2)}${F})`]].map(([k,t])=>`<span class="${k?"y":"n"}">${k?"\u2713":"\u2717"} ${t}</span>`).join("<br>");
/* which way to go from here: a few times as many tops as a calm loop has means it swings */
const fixHint=s=>good(s.R)?"":s.R.pp>.6||s.R.swing>1.4?"It still swings. Widen the band or lengthen the reset time a little.":s.R.end<-.4||s.R.hold1>1&&s.R.os<.3?"It gets there too late. Shorten the reset time or narrow the band.":"Close. Change one thing a little and look again.";
const hours=n=>{const m=n*70;return `${Math.floor(m/60)} h${m%60?` ${m%60} min`:""}`};
/* ---------- read the trend ----------
 make(r): settings c, plant q, outdoor temperature. need: any one of these checks proves it. sign: what you would see. fix: what is done. tune: the learner has to do it */
const rnd=(a,b,s=1)=>+(a+Math.round(Math.random()*(b-a)/s)*s).toFixed(2),pick=l=>l[Math.floor(Math.random()*l.length)];
const okC=()=>({mode:"pi",pb:rnd(8,11,.5),ti:rnd(14,20)});
const CASES={
pb:{n:"Proportional band too narrow",make:()=>({c:{mode:"pi",pb:rnd(1,2.5,.5),ti:rnd(10,18)}}),need:["tune"],tune:1,sign:"With a band that's too narrow, the room swings fast and the valve runs from one end to the other. The settings would show a band of only a few degrees."},
ti:{n:"Reset time too short",make:()=>({c:{mode:"pi",pb:rnd(6,9,.5),ti:rnd(1,2,.5)}}),need:["tune"],tune:1,sign:"With too short a reset time, the room swings slowly and a long way. The settings would show a reset time of a minute or two."},
p:{n:"No reset, it runs on P only",make:()=>({c:{mode:"p",pb:rnd(8,14)}}),need:["tune"],tune:1,sign:"Without reset the room is calm but never gets all the way to setpoint, and the valve has room left."},
lazy:{n:"Tuned too weak",make:()=>({c:{mode:"pi",pb:rnd(40,60,5),ti:rnd(45,60,5)}}),need:["tune"],tune:1,sign:"A loop that's tuned too weak is calm, but takes far too long to get to setpoint. The settings would show a very wide band and a long reset time."},
d:{n:"Rate is on, and the sensor flickers",make:()=>({c:{mode:"pid",pb:rnd(7,10,.5),ti:rnd(12,18),td:rnd(.8,1.5,.1),noise:true}}),need:["tune"],tune:1,sign:"With rate on a flickering sensor the command jumps up and down all the time."},
cap:{n:"The water isn't hot enough",make:()=>({c:okC(),q:{G:rnd(34,39)}}),need:["pipe"],fix:"The boiler plant had its water setpoint turned down. It's back at 180"+F+".",sign:"With water that isn't hot enough the valve is all open, the room stays too cold, and the pipe into the valve is only lukewarm."},
stick:{n:"The valve sticks",make:()=>({c:okC(),q:{stick:rnd(.14,.2,.01)}}),need:["stem"],fix:"You free the stem and put in new packing. The settings stay as they were.",sign:"With a sticking valve the stem stands still while the command moves, then jumps."},
rev:{n:"The valve works backwards",make:()=>({c:{...okC(),oat:rnd(48,52)},q:{rev:true},T0:55,sp0:68}),need:["stem"],fix:"You flip the direction switch on the actuator. Now 100% means open.",sign:"With a valve that works backwards the stem is shut when the command says 100%."},
ext:{n:"The hot water temperature swings",make:()=>({c:okC(),q:{G:52,hwp:rnd(.2,.25,.01),hwT:rnd(18,24)}}),need:["pipe","man"],fix:"The mixing valve on the hot water loop hunts. You tune that loop, and the water stays at 165"+F+".",sign:"When something outside the loop swings, the room keeps swinging with the loop in manual, and the pipe into the valve gets hot and cool."},
sens:{n:"The sensor reads wrong",make:()=>({c:okC(),q:{off:pick([-3.5,-3,3,3.5])}}),need:["temp"],fix:"You put in a new sensor and check it against your thermometer.",sign:"With a sensor that's off, the trend looks perfect, and your own thermometer beside it says something else."},
none:{n:"Nothing wrong with this loop",make:()=>({c:okC()}),need:["tune"],fix:"You leave the settings alone and write down that somebody opened the dock door at 7:40.",sign:"A healthy loop gets there within minutes, stays, and comes back quickly after the door."}};
const SAY=["\u201cIt's never right in here.\u201d","\u201cCan somebody look at this room? It's the third time this week.\u201d","\u201cWe can't work like this.\u201d","\u201cThe people in the corner office keep calling.\u201d","\u201cSomething about this room is odd, please check.\u201d","\u201cThe manager wants to know what's going on with this room.\u201d"];
const hwOf=(q,t)=>62+118*(q.G||60)/60*(1+(q.hwp?q.hwp*Math.sin(t/60*2*Math.PI/q.hwT):0));
const CHECKS={
tune:["Read the settings","in the controller",x=>{const c=x.c;return `${{p:"P only",pi:"PI",pid:"PID"}[c.mode]}. Band ${c.pb}${F}${c.mode==="p"?", reset off":`, reset time ${c.ti} min`}, rate ${c.mode==="pid"?c.td+" min":"off"}. The same kind of room next door runs fine on 8${F}, 20 min and no rate.`}],
stem:["Watch the valve stem","next to the command",x=>{const l=x.R.H.filter(r=>r[0]>50&&r[0]<100),a=k=>[Math.min(...l.map(r=>r[k])),Math.max(...l.map(r=>r[k]))].map(f0),u=a(3),v=a(9),e=x.R.H[x.R.H.length-1];
  if(x.id==="rev")return `The command says ${f0(e[3])}%. The stem stands at ${f0(e[9])}%.`;if(x.id==="stick")return `The command creeps between ${u[0]} and ${u[1]}%. The stem stands still for minutes, then jumps from ${v[0]} to ${v[1]}%.`;
  if(x.id==="d")return `The command jumps between ${u[0]} and ${u[1]}% all the time. The stem runs after it and never rests: ${f0(x.R.trav)} full strokes an hour.`;return `The stem follows the command without sticking. Now it's at ${f0(e[9])}%, and ${f0(e[3])}% is what the controller asks for.`}],
pipe:["Measure the hot water","on the pipe into the valve",x=>{const q=x.q;if(q.hwp)return `It goes from ${f0(hwOf({...q,hwp:-q.hwp},q.hwT*15))} to ${f0(hwOf(q,q.hwT*15))}${F} and back, once every ${q.hwT} minutes.`;const t=hwOf(q,0);return `${f0(t)}${F}, and it stays there.${t<150?" The plant is supposed to send 180"+F+".":""}`}],
temp:["Hold your own thermometer","beside the sensor",x=>{const e=x.R.H[x.R.H.length-1];return `Yours: ${f1(e[1]-(x.q.off||0))}${F}. The sensor: ${f1(e[1])}${F}.`}],
man:["Put it in manual","for 30 minutes",x=>{const l=x.Rm.H.filter(r=>r[0]>=164),a=Math.min(...l.map(r=>r[1])),b=Math.max(...l.map(r=>r[1])),w=x.id==="pb"||x.id==="ti"||x.id==="stick";
  return `You set the valve to ${f0(x.Rm.H[x.Rm.H.length-1][3])}% by hand. ${x.id==="ext"?`The room keeps swinging, from ${f1(a)} to ${f1(b)}${F}.`:w?`The room stops swinging. It drifts to ${f1(l[l.length-1][1])}${F} and stays there.`:`Nothing much happens: the room is at ${f1(l[l.length-1][1])}${F} after half an hour.`}`}]};
const TO={end:150,stepAt:30,doorAt:100},CLOCK=360;
/* ---------- state ---------- */
const TABS=[...STEPS.map((s,i)=>`${i+1}. ${s.n}`),"Read the trend","Free play"],TR=STEPS.length,FP=TR+1,KEY="ct-pid2";
let tab=0,open=false,T={},play=false,speed=300,drag=null,last=0,dirty=true,done={};
try{const s=JSON.parse(localStorage.getItem(KEY)||"null");if(s){tab=cl(s.tab|0,0,FP);done=s.done||{}}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({tab,done}))}catch(e){}};
const fresh=i=>i<TR?{i,c:{...M.DEF,...STEPS[i].c},q:null,g:0,said:{},m:12,marks:[],tries:0,R:null,ghost:null}:i===TR?{i,x:null,m:150,marks:[],n:0,wrong:0,bag:[]}:{i,c:{...M.DEF,mode:"pi",pb:8,ti:16},z:null,H:[],marks:[],m:0};
const S=()=>T[tab]||(T[tab]=fresh(tab)),narrow=()=>matchMedia("(max-width:640px)").matches,G=()=>{const s=S(),n=narrow()?1:0;
 if(tab===FP){const t=s.H.length?s.H[s.H.length-1][0]:0,a=Math.max(0,t-60);return {n,t0:a,t1:a+60,ghost:null}}
 if(tab===TR){const x=s.x,man=x&&x.seen.man&&!x.fixed;return {n,t0:0,t1:man?180:150,clock:CLOCK,ghost:x&&x.ghost,gname:"this morning",stem:x&&x.seen.stem&&!x.fixed,manAt:man?150:null}}
 return {n,ghost:s.ghost,marks:STEPS[tab].goals[s.g]&&STEPS[tab].goals[s.g].mark||s.g>1&&tab===4?s.marks:[],band:tab===4&&s.g>2?[[20,35,1],[50,70,1]]:null}};
const H=()=>{const s=S();return tab===FP?s.H:tab===TR?(s.x.seen.man&&!s.x.fixed?s.x.Rm.H:s.x.R.H):s.R.H};
const runO=s=>{const L=STEPS[s.i];return {...L.o,q:s.q||{},...(L.door?{door:L.door(s)}:{})}};
/* run the test again. The curve from before the slider moved stays as a gray line */
function calc(keep){const s=S();if(tab<TR){if(!keep&&s.R)s.ghost=s.R.H;s.R=M.run(s.c,runO(s))}else if(tab===TR&&s.x)s.x.R=M.run(s.x.c,{...TO,q:s.x.q,T0:s.x.T0,sp0:s.x.sp0});dirty=true}
/* ---------- the right side ---------- */
const sld=(k,c)=>{const [n,l]=SL[k],v=c[k]??M.DEF[k];return `<div class="pidSl"><label for="pid_${k}">${n}</label><output id="pido_${k}">${unit(k,v)}</output><button class="btn" data-pst="${k}:-1" aria-label="${n}: less">\u2212</button><input type="range" id="pid_${k}" data-pid="${k}" min="0" max="${l.length-1}" step="1" value="${near(l,v)}" aria-valuetext="${unit(k,v)}"><button class="btn" data-pst="${k}:1" aria-label="${n}: more">+</button>${note[k]?`<small id="pidn_${k}">${note[k](c)}</small>`:""}</div>`};
const modeSeg=(c,l)=>`<div class="seg pidMd" role="group" aria-label="Control mode">${l.map(m=>`<button data-pmode="${m}" aria-pressed="${c.mode===m}">${M.N[m]}</button>`).join("")}</div>`,flickBox=c=>`<label class="pidCk"><input type="checkbox" data-pflick ${c.noise?"checked":""}> The sensor flickers a little</label>`;
const forMode=c=>c.mode==="onoff"?["diff"]:c.mode==="p"?["pb"]:c.mode==="pi"?["pb","ti"]:["pb","ti","td"],goalT=(g,s)=>typeof g.t==="function"?g.t(s):g.t,whyT=(g,s)=>typeof g.why==="function"?g.why(s):g.why;
const keep=fn=>{const e=document.activeElement,k=e&&e.closest("#pidSec")?e.id?"#"+e.id:[...e.attributes].filter(a=>/^data-p/.test(a.name)).map(a=>`[${a.name}="${a.value}"]`).join(""):"";fn();if(k&&!document.contains(e)){const n=document.querySelector("#pidSec "+k);if(n)n.focus({preventScroll:true})}};
const tell=t=>{$("pidSr").textContent=t.replace(/<[^>]+>/g,"")};
function side(){keep(side1)}
function side1(){const s=S();
 if(tab<TR){const L=STEPS[tab];$("pidText").innerHTML=`<h3>${TABS[tab]}</h3><p>${L.t}</p>`;
  $("pidSet").innerHTML=(L.modes?modeSeg(s.c,L.modes):"")+L.use(s).map(k=>sld(k,s.c)).join("")+(L.flick&&L.flick(s)?flickBox(s.c):"");
  const last=tab===TR-1;$("pidGo").innerHTML=`<ol class="pidGoals">${L.goals.map((g,i)=>`<li class="${i<s.g?"ok":i===s.g?"now":"wait"}"><span class="lpTk">${i<s.g?"\u2713":i+1}</span><div><p>${goalT(g,s)}</p>${i===s.g?`<p class="live" id="pidLive"></p><div id="pidAsk"></div>`:""}${i<s.g?`<p class="why">${s.said[i]?s.said[i]+" ":""}${whyT(g,s)}</p>`:""}</div></li>`).join("")}</ol>`
   +(s.g>=L.goals.length?`<div class="btns"><button class="btn blue" data-pgo="${last?"room":"next"}">${last?"Tune another room":`Next: ${STEPS[tab+1].n}`}</button>${last?`<button class="btn" data-pgo="trend">Read the trend</button>`:""}<button class="btn" data-pgo="again">Do this step again</button></div>`:"")+(s.q&&s.g<L.goals.length?`<div class="btns"><button class="btn" data-pgo="room">Another room</button><button class="btn" data-pgo="again">Back to the recipe</button></div>`:"");
  return}
 if(tab===TR){const x=s.x;$("pidText").innerHTML=`<h3>${x.room}</h3><p class="pidSay">${x.say}</p><p>The trend shows this morning. It's ${x.c.oat??30}${F} outside, and the setpoint goes up to 72${F} at 6:30.</p>`;
  $("pidSet").innerHTML=x.right&&CASES[x.id].tune&&!x.good?`<p><b>Right: ${CASES[x.id].n.toLowerCase()}.</b> ${x.said} Now find settings that work. The gray curve is this morning.</p>`+modeSeg(x.c,["p","pi","pid"])+forMode(x.c).map(k=>sld(k,x.c)).join("")+`<p class="live" id="pidLive"></p>`:"";
  $("pidGo").innerHTML=x.right?(CASES[x.id].tune&&!x.good?"":`<p class="pidRes ok"><b>${x.good?"Fixed.":`Right: ${CASES[x.id].n.toLowerCase()}.`}</b> ${x.good?`Settled in ${plural(x.tries,"test")}. The room is within 1${F} and the valve is calm.`:`${x.said} ${CASES[x.id].fix}`}</p><p class="note">Solved so far: ${s.n}. Wrong guesses: ${s.wrong}.</p><div class="btns"><button class="btn blue" data-pgo="case">Next room</button></div>`)
   :`<h3>What is it?</h3>${x.msg?`<p class="pidRes no">${x.msg}</p>`:`<p>Look around first, then pick one. It only counts with a check that shows it.</p>`}<div class="pidDx">${Object.entries(CASES).map(([k,v])=>`<button class="btn" data-pdx="${k}"${x.out.includes(k)?" disabled":""}>${v.n}</button>`).join("")}</div>`;return}
 $("pidText").innerHTML=`<h3>Free play</h3><p>The clock runs. Change anything, open the door, and watch what the controller does about it.</p>`;
 $("pidSet").innerHTML=modeSeg(s.c,Object.keys(M.N))+forMode(s.c).map(k=>sld(k,s.c)).join("")+sld("sp",{sp:s.z.sp})+sld("oat",s.c)+flickBox(s.c);
 $("pidGo").innerHTML=`<div class="btns"><button class="btn" data-pgo="door">${s.z.door?"Close the door":"Open the door"}</button><button class="btn" data-pgo="man">${s.z.man==null?"Put it in manual":"Back to automatic"}</button><button class="btn" data-pgo="again">Start over</button></div>`}
/* the panel beside the room */
function aux(){keep(aux1)}
function aux1(){const s=S();
 if(tab===TR){const x=s.x;$("pidAux").innerHTML=`<div class="group pidChk"><h3>Go and look</h3>${Object.entries(CHECKS).map(([k,[a,b]])=>`<div class="${x.seen[k]?"on":""}"><button class="btn" data-pck="${k}" aria-pressed="${!!x.seen[k]}"${x.right?" disabled":""}>${a} <small>${b}</small></button>${x.seen[k]?`<p>${x.seen[k]}</p>`:""}</div>`).join("")}</div>`;return}
 $("pidAux").innerHTML=`<svg id="pidSum" viewBox="0 0 340 256" role="img" aria-label="What the controller adds up"></svg><p class="pidMath" id="pidMath"></p>`}
const sg=(x,d=0)=>(x<0?"\u2212":"+")+abs(x).toFixed(d);
function math(r,c){if(c.mode==="onoff"||S().z&&S().z.man!=null)return "";const e=r[2]-r[1],K=100/c.pb,a=[`<b style="--c:var(--pidP)">P</b> ${abs(e)<1?abs(e).toFixed(2):f1(abs(e))}${F} \u00d7 ${+K.toFixed(1)}% per ${F} = ${sg(r[6])}%`];
 if(c.mode!=="p")a.push(`<b style="--c:var(--pidI)">I</b> ${abs(e)<.1?"no error: it stays where it is":`${e>0?"goes up":"goes down"} by ${f0(abs(r[6]))}% every ${c.ti} min at this error`}`);
 if(c.mode==="pid"){const v=c.td?-r[8]/K/c.td:0;a.push(`<b style="--c:var(--pidD)">D</b> ${c.td?(abs(v)<.02?"the sensor stands still: nothing to do":`${v>0?"rises":"falls"} ${abs(v).toFixed(2)}${F}/min \u00d7 ${c.td} min \u00d7 ${+K.toFixed(1)}% = ${sg(r[8])}%`):"rate is 0: off"}`)}
 return a.map(t=>`<span>${t}</span>`).join("")}
function bar(){keep(bar1)}
function bar1(){const s=S();$("pidBar").innerHTML=tab===FP?`<button class="btn blue" data-pgo="run" id="pidRun">${play?"Pause":"Run"}</button><div class="seg" role="group" aria-label="Speed">${[60,300,900].map(v=>`<button data-psp="${v}" aria-pressed="${speed===v}">${v}x</button>`).join("")}</div>`
  :`<button class="btn blue" data-pgo="run" id="pidRun">${play?"Pause":"Play"}</button><input type="range" id="pidM" min="0" max="${G().t1||70}" step=".5" value="${s.m}" aria-label="Minute on the trend"><output id="pidMo">${minT()}</output>`;
 $("pidCap").innerHTML=tab<TR?`The test: ${s.c.oat}${F} outside, 68${F} all night, setpoint to 72${F} at minute 5${runO(s).door===false?"":", dock door open from minute 35 to 40"}. ${s.tries?`${plural(s.tries,"test")} so far. In a real room that's ${hours(s.tries)}.`:"In a real room every test takes 70 minutes."}`:tab===TR?"Drag the line on the trend: the room shows that moment.":""}
/* ---------- painting ---------- */
const minT=()=>{const m=S().m;return tab===TR?clock(m):`minute ${f0(m)}`};
const clock=m=>{const t=CLOCK+Math.round(m);return `${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`};
function paint(){const s=S(),h=H(),o=G(),svg=$("pidG");o.lim=A.lim(h,o.ghost);const [,,w,ht]=[0,0,o.n?452:800,o.n?232:272],vb=`0 0 ${w} ${ht}`;if(svg.getAttribute("viewBox")!==vb)svg.setAttribute("viewBox",vb);
 svg.innerHTML=A.graph(h,o)+'<g id="pidHead"></g>';s.lim=o.lim;head()}
function head(){const s=S(),h=H(),o=G();o.lim=s.lim;const t=tab===FP?h[h.length-1][0]:s.m,r=s.r=A.near(h,t);$("pidHead").innerHTML=A.head(h,t,o);
 const sum=$("pidSum");if(sum){const c=s.c,z=tab===FP?{live:true,man:s.z.man!=null}:{};sum.innerHTML=A.sumDefs+A.sum(r,c,z);const m=math(r,c);if($("pidMath").innerHTML!==m)$("pidMath").innerHTML=m}
 const mo=$("pidMo");if(mo){mo.textContent=minT();const i=$("pidM");if(document.activeElement!==i||play)i.value=s.m;i.setAttribute("aria-valuetext",`${mo.textContent}: room ${f1(r[1])}${F}, valve ${f0(r[3])}%`)}live()}
function live(){const s=S(),e=$("pidLive");if(!e)return;let t;if(tab<TR){const g=STEPS[tab].goals[s.g];t=g?(g.live?g.live(s):"")+(g.hint&&g.hint(s)?`<br><b>${g.hint(s)}</b>`:""):""}else t=marks3x(s.x);if(e.innerHTML!==t)e.innerHTML=t}
const goodX=x=>good(x.R)&&x.R.trav<15&&x.c.mode!=="p",marks3x=x=>marks3(x).replace(/from 10 minutes after the door shuts/,"after the door")+(x.c.noise?`<br><span class="${x.R.trav<15?"y":"n"}">${x.R.trav<15?"\u2713":"\u2717"} calm valve (${f0(x.R.trav)} strokes an hour)</span>`:"")+(goodX(x)?"":`<br><b>${x.c.mode==="p"?"Without reset the offset stays.":x.R.trav>=15?"Still a nervous valve. Which of the three makes it jump?":fixHint(x)}</b>`);
function all(){side();aux();bar();paint()}
/* ---------- the picture of the room ---------- */
const P="pdR_",hot=[["tune",104,84,64,84],["stem",12,112,66,128],["pipe",98,196,74,34],["temp",188,152,50,68]];
function room(){$("pidRoom").innerHTML=A.room(P,{})+`<g id="pidHot">${hot.map(([k,x,y,w,h])=>`<rect data-pck="${k}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6" class="pidSpot"/>`).join("")}</g><rect id="pidDk" data-pgo="door" x="388" y="112" width="62" height="126" class="pidSpot"/>`}
function look(now){const s=S(),r=s.r;if(!r)return;const x=tab===TR?s.x:null,q=x?x.q:{},t=matchMedia("(prefers-reduced-motion:reduce)").matches?0:now/1000;let l=r;const o={oat:(x?x.c.oat:s.c.oat)??30,t,man:tab===FP&&s.z.man!=null||x&&x.seen.man&&!x.fixed&&r[0]>150,hw:x&&!x.fixed?hwOf(q,r[0]*60):180};
 if(x){l=[...r];if(!x.seen.stem&&!x.fixed)l[9]=r[3]}
 const L=A.roomLook(l,o);if(x&&!x.fixed){if(!x.seen.stem)L.vT={$:"?"};if(!x.seen.pipe){L.hT={$:"?"};const w=CTA.w(180);L.w0={stroke:w};L.w1={stroke:w};L.vA={fill:w}}if(!x.seen.temp)L.rT={$:"?",fill:"#4a4438"};L.aT={$:""}}
 HA.set(P,L);$("pidHot").style.display=x&&!x.right?"":"none";$("pidDk").style.display=tab===FP?"":"none"}
/* ---------- goals ---------- */
function goal(){if(tab>=TR)return;const s=S(),L=STEPS[tab],g=L.goals[s.g];if(!g)return;if(g.see)g.see(s);live();if(!g.ok(s)){const a=$("pidAsk");if(a)a.innerHTML="";s.asked=false;return}
 if(g.ask){if(!s.asked){s.asked=true;ask()}return}win()}
function ask(rep){const s=S(),g=STEPS[tab].goals[s.g],a=$("pidAsk");if(!a)return;tell(rep||g.ask[0]);a.innerHTML=`<p><b>${g.ask[0]}</b></p>${rep?`<p class="pidRes no">${rep}</p>`:""}<div class="pidDx">${g.ask.slice(1).map((o,i)=>`<button class="btn" data-pans="${i+1}">${o[0]}</button>`).join("")}</div>`}
function win(){const s=S(),L=STEPS[tab],g=L.goals[s.g];if(g.pass)g.pass(s);tell(`Done. ${s.said[s.g]||""} ${whyT(g,s)}`);s.g++;s.asked=false;if(s.g>=L.goals.length){done[tab]=1;save();tabs()}
 if(L.door&&L.door(s)!==(s.hadDoor??false)){s.hadDoor=L.door(s);s.ghost=null;calc(true)}all()}
/* ---------- a new room to find out about ---------- */
function newCase(id){const s=S();if(!id){if(!s.bag.length){s.bag=Object.keys(CASES).sort(()=>Math.random()-.5);if(s.bag[0]===s.lastId)s.bag.push(s.bag.shift())}id=s.bag.shift()}s.lastId=id;
 const m=CASES[id].make(),x={id,q:m.q||{},c:{...M.DEF,...m.c},T0:m.T0,sp0:m.sp0,seen:{},out:[],msg:"",tries:0,room:`Room ${rnd(1,4)}${String(rnd(1,24)).padStart(2,"0")}`,say:pick(SAY)};
 x.R=M.run(x.c,{...TO,q:x.q,T0:x.T0,sp0:x.sp0});const man=M.avg(x.R.H.filter(r=>r[0]>=(x.q.hwT?150-x.q.hwT:110)),3);x.Rm=M.run(x.c,{...TO,q:x.q,T0:x.T0,sp0:x.sp0,end:180,manAt:150,man});s.x=x;s.m=150;play=false}
/* another room to tune: slower or faster than the first one, but one that can be done */
function newRoom(){for(let n=0;n<30;n++){const q={tau:rnd(1300,2200,50),dead:rnd(30,80,5),coil:rnd(45,90,5),G:rnd(54,66)};let k=0;for(let pb=3;pb<=15;pb+=2)for(let ti=10;ti<=30;ti+=5)if(good(M.run({pb,ti},{q})))k++;if(k>=8&&!good(M.run({pb:12,ti:3},{q}))){const s=T[tab]=fresh(tab);s.q=q;s.g=3;s.hadDoor=true;return}}}
/* ---------- moving through it ---------- */
function tabs(){$("pidTabs").innerHTML=TABS.map((t,i)=>`<button data-ptab="${i}" aria-pressed="${i===tab}">${t}${done[i]?" \u2713":""}</button>`).join("");ctIn($("pidTabs"))}
function go(i,again){if(again)delete T[i];tab=i;play=i===FP;save();const s=S();if(i<TR&&!s.R){s.R=M.run(s.c,runO(s))}if(i===TR&&!s.x)newCase();if(i===FP&&!s.z){s.z=M.zone(s.c,72);s.z.sp=72;s.H=[M.row(s.z)]}s.r=null;$("pidGrid").dataset.t=i<TR?"step":i===TR?"trend":"free";tabs();all()}
const setC=(k,v)=>{const s=S();if(tab===FP){if(k==="sp")s.z.sp=v;else s.c[k]=v}else if(tab===TR)s.x.c[k]=v;else s.c[k]=v};
let moving=false;/* a slider is being pushed: the curve from before it moved stays gray */
function moved(k,v,end){const s=S(),l=SL[k][1],c=tab===TR?s.x.c:s.c;if(!moving&&tab<TR){s.ghost=s.R.H;moving=true}setC(k,v);const o=$("pido_"+k);if(o)o.textContent=unit(k,v);const i=$("pid_"+k);if(i){i.value=near(l,v);i.setAttribute("aria-valuetext",unit(k,v))}const n=$("pidn_"+k);if(n)n.textContent=note[k](c);
 if(tab!==FP){calc(true);s.marks=[]}if(end){moving=false;if(tab===TR)s.x.tries++;else if(tab<TR)s.tries++;settle()}}
function settle(){const s=S();if(dirty){dirty=false;paint()}bar();if(tab<TR)goal();else if(tab===TR&&s.x.right&&CASES[s.x.id].tune&&!s.x.good&&goodX(s.x)){s.x.good=true;s.n++;side()}}
document.addEventListener("click",ev=>{if(!open)return;const b=ev.target.closest("#pidSec [data-ptab],#pidSec [data-pmode],#pidSec [data-pst],#pidSec [data-pgo],#pidSec [data-pdx],#pidSec [data-pck],#pidSec [data-pans],#pidSec [data-psp]");if(!b||b.disabled)return;const d=b.dataset,s=S();
 if(d.ptab)return go(+d.ptab);
 if(d.psp){speed=+d.psp;return bar()}
 if(d.pst){const [k,n]=d.pst.split(":"),l=SL[k][1],c=k==="sp"?s.z.sp:(tab===TR?s.x.c:s.c)[k];return moved(k,l[cl(near(l,c)+ +n,0,l.length-1)],true)}
 if(d.pmode){const c=tab===TR?s.x.c:s.c;if(c.mode===d.pmode)return;if(tab===FP){const u=s.z.u;c.mode=d.pmode;s.z.I=c.mode==="pi"||c.mode==="pid"?cl(u-50-100/c.pb*(s.z.sp-s.z.m),-100,100):0;side();return}if(tab<TR)s.ghost=s.R.H;c.mode=d.pmode;if(c.mode==="pid"&&!c.td)c.td=0;calc(true);if(tab===TR)s.x.tries++;else s.tries++;side();return settle()}
 if(d.pans){const o=STEPS[tab].goals[s.g].ask[+d.pans];if(o[1]){s.said[s.g]=o[2];return win()}return ask(o[2])}
 if(d.pck){const x=s.x;if(!x||x.right)return;if(!x.seen[d.pck]){x.seen[d.pck]=CHECKS[d.pck][2](x);x.msg="";if(d.pck==="man")s.m=175;all()}return}
 if(d.pdx){const x=s.x,k=d.pdx,c=CASES[k];setTimeout(()=>tell(x.msg||x.said||""));if(!c.need.some(n=>x.seen[n])){x.msg=`Nothing you checked so far would show that. Which check would?`;return side()}
  if(k!==x.id){x.out.push(k);s.wrong++;x.msg=`No. ${c.sign}`;return side()}
  x.right=true;x.said=c.sign;x.ghost=x.R.H;x.seen={...x.seen};if(!c.tune){x.fixed=true;s.n++;x.q={...x.q,G:k==="ext"?52.4:60,hwp:0,stick:0,rev:false,off:0};if(k!=="none")x.R=M.run(x.c,{...TO,q:x.q});s.m=Math.min(s.m,150)}else{x.fixed=true;s.m=Math.min(s.m,150)}return all()}
 if(d.pgo==="next")return go(tab+1);if(d.pgo==="trend")return go(TR);if(d.pgo==="again")return go(tab,true);if(d.pgo==="case"){newCase();return all()}
 if(d.pgo==="room"){newRoom();const s=S();s.R=M.run(s.c,runO(s));return all()}
 if(d.pgo==="door"){s.z.door=s.z.door?0:1;return side()}
 if(d.pgo==="man"){s.z.man=s.z.man==null?s.z.u:null;if(s.z.man==null&&s.c.mode!=="onoff"&&s.c.mode!=="p")s.z.I=cl(s.z.u-50-100/s.c.pb*(s.z.sp-s.z.m),-100,100);return side()}
 if(d.pgo==="run"){play=!play;if(play&&tab!==FP&&s.m>=(G().t1||70)-.5)s.m=0;return bar()}});
document.addEventListener("input",ev=>{if(!open)return;const t=ev.target;if(t.dataset&&t.dataset.pid)moved(t.dataset.pid,SL[t.dataset.pid][1][+t.value],false);if(t.id==="pidM"){play=false;S().m=+t.value;head()}});
document.addEventListener("change",ev=>{if(!open)return;const t=ev.target;if(t.dataset&&t.dataset.pid)moved(t.dataset.pid,SL[t.dataset.pid][1][+t.value],true);if(t.id==="pidM")goal();
 if(t.dataset&&t.dataset.pflick!==undefined){const s=S();s.c.noise=t.checked;if(tab<TR){s.ghost=s.R.H;calc(true);s.tries++}settle()}});
/* the line on the trend: press or drag anywhere on it */
{const svg=$("pidG"),at=ev=>{const g=A.geo(G()),r=svg.getBoundingClientRect();return cl(g.T((ev.clientX-r.left)/r.width*g.w),g.t0,g.t1)};
 svg.addEventListener("pointerdown",ev=>{if(tab===FP||!open)return;drag={x:ev.clientX,m:at(ev)};play=false;try{svg.setPointerCapture(ev.pointerId)}catch(e){}S().m=drag.m;head()});
 svg.addEventListener("pointermove",ev=>{if(!drag)return;S().m=at(ev);head()});
 const up=ev=>{if(!drag)return;const s=S(),tap=ev&&abs(ev.clientX-drag.x)<8;drag=null;const g=tab<TR&&STEPS[tab].goals[s.g];
  if(g&&g.mark&&tap){const l=M.tops(s.R.H),t=l.length?l[near(l,s.m)]:null;if(t!=null&&abs(t-s.m)<=4){s.marks=s.marks.includes(t)?s.marks.filter(x=>x!==t):[...s.marks.slice(-1),t];s.m=t;paint()}}bar();goal()};
 svg.addEventListener("pointerup",up);svg.addEventListener("pointercancel",()=>up(null))}
function frame(now){if(!open)return;const dt=Math.min(.1,(now-last)/1000);last=now;const s=S();
 if(tab===FP&&play){let n=Math.round(dt*speed);while(n-->0){M.step(s.z,s.c);if(s.z.t%20===0)s.H.push(M.row(s.z))}if(s.H.length>220)s.H.splice(0,s.H.length-220);const r=M.row(s.z);if(!s.pt||now-s.pt>90){s.pt=now;const k=s.H.length;s.H.push(r);paint();s.H.length=k}}
 else if(dirty){dirty=false;paint()}
 if(tab<FP&&play){const e=G().t1||70;s.m=Math.min(e,s.m+dt*5);head();if(s.m>=e){play=false;bar();goal()}}
 look(now);requestAnimationFrame(frame)}
let nar=null;addEventListener("resize",()=>{if(open&&nar!==narrow()){nar=narrow();paint()}});
$("pidMore").innerHTML=`<p>Read the units in your controller before you type a number. These all say the same thing:</p><ul><li><b>Proportional band</b> 8${F} = throttling range 8${F} = gain 12.5% per ${F}. Gain = 100 \u00f7 band. A bigger gain is a <em>stronger</em> loop, a bigger band is a <em>weaker</em> one.</li><li><b>Reset time</b> (integral time) 20 min = 1,200 seconds = 0.05 repeats a minute. Repeats = 1 \u00f7 minutes.</li><li><b>Rate</b> (derivative time) 0 = off.</li></ul><p>A pneumatic room thermostat only has P. Its throttling range is the band, so it always droops a little. <button class="btn sm" data-sim="pneu">See it on the pneumatic system</button></p><h3>Sources</h3><ul class="pidSrc"><li><a href="https://community.se.com/t5/Building-Automation-Knowledge/How-do-I-tune-the-response-of-a-reheat-temperature-control-loop/ta-p/4942" target="_blank" rel="noopener">Schneider Electric: tuning a reheat loop</a> (the recipe in step 5)</li><li><a href="https://www.manualslib.com/manual/513618/Honeywell-Automatic-Control.html" target="_blank" rel="noopener">Honeywell Engineering Manual of Automatic Control</a>, control fundamentals (offset, reset, rate)</li><li><a href="https://www.automation.com/article/closed-loop-control-troubleshooting" target="_blank" rel="noopener">Automation.com: closed loop troubleshooting</a> (the test in manual, sticking valves)</li><li><a href="https://docs.forestrock.co.uk/pid-control-for-hvac-engineers" target="_blank" rel="noopener">Forest Rock: PID for HVAC engineers</a> (gain and band, why rate stays off)</li></ul><p class="note">The room, its coil and its numbers are made up. A real room can be slower or faster.</p>`;
CTSEC.pid={btn:"simPid",box:"pidSec",show(){open=true;if(!$("pidRoom").firstChild)room();last=performance.now();nar=narrow();go(tab);requestAnimationFrame(frame)},hide(){open=false}};
window.__pid={M,STEPS,CASES,CHECKS,go,newCase:id=>{newCase(id);all()},newRoom,moved,S,T,H,good,set(m){S().m=m;head();goal()},get tab(){return tab},get play(){return play}};
})();
