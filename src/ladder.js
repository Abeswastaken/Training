(()=>{
/*@PARTS@*/
/* ============ LADDER BUILDER: the page ============
 Five parts, each with a drawing of its own: run (ladders that run), read (reading practice), build (jobs), calls (service calls), own (my ladder).
 The drawing, the meter, the pencil and the cards of the parts are the bench (wire_bench.js with lad_view.js and lad_bench.js). This file says what is on it and what may be done to it,
 and fills the panel beside it */
const $=id=>document.getElementById(id),wide=()=>innerWidth>=1000;
const keep={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const S={mode:"run",view:"board",tool:"wire",paused:false,speed:1,card:null,
 run:{B:mkBoard(),k:null,tr:-1,i:0,log:[]},read:{B:mkBoard(),k:"",R:null},build:{B:mkBoard(),i:-1,undo:[]},calls:{B:mkBoard(),c:null,sys:""},own:{B:mkBoard(),undo:[],tab:"parts",cat:0,find:"",log:[]}};
const M=()=>S[S.mode],BD=()=>M().B;
const DONE=new Set(keep.get("ld-done",[])),SOLVED=new Set(keep.get("ld-calls",[])),READ=keep.get("ld-read",{});
const joins=()=>S.mode==="build"||S.mode==="own",drawing=()=>joins()&&S.tool==="wire";
const calling=()=>S.mode==="calls"&&S.calls.c&&!S.calls.done,asking=()=>S.mode==="read"&&S.read.R&&!S.read.done;

/* ---------- the bench ---------- */
let BN=null;
const LH=ladHooks({at:M,bn:()=>BN,joins,wide,draws:joins,own:()=>S.mode==="own",noList:()=>S.mode==="own"&&!roomy(),named,breaks:()=>S.mode==="run"||joins()&&S.tool!=="wire",pick:picked,quiet:()=>!!calling()||!!asking(),notes:()=>!!calling(),busy:()=>S.calls.busy,
 handsOff:()=>!!asking(),hit:()=>asking()?{}:null,meterOn:()=>S.mode!=="read"||S.read.done&&(wide()||!!S.read.R.leads),hintNow:()=>asking()?S.read.R.can?`${touch()?"Tap":"Click"} a part on the drawing to choose it.`:" ":"",settable,given:p=>S.mode==="build"&&!!p.given,newPart,placed,tell:tellNow,reads:readsNow,panel,place,tap:tapNow,
 acted(a){if(S.mode==="run"&&a.k!=="set")S.run.play=null;if(S.mode==="own"&&a.k!=="in"&&a.k!=="power")ownSave()},changed(){if(S.mode==="own"){ownWorld(S.own.B);ownSave()}stale()},tuned(){if(S.mode==="build")stale();tray();thLive()},tool(k){M().tool=k;if(S.mode==="build"&&k!=="wire")jobRun();if(S.mode==="own")S.own.tab="parts";panel()},
 noted(){const P=$("pan"),h=P.dataset.m===S.mode&&[...P.querySelectorAll("h3")].find(q=>q.textContent==="What you measured");if(h)h.nextElementSibling.outerHTML=readList(M().reads,HOWR)},
 logged(){if($("log")){$("logG").hidden=false;$("log").innerHTML=logRows()}},live(){if(drawing())tray();slLive();thLive();topLive();if(calling()){const C=S.calls;seeAll(BD(),C.seen);gaugeAt(C);if(callG().see)stp()}},
 seeCard(el){const s=$("side");if(s.contains(el))s.scrollTop=0},
 paused(on){$("run").textContent=on?"Go on":"Pause";$("run").setAttribute("aria-pressed",on);if(!on)S.run.wait=0}});
BN=mkBench($,S,LH.hooks);
const {U,MT,VB,ZB,ACT,paint,sync,frame,isBig,redraw,show,hintLine,bar,act,meterShow,setLead,setClamp,undoPut,undo,strip,live,openCard,closeCard,setRow,press,pause,say,hush}=BN,{PEN}=LH;Object.assign(ACT,LH.ACTS);
/* on a wide screen the meter lies beside the drawing, on a small one at the bottom of the window, over the drawing */
function place(){const m=$("mtr"),t=$("mtrS"),side=$("side"),dock=$("dock"),out=wide()&&!isBig();if(out){if(m.parentNode!==side)side.prepend(m,t)}else if(m.parentNode===side)dock.append(m,t)}
/* a test result counts only for the drawing it was made with */
function stale(){BN.stopTests();if(!joins())return;$("pan").querySelectorAll('[data-a="test"]').forEach(b=>{b.disabled=false});if(S.mode==="own")U.marks=[];if(!M().out&&!$("out"))return;M().out=null;const o=$("out");if(o)o.innerHTML=""}
/* a press that the page takes for itself */
function tapNow(h){return asking()?rdTap(h):false}

/* ---------- modes ---------- */
function setMode(m,arg){if(S.calls.busy)return;hush();S.mode=m;if(joins())S.tool=M().tool||"wire";U.live=!drawing();U.rest=false;S.ctab=null;U.marks=[];U.nums=false;document.querySelectorAll("#modes button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.m===m));
 if(m==="run")runLoad(SYS[arg]?arg:S.run.k||"ss");else if(m==="read"){speedTo(1);if(arg!=null&&RD(arg))S.read.k=arg;if(S.read.R&&(!S.read.k||S.read.R.k===S.read.k))nav(),rdShow();else rdNew()}
 else if(m==="build"){const i=arg!=null&&JOBS[arg-1]?arg-1:S.build.i>=0?S.build.i:Math.max(0,JOBS.findIndex((_,i)=>!DONE.has(i)));speedTo(1);if(i===S.build.i)nav(),show();else jobOpen(i)}
 else if(m==="calls"){const C=S.calls;if(SYS[arg]&&arg!==C.sys){C.sys=arg;C.c=null}nav();if(C.c)callShow();else callsIdle()}
 else{nav();speedTo(1);if(!S.own.open)ownOpen();show()}if(!joins())$("tray").hidden=true;$("drawing").closest(".ldw").classList.toggle("paper",drawing());stp();hash()}
const speedTo=v=>{S.speed=v;$("speed").value=String(v)};
let hashOwn=false;function hash(){const m=S.mode,h=m==="run"?"run/"+S.run.k:m==="build"?"build/"+(S.build.i+1):m==="read"&&S.read.k?"read/"+S.read.k:m==="calls"&&S.calls.sys?"calls/"+S.calls.sys:m;hashOwn=true;history.replaceState(null,"","#"+h);hashOwn=false}
async function fromHash(){const h=decodeURIComponent(location.hash.slice(1)),[m,a,v]=h.split("/");
 if(h.startsWith("own=")){try{const C=ladRead(JSON.parse(await BK.unpack(h.slice(4))));if(C){const old=keep.get("ld-board",null);S.own.open=true;S.own.B=C;ownWorld(C);S.own.guest=!!(old&&(old.p||old.rungs));setMode("own");
   say(S.own.guest?"This is a ladder from a link. Your own is still saved, and stays saved until you press <b>Keep this ladder</b>.":"This is a ladder from a link.","");return}}catch(e){}setMode("own");say("That link doesn't hold a ladder this page can read.","bad");return}
 if(m==="part"&&Object.hasOwn(SYS,a)){/* a link to a part: the first ladder with one, and its card */setMode("run",a);const p=BD().parts.find(p=>p.type===v);if(p){if(!wide())$("drawing").scrollIntoView();openCard({p})}return}
 if(["run","read","build","calls","own"].includes(m))setMode(m,a);else setMode("run")}

/* the row of buttons under the title */
function nav(){const m=S.mode,n=$("nav"),b=(i,s,on)=>`<button data-a="pick" data-i="${i}" aria-pressed="${on}">${s}</button>`,ck=on=>on?'<i class="ck" aria-label="done">✓</i>':"";n.hidden=m==="own";
 n.innerHTML=m==="run"?Object.keys(SYS).map(k=>b(k,SYS[k].n,k===S.run.k)).join(""):m==="build"?JOBS.map((J,i)=>b(i,`${i+1} ${J.n}`+ck(DONE.has(i)),i===S.build.i)).join(""):m==="read"?[["","A bit of everything"],...ROUNDS.map(r=>[r.k,r.n])].map(([k,s])=>b(k,s+(k?ck((READ[k]||0)>=3):""),k===S.read.k)).join("")
  :m==="calls"?[["","Any ladder"],...Object.keys(SYS).filter(k=>CALLS.some(c=>c.s===k)).map(k=>[k,SYS[k].n])].map(([k,s])=>{const l=CALLS.filter(c=>!k||c.s===k),d=l.filter(c=>SOLVED.has(c.id)).length;return b(k,`${s} <small>${d}/${l.length}</small>`,S.calls.sys===k)}).join(""):"";
 const on=n.querySelector('[aria-pressed="true"]');if(on&&!wide()){const r=on.getBoundingClientRect(),w=n.getBoundingClientRect();if(r.left<w.left+10||r.right>w.right-10)n.scrollLeft+=r.left-w.left-24}}

/* ---------- ladders that run ---------- */
/* each ladder once, after it has run for a while: a fresh copy of it is one clone away */
const READY={},ready=k=>(READY[k]||(READY[k]=(()=>{const B=mkBoard();loadSys(B,SYS[k]);return B.settle(SYS[k].pre)})())).clone();
const runBoard=k=>{const B=ready(k);B.each=()=>seqLook(B);return B};
function runLoad(k){Object.assign(S.run,{k,B:runBoard(k),tr:-1,i:0,was:false,at:-1,play:null,wait:0,log:[]});S.run.B.tick(.01);speedTo(SYS[k].sp||1);nav();U.marks=[];show();const p=SYS[k].pr;if(p){MT.fn="v";MT.next="b";U.probes={a:ptKey(S.run.B,p[0]),b:ptKey(S.run.B,p[1])};meterShow();paint(true);live()}pause(false);hash()}
/* somebody breaks something, or does something to it. It starts from a machine that is all right */
function runTry(i){const Y=SYS[S.run.k],y=Y.tries[i],again=S.run.tr===i,B=runBoard(S.run.k);Object.assign(S.run,{B,log:[],tr:again?-1:i,i:0,was:false,at:-1,play:null,wait:0});B.tick(.01);U.marks=[];
 if(again)speedTo(Y.sp||1);else{y[2](B);B.msgs=B.msgs.slice(-1);speedTo(y[3]||Y.sp||1)}show({stay:true});pause(false);stp();if(!again&&!wide())$("drawing").scrollIntoView({block:"start",behavior:"smooth"})}
/* what happens, line after line. Called after every small step of time: a line is ticked when it has happened and all those before it have. While the list is played, time stops at every line */
function seqLook(B){const R=S.run;if(R.B!==B||S.mode!=="run")return false;const l=SYS[R.k].seq,re=SYS[R.k].re||0,ok=i=>{try{return !!l[i][1](B,B.env)}catch(e){return false}},now=ok(Math.max(0,re)),up=now&&!R.was;R.was=now;
 if(!isOn(B)){if(R.i&&!R.play)R.i=0;return false}if(up&&(R.i>=l.length||re>=0&&R.i>re))R.i=Math.max(0,re);
 let hit=false;while(R.i<l.length&&ok(R.i)){R.i++;hit=true;if(R.play)break}if(!hit)return false;R.new=true;
 if(R.play){R.at=R.i-1;U.marks=seqMarks(R.at);R.wait=R.play==="step"?Infinity:performance.now()+1500+l[R.at][0].length*34;if(R.i>=l.length&&R.play==="run")R.end=true;return true}return false}
const seqMarks=i=>{const Y=SYS[S.run.k];return i<0?[]:Y.seq[i][2].split(" ").map(k=>S.run.B.key(k)).filter(Boolean).map(p=>({p:p.id,c:""}))};
/* the whole list from its beginning. how: "run" goes on by itself, "step" waits at every line */
function seqPlay(how){pause(false);const k=S.run.k,B=runBoard(k);Object.assign(S.run,{B,log:[],tr:-1,i:0,was:false,at:-1,play:how,wait:0,end:false});U.marks=[];B.tick(.01);SYS[k].go(B);speedTo(SYS[k].sp||1);show({stay:true});/* its first line may be true from the start */U.marks=seqMarks(S.run.at);paint(true);stp();if(!wide())$("drawing").scrollIntoView({block:"start",behavior:"smooth"})}
function seqStop(){Object.assign(S.run,{play:null,wait:0,at:-1});if(S.run.B.env)delete S.run.B.env.hold;U.marks=[];paint(true);sqLive();stp();seqBar()}
/* the list follows what happens without being written again, so nothing moves under a finger */
function sqLive(){const R=S.run,l=$("sq");if(!l||S.mode!=="run")return;[...l.children].forEach((e,i)=>{const c=i<R.i?"done":i===R.i?"next":"";const s=(R.at===i?"at ":"")+c;if(e.className!==s)e.className=s});R.new=false}
/* while the list is played its first button says who waits for whom. It is written over and never replaced, so that no press is lost */
const seqOver=()=>S.run.i>=SYS[S.run.k].seq.length,seqHeld=()=>S.run.wait>performance.now();
function seqWait(b){if(!b||!S.run.play)return;const R=S.run,off=!seqOver()&&!seqHeld(),s=seqOver()?wide()&&!isBig()?"That was all of it":"Done":!off?R.play==="step"?"Next":"Next one":`Wait…${S.ff>=2?` ${2**Math.floor(Math.log2(S.ff))}×`:""}`;if(b.textContent!==s)b.textContent=s;if(b.ariaDisabled!==String(off))b.setAttribute("aria-disabled",off)}
const seqBar=()=>{const e=$("sqB"),R=S.run;if(!e)return;const h=R.play?`<button class="btn sm go" data-a="seqNext"></button><button class="btn sm" data-a="seqStop">Stop</button>`:`<button class="btn sm go" data-a="seqStep">Step by step</button><button class="btn sm" data-a="seqRun">Play all of it</button>`;if(e._s!==h){e._s=h;e.innerHTML=h}seqWait(e.querySelector('[data-a="seqNext"]'))};
function panRun(){const Y=SYS[S.run.k],R=S.run;return `<div class="group"><h2 class="pnH">${Y.h}</h2><p class="pnP">${Y.one}</p></div>
 <div class="group"><h3>What happens, in this order</h3><div class="btns" id="sqB"></div><ol class="sq" id="sq">${Y.seq.map((q,i)=>`<li data-a="sq" data-i="${i}" tabindex="0" role="button">${q[0]}</li>`).join("")}</ol></div>
 ${thPanel()}${sliders(Y.sl)}
 <div class="group"><h3>Try this</h3><div class="tries">${Y.tries.map((y,i)=>`<button class="tryB" data-a="try" data-i="${i}" aria-pressed="${R.tr===i}">${y[0]}</button>${R.tr===i?`<p class="tryW"><b>Watch:</b> ${y[1]}</p>`:""}`).join("")}</div>
 <div class="btns"><button class="btn sm" data-a="back">Put it back as it was</button></div></div>
 <div class="btns"><button class="btn sm" data-a="mode" data-m="calls" data-i="${S.run.k}">Service calls on it</button><button class="btn sm" data-a="job" data-i="${Y.job}">Drawing job: ${JOBS[Y.job].n}</button><button class="btn sm" data-a="take">Take it to my ladder</button></div>${logBox()}`}
/* on a small screen the line that has just happened, or what to watch for, stands over the meter */
function stp(){const e=$("stp"),m=S.mode;let h="";if(!wide()||isBig()){if(m==="run"){const R=S.run,Y=SYS[R.k],l=Y.seq,i=R.at>=0?R.at:R.i-1;if(R.tr>=0)h=`<span><b>${Y.tries[R.tr][0]}.</b> ${Y.tries[R.tr][1]}</span>`;else h=`<span>${i<0?"Go through it line by line, or work it yourself.":`<b>${i+1} of ${l.length}</b> ${l[i][0]}`}</span><button class="btn sm go" data-a="${R.play?"seqNext":"seqStep"}">${R.play?"":"Step by step"}</button>`}
  else if(m==="read"&&S.read.R)h=rdBar();else if(m==="calls")h=callBar()}
 e.hidden=!h;if(e._s!==h){e._s=h;e.innerHTML=h}seqWait(e.querySelector('[data-a="seqNext"]'))}

/* ---------- the thermostat ---------- */
const thOf=()=>LC(BD()).th;
/* what can be set on it here: a heat pump has emergency heat, an air conditioner no heat */
const thSet=B=>{const h=LC(B).by,any=(...k)=>k.some(t=>h.has(t)),hp=any("to","tb"),c=any("ty","ty2")||hp,w=any("tw","tw2")||hp;return {mode:["off",...(c?["cool"]:[]),...(w?["heat"]:[]),...(hp?["em heat"]:[])],fan:any("tg")}};
const thFace=B=>{const p=LC(B).th,a=ladArt(p,B);return a.s};
const seg1=(name,k,l,cur,txt=cap1st)=>`<div class="thR"><span>${name}</span><div class="opts">${l.map(v=>`<button class="btn sm" data-a="th" data-k="${k}" data-v="${v}" aria-pressed="${v===cur}">${txt(v)}</button>`).join("")}</div></div>`;
function thRows(B){const s=LC(B).th.st,q=thSet(B);return seg1("System","mode",q.mode,s.mode)+(q.fan?seg1("Fan","fan",["auto","on"],s.fan):"")+`<div class="thR"><span>Set to</span><div class="thS"><button class="btn sm" data-a="thStep" data-v="-1" aria-label="Lower">−</button><b>${s.sp}°F</b><button class="btn sm" data-a="thStep" data-v="1" aria-label="Higher">+</button></div></div>`}
function thPanel(){const B=BD();return LC(B).th?`<div class="group"><h3>Thermostat</h3><div class="thm"><svg class="thP" viewBox="2 0 146 86" aria-hidden="true">${thFace(B)}</svg><div class="thB">${thRows(B)}</div></div></div>`:""}
/* the pictures of the thermostat and their buttons follow the board */
function thLive(){const B=BD();if(!LC(B).th)return;const f=thFace(B),r=thRows(B);document.querySelectorAll(".thP").forEach(e=>{if(e._s!==f){e._s=f;e.innerHTML=f}});/* a new number goes into its place, and the buttons beside it stay the ones that a finger may be on */const bare=r.replace(/<b>.*?<\/b>/,"");document.querySelectorAll(".thB").forEach(e=>{if(e._s!==r&&e._b===bare){e._s=r;e.querySelector(".thS b").textContent=LC(B).th.st.sp+"°F"}else if(e._s!==r&&!e.matches(":active")){e._b=bare;const a=document.activeElement,k=e.contains(a)&&a.dataset.a?`[data-a="${a.dataset.a}"][data-v="${a.dataset.v}"]`:null;e._s=r;e.innerHTML=r;if(k){const b=e.querySelector(k);if(b)b.focus({preventScroll:true})}}})}
/* the picture at the top of an open card moves as well */
function topLive(){const c=S.card,e=c&&c.p&&!$("sheet").hidden&&$("sheetB").querySelector(".cTop");if(!e)return;const h=ladTop(c.p,BD(),!!(calling()||asking())||drawing());if(e._s===undefined)e._s=h;else if(e._s!==h){const d=document.createElement("div");d.innerHTML=h;e.innerHTML=d.firstElementChild.innerHTML;e._s=h}}

/* what has happened on this drawing, newest first */
const logBox=()=>`<div class="group" id="logG"${(M().log||[]).length?"":" hidden"}><h3>What happened</h3><ul class="nb" id="log">${logRows()}</ul></div>`;
const agoTxt=t=>{const m=Math.floor(t/60),s=Math.round(t%60);return t<100?`${t<10?t.toFixed(1):Math.round(t)} s`:m<100?`${m} min${m<10&&s&&s<60?` ${s} s`:""}`:`${Math.floor(m/60)} h ${m%60} min`};
const logRows=()=>(M().log||[]).slice(-6).reverse().map(l=>`<li><b>${l.s}</b><span>after ${agoTxt(l.t)}</span></li>`).join("");

/* ---------- sliders for weather and rooms ---------- */
const SLV=(k,v)=>{const s=SL[k],u=s[1]==="°F"?"°F":" "+s[1];return nfmt(Math.abs(v))==="0"?"0"+u:(v<0?"−":"")+nfmt(Math.abs(v))+u};
const sliders=l=>!l||!l.length?"":`<div class="group"><h3>${l.includes("room")||l.includes("box")?"Weather and room":"Weather"}</h3>${l.map(k=>{const s=SL[k],v=s[5](BD());return `<div class="row"><label for="sl-${k}">${s[0]}</label><output id="so-${k}">${SLV(k,v)}</output><input type="range" id="sl-${k}" data-sl="${k}" min="${s[2]}" max="${s[3]}" step="${s[4]}" value="${v}"></div>`}).join("")}</div>`;
let slT=null;/* a slider that nobody touches follows the board */
const slLive=()=>document.querySelectorAll("#pan [data-sl]").forEach(e=>{if(e===slT)return;const k=e.dataset.sl,v=SL[k][5](BD());if(Math.abs(+e.value-v)>=1){e.value=v;$("so-"+k).textContent=SLV(k,v)}});

/*@TABS@*/

/* ---------- the panel on the right ---------- */
const PAN={run:panRun,read:panRead,build:panBuild,calls:panCalls,own:panOwn},ASK={build:askBuild,read:askRead,calls:askCall};
function panel(){const f=document.activeElement,P=$("pan"),inP=f&&P.contains(f),id=inP&&f.id?f.id:null,sel=inP&&f.selectionStart!=null?[f.selectionStart,f.selectionEnd]:null,ds=inP&&f.dataset.a?`[data-a="${f.dataset.a}"]${f.dataset.i!=null?`[data-i="${f.dataset.i}"]`:""}${f.dataset.v!=null?`[data-v="${f.dataset.v}"]`:""}`:null;
 P.innerHTML=nb(PAN[S.mode]());P.dataset.m=S.mode;const ak=ASK[S.mode],t=ak?nb(ak()):"";$("drawing").closest(".ldw").classList.toggle("asking",!!asking());$("ask").hidden=!t;$("ask").innerHTML=t;if(S.mode==="run"){seqBar();sqLive()}if(joins())tray();stp();const b=id?$(id):ds?P.querySelector(ds):null;if(b){b.focus({preventScroll:true});if(sel&&b.setSelectionRange)try{b.setSelectionRange(...sel)}catch(e){}}}

/* ---------- the line and the numbers under the drawing ---------- */
const ladTell=(B,n=5)=>{if(drawing())return S.mode==="own"&&!B.parts.some(p=>dFind(B,p.id))?"The paper is empty. Choose a part, then the place it goes to.":"This is the drawing on paper: no power, everything at rest. Press <b>Run</b> to switch the power on.";if(!isOn(B))return "The power is <b>off</b>.";
 const o=[];B.parts.forEach(p=>{const t=T[p.type],n=lNm(p);if(!dFind(B,p.id))return;if(t.hold&&p.st.in)o.push([-1,`You hold ${n} <b>pressed</b>`]);if(t.coil&&t.pulled&&/^(coil|mcoil|lock)$/.test(p.type))o.push([0,`${n} is <b>${t.pulled(p.st)?"pulled in":"out"}</b>`]);else if(t.mot)o.push([1,`${n} ${p.st.w>.45?"runs":p.st.stuck&&B.v(p,"1","2")>40?"hums":"stands still"}`]);else if(p.type==="lamp")o.push([2,`${n} is ${t.vis(p)}`])});return o.sort((a,b)=>a[0]-b[0]).slice(0,n).map(q=>q[1]+".").join(" ")||"The power is on."};
const ladReads=B=>{const o=[],[a,b]=railNames(B.doc?B.doc.v:120);if(!B.doc)return o;o.push([`${a} to ${b}`,vlt(B.between("ln:"+a,"ln:"+b))]);const xf=byT(B,"xfmr")[0];if(xf&&dFind(B,xf.id))o.push(["R to C",vlt(B.v(xf,"S1","C"))]);B.parts.filter(p=>/^(coil|mcoil|lock|td|tdo)$/.test(p.type)&&dFind(B,p.id)).slice(0,3).forEach(p=>o.push([`Coil of ${esc(p.label)}`,vlt(B.v(p,"1","2"))]));B.parts.filter(p=>T[p.type].mot&&dFind(B,p.id)).slice(0,2).forEach(p=>o.push([esc(p.label),amp(B.iOf(p,"m"))]));return o.slice(0,6)};
function readsNow(){const B=BD(),m=S.mode;/* they stand in the panel */if(calling())return [];if(m==="read")return S.read.R&&S.read.done?ladReads(B):[];if(drawing())return [];if(m==="run"||m==="calls"){const k=m==="run"?S.run.k:(S.calls.c||{s:S.calls.sys||"ss"}).s;return SYS[k].reads(B)}return ladReads(B)}
function tellNow(){const B=BD(),m=S.mode;if(calling())return callG1()+" "+ladTell(B,8);
 if(m==="run")return SYS[S.run.k].tell(B);if(m==="calls")return SYS[(S.calls.c||{s:S.calls.sys||"ss"}).s].tell(B);if(m==="read")return S.read.done?ladTell(B):"This is the drawing on paper: no power, everything at rest.";return ladTell(B)}

/* ---------- a part dragged from a list onto the drawing ---------- */
/* a finger that slides along the list scrolls it, one that pulls across it takes the part along. The picture of the part hangs over a finger, so that it can be seen, and right at a mouse */
let pd=null,skip=null;
const ghost=(a,x,y)=>{let g=document.querySelector(".palG");if(!a){if(g)g.remove();return}if(!g){g=document.createElement("div");g.className="palG";g.innerHTML=symP(armP());document.body.append(g)}g.style.left=x+"px";g.style.top=y+"px"};
/* where the drawing can be seen: what is stuck to the bottom of the window lies over it */
const overWrap=(x,y)=>{const r=VB.wrap.getBoundingClientRect(),k=$("dock"),low=k.offsetHeight&&!roomy()?Math.min(r.bottom,k.getBoundingClientRect().top):r.bottom;return x>r.left&&x<r.right&&y>r.top&&y<low};
function pdMove(){const d=pd,y=d.cy-(d.f?46:0),on=overWrap(d.cx,y),u=ZB.at(d.cx,y);U.hand=on?u:null;U.over=on?VB.slotAt(u.x,u.y,true):null;ghost(on?null:U.arm,d.cx,y);paint(true)}
/* near the upper or lower edge of what can be seen the page moves along. The list lies at the lower edge, so the part has to have been away from there first */
function pdEdge(){if(!pd||!pd.on)return;const y=pd.cy-(pd.f?46:0),low=roomy()?innerHeight:$("dock").getBoundingClientRect().top,r=VB.wrap.getBoundingClientRect();if(y<low-60)pd.off=true;const by=y<44&&r.top<0?-7:pd.off&&y>low-34&&y<low+30&&r.bottom>low?7:0;if(by&&!isBig()){scrollBy(0,by);pdMove()}requestAnimationFrame(pdEdge)}
addEventListener("pointerdown",e=>{const b=e.target.closest&&e.target.closest("[data-drag]");if(!b||e.button||pd)return;pd={b,x:e.clientX,y:e.clientY,id:e.pointerId,f:e.pointerType==="touch"}});
addEventListener("pointermove",e=>{if(!pd||e.pointerId!==pd.id)return;const dx=Math.abs(e.clientX-pd.x),dy=Math.abs(e.clientY-pd.y);if(!pd.on){if(Math.hypot(dx,dy)<9)return;if(pd.f&&(roomy()?dy>dx:dx>dy)){pd=null;return}const a=armOf(pd.b);if(!a){pd=null;return}pd.on=true;closeCard();hush();U.want=U.sel=null;U.arm=a;requestAnimationFrame(pdEdge)}
 pd.cx=e.clientX;pd.cy=e.clientY;pdMove()});
const pdEnd=ok=>e=>{if(!pd||e.pointerId!==pd.id)return;const d=pd;pd=null;if(!d.on)return;skip=d.b;setTimeout(()=>{skip=null},60);ghost();const a=U.arm,s=U.over;U.arm=U.hand=U.over=null;if(ok&&a&&s)PEN.put(a,s);else{paint(true);tray()}};
addEventListener("pointerup",pdEnd(true));addEventListener("pointercancel",pdEnd(false));

/* ---------- buttons ---------- */
/* what the buttons of this page do, besides those of the bench */
Object.assign(ACT,{
 async pick(d){const i=d.i;if(S.mode==="run")runLoad(i);else if(S.mode==="build")jobOpen(+i);else if(S.mode==="read"){S.read.k=i;rdNew()}
  else{if(calling()&&S.calls.reads.length&&!await BK.ask({t:"Leave this call?",p:"What you have measured goes away.",yes:"Leave it",no:"Stay here"}))return;S.calls.sys=i;callsIdle()}},
 mode(d){setMode(d.m,d.i)},try(d){runTry(+d.i)},back(){runLoad(S.run.k)},job(d){setMode("build",+d.i+1)},
 seqStep(){seqPlay("step")},seqRun(){seqPlay("run")},seqStop,seqNext(){const R=S.run;if(seqOver())return seqStop();if(!seqHeld())return;R.wait=0;U.marks=[];pause(false);paint(true)},
 sq(d){const R=S.run,i=+d.i;if(R.play)R.play=null;R.at=R.at===i?-1:i;U.marks=seqMarks(R.at);paint(true);sqLive();seqBar();stp();const m=U.marks[0],p=m&&BD().byId(m.p),b=p&&VB.boxOf(p);if(b){const y=$("board").getBoundingClientRect().top+(b.y+b.h/2)*ZB.s;if(y<70||y>innerHeight-(wide()?150:260))scrollBy({top:y-innerHeight*.35,behavior:"smooth"})}},
 th(d){BN.setTo(thOf(),d.k,d.v);thLive()},thStep(d){const p=thOf();BN.setTo(p,"sp",clampv(p.st.sp+ +d.v,45,90));thLive()},
 async take(){const k=S.run.k;if(!S.own.open)ownOpen();if(!ownBlank()&&!await BK.ask({t:"Take this ladder to my ladder?",p:"What you have drawn there goes away. Undo brings it back.",yes:"Take it there",no:"Keep my ladder"}))return;ownFrom(freshLad(k));say("This is your own copy. Change it as you like.","ok")}});
document.addEventListener("click",e=>{const g=e.target.closest("[data-drag]");if(g&&skip===g)return;if(BN.click(e))return;const m=e.target.closest("#modes button");if(m)return setMode(m.dataset.m);const id=e.target.id;if(id==="run")pause(!S.paused);
 if(id==="nums"){U.nums=!U.nums;e.target.setAttribute("aria-pressed",U.nums);paint(true)}
 if(id==="theme"){const r=document.documentElement,dark=r.dataset.theme?r.dataset.theme==="dark":matchMedia("(prefers-color-scheme:dark)").matches;r.dataset.theme=dark?"light":"dark";try{localStorage.setItem("hvac-theme",r.dataset.theme)}catch(e){}}});
document.addEventListener("input",e=>{const t=e.target,k=t.dataset.sl;if(t.id==="find")return ownFind(t.value);if(t.dataset.name!==undefined&&!S.card&&chosenP())return named(chosenP(),t.value.replace(/[<>&"]/g,""),t);if(!k)return void BN.input(e);slT=t;SL[k][6](BD(),+t.value);BD().changed();const o=$("so-"+k);if(o)o.textContent=SLV(k,+t.value);if(S.mode==="own")ownSave();paint(true)});
document.addEventListener("change",e=>{const t=e.target;if(t.dataset.sl)slT=null;else if(t.id==="speed"){S.speed=+t.value;t.blur()}else if(t.id==="file"&&t.files[0]){fileIn(t.files[0]);t.value=""}else BN.change(e)});
document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.closest){const b=e.target.closest('li[data-a]');if(b){e.preventDefault();ACT[b.dataset.a](b.dataset,b)}}if(LH.keys(e))return;/* what is undone is what was drawn, so only the pencil can undo */if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"&&!drawing())return;BN.keys(e)});
$("board").addEventListener("pointermove",e=>LH.hover(e));$("board").addEventListener("pointerleave",()=>LH.leave());

/* ---------- time ---------- */
let last=0;function loop(t){requestAnimationFrame(loop);const dt=Math.min(.1,Math.max(0,(t-last)/1000));last=t;if(!dt||document.hidden)return;const R=S.run,play=S.mode==="run"&&R.play,held=play&&seqHeld(),hold=asking()||held;
 if(play&&R.end&&!hold){R.end=false;seqStop()}
 /* nobody should have to wait for the next line of the list: the longer it takes, the faster time runs. When it comes, everything stops there */
 R.idle=play&&!hold&&!seqOver()&&!S.paused?(R.idle||0)+dt:0;S.ff=R.idle>2?Math.min(2**(R.idle-2),Math.max(4,120/S.speed)):1;
 BN.step(hold?0:dt,t);if(S.mode==="run"&&R.new){sqLive();stp();seqBar();paint(true)}else if(play){const w=held?"h":Math.floor(Math.log2(S.ff));if(w!==R.w){R.w=w;stp();seqBar()}}}
let rw=innerWidth;addEventListener("resize",()=>{const w=innerWidth;if(w===rw&&!wide())return;const over=(w>=1000)!==(rw>=1000);rw=w;BN.resize();if(over)panel();if(joins())tray();stp()});
addEventListener("hashchange",()=>{if(!hashOwn)fromHash()});
try{const t=localStorage.getItem("hvac-theme");if(t)document.documentElement.dataset.theme=t}catch(e){}
/* a ladder in a link takes a moment to unpack: things start to move when it is there */
place();fromHash().then(()=>requestAnimationFrame(loop));
/* the real fonts change how high the header is */
document.fonts&&document.fonts.ready.then(()=>{if(VB.B){frame();paint(true);nav()}});
window.__ld={lNm,SIT,ORD,LEVEL,STOPS,LOSES,rdBoard,lostBy,openIt,hasV,loadsOf,contsOf,vOpt,whyNot,chain,BN,S,U,MT,VB,ZB,LH,PEN,T,SYS,JOBS,ROUNDS,CALLS,GROUPS,CAUSES,CARD,WSRC,BK,mkBoard,ladMk,loadSys,ready,DOC,docWire,docRoom,docPut,dFind,dRow,dRows,lineOf,wayOf,isShut,callBoard,twinTest,callMend,callJudge,callOpen,callAnswer,callDone,pieceAt,sitsAt,showR,jobLoad,ladSlim,ladRead,ladCheck,press,setMode,setLead,setClamp,act,seqPlay,runTry,readOn,live,openCard,jK,mWire,doTo,vary,textOf,twinRun,seeAll,gaugeAt,tkey,cx,termsOf,LC,lPt,lWire,lMean,works,ladArt,get B(){return BD()}};

/* ---------- disclaimer + feedback (FB-Enable) ---------- */
const FEEDBACK={form:"https://docs.google.com/forms/d/e/1FAIpQLScaqpadGdwDY_CanACDH3X_ZAQ44LzrCwDYcaxIuaxYk6A5UA/viewform",entry:"entry.249128714"};
const DISC_VER="1";
let CM=null,cmState="off";
(async()=>{try{if(window.claude&&window.claude.use){CM=await window.claude.use("comments");if(CM){try{cmState=await CM.canSendToClaude()}catch(e){cmState="off"}}}}catch(e){CM=null}})();
async function refreshFb(){if(CM){try{cmState=await CM.canSendToClaude()}catch(e){cmState="off"}}const to=CM&&cmState==="available";$("fbTo").textContent=to?"Sends straight to Claude as a comment on this page.":"No sign-in needed.";$("fbSend").textContent=to?"Send to Claude":"Send"}
const fbWhere=()=>S.mode==="run"?"running ladder "+SYS[S.run.k].n:S.mode==="build"?"build job "+(S.build.i+1):S.mode==="read"?"reading practice "+(S.read.R?S.read.R.k:""):S.mode==="calls"?"service call"+(S.calls.c?" "+S.calls.c.id:"s"):`my ladder, ${S.own.B.parts.filter(p=>dFind(S.own.B,p.id)).length} parts`;
async function sendFb(){const msg=$("fbMsg").value.trim();if(!msg){$("fbStatus").textContent="Please write something first.";return}
 const text=`[${$("fbType").value}] ${msg}\n\nFrom: ${$("fbName").value.trim()||"anonymous"}\nContext: Ladder Builder, ${fbWhere()}, ${navigator.userAgent}`;
 $("fbSend").disabled=true;$("fbStatus").textContent="Sending...";
 try{if(CM&&cmState==="available"){try{const anchor=await CM.anchorFor($("drawing"));await CM.sendToClaude({anchor,text:text.slice(0,3900)});$("fbStatus").textContent="Sent to Claude.";$("fbMsg").value="";setTimeout(()=>$("fb").hidden=true,1500);return}
   catch(e){if(e&&e.code==="consent_required"){$("fbStatus").textContent="Not sent: allow comments for this page when asked, then press Send again.";return}
    if(e&&!["claude_unavailable","capability_removed","forbidden"].includes(e.code)){$("fbStatus").textContent=`Couldn't send to Claude (${e.code||"error"}). Press Send again to use the form.`;cmState="off";return}cmState="off"}}
  const body=new URLSearchParams();body.append(FEEDBACK.entry,"[Ladder] "+text);await fetch(FEEDBACK.form.replace(/\/viewform.*$/,"/formResponse"),{method:"POST",mode:"no-cors",body});
  $("fbStatus").textContent="Thanks, it was sent.";$("fbMsg").value="";setTimeout(()=>$("fb").hidden=true,1200)}
 catch(e){$("fbStatus").innerHTML=`Couldn't send from here. <a href="${FEEDBACK.form}" target="_blank" rel="noopener">Open the feedback form</a>.`}finally{$("fbSend").disabled=false}}
document.addEventListener("click",e=>{const id=e.target.id;
 if(id==="discOk"){$("disc").hidden=true;try{localStorage.setItem("ld-disc",DISC_VER)}catch(_){}}
 else if(id==="about")$("disc").hidden=false;
 else if(id==="feedback"){$("fbStatus").textContent="";refreshFb();$("fb").hidden=false;$("fbMsg").focus()}
 else if(id==="fbCancel")$("fb").hidden=true;else if(id==="fbSend")sendFb()});
{let seen=null;try{seen=localStorage.getItem("ld-disc")}catch(_){}if(seen!==DISC_VER)$("disc").hidden=false}
/* Escape closes the Feedback box, and the About box once the disclaimer has been accepted */
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;let ok=null;try{ok=localStorage.getItem("ld-disc")}catch(_){}
 if(!$("fb").hidden){$("fb").hidden=true;e.stopImmediatePropagation();return}
 if(!$("disc").hidden&&ok===DISC_VER){$("disc").hidden=true;e.stopImmediatePropagation()}},true);
})();
