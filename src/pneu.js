(()=>{
/*@PARTS@*/
/* ============ PNEUMATIC BUILDER: the page ============
 Five parts, each with a board of its own: run (ready systems), build (jobs), drill (3-way valves), calls (service calls), own (my board).
 The board is drawn by V (pneu_draw.js) and scrolled and zoomed by Z (board_kit.js). A press is worked out from its place on the board,
 never from what lies under the finger, so a press counts however often the picture is redrawn */
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const keep={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const svg=$("board"),wrap=$("wrap"),V=mkView(svg);BK.sayAt=$("say");const say=BK.say;
const wide=()=>innerWidth>=1000,touch=()=>matchMedia("(pointer:coarse)").matches;
const S={mode:"run",paused:false,speed:60,card:null,
 run:{B:mkBoard(),k:null,tr:-1},build:{B:mkBoard(),i:-1},drill:{B:mkBoard(),i:-1},calls:{B:mkBoard(),c:null,sys:""},own:{B:mkBoard(),undo:[],tab:"parts",cat:0}};
const M=()=>S[S.mode],BD=()=>M().B;
const DONE=new Set(keep.get("pn-done",[])),DRILLED=new Set(keep.get("pn-drill",[])),SOLVED=new Set(keep.get("pn-calls",[]));
const joins=()=>S.mode==="build"||S.mode==="drill"||S.mode==="own";
const calling=()=>S.mode==="calls"&&S.calls.c&&!S.calls.done;

/* ---------- the window on the board ---------- */
const isBig=()=>document.body.classList.contains("big");
const boardH=()=>{if(isBig())return innerHeight-$("bar").offsetHeight-$("hint").offsetHeight;const top=wrap.getBoundingClientRect().top+scrollY;return wide()?Math.max(400,innerHeight-Math.min(top,240)-156):Math.max(270,Math.min(innerHeight*.56,480))};
const Z=BK.zoomer(wrap,svg,{min:.3,max:2.4,maxH:boardH,pinch:()=>letGo()});
const ownBox=()=>{let x=1100,y=720;S.own.B.parts.forEach(p=>{const t=T[p.type];x=Math.max(x,p.x+t.w+240);y=Math.max(y,p.y+t.h+200)});return {x:0,y:0,w:Math.min(1600,x),h:Math.min(1000,y)}};
/* shows the board: all of it on a wide screen, a readable piece of it on a phone (spot: a box in board units) */
/* a board that is still to be piped keeps the room its last pipe will need */
const roomFor=(B,finish)=>{const C=B.clone();finish(C);V.use(C);return V.box(18)};
const around=(a,b)=>{if(!b)return a;const x=Math.min(a.x,b.x),y=Math.min(a.y,b.y);return {x,y,w:Math.max(a.x+a.w,b.x+b.w)-x,h:Math.max(a.y+a.h,b.y+b.h)-y}};
function frame(spot){const b=S.mode==="own"?ownBox():around(V.box(18),M().room);wrap.style.height="";Z.setBox(b);const f=Z.fitScale(),H=boardH();
 if(f>=.6||wide()){wrap.style.height=Math.round(Math.min(H,b.h*f))+"px";Z.toFit()}
 else{const s=spot?Math.min(1.05,Math.max(.62,wrap.clientWidth/spot[2])):.7,all=b.h*s;
  /* a board that is only a little too high shows whole, so a finger on it scrolls the page */
  wrap.style.height=Math.round(all<H*1.2?all:Math.min(H,spot?Math.max(330,spot[3]*s):1e9))+"px";
  if(spot)Z.show({x:spot[0],y:spot[1],w:spot[2],h:spot[3]},s);else{Z.zoom(s);wrap.scrollLeft=wrap.scrollTop=0}}
 V.setView(b)}
/* the board over the whole window, and back */
function big(on){document.body.classList.toggle("big",on);$("drawing").classList.toggle("big",on);$("big").setAttribute("aria-pressed",on);$("big").textContent=on?"Back to the page":"Enlarge";frame()}
/* a line that was added may run outside of what shows */
function grow(){if(S.mode==="own")return ownFit();const b=V.box(18),z=Z.box,x=Math.min(b.x,z.x),y=Math.min(b.y,z.y),w=Math.max(b.x+b.w,z.x+z.w)-x,h=Math.max(b.y+b.h,z.y+z.h)-y;if(w<=z.w&&h<=z.h)return;
 const fit=Z.isFit;Z.setBox({x,y,w,h});V.setView(Z.box);if(fit)Z.toFit();else{wrap.scrollLeft+=(z.x-x)*Z.s;wrap.scrollTop+=(z.y-y)*Z.s}}
/* a test result counts only for the board it was made with */
function stale(){testing++;if(S.mode!=="build"&&S.mode!=="drill")return;M().out=null;const o=$("out"),b=$("pan").querySelector('[data-a="test"]');if(o)o.innerHTML="";if(b)b.disabled=false}
/* parts, lines or fittings have changed */
function redraw(){V.sync(false);grow();if(S.mode==="own"){ownSave();bar()}else stale()}
function letGo(){if(dn){clearDrag();dn=null}}

/* ---------- show the board of the part that is open ---------- */
function show(o={}){const m=S.mode,B=BD();V.edit=joins();V.hid=!!calling();V.kinds=m==="build"&&S.build.i>=0?S.build.kinds:m==="drill"?new Set(["water"]):null;
 V.pins=pinsNow();V.use(B);V.marks=[];if(!o.stay)frame(o.spot);closeCard();hintLine();bar();panel();strip(true);live()}
const pinsNow=()=>{const B=BD(),l=S.mode==="run"?SYS[S.run.k].pins:S.mode==="build"?JOBS[S.build.i].pins:S.mode==="drill"?[["ts","B"]]:[];return l.map(([k,t])=>[B.key(k),t]).filter(q=>q[0]).map(([p,t])=>[p.id,t])};
function hintLine(){const m=S.mode,h={run:"Tap any part or tube to see what it does, change it or break it.",build:touch()?"Tap a fitting, then the one it goes to. Tap a tube to take it off, or a part to look at it.":"Drag from one fitting to the other, or click one and then the other. Click a tube to take it off, or a part to look at it.",
  calls:calling()?"Tap a tube, a pipe, a duct or a wire to measure there, and a part or the room to look at it.":"Tap any part to look at it.",own:touch()?"Drag a part to move it. Tap a fitting, then the one it goes to. Drag the empty board to scroll.":"Drag a part to move it. Drag from fitting to fitting to join them. Click a part or a line to set it up."};
 $("hint").textContent=h[m==="drill"?"build":m]+(wide()?"":" Two fingers zoom.")}
/* the ready system a board was made from */
const sysNow=()=>S.mode==="run"?S.run.k:S.mode==="calls"?(S.calls.c||{s:S.calls.sys||"heat"}).s:null;
function bar(){const B=BD(),k=sysNow(),l=k?SYS[k].zoom:[];$("spots").innerHTML=`<button class="btn sm" data-a="spot">Whole board</button>`+l.map((z,i)=>`<button class="btn sm" data-a="spot" data-i="${i}">${z[0]}</button>`).join("");
 $("undo").hidden=!joins();$("undo").disabled=!(M().undo||[]).length;$("print").hidden=$("png").hidden=!V.diag;$("diag").setAttribute("aria-pressed",V.diag);$("diag").hidden=!!calling();
 const off=$("airOff"),can=B.parts.some(p=>["prv","prv2","main"].includes(p.type));off.hidden=!can||!!calling();offLabel()}
const offLabel=()=>{const b=$("airOff"),on=BD().off;b.setAttribute("aria-pressed",on);b.textContent=on?"Open the main air":"Shut the main air";b.classList.toggle("red",!on)};

/* ---------- modes ---------- */
function setMode(m,arg){if(S.calls.busy)return;BK.hush();V.from=V.ghost=null;S.mode=m;document.querySelectorAll("#modes button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.m===m));
 speedTo(m==="calls"&&calling()?10:60,true);
 if(m==="run")runLoad(SYS[arg]?arg:S.run.k||"heat");else if(m==="build"){const i=arg!=null&&JOBS[arg-1]?arg-1:S.build.i>=0?S.build.i:Math.max(0,JOBS.findIndex((_,i)=>!DONE.has(i)));if(i===S.build.i)nav(),show();else jobOpen(i)}
 else if(m==="drill"){const i=arg!=null&&FIGS[arg]?+arg:S.drill.i>=0?S.drill.i:Math.max(0,FIGS.findIndex((_,i)=>!DRILLED.has(i)));if(i===S.drill.i)nav(),show();else drillOpen(i)}
 else if(m==="calls"){nav();if(S.calls.c)show();else callsIdle()}
 else{nav();if(!S.own.open){S.own.open=true;const d=keep.get("pn-board",null),C=d&&boardRead(d);if(C)S.own.B=C}show()}hash()}
const speedTo=(v,quiet)=>{S.speed=v;$("speed").value=v};
let hashOwn=false;function hash(){const m=S.mode,h=m==="run"?"run/"+S.run.k:m==="build"?"build/"+(S.build.i+1):m==="drill"?"drill/"+S.drill.i:m;hashOwn=true;history.replaceState(null,"","#"+h);hashOwn=false}
async function fromHash(){const h=decodeURIComponent(location.hash.slice(1)),[m,a,v]=h.split("/");
 if(h.startsWith("own=")){try{const C=boardRead(JSON.parse(await BK.unpack(h.slice(4))));if(C){const old=keep.get("pn-board",null);S.own.open=true;S.own.B=C;S.own.guest=!!(old&&old.parts&&old.parts.length);setMode("own");
   say(S.own.guest?"This is a board from a link. Your own board is still saved, and stays saved until you press <b>Keep this board</b>.":"This is a board from a link.","");return}}catch(e){}setMode("own");say("That link doesn't hold a board this page can read.","bad");return}
 if(m==="part"&&Object.hasOwn(SYS,a)){/* a link to a part: the first system with one, and its card */setMode("run",a);const p=BD().parts.find(p=>p.type===v);if(p)openCard({p});return}
 if(["run","build","drill","calls","own"].includes(m))setMode(m,a);else setMode("run")}

/* the row of buttons under the title */
function nav(){const m=S.mode,n=$("nav");const b=(i,s,on,t="")=>`<button data-a="pick" data-i="${i}" aria-pressed="${on}"${t}>${s}</button>`,ck=on=>on?'<i class="ck" aria-label="done">✓</i>':"";
 n.hidden=m==="own";
 n.innerHTML=m==="run"?Object.keys(SYS).map(k=>b(k,SYS[k].n,k===S.run.k)).join(""):m==="build"?JOBS.map((J,i)=>b(i,`${i+1} ${J.n}`+ck(DONE.has(i)),i===S.build.i)).join("")
  :m==="drill"?["mixing","diverting"].map(v=>`<span class="hxGr"><span>${v==="mixing"?"Mixing valve":"Diverting valve"}</span>${Object.keys(EQN).map(e=>{const q=FIGS.map((f,i)=>[f,i]).filter(([f])=>f.eq===e&&f.valve===v),cur=FIGS[S.drill.i]||{};return b(q[0][1],EQN[e]+(q.every(([,i])=>DRILLED.has(i))?ck(true):""),cur.eq===e&&cur.valve===v)}).join("")}</span>`).join("")
  :m==="calls"?[["","Any system"],...Object.keys(WHY).map(k=>[k,SYS[k].n])].map(([k,s])=>{const l=CALLS.map((c,i)=>[c,i]).filter(([c])=>!k||c.s===k),d=l.filter(([,i])=>SOLVED.has(i)).length;return b(k,`${s} <small>${d}/${l.length}</small>`,S.calls.sys===k)}).join(""):"";
 const on=n.querySelector('[aria-pressed="true"]');if(on&&!wide()){const r=on.getBoundingClientRect(),w=n.getBoundingClientRect();if(r.left<w.left+10||r.right>w.right-10)n.scrollLeft+=r.left-w.left-24}}

/* ---------- ready systems ---------- */
/* each system once, after half an hour: a fresh copy of it is one clone away */
const READY={},ready=k=>(READY[k]||(READY[k]=(()=>{const B=mkBoard();loadSys(B,SYS[k]);B.run(1800);B.simT=0;return B})())).clone();
function runLoad(k){S.run.k=k;S.run.B=ready(k);S.run.B.tick(1);S.run.tr=-1;S.run.mark=null;S.run.hist=[];trendSeed();nav();show({spot:SYS[k].zoom[SYS[k].foc||0].slice(1)});hash()}
function runTry(i){const y=SYS[S.run.k].tries[i],again=S.run.tr===i;S.run.B=ready(S.run.k);S.run.B.tick(1);S.run.tr=again?-1:i;S.run.mark=again?null:S.run.B.simT;trendSeed();
 if(!again)y[2](S.run.B);show({stay:true});if(S.paused)pause(false);if(!again&&!wide()){const w=$("pan").querySelector(".tryW");if(w)w.scrollIntoView({block:"nearest",behavior:"smooth"})}}
function panRun(){const Y=SYS[S.run.k];return `<div class="group"><h2 class="pnH">${Y.h}</h2><p class="pnP">${Y.one}</p></div>
 <div class="group"><h3>Try this</h3><div class="tries">${Y.tries.map((y,i)=>`<button class="tryB" data-a="try" data-i="${i}" aria-pressed="${S.run.tr===i}">${y[0]}</button>${S.run.tr===i?`<p class="tryW"><b>Watch:</b> ${y[1]}</p>`:""}`).join("")}</div>
 <div class="btns"><button class="btn sm" data-a="back">Put it back as it was</button></div></div>
 ${trendBox()}${sliders(Y.sl)}
 <div class="btns">${Y.job!=null?`<button class="btn sm" data-a="job" data-i="${Y.job}">Build this one yourself</button>`:Y.drill?`<button class="btn sm" data-a="mode" data-m="drill">Practice 3-way valves</button>`:""}<button class="btn sm" data-a="take">Take it to my board</button></div>`}

/* the last hour, one small chart for each value: each has its own scale, because they have nothing in common */
const TRENDS=()=>{const Y=SYS[S.run.k],r=Y.reads(BD());return (Y.tr||[0,2,3]).map(i=>r[i])};
const trendBox=()=>`<div class="group"><h3>The last hour</h3><div id="trend" class="trend"></div></div>`;
/* a system that has settled has been like this for the past hour */
const trendNow=()=>({t:BD().simT,v:TRENDS().map(q=>parseFloat(q[1].replace("−","-").replace(/,/g,"")))});
function trendSeed(){const n=trendNow();S.run.hist=Array.from({length:19},(_,i)=>({t:n.t-3600+i*200,v:n.v}))}
function trendStep(){const R=S.run,B=R.B,h=R.hist;if(!h)return;if(!h.length||B.simT-h[h.length-1].t>=20)h.push(trendNow());while(h.length&&h[0].t<B.simT-3600)h.shift()}
function trendDraw(){const el=$("trend");if(!el||!S.run.hist)return;const h=S.run.hist,now=BD().simT,W=300,H=40,x=t=>W-(now-t)/3600*W;
 el.innerHTML=TRENDS().map((q,i)=>{const v=h.map(p=>p.v[i]),pc=/%$/.test(q[1]),ps=/psi/.test(q[1]);let a=Math.min(...v),b=Math.max(...v);if(pc){a=0;b=100}else{const min=ps?6:4,m=(a+b)/2;if(b-a<min){a=m-min/2;b=m+min/2}if(ps&&a<0){b-=a;a=0}}
  const y=n=>H-5-(n-a)/(b-a||1)*(H-10),d=h.map((p,j)=>(j?"L":"M")+x(p.t).toFixed(1)+" "+y(p.v[i]).toFixed(1)).join(""),mk=S.run.mark!=null&&now-S.run.mark<3600?`<path d="M${x(S.run.mark).toFixed(1)} 1V${H-1}" class="tmk"/>`:"";
  const u=pc?"%":ps?" psi":(q[1].match(/[^\d.,−-]+$/)||[""])[0],n=z=>(b-a<10&&!pc?z.toFixed(1):nfmt(Math.round(z)))+u;
  return `<div class="tr1"><span>${q[0]}</span><b>${q[1]}</b><i>${n(b)}</i><i>${n(a)}</i><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="M0 5H${W}M0 ${H-5}H${W}" class="tax"/>${mk}<path d="${d}" class="tln"/></svg></div>`}).join("")+`<div class="trx"><span>1 hour ago</span><span>now</span></div>`}

/* ---------- sliders for weather, people and the thermostat ---------- */
const SLV=(k,v)=>{const s=SL[k];return (s[4]<1?v.toFixed(1):nfmt(v))+(s[1]==="°F"?"°F":" "+s[1])};
const sliders=l=>!l||!l.length?"":`<div class="group"><h3>Weather and room</h3>${l.map(k=>{const s=SL[k],v=s[5](BD());return `<div class="row"><label for="sl-${k}">${s[0]}</label><output id="so-${k}">${SLV(k,v)}</output><input type="range" id="sl-${k}" data-sl="${k}" min="${s[2]}" max="${s[3]}" step="${s[4]}" value="${v}"></div>`}).join("")}</div>`;

/* ---------- build jobs ---------- */
function jobOpen(i){const J=JOBS[i],B=mkBoard();jobLoad(B,J);Object.assign(S.build,{i,B,room:roomFor(B,C=>jobSolve(C,J)),hint:0,out:null,shown:false,undo:[],kinds:new Set(J.sol.map(s=>{const [[a,x]]=lineOf(B,s),k=B.kind(a,x);return k==="eo"||k==="ei"?"elec":k}))});nav();show({spot:null});hash()}
const settable=p=>{const J=S.build.i>=0&&JOBS[S.build.i];return S.mode==="build"?(J.set&&J.set[p.k])||[]:S.mode==="drill"?[]:S.mode==="calls"?(calling()?{ts:["sp"],rc:[],fa:["hoa"]}[p.k]||[]:[]):null};
/* what is asked for. A phone shows it above the board, a wide screen in the panel */
const ASK={build:()=>{const J=JOBS[S.build.i];return `<h2 class="pnH">${S.build.i+1}. ${J.h}</h2><p class="pnP">${J.ask}</p>`},
 drill:()=>{const f=S.drill.f;return `<h2 class="pnH">${EQN[f.eq]}, ${f.valve} valve</h2><p class="pnP">Pipe the three ports of the valve, then pick the thermostat. When the air is lost, <b>${figLost(f)}</b>.</p>`}};
function panBuild(){const J=JOBS[S.build.i],B=BD(),o=S.build.out,set=J.set?Object.keys(J.set).map(k=>{const p=B.key(k);return `<div class="setP"><b>${esc(p.label)}</b>${T[p.type].settings.filter(s=>J.set[k].includes(s[0])).map(s=>setRow(p,s)).join("")}</div>`}).join(""):"";
 return `<div class="group ask">${ASK.build()}</div>${set?`<div class="group"><h3>Settings</h3>${set}</div>`:""}
 <div class="btns"><button class="btn go" data-a="test">Test it</button><button class="btn" data-a="hint"${S.build.hint>=J.hints.length?" disabled":""}>Hint</button><button class="btn" data-a="showme">Show me</button><button class="btn" data-a="again">Start over</button></div>
 ${S.build.hint?`<ol class="hints">${J.hints.slice(0,S.build.hint).map(h=>`<li>${h}</li>`).join("")}</ol>`:""}<div id="out">${o||""}</div>${sliders(J.sl)}`}
/* runs the tests one after the other on copies of the board, so the picture stays as it is */
let testing=0;async function runTests(list,good){const me=++testing,box=$("out"),base=BD().clone();closeCard();BK.hush();V.marks=[];V.from=null;const btn=$("pan").querySelector('[data-a="test"]');if(btn)btn.disabled=true;
 box.innerHTML=`<ul class="tst">${list.map(t=>`<li class="wait"><b>${t.t}</b><span></span></li>`).join("")}</ul>`;box.scrollIntoView({block:"nearest",behavior:"smooth"});let all=true;const li=[...box.querySelectorAll("li")];
 for(let i=0;i<list.length;i++){li[i].className="run";li[i].lastChild.textContent="Testing…";await new Promise(r=>setTimeout(r,140));if(me!==testing)return;let r;try{r=list[i].run(base.clone())}catch(e){r=[false,"This can't be tested the way it is piped."]}li[i].className=r[0]?"ok":"bad";li[i].lastChild.textContent=r[1];all=all&&r[0]}
 if(btn)btn.disabled=false;const res=good(all);box.insertAdjacentHTML("beforeend",res);M().out=box.innerHTML;box.lastElementChild.scrollIntoView({block:"nearest",behavior:"smooth"})}
function jobTest(){const i=S.build.i,J=JOBS[i];runTests(J.tests,all=>{if(!all)return `<p class="resB">Not yet. The lines that failed say what happened.</p>`;const first=!S.build.shown;if(first){DONE.add(i);keep.set("pn-done",[...DONE]);nav()}
  const nx=JOBS.findIndex((_,j)=>j>i&&!DONE.has(j)),n2=nx>=0?nx:i+1<JOBS.length?i+1:-1;
  return `<div class="resG"><b>${first?"It works.":"It works. Now start over and do it without looking."}</b><p>${J.done}</p><div class="btns">${n2>=0?`<button class="btn go" data-a="pick" data-i="${n2}">Next: ${JOBS[n2].n}</button>`:`<button class="btn go" data-a="mode" data-m="drill">Next: 3-way valves</button>`}</div></div>`})}
async function showMe(solve,after){const st=M(),B=BD();st.shown=true;closeCard();V.from=null;for(let i=0;i<14;i++){if(M()!==st||BD()!==B)return;const x=solve(B);if(!x)break;redraw();panel();V.marks=[x.a?{l:x.id,c:"ok"}:{p:x.id,c:"ok"}];V.paint(true);await new Promise(r=>setTimeout(r,650))}if(M()!==st||BD()!==B)return;V.marks=[];V.paint(true);say(after,"ok")}

/* ---------- the 3-way valve drill ---------- */
const figLost=f=>{const h=heatingEq(f.eq);return failsafeOf(f)==="Bypass"?`the water has to go around the ${/coil/.test(f.eq)?"coil":"plant"}: ${h?"no heat":"no cooling"}`:`the room has to get full ${h?"heat":"cooling"}`};
function drillOpen(i){const f=FIGS[i],B=mkBoard(),r=figBuild(B,f,false);B.links.forEach(l=>{l.lock=true});B.run(200);const clean=mkBoard();figBuild(clean,f,true);Object.assign(S.drill,{i,B,f,sol:r.sol,lay:clean.key("v").st.lay,room:roomFor(B,C=>r.sol.forEach(s=>{const [[a,x],[b,y]]=lineOf(C,s);C.join(a,x,b,y)})),act:null,hint:0,out:null,shown:false,undo:[]});nav();show();hash()}
const drillHints=f=>{const h=heatingEq(f.eq),load=failsafeOf(f)!=="Bypass",co=/coil/.test(f.eq),to=co?"the coil":f.eq==="chiller"?"the chiller":f.eq==="conv"?"the converter":"the boiler";
 return [`COM is the port the water always goes through. In a ${f.valve} valve the two streams ${f.valve==="mixing"?"meet there and leave together":"split up there"}.`,`Without air the spring holds port NO open and NC shut. When the air is lost, the water has to go ${load?`through ${to}`:"around"}. So NO goes ${load?`to ${to}`:"to the bypass"}, and NC to the other one.`,
  `Air opens the way ${load?"around":`through ${to}`}. When does the room need that: when it's warm or when it's cold? ${(h?load:!load)?"When it's warm. So a warmer room has to give more pressure: direct acting (DA).":"When it's cold. So a colder room has to give more pressure: reverse acting (RA)."}`]};
function panDrill(){const D=S.drill,f=D.f,h=heatingEq(f.eq),pair=FIGS.map((g,i)=>[g,i]).filter(([g])=>g.eq===f.eq&&g.valve===f.valve),H=drillHints(f);
 return `<div class="group ask">${ASK.drill()}</div>
 <div class="group"><h3>When the air is lost</h3><div class="opt2">${pair.sort((a,b)=>(failsafeOf(a[0])==="Bypass")-(failsafeOf(b[0])==="Bypass")).map(([g,i])=>`<button class="btn sm" data-a="pick" data-i="${i}" aria-pressed="${i===D.i}">${failsafeOf(g)==="Bypass"?`${h?"No heat":"No cooling"} (bypass)`:`Full ${h?"heat":"cooling"}`}${DRILLED.has(i)?'<i class="ck" aria-label="done">✓</i>':""}</button>`).join("")}</div></div>
 <div class="group"><h3>Thermostat</h3><div class="opt2">${[["DA","Direct acting (DA)"],["RA","Reverse acting (RA)"]].map(([a,s])=>`<button class="btn sm" data-a="act" data-v="${a}" aria-pressed="${D.act===a}">${s}</button>`).join("")}</div></div>
 <div class="btns"><button class="btn go" data-a="test">Test it</button><button class="btn" data-a="hint"${D.hint>=3?" disabled":""}>Hint</button><button class="btn" data-a="showme">Show me</button><button class="btn" data-a="again">Start over</button></div>
 ${D.hint?`<ol class="hints">${H.slice(0,D.hint).map(t=>`<li>${t}</li>`).join("")}</ol>`:""}<div id="out">${D.out||""}</div>
 <details><summary>The rule</summary><div class="tblW"><table class="cmpT"><thead><tr><th></th><th>Lost air means</th><th>NO goes to</th><th>NC goes to</th><th>Thermostat</th></tr></thead><tbody>
 <tr><td>Heating</td><td>full heat</td><td>boiler or coil</td><td>bypass</td><td>DA</td></tr><tr><td>Heating</td><td>bypass</td><td>bypass</td><td>boiler or coil</td><td>RA</td></tr><tr><td>Cooling</td><td>full cooling</td><td>chiller or coil</td><td>bypass</td><td>RA</td></tr><tr><td>Cooling</td><td>bypass</td><td>bypass</td><td>chiller or coil</td><td>DA</td></tr></tbody></table></div>
 <p class="pnS">After the class textbook (Ch. 2), Figures 2-11 and 2-12. ${DRILLED.size} of 20 done.</p></details>`}
function drillTest(){const D=S.drill,i=D.i;if(!D.act){say("Pick the thermostat first: direct or reverse acting.","bad");return}
 runTests(drillTests(D.f),all=>{if(!all)return `<p class="resB">Not yet. The lines that failed say what happened.</p>`;const first=!D.shown;if(first){DRILLED.add(i);keep.set("pn-drill",[...DRILLED]);nav()}const o=[...FIGS.keys()].map(j=>(i+j+1)%20).find(j=>!DRILLED.has(j));
  return `<div class="resG"><b>${first?"Right.":"Right. Now start over and do it without looking."}</b><p>${drillHints(D.f)[1]} The thermostat is ${D.f.act==="DA"?"direct":"reverse"} acting.</p>${BD().key("v").st.lay!==D.lay?`<p>Pipes cross here because of how this valve sits.</p><div class="btns"><button class="btn sm" data-a="tidy">Show it with the ports the other way round</button></div>`:""}<div class="btns">${o!=null?`<button class="btn go" data-a="pick" data-i="${o}">Next one</button>`:"<b>All 20 done.</b>"}</div></div>`})}
const drillSolve=B=>{const D=S.drill;for(const s of D.sol){if(isMade(B,s))continue;const [[a,x],[b,y]]=lineOf(B,s);[[a,x],[b,y]].forEach(([p,t])=>B.linkAt(p,t).filter(l=>!l.lock).forEach(B.cut));return B.join(a,x,b,y)}
 const ts=B.key("ts");if(ts.st.ask||ts.st.act!==D.f.act){ts.st.act=D.act=D.f.act;ts.st.ask=false;return ts}return null};

/* ---------- service calls ---------- */
const callPool=()=>{const l=CALLS.map((_,i)=>i).filter(i=>!S.calls.sys||CALLS[i].s===S.calls.sys),n=l.filter(i=>!SOLVED.has(i)),o=(n.length?n:l).filter(i=>i!==S.calls.i);return o.length?o:l};
function callsIdle(){const k=S.calls.sys||"heat";S.calls.B=ready(k);S.calls.B.tick(1);S.calls.c=null;nav();show({spot:SYS[k].zoom[SYS[k].foc||0].slice(1)})}
function callOpen(i){const c=CALLS[i],C=S.calls;C.busy=true;$("pan").innerHTML=`<div class="group"><p class="pnP">On the way to the job…</p></div>`;setTimeout(()=>{const B=mkBoard();callLoad(B,c);Object.assign(C,{busy:false,i,c,B,took:[],notes:[],out:{},bad:0,done:false,ans:null,fixed:false,opts:c.opts.slice().sort(()=>Math.random()-.5)});speedTo(10,true);nav();show({spot:SYS[c.s].zoom[SYS[c.s].foc||0].slice(1)})},60)}
function panCalls(){const C=S.calls,c=C.c,n=[...SOLVED].length;if(!c)return `<div class="group"><h2 class="pnH">Service calls</h2><p class="pnP">Something is wrong in one of these buildings. All you get is what the customer says. Measure, look and listen until you know what it is, then name the cause. An answer only counts when your own checks prove it.</p></div>
  <div class="btns"><button class="btn go" data-a="call">Take a call</button></div><p class="pnS">${n?`${n} of ${CALLS.length} solved.`:`${CALLS.length} calls. Pick a system above, or take whatever comes in.`}</p>`;
 const W=WHY[c.s],notes=C.notes.length?`<ol class="nb">${C.notes.map(k=>`<li><span>${k.n}</span><b>${k.v}</b></li>`).join("")}</ol>`:`<p class="pnS">Nothing yet. Tap a tube, a pipe or a part on the board.</p>`;
 return `<div class="group"><h2 class="pnH">${C.done?C.own?"Solved":"The answer":"A call: "+SYS[c.s].n}</h2><blockquote class="cust">${esc(c.c)}</blockquote></div>
 ${C.done?`<div class="resG"><b>${W[c.a].t}</b><p>${c.why}</p><p>${c.fix}</p><div class="btns">${C.fixed?"":`<button class="btn go" data-a="mend">Repair it</button>`}<button class="btn${C.fixed?" go":""}" data-a="call">Next call</button></div>${C.fixed?`<p class="pnS">Repaired. Watch the room on the board.</p>`:""}</div>`:""}
 <div class="group"><h3>What you found</h3>${notes}</div>
 ${C.done?"":`<div class="group"><h3>What is the cause?</h3><div class="ans">${C.opts.map(o=>{const r=C.out[o];return `<button class="ansB${r?" "+r[0]:""}" data-a="ans" data-v="${o}"${r&&r[0]==="no"?" disabled":""}>${W[o].t}</button>${r&&C.ans===o?`<p class="ansW">${r[1]}</p>`:""}`}).join("")}</div></div><div class="btns"><button class="btn sm" data-a="giveup">I give up, show me</button></div>`}`}
/* the answer counts only when it is proved. A wrong one is held against the learner's own readings */
function callAnswer(o){const C=S.calls,c=C.c,B=C.B,W=WHY[c.s][o],took=C.took,hasIt=id=>took.some(t=>t===id||!W.ends&&samePlace(B,t,id)),seen=W.see.every(hasIt);C.ans=o;
 if(o===c.a&&(callProved(B,c,took)||seen))return callDone(true);
 if(!seen||o===c.a){C.out[o]=["may",`You haven't checked that yet. If this were it, ${W.sign}.`];panel();return}
 C.bad++;const r=W.see.map(id=>C.notes.find(k=>k.id===id)||C.notes.filter(k=>samePlace(B,k.id,id)).pop()).filter(Boolean),u=[...new Set(r)].map(k=>`${k.n}: ${k.v.replace(/\.?$/,".")}`).join(" ");C.out[o]=["no",`That's not it. If it were, ${W.sign}. What you found: ${u}`];panel()}
function callDone(own){const C=S.calls;C.done=true;C.own=own;if(own){SOLVED.add(C.i);keep.set("pn-calls",[...SOLVED])}V.hid=false;V.notes=[];nav();closeCard();hintLine();bar();panel();strip(true);V.pins=C.B.parts.flatMap(p=>p.type==="tstat"?[[p.id,"M"],[p.id,"B"]]:p.type==="rc"?[[p.id,"B"]]:[]);V.paint(true);if(!wide())$("pan").scrollIntoView({block:"start",behavior:"smooth"})}
/* a tool on the spot where the board was pressed */
const ICONK={air:"air",water:"temp",duct:"temp",eo:"volt",ei:"volt"};
const readAt=(B,p,t)=>{const k=B.kind(p,t);return k==="air"?psi(B.p(p,t)):k==="water"||k==="duct"?deg(B.t(p,t)):B.el(p,t)?"120 V":"0 V"};
const take=id=>{if(!S.calls.took.includes(id))S.calls.took.push(id)};
/* s: the bare number of a tool, for the line under the board */
const jot=(id,n,v,s)=>{const N=S.calls.notes,o=N.find(k=>k.id===id);if(o){o.v=v;o.s=s;N.splice(N.indexOf(o),1);N.push(o)}else N.push({id,n,v,s})};
function probe(p,t,at,l){const B=BD(),k=B.kind(p,t),id=p.k+"."+t,v=readAt(B,p,t),hiss=l&&l.k==="air"?l.leak:null,xy=at||B.pos(p,t);take(id);if(l&&l.k==="air")take("hiss:"+id);
 jot(id,`${esc(p.label||T[p.type].short)}, ${portShort(p,t)}`,v+(l&&l.k==="air"?hiss?", and air hisses out of the tube":", no hiss":""),v);V.notes=V.notes.filter(n=>n.id!==id);V.notes.push({id,p,t,x:xy.x,y:xy.y,s:v,k:ICONK[k],net:(KNO[k==="eo"||k==="ei"?"elec":k]||4)*1e4+B.netOf(p,t)});if(V.notes.length>5)V.notes.shift();
 V.paint();if(hiss){l.seen=true;say("Air hisses out of this tube.")}else BK.hush();panel();strip(true)}
function lookAt(p){const s=T[p.type].look?T[p.type].look(p):"";take("look:"+p.k);p.st.seen=true;V.paint(true);if(p.type==="room"){take("room:"+p.k);jot("room:"+p.k,esc(p.label),deg1(p.st.T)+" by your own thermometer",deg1(p.st.T))}else jot("look:"+p.k,esc(p.label||T[p.type].short),s);panel();strip(true)}

/* ---------- my board ---------- */
let saveT=0;const ownSave=()=>{if(S.own.guest)return;clearTimeout(saveT);saveT=setTimeout(()=>keep.set("pn-board",JSON.parse(S.own.B.dump())),400)};
const snap10=v=>Math.round(v/10)*10;
function undoPut(){const m=M();(m.undo=m.undo||[]).push({d:BD().dump(),act:m.act});if(m.undo.length>40)m.undo.shift();$("undo").disabled=false}
function undo(){const m=M(),u=(m.undo||[]).pop();if(!u){say("There is nothing to undo.");return}const B=BD();B.load(u.d);if(S.mode==="drill"){m.act=u.act}V.from=V.ghost=null;closeCard();redraw();panel()}
/* the part list. Each picture is the part itself */
const pic=t=>{const d=T[t],p={type:t,st:d.init(),label:"",x:0,y:0,id:"pic"};return `<svg viewBox="-6 -6 ${d.w+12} ${d.h+12}" aria-hidden="true">${d.draw(p,{Tout:50})}${d.rot?(r=>`<g transform="translate(${r[0]} ${r[1]})">${r[2]}</g>`)(d.rot(p)):""}</svg>`};
const PICS={};
function panOwn(){const O=S.own,tab=O.tab,types=Object.keys(T).filter(t=>T[t].cat===CATS[O.cat]);
 return `<div class="tabs" role="tablist">${[["parts","Parts"],["check","Check"],["file","Save"]].map(([k,s])=>`<button role="tab" data-a="tab" data-v="${k}" aria-selected="${tab===k}">${s}</button>`).join("")}</div>
 ${tab==="parts"?`<div class="cats">${CATS.map((c,i)=>`<button class="btn sm" data-a="cat" data-i="${i}" aria-pressed="${i===O.cat}">${c}</button>`).join("")}</div><div class="pal">${types.map(t=>`<button class="palB" data-a="add" data-v="${t}">${PICS[t]||(PICS[t]=pic(t))}<span>${T[t].short}</span></button>`).join("")}</div>
  <p class="pnS">${touch()?"Tap a part to put it on the board, then drag it into place.":"Click a part to put it on the board, or drag it there."}</p>${sliders(["out"])}`
 :tab==="check"?`<div class="btns"><button class="btn go" data-a="lint">Check my build</button></div><div id="out">${O.out||`<p class="pnS">Looks for tubes that go nowhere, thermostats that work the wrong way around, valves that open together, and more.</p>`}</div>`
 :`<div class="group">${O.guest?`<p class="pnP">This board came from a link. Your own board is still saved.</p><div class="btns"><button class="btn go" data-a="keepit">Keep this board</button><button class="btn" data-a="mine">Back to my own</button></div>`:`<p class="pnP">Your board is saved in this browser by itself. To move it to another device, save it as a file or copy a link that holds the whole board.</p>`}</div>
  <div class="btns"><button class="btn sm" data-a="link">Copy a link</button><button class="btn sm" data-a="save">Save as a file</button><button class="btn sm" data-a="open">Open a file</button><input type="file" id="file" accept=".json,application/json" hidden></div>
  <div class="group"><h3>Start from</h3><div class="cats"><button class="btn sm" data-a="empty">An empty board</button>${Object.keys(SYS).map(k=>`<button class="btn sm" data-a="start" data-v="${k}">${SYS[k].n}</button>`).join("")}</div></div>`}`}
const clash=(x,y,w,h,me)=>S.own.B.parts.some(p=>{if(p===me||p.type==="room")return false;const t=T[p.type];return x<p.x+t.w+10&&x+w+10>p.x&&y<p.y+t.h+20&&y+h+20>p.y});
/* the free spot nearest to where you are looking */
function ownAdd(type,at){const B=S.own.B,t=T[type];undoPut();let x,y;if(at){x=snap10(at.x-t.w/2);y=snap10(at.y-t.h/2)}else{const cx=Z.box.x+(wrap.scrollLeft+wrap.clientWidth/2)/Z.s-t.w/2,cy=Z.box.y+(wrap.scrollTop+wrap.clientHeight/2)/Z.s-t.h/2;let best=1e9;for(let i=0;i<=(1600-t.w)/20;i++)for(let j=1;j<=(1000-t.h)/20;j++){const u=i*20,v=j*20,d=Math.hypot(u-cx,v-cy);if(d<best&&(type==="room"||!clash(u,v,t.w,t.h))){best=d;x=u;y=v}}}
 x=clampv(x??0,0,1600-t.w);y=clampv(y??20,0,1000-t.h);const p=B.add(type,x,y);if(type==="comp"){B.setP(p,"T",75);p.st.P=75}redraw();V.sel=p.id;V.paint(true);const r=B.roomOf(p);say(`<b>${esc(p.label)}</b> is on the board${["tstat","xroom","fcoil","baseboard"].includes(type)&&!r?". It belongs in a room: drag it into one":""}.`,"");return p}
/* the board grows with what is on it */
function ownFit(){if(S.mode!=="own")return;const b=ownBox();if(b.w===Z.box.w&&b.h===Z.box.h)return;if(Z.isFit)frame();else{Z.setBox(b);V.setView(b)}}
async function ownStart(k){if(S.own.B.parts.length&&!await BK.ask({t:k?`Start from ${SYS[k].n}?`:"Start with an empty board?",p:"What is on your board now goes away. Undo brings it back.",yes:"Yes, start",no:"Keep my board"}))return;ownFrom(k?ready(k):mkBoard())}
function ownFrom(C){const B=S.own.B;S.own.undo.push({d:B.dump()});S.own.B=C;C.parts.forEach(p=>{delete p.lab});C.links.forEach(l=>{delete l.lock});S.own.out=null;S.own.open=true;if(S.mode!=="own")setMode("own");else show();ownSave()}
function lint(){const l=boardCheck(S.own.B),n=l.filter(q=>q[0]==="bad").length;S.own.out=`<p class="${n?"resB":"resO"}">${n?`${n} ${n===1?"thing":"things"} can't work like this.`:l.some(q=>q[0]==="warn")?"Nothing is broken. Have a look at these.":"Everything checks out."}</p><ul class="tst">${l.map(([k,s,p])=>`<li class="${k}"${p?` data-a="mark" data-p="${p}" tabindex="0" role="button"`:""}><span>${s}</span></li>`).join("")}</ul>`;V.marks=l.filter(q=>q[2]&&q[0]!=="ok").map(q=>({p:q[2],c:q[0]==="bad"?"bad":""}));V.paint(true);panel()}
const fileOut=(name,type,data)=>{const a=document.createElement("a");a.download=name;a.href=typeof data==="string"&&data.startsWith("data:")?data:URL.createObjectURL(new Blob([data],{type}));a.click();setTimeout(()=>{if(a.href.startsWith("blob:"))URL.revokeObjectURL(a.href)},4000)};
async function fileIn(f){let C=null;try{C=boardRead(JSON.parse(await f.text()))}catch(e){}if(!C){say("This file doesn't hold a board this page can read.","bad");return}S.own.guest=false;ownFrom(C);say("The board from your file is open.","ok")}
async function copyLink(){const u=location.origin+location.pathname+"#own="+await BK.pack(S.own.B.dump().replace(/"(T|P|I|hrs|on|Q|dT|aIn|aOut|cA|cW|wIn|Tb|Qnet|Qair|cfm|cv|spE|e|oa|pin|pout|tv|_tr|_act|_sp|x0)":-?[\d.e-]+,?/g,"").replace(/,}/g,"}"));
 try{await navigator.clipboard.writeText(u);say(`The link is copied. It holds the whole board (${nfmt(u.length)} characters).`,"ok")}catch(e){await BK.ask({t:"Copy this link",text:u,yes:"Done",no:"Close"})}}

/* ---------- the panel on the right ---------- */
const PAN={run:panRun,build:panBuild,drill:panDrill,calls:panCalls,own:panOwn};
function panel(){const f=document.activeElement,id=f&&f.id&&$("pan").contains(f)?f.id:null,ds=f&&$("pan").contains(f)&&f.dataset.a?`[data-a="${f.dataset.a}"]${f.dataset.i!=null?`[data-i="${f.dataset.i}"]`:""}${f.dataset.v!=null?`[data-v="${f.dataset.v}"]`:""}`:null;
 $("pan").innerHTML=PAN[S.mode]();$("pan").dataset.m=S.mode;const ak=ASK[S.mode];$("ask").hidden=!ak;$("ask").innerHTML=ak?ak():"";const b=id?$(id):ds?$("pan").querySelector(ds):null;if(b)b.focus({preventScroll:true});if(S.mode==="run")trendDraw()}

/* ---------- the line under the board ---------- */
/* the first room of a board nobody described: what its thermostat does, and what listens to it */
const tellAuto=B=>{const r=B.ofType("room")[0],ts=B.ofType("tstat").find(t=>r&&B.roomOf(t)===r)||B.ofType("tstat")[0];let s=r?`${esc(r.label)}: <b>${deg1(r.st.T)}</b>${ts&&B.roomOf(ts)===r?", "+offBy(r.st.T,ts.st._sp??ts.st.sp):""}. `:"";
 if(ts&&B.isLinked(ts,"B")){const v=B.mates(ts,"B").filter(([q,t])=>MOVED.includes(q.type)&&t==="A").map(([q])=>q);s+=`${esc(ts.label)} sends <b>${psi(B.p(ts,"B"))}</b>. `+v.slice(0,3).map(q=>`${esc(q.label)} is ${howOpen(q.type==="v3"?q.st.open:q.st.open||0)}${q.type==="v3"?" at port NC":""}. `).join("")}return s};
/* what counts on a board nobody described: rooms, air, valves */
const readsAuto=B=>{const o=[];B.ofType("room").slice(0,2).forEach(r=>o.push([r.label,deg1(r.st.T)]));const s=B.parts.find(p=>["prv","prv2","main"].includes(p.type));if(s)o.push(["Main air",psi(B.p(s,"OUT"))]);
 B.parts.filter(p=>p.type==="tstat"||p.type==="rc").slice(0,2).forEach(p=>o.push([p.type==="tstat"?"Branch":"Controller",psi(B.p(p,"B"))]));B.parts.filter(p=>["v2","v3","damper"].includes(p.type)).slice(0,3).forEach(p=>o.push([p.type==="v3"?"Port NC":p.label,pct(p.st.open||0)]));o.push(["Outdoors",deg(B.Tout)]);return o.length>6?[...o.slice(0,5),o[o.length-1]]:o};
const callReads=()=>S.calls.notes.filter(k=>k.s).slice(wide()?-5:-3).map(k=>[k.n,k.s]);
const readsNow=()=>{const B=BD(),m=S.mode;return calling()?callReads():sysNow()?SYS[sysNow()].reads(B):m==="build"&&JOBS[S.build.i].reads?JOBS[S.build.i].reads(B):readsAuto(B)};
const tellNow=()=>{const B=BD(),m=S.mode;if(calling())return `<span class="custT">“${esc(S.calls.c.c)}” </span>It's <b>${deg(B.Tout)}</b> outside.`;if(sysNow())return SYS[sysNow()].tell(B);
 if(m==="build")return (JOBS[S.build.i].tell||tellRoom)(B);if(m==="drill"){const q=B.key("load").st.Q||0,v=B.key("v"),h=heatingEq(S.drill.f.eq);return `The room is at <b>${deg1(B.key("room").st.T)}</b>. The thermostat sends <b>${psi(B.p(B.key("ts"),"B"))}</b>. ${["NO","NC","COM"].some(t=>!B.isLinked(v,t))?"The valve is not piped yet.":Math.abs(q)<150?`The room gets no ${h?"heat":"cooling"}.`:`The room gets <b>${btu(Math.abs(q))} Btu/h</b> of ${q>0?"heat":"cooling"}.`}`}
 if(!B.parts.length)return "The board is empty. Put a room and some parts on it, or start from a ready system.";const n=B.links.length;return tellAuto(B)||`${B.parts.length} part${B.parts.length===1?"":"s"}, ${n} line${n===1?"":"s"}.`};
let rK="";const put=(el,s)=>{if(el&&el._s!==s){el._s=s;el.innerHTML=s}};
function strip(force){put($("tell"),tellNow());const r=readsNow(),k=r.map(q=>q[0]).join("|"),el=$("reads");el.hidden=!r.length;if(force||k!==rK){rK=k;el.innerHTML=r.map(q=>`<div><span>${q[0]}</span><b></b></div>`).join("");el.style.setProperty("--rc",Math.min(6,Math.max(3,r.length)))}[...el.children].forEach((d,i)=>put(d.lastChild,r[i][1]))}
/* what changes by itself: the strip, the chart, the numbers on an open card and on the tools */
function live(){strip();if(S.mode==="run"){trendStep();trendDraw()}cardLive();if(calling())V.notes.forEach(n=>{n.s=readAt(BD(),n.p,n.t)})}

/* ---------- names of fittings ---------- */
const SIDE=(p,q)=>{const t=T[p.type];return q[1]<=0?"left":q[1]>=t.w?"right":q[2]<=0?"top":"bottom"};
const LETTER=(p,q)=>q[3]&&!/^(SUPPLY|RETURN|IN|OUT)$/.test(q[3])||["rev","booster","ratio","avg","hisel","losel","grad","ip"].includes(p.type)?q[3]:"";
function portName(p,id){const t=p.type,q=portsOf(p).find(r=>r[0]===id),k=q[4],two=t==="avg"||t==="hisel"||t==="losel";
 if(id==="M")return MOVED.includes(t)?"main air for the positioner":"main air in";
 if(t==="tstat")return p.st.pipes===1?"its only tube":"branch, the signal out";
 if(t==="rc")return {CV:"from the transmitter",MA:"outdoor signal that moves the setting",B:"branch, the signal out"}[id];
 if(/^x(room|duct|well|out)$/.test(t)&&id==="B")return "its signal";
 if(two)return {A:"one signal in",C:"the other signal in",B:"signal out"}[id];if(["rev","booster","ratio"].includes(t))return id==="P"?"signal in":"signal out";if(t==="grad"||t==="ip")return "signal out";
 if(t==="swr")return {P:"signal that switches it",X:"joined to COM on a high signal",Y:"joined to COM on a low signal",C:"to the device"}[id];
 if(t==="ep")return {E:"coil",NC:"joined to COM while the coil is on",C:"to the device",NO:"joined to COM while the coil is off"}[id];
 if(t==="pe")return {P:"signal in",W:"contact that makes on a rise",Bk:"contact that breaks on a rise"}[id];
 if(MOVED.includes(t)&&id==="A")return "signal to the actuator";
 if(t==="v3")return {NO:"open to COM without air",NC:"shut without air",COM:"in the flow all the time"}[id];
 if(k==="ei")return t==="prv2"?"night signal from the clock":"power to run it";if(k==="eo")return t==="fan"?"contact, live while the fan runs":"contact";
 if(t==="boiler"||t==="conv"||t==="chiller")return id==="S"?"supply, water out":"return, water in";if(t==="pump")return id==="IN"?"suction, water in":"discharge, water out";
 if(t==="room")return id==="SA"?"supply air in":"return air out";if(t==="fan")return id==="D1"?"suction side":"discharge side";if(id==="IN")return "air in";if(id==="OUT")return "air out";
 if(t==="tee")return id==="C"?"branch":SIDE(p,q)+" side";if(["gauge","captank","thermo","dthermo","louver","exptank"].includes(t))return "its connection";
 return SIDE(p,q)+" side"}
const portShort=(p,id)=>{const q=portsOf(p).find(r=>r[0]===id),l=LETTER(p,q);return p.type==="xduct"||p.type==="xwell"?(id==="B"?"signal":portName(p,id)):l?l+(p.type==="tstat"||p.type==="rc"?id==="M"?" (main)":id==="B"?" (branch)":"":""):portName(p,id)};
const LINEN={air:"Air tube",water:"Water pipe",duct:"Duct",elec:"Wire"};

/* ---------- cards ---------- */
function openCard(t){V.from=V.ghost=null;S.card=t;V.sel=(t.p||t.l).id;V.paint();const el=$("sheet");el.hidden=false;card();if(wide()){const r=el.getBoundingClientRect();if(r.top<0||r.top>innerHeight-220)scrollBy({top:r.top-10,behavior:"smooth"})}else{el.scrollTop=0;document.body.style.setProperty("--sh",el.offsetHeight+"px");const b=t.p?{x:t.p.x,y:t.p.y,w:T[t.p.type].w,h:T[t.p.type].h}:null;if(b)peek(b)}}
/* on a phone the card covers the lower half: the board moves so that the part stays in sight */
function peek(b){const r=svg.getBoundingClientRect(),y=r.top+(b.y+b.h/2-Z.box.y)*Z.s,x=r.left+(b.x+b.w/2-Z.box.x)*Z.s,w=wrap.getBoundingClientRect();if(x<w.left+20||x>w.right-20)wrap.scrollLeft+=x-(w.left+w.right)/2;if(isBig()){if(y<w.top+40||y>w.bottom-40)wrap.scrollTop+=y-(w.top+w.bottom)/2;return}const top=innerHeight-$("sheet").offsetHeight;if(y+b.h/2*Z.s>top-10||y<40)window.scrollBy({top:y-Math.max(90,top*.45),behavior:"smooth"})}
function closeCard(){if(S.card){S.card=null;V.sel=null;V.paint()}$("sheet").hidden=true}
const seg=(name,opts,cur,data)=>`<div class="opts" role="group" aria-label="${name}">${opts.map(([v,s],i)=>`<button class="btn sm" ${data} data-i="${i}" aria-pressed="${cur===v}">${s}</button>`).join("")}</div>`;
/* a number with its unit, as a setting shows it: the unit stands in brackets behind the setting's name */
const setTxt=([,l,,,,st],v)=>{const m=l.match(/\(([^)]+)\)$/),u=m?m[1]:"";return u==="0 to 1"?pct(v):(st<1?v.toFixed(1):nfmt(v))+(u?(u==="°F"?"":" ")+u:"")};
/* one setting: a few choices are buttons, many a drop-down, a number a slider with a button at either end */
function setRow(p,[k,l,kind,a,b,st]){const v=p.st[k],id=`se-${p.id}-${k}`,m=l.match(/^(.*) \(([^)]+)\)$/),u=kind==="num"&&m?m[2]:"",n=u?m[1]:l,d=`data-set="${k}" data-p="${p.id}"`;
 if(kind==="sel"){const opts=a;return opts.length<=2||opts.every(o=>o[1].length<14)&&opts.length<=4?`<div class="setR"><span>${n}</span>${seg(n,opts,v,d)}</div>`:`<div class="setR"><label for="${id}">${n}</label><select id="${id}" ${d}>${opts.map((o,i)=>`<option value="${i}"${o[0]===v?" selected":""}>${o[1]}</option>`).join("")}</select></div>`}
 return `<div class="setR num"><label for="${id}">${n}</label><output>${setTxt([k,l,kind,a,b,st],+v||0)}</output><span class="stp"><button class="btn sm" ${d} data-by="-1" aria-label="${n}, less">−</button><input type="range" id="${id}" ${d} min="${a}" max="${b}" step="${st}" value="${v}"><button class="btn sm" ${d} data-by="1" aria-label="${n}, more">+</button></span></div>`}
const SHAPED=["lay","flip","up","down","vert","pos","posL","pipes","body"];
/* a setting was changed, on a card or in the panel */
function setTo(p,k,v,done){const B=BD();if(p.st[k]===v)return;if(done&&(joins()))undoPut();p.st[k]=v;if(k==="cutIn"&&p.st.cutOut<v+5)p.st.cutOut=v+5;if(k==="cutOut"&&p.st.cutIn>v-5)p.st.cutIn=v-5;
 if(SHAPED.includes(k)){B.changed();redraw()}else{V.paint(true);if(S.mode==="own")ownSave();else stale()}}
function card(){const c=S.card;if(!c)return;if(c.l)return lineCard(c.l);const p=c.p,B=BD(),t=T[p.type],C=CARD[p.type]||{},m=S.mode,hid=calling(),can=settable(p),kinds=V.kinds;$("sheetT").textContent=p.label||t.name;
 const fit=portsOf(p).filter(q=>q[1]!=null&&!portIdle(p,q[0]));
 const rows=fit.map(q=>{const l=LETTER(p,q),on=B.linkAt(p,q[0]),k=q[4]==="eo"||q[4]==="ei"?"elec":q[4],own=on.filter(x=>!x.lock);
  return `<li><span class="ftL ${q[4]}">${l||""}</span><span class="ftN">${portName(p,q[0])}</span>${hid?`<button class="btn sm" data-a="probe" data-t="${q[0]}">${k==="air"?"Gauge":k==="elec"?"Volt meter":"Thermometer"}</button>`:`<b data-v="${q[0]}"></b>${joins()&&(!kinds||kinds.has(k))?own.length?`<button class="btn sm" data-a="off" data-t="${q[0]}">Take off</button>`:on.length&&k!=="air"&&k!=="elec"?"":`<button class="btn sm" data-a="from" data-t="${q[0]}">Join</button>`:""}`}</li>`}).join("");
 const set=(t.settings||[]).filter(s=>(can===null||can.includes(s[0]))&&setFits(p,s[0])),F=C.faults||[],src=(C.src||[]).map(k=>PSRC[k]).filter(Boolean),
  about=`${C.w?`<h4>How it works</h4><p>${C.w}</p>`:""}${C.y?`<h4>Normal</h4><p>${C.y}</p>`:""}${C.f?`<h4>What goes wrong</h4><p>${C.f}</p>`:""}${BK.learn(p.type)}${src.length?`<details class="srcs"><summary>Sources</summary><ul>${src.map(q=>`<li>${q[1]?`<a href="${q[1]}" target="_blank" rel="noopener">${esc(q[0])}</a>`:esc(q[0])}</li>`).join("")}</ul></details>`:""}`;
 $("sheetB").innerHTML=`<p>${C.s||esc(t.name)+"."}</p><p id="cLook" class="cLook"></p>${rows?`<ul class="ft">${rows}</ul>`:""}
 ${set.length?`<h4>${hid?"Try it":"Settings"}</h4>${set.map(s=>setRow(p,s)).join("")}`:""}
 ${m==="own"?`<div class="setR"><label for="cName">Name</label><input id="cName" maxlength="40" value="${esc(p.label)}"></div><div class="btns">${fit.length&&!["room","tee"].includes(p.type)||p.type==="tee"?`<button class="btn sm" data-a="flip">Turn it around</button>`:""}<button class="btn sm" data-a="copy">One more of these</button><button class="btn sm danger" data-a="drop">Take it off the board</button></div>`:""}
 ${(m==="run"||m==="own")&&F.length?`<h4>Break it</h4><div class="opts col">${[[null,"Works as it should"],...F].map(([f,s])=>`<button class="btn sm" data-a="fault" data-v="${f||""}" aria-pressed="${(p.st.fault||null)===f}">${s}</button>`).join("")}</div>`:""}
 ${hid?`<details class="srcs"><summary>How it works</summary>${about}</details>`:about}`;cardLive()}
/* settings that mean nothing the way the part is set */
const setFits=(p,k)=>{const s=p.st;if(["pstart","pspan"].includes(k))return !!s.pos;if(k==="spring"&&s.pos)return true;if(k==="spN")return s.mode==="dn";if(["oaLo","spLo","oaHi","spHi"].includes(k))return BD().isLinked(p,"MA")||S.mode==="build";if(k==="sp"&&p.type==="rc")return !BD().isLinked(p,"MA");return true};
function lineCard(l){const B=BD(),a=B.byId(l.a.p),b=B.byId(l.b.p);if(!a||!b)return closeCard();const w=(p,t)=>`${esc(p.label||T[p.type].short)}, ${portShort(p,t)}`,edit=joins()&&!l.lock;$("sheetT").textContent=LINEN[l.k];
 $("sheetB").innerHTML=`<ul class="ft"><li><span class="ftN">${w(a,l.a.t)}</span><b data-v="a"></b></li><li><span class="ftN">${w(b,l.b.t)}</span><b data-v="b"></b></li></ul><p id="cLook" class="cLook"></p>
 ${edit?`<div class="btns"><button class="btn sm danger" data-a="cut">Take this ${l.k==="air"?"tube":l.k==="water"?"pipe":l.k==="duct"?"duct":"wire"} off</button></div>`:joins()&&l.lock?`<p class="pnS">This one is given. Leave it as it is.</p>`:""}
 ${l.k==="air"&&(S.mode==="run"||S.mode==="own")?`<h4>Break it</h4>${seg("Leak",[[null,"No leak"],["small","Small leak"],["big","Big leak"]],l.leak||null,'data-a="leak"')}<div class="opts"><button class="btn sm" data-a="kink" aria-pressed="${!!l.kink}">Pinched shut</button></div>`:""}`;cardLive()}
const flowTxt=(B,p,t)=>{const k=B.kind(p,t),q=Math.abs(B.q(p,t));return k==="water"?q>.05?` · ${q.toFixed(1)} gpm`:" · no flow":k==="duct"?` · ${nfmt(q)} CFM`:""};
function cardLive(){const c=S.card;if(!c||$("sheet").hidden)return;const B=BD(),el=$("sheetB");if(c.p){const p=c.p,t=T[p.type];put($("cLook"),t.look?t.look(p):"");if(!calling())el.querySelectorAll("b[data-v]").forEach(b=>put(b,readAt(B,p,b.dataset.v)+flowTxt(B,p,b.dataset.v)))}
 else{const l=c.l,a=B.byId(l.a.p),b=B.byId(l.b.p);if(!a||!b)return;[["a",a,l.a.t],["b",b,l.b.t]].forEach(([k,p,t])=>{const e=el.querySelector(`b[data-v="${k}"]`);if(e)put(e,readAt(B,p,t)+(k==="a"?flowTxt(B,p,t):""))});put($("cLook"),l.k==="air"&&l.leak?"Air hisses out of it.":l.k==="air"&&l.kink?"It is pinched flat.":"")}}

/* ---------- joining fittings ---------- */
const free1=(B,p,t)=>{const k=B.kind(p,t);return k==="air"||k==="eo"||!B.isLinked(p,t)};
function setFrom(p,t,quiet){const B=BD();if(V.kinds&&!V.kinds.has(["eo","ei"].includes(B.kind(p,t))?"elec":B.kind(p,t)))return;if(!free1(B,p,t)&&B.linkAt(p,t).length){const l=B.linkAt(p,t)[0];if(!quiet)openCard({l});return}
 closeCard();V.from={p,t};V.ghost=null;V.paint();if(!quiet)say(`<b>${esc(p.label||T[p.type].short)}, ${portShort(p,t)}.</b> Now ${touch()?"tap":"click"} the fitting it goes to.`,"",{t:"Cancel",f:()=>{V.from=V.ghost=null;V.paint()}})}
const KINDN={air:"an air fitting",water:"a water pipe",duct:"a duct",eo:"a contact",ei:"a coil or a switch input"};
function tryJoin(p,t){const B=BD(),f=V.from;V.from=V.ghost=null;BK.hush();if(!f||f.p===p&&f.t===t){V.paint();return false}
 const ka=B.kind(f.p,f.t),kb=B.kind(p,t);if(f.p===p){say("Both ends are on the same part.","bad");V.paint();return false}
 if(!linkKind(ka,kb)){say(ka==="eo"&&kb==="eo"?"Both are contacts. A wire goes from a contact to a coil or a switch input.":ka==="ei"&&kb==="ei"?"Both need power. A wire goes from a contact to one of them.":`That is ${KINDN[kb]}, and this is ${KINDN[ka]}. They don't fit together.`,"bad");V.paint();return false}
 if(!free1(B,p,t)&&kb!=="ei"||kb==="ei"&&B.isLinked(p,t)){say(kb==="water"?"There is already a pipe on that port. Use a pipe tee to branch off.":kb==="duct"?"There is already a duct on that opening.":"There is already a wire on it.","bad");V.paint();return false}
 if(B.links.some(l=>l.a.p===f.p.id&&l.a.t===f.t&&l.b.p===p.id&&l.b.t===t||l.b.p===f.p.id&&l.b.t===f.t&&l.a.p===p.id&&l.a.t===t)||ka==="air"&&B.netOf(f.p,f.t)===B.netOf(p,t)){say("These two are joined already.","");V.paint();return false}
 undoPut();B.join(f.p,f.t,p,t);redraw();panel();return true}
/* the one fitting of a part that the line in your hand fits on */
const onlyFit=p=>{const B=BD(),f=V.from,k=B.kind(f.p,f.t),l=portsOf(p).filter(q=>q[1]!=null&&!portIdle(p,q[0])&&linkKind(k,q[4])&&(k==="air"?!B.isLinked(p,q[0]):free1(B,p,q[0])));return l.length===1?l[0][0]:null};
function cutLine(l){undoPut();BD().cut(l);closeCard();redraw();panel()}

/* ---------- pressing and dragging on the board ---------- */
function press(h,u){const B=BD();
 if(V.from){if(h&&h.k==="port")return void tryJoin(h.p,h.t);if(h&&h.k==="part"&&h.p!==V.from.p&&h.p.type!=="room"){const t=onlyFit(h.p);if(t)return void tryJoin(h.p,t);say("Which fitting? The ones that fit are lit.","");return}V.from=V.ghost=null;BK.hush();V.paint();return}
 if(!h){closeCard();if(V.marks.length){V.marks=[];V.paint()}return}
 if(calling()){if(h.k==="line"){const l=h.l,e=h.at.f<.5?l.a:l.b;closeCard();probe(B.byId(e.p),e.t,h.at,l)}else{openCard({p:h.p});lookAt(h.p)}return}
 if(h.k==="port")setFrom(h.p,h.t);else if(h.k==="line")openCard({l:h.l});else openCard({p:h.p})}
let dn=null;const tol=e=>(e.pointerType==="touch"?17:9)/Z.s;
function clearDrag(){if(!dn)return;if(dn.drag==="line"){V.ghost=null;if(!dn.was)V.from=null}V.paint()}
svg.addEventListener("pointerdown",e=>{if(e.button||dn||S.calls.busy)return;const u=Z.at(e.clientX,e.clientY),h=V.hit(u.x,u.y,tol(e),joins());dn={id:e.pointerId,x:e.clientX,y:e.clientY,u,h,t:e.pointerType,was:!!V.from,can:h&&h.k==="port"?"line":h&&h.k==="part"&&S.mode==="own"&&!(e.pointerType==="touch"&&h.p.type==="room"&&V.sel!==h.p.id)?"part":e.pointerType==="touch"?null:"pan"}});
svg.addEventListener("pointermove",e=>{if(!dn||e.pointerId!==dn.id){if(!dn&&V.from&&e.pointerType!=="touch"){const u=Z.at(e.clientX,e.clientY);V.ghost=u;V.paint()}return}
 const u=Z.at(e.clientX,e.clientY);if(!dn.drag){if(Math.hypot(e.clientX-dn.x,e.clientY-dn.y)<6||!dn.can)return;dn.drag=dn.can;try{svg.setPointerCapture(e.pointerId)}catch(_){}
  if(dn.drag==="line"){setFrom(dn.h.p,dn.h.t,true);if(!V.from){dn.can=dn.drag=null;return}BK.hush()}
  if(dn.drag==="part"){undoPut();closeCard();const p=dn.h.p,B=BD();dn.set=p.type==="room"?[p,...B.parts.filter(q=>B.roomOf(q)===p)]:[p];dn.at=dn.set.map(q=>[q.x,q.y]);V.sel=p.id}
  if(dn.drag==="pan"){dn.sx=wrap.scrollLeft;dn.sy=wrap.scrollTop;wrap.classList.add("pan")}}
 if(dn.drag==="line"){V.ghost=u;V.paint()}
 else if(dn.drag==="pan"){wrap.scrollLeft=dn.sx-(e.clientX-dn.x);wrap.scrollTop=dn.sy-(e.clientY-dn.y)}
 else if(dn.drag==="part"){dn.mx=u.x-dn.u.x;dn.my=u.y-dn.u.y;if(!dn.raf)dn.raf=requestAnimationFrame(()=>{if(!dn)return;dn.raf=0;movePart()})}});
function movePart(){const B=BD();let dx=snap10(dn.mx),dy=snap10(dn.my);dn.set.forEach((p,i)=>{const t=T[p.type],[x,y]=dn.at[i];dx=clampv(dx,-x,1600-t.w-x);dy=clampv(dy,-y,1000-t.h-y)});let ch=false;dn.set.forEach((p,i)=>{const x=dn.at[i][0]+dx,y=dn.at[i][1]+dy;if(p.x!==x||p.y!==y){p.x=x;p.y=y;ch=true}});if(ch){B.changed();V.sync(false);V.paint(true)}}
/* ducts that come to lie end to end are joined */
function snapDucts(p){const B=BD();portsOf(p).filter(q=>q[4]==="duct"&&q[1]!=null).forEach(q=>{if(B.isLinked(p,q[0]))return;const a=B.pos(p,q[0]);let best=null,bd=26;B.parts.forEach(o=>{if(o===p)return;portsOf(o).forEach(r=>{if(r[4]!=="duct"||r[1]==null||B.isLinked(o,r[0]))return;const b=B.pos(o,r[0]),d=Math.hypot(a.x-b.x,a.y-b.y),face=(pdir(p,q)+2)%4===pdir(o,r);if(face&&d<bd){bd=d;best=[o,r[0],b]}})});
  if(best){p.x+=best[2].x-a.x;p.y+=best[2].y-a.y;B.changed();B.join(p,q[0],best[0],best[1]);say(`Joined to <b>${esc(best[0].label||T[best[0].type].short)}</b>.`,"ok")}})}
svg.addEventListener("pointerup",e=>{if(!dn||e.pointerId!==dn.id)return;const d=dn,u=Z.at(e.clientX,e.clientY);dn=null;wrap.classList.remove("pan");
 if(!d.drag){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<9)press(d.h,d.u);return}
 if(d.drag==="line"){const h=V.hit(u.x,u.y,tol(e)*1.5,true),f=V.from;V.ghost=null;if(h&&h.k==="port"&&!(h.p===f.p&&h.t===f.t))tryJoin(h.p,h.t);else if(h&&h.k==="part"&&h.p!==f.p&&h.p.type!=="room"){const t=onlyFit(h.p);if(t)tryJoin(h.p,t);else{V.from=null;V.paint();say("Drop it on one of the fittings.","")}}else{V.from=null;V.paint()}}
 else if(d.drag==="part"){if(d.raf)cancelAnimationFrame(d.raf);if(d.mx!=null){dn=d;movePart();dn=null}snapDucts(d.h.p);V.sync(false);V.sel=null;V.paint(true);ownFit();ownSave()}});
svg.addEventListener("pointercancel",e=>{if(dn&&e.pointerId===dn.id){const d=dn;clearDrag();dn=null;wrap.classList.remove("pan");if(d.drag==="part"){d.set.forEach((p,i)=>{[p.x,p.y]=d.at[i]});S.own.undo.pop();BD().changed();V.sync(false);V.paint(true);bar()}}});
/* a finger on a fitting, or on a part of my board, moves that and not the page */
svg.addEventListener("touchstart",e=>{if(e.touches.length!==1)return;const t=e.touches[0],u=Z.at(t.clientX,t.clientY),h=V.hit(u.x,u.y,17/Z.s,joins());if(h&&(h.k==="port"||h.k==="part"&&S.mode==="own"&&(h.p.type!=="room"||V.sel===h.p.id)))e.preventDefault()},{passive:false});
svg.addEventListener("keydown",e=>{if(e.key!=="Enter"&&e.key!==" ")return;const g=e.target.closest(".part");if(!g)return;e.preventDefault();const p=BD().byId(g.dataset.p);if(!p)return;if(V.from)return press({k:"part",p});if(calling()){openCard({p});lookAt(p)}else openCard({p});$("sheetX").focus()});
/* a part dragged from the list onto the board */
let pd=null;$("pan").addEventListener("pointerdown",e=>{const b=e.target.closest(".palB");if(!b||e.pointerType==="touch"||e.button)return;pd={t:b.dataset.v,x:e.clientX,y:e.clientY,b}});
addEventListener("pointermove",e=>{if(!pd)return;if(!pd.g&&Math.hypot(e.clientX-pd.x,e.clientY-pd.y)>8){const d=T[pd.t],g=pd.g=document.createElement("div");g.className="palG";g.innerHTML=PICS[pd.t];g.firstChild.style.width=(d.w+12)*Z.s+"px";document.body.appendChild(g)}if(pd.g){pd.g.style.left=e.clientX+"px";pd.g.style.top=e.clientY+"px"}});
addEventListener("pointerup",e=>{if(!pd)return;const d=pd;pd=null;if(!d.g)return;d.g.remove();const r=wrap.getBoundingClientRect();if(e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom){const p=ownAdd(d.t,Z.at(e.clientX,e.clientY));snapDucts(p);V.sync(false);ownSave()}skipAdd=d.b;setTimeout(()=>{skipAdd=null},60)});
let skipAdd=null;

/* ---------- buttons ---------- */
const pause=on=>{S.paused=on;$("run").textContent=on?"Go on":"Pause";$("run").setAttribute("aria-pressed",on)};
const ACT={
 spot(d){if(d.i==null)return Z.toFit();const z=SYS[sysNow()].zoom[d.i];Z.show({x:z[1],y:z[2],w:z[3],h:z[4]},1.7)},
 pick(d){const i=d.i;if(S.mode==="run")runLoad(i);else if(S.mode==="build")jobOpen(+i);else if(S.mode==="drill")drillOpen(+i);else{S.calls.sys=i;callsIdle()}},
 mode(d){setMode(d.m)},try(d){runTry(+d.i)},back(){runLoad(S.run.k)},job(d){setMode("build",+d.i+1)},async take(){const k=S.run.k;if(!S.own.open){S.own.open=true;const o=keep.get("pn-board",null),C=o&&boardRead(o);if(C)S.own.B=C}if(S.own.B.parts.length&&!await BK.ask({t:"Take this system to my board?",p:"What is on your board now goes away. Undo brings it back.",yes:"Take it there",no:"Keep my board"}))return;const C=S.run.B.clone();ownFrom(C);say("This is your own copy. Change whatever you like.","ok")},
 test(){S.mode==="build"?jobTest():drillTest()},hint(){M().hint=Math.min(3+(S.mode==="build"?1:0),(M().hint||0)+1);if(S.mode==="build")M().hint=Math.min(M().hint,JOBS[S.build.i].hints.length);panel();const l=$("pan").querySelector(".hints li:last-child");if(l)l.scrollIntoView({block:"nearest",behavior:"smooth"})},
 showme(){if(S.mode==="build"){const J=JOBS[S.build.i];undoPut();showMe(B=>{const miss=J.sol.some(s=>!isMade(B,s));if(miss&&!S.build.clean){S.build.clean=true;B.links.filter(l=>!l.lock).forEach(B.cut)}return jobSolve(B,J,true)},"That's one way to do it. Press <b>Start over</b> and do it yourself.").then(()=>{S.build.clean=false})}else{undoPut();S.drill.clean=false;showMe(B=>{if(!S.drill.clean){S.drill.clean=true;if(S.drill.sol.some(s=>!isMade(B,s)))B.links.filter(l=>!l.lock).forEach(B.cut)}return drillSolve(B)},"That's how it goes. Press <b>Start over</b> and do it yourself.")}},
 tidy(d,b){const v=BD().key("v");v.st.lay=S.drill.lay;BD().changed();V.sync(true);grow();V.paint(true);b.parentNode.previousElementSibling.textContent="The same piping with a valve whose NO and NC have changed places. No pipes cross, as in the class textbook.";b.parentNode.remove();S.drill.out=$("out").innerHTML},
 again(){S.mode==="build"?jobOpen(S.build.i):drillOpen(S.drill.i)},act(d){undoPut();S.drill.act=d.v;Object.assign(BD().key("ts").st,{act:d.v,ask:false});stale();V.paint(true);panel()},
 call(){const l=callPool();callOpen(l[Math.floor(Math.random()*l.length)])},ans(d){callAnswer(d.v)},giveup(){callDone(false)},mend(){const C=S.calls;callMend(C.B,C.c);C.fixed=true;speedTo(60,true);pause(false);V.sync(false);panel();if(!wide())$("drawing").scrollIntoView({block:"start",behavior:"smooth"})},
 tab(d){S.own.tab=d.v;if(d.v!=="check"&&V.marks.length){V.marks=[];V.paint()}panel()},cat(d){S.own.cat=+d.i;panel()},add(d,b){if(skipAdd===b)return;ownAdd(d.v)},lint,mark(d){const p=BD().byId(d.p);if(p){V.marks=[{p:p.id,c:""}];openCard({p});if(!Z.isFit)Z.show({x:p.x-120,y:p.y-100,w:T[p.type].w+240,h:T[p.type].h+200},Z.s)}},
 link:copyLink,save(){fileOut("pneumatic-board.json","application/json",S.own.B.dump())},open(){$("file").click()},empty(){ownStart()},start(d){ownStart(d.v)},keepit(){S.own.guest=false;ownSave();panel();say("Saved. This is your board now.","ok")},mine(){const o=keep.get("pn-board",null),C=o&&boardRead(o);S.own.guest=false;S.own.B=C||mkBoard();S.own.undo=[];show()},
 probe(d){const p=S.card.p;probe(p,d.t,null,BD().linkAt(p,d.t)[0])},from(d){const p=S.card.p;setFrom(p,d.t)},off(d){const p=S.card.p,l=BD().linkAt(p,d.t).filter(x=>!x.lock).pop();if(l){undoPut();BD().cut(l);redraw();panel();card()}},cut(){cutLine(S.card.l)},
 leak(d){const l=S.card.l;l.leak=[null,"small","big"][d.i]||undefined;if(S.mode==="own")ownSave();V.paint(true);card()},kink(){const l=S.card.l;l.kink=!l.kink||undefined;BD().changed();redraw();card()},
 fault(d){const p=S.card.p;p.st.fault=d.v||null;p.st.over=0;if(!d.v){p.st.lock=false;p.st.wet=0;p.st.water=0}if(p.st.fault==="stuck"||p.st.fault==="linkage")p.st.stuckAt=p.st.open;if(S.mode==="own")ownSave();V.paint(true);card()},
 flip(){const p=S.card.p;undoPut();if(p.type==="tee")p.st.up=!p.st.up;else if(p.type==="plen")p.st.down=!p.st.down;else p.st.flip=!p.st.flip;BD().changed();redraw();card()},
 copy(){const p=S.card.p,q=ownAdd(p.type);const st=JSON.parse(JSON.stringify(p.st));Object.assign(q.st,st);BD().changed();redraw();openCard({p:q})},drop(){const p=S.card.p;undoPut();BD().drop(p);closeCard();redraw();say(`<b>${esc(p.label)}</b> is off the board.`,"",{t:"Undo",f:undo})}};
document.addEventListener("click",e=>{if(S.calls.busy)return;const b=e.target.closest("[data-a]");if(b&&!b.disabled&&ACT[b.dataset.a]){ACT[b.dataset.a](b.dataset,b);return}
 const s=e.target.closest("button[data-set]");if(s){const p=BD().byId(s.dataset.p),k=s.dataset.set,d=p&&T[p.type].settings.find(q=>q[0]===k);if(!d)return;if(d[2]==="sel")setTo(p,k,d[3][s.dataset.i][0],true);else setTo(p,k,+clampv((+p.st[k]||0)+s.dataset.by*d[5],d[3],d[4]).toFixed(2),true);redo(s);return}
 const m=e.target.closest("#modes button");if(m){setMode(m.dataset.m);return}
 switch(e.target.id){case "run":pause(!S.paused);break;case "airOff":{const B=BD();B.off=!B.off;offLabel();if(S.paused)pause(false);break}case "zIn":Z.zoom(Z.s*1.25);break;case "zOut":Z.zoom(Z.s/1.25);break;case "undo":undo();break;case "sheetX":closeCard();break;
  case "big":big(!isBig());break;case "diag":V.diag=!V.diag;V.sync(true);bar();break;case "print":window.print();break;case "png":savePng();break;
  case "theme":{const r=document.documentElement,dark=r.dataset.theme?r.dataset.theme==="dark":matchMedia("(prefers-color-scheme:dark)").matches;r.dataset.theme=dark?"light":"dark";try{localStorage.setItem("hvac-theme",r.dataset.theme)}catch(e){}break}}});
/* after a setting: the card and the panel show it, and the button that was pressed keeps the focus */
function redo(from){const q=from&&from.dataset?`[data-set="${from.dataset.set}"][data-p="${from.dataset.p}"]${from.dataset.by?`[data-by="${from.dataset.by}"]`:from.dataset.i!=null?`[data-i="${from.dataset.i}"]`:""}`:null,inCard=from&&$("sheet").contains(from);if(S.card)card();if(S.mode==="build")panel();const b=q&&(inCard?$("sheet"):$("pan")).querySelector(q);if(b)b.focus({preventScroll:true})}
document.addEventListener("input",e=>{const t=e.target;if(t.dataset.sl){const k=t.dataset.sl,v=+t.value;SL[k][6](BD(),v);const o=$("so-"+k);if(o)o.textContent=SLV(k,v);if(S.mode==="own")ownSave();V.paint(true);return}
 if(t.type==="range"&&t.dataset.set){const p=BD().byId(t.dataset.p),d=p&&T[p.type].settings.find(q=>q[0]===t.dataset.set);if(!d)return;if(!t._u){t._u=1;if(joins())undoPut()}setTo(p,t.dataset.set,+t.value);t.closest(".setR").querySelector("output").textContent=setTxt(d,+t.value);return}
 if(t.id==="cName"&&S.card){S.card.p.label=t.value.replace(/[<>&"]/g,"");$("sheetT").textContent=S.card.p.label||T[S.card.p.type].name;redraw()}});
document.addEventListener("change",e=>{const t=e.target;if(t.tagName==="SELECT"&&t.dataset.set){const p=BD().byId(t.dataset.p),d=T[p.type].settings.find(q=>q[0]===t.dataset.set);setTo(p,t.dataset.set,d[3][+t.value][0],true);redo(t)}else if(t.type==="range"&&t.dataset.set){t._u=0;if(S.card)card()}else if(t.id==="speed"){S.speed=+t.value;t.blur()}else if(t.id==="file"&&t.files[0]){fileIn(t.files[0]);t.value=""}});
document.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){const b=e.target.closest&&e.target.closest('li[data-a]');if(b){e.preventDefault();ACT[b.dataset.a](b.dataset,b)}}
 if(e.key==="Escape"){if(V.from){V.from=V.ghost=null;BK.hush();V.paint()}else if(S.card)closeCard();else if(isBig())big(false)}
 if((e.key==="Delete"||e.key==="Backspace")&&S.mode==="own"&&S.card&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();S.card.p?ACT.drop():cutLine(S.card.l)}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"&&joins()&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();undo()}});

/* the drawing with symbols as a picture file */
function savePng(){const b=V.box(24),k=Math.min(3,3200/b.w),c=svg.cloneNode(true);c.setAttribute("viewBox",`${b.x} ${b.y} ${b.w} ${b.h}`);c.setAttribute("width",b.w*k);c.setAttribute("height",b.h*k);c.removeAttribute("style");c.querySelectorAll(".hit,.hl,.dots,.ly-port,.ly-mark,.ly-note").forEach(e=>e.remove());
 const st=document.createElementNS("http://www.w3.org/2000/svg","style");st.textContent=`:root,svg{--display:"Barlow Condensed","Arial Narrow",Arial;--mono:Consolas,monospace;--pnwall:#fff;--paper:#fff}`+[...document.styleSheets].flatMap(s=>{try{return [...s.cssRules].map(r=>r.cssText)}catch(e){return []}}).filter(r=>/^(#board|\.(nm|ln|tee|teew|ly-))/.test(r)).join("");c.id="board";c.insertBefore(st,c.firstChild);
 const img=new Image();img.onload=()=>{const q=document.createElement("canvas");q.width=b.w*k;q.height=b.h*k;const x=q.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,q.width,q.height);x.drawImage(img,0,0,q.width,q.height);fileOut("pneumatic-diagram.png","image/png",q.toDataURL("image/png"));say("Saved as <b>pneumatic-diagram.png</b>.","ok")};img.onerror=()=>say("The picture could not be made in this browser. Use Print instead.","bad");img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(c))}

/* ---------- time ---------- */
let last=0,pt=0,lt=0;function loop(t){requestAnimationFrame(loop);const dt=Math.min(.1,Math.max(0,(t-last)/1000));last=t;if(!dt||document.hidden)return;if(!S.paused&&!S.calls.busy)BD().tick(dt*S.speed);V.spin(S.paused?0:dt);if(t-pt>90){pt=t;V.paint()}if(t-lt>220){lt=t;live()}}
let rw=innerWidth;addEventListener("resize",()=>{const w=innerWidth;if(w===rw&&!wide())return;rw=w;if(Z.isFit||wide())frame()});
addEventListener("hashchange",()=>{if(!hashOwn)fromHash()});
try{const t=localStorage.getItem("hvac-theme")||localStorage.getItem("wt-theme");if(t)document.documentElement.dataset.theme=t}catch(e){}
/* a board in a link takes a moment to unpack: things start to move when it is there */
fromHash().then(()=>requestAnimationFrame(loop));
/* the real fonts change how high the header is */
document.fonts&&document.fonts.ready.then(()=>{if(Z.isFit||wide())frame();V.paint(true);nav()});
window.__pn={S,V,Z,T,SYS,JOBS,CALLS,FIGS,WHY,CARD,PSRC,BK,simText:[mkBoard,xmtrAir,relay].join("\n"),mkBoard,loadSys,jobLoad,figBuild,drillTests,callLoad,callProved,press,setMode,jobSolve,drillSolve,callOpen,callAnswer,callMend,boardRead,boardCheck,ownAdd,setTo,get B(){return BD()}};

/* ---------- disclaimer + feedback (FB-Enable) ---------- */
const FEEDBACK={form:"https://docs.google.com/forms/d/e/1FAIpQLScaqpadGdwDY_CanACDH3X_ZAQ44LzrCwDYcaxIuaxYk6A5UA/viewform",entry:"entry.249128714"};
const DISC_VER="1";
let CM=null,cmState="off";
(async()=>{try{if(window.claude&&window.claude.use){CM=await window.claude.use("comments");if(CM){try{cmState=await CM.canSendToClaude()}catch(e){cmState="off"}}}}catch(e){CM=null}})();
async function refreshFb(){if(CM){try{cmState=await CM.canSendToClaude()}catch(e){cmState="off"}}const to=CM&&cmState==="available";$("fbTo").textContent=to?"Sends straight to Claude as a comment on this page.":"No sign-in needed.";$("fbSend").textContent=to?"Send to Claude":"Send"}
const fbWhere=()=>S.mode==="run"?"ready system "+SYS[S.run.k].n:S.mode==="build"?"build job "+(S.build.i+1):S.mode==="drill"?"3-way drill "+S.drill.i:S.mode==="calls"?"service call"+(S.calls.c?" "+S.calls.i:"s"):`my board, ${S.own.B.parts.length} parts`;
async function sendFb(){const msg=$("fbMsg").value.trim();if(!msg){$("fbStatus").textContent="Please write something first.";return}
 const text=`[${$("fbType").value}] ${msg}\n\nFrom: ${$("fbName").value.trim()||"anonymous"}\nContext: Pneumatic Builder, ${fbWhere()}, ${navigator.userAgent}`;
 $("fbSend").disabled=true;$("fbStatus").textContent="Sending...";
 try{if(CM&&cmState==="available"){try{const anchor=await CM.anchorFor($("drawing"));await CM.sendToClaude({anchor,text:text.slice(0,3900)});$("fbStatus").textContent="Sent to Claude.";$("fbMsg").value="";setTimeout(()=>$("fb").hidden=true,1500);return}
   catch(e){if(e&&e.code==="consent_required"){$("fbStatus").textContent="Not sent: allow comments for this page when asked, then press Send again.";return}
    if(e&&!["claude_unavailable","capability_removed","forbidden"].includes(e.code)){$("fbStatus").textContent=`Couldn't send to Claude (${e.code||"error"}). Press Send again to use the form.`;cmState="off";return}cmState="off"}}
  const body=new URLSearchParams();body.append(FEEDBACK.entry,"[Pneumatics] "+text);await fetch(FEEDBACK.form.replace(/\/viewform.*$/,"/formResponse"),{method:"POST",mode:"no-cors",body});
  $("fbStatus").textContent="Thanks, it was sent.";$("fbMsg").value="";setTimeout(()=>$("fb").hidden=true,1200)}
 catch(e){$("fbStatus").innerHTML=`Couldn't send from here. <a href="${FEEDBACK.form}" target="_blank" rel="noopener">Open the feedback form</a>.`}finally{$("fbSend").disabled=false}}
document.addEventListener("click",e=>{const id=e.target.id;
 if(id==="discOk"){$("disc").hidden=true;try{localStorage.setItem("pn-disc",DISC_VER)}catch(_){}}
 else if(id==="about")$("disc").hidden=false;
 else if(id==="feedback"){$("fbStatus").textContent="";refreshFb();$("fb").hidden=false;$("fbMsg").focus()}
 else if(id==="fbCancel")$("fb").hidden=true;else if(id==="fbSend")sendFb()});
{let seen=null;try{seen=localStorage.getItem("pn-disc")}catch(_){}if(seen!==DISC_VER)$("disc").hidden=false}
/* Escape closes the Feedback box, and the About box once the disclaimer has been accepted */
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;let ok=null;try{ok=localStorage.getItem("pn-disc")}catch(_){}
 if(!$("fb").hidden){$("fb").hidden=true;e.stopImmediatePropagation();return}
 if(!$("disc").hidden&&ok===DISC_VER){$("disc").hidden=true;e.stopImmediatePropagation()}},true);
})();
