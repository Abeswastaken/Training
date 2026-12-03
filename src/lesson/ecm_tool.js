/* ============ ECM blower motors page: how it works, plugs and signals, troubleshoot (service calls), motor test ============ */
(()=>{
const $=id=>document.getElementById(id);
const SRC={
 em:["The Engineering Mindset: DC motor explained (brushes and commutator)","https://theengineeringmindset.com/dc-motor-explained/"],
 eep:["EEPower: What is an electronically commutated motor (ECM)?","https://eepower.com/technical-articles/what-is-an-electronically-commutated-motor-ecm/"],
 pnnl:["PNNL Building America Solution Center: ECM air handler fans","https://basc.pnnl.gov/resource-guides/ecm-air-handler-fans"],
 uh:["United HVAC Motors: ECM motor testing and diagnostics","https://unitedhvacmotors.com/blogs/hvac-technical/ecm-motor-testing-diagnostics"],
 uhw:["United HVAC Motors: ECM motor wiring diagrams","https://unitedhvacmotors.com/blogs/hvac-technical/ecm-motor-wiring-diagrams"],
 bx:["Bard W18AA-A manual: Troubleshooting GE X13-series ECM 2.3","https://www.manualslib.com/manual/1369481/Bard-W18aa-A.html?page=23"],
 bg:["Bard C24H1-A manual: Troubleshooting GE ECM (symptom table)","https://www.manualslib.com/manual/1128897/Bard-C24h1-A.html?page=24"],
 bg2:["Bard C24H1-A manual: GE ECM motor (winding) check and moisture","https://www.manualslib.com/manual/1128897/Bard-C24h1-A.html?page=25"],
 act:["AC Service Tech: ECM troubleshooting for constant torque (X13) motors","https://www.acservicetech.com/post/ecm-fan-motor-troubleshooting-for-constant-torque-motors-x-13-and-broad-ocean"]};
const srcList=keys=>`<ul class="lsSrc">${keys.map(k=>`<li><a href="${SRC[k][1]}" target="_blank" rel="noopener">${SRC[k][0]}</a></li>`).join("")}</ul>`;
const CSS=`.eaT{font:600 13px var(--display,"Barlow Condensed"),sans-serif;letter-spacing:.07em;fill:#2a3238}.eaPh{font:700 10px var(--mono,monospace)}
.eaLcd{font:500 30px var(--mono,"IBM Plex Mono"),monospace}
.eaBox{background:#eef1f3;border-radius:8px;border:1px solid var(--panel-edge,#c9d0d4)}.eaBox svg{display:block;width:100%;height:auto}
.eaBox .part{cursor:pointer}.eaGrid{display:grid;gap:12px}@media(min-width:760px){.eaGrid.two{grid-template-columns:1fr 1fr}}
.eaFlow{counter-reset:f;list-style:none;padding:0;margin:0;display:grid;gap:8px}.eaFlow li{counter-increment:f;border:1px solid var(--panel-edge);border-radius:8px;padding:10px 12px 10px 46px;position:relative;background:var(--paper)}
.eaFlow li::before{content:counter(f);position:absolute;left:10px;top:10px;width:26px;height:26px;border-radius:50%;background:var(--plate);color:var(--plate-ink);font:700 14px var(--display);display:grid;place-items:center}
.eaFlow b.ok{color:var(--good,#2e7d32)}.eaFlow b.no{color:var(--bad)}
.eaAct{display:grid;gap:6px}.eaAct .btn{text-align:left}.eaLog p{margin:6px 0;padding:8px 10px;border-left:3px solid var(--brass);background:var(--paper);border-radius:4px}
.eaPts .btn[aria-pressed="true"]{outline:2px solid var(--brass)}`;
const box=(id,label,vb="0 0 800 470")=>`<div class="eaBox"><svg id="${id}" viewBox="${vb}" role="img" aria-label="${label}"></svg></div>`;

/* ---------- How it works ---------- */
const PARTS=[
 ["shaft","Shaft","Direct drive: the blower wheel is set-screwed straight onto the shaft. With the power off, the wheel should turn freely by hand. If the shaft is seized with the wheel off, the motor is bad.",["uh","act"]],
 ["bearing","Bearings","Standard ball bearings. Worn bearings growl, vibrate, or let the motor hum and rock without spinning up.",["eep","uh"]],
 ["rotor","Magnet rotor","The rotor is a permanent magnet. It carries no current and has no brushes or commutator, so there is nothing to wear out the way brushes do in a brushed DC motor.",["eep","pnnl","em"]],
 ["stator","Stator","The stator is wound three-phase. The control module switches current into the three phases (A, B, C) in turn, so the magnetic field turns and the magnet rotor follows it.",["eep"]],
 ["wind","Windings","Three windings. The winding test is done on these (module off): the three pairs should read low and match each other, and each lead to the shell must read more than 100,000 ohms.",["bg2","uh","act"]],
 ["can","Motor can (shell)","The steel shell and end bells hold the stator and bearings. The bare shell is the ground point for the winding-to-ground check.",["bg2"]],
 ["module","Control module","The electronics. It turns the 120 or 240 V single-phase supply into DC and pulses it to the three windings. It sets speed by the frequency it sends, so it is not tied to 60 Hz like a PSC motor. It also holds the program for this unit, so a replacement has to be programmed for the equipment. Its capacitors hold a charge: wait at least 5 minutes after power off before you open it.",["eep","act","bg"]],
 ["power","Power plug (5-pin)","Line voltage and chassis ground, there whenever the unit has power, even with no call. Plugging it in backwards fails the module immediately, and it must never be forced. Turn the power off before you pull or plug any connector.",["uhw","act","bg2","bg"]],
 ["control","Control plug (16-pin)","Low voltage only: line voltage never goes to this plug. On a constant-torque (X13) motor it takes 24 VAC on one speed tap (1 to 5) against common. On a variable-speed motor it takes the thermostat signals (G, Y, W, R, C) or a command from the board, depending on the model.",["uhw","bx","bg","uh"]],
 ["drip","Drip loop","Water running down the harness into the module kills it. Point the plugs down (between the 4 and 8 o'clock positions) and leave a drip loop so water drips off below the motor.",["bg2"]]];
let HV={hl:null,lab:true,run:true,spin:0},hraf=0;
function mountHow(el){
 el.innerHTML=`<style>${CSS}</style><div class="lsSee"><div class="drawing">${box("eaM","ECM blower motor with the top of the can cut away","40 36 760 364")}
  <p class="note">Tap a part. The top of the can is cut away. The lit windings show the module switching current into phases A, B and C in turn; the magnet rotor follows the turning field (slowed right down).</p></div>
 <div class="lsSide"><div class="group"><h3>Run it</h3><div class="btns"><button class="btn blue" id="eaRun">Pause</button></div><label class="lsChk"><input type="checkbox" id="eaLab" checked> Show part names</label></div>
  <div class="group"><h3>Parts</h3><div class="btns">${PARTS.map(p=>`<button class="btn" data-ep="${p[0]}">${p[1]}</button>`).join("")}</div><div id="eaInfo"><p class="note">Pick a part, or tap it in the drawing.</p></div></div></div></div>
 <div class="eaGrid two" style="margin-top:12px">
 <div class="group"><h3>ECM vs PSC blower motor</h3><table class="lsTbl"><tr><th></th><th>PSC</th><th>ECM</th></tr>
  <tr><td>What it is</td><td>AC induction motor with a run capacitor</td><td>Three-phase brushless DC motor with a magnet rotor and a control module</td></tr>
  <tr><td>Efficiency</td><td>60% at best</td><td>About 80%</td></tr>
  <tr><td>Speeds</td><td>One to three set speeds (taps)</td><td>Variable, programmed for the unit; can ramp up and down slowly</td></tr>
  <tr><td>Fan-only power</td><td colspan="2">ECM about one-fourth of a PSC; as little as 80 W on continuous fan</td></tr>
  <tr><td>Life (PNNL table)</td><td>40,000 to 50,000 h</td><td>About 90,000 h</td></tr>
  <tr><td>When static is too high</td><td>Moves less air</td><td>Works harder to push the air through: more watts, and ducts over about 1 in. w.c. have burned ECMs out early</td></tr></table>
  <details><summary>Sources</summary>${srcList(["pnnl","eep"])}</details></div>
 <div class="group"><h3>Two families</h3>
  <p><b>Constant torque (X13 and similar).</b> Five speed taps. 24 VAC on one tap (against common C) picks a torque that was programmed for that tap. Line voltage is always on the power plug. Think of it as a PSC replacement with taps that switch 24 V instead of line voltage.</p>
  <p><b>Variable speed / constant airflow (ECM 2.3, 2.5 and later).</b> The 16-pin plug takes the thermostat signals or a command from the board, and dip switches or the board set the airflow (often 400 CFM per ton, with 350 selectable). It ramps up and down slowly (some boards over 5 to 8 minutes) and speeds up to hold its airflow as the filter loads or the ducts restrict.</p>
  <div class="scroller"><svg id="eaCurve" viewBox="0 0 720 300" role="img" aria-label="Typical airflow against static pressure for the three motor types"></svg></div>
  <p class="note">Curve shapes are typical, drawn to show the idea, not from one maker's data. The constant-torque line in particular is not from a fetched source: check the unit's blower table.</p>
  <details><summary>Sources</summary>${srcList(["act","bx","uhw","eep","pnnl","bg"])}</details></div></div>`;
 $("eaCurve").innerHTML=K.chart({x:70,y:30,w:600,h:200,X:[0.1,1.2],Y:[40,120],xt:[0.2,0.4,0.6,0.8,1.0,1.2],yt:[40,60,80,100,120],xf:v=>v.toFixed(1),yf:v=>v+"%",xl:"External static pressure (in. w.c.)",yl:"Airflow",
  series:[{f:x=>112-52*x,c:"#8d6e63",lbl:"PSC",lblAt:1.15,dy:18},{f:x=>106-24*x,c:"#2f6fd6",lbl:"Constant torque",lblAt:0.6,dy:24,a:"middle"},{f:x=>x<0.95?100:100-90*(x-0.95),c:"#c0392b",lbl:"Constant airflow",lblAt:0.5,dy:-10,a:"middle"}],vlines:[{x:1.0,lbl:"ECM limit zone",c:"#c0392b"}]});
 el.addEventListener("click",e=>{const b=e.target.closest("[data-ep],[data-p]");if(b){pick(b.dataset.ep||b.dataset.p);return}
  if(e.target.id==="eaRun"){HV.run=!HV.run;e.target.textContent=HV.run?"Pause":"Play";drawHow()}});
 $("eaLab").addEventListener("change",e=>{HV.lab=e.target.checked;drawHow()});
 drawHow();let last=0;const loop=t=>{hraf=requestAnimationFrame(loop);if($("tab-how").hidden||!HV.run)return;if(t-last<60)return;last=t;HV.spin+=0.12;drawHow()};hraf=requestAnimationFrame(loop)}
function pick(k){const p=PARTS.find(x=>x[0]===k);if(!p)return;HV.hl=HV.hl===k?null:k;
 document.querySelectorAll("[data-ep]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.ep===HV.hl));
 $("eaInfo").innerHTML=HV.hl?`<p class="lsRes"><b>${p[1]}.</b> ${p[2]}</p><details><summary>Sources</summary>${srcList(p[3])}</details>`:`<p class="note">Pick a part, or tap it in the drawing.</p>`;drawHow()}
function drawHow(){$("eaM").innerHTML=EA.motor({p:"eaH",hl:HV.hl,lab:HV.lab,run:HV.run,spin:HV.spin})}

/* ---------- Plugs and signals ---------- */
function mountPlugs(el){
 el.innerHTML=`<style>${CSS}</style><div class="eaGrid two">
 <div class="group"><h3>Power plug (5-pin)</h3><ul>
  <li>Line voltage and chassis ground. The ground is part of the circuit, not decoration.</li>
  <li>Measure it <b>at the motor's power plug</b>, not at the board or the disconnect. 120 V on a 120 V unit, 240 V on a 240 V unit.</li>
  <li>It is there whenever the unit has power, with or without a call. If a door switch kills power, hold it shut (with a magnet) to test.</li>
  <li>No voltage at the plug: the problem is upstream (breaker, fuse, door switch, wiring). Low or unsteady voltage: check the supply and connections.</li>
  <li><b>Never</b> plug it in backwards or force it: a reversed plug fails the module instantly.</li></ul>
  <p class="note">The 120 V vs 240 V setup and pin positions differ by motor model, so they are not shown here. Use the unit's wiring diagram.</p>
  <details><summary>Sources</summary>${srcList(["uhw","uh","act","bx","bg2"])}</details></div>
 <div class="group"><h3>Control plug (16-pin)</h3><ul>
  <li>Low voltage only. Line voltage never goes to this plug.</li>
  <li><b>Constant torque (X13):</b> speed taps 1 to 5 and common C. On a call, measure 24 VAC from C to the tap the unit uses. G (fan) is typically on tap 1, but check the diagram. Only one tap at a time: 24 V on two taps at once gives unpredictable results.</li>
  <li>No 24 V on any tap during a call: there is no call for the motor, so the motor isn't the problem. Look at the thermostat, board and wiring.</li>
  <li><b>Variable speed (ECM 2.3, 2.5):</b> check 24 VAC R to C at the motor, then the G, Y, W signals. An erratic airflow command (the "BK" signal on some boards) makes it run erratically. A missing R at the motor can leave it stuck at low or high airflow.</li>
  <li>Unseated pins in either harness connector cause no-start and erratic running. Look into the plug.</li></ul>
  <details><summary>Sources</summary>${srcList(["uhw","bx","act","bg"])}</details></div>
 <div class="group"><h3>Protect the module</h3><ul>
  <li>Plugs point down, between the 4 and 8 o'clock positions, never up.</li>
  <li>Leave a drip loop in both harnesses so water drips off below the motor.</li>
  <li>Any sign of moisture in the motor: replace it and find where the water came from (sweating duct, blocked drain, a leak above).</li>
  <li>Power off before you pull or push either plug, and wait at least 5 minutes before opening the motor.</li></ul>
  <details><summary>Sources</summary>${srcList(["bg2","bg"])}</details></div>
 <div class="group"><h3>Don't</h3><ul>
  <li>Assume the motor is bad because it doesn't run: prove line voltage and the 24 V call first.</li>
  <li>Swap in a different motor or module model unless it is an authorized replacement. The module holds the program for the unit; a wrong module voids the warranty.</li>
  <li>Measure only the tap you think is used. Check C to every tap so you aren't fooled by the wrong one.</li></ul>
  <details><summary>Sources</summary>${srcList(["bg","act","bg2"])}</details></div></div>`}

/* ---------- Troubleshoot: symptom table + service calls ---------- */
const SYM=[
 ["No movement, no hum, no click","No line voltage at the power plug, or no 24 V call at the control plug","uh"],
 ["Rocks a little when it starts","Normal for an ECM","bg"],
 ["Hums or rocks but won't spin up","Seized bearing, jammed or loose wheel, loose motor mount, failed module","uh"],
 ["Starts, then stops after a few seconds","Overload, high static, failing module","uh"],
 ["Runs erratically","Line voltage sag, loose low-voltage wires or unseated pins, erratic command (variable speed), thermostat, moisture","bg"],
 ["Hunts or puffs at high airflow","Too much restriction: try with the filter out or a panel off; clear the restriction or lower the max airflow","bg"],
 ["Wrong speed","Wrong tap, wrong programming, or the board's command","uh"],
 ["Stuck at low (or high) airflow","Check low-voltage wiring and delay settings; R missing at the motor (variable speed)","bg"],
 ["Won't shut off","Leakage current from the controls into G, Y or W (triac thermostat or solid-state relay)","bg"],
 ["Noisy, growls, vibrates","Bearings, wheel balance or mounting; air noise from high static or loose panels","uh"]];
const ACT=[["spin","Spin the wheel by hand (power off)"],["line","Line voltage at the power plug"],["tap","24 V: C to each tap, fan call on"],["look","Look at the plugs, harness and module"],["wind","Winding test (power off 5 min, module off)"],["sp","Total external static pressure"]];
const OKS={spin:"Turns freely and coasts.",line:"238 V at the power plug.",tap:"24.6 VAC from C to tap 1. 0 V on taps 2 to 5.",look:"Plugs point down, drip loops in place, no water marks, no burnt smell.",wind:"1–2, 2–3 and 1–3 read low and match (6.2 Ω each, example). Every lead to the shell: OL (open, well over 100 kΩ).",sp:"0.48 in. w.c. (example)."};
const CASES=[
 {k:"line",t:"Nothing happens on a fan call. No hum, no click.",causes:"line",r:{line:"0 V at the power plug. 24 V is fine at the board.",tap:"24.5 VAC from C to tap 1 on a fan call."},why:"The 24 V call is there but the motor has no line voltage, so the fault is upstream: breaker, fuse, door switch or the power harness. The motor isn't proven bad.",src:["uh","act"]},
 {k:"call",t:"Fan doesn't run on a fan call. Heating and cooling equipment otherwise powered.",causes:"call",r:{tap:"0 V from C to every tap (1 to 5) with the fan called."},why:"No 24 V on any tap means there is no call for the motor. Look at the thermostat, the board's output and the low-voltage wiring, not the motor.",src:["act","bx"]},
 {k:"module",t:"Fan call, the motor doesn't turn. Faint burnt smell at the motor.",causes:"module",r:{look:"Plugs down, drip loops OK. A burnt smell from the module; a bulged capacitor is visible through the vents."},why:"Line voltage and the 24 V call are both there and the wheel turns free. The windings test good (low, matching, open to the shell), so the module failed. Most X13 modules aren't sold separately: the motor and module are replaced and programmed for the unit.",src:["act","uh","bx"]},
 {k:"winding",t:"Fan call, motor doesn't run. Breaker held.",causes:"winding",r:{wind:"1–2: 6.2 Ω, 1–3: 6.3 Ω, 2–3: 6.2 Ω, but lead 2 to the shell reads 1.8 kΩ (example)."},why:"A winding to the shell must read more than 100 kΩ. 1.8 kΩ means a winding is leaking to ground, so the motor is condemned (a new module won't fix it).",src:["bg2","uh"]},
 {k:"seized",t:"Motor hums and rocks on a call but never comes up to speed.",causes:"seized",r:{spin:"The wheel is very stiff and grinds. With the wheel off the shaft is still tight."},why:"Power and call are fine but the shaft won't turn freely: a seized bearing. With the shaft tight and the wheel off, the motor is condemned.",src:["uh","bg"]},
 {k:"static",t:"Variable-speed air handler: loud and puffing on high, customer says the bill went up.",causes:"static",r:{sp:"1.15 in. w.c. Filter is caked. Pull the filter: it drops to 0.62 in. w.c. and the puffing stops (example)."},why:"Too much restriction. A constant-airflow ECM speeds up to hold airflow, so it gets loud and draws more watts, and high static over about 1 in. w.c. shortens ECM life. Fix the filter or duct, don't replace the motor.",src:["bg","pnnl"]},
 {k:"tap",t:"Constant-torque furnace: low airflow in heat, high temperature rise.",causes:"tap",r:{tap:"On a heat call 24 VAC is on tap 1 (the low fan-only tap). The board's heat output wire is landed on the wrong tap."},why:"An X13's speed is set by which tap gets 24 V. Here heat is landed on the low tap. Move it to the tap the manufacturer specifies and check the temperature rise.",src:["uh","uhw","bx"]},
 {k:"wet",t:"Motor dead after the AC season. Rust streaks down the side of the blower.",causes:"wet",r:{look:"Both plugs point straight up, no drip loop. Water marks run down the harness into the module. Condensate pan above is overflowing."},why:"Water ran down the harness into the module. Replace the motor, mount it with the plugs between 4 and 8 o'clock with drip loops, and fix the water source.",src:["bg2","bg"]}];
const CAUSES=[["line","No line voltage at the motor (upstream)"],["call","No 24 V call reaching the motor"],["module","Failed control module"],["winding","Failed motor: winding to ground"],["seized","Seized bearing"],["static","High static (restriction)"],["tap","Wrong speed tap"],["wet","Water got into the module"]];
let TS={i:0,done:{}};
function mountTrouble(el){
 el.innerHTML=`<style>${CSS}</style><div class="eaGrid two">
 <div class="group"><h3>Order of checks</h3><ol class="eaFlow">
  <li><b>Read the symptom</b> (table below) and any error or flash code on the board. Look it up before condemning anything.</li>
  <li><b>Power off, spin the wheel.</b> It should turn freely. Stiff, grinding or tight with the wheel off: bearing or motor.</li>
  <li><b>Line voltage at the motor's power plug</b> (and ground). <b class="no">None:</b> fix upstream.</li>
  <li><b>Make a call and check the low voltage at the motor.</b> X13: 24 VAC from C to the tap. Variable speed: R to C, then G, Y, W. <b class="no">None:</b> thermostat, board or wiring, not the motor.</li>
  <li><b>Power and call both good but it won't run:</b> module or motor. Power off, wait 5 minutes, take the module off and do the winding test.</li>
  <li><b>Windings good:</b> module. <b>Open, unequal or under 100 kΩ to the shell:</b> motor.</li></ol>
  <details><summary>Sources</summary>${srcList(["uh","act","bx","bg","bg2"])}</details></div>
 <div class="group"><h3>Symptoms</h3><table class="lsTbl"><tr><th>Symptom</th><th>Likely causes</th></tr>${SYM.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join("")}</table>
  <details><summary>Sources</summary>${srcList(["uh","bg"])}</details></div></div>
 <div class="group" style="margin-top:12px"><h3>Service calls</h3><p class="note">Pick a call, take readings in any order, then name the cause. Readings marked "example" are made-up but realistic values.</p>
  <div class="btns" id="eaCases">${CASES.map((c,i)=>`<button class="btn" data-case="${i}">Call ${i+1}</button>`).join("")}</div>
  <div class="lsSee" style="margin-top:10px"><div class="drawing">${box("eaT","The blower motor on this call","50 90 750 280")}</div>
  <div class="lsSide"><div class="group"><h3 id="eaCt"></h3><p id="eaCs"></p></div><div class="group"><h3>Checks</h3><div class="eaAct">${ACT.map(a=>`<button class="btn" data-act="${a[0]}">${a[1]}</button>`).join("")}</div></div>
   <div class="group eaLog" id="eaLog"></div>
   <div class="group"><label class="lsPick">What's causing it? <select id="eaPick"><option value="">Choose...</option>${CAUSES.map(c=>`<option value="${c[0]}">${c[1]}</option>`).join("")}</select></label><div class="btns"><button class="btn blue" id="eaChk">Check</button></div><div id="eaRes"></div></div></div></div></div>`;
 el.addEventListener("click",e=>{const c=e.target.closest("[data-case]");if(c){setCase(+c.dataset.case);return}
  const a=e.target.closest("[data-act]");if(a){TS.done[a.dataset.act]=1;logCase();return}
  if(e.target.id==="eaChk"){const v=$("eaPick").value,C=CASES[TS.i],r=$("eaRes");if(!v){r.innerHTML=`<p class="note">Pick a cause first.</p>`;return}
   r.innerHTML=v===C.causes?`<p class="lsRes ok"><b>Right.</b> ${C.why}</p><details><summary>Sources</summary>${srcList(C.src)}</details>`:`<p class="lsRes no"><b>Not this one.</b> Take more readings: work through power, call, then module or motor.</p>`}});
 setCase(0)}
function setCase(i){TS={i,done:{}};const C=CASES[i];document.querySelectorAll("[data-case]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.case===i));
 $("eaCt").textContent=`Call ${i+1}`;$("eaCs").textContent=C.t;$("eaPick").value="";$("eaRes").innerHTML="";
 $("eaT").innerHTML=EA.motor({p:"eaS",lab:false,run:false,wet:C.k==="wet"});logCase()}
function logCase(){const C=CASES[TS.i];const ks=ACT.filter(a=>TS.done[a[0]]);
 $("eaLog").innerHTML=`<h3>Your readings</h3>`+(ks.length?ks.map(a=>`<p><b>${a[1]}:</b> ${C.r[a[0]]||OKS[a[0]]}</p>`).join(""):`<p class="note" style="border:0;background:none;padding:0">No readings yet.</p>`);
 document.querySelectorAll("[data-act]").forEach(b=>b.setAttribute("aria-pressed",!!TS.done[b.dataset.act]))}

/* ---------- Motor (winding) test ---------- */
const COND={good:["Good motor (a bad module would read like this)",{}],open:["Open winding",{"2-3":"OL","1-3":"OL"}],gnd:["Winding leaking to the shell",{"2-G":"1.8 kΩ"}]};
const PAIRS=[["1","2"],["2","3"],["1","3"],["1","G"],["2","G"],["3","G"]];
let MT={c:"good",p:0};
function reading(c,a,b){const k=a+"-"+b;const o=COND[c][1][k];if(o)return o;return b==="G"?"OL":["6.2","6.3","6.2"][PAIRS.findIndex(p=>p[0]===a&&p[1]===b)]+" Ω"}
function mountTest(el){
 el.innerHTML=`<style>${CSS}</style><div class="lsSee"><div class="drawing">${box("eaB","Control module off and a meter on the three-pin motor plug","50 50 700 400")}
  <p class="note">Phase-to-phase numbers are examples: our sources say only that the three readings should be low and match. The 100 kΩ limit to the shell is from the manufacturer's check.</p></div>
 <div class="lsSide"><div class="group"><h3>The motor</h3><div class="btns">${Object.entries(COND).map(([k,v])=>`<button class="btn" data-cond="${k}">${v[0]}</button>`).join("")}</div></div>
  <div class="group eaPts"><h3>Put the leads on</h3><div class="btns">${PAIRS.map((p,i)=>`<button class="btn" data-pair="${i}">${p[0]} to ${p[1]==="G"?"shell":p[1]}</button>`).join("")}</div><div id="eaVerdict"></div></div></div></div>
 <div class="group" style="margin-top:12px"><h3>How to do it</h3><ol>
  <li>Turn the power off and <b>wait at least 5 minutes</b>: the module's capacitors hold a charge. Treat them as live until proven otherwise.</li>
  <li>Unplug the power and control plugs, then take the module off the motor end (its bolts) and unplug the 3-pin motor plug from it.</li>
  <li>Ohms across 1–2, 2–3 and 1–3. All three should be low and about the same. An open (OL) or a very different reading means a bad winding.</li>
  <li>Ohms from each pin to bare metal on the shell. Each must be <b>more than 100 kΩ</b>. Less means the motor is defective.</li>
  <li>Windings good and the module had power and a call but wouldn't run it: the module is bad. Look for a bulged capacitor or burnt parts and smell it.</li>
  <li>Replace only with an authorized replacement for that unit, programmed for it. Many X13 modules aren't sold on their own, so the whole motor is replaced.</li></ol>
  <details><summary>Sources</summary>${srcList(["bg2","uh","act","bg"])}</details></div>`;
 el.addEventListener("click",e=>{const c=e.target.closest("[data-cond]");if(c){MT.c=c.dataset.cond;drawTest();return}const p=e.target.closest("[data-pair]");if(p){MT.p=+p.dataset.pair;drawTest()}});
 drawTest()}
function drawTest(){const [a,b]=PAIRS[MT.p],r=reading(MT.c,a,b);const ground=b==="G";const bad=ground?r!=="OL":r==="OL";
 const v=r.replace(/ ?(Ω|kΩ)$/,"");const unit=r.endsWith("kΩ")?"kΩ":"Ω";
 $("eaB").innerHTML=EA.bench({p:"eaB",a,b,read:v,unit,bad});
 document.querySelectorAll("[data-cond]").forEach(x=>x.setAttribute("aria-pressed",x.dataset.cond===MT.c));document.querySelectorAll("[data-pair]").forEach(x=>x.setAttribute("aria-pressed",+x.dataset.pair===MT.p));
 $("eaVerdict").innerHTML=`<p class="lsRes ${bad?"no":"ok"}"><b>${a} to ${ground?"shell":b}: ${r}.</b> ${ground?(bad?"Under 100 kΩ to the shell: the motor is defective.":"Open to the shell (over 100 kΩ): good."):(bad?"Open winding: the motor is bad.":"Low reading. Compare it with the other two pairs: they should match.")}</p>`}

window.LESSON={id:"ecm-tool",sec:"Motors",secHref:"/motors/",title:"ECM blower motors",
 lead:"How an ECM blower motor works, what its two plugs carry, and how to find out whether it is the motor, the module or something upstream, with practice service calls and the winding test.",
 tabs:[{id:"how",label:"How it works",mount:mountHow},{id:"plugs",label:"Plugs and signals",mount:mountPlugs},{id:"fix",label:"Troubleshoot",mount:mountTrouble},{id:"test",label:"Motor test",mount:mountTest}]};
})();
