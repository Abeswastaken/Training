/* ============ Carlyle 06D page: Run it, Look inside, Take it apart, Service calls, Specs ============
 Model: comp_sim.js. Drawings: comp_kit.js (cutaway), comp_ext.js (outside), comp_tear.js (exploded). Bench: comp_bench.js. Repairs: comp_jobs.js. Calls: comp_calls.js. */
(()=>{
const $=id=>document.getElementById(id);
const SRC=[["Carlyle: Service Guide for 06D, 06E and 06CC compressors","https://siglers.com/mwdownloads/download/link/id/8873"],["Carlyle: 06D/06E Application Data (574-069)","https://siglers.com/mwdownloads/download/link/id/8881"],["Carlyle: Capacity Control Valves for 06D, 06E (99TA516174)","https://siglers.com/mwdownloads/download/link/id/8930"],["Carlyle: 06D installation instructions (574-067)","https://www.manualslib.com/manual/1245362/Carlyle-06d.html"],["Carlyle: 06D/06E parts and accessories catalog (06.008)","https://www.shareddocs.com/hvac/docs/2002/Public/03/06-008.pdf"],["The Engineering Mindset: chiller compressor types (reciprocating)","https://theengineeringmindset.com/chiller-compressor-types/"]];
const srcs=()=>`<details><summary>Sources</summary><ul class="lsSrc">${SRC.map(([n,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${n}</a></li>`).join("")}</ul></details>`;
if(!$("c6Css")){const st=document.createElement("style");st.id="c6Css";st.textContent=`.c6Jb{display:grid;gap:12px;margin-bottom:12px}@media(min-width:900px){.c6Jb.two{grid-template-columns:minmax(0,1.2fr) minmax(280px,1fr);align-items:start}}.c6Ch{display:flex;flex-wrap:wrap;gap:8px}.c6Ch .btn.ok::after{content:" ✓";color:var(--ok-t);font-weight:700}.c6Ch .btn[aria-pressed="true"].ok::after{color:inherit}
.c6Q{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.c6Q input{font:inherit;padding:9px;width:92px;border:1px solid var(--panel-edge);border-radius:6px;background:var(--paper);color:var(--ink)}.c6In{font:inherit;padding:9px;border:1px solid var(--panel-edge);border-radius:6px;background:var(--paper);color:var(--ink);width:100%;max-width:280px;box-sizing:border-box}
.c6Pvp{display:grid;gap:8px 24px;align-items:center}.c6Pvp svg{width:100%;height:auto;max-width:640px}@media(min-width:760px){.c6Pvp{grid-template-columns:minmax(0,1.5fr) minmax(0,1fr)}}#c6Pt{font-size:15px;line-height:1.5}#c6Pt b{display:block;font:600 38px/1.1 var(--display)}.c6Jb .group>div:empty{display:none}.c6Pl summary{cursor:pointer;font-weight:600}.c6Pl .btns{margin-top:8px}`;document.head.appendChild(st)}
/* finished jobs and calls are kept on this device only */
const DONE=(()=>{let d={};try{d=JSON.parse(localStorage.getItem("c6-done")||"{}")}catch(e){}return {has:k=>!!d[k],add:k=>{d[k]=1;try{localStorage.setItem("c6-done",JSON.stringify(d))}catch(e){}}}})();

/* ---------- Run it ---------- */
const SERIALS=["1094J","3298J","2202U","4503U","2284J","1089J","3079J","4481J"];
const JOBS={
 free:{t:"Look around",say:"Everything on this one works. Tap a gauge, a head, the terminal box or the sight glass to read it. Open and shut the valves and see what changes.",st:()=>({}),steps:[]},
 start:{t:"Start it up",say:"It has been open for repair. The vacuum is done, both valves are shut, and liquid is sitting in the suction line. Get it running without breaking a valve.",
  st:()=>({on:0,cold:1,sv:0,dv:0,liq:1,Pc:1.2,Pd:1.2,box:30,tOff:9999,dil:.02}),
  steps:[["Open the discharge valve before anything turns",S=>S.dv&&!S.run||S.jd[0]],["Suction valve one turn open, then start",S=>S.run&&S.sv>0&&S.sv<1&&S.dv],["Let it run 10 minutes like that, no knocking",S=>S.run&&S.tRun>=600&&!S.slug&&S.dv],["Suction valve all the way open",S=>S.run&&S.sv>=1&&!S.slug],["Oil pump at least 18 psi over suction",S=>S.run&&S.sv>=1&&S.net>=18]],
  ok:"Up and running. The throttled valve let the liquid boil off a little at a time instead of all at once."},
 net:{t:"Net oil pressure",say:"Read both gauges and work out the net oil pressure. Then decide if it's right for a compressor of that age.",
  st:()=>{const serial=K.pick(SERIALS),r=CS.oilFor(serial).r,low=Math.random()<.5;return {serial,nb:(r[0]+r[1])/2+K.rnd(-2,2),wear:low?.55:0,box:K.rnd(-10,20),amb:K.rnd(70,95),isLow:low}},steps:[],
  ask:S=>`<p>Serial number <b>${S.serial}</b>: week ${CS.oilFor(S.serial).w} of ${CS.oilFor(S.serial).y}. The Specs tab has the ranges by age.</p><div class="c6Q"><label>Net oil pressure <input id="c6Net" inputmode="decimal" autocomplete="off"> psi</label><button type="button" class="btn" data-q="ok">Normal for its age</button><button type="button" class="btn" data-q="low">Too low</button></div>`,
  ans:(k,S)=>{const v=parseFloat($("c6Net").value),r=CS.oilFor(S.serial).r,want=S.net;if(!isFinite(v))return ["mid","Type the number first."];const sum=`${K.f0(CS.g(S.Pc+S.net))} − ${K.f0(CS.g(S.Pc))} = ${K.f0(CS.g(S.Pc+S.net))-K.f0(CS.g(S.Pc))}`;
   if(Math.abs(v-want)>2)return ["no","Not the net. It's the oil pump gauge minus the suction gauge, because the pump starts from crankcase pressure."];const low=want<r[0];
   return (k==="low")===low?["ok",`${sum} psi. This one should make ${r[0]} to ${r[1]}, so it's ${low?"too low":"right where it belongs"}.`]:["no",`${sum} psi is right. Look at the range for a ${CS.oilFor(S.serial).y} machine again: ${r[0]} to ${r[1]} psi.`]}},
 pd:{t:"Pump-down valve test",say:"Find out if the valves and gaskets leak without taking anything apart. Then call it: pass or fail. It's a different machine every time.",
  st:()=>({f:K.pick(["ok","ok","dreed","gasket"]),box:K.rnd(-8,10),amb:K.rnd(76,92)}),
  steps:[["Shut the suction valve while it runs",S=>S.run&&!S.sv],["Crankcase down to 2 psig or lower (a bad leak never gets there)",S=>!!S.pd],["Stop it",S=>S.pd&&S.pd.k>=2],["Read the discharge gauge at 30 seconds, and again a minute later",S=>!!S.pdR]],
  ask:S=>S.pdR?`<div class="c6Q"><button type="button" class="btn" data-q="ok">Pass</button><button type="button" class="btn" data-q="bad">Fail: something leaks inside</button></div>`:"",
  ans:(k,S)=>{const bad=S.f!=="ok",d=S.pdR,t=`It lost ${K.f0(d.first)} psi in the first half minute, then ${K.f1(d.rate)} psi in the next minute. The limit for that minute is 3.`;return (k==="bad")===bad?["ok",t+(bad?(S.f==="gasket"?" It couldn't pull a vacuum either: that points at a blown gasket.":" It pulled a vacuum fine, so look at the discharge valves."):" Passed. The first half minute doesn't count: that drop is normal.")]:["no",t+" Look again."]}},
 unl:{t:"Unload a head",say:"Take the near head out of work with its unloader, then bring it back.",st:()=>({box:0}),
  steps:[["Power the unloader coil",S=>CS.unl(S)],["Near head cools below 125°F while the far head stays hot",S=>CS.unl(S)&&S.hf<125&&S.hr>150],["Take the power off again: near head back over 160°F",S=>!CS.unl(S)&&S.hf>160]],
  ok:"Power on means unloaded. Two of four cylinders gave about half the capacity for 57% of the power, and suction pressure went up."},
 trip:{t:"Trip the oil switch",say:"See for yourself what a dead crankcase heater does.",st:()=>({box:0}),
  steps:[["Heater off, then leave it off overnight",S=>!S.run&&S.dil>.4],["Start it and watch the glass and the oil gauge",S=>S.run&&S.foam>.4],["120 seconds without oil pressure: it trips",S=>!!S.trip],["Push the reset. Heater on overnight, and start it again: no trip",S=>S.run&&S.tRun>130&&S.dil<.1&&!S.trip&&S.heater]],
  ok:"Same compressor, same switch. The only difference was warm oil."}};
function mountRun(el){let J="free",told="",wait=0;
 el.innerHTML=`<div class="c6Jb"><div class="group"><h3>Pick a job</h3><div class="c6Ch" id="c6Jl"></div><p class="lsSay" id="c6Js" style="margin:0"></p><ol class="c6St" id="c6Jt"></ol><div id="c6Jq"></div><div id="c6Jr" aria-live="polite"></div></div></div><div id="c6Bn"></div>
 <p class="note" style="margin-top:12px">One 06DR316 (4 cylinders, 5 hp, 208/230 V) on an R-404A walk-in freezer. Oil pressures, unloading steps, switch settings and test limits are Carlyle's. Temperatures, amps and how fast things change come from a typical model, not rating data.</p>${srcs()}`;
 const B=C6.bench({pre:"rn_",init:()=>{const S=CS.fresh(JOBS[J].st());S.spd=1;S.jd=[];return S},groups:S=>C6.G1(S),
  sliders:[["box","Freezer box",-10,40,1,v=>v+"°F"],["amb","Outdoor air",40,110,1,v=>v+"°F"]],sliderT:"Conditions",
  after:S=>{const j=JOBS[J];j.steps.forEach((s,i)=>{if(!S.jd[i]&&(!i||S.jd[i-1])&&s[1](S))S.jd[i]=1});
   const h=j.steps.map((s,i)=>`<li class="${S.jd[i]?"ok":!i||S.jd[i-1]?"now":""}">${s[0]}</li>`).join("")+"|"+(j.ask?j.ask(S):"");
   if(h!==told){told=h;const [a,b]=h.split("|");$("c6Jt").innerHTML=a;$("c6Jt").hidden=!a;if($("c6Jq").dataset.h!==b){$("c6Jq").dataset.h=b;$("c6Jq").innerHTML=b}}
   if(j.ok&&j.steps.every((_,i)=>S.jd[i])&&!S.jw){S.jw=1;win(j.ok)}}});
 const chips=()=>{$("c6Jl").innerHTML=Object.entries(JOBS).map(([k,j])=>`<button type="button" class="btn${DONE.has("j_"+k)?" ok":""}" data-job="${k}" aria-pressed="${k===J}">${j.t}</button>`).join("");$("c6Js").innerHTML=JOBS[J].say};
 const res=(k,t)=>{$("c6Jr").innerHTML=t?`<p class="lsRes ${k}">${t}</p>`:""},win=t=>{DONE.add("j_"+J);chips();res("ok",t+` <button type="button" class="btn sm" data-new="1">Do it again</button>`)};
 const go=k=>{J=k;told="";$("c6Jq").dataset.h="";$("c6Jq").innerHTML="";res("","");chips();B.run.api.set({})};
 B.mount($("c6Bn"));chips();
 el.addEventListener("click",e=>{const j=e.target.closest("[data-job]"),a=e.target.closest("[data-q]");if(j)go(j.dataset.job);if(e.target.closest("[data-new]"))go(J);
  if(a){const S=B.run.api.S,[k,t]=JOBS[J].ans(a.dataset.q,S);if(k==="ok")win(t);else res(k,t)}});
 el.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="c6Net")e.preventDefault()});
 window.__c6b={go,api:B.run.api,ans:k=>JOBS[J].ans(k,B.run.api.S)}}

/* ---------- Look inside ---------- */
let V={th:0.9,play:!matchMedia("(prefers-reduced-motion:reduce)").matches,spd:3,CR:8,oil:false,unl:false,hl:null},timer=null;
function mountCut(el){let quiz=null;
 el.innerHTML=`<div class="lsSee"><div class="lsView"><div class="drawing"><div class="scroller lsTap"><svg id="c6Svg" viewBox="40 -8 640 388" role="img" aria-label="Carlyle 06D compressor cut open along the crankshaft"></svg></div></div><p class="lsSay" id="c6Ph" style="margin:8px 0 0"></p></div>
 <div class="lsSide"><div class="group"><h3>Parts</h3><div id="c6Info" aria-live="polite"><p class="note">Tap a part on the drawing to see what it does.</p></div><div class="btns"><button type="button" class="btn" id="c6Quiz">Quiz me</button></div><details class="c6Pl"><summary>All parts</summary><div class="btns" id="c6Parts">${C6.PARTS.map(p=>`<button type="button" class="btn sm" data-part="${p[0]}">${p[1]}</button>`).join("")}</div></details></div>
 <div class="group"><h3>Turn it</h3><div class="btns"><button type="button" class="btn blue" id="c6Play">Pause</button><button type="button" class="btn" id="c6Step">Step</button></div>
  <div class="row"><label for="c6Spd">Speed (slowed down a lot)</label><output id="c6oSpd"></output><input type="range" id="c6Spd" min="1" max="10" step="1" value="${V.spd}"></div>
  <div class="row"><label for="c6CR">Compression ratio</label><output id="c6oCR"></output><input type="range" id="c6CR" min="2" max="14" step="0.5" value="${V.CR}"></div>
  <label class="lsChk"><input type="checkbox" id="c6Oil"> Show the oil path</label><label class="lsChk"><input type="checkbox" id="c6Unl"> Unload this head</label>
  <p class="note">A real 06D turns about 1750 rpm: every piston goes up and down 29 times a second.</p></div></div></div>
 <div class="lsPane c6Pvp" style="margin-top:12px"><svg id="c6Pv" viewBox="0 0 470 226" role="img" aria-label="Pressure and volume in the left cylinder"></svg><div id="c6Pt"></div></div>`;
 /* the tap spots stay put while the drawing under them is redrawn, so a press that lasts longer than one frame still lands */
 $("c6Svg").innerHTML=`<g id="c6Art"></g>${C6.spots()}`;
 const draw=()=>{$("c6Art").innerHTML=C6.cut({th:V.th,CR:V.CR,oilpath:V.oil,hl:V.hl,unl:V.unl?1:0});
  const a=C6.pv(V.th,V.CR),b=C6.pv(V.th+Math.PI,V.CR);$("c6Ph").innerHTML=V.unl?"<b>Unloaded.</b> The plug covers the suction passage, so no new gas reaches this head. The pistons still go up and down, but they squeeze and let go of the same bit of gas.":`<b>Left cylinder:</b> ${C6.PHASE[a.ph]}.<br><b>Right cylinder:</b> ${C6.PHASE[b.ph]}.`;
  K.paint($("c6Pv"),V.unl?K.lbl(235,110,"NO NEW GAS, NO WORK DONE"):K.lbl(48,20,"LEFT CYLINDER, ONE TURN OF THE CRANK",{a:"start"})+C6.card(48,42,350,146,V.CR,V.th));const t=V.unl?"<b>0%</b>None of the stroke brings in new gas.":`<b>${K.f0(C6.ve(V.CR)*100)}%</b>of the stroke brings in new gas. At a higher compression ratio the gas trapped at the top takes longer to expand, so less new gas fits (typical).`;if($("c6Pt").dataset.t!==t){$("c6Pt").dataset.t=t;$("c6Pt").innerHTML=t}
  $("c6oSpd").textContent=V.spd;$("c6oCR").textContent=K.f1(V.CR)+" : 1"};
 const run=()=>{clearInterval(timer);timer=null;if(V.play)timer=setInterval(()=>{if(!$("c6Svg")||$("tab-cut").hidden)return;V.th=(V.th+0.02*V.spd)%(2*Math.PI);draw()},60);$("c6Play").textContent=V.play?"Pause":"Play"};
 const info=h=>{$("c6Info").innerHTML=h},ask=()=>info(quiz.i<quiz.q.length?`<p class="lsRes mid">${quiz.i+1} of ${quiz.q.length}. Tap the <b>${C6.part(quiz.q[quiz.i])[1].toLowerCase()}</b>.</p>`:`<p class="lsRes ok">${quiz.ok} of ${quiz.q.length} on the first tap.</p>`);
 const pick=k=>{if(quiz&&quiz.i<quiz.q.length){const w=quiz.q[quiz.i];if(k===w){if(!quiz.miss)quiz.ok++;V.hl=k;quiz.i++;quiz.miss=0;const p=C6.part(k);ask();$("c6Info").insertAdjacentHTML("afterbegin",`<p class="lsRes ok"><b>${p[1]}.</b> ${p[4]}</p>`)}else{quiz.miss=1;V.hl=null;info(`<p class="lsRes no">That's the ${C6.part(k)[1].toLowerCase()}. Tap the <b>${C6.part(w)[1].toLowerCase()}</b>.</p>`)}draw();return}
  V.hl=V.hl===k?null:k;const p=C6.part(V.hl);info(p?`<p class="lsRes"><b>${p[1]}.</b> ${p[4]}</p>`:`<p class="note">Tap a part on the drawing to see what it does.</p>`);el.querySelectorAll("#c6Parts .btn").forEach(b=>b.setAttribute("aria-pressed",b.dataset.part===V.hl));draw()};
 el.addEventListener("click",e=>{const p=e.target.closest("[data-part]");if(p){pick(p.dataset.part);return}
  if(e.target.id==="c6Quiz"){const ks=C6.PARTS.map(p=>p[0]).sort(()=>Math.random()-.5).slice(0,8);quiz=quiz&&quiz.i<quiz.q.length?null:{q:ks,i:0,ok:0,miss:0};V.hl=null;$("c6Quiz").textContent=quiz?"Stop the quiz":"Quiz me";if(quiz)ask();else info(`<p class="note">Tap a part on the drawing to see what it does.</p>`);draw()}
  if(e.target.id==="c6Play"){V.play=!V.play;run()}if(e.target.id==="c6Step"){V.play=false;run();V.th=(V.th+Math.PI/8)%(2*Math.PI);draw()}});
 el.addEventListener("input",e=>{const t=e.target;if(t.id==="c6Spd")V.spd=+t.value;if(t.id==="c6CR")V.CR=+t.value;if(t.id==="c6Oil")V.oil=t.checked;if(t.id==="c6Unl")V.unl=t.checked;draw()});
 draw();run()}

/* ---------- Take it apart ---------- */
let TJ="vp";
function mountTear(el){el.innerHTML=`<div class="c6Ch" id="c6Tj" style="margin-bottom:12px"></div><div id="c6Tb"></div><p class="note" style="margin-top:12px">Order, warnings and torques follow the Carlyle service guide. The drawing is simplified and not to scale. Rods, pistons, crankshaft and motor are normally not repaired in the field: damage there means a replacement compressor.</p>${srcs()}`;
 const go=k=>{TJ=k;$("c6Tj").innerHTML=Object.values(C6.JOB).map(j=>`<button type="button" class="btn${DONE.has("t_"+j.id)?" ok":""}" data-tj="${j.id}" aria-pressed="${j.id===k}">${j.name}</button>`).join("");const H=C6.hands(C6.JOB[k],{pre:1,after:S=>{if(S.fin&&!S.told){S.told=1;DONE.add("t_"+k);el.querySelectorAll("[data-tj]").forEach(b=>b.classList.toggle("ok",DONE.has("t_"+b.dataset.tj)))}}});const box=document.createElement("div");$("c6Tb").replaceChildren(box);H.mount(box);window.__c6t=H.api};
 el.addEventListener("click",e=>{const t=e.target.closest("[data-tj]");if(t)go(t.dataset.tj)});go(TJ)}

/* ---------- Service calls ---------- */
function mountFix(el){let n=0;
 el.innerHTML=`<div class="group" style="margin-bottom:12px"><h3>Service calls</h3><div class="c6Ch" id="c6Fl"></div><p class="lsSay" id="c6Fs" style="margin:0"></p></div><div id="c6Fb"></div>${srcs()}`;
 const chips=()=>{$("c6Fl").innerHTML=C6.CALLS.map((c,i)=>`<button type="button" class="btn${DONE.has("c_"+c.f)?" ok":""}" data-call="${i}" aria-pressed="${i===n}">Call ${i+1}</button>`).join("")};
 const go=i=>{n=i;const c=C6.CALLS[i],t=C6.callTask(c.f),box=document.createElement("div");$("c6Fs").innerHTML=c.say;$("c6Fb").replaceChildren(box);t.mount(box,()=>{DONE.add("c_"+c.f);chips()});window.__c6f=t.api;chips()};
 el.addEventListener("click",e=>{const b=e.target.closest("[data-call]");if(b)go(+b.dataset.call)});go(0)}

/* ---------- Specs ---------- */
const DUTY={M:"medium temperature",R:"low temperature",S:"service replacement, suction cut-off unloading",X:"service replacement, hot gas bypass unloading"};
const CFM={"08":8.0,"09":8.7,"13":13.0,"16":15.9,"18":18.3,"20":20.0,"24":24,"25":25,"28":28,"37":37,"41":41};
const KEY={0:"new compressor",2:"new compressor",3:"new compressor",6:"service compressor, remanufactured",7:"service compressor, new"};
const ELEC={"31":"575 V, 3 phase, 60 Hz","32":"208/230 V, 3 phase, 60 Hz","36":"400/460 V, 3 phase, 50/60 Hz"};
const PLANT={J:"Syracuse",U:"Atlanta (from 2001)",M:"Atlanta, service compressors",P:"Phoenix, service compressors"};
const decode=s=>{s=s.toUpperCase().replace(/[^0-9A-Z]/g,"");const m=s.match(/^06D([A-Z])(\d)(\d\d)(\d)?/);if(!m)return `<p class="lsRes no">Start with 06D, a letter and three digits, like 06DR3370DA3650.</p>`;
 const r=[["06D","Carlyle 06D semi-hermetic"],[m[1],DUTY[m[1]]||(m[1]>="A"&&m[1]<="K"?"air conditioning duty":"see the service guide")],[m[2],"motor size code (it is not the horsepower)"],[m[3],CFM[m[3]]?CFM[m[3]]+" cfm displacement at 1750 rpm":"displacement code: see the service guide"]];
 if(m[4])r.push([m[4],KEY[m[4]]||"see the service guide"]);const el=s.slice(10,12);if(ELEC[el])r.push([el,ELEC[el]]);
 return `<table class="lsTbl">${r.map(x=>`<tr><td><b>${x[0]}</b></td><td>${x[1]}</td></tr>`).join("")}</table><p class="note">The rest covers electrical variations, unloading and packaging. The nameplate and the service guide have the final word.</p>`};
const serial=s=>{const d=CS.oilFor(s);if(!d)return `<p class="lsRes no">Enter the first five characters, like 1094J (week, year, plant).</p>`;
 return `<p class="lsRes">Week ${d.w} of ${d.y}${PLANT[d.pl]?", "+PLANT[d.pl]:""}. Net oil pressure for an 06D of this age: <b>${d.r[0]} to ${d.r[1]} psi</b>.</p>`};
const tbl=(h,rows)=>`<div style="overflow-x:auto"><table class="lsTbl"><tr>${h.map(c=>`<th>${c}</th>`).join("")}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`;
function mountSpec(el){
 el.innerHTML=`<div class="lsJob">
 <div class="group"><h3>Model number</h3><label class="lsPick">Type a model number <input id="spM" class="c6In" value="06DR3370DA3650" autocomplete="off"></label><div id="spMo"></div></div>
 <div class="group"><h3>Serial number and oil pressure</h3><label class="lsPick">First five characters of the serial number <input id="spS" class="c6In" style="max-width:160px" value="1094J" autocomplete="off"></label><div id="spSo"></div>
  ${tbl(["Built","Net oil pressure (06D)"],[["March 1994 and later (serial 1094J on)","18 to 26 psi"],["May 1984 to March 1994 (serial 2084J to 1094J)","16 to 22 psi"],["Before May 1984 (before serial 2084J)","12 to 18 psi"]])}<p class="note">Net oil pressure = oil pump gauge minus suction gauge. Service compressors changed over later, from serial 2994M. Carlyle's 2015 installation sheet gives 18 to 34 psi for new machines, so go by the paperwork that came with yours.</p></div>
 <div class="group"><h3>Physical data</h3>${tbl(["Model","hp","cfm","Cyl.","Stroke","Oil, pints","Weight, lb"],C6.MODELS.map(m=>[m[0],m[1],K.f1(m[2]),m[3],m[4]+" in.",m[5],m[6]??"see guide"]))}<p class="note">All of these have a 2 in. bore. The cfm is at 1750 rpm. Six-cylinder 06D models (about 24 to 41 cfm) are in the service guide. Displacement = cylinders × 0.785 × bore² × stroke × rpm ÷ 1728, with bore and stroke in inches.</p></div>
 <div class="group"><h3>Oil</h3>${tbl(["Item","Value"],[["Sight glass, running","1/4 to 3/4"],["Oil safety switch","Starts counting at 4 to 8 psi net, resets itself at 8 to 11 psi, trips after 120 seconds, manual reset"],["Electronic switch 06DA509570","Starts counting at 8 to 10 psi, resets itself at 12 to 14 psi"],["HFC refrigerants","POE oil (for example Totaline P903-1701, Castrol E68, Emkarate RL68H)"],["HCFC refrigerants","Mineral or alkylbenzene (for example Suniso 3GS, Zerol 150)"],["Sump temperature","160°F maximum"],["Crankcase heater","On whenever the compressor is off, never while it runs. Required with HFC refrigerant and POE oil"]])}</div>
 <div class="group"><h3>Torque guide (06D)</h3>${tbl(["Fastener","Size","ft-lb"],[["Cylinder head, bearing head, bottom plate, motor end cover","3/8-16","30 to 35"],["Motor end cover (large screws)","7/16-14","55 to 60"],["Pump end cover plate, terminal plate","5/16-18","16 to 20"],["Oil pump drive segment","No. 10","4 to 6"],["Oil pump drive segment","1/4-28","12 to 15"],["Unloader valve","1/4-28","12 to 15 (the unloader sheet allows 12 to 16)"],["Connecting rod cap","1/4-20","10 to 12"],["Suction service valve","5/16-18 / 1/2-13","20 to 25 / 80 to 90"],["Discharge service valve","5/16-18","20 to 33"],["Oil pressure regulator","1/2-20","10 to 12"],["Sight glass","1-1/2-18","35 to 45"],["Pipe plug","1/4","20 to 25"]])}</div>
 <div class="group"><h3>Operating limits</h3>${tbl(["Item","Limit"],[["Discharge temperature at the service valve","275°F maximum, 250°F recommended with HFC and POE"],["Starts","12 an hour at most, and run at least 5 minutes"],["Superheat with unloading or variable speed","25°F at most"],["Variable speed","30 to 60 Hz"],["Motor thermostat","Opens at 221°F, resets at 181°F"],["Running amps to set up for (RLA)","Nameplate MCC ÷ 1.56"]])}<p class="note">MCC is the maximum continuous current on the nameplate. An 06DR316 at 208/230 V: MCC 27 A, so 27 ÷ 1.56 = 17.3 A.</p></div>
 <div class="group"><h3>Suction cut-off unloading steps</h3>${tbl(["Compressor","Cylinders running","Capacity","Power"],[["4 cylinder","2","49%","57%"],["6 cylinder","4","67%","71%"],["6 cylinder","2","32%","46%"]])}</div>
 <div class="group"><h3>Pump-down valve test</h3>${tbl(["What you see","What it means"],[["10 to 15 psi off the discharge gauge in the first half minute","Normal"],["No more than 3 psi a minute after that","Pass"],["Faster than 3 psi a minute","Discharge valves or a gasket leak. New valves can need 24 to 48 hours of running to seat"],["It holds, but capacity is low","Look at the suction valves"]])}<p class="note">Don't use this test on a compressor with pressure-actuated unloaders: they leak between the two sides by design.</p></div>
 <div class="group"><h3>Sources</h3><ul class="lsSrc">${SRC.map(([n,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${n}</a></li>`).join("")}</ul><p class="note">Drawings are made for this site from the manufacturer's literature. They are simplified and not to scale. Work from the Carlyle guide for the compressor in front of you.</p></div></div>`;
 const up=()=>{$("spMo").innerHTML=decode($("spM").value);$("spSo").innerHTML=serial($("spS").value)};el.addEventListener("input",up);up()}
window.__c6={decode,serial,JOB:C6.JOB,CALLS:C6.CALLS,JOBS};
window.LESSON={id:"comp-tool",sec:"Carlyle 06D",secHref:"/",title:"Carlyle 06D compressor",lead:"Run it with gauges on, look inside while it turns, take the head and the oil pump off with your own hands, and work out what's wrong on twelve service calls.",
 tabs:[{id:"run",label:"Run it",mount:mountRun},{id:"cut",label:"Look inside",mount:mountCut},{id:"tear",label:"Take it apart",mount:mountTear},{id:"fix",label:"Service calls",mount:mountFix},{id:"spec",label:"Specs",mount:mountSpec}],steps:[],tasks:[],sources:[]};
})();
