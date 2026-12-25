(()=>{
/*@PARTS@*/
/* ============ WIRING BOARD: the page ============
 Five parts, each with a board of its own: run (ready systems), build (jobs), meter (meter practice), calls (service calls), own (my board).
 The same board shows as a picture (VB, wire_draw.js) and as a ladder diagram (VL, wire_lad.js). U holds what both of them show: the part or
 wire that is chosen, the two leads and the clamp of the meter, the marks. Each one has its own zoom (board_kit.js).
 A press is worked out from its place on the board, never from what lies under the finger, so it counts however often the picture is redrawn.
 Everything a learner does to a board goes through act(): a service call writes it down and plays it back on boards with the other causes */
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const keep={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const nfmt=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,","),cap1st=s=>s?s[0].toUpperCase()+s.slice(1):"";
const VB=mkWView($("board")),VL=mkLView($("ladder")),VS=[VB,VL];BK.sayAt=$("say");const say=BK.say;
const wide=()=>innerWidth>=1000,touch=()=>matchMedia("(pointer:coarse)").matches;
const S={mode:"run",view:"board",tool:"wire",paused:false,speed:1,card:null,
 run:{B:mkBoard(),k:null,tr:-1,path:-1,log:[]},build:{B:mkBoard(),i:-1},meter:{B:mkBoard(),i:-1},calls:{B:mkBoard(),c:null,sys:""},own:{B:mkBoard(),undo:[],tab:"parts",cat:0,log:[]}};
const U={sel:null,from:null,ghost:null,marks:[],probes:{},lift:null,clamp:null,lit:null,edit:false,hid:false},MT={fn:"v",next:"a",wrap:1};
const M=()=>S[S.mode],BD=()=>M().B;
const DONE=new Set(keep.get("wb-done",[])),METERED=new Set(keep.get("wb-meter",[])),SOLVED=new Set(keep.get("wb-calls",[]));
const joins=()=>S.mode==="build"||S.mode==="own",wiring=()=>joins()&&S.tool==="wire";
const calling=()=>S.mode==="calls"&&S.calls.c&&!S.calls.done,testing=()=>S.mode==="meter"&&S.meter.i>=0&&!S.meter.done;

/* ---------- the two pictures of the board ---------- */
const shown=()=>S.view==="both"?VS:[S.view==="ladder"?VL:VB];
const paint=f=>shown().forEach(v=>{Object.assign(v,U);v.paint(f)});
const sync=all=>{VS.forEach(v=>{Object.assign(v,U);v.sync(all)})};
/* another board. keepLeads: the same system again, so the leads stay where they are */
function use(B,keepLeads){if(!B.V)B.tick(.01);Object.assign(U,{sel:null,from:null,ghost:null,marks:[],lift:null,lit:null});if(!keepLeads){U.probes={};U.clamp=null;MT.next="a"}VS.forEach(v=>{v.edit=U.edit;v.hid=U.hid;v.use(B);Object.assign(v,U)});paint(true)}
const isBig=()=>document.body.classList.contains("big");
const boardH=()=>{const h=id=>$(id).offsetParent?$(id).offsetHeight:0;if(isBig())return innerHeight-h("bar")-(wide()||innerWidth>innerHeight?h("mtr")+h("mtrS"):h("mtr"))-h("hint");const top=$("box").getBoundingClientRect().top+scrollY;return wide()?Math.max(400,innerHeight-Math.min(top,240)-156):Math.max(270,Math.min(innerHeight*.5,460))};
const zo=()=>({min:.3,max:2.6,maxH:boardH,pinch:()=>letGo()}),ZB=BK.zoomer($("wrap"),$("board"),zo()),ZL=BK.zoomer($("wrapL"),$("ladder"),zo());
VB.Z=ZB;VB.wrap=$("wrap");VL.Z=ZL;VL.wrap=$("wrapL");
const ownBox=()=>{let x=1100,y=720;S.own.B.parts.forEach(p=>{const t=T[p.type];x=Math.max(x,p.x+t.w+240);y=Math.max(y,p.y+t.h+200)});return {x:0,y:0,w:Math.min(1600,x),h:Math.min(1100,y)}};
/* a board that is still to be wired keeps the room its last wire will need */
const roomFor=(B,finish)=>{const C=B.clone();finish(C);VB.use(C);return VB.box(18)};
const around=(a,b)=>{if(!b)return a;const x=Math.min(a.x,b.x),y=Math.min(a.y,b.y);return {x,y,w:Math.max(a.x+a.w,b.x+b.w)-x,h:Math.max(a.y+a.h,b.y+b.h)-y}};
/* all of it on a wide screen as long as it can be read, a readable piece of it on a small one. spot: [x,y,w,h] of the board */
function frame(spot){const H=boardH();shown().forEach(v=>{const z=v.Z,w=v.wrap,lad=v===VL,b=lad?v.box(16):S.mode==="own"?ownBox():around(v.box(18),M().room);w.style.height="";z.setBox(b);
  const fw=w.clientWidth/b.w,f=z.fitScale(),low=lad?wide()||isBig()?Math.min(fw,1):.85:wide()||isBig()?Math.min(fw,.7):.6,sp=lad?null:spot;
  if(f>=low){w.style.height=Math.round(isBig()?H:Math.min(H,b.h*f))+"px";z.toFit()}
  else{const s=lad?wide()||isBig()?low:Math.max(.85,Math.min(1,fw)):wide()?low:sp?Math.min(1.05,Math.max(.62,w.clientWidth/sp[2])):.7,all=b.h*s;
   /* a board that is only a little too high shows whole, so a finger on it scrolls the page */
   w.style.height=Math.round(isBig()?H:all<H*1.2?all:wide()||!sp?H:Math.min(H,Math.max(330,sp[3]*s)))+"px";
   if(sp)z.show({x:sp[0],y:sp[1],w:sp[2],h:sp[3]},s);else{z.zoom(s);w.scrollLeft=w.scrollTop=0}}
  v.setView(b)})}
function setView(k){if(k==="both"&&!(isBig()&&innerWidth>=1200))k="board";S.view=k;VB.wrap.hidden=k==="ladder";VL.wrap.hidden=k==="board";$("box").classList.toggle("two",k==="both");closeCard();frame(k==="board"?spotNow():null);paint(true);bar();hintLine();hash()}
/* the board over the whole window, and back */
function big(on){document.body.classList.toggle("big",on);$("big").setAttribute("aria-pressed",on);$("big").textContent=on?"Back to the page":"Enlarge";placeMeter();if(!on&&S.view==="both")return setView("board");frame(on?null:spotNow());bar()}
/* on a wide screen the meter lies beside the board, otherwise right under it, where it stays in sight */
function placeMeter(){const m=$("mtr"),t=$("mtrS"),side=document.querySelector(".side");if(wide()&&!isBig()){if(m.parentNode!==side){side.prepend(m,t)}}else if(m.parentNode===side)$("hint").before(m,t)}
/* a wire that was added may run outside of what shows */
function grow(){if(S.mode==="own")return ownFit();const b=VB.box(18),z=ZB.box,x=Math.min(b.x,z.x),y=Math.min(b.y,z.y),w=Math.max(b.x+b.w,z.x+z.w)-x,h=Math.max(b.y+b.h,z.y+z.h)-y;if(w<=z.w&&h<=z.h)return;
 const fit=ZB.isFit;ZB.setBox({x,y,w,h});VB.setView(ZB.box);if(fit)ZB.toFit();else{VB.wrap.scrollLeft+=(z.x-x)*ZB.s;VB.wrap.scrollTop+=(z.y-y)*ZB.s}}
/* a test result counts only for the board it was made with */
function stale(){testRun++;if(S.mode!=="build")return;M().out=null;const o=$("out"),b=$("pan").querySelector('[data-a="test"]');if(o)o.innerHTML="";if(b)b.disabled=false}
/* parts or wires have changed */
function redraw(){leadsOff();sync(false);if(S.view!=="ladder")grow();if(S.view!=="board"){const s=ZL.s;ZL.setBox(VL.box(16));VL.setView(ZL.box);if(ZL.isFit)ZL.toFit();else ZL.zoom(s)}if(S.mode==="own"){ownSave();bar()}else stale();live()}
function letGo(){if(dn){clearDrag();dn=null}}

/* ---------- show the board of the part that is open ---------- */
const spotNow=()=>{const k=sysNow();if(S.mode==="meter"&&S.meter.i>=0&&S.meter.t.spot)return S.meter.t.spot;return k&&SYS[k].spots?SYS[k].spots[SYS[k].foc||0].slice(1):null};
function show(o={}){U.edit=wiring();U.hid=!!calling()||testing();use(BD(),o.stay);if(!o.stay)frame(o.spot===undefined?spotNow():o.spot);closeCard();freeH("mtrS");meterShow();hintLine();bar();panel();strip(true);live()}
function hintLine(){const m=S.mode,am=MT.fn==="a",tap=touch()?"Tap":"Click";
 const meas=am?`${tap} a wire to close the clamp around it.`:U.probes.a&&U.probes.b?`${tap} a terminal to put the ${MT.next==="a"?"black":"red"} lead on it, or drag a lead there.`:`${tap} two terminals to measure between them.`;
 $("hint").textContent=(wiring()?touch()?"Tap a terminal, then the one it goes to. Tap a wire to change it or take it off, a part to look at it."+(m==="own"?" Drag a part to move it.":""):"Drag from one terminal to another, or click one and then the other. Click a wire to change it or take it off, a part to look at it."+(m==="own"?" Drag a part to move it.":"")
  :`${meas} ${tap} ${am?"a part":"a wire or a part"} to look at it${m==="run"||m==="own"?", change it or break it":""}, a handle to switch it.`)+(wide()?"":" Two fingers zoom.")}
/* the ready system a board was made from */
const sysNow=()=>S.mode==="run"?S.run.k:S.mode==="calls"?(S.calls.c||{s:S.calls.sys||"cond"}).s:S.mode==="meter"&&S.meter.i>=0?S.meter.t.sys||null:null;
function bar(){const B=BD(),k=sysNow(),l=S.view==="ladder"?VL.spots():k?SYS[k].spots||[]:[];$("spots").innerHTML=l.length>1||k?`<button class="btn sm" data-a="spot">Whole ${S.view==="ladder"?"diagram":"board"}</button>`+l.map((z,i)=>`<button class="btn sm" data-a="spot" data-i="${i}">${z[0]}</button>`).join(""):"";
 $("undo").hidden=!joins();$("undo").disabled=!(M().undo||[]).length;$("tools").hidden=!joins();document.querySelectorAll("#tools button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.tool===S.tool));
 $("vBoth").hidden=!(isBig()&&innerWidth>=1200);document.querySelectorAll("#views button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===S.view));$("power").hidden=!mains(B).length;powerLabel()}

/* ---------- power ---------- */
let pwWas=null;function powerLabel(){const on=isOn(BD());if(on===pwWas)return;pwWas=on;const b=$("power");b.textContent=on?"Power off":"Power on";b.setAttribute("aria-pressed",!on);b.classList.toggle("red",on)}
/* volts to ground at a point, or at either end of a wire: more than 30 V is nothing to put your fingers on */
const danger=(...keys)=>Math.max(0,...keys.map(k=>BD().between(k,null)));
const wEnds=w=>[w.off==="a"?"~"+w.id:tkey(w.a.p,w.a.t),w.off==="b"?"~"+w.id:tkey(w.b.p,w.b.t),tkey(w.a.p,w.a.t),tkey(w.b.p,w.b.t)];
function dead(...keys){const v=danger(...keys);if(v<30)return true;say(`This is live: <b>${Math.round(v)} V</b> to ground. Switch the power off before you touch it.`,"bad",{t:"Power off",f:()=>act({k:"power",v:false})});return false}

/* ---------- what a learner does to a board ---------- */
function act(a){const B=BD();if(calling())S.calls.acts.push({t:B.simT,a});if(S.mode==="own"&&a.k!=="in")ownSave();doTo(B,a);if(S.paused&&a.k!=="set")pause(false);if(a.k==="off"||a.k==="on"){leadsOff();sync(false)}paint(true);powerLabel();live()}

/* ---------- modes ---------- */
function setMode(m,arg){if(S.calls.busy)return;BK.hush();S.mode=m;S.ctab=null;document.querySelectorAll("#modes button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.m===m));watchLine();
 if(m==="run")runLoad(SYS[arg]?arg:S.run.k||"cond");else if(m==="build"){const i=arg!=null&&JOBS[arg-1]?arg-1:S.build.i>=0?S.build.i:Math.max(0,JOBS.findIndex((_,i)=>!DONE.has(i)));speedTo(1);if(i===S.build.i)nav(),show();else jobOpen(i)}
 else if(m==="meter"){const i=arg!=null&&MTASKS[arg-1]?arg-1:S.meter.i>=0?S.meter.i:Math.max(0,MTASKS.findIndex((_,i)=>!METERED.has(i)));if(i===S.meter.i)nav(),speedTo(S.meter.t.sp||1),show();else taskOpen(i)}
 else if(m==="calls"){nav();if(S.calls.c){speedTo(calling()?S.calls.sp||10:10);show()}else callsIdle()}
 else{nav();speedTo(1);if(!S.own.open)ownOpen();show()}hash()}
const speedTo=v=>{S.speed=v;$("speed").value=String(v)};
let hashOwn=false;function hash(){const m=S.mode,h=m==="run"?"run/"+S.run.k:m==="build"?"build/"+(S.build.i+1):m==="meter"?"meter/"+(S.meter.i+1):m;hashOwn=true;history.replaceState(null,"","#"+h+(S.view==="ladder"?"/ladder":""));hashOwn=false}
async function fromHash(){const h=decodeURIComponent(location.hash.slice(1)),[m,a,v]=h.split("/");
 if(h.startsWith("own=")){try{const C=boardRead(JSON.parse(await BK.unpack(h.slice(4))));if(C){const old=keep.get("wb-board",null);S.own.open=true;S.own.B=C;ownWorld(C);S.own.guest=!!(old&&old.parts&&old.parts.length);setMode("own");
   say(S.own.guest?"This is a board from a link. Your own board is still saved, and stays saved until you press <b>Keep this board</b>.":"This is a board from a link.","");return}}catch(e){}setMode("own");say("That link doesn't hold a board this page can read.","bad");return}
 if(v==="ladder"||a==="ladder"){S.view="ladder";VB.wrap.hidden=true;VL.wrap.hidden=false}
 if(["run","build","meter","calls","own"].includes(m))setMode(m,a);else setMode("run")}

/* the row of buttons under the title */
function nav(){const m=S.mode,n=$("nav"),b=(i,s,on)=>`<button data-a="pick" data-i="${i}" aria-pressed="${on}">${s}</button>`,ck=on=>on?'<i class="ck" aria-label="done">✓</i>':"";
 n.hidden=m==="own";
 n.innerHTML=m==="run"?Object.keys(SYS).map(k=>b(k,SYS[k].n,k===S.run.k)).join(""):m==="build"?JOBS.map((J,i)=>b(i,`${i+1} ${J.n}`+ck(DONE.has(i)),i===S.build.i)).join(""):m==="meter"?MTASKS.map((q,i)=>b(i,`${i+1} ${q.n}`+ck(METERED.has(i)),i===S.meter.i)).join("")
  :m==="calls"?[["","Any system"],...Object.keys(SYS).filter(k=>CALLS.some(c=>c.s===k)).map(k=>[k,SYS[k].b||SYS[k].n])].map(([k,s])=>{const l=CALLS.filter(c=>!k||c.s===k),d=l.filter(c=>SOLVED.has(c.id)).length;return b(k,`${s} <small>${d}/${l.length}</small>`,S.calls.sys===k)}).join(""):"";
 const on=n.querySelector('[aria-pressed="true"]');if(on&&!wide()){const r=on.getBoundingClientRect(),w=n.getBoundingClientRect();if(r.left<w.left+10||r.right>w.right-10)n.scrollLeft+=r.left-w.left-24}}

/* ---------- ready systems ---------- */
/* each system once, after it has run for a while: a fresh copy of it is one clone away */
const READY={},ready=k=>(READY[k]||(READY[k]=(()=>{const B=mkBoard();loadSys(B,SYS[k]);B.idle=5;B.run(SYS[k].pre||0);B.idle=1;B.simT=0;B.msgs=[];return B})())).clone();
function runLoad(k){Object.assign(S.run,{k,B:ready(k),tr:-1,path:-1,log:[]});S.run.B.tick(.01);speedTo(SYS[k].sp||1);watchLine();nav();show();const p=SYS[k].pr;if(p){MT.fn="v";MT.next="b";U.probes={a:ptKey(S.run.B,p[0]),b:ptKey(S.run.B,p[1])};meterShow();paint(true);live()}hash()}
const ptKey=(B,s)=>{const [k,t]=s.split(".");return tkey(B.key(k).id,t)};
function runTry(i){const Y=SYS[S.run.k],y=Y.tries[i],again=S.run.tr===i,B=ready(S.run.k);S.run.B=B;S.run.log=[];S.run.tr=again?-1:i;S.run.path=-1;B.tick(.01);
 if(again)speedTo(Y.sp||1);else{y[2](B);B.msgs=B.msgs.slice(-1);speedTo(y[3]||Y.sp||1);if(y[3]<1)B.after(.7,()=>{if(S.run.B===B&&S.speed===y[3])speedTo(1)})}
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
/* news from the board: a bar over it, and a line in the list. During a service call only what you would hear or smell */
function news(){const B=BD(),L=M().log;let n=0;while(B.msgs.length){const [s,k]=B.msgs.shift();if((calling()||testing())&&k!=="bad")continue;if(L){const o=L[L.length-1];if(!o||o.s!==s||B.simT-o.t>1)L.push({s,t:B.simT}),n++;if(L.length>40)L.shift()}say(s,k==="bad"?"bad":"")}
 if(n&&$("log")){$("logG").hidden=false;$("log").innerHTML=logRows()}}

/* ---------- sliders for weather and rooms ---------- */
const SLV=(k,v)=>{const s=SL[k];return nfmt(Math.abs(v))==="0"?"0"+(s[1]==="°F"?"°F":" "+s[1]):(v<0?"−":"")+nfmt(Math.abs(v))+(s[1]==="°F"?"°F":" "+s[1])};
const sliders=l=>!l||!l.length?"":`<div class="group"><h3>Weather and room</h3>${l.map(k=>{const s=SL[k],v=s[5](BD());return `<div class="row"><label for="sl-${k}">${s[0]}</label><output id="so-${k}">${SLV(k,v)}</output><input type="range" id="sl-${k}" data-sl="${k}" min="${s[2]}" max="${s[3]}" step="${s[4]}" value="${v}"></div>`}).join("")}</div>`;
let slT=null;/* a slider that nobody touches follows the board */
const slLive=()=>document.querySelectorAll("#pan [data-sl]").forEach(e=>{if(e===slT)return;const k=e.dataset.sl,v=SL[k][5](BD());if(Math.abs(+e.value-v)>=1){e.value=v;$("so-"+k).textContent=SLV(k,v)}});

/* ---------- build jobs ---------- */
function jobOpen(i){const J=JOBS[i],B=mkBoard();jobLoad(B,J);Object.assign(S.build,{i,B,room:roomFor(B,C=>jobSolve(C,J)),hint:0,out:null,shown:false,undo:[]});S.tool="wire";nav();show({spot:null});hash()}
/* the settings that may be changed here. null: all of them */
const settable=p=>S.mode==="build"?((JOBS[S.build.i].set||{})[p.k]||[]):S.mode==="calls"&&calling()?/^tstat/.test(p.type)?["mode","fan","sp"]:[]:testing()?((S.meter.t.set||{})[p.k]||[]):null;
const ASK={build:()=>{const J=JOBS[S.build.i];return `<h2 class="pnH">${S.build.i+1}. ${J.h}</h2><p class="pnP">${J.ask}</p>`},
 meter:()=>{const t=S.meter.t;return `<h2 class="pnH">${S.meter.i+1}. ${MTASKS[S.meter.i].h}</h2><p class="pnP">${t.ask}</p>`}};
function panBuild(){const J=JOBS[S.build.i],B=BD(),o=S.build.out,set=J.set?Object.keys(J.set).map(k=>{const p=B.key(k);return `<div class="setP"><b>${esc(p.label)}</b>${T[p.type].set.filter(s=>J.set[k].includes(s[0])).map(s=>setRow(p,s)).join("")}</div>`}).join(""):"";
 return `<div class="group ask">${ASK.build()}</div>${set?`<div class="group"><h3>Settings</h3>${set}</div>`:""}
 <div class="btns"><button class="btn go" data-a="test">Test it</button><button class="btn" data-a="hint"${S.build.hint>=J.hints.length?" disabled":""}>Hint</button><button class="btn" data-a="showme">Show me</button><button class="btn" data-a="again">Start over</button></div>
 ${S.build.hint?`<ol class="hints">${J.hints.slice(0,S.build.hint).map(h=>`<li>${h}</li>`).join("")}</ol>`:""}<div id="out">${o||""}</div><p class="pnS">The power is off when you start. Switch it on with <b>Power on</b> above the board, or press Test it.</p>`}
/* runs the tests one after the other on copies of the board, so the picture stays as it is */
let testRun=0;async function runTests(list,good){const me=++testRun,box=$("out"),base=BD().clone();closeCard();BK.hush();U.marks=[];U.from=null;const btn=$("pan").querySelector('[data-a="test"]');if(btn)btn.disabled=true;
 box.innerHTML=`<ul class="tst">${list.map(t=>`<li class="wait"><b>${t.t}</b><span></span></li>`).join("")}</ul>`;box.scrollIntoView({block:"nearest",behavior:"smooth"});let all=true;const li=[...box.querySelectorAll("li")];
 for(let i=0;i<list.length;i++){li[i].className="run";li[i].lastChild.textContent="Testing…";await new Promise(r=>setTimeout(r,140));if(me!==testRun)return;let r;try{r=list[i].run(base.clone())}catch(e){r=[false,"This can't be tested the way it is wired."]}li[i].className=r[0]?"ok":"bad";li[i].lastChild.innerHTML=r[1];all=all&&r[0]}
 if(btn)btn.disabled=false;const res=good(all);box.insertAdjacentHTML("beforeend",res);M().out=box.innerHTML;box.lastElementChild.scrollIntoView({block:"nearest",behavior:"smooth"})}
function jobTest(){const i=S.build.i,J=JOBS[i];runTests(J.tests,all=>{if(!all)return `<p class="resB">Not yet. The lines that failed say what happened.</p>`;const first=!S.build.shown;if(first){DONE.add(i);keep.set("wb-done",[...DONE]);nav()}
  const nx=JOBS.findIndex((_,j)=>j>i&&!DONE.has(j)),n2=nx>=0?nx:i+1<JOBS.length?i+1:-1;
  return `<div class="resG"><b>${first?"It works.":"It works. Now start over and do it without looking."}</b><p>${J.done}</p><div class="btns">${n2>=0?`<button class="btn go" data-a="pick" data-i="${n2}">Next: ${JOBS[n2].n}</button>`:`<button class="btn go" data-a="mode" data-m="calls">Next: service calls</button>`}</div></div>`})}
async function showMe(solve,after){const st=M(),B=BD();st.shown=true;closeCard();U.from=null;for(let i=0;i<40;i++){if(M()!==st||BD()!==B)return;const w=solve(B);if(!w)break;redraw();panel();U.marks=[{w:w.id,c:"ok"}];paint(true);await new Promise(r=>setTimeout(r,520))}if(M()!==st||BD()!==B)return;U.marks=[];paint(true);say(after,"ok")}

/* ---------- meter practice ---------- */
function taskOpen(i){const D=MTASKS[i],t=D.make();const B=t.B;B.idle=1;B.msgs=[];B.tick(.01);Object.assign(S.meter,{i,t,B,log:null,reads:[],acts:[],done:false,out:null,ans:{},room:null});MT.fn=t.fn||"v";MT.wrap=1;speedTo(t.sp||1);pause(false);nav();show();hash()}
const TQ={/* a question with choices, with a number, or with one choice for each of a few things */
 opts:t=>`<div class="ans">${t.opts.map(([k,s])=>`<button class="ansB" data-a="tans" data-v="${k}" aria-pressed="${S.meter.ans.v===k}">${s}</button>`).join("")}</div>`,
 num:t=>`<div class="numQ"><label for="tNum">${t.q}</label><span><input id="tNum" type="text" inputmode="decimal" autocomplete="off" value="${esc(S.meter.ans.n||"")}"> ${t.unit}</span><button class="btn go" data-a="tnum">Check</button></div>`,
 sels:t=>`<div class="selQ">${t.rows.map(([k,s])=>`<label><span>${s}</span><select data-ts="${k}"><option value="">?</option>${t.pick.map(o=>`<option${S.meter.ans[k]===o?" selected":""}>${o}</option>`).join("")}</select></label>`).join("")}<button class="btn go" data-a="tsel">Check</button></div>`};
function panMeter(){const m=S.meter,t=m.t,D=MTASKS[m.i];return `<div class="group ask">${ASK.meter()}</div>
 ${m.done?m.out:`<div class="group">${t.q&&t.kind!=="num"?`<h3>${t.q}</h3>`:""}${TQ[t.kind](t)}<div id="out">${m.out||""}</div></div>`}
 <div class="group"><h3>What you measured</h3>${readList(m.reads)}</div>
 <details><summary>How it is done</summary><p class="pnP">${D.how}</p></details>
 <div class="btns"><button class="btn sm" data-a="tagain">${m.done?"Again with other values":"Start over"}</button>${m.done?"":`<button class="btn sm" data-a="tshow">Show me the answer</button>`}</div>`}
function taskAnswer(v){const m=S.meter,t=m.t;const miss=t.need&&t.need(m.reads,m);if(miss){m.out=`<p class="resB">${miss}</p>`;panel();return}const r=t.right(v);if(r===true)return taskDone(true);m.out=`<p class="resB">${typeof r==="string"?r:"That's not it. Look at your readings again."}</p>`;panel()}
function taskDone(own){const m=S.meter,t=m.t;m.done=true;U.hid=false;meterShow();if(own){METERED.add(m.i);keep.set("wb-meter",[...METERED]);nav()}const nx=m.i+1<MTASKS.length?m.i+1:-1;
 m.out=`<div class="resG"><b>${own?"Right.":"The answer"}</b><p>${t.why}</p><div class="btns">${nx>=0?`<button class="btn go" data-a="pick" data-i="${nx}">Next: ${MTASKS[nx].n}</button>`:`<button class="btn go" data-a="mode" data-m="calls">Next: service calls</button>`}</div></div>`;panel();hintLine();paint(true);if(!wide()){const o=$("pan").querySelector(".resG");if(o)o.scrollIntoView({block:"nearest",behavior:"smooth"})}}

/* ---------- service calls ---------- */
const callPool=()=>{const l=CALLS.filter(c=>!S.calls.sys||c.s===S.calls.sys),n=l.filter(c=>!SOLVED.has(c.id)),o=(n.length?n:l).filter(c=>c!==S.calls.c);return o.length?o:l};
function callsIdle(){const k=S.calls.sys||"cond";Object.assign(S.calls,{B:ready(k),c:null});S.calls.B.tick(.01);speedTo(SYS[k].sp||1);nav();show()}
function callOpen(c){const C=S.calls;C.busy=true;$("pan").innerHTML=`<div class="group"><p class="pnP">On the way to the job…</p></div>`;setTimeout(()=>{const vi=Math.floor(Math.random()*vary(c.s,c.a)),B=callBoard(c,c.a,vi);Object.assign(C,{busy:false,c,vi,B,acts:[],reads:[],seen:new Map(),gauge:[],out:{},done:false,ans:null,fixed:false,opts:GROUPS[c.g].cause.slice().sort(()=>Math.random()-.5)});C.sp=GROUPS[c.g].sp||1;MT.fn="v";MT.wrap=1;speedTo(C.sp);pause(false);nav();show()},60)}
const readList=l=>`<div class="nbB" tabindex="0" role="region" aria-label="What you measured">${l.length?`<ol class="nb">${l.slice(-30).reverse().map(r=>`<li><span>${r.n}</span><b>${r.s}</b></li>`).join("")}</ol>`:`<p class="pnS">Nothing yet. Choose Volts, Ohms, Amps or µF on the meter and ${touch()?"tap":"click"} two terminals.</p>`}</div>`;
function panCalls(){const C=S.calls,c=C.c;if(!c)return `<div class="group"><h2 class="pnH">Service calls</h2><p class="pnP">Something is wrong with one of these systems. You get what the customer says, the board, and a meter. Find the cause. An answer only counts when your own readings leave no other cause standing.</p></div>
  <div class="btns"><button class="btn go" data-a="call">Take a call</button></div><p class="pnS">${SOLVED.size?`${CALLS.filter(q=>SOLVED.has(q.id)).length} of ${CALLS.length} solved.`:`${CALLS.length} calls. Pick a system above, or take whatever comes in.`}</p>`;
 const W=CAUSES[c.s],T1=k=>textOf(W[c.a][k],C.vi,C.B,c.g);
 return `<div class="group"><h2 class="pnH">${C.done?C.own?"Solved":"The answer":"A call: "+SYS[c.s].n}</h2><blockquote class="cust">${esc(c.c)}</blockquote></div>
 ${C.done?`<div class="resG"><b>${W[c.a].t}</b><p>${T1("why")}</p><p>${T1("fix")}</p><div class="btns">${C.fixed?"":`<button class="btn go" data-a="mend">Repair it</button>`}<button class="btn${C.fixed?" go":""}" data-a="call">Next call</button></div>${C.fixed?`<p class="pnS">Repaired and started. Watch the board.</p>`:""}</div>`:""}
 <div class="group"><h3>What you measured</h3>${readList(C.reads)}</div>
 ${C.done?"":`<div class="group"><h3>What is the cause?</h3><div class="ans">${C.opts.map(o=>{const r=C.out[o];return `<button class="ansB${r?" "+r[0]:""}" data-a="ans" data-v="${o}"${r&&r[0]==="no"?" disabled":""}>${W[o].t}</button>${r&&C.ans===o?`<p class="ansW">${r[1]}</p>`:""}`}).join("")}</div></div><div class="btns"><button class="btn sm" data-a="giveup">I give up, show me</button></div>`}`}
/* the learner's readings are held against a board for each cause. The answer counts when they fit no other one */
async function callAnswer(o){const C=S.calls,c=C.c,W=CAUSES[c.s];if(C.busy)return;C.ans=o;if(!C.reads.length&&!W[o].sight){C.out[o]=["may","It could be, but you haven't measured anything yet. Which reading would prove it?"];return panel()}
 C.busy=true;C.out[o]=["may","Checking it against your readings…"];panel();await new Promise(r=>setTimeout(r,40));
 /* the cause that is really there always fits. The others have to be ruled out, the chosen one first */
 const out=o===c.a?null:await twinTest(C,o),oth=[];if(!out)for(const k of C.opts)if(k!==o&&(k===c.a||!await twinTest(C,k)))oth.push(k);C.busy=false;
 if(out){C.out[o]=["no",`It can't be that. ${out}`];return panel()}
 if(!oth.length)return callDone(true);
 C.out[o]=["may",`What you have so far fits it, but it also fits this: ${orList(oth.slice(0,3).map(k=>`<b>${low1st(W[k].t)}</b>`))}${oth.length>3?" and more":""}. What reading would tell them apart?`];panel()}
const orList=l=>l.length<2?l.join(""):l.slice(0,-1).join(", ")+" or "+l[l.length-1],low1st=s=>/^[A-Z][a-z]/.test(s)?s[0].toLowerCase()+s.slice(1):s;
function callDone(own){const C=S.calls;C.done=true;C.own=own;if(own){SOLVED.add(C.c.id);keep.set("wb-calls",[...SOLVED])}U.hid=false;sync(false);nav();closeCard();meterShow();bar();panel();strip(true);paint(true);if(!wide())$("pan").scrollIntoView({block:"start",behavior:"smooth"})}

/* ---------- the meter ---------- */
/* what a point is called: "Contactor T1", "the loose end of the black wire" */
const PNAME={SH:"bare metal",P1:"top of fuse 1",P2:"top of fuse 2",K1:"capacitor, left tab",K2:"capacitor, right tab"};
const tName=(p,t)=>{const q=termsOf(p).find(r=>r[0]===t);if(!q)return "";if(PNAME[t]&&q[4]==="p")return PNAME[t];const l=q[3];if(p.st.mix)return "terminal "+p.st.mix[t];if(l==="coil")return t==="A"?"coil, left":"coil, right";if(l==="yellow"||l==="red"&&p.type==="zv")return l+" "+t.slice(1);if(!l)return t.replace("b"," below");return ({"brn/wht":"brown/white"})[l]||(p.type==="ifc"&&/^N\d/.test(t)?"N":l)};
const pName=p=>esc(p.label||T[p.type].short||T[p.type].name);
const ptName=key=>{const B=BD();if(key[0]==="~"){const w=B.wires.find(x=>x.id===key.slice(1));return w?`loose end of the ${WCOL[w.c][0]} wire`:"?"}const [id,t]=key.split(":"),p=B.byId(id);return p?`${pName(p)} ${tName(p,t)}`:"?"};
/* leads and clamp come off when what they sat on is gone */
function leadsOff(){const B=BD(),N=B.nets().net;["a","b"].forEach(k=>{if(U.probes[k]&&!N.has(U.probes[k])){delete U.probes[k];MT.next=k}});if(U.clamp&&!B.wires.some(w=>w.id===U.clamp.w))U.clamp=null}
const target=()=>MT.fn==="a"?{w:U.clamp&&U.clamp.w,wrap:MT.wrap}:{a:U.probes.a,b:U.probes.b};
/* in the meter practice a meter may be dead, and its clamp is off by a few tenths of an amp */
const readNow=()=>{const r=readOn(BD(),MT.fn,target()),t=testing()&&S.meter.t;if(!t||r.x===undefined)return r;if(t.deadMeter)return {...r,n:"0.0",u:r.u==="V"?"V":r.u,x:0};if(t.clampErr&&r.u==="A"){const x=Math.max(0,r.x+t.clampErr);return {n:num(x),u:"A",x}}return r};
/* digits of a liquid crystal display, the dark ones faintly in the background */
const SEGS={a:"M1.2 0H10.8L8.4 2.6H3.6Z",b:"M12 1V10.2L10.7 11L9.3 9.6V3.6Z",c:"M12 11.8V21L9.3 18.4V12.4L10.7 11Z",d:"M1.2 22H10.8L8.4 19.4H3.6Z",e:"M0 11.8V21L2.7 18.4V12.4L1.3 11Z",f:"M0 1V10.2L1.3 11L2.7 9.6V3.6Z",g:"M2 11L3.5 9.7H8.5L10 11L8.5 12.3H3.5Z"},
 CHAR={0:"abcdef",1:"bc",2:"abged",3:"abgcd",4:"fgbc",5:"afgcd",6:"afgedc",7:"abc",8:"abcdefg",9:"abcdfg","-":"g",O:"abcdef",L:"fed"," ":""};
function lcdDigits(s){let x=0,g="";const cells=[];for(const c of s){if(c==="."){cells[cells.length-1].dot=true;continue}cells.push({c})}while(cells.length<4)cells.unshift({c:" "});
 cells.forEach(k=>{g+=`<g transform="translate(${x} 0)"><path d="${Object.values(SEGS).join("")}" opacity=".06"/><path d="${[...CHAR[k.c]||""].map(q=>SEGS[q]).join("")}"/>${k.dot?`<path d="M13.4 19.4h2.9v2.6h-2.9z"/>`:""}</g>`;x+=17.4});return `<svg viewBox="-3 -1 ${f1(x+1)} 24" aria-hidden="true"><g transform="skewX(-6)">${g}</g></svg>`}
/* the face of the meter: called when a lead, the dial or the board has changed */
let lcdWas="";function lcd(){const r=readNow(),s=[r.n,r.u,MT.fn,r.bad].join("|");if(s!==lcdWas){lcdWas=s;$("lcd").innerHTML=`<span class="lcdM">${{v:"V~",o:"Ω",a:"A~",c:"µF"}[MT.fn]}${r.bad==="live"?`<b>LIVE</b>`:""}</span>${lcdDigits(r.n.replace("−","-"))}<span class="lcdU">${r.u}</span>`;$("lcd").setAttribute("aria-label",r.bad==="live"?"Live circuit":`${r.n} ${r.u}`)}
 const t=meaning(r);if($("mtrS")._s!==t){$("mtrS")._s=t;$("mtrS").innerHTML=nb(t);$("mtrS").hidden=!t;keepH($("mtrS"))}return r}
const KNOB_A={v:-66,o:-22,a:22,c:66};
function meterShow(){const on=!wiring();if(on)hintLine();$("mtr").hidden=!on;$("mtrS").hidden=!on||!$("mtrS")._s;document.querySelectorAll("#mtr [data-fn]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.fn===MT.fn));
 $("knob").innerHTML=`<circle r="31" fill="#14181a"/><circle r="29" fill="url(#r_blackF)"/>${[-66,-22,22,66].map(a=>`<path d="M0 -27V-23" transform="rotate(${a})" stroke="#e8ecee" stroke-width="2"/>`).join("")}<g transform="rotate(${KNOB_A[MT.fn]})"><circle r="19" fill="#2b3136" stroke="#0b0d0f" stroke-width="1.5"/><path d="M-7 -17Q0 -21 7 -17V15Q0 20 -7 15Z" fill="#3d454b" stroke="#0b0d0f" stroke-width="1"/><path d="M0 -17V-6" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`;
 const chip=(k,n)=>`<button class="lead ${k==="a"?"bk":"rd"}" data-lead="${k}" aria-pressed="${MT.next===k}"><i></i><span>${U.probes[k]?ptName(U.probes[k]):`${n} lead`}</span></button>`;
 const w=U.clamp&&BD().wires.find(x=>x.id===U.clamp.w);
 $("leads").innerHTML=MT.fn==="a"?`<div class="lead cl"><i></i><span>${w?wName(w):`Clamp: ${touch()?"tap":"click"} a wire`}</span></div><span class="bSeg"><button data-wrap="1" aria-pressed="${MT.wrap===1}">1 turn</button><button data-wrap="10" aria-pressed="${MT.wrap===10}">10 turns</button></span>`:chip("a","Black")+chip("b","Red");lcdWas="";if(on)lcd()}
const wName=w=>{const B=BD(),a=B.byId(w.a.p),b=B.byId(w.b.p);return `${cap1st(WCOL[w.c][0])} wire, ${pName(a)} ${tName(a,w.a.t)} to ${pName(b)} ${tName(b,w.b.t)}`};
function setLead(key,k){k=k||MT.next;U.probes[k]=key;MT.next=U.probes.a?"b":"a";U.from=null;meterShow();paint();jot()}
function setClamp(w,at){U.clamp={w:w.id,x:at.x,y:at.y};meterShow();paint();jot()}
/* a clamp on the diagram: the wire at that part that carries what the part takes */
function clampPart(p){const B=BD();let best=null,bd=1e9;const e=B.els.filter(q=>q.p===p&&q.t!=="dc"&&q.sym!=="wire").sort((a,b)=>cx.abs(b.I)-cx.abs(a.I))[0],i=e?cx.abs(e.I):0;B.wires.forEach(w=>{if(w.a.p!==p.id&&w.b.p!==p.id)return;const d=Math.abs(B.amps(w)-i);if(d<bd){bd=d;best=w}});if(best){const q=VB.res.get(best.id),m=BK.mid(q);setClamp(best,m)}}
/* writes a reading down: when a lead moves, and when the number under resting leads has changed and stands still */
let jotWas=null;const rKey=o=>[MT.fn,o.a,o.b,o.w,o.wrap].join();
function jot(quiet){const m=M();if(!m.reads||S.mode==="calls"&&!calling()||S.mode==="meter"&&!testing())return;const o=target(),r=readNow();if(r.x===undefined&&!r.bad)return;const k=rKey(o),last=[...m.reads].reverse().find(q=>q.k===k),s=r.bad==="live"?"live":r.bad==="par"?"can't read: still connected":r.bad==="short"?"shorted":r.n+" "+r.u;
 const near=last&&last.bad===r.bad&&(r.bad||Math.abs((last.x===Infinity?1e9:last.x)-(r.x===Infinity?1e9:r.x))<=Math.max(r.u==="A"?.15:.6,Math.abs(last.x===Infinity?0:last.x)*.03));
 if(quiet){if(near||!last){jotWas=null;return}const j=k+Math.round((r.x===Infinity?1e9:r.x||0)*2)+r.bad;if(jotWas!==j){jotWas=j;return}jotWas=null}
 else if(near&&m.reads[m.reads.length-1]===last)return;
 const n=MT.fn==="a"?`${MT.wrap>1?"10 turns of ":""}${wName(BD().wires.find(x=>x.id===o.w))}`:`${ptName(o.a)} to ${ptName(o.b)}`,N=BD().nets(),at=q=>q&&N.members[N.net.get(q)]||[],e={k,fn:MT.fn,o,x:r.x,bad:r.bad,n,s,t:BD().simT,on:isOn(BD()),A:at(o.a),B:at(o.b),w:o.w};m.reads.push(e);if(m.acts)m.acts.push({t:BD().simT,r:e});
 const pn=$("pan");if(pn.dataset.m===S.mode){const h=[...pn.querySelectorAll("h3")].find(q=>q.textContent==="What you measured");if(h){h.nextElementSibling.outerHTML=readList(m.reads)}}strip(true)}

/* what the number says about the circuit. Not during a service call: there you work it out yourself */
function meaning(r){const B=BD(),fn=MT.fn;if(r.bad==="live")return "<b>There is power here.</b> Ohms and µF need the power off. A real meter blows its fuse here, or worse.";
 if(r.bad==="par")return "Something is still connected across it. Pull its wires off to read the capacitor alone.";if(r.bad==="short")return "Both leads are on the same point.";
 if(S.mode==="calls"&&calling()||testing())return "";if(r.x===undefined)return fn==="a"?`<span class="mut">${touch()?"Tap":"Click"} a wire to close the clamp around it.</span>`:`<span class="mut">${touch()?"Tap":"Click"} two terminals to measure between them.</span>`;
 if(fn==="a"){return MT.wrap>1&&r.x>.05?`10 turns through the jaw read 10 times as much. Divide by 10: <b>${num(r.x/10,2)} A</b>.`:r.x<.05?"No current in this wire.":"This much flows through this one wire."}
 const {a,b}=U.probes,N=B.nets().net;if(N.get(a)===N.get(b))return a===b?"Both leads are on the same point.":"Bare wire joins these two, so there is nothing between them to read.";
 const [ia,ta]=a.split(":"),[ib,tb]=b.split(":"),pa=B.byId(ia),same=pa&&ia===ib,er=/^(SH|G)$/;
 if(same){const p=pa,isL=e=>LOADS[e.sym],E=B.els.filter(e=>e.p===p&&(e.ta===ta&&e.tb===tb||e.ta===tb&&e.tb===ta)&&e.t!=="dc"),e=E.find(q=>q.t==="sw"&&q.sym!=="wire")||E.find(q=>q.sym&&q.sym!=="wire");
  if(e&&e.t==="sw"){if(fn==="v")return e.on?B.between(a,null)>1||anyLive(B,a)?r.x>.5?`The contact is closed, but it drops ${num(r.x)} V. A good one drops next to nothing.`:"0 V: this contact is <b>closed</b>. Both sides are at the same voltage.":"0 V, but there is no power on either side. This says nothing about the contact.":r.x>5?"The full voltage is across it: this contact is <b>open</b>.":"The contact is open, but no voltage reaches it.";return r.x===Infinity?"No way through: this contact is <b>open</b>.":r.x<1?"A way through: this contact is <b>closed</b>.":"The contact is open. The meter finds a way around it, through the other parts of the circuit."}
  if(e&&isL(e)){if(fn==="v"){const nom=voltOf(p,ta)==="l"?24:p.st.v||240;return r.x>nom*.8?"The load gets its voltage. If it doesn't work now, it's the load.":r.x<1?"No voltage here, so it can't work. Look for what is open before it.":"Too little voltage for it to work properly."}
   if(fn==="o"&&r.x===Infinity)return "No way through: it is <b>burnt open</b>.";const own=e.dc!==undefined?e.dc:e.r;if(fn==="o"&&own&&r.x<own*.85)return "Too low for this part: the meter also reads what is connected next to it. Pull one wire off and measure again."}
  if(fn==="o"&&(er.test(ta)||er.test(tb)))return r.x===Infinity||r.x>1e6?"Nothing to ground: the winding's insulation is good.":r.x<1e5?"<b>A way to ground.</b> There should be none at all.":""}
 if(fn==="v"&&r.x<1)return anyLive(B,a)||anyLive(B,b)?"0 V between them: right now both are at the same voltage.":"0 V: no power at either point.";
 if(fn==="v"){const s=mains(B)[0],l=s&&(s.type==="panel1"?0:B.v(s,"L1","L2")),n=s&&B.v(s,s.type==="panel1"?"H":"L1","N"),x=B.parts.find(p=>p.type==="xfmr"||p.type==="xfmr1"),c=x&&B.v(x,"R","C"),is=v=>v>10&&Math.abs(r.x-v)<v*.03+.3,low=k=>{const [i,t]=k.split(":"),q=B.byId(i);return q?voltOf(q,t):null},g=k=>B.between(k,null)<1;if(a[0]!=="~"&&b[0]!=="~"&&low(a)&&low(b)&&low(a)!==low(b)&&!g(a)&&!g(b))return "One point is on the 24 V side, the other one isn't. Nothing joins the two, so this number means nothing.";return is(c)?"The full 24 V stands between these two points.":is(l)?"The full line voltage stands between these two points.":is(n)&&(g(a)||g(b))?"One leg to neutral or ground.":"Some of the voltage stands between these two points."}
 if(fn==="o")return r.x===Infinity?"OL: no way through between these two points.":r.x<1?"A way through, with next to no resistance.":"There is a way through. This is its resistance.";
 if(fn==="c"&&same&&capSay(pa,ta,tb,r.x))return capSay(pa,ta,tb,r.x);
 return ""}
/* what the label of a capacitor says, and what is left of it */
const capSay=(p,a,b,x)=>{const s=p.st,on=(q,w)=>[a,b].includes(q)&&[a,b].includes(w),n=p.type==="cap"?on("C","HERM")?s.uh:on("C","FAN")?s.uf:0:p.type==="cap1"?s.uf:0,m=v=>num(v);if(p.type==="scap")return `The label says 88-106 µF: this one is <b>${x>=88&&x<=106?"good":"weak"}</b>.`;return n?`The label says ${n} µF ±6%, so ${m(n*.94)} to ${m(n*1.06)} µF. This one is <b>${x>=n*.94&&x<=n*1.06?"good":"weak"}</b>.`:""};
const anyLive=(B,k)=>{if(B.between(k,null)>8)return true;return B.parts.some(p=>["xfmr","xfmr1"].includes(p.type)&&(B.between(k,tkey(p.id,"C"))>8||B.between(k,tkey(p.id,"R"))>8))};

/* ---------- my board ---------- */
let saveT=0;const ownSave=()=>{if(S.own.guest)return;clearTimeout(saveT);saveT=setTimeout(()=>keep.set("wb-board",JSON.parse(S.own.B.dump())),400)};
function ownOpen(){S.own.open=true;const d=keep.get("wb-board",null)||keep.get("wt-board",null),C=d&&boardRead(d);if(C)S.own.B=C;ownWorld(S.own.B);if(C&&C.old)setTimeout(()=>say("Your board from the old page is here. "+C.note.join(" "),"ok"),60)}
/* the machine around a board of your own */
function ownWorld(B){B.world=machine;const box=B.parts.some(p=>["boxstat","efan","dheat","lpc","clock"].includes(p.type));if(!B.env)B.env=newEnv(box?{kind:"box",Tout:90}:{});else if(box&&!B.env.kind&&!B.ofType("tstat").length)B.env.kind="box";else if(!box)delete B.env.kind;if(!B.ofType("tstat").some(p=>p.st.zone!=null))delete B.env.zones}
const snap10=v=>Math.round(v/10)*10;
function undoPut(){const m=M();(m.undo=m.undo||[]).push(BD().dump());if(m.undo.length>40)m.undo.shift();$("undo").disabled=false}
function undo(){const m=M(),u=(m.undo||[]).pop();if(!u){say("There is nothing to undo.");return}BD().load(u);U.from=U.ghost=null;closeCard();redraw();panel();bar()}
/* the part list. Each picture is the part itself */
const pic=t=>{const d=T[t],p={type:t,st:d.init(),label:"",x:0,y:0,id:"pic"};return `<svg viewBox="-6 -6 ${d.w+12} ${d.h+12}" aria-hidden="true">${WA[t](p,{room:75,min:600})}${WROT[t]?WROT[t](p).map(q=>`<g transform="translate(${q[0]} ${q[1]}) scale(1 ${q[2]})">${q[3]}</g>`).join(""):""}</svg>`},PICS={};
const CATS=["Power","Controls","Safeties","Relays","Loads","Joints"];
/* short, unless two parts would get the same name */
const cut1=t=>T[t].name.replace(/, .*/,""),palN=t=>Object.keys(T).some(u=>u!==t&&cut1(u)===cut1(t))?T[t].name:cut1(t);
function panOwn(){const O=S.own,tab=O.tab,types=Object.keys(T).filter(t=>T[t].cat===CATS[O.cat]);
 return `<div class="tabs" role="tablist">${[["parts","Parts"],["check","Check"],["file","Save"]].map(([k,s])=>`<button role="tab" data-a="tab" data-v="${k}" aria-selected="${tab===k}">${s}</button>`).join("")}</div>
 ${tab==="parts"?`<div class="cats">${CATS.map((c,i)=>`<button class="btn sm" data-a="cat" data-i="${i}" aria-pressed="${i===O.cat}">${c}</button>`).join("")}</div><div class="pal">${types.map(t=>`<button class="palB" data-a="add" data-v="${t}">${PICS[t]||(PICS[t]=pic(t))}<span>${palN(t)}</span></button>`).join("")}</div>
  <p class="pnS">${touch()?"Tap a part to put it on the board, then drag it into place.":"Click a part to put it on the board, or drag it there."}</p>${sliders(O.B.env&&O.B.env.kind==="box"?["box","out"]:["room","out"])}${logBox()}`
 :tab==="check"?`<div class="btns"><button class="btn go" data-a="lint">Check my wiring</button></div><div id="out">${O.out||`<p class="pnS">Runs a copy of your board, with every call and with each safety switch open. Then it lists shorts, wrong voltages, parts that get no power, and fuses and safety switches that are missing.</p>`}</div>`
 :`<div class="group">${O.guest?`<p class="pnP">This board came from a link. Your own board is still saved.</p><div class="btns"><button class="btn go" data-a="keepit">Keep this board</button><button class="btn" data-a="mine">Back to my own</button></div>`:`<p class="pnP">Your board is saved in this browser by itself. To move it to another device, save it as a file or copy a link that holds the whole board.</p>`}</div>
  <div class="btns"><button class="btn sm" data-a="link">Copy a link</button><button class="btn sm" data-a="save">Save as a file</button><button class="btn sm" data-a="open">Open a file</button><input type="file" id="file" accept=".json,application/json" hidden></div>
  <div class="group"><h3>Start from</h3><div class="cats"><button class="btn sm" data-a="empty">An empty board</button>${Object.keys(SYS).map(k=>`<button class="btn sm" data-a="start" data-v="${k}">${SYS[k].n}</button>`).join("")}</div></div>`}`}
const clash=(x,y,w,h,me)=>S.own.B.parts.some(p=>{if(p===me)return false;const t=T[p.type];return x<p.x+t.w+20&&x+w+20>p.x&&y<p.y+t.h+30&&y+h+30>p.y});
/* the free spot nearest to where you are looking */
function ownAdd(type,at){const B=S.own.B,t=T[type],W=VB.wrap;undoPut();let x,y;if(at){x=snap10(at.x-t.w/2);y=snap10(at.y-t.h/2)}else{const cx0=ZB.box.x+(W.scrollLeft+W.clientWidth/2)/ZB.s-t.w/2,cy0=ZB.box.y+(W.scrollTop+W.clientHeight/2)/ZB.s-t.h/2;let best=1e9;for(let i=0;i<=(1600-t.w)/20;i++)for(let j=1;j<=(1100-t.h)/20;j++){const u=i*20,v=j*20,d=Math.hypot(u-cx0,v-cy0);if(d<best&&!clash(u,v,t.w,t.h)){best=d;x=u;y=v}}}
 x=clampv(x??0,0,1600-t.w);y=clampv(y??20,0,1100-t.h);const p=B.add(type,x,y);ownWorld(B);if(S.view==="ladder")setView("board");redraw();U.sel=p.id;paint(true);say(`<b>${esc(p.label||t.name)}</b> is on the board.`,"");return p}
/* the board grows with what is on it */
function ownFit(){if(S.mode!=="own")return;const b=ownBox();if(b.w===ZB.box.w&&b.h===ZB.box.h)return;if(ZB.isFit)frame();else{ZB.setBox(b);VB.setView(b)}}
async function ownStart(k){if(S.own.B.parts.length&&!await BK.ask({t:k?`Start from ${SYS[k].n}?`:"Start with an empty board?",p:"What is on your board now goes away. Undo brings it back.",yes:"Yes, start",no:"Keep my board"}))return;ownFrom(k?ready(k):mkBoard())}
function ownFrom(C){const B=S.own.B;S.own.undo.push(B.dump());C.zones=null;C.todo=[];S.own.B=C;S.own.out=null;S.own.open=true;S.own.log=[];ownWorld(C);C.parts.forEach(p=>{delete p.k});if(S.mode!=="own")setMode("own");else show();ownSave()}
function lint(){const l=boardCheck(S.own.B),n=l.filter(q=>q[0]==="bad").length;S.own.out=`<p class="${n?"resB":"resO"}">${n?`${n===1?"One thing doesn't":n+" things don't"} work or ${n===1?"isn't":"aren't"} safe like this.`:l.some(q=>q[0]==="warn")?"It works. Have a look at these.":"Everything checks out."}</p><ul class="tst">${l.map(([k,s,p,w])=>`<li class="${k}"${p||w?` data-a="mark" ${p?`data-p="${p}"`:`data-w="${w}"`} tabindex="0" role="button"`:""}><span>${s}</span></li>`).join("")}</ul>`;U.marks=l.filter(q=>(q[2]||q[3])&&q[0]!=="ok").map(q=>({p:q[2],w:q[3],c:q[0]==="bad"?"bad":""}));paint(true);panel()}
const fileOut=(name,type,data)=>{const a=document.createElement("a");a.download=name;a.href=URL.createObjectURL(new Blob([data],{type}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
async function fileIn(f){let C=null;try{C=boardRead(JSON.parse(await f.text()))}catch(e){}if(!C){say("This file doesn't hold a board this page can read.","bad");return}S.own.guest=false;ownFrom(C);say("The board from your file is open.","ok")}
async function copyLink(){const u=location.origin+location.pathname+"#own="+await BK.pack(boardSlim(S.own.B));
 try{await navigator.clipboard.writeText(u);say(`The link is copied. It holds the whole board (${nfmt(u.length)} characters).`,"ok")}catch(e){await BK.ask({t:"Copy this link",text:u,yes:"Done",no:"Close"})}}

/* ---------- the panel on the right ---------- */
const PAN={run:panRun,build:panBuild,meter:panMeter,calls:panCalls,own:panOwn};
function panel(){const f=document.activeElement,P=$("pan"),inP=f&&P.contains(f),id=inP&&f.id?f.id:null,ds=inP&&f.dataset.a?`[data-a="${f.dataset.a}"]${f.dataset.i!=null?`[data-i="${f.dataset.i}"]`:""}${f.dataset.v!=null?`[data-v="${f.dataset.v}"]`:""}`:null;
 P.innerHTML=nb(PAN[S.mode]());P.dataset.m=S.mode;const ak=ASK[S.mode];$("ask").hidden=!ak;$("ask").innerHTML=ak?nb(ak()):"";const b=id?$(id):ds?P.querySelector(ds):null;if(b)b.focus({preventScroll:true})}

/* ---------- the line and the numbers under the board ---------- */
/* a board nobody described: what its relays, motors and loads do */
const tellAuto=B=>{const o=[],on=isOn(B);if(!mains(B).length)return B.parts.length?"There is no power on this board yet. Add a breaker panel.":"";if(!on)return "The power is off.";
 B.parts.forEach(p=>{const s=p.st,n=pName(p);if(p.type==="cont"||p.type==="relay")o.push([0,`${n} is <b>${s.in||s.weld||s.push?"pulled in":"out"}</b>`]);else if(["comp","cfan","blower"].includes(p.type))o.push([1,`${n} ${s.hum?"<b>hums and doesn't turn</b>":Math.abs(s.w)>.45?"runs":"is off"}`]);else if(["efan","pump","inducer"].includes(p.type))o.push([1,`${n} ${s.w>.5?"runs":"is off"}`]);else if(p.type==="lamp")o.push([1,`${n} is ${T.lamp.vis(p)}`]);else if(p.type==="strip"||p.type==="dheat")o.push([1,`${n} is ${s.on?"hot":"cold"}`])});
 return o.sort((a,b)=>a[0]-b[0]).slice(0,5).map(q=>q[1]+".").join(" ")||"The power is on."};
const readsAuto=B=>{const o=[];const s=mains(B)[0];if(s){const v=s.type==="panel1"?B.v(s,"H","N"):B.v(s,"L1","L2");o.push(["Supply",vlt(v)])}B.ofType("xfmr").concat(B.ofType("xfmr1")).slice(0,1).forEach(p=>o.push(["24 V side",vlt(B.v(p,"R","C"))]));
 B.parts.filter(p=>p.type==="cont"||p.type==="relay").slice(0,2).forEach(p=>o.push([pName(p)+" coil",vlt(p.type==="cont"?B.v(p,"A1","A2"):B.v(p,"A","B"))]));B.parts.forEach(p=>{const i=p.type==="comp"||p.type==="cfan"?ampsOf(B,p):p.type==="blower"?B.iOf(p,"ol"):["efan","pump","inducer"].includes(p.type)?B.iOf(p,"m"):["strip","dheat","lamp"].includes(p.type)?B.iOf(p,"h"):null;if(i!=null)o.push([pName(p),amp(i)])});return o.slice(0,6)};
const ampsOf=(B,p)=>{const e=B.el(p,"m");return e?cx.abs(cx.add(e.I,e.I2||[0,0])):0};
const readsNow=()=>{const B=BD(),m=S.mode;if(calling()||testing())return (M().reads||[]).slice(wide()?-4:-3).map(r=>[r.n,r.s]);if(m==="meter"){const t=S.meter.t;return t.reads?t.reads(B):readsAuto(B)}return sysNow()?SYS[sysNow()].reads(B):m==="build"&&JOBS[S.build.i].reads?JOBS[S.build.i].reads(B):readsAuto(B)};
const tellNow=()=>{const B=BD(),m=S.mode;if(calling()){const G=GROUPS[S.calls.c.g];return `<span class="custT">“${esc(S.calls.c.c)}” </span>${G.at}${G.see?` Your gauges: ${G.see(B).map(([n,v])=>`${n.toLowerCase()} <b>${psg(v)}</b>`).join(", ")}.`:""}`}
 if(m==="meter")return S.meter.t.tell?S.meter.t.tell(B):isOn(B)?"The power is on.":"The power is <b>off</b>.";if(m!=="build"&&sysNow())return SYS[sysNow()].tell(B);if(m==="build"){const J=JOBS[S.build.i];return isOn(B)&&J.tell?J.tell(B):tellAuto(B)}
 if(!B.parts.length)return "The board is empty. Put a breaker panel and some parts on it, or start from a ready system.";return tellAuto(B)};
/* a number stays on the line of its unit: only in the text, never inside a tag */
const nb=h=>h.replace(/(^|>)[^<]+/g,t=>t.replace(/(\d) (?=(?:V|A|Ω|kΩ|MΩ|ohms?|µF|mA|µA|W|kW|VA|psi|°F|s|min|hp)(?![A-Za-z]))/g,"$1\u00a0"));
let rK="";const put=(el,s)=>{if(el&&el._s!==s){el._s=s;el.innerHTML=nb(s)}};
/* a text that changes while things run keeps the height of its longest version: nothing below it moves away from under a finger */
const keepH=el=>{const h=el.offsetHeight;if(h>(el._h||0)){el._h=h;el.style.boxSizing="border-box";el.style.minHeight=h+"px"}},freeH=(...ids)=>ids.forEach(id=>{const e=$(id);if(e){e._h=0;e.style.minHeight=""}});
function strip(force){if(force)freeH("tell");put($("tell"),tellNow());keepH($("tell"));const r=readsNow(),k=r.map(q=>q[0]).join("|"),el=$("reads");el.hidden=!r.length;if(force||k!==rK){rK=k;el.innerHTML=r.map(q=>`<div><span>${q[0]}</span><b></b></div>`).join("");el.style.setProperty("--rc",Math.min(6,Math.max(3,r.length)))}[...el.children].forEach((d,i)=>put(d.lastChild,r[i][1]))}
/* what changes by itself: the strip, the meter, the numbers on an open card */
function live(){news();strip();if(!$("mtr").hidden){lcd();jot(true)}cardLive();powerLabel();slLive();if(calling()){const C=S.calls;seeAll(BD(),C.seen);gaugeAt(C)}}

/* ---------- cards ---------- */
function openCard(t){U.from=U.ghost=null;S.card=t;U.sel=(t.p||t.w).id;paint();const el=$("sheet");el.hidden=false;card();if(wide()){const r=el.getBoundingClientRect();if(!isBig()&&(r.top<0||r.top>innerHeight-220))scrollBy({top:r.top-10,behavior:"smooth"})}else{el.scrollTop=0;document.body.style.setProperty("--sh",el.offsetHeight+"px");const b=t.p?{x:t.p.x,y:t.p.y,w:T[t.p.type].w,h:T[t.p.type].h}:null;if(b&&S.view==="board")peek(b)}}
/* on a phone the card covers the lower half: the board moves so that the part stays in sight */
function peek(b){const W=VB.wrap,Z=ZB,r=$("board").getBoundingClientRect(),y=r.top+(b.y+b.h/2-Z.box.y)*Z.s,x=r.left+(b.x+b.w/2-Z.box.x)*Z.s,w=W.getBoundingClientRect();if(x<w.left+20||x>w.right-20)W.scrollLeft+=x-(w.left+w.right)/2;if(isBig()){if(y<w.top+40||y>w.bottom-40)W.scrollTop+=y-(w.top+w.bottom)/2;return}const top=innerHeight-$("sheet").offsetHeight;if(y+b.h/2*Z.s>top-10||y<40)window.scrollBy({top:y-Math.max(90,top*.45),behavior:"smooth"})}
function closeCard(){if(S.card){S.card=null;U.sel=null;paint()}$("sheet").hidden=true}
const segB=(name,opts,cur,data)=>`<div class="opts" role="group" aria-label="${name}">${opts.map(([v,s],i)=>`<button class="btn sm" ${data} data-i="${i}" aria-pressed="${cur===v}">${s}</button>`).join("")}</div>`;
/* a setting: [key, name, a list of values or [from,to,step,unit], unit of the list or how a value is written] */
const isNum=s=>Array.isArray(s[2])&&s[2].length===4&&typeof s[2][3]==="string",valTxt=(s,v)=>typeof s[3]==="function"?s[3](v):isNum(s)?(v<0?"−":"")+Math.abs(v)+(s[2][3]==="°F"?"°F":" "+s[2][3]):s[3]?`${v} ${s[3]}`:String(v);
function setRow(p,s){const [k,n,a]=s,v=p.st[k],id=`se-${p.id}-${k}`,d=`data-set="${k}" data-p="${p.id}"`;
 if(!isNum(s)){const o=a.map(x=>[x,valTxt(s,x)]);return o.length<=4&&o.every(q=>q[1].length<12)?`<div class="setR"><span>${n}</span>${segB(n,o,v,d)}</div>`:`<div class="setR"><label for="${id}">${n}</label><select id="${id}" ${d}>${o.map((q,i)=>`<option value="${i}"${q[0]===v?" selected":""}>${q[1]}</option>`).join("")}</select></div>`}
 return `<div class="setR num"><label for="${id}">${n}</label><output>${valTxt(s,+v||0)}</output><span class="stp"><button class="btn sm" ${d} data-by="-1" aria-label="${n}, less">−</button><input type="range" id="${id}" ${d} min="${a[0]}" max="${a[1]}" step="${a[2]}" value="${v}"><button class="btn sm" ${d} data-by="1" aria-label="${n}, more">+</button></span></div>`}
const setDef=(p,k)=>(T[p.type].set||[]).find(q=>q[0]===k);
function setTo(p,k,v,done){if(p.st[k]===v)return;if(done&&joins())undoPut();act({k:"set",p:p.id,s:k,v});if(S.mode==="build")stale()}
/* where the wires on a terminal go */
const goesTo=(p,t)=>{const B=BD(),l=B.wiresAt(p,t).filter(w=>!(w.off==="a"&&w.a.p===p.id&&w.a.t===t||w.off==="b"&&w.b.p===p.id&&w.b.t===t));return l.map(w=>{const o=w.a.p===p.id&&w.a.t===t?w.b:w.a,q=B.byId(o.p);return `<i class="wc c-${w.c}"></i>${pName(q)} ${tName(q,o.t)}`}).join(", ")};
/* the faults a part can have: which one it has now, and to give it another one */
const isF=(p,f)=>Object.keys(f[1]).every(k=>p.st[k]===f[1][k]),everyF=p=>(CARD[p.type]||{}).faults||[],faultsOf=p=>everyF(p).filter(f=>!f[2]||isF(p,f)||f[2].split(" ").some(t=>BD().wiresAt(p,t).length)),faultNow=p=>faultsOf(p).findIndex(f=>isF(p,f));
function setFault(p,i){const h=T[p.type].init(),F=faultsOf(p);everyF(p).forEach(f=>Object.keys(f[1]).forEach(k=>{if(k in h)p.st[k]=h[k];else delete p.st[k]}));["burnt","trip","trip2","swell","burst"].forEach(k=>delete p.st[k]);if(p.st.ol){p.st.ol=false;p.st.h=0}if(i>=0)Object.assign(p.st,F[i][1]);BD().changed()}
/* something the board itself has burnt out: a new one, with the same settings */
const gone=p=>p.st.burnt||p.st.burst||(p.type==="lamp"||p.type==="hsi")&&p.st.open;
function renew(p){const h=T[p.type].init();(T[p.type].set||[]).forEach(s=>{if(s[0]in p.st)h[s[0]]=p.st[s[0]]});p.st=h;BD().changed()}
const lookTxt=p=>{const v=T[p.type].vis?T[p.type].vis(p):"";return v?`Now: ${v}.`:""};
function card(){const c=S.card;if(!c)return;if(c.w)return wireCard(c.w);const p=c.p,t=T[p.type],C=CARD[p.type]||{},m=S.mode,quiet=calling()||testing(),can=settable(p);$("sheetT").textContent=p.label||t.name;
 const wr=wiring(),ts=termsOf(p).filter(q=>!p.st.mix),rows=ts.map(q=>{const k=tkey(p.id,q[0]),to=goesTo(p,q[0]);
  return `<li><span class="ftL">${esc(tName(p,q[0]))}</span><span class="ftN">${to||(q[4]==="p"?"":"nothing")}</span>${wr?q[4]==="p"?"":`<button class="btn sm" data-a="from" data-t="${q[0]}">Join</button>`:MT.fn==="a"?"":`<span class="ldB"><button class="btn sm" data-a="lead" data-t="${q[0]}" data-v="a" aria-label="Black lead here"><i class="bk"></i></button><button class="btn sm" data-a="lead" data-t="${q[0]}" data-v="b" aria-label="Red lead here"><i class="rd"></i></button></span>`}</li>`}).join("");
 const set=(t.set||[]).filter(s=>can===null||can.includes(s[0])),F=faultsOf(p),fi=F.length?faultNow(p):-1,say1=k=>typeof C[k]==="function"?C[k](p):C[k],src=(say1("src")||[]).map(k=>WSRC[k]).filter(Boolean),
  about=[["w","How it works"],["y","On the meter"],["f","What goes wrong"]].map(([k,h])=>C[k]?`<h4>${h}</h4><p>${say1(k)}</p>`:"").join("")+`${src.length?`<details class="srcs"><summary>Sources</summary><ul>${src.map(q=>`<li><a href="${q[1]}" target="_blank" rel="noopener">${esc(q[0])}</a></li>`).join("")}</ul></details>`:""}`;
 const ops=(t.flips?t.flips(p).map((q,i)=>`<button class="btn sm" data-a="flipP" data-i="${i}">${q[0]}</button>`):t.flip?[`<button class="btn sm" data-a="flipP" data-i="0">${FLIPT[p.type]?FLIPT[p.type][p.st.on===undefined?p.st.in?1:0:p.st.on?1:0]:"Switch it"}</button>`]:[]).concat(t.hold?[`<button class="btn sm" data-a="pushP">Press it</button>`]:[]).concat((t.do||[]).map((q,i)=>q[2]&&!q[2](p)?"":`<button class="btn sm" data-a="doP" data-i="${i}">${q[0]}</button>`)).concat(!quiet&&gone(p)?[`<button class="btn sm" data-a="newP">Put in a new one</button>`]:[]).join("");
 const now=set.length&&DIAL.test(p.type)?set.map(s=>setRow(p,s)).join(""):"",own=(set.length&&!now?set.map(s=>setRow(p,s)).join(""):"")+(m==="own"?`<div class="setR"><label for="cName">Name</label><input id="cName" maxlength="40" value="${esc(p.label)}"></div>`:""),
  brk=(m==="run"||m==="own")&&F.length?`${own?"<h4>Break it</h4>":""}<div class="opts col">${[["Works as it should"],...F].map((f,i)=>`<button class="btn sm" data-a="fault" data-i="${i-1}" aria-pressed="${fi===i-1}">${f[0]}</button>`).join("")}</div>`:"",
  tabs=[["how","How it works",about],["wires","Wires",rows?`<ul class="ft">${rows}</ul>`:""],["change",!brk?"Change it":own?"Change or break it":"Break it",own+brk]].filter(q=>q[2]),want=S.ctab||(quiet||wr?"wires":"how"),tab=tabs.find(q=>q[0]===want)||tabs[0];
 $("sheetB").innerHTML=nb(`<p>${say1("s")||esc(t.name)+"."}</p><p id="cLook" class="cLook"></p>${ops?`<div class="btns" id="cOps">${ops}</div>`:""}${now}
 ${m==="own"?`<div class="btns"><button class="btn sm" data-a="copy">One more of these</button><button class="btn sm danger" data-a="drop">Take it off the board</button></div>`:""}
 ${tabs.length>1?`<div class="tabs cTabs" role="tablist">${tabs.map(q=>`<button role="tab" data-a="ctab" data-v="${q[0]}" aria-selected="${q===tab}">${q[1]}</button>`).join("")}</div>`:""}<div class="cTab">${tab?tab[2]:""}</div>`);cardLive()}
/* parts with a knob or a dial: it stays at the top of the card */
const DIAL=/^(tstat|tstathp|boxstat|lpc|aqua)$/;
const FLIPT={panel:["Switch the breaker on","Switch the breaker off"],panel1:["Switch the breaker on","Switch the breaker off"],disc:["Push it in","Pull it out"],fdisc:["Switch it on","Switch it off"],door:["Put the door back on","Take the door off"],toggle:["Switch it on","Switch it off"]};
/* a wire: where it goes, pull it off at one end, put it back, and on a board of your own its color */
function wireCard(w){const B=BD(),a=B.byId(w.a.p),b=B.byId(w.b.p);if(!a||!b||!B.wires.includes(w))return closeCard();$("sheetT").textContent=cap1st(WCOL[w.c][0])+" wire";const m=S.mode,ed=wiring()&&!w.lock,own=m==="own",end=(k,p,t)=>`<li><span class="ftN">${pName(p)} ${tName(p,t)}</span>${w.off===k?`<b>pulled off</b>`:""}${w.off?w.off===k?`<button class="btn sm" data-a="wOn">Put it back</button>`:"":wiring()?"":`<button class="btn sm" data-a="wOff" data-v="${k}">Pull it off</button>`}</li>`;
 $("sheetB").innerHTML=`<ul class="ft two">${end("a",a,w.a.t)}${end("b",b,w.b.t)}</ul><p id="cLook" class="cLook"></p>
 ${ed?`<h4>Color</h4><div class="cols">${Object.keys(WCOL).map(c=>`<button data-a="color" data-v="${c}" class="colB c-${c}" aria-pressed="${w.c===c}" aria-label="${WCOL[c][0]}"></button>`).join("")}</div><div class="btns">${w.via&&w.via.length?`<button class="btn sm" data-a="straight">Lay it by itself again</button>`:""}<button class="btn sm danger" data-a="cut">Take this wire away</button></div>`:w.lock&&joins()?`<p class="pnS">This wire is given. Leave it as it is.</p>`:""}
 ${m==="run"||own?`<h4>Break it</h4>${segB("Break it",[["","Good"],["open","Broken inside"],["bad","Bad splice"]],w.open?"open":w.bad?"bad":"",'data-a="wBad"')}`:""}`;cardLive()}
/* the card is drawn again when its buttons change, but never while a finger is on it: a button that is replaced loses the press */
let onSheet=false;$("sheet").addEventListener("pointerdown",()=>{onSheet=true});["pointerup","pointercancel"].forEach(n=>addEventListener(n,()=>setTimeout(()=>{onSheet=false},350)));
const cardKey=p=>{const t=T[p.type],s=p.st;return JSON.stringify([gone(p)].concat(t.flip||t.flips||t.do?[s.on,s.on2,s.in,s.blown,s.wet,s.open,s.push,s.d]:[]))};
function cardLive(){const c=S.card;if(!c||$("sheet").hidden)return;const B=BD();if(c.p){put($("cLook"),lookTxt(c.p));keepH($("cLook"));const v=cardKey(c.p);if(c.v===undefined)c.v=v;else if(v!==c.v&&!onSheet&&!$("sheet").contains(document.activeElement)){c.v=v;card()}}
 else{const w=c.w;put($("cLook"),calling()||testing()||wiring()?"":w.open?"It is broken inside: no way through.":w.off?"One end hangs loose.":isOn(B)?`It carries <b>${amp(B.amps(w))}</b>.`+(w.bad?" Its splice is bad and gets hot.":""):"")}}

/* ---------- running a wire ---------- */
/* its color: the one that is on this point already, otherwise the usual one for the terminal */
const TCOL={L1:"bk",L3:"bk",H:"bk",L2:"rd",L4:"rd",N:"wh",G:"gn",R:"rd",C:"bl",Y:"ye",W:"wh",W2:"wh",O:"or",T1:"bk",T2:"rd",WH:"wh",BK:"bk",BN:"br",S:"bl",HERM:"bl",FAN:"br","240":"bk","208":"rd",COM:"bk"};
const colorFor=(B,a,at,b,bt)=>{const n=B.nets().net,f=(p,t)=>{const k=n.get(tkey(p.id,t)),w=B.wires.find(q=>!q.off&&(n.get(tkey(q.a.p,q.a.t))===k));return w&&w.c},g=(p,t)=>p.type==="comp"&&t==="C"?"bk":p.type==="cap"&&t==="C"?"rd":p.type==="fan"||p.type==="tstat"&&t==="G"?"gn":/^(panel|panel1|panel2)$/.test(p.type)&&t==="G"?"gn":TCOL[t],r=p=>/^panel/.test(p.type)?0:/^xfmr/.test(p.type)?1:/^tstat/.test(p.type)?2:3;
 const [p,t,q,u]=r(a)<=r(b)?[a,at,b,bt]:[b,bt,a,at];return f(a,at)||f(b,bt)||g(p,t)||g(q,u)||"bk"};
function setFrom(p,t,quiet){closeCard();U.from={p,t,key:tkey(p.id,t)};U.ghost=null;paint();if(!quiet)say(`<b>${pName(p)} ${tName(p,t)}.</b> Now ${touch()?"tap":"click"} the terminal it goes to.`,"",{t:"Cancel",f:()=>{U.from=U.ghost=null;paint()}})}
function tryJoin(p,t){const B=BD(),f=U.from;U.from=U.ghost=null;BK.hush();if(!f||f.p===p&&f.t===t){paint();return false}const k=tkey(p.id,t);
 if(B.netAt(f.key)===B.netAt(k)){say("These two are joined already.","");paint();return false}if(!dead(f.key,k)){paint();return false}
 undoPut();B.join(f.p,f.t,p,t,colorFor(B,f.p,f.t,p,t));redraw();panel();return true}
function cutWire(w){if(!dead(...wEnds(w)))return;undoPut();BD().cut(w);closeCard();redraw();panel()}

/* ---------- pressing and dragging on the board ---------- */
/* the handle of a switch, in units of the part. A press there throws it, anywhere else it opens the card */
const KNOB={panel:[[30,20,72,76]],panel2:[[18,20,66,76],[90,20,66,76]],panel1:[[14,14,58,76]],disc:[[14,22,72,86]],fdisc:[[13,22,80,52]],door:[[14,-6,52,50]],toggle:[[18,10,44,54]],start:[[16,10,48,50]],stop:[[16,10,48,50]]};
const knobAt=(p,u)=>{const l=KNOB[p.type];return l?l.findIndex(([x,y,w,h])=>u.x>=p.x+x&&u.x<=p.x+x+w&&u.y>=p.y+y&&u.y<=p.y+y+h):-1};
function flipP(p,i){act({k:"flip",p:p.id,i});const t=T[p.type],v=t.vis(p);say(`<b>${pName(p)}</b>: ${v}.`,"",{t:"About it",f:()=>openCard({p})});if(S.card&&S.card.p===p)card()}
let held=null;function holdOn(p){held={p,t:BD().simT};act({k:"in",p:p.id,v:true})}
/* a short press is still long enough for a relay */
function holdOff(){if(!held)return;const {p,t}=held,B=BD(),left=.3-(B.simT-t);held=null;const off=()=>{if(calling())S.calls.acts.push({t:B.simT,a:{k:"in",p:p.id,v:false}});const q=B.byId(p.id);if(q){q.st.in=false;B.changed()}};if(left>0&&!S.paused)B.after(left,off);else off();paint(true)}
function press(h,u,v){const lad=v===VL;
 if(wiring()&&!lad){if(U.from){if(h&&h.k==="term")return void tryJoin(h.p,h.t);U.from=U.ghost=null;BK.hush();paint();if(!h||h.k==="part")return}
  if(!h){closeCard();if(U.marks.length){U.marks=[];paint()}return}if(h.k==="term")return setFrom(h.p,h.t);if(h.k==="wire")return openCard({w:h.w});return part(h.p,u,lad)}
 if(!h){closeCard();if(U.marks.length){U.marks=[];paint()}return}
 if(h.k==="term"||h.k==="loose"){if(!wiring())setLead(h.key);else if(h.p)openCard({p:h.p});return}
 if(h.k==="wire"){if(MT.fn==="a"&&!wiring())return setClamp(h.w,h.at);return openCard({w:h.w})}
 if(MT.fn==="a"&&lad&&!wiring())return clampPart(h.p);part(h.p,u,lad)}
function part(p,u,lad){const i=lad?-1:knobAt(p,u);if(i>=0&&!T[p.type].hold)return flipP(p,i);openCard({p})}
let dn=null;/* a lead that is being pulled to another terminal, and the terminal it would land on */
const leadOn=(V,u,t)=>!wiring()&&MT.fn!=="a"?V.leadAt(u.x,u.y,t):null,landing=(V,Z,e)=>U.lift?V.hit(U.lift.x,U.lift.y,tol(e,Z)*1.3,hitOpt()):null,isPt=h=>h&&(h.k==="term"||h.k==="loose");
const tol=(e,Z)=>(e.pointerType==="touch"?17:9)/Z.s,hitOpt=()=>wiring()?{terms:true,free:true}:MT.fn==="a"?{wires:true}:{terms:true};
function clearDrag(){if(!dn)return;if(dn.drag==="lead"){U.lift=null;U.marks=[]}if(dn.drag==="line"){U.ghost=null;if(!dn.was)U.from=null}paint()}
VS.forEach(V=>{const svg=V===VB?$("board"):$("ladder"),wrap=V.wrap,Z=V.Z;
svg.addEventListener("pointerdown",e=>{if(e.button||dn||S.calls.busy)return;const u=Z.at(e.clientX,e.clientY),h=V.hit(u.x,u.y,tol(e,Z),hitOpt()),t=e.pointerType==="touch";
 if(V===VB&&h&&h.k==="part"&&T[h.p.type].hold&&knobAt(h.p,u)>=0){e.preventDefault();try{svg.setPointerCapture(e.pointerId)}catch(_){}dn={id:e.pointerId,hold:true,V};holdOn(h.p);return}
 const ld=leadOn(V,u,tol(e,Z)*.8);dn={id:e.pointerId,x:e.clientX,y:e.clientY,u,h,V,ld,t:e.pointerType,was:!!U.from,can:ld?"lead":V===VL?t?null:"pan":wiring()&&h&&h.k==="term"?"line":h&&h.k==="part"&&S.mode==="own"?"part":wiring()&&h&&h.k==="wire"&&!h.w.lock?"bend":t?null:"pan"}});
svg.addEventListener("pointermove",e=>{if(!dn||e.pointerId!==dn.id){if(!dn&&U.from&&V===VB&&e.pointerType!=="touch"){U.ghost=Z.at(e.clientX,e.clientY);paint()}return}if(dn.hold)return;
 const u=Z.at(e.clientX,e.clientY);if(!dn.drag){if(Math.hypot(e.clientX-dn.x,e.clientY-dn.y)<6||!dn.can)return;dn.drag=dn.can;try{svg.setPointerCapture(e.pointerId)}catch(_){}
  if(dn.drag==="line"){setFrom(dn.h.p,dn.h.t,true);BK.hush()}
  if(dn.drag==="lead"){dn.tip=V.tip(dn.ld);BK.hush()}
  if(dn.drag==="part"){undoPut();closeCard();const p=dn.h.p;dn.at=[p.x,p.y];U.sel=p.id}
  if(dn.drag==="bend"){undoPut();closeCard();const w=dn.h.w;dn.old=w.via;w.via=(w.via||[]).slice();let i=w.via.findIndex(q=>Math.hypot(q.x-dn.u.x,q.y-dn.u.y)<26);if(i<0){/* a new corner goes between the ones on either side of it */const f=k=>BK.near(VB.res.get(w.id),k.x,k.y).f,me=f(dn.u);i=w.via.filter(q=>f(q)<me).length;w.via.splice(i,0,{x:dn.u.x,y:dn.u.y})}dn.i=i;U.sel=w.id}
  if(dn.drag==="pan"){dn.sx=wrap.scrollLeft;dn.sy=wrap.scrollTop;wrap.classList.add("pan")}}
 if(dn.drag==="line"){U.ghost=u;paint()}
 else if(dn.drag==="lead"){U.lift={k:dn.ld,x:dn.tip.x+u.x-dn.u.x,y:dn.tip.y+u.y-dn.u.y,d:dn.tip.d};const h=landing(V,Z,e);U.marks=h&&h.k==="term"&&V===VB?[{p:h.p.id,t:h.t}]:[];paint()}
 else if(dn.drag==="pan"){wrap.scrollLeft=dn.sx-(e.clientX-dn.x);wrap.scrollTop=dn.sy-(e.clientY-dn.y)}
 else if(dn.drag==="part"||dn.drag==="bend"){dn.cur=u;if(!dn.raf)dn.raf=requestAnimationFrame(()=>{if(!dn)return;dn.raf=0;moveIt()})}});
svg.addEventListener("pointerup",e=>{if(!dn||e.pointerId!==dn.id)return;const d=dn,u=Z.at(e.clientX,e.clientY);if(d.hold){dn=null;holdOff();return}
 if(d.drag==="part"||d.drag==="bend"){if(d.raf)cancelAnimationFrame(d.raf);if(d.cur)moveIt();dn=null;if(d.drag==="bend"){const w=d.h.w;if(w.via&&!w.via.length)delete w.via}U.sel=null;redraw();return}
 dn=null;wrap.classList.remove("pan");if(!d.drag){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>=9)return;if(d.ld&&!isPt(d.h)){MT.next=d.ld;meterShow()}else press(d.h,d.u,V);return}
 if(d.drag==="lead"){const h=landing(V,Z,e);U.lift=null;U.marks=[];if(isPt(h))setLead(h.key,d.ld);else{paint();say("Put the tip of the lead on a terminal.")}return}
 if(d.drag==="line"){const h=V.hit(u.x,u.y,tol(e,Z)*1.5,{terms:true,free:true}),f=U.from;U.ghost=null;if(h&&h.k==="term"&&!(h.p===f.p&&h.t===f.t))tryJoin(h.p,h.t);else{U.from=null;paint();if(h&&h.k==="part"&&h.p!==f.p)say("Drop it on one of the terminals.","")}}});
svg.addEventListener("pointercancel",e=>{if(!dn||e.pointerId!==dn.id)return;const d=dn;if(d.hold){dn=null;holdOff();return}clearDrag();dn=null;wrap.classList.remove("pan");if(d.drag==="part"){[d.h.p.x,d.h.p.y]=d.at}if(d.drag==="bend")d.h.w.via=d.old;if(d.drag==="part"||d.drag==="bend"){M().undo.pop();BD().changed();sync(false);bar()}});
/* a finger on a terminal, a button or a part of my board moves that and not the page */
svg.addEventListener("touchstart",e=>{if(e.touches.length!==1)return;const t=e.touches[0],u=Z.at(t.clientX,t.clientY);if(leadOn(V,u,14/Z.s)){e.preventDefault();return}if(V===VL)return;const h=V.hit(u.x,u.y,17/Z.s,hitOpt());if(h&&(wiring()&&(h.k==="term"||h.k==="wire"&&!h.w.lock&&S.card&&S.card.w===h.w)||h.k==="part"&&(S.mode==="own"||T[h.p.type].hold&&knobAt(h.p,u)>=0)))e.preventDefault()},{passive:false});
svg.addEventListener("keydown",e=>{if(e.key!=="Enter"&&e.key!==" ")return;const g=e.target.closest(".part");if(!g)return;e.preventDefault();const p=BD().byId(g.dataset.p);if(p){openCard({p});$("sheetX").focus()}})});
/* the part or the corner of a wire that is being dragged */
function moveIt(){const B=BD(),u=dn.cur;if(dn.drag==="part"){const p=dn.h.p,t=T[p.type],x=clampv(snap10(dn.at[0]+u.x-dn.u.x),0,1600-t.w),y=clampv(snap10(dn.at[1]+u.y-dn.u.y),0,1100-t.h);if(p.x===x&&p.y===y)return;p.x=x;p.y=y}else{const w=dn.h.w,x=clampv(snap10(u.x),10,1590),y=clampv(snap10(u.y),10,1090),q=w.via[dn.i];if(q.x===x&&q.y===y)return;w.via[dn.i]={x,y}}VB.sync(false)}
/* a part dragged from the list onto the board */
let pd=null,skipAdd=null;$("pan").addEventListener("pointerdown",e=>{const b=e.target.closest(".palB");if(!b||e.pointerType==="touch"||e.button)return;pd={t:b.dataset.v,x:e.clientX,y:e.clientY,b}});
addEventListener("pointermove",e=>{if(!pd)return;if(!pd.g&&Math.hypot(e.clientX-pd.x,e.clientY-pd.y)>8){const d=T[pd.t],g=pd.g=document.createElement("div");g.className="palG";g.innerHTML=PICS[pd.t];g.firstChild.style.width=(d.w+12)*ZB.s+"px";document.body.appendChild(g)}if(pd.g){pd.g.style.left=e.clientX+"px";pd.g.style.top=e.clientY+"px"}});
addEventListener("pointerup",e=>{if(!pd)return;const d=pd;pd=null;if(!d.g)return;d.g.remove();const r=VB.wrap.getBoundingClientRect();if(e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom)ownAdd(d.t,ZB.at(e.clientX,e.clientY));skipAdd=d.b;setTimeout(()=>{skipAdd=null},60)});

/* ---------- buttons ---------- */
const pause=on=>{S.paused=on;$("run").textContent=on?"Go on":"Pause";$("run").setAttribute("aria-pressed",on)};
const dropCard=()=>{const p=S.card.p;undoPut();BD().drop(p);closeCard();ownWorld(BD());redraw();say(`<b>${esc(p.label||T[p.type].name)}</b> is off the board.`,"",{t:"Undo",f:undo})};
const ACT={
 spot(d){const v=S.view==="ladder"?VL:VB,Z=v.Z;if(d.i==null)return Z.toFit();const z=(v===VL?VL.spots():SYS[sysNow()].spots)[d.i];Z.show({x:z[1],y:z[2],w:z[3],h:z[4]},1.7)},
 pick(d){const i=d.i;if(S.mode==="run")runLoad(i);else if(S.mode==="build")jobOpen(+i);else if(S.mode==="meter")taskOpen(+i);else{S.calls.sys=i;callsIdle()}},
 mode(d){setMode(d.m)},try(d){runTry(+d.i)},back(){runLoad(S.run.k)},job(d){setMode("build",+d.i+1)},
 path(d){const i=+d.i,Y=SYS[S.run.k];S.run.path=S.run.path===i?-1:i;U.lit=S.run.path>=0?new Set(pathOf(BD(),Y.path[i][2])):null;paint(true);watchLine();panel();if(!wide()&&S.run.path>=0)$("drawing").scrollIntoView({block:"start",behavior:"smooth"})},
 async take(){const k=S.run.k;if(!S.own.open)ownOpen();if(S.own.B.parts.length&&!await BK.ask({t:"Take this system to my board?",p:"What is on your board now goes away. Undo brings it back.",yes:"Take it there",no:"Keep my board"}))return;ownFrom(ready(k));say("This is your own copy. Change whatever you like.","ok")},
 test:jobTest,hint(){const J=JOBS[S.build.i];S.build.hint=Math.min(J.hints.length,(S.build.hint||0)+1);panel();const l=$("pan").querySelector(".hints li:last-child");if(l)l.scrollIntoView({block:"nearest",behavior:"smooth"})},
 showme(){const J=JOBS[S.build.i],B=BD();undoPut();doTo(B,{k:"power",v:false});if(J.sol.some(s=>!jobHas(B,s)))B.wires.filter(w=>!w.lock).forEach(B.cut);showMe(C=>jobSolve(C,J,true),"That's one way to do it. Press <b>Start over</b> and do it yourself.")},
 again(){jobOpen(S.build.i)},
 tans(d){S.meter.ans.v=d.v;taskAnswer(d.v)},tnum(){const v=$("tNum").value.trim().replace(",",".");S.meter.ans.n=v;const x=parseFloat(v);if(!isFinite(x)){S.meter.out=`<p class="resB">Type a number first.</p>`;return panel()}taskAnswer(x)},tsel(){const a=S.meter.ans;if(S.meter.t.rows.some(([k])=>!a[k])){S.meter.out=`<p class="resB">Choose one for each of them first.</p>`;return panel()}taskAnswer(a)},tagain(){taskOpen(S.meter.i)},tshow(){taskDone(false)},
 call(){const l=callPool();callOpen(l[Math.floor(Math.random()*l.length)])},ans(d){callAnswer(d.v)},giveup(){callDone(false)},mend(){const C=S.calls;C.B=callMend(C.c);C.fixed=true;speedTo(SYS[C.c.s].sp||1);pause(false);show({stay:true});if(!wide())$("drawing").scrollIntoView({block:"start",behavior:"smooth"})},
 tab(d){S.own.tab=d.v;if(d.v!=="check"&&U.marks.length){U.marks=[];paint()}panel()},cat(d){S.own.cat=+d.i;panel()},add(d,b){if(skipAdd===b)return;ownAdd(d.v)},lint,mark(d){const p=d.p&&BD().byId(d.p),w=d.w&&BD().wires.find(x=>x.id===d.w);if(p){U.marks=[{p:p.id,c:""}];openCard({p});if(!ZB.isFit)ZB.show({x:p.x-120,y:p.y-100,w:T[p.type].w+240,h:T[p.type].h+200},ZB.s)}else if(w){U.marks=[{w:w.id,c:""}];openCard({w})}},
 link:copyLink,save(){fileOut("wiring-board.json","application/json",S.own.B.dump())},open(){$("file").click()},empty(){ownStart()},start(d){ownStart(d.v)},keepit(){S.own.guest=false;ownSave();panel();say("Saved. This is your board now.","ok")},mine(){S.own.guest=false;S.own.undo=[];S.own.B=mkBoard();ownOpen();show()},
 lead(d){const k=tkey(S.card.p.id,d.t);setLead(k,d.v)},from(d){const p=S.card.p;setFrom(p,d.t)},flipP(d){flipP(S.card.p,+d.i);card()},pushP(){const p=S.card.p;holdOn(p);setTimeout(holdOff,500)},doP(d){const p=S.card.p,q=T[p.type].do[+d.i];if(q[3]&&!dead(...termsOf(p).map(r=>tkey(p.id,r[0]))))return;act({k:"do",p:p.id,i:+d.i});card()},
 ctab(d){S.ctab=d.v;card();const b=$("sheetB").querySelector('[data-a="ctab"][aria-selected="true"]');if(b)b.focus({preventScroll:true})},
 newP(){const p=S.card.p;if(S.mode==="own")undoPut();renew(p);if(S.mode==="own")ownSave();sync(false);paint(true);live();card()},
 fault(d){const p=S.card.p;if(S.mode==="own")undoPut();setFault(p,+d.i);if(S.mode==="own")ownSave();sync(false);paint(true);live();card()},
 cut(){cutWire(S.card.w)},color(d){undoPut();S.card.w.c=d.v;redraw();card()},straight(){undoPut();delete S.card.w.via;redraw();card()},wOff(d){const w=S.card.w;if(!dead(...wEnds(w)))return;act({k:"off",w:w.id,e:d.v});card()},wOn(){const w=S.card.w;if(!dead(...wEnds(w)))return;act({k:"on",w:w.id});card()},
 wBad(d){const w=S.card.w;if(S.mode==="own")undoPut();delete w.open;delete w.bad;if(d.i==="1")w.open=true;if(d.i==="2")w.bad=2.5;BD().changed();if(S.mode==="own")ownSave();sync(false);paint(true);live();card()}};
document.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(b&&!b.disabled&&ACT[b.dataset.a]){ACT[b.dataset.a](b.dataset,b);return}
 const s=e.target.closest("button[data-set]");if(s){const p=BD().byId(s.dataset.p),k=s.dataset.set,d=p&&setDef(p,k);if(!d)return;if(!isNum(d))setTo(p,k,d[2][s.dataset.i],true);else setTo(p,k,clampv((+p.st[k]||0)+s.dataset.by*d[2][2],d[2][0],d[2][1]),true);redo(s);return}
 const f=e.target.closest("[data-fn]");if(f){MT.fn=f.dataset.fn;meterShow();hintLine();paint();if(MT.fn==="a"?U.clamp:U.probes.a&&U.probes.b)jot();return}
 const l=e.target.closest("[data-lead]");if(l){MT.next=l.dataset.lead;meterShow();return}const w=e.target.closest("[data-wrap]");if(w){MT.wrap=+w.dataset.wrap;meterShow();if(U.clamp)jot();return}
 const v=e.target.closest("#views button");if(v)return setView(v.dataset.v);const t=e.target.closest("#tools button");if(t){S.tool=t.dataset.tool;U.edit=wiring();U.from=U.ghost=null;BK.hush();closeCard();meterShow();hintLine();bar();paint(true);if(!wide()||isBig())frame(spotNow());return}
 const m=e.target.closest("#modes button");if(m){setMode(m.dataset.m);return}const Z=S.view==="ladder"?ZL:ZB;
 switch(e.target.id){case "run":pause(!S.paused);break;case "power":act({k:"power",v:!isOn(BD())});if(S.card)card();break;case "zIn":Z.zoom(Z.s*1.25);if(S.view==="both")ZL.zoom(ZL.s*1.25);break;case "zOut":Z.zoom(Z.s/1.25);if(S.view==="both")ZL.zoom(ZL.s/1.25);break;case "undo":undo();break;case "sheetX":closeCard();break;
  case "big":big(!isBig());break;
  case "theme":{const r=document.documentElement,dark=r.dataset.theme?r.dataset.theme==="dark":matchMedia("(prefers-color-scheme:dark)").matches;r.dataset.theme=dark?"light":"dark";try{localStorage.setItem("hvac-theme",r.dataset.theme)}catch(e){}break}}});
/* after a setting: the card and the panel show it, and the button that was pressed keeps the focus */
function redo(from){const q=from&&from.dataset?`[data-set="${from.dataset.set}"][data-p="${from.dataset.p}"]${from.dataset.by?`[data-by="${from.dataset.by}"]`:from.dataset.i!=null?`[data-i="${from.dataset.i}"]`:""}`:null,inCard=from&&$("sheet").contains(from);if(S.card)card();if(S.mode==="build")panel();const b=q&&(inCard?$("sheet"):$("pan")).querySelector(q);if(b)b.focus({preventScroll:true})}
document.addEventListener("input",e=>{const t=e.target;if(t.dataset.sl){slT=t;const k=t.dataset.sl,v=+t.value;SL[k][6](BD(),v);const o=$("so-"+k);if(o)o.textContent=SLV(k,v);if(S.mode==="own")ownSave();paint(true);return}
 if(t.type==="range"&&t.dataset.set){const p=BD().byId(t.dataset.p),d=p&&setDef(p,t.dataset.set);if(!d)return;if(!t._u){t._u=1;if(joins())undoPut()}setTo(p,t.dataset.set,+t.value);t.closest(".setR").querySelector("output").textContent=valTxt(d,+t.value);return}
 if(t.id==="cName"&&S.card){S.card.p.label=t.value.replace(/[<>&"]/g,"");$("sheetT").textContent=S.card.p.label||T[S.card.p.type].name;redraw()}});
document.addEventListener("change",e=>{const t=e.target;if(t.dataset.sl){slT=null}else if(t.dataset.ts){S.meter.ans[t.dataset.ts]=t.value}else if(t.tagName==="SELECT"&&t.dataset.set){const p=BD().byId(t.dataset.p),d=setDef(p,t.dataset.set);setTo(p,t.dataset.set,d[2][+t.value],true);redo(t)}else if(t.type==="range"&&t.dataset.set){t._u=0;if(S.card)card()}else if(t.id==="speed"){S.speed=+t.value;t.blur()}else if(t.id==="file"&&t.files[0]){fileIn(t.files[0]);t.value=""}});
document.addEventListener("keydown",e=>{if(e.key==="Enter"){if(e.target.id==="tNum"){e.preventDefault();ACT.tnum()}}if(e.key==="Enter"||e.key===" "){const b=e.target.closest&&e.target.closest('li[data-a]');if(b){e.preventDefault();ACT[b.dataset.a](b.dataset,b)}}
 if(e.key==="Escape"){if(U.from){U.from=U.ghost=null;BK.hush();paint()}else if(S.card)closeCard();else if(isBig())big(false)}
 if((e.key==="Delete"||e.key==="Backspace")&&wiring()&&S.card&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();if(S.card.w){if(!S.card.w.lock)cutWire(S.card.w)}else if(S.mode==="own")dropCard()}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"&&joins()&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();undo()}});
ACT.drop=dropCard;ACT.copy=()=>{const p=S.card.p,q=ownAdd(p.type);(T[p.type].set||[]).forEach(s=>{q.st[s[0]]=p.st[s[0]]});BD().changed();redraw();openCard({p:q})};

/* ---------- time ---------- */
let last=0,pt=0,lt=0;function loop(t){requestAnimationFrame(loop);const dt=Math.min(.1,Math.max(0,(t-last)/1000));last=t;if(!dt||document.hidden)return;if(!S.paused&&!(S.calls.busy&&S.mode==="calls"))BD().tick(dt*S.speed);shown().forEach(v=>v.spin(S.paused?0:dt));if(t-pt>70){pt=t;paint()}if(t-lt>200){lt=t;live()}}
let rw=innerWidth;addEventListener("resize",()=>{const w=innerWidth;if(w===rw&&!wide())return;rw=w;freeH("tell","mtrS");placeMeter();if(S.view==="both"&&w<1200)return setView("board");frame(spotNow());bar()});
addEventListener("hashchange",()=>{if(!hashOwn)fromHash()});
try{const t=localStorage.getItem("hvac-theme")||localStorage.getItem("wt-theme");if(t)document.documentElement.dataset.theme=t}catch(e){}
/* a board in a link takes a moment to unpack: things start to move when it is there */
placeMeter();fromHash().then(()=>requestAnimationFrame(loop));
/* the real fonts change how high the header is */
document.fonts&&document.fonts.ready.then(()=>{frame(spotNow());paint(true)});
window.__wr={S,U,MT,VB,VL,ZB,ZL,T,SYS,JOBS,MTASKS,CALLS,GROUPS,CAUSES,CARD,WSRC,BK,mkBoard,loadSys,ready,jobLoad,jobSolve,callBoard,twinTest,callMend,boardRead,boardSlim,boardCheck,ladPlan,press,setMode,setLead,setClamp,setView,act,taskOpen,callOpen,callAnswer,ownAdd,setFault,readOn,readNow,live,openCard,wLine,jK,mWire,doTo,vary,textOf,twinRun,seeAll,gaugeAt,showR,tkey,termsOf,cx,KNOB,knobAt,hitOpt,get B(){return BD()}};

/* ---------- disclaimer + feedback (FB-Enable) ---------- */
const FEEDBACK={form:"https://docs.google.com/forms/d/e/1FAIpQLScaqpadGdwDY_CanACDH3X_ZAQ44LzrCwDYcaxIuaxYk6A5UA/viewform",entry:"entry.249128714"};
const DISC_VER="1";
let CM=null,cmState="off";
(async()=>{try{if(window.claude&&window.claude.use){CM=await window.claude.use("comments");if(CM){try{cmState=await CM.canSendToClaude()}catch(e){cmState="off"}}}}catch(e){CM=null}})();
async function refreshFb(){if(CM){try{cmState=await CM.canSendToClaude()}catch(e){cmState="off"}}const to=CM&&cmState==="available";$("fbTo").textContent=to?"Sends straight to Claude as a comment on this page.":"No sign-in needed.";$("fbSend").textContent=to?"Send to Claude":"Send"}
const fbWhere=()=>(S.mode==="run"?"ready system "+SYS[S.run.k].n:S.mode==="build"?"build job "+(S.build.i+1):S.mode==="meter"?"meter practice "+(S.meter.i+1):S.mode==="calls"?"service call"+(S.calls.c?" "+S.calls.c.id:"s"):`my board, ${S.own.B.parts.length} parts`)+(S.view==="board"?"":", ladder view");
async function sendFb(){const msg=$("fbMsg").value.trim();if(!msg){$("fbStatus").textContent="Please write something first.";return}
 const text=`[${$("fbType").value}] ${msg}\n\nFrom: ${$("fbName").value.trim()||"anonymous"}\nContext: Wiring Board, ${fbWhere()}, ${navigator.userAgent}`;
 $("fbSend").disabled=true;$("fbStatus").textContent="Sending...";
 try{if(CM&&cmState==="available"){try{const anchor=await CM.anchorFor($("drawing"));await CM.sendToClaude({anchor,text:text.slice(0,3900)});$("fbStatus").textContent="Sent to Claude.";$("fbMsg").value="";setTimeout(()=>$("fb").hidden=true,1500);return}
   catch(e){if(e&&e.code==="consent_required"){$("fbStatus").textContent="Not sent: allow comments for this page when asked, then press Send again.";return}
    if(e&&!["claude_unavailable","capability_removed","forbidden"].includes(e.code)){$("fbStatus").textContent=`Couldn't send to Claude (${e.code||"error"}). Press Send again to use the form.`;cmState="off";return}cmState="off"}}
  const body=new URLSearchParams();body.append(FEEDBACK.entry,"[Wiring] "+text);await fetch(FEEDBACK.form.replace(/\/viewform.*$/,"/formResponse"),{method:"POST",mode:"no-cors",body});
  $("fbStatus").textContent="Thanks, it was sent.";$("fbMsg").value="";setTimeout(()=>$("fb").hidden=true,1200)}
 catch(e){$("fbStatus").innerHTML=`Couldn't send from here. <a href="${FEEDBACK.form}" target="_blank" rel="noopener">Open the feedback form</a>.`}finally{$("fbSend").disabled=false}}
document.addEventListener("click",e=>{const id=e.target.id;
 if(id==="discOk"){$("disc").hidden=true;try{localStorage.setItem("wb-disc",DISC_VER)}catch(_){}}
 else if(id==="about")$("disc").hidden=false;
 else if(id==="feedback"){$("fbStatus").textContent="";refreshFb();$("fb").hidden=false;$("fbMsg").focus()}
 else if(id==="fbCancel")$("fb").hidden=true;else if(id==="fbSend")sendFb()});
{let seen=null;try{seen=localStorage.getItem("wb-disc")}catch(_){}if(seen!==DISC_VER)$("disc").hidden=false}
/* Escape closes the Feedback box, and the About box once the disclaimer has been accepted */
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;let ok=null;try{ok=localStorage.getItem("wb-disc")}catch(_){}
 if(!$("fb").hidden){$("fb").hidden=true;e.stopImmediatePropagation();return}
 if(!$("disc").hidden&&ok===DISC_VER){$("disc").hidden=true;e.stopImmediatePropagation()}},true);
})();
