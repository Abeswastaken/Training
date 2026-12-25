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

function askBuild(){return ""}function panBuild(){return ""}function panCalls(){return ""}function panOwn(){return ""}
function settable(){return null}function newPart(){}function placed(){}function tray(){$("tray").hidden=true}function jobOpen(){}function callsIdle(){}function ownOpen(){}function ownBlank(){return true}function ownFrom(){}function ownFind(){}function ownSave(){}function ownWorld(){}function ladRead(){return null}function fileIn(){}function chosen(){}function armOf(){return null}
