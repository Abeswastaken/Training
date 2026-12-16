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
 ast2:["AC Service Tech: 6 reasons why a furnace blower won't shut off (an ECM that keeps running: the module may be at fault)","https://www.acservicetech.com/post/6-reasons-why-a-furnace-blower-fan-motor-won-t-shut-off"],
 act:["AC Service Tech: ECM troubleshooting for constant torque (X13) motors","https://www.acservicetech.com/post/ecm-fan-motor-troubleshooting-for-constant-torque-motors-x-13-and-broad-ocean"],
 rg:["Regal Rexnord (Genteq): how to diagnose constant torque ECM motors (9-terminal plug, line voltage within ±10%, 24 VAC C to the tap)","https://www.regalrexnord.com/-/media/project/rglb/regalbeloit/files/motor-mastery-university-training/motor-minute/how-to-diagnose-constant-torque-ecm-motors.pdf"],
 ln:["Lennox 507832-01 ECM blower control module kit: wait 5 minutes, pins to end plate over 100 kΩ, pins match within an ohm, connectors between 4 and 8 o'clock, drip loop","https://www.lennox.com/dA/e06aed6e2b/507832-01.pdf"],
 cm:["ClimateMaster ECM blower motor replacement guide (GE ECM 2.3): wait 5 minutes, over 100 kΩ to the shell, 4 to 8 o'clock, drip loop, a reversed plug fails the module, rocks slightly on start-up","https://files.climatemaster.com/ECM-Blower-Motor-Replacement-Guide.pdf"]};
const srcList=keys=>`<ul class="lsSrc">${keys.map(k=>`<li><a href="${SRC[k][1]}" target="_blank" rel="noopener">${SRC[k][0]}</a></li>`).join("")}</ul>`;
const CSS=`.eaT{font:600 13px var(--display,"Barlow Condensed"),sans-serif;letter-spacing:.07em;fill:#2a3238}.eaPh{font:700 10px var(--mono,monospace)}
@media(max-width:600px){.eaT{font-size:19px}.eaPh{font-size:13px}}
.eaLcd{font:500 30px var(--mono,"IBM Plex Mono"),monospace}
.eaBox{background:#eef1f3;border-radius:8px;border:1px solid var(--panel-edge,#c9d0d4)}.eaBox svg{display:block;width:100%;height:auto}
:root[data-theme="dark"] .eaBox{background:#cfd6da}@media(prefers-color-scheme:dark){:root:not([data-theme="light"]) .eaBox{background:#cfd6da}}.eaBox+.note{margin-top:8px}
#eaM .part{cursor:pointer}.eaGrid{display:grid;gap:12px}@media(min-width:760px){.eaGrid.two{grid-template-columns:1fr 1fr}}
.eaFlow{counter-reset:f;list-style:none;padding:0;margin:0;display:grid;gap:8px}.eaFlow li{counter-increment:f;border:1px solid var(--panel-edge);border-radius:8px;padding:10px 12px 10px 46px;position:relative;background:var(--paper)}
.eaFlow li::before{content:counter(f);position:absolute;left:10px;top:10px;width:26px;height:26px;border-radius:50%;background:var(--plate);color:var(--plate-ink);font:700 14px var(--display);display:grid;place-items:center}
.eaFlow b.ok{color:var(--good,#2e7d32)}.eaFlow b.no{color:var(--bad)}
.eaAct{display:grid;gap:6px}.eaAct .btn{text-align:left}.eaLog p{margin:6px 0;padding:8px 10px;border-left:3px solid var(--brass);background:var(--paper);border-radius:4px}
.eaPts .btn[aria-pressed="true"]{outline:2px solid var(--brass)}`;
const css=()=>{if(!$("eaCss")){const st=document.createElement("style");st.id="eaCss";st.textContent=CSS;document.head.appendChild(st)}return ""};
const box=(id,label,vb="0 0 800 470")=>`<div class="eaBox"><svg id="${id}" viewBox="${vb}" role="img" aria-label="${label}"></svg></div>`;

/* ---------- How it works ---------- */
const PARTS=[
 ["shaft","Shaft","Direct drive: the blower wheel is set-screwed straight onto the shaft. With the power off, the wheel should turn freely by hand. If the shaft is seized with the wheel off, the motor is bad.",["uh","act"]],
 ["bearing","Bearings","Standard ball bearings. Worn bearings growl, vibrate, or let the motor hum and rock without spinning up.",["eep","uh"]],
 ["rotor","Magnet rotor","The rotor carries permanent magnets: each magnet runs the full length of the rotor, and the poles (N, S, N, S) alternate around it. It carries no current and has no brushes or commutator, so there is nothing to wear out the way brushes do in a brushed DC motor.",["eep","pnnl","em"]],
 ["stator","Stator","The stator is wound three-phase, with the phases (A, B, C) in slots around the bore. The control module switches current into the three phases in turn, so the magnetic field turns around the bore and the magnet rotor follows it (see the end view).",["eep"]],
 ["wind","Windings","Three windings. The winding test is done on these (module off): the three pairs should read low and match each other, and each lead to the shell must read more than 100,000 ohms.",["bg2","uh","act"]],
 ["can","Motor can (shell)","The steel shell and end bells hold the stator and bearings. The bare shell is the ground point for the winding-to-ground check.",["bg2"]],
 ["module","Control module","The electronics. It turns the 120 or 240 V single-phase supply into DC and pulses it to the three windings. It sets speed by the frequency it sends, so it is not tied to 60 Hz like a PSC motor. It also holds the program for this unit, so a replacement has to be programmed for the equipment. Its capacitors hold a charge: wait at least 5 minutes after power off before you open it.",["eep","act","ln","cm","bg"]],
 ["power","Power plug (5-pin)","On a variable-speed motor (ECM 2.3, 2.5, 3.0): line voltage and chassis ground, there whenever the unit has power, even with no call. Plugging it in backwards fails the module immediately, and it must never be forced. Turn the power off before you pull or plug any connector. A constant-torque (X13) motor has no separate power plug: line voltage lands on L, N and ground in its one 9-terminal plug.",["uhw","rg","cm","act","bg2"]],
 ["control","Control plug (16-pin)","On a variable-speed motor (ECM 2.3, 2.5): low voltage only, line voltage never goes to this plug. It takes the thermostat signals (G, Y, W, R, C) or a command from the board, depending on the model. An ECM 3.0 uses a 4-pin plug for digital serial communication instead. A constant-torque (X13) motor takes 24 VAC on one speed tap (1 to 5) against C, in the same 9-terminal plug as its line voltage.",["uhw","rg","uh"]],
 ["drip","Drip loop","Water running down the harness into the module kills it. Point the plugs down (between the 4 and 8 o'clock positions) and leave a drip loop so water drips off below the motor.",["ln","cm","bg2"]]];
let HV={hl:null,lab:true,run:true,spin:0},hraf=0;
function mountHow(el){
 el.innerHTML=`${css()}<div class="lsSee"><div class="drawing">${box("eaM","ECM blower motor with the top of the can cut away, and an end view of the stator and rotor","40 36 760 384")}
  <p class="note">Tap a part. The top of the can is cut away: the magnets and the slot copper run the full length of the motor. In the end view the lit slots show the module switching current into phases A, B and C in turn, so the field turns around the bore and the 4-pole magnet rotor follows it (slowed right down). The drawing shows a variable-speed motor (5-pin power and 16-pin control plugs); a constant-torque X13 has one 9-terminal plug.</p></div>
 <div class="lsSide"><div class="group"><h3>Run it</h3><div class="btns"><button class="btn blue" id="eaRun">Pause</button></div><label class="lsChk"><input type="checkbox" id="eaLab" checked> Show part names</label></div>
  <div class="group"><h3>Parts</h3><div class="btns">${PARTS.map(p=>`<button class="btn" data-ep="${p[0]}">${p[1]}</button>`).join("")}</div><div id="eaInfo"><p class="note">Pick a part, or tap it in the drawing.</p></div></div></div></div>
 <div class="eaGrid two" style="margin-top:12px">
 <div class="group"><h3>ECM vs PSC blower motor</h3><table class="lsTbl"><tr><th></th><th>PSC</th><th>ECM</th></tr>
  <tr><td>What it is</td><td>AC induction motor with a run capacitor</td><td>Three-phase brushless DC motor with a magnet rotor and a control module</td></tr>
  <tr><td>Efficiency</td><td>60% at best</td><td>About 80%</td></tr>
  <tr><td>Speeds</td><td>A few fixed speed taps</td><td>Variable, programmed for the unit; can ramp up and down slowly</td></tr>
  <tr><td>Fan-only power</td><td colspan="2">ECM about one-fourth of a PSC; as little as 80 W on continuous fan</td></tr>
  <tr><td>Life (PNNL table)</td><td>40,000 to 50,000 h</td><td>About 90,000 h</td></tr>
  <tr><td>When static is too high</td><td>Moves less air</td><td>Works harder to push the air through: more watts, and ducts over about 1 in. w.c. have burned ECMs out early</td></tr></table>
  <details><summary>Sources</summary>${srcList(["pnnl","eep"])}</details></div>
 <div class="group"><h3>Two families</h3>
  <p><b>Constant torque (X13 and similar).</b> One 9-terminal plug: L, N and ground for line voltage, and C plus five speed taps. 24 VAC on one tap (against common C) picks a torque that was programmed for that tap. Line voltage is always there. Think of it as a PSC replacement with taps that switch 24 V instead of line voltage.</p>
  <p><b>Variable speed / constant airflow (ECM 2.3, 2.5).</b> A 5-pin power plug and a 16-pin control plug (an ECM 3.0 has a 4-pin serial plug in place of the 16-pin). The 16-pin plug takes the thermostat signals or a command from the board, and dip switches or the board set the airflow (often 400 CFM per ton, with 350 selectable). It ramps up and down slowly (some boards over 5 to 8 minutes) and speeds up to hold its airflow as the filter loads or the ducts restrict.</p>
  <div class="scroller"><svg id="eaCurve" viewBox="0 0 720 300" role="img" aria-label="Typical airflow against static pressure for the three motor types"></svg></div>
  <p class="note">Curve shapes are typical, drawn to show the idea, not from one maker's data. The constant-torque line in particular is not from a fetched source: check the unit's blower table.</p>
  <details><summary>Sources</summary>${srcList(["rg","uhw","act","bx","eep","pnnl"])}</details></div></div>`;
 $("eaCurve").innerHTML=K.chart({x:70,y:30,w:600,h:200,X:[0.1,1.2],Y:[40,120],xt:[0.2,0.4,0.6,0.8,1.0,1.2],yt:[40,60,80,100,120],xf:v=>v.toFixed(1),yf:v=>v+"%",xl:"External static pressure (in. w.c.)",yl:"Airflow",
  series:[{f:x=>112-52*x,c:"#8d6e63",lbl:"PSC",lblAt:1.15,dy:18},{f:x=>106-24*x,c:"#2f6fd6",lbl:"Constant torque",lblAt:0.88,dy:20,a:"middle"},{f:x=>x<0.95?100:100-90*(x-0.95),c:"#c0392b",lbl:"Constant airflow",lblAt:0.5,dy:-10,a:"middle"}],vlines:[{x:1.0,lbl:"ECM limit zone",c:"#c0392b"}]});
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
 el.innerHTML=`${css()}<div class="group" style="margin-bottom:12px"><h3>Which plugs your motor has</h3>${box("eaPl","Module end view with the plug zone between 4 and 8 o'clock, the plugs, and a right and a wrong harness","0 0 800 300")}
  <p class="note">Generic drawing: pin numbers and positions differ by model, so none are shown. Use the unit's wiring diagram.</p></div><div class="eaGrid two">
 <div class="group"><h3>Power plug (5-pin, variable speed)</h3><ul>
  <li>Line voltage and chassis ground. The ground is part of the circuit, not decoration.</li>
  <li>Measure it <b>at the motor's power plug</b>, not at the board or the disconnect. It should match the motor's rated voltage within ±10% (120 V on a 120 V unit, 240 V on a 240 V unit).</li>
  <li>It is there whenever the unit has power, with or without a call. If a door switch kills power, hold it shut (with a magnet) to test.</li>
  <li>No voltage at the plug: the problem is upstream (breaker, fuse, door switch, wiring). Low or unsteady voltage: check the supply and connections.</li>
  <li><b>Never</b> plug it in backwards or force it: a reversed plug fails the module instantly.</li></ul>
  <p class="note">The 120 V vs 240 V setup and pin positions differ by motor model, so they are not shown here. Use the unit's wiring diagram.</p>
  <details><summary>Sources</summary>${srcList(["uhw","rg","uh","cm","act"])}</details></div>
 <div class="group"><h3>Low voltage: taps or control plug</h3><ul>
  <li>Line voltage never goes to a low-voltage input.</li>
  <li><b>Constant torque (X13):</b> one 9-terminal plug. Line voltage on L to N (and ground); speed taps 1 to 5 and common C. On a call, measure 24 VAC from C to the tap the unit uses. Which tap the fan, cool and heat calls use varies by unit: read the diagram. Only one tap at a time: 24 V on two taps at once gives unpredictable results.</li>
  <li>No 24 V on any tap during a call: there is no call for the motor, so the motor isn't the problem. Look at the thermostat, board and wiring.</li>
  <li><b>Variable speed (ECM 2.3, 2.5):</b> 16-pin control plug. Check 24 VAC R to C at the motor, then the G, Y, W signals. An erratic airflow command (the "BK" signal on some boards) makes it run erratically. A missing R at the motor can leave it stuck at low or high airflow (from the Bard troubleshooting table; typical).</li>
  <li><b>ECM 3.0 and communicating motors:</b> a 4-pin plug for digital serial communication instead of the 16-pin plug.</li>
  <li>Unseated pins in either harness connector cause no-start and erratic running. Look into the plug.</li></ul>
  <details><summary>Sources</summary>${srcList(["rg","uhw","act","bx","bg"])}</details></div>
 <div class="group"><h3>Protect the module</h3><ul>
  <li>Plugs point down, between the 4 and 8 o'clock positions, never up.</li>
  <li>Leave a drip loop in both harnesses so water drips off below the motor.</li>
  <li>Any sign of moisture in the motor: replace it and find where the water came from (sweating duct, blocked drain, a leak above).</li>
  <li>Power off before you pull or push either plug, and wait at least 5 minutes before opening the motor.</li></ul>
  <details><summary>Sources</summary>${srcList(["ln","cm","bg2","bg"])}</details></div>
 <div class="group"><h3>Don't</h3><ul>
  <li>Assume the motor is bad because it doesn't run: prove line voltage and the 24 V call first.</li>
  <li>Swap in a different motor or module model unless it is an authorized replacement. The module holds the program for the unit.</li>
  <li>Measure only the tap you think is used. Check C to every tap so you aren't fooled by the wrong one.</li></ul>
  <details><summary>Sources</summary>${srcList(["cm","act","bg"])}</details></div></div>`;
 $("eaPl").innerHTML=plugArt()}
/* end view of the module: the 4 to 8 o'clock zone where the plugs belong, and a right and a wrong harness */
function plugArt(){const cx=150,cy=150,R=110;let s=EA.defs("eaP");
 const pt=(h,r)=>{const a=h*30*Math.PI/180;return [cx+r*Math.sin(a),cy-r*Math.cos(a)]};
 s+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#eaPFaceAl)" stroke="#22282c" stroke-width="1.6"/>`;
 const [x4,y4]=pt(4,R),[x8,y8]=pt(8,R);s+=`<path d="M${cx} ${cy}L${EA.n(x4)} ${EA.n(y4)}A${R} ${R} 0 0 1 ${EA.n(x8)} ${EA.n(y8)}Z" fill="#2e7d32" opacity=".25"/>`;
 for(let h=1;h<=12;h++){const [a,b]=pt(h,R-4),[c,d]=pt(h,R-14),[tx,ty]=pt(h,R-26);s+=`<path d="M${EA.n(a)} ${EA.n(b)}L${EA.n(c)} ${EA.n(d)}" stroke="#22282c" stroke-width="2"/>`+(h%2===0||h===4||h===8?`<text x="${EA.n(tx)}" y="${EA.n(ty+4)}" class="eaT" style="text-anchor:middle">${h}</text>`:"")}
 s+=`<rect x="${cx-62}" y="${cy+52}" width="44" height="22" rx="3" fill="url(#eaPPl)" stroke="#0c0e10"/><rect x="${cx-6}" y="${cy+50}" width="62" height="26" rx="3" fill="url(#eaPPl)" stroke="#0c0e10"/>`;
 s+=`<text x="${cx-40}" y="${cy+46}" class="eaPh" style="text-anchor:middle;fill:#8a1f12">LINE</text><text x="${cx+25}" y="${cy+46}" class="eaPh" style="text-anchor:middle;fill:#1d4f9a">24 VAC</text>`;
 s+=`<text x="${cx}" y="${cy-34}" class="eaT" style="text-anchor:middle">MODULE END</text><text x="${cx}" y="${cy-16}" class="eaT" style="text-anchor:middle">PLUGS: 4 TO 8 O'CLOCK</text>`;
 s+=`<text x="320" y="40" class="eaT">5-PIN POWER (LINE VOLTAGE, 120 OR 240 V) + 16-PIN CONTROL (24 VAC): ECM 2.3 / 2.5</text><text x="320" y="62" class="eaT">ECM 3.0: 5-PIN POWER + 4-PIN SERIAL.   X13: ONE 9-TERMINAL PLUG (L, N, G, C, TAPS 1-5)</text>`;
 /* right: plugs down, drip loop. wrong: plugs up, water runs in */
 const can=(x,y)=>`<rect x="${x}" y="${y}" width="150" height="90" rx="8" fill="url(#eaPAl)" stroke="#22282c" stroke-width="1.4"/>`;
 s+=can(330,110)+`<rect x="380" y="200" width="40" height="16" rx="3" fill="url(#eaPPl)" stroke="#0c0e10"/>`+EA.wire("M400 216C400 270 470 272 480 220S500 120 520 96","#262a2d",6);
 s+=`<text x="405" y="96" class="eaT" style="text-anchor:middle;fill:#2e7d32">RIGHT: DOWN, DRIP LOOP</text>`;
 s+=can(590,110)+`<rect x="640" y="94" width="40" height="16" rx="3" fill="url(#eaPPl)" stroke="#0c0e10"/>`+EA.wire("M660 94V74","#262a2d",6)+`<path d="M666 78q5 8 0 13q-5 -5 0 -13zM666 116q5 8 0 13q-5 -5 0 -13z" fill="#5aa0e6"/><path d="M664 112C668 140 660 170 666 196" stroke="#7a4a1e" stroke-width="4" fill="none" opacity=".6"/>`;
 s+=`<text x="665" y="230" class="eaT" style="text-anchor:middle;fill:#b0281a">WRONG: UP, NO LOOP</text>`;
 return EA.uniq(s,"eaP")}

/* ---------- Troubleshoot: symptom table + service calls ---------- */
const SYM=[
 ["No movement, no hum, no click","No line voltage at the power plug, or no 24 V call at the control plug","uh"],
 ["Rocks a little when it starts","Normal for an ECM","cm"],
 ["Hums or rocks but won't spin up","Seized bearing, jammed or loose wheel, loose motor mount, failed module","uh"],
 ["Starts, then stops after a few seconds","Overload, high static, failing module","uh"],
 ["Runs erratically","Line voltage sag, loose low-voltage wires or unseated pins, erratic command (variable speed), thermostat, moisture","bg"],
 ["Hunts or puffs at high airflow","Too much restriction: try with the filter out or a panel off; clear the restriction or lower the max airflow","bg"],
 ["Wrong speed","Wrong tap, wrong programming, or the board's command","uh"],
 ["Stuck at low (or high) airflow","Check low-voltage wiring and delay settings; R missing at the motor (variable speed; Bard table, typical)","bg"],
 ["Won't shut off","Failed module (AC Service Tech). A control that leaks a little current into G, Y or W, such as a triac thermostat or solid-state relay (Bard table; typical, check the motor maker's chart)","bg"],
 ["Noisy, growls, vibrates","Bearings, wheel balance or mounting; air noise from high static or loose panels","uh"]];
const ACT=[["spin","Spin the wheel by hand (power off)"],["line","Line voltage at the power plug"],["tap","24 V: C to each tap, fan call on"],["look","Look at the plugs, harness and module"],["wind","Winding test (power off 5 min, module off)"],["sp","Total external static pressure"]];
const OKS={spin:"Turns freely and coasts.",line:"238 V at the power plug.",tap:"24.6 VAC from C to tap 1. 0 V on taps 2 to 5.",look:"Plugs point down, drip loops in place, no water marks, no burnt smell.",wind:"1–2, 2–3 and 1–3 read low and match (6.2 Ω each, example). Every lead to the shell: OL (open, well over 100 kΩ).",sp:"0.48 in. w.c. (example)."};
const CASES=[
 {k:"line",x13:1,t:"Nothing happens on a fan call. No hum, no click.",causes:"line",r:{line:"0 V at the power plug. 24 V is fine at the board.",tap:"24.5 VAC from C to tap 1 on a fan call."},why:"The 24 V call is there but the motor has no line voltage, so the fault is upstream: breaker, fuse, door switch or the power harness. The motor isn't proven bad.",src:["uh","act"]},
 {k:"call",x13:1,t:"Fan doesn't run on a fan call. Heating and cooling equipment otherwise powered.",causes:"call",r:{tap:"0 V from C to every tap (1 to 5) with the fan called."},why:"No 24 V on any tap means there is no call for the motor. Look at the thermostat, the board's output and the low-voltage wiring, not the motor.",src:["act","bx"]},
 {k:"module",x13:1,t:"Fan call, the motor doesn't turn. Faint burnt smell at the motor.",causes:"module",r:{look:"Plugs down, drip loops OK. A burnt smell from the module; a bulged capacitor is visible through the vents."},why:"Line voltage and the 24 V call are both there and the wheel turns free. The windings test good (low, matching, open to the shell), so the module failed. Most X13 modules aren't sold separately: the motor and module are replaced and programmed for the unit.",src:["act","uh","bx"]},
 {k:"winding",t:"Fan call, motor doesn't run. Breaker held.",causes:"winding",r:{wind:"1–2: 6.2 Ω, 1–3: 6.3 Ω, 2–3: 6.2 Ω, but lead 2 to the shell reads 1.8 kΩ (example)."},why:"A winding to the shell must read more than 100 kΩ. 1.8 kΩ means a winding is leaking to ground, so the motor is condemned (a new module won't fix it).",src:["bg2","uh"]},
 {k:"seized",t:"Motor hums and rocks on a call but never comes up to speed.",causes:"seized",r:{spin:"The wheel is very stiff and grinds. With the wheel off the shaft is still tight."},why:"Power and call are fine but the shaft won't turn freely: a seized bearing. With the shaft tight and the wheel off, the motor is condemned.",src:["uh","bg"]},
 {k:"static",t:"Variable-speed air handler: loud and puffing on high, customer says the bill went up.",causes:"static",r:{sp:"1.15 in. w.c. Filter is caked. Pull the filter: it drops to 0.62 in. w.c. and the puffing stops (example).",tap:"Variable-speed motor: no speed taps. 24.4 VAC R to C at the motor; G and Y signals present on the call (example)."},why:"Too much restriction. A constant-airflow ECM speeds up to hold airflow, so it gets loud and draws more watts, and high static over about 1 in. w.c. shortens ECM life. Fix the filter or duct, don't replace the motor.",src:["bg","pnnl"]},
 {k:"tap",x13:1,t:"Constant-torque furnace: low airflow in heat, high temperature rise.",causes:"tap",r:{tap:"On a heat call 24 VAC is on tap 1 (the low fan-only tap). The board's heat output wire is landed on the wrong tap."},why:"An X13's speed is set by which tap gets 24 V. Here heat is landed on the low tap. Move it to the tap the manufacturer specifies and check the temperature rise.",src:["uh","uhw","bx"]},
 {k:"wet",t:"Motor dead after the AC season. Rust streaks down the side of the blower.",causes:"wet",r:{look:"Both plugs point straight up, no drip loop. Water marks run down the harness into the module. Condensate pan above is overflowing."},why:"Water ran down the harness into the module. Replace the motor, mount it with the plugs between 4 and 8 o'clock with drip loops, and fix the water source.",src:["bg2","bg"]}];
const CAUSES=[["line","No line voltage at the motor (upstream)"],["call","No 24 V call reaching the motor"],["module","Failed control module"],["winding","Failed motor: winding to ground"],["seized","Seized bearing"],["static","High static (restriction)"],["tap","Wrong speed tap"],["wet","Water got into the module"]];
/* what would prove each cause: shown when that cause is picked and it's wrong */
const HINT={line:"No line voltage would read 0 V at the power plug. What does yours read?",call:"No call would read 0 V on every tap (or no G, Y, W signal on a variable-speed motor). Check the low voltage at the motor.",
 module:"A failed module is the answer only after line voltage and the call are proven and the windings test good.",winding:"A bad winding shows in the winding test: open, unequal, or under 100 kΩ to the shell.",
 seized:"A seized bearing shows when you spin the wheel by hand with the power off.",static:"A restriction shows as high total external static pressure.",
 tap:"A wrong tap shows as 24 V on a tap that doesn't match the call.",wet:"Water damage shows when you look at the plugs, the harness and the module."};
let TS={i:0,done:{}};
function mountTrouble(el){
 el.innerHTML=`${css()}<div class="eaGrid two">
 <div class="group"><h3>Order of checks</h3><ol class="eaFlow">
  <li><b>Read the symptom</b> (table below) and any error or flash code on the board. Look it up before condemning anything.</li>
  <li><b>Power off, spin the wheel.</b> It should turn freely. Stiff, grinding or tight with the wheel off: bearing or motor.</li>
  <li><b>Line voltage at the motor's power plug</b> (and ground). <b class="no">None:</b> fix upstream.</li>
  <li><b>Make a call and check the low voltage at the motor.</b> X13: 24 VAC from C to the tap. Variable speed: R to C, then G, Y, W. <b class="no">None:</b> thermostat, board or wiring, not the motor.</li>
  <li><b>Power and call both good but it won't run:</b> module or motor. Power off, wait 5 minutes, take the module off and do the winding test.</li>
  <li><b>Windings good:</b> module. <b>Open, unequal or under 100 kΩ to the shell:</b> motor.</li></ol>
  <details><summary>Sources</summary>${srcList(["uh","act","bx","bg","bg2"])}</details></div>
 <div class="group"><h3>Symptoms</h3><table class="lsTbl"><tr><th>Symptom</th><th>Likely causes</th></tr>${SYM.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join("")}</table>
  <details><summary>Sources</summary>${srcList(["uh","cm","bg","ast2"])}</details></div></div>
 <div class="group" style="margin-top:12px"><h3>Service calls</h3><p class="note">Pick a call, take readings in any order, then name the cause. Readings marked "example" are made-up but realistic values.</p>
  <div class="btns" id="eaCases">${CASES.map((c,i)=>`<button class="btn" data-case="${i}">Call ${i+1}</button>`).join("")}</div>
  <div class="lsSee" style="margin-top:10px"><div class="drawing">${box("eaT","The blower motor on this call","50 30 750 380")}<p class="note" id="eaTn"></p></div>
  <div class="lsSide"><div class="group"><h3 id="eaCt"></h3><p id="eaCs"></p></div><div class="group"><h3>Checks</h3><div class="eaAct">${ACT.map(a=>`<button class="btn" data-act="${a[0]}">${a[1]}</button>`).join("")}</div></div>
   <div class="group eaLog" id="eaLog"></div>
   <div class="group"><label class="lsPick">What's causing it? <select id="eaPick"><option value="">Choose...</option>${CAUSES.map(c=>`<option value="${c[0]}">${c[1]}</option>`).join("")}</select></label><div class="btns"><button class="btn blue" id="eaChk">Check</button></div><div id="eaRes"></div></div></div></div></div>`;
 el.addEventListener("click",e=>{const c=e.target.closest("[data-case]");if(c){setCase(+c.dataset.case);return}
  const a=e.target.closest("[data-act]");if(a){TS.done[a.dataset.act]=1;logCase();return}
  if(e.target.id==="eaChk"){const v=$("eaPick").value,C=CASES[TS.i],r=$("eaRes");if(!v){r.innerHTML=`<p class="note">Pick a cause first.</p>`;return}
   const proven=TS.done.line&&TS.done.tap;
   r.innerHTML=v===C.causes?(proven?`<p class="lsRes ok"><b>Right.</b> ${C.why}</p><details><summary>Sources</summary>${srcList(C.src)}</details>`:`<p class="note"><b>You guessed it.</b> Take the readings to confirm: at least line voltage at the power plug and the 24 V call at the motor.</p>`):`<p class="lsRes no"><b>Not this one.</b> ${HINT[v]} Work through power, call, then module or motor.</p>`}});
 setCase(0)}
function setCase(i){TS={i,done:{}};const C=CASES[i];document.querySelectorAll("[data-case]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.case===i));
 $("eaCt").textContent=`Call ${i+1}`;$("eaCs").textContent=C.t;$("eaPick").value="";$("eaRes").innerHTML="";
 $("eaT").innerHTML=EA.motor({p:"eaS",lab:false,run:false,wet:C.k==="wet",x13:!!C.x13});
 $("eaTn").textContent=C.x13?"Constant-torque (X13) motor: one 9-terminal plug carries line voltage (L, N, ground) and the 24 VAC speed taps (C, 1 to 5).":"Variable-speed motor: a separate power plug and control plug.";logCase()}
function logCase(){const C=CASES[TS.i];const ks=ACT.filter(a=>TS.done[a[0]]);
 $("eaLog").innerHTML=`<h3>Your readings</h3>`+(ks.length?ks.map(a=>`<p><b>${a[1]}:</b> ${C.r[a[0]]||OKS[a[0]]}</p>`).join(""):`<p class="note" style="border:0;background:none;padding:0">No readings yet.</p>`);
 document.querySelectorAll("[data-act]").forEach(b=>b.setAttribute("aria-pressed",!!TS.done[b.dataset.act]))}

/* ---------- Motor (winding) test ---------- */
const COND={good:["Good motor (a bad module would read like this)",{}],open:["Open winding",{"2-3":"OL","1-3":"OL"}],gnd:["Winding leaking to the shell",{"2-G":"1.8 kΩ"}]};
const PAIRS=[["1","2"],["2","3"],["1","3"],["1","G"],["2","G"],["3","G"]];
let MT={c:"good",p:0};
function reading(c,a,b){const k=a+"-"+b;const o=COND[c][1][k];if(o)return o;return b==="G"?"OL":["6.2","6.3","6.2"][PAIRS.findIndex(p=>p[0]===a&&p[1]===b)]+" Ω"}
function mountTest(el){
 el.innerHTML=`${css()}<div class="lsSee"><div class="drawing">${box("eaB","Control module off and a meter on the three-pin motor plug","50 50 700 400")}
  <p class="note">Phase-to-phase numbers are examples. Lennox says the three readings should match within about an ohm. The 100 kΩ limit to the shell is from the manufacturers' checks (Lennox, ClimateMaster).</p></div>
 <div class="lsSide"><div class="group"><h3>The motor</h3><div class="btns">${Object.entries(COND).map(([k,v])=>`<button class="btn" data-cond="${k}">${v[0]}</button>`).join("")}</div></div>
  <div class="group eaPts"><h3>Put the leads on</h3><div class="btns">${PAIRS.map((p,i)=>`<button class="btn" data-pair="${i}">${p[0]} to ${p[1]==="G"?"shell":p[1]}</button>`).join("")}</div><div id="eaVerdict"></div></div></div></div>
 <div class="group" style="margin-top:12px"><h3>How to do it</h3><ol>
  <li>Turn the power off and <b>wait at least 5 minutes</b>: the module's capacitors hold a charge. Treat them as live until proven otherwise.</li>
  <li>Unplug the power and control plugs, then take the module off the motor end (its bolts) and unplug the 3-pin motor plug from it.</li>
  <li>Ohms across 1–2, 2–3 and 1–3. All three should be low and about the same (within about an ohm). An open (OL) or a very different reading means a bad winding.</li>
  <li>Ohms from each pin to bare metal on the shell. Each must be <b>more than 100 kΩ</b>. Less means the motor is defective.</li>
  <li>Windings good and the module had power and a call but wouldn't run it: the module is bad. Look for a bulged capacitor or burnt parts and smell it.</li>
  <li>Replace only with an authorized replacement for that unit, programmed for it. Many X13 modules aren't sold on their own, so the whole motor is replaced.</li></ol>
  <details><summary>Sources</summary>${srcList(["ln","cm","uh","act","bg2"])}</details></div>`;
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
