/* ============ LADDER BUILDER: the four other tabs. This file goes into ladder.js at its second marker ============ */

/* ---------- reading practice ---------- */
const RD=k=>ROUNDS.find(r=>r.k===k);
/* the next question: of the kind that was chosen, or of any other kind than the last one. Not one of the last few again */
function rdNew(){const r=S.read,one=RD(r.k),was=r.R&&r.R.k;r.last=r.last||[];let R=null,D=null;for(let i=0;i<80&&!R;i++){D=one||mPick(ROUNDS.filter(q=>q.k!==was));const q=D.make(READ[D.k]||0);if(q&&(i>50||!r.last.includes(q.id)))R=q}
 R.k=D.k;R.B.idle=1;r.last=r.last.slice(-14).concat(R.id);Object.assign(r,{R,B:R.B,done:false,good:false,sel:new Set(),pick:-1,step:0,miss:0,bad:-1,mix:R.list?mix(R.list.map((_,i)=>i)):null});nav();speedTo(1);pause(false);rdShow();hash()}
/* the question lies on the bench again: its marks and the leads of the meter come with it */
function rdShow(){const R=S.read.R;U.rest=!S.read.done;if(R.leads){MT.fn="v";MT.wrap=1}show();if(R.leads){U.probes={...R.leads};MT.next="a";meterShow()}rdMarks()}
/* what the question points at, what has been chosen, and once it is answered what was right */
function rdMarks(){const r=S.read,R=r.R,m=new Map((R.mark||[]).map(p=>[p,"q"]));if(R.can){r.sel.forEach(p=>m.set(p,r.done?R.right.has(p)?"ok":"bad":""));if(r.done)R.right.forEach(p=>{if(!r.sel.has(p))m.set(p,"miss")})}U.marks=[...m].map(([p,c])=>({p,c}));paint(true)}
function rdTap(h){const r=S.read,R=r.R,p=h&&h.p;if(!p)return true;if(!R.can){say(rdW(R.list?"Tap the lines of the list in their order.":"Choose one of the answers. Once you have, you can press the parts."));return true}
 if(!R.can.has(p.id)){say(rdW(R.tip));return true}hush();if(R.one){r.sel=new Set([p.id]);rdDone(R.right.has(p.id));return true}if(r.sel.has(p.id))r.sel.delete(p.id);else r.sel.add(p.id);rdMarks();panel();return true}
/* answered: now the drawing comes to life, and everything on it can be pressed and measured */
function rdDone(good){const r=S.read,R=r.R;r.done=true;r.good=good;if(good){READ[R.k]=(READ[R.k]||0)+1;keep.set("ld-read",READ)}nav();U.rest=false;show({stay:true});rdMarks();if(R.after)R.B.after(1.5,()=>R.after(R.B));const o=(wide()?$("pan"):$("ask")).querySelector(".rdR");if(o)o.scrollIntoView({block:"nearest",behavior:"smooth"})}
/* with a mouse one clicks */
const rdW=s=>touch()?s:s.replace(/\bTap\b/g,"Click").replace(/\btap\b/g,"click");
const rdSvg=(q,c="")=>`<svg class="${c}" viewBox="${q.box}" aria-hidden="true">${q.svg}</svg>`;
const rdHead=R=>`<p class="rdK">${RD(R.k).n}</p>${R.big?`<div class="rdB">${rdSvg(R.big)}<div>`:""}${R.s?`<p class="pnP">${R.s}</p>`:""}<p class="rdT">${rdW(R.q)}</p>${R.big?"</div></div>":""}`;
const rdOpts=R=>{const r=S.read,st=i=>r.done?i===R.ok?" ok":i===r.pick?" no":" off":"";return R.opts?`<div class="${R.dock?"rdV":"rdG"}">${R.opts.map((q,i)=>`<button class="ansB${st(i)}" data-a="rdPick" data-i="${i}"${r.done?" disabled":""}${q.t?"":` aria-label="Symbol ${i+1}"`}>${q.svg?rdSvg(q):""}${q.t?`<span>${q.t}</span>`:""}</button>`).join("")}</div>`:""};
const rdList=R=>{const r=S.read;return R.list?`<div class="rdL">${(r.done?R.list.map((_,i)=>i):r.mix).map(i=>{const on=i<r.step||r.done;return `<button class="ansB${on?" ok":r.bad===i?" bad":""}" data-a="rdOrd" data-i="${i}"${on?" disabled":""}><i>${on?i+1:""}</i><span>${R.list[i]}</span></button>`}).join("")}</div>${r.done?"":`<p class="rdN" aria-live="polite">${r.bad<0?"":"Not yet. Something else has to happen before that."}</p>`}`:""};
/* the verdict and the reasons. A list that is done stands in its right order */
function rdSay(R){const r=S.read,n=R.can?[...R.right].filter(p=>r.sel.has(p)).length:0,w=R.can?r.sel.size-n:0;return r.good?"Right.":R.can&&!R.one?`${n} of ${R.right.size} found${w?`, ${w} ${w>1?"don't":"doesn't"} belong there`:""}.`:R.list?`In order, after ${r.miss} wrong ${r.miss>1?"tries":"try"}.`:"Not quite."}
const rdRes=R=>{const r=S.read;return `<div class="resG rdR${r.good?"":" may"}"><b>${rdSay(R)}</b>${R.why(r.sel).filter(Boolean).map(s=>`<p>${s}</p>`).join("")}${!r.good&&R.can?`<p class="pnS">On the drawing green is right, red is wrong, and a broken line shows what was missing.</p>`:""}<div class="btns"><button class="btn go" data-a="rdNext">Next question</button><button class="btn" data-a="rdRun">Watch this ladder run</button></div></div>`};
const rdOwn=R=>!!(R.list||R.opts&&!R.dock);/* its answers stand with the question, over the drawing, on a small screen */
function askRead(){const R=S.read.R;return R?rdHead(R)+(!wide()&&rdOwn(R)?rdOpts(R)+rdList(R)+(S.read.done?rdRes(R):""):""):""}
function panRead(){const r=S.read,R=r.R;if(!R)return "";const here=wide()||!rdOwn(R);return `<div class="group ask">${rdHead(R)}</div>${wide()?rdOpts(R)+rdList(R):""}
 ${!r.done&&R.can&&!R.one&&wide()?`<div class="btns"><button class="btn go" data-a="rdCheck"${r.sel.size?"":" disabled"}>${r.sel.size?`Check the ${r.sel.size} chosen`:"Check"}</button></div>`:""}${r.done&&here?rdRes(R):""}
 ${r.done?"":`<div class="btns"><button class="btn sm" data-a="rdNext">Another question</button></div>`}
 <div class="group"><h3>What you can practice</h3><ul class="rdH">${ROUNDS.map(q=>{const n=Math.min(3,READ[q.k]||0);return `<li data-a="pick" data-i="${q.k}" tabindex="0" role="button"><b>${q.n}</b><span>${q.d}</span><i aria-label="${n} of 3">${[0,1,2].map(i=>`<u${i<n?' class="on"':""}></u>`).join("")}</i></li>`}).join("")}</ul><p class="pnS">Three right answers fill the dots. The ladders get longer as you go on.</p></div>`}
/* on a small screen what has been chosen and the button to check it, or the answers, stand under the drawing */
function rdBar(){const r=S.read,R=r.R,n=r.sel.size;if(rdOwn(R))return "";if(r.done)return `<span class="${r.good?"rdOk":"rdNo"}"><b>${rdSay(R)}</b> ${(R.why(r.sel)[0]||"")}</span><button class="btn sm go" data-a="rdNext">Next</button>`;
 if(R.dock)return rdOpts(R);if(R.can)return `<span>${rdW(R.one?"Tap it on the drawing.":n?`<b>${n} chosen.</b> Tap one again to take it back.`:"Tap them on the drawing.")}</span>${R.one?"":`<button class="btn sm go" data-a="rdCheck"${n?"":" disabled"}>Check</button>`}`;return ""}
Object.assign(ACT,{rdNext(){rdNew();const a=wide()?$("drawing"):$("ask"),y=a.getBoundingClientRect().top;if(y<0||y>innerHeight*.6)a.scrollIntoView({block:"start",behavior:"smooth"})},
 rdCheck(){const r=S.read,R=r.R;if(!r.done&&r.sel.size)rdDone(r.sel.size===R.right.size&&[...r.sel].every(p=>R.right.has(p)))},
 rdPick(d){const r=S.read;if(r.done)return;r.pick=+d.i;rdDone(r.pick===r.R.ok)},
 rdOrd(d){const r=S.read,i=+d.i;if(r.done||i<r.step)return;if(i===r.step){r.step++;r.bad=-1;if(r.step>=r.R.list.length)return rdDone(!r.miss)}else{r.miss++;r.bad=i}panel()},
 rdRun(){setMode("run",S.read.R.sys)}});

/* ---------- drawing: the parts that wait, the one in the hand, the one that is chosen ----------
 On a wide screen the parts stand in the panel beside the drawing (#trayP), where nothing moves them, and the chosen one has its box right under the drawing (#tray). On a small one, and over the whole window, all of it is in #tray */
const roomy=()=>wide()&&!isBig(),tapW=()=>touch()?"Tap":"Click";
const symP=(p,c="")=>`<svg${c?` class="${c}"`:""} viewBox="-33 -34 66 64" aria-hidden="true">${ladSymOf(p,BD(),null)}</svg>`;
const waiting=B=>B.parts.filter(p=>T[p.type].cat&&p.type!=="fu"&&!dFind(B,p.id)),onPaper=B=>B.parts.filter(p=>T[p.type].cat&&p.type!=="fu"&&dFind(B,p.id));
const chosenP=()=>{const p=U.sel&&BD().byId(U.sel);return p&&T[p.type].cat&&dFind(BD(),p.id)?p:null};
const btnA=(a,s,c="")=>`<button class="btn sm${c}" data-a="${a}">${s}</button>`,trH=(s,b="")=>`<div class="trH"><p>${s}</p>${b}</div>`;
/* the box is written again only when it says something else, and never while somebody types in it or holds one of its parts */
function fill(e,h){if(!e||e._s===h||pd||e.contains(document.activeElement)&&/INPUT/.test(document.activeElement.tagName))return;const l=e.querySelector(".trL"),x=l?l.scrollLeft:0;e._s=h;e.innerHTML=nb(h);const n=e.querySelector(".trL");if(n)n.scrollLeft=x}
function tray(){const here=roomy(),h=drawing()?S.mode==="build"?trJob(here):trOwn(here):"",p=here&&h&&!U.arm&&!U.want?chosenP():null,u=here?p?pickBox(p):"":h;$("tray").hidden=!u;fill($("tray"),u);if(here)fill($("trayP"),h);document.querySelectorAll(".palB").forEach(b=>b.setAttribute("aria-pressed",!!U.arm&&U.arm.key==="new-"+b.dataset.v));$("drawing").closest(".ldw").classList.toggle("paper",drawing())}
/* a part was pressed on the drawing: its box says what can be done to it */
function picked(p){closeCard();hush();U.sel=p?p.id:null;paint(true);tray();if(p&&roomy())clear(p);return true}
/* the box under a tall drawing lies over its lower lines: the part it speaks of must stay in sight */
function clear(p){const b=VB.boxOf(p);if(!b)return;const y=$("board").getBoundingClientRect().top+(b.y+b.h-ZB.box.y)*ZB.s,top=$("dock").getBoundingClientRect().top;if(y>top-6)scrollBy({top:y-top+16,behavior:"smooth"})}
const armP=()=>U.arm&&(U.arm.id?BD().byId(U.arm.id):{type:U.arm.type,st:T[U.arm.type].init(),label:U.arm.label||T[U.arm.type].short,id:"arm"});
/* what can be done to the chosen part. Beside a wide drawing there is room for all of it, under a small one there is a card */
function pickBox(p){const can=settable(p),set=(T[p.type].set||[]).filter(s=>can===null||can.includes(s[0]));return `<div class="pkB"><div class="pkH">${symP(p)}<p><b>${lNm(p)}</b>, line ${lineOf(BD(),p.id)}<span>${T[p.type].name}</span></p>${btnA("aboutP","About it")}</div>${S.mode==="build"&&p.given?`<p class="pnS">It was there from the start and stays where it is.</p>`:LH.ownBox(p)}${set.map(s=>setRow(p,s)).join("")}</div>`}
const pickRow=p=>trH(`<b>${lNm(p)}</b>${S.mode==="build"&&p.given?" stays where it is.":""}`,(S.mode==="build"&&p.given?"":(S.mode==="own"?btnA("penBeside","Beside it"):"")+btnA("penMove",S.mode==="own"?"Move":"Move it")+btnA("penOff",S.mode==="own"?"Take off":"Take it off"))+btnA("aboutP",S.mode==="own"?"More":"About it"));
/* the parts of a job that aren't on the paper yet. Two of them may have the same name: a coil and its contact */
const kindW=p=>BD().parts.some(q=>q!==p&&q.label===p.label&&!T[p.type].letter&&!T[p.type].list)?T[p.type].coil?"coil":p.type==="olh"?"heater":"contact":"";
const chip=p=>`<button class="trC" data-drag data-a="hold" data-p="${p.id}" aria-pressed="${!!U.arm&&U.arm.id===p.id}" aria-label="${lNm(p)}: ${T[p.type].name}">${symP(p)}<span>${lNm(p)}${kindW(p)?` <small>${kindW(p)}</small>`:""}</span></button>`;
function trJob(here){const B=BD(),l=waiting(B),a=armP(),p=chosenP(),all=()=>trH("All parts are on the paper.",here?"":btnA("test","Test it"," go"));
 return (a?trH(`Now ${tapW().toLowerCase()} the place for <b>${lNm(a)}</b>.`,btnA("free","Cancel")):p&&!here?pickRow(p)+(l.length?"":all()):U.want?trH("Which one goes there?",btnA("free","Cancel")):l.length?trH(`<b>Parts to place.</b> ${tapW()} one, then its place on the drawing${here?", or drag it there":""}.`):all())+(l.length?`<div class="trL">${l.map(chip).join("")}</div>`:"")}
/* of my ladder: every part there is stands in a list */
function trOwn(here){const a=armP(),p=chosenP();return a?trH(`Now ${tapW().toLowerCase()} the place for <b>${lNm(a)}</b>.`,btnA("free","Cancel")):p&&!here?pickRow(p):U.want?trH("Which part goes there?",btnA("free","Cancel")+(here?"":btnA("parts","Choose"," go"))):here?trH(`${tapW()} a part, then the place it goes to. Or drag it there.`):trH(`Tap an empty place on a line, or`,btnA("parts","+ Add a part"," go"))}
/* under a small screen's drawing lies the list: with a part in the hand as much of the drawing as possible should stand above it */
function seePaper(){if(roomy()||isBig())return;const r=VB.wrap.getBoundingClientRect(),low=innerHeight-$("dock").offsetHeight,by=Math.min(r.bottom-low,r.top-8);if(r.bottom>low&&by>4)scrollBy({top:by,behavior:"smooth"})}
/* what is dragged from a list */
const armOf=b=>{const p=b.dataset.p&&BD().byId(b.dataset.p);return p?{key:p.id,id:p.id,type:p.type,label:p.label}:b.dataset.v&&T[b.dataset.v]?{key:"new-"+b.dataset.v,type:b.dataset.v}:null};
function placed(p,want){tray();if(want&&S.mode==="own"&&!roomy())ACT.parts()}

/* ---------- drawing jobs ---------- */
function jobOpen(i){Object.assign(S.build,{i,B:jobLoad(mkBoard(),JOBS[i]),hint:0,out:null,shown:false,undo:[],log:[],tool:"wire"});S.tool="wire";U.live=false;nav();show();hash()}
/* the settings that may be changed here. null: all of them */
function settable(p){return S.mode==="build"?(JOBS[S.build.i].set||{})[p.k]||[]:S.mode==="calls"&&calling()?p.type==="tstat"?["mode","fan","sp"]:[]:null}
function askBuild(){const J=JOBS[S.build.i];return `<h2 class="pnH">${S.build.i+1}. ${J.h}</h2><p class="pnP">${J.ask}</p>`}
function panBuild(){const b=S.build,J=JOBS[b.i],draw=drawing();
 return `<div class="group ask">${askBuild()}</div>${roomy()?`<div id="trayP"></div>`:""}
 <div class="btns"><button class="btn go" data-a="test">Test it</button><button class="btn" data-a="hint"${b.hint>=J.hints.length?" disabled":""}>Hint</button><button class="btn" data-a="showme">Show me</button><button class="btn" data-a="again">Start over</button></div>
 ${b.hint?`<ol class="hints" id="hints">${J.hints.slice(0,b.hint).map(h=>`<li>${h}</li>`).join("")}</ol>`:""}<div id="out">${b.out||""}</div>
 ${draw?`<p class="pnS">${J.v===240?"All that waits goes on the 24 V side, between R and C. ":""}Press <b>Run</b> over the drawing to switch the power on and work it yourself. <b>Test it</b> runs a copy of it through everything the job asks for.</p>`:`${thPanel()}<p class="pnS">${tapW()} a push button or a switch to work it. Any other part opens its card, where you can also break it. <b>Draw</b> takes you back to the pencil, and the next run begins with sound parts again.</p>${logBox()}`}`}
/* the tests, one after the other, on copies of the drawing. If one fails, a line that can't be right gets named as well */
async function jobTest(){const b=S.build,i=b.i,J=JOBS[i];PEN.free();if(U.sel)picked(null);const box=$("out"),all=await BN.runTests(J.tests,box,$("pan").querySelector('[data-a="test"]'));if(all===null)return;const add=s=>{box.insertAdjacentHTML("beforeend",nb(s));b.out=box.innerHTML;box.lastElementChild.scrollIntoView({block:"nearest",behavior:"smooth"})};
 if(!all){const l=ladOdd(BD()).filter(q=>q[3]).slice(0,2);return add(`<p class="resB">Not yet. The tests that failed say what happened.</p>${l.length?`<ul class="tst">${l.map(q=>`<li class="warn"${q[2]?` data-a="mark" data-p="${q[2]}" tabindex="0" role="button"`:""}><span>${q[1]}</span></li>`).join("")}</ul>`:""}`)}
 const own=!b.shown;if(own){DONE.add(i);keep.set("ld-done",[...DONE]);nav()}const nx=JOBS.findIndex((_,j)=>j>i&&!DONE.has(j)),n=nx>=0?nx:i+1<JOBS.length?i+1:-1;
 add(`<div class="resG"><b>${own?"It works.":"It works. Now start over and draw it without looking."}</b><p>${J.done}</p><div class="btns">${n>=0?`<button class="btn go" data-a="pick" data-i="${n}">Next: ${JOBS[n].n}</button>`:`<button class="btn go" data-a="mode" data-m="calls">Next: service calls</button>`}<button class="btn" data-a="runit">Run it</button></div></div>`)}
/* somebody presses Run: the machine starts with sound parts, whatever was broken before */
function jobRun(){const b=S.build;jobRest(b.B,JOBS[b.i]);b.log=[];jOn(b.B);b.B.tick(.01)}

/* ---------- my ladder ---------- */
let saveT=0;function ownSave(){const O=S.own;if(O.guest||!O.open)return;clearTimeout(saveT);saveT=setTimeout(()=>keep.set("ld-board",ladSlim(O.B)),400)}
const blankLad=v=>ladRead({l:1,v:v||120,n:6,p:[],r:[]}),freshLad=k=>loadSys(mkBoard(),SYS[k]),ownBlank=()=>!onPaper(S.own.B).length;
function ownOpen(){const O=S.own,d=keep.get("ld-board",null),C=d&&ladRead(d);Object.assign(O,{open:true,guest:false,B:C||blankLad(),undo:[],log:[],out:null,tool:"wire"});ownWorld(O.B);if(C&&C.old)setTimeout(()=>say("Your ladder from the old page is here. "+C.note.join(" "),"ok"),60);else if(d&&!C)keep.set("ld-board-old",d)}
/* what stands around a ladder, its parts tell: a boiler, a freezer, a fan that brings in outdoor air, a pump, otherwise a house */
const kindOf=B=>{const h=LC(B).by,any=s=>s.split(" ").some(t=>h.has(t));return any("lwco lwn op hl circ")?"boil":any("bts dheat ck fdt dtt")?"box":any("exh dmp es fzs sd")&&!any("comp gv tw")?"vent":any("pump fs fsn")&&!any("comp")?"flow":""};
function ownWorld(B){B.world=ladWorld;const k=kindOf(B),e=B.env;if(!e||(e.kind||"")!==k){B.env=newEnv(k?{kind:k}:{});if(e&&e.Tout!=null)B.env.Tout=e.Tout}}
const ownSl=B=>({boil:["room"],box:["box","out"],vent:["out"],flow:[]})[B.env.kind]||["room","out"];
/* another ladder on the paper. Undo brings back the one that was there */
function ownFrom(C){const O=S.own,was=O.open&&!O.guest?O.B.dump():null;Object.assign(C,{each:null,todo:[],msgs:[]});C.parts.forEach(p=>{delete p.given;if(!/^(ln|fu|th)$/.test(p.id))delete p.k});jOn(C,false);ownWorld(C);docRoom(C);docWire(C);Object.assign(O,{B:C,open:true,guest:false,out:null,log:[],tool:"wire",tab:"parts",undo:was?[...O.undo,was]:[]});setMode("own");ownSave()}
async function ownStart(k){if(!ownBlank()&&!await BK.ask({t:k?`Start from ${SYS[k].n}?`:"Start with empty paper?",p:"What you have drawn goes away. Undo brings it back.",yes:"Yes, start",no:"Keep my ladder"}))return;ownFrom(k?freshLad(k):blankLad(S.own.B.doc.v))}
/* the name of a new part. A contact belongs to a coil: to the last one that has no such contact yet. One that was drawn before its coil gets the name of the coil when that comes. Everything else has a name of its own */
const MATE=[[/^(no|nc)$/,/^(coil|mcoil|lock|ck)$/],[/^(tno|tnc)$/,/^tdo?$/],[/^es$/,/^dmp$/],[/^ol$/,/^olh$/]],TWIN={hand:"auto",auto:"hand",srun:"sjog",sjog:"srun"};
function newPart(p,B){const t=T[p.type],all=onPaper(B).filter(q=>q!==p),has=n=>all.some(q=>q.label===n&&!q.auto),own=s=>{if(!has(s))return s;const b=s.replace(/ ?\d+$/,""),g=/ /.test(b)||b.length>4?" ":"";let i=2;while(has(b+g+i))i++;return b+g+i};if(t.cat==="Thermostat"){p.label=t.short;return}
 const m=MATE.find(q=>q[0].test(p.type)),c=MATE.find(q=>q[1].test(p.type));
 if(m){const l=all.filter(q=>m[1].test(q.type)).sort((a,b)=>B.parts.indexOf(b)-B.parts.indexOf(a)),n=q=>all.filter(r=>r.type===p.type&&r.label===q.label).length;if(l.length){const f=l.find(q=>!n(q))||l[0];p.label=f.label}else p.auto=1;return}
 if(c){const lone=all.filter(q=>c[0].test(q.type)&&!all.some(r=>c[1].test(r.type)&&r.label===q.label)),named=lone.find(q=>!q.auto);p.label=named?named.label:own(t.short);lone.filter(q=>q.auto).forEach(q=>{q.label=p.label;delete q.auto});return}
 const w=TWIN[p.type],o=w&&all.filter(q=>q.type===w).find(q=>!all.some(r=>r.type===p.type&&r.label===q.label));if(o){p.label=o.label;p.st.pos=o.st.pos;return}
 p.label=own(p.label||t.short)}
/* a name is typed into the line el. The contacts of a coil go along with it, and so does the contact of an overload heater */
function named(p,v,el){const B=BD();if(!el._w){undoPut();const c=MATE.find(q=>q[1].test(p.type)),l=onPaper(B).filter(q=>q!==p&&q.label===p.label);el._w=c&&!l.some(q=>c[1].test(q.type))?l.filter(q=>c[0].test(q.type)):[]}[p,...el._w].forEach(q=>{q.label=v;delete q.auto});docWire(B);redraw()}
/* the list of all parts, by what they do, or by a word */
const CATS=["Switches","Thermostat","Coils","Contacts","Motors","Loads","Controls","Safeties","Power"],catOf=t=>t==="olh"?"Safeties":T[t].cat,TYPES=Object.keys(T).filter(t=>CATS.includes(catOf(t))&&t!=="fu").sort((a,b)=>CATS.indexOf(catOf(a))-CATS.indexOf(catOf(b)));
const ALSO={no:"relay contact holding seal-in auxiliary",nc:"relay contact interlock",tno:"timer delay",tnc:"timer delay",coil:"relay control relay",mcoil:"magnetic starter contactor",lock:"relay high impedance reset",td:"time delay timer on delay",tdo:"time delay timer off delay",sw:"toggle on off",pbno:"button start",pbnc:"button stop",hand:"HOA selector",auto:"HOA selector",srun:"selector",sjog:"selector",strip:"electric heater element",dheat:"heater",cch:"heater sump",sd:"fire smoke",fzs:"freeze stat low limit",op:"aquastat",hl:"aquastat",fsw:"fan limit control",aps:"pressure switch airflow",xfmr:"transformer 24 volts class 2",lls:"solenoid pump down",gv:"gas solenoid",rvv:"heat pump solenoid",lamp:"light pilot",horn:"alarm bell buzzer",exh:"fan exhaust supply",door:"limit switch",es:"limit switch damper",dmp:"damper actuator"};
const cutN=t=>T[t].name.replace(/, .*/,""),palN=t=>TYPES.some(u=>u!==t&&cutN(u)===cutN(t))?T[t].name:cutN(t);
const palHit=q=>{const w=q.toLowerCase().split(/\s+/).filter(Boolean);return TYPES.filter(t=>{const s=`${T[t].name} ${T[t].short} ${catOf(t)} ${ALSO[t]||""}`.toLowerCase();return w.every(x=>s.includes(x))})};
const palB1=t=>`<button class="palB"${roomy()?" data-drag":""} data-a="addP" data-v="${t}" aria-pressed="${!!U.arm&&U.arm.key==="new-"+t}">${symP({type:t,st:T[t].init(),label:T[t].short,id:"pal"})}<span>${palN(t)}</span></button>`;
const palList=()=>{const O=S.own,l=O.find.trim()?palHit(O.find):TYPES.filter(t=>catOf(t)===CATS[O.cat]);return l.length?`<div class="pal">${l.map(palB1).join("")}</div>`:`<p class="pnS">No part is called that. Try “pressure”, “relay” or “pump”.</p>`};
const palHtml=()=>{const O=S.own;return `<input id="find" type="search" autocomplete="off" placeholder="Find a part" aria-label="Find a part" value="${esc(O.find)}"><div class="cats" id="cats">${CATS.map((c,i)=>`<button class="btn sm" data-a="cat" data-i="${i}" aria-pressed="${!O.find.trim()&&i===O.cat}">${c}</button>`).join("")}</div><div id="palL">${palList()}</div>`};
/* only the list is written again while somebody types */
function palNow(){const O=S.own,l=$("palL");if(!l)return;l.innerHTML=palList();$("cats").querySelectorAll("button").forEach((b,i)=>b.setAttribute("aria-pressed",!O.find.trim()&&i===O.cat))}
function ownFind(v){S.own.find=v;palNow()}
function panOwn(){const O=S.own,draw=drawing(),tab=O.tab;
 return `<div class="tabs" role="tablist">${[["parts",draw?"Parts":"Run it"],["check","Check"],["file","Save"]].map(([k,s])=>`<button role="tab" data-a="tab" data-v="${k}" aria-selected="${tab===k}">${s}</button>`).join("")}</div>
 ${tab==="parts"?draw?`${roomy()?`<div id="trayP"></div>${palHtml()}`:`<p class="pnP">Tap an empty place on a line and choose the part that goes there. Tap a part to move it, to give it another name, or to take it off. Tap the number of a line to move the whole line.</p>`}<div class="group">${LH.voltRow()}<p class="pnS">${O.B.doc.v===24?"With 24 V the rails are R and C, and the drawing needs no transformer.":"A transformer on one of the lines brings the 24 V side with it."}</p></div>`
   :`${thPanel()}${sliders(ownSl(O.B))}<p class="pnS">${tapW()} a push button or a switch to work it. Any other part opens its card, where you can also break it.</p>${logBox()}`
 :tab==="check"?`<div class="btns"><button class="btn go" data-a="lint">Check my ladder</button></div><div id="out">${O.out||`<p class="pnS">Looks at every line, then runs a copy of your ladder with every call and with every switch both ways. It lists short circuits, loads in series, contacts without a coil, wrong volts, parts that never get any, and safeties that stop nothing.</p>`}</div>`
 :`<div class="group">${O.guest?`<p class="pnP">This ladder came from a link. Your own is still saved.</p><div class="btns"><button class="btn go" data-a="keepit">Keep this ladder</button><button class="btn" data-a="mine">Back to my own</button></div>`:`<p class="pnP">Your ladder is saved in this browser by itself. To take it to another device, save it as a file or copy a link that holds all of it.</p>`}</div>
  <div class="btns"><button class="btn sm" data-a="link">Copy a link</button><button class="btn sm" data-a="save">Save as a file</button><button class="btn sm" data-a="open">Open a file</button><button class="btn sm" data-a="print">Print it</button><input type="file" id="file" accept=".json,application/json" hidden></div>
  <div class="group"><h3>Start from</h3><div class="cats"><button class="btn sm" data-a="empty">Empty paper</button>${Object.keys(SYS).map(k=>`<button class="btn sm" data-a="start" data-v="${k}">${SYS[k].n}</button>`).join("")}</div></div>`}`}
/* what the checker finds. It runs copies, so it takes a moment */
function lint(){const O=S.own;PEN.free();if(ownBlank()){O.out=`<p class="resB">There is nothing on the paper yet.</p>`;return panel()}O.out=`<p class="pnS">Running a copy of it…</p>`;panel();const B=O.B;setTimeout(()=>{if(S.own.B!==B||!O.out)return;const l=ladCheck(B),n=l.filter(q=>q[0]==="bad").length,m=l.filter(q=>q[0]==="warn").length;
 O.out=`<p class="${n?"resB":"resO"}">${n?n===1?"One thing isn't right.":`${n} things aren't right.`:m?`It works. Have a look at ${m===1?"this":"these"}.`:"Everything checks out."}</p><ul class="tst">${l.map(([k,s,p])=>`<li class="${k}"${p?` data-a="mark" data-p="${p}" tabindex="0" role="button"`:""}><span>${s}</span></li>`).join("")}</ul>`;
 if(S.mode==="own"){U.marks=l.filter(q=>q[2]&&q[0]!=="ok").map(q=>({p:q[2],c:q[0]==="bad"?"bad":""}));paint(true);panel()}},40)}
const fileOut=(name,type,data)=>{const a=document.createElement("a");a.download=name;a.href=URL.createObjectURL(new Blob([data],{type}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
async function fileIn(f){let C=null;try{C=ladRead(JSON.parse(await f.text()))}catch(e){}if(!C){say("This file doesn't hold a ladder this page can read.","bad");return}ownFrom(C);say("The ladder from your file is open. "+C.note.join(" "),"ok")}
async function copyLink(){const u=location.origin+location.pathname+"#own="+await BK.pack(JSON.stringify(ladSlim(S.own.B)));try{await navigator.clipboard.writeText(u);say(`The link is copied. It holds the whole ladder (${nfmt(u.length)} characters).`,"ok")}catch(e){await BK.ask({t:"Copy this link",text:u,yes:"Done",no:"Close"})}}
/* a part that a finding speaks of: marked, and in sight */
function markP(id){U.marks=[{p:id,c:""}];paint(true);seeMark(U.marks[0])}
/* it scrolls into sight if it isn't */
function seeMark(m){if(!m)return;const p=m.p&&BD().byId(m.p),b=p&&VB.boxOf(p),q=m.w&&VB.res.get(m.w),v=b?b.y+b.h/2:q?(q[0].y+q[q.length-1].y)/2:null;if(v==null)return;const y=$("board").getBoundingClientRect().top+(v-ZB.box.y)*ZB.s;if(y<60||y>innerHeight-(wide()?150:240))scrollBy({top:y-innerHeight*.35,behavior:"smooth"})}
Object.assign(ACT,{
 hold(d,b){PEN.take(armOf(b));if(U.arm)seePaper()},free(){PEN.free()},addP(d,b){PEN.take(armOf(b));if(U.arm)seePaper()},aboutP(){const p=chosenP();if(p)openCard({p})},
 parts(){openCard({key:"pal",t:U.want?"Which part goes there?":"Add a part",html:palHtml});const w=U.want&&VB.slotBox(U.want);if(w){const y=$("board").getBoundingClientRect().top+(w.y+w.h/2)*ZB.s,top=innerHeight-$("sheet").offsetHeight;if(y>top-40||y<50)scrollBy({top:y-Math.max(90,top*.5),behavior:"smooth"})}},
 cat(d){S.own.cat=+d.i;S.own.find="";const f=$("find");if(f)f.value="";palNow()},tab(d){S.own.tab=d.v;panel()},
 test(){if(!drawing())BN.setTool("wire");jobTest()},runit(){BN.setTool("meter");$("drawing").scrollIntoView({block:"nearest",behavior:"smooth"})},
 hint(){S.build.hint++;panel();const l=$("hints");if(l)l.lastElementChild.scrollIntoView({block:"nearest",behavior:"smooth"})},
 async again(){const b=S.build,u=b.B.dump(),any=(b.undo||[]).length;jobOpen(b.i);if(any){b.undo=[u];bar()}},
 showme(){const b=S.build,J=JOBS[b.i];if(!drawing())BN.setTool("wire");PEN.free();undoPut();b.out=null;const o=$("out");if(o)o.innerHTML="";let n=0;jobStage(b.B,J,0);BN.showMe(C=>{const p=jobStage(C,J,++n);if(!wide()&&n===1)$("drawing").scrollIntoView({block:"start",behavior:"smooth"});return p},"Press <b>Run</b> and work it. Then start over and draw it yourself.")},
 lint(){lint()},mark(d){markP(d.p)},link(){copyLink()},save(){fileOut("ladder.json","application/json",JSON.stringify(ladSlim(S.own.B)))},open(){$("file").click()},print(){window.print()},empty(){ownStart("")},start(d){ownStart(d.v)},
 keepit(){const O=S.own,d=keep.get("ld-board",null),C=d&&ladRead(d);O.guest=false;if(C)O.undo.unshift(C.dump());ownSave();panel();bar();say("This is your ladder now."+(C?" Undo brings back the one you had.":""),"ok")},mine(){ownOpen();S.tool="wire";U.live=false;show()}});
/* on paper every line is black, whatever the page looks like */
{let was=null;const back=()=>{if(!was)return;const w=was,r=document.documentElement;was=null;if(w.th)r.dataset.theme=w.th;else delete r.dataset.theme;w.m.B=w.B;BN.use(w.B,true);Object.assign(U,w.u);frame();paint(true)};
 addEventListener("beforeprint",()=>{if(was)return;const r=document.documentElement,m=M(),B=m.B,{live,sel,marks,edit}=U;was={th:r.dataset.theme,m,B,u:{live,sel,marks,edit}};const C=B.clone(),g=C.doc.rungs.filter((_,i)=>!dBlank(C.doc,i,-1));if(g.length){C.doc.rungs=g;docWire(C)}m.B=C;r.dataset.theme="light";Object.assign(U,{live:false,edit:false});BN.use(C,true);frame();
  /* where a browser doesn't say that it is done */setTimeout(back,4000)});addEventListener("afterprint",back)}

/* ---------- service calls ---------- */
const callG=()=>GROUPS[S.calls.c.g],HOWR="Choose Volts or Ohms on the meter and tap two points on the lines. For Amps tap one line.";
/* until a call comes in, a ladder in good order stands there */
function callsIdle(){const C=S.calls,k=C.sys||"ss";Object.assign(C,{B:ready(k),c:null,done:false,sp:SYS[k].sp||1});C.B.tick(.01);callShow();nav();hash()}
function callShow(){const C=S.calls;speedTo(C.sp);show();if(C.c&&C.done&&!C.fixed){U.marks=sitsAt(C);paint(true)}}
/* the next one: not solved yet as long as there are any, and about something else than the last one */
function callNext(){const C=S.calls,all=CALLS.filter(c=>!C.sys||c.s===C.sys),left=all.filter(c=>!SOLVED.has(c.id)),l=left.length?left:all,far=l.filter(c=>!C.c||c.g!==C.c.g),o=far.length?far:l,k=mPick([...new Set(o.map(c=>c.s))]);return mPick(o.filter(c=>c.s===k))}
/* vi: which version of the cause. Whatever can be seen is written down after every small step of time, so that it can be held against other causes later */
function callOpen(c,vi=Math.floor(Math.random()*vary(c.s,c.a))){const G=GROUPS[c.g],B=callBoard(c,c.a,vi),C=S.calls;Object.assign(C,{c,vi,B,acts:[],reads:[],seen:new Map(),gauge:[],out:{},ans:null,done:false,own:false,fixed:false,hint:false,sp:G.sp||1,opts:mix(G.cause)});
 B.each=()=>{seeAll(B,C.seen);gaugeAt(C);return false};MT.fn="v";MT.wrap=1;pause(false);callShow();nav();if(!wide())$("ask").scrollIntoView({block:"start",behavior:"smooth"})}
/* what your instruments show */
const callG1=()=>{const G=callG();return G.see?`${G.tool||"Your gauges"}: ${G.see(BD()).map(([n,v,f])=>`${low1st(n)} <b>${(f||psg)(v)}</b>`).join(", ").replace(/\.<\/b>$/,"</b>")}.`:""};
function askCall(){const C=S.calls;return C.c?`<h2 class="pnH">${SYS[C.c.s].n}</h2><blockquote class="cust">${esc(C.c.c)}</blockquote><p class="pnP">${callG().at}</p>`
 :`<h2 class="pnH">Service calls</h2><p class="pnP">Something is wrong with one of these machines. You hear what the customer says, and you see what runs. The drawing only shows how it should be, so the meter has to tell you the rest. An answer counts when your own readings leave no other cause.</p><div class="btns"><button class="btn go" data-a="call">Take a call</button></div>`}
const HOWTO=["Look first. What runs, what is pulled in, which lamps are lit? Everything that works tells you which lines are fine.","Find the line that should do what is missing, and see to it that it should be working right now.",
 "Measure volts across one thing after the other in that line. The full volts across a switch, a contact or a wire mean that it is open and the rest of the line is fine. 0 V mean that it is closed, or that the voltage doesn't even get there.","A coil or a motor that gets its full volts and does nothing is bad itself, or something holds it.","Prove it with the power off: pull one wire off the part, so that nothing else is measured along with it, and read its ohms."];
function panCalls(){const C=S.calls,c=C.c;if(!c){const n=CALLS.filter(q=>SOLVED.has(q.id)).length;return `<div class="group ask">${askCall()}</div><p class="pnS">${n?`${n} of ${CALLS.length} solved.`:`${CALLS.length} calls wait. Pick a ladder above, or take whatever comes in. The first ladders are the easiest.`}</p>
 <div class="group"><h3>How to go about it</h3><ol class="hints">${HOWTO.map(s=>`<li>${s}</li>`).join("")}</ol></div>`}
 const W=CAUSES[c.s],T1=k=>textOf(W[c.a][k],C.vi,C.B,c.g);
 return `<div class="group ask">${askCall()}</div>
 ${C.done?`<div class="resG" id="cause"><b>${C.own?"Solved":"The answer"}</b><p><b>${W[c.a].t}.</b></p><p>${T1("why")}</p><p>${T1("fix")}</p>${C.fixed?`<p><b>Repaired.</b> ${callG().ok}</p>`:""}<div class="btns">${C.fixed?"":`<button class="btn go" data-a="mend">Repair it</button>`}<button class="btn${C.fixed?" go":""}" data-a="call">Next call</button></div></div>`:""}
 <div class="group"><h3>What you measured</h3>${readList(C.reads,HOWR)}</div>
 ${C.done?"":`<div class="group" id="cause"><h3>What is the cause?</h3><div class="ans">${C.opts.map(o=>{const r=C.out[o];return `<button class="ansB${r?" "+r[0]:""}" data-a="ans" data-v="${o}"${r&&r[0]==="no"?" disabled":""}>${W[o].t}</button>${r&&C.ans===o?`<p class="ansW">${r[1]}</p>`:""}`}).join("")}</div>
  ${C.hint?`<p class="ansW" id="hintC">${callG().h}</p>`:""}<div class="btns">${C.hint?"":`<button class="btn sm" data-a="callHint">Hint</button>`}<button class="btn sm" data-a="giveup">I give up, show me</button></div></div>`}
 ${thPanel()}`}
/* over the meter on a small screen */
function callBar(){const C=S.calls;if(!C.c)return "";const w=(s,a,t)=>`<span>${s}</span><button class="btn sm go" data-a="${a}">${t}</button>`;return !C.done?w(callG1()||"Do you know what it is?","toCause","Answer"):C.fixed?w(`<b>Repaired.</b> ${callG().ok}`,"call","Next call"):w(`<b>${CAUSES[C.c.s][C.c.a].t}.</b>`,"mend","Repair it")}
/* what to point at once the answer is out: pieces of wire that are broken, loose or touch, and parts */
function sitsAt(C){const W=CAUSES[C.c.s][C.c.a],B=C.B,l=B.wires.filter(w=>w.open||w.bad||w.sh).flatMap(w=>w.sh?[w.id,w.sh]:[w.id]).map(w=>({w,c:""}));return l.concat((W.m||W.f.k||"").split(" ").map(k=>k&&B.key(k)).filter(Boolean).map(p=>({p:p.id,c:""})))}
async function callAnswer(o){const C=S.calls;if(C.busy)return;C.ans=o;C.busy=true;C.out[o]=["may","Holding it against your readings…"];panel();await new Promise(r=>setTimeout(r,40));const r=await callJudge(C,o);C.busy=false;if(r.ok)return callDone(true);C.out[o]=r.no?["no",r.no]:["may",r.may];panel()}
/* the answer is out: from now on the drawing shows what the machine does */
function callDone(own){const C=S.calls;C.done=true;C.own=own;C.B.each=null;if(own){SOLVED.add(C.c.id);keep.set("ld-calls",[...SOLVED])}nav();closeCard();show({stay:true});U.marks=sitsAt(C);paint(true);if(wide())seeMark(U.marks[0]);else $("cause").scrollIntoView({block:"start",behavior:"smooth"})}
Object.assign(ACT,{call(){callOpen(callNext())},ans(d){callAnswer(d.v)},giveup(){callDone(false)},callHint(){S.calls.hint=true;panel();const e=$("hintC");if(e)e.scrollIntoView({block:"nearest",behavior:"smooth"})},toCause(){$("cause").scrollIntoView({block:"start",behavior:"smooth"})},
 mend(){const C=S.calls;C.B=callMend(C.c);C.fixed=true;speedTo(C.sp);pause(false);show({stay:true});if(!wide())$("drawing").scrollIntoView({block:"start",behavior:"smooth"})}});
