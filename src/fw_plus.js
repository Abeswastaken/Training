/* ---- framework extras, shared by every trainer (inline.py puts this in app.js) ----
   status line: sim.status(S) says in one line what the equipment is doing and why.
   compare box: the same sim run twice at the same weather, once healthy and once as it is set now, side by side.
     sim.cmp={t:seconds to run, pick:S=>true while the reading is worth taking (or a number under 1: second best, the highest wins), keep:[S keys that are a choice, not a condition], start(twin,sim):extra start state}
     A complaint's set may carry cmp:{s,v,note}: conditions used only for the comparison (a welded contactor shows with the thermostat off). */
function fwTwin(sim,faults,v,s,secs){
  const t=Object.create(sim),c=sim.cmp||{};t.V=Object.assign({},v);t.F={};sim.faults.forEach(f=>t.F[f[0]]=false);
  t.logs=[];t.call=t.mystery=null;t.S=t.init();
  (c.keep||[]).forEach(k=>{if(sim.S[k]!==undefined)t.S[k]=JSON.parse(JSON.stringify(sim.S[k]))});
  if(c.start)Object.assign(t.S,c.start(t,sim));
  Object.assign(t.S,JSON.parse(JSON.stringify(s||{})));
  faults.forEach(k=>{t.F[k]=true;if(t.onFault)t.onFault(k,true)});
  const dt=secs>7200?2:.5,pick=c.pick||(()=>true);let best=null,bq=0;
  for(let x=0;x<secs&&!t.S.dead;x+=dt){t.step(dt);const q=x%5<dt?+pick(t.S):0;if(q&&q>=bq){bq=q;best=t.reads(t.S);t.sayT=sim.status&&q>=1?sim.status.call(t,t.S):null}}
  t.seen=best||t.reads(t.S);return t}
const fwPlain=h=>String(h).replace(/<small>/g," (").replace(/<\/small>/g,")").replace(/<[^>]+>/g,"");
// how far apart two readings must be to count as different: finer for readings shown with more decimals (drafts, microamps)
const fwTol=(h,x)=>{const m=String(h).replace(/<small>[\s\S]*/,"").match(/\d\.(\d+)/),n=m?m[1].length:0;return n<1||n===1&&Math.abs(x)>=20?1:n===1?.3:n===2?.03:.004};
const fwNum=h=>{const m=String(h).replace(/<small>[\s\S]*/,"").replace(/,/g,"").match(/-?\d+(\.\d+)?/);return m?+m[0]:NaN};
// what each active failure does on top of being switched on (a leak shown part way down, a coil that already has ice on it)
const fwCase=(sim,k)=>((((COMPLAINTS[sim.id]||{})[k]||[])[1])||{});
function fwCompare(sim,faults,base){
  const c=sim.cmp||{},hv={},fv=Object.assign({},base||sim.V),cs={},fs={};let secs=c.t||600,note="";
  /* what somebody has chosen (which device, which refrigerant, cooling or heating) is the same on both sides */Object.keys(sim.vsw||{}).forEach(k=>{hv[k]=fv[k]});
  sim.sliders.forEach(s=>{const v=fv[s.k];hv[s.k]=outside(sim,s)||(faults.length&&s.fxOnly)?s.v:v});
  faults.forEach(k=>{const q=fwCase(sim,k),fx=q.fx||{};Object.keys(q.s||{}).forEach(x=>{if((c.keep||[]).includes(x))cs[x]=q.s[x]});
    Object.keys(fx.v||{}).forEach(x=>{const d=sim.sliders.find(s=>s.k===x);hv[x]=d?d.v:hv[x];fv[x]=fx.v[x]});Object.assign(fs,fx.s||{});const z=q.cmp;if(z){Object.assign(cs,z.s||{});Object.assign(hv,z.v||{});Object.assign(fv,z.v||{});note=z.note||note}if(z&&z.t)secs=z.t});
  const h=fwTwin(sim,[],hv,cs,secs),f=fwTwin(sim,faults,fv,Object.assign({},cs,fs),secs);
  const rows=h.seen.map(([l,a],i)=>{const b=(f.seen[i]||[l,"—"])[1],x=fwNum(a),y=fwNum(b),pa=fwPlain(a),pb=fwPlain(b);
    const num=!isNaN(x)&&!isNaN(y),d=y-x,big=num&&Math.abs(d)>Math.max(fwTol(a,x),Math.abs(x)*.03);
    return {l,a,b,m:big?(d>0?"up":"dn"):!num&&pa!==pb?"ne":"eq"}});
  if(sim.status){const nd=x=>x.split(/[.:](\s|$)/)[0].replace(/[\d:.]+/g,""),a=h.sayT||sim.status.call(h,h.S),b=f.S.dead?"The equipment failed.":f.sayT||sim.status.call(f,f.S);if(nd(a)!==nd(b))rows.unshift({l:"Status",a,b,m:"ne",t:1})}
  const ev=[],take=c0=>f.logs.slice().reverse().forEach(([t,m,k])=>{const key=x=>x.replace(/[\d.]+/g,"");if(k===c0&&!ev.some(e=>key(e)===key(m))&&!h.logs.some(l=>key(l[1])===key(m))&&!/^(Fault|Refrigerant leaking)/.test(m))ev.push(m)});take("b");if(!ev.length)take("w");
  return {rows,ev:ev.slice(0,3),secs,note}}
function fwTable(r){const mk={up:'<i class="up">▲<span class="vh"> higher</span></i>',dn:'<i class="dn">▼<span class="vh"> lower</span></i>',ne:'<i class="ne">≠<span class="vh"> different</span></i>',eq:'<i class="eq">=<span class="vh"> about the same</span></i>'};
  return `<table class="cmpT"><thead><tr><th>Reading</th><th>Healthy</th><th></th><th>This system</th></tr></thead><tbody>${r.rows.map(x=>`<tr class="${x.m}${x.t?" t":""}"><td>${x.l}</td><td>${x.a}</td><td>${mk[x.m]}</td><td>${x.b}</td></tr>`).join("")}</tbody></table>${r.ev.length?`<p class="cmpE"><b>What it leads to:</b> ${r.ev.map(e=>e.replace(/\.$/,"")).join(". ")}.</p>`:""}`}
const fwMins=s=>s>=7200?`${Math.round(s/3600)} hours`:`${Math.round(s/60)} minutes`;
let fwTimer=0;
function fwAbnormal(sim){return sim.faults.some(f=>sim.F[f[0]])||sim.sliders.some(s=>s.n&&outside(sim,s))}
function fwCmpSync(){clearTimeout(fwTimer);const box=$("cmpBox");if(!box)return;const sim=cur,busy=sim.call&&!sim.call.done;
  /* on a phone the box sits above the tabs: there it stays as a bar when there is nothing to compare, so the list of failures doesn't jump with the first one */
  if(!sim.cmp||busy||sim.S.dead||!fwAbnormal(sim)){const bar=innerWidth<1000&&sim.cmp&&!busy&&!sim.S.dead;box.hidden=!bar;box.classList.toggle("off",!!bar);return}box.classList.remove("off");
  fwTimer=setTimeout(()=>{if(sim!==cur||(sim.call&&!sim.call.done))return;const on=sim.faults.filter(f=>sim.F[f[0]]).map(f=>f[0]);
    try{const r=fwCompare(sim,on);$("cmpIn").innerHTML=`<p>The same system at the same weather, ${fwMins(r.secs)} after it starts: once with nothing wrong, once with ${on.length?"your failure"+(on.length>1?"s":"")+" on":"your settings"}.${r.note?" "+r.note:""}</p>`+fwTable(r);box.hidden=false}catch(e){box.hidden=true;console.error("compare",e.message)}},180)}
/* the status line, the failure note and the compare box go around the readings; built here so every trainer page gets them */
function fwSetup(){const rd=$("reads");if(!rd||$("stLine"))return;
  const st=document.createElement("div");st.className="stLine";st.id="stLine";st.innerHTML='<span id="stTxt" role="status"></span><span id="stF"></span>';rd.before(st);
  const strip=rd.closest(".strip"),bx=document.createElement("details");bx.id="cmpBox";bx.className="cmpBox";bx.hidden=true;let op=innerWidth>=1000;try{const v=localStorage.getItem("cmp-open");if(v)op=v==="1"}catch(e){}bx.open=op;
  bx.innerHTML='<summary>Compare with a healthy system<span class="cmpN"> (nothing is wrong now)</span></summary><div id="cmpIn"></div>';strip.after(bx);bx.addEventListener("toggle",()=>{try{localStorage.setItem("cmp-open",bx.open?"1":"0")}catch(e){}})}
function fwStatus(){const el=$("stTxt");if(!el)return;const S=cur.S,t=S.dead?"The equipment failed. Press Reset to start over.":cur.status?cur.status(S):"";if(el.textContent!==t)el.textContent=t;const L=$("stLine");L.hidden=!t&&!$("stF").textContent;
  const busy=cur.call&&!cur.call.done,on=busy?[]:cur.faults.filter(f=>cur.F[f[0]]).map(f=>f[1]),n=busy?"Service call open: one hidden fault":on.length?`${on.length>1?on.length+" failures on":"Failure on"}: ${on.join(", ")}`:"";if($("stF").textContent!==n)$("stF").textContent=n;
  /* the line keeps the greatest height it has needed for this system, or everything below it would go up and down */
  const two=innerWidth>=1000&&cur.lines||0,w=cur.id+innerWidth+(two&&n?"F":""),k=t+n;if(L._k!==k||L._w!==w){L._k=k;fwTall(L,w,two?two*20+(n?22:0):0)}}
/* el never gets lower again, as long as what stays the same. from: the room it gets right away (a system whose sentence runs over two lines sets lines:2) */
function fwTall(el,what,from=0){if(el._w!==what){el._w=what;el._h=from;el.style.minHeight=from?from+"px":"";el.style.boxSizing="border-box"}const h=el.offsetHeight;if(h>el._h){el._h=h;el.style.minHeight=h+"px"}}
/* On a phone all is in one column. When something above the tabs or the comparison still gets taller (a reset button, a longer line), the page scrolls along, so that the button under a finger stays there. Not all browsers do that by themselves */
let fwAt=null,fwSc=0;addEventListener("scroll",()=>{fwSc=performance.now()},{passive:true});
function fwHold(){const r=$("reads");if(r)fwTall(r,cur.id+innerWidth);
  const c=$("cmpBox"),a=c&&!c.hidden?c.getBoundingClientRect().top:-1,t=innerWidth<1000&&(a>0&&a<innerHeight?c:document.querySelector(".tabs"));if(!t){fwAt=null;return}const v=t.getBoundingClientRect().top,y=v+scrollY,o=fwAt&&fwAt[3]===t?fwAt:null,d=o?y-o[0]:0;
  if(o&&o[2]===cur.id&&Math.abs(d)>1&&Math.abs(v-o[1]-d)<1&&o[1]<innerHeight&&scrollY>0&&performance.now()-fwSc>150)scrollBy({top:d,behavior:"instant"});
  fwAt=[y,t.getBoundingClientRect().top,cur.id,t]}
/* every part on the drawing is a button with a name: for the keyboard, for screen readers, and as a tooltip with a mouse */
/* the color key under the drawing, when a system has its own: [color, text] is a band, [color, text, 1] a dashed arrow */
function fwLegend(){const e=document.querySelector(".legend");if(e&&cur.legend)e.innerHTML=cur.legend.map(([c,t,d])=>`<span><i ${d?`class="ar" style="border-color:${c}"`:`style="background:${c}"`}></i>${t}</span>`).join("");const h=document.getElementById("hint");if(h&&cur.tip)h.firstChild.nodeValue=cur.tip}
function fwParts(){fwLegend();const svg=$("svg");svg.setAttribute("aria-label",cur.name+" drawing");svg.querySelectorAll(".part").forEach(g=>{const p=cur.parts[g.dataset.p];if(!p)return;const n=g.dataset.n||p.n;g.setAttribute("role","button");g.setAttribute("aria-label",n);
  if(!g.querySelector(":scope>title")){const t=document.createElementNS("http://www.w3.org/2000/svg","title");t.textContent=n;g.prepend(t)}})}
const fwClk=s=>{s=Math.max(0,Math.ceil(s));return `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`};
/* checks: tests a tech goes and makes, whose answers don't show on the gauges. sim.checks=[[id,label,(S,F,V,sim)=>what you find ([text,0] when it can't tell you anything in this state),1 if always worth doing]], sim.prove={fault:[ids that prove it]} */
function fwCheck(sim,id){const k=sim.checks.find(x=>x[0]===id);if(!k)return;let r=k[2](sim.S,sim.F,sim.V,sim),tells=true;if(Array.isArray(r)){r=r[0];tells=false}delete sim.chk[id];sim.chk[id]=[k[1],r];
  if(tells&&sim.call&&!sim.call.done)sim.call.did[id]=1;log(sim,`${k[1]}: ${r}`);syncFaults();const b=document.querySelector(`[data-chk="${id}"]`);if(b)b.focus({preventScroll:true})}
/* the switches as buttons and pick lists. Those with g:"heading" are sorted under small headings */
function fwSwitches(list,sm){const g=[];list.forEach(([w,i])=>{let e=g.find(x=>x[0]===(w.g||""));if(!e)g.push(e=[w.g||"",[]]);
  e[1].push(w.opts?`<label class="swSel"><span>${w.label}</span><select data-sws="${i}">${(typeof w.opts==="function"?w.opts():w.opts).map(([v,t])=>`<option value="${v}">${t}</option>`).join("")}</select></label>`:`<button class="btn${sm?" sm":""}" data-sw="${i}"></button>`)});
  return g.map(([n,b])=>`${n?`<h4 class="swG">${n}</h4>`:""}<div class="btns${sm?" chkB":""}">${b.join("")}</div>`).join("")}
/* switches and buttons marked q sit in the ticket too, so nobody has to leave the call to work the equipment */
/* a fault counts as proved when one of its checks is done; an entry that is a list of checks needs all of them */
const fwProved=(sim,k,did)=>((sim.prove||{})[k]||[]).some(x=>Array.isArray(x)?x.every(y=>did[y]):did[x]);
/* switches and sliders with show:(S)=>… are left out while that says no */
const fwShown=sim=>sim.switches.map((w,i)=>[w,i]).filter(([w])=>!w.show||w.show(sim.S));
function fwQuick(sim){const s=fwShown(sim).filter(([w])=>w.q);if(!s.length)return "";const acts=sim.actions.filter(a=>a.q);
  return `<h4>Switches</h4>${fwSwitches(s,1)}${acts.length?`<div class="btns chkB">${acts.map(a=>`<button class="btn sm" data-act="${a.id}"${a.show(sim.S)?"":" hidden"}>${a.l}</button>`).join("")}</div>`:""}`}
function chkHTML(sim){const r=sim.chk||{},ks=Object.keys(r).reverse(),here=c=>!(sim.noChk&&sim.noChk(c[0]));
  const own=sim.checks.filter(c=>c[3]===2&&here(c)),did=sim.call&&!sim.call.done?sim.call.did:sim.did||{};
  return `<div class="btns chkB">${sim.checks.filter(c=>c[3]!==2&&here(c)).map(([k,l])=>`<button class="btn sm" data-chk="${k}" aria-pressed="${!!r[k]}">${l}</button>`).join("")}</div>${own.length?`<p class="chkO">Tests you do yourself on the drawing:</p><ul class="chkD">${own.map(([k,l])=>`<li class="${did[k]?"ok":""}">${l}${did[k]?`<b> ${did[k]===1?"done":did[k]}</b>`:""}</li>`).join("")}</ul>${sim.sheet?`<div class="btns chkB"><button class="btn sm" data-totab="sheet">Open the ${(sim.sheetName||"Test sheet").toLowerCase()}</button></div>`:""}`:""}${ks.length?`<ul class="chkR" aria-live="polite">${ks.map(k=>`<li><b>${r[k][0]}</b> ${r[k][1]}</li>`).join("")}</ul>`:""}`}
/* a test the learner did on the drawing itself (moved the gauge, timed the dial): note it with what it showed. It counts as proof in a service call */
function fwDid(sim,id,note){const c=sim.call&&!sim.call.done?sim.call:null,d=c?c.did:sim.did||(sim.did={}),v=note||1;if(d[id]===v)return;const had=!!d[id];d[id]=v;if(!had&&sim===cur){syncFaults()}}
/* "Learn it" links on a part's card. window.LNAV.parts = {system: {part: [[title, path], ...]}} is written by build_site.py from part_lessons.py. */
function fwLearn(sim,k){const l=((window.LNAV&&LNAV.parts||{})[sim.id]||{})[k];return l?`<h4>Learn it</h4><ul>${l.map(([t,p])=>`<li><a href="${p}">Lesson: ${t}</a></li>`).join("")}</ul>`:""}
/* a tab whose content belongs to the system: sim.sheet={html() once, draw(sim,el) a few times a second while the tab is open}. The page brings a button with data-tab="sheet" and a panel p-sheet. */
let fwShT=0;
function fwSheet(now){const el=$("p-sheet");if(!el||!cur.sheet)return;if(el.dataset.id!==cur.id){el.dataset.id=cur.id;el.innerHTML=cur.sheet.html(cur)}if(el.hidden||now-fwShT<200)return;fwShT=now;cur.sheet.draw(cur,el)}
/* a press means what was under the finger when it went down. When a wheel turns or a dash runs on before the finger is up,
   the browser hands the click to what both places have in common, and no part would get it. A part that was drawn again in between is looked up by its name */
{let d=null;document.addEventListener("pointerdown",e=>{const p=e.target.closest&&e.target.closest(".part");d=p?[p,e.clientX,e.clientY]:null},true);
 document.addEventListener("click",e=>{const t=e.target;if(!d||!e.isTrusted||!t.closest||t.closest("button,a,input,select,label,summary,.part")||Math.hypot(e.clientX-d[1],e.clientY-d[2])>6)return;
  let p=d[0];if(!p.isConnected)p=[...document.querySelectorAll("#svg .part")].find(q=>q.dataset.p===p.dataset.p&&q.dataset.go===p.dataset.go);
  if(p){e.stopImmediatePropagation();p.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true}))}},true)}
