/* ============ Lesson page engine: Learn / See it / Try it / On the job ============
 A lesson file sets window.LESSON = {id, sec, secHref, title, lead, steps:[{t, body, math? (with mathT for another heading than "The math"), draw(st), vb? (or vb(st)), init?, ctl?: K.ctl(...), tap?(key,st): a press on a part with data-p, play?:[key, amount per tick, ms per tick] adds a Run button, frame?(st,svg,seconds) runs before every repaint}
   or, without draw, own(el,ctl,dock): the step fills el itself (ctl is the box under the text, dock the space above it) and gives back what to do when it closes], see:{mount(el)}, tasks:[{t, intro, mount(el, done)}], job:html, sources:[[name,url]]} */
(()=>{
const $=id=>document.getElementById(id);
const L=window.LESSON;const KEY="ls-"+L.id;
let ST={tab:"learn",step:0,done:{}};
try{const s=JSON.parse(localStorage.getItem(KEY)||"null");if(s)ST={...ST,...s}}catch(e){}
/* links: #learn, #see, #try, #job or a tool page's tab id open that tab; #step3 opens Learn at step 3; #in/iv=head/ip=pan opens the tab "in" and presses its buttons data-iv="head" and data-ip="pan" */
const hashTab=()=>{const h=location.hash.slice(1).split("/")[0];if(!h)return;const m=/^step(\d+)$/.exec(h);if(m&&!L.tabs){ST.tab="learn";ST.step=Math.max(0,Math.min(L.steps.length-1,m[1]-1));return true}
 if((L.tabs?L.tabs.map(t=>t.id):["learn","see","try","job"]).includes(h)){ST.tab=h;return true}};
hashTab();
const hashPress=()=>location.hash.slice(1).split("/").slice(1).forEach(q=>{const [a,v]=q.split("="),b=/^[a-z]+$/.test(a)&&[...$("tab-"+ST.tab).querySelectorAll(`button[data-${a}]`)].find(e=>e.getAttribute("data-"+a)===v);if(b)b.click()});
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(ST))}catch(e){}};
document.title=L.title+" | "+(L.tabs?"HVAC Trainers":L.sec);
$("lsSec").textContent=L.secHref==="/"?L.title:L.sec;if(L.secHref&&L.secHref!=="/")$("lsSec").href=L.secHref;else $("lsSec").removeAttribute("href");$("lsH1").innerHTML=L.title.replace(/&/g,"&amp;").replace(/([\d-]+ )?(?<![A-Za-z])(m[AV]|kW|kVA|kΩ|µ[AF])(?![A-Za-z])/g,u=>`<span style="text-transform:none;white-space:nowrap">${u}</span>`);$("lsLead").textContent=L.lead;
/* where this page sits: window.LNAV = {name, home, list:[[title, path, id]], i} comes from build_lessons.py */
const NAV=window.LNAV;
function doneN(id){try{const s=JSON.parse(localStorage.getItem("ls-"+id)||"null");return s&&s.done?Object.values(s.done).filter(Boolean).length:0}catch(e){return 0}}
function lsFoot(){if(!NAV||!NAV.list.length)return;const n=NAV.list.length,i=NAV.i,at=k=>NAV.list[k],f=$("lsFoot");
 if(i>=0){$("lsNo").textContent=`/ Lesson ${i+1} of ${n}`;$("lsNo").hidden=false}
 const card=(k,l,c)=>k<0||k>=n?"":`<a class="lsGo ${c}" href="${at(k)[1]}"><span>${l}</span><b>${at(k)[0]}</b></a>`;
 f.innerHTML=(i>=0?`<nav class="lsPN" aria-label="Previous and next lesson">${card(i-1,"← Previous lesson","pv")}${card(i+1,"Next lesson →","nx")}</nav>`:"")
  +`<details class="lsAll"${i<0?" open":""}><summary>${i<0?`Lessons (${n})`:`All ${n} ${NAV.name} lessons`}</summary><ol>${NAV.list.map((l,k)=>{const d=doneN(l[2]);return `<li><a href="${l[1]}"${k===i?' aria-current="page"':""}>${l[0]}</a>${d?`<span class="lsDone">${d} task${d>1?"s":""} done</span>`:""}</li>`}).join("")}</ol></details>`
  +(NAV.home&&i>=0?`<a class="lsPrac" href="${NAV.home[1]}">${NAV.home[0]}</a>`:"");
 f.hidden=false}
lsFoot();
/* tool pages (L.tabs = [{id,label,mount(el)}]) replace the four lesson tabs with their own */
if(L.tabs){const nav=document.querySelector(".lsTabs");nav.setAttribute("aria-label","Parts of this tool");nav.innerHTML=L.tabs.map(t=>`<button data-ltab="${t.id}" aria-pressed="false">${t.label}</button>`).join("");
 ["learn","see","try","job"].forEach(k=>$("tab-"+k).hidden=true);
 L.tabs.forEach(t=>{const sc=document.createElement("section");sc.className="lsPanel";sc.id="tab-"+t.id;sc.hidden=true;sc.innerHTML=`<div id="tb-${t.id}"></div>`;$("lsMain").appendChild(sc)});
 if(L.sources&&L.sources.length){const sc=document.createElement("section");sc.className="lsPanel lsToolSrc";sc.innerHTML=`<details><summary>Sources</summary><ul class="lsSrc">${L.sources.map(([n,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${n}</a></li>`).join("")}</ul></details>`;$("lsMain").appendChild(sc)}
 if(!L.tabs.some(t=>t.id===ST.tab))ST.tab=L.tabs[0].id}
function showTab(t){if(L.tabs){if(!L.tabs.some(x=>x.id===t))return;ST.tab=t;save();document.querySelectorAll("[data-ltab]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.ltab===t));
  L.tabs.forEach(x=>{$("tab-"+x.id).hidden=x.id!==t;const el=$("tb-"+x.id);if(x.id===t&&!el.dataset.m){el.dataset.m=1;x.mount(el)}});return}
 ST.tab=t;save();document.querySelectorAll("[data-ltab]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.ltab===t));
 ["learn","see","try","job"].forEach(k=>$("tab-"+k).hidden=k!==t);if(t==="see"&&!$("lsSee").dataset.m){$("lsSee").dataset.m=1;L.see.mount($("lsSee"));if(L.see.intro)$("lsSee").insertAdjacentHTML("afterbegin",`<p class="lsIntro">${L.see.intro}</p>`);}if(t==="see")pnHint($("lsSee").querySelector(".drawing"));if(window.KLEG)document.querySelectorAll("#tab-"+t+" svg:not([data-b])").forEach(KLEG);
 if(t==="try"&&!$("lsTry").dataset.m){$("lsTry").dataset.m=1;mountTasks()}if(t==="job"&&!$("lsJob").dataset.m){$("lsJob").dataset.m=1;mountJob()}}
let stepState={};
/* a step change by the reader: on a phone the button sits under the text, so bring the new drawing back into view */
function goStep(i){showStep(i);setHash("step"+(ST.step+1));const d=($("lsOwn").hidden?document.querySelector("#tab-learn .drawing"):$("lsOwn")).getBoundingClientRect(),nav=document.querySelector(".lsTabs").offsetHeight;if(d.top<nav-4)window.scrollBy({top:d.top-nav-8})}
function drawStep(){const s=L.steps[ST.step];$("lsSvg").setAttribute("viewBox",(typeof s.vb==="function"?s.vb(stepState):s.vb)||"0 0 720 380");$("lsSvg").parentNode.classList.toggle("lsTap",!!s.tap);if(window.KPNT)KPNT($("lsSvg"),s.draw(stepState));else $("lsSvg").innerHTML=s.draw(stepState)}
let stepOff=null;
function showStep(i){playStop();if(stepOff){stepOff();stepOff=null}pnSay($("lsSvg").closest(".drawing"),"");ST.step=Math.max(0,Math.min(L.steps.length-1,i));save();const s=L.steps[ST.step];stepState={...(s.init||{})};
 $("lsStepNo").textContent=`Step ${ST.step+1} of ${L.steps.length}`;$("lsStepT").textContent=s.t;$("lsStepB").innerHTML=NB(s.body);
 $("lsMath").hidden=!s.math;if(s.math){$("lsMathB").innerHTML=NB(s.math);$("lsMath").firstElementChild.textContent=s.mathT||"The math";$("lsMath").open=false}
 $("lsCtl").innerHTML=s.ctl?s.ctl.html+(s.play?`<div class="btns"><button type="button" class="btn blue" id="lcPlay">▶ Run</button></div>`:""):"";$("lsCtl").hidden=!s.ctl;$("lsCtl").closest(".lsLearn").classList.toggle("ctl",!!(s.ctl||s.tap));ctlSync();
 $("lsBack").disabled=ST.step===0;$("lsNext").textContent=ST.step===L.steps.length-1?"Try it →":"Next →";
 $("lsDots").innerHTML=L.steps.map((_,k)=>`<button class="lsDot${k===ST.step?" on":""}${k<ST.step?" seen":""}" data-ldot="${k}" aria-label="Step ${k+1}"></button>`).join("");
 $("lsSvg").closest(".drawing").hidden=!!s.own;$("lsOwn").hidden=!s.own;$("lsOwn").innerHTML=$("lsDock").innerHTML="";if(s.own){stepOff=s.own($("lsOwn"),$("lsCtl"),$("lsDock"))}else{drawStep();if(!$("tab-learn").hidden)pnHint($("lsSvg").closest(".drawing"))}}
/* a step that can run by itself */
let playT=0;function playStop(){clearInterval(playT);playT=0;const b=$("lcPlay");if(b)b.textContent="▶ Run"}
function play(){const s=L.steps[ST.step],[k,by,ms]=s.play,r=s.ctl.rows.find(r=>r[0]===k);if(playT)return playStop();if(stepState[k]>=r[3])stepState[k]=r[2];$("lcPlay").textContent="⏸ Pause";
 playT=setInterval(()=>{if($("lsCtl").offsetParent===null)return playStop();stepState[k]=Math.min(r[3],+(stepState[k]+by).toFixed(6));ctlSync();drawStep();if(stepState[k]>=r[3])playStop()},ms)}
function ctlSync(){const s=L.steps[ST.step];if(s.ctl&&s.ctl.sync)s.ctl.sync($("lsCtl"),stepState)}
$("lsCtl").addEventListener("input",e=>{const s=L.steps[ST.step];if(s.play&&e.target.dataset.se===s.play[0])playStop();if(s.ctl&&s.ctl.input){s.ctl.input(e.target,stepState);ctlSync();drawStep()}});
$("lsCtl").addEventListener("click",e=>{const s=L.steps[ST.step],b=e.target.closest("[data-sev]");if(e.target.id==="lcPlay")return play();if(b&&s.ctl&&s.ctl.sync){s.ctl.input(b,stepState);ctlSync();drawStep()}});
$("lsSvg").addEventListener("click",e=>{const s=L.steps&&L.steps[ST.step],p=e.target.closest("[data-p]");if(s&&s.tap&&p){s.tap(p.dataset.p,stepState);ctlSync();drawStep()}});
/* a part that has no job in this drawing still has a name: a tap writes it into the box of the drawing, a second tap takes it away.
 The names: KTRAIN = [[link to the parts of the trainer, {key: [name, what it is, picture]}], ...] (build_lessons.py, part_names.json), where of more than one system the one with the most parts in this drawing counts. KPARTS = {key: [name, what it is]} from the lesson itself comes first */
/* not where a tap does something else (lsTap, lsBox) or where the parts are the question (lsAsk) */
const NOPN=".lsTap,.lsBox,.lsAsk",OWN=window.KPARTS||{},PN=window.KTRAIN||[],pnAny=!!(window.KPARTS||PN.length),pnHl=document.createElement("style");let pnTold=false;try{pnTold=localStorage.getItem("ls-pn")==="1"}catch(e){}
function pnSet(v){if(PN.length<2)return PN[0]||["",{}];const k=new Set([...v.querySelectorAll("[data-p]")].map(e=>e.dataset.p)),n=x=>[...k].filter(q=>x[1][q]).length;return PN.reduce((a,b)=>n(b)>n(a)?b:a)}
function pnOf(t){let g=pnAny&&t.closest&&t.closest("#lsMain svg [data-p]");const d=g&&g.closest(".drawing");if(!d||g.closest(NOPN))return null;let v=g;while(v.ownerSVGElement)v=v.ownerSVGElement;const [url,P]=pnSet(v);
 for(;g;g=g.parentNode.closest("[data-p]")){const k=g.dataset.p,b=P[k],a=OWN[k]||!b&&OWN[k.replace(/\d$/,"")];if(a||b)return {d,v,k,g,p:a||b,url:b&&url+k+(b[2]?"/"+b[2]:"")}}return null}
/* the part that the words are about glows, also after the drawing was made anew */
const pnGlow=()=>{pnHl.textContent=[...new Set([...document.querySelectorAll(".drawing[data-pn]")].map(d=>d.dataset.pn))].map(k=>`.drawing[data-pn="${k}"] svg [data-p="${k}"]`).join(",")+"{filter:drop-shadow(0 0 1px #f5b400) drop-shadow(0 0 3px #f5b400)}"};
function pnSay(d,html,k){let n=d.querySelector(":scope>.lsPn");if(!html){if(n)n.remove();delete d.dataset.pn;return pnGlow()}if(!n){n=document.createElement("div");n.setAttribute("aria-live","polite");d.append(n)}n.className="lsPn"+(k?"":" hint");n.innerHTML=html;if(k)d.dataset.pn=k;pnGlow()}
/* what the finger went down on counts: by the time of the click a wheel has turned on, and the browser gives a tap on a small part to a bigger one beside it. So a small part close to the finger goes before a big one under it */
let pnDn=null;
addEventListener("pointerdown",e=>{pnDn=pnAny&&e.isPrimary?pnOf(e.target):null;const v=pnAny&&e.pointerType==="touch"&&e.target.closest&&e.target.closest(".drawing svg");if(!v||v.closest(NOPN))return;
 const size=g=>{const r=g.getBoundingClientRect();return {w:r.width,h:r.height,x:r.x+r.width/2-e.clientX,y:r.y+r.height/2-e.clientY}},big=pnDn?size(pnDn.g):{w:999,h:999};let far=1e9;if(Math.min(big.w,big.h)<70)return;
 v.closest(".drawing").querySelectorAll("svg [data-p]").forEach(g=>{const s=size(g),r=Math.hypot(s.x,s.y);if(Math.min(s.w,s.h)<3||Math.max(s.w,s.h)>34||s.w*s.h*4>big.w*big.h||r>=far||Math.abs(s.x)>s.w/2+7||Math.abs(s.y)>s.h/2+7)return;const x=pnOf(g);if(x){far=r;pnDn=x}})},true);
/* said once, at the first drawing where it is true, until somebody has done it */
function pnHint(d){if(pnTold||!d||!pnAny||d.hidden||d.querySelector(".lsPn"))return;if([...d.querySelectorAll("svg [data-p]")].some(e=>pnOf(e))){pnTold=true;pnSay(d,"Tap a part to see what it is.")}}
if(pnAny){document.body.classList.add("lsNm");const st=document.createElement("style");st.textContent=[...new Set([...PN.flatMap(x=>Object.keys(x[1])),...Object.keys(OWN).flatMap(k=>[k,k+0,k+1,k+2,k+3])])].map(k=>`.lsNm .scroller:not(.lsTap,.lsAsk) svg [data-p="${k}"]`).join(",")+"{cursor:pointer!important}";document.head.append(st,pnHl);
 const go=e=>{const x=e.type==="click"&&e.detail&&pnDn&&pnDn.d.contains(e.target)?pnDn:pnOf(e.target);if(!x)return;if(e.type==="keydown")e.preventDefault();if(x.d.dataset.pn===x.k)return pnSay(x.d,"");pnTold=true;try{localStorage.setItem("ls-pn","1")}catch(_){}
  pnSay(x.d,`<p><b>${x.p[0]}.</b> ${NB(x.p[1])}${x.url?` <a href="${x.url}">More on the trainer</a>`:""}</p><button type="button" class="pnX" aria-label="Close">\u00d7</button>`,x.k);
  /* the words stick to the lower edge of the window when the drawing reaches below it: not on top of the part they are about */
  const b=x.d.querySelector(".lsPn").getBoundingClientRect(),g=(x.g.isConnected?x.g:e.target).getBoundingClientRect(),low=Math.min(g.bottom,g.top+90,x.v.getBoundingClientRect().bottom);if(low>b.top&&g.top<b.bottom)scrollBy({top:low-b.top+10,behavior:"smooth"})};
 document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".pnX");if(b)pnSay(b.closest(".drawing"),"");else go(e)});document.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" ")go(e)})}
$("lsSvg").addEventListener("keydown",e=>{const s=L.steps&&L.steps[ST.step],p=e.target.closest("[data-p]");if(s&&s.tap&&p&&(e.key==="Enter"||e.key===" ")){e.preventDefault();const k=p.dataset.p;s.tap(k,stepState);ctlSync();drawStep();const n=$("lsSvg").querySelector(`[data-p="${k}"]`);if(n)n.focus()}});
/* a step with frame(st,svg,seconds) keeps its fans and dashes moving between redraws */
if(L.steps&&L.steps.some(s=>s.frame)){let a=0;const go=t=>{requestAnimationFrame(go);const s=L.steps[ST.step],dt=Math.min(.1,(t-a)/1000);a=t;if(s.frame&&ST.tab==="learn")s.frame(stepState,$("lsSvg"),dt)};requestAnimationFrame(go)}
/* drawings that have a phone layout and a wide one change over when the window does */
matchMedia("(min-width:900px)").addEventListener("change",()=>{if(L.tabs)return;if(L.steps[ST.step].own)showStep(ST.step);else drawStep()});
function mountTasks(){const el=$("lsTry");el.innerHTML=`<p class="lsIntro">${L.tryIntro||""}</p>`+L.tasks.map((t,i)=>`<div class="group lsTask" id="lsTask${i}"><h3><span class="lsTk${ST.done[i]?" ok":""}" id="lsTk${i}">${ST.done[i]?"✓":i+1}</span> ${t.t}</h3><p>${t.intro}</p><div class="lsTaskBody" id="lsTB${i}"></div></div>`).join("");
 L.tasks.forEach((t,i)=>t.mount($("lsTB"+i),ok=>{if(ok){ST.done[i]=true;save();$("lsTk"+i).textContent="✓";$("lsTk"+i).classList.add("ok");allDone()}}));
 el.insertAdjacentHTML("beforeend",`<div class="lsRes ok" id="lsAllD" hidden></div>`);allDone()}
function allDone(){const d=$("lsAllD");if(!d||!L.tasks.every((_,i)=>ST.done[i]))return;const nx=NAV&&NAV.i>=0&&NAV.list[NAV.i+1];d.innerHTML=`All ${L.tasks.length} done. `+(nx?`Next lesson: <a href="${nx[1]}">${nx[0]}</a>`:NAV&&NAV.home?`<a href="${NAV.home[1]}">${NAV.home[0]}</a>`:"");d.hidden=false}
/* a number and its unit stay on one line */
const NB=h=>h.replace(/(^|>)[^<]+/g,t=>t.replace(/(\d) (?=(?:%|V|A|mA|µA|Ω|kΩ|MΩ|ohms?|µF|W|kW|VA|kVA|psi[ag]?|°[FC]|s|min|h|hp|HP|rpm|Hz|ft|in\.|lb|cfm|CFM|gpm|GPM|ppm|tons?|Btu)(?![A-Za-z]))/g,"$1\u00a0"));
function mountJob(){$("lsJob").innerHTML=NB(L.job)+`<h3>Sources</h3><ul class="lsSrc">${L.sources.map(([n,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${n}</a></li>`).join("")}</ul><p class="note">Drawings are made for this site from manufacturer literature and the sources above. Always follow the equipment manufacturer's manual and your site's procedures.</p>`}
document.addEventListener("click",e=>{const t=e.target;
 const tb=t.closest("[data-ltab]");if(tb){showTab(tb.dataset.ltab);setHash(tb.dataset.ltab);window.scrollTo({top:0});return}
 const d=t.closest("[data-ldot]");if(d){goStep(+d.dataset.ldot);return}
 if(t.id==="lsBack")goStep(ST.step-1);
 if(t.id==="lsNext"){if(ST.step===L.steps.length-1){showTab("try");setHash("try");window.scrollTo({top:0})}else goStep(ST.step+1)}
 if(t.id==="theme"){const r=document.documentElement;const dark=r.dataset.theme?r.dataset.theme==="dark":matchMedia("(prefers-color-scheme:dark)").matches;r.dataset.theme=dark?"light":"dark";try{localStorage.setItem("hvac-theme",r.dataset.theme)}catch(_){}}});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("fb").hidden){$("fb").hidden=true;return}});
document.addEventListener("keydown",e=>{if(ST.tab!=="learn"||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(e.key==="ArrowRight"&&ST.step<L.steps.length-1)goStep(ST.step+1);if(e.key==="ArrowLeft"&&ST.step)goStep(ST.step-1)});
try{const t=(localStorage.getItem("hvac-theme")||localStorage.getItem("ls-theme"));if(t)document.documentElement.dataset.theme=t}catch(e){}
if(!L.tabs)showStep(ST.step);showTab(ST.tab);if(L.tabs)hashPress();
window.addEventListener("hashchange",()=>{if(hashTab()){if(!L.tabs)showStep(ST.step);showTab(ST.tab);if(L.tabs)hashPress()}});
const setHash=h=>{try{history.replaceState(null,"","#"+h)}catch(e){}};
/* Phones: drawings fit the screen, so their words are small. Enlarge makes every drawing on the page wide enough to read, then you swipe it sideways. */
let zoomed=false;try{zoomed=localStorage.getItem("ls-zoom")==="1"}catch(e){}
function zoomBtns(){document.documentElement.classList.toggle("lsZoom",zoomed);
 document.querySelectorAll("#lsMain .drawing").forEach(d=>{if(!d.querySelector("svg")||d.querySelector(".bBar"))return;const h=d.closest(".lsView")?d.closest(".lsSee").querySelector(".lsSide"):d;let b=h.querySelector(":scope>.zoomB");if(!b){b=document.createElement("button");b.className="zoomB";b.type="button";h.prepend(b)}b.textContent=zoomed?"Fit to screen":"Enlarge drawing";b.setAttribute("aria-pressed",zoomed)})}
document.addEventListener("click",e=>{if(!e.target.closest(".zoomB"))return;zoomed=!zoomed;try{localStorage.setItem("ls-zoom",zoomed?"1":"0")}catch(_){}zoomBtns();regrow()});
new MutationObserver(m=>{if(m.some(x=>[...x.addedNodes].some(n=>n.nodeType===1&&n.namespaceURI!=="http://www.w3.org/2000/svg"&&(n.matches(".drawing")||n.querySelector(".drawing")))))zoomBtns()}).observe($("lsMain"),{childList:true,subtree:true});
zoomBtns();
/* the words of a drawing are fitted to its width (K.grow): again when the width changes, and when the fonts have come */
function regrow(anew){if(window.KLEG)document.querySelectorAll("#lsMain svg:not([data-b])").forEach(s=>{if(s.ownerSVGElement||!s.getClientRects().length)return;if(anew)s._gr=null;KLEG(s)})}
{let w=innerWidth;addEventListener("resize",()=>{if(innerWidth!==w){w=innerWidth;regrow()}});if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>regrow(true))}
window.__ls={ST,showTab,showStep,L};
/* ---------- disclaimer + feedback (FB-Enable) ----------
 L.about {t,html}: what a tool page says about itself in place of the disclaimer, which then doesn't open by itself. L.where(): where one is in it, for the feedback */
if(L.about){$("discT").textContent=L.about.t;document.querySelectorAll("#disc .modalCard>:not(h2):not(.note):not(.modalRow)").forEach(e=>e.remove());$("discT").insertAdjacentHTML("afterend",L.about.html);$("discOk").textContent="Close"}
const FEEDBACK={form:"https://docs.google.com/forms/d/e/1FAIpQLScaqpadGdwDY_CanACDH3X_ZAQ44LzrCwDYcaxIuaxYk6A5UA/viewform",entry:"entry.249128714"};
const DISC_VER="1";let CM=null,cmState="off";
(async()=>{try{if(window.claude&&window.claude.use){CM=await window.claude.use("comments");if(CM){try{cmState=await CM.canSendToClaude()}catch(e){cmState="off"}}}}catch(e){CM=null}})();
async function refreshFb(){if(CM){try{cmState=await CM.canSendToClaude()}catch(e){cmState="off"}}const to=CM&&cmState==="available";$("fbTo").textContent=to?"Sends straight to Claude as a comment on this page.":"No sign-in needed.";$("fbSend").textContent=to?"Send to Claude":"Send"}
async function sendFb(){const msg=$("fbMsg").value.trim();if(!msg){$("fbStatus").textContent="Please write something first.";return}
 const where=L.where?L.where():L.tabs?ST.tab:ST.tab==="learn"?`Learn step ${ST.step+1}`:{see:"See it",try:"Try it",job:"On the job"}[ST.tab];
 const text=`[${$("fbType").value}] ${msg}\n\nFrom: ${$("fbName").value.trim()||"anonymous"}\nContext: Lesson ${L.sec} / ${L.title}, ${where}, ${navigator.userAgent}`;
 $("fbSend").disabled=true;$("fbStatus").textContent="Sending...";
 try{if(CM&&cmState==="available"){try{const anchor=await CM.anchorFor($("lsMain"));await CM.sendToClaude({anchor,text:text.slice(0,3900)});$("fbStatus").textContent="Sent to Claude.";$("fbMsg").value="";setTimeout(()=>$("fb").hidden=true,1500);return}
   catch(e){if(e&&e.code==="consent_required"){$("fbStatus").textContent="Not sent: allow comments for this page when asked, then press Send again.";return}
    if(e&&!["claude_unavailable","capability_removed","forbidden"].includes(e.code)){$("fbStatus").textContent=`Couldn't send to Claude (${e.code||"error"}). Press Send again to use the form.`;cmState="off";return}cmState="off"}}
  const body=new URLSearchParams();body.append(FEEDBACK.entry,"[Lessons] "+text);await fetch(FEEDBACK.form.replace(/\/viewform.*$/,"/formResponse"),{method:"POST",mode:"no-cors",body});
  $("fbStatus").textContent="Thanks, it was sent.";$("fbMsg").value="";setTimeout(()=>$("fb").hidden=true,1200)}
 catch(e){$("fbStatus").innerHTML=`Couldn't send from here. <a href="${FEEDBACK.form}" target="_blank" rel="noopener">Open the feedback form</a>.`}finally{$("fbSend").disabled=false}}
document.addEventListener("click",e=>{const id=e.target.id;
 if(id==="discOk"){$("disc").hidden=true;if(!L.about)try{localStorage.setItem("ls-disc",DISC_VER)}catch(_){}}
 else if(id==="about")$("disc").hidden=false;
 else if(id==="feedback"){$("fbStatus").textContent="";refreshFb();$("fb").hidden=false;$("fbMsg").focus()}
 else if(id==="fbCancel")$("fb").hidden=true;else if(id==="fbSend")sendFb()});
{let seen=null;try{seen=localStorage.getItem("ls-disc")}catch(_){}if(seen!==DISC_VER&&!L.about)$("disc").hidden=false}
})();
