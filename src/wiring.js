(()=>{
/*@PARTS@*/
/* ============ WIRING BOARD: the page ============
 Five parts, each with a board of its own: run (ready systems), build (jobs), meter (meter practice), calls (service calls), own (my board).
 The board, its ladder diagram, the meter and the cards of the parts are the bench (wire_bench.js). This file says what is on it and what may be done to it,
 and fills the panel beside it. A service call writes down everything that is done (acts) and plays it back on boards with the other causes.
 The 3-Phase page is the same page with other parts and systems: what differs between the two is in PG (wire_page.js, tph_page.js) */
const $=id=>document.getElementById(id),wide=()=>innerWidth>=1000;
const keep={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const S={mode:"run",view:"board",tool:"wire",paused:false,speed:1,card:null,
 run:{B:mkBoard(),k:null,tr:-1,path:-1,log:[]},build:{B:mkBoard(),i:-1},meter:{B:mkBoard(),i:-1},calls:{B:mkBoard(),c:null,sys:""},own:{B:mkBoard(),undo:[],tab:"parts",cat:0,log:[]}};
const M=()=>S[S.mode],BD=()=>M().B;
const DONE=new Set(keep.get(PG.k+"-done",[])),METERED=new Set(keep.get(PG.k+"-meter",[])),SOLVED=new Set(keep.get(PG.k+"-calls",[]));
const joins=()=>S.mode==="build"||S.mode==="own";
const calling=()=>S.mode==="calls"&&S.calls.c&&!S.calls.done,testing=()=>S.mode==="meter"&&S.meter.i>=0&&!S.meter.done;

/* ---------- the bench ---------- */
const BN=mkBench($,S,{at:M,joins,wide,settable,mkLad:PG.mkLad,own:()=>S.mode==="own",breaks:()=>S.mode==="run"||S.mode==="own",quiet:()=>!!calling()||testing(),notes:()=>!!calling()||testing(),busy:()=>S.calls.busy,
 spot:spotNow,spots(){const k=sysNow();return k?SYS[k].spots||[]:null},box:()=>S.mode==="own"?ownBox():null,fit:ownFit,tell:tellNow,reads:readsNow,meter:oddMeter,panel,place:placeMeter,viewed:hash,
 acted(a){if(S.mode==="own"&&a.k!=="in")ownSave()},changed(){if(S.mode==="own"){slFit();ownSave();bar()}else stale()},tuned(done){if(S.mode==="build")done?panel():stale()},
 noted(){const P=$("pan"),h=P.dataset.m===S.mode&&[...P.querySelectorAll("h3")].find(q=>q.textContent==="What you measured");if(h)h.nextElementSibling.outerHTML=readList(M().reads,PG.readHow)},
 logged(){if($("log")){$("logG").hidden=false;$("log").innerHTML=logRows()}},live(){slLive();if(calling()){const C=S.calls;seeAll(BD(),C.seen);gaugeAt(C)}},
 paused(on){$("run").textContent=on?"Go on":"Pause";$("run").setAttribute("aria-pressed",on)}});
const {U,MT,VB,VL,ZB,ZL,ACT,paint,sync,frame,setView,isBig,roomFor,redraw,show,hintLine,bar,act,leadsOff,readNow,meterShow,setLead,setClamp,undoPut,undo,strip,live,openCard,closeCard,setRow,setFault,showMe,press,hitOpt,pause,say,hush,wiring}=BN;
/* a board of your own has room to build on. Names and wires may run past its edge, 40 units at a time, so that it doesn't jump with every wire */
function ownBox(){const B=S.own.B;let x=1100,y=720;B.parts.forEach(p=>{const t=T[p.type];x=Math.max(x,p.x+t.w+240);y=Math.max(y,p.y+t.h+200)});const v=VB.B===B&&B.parts.length?VB.box(12):{x:0,y:0,w:0,h:0},up=n=>Math.ceil(Math.max(0,n)/40)*40,a=-up(-v.x),b=-up(-v.y);
 x=Math.min(1600,x);y=Math.min(1100,y);return {x:a,y:b,w:x+up(v.x+v.w-x)-a,h:y+up(v.y+v.h-y)-b}}
/* on a wide screen the meter lies beside the board, otherwise right under it, where it stays in sight */
function placeMeter(){const m=$("mtr"),t=$("mtrS"),side=document.querySelector(".side");if(wide()&&!isBig()){if(m.parentNode!==side){side.prepend(m,t)}}else if(m.parentNode===side)$("hint").before(m,t)}
/* a test result counts only for the board it was made with */
function stale(){BN.stopTests();if(S.mode!=="build")return;M().out=null;const o=$("out"),b=$("pan").querySelector('[data-a="test"]');if(o)o.innerHTML="";if(b)b.disabled=false}
/* what a small screen shows first. S.at: the part that a link points to */
function spotNow(){if(S.at&&S.at.B===BD())return S.at.b;const k=sysNow();if(S.mode==="meter"&&S.meter.i>=0&&S.meter.t.spot)return S.meter.t.spot;if(S.mode==="build")return jobSpot(S.build.B,JOBS[S.build.i]);return k&&SYS[k].spots?SYS[k].spots[SYS[k].foc||0].slice(1):null}
/* the ready system a board was made from */
function sysNow(){return S.mode==="run"?S.run.k:S.mode==="calls"?(S.calls.c||{s:S.calls.sys||PG.first}).s:S.mode==="meter"&&S.meter.i>=0?S.meter.t.sys||null:null}

/* ---------- modes ---------- */
function setMode(m,arg){if(S.calls.busy)return;hush();S.mode=m;S.ctab=null;document.querySelectorAll("#modes button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.m===m));watchLine();
 if(m==="run")runLoad(SYS[arg]?arg:S.run.k||PG.first);else if(m==="build"){const i=arg!=null&&JOBS[arg-1]?arg-1:S.build.i>=0?S.build.i:Math.max(0,JOBS.findIndex((_,i)=>!DONE.has(i)));speedTo(1);if(i===S.build.i)nav(),show();else jobOpen(i)}
 else if(m==="meter"){const i=arg!=null&&MTASKS[arg-1]?arg-1:S.meter.i>=0?S.meter.i:Math.max(0,MTASKS.findIndex((_,i)=>!METERED.has(i)));if(i===S.meter.i)nav(),speedTo(S.meter.t.sp||1),show();else taskOpen(i)}
 else if(m==="calls"){nav();if(S.calls.c){speedTo(calling()?S.calls.sp||10:10);show()}else callsIdle()}
 else{nav();speedTo(1);if(!S.own.open)ownOpen();show()}hash()}
const speedTo=v=>{S.speed=v;$("speed").value=String(v)};
let hashOwn=false;function hash(){const m=S.mode,h=m==="run"?"run/"+S.run.k:m==="build"?"build/"+(S.build.i+1):m==="meter"?"meter/"+(S.meter.i+1):m;hashOwn=true;history.replaceState(null,"","#"+h+({ladder:"/ladder",sheet:"/diagram"}[S.view]||""));hashOwn=false}
async function fromHash(){const h=decodeURIComponent(location.hash.slice(1)),[m,a,v]=h.split("/");
 if(h.startsWith("own=")){try{const C=boardRead(JSON.parse(await BK.unpack(h.slice(4))));if(C){const old=keep.get(PG.k+"-board",null);S.own.open=true;S.own.B=C;ownWorld(C);S.own.guest=!!(old&&old.parts&&old.parts.length);setMode("own");
   say(S.own.guest?"This is a board from a link. Your own board is still saved, and stays saved until you press <b>Keep this board</b>.":"This is a board from a link.","");return}}catch(e){}setMode("own");say("That link doesn't hold a board this page can read.","bad");return}
 if(m==="part"&&Object.hasOwn(SYS,a)){/* a link to a part: the first system with one, and its card */setMode("run",a);const p=BD().parts.find(p=>p.type===v);if(p){const t=T[p.type],w=Math.max(t.w+150,330);S.at={B:BD(),b:[p.x+t.w/2-w/2,p.y-30,w,t.h+60]};if(!wide()){frame(spotNow());$("drawing").scrollIntoView()}openCard({p})}return}
 if((v==="ladder"||a==="ladder")&&!VL.noLad){S.view="ladder";VB.wrap.hidden=true;VL.wrap.hidden=false}
 if(v==="diagram"||a==="diagram"){S.view="sheet";VB.setPaper(0)}
 if(["run","build","meter","calls","own"].includes(m))setMode(m,a);else setMode("run")}

/* the row of buttons under the title. On a phone the chosen one is moved into view, once more when the real fonts are there */
function navTo(){const n=$("nav"),on=n.querySelector('[aria-pressed="true"]');if(on&&!wide()){const r=on.getBoundingClientRect(),w=n.getBoundingClientRect();if(r.left<w.left+10||r.right>w.right-10)n.scrollLeft+=r.left-w.left-24}}
function nav(){const m=S.mode,n=$("nav"),b=(i,s,on)=>`<button data-a="pick" data-i="${i}" aria-pressed="${on}">${s}</button>`,ck=on=>on?'<i class="ck" aria-label="done">✓</i>':"";
 n.hidden=m==="own";
 n.innerHTML=m==="run"?Object.keys(SYS).map(k=>b(k,SYS[k].n,k===S.run.k)).join(""):m==="build"?JOBS.map((J,i)=>b(i,`${i+1} ${J.n}`+ck(DONE.has(i)),i===S.build.i)).join(""):m==="meter"?MTASKS.map((q,i)=>b(i,`${i+1} ${q.n}`+ck(METERED.has(i)),i===S.meter.i)).join("")
  :m==="calls"?[["","Any system"],...Object.keys(SYS).filter(k=>CALLS.some(c=>c.s===k)).map(k=>[k,SYS[k].b||SYS[k].n])].map(([k,s])=>{const l=CALLS.filter(c=>!k||c.s===k),d=l.filter(c=>SOLVED.has(c.id)).length;return b(k,`${s} <small>${d}/${l.length}</small>`,S.calls.sys===k)}).join(""):"";
 navTo()}


/* ---------- ready systems ---------- */
/* each system once, after it has run for a while: a fresh copy of it is one clone away */
const READY={},ready=k=>(READY[k]||(READY[k]=(()=>{const B=mkBoard();loadSys(B,SYS[k]);return B.settle(SYS[k].pre)})())).clone();
function runLoad(k){Object.assign(S.run,{k,B:ready(k),tr:-1,path:-1,log:[]});S.run.B.tick(.01);speedTo(SYS[k].sp||1);watchLine();nav();show();const p=SYS[k].pr;if(p){MT.fn=SYS[k].fn||"v";MT.next="b";U.probes={a:ptKey(S.run.B,p[0]),b:ptKey(S.run.B,p[1])};if(SYS[k].cl){const w=mWire(S.run.B,...SYS[k].cl);const [,,x,y]=SYS[k].cl;U.clamp={w:w.id,...(x?{x,y}:VB.mid(w.id))}}meterShow();paint(true);live()}hash()}
function runTry(i){const Y=SYS[S.run.k],y=Y.tries[i],again=S.run.tr===i,B=ready(S.run.k);S.run.B=B;S.run.log=[];S.run.tr=again?-1:i;S.run.path=-1;B.tick(.01);
 if(again)speedTo(Y.sp||1);else{y[2](B);B.changed();B.msgs=B.msgs.slice(-1);speedTo(y[3]||Y.sp||1);if(y[3]<1)B.after(.7,()=>{if(S.run.B===B&&S.speed===y[3])speedTo(1)})}
 show({stay:true});pause(false);watchLine();if(!again&&!wide())$("drawing").scrollIntoView({block:"start",behavior:"smooth"})}
/* on a small screen what to watch for stands right under the board */
function watchLine(){const y=S.mode==="run"&&S.run.tr>=0?SYS[S.run.k].tries[S.run.tr]:null,p=S.mode==="run"&&S.run.path>=0?SYS[S.run.k].path[S.run.path]:null,el=$("watch");el.hidden=!y&&!p;el.innerHTML=y?`<b>${y[0]}.</b> ${y[1]}`:p?`<b>${p[0]}.</b> ${p[1]}`:""}
function panRun(){const Y=SYS[S.run.k],on=S.run.path;return `<div class="group"><h2 class="pnH">${Y.h}</h2><p class="pnP">${Y.one}</p></div>
 <div class="group"><h3>Follow a circuit</h3><div class="pths">${Y.path.map((y,i)=>`<button class="btn sm" data-a="path" data-i="${i}" aria-pressed="${on===i}">${y[0]}</button>`).join("")}</div>${on>=0?`<p class="tryW">${Y.path[on][1]}</p>`:""}</div>
 <div class="group"><h3>Try this</h3><div class="tries">${Y.tries.map((y,i)=>`<button class="tryB" data-a="try" data-i="${i}" aria-pressed="${S.run.tr===i}">${y[0]}</button>${S.run.tr===i?`<p class="tryW"><b>Watch:</b> ${y[1]}</p>`:""}`).join("")}</div>
 <div class="btns"><button class="btn sm" data-a="back">Put it back as it was</button></div></div>
 ${sliders(Y.sl)}
 <div class="btns">${Y.job!=null&&JOBS[Y.job]?`<button class="btn sm" data-a="job" data-i="${Y.job}">Wire one yourself</button>`:""}<button class="btn sm" data-a="take">Take it to my board</button></div>${logBox()}`}
/* what has happened on this board, newest first */
const logBox=()=>`<div class="group" id="logG"${(M().log||[]).length?"":" hidden"}><h3>What happened</h3><ul class="nb" id="log">${logRows()}</ul></div>`;
const agoTxt=t=>{const m=Math.floor(t/60),s=Math.round(t%60);return t<100?`${t<10?t.toFixed(1):Math.round(t)} s`:m<100?`${m} min${m<10&&s&&s<60?` ${s} s`:""}`:`${Math.floor(m/60)} h ${m%60} min`};
const logRows=()=>(M().log||[]).slice(-6).reverse().map(l=>`<li><b>${l.s}</b><span>after ${agoTxt(l.t)}</span></li>`).join("");

/* ---------- sliders for weather and rooms ---------- */
const SLV=(k,v)=>{const s=SL[k];return nfmt(Math.abs(v))==="0"?"0"+(s[1]==="°F"?"°F":" "+s[1]):(v<0?"−":"")+nfmt(Math.abs(v))+(s[1]==="°F"?"°F":" "+s[1])};
const sliders=l=>!l||!l.length?"":`<div class="group"><h3>${PG.slH}</h3>${l.map(k=>{const s=SL[k],v=s[5](BD());return `<div class="row"><label for="sl-${k}">${s[0]}</label><output id="so-${k}">${SLV(k,v)}</output><input type="range" id="sl-${k}" data-sl="${k}" min="${s[2]}" max="${s[3]}" step="${s[4]}" value="${v}"></div>`}).join("")}</div>`;
let slT=null;/* a slider that nobody touches follows the board */
/* the sliders of a board of your own go with the parts on it: one more or one less, and the panel is drawn again */
const slFit=()=>{if(S.own.tab==="parts"&&[...document.querySelectorAll("#pan [data-sl]")].map(e=>e.dataset.sl).join()!==PG.ownSl(S.own.B).join())panel()};
const slLive=()=>document.querySelectorAll("#pan [data-sl]").forEach(e=>{if(e===slT)return;const k=e.dataset.sl,v=SL[k][5](BD());if(Math.abs(+e.value-v)>=1){e.value=v;$("so-"+k).textContent=SLV(k,v)}});

/* ---------- build jobs ---------- */
/* where the work of a job is: as many of its wires as show at once. A board that is too large for the screen opens there */
const jobSpot=(B,J)=>{if(J.spot)return J.spot;const at=(p,t)=>{const q=termsOf(p).find(r=>r[0]===t);return [p.x+q[1],p.y+q[2]]},ends=J.sol.map(s=>{const [a,t,b,u]=jobEnds(B,s);return [at(a,t),at(b,u)]}),
 box=l=>{const X=l.map(q=>q[0]),Y=l.map(q=>q[1]),x=Math.min(...X)-70,y=Math.min(...Y)-60;return [x,y,Math.max(...X)-x+70,Math.max(...Y)-y+60]};for(let n=ends.length;n;n--){const b=box(ends.slice(0,n).flat());if(b[2]<=(wide()?1100:600)&&b[3]<=(wide()?520:700))return b}return null};
function jobOpen(i){const J=JOBS[i],B=mkBoard();jobLoad(B,J);Object.assign(S.build,{i,B,room:roomFor(B,C=>jobSolve(C,J)),hint:0,out:null,shown:false,undo:[]});S.tool="wire";nav();show({spot:jobSpot(B,J)});hash()}
/* the settings that may be changed here. null: all of them */
function settable(p){return S.mode==="build"?((JOBS[S.build.i].set||{})[p.k]||[]):S.mode==="calls"&&calling()?/^tstat/.test(p.type)?["mode","fan","sp"]:[]:testing()?((S.meter.t.set||{})[p.k]||[]):null}
const ASK={build:()=>{const J=JOBS[S.build.i];return `<h2 class="pnH">${S.build.i+1}. ${J.h}</h2><p class="pnP">${J.ask}</p>`},
 meter:()=>{const t=S.meter.t;return `<h2 class="pnH">${S.meter.i+1}. ${MTASKS[S.meter.i].h}</h2><p class="pnP">${t.ask}</p>`}};
function panBuild(){const J=JOBS[S.build.i],B=BD(),o=S.build.out,set=J.set?Object.keys(J.set).map(k=>{const p=B.key(k);return `<div class="setP"><b>${esc(p.label)}</b>${T[p.type].set.filter(s=>J.set[k].includes(s[0])).map(s=>setRow(p,s)).join("")}</div>`}).join(""):"";
 return `<div class="group ask">${ASK.build()}</div>${set?`<div class="group"><h3>Settings</h3>${set}</div>`:""}
 <div class="btns"><button class="btn go" data-a="test">Test it</button><button class="btn" data-a="hint"${S.build.hint>=J.hints.length?" disabled":""}>Hint</button><button class="btn" data-a="showme">Show me</button><button class="btn" data-a="again">Start over</button></div>
 ${S.build.hint?`<ol class="hints">${J.hints.slice(0,S.build.hint).map(h=>`<li>${h}</li>`).join("")}</ol>`:""}<div id="out">${o||""}</div><p class="pnS">The power is off when you start. Switch it on with <b>Power on</b> above the board, or press Test it.</p>`}
async function jobTest(){const i=S.build.i,J=JOBS[i],box=$("out"),all=await BN.runTests(J.tests,box,$("pan").querySelector('[data-a="test"]'));if(all===null)return;const say1=s=>{box.insertAdjacentHTML("beforeend",s);S.build.out=box.innerHTML;box.lastElementChild.scrollIntoView({block:"nearest",behavior:"smooth"})};
 if(!all)return say1(`<p class="resB">Not yet. The lines that failed say what happened.</p>`);const first=!S.build.shown;if(first){DONE.add(i);keep.set(PG.k+"-done",[...DONE]);nav()}
 const nx=JOBS.findIndex((_,j)=>j>i&&!DONE.has(j)),n2=nx>=0?nx:i+1<JOBS.length?i+1:-1;
 say1(`<div class="resG"><b>${first?"It works.":"It works. Now start over and do it without looking."}</b><p>${J.done}</p><div class="btns">${n2>=0?`<button class="btn go" data-a="pick" data-i="${n2}">Next: ${JOBS[n2].n}</button>`:`<button class="btn go" data-a="mode" data-m="calls">Next: service calls</button>`}</div></div>`)}

/* ---------- meter practice ---------- */
function taskOpen(i){const D=MTASKS[i],t=D.make();const B=t.B;B.idle=1;B.msgs=[];B.tick(.01);Object.assign(S.meter,{i,t,B,log:null,reads:[],acts:[],done:false,out:null,ans:{},room:null});MT.fn=t.fn||"v";MT.wrap=1;speedTo(t.sp||1);pause(false);nav();show();hash()}
const TQ={/* a question with choices, with a number, or with one choice for each of a few things */
 opts:t=>`<div class="ans">${t.opts.map(([k,s])=>`<button class="ansB" data-a="tans" data-v="${k}" aria-pressed="${S.meter.ans.v===k}">${s}</button>`).join("")}</div>`,
 num:t=>`<div class="numQ"><label for="tNum">${t.q}</label><span><input id="tNum" type="text" inputmode="decimal" autocomplete="off" value="${esc(S.meter.ans.n||"")}"> ${t.unit}</span><button class="btn go" data-a="tnum">Check</button></div>`,
 sels:t=>`<div class="selQ">${t.rows.map(([k,s])=>`<label><span>${s}</span><select data-ts="${k}"><option value="">?</option>${t.pick.map(o=>`<option${S.meter.ans[k]===o?" selected":""}>${o}</option>`).join("")}</select></label>`).join("")}<button class="btn go" data-a="tsel">Check</button></div>`};
/* acts: [[label, what it does to the board],..], things to do on the board that no part offers by itself */
function panMeter(){const m=S.meter,t=m.t,D=MTASKS[m.i];return `<div class="group ask">${ASK.meter()}${t.acts&&!m.done?`<div class="btns">${t.acts.map((q,i)=>`<button class="btn sm" data-a="tact" data-i="${i}">${q[0]}</button>`).join("")}</div>`:""}</div>
 ${m.done?m.out:`<div class="group">${t.q&&t.kind!=="num"?`<h3>${t.q}</h3>`:""}${TQ[t.kind](t)}<div id="out">${m.out||""}</div></div>`}
 <div class="group"><h3>What you measured</h3>${readList(m.reads,PG.readHow)}</div>
 <details><summary>How it is done</summary><p class="pnP">${D.how}</p></details>
 <div class="btns"><button class="btn sm" data-a="tagain">${m.done?"Again with other values":"Start over"}</button>${m.done?"":`<button class="btn sm" data-a="tshow">Show me the answer</button>`}</div>`}
function taskAnswer(v){const m=S.meter,t=m.t;const miss=t.need&&t.need(m.reads,m);if(miss){m.out=`<p class="resB">${miss}</p>`;panel();return}const r=t.right(v);if(r===true)return taskDone(true);m.out=`<p class="resB">${typeof r==="string"?r:"That's not it. Look at your readings again."}</p>`;panel()}
function taskDone(own){const m=S.meter,t=m.t;m.done=true;U.hid=false;meterShow();if(own){METERED.add(m.i);keep.set(PG.k+"-meter",[...METERED]);nav()}const nx=m.i+1<MTASKS.length?m.i+1:-1;
 m.out=`<div class="resG"><b>${own?"Right.":"The answer"}</b><p>${t.why}</p><div class="btns">${nx>=0?`<button class="btn go" data-a="pick" data-i="${nx}">Next: ${MTASKS[nx].n}</button>`:`<button class="btn go" data-a="mode" data-m="calls">Next: service calls</button>`}</div></div>`;panel();hintLine();paint(true);if(!wide()){const o=$("pan").querySelector(".resG");if(o)o.scrollIntoView({block:"nearest",behavior:"smooth"})}}
/* in the meter practice a meter may be dead, and its clamp is off by a few tenths of an amp */
function oddMeter(r){const t=testing()&&S.meter.t;if(!t||r.x===undefined)return r;if(t.deadMeter)return {...r,n:"0.0",x:0,sub:""};if(t.clampErr&&r.u==="A"){const x=Math.max(0,r.x+t.clampErr);return {n:num(x),u:"A",x}}return r}

/* ---------- service calls ---------- */
/* the next one: not solved yet as long as there are any, and about something else than the last one. Every system comes up as often as the others */
function callNext(){const C=S.calls,all=CALLS.filter(c=>!C.sys||c.s===C.sys),left=all.filter(c=>!SOLVED.has(c.id)),l=left.length?left:all,far=l.filter(c=>!C.c||c.g!==C.c.g),o=far.length?far:l,k=mPick([...new Set(o.map(c=>c.s))]);return mPick(o.filter(c=>c.s===k))}
function callsIdle(){const k=S.calls.sys||PG.first;Object.assign(S.calls,{B:ready(k),c:null});S.calls.B.tick(.01);speedTo(SYS[k].sp||1);nav();show()}
function callOpen(c){const C=S.calls;C.busy=true;$("pan").innerHTML=`<div class="group"><p class="pnP">On the way to the job…</p></div>`;setTimeout(()=>{const vi=Math.floor(Math.random()*vary(c.s,c.a)),B=callBoard(c,c.a,vi);Object.assign(C,{busy:false,c,vi,B,acts:[],reads:[],seen:new Map(),gauge:[],out:{},done:false,ans:null,own:false,fixed:false,opts:GROUPS[c.g].cause.map(k=>[Math.random(),k]).sort((a,b)=>a[0]-b[0]).map(q=>q[1])});/* whatever can be seen is written down after every small step of time, so that it can be held against other causes later */B.each=()=>{seeAll(B,C.seen);gaugeAt(C);return false};C.sp=GROUPS[c.g].sp||1;MT.fn="v";MT.wrap=1;speedTo(C.sp);pause(false);nav();show()},60)}
function panCalls(){const C=S.calls,c=C.c;if(!c)return `<div class="group"><h2 class="pnH">Service calls</h2><p class="pnP">Something is wrong with one of these systems. You get what the customer says, the board, and a meter. Find the cause. An answer only counts when your own readings leave no other cause standing.</p></div>
  <div class="btns"><button class="btn go" data-a="call">Take a call</button></div><p class="pnS">${SOLVED.size?`${CALLS.filter(q=>SOLVED.has(q.id)).length} of ${CALLS.length} solved.`:`${CALLS.length} calls. Pick a system above, or take whatever comes in.`}</p>
  <div class="group"><h3>How to go about it</h3><ol class="hints">${PG.howto.map(s=>`<li>${s}</li>`).join("")}</ol></div>`;
 const W=CAUSES[c.s],T1=k=>textOf(W[c.a][k],C.vi,C.B,c.g);
 return `<div class="group"><h2 class="pnH">${C.done?C.own?"Solved":"The answer":"A call: "+SYS[c.s].n}</h2><blockquote class="cust">${esc(c.c)}</blockquote></div>
 ${C.done?`<div class="resG"><b>${W[c.a].t}</b><p>${T1("why")}</p><p>${T1("fix")}</p><div class="btns">${C.fixed?"":`<button class="btn go" data-a="mend">Repair it</button>`}<button class="btn${C.fixed?" go":""}" data-a="call">Next call</button></div>${C.fixed?`<p class="pnS">Repaired and started. Watch the board.</p>`:""}</div>`:""}
 <div class="group"><h3>What you measured</h3>${readList(C.reads,PG.readHow)}</div>
 ${C.done?"":`<div class="group"><h3>What is the cause?</h3><div class="ans">${C.opts.map(o=>{const r=C.out[o];return `<button class="ansB${r?" "+r[0]:""}" data-a="ans" data-v="${o}"${r&&r[0]==="no"?" disabled":""}>${W[o].t}</button>${r&&C.ans===o?`<p class="ansW">${r[1]}</p>`:""}`}).join("")}</div></div><div class="btns"><button class="btn sm" data-a="giveup">I give up, show me</button></div>`}`}
async function callAnswer(o){const C=S.calls;if(C.busy||!calling())return;C.ans=o;C.out[o]=["may","Checking it against your readings…"];panel();const r=await callAsk(C,o);if(!r)return;if(r.ok)return callDone(true);C.out[o]=r.no?["no",r.no]:["may",r.may];panel()}
function callDone(own){const C=S.calls;C.done=true;C.own=own;C.B.each=null;if(own){SOLVED.add(C.c.id);keep.set(PG.k+"-calls",[...SOLVED])}U.hid=false;sync(false);nav();closeCard();meterShow();bar();panel();strip(true);paint(true);if(!wide())$("pan").scrollIntoView({block:"start",behavior:"smooth"})}


/* ---------- my board ---------- */
let saveT=0;const ownSave=()=>{if(S.own.guest)return;clearTimeout(saveT);saveT=setTimeout(()=>keep.set(PG.k+"-board",JSON.parse(S.own.B.dump())),400)};
function ownOpen(){S.own.open=true;const d=keep.get(PG.k+"-board",null)||PG.old&&keep.get(PG.old,null),C=d&&boardRead(d);if(C)S.own.B=C;ownWorld(S.own.B);if(C&&C.old)setTimeout(()=>say("Your board from the old page is here. "+C.note.join(" "),"ok"),60)}
/* the machine around a board of your own */
const ownWorld=B=>PG.world(B);
/* the part list. Each picture is the part itself */
const pic=t=>{const d=T[t],p={type:t,st:d.init(),label:"",x:0,y:0,id:"pic"};return `<svg viewBox="-6 -6 ${d.w+12} ${d.h+12}" aria-hidden="true">${WA[t](p,{room:75,min:600})}${WROT[t]?WROT[t](p).map(q=>`<g transform="translate(${q[0]} ${q[1]}) scale(1 ${q[2]})">${q[3]}</g>`).join(""):""}</svg>`},PICS={};
const CATS=PG.cats,TYPES=PG.types||Object.keys(T);
/* short, unless two parts would get the same name */
const cut1=t=>T[t].name.replace(/, .*/,""),palN=t=>TYPES.some(u=>u!==t&&cut1(u)===cut1(t))?T[t].name:cut1(t);
/* what somebody drew on the page that was here before and only another page can read */
const oldLad=()=>{const d=PG.oldLad&&keep.get(PG.oldLad,null);return d&&PG.oldOwn(d)?`<div class="group"><h3>From the old page</h3><p class="pnP">The ladder that you drew here before is still saved. The Ladder Builder can read it.</p><div class="btns"><button class="btn sm" data-a="oldlad">Open it there</button></div></div>`:""};
function panOwn(){const O=S.own,tab=O.tab,types=TYPES.filter(t=>T[t].cat===CATS[O.cat]);
 return `<div class="tabs" role="tablist">${[["parts","Parts"],["check","Check"],["file","Save"]].map(([k,s])=>`<button role="tab" data-a="tab" data-v="${k}" aria-selected="${tab===k}">${s}</button>`).join("")}</div>
 ${tab==="parts"?`<div class="cats">${CATS.map((c,i)=>`<button class="btn sm" data-a="cat" data-i="${i}" aria-pressed="${i===O.cat}">${c}</button>`).join("")}</div><div class="pal">${types.map(t=>`<button class="palB" data-a="add" data-v="${t}">${PICS[t]||(PICS[t]=pic(t))}<span>${palN(t)}</span></button>`).join("")}</div>
  <p class="pnS">${touch()?"Tap a part to put it on the board, then drag it into place.":"Click a part to put it on the board, or drag it there."}</p>${O.B.parts.length?"":oldLad()}${sliders(PG.ownSl(O.B))}${logBox()}`
 :tab==="check"?`<div class="btns"><button class="btn go" data-a="lint">Check my wiring</button></div><div id="out">${O.out||`<p class="pnS">${PG.checkT}</p>`}</div>`
 :`<div class="group">${O.guest?`<p class="pnP">This board came from a link. Your own board is still saved.</p><div class="btns"><button class="btn go" data-a="keepit">Keep this board</button><button class="btn" data-a="mine">Back to my own</button></div>`:`<p class="pnP">Your board is saved in this browser by itself. To move it to another device, save it as a file or copy a link that holds the whole board.</p>`}</div>
  <div class="btns"><button class="btn sm" data-a="link">Copy a link</button><button class="btn sm" data-a="save">Save as a file</button><button class="btn sm" data-a="open">Open a file</button><input type="file" id="file" accept=".json,application/json" hidden></div>
  <div class="group"><h3>Start from</h3><div class="cats"><button class="btn sm" data-a="empty">An empty board</button>${Object.keys(SYS).map(k=>`<button class="btn sm" data-a="start" data-v="${k}">${SYS[k].n}</button>`).join("")}</div></div>${oldLad()}`}`}
const clash=(x,y,w,h,me)=>S.own.B.parts.some(p=>{if(p===me)return false;const t=T[p.type];return x<p.x+t.w+20&&x+w+20>p.x&&y<p.y+t.h+30&&y+h+30>p.y});
/* the free spot nearest to where you are looking */
function ownAdd(type,at){const B=S.own.B,t=T[type],W=VB.wrap;undoPut();let x,y;if(at){x=snap10(at.x-t.w/2);y=snap10(at.y-t.h/2)}else{const cx0=ZB.box.x+(W.scrollLeft+W.clientWidth/2)/ZB.s-t.w/2,cy0=ZB.box.y+(W.scrollTop+W.clientHeight/2)/ZB.s-t.h/2;let best=1e9;for(let i=0;i<=(1600-t.w)/20;i++)for(let j=1;j<=(1100-t.h)/20;j++){const u=i*20,v=j*20,d=Math.hypot(u-cx0,v-cy0);if(d<best&&!clash(u,v,t.w,t.h)){best=d;x=u;y=v}}}
 x=clampv(x??0,0,1600-t.w);y=clampv(y??20,0,1100-t.h);const p=B.add(type,x,y);ownWorld(B);if(S.view==="ladder")setView("board");redraw();U.sel=p.id;paint(true);say(`<b>${esc(p.label||t.name)}</b> is on the board.`,"");return p}
/* the board grows with what is on it */
function ownFit(){if(S.mode!=="own")return;const b=ownBox(),z=ZB.box;if(["x","y","w","h"].every(k=>b[k]===z[k]))return;if(ZB.isFit)frame();else{ZB.setBox(b);VB.setView(b);VB.wrap.scrollLeft+=(z.x-b.x)*ZB.s;VB.wrap.scrollTop+=(z.y-b.y)*ZB.s}}
async function ownStart(k){if(S.own.B.parts.length&&!await BK.ask({t:k?`Start from ${SYS[k].n}?`:"Start with an empty board?",p:"What is on your board now goes away. Undo brings it back.",yes:"Yes, start",no:"Keep my board"}))return;ownFrom(k?ready(k):mkBoard())}
function ownFrom(C){const B=S.own.B;S.own.undo.push(B.dump());C.zones=null;C.todo=[];S.own.B=C;S.own.out=null;S.own.open=true;S.own.log=[];ownWorld(C);C.parts.forEach(p=>{delete p.k});if(S.mode!=="own")setMode("own");else show();ownSave()}
/* the check runs copies of the board. A page may do that bit by bit, so that it stays alive in between */
async function lint(){const O=S.own,B=O.B;if(O.busy)return;O.busy=true;O.out=`<p class="pnP">Running a copy of your board…</p>`;panel();await new Promise(r=>setTimeout(r,40));let l;try{l=await (PG.check||boardCheck)(B.clone())}finally{O.busy=false;O.out=null}if(O.B!==B)return;
 const n=l.filter(q=>q[0]==="bad").length;O.out=`<p class="${n||!l.some(q=>q[0]==="ok")?"resB":"resO"}">${n?`${n===1?"One thing doesn't":n+" things don't"} work or ${n===1?"isn't":"aren't"} safe like this.`:!l.some(q=>q[0]==="ok")?"It can't run like this yet.":l.some(q=>q[0]==="warn")?"It works. Have a look at these.":"Everything checks out."}</p><ul class="tst">${l.map(([k,s,p,w])=>`<li class="${k}"${p||w?` data-a="mark" ${p?`data-p="${p}"`:`data-w="${w}"`} tabindex="0" role="button"`:""}><span>${s}</span></li>`).join("")}</ul>`;U.marks=l.filter(q=>(q[2]||q[3])&&q[0]!=="ok").map(q=>({p:q[2],w:q[3],c:q[0]==="bad"?"bad":""}));if(S.mode==="own"){paint(true);panel()}}
const fileOut=(name,type,data)=>{const a=document.createElement("a");a.download=name;a.href=URL.createObjectURL(new Blob([data],{type}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
async function fileIn(f){let C=null;try{C=boardRead(JSON.parse(await f.text()))}catch(e){}if(!C){say("This file doesn't hold a board this page can read.","bad");return}S.own.guest=false;ownFrom(C);say("The board from your file is open.","ok")}
async function copyLink(){const u=location.origin+location.pathname+"#own="+await BK.pack(boardSlim(S.own.B));
 try{await navigator.clipboard.writeText(u);say(`The link is copied. It holds the whole board (${nfmt(u.length)} characters).`,"ok")}catch(e){await BK.ask({t:"Copy this link",text:u,yes:"Done",no:"Close"})}}

/* ---------- the panel on the right ---------- */
const PAN={run:panRun,build:panBuild,meter:panMeter,calls:panCalls,own:panOwn};
function panel(){const f=document.activeElement,P=$("pan"),inP=f&&P.contains(f),id=inP&&f.id?f.id:null,ds=inP&&f.dataset.a?`[data-a="${f.dataset.a}"]${f.dataset.i!=null?`[data-i="${f.dataset.i}"]`:""}${f.dataset.v!=null?`[data-v="${f.dataset.v}"]`:""}`:null;
 P.innerHTML=nb(PAN[S.mode]());P.dataset.m=S.mode;const ak=ASK[S.mode];$("ask").hidden=!ak;$("ask").innerHTML=ak?nb(ak()):"";const b=id?$(id):ds?P.querySelector(ds):null;if(b)b.focus({preventScroll:true})}

/* ---------- the line and the numbers under the board ---------- */
function readsNow(){const B=BD(),m=S.mode;/* the pages of a keypad are too long for here, and they stand in the notes */if(calling()||testing())return (M().reads||[]).filter(r=>r.fn!=="k").slice(wide()?-4:-3).map(r=>[r.n,r.s]);if(m==="meter"){const t=S.meter.t;return t.reads?t.reads(B):readsAuto(B)}return sysNow()?SYS[sysNow()].reads(B):m==="build"&&JOBS[S.build.i].reads?JOBS[S.build.i].reads(B):readsAuto(B)}
function tellNow(){const B=BD(),m=S.mode;if(calling()){const G=GROUPS[S.calls.c.g];return `<span class="custT">“${esc(S.calls.c.c)}” </span>${G.at}${G.see?` ${G.seeT||"Your gauges"}: ${G.see(B).map(([n,v,f])=>`${n.toLowerCase()} <b>${(f||psg)(v)}</b>`).join(", ")}.`:""}`}
 if(m==="meter")return S.meter.t.tell?S.meter.t.tell(B):isOn(B)?"The power is on.":"The power is <b>off</b>.";if(m!=="build"&&sysNow())return SYS[sysNow()].tell(B);if(m==="build"){const J=JOBS[S.build.i];return isOn(B)&&J.tell?J.tell(B):tellAuto(B)}
 if(!B.parts.length)return PG.empty;return tellAuto(B)}

/* a part dragged from the list onto the board */
let pd=null,skipAdd=null;$("pan").addEventListener("pointerdown",e=>{const b=e.target.closest(".palB");if(!b||e.pointerType==="touch"||e.button)return;pd={t:b.dataset.v,x:e.clientX,y:e.clientY,b}});
addEventListener("pointermove",e=>{if(!pd)return;if(!pd.g&&Math.hypot(e.clientX-pd.x,e.clientY-pd.y)>8){const d=T[pd.t],g=pd.g=document.createElement("div");g.className="palG";g.innerHTML=PICS[pd.t];g.firstChild.style.width=(d.w+12)*ZB.s+"px";document.body.appendChild(g)}if(pd.g){pd.g.style.left=e.clientX+"px";pd.g.style.top=e.clientY+"px"}});
addEventListener("pointerup",e=>{if(!pd)return;const d=pd;pd=null;if(!d.g)return;d.g.remove();const r=VB.wrap.getBoundingClientRect();if(e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom)ownAdd(d.t,ZB.at(e.clientX,e.clientY));skipAdd=d.b;setTimeout(()=>{skipAdd=null},60)});

/* ---------- buttons ---------- */
/* what the buttons of this page do, besides those of the bench */
Object.assign(ACT,{
 pick(d){const i=d.i;if(S.mode==="run")runLoad(i);else if(S.mode==="build")jobOpen(+i);else if(S.mode==="meter")taskOpen(+i);else{S.calls.sys=i;callsIdle()}},
 mode(d){setMode(d.m)},try(d){runTry(+d.i)},back(){runLoad(S.run.k)},job(d){setMode("build",+d.i+1)},
 path(d){const i=+d.i,Y=SYS[S.run.k];S.run.path=S.run.path===i?-1:i;U.lit=S.run.path>=0?new Set(pathOf(BD(),Y.path[i][2])):null;paint(true);watchLine();panel();if(!wide()&&S.run.path>=0)$("drawing").scrollIntoView({block:"start",behavior:"smooth"})},
 async take(){const k=S.run.k;if(!S.own.open)ownOpen();if(S.own.B.parts.length&&!await BK.ask({t:"Take this system to my board?",p:"What is on your board now goes away. Undo brings it back.",yes:"Take it there",no:"Keep my board"}))return;ownFrom(ready(k));say("This is your own copy. Change whatever you like.","ok")},
 test:jobTest,hint(){const J=JOBS[S.build.i];S.build.hint=Math.min(J.hints.length,(S.build.hint||0)+1);panel();const l=$("pan").querySelector(".hints li:last-child");if(l)l.scrollIntoView({block:"nearest",behavior:"smooth"})},
 showme(){const J=JOBS[S.build.i],B=BD();undoPut();doTo(B,{k:"power",v:false});if(J.sol.some(s=>!jobHas(B,s)))B.wires.filter(w=>!w.lock).forEach(B.cut);showMe(C=>jobSolve(C,J,true),()=>jobTold(B,J))},
 again(){jobOpen(S.build.i)},
 tans(d){S.meter.ans.v=d.v;taskAnswer(d.v)},tnum(){const v=$("tNum").value.trim().replace(",",".");S.meter.ans.n=v;const x=parseFloat(v);if(!isFinite(x)){S.meter.out=`<p class="resB">Type a number first.</p>`;return panel()}taskAnswer(x)},tsel(){const a=S.meter.ans;if(S.meter.t.rows.some(([k])=>!a[k])){S.meter.out=`<p class="resB">Choose one for each of them first.</p>`;return panel()}taskAnswer(a)},tact(d){const m=S.meter;m.t.acts[+d.i][1](m.B,m);m.B.changed();show()},tagain(){taskOpen(S.meter.i)},tshow(){taskDone(false)},
 call(){callOpen(callNext())},ans(d){callAnswer(d.v)},giveup(){callDone(false)},mend(){const C=S.calls;C.B=callMend(C.c);C.fixed=true;speedTo(SYS[C.c.s].sp||1);pause(false);show({stay:true});if(!wide())$("drawing").scrollIntoView({block:"start",behavior:"smooth"})},
 tab(d){S.own.tab=d.v;if(d.v!=="check"&&U.marks.length){U.marks=[];paint()}panel()},cat(d){S.own.cat=+d.i;panel()},add(d,b){if(skipAdd===b)return;ownAdd(d.v)},lint,mark(d){const p=d.p&&BD().byId(d.p),w=d.w&&BD().wires.find(x=>x.id===d.w);if(p){U.marks=[{p:p.id,c:""}];openCard({p});if(!ZB.isFit)ZB.show({x:p.x-120,y:p.y-100,w:T[p.type].w+240,h:T[p.type].h+200},ZB.s)}else if(w){U.marks=[{w:w.id,c:""}];openCard({w})}},
 link:copyLink,save(){fileOut(PG.file,"application/json",S.own.B.dump())},open(){$("file").click()},empty(){ownStart()},start(d){ownStart(d.v)},keepit(){S.own.guest=false;ownSave();panel();say("Saved. This is your board now.","ok")},mine(){S.own.guest=false;S.own.undo=[];S.own.B=mkBoard();ownOpen();show()},
 async oldlad(){location.href="/ladder/#own="+await BK.pack(JSON.stringify(keep.get(PG.oldLad,null)))},
 drop(){const p=S.card.p;undoPut();BD().drop(p);closeCard();ownWorld(BD());redraw();say(`<b>${esc(p.label||T[p.type].name)}</b> is off the board.`,"",{t:"Undo",f:undo})},
 copy(){const p=S.card.p,q=ownAdd(p.type);(T[p.type].set||[]).forEach(s=>{q.st[s[0]]=p.st[s[0]]});BD().changed();redraw();openCard({p:q})}});
document.addEventListener("click",e=>{if(BN.click(e))return;const m=e.target.closest("#modes button");if(m)return setMode(m.dataset.m);if(e.target.id==="run")pause(!S.paused);
 if(e.target.id==="theme"){const r=document.documentElement,dark=r.dataset.theme?r.dataset.theme==="dark":matchMedia("(prefers-color-scheme:dark)").matches;r.dataset.theme=dark?"light":"dark";try{localStorage.setItem("hvac-theme",r.dataset.theme)}catch(e){}}});
document.addEventListener("input",e=>{const t=e.target,k=t.dataset.sl;if(!k)return void BN.input(e);slT=t;SL[k][6](BD(),+t.value);const o=$("so-"+k);if(o)o.textContent=SLV(k,+t.value);if(S.mode==="own")ownSave();paint(true)});
document.addEventListener("change",e=>{const t=e.target;if(t.dataset.sl)slT=null;else if(t.dataset.ts)S.meter.ans[t.dataset.ts]=t.value;else if(t.id==="speed"){S.speed=+t.value;t.blur()}else if(t.id==="file"&&t.files[0]){fileIn(t.files[0]);t.value=""}else BN.change(e)});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="tNum"){e.preventDefault();ACT.tnum()}
 if(e.key==="Enter"||e.key===" "){const b=e.target.closest&&e.target.closest('li[data-a]');if(b){e.preventDefault();BN.run(b)}}BN.keys(e)});

/* ---------- time ---------- */
let last=0;function loop(t){requestAnimationFrame(loop);const dt=Math.min(.1,Math.max(0,(t-last)/1000));last=t;if(dt&&!document.hidden)BN.step(dt,t)}
let rw=innerWidth;addEventListener("resize",()=>{const w=innerWidth;if(w===rw&&!wide())return;rw=w;BN.resize()});
addEventListener("hashchange",()=>{if(!hashOwn)fromHash()});
try{const t=localStorage.getItem("hvac-theme")||PG.oldTheme&&localStorage.getItem(PG.oldTheme);if(t)document.documentElement.dataset.theme=t}catch(e){}
/* a board in a link takes a moment to unpack: things start to move when it is there */
placeMeter();fromHash().then(()=>requestAnimationFrame(loop));
/* the real fonts change how high the header is */
document.fonts&&document.fonts.ready.then(()=>{if(VB.B){frame(spotNow());paint(true);navTo()}});
window.__wr={BN,S,U,MT,VB,VL,ZB,ZL,T,SYS,JOBS,MTASKS,CALLS,GROUPS,CAUSES,CARD,WSRC,BK,mkBoard,loadSys,ready,jobLoad,jobSolve,callBoard,twinTest,callMend,boardRead,boardSlim,boardCheck,ladPlan,press,setMode,setLead,setClamp,setView,act,taskOpen,callOpen,callAnswer,ownAdd,setFault,readOn,readNow,live,openCard,wLine,jK,mWire,doTo,vary,textOf,twinRun,seeAll,gaugeAt,showR,tkey,termsOf,cx,KNOB,knobAt,hitOpt,get B(){return BD()}};

/* ---------- disclaimer + feedback (FB-Enable) ---------- */
const FEEDBACK={form:"https://docs.google.com/forms/d/e/1FAIpQLScaqpadGdwDY_CanACDH3X_ZAQ44LzrCwDYcaxIuaxYk6A5UA/viewform",entry:"entry.249128714"};
const DISC_VER="1";
let CM=null,cmState="off";
(async()=>{try{if(window.claude&&window.claude.use){CM=await window.claude.use("comments");if(CM){try{cmState=await CM.canSendToClaude()}catch(e){cmState="off"}}}}catch(e){CM=null}})();
async function refreshFb(){if(CM){try{cmState=await CM.canSendToClaude()}catch(e){cmState="off"}}const to=CM&&cmState==="available";$("fbTo").textContent=to?"Sends straight to Claude as a comment on this page.":"No sign-in needed.";$("fbSend").textContent=to?"Send to Claude":"Send"}
const fbWhere=()=>(S.mode==="run"?"ready system "+SYS[S.run.k].n:S.mode==="build"?"build job "+(S.build.i+1):S.mode==="meter"?"meter practice "+(S.meter.i+1):S.mode==="calls"?"service call"+(S.calls.c?" "+S.calls.c.id:"s"):`my board, ${S.own.B.parts.length} parts`)+({board:"",sheet:", connection diagram"}[S.view]??", "+PG.view);
async function sendFb(){const msg=$("fbMsg").value.trim();if(!msg){$("fbStatus").textContent="Please write something first.";return}
 const text=`[${$("fbType").value}] ${msg}\n\nFrom: ${$("fbName").value.trim()||"anonymous"}\nContext: ${PG.name}, ${fbWhere()}, ${navigator.userAgent}`;
 $("fbSend").disabled=true;$("fbStatus").textContent="Sending...";
 try{if(CM&&cmState==="available"){try{const anchor=await CM.anchorFor($("drawing"));await CM.sendToClaude({anchor,text:text.slice(0,3900)});$("fbStatus").textContent="Sent to Claude.";$("fbMsg").value="";setTimeout(()=>$("fb").hidden=true,1500);return}
   catch(e){if(e&&e.code==="consent_required"){$("fbStatus").textContent="Not sent: allow comments for this page when asked, then press Send again.";return}
    if(e&&!["claude_unavailable","capability_removed","forbidden"].includes(e.code)){$("fbStatus").textContent=`Couldn't send to Claude (${e.code||"error"}). Press Send again to use the form.`;cmState="off";return}cmState="off"}}
  const body=new URLSearchParams();body.append(FEEDBACK.entry,`[${PG.tag}] `+text);await fetch(FEEDBACK.form.replace(/\/viewform.*$/,"/formResponse"),{method:"POST",mode:"no-cors",body});
  $("fbStatus").textContent="Thanks, it was sent.";$("fbMsg").value="";setTimeout(()=>$("fb").hidden=true,1200)}
 catch(e){$("fbStatus").innerHTML=`Couldn't send from here. <a href="${FEEDBACK.form}" target="_blank" rel="noopener">Open the feedback form</a>.`}finally{$("fbSend").disabled=false}}
document.addEventListener("click",e=>{const id=e.target.id;
 if(id==="discOk"){$("disc").hidden=true;try{localStorage.setItem(PG.k+"-disc",DISC_VER)}catch(_){}}
 else if(id==="about")$("disc").hidden=false;
 else if(id==="feedback"){$("fbStatus").textContent="";refreshFb();$("fb").hidden=false;$("fbMsg").focus()}
 else if(id==="fbCancel")$("fb").hidden=true;else if(id==="fbSend")sendFb()});
{let seen=null;try{seen=localStorage.getItem(PG.k+"-disc")}catch(_){}if(seen!==DISC_VER)$("disc").hidden=false}
/* Escape closes the Feedback box, and the About box once the disclaimer has been accepted */
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;let ok=null;try{ok=localStorage.getItem(PG.k+"-disc")}catch(_){}
 if(!$("fb").hidden){$("fb").hidden=true;e.stopImmediatePropagation();return}
 if(!$("disc").hidden&&ok===DISC_VER){$("disc").hidden=true;e.stopImmediatePropagation()}},true);
})();