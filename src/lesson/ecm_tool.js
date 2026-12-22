/* ============ ECM blower motors page: Run it, Inside the motor, Plugs and meter, Service calls, Bench test ============
 Drawings: ecm_art.js. Airflow, voltages and faults: ecm_sim.js. */
(()=>{
const $=id=>document.getElementById(id),q=(r,k)=>r.querySelector(`[data-u="${k}"]`),qa=(r,k)=>r.querySelectorAll(`[data-u="${k}"]`);
const CALM=matchMedia("(prefers-reduced-motion:reduce)");
const f0=v=>Math.round(v).toLocaleString("en-US"),f2=v=>v.toFixed(2);
const SRC={
 em:["The Engineering Mindset: DC motor explained (brushes and commutator)","https://theengineeringmindset.com/dc-motor-explained/"],
 hm:["HowToMechatronics: how a brushless motor and its controller work (six steps, two phases on at a time)","https://howtomechatronics.com/how-it-works/how-brushless-motor-and-esc-work/"],
 eep:["EEPower: What is an electronically commutated motor (ECM)?","https://eepower.com/technical-articles/what-is-an-electronically-commutated-motor-ecm/"],
 pnnl:["PNNL Building America Solution Center: ECM air handler fans","https://basc.pnnl.gov/resource-guides/ecm-air-handler-fans"],
 ach1:["ACHR News: Comparing motor technologies (efficiency, cooling and continuous-fan watts)","https://www.achrnews.com/articles/113147-comparing-motor-technologies-1"],
 ach2:["ACHR News: PSC, ECM 2.3 and X13 motors compared (how each reacts to static)","https://www.achrnews.com/articles/152989-comparing-and-contrasting-psc-ecm-23-and-x13-hvacr-motors"],
 lp:["Lennox CBA25UH engineering handbook: PSC blower table, -036","https://www.lennox.com/dA/9697dce75a/ehb_cba25uh_2503.pdf"],
 lx:["Lennox CBA25UHE service manual: constant torque blower table and tap uses, -036","https://www.lennox.com/dA/bb6585950c/100073.pdf"],
 lv:["Lennox CBA25UHV engineering handbook: variable speed CFM and watts, -036","https://www.lennox.com/dA/c9cbab4ddb/ehb_cba25uhv_2501.pdf"],
 tex:["GE ECM textbook (copy): line voltage on 4 and 5, jumper 1 to 2 on 120 V only, X13 taps take 24 VAC or 9 to 23 VDC","https://cdn.hackaday.io/files/1668027136456768/ecm_textbook.pdf"],
 sg:["Genteq ECM service guide (copy): under 20 Ω and within 10%, over 100 kΩ to the shell, spin check","https://cdn.hackaday.io/files/1668027136456768/ECM%20Service%20Guide.pdf"],
 york:["York: ECM troubleshooting (line voltage on pins 4 and 5, jumper on 120 V)","https://us-ac.com/wp-content/uploads/ECM-trobleshooting-York-Spec.pdf"],
 pin:["ECM troubleshooting chart (publisher not named): 5-pin and 16-pin layout with wire colors","https://hf-files-oregon.s3.amazonaws.com/hdpjswmi_kb_attachments/2024/01-25/24ef3b12-efc1-4aea-9bda-bc2429ae3aad/ECM_troubleshoot.pdf"],
 nid:["Nidec US Motors: ECM troubleshooting training (L to N, taps 18 to 30 VAC, under 20 Ω within 10%)","https://acim.nidec.com/motors/usmotors/-/media/USMotors/Documents/Literature/Products/MotorPro_Training_ECM_Troubleshooting.pdf"],
 ez:["Nidec Rescue EZ13: aftermarket replacement for X13 type motors, 5.6 in. diameter","https://acim.nidec.com/motors/usmotors/-/media/USMotors/Documents/Catalogs/FL600/HVAC-RESCUE-ECM-EZ13.pdf"],
 hs:["HVAC School: diagnosing ECM and X13 motors (the shaft feels stepped when you turn it)","https://hvacrschool.com/diagnosing-ecm-x13-motors"],
 tec:["Regal Rexnord (Genteq): diagnosing constant airflow ECMs with the TECINspect","https://www.regalrexnord.com/-/media/project/rglb/regalbeloit/files/motor-mastery-university-training/motor-minute/how-to-diagnose-genteq-constant-airflow-variable-speed-ecm-motors.pdf"],
 uh:["United HVAC Motors: ECM motor testing and diagnostics","https://unitedhvacmotors.com/blogs/hvac-technical/ecm-motor-testing-diagnostics"],
 uhw:["United HVAC Motors: ECM motor wiring diagrams","https://unitedhvacmotors.com/blogs/hvac-technical/ecm-motor-wiring-diagrams"],
 uhx:["United HVAC Motors: wiring an X13 (only one tap at a time)","https://unitedhvacmotors.com/blogs/hvac-technical/wiring-an-x13-blower-motor"],
 bx:["Bard W18AA-A manual: Troubleshooting GE X13-series ECM 2.3","https://www.manualslib.com/manual/1369481/Bard-W18aa-A.html?page=23"],
 bg:["Bard C24H1-A manual: Troubleshooting GE ECM (symptom table)","https://www.manualslib.com/manual/1128897/Bard-C24h1-A.html?page=24"],
 bg2:["Bard C24H1-A manual: GE ECM motor (winding) check and moisture","https://www.manualslib.com/manual/1128897/Bard-C24h1-A.html?page=25"],
 ast2:["AC Service Tech: why a blower won't shut off","https://www.acservicetech.com/post/6-reasons-why-a-furnace-blower-fan-motor-won-t-shut-off"],
 act:["AC Service Tech: ECM troubleshooting for constant torque (X13) motors","https://www.acservicetech.com/post/ecm-fan-motor-troubleshooting-for-constant-torque-motors-x-13-and-broad-ocean"],
 rg:["Regal Rexnord (Genteq): diagnosing constant torque ECM motors (9-terminal plug, ±10%, 24 VAC C to the tap)","https://www.regalrexnord.com/-/media/project/rglb/regalbeloit/files/motor-mastery-university-training/motor-minute/how-to-diagnose-constant-torque-ecm-motors.pdf"],
 ln:["Lennox 507832-01 ECM module kit: wait 5 minutes, over 100 kΩ to the end plate, plugs between 4 and 8 o'clock, drip loop","https://www.lennox.com/dA/e06aed6e2b/507832-01.pdf"],
 cm:["ClimateMaster ECM replacement guide: wait 5 minutes, 4 to 8 o'clock, drip loop, a reversed plug fails the module, rocks on start-up","https://files.climatemaster.com/ECM-Blower-Motor-Replacement-Guide.pdf"]};
const srcs=keys=>`<details><summary>Sources</summary><ul class="lsSrc">${keys.map(k=>`<li><a href="${SRC[k][1]}" target="_blank" rel="noopener">${SRC[k][0]}</a></li>`).join("")}</ul></details>`;
const CSS=`.eaT{font:600 14px var(--display,"Barlow Condensed"),sans-serif;letter-spacing:.06em;fill:#2a3238}.eaPh{font:700 10px var(--mono,monospace)}
.eaPn{font:700 14px var(--mono,monospace);fill:#1d2327;text-anchor:middle}.eaPin{font:700 17px var(--mono,monospace);fill:#fff;text-anchor:middle}
.eaMn{font:600 24px var(--mono,monospace);fill:#7CFFB2}.eaMs{font:600 14px var(--display),sans-serif;letter-spacing:.06em;fill:#cfe0d8}.eaLcd{font:500 28px var(--mono,monospace)}
@media(max-width:600px){.eaWide .eaT{font-size:21px}.eaWide .eaMs{font-size:17px}}
.eaBox{background:#eef1f3;border-radius:8px;border:1px solid var(--panel-edge,#c9d0d4)}.eaBox svg{display:block;width:100%;height:auto}
:root[data-theme="dark"] .eaBox{background:#cfd6da}@media(prefers-color-scheme:dark){:root:not([data-theme="light"]) .eaBox{background:#cfd6da}}.eaBox+.note{margin-top:8px}
.eaBox .part,.eaBox .pin{cursor:pointer}.eaBox .part.on{filter:drop-shadow(0 0 1px #f5b400) drop-shadow(0 0 2px #f5b400) drop-shadow(0 0 4px #f5b400)}.pin:focus{outline:none}.pin:focus-visible>rect:first-child{stroke:#f5b400;stroke-width:5}
.eaGrid{display:grid;gap:12px;margin-top:12px}.eaGrid>*{min-width:0}@media(min-width:760px){.eaGrid.two{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start}}
.eaPair{display:grid;gap:8px;grid-template-columns:minmax(0,1fr)}@media(min-width:620px){.eaPair{grid-template-columns:minmax(0,1.5fr) minmax(0,1fr)}}.eaHalf{display:grid;gap:8px;grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
.eaSay{margin:0;padding:10px 12px;border-left:4px solid var(--brass);border-radius:6px;background:var(--bg);font-size:15px!important;line-height:1.45;color:var(--ink)!important}
.eaReads{margin-top:8px;background:var(--panel);border:1px solid var(--panel-edge);border-radius:8px;padding:10px}
.group.eaTxt p,.eaTxt li{font-size:14.5px;line-height:1.5;color:var(--ink)}.eaTxt ul,.eaTxt ol{margin:0;padding-left:20px;display:grid;gap:6px}.group.eaTxt p.note{font-size:12.5px;color:var(--muted)}
.eaFlow{counter-reset:f;list-style:none;padding:0!important;margin:0;display:grid;gap:8px}.eaFlow li{counter-increment:f;border:1px solid var(--panel-edge);border-radius:8px;padding:10px 12px 10px 46px;position:relative;background:var(--paper)}
.eaFlow li::before{content:counter(f);position:absolute;left:10px;top:10px;width:26px;height:26px;border-radius:50%;background:var(--plate);color:var(--plate-ink);font:700 14px var(--display);display:grid;place-items:center}
.eaAct{display:grid;gap:6px}.eaAct .btn{text-align:left;text-transform:none;letter-spacing:.02em}.eaAct .btn[disabled]{opacity:.5;cursor:not-allowed}
.eaLog p{margin:0;padding:8px 10px;border-left:3px solid var(--brass);background:var(--paper);border-radius:4px;color:var(--ink)!important;font-size:14px!important}
.eaGoals{list-style:none;margin:0;padding:0;display:grid;gap:6px;font-size:14.5px}.eaGoals li{display:flex;gap:8px}.eaGoals li::before{content:"○";color:var(--muted)}.eaGoals li.ok::before{content:"✓";color:var(--ok-t);font-weight:700}
.eaKey{display:inline-block;width:18px;height:4px;border-radius:2px;margin-right:6px;vertical-align:middle}
.eaScroll{overflow-x:auto}.group p.lsRes{font-size:14.5px;color:var(--ink)}#eaLog,#eaInfo,#eaRes{display:grid;gap:8px}
.eaCalls{display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}.eaCalls>*{min-width:0}@media(min-width:900px){.eaCalls{grid-template-columns:minmax(0,1.6fr) minmax(280px,1fr);align-items:start}}.eaCalls .eaReads{margin:0}#eaPrint{display:none}
@media print{@page{size:letter;margin:.5in}body>*:not(#eaPrint){display:none!important}#eaPrint{display:block;color:#000;background:#fff;font:9.6pt/1.35 Helvetica,Arial,sans-serif}#eaPrint h1{font:700 16pt Helvetica,Arial,sans-serif;margin:0 0 6pt}#eaPrint h2{font:700 11pt Helvetica,Arial,sans-serif;margin:8pt 0 3pt;letter-spacing:0;text-transform:none;color:#000}#eaPrint ol{margin:0;padding-left:16pt}#eaPrint li{margin:0 0 2.5pt}#eaPrint table{border-collapse:collapse;width:100%}#eaPrint td,#eaPrint th{border:.6pt solid #777;padding:2.4pt 5pt;text-align:left;vertical-align:top}#eaPrint p{margin:5pt 0 0;font-size:8.5pt}}`;
if(!$("eaCss")){const st=document.createElement("style");st.id="eaCss";st.textContent=CSS;document.head.appendChild(st)}
const box=(id,label,vb,cls="eaWide",role="img")=>`<div class="eaBox ${cls}"><svg id="${id}" viewBox="${vb}" role="${role}" aria-label="${label}"></svg></div>`;
const btns=(k,list,cur)=>`<div class="btns">${list.map(([v,t])=>`<button class="btn" data-${k}="${v}" aria-pressed="${v===cur}">${t}</button>`).join("")}</div>`;
const press=(el,k,cur)=>el.querySelectorAll(`[data-${k}]`).forEach(b=>b.setAttribute("aria-pressed",b.dataset[k]===String(cur)));
const live=id=>`<div id="${id}" aria-live="polite"></div>`;
const MN={psc:"PSC",x13:"X13",vs:"Variable speed"},COL={psc:"#b0713f",x13:"#3f83dc",vs:"#d2483a"};
const CALL=[["off","Off"],["fan","Fan"],["heat","Heat"],["cool","Cool"]];
/* one clock for every moving drawing. Each entry moves its own pieces and is skipped while its tab is hidden */
const MOVE=[];let last=0;const tick=t=>{const dt=Math.min(.05,(t-last)/1000||0);last=t;MOVE.forEach(m=>{if(!$("tab-"+m.tab).hidden)m.f(dt)});requestAnimationFrame(tick)};requestAnimationFrame(tick);
/* turn the wheel and run the air for a given airflow */
const drive=(svg,W,q0,dt)=>{if(!CALM.matches){W.a=(W.a+dt*q0*.3)%360;W.d=(W.d+dt*q0*.075)%2400}q(svg,"wheel").setAttribute("transform",`rotate(${EA.n(W.a)} ${EA.U.cx} ${EA.U.cy})`);
 for(const k of ["airR","airS"])qa(svg,k).forEach(p=>{p.setAttribute("stroke-dashoffset",EA.n(-W.d));p.setAttribute("opacity",q0>5?.85:0)})};

/* ---------- Run it ---------- */
const RP={filter:["Filter","Dust closes it up. The blower has to pull harder on the return side, so the return static goes further below zero."],housing:["Blower housing","The scroll widens toward the outlet, so the fast air off the wheel slows down and turns into pressure."],wheel:["Blower wheel","Set-screwed straight onto the motor shaft. It turns only as fast as the motor does."],
 motor:["Motor","It sits in the wheel's inlet on a belly band with three arms. Change the motor to see the same blower act differently."],board:["Control board","Takes the thermostat's R, C, G, Y and W and passes the call to the motor. It also carries the blower off delay."],drip:["Drip loop","The harness hangs below the motor, so water drips off before it can run into the plug."],
 plug:["Plugs","They point down, between 4 and 8 o'clock. See the Plugs tab for what each pin carries."],damper:["Duct damper","Stands in for ducts that are too small, closed dampers and shut registers."],mano:["Manometer","One hose in the return after the filter, one in the supply. It shows the total external static: the two added together."],cap:["Run capacitor","A PSC motor needs one. An ECM doesn't have one out here."]};
const R={m:"x13",call:"cool",duct:15,filt:5};
const solve=(m=R.m)=>R.call==="off"?ES.off:ES.solve(m,ES.M[m].call[R.call],R.duct,R.filt);
function mountRun(el){
 el.innerHTML=`<div class="lsSee"><div><div class="drawing">${box("eaRun","Air handler blower section with the door off: return duct, filter, blower with its motor, control board, supply duct and damper","0 0 800 440")}</div>
  <div class="eaReads"><div class="reads lsReads" id="eaRR"></div></div><p class="note" id="eaRP" style="margin-top:8px">Tap a part to see what it does.</p></div>
 <div class="lsSide"><div class="group"><h3>Motor</h3>${btns("m",Object.entries(MN),R.m)}</div><div class="group"><h3>Thermostat call</h3>${btns("call",CALL,R.call)}</div>
  <div class="group"><div class="row"><label for="eaFil">Filter dirt</label><output id="eaFilO"></output><input type="range" id="eaFil" min="0" max="100" step="5" value="${R.filt}"></div>
  <div class="row"><label for="eaDuc">Duct damper closed</label><output id="eaDucO"></output><input type="range" id="eaDuc" min="0" max="100" step="5" value="${R.duct}"></div></div>
  <div class="group"><h3>What just happened</h3><p class="eaSay" id="eaSay" aria-live="polite"></p></div></div></div>
 <div class="eaGrid two"><div class="group"><h3>Where the motor meets the ducts</h3><svg id="eaCh" viewBox="0 0 460 312" role="img" aria-label="Airflow against static pressure: the motor's curve, the duct curve and where they cross" style="width:100%;height:auto"></svg><p class="note">The blower runs where the two lines cross. Dirt and a closed damper tilt the gray line down. Dashed: past the end of the maker's table, so it is an estimate.</p></div>
 <div class="group"><h3>All three on these ducts</h3><div class="eaScroll"><table class="lsTbl" id="eaCmp"></table></div><p class="note">Each motor is on the speed it uses for this call, so compare how much each one changes, not only who moves more air.</p>
  <p class="note">Airflow and watts are from Lennox blower tables for one 3-ton air handler sold with all three motors (size 036). The heat and cool settings for the PSC and the variable speed motor are our picks from those tables. The ducts are a simple model. On a real unit, use its own blower table.</p>${srcs(["lp","lx","lv","ach2"])}</div></div>`;
 const svg=$("eaRun"),W={a:0,d:0};let was=solve(),shown="";
 const draw=()=>{if(shown===R.m)return;shown=R.m;svg.innerHTML=EA.scene({p:"eaR",m:R.m})};
 const say=(key,a,b)=>{const m=R.m,n=MN[m],df=b.q-a.q,dw=b.w-a.w,up=v=>v>0?"up":"down",ab=v=>f0(Math.abs(v));
  if(b.off)return "No call, so the blower is stopped and the static is zero. The motor still has line voltage on it.";
  const nowT=`${f0(b.q)} CFM at ${f2(b.e)} in. and ${f0(b.w)} W`;
  if(a.off||key==="call")return `${n} motor, ${R.call} call: ${nowT}.`+(m==="vs"?" It aims for an airflow.":m==="x13"?" The 24 V on that tap picks a torque.":" The board feeds line voltage to that speed winding.");
  if(key==="m"||!key)return `${n} motor on the same ducts: ${nowT}. `+{psc:"It has no way to push back when the static rises, so watch the airflow fall as you add restriction.",x13:"It holds its torque. Add restriction and it speeds up a little, but still loses some air.",vs:"It holds its airflow. Add restriction and watch the watts instead."}[m];
  if(Math.abs(b.e-a.e)<.004)return `No real change: ${nowT}.`;const more=b.e>a.e,why=key==="filt"?(more?"The filter loaded up":"Cleaner filter"):(more?"The ducts closed down":"The ducts opened up"),st=`static went from ${f2(a.e)} to ${f2(b.e)} in.`;
  if(m==="vs")return b.past?`${why}: ${st} That is past the 0.80 in. this unit's table covers, so it can't hold its airflow any more: ${f0(b.q)} CFM, and it is working as hard as it can.`:a.past?`${why}: ${st} It is back in range and holding ${f0(b.q)} CFM.`:`${why}: ${st} The motor ${more?"sped up":"slowed down"} and still moves ${f0(b.q)} CFM. The change shows up as ${ab(dw)} W ${more?"more":"less"}.`;
  if(m==="x13")return `${why}: ${st} The motor held its torque and ${more?"sped up":"slowed down"}. Airflow is ${up(df)} ${ab(df)} CFM and power is ${up(dw)} ${ab(dw)} W.`;
  return `${why}: ${st} Airflow is ${up(df)} ${ab(df)} CFM. Power went ${up(dw)} ${ab(dw)} W, because a PSC blower moving less air does less work.`};
 const upd=key=>{draw();const r=solve();$("eaFilO").textContent=R.filt+"%";$("eaDucO").textContent=R.duct+"%";
  q(svg,"dirt").setAttribute("opacity",EA.n(R.filt/100*.95*10)/10);q(svg,"damper").setAttribute("transform",`rotate(${EA.n(4+R.duct*.78)} 716 160)`);q(svg,"mano").textContent=f2(r.e)+" in.";q(svg,"led").setAttribute("fill",r.off?"#3a4a3f":"#7CFFB2");
  $("eaRR").innerHTML=K.reads([["Airflow",f0(r.q)+" CFM"],["Total static",f2(r.e)+" in. w.c.",r.e>.8],["Return side",(r.ret?"−":"")+f2(-r.ret)+" in."],["Supply side",(r.sup?"+":"")+f2(r.sup)+" in."],["Power",f0(r.w)+" W"],["Speed setting",r.off?"none":ES.M[R.m].set[ES.M[R.m].call[R.call]].n]]);
  $("eaSay").textContent=say(key,was,r)+(r.est&&!r.past?" (Past the end of the maker's table, so this is an estimate.)":"");was=r;
  const call=R.call==="off"?"cool":R.call,ser=[];for(const m in MN){const k=ES.M[m].call[call],end=ES.end(m),pts=(a,b)=>Array.from({length:21},(_,i)=>{const e=a+(b-a)*i/20;return [e,ES.cfm(m,k,Math.max(.02,e))]}),on=m===R.m;ser.push({pts:pts(.05,end),c:COL[m],w:on?4.5:2},{pts:pts(end,1.3),c:COL[m],w:on?3:1.5,dash:"5 5"})}
  const kk=ES.duct(R.duct)+ES.filt(R.filt);ser.push({f:e=>1200*Math.sqrt(e/kk),c:"var(--muted)",w:3});
  $("eaCh").innerHTML=K.chart({x:62,y:14,w:385,h:250,X:[0,1.3],Y:[0,1700],xt:[0,.2,.4,.6,.8,1,1.2],yt:[0,400,800,1200,1600],xf:v=>v.toFixed(1),yf:v=>f0(v),xl:"Total external static (in. w.c.)",yl:"Airflow (CFM)",series:ser,dots:r.off?[]:[{x:r.e,y:r.q,r:8,c:COL[R.m]}]});
  $("eaCmp").innerHTML=`<tr><th>Motor</th><th>Airflow</th><th>Static</th><th>Power</th></tr>`+Object.keys(MN).map(m=>{const s=solve(m);return `<tr${m===R.m?' style="font-weight:700"':""}><td><span class="eaKey" style="background:${COL[m]}"></span>${MN[m]}</td><td>${f0(s.q)} CFM</td><td>${f2(s.e)} in.</td><td>${f0(s.w)} W</td></tr>`}).join("")};
 el.addEventListener("click",e=>{const p=e.target.closest(".part"),b=e.target.closest("button");if(p){svg.querySelectorAll(".part").forEach(x=>x.classList.toggle("on",x.dataset.p===p.dataset.p));const t=RP[p.dataset.p];if(t)$("eaRP").innerHTML=`<b>${t[0]}.</b> ${t[1]}`;return}
  if(b&&b.dataset.m){R.m=b.dataset.m;press(el,"m",R.m);upd("m")}if(b&&b.dataset.call){R.call=b.dataset.call;press(el,"call",R.call);upd("call")}});
 el.addEventListener("input",e=>{if(e.target.id==="eaFil"){R.filt=+e.target.value;upd("filt")}if(e.target.id==="eaDuc"){R.duct=+e.target.value;upd("duct")}});
 upd("");MOVE.push({tab:"run",f:dt=>drive(svg,W,was.q,dt)})}

/* ---------- Inside the motor ---------- */
const PARTS=[
 ["shaft","Shaft","Direct drive: the blower wheel is set-screwed onto it.",["uh","act"]],
 ["bearing","Bearings","Ball bearings. Worn ones growl, vibrate, or let the motor hum and rock without coming up to speed.",["eep","uh"]],
 ["rotor","Magnet rotor","Permanent magnets around the rotor, north and south in turn. It carries no current and has no brushes. Turn it by hand with the power off and you feel soft steps as the magnets pass the teeth. That is normal. Grinding, dragging or a stuck shaft is not.",["eep","em","hs"]],
 ["stator","Stator","Steel teeth around the rotor, wound as three phases: A, B and C.",["eep"]],
 ["wind","Windings","Three windings, one per phase. Lead to lead they read under 20 Ω and within 10% of each other. Each lead to the shell reads over 100 kΩ.",["sg","nid"]],
 ["can","Shell","Steel can and end bells. A bare metal spot on it is your ground point for the winding test.",["bg2"]],
 ["module","Control module","Turns the AC supply into DC, then switches the DC onto the three phases. It holds the program for this unit. Its capacitors stay charged: power off and wait at least 5 minutes before you open it.",["eep","ln","cm"]],
 ["power",{x13:"9-terminal plug",vs:"Power plug",v30:"Power plug"},{x13:"One plug for everything: line voltage on L, N and G, and the 24 V speed taps on C and 1 to 5.",vs:"5 pins, line voltage and ground. It is live whenever the unit has power, call or no call. Plugged in backwards it kills the module.",v30:"5 pins, line voltage and ground. It is live whenever the unit has power, call or no call."},["rg","cm","york"]],
 ["control",{vs:"Control plug",v30:"4-pin plug"},{vs:"16 pins, low voltage only. It brings the 24 V supply and the calls, or an airflow command from the board.",v30:"Digital messages from the board. There is no 24 V call to measure here."},["uhw","tec"]],
 ["drip","Drip loop","Leave the harness hanging lower than the plug, so water drips off instead of running in.",["ln","cm"]]];
const PH=[["AC comes in","Line voltage from the 5-pin or 9-terminal plug reaches the module. It swings back and forth 60 times a second."],
 ["The module makes DC","A bridge rectifier turns both halves of the wave the same way and the two big capacitors smooth it out. 240 V AC gives about 340 V DC (240 × 1.41). The capacitors hold that after the power is off, which is why you wait 5 minutes."]];
const H={m:"vs",hl:null,k:0,play:false,e:-150,t:0};
function mountHow(el){
 el.innerHTML=`<div class="lsSee"><div class="drawing">${box("eaM","ECM blower motor with the top cut away, showing the stator, windings and magnet rotor, and the control module on its end","60 40 680 390")}<p class="note">Tap a part. Proportions are typical, not one model's.</p></div>
 <div class="lsSide"><div class="group"><h3>Motor</h3>${btns("hm",[["x13","X13"],["vs","Variable speed"],["v30","ECM 3.0"]],H.m)}</div><div class="group"><h3>Parts</h3><div class="btns" id="eaPB"></div>${live("eaInfo")}</div></div></div>
 <div class="group" style="margin-top:12px"><h3>Follow the power</h3><div class="eaPair">${box("eaBd","The control module opened, with a scope showing the power at this step","0 -18 510 351","")}${box("eaSe","End view: six wound teeth around a four-pole magnet rotor","18 0 304 314","")}</div>
  <div class="btns"><button class="btn" id="eaPrev">Back</button><button class="btn blue" id="eaNext">Next step</button><button class="btn" id="eaPlay" aria-pressed="false">Let it run</button></div><p class="eaSay" id="eaPh" aria-live="polite"></p>
  <p class="note">Simplified and slowed way down. Real motors have more teeth, and the module switches so fast that the steps blend together.</p>${srcs(["hm","eep","em"])}</div>
 <div class="eaGrid two"><div class="group"><h3>Three blower motors</h3><div class="eaScroll"><table class="lsTbl"><tr><th></th><th>PSC</th><th>X13 (constant torque)</th><th>Variable speed (constant airflow)</th></tr>
  <tr><td>What it is</td><td>AC motor with a run capacitor</td><td>ECM set to hold its torque</td><td>ECM set to hold its airflow</td></tr>
  <tr><td>Speed picked by</td><td>Line voltage on a speed wire</td><td>24 V on one of 5 taps</td><td>Calls or a command on the control plug</td></tr>
  <tr><td>Static goes up</td><td>Airflow drops</td><td>Speeds up some, airflow still drops</td><td>Speeds up to hold airflow, watts climb</td></tr>
  <tr><td>Efficiency</td><td>60% at best</td><td>About 80%</td><td>About 80%</td></tr>
  <tr><td>Cooling, example</td><td>552 W</td><td>413 W</td><td>413 W</td></tr>
  <tr><td>Continuous fan, example</td><td>515 W</td><td>200 W</td><td>83 W</td></tr></table></div>${srcs(["ach1","ach2","pnnl"])}</div>
 <div class="group eaTxt"><h3>Too much static</h3><p>An ECM hides a duct problem. The airflow feels fine while the motor runs faster and louder and uses more power.</p><p>One article gives 0.8 in. w.c. as the ECM 2.3's limit. Another says it typically holds airflow up to 1.0. Go by the unit's own blower table: past the last column, nobody promises the airflow.</p>
  <p>The <a href="/airflow/fan-curves-and-fan-laws/">lesson on fan curves and fan laws</a> shows why the watts climb so fast.</p>${srcs(["ach1","ach2","pnnl"])}</div></div>`;
 const svg=$("eaM"),bd=$("eaBd"),se=$("eaSe"),nm=v=>typeof v==="string"?v:v[H.m];
 const show=()=>{svg.innerHTML=EA.motor({p:"eaH",m:H.m,lab:true});const L=PARTS.filter(p=>nm(p[1]));$("eaPB").innerHTML=L.map(p=>`<button class="btn" data-ep="${p[0]}">${nm(p[1])}</button>`).join("");if(!L.some(p=>p[0]===H.hl))H.hl=null;pick(H.hl)};
 const pick=k=>{H.hl=k;press(el,"ep",k);svg.querySelectorAll(".part").forEach(x=>x.classList.toggle("on",x.dataset.p===k));const p=PARTS.find(x=>x[0]===k);$("eaInfo").innerHTML=p?`<p class="lsRes"><b>${nm(p[1])}.</b> ${nm(p[2])}</p>${srcs(p[3])}`:`<p class="note">Pick a part, or tap it in the drawing.</p>`};
 bd.innerHTML=EA.board({p:"eaD"});se.innerHTML=EA.section({p:"eaE"});
 const turn=()=>q(se,"rotor").setAttribute("transform",`rotate(${EA.n(H.e/2)} 170 158)`);
 const step=()=>{const k=H.k,i=k-2,[n,s]=i>=0?EA.STEPS[i]:[];["A","B","C"].forEach(p=>{const on=p===n||p===s;qa(se,"pole"+p).forEach(x=>x.setAttribute("fill",p===n?"#c0392b":p===s?"#2f6fd6":"#9aa3a9"));qa(se,"glow"+p).forEach(x=>x.setAttribute("opacity",on?.85:0));q(bd,"sw"+p).setAttribute("fill",p===n?"#c0392b":p===s?"#2f6fd6":"#24292c")});
  const g={gAc:k===0,gRec:k===1,gCap:k===1,gInv:i>=0,gOut:i>=0};for(const x in g)q(bd,x).setAttribute("opacity",g[x]?.9:0);q(bd,"scope").innerHTML=EA.trace(k);q(bd,"scT").textContent=k===0?"AC IN":k===1?"DC INSIDE":"PHASES A, B, C";
  if(!H.play||k<2)$("eaPh").innerHTML=k<2?`<b>${k+1}. ${PH[k][0]}.</b> ${PH[k][1]}`:`<b>Switching step ${i+1} of 6: ${n} and ${s}.</b> Current goes in through ${n} and back out through ${s}. The ${n} teeth become north and pull the rotor's south magnets; the ${s} teeth become south and pull the norths. The third phase rests. The rotor moves up, and the module switches to the next pair.`};
 const go=k=>{const from=H.k;H.k=(k+8)%8;if(H.k>=2){H.e=-150+60*(H.k-2)+(k<from?60:0);H.t=k<from?0:60}else H.t=0;if(CALM.matches){H.e+=H.t;H.t=0}step();turn()};
 el.addEventListener("click",e=>{const b=e.target.closest("[data-ep],.part"),m=e.target.closest("[data-hm]");if(m){H.m=m.dataset.hm;press(el,"hm",H.m);show();return}if(b){const k=b.dataset.ep||b.dataset.p;pick(H.hl===k?null:k);return}
  if(e.target.id==="eaNext"||e.target.id==="eaPrev"){if(H.play){H.play=false;$("eaPlay").setAttribute("aria-pressed",false);$("eaPlay").textContent="Let it run"}go(H.k+(e.target.id==="eaNext"?1:-1))}
  if(e.target.id==="eaPlay"){H.play=!H.play;e.target.setAttribute("aria-pressed",H.play);e.target.textContent=H.play?"Stop":"Let it run";if(H.play){if(H.k<2){H.k=2;H.e=-150}H.t=0;step();$("eaPh").innerHTML="<b>Running.</b> The module keeps switching to the pair of teeth just ahead of the magnets, so the rotor never catches up. Switch faster and the motor runs faster: it isn't tied to 60 Hz."}else step()}});
 show();step();turn();
 MOVE.push({tab:"how",f:dt=>{if(H.play){H.e+=dt*75;if(H.e>=210)H.e-=360;const k=2+((Math.floor((H.e+150)/60)%6)+6)%6;if(k!==H.k){H.k=k;step()}turn()}else if(H.t>0){const d=Math.min(H.t,dt*70);H.t-=d;H.e+=d;turn()}}})}

/* ---------- Plugs and meter ---------- */
const P={m:"x13",v:240,call:"off",dc:false,mode:"vac",a:null,b:null,next:"a",ok:{}};
const GOALS={x13:[["Prove line voltage at the motor.",(S,r)=>r.k==="line"&&r.v>100&&S.a+S.b!=="GL"&&![S.a,S.b].includes("G")],["Call for fan and find the live tap.",(S,r)=>S.call==="fan"&&r.k==="lv"&&r.v>0],["Call for cooling. Which tap is live now?",(S,r)=>S.call==="cool"&&r.k==="lv"&&r.v>0]],
 vs:[["Prove line voltage at the motor.",(S,r)=>r.k==="line"&&r.v>100&&!["p3"].some(x=>[S.a,S.b].includes(x))],["Prove the module's 24 V supply (R to C).",(S,r)=>r.v>0&&[S.a,S.b].includes("c12")],["Call for fan and find it on G.",(S,r)=>S.call==="fan"&&r.v>0&&[S.a,S.b].includes("c15")],["Switch to a 120 V unit and check the jumper.",(S,r)=>S.v===120&&r.k==="jump"]],
 v30:[["Prove line voltage at the motor.",(S,r)=>r.k==="line"&&r.v>100&&![S.a,S.b].includes("p3")],["Try to find the call on the 4-pin plug.",(S,r)=>[S.a,S.b].every(x=>x&&x[0]==="c")]]};
const PT={x13:`<h3>X13: one 9-terminal plug</h3><ul><li><b>L, N and G</b> are line voltage and ground. The voltage is there all the time. It should be within 10% of the motor's rating.</li><li><b>C and 1 to 5</b> are the speed taps. 24 V from C to a tap picks a torque that was programmed for that tap. Which call uses which tap depends on the unit, so read its diagram. These follow one Lennox air handler: fan on 1, cooling on 3, electric heat on 4.</li><li>Check C to <b>every</b> tap, not only the one you expect.</li><li>Most units send 24 VAC to the taps. GE says an X13 also takes <b>9 to 23 VDC</b>. If every tap looks dead on AC, try DC before you blame the board. (That last step is our advice, worked out from GE's range.)</li><li>Two taps live at once: GE says it runs the higher tap number. Another motor supplier says you can't predict what it does. Wire one tap per call unless the unit's diagram shows two.</li></ul>${srcs(["rg","nid","tex","lx","uhx","act"])}`,
 vs:`<h3>Variable speed: two plugs</h3><ul><li><b>5-pin power plug.</b> Line voltage is on pins 4 and 5, ground on 3. It is live with or without a call.</li><li><b>Jumper from 1 to 2 on 120 V only.</b> On 240 V there must be none: with the jumper in, 240 V destroys the motor.</li><li><b>16-pin control plug.</b> Low voltage only. This layout is <b>one maker's example</b>. Pins 1 and 3 are common, 12 is R, 15 is G. The setup pins (4, 5, 7, 11) change with the unit, so check its diagram.</li><li>R to C first. With no 24 V supply the module can't listen to anything.</li><li>A <b>TECINspect</b> tester runs GE/Genteq 2.0, 2.3, Eon and 3.0 motors without the board. It isn't listed for the 2.5 or for X13.</li><li>Plugging the power plug in backwards kills the module at once. Never force it.</li></ul>${srcs(["tex","york","pin","sg","tec","cm"])}`,
 v30:`<h3>ECM 3.0: power plug and a 4-pin data plug</h3><ul><li><b>5-pin power plug.</b> Line voltage on 4 and 5, ground on 3, jumper 1 to 2 on 120 V only.</li><li><b>4-pin plug.</b> The board and motor send digital messages here, so a meter can't show you the call. Read the board's fault codes, then use the maker's tester. The TECINspect has a 4-pin lead for this motor.</li><li>We found no published Genteq voltages for these four pins, so none are shown.</li></ul>${srcs(["tec","uhw","tex"])}`};
function mountPlugs(el){
 el.innerHTML=`<div class="lsSee"><div class="drawing">${box("eaPl","Plug faces with numbered terminals and a meter. Pick two terminals to take a reading.","0 0 460 446","","group")}<p class="note">You are looking at the plug on the harness, pulled off the motor. Turn the power off to pull a plug, then back on to measure.</p></div>
 <div class="lsSide"><div class="group"><h3>Motor</h3>${btns("pm",[["x13","X13"],["vs","Variable speed"],["v30","ECM 3.0"]],P.m)}</div><div class="group"><h3>Unit voltage</h3>${btns("v",[["120","120 V"],["240","240 V"]],"240")}</div>
  <div class="group" id="eaPC"><h3>Thermostat call</h3>${btns("pc",CALL,P.call)}</div><div class="group" id="eaPD"><h3>Tap signal on this unit</h3>${btns("dc",[["0","24 VAC"],["1","DC"]],"0")}</div>
  <div class="group"><h3>Meter dial</h3>${btns("mode",[["vac","V~ (AC)"],["vdc","V⎓ (DC)"]],P.mode)}</div>
  <div class="group"><h3>Reading</h3><p class="eaSay" id="eaRd" aria-live="polite"></p><div class="btns"><button class="btn" id="eaLift">Lift the leads</button></div></div>
  <div class="group"><h3>Try these</h3><ul class="eaGoals" id="eaGo"></ul></div></div></div>
 <div class="eaGrid two"><div class="group eaTxt" id="eaPT"></div>
 <div class="group eaTxt"><h3>Keep water out of the module</h3><div class="eaHalf"><div>${box("eaW1","Right: plugs at the bottom of the motor with a drip loop","262 96 250 290","")}<p class="note"><b>Right.</b> Plugs between 4 and 8 o'clock, drip loop below.</p></div><div>${box("eaW2","Wrong: plugs at the top of the motor, water running down the harness into it","262 96 250 290","")}<p class="note"><b>Wrong.</b> Plugs up. Water runs straight in.</p></div></div>
  <ul><li>Any sign of water in the motor: replace it, and fix where the water came from.</li><li>Power off before you pull or push a plug.</li></ul>${srcs(["ln","cm","bg2"])}</div></div>`;
 $("eaW1").innerHTML=EA.scene({p:"eaU",m:"vs",lab:false});$("eaW2").innerHTML=EA.scene({p:"eaV",m:"vs",wet:true,lab:false});for(const i of ["eaW1","eaW2"]){for(const k of ["airR","airS"])qa($(i),k).forEach(x=>x.setAttribute("opacity",0))}
 const cap=t=>t[0].toUpperCase()+t.slice(1),svg=$("eaPl"),name=t=>P.m==="x13"?t:`${t[0]==="p"?"power":"control"} pin ${t.slice(1)}`;
 const upd=()=>{const S={m:P.m,v:P.v,call:P.call,dc:P.dc&&P.m==="x13"},r=ES.dial(ES.read(S,P.a,P.b),P.mode),[rd,un]=r?(r.t.includes(" ")?r.t.split(" "):[r.t,""]):["--",""];const f=document.activeElement&&svg.contains(document.activeElement)&&document.activeElement.dataset.pin;
  svg.innerHTML=EA.plugs({p:"eaQ",m:P.m,v:P.v,a:P.a,b:P.b,read:rd,unit:un==="V"?(P.mode==="vdc"?"VDC":"VAC"):un,mode:P.mode});if(f){const n=svg.querySelector(`[data-pin="${f}"]`);if(n)n.focus()}
  $("eaRd").innerHTML=r?`<b>${cap(name(P.a))} to ${name(P.b)}: ${r.t}.</b> ${r.n}`:P.a||P.b?"Now tap a second terminal for the other lead.":"Tap two terminals on the plug.";
  const G=GOALS[P.m],ok=P.ok[P.m]=P.ok[P.m]||{};if(r)G.forEach((g,i)=>{if(g[1]({...S,a:P.a,b:P.b},r))ok[i]=1});$("eaGo").innerHTML=G.map((g,i)=>`<li class="${ok[i]?"ok":""}"><span>${g[0]}${ok[i]?'<span class="note"> Done.</span>':""}</span></li>`).join("")};
 const motor=()=>{P.a=P.b=null;P.next="a";$("eaPC").hidden=P.m==="v30";$("eaPD").hidden=P.m!=="x13";$("eaPT").innerHTML=PT[P.m];upd()};
 const lead=t=>{if(t===P.a||t===P.b)return;P[P.next]=t;P.next=P.next==="a"?"b":"a";upd()};
 el.addEventListener("click",e=>{const p=e.target.closest("[data-pin]"),b=e.target.closest("button");if(p){lead(p.dataset.pin);return}if(!b)return;const d=b.dataset;
  if(d.pm){P.m=d.pm;press(el,"pm",P.m);motor()}else if(d.v){P.v=+d.v;press(el,"v",P.v);upd()}else if(d.pc){P.call=d.pc;press(el,"pc",P.call);upd()}else if(d.dc){P.dc=d.dc==="1";press(el,"dc",d.dc);upd()}else if(d.mode){P.mode=d.mode;press(el,"mode",P.mode);upd()}else if(b.id==="eaLift"){P.a=P.b=null;P.next="a";upd()}});
 el.addEventListener("keydown",e=>{const p=e.target.closest&&e.target.closest("[data-pin]");if(p&&(e.key==="Enter"||e.key===" ")){e.preventDefault();lead(p.dataset.pin)}});
 motor()}

/* ---------- Service calls ---------- */
const CASES=[
 {t:"Dead on a fan call",m:"x13",v:240,fault:"line",s:"The customer turned the fan on and nothing happens. No hum, no click. The thermostat screen is lit.",why:"The 24 V side is alive but the motor has no line voltage, so the fault is upstream: breaker, fuse, door switch or the power harness. Nothing says the motor is bad.",src:["uh","act"]},
 {t:"Outdoor unit runs, no air inside",m:"x13",v:240,fault:"call",s:"The condenser is running and the suction line is icing up. The indoor blower is still.",why:"Line voltage is there, but no tap gets 24 V during a call. The motor was never told to run. Look at the board's output, the thermostat and the low-voltage wiring.",src:["act","rg"]},
 {t:"Blower won't start, board looks normal",m:"x13",v:120,fault:"module",s:"The furnace board shows no fault code. The blower doesn't move on any call.",why:"Line voltage and the call are both at the motor, the shaft turns freely, and the windings test good. The module is what's left. Most X13 modules aren't sold alone, so the whole motor gets replaced with one that is right for the unit.",src:["act","sg","bx"]},
 {t:"No blower, breaker still on",m:"vs",v:240,fault:"winding",s:"No airflow on any call. The breaker hasn't tripped.",why:"A lead to the shell must read over 100 kΩ. This one leaks to ground, so the motor is bad. A new module on it would be wasted, so replace both.",src:["sg","bg2","york"]},
 {t:"Hums and rocks, never comes up",m:"vs",v:240,fault:"seized",s:"On a call the motor hums and twitches, then gives up and tries again.",why:"Power and call are fine, but the shaft binds. With the wheel off it is still tight, so it's the motor's bearings and not a rubbing wheel. A little rocking at start-up is normal. This never gets past it.",src:["uh","sg","bg"]},
 {t:"Loud in cooling, bill went up",m:"vs",v:240,fault:"static",s:"The air handler roars and surges on high. The rooms are comfortable, but the electric bill climbed.",why:"The filter is packed. A variable speed motor speeds up to hold its airflow, so you hear it and pay for it before you feel it. Fix the restriction. The motor is doing its job.",src:["bg","ach2","pnnl"]},
 {t:"Air too hot in heat",m:"x13",v:240,fault:"tap",s:"Electric heat runs, but the air is very hot, there isn't much of it, and the high limit has opened twice. Someone else worked on the wiring last month.",why:"The heat call lands on tap 1, the low fan-only tap. Move it to the tap the unit's diagram gives for heat (tap 4 on this one), then check the temperature rise.",src:["lx","uh","uhw"]},
 {t:"Dead after cooling season",m:"vs",v:240,fault:"wet",s:"It ran all summer. Now there is no blower on any call.",why:"Water ran down the harness into the module. Replace the motor, mount it with the plugs between 4 and 8 o'clock and a drip loop, and fix the leak, or the next one dies too.",src:["bg2","ln","cm"]}];
const ACT=[["look","Take the door off and look"],["spin","Spin the wheel by hand (power off)"],["line","Line voltage at the motor"],["lv","24 V at the motor on this call"],["sp","Total external static on this call"],["wind","Winding test (power off 5 min, module off)"]];
const NEED={look:"take the door off and look",spin:"spin the wheel by hand",line:"read line voltage at the motor",lvOn:"read the 24 V at the motor with a call on",lvHeat:"read the 24 V at the motor on a heat call",spHi:"read the static with the blower running on high",wind:"do the winding test"};
const NOTFIT={line:"Line voltage is good at the motor.",call:"The call is reaching the motor.",module:"Something else already explains it.",winding:"All three windings match and nothing leaks to the shell.",seized:"The wheel turns freely.",static:"The static is not high.",tap:"The call is on the right tap.",wet:"The plugs point down and everything is dry."};
let SCORE={};try{SCORE=JSON.parse(localStorage.getItem("ea-calls")||"{}")}catch(e){}
const T={i:0,call:"off",log:[],got:{},door:true,over:false,hand:0,meter:""};
function mountCalls(el){
 el.innerHTML=`<div class="lsSide" style="margin-bottom:12px"><div class="group"><label for="eaSel">Service call</label><select id="eaSel"></select><p class="eaSay" id="eaCs"></p><p class="note" id="eaCnt"></p></div></div>
 <div class="eaCalls"><div class="drawing">${box("eaT","The air handler on this call","0 0 800 440")}<p class="note" id="eaTn"></p></div>
 <div class="lsSide"><div class="group"><h3>Set the thermostat</h3>${btns("tc",CALL,"off")}</div><div class="group"><h3>Checks</h3><div class="eaAct">${ACT.map(a=>`<button class="btn" data-act="${a[0]}">${a[1]}</button>`).join("")}</div></div></div>
 <div class="group eaLog eaReads"><h3>Your readings</h3>${live("eaLog")}</div>
 <div class="lsSide"><div class="group"><label for="eaPick">What's causing it?</label><select id="eaPick"><option value="">Choose...</option>${Object.entries(ES.FAULTS).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select><div class="btns"><button class="btn blue" id="eaChk">Check</button><button class="btn" data-ltab="test">Field card</button></div>${live("eaRes")}</div></div></div>
 <p class="note" style="margin-top:10px">Voltages, ohms and static are worked out from the fault and are realistic examples, not one unit's data.</p>`;
 const svg=$("eaT"),W={a:0,d:0},C=()=>({...CASES[T.i],call:T.call}),L=c=>c.m==="x13"?"L to N":"pins 4 to 5";
 const list=()=>{$("eaSel").innerHTML=CASES.map((c,i)=>`<option value="${i}"${i===T.i?" selected":""}>${i+1}. ${c.t}${SCORE[i]?" ✓":""}</option>`).join("");$("eaCnt").textContent=`${CASES.filter((_,i)=>SCORE[i]).length} of ${CASES.length} solved.`};
 const scene=()=>{const c=C(),wet=c.fault==="wet";svg.innerHTML=EA.scene({p:"eaS",m:c.m,wet:wet&&!T.door,door:T.door,lab:false,meter:true});q(svg,"dirt").setAttribute("opacity",c.fault==="static"?.95:.1);live0()};
 const live0=()=>{const c=C(),r=ES.op(c);q(svg,"mano").textContent=T.meter==="sp"?f2(r.e)+" in.":"--";q(svg,"led").setAttribute("fill",c.call==="off"||c.fault==="line"&&c.m!=="x13"?"#3a4a3f":"#7CFFB2");
  const w=c.fault==="wet"&&!T.door,g=q(svg,"meter");let h="";if(T.meter==="line"){const v=ES.lineV(c);h=EA.uniq(EA.probe(...(w?EA.SPOT.lineW:EA.SPOT.line),v,"VAC","vac"),"eaS")}
  if(T.meter==="lv"){const hot=ES.hot(c).filter(x=>x!==12);h=EA.uniq(EA.probe(...(w?EA.SPOT.lvW:EA.SPOT.lv),hot.length?ES.LV:"0.0","VAC","vac"),"eaS")}
  if(T.meter==="wind"){const bad=c.fault==="winding";h=EA.uniq(EA.probe(EA.U.cx,EA.U.cy,bad?"1.8":"6.2",bad?"kΩ":"Ω","ohm"),"eaS")}g.innerHTML=h};
 const start=i=>{Object.assign(T,{i,call:"off",log:[],got:{},door:true,over:false,hand:0,meter:""});const c=CASES[i];$("eaCs").textContent=c.s;$("eaTn").textContent=(c.m==="x13"?"X13 motor":"Variable speed motor")+`, ${c.v} V unit.`;$("eaPick").value="";$("eaRes").innerHTML="";press(el,"tc","off");list();scene();log()};
 const log=()=>{$("eaLog").innerHTML=T.log.length?T.log.map(x=>`<p><b>${x[0]}:</b> ${x[1]}</p>`).join(""):`<p style="border:0;background:none;padding:0">None yet. Set the thermostat, then take the door off.</p>`;
  el.querySelectorAll("[data-act]").forEach(b=>{const lock=T.door&&!["look","sp"].includes(b.dataset.act);b.disabled=lock;b.title=lock?"Take the door off first":"";b.setAttribute("aria-pressed",T.log.some(x=>x[2]===b.dataset.act))})};
 const read=(k,c)=>{const cl=c.call==="off"?"no call":c.call+" call",r=ES.op(c);
  if(k==="look")return ["Door off",c.fault==="wet"?"The plugs point straight up with no drip loop. Water marks run down the harness, there is rust on the module, and the drain pan above has overflowed.":"Plugs point down, the harness has a drip loop, everything is dry. You tape the door switch in so you can test."];
  if(k==="spin")return ["Wheel by hand, power off",c.fault==="seized"?"Very stiff and it grinds. With the wheel off, the shaft is still tight.":"Turns freely with soft, even steps. That is the magnets, and it's normal."];
  if(k==="line")return ["Line voltage, "+L(c),ES.lineV(c)?`${ES.lineV(c)} V. Good for a ${c.v} V unit.`:"0 V."];
  if(k==="lv")return [`24 V at the motor, ${cl}`,ES.lvText(c)+(c.call==="off"?" You'd expect that with nothing calling.":"")];
  if(k==="sp")return [`Static, ${cl}`,r.off?"0.00 in. w.c. The blower isn't moving any air.":`${f2(r.e)} in. w.c. total: ${f2(-r.ret)} below zero on the return side, ${f2(r.sup)} above on the supply side.`];
  const w=(a,b)=>ES.wind(c.fault,a,b);return ["Winding test",`1 to 2: ${w("1","2")}, 2 to 3: ${w("2","3")}, 1 to 3: ${w("1","3")}. To the shell: lead 1 ${w("1","G")}, lead 2 ${w("2","G")}, lead 3 ${w("3","G")}.`]};
 const act=k=>{const c=C();T.meter=k;if(k==="look")T.door=false;T.hand=k==="spin"&&c.fault!=="seized"&&!CALM.matches?1:0;ES.proves(k,c).forEach(x=>T.got[x]=1);const x=[...read(k,c),k];T.log=T.log.filter(y=>y[0]!==x[0]);T.log.push(x);if(k==="look")scene();else live0();log()};
 const check=()=>{const v=$("eaPick").value,c=C(),r=$("eaRes");if(!v){r.innerHTML=`<p class="note">Pick a cause first.</p>`;return}
  const miss=ES.PROOF[v].filter(x=>!T.got[x]).map(x=>NEED[x]);
  if(miss.length){r.innerHTML=`<p class="lsRes"><b>Not proven yet.</b> Before you can call it that, ${miss.length>1?miss.slice(0,-1).join(", ")+" and "+miss[miss.length-1]:miss[0]}.</p>`;return}
  if(v!==c.fault){r.innerHTML=`<p class="lsRes no"><b>Not this one.</b> ${v==="module"&&c.fault==="wet"?"The module is dead, but your look at the plugs shows what killed it. Name that.":NOTFIT[v]} Go back over your readings.</p>`;return}
  SCORE[T.i]=1;try{localStorage.setItem("ea-calls",JSON.stringify(SCORE))}catch(e){}list();const h={...c,call:"heat"},g={...c,call:"cool"};
  const x=c.fault==="tap"?` It was moving about ${f0(ES.op(h).q)} CFM in heat. On tap 4 it would move about ${f0(ES.op({...h,fault:""}).q)}.`:c.fault==="static"?` In cooling it reads ${f2(ES.op(g).e)} in. at ${f0(ES.op(g).w)} W. With a clean filter it would be ${f2(ES.op({...g,fault:""}).e)} in. at ${f0(ES.op({...g,fault:""}).w)} W.`:"";
  r.innerHTML=`<p class="lsRes ok"><b>Right.</b> ${c.why}${x}</p>${srcs(c.src)}<div class="btns"><button class="btn" id="eaNx">Next call</button></div>`};
 el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.act)act(b.dataset.act);else if(b.dataset.tc){T.call=b.dataset.tc;T.meter="";T.hand=0;press(el,"tc",T.call);live0()}else if(b.id==="eaChk")check();else if(b.id==="eaNx"){const n=CASES.findIndex((_,i)=>!SCORE[i]);start(n<0?(T.i+1)%CASES.length:n);$("eaSel").focus()}});
 $("eaSel").addEventListener("change",e=>start(+e.target.value));start(0);
 MOVE.push({tab:"fix",f:dt=>{const c=C(),stop=["spin","wind"].includes(T.meter),r=stop?ES.off:ES.op(c);drive(svg,W,r.q,dt);
  if(T.hand>0){W.a+=T.hand*140*dt;T.hand=Math.max(0,T.hand-dt*.35)}if(!stop&&!T.door&&c.fault==="seized"&&c.call!=="off"&&!CALM.matches){W.r=(W.r||0)+dt;q(svg,"wheel").setAttribute("transform",`rotate(${EA.n(3*Math.sin(W.r*16))} ${EA.U.cx} ${EA.U.cy})`)}}})}

/* ---------- Bench test and field card ---------- */
const COND={good:"Good motor",winding:"Leaking to the shell",open:"Open winding",unequal:"Unequal windings"};
const VERD={good:"Windings are good, so the module failed",winding:"Bad motor: leaking to the shell",open:"Bad motor: open winding",unequal:"Bad motor: windings don't match"};
const PAIRS=[["1","2"],["2","3"],["1","3"],["1","G"],["2","G"],["3","G"]];
const SYM=[["No movement, hum or click","No line voltage, or no 24 V call at the motor","uh"],["Rocks a little, then starts","Normal for an ECM","cm"],["Hums or rocks, won't come up","Seized bearing, jammed or loose wheel, failed module","uh"],["Starts, then stops","Overload, high static, failing module","uh"],["Runs erratically","Loose pins or low-voltage wires, voltage sag, water","bg"],["Loud or surging on high","High static: filter, dampers, coil, ducts","bg"],["Wrong airflow","Wrong tap, wrong switch settings, wrong program","uh"],["Won't shut off","Failed module, or a control leaking current into G, Y or W","ast2"],["Growls or vibrates","Bearings, wheel balance or mounting","uh"]];
const ORDER=["<b>Read the board.</b> Look up any fault code first.","<b>Power off, spin the wheel.</b> Soft steps are normal. Grinding, dragging or stuck: pull the wheel and try the bare shaft.","<b>Line voltage at the motor.</b> X13: L to N. Variable speed: pins 4 to 5. Within 10% of the rating. None: go upstream.","<b>Call at the motor.</b> X13: C to every tap. Variable speed: R to C, then G, Y, W. None: board, thermostat or wiring.","<b>Runs, but loud or low on air?</b> Total external static, checked against the unit's blower table.","<b>Power and call good, won't run?</b> Power off, wait 5 minutes, module off, winding test.","<b>Windings good:</b> module. <b>Bad:</b> motor."];
const NUMS=[["Line voltage","Motor rating ±10%"],["5-pin power plug","Line on 4 and 5, ground on 3, jumper 1 to 2 on 120 V only"],["X13 tap to C","24 VAC (18 to 30). Some send 9 to 23 VDC"],["Lead to lead","Under 20 Ω, all three within 10%"],["Lead to shell","Over 100 kΩ"],["Static","Stay inside the unit's blower table, often 0.8 in. w.c."],["Before opening the module","Power off, wait 5 minutes"],["Plugs","4 to 8 o'clock, drip loop"]];
const M={c:"good",a:"1",b:"2",myst:null,got:{}};
function mountBench(el){
 const card=h=>`<${h}>Order of checks</${h}><ol class="eaFlowX">${ORDER.map(x=>`<li>${x}</li>`).join("")}</ol><${h}>Numbers</${h}><table class="lsTbl">${NUMS.map(r=>`<tr><th scope="row">${r[0]}</th><td>${r[1]}</td></tr>`).join("")}</table><${h}>Symptoms</${h}><table class="lsTbl"><tr><th>Symptom</th><th>Look at</th></tr>${SYM.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join("")}</table>`;
 el.innerHTML=`<div class="lsSee"><div class="drawing">${box("eaB","Module off, meter on the three motor leads","50 16 710 468")}<p class="note">Tap two of the points on the drawing, or use the buttons. Ohm values are examples.</p></div>
 <div class="lsSide"><div class="group"><h3>The motor</h3>${btns("cond",[...Object.entries(COND),["myst","Mystery motor"]],"good")}</div><div class="group"><h3>Put the leads on</h3><div class="btns">${PAIRS.map((p,i)=>`<button class="btn" data-pair="${i}">${p[0]} to ${p[1]==="G"?"shell":p[1]}</button>`).join("")}</div>${live("eaVd")}<table class="lsTbl" id="eaMt"></table></div>
  <div class="group" id="eaMy" hidden><label for="eaMp">Your verdict on the mystery motor</label><select id="eaMp"><option value="">Choose...</option>${Object.entries(VERD).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select><div class="btns"><button class="btn blue" id="eaMc">Check</button><button class="btn" id="eaMn">Another motor</button></div>${live("eaMr")}</div></div></div>
 <div class="eaGrid two"><div class="group eaTxt"><h3>How to do it</h3><ol><li>Power off and <b>wait at least 5 minutes</b>. The module's capacitors hold a charge.</li><li>Pull the plugs, take the module off the end of the motor, and unplug the three motor leads from it.</li><li>Ohms across 1 to 2, 2 to 3 and 1 to 3. All under 20 Ω and within 10% of each other.</li><li>Ohms from each lead to bare metal on the shell. All over 100 kΩ.</li><li>All good, the shaft turns freely, and it had power and a call: the module failed.</li></ol>${srcs(["sg","nid","ln","cm","act"])}</div>
 <div class="group eaTxt"><h3>Replacing it</h3><ul><li>The factory motor or module holds the unit's program. Order it by the unit's model number.</li><li>Many X13 modules aren't sold alone, so you replace the whole motor.</li><li><b>Aftermarket motors</b> made to replace X13 types are sold too. They don't know your unit, so set the speed for each call, then measure static and airflow against the blower table.</li><li>Find out what killed the old one first: water, high static or a loose plug will kill the next one too.</li></ul>${srcs(["act","ez","cm","bg2"])}</div></div>
 <div class="group eaTxt" style="margin-top:12px" id="eaCard"><div class="btns" style="justify-content:space-between;align-items:center"><h3 style="font-size:18px">Field card</h3><button class="btn blue" id="eaPr">Print it (one page)</button></div>${card("h3").replace("eaFlowX","eaFlow")}${srcs(["uh","act","sg","nid","bg","cm","ast2"])}</div>`;
 let pr=$("eaPrint");if(!pr){pr=document.createElement("div");pr.id="eaPrint";document.body.appendChild(pr)}pr.innerHTML=`<h1>ECM blower motor field card</h1>${card("h2")}<p>training.colvinj.com/ecm. General guide: the unit's own manual and wiring diagram win.</p>`;
 const f=()=>M.c==="myst"?M.myst:M.c;let half=null;
 const upd=()=>{const r=ES.wind(f(),M.a,M.b),g=M.b==="G",i=PAIRS.findIndex(p=>p[0]===M.a&&p[1]===M.b);M.got[i]=r;const [n,u]=r==="OL"?["OL",g?"kΩ":"Ω"]:r.split(" "),bad=g?r!=="OL":r==="OL";
  $("eaB").innerHTML=EA.bench({p:"eaB",a:half||M.a,b:half?null:M.b,read:half?"--":n,unit:half?"":u,bad:!half&&bad});press(el,"cond",M.c);press(el,"pair",half?-1:i);
  const ph=[0,1,2].map(k=>parseFloat(M.got[k])),all=ph.every(x=>x>0),off=all&&(Math.max(...ph)-Math.min(...ph))/Math.max(...ph)>.1;
  $("eaVd").innerHTML=half?`<p class="note">Now tap the second point.</p>`:`<p class="lsRes ${bad||!g&&off?"no":"ok"}"><b>${M.a} to ${g?"shell":M.b}: ${r==="OL"?"OL (open)":r}.</b> ${g?(bad?"Under 100 kΩ to the shell. The motor is bad.":"Nothing leaking to the shell. Good."):bad?"No path through the winding. The motor is bad.":all?(off?"The three readings are more than 10% apart, so a winding is damaged.":"All three match within 10%. Good."):"Low, as it should be. Now see if the other two match it."}</p>`;
  $("eaMt").innerHTML=`<tr><th>Leads</th><th>Reading</th></tr>`+PAIRS.map((p,k)=>`<tr><td>${p[0]} to ${p[1]==="G"?"shell":p[1]}</td><td>${M.got[k]||"not taken"}</td></tr>`).join("");$("eaMy").hidden=M.c!=="myst"};
 const set=c=>{M.c=c;M.got={};M.a="1";M.b="2";half=null;if(c==="myst"){const k=Object.keys(COND).filter(x=>x!==M.myst);M.myst=k[Math.floor(Math.random()*k.length)];$("eaMr").innerHTML="";$("eaMp").value=""}upd()};
 el.addEventListener("click",e=>{const p=e.target.closest("[data-pin]"),b=e.target.closest("button");
  if(p){const t=p.dataset.pin;if(!half){half=t;upd();return}if(t===half)return;const o=[half,t].sort((x,y)=>x==="G"?1:y==="G"?-1:x-y);half=null;M.a=o[0];M.b=o[1];upd();return}
  if(!b)return;if(b.dataset.cond)set(b.dataset.cond);else if(b.dataset.pair){half=null;[M.a,M.b]=PAIRS[+b.dataset.pair];upd()}else if(b.id==="eaMn")set("myst");else if(b.id==="eaPr")window.print();
  else if(b.id==="eaMc"){const v=$("eaMp").value,n=Object.keys(M.got).length,r=$("eaMr");r.innerHTML=!v?`<p class="note">Pick a verdict first.</p>`:n<6?`<p class="lsRes"><b>Finish the test.</b> You have ${n} of 6 readings.</p>`:v===M.myst?`<p class="lsRes ok"><b>Right.</b> ${{good:"Low, matching, and nothing to the shell. If it had power and a call, the module failed.",winding:"A good motor reads over 100 kΩ to the shell on every lead.",open:"Two of the pairs read open, and both use lead 3. That's the broken one.",unequal:"Both pairs that use lead 3 read low, so that winding has shorted turns. No open and no leak, but still a bad motor."}[v]}</p>`:`<p class="lsRes no"><b>Not that.</b> Look at the table again: which pairs are different, and what do the shell readings say?</p>`}});
 upd()}

/* a link can open one tab: /ecm/#plugs. The page shell opens whichever tab was saved last */
const TABS=[{id:"run",label:"Run it",mount:mountRun},{id:"how",label:"Inside",mount:mountHow},{id:"plugs",label:"Plugs",mount:mountPlugs},{id:"fix",label:"Calls",mount:mountCalls},{id:"test",label:"Bench",mount:mountBench}];
if(TABS.some(t=>t.id===location.hash.slice(1)))try{localStorage.setItem("ls-ecm-tool",JSON.stringify({tab:location.hash.slice(1)}))}catch(e){}
window.LESSON={id:"ecm-tool",sec:"Motors",secHref:"/motors/",title:"ECM blower motors",
 lead:"Run a blower with three different motors, see inside an ECM, put a meter on its plugs, and find the fault on eight service calls.",
 tabs:TABS};
window.__ecm={R,H,P,T,M,CASES,SCORE};
})();
