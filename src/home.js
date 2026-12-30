/* The home page: search, the windows with what is inside a trainer, "go on where you stopped", how far you are in the lessons, the jump links. Everything it remembers stays on this device. */
(()=>{
const $=id=>document.getElementById(id),esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const load=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
/* P: pages [path, name, words]; L: lessons [path, title, page, id, tasks, lead, words, steps [[title, words]]]; E: systems, parts, exercises and tabs [kind, name, page, hash, where, words] */
const [P,L,E]=JSON.parse($("idx").textContent),pic=p=>`<svg viewBox="0 0 320 180" aria-hidden="true"><use href="#a-${P[p][0]}"/></svg>`;

/* ---------- search ---------- */
/* "R-410A" can be found as r410a, 410a and r 410a */
const plain=t=>t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'’]/g,"").replace(/[µμ]/g,"u").replace(/₂/g,"2"),one=w=>w.length>3&&/[^s]s$/.test(w)?w.slice(0,-1):w;
const words=t=>{const o=new Set();plain(t).split(/[^a-z0-9\-/&.]+/).forEach(c=>{const b=c.split(/[^a-z0-9]+/).filter(Boolean);b.forEach(w=>o.add(one(w)));if(b.length>1)o.add(one(b.join("")))});return [...o]};
const SKIP=new Set("a an the of to is are in on for and or my i do does did how what why when where which with it its at by from can find test check no not wont".split(" "));
let D=null,VOC=null;
function docs(){if(D)return D;D=[];/* b: what kind it is, g: what it is worth when the name has all the words (for everything but a whole trainer, other words for the name will do) */
 const add=(t,u,p,say,b,g,x,far="")=>D.push({t,u,p,say,b,g,T:words(t),X:words(x),F:words(far),n:plain(t),x:plain(x),i:D.length});
 P.forEach(([d,n,w],i)=>add(n,`/${d}/`,i,"Trainer",1.35,9,w));
 L.forEach(([d,t,p,id,n,lead,w,steps])=>{add(t,`/${d}/`,p,`Lesson, ${P[p][1]}`,1.22,7,w,lead+" "+steps.map(s=>s[0]).join(" "));steps.forEach(([s,x],k)=>add(s,`/${d}/#step${k+1}`,p,`Step ${k+1} of the lesson ${t}`,.86,2,x,t))});
 E.forEach(([k,t,p,h,w,x])=>add(t,`/${P[p][0]}/#${h}`,p,k===1?`System in ${P[p][1]}`:k===2?`Part in ${P[p][1]}${w?", "+w:""}`:k===3?`Exercise in ${P[p][1]}`:`In ${P[p][1]}`,[0,1.25,1.2,.85,.8][k],[0,4,3,1,2][k],x,w+" "+P[p][1]));
 VOC=new Map();D.forEach(d=>[...d.T,...d.X].forEach(w=>VOC.set(w,(VOC.get(w)||0)+1)));return D}
/* one or two letters: only whole words, if there are any */
const hit=(q,w)=>w===q?10:q.length<3&&VOC&&VOC.has(q)?0:w.startsWith(q)?7-Math.min(3,(w.length-q.length)*.35):q.length>3&&w.includes(q)?3:0;
const best=(q,l)=>{let m=0;for(const w of l){const s=hit(q,w);if(s>m)m=s}return m};
/* another word for it, spelled out, is as good as the name */
const alike=(q,l)=>{const m=best(q,l);return m===10?9:m*.5};
/* letters off by one or two: swapped, missing, one too many */
function off(a,b){const n=a.length,m=b.length;if(Math.abs(n-m)>2)return 9;let p2,p=[...Array(m+1).keys()];for(let i=1;i<=n;i++){const c=[i];for(let j=1;j<=m;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])c[j]=Math.min(c[j],p2[j-2]+1)}p2=p;p=c}return p[m]}
function near(q){if(q.length<4)return null;let b=null,s=0;for(const [w,n] of VOC){if(w.length<4)continue;const d=Math.min(off(q,w),w.length>q.length+1?off(q,w.slice(0,q.length))+.5:9);if(d>(q.length>7?2:1.5))continue;const v=10-d*4+Math.min(2,n/20);if(v>s){s=v;b=w}}return b}
function search(text){docs();const raw=plain(text).split(/\s+/).map(c=>one(c.replace(/[^a-z0-9]/g,""))).filter(Boolean);let Q=raw.filter(w=>!SKIP.has(w));if(!Q.length)Q=raw;if(!Q.length)return null;let fixed=false;
 Q=Q.map(q=>{if(D.some(d=>best(q,d.T)||best(q,d.X)||best(q,d.F)))return q;const n=near(q);if(n)fixed=true;return n||q});
 /* a rare word says more than a common one: of "water hammer", hammer decides */
 const full=Q.join(" "),all1=/\s/.test(text.trim())?plain(text.trim()):"\n",W=Q.map(q=>{let n=0;for(const [w,k] of VOC)if(hit(q,w)>6)n+=k;return 1.6-Math.min(1.2,Math.log10(n+1)*.5)}),sum=W.reduce((a,b)=>a+b);let R=[];
 for(const d of D){let s=0,n=0,t=0;Q.forEach((q,i)=>{const a=best(q,d.T),x=alike(q,d.X),v=Math.max(a,x,best(q,d.F)*.25);if(v)n+=W[i];if(a||x===9&&d.g<9)t++;s+=v*W[i]});
  if(!n)continue;if(t===Q.length)s+=d.g;if(d.x.includes(all1))s+=6;if(d.n===full)s+=7;else if(d.n.startsWith(full))s+=4;R.push({d,n,s:s*d.b-d.n.length*.025})}
 const all=Math.max(0,...R.map(r=>r.n));R=R.filter(r=>r.n>=all*.62).map(r=>(r.s*=.5+.5*r.n/sum,r)).sort((a,b)=>b.s-a.s||a.d.i-b.d.i);
 /* the same part in many trainers must not fill the list */
 const seen={};R.forEach(r=>{const k=r.d.n;seen[k]=(seen[k]||0)+1;r.s-=(seen[k]-1)*2.2});R.sort((a,b)=>b.s-a.s||a.d.i-b.d.i);
 return {R:R.map(r=>r.d),Q,fixed}}
const q=$("q"),res=$("res");let shown=8;
const mark=(t,Q)=>{const l=Q.filter(w=>w.length>1).sort((a,b)=>b.length-a.length);if(!l.length)return esc(t);const r=new RegExp(`(^|[^a-z0-9])(${l.join("|")})`,"gi");let o="",i=0,m;while((m=r.exec(t))){const a=m.index+m[1].length;o+=esc(t.slice(i,a))+`<mark>${esc(m[2])}</mark>`;i=a+m[2].length}return o+esc(t.slice(i))};
function show(){const v=q.value.trim();$("qx").hidden=!q.value;try{history.replaceState({...history.state,q:v},"")}catch(e){}
 const S=v?search(v):null;if(!S){res.hidden=true;res.innerHTML="";return}
 const n=S.R.length;res.hidden=false;
 res.innerHTML=(!n?`<p role="status">Nothing found for “${esc(v)}”. Try one word, or look through the trainers below.</p>`:`<p role="status"${S.fixed?"":" class=\"sr\""}>${S.fixed?`Shown for “${esc(S.Q.join(" "))}”`:`${n} found`}</p>`)
  +(n?`<ul>${S.R.slice(0,shown).map(d=>`<li><a href="${esc(d.u)}">${pic(d.p)}<div><b>${mark(d.t,S.Q)}</b><small>${esc(d.say)}</small></div></a></li>`).join("")}</ul>`:"")+(n>shown?`<button type="button" id="more">Show all ${n}</button>`:"")}
q.addEventListener("input",()=>{shown=8;show();if(q.value.length===1&&innerWidth<760){const y=$("find").getBoundingClientRect().top;if(y>12)scrollBy({top:y-8,behavior:"smooth"})}});
q.addEventListener("focus",()=>{if(q.value&&res.hidden)show()});
$("find").addEventListener("submit",e=>{e.preventDefault();const a=res.querySelector("li a");if(a)a.click()});
const wipe=()=>{q.value="";shown=8;show()};
$("qx").addEventListener("click",()=>{wipe();q.focus()});
$("find").addEventListener("click",e=>{const b=e.target.closest(".eg button");if(b){q.value=b.textContent;shown=8;show();if(innerWidth<760)$("find").scrollIntoView({block:"start",behavior:"smooth"})}
 if(e.target.id==="more"){const k=shown;shown=1e4;show();const a=res.querySelectorAll("li a")[k];if(a)a.focus({preventScroll:true})}});
/* arrows walk through the list, Escape clears it, / starts a search */
$("find").addEventListener("keydown",e=>{const A=[...res.querySelectorAll("li a")],i=A.indexOf(document.activeElement);
 if(e.key==="ArrowDown"&&A.length&&!res.hidden){e.preventDefault();(A[i+1]||A[A.length-1]).focus()}
 else if(e.key==="ArrowUp"&&i>=0){e.preventDefault();(i?A[i-1]:q).focus()}
 else if(e.key==="Escape"&&(q.value||!res.hidden)){e.preventDefault();wipe();q.focus()}});
document.addEventListener("keydown",e=>{if(e.key==="/"&&!e.ctrlKey&&!e.metaKey&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&!document.querySelector("dialog[open]")){e.preventDefault();q.focus();q.select()}});
document.addEventListener("pointerdown",e=>{if(!res.hidden&&!e.target.closest("#find"))res.hidden=true});
document.addEventListener("focusin",e=>{if(!res.hidden&&!e.target.closest("#find"))res.hidden=true});

/* ---------- how far you are ---------- */
const lesson=(id,n)=>{const s=load("ls-"+id,null);if(!s||typeof s!=="object")return {k:"",d:0};const d=Object.values(s.done||{}).filter(Boolean).length;return {s,d,k:d>=n?"f":d||s.step||s.tab&&s.tab!=="learn"?"h":""}};
function marks(){document.querySelectorAll("dialog").forEach(w=>{const A=[...w.querySelectorAll(".ls a")];if(!A.length)return;
  const K=A.map(a=>{const n=+a.dataset.n,{s,d,k}=lesson(a.dataset.l,n);a.classList.toggle("f",k==="f");a.classList.toggle("h",k==="h");a.querySelector("em").textContent=k==="f"?"done":d?`${d} of ${n} tasks`:k?"started":`${n} tasks`;return k});
  const b=document.querySelector(`[data-in="${w.id.slice(3)}"]`),f=K.filter(k=>k==="f").length;let p=b.querySelector(".prog");if(p)p.remove();if(!K.some(Boolean)){b.removeAttribute("aria-label");return}
  b.insertAdjacentHTML("beforeend",`<span class="prog" aria-hidden="true">${K.map(k=>`<u class="${k}"></u>`).join("")}</span>`);b.setAttribute("aria-label",`${A.length} lesson${A.length>1?"s":""}, ${f} done`)})}

/* ---------- go on where you stopped ---------- */
function last(){const o=[],used=new Set();for(const [u,h,t,sim] of load("hvac-last",[])){if(o.length===3)break;const path=u.replace(/^\/|\/$/g,"");let i=L.findIndex(l=>l[0]===path),say="",to=u;
  if(i>=0){let {s,d,k}=lesson(L[i][3],L[i][4]);
   if(k==="f"){/* finished: the next one of that trainer that is not */const n=L.findIndex((l,j)=>j>i&&l[2]===L[i][2]&&lesson(l[3],l[4]).k!=="f");if(n<0)continue;i=n;({s,d,k}=lesson(L[i][3],L[i][4]));say="Next lesson"}
   const l=L[i];if(used.has(l[0]))continue;used.add(l[0]);to=`/${l[0]}/`;say=(say||"Lesson")+(!k?`, ${P[l[2]][1]}`:s.tab==="try"||d?`, ${d} of ${l[4]} tasks done`:s.tab==="learn"?`, step ${s.step+1} of ${l[7].length}`:s.tab==="see"?", See it":", On the job");o.push([to,l[2],l[1],say]);continue}
  i=P.findIndex(p=>p[0]===path);if(i<0||used.has(path))continue;used.add(path);const x=h&&E.find(q=>q[2]===i&&q[3]===h.slice(1).replace(/\/(ladder|diagram)$/,""));
  o.push([u+(h&&!h.startsWith("#own=")?h:""),i,P[i][1],x?(x[0]===3?"Exercise, ":"")+x[1]:sim||(/^#calls/.test(h)?"Service calls":h==="#own"?"Your own board":"Trainer")])}
 $("last").hidden=!o.length;$("two").classList.toggle("both",!!o.length);
 $("lastL").innerHTML=o.map(([u,p,t,s])=>`<li><a href="${esc(u)}">${pic(p)}<span><b>${esc(t)}</b><small>${esc(s)}</small></span></a></li>`).join("")}
$("lastX").addEventListener("click",()=>{try{localStorage.removeItem("hvac-last")}catch(e){}last();q.focus({preventScroll:true})});

/* ---------- what is inside a trainer ---------- */
/* the window has a place in the history, so the back button of a phone closes it */
const sheetOf=()=>{const m=/^#in\/([\w-]+)$/.exec(location.hash);return m&&$("in-"+m[1])};
function sync(){const d=sheetOf(),o=document.querySelector("dialog[open]");if(o&&o!==d)o.close();if(d&&!d.open&&d.showModal){d.showModal();d.scrollTop=0}}
function shut(){if(history.state&&history.state.sheet)history.back();else{history.replaceState(history.state,"",location.pathname+location.search);sync()}}
document.addEventListener("click",e=>{const b=e.target.closest("[data-in]");if(b){const p=b.dataset.in;if(!window.HTMLDialogElement){location.href=`/${p}/`;return}history.pushState({...history.state,sheet:1},"","#in/"+p);sync();return}
 if(e.target.closest("[data-x]")||e.target.tagName==="DIALOG")shut();
 if(e.target.id==="theme"){const r=document.documentElement,dark=r.dataset.theme?r.dataset.theme==="dark":matchMedia("(prefers-color-scheme:dark)").matches;r.dataset.theme=dark?"light":"dark";try{localStorage.setItem("hvac-theme",r.dataset.theme)}catch(_){}}});
document.querySelectorAll("dialog").forEach(d=>d.addEventListener("cancel",e=>{e.preventDefault();shut()}));
addEventListener("popstate",sync);addEventListener("hashchange",sync);

/* ---------- jump links: on a phone and a tablet the section on the screen is marked ---------- */
const J=[...document.querySelectorAll("#jump a")],SEC=J.map(a=>$(a.hash.slice(1)));let at=-2,wait=0,pin=-1;
/* pin: the link just pressed. Its section may not reach the top of the screen (the last ones), so it stays marked until somebody scrolls by hand */
function where(){wait=0;const wide=innerWidth>=1150;let k=-1;if(!wide)SEC.forEach((s,i)=>{if(s.getBoundingClientRect().top<130)k=i});if(!wide&&k>=0&&innerHeight+scrollY>document.documentElement.scrollHeight-4)k=SEC.length-1;if(!wide&&pin>=0)k=pin;if(k===at)return;at=k;
 J.forEach((a,i)=>i===k?a.setAttribute("aria-current","true"):a.removeAttribute("aria-current"));const n=$("jump");if(k>=0)n.scrollTo({left:J[k].offsetLeft-n.clientWidth/2+J[k].offsetWidth/2,behavior:"smooth"});else n.scrollLeft=0}
J.forEach((a,i)=>a.addEventListener("click",()=>{pin=i;where()}));for(const e of ["wheel","touchmove","keydown"])addEventListener(e,()=>{pin=-1},{passive:true});
addEventListener("scroll",()=>{if(!wait)wait=requestAnimationFrame(where)},{passive:true});addEventListener("resize",()=>{at=-2;where()});

function fresh(){marks();last()}
fresh();where();sync();addEventListener("pageshow",e=>{if(e.persisted)fresh()});addEventListener("storage",fresh);
{const s=new URLSearchParams(location.search).get("q")||(history.state&&history.state.q);if(s){q.value=s;show()}}
window.__home={search:t=>{const r=search(t);return r&&{fixed:r.fixed,Q:r.Q,R:r.R.map(d=>[d.t,d.say,d.u])}},docs:()=>docs().length,fresh};
})();
