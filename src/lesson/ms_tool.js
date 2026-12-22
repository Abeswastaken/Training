/* ============ Mini-split page: Run it, Look inside, Service calls, Error codes ============
 Model: ms.js. Drawings: ms_art.js (system, head, board), ms_look.js (close-ups for each check). */
(()=>{
const $=id=>document.getElementById(id),f0=K.f0,f1=K.f1;
const SRC={
 hs:["HVAC School: mini-splits for new techs (flares, wiring, pull the whole charge and weigh it in)","https://hvacrschool.com/mini-splits-for-new-hvac-techs"],
 el:["HVAC School: mini-splits (the small line is an expansion line in cooling)","https://www.hvacrschool.com/mini-splits"],
 dl:["HVAC School: ductless start-up steps (leaving air temperatures)","https://hvacrschool.com/wp-content/uploads/2017/09/Ductless-Steps.pdf"],
 ac:["AC Service Tech: checking the charge of a mini-split (one port, test mode, superheat)","https://www.acservicetech.com/post/checking-the-charge-of-a-mini-split-unit"],
 pn:["PNNL: refrigerant lines, both insulated on a ductless unit","https://basc.pnnl.gov/diy-guides/look-refrigerant-line-set-insulation-air-conditioners-or-heat-pumps-and-replace-if"],
 mi:["Mitsubishi Electric MUZ-FE service manual (test run, bus voltage, valve and compressor resistances)","https://resource.gemaire.com/is/content/Watscocom/Gemaire/mitsubishi_muz-fe09na-1_article_1369225212385_en_sm.pdf?fmt=pdf"],
 le:["Lennox mini-split service manual (terminal voltages, sensors, reversing valve)","https://www.lennox.com/dA/69c0ad2d5a/100042.pdf"],
 ev:["Airstage (Fujitsu): how the EEV works and how to test it","https://assist.generalairstage.com.au/support/solutions/articles/6000264046-electronic-expansion-valve-eev-explanation-and-testing"],
 fm:["Airstage (Fujitsu): DC fan motor wires and voltages","https://assist.generalairstage.com.au/support/solutions/articles/6000264045-dc-brushless-fan-motor-explanation"],
 ip:["Airstage (Fujitsu): power module diode test","https://assist.generalairstage.com.au/support/solutions/articles/6000276917-intelligent-power-module-ipm-testing"],
 da:["Daikin service manual: wait 10 minutes and check the capacitors for under 50 V DC","https://www.manualslib.com/manual/2480926/Daikin-Ftxf-C.html?page=19"],
 nc:["ACHR News: non-condensable gas and standing pressure","https://www.achrnews.com/articles/120122-what-to-do-if-you-have-a-noncondensable-gas-in-your-condenser"],
 ma:["MassCEC heat pump lab toolkit (500 microns, charge by weight)","https://www.masscec.com/sites/default/files/documents/masscec_universal_heat_pump_equipment_agnostic_lab_toolkit.pdf"],
 em:["The Engineering Mindset: heat pumps explained (reversing valve)","https://theengineeringmindset.com/heat-pumps-explained/"],
 ee:["The Engineering Mindset: how electronic expansion valves work","https://theengineeringmindset.com/how-electronic-expansion-valves-work/"],
 xd:["Daikin 2MXM/2MXT installation manual: wiring error check","https://daikincomfort.com/docs/default-source/multi-zone-daikin-aurora-mxt-(2-zones)/im-im_234mxm_2mxt_2mxth.pdf"],
 xf:["Airstage (Fujitsu): multi-split wiring correction check","https://assist.generalairstage.com.au/support/solutions/articles/6000285861-multi-split-wiring-correction-check"],
 mr:["MRCOOL: error code P1 and terminal block voltages","https://support.mrcool.com/hc/en-us/articles/30875557653908-Troubleshooting-P1-or-PC-01-Error-Code-on-MRCOOL-Mini-Split-Systems"]};
const srcs=keys=>`<details><summary>Sources</summary><ul class="lsSrc">${keys.map(k=>`<li><a href="${SRC[k][1]}" target="_blank" rel="noopener">${SRC[k][0]}</a></li>`).join("")}</ul></details>`;
if(!$("msCss")){const st=document.createElement("style");st.id="msCss";st.textContent=`.msRem{background:linear-gradient(100deg,#fff,#e6eaec 70%,#c9d0d4);border:1px solid #8e979c;border-radius:16px;padding:12px;box-shadow:0 5px 10px rgba(0,0,0,.25),inset 0 1px 0 #fff;display:grid;gap:10px;max-width:330px;width:100%;margin:0 auto;box-sizing:border-box}
.msLcd{background:linear-gradient(#cfe0d2,#a9c2ad);border:2px solid #59636a;border-radius:7px;color:#1f2a22;padding:7px 11px;display:grid;grid-template-columns:auto 1fr;align-items:center;gap:0 12px;min-height:84px}.msLcd b{font:500 42px/1 var(--mono,monospace);grid-row:1/4}.msLcd span{font:600 13px/1.35 var(--mono,monospace);text-align:right}.msLcd .t{font-weight:700}
.msKeys{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.msKeys button{font:600 14px var(--display);letter-spacing:.05em;text-transform:uppercase;min-height:44px;border-radius:9px;border:1px solid #8e979c;background:linear-gradient(#fdfdfd,#d5dbde);color:#22272a;cursor:pointer;box-shadow:0 2px 0 #8e979c}.msKeys button:active{transform:translateY(2px);box-shadow:none}.msKeys button[aria-pressed="true"]{background:linear-gradient(#ffe08a,#f0b93a)}.msKeys .pw{background:linear-gradient(#e2614a,#b8321d);color:#fff;border-color:#7a2010;box-shadow:0 2px 0 #7a2010}
.msCalls{display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}.msCalls>*{min-width:0}.msView{position:sticky;top:56px;z-index:3}
@media(min-width:900px){.msCalls{grid-template-columns:minmax(0,1.45fr) minmax(320px,1fr);grid-template-areas:"say side" "view side";grid-template-rows:auto 1fr;align-items:start}.msCalls .a{grid-area:say}.msCalls .v{grid-area:view}.msCalls .s{grid-area:side}}
.msR4{grid-template-columns:repeat(2,minmax(0,1fr))}@media(min-width:700px){.msR4{grid-template-columns:repeat(4,minmax(0,1fr))}}
.msTbl .btn{white-space:nowrap}.msTbl td:last-child{text-align:right}@media(max-width:620px){.msTbl tr{display:grid;grid-template-columns:46px 1fr;padding:8px 0;border-bottom:1px solid var(--panel-edge)}.msTbl tr:first-child{display:none}.msTbl td{border:0;padding:2px 4px}.msTbl td:nth-child(2){font-weight:700}.msTbl td:nth-child(n+3){grid-column:2;text-align:left}.msTbl td:empty{display:none}}
.msClock{font:700 17px var(--display);letter-spacing:.05em;color:var(--ink);white-space:nowrap}.msRow{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}.msRow select{flex:1 1 200px}
.msCap{margin:0;padding:8px 10px;font-size:14px;line-height:1.45;color:var(--ink);background:var(--panel);border:1px solid var(--panel-edge);border-top:0;border-radius:0 0 8px 8px}.msView .lsBox{border-radius:8px 8px 0 0}`;document.head.appendChild(st)}
const press=(el,k,cur)=>el.querySelectorAll(`[data-${k}]`).forEach(b=>b.setAttribute("aria-pressed",b.dataset[k]===String(cur)));
const btns=(k,list,cur)=>`<div class="btns">${list.map(([v,t])=>`<button class="btn" data-${k}="${v}" aria-pressed="${String(v)===String(cur)}">${t}</button>`).join("")}</div>`;
const opt=(list,v)=>list.map(([k,l])=>`<option value="${k}"${String(k)===String(v)?" selected":""}>${l}</option>`).join("");
const faultOpts=(v,none)=>`<option value="none"${v==="none"?" selected":""}>${none}</option>`+MS.FG.map(([g,l])=>`<optgroup label="${g}">${opt(l,v)}</optgroup>`).join("");
/* a drawing that is rebuilt while it runs: a press and its release can land on two different copies of a part, so match them by name */
const taps=(svg,fn)=>{let k=null,at=0;svg.addEventListener("pointerdown",e=>{const p=e.target.closest(".part");k=p&&p.dataset.p;at=[e.clientX,e.clientY]});
 window.addEventListener("pointerup",e=>{if(k&&Math.hypot(e.clientX-at[0],e.clientY-at[1])<12)fn(k);k=null});window.addEventListener("pointercancel",()=>{k=null})};
const paint=(svg,html)=>{svg.style.setProperty("--ph",`-${(performance.now()/1000).toFixed(2)}s`);svg.innerHTML=html};

/* ---------- charge: factory charge for one head and 25 ft, more for each extra head, plus 0.2 oz per extra foot ---------- */
const BASEOZ=40,PEROZ=0.2,PRELEN=25;
const reqOz=S=>BASEOZ+12*(S.heads-1)+PEROZ*Math.max(0,S.len-PRELEN)*S.heads;
const haveOz=S=>BASEOZ+12*(S.heads-1)+S.add;
const fMul=f=>f==="low"?0.7:f==="over"?1.25:1;
const setCharge=S=>{S.charge=fMul(S.fault)*haveOz(S)/reqOz(S)};
const fresh=o=>{const S=MS.init(o);S.len=o.len??25;S.add=o.add??0;S.fault=o.fault||"none";setCharge(S);S.hist=[];S.lastH=-1e9;S.zp=[true,true,true,true];return S};
/* air leaving a head: sensible heat over the airflow (about 360 CFM on high) */
const supply=MSK.supply;
const sat=(S,P)=>RF.Tsat(S.ref,P,"Pd");
const cap1=s=>s[0].toUpperCase()+s.slice(1);
const MODE=S=>S.code?"Stopped: "+S.code:S.defrost?"Defrost":S.Hz>0?cap1((S.test>0?"test run, ":"")+(MS.isHeat(S)?"heating":"cooling")):S.on.some((o,i)=>o&&i<S.heads)?"Starting":[...Array(S.heads)].some((_,i)=>MS.zoneOn(S,i))?"Satisfied":"Off";
function readsOf(S,R){const X=MS.sense(S,R),cool=!MS.isHeat(S),dfr=!!S.defrost,run=S.Hz>0&&!R.off,cap=R.off||dfr?0:cool?R.Q:R.Q+R.W,cmd=MS.eevCmd(S,R),P=X.port-14.7;
 return [["State",MODE(S),!!S.code],["Compressor",run?f0(S.Hz)+" Hz":"off"],["EEV steps, 0 to 480",run?f0(cmd):"shut",run&&cmd>=470],["Power",f0(R.watts)+" W"],
  [S.mode==="heat"?"Heating output":"Cooling output",run&&!dfr?f0(cap/100)*100+" Btu/h":"0 Btu/h"],[S.mode==="heat"?"COP":"EER",run&&!dfr?(S.mode==="heat"?K.f2(cap/3.412/R.watts):f1(cap/R.watts)):"--"],
  ["Gas port",f0(P)+" psig = "+f0(sat(S,X.port))+"°F"],["Superheat",cool&&run&&!dfr?f0(R.sh)+"°F":"--",cool&&run&&!dfr&&(R.sh>20||R.sh<2)],
  ["Air out of the head",f0(supply(S,R,ZN))+"°F"],["Discharge pipe",f0(X.dis)+"°F",X.dis>220],
  ["Indoor coil sensor",X.coilH[ZN]==null?"OPEN":f0(X.coilH[ZN])+"°F",X.coilH[ZN]==null],["Outdoor coil sensor",f0(X.coilOut)+"°F"]]}
const record=S=>{if(S.t-S.lastH>=30){S.lastH=S.t;S.hist.push({t:S.t/60,tin:[...S.tin],sp:[...S.sp],hz:S.Hz});if(S.hist.length>240)S.hist.shift()}};
const stepN=(S,secs)=>{let R=S.R;const dt=secs>60?5:secs>10?2:Math.min(1,secs);for(let t=0;t<secs-1e-9;t+=dt){R=MS.step(S,Math.min(dt,secs-t));record(S)}return R||MS.solve(S)};

/* a phone drops the empty left side of the room, so the words in the drawing stay readable */
const crop=n=>n===1?"250 0 650 520":n===2?"140 0 760 520":"212 0 688 520";

/* ---------- Run it ---------- */
let SIM,SPD=60,timer=null,lastScene=0,ZN=0;
const PREF={mode:"cool",tout:95,heads:1,sp:74,tin:80,fan:"auto",hyper:false,ref:"R-410A",fault:"none",len:25,add:0,therm:false,rh:85};
try{Object.assign(PREF,JSON.parse(localStorage.getItem("ms-tool")||"{}"))}catch(e){}
const savePref=()=>{try{localStorage.setItem("ms-tool",JSON.stringify(PREF))}catch(e){}};
/* [what is wrong, what to watch] */
const FW={none:["Nothing is broken.","Watch the speed: it runs hard while the room is far off, then slows down and holds."],
 low:["30% of the charge is missing.","The board opens the EEV all the way and superheat still climbs. After a while it stops on P2."],
 leak:["The charge is leaking out, slowly.","It starts out fine. Superheat creeps up and the EEV opens further as the charge drops."],
 over:["25% too much refrigerant.","The extra liquid backs up in the outdoor coil: more head pressure and more watts for the same cooling."],
 air:["Nobody pulled a vacuum, so there is air in it.","Air can't condense. It sits in the outdoor coil and pushes the head pressure and the watts up."],
 valve:["The small service valve is barely open.","It pinches the flow: superheat climbs with the EEV wide open."],
 kink:["The small line is bent flat.","Same signs as a valve that isn't open: high superheat, EEV wide open."],
 eevC:["The EEV is stuck nearly shut.","The board asks for 480 steps, nothing moves, and the coil starves."],
 eevO:["The EEV is stuck open.","Liquid floods the coil. Superheat drops to zero and liquid reaches the compressor."],
 rv:["The reversing valve is stuck in the cooling position.","Cooling looks normal. Switch to heat and it blows cold, then stops on E8."],
 dirtyIn:["The filter and blower wheel are packed with dust.","Cooling: suction drops until the coil ices. Heating: head pressure climbs instead."],
 dirtyOut:["The outdoor coil is matted with fluff.","Head pressure and watts climb. On a very hot day it stops on P1."],
 ofan:["The outdoor fan doesn't turn.","It stops within seconds with a fan code."],
 thermRoom:["The room sensor reads 6°F low.","In cooling the board thinks it's done early and the room stays warm."],
 thermCoil:["The indoor coil sensor is open.","The board won't run without it and shows E2."],
 comm:["The signal wire between the units is open.","The head has power, but the outdoor unit never starts. E5."],
 cross:["The lines and the cable for zones A and B go to different heads.","You need 2 or more heads for this one. Turn one zone off and see which head gets cold."],
 ipm:["The power module that drives the compressor is shorted.","The compressor never starts and it stops on P3."],
 comp:["A compressor winding is grounded.","The compressor never starts and it stops on P3."],
 drain:["The drain is plugged.","The pan fills while it cools. After half an hour or so the float switch stops it on E6."]};
function trend(S){const h=S.hist;if(h.length<3)return `<p class="note">Fills in as it runs.</p>`;const t0=h[0].t,t1=Math.max(h[h.length-1].t,t0+10),span=t1-t0,st=span>100?30:span>40?20:span>20?10:5,xt=[];for(let v=Math.ceil(t0/st)*st;v<=t1;v+=st)xt.push(v);
 const all=h.flatMap(p=>[p.tin[ZN],p.sp[ZN]]),lo=Math.floor((Math.min(...all)-1)/5)*5,hi=Math.ceil((Math.max(...all)+1)/5)*5,yt=[];for(let v=lo;v<=hi;v+=5)yt.push(v);const mx=S.hyper?130:100,last=h[h.length-1];
 const C=(lab,o)=>`<svg viewBox="0 0 440 196" class="lsHist" role="img" aria-label="${lab}">`+K.chart({x:44,y:28,w:382,h:118,X:[t0,t1],xt,xl:"minutes",...o})+`</svg>`;
 return C("Room temperature over time",{Y:[lo,hi],yt,yf:v=>v+"°",title:"ROOM"+(S.heads>1?", ZONE "+MS.ZN[ZN]:"")+": "+f1(last.tin[ZN])+"°F",series:[{pts:h.map(p=>[p.t,p.sp[ZN]]),c:"var(--muted)",w:2,dash:"6 5"},{pts:h.map(p=>[p.t,p.tin[ZN]]),c:"#3f83dc"}]})+C("Compressor speed over time",{Y:[0,mx],yt:[0,mx/2,mx],yf:f0,title:"COMPRESSOR: "+f0(last.hz)+" HZ",series:[{pts:h.map(p=>[p.t,p.hz]),c:"#d9722e"}]})}
function whyNote(S,R){const err=MS.isHeat(S)||S.mode==="heat"?S.sp[ZN]-S.tin[ZN]:S.tin[ZN]-S.sp[ZN],heat=S.mode==="heat";
 if(S.code)return ["c"+S.code,`<b>${S.code}: ${MS.CODES[S.code]}.</b> The board stopped the compressor. Some codes clear and try again after a few minutes, others stay until it's fixed.`];
 if(S.defrost)return ["df","<b>Defrost.</b> The reversing valve went back to cooling, both fans stopped, and hot gas melts the frost off the outdoor coil. A few minutes and it goes back to heating."];
 if(R.off)return S.on.some((o,i)=>o&&i<S.heads)?["st","<b>Starting.</b>"]:[...Array(S.heads)].some((_,i)=>MS.zoneOn(S,i))?["sa","<b>Satisfied.</b> Even its slowest speed is more than the room needs, so it stopped. Most of the time it slows down instead."]:["of","<b>Off at the remote.</b> The boards still have line voltage and the capacitors are still charged."];
 const cmd=MS.eevCmd(S,R);
 if(R.steps>=470&&R.sh>15&&S.fault!=="eevO")return ["hs",`<b>Starved.</b> The EEV is wide open and superheat is still ${f0(R.sh)}°F. Not enough refrigerant is getting to the coil: short charge, or something is pinching the flow.`];
 if(S.fault==="eevC")return ["ec",`<b>Starved.</b> The board asks for ${f0(cmd)} steps and superheat is ${f0(R.sh)}°F. The valve isn't following.`];
 if(!heat&&R.sh<2)return ["fl","<b>Flooding.</b> Superheat is near zero, so liquid is getting back to the compressor. The valve isn't closing down."];
 if(S.test>0)return ["ts",`<b>Test run.</b> The compressor is held at ${MS.TEST} Hz and ignores the setpoint, so the readings settle. Give it at least 10 minutes, then read superheat.`];
 if(S.hold>0)return ["hd0","<b>Back to heating.</b> The compressor waits while the reversing valve shifts and the pressures even out."];
 if(S.run<180)return ["ss","<b>Soft start.</b> The board holds the speed down for the first few minutes, then lets it climb."];
 if(S.Hz>=(S.hyper?128:98))return ["mx",`<b>Flat out.</b> ${f0(S.Hz)} Hz is all it has. Your remote says ${S.sp[ZN]}°F and the room is at ${f0(S.tin[ZN])}°F.`];
 if(heat&&S.frost>.3)return ["fr","<b>Frost is building.</b> It fills the gaps between the outdoor coil's fins, less air gets through, and the coil runs colder. When it gets thick enough the board starts a defrost."];
 if(err>2.5)return ["pd",`<b>${heat?"Warming the room up":"Pulling the room down"}.</b> It's far from the setpoint, so the compressor runs fast.`];
 return ["hd",`<b>Holding.</b> It's close to the setpoint, so the board trims the speed (now about ${f0(S.Hz/5)*5} Hz) instead of shutting off. The EEV follows the speed.`]}
function mountRun(el){
 el.innerHTML=`<div class="lsSee"><div><div class="lsBox"><svg id="msSvg" viewBox="0 0 900 520" role="img" aria-label="Mini-split: wall heads in the rooms, and the outdoor unit with its covers off"></svg></div>
  <p class="lsSay" id="msWhy" aria-live="polite" style="margin-top:8px"></p><div class="lsPane" style="margin-top:8px"><div class="reads lsReads msR4" id="msR"></div></div><div class="lsPane" style="margin-top:8px"><div class="lsTwo" style="margin:0" id="msTr"></div></div></div>
 <div class="lsSide"><div class="group"><h3 id="msRemT">Remote</h3><div id="msZones" hidden></div><div class="msRem" role="group" aria-label="Remote control"><div class="msLcd" id="msLcd" aria-live="polite"></div><div class="msKeys">
   <button class="pw" data-rk="pwr">On / off</button><button data-rk="up" aria-label="Warmer">▲</button><button data-rk="mode">Mode</button><button data-rk="fan">Fan</button><button data-rk="dn" aria-label="Cooler">▼</button><button data-rk="test" aria-pressed="false">Test run</button></div></div></div>
  <div class="group"><div class="row"><label for="msOut">Outdoor temperature</label><output id="msoOut"></output><input type="range" id="msOut" min="-15" max="115" step="1"></div><div class="row" id="msRhR" hidden><label for="msRh">Outdoor humidity</label><output id="msoRh"></output><input type="range" id="msRh" min="30" max="100" step="5"></div></div>
  <div class="group"><h3>Clock</h3><div class="btns" id="msSpd">${[[0,"Pause"],[1,"Real time"],[60,"×60"],[300,"×300"]].map(([v,l])=>`<button class="btn" data-spd="${v}" aria-pressed="${v===SPD}">${l}</button>`).join("")}<button class="btn" id="msReset">Start over</button></div></div>
  <div class="group"><h3>Break it</h3><select id="msF" aria-label="Fault">${faultOpts(PREF.fault,"Nothing broken")}</select><div id="msFw"></div></div></div></div>
 <div class="lsTwo"><div class="lsPane"><div class="group"><h3>The system</h3><label class="lsPick">Wall heads <select id="msHeads">${opt([[1,"1 head"],[2,"2 heads, 2 zones"],[3,"3 heads, 3 zones"],[4,"4 heads, 4 zones"]],PREF.heads)}</select></label>
   <label class="lsPick">Refrigerant <select id="msRef">${opt([["R-410A","R-410A"],["R-32","R-32"],["R-454B","R-454B"]],PREF.ref)}</select></label>
   <label class="lsChk"><input type="checkbox" id="msHyp"${PREF.hyper?" checked":""}> Cold-climate model (runs up to 130 Hz)</label><label class="lsChk"><input type="checkbox" id="msTh"${PREF.therm?" checked":""}> Show what the sensors read</label></div></div>
  <div class="lsPane"><div class="group"><h3>Line set and charge</h3><div class="row"><label for="msLen">Line set length</label><output id="msoLen"></output><input type="range" id="msLen" min="10" max="75" step="1"></div>
   <div class="row"><label for="msAdd">Refrigerant you weighed in</label><output id="msoAdd"></output><input type="range" id="msAdd" min="0" max="20" step="1"></div><p class="note" id="msChg"></p></div></div></div>
 <p class="note" style="margin-top:12px">A simple model of one 12,000 Btu/h unit, bigger with more heads. Codes, speeds and step counts are typical, not one brand's.</p>${srcs(["ac","hs","dl","mi","le","ev"])}`;
 let whyK="";
 const lcd=()=>{const S=SIM,on=MS.zoneOn(S,ZN);$("msLcd").innerHTML=`<b>${on?S.sp[ZN]+"°":"--"}</b><span class="t">${on?(S.mode==="heat"?"☀ HEAT":"❄ COOL"):"OFF"}</span><span>FAN ${S.fan.toUpperCase()}</span><span>${S.test>0?"TEST RUN":S.heads>1?"ZONE "+MS.ZN[ZN]:" "}</span>`;
  $("msRemT").textContent=S.heads>1?"Remote for zone "+MS.ZN[ZN]:"Remote";const z=$("msZones");z.hidden=S.heads<2;z.innerHTML=S.heads<2?"":btns("zn",[...Array(S.heads)].map((_,i)=>[i,"Zone "+MS.ZN[i]]),ZN);el.querySelector('[data-rk="test"]').setAttribute("aria-pressed",S.test>0)};
 const sync=()=>{const S=SIM;$("msOut").value=S.tout;$("msoOut").textContent=S.tout+"°F";$("msRhR").hidden=S.mode!=="heat";$("msRh").value=S.rh;$("msoRh").textContent=S.rh+"%";$("msLen").value=S.len;$("msoLen").textContent=S.len+" ft";$("msAdd").value=S.add;$("msoAdd").textContent=S.add+" oz";$("msF").value=S.fault;$("msHeads").value=S.heads;
  const need=PEROZ*Math.max(0,S.len-PRELEN)*S.heads,off=haveOz(S)-reqOz(S);$("msChg").innerHTML=`The factory charge covers ${PRELEN} ft per head. ${need?`This line set needs <b>${f1(need)} oz</b> more (${PEROZ} oz for each foot past ${PRELEN}${S.heads>1?", every head":""}).`:"This line set needs nothing added."} ${Math.abs(off)<.6?"You have it right.":off<0?`You are <b>${f1(-off)} oz short</b>.`:`You are <b>${f1(off)} oz over</b>.`}`;
  const w=FW[S.fault];$("msFw").innerHTML=`<p class="lsRes ${S.fault==="none"?"ok":"mid"}"><b>${w[0]}</b> ${w[1]}</p>`;lcd()};
 function draw(full){const S=SIM,R=S.R||MS.solve(S),now=Date.now();
  if(full||now-lastScene>900){lastScene=now;$("msSvg").setAttribute("viewBox",innerWidth<620?crop(S.heads):MS.VB);paint($("msSvg"),MS.scene(S,R,{therm:PREF.therm}));const T=$("msTr");T.innerHTML=trend(S);T.querySelectorAll("svg").forEach(K.legible)}
  $("msR").innerHTML=K.reads(readsOf(S,R));const [k,t]=whyNote(S,R);if(k!==whyK||full){whyK=k;$("msWhy").innerHTML=t}}
 const redo=()=>{savePref();SIM.R=MS.solve(SIM);sync();draw(true)};
 const restart=()=>{SIM=fresh(PREF);ZN=Math.min(ZN,SIM.heads-1);SIM.R=MS.solve(SIM);sync();draw(true)};
 const setMode=m=>{const S=SIM;PREF.mode=S.mode=m;S.I=0;S.defrost=0;S.clr=0;S.hold=0;S.cold=0;S.frost=0;S.ice=0;S.test=0;S.code=null;S.lock=0;if(m==="heat"&&PREF.tout>65)PREF.tout=S.tout=35;if(m==="cool"&&PREF.tout<70)PREF.tout=S.tout=95;PREF.sp=m==="heat"?70:74;S.sp=S.sp.map(()=>PREF.sp);PREF.tin=m==="heat"?62:80;S.tin=S.tin.map(()=>PREF.tin);S.hist=[];S.lastH=-1e9};
 const load=o=>{Object.assign(PREF,{mode:"cool",tout:95,heads:1,sp:74,tin:80,fan:"auto",len:25,add:0,fault:"none",rh:85},o);savePref();ZN=0;restart()};
 window.__msLoad=(o,spd)=>{load(o);SPD=spd||60;press(el,"spd",SPD)};
 el.addEventListener("input",e=>{const t=e.target,S=SIM;if(t.id==="msOut"){S.tout=PREF.tout=+t.value;redo()}if(t.id==="msRh"){S.rh=PREF.rh=+t.value;redo()}if(t.id==="msLen"||t.id==="msAdd"){S.len=PREF.len=+$("msLen").value;S.add=PREF.add=+$("msAdd").value;setCharge(S);redo()}});
 el.addEventListener("change",e=>{const t=e.target,S=SIM;
  if(t.id==="msHeads"){PREF.heads=S.heads=+t.value;ZN=Math.min(ZN,S.heads-1);S.on=S.on.map(()=>true);setCharge(S);redo()}
  if(t.id==="msRef"){PREF.ref=S.ref=t.value;redo()}if(t.id==="msHyp"){PREF.hyper=S.hyper=t.checked;redo()}if(t.id==="msTh"){PREF.therm=t.checked;redo()}
  if(t.id==="msF"){PREF.fault=S.fault=t.value;S.code=null;S.lock=0;S.shHi=0;S.pan=0;S.try=0;S.ice=0;setCharge(S);if(t.value==="cross"&&S.heads<2){PREF.heads=S.heads=2;S.on=S.on.map(()=>true);setCharge(S)}redo()}});
 el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const S=SIM,k=b.dataset.rk;
  if(b.dataset.spd!=null){SPD=+b.dataset.spd;press(el,"spd",SPD)}if(b.id==="msReset")restart();if(b.dataset.zn!=null){ZN=+b.dataset.zn;lcd();draw(true)}
  if(!k)return;const on=MS.zoneOn(S,ZN);
  if(k==="pwr"){S.zp[ZN]=!on;if(on)S.test=0;S.on[ZN]=!on}
  if((k==="up"||k==="dn")&&on){S.sp[ZN]=Math.max(60,Math.min(86,S.sp[ZN]+(k==="up"?1:-1)));if(ZN===0)PREF.sp=S.sp[0]}
  if(k==="mode"&&on)setMode(S.mode==="heat"?"cool":"heat");
  if(k==="fan"&&on){const L=["auto","high","med","low"];PREF.fan=S.fan=L[(L.indexOf(S.fan)+1)%4]}
  if(k==="test"&&on)S.test=S.test>0?0:1800;redo()});
 taps($("msSvg"),k=>{const m=/^(?:head|zone)(\d)$/.exec(k);if(m&&SIM.heads>1){ZN=+m[1];lcd();draw(true);return}IN.view=m?"head":"sys";IN.pick=null;window.__ls.showTab("in");if(IN.show)IN.show()});
 restart();if(timer)clearInterval(timer);timer=setInterval(()=>{if(!SPD||$("tab-sim").hidden)return;SIM.R=stepN(SIM,SPD*.25);if(SIM.test<=0&&$("msLcd").textContent.includes("TEST"))lcd();draw(false)},250)}

/* ---------- Look inside ---------- */
const IN={view:"sys",mode:"cool",Hz:60,pt:1,pick:null};
const PARTS={sys:[
  ["ocoil","Outdoor coil","Gives off the heat in cooling and picks it up in heating. Dirt chokes it in summer, frost in winter."],
  ["ofan","Outdoor fan","A DC motor with its own electronics. The board sets its speed and watches the pulses it sends back. Don't pull its plug with the power on."],
  ["comp","Compressor","A small rotary. The board feeds it three phases at whatever speed the rooms need, so it slows down instead of cycling."],
  ["accum","Accumulator","Catches liquid that comes back, so the compressor only takes in vapor."],
  ["rv","Reversing valve","Decides which coil gets the hot gas. On the manuals we checked its coil has power in heating and none in cooling. Look it up for yours."],
  ["eev","EEV","A stepper motor turns a needle in and out. The board moves it to hold superheat or a discharge temperature. It sits out here, not at the head."],
  ["liqpipe","Pipe into the EEV","Warm liquid in cooling. It's the only place you can clamp the liquid before the EEV, and there is no port on it."],
  ["smline","Small line","In cooling the refrigerant has already been through the EEV, so this line carries a cold mix of liquid and vapor. That is why both lines are insulated. In heating it brings warm liquid back."],
  ["gasline","Gas line","Cool vapor going back to the compressor in cooling, hot gas going to the head in heating."],
  ["valves","Service valves","The charge ships shut in behind these. After the vacuum, open both all the way with a hex key. Most units have one port, on the gas valve."],
  ["board","Control board","Turns AC into DC, then into three phases for the compressor. It also runs the EEV, the fan and the reversing valve."],
  ["sink","Heat sink","Fins in the fan's air that cool the power module. If you change the board, clean the sink and use fresh heat sink paste."],
  ["term","Terminal block","Power comes in, power and signal go out to the head. Each number lands on the same number at the other end."],
  ["cable","Cable to the head","One unbroken cable, block to block. Splices and wire nuts cause communication codes."],
  ["coil","Indoor coil","Wraps around the blower wheel, so a head this thin still has a lot of coil."],["wheel","Blower wheel","A long, thin wheel. Its small blades pack with dust and the air drops off long before it looks blocked from outside."]],
 head:[
  ["shell","Front cover","Lifts up for the filters. The display or a lamp behind it shows the codes."],
  ["filter","Filters","Thin mesh screens. Wash them every few weeks in the season."],
  ["coil","Coil","Folded around the wheel. Air comes in the top and front, crosses the coil and goes out the bottom."],
  ["wheel","Blower wheel","Full width, on one motor. Dirt on the blades is the usual reason for weak air."],
  ["pan","Drain pans","One under each leg of the coil. They drain out the back through a hose that has to run downhill all the way."],
  ["troom","Room sensor","A bead in the air going in. The board steers the compressor speed by it."],
  ["tcoil","Coil sensor","In a pocket on the coil. It guards against ice in cooling and holds the fan back in heating until the coil is warm."],
  ["louver","Louver","Aims down in heating because warm air rises, and out along the ceiling in cooling because cold air falls."]],
 board:[
  ["tp0","1. AC in","240 V AC from the disconnect, through a fuse and a choke to the rectifier."],
  ["tp1","2. DC bus","The rectifier and the big capacitors make about 330 V DC. It stays there after you pull the disconnect. Wait 10 minutes, then measure: under 50 V DC before you touch anything."],
  ["tp2","3. To the compressor","Six switches chop the DC into pulses. The compressor's windings smooth them into three phases, and the pulse pattern sets the speed. A normal voltmeter reads nonsense here."]],
 eev:[["","Coil and magnet","Four coils pulse in turn and walk the magnet rotor around, one step at a time."],["","Needle","The rotor turns on a thread, so turning moves the needle up and down. No power, no movement: it stays where it was."],["","Seat","The opening between needle and seat is the metering device. Dirt here, or a rotor that won't turn, and the board loses control of the coil."]]};
const IVB={sys:MA.VB,head:MA.HVB,board:MA.BVB,eev:"0 0 720 420"},ISRC={sys:["el","pn","mi","le","hs","em"],head:["hs","dl"],board:["da","mi","ip"],eev:["ev","ee","mi"]};
function mountIn(el){
 el.innerHTML=`<div class="lsSee"><div><div class="drawing" style="padding:0"><div class="scroller lsBox"><svg id="miSvg" viewBox="${MA.VB}" role="img" aria-label="Inside the mini-split"></svg></div></div><div id="miI" aria-live="polite" style="margin-top:8px"></div></div>
 <div class="lsSide"><div class="group"><h3>Look at</h3>${btns("iv",[["sys","Whole system"],["head","Wall head"],["board","Inverter board"],["eev","EEV"]],IN.view)}</div>
 <div class="group"><h3>Running in</h3>${btns("im",[["cool","Cooling"],["heat","Heating"],["dfr","Defrost"],["off","Off"]],IN.mode)}<div class="row"><label for="miHz">Compressor speed</label><output id="mioHz"></output><input type="range" id="miHz" min="10" max="100" step="5" value="${IN.Hz}"></div></div>
 <div class="group"><h3>Parts</h3><div class="btns" id="miP"></div></div><div id="miS"></div></div></div>`;
 const svg=$("miSvg");let R0;
 const snap=()=>{const m=IN.mode,heat=m==="heat"||m==="dfr",o=MSK.at({mode:heat?"heat":"cool",tout:heat?35:95,tin:heat?69:76,sp:heat?70:74,Hz:m==="off"?0:IN.Hz,frost:m==="dfr"?.5:0,defrost:m==="dfr"?200:0});if(m==="off"){o.S.on=o.S.on.map(()=>false);o.R=MS.solve(o.S)}return o};
 const card=()=>{const L=PARTS[IN.view],p=L.find((x,i)=>(x[0]||String(i))===IN.pick);svg.querySelectorAll(".part").forEach(x=>x.classList.toggle("on",!!p&&x.dataset.p===IN.pick));press(el,"ip",IN.pick);
  $("miI").innerHTML=p?`<p class="lsSay"><b>${p[1]}.</b> ${p[2]}</p>`:`<p class="lsSay">${{sys:"Tap a part. Then switch between cooling and heating and watch which pipes change.",head:"The head cut in half, seen from the end. Tap a part.",board:"Tap 1, 2 and 3 to move the meter and the scope along the board.",eev:"Change the compressor speed and watch the needle follow."}[IN.view]}</p>`};
 const draw=()=>{const {S,R}=R0=snap(),v=IN.view,run=IN.mode!=="off";const sm=innerWidth<620;svg.setAttribute("viewBox",sm&&v==="head"?"118 0 440 420":IVB[v]);
  paint(svg,v==="sys"?MA.sys(S,R,{}):v==="head"?MA.headScene({labels:!sm,heat:R.heat,off:!run||!!S.defrost,sp:S.sp[0],ret:S.tin[0],supply:supply(S,R,0),spin:run&&!S.defrost?.7:0,air:1}):v==="board"?MA.board({pt:IN.pt,hz:IN.Hz,on:run,v:run?330:330})
   :ML.wrap("bench",`<g transform="translate(250 216) scale(1.05)">${RA.eev({steps:run?R.steps:0,tl:150})}</g>`+K.lbl(94,156,R.heat?"FROM THE HEAD":"FROM THE",{size:15,fill:ML.dk})+K.lbl(94,174,R.heat?"":"OUTDOOR COIL",{size:15,fill:ML.dk})+ML.card(420,96,270,210)+ML.l(440,130,run?f0(R.steps)+" OF 480 STEPS":"SHUT",{size:23})+(run?[["Compressor",f0(IN.Hz)+" Hz"],["Before the valve",f0(R.liqT)+"°F liquid"],["After the valve",f0(R.Te)+"°F mix"],["Flow",f1(R.mdot)+" lb/min"]]:[["Compressor","off"]]).map(([a,b],i)=>ML.t(440,170+i*34,a)+K.lbl(672,170+i*34,b,{a:"end",size:18,fill:ML.dk})).join("")));
  $("mioHz").textContent=run?IN.Hz+" Hz":"off";$("miHz").disabled=!run;$("miP").innerHTML=PARTS[v].map((p,i)=>`<button class="btn" data-ip="${p[0]||i}">${p[1]}</button>`).join("");$("miS").innerHTML=srcs(ISRC[v]);press(el,"iv",v);press(el,"im",IN.mode);card()};
 const pick=k=>{IN.pick=IN.pick===k?null:k;if(/^tp\d$/.test(k)){IN.pt=+k[2];IN.pick=k;draw();return}card()};
 IN.show=draw;taps(svg,k=>{if(PARTS[IN.view].some(p=>p[0]===k))pick(k)});
 el.addEventListener("input",e=>{if(e.target.id==="miHz"){IN.Hz=+e.target.value;draw()}});
 el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.iv){IN.view=b.dataset.iv;IN.pick=IN.view==="board"?"tp"+IN.pt:null;draw()}if(b.dataset.im){IN.mode=b.dataset.im;draw()}if(b.dataset.ip)pick(b.dataset.ip)});
 draw()}

/* ---------- Service calls ----------
 A call is a fault, the conditions, and what the customer says. Nothing is measured until you choose to measure it, and every check costs time. */
const CALLS=[
 {f:"low",o:{tout:95},say:"Bedroom unit, four years old. It runs nonstop on hot afternoons and the room still climbs to 79°F. It kept up fine last summer."},
 {f:"dirtyIn",o:{tout:92},say:"Hardly any air comes out of the living room head, and this morning it dripped on the floor."},
 {f:"comm",o:{tout:88},say:"A handyman put it in yesterday. The head lights up, beeps and shows a code. The outdoor unit has never started."},
 {f:"over",o:{tout:95},say:"Another company serviced it last month. Since then the electric bill is up and the outdoor unit is louder."},
 {f:"thermRoom",o:{tout:94,tin:78,mins:120},say:"The living room is warm, but the unit loafs along as if the room were already at 74."},
 {f:"drain",o:{tout:90,sp:72,tin:78,mins:140},say:"Water ran down the wall under the head. Some time after that it shut itself off."},
 {f:"kink",o:{tout:93},say:"New last week, with the lines run behind the built-in cabinets. It runs all the time and never gets the room down."},
 {f:"none",o:{mode:"heat",tout:33,rh:93,sp:70,tin:67,mins:200},until:S=>S.defrost>100&&S.frost>0,say:"Cold, damp morning. Every hour or so the outdoor fan stops, steam pours off the unit and the heat quits for a few minutes. They think it's on fire."},
 {f:"dirtyOut",o:{tout:108,mins:60},say:"It quits in the late afternoon, sits for a few minutes and starts again. Mornings are fine."},
 {f:"cross",o:{heads:2,tout:92,tin:78,spz:[74,86]},say:"New two-room system. Turn on the bedroom, zone A, and the office gets cold instead."},
 {f:"thermCoil",o:{mode:"heat",tout:35,sp:70,tin:62},say:"No heat. The head shows a code and the outdoor unit never starts."},
 {f:"leak",start:.78,o:{tout:98},say:"It worked great in May. Every week since then it has been a little weaker."},
 {f:"eevC",o:{tout:92},say:"It cools for a few minutes after they switch it on, then hardly at all. After a while there's a code."},
 {f:"air",o:{tout:95},say:"Installed this spring. It cools, but the neighbor has the same unit and pays a lot less to run it."},
 {f:"rv",o:{mode:"heat",tout:38,sp:70,tin:64,mins:20},say:"First cold day of the year. It's set to heat and it blows cold air."},
 {f:"valve",o:{tout:95},say:"Put in on a Friday afternoon by a crew in a hurry. It has never cooled right."},
 {f:"ofan",o:{tout:90,mins:3},say:"It starts, runs less than half a minute and stops. A few minutes later it tries again."},
 {f:"dirtyIn",o:{mode:"heat",tout:58,sp:80,tin:70,mins:60},say:"Heat mode, and they like it at 80. It warms up, stops for a few minutes, then starts again, over and over."},
 {f:"ipm",o:{tout:88},say:"There was lightning last night. Today the head blows room air and the outdoor unit won't start."},
 {f:"none",o:{tout:84,sp:74,tin:75,mins:120},say:"New system. It never shuts off, and the old one used to cycle. The owner is sure something is wrong."},
 {f:"eevO",o:{tout:90},say:"The room gets there, but the bill is up and the outdoor unit sounds rough, as if something is slapping inside."},
 {f:"comp",o:{tout:88},say:"The outdoor unit hummed and tripped the breaker. They reset it. Now there's a code and no cooling."}];
/* faults where it won't run long enough to take a running reading */
const DEAD=["thermCoil","comm","ipm","comp","drain","ofan"];
const callSim=c=>{const o={mode:"cool",sp:74,tin:80,heads:1,...c.o},S=fresh({...o,fault:c.f});if(c.start)S.charge=c.start;if(o.spz)S.sp=S.sp.map((v,i)=>o.spz[i]??v);
 let snap=null;const codes=[];
 for(let t=0;t<(o.mins||45)*60;t+=2){const R=MS.step(S,2);if(S.code&&!codes.includes(S.code))codes.push(S.code);if(c.until&&c.until(S)){S.codes=codes;return S}
  if(S.Hz>15&&!S.code&&!S.defrost){const {R:_r,hist:_h,...rest}=S;snap=[JSON.parse(JSON.stringify(rest)),R]}}
 let out=S;if(DEAD.includes(c.f)){S.Hz=0;S.defrost=0;S.R=MS.solve(S)}else if(snap&&(S.code||S.Hz<1)){out=snap[0];out.R=snap[1]}out.codes=codes;out.dead=DEAD.includes(c.f);return out};
const lbOz=o=>Math.floor(o/16+1e-6)+" lb "+f0(o%16)+" oz";
/* what each check shows: v() draws it, t() says it. G = [S, R, X (sensors), fault] */
const headView=(S,R,o)=>MA.headScene({heat:R.heat,off:R.off||!!S.defrost,sp:S.sp[0],code:S.dead?S.codes[0]:null,ret:S.tin[0],supply:supply(S,R,0),air:R.off?0:R.fanA,...o});
const LOOK=[["At the head",[
 ["code","Read the code and the history",2],["air","Air temperature in and out",5],["filter","Lift the cover: filters and blower wheel",5],["icoil","Look at the coil",3],["drain","Pour a cup of water in the drain pan",5],["troom","Ohm the room sensor",10],["tcoil","Ohm the coil sensor",10]]],
 ["At the outdoor unit",[
 ["board","Step through the board's live values",5],["ocoil","Look at the coil and the fan",3],["flares","Soap all four flares",15],["stems","Caps off: hex key on both valve stems",5],["lines","Follow the lines and the cable end to end",10],["click","Power it up and listen to the EEV",5],["rv","Reversing valve: coil volts and pipe temperatures",10],["zone","Run one zone at a time",10]]],
 ["Gauge and scale",[
 ["gas","Gauge and clamp at the gas valve",10],["sub","Clamp the pipe into the EEV",10],["static","Shut it off for an hour, then read the gauge",60],["weigh","Recover the charge and weigh it",60]]],
 ["Meter",[
 ["volts","Volts and signal at the terminal block",5],["amps","Clamp amps on L1",3],["fanm","Outdoor fan motor plug",10],["uvw","Compressor windings, wires off",20],["ipm","Power module on the diode range",20]]]];
const MIN={},LAB={};LOOK.forEach(([,l])=>l.forEach(([k,t,m])=>{MIN[k]=m;LAB[k]=t}));
const DO={
 code:(S)=>[S.codes.length?`Stored: ${S.codes.map(k=>`<b>${k}</b>, ${MS.CODES[k].toLowerCase()}`).join("; ")}.`:"Nothing on the display and nothing stored.",()=>ML.code(S.codes,S.sp[0],!S.dead)],
 air:(S,R)=>{const i=0,a=S.tin[i],b=supply(S,R,i),on=!R.off&&!S.defrost&&Math.abs(b-a)>1;return [on?`${f0(a)}°F going in, ${f0(b)}°F coming out.${S.mode==="heat"?" In heating you want 110 to 130°F coming out.":" In cooling at a good speed you want 40 to 50°F coming out."}${S.fault==="dirtyIn"?" You can barely feel the air.":!R.heat&&S.Hz<25?" At this low speed the air comes out milder.":""}`:S.defrost?"The head's fan is stopped and the louver is shut.":`${f0(a)}°F in and ${f0(a)}°F out. Nothing is cooling or heating it.`,()=>ML.air(a,on?b:a,{run:on,heat:R.heat,sp:S.sp[i],code:S.dead?S.codes[0]:null})]},
 filter:(S,R)=>{const d=S.fault==="dirtyIn";return [d?"Both filters are matted, and the wheel's blades are packed with dust.":"A week or two of dust on the filters. The wheel is clean.",()=>headView(S,R,{dirt:d?.9:.12,wheel:d?1:0,ice:S.ice>.1?S.ice:0,off:true})]},
 icoil:(S,R)=>{const st=!R.heat&&!R.off&&R.sh>20,x=S.fault==="cross";return [S.defrost?"Lukewarm. The fan is off.":R.off?"Dry and at room temperature.":x?"Dry and at room temperature, although this zone is calling.":S.mode==="heat"&&!R.heat?"Cold and wet, in heat mode.":R.heat?"Warm all over.":S.ice>.15?"Frost over the front of the coil.":st?"The first few tubes are cold and wet. The rest is warm and dry.":"Cold and wet all over.",()=>headView(S,R,{ice:S.ice>.15?S.ice:0,off:R.off||x||!!S.defrost,col:st?(i,n)=>i<n*.3?REF.COL.mix:"#e4eaee":undefined})]},
 drain:(S,R)=>{const d=S.fault==="drain";return [d?"The water just sits there. The hose is plugged and the float switch is up.":"It runs straight out of the hose.",()=>headView(S,R,{water:d?1.05:.35,off:true})]},
 troom:(S)=>{const T=S.tin[0],o=MSK.ntc(T-(S.fault==="thermRoom"?6:0)),bad=S.fault==="thermRoom";return [`${f1(o/1000)} kΩ with ${f0(T)}°F air on it. The chart says ${f1(MSK.ntc(T)/1000)}. ${bad?"It tells the board the room is "+f0(T-6)+"°F.":"That's right."}`,()=>ML.ntc(T,o,{X:[50,90],Y:[5,20],lab:"room air",t:"ROOM SENSOR CHART"})]},
 tcoil:(S,R,X)=>{const bad=S.fault==="thermCoil",T=bad||X.coilH[0]==null?S.tin[0]:X.coilH[0];return [bad?"OL. The sensor is open, so the board can't see the coil.":`${f1(MSK.ntc(T)/1000)} kΩ with the coil at ${f0(T)}°F. That's on the chart.`,()=>ML.ntc(T,bad?null:MSK.ntc(T),{X:T>95?[60,140]:[0,100],Y:T>95?[0,20]:[0,80],lab:"coil",t:"COIL SENSOR CHART"})]},
 board:(S,R,X)=>{const run=!R.off,cmd=MS.eevCmd(S,R),rows=[["Mode now",S.dead?S.codes[0]:S.defrost?"defrost":S.mode==="heat"?"heating":"cooling",S.dead],["Compressor speed",run?f0(S.Hz)+" Hz":"0 Hz"],["EEV, asked for",run?f0(cmd)+" steps":"0 steps",run&&cmd>=470],["Discharge pipe",f0(X.dis)+"°F",X.dis>220],["Room sensor",f0(X.room[0])+"°F"],["Head coil sensor",X.coilH[0]==null?"open":f0(X.coilH[0])+"°F",X.coilH[0]==null],["Outdoor coil sensor",f0(X.coilOut)+"°F"],["Outdoor fan",S.fault==="ofan"?"0 rpm":!run||S.defrost?"off":"on",S.fault==="ofan"]];
  return [S.defrost?"It says defrost. The compressor runs, both fans are off, and the outdoor coil is warming up. The log shows one of these about every 50 minutes, 5 minutes long.":S.fault==="ofan"?"It calls for the outdoor fan, gets 0 rpm back, and stops again.":S.dead?"Everything is at rest. It won't start with this code on.":`${f0(S.Hz)} Hz, and it asks the EEV for ${f0(cmd)} of 480 steps.${S.Hz<20?" The room is holding within a degree of the setpoint.":""}`,()=>ML.board(rows,S.dead?S.codes[0]:S.defrost?"dF":f0(S.Hz))]},
 ocoil:(S,R)=>{const f=S.fault;return [S.defrost?"The fan is stopped on purpose. Frost is melting off the coil, and that is the steam.":f==="dirtyOut"?"The coil is matted with cottonwood fluff and grass clippings.":f==="ofan"?"The coil is clean. The fan doesn't move when the compressor starts.":S.dead?"The coil is clean. Nothing is running.":S.mode==="heat"?"The coil is clear and the fan is running.":"The coil is clean, the fan runs, and warm air comes off it.",()=>ML.odu(S,R,{dirtOut:f==="dirtyOut"?1:0,fanDead:f==="ofan",disp:" "})]},
 flares:(S)=>{const b=S.fault==="low"||S.fault==="leak";return [b?"Bubbles at the gas line flare behind the head, and an oily stain under it.":"No bubbles at any of the four.",()=>ML.flares(b?3:-1)]},
 stems:(S)=>{const v=S.fault==="valve";return [v?"The gas valve is all the way open. The small valve turns out another four turns.":"Both are all the way open.",()=>ML.stems(v?.12:1,1,S)]},
 lines:(S,R)=>S.fault==="cross"?["The lines on port A run to the office. The cable on A runs to the bedroom.",()=>[MS.VB,MS.scene(S,R,{})]]:[S.fault==="kink"?"Behind the cabinet the small line is bent flat, and it's frosted from there on.":S.fault==="comm"?"The lines are fine. The cable has a wire nut splice in the crawlspace.":"No sharp bends, no splices, and the insulation is whole on both lines.",()=>ML.lines(S.fault==="kink",S)],
 click:(S,R)=>{const bad=S.fault==="eevC"||S.fault==="eevO";return [bad?"No ticking, and nothing moves. The coil reads 45 Ω, so the coil is good. The valve body is stuck.":"It ticks for a few seconds while the board drives it shut, then again as it opens.",()=>ML.click(S.fault==="eevC"?45:S.fault==="eevO"?470:R.off?200:R.steps,!bad)]},
 rv:(S,R)=>{const h=S.mode==="heat",st=S.fault==="rv",T=R.off?null:R.heat?{dis:R.T2,i:R.T2-8,o:R.Te+4,s:R.Te+8}:{dis:R.T2,o:R.T2-8,i:R.Te+R.sh,s:R.Te+R.sh+2};if(!T)return ["The compressor isn't running, so the pipes are all the same temperature. Nothing to learn here yet.",()=>ML.rv({mode:S.mode},false,{dis:S.tout,o:S.tout,s:S.tout,i:S.tout})];
  return [S.defrost?"0 V on the coil: the board has it in cooling to melt the frost, and hot gas goes to the outdoor coil.":st?`231 V on the coil, so the board is calling for heat. But the hot gas still goes to the outdoor coil and the pipe to the head is ${f0(T.i)}°F. The slide never moved.`:h?"231 V on the coil and hot gas going to the head. That's the heating position.":"0 V on the coil and hot gas going to the outdoor coil. That's the cooling position.",()=>ML.rv({mode:S.defrost?"cool":S.mode},st,T)]},
 zone:(S,R)=>S.heads<2?["There is only one head here.",()=>[MS.VB,MS.scene(S,R,{closed:1})]]:[S.fault==="cross"?"Only zone A, the bedroom, is calling. The office head turns cold and the bedroom head stays warm.":"Each zone cools its own room.",()=>[MS.VB,MS.scene(S,R,{closed:1,therm:0})]],
 gas:(S,R)=>{if(R.off){const T=(S.tin[0]+S.tout)/2,P=MS.static(S,T);return [`It isn't running, so this is standing pressure: ${f0(P-14.7)} psig, about what the chart says for ${f0(T)}°F. That only tells you there is some refrigerant in it.`,()=>ML.still(S.ref,T,P,false)]}
  const h=R.heat,P=(h?R.Pd:R.Ps)-14.7,s=sat(S,P+14.7),l=R.Te+R.sh;return [S.defrost?`${f0(P)} psig and moving. Readings during defrost don't tell you anything about the charge.`:h?`${f0(P)} psig. In heating this port is on the hot gas side, so you're reading head pressure: ${f0(s)}°F saturated.`:`${f0(P)} psig is ${f0(s)}°F saturated${s<32?", below freezing":""}. The line is ${f0(l)}°F, so superheat is ${f0(R.sh)}°F.`,()=>ML.gas(S,R)]},
 sub:(S,R)=>{if(R.off||S.defrost)return ["Not steady, so there's nothing to compare.",()=>ML.odu(S,R,{disp:" "})];if(R.heat)return [`In heating this pipe brings liquid back from the head. It's ${f0(R.Tc-R.sc)}°F.`,()=>ML.odu(S,R,{disp:" "},G=>ML.ring(...G(344,205))+ML.therm(300,330,...G(344,205),f0(R.Tc-R.sc)+"°F","into the EEV"))];
  return [`${f0(R.Tc)}°F in the middle of the coil, ${f0(R.liqT)}°F going into the EEV: about ${f0(R.sc)}°F of subcooling. An estimate, because there's no port here to read the pressure.`,()=>ML.odu(S,R,{disp:" "},G=>ML.ring(...G(203,142),15)+ML.therm(212,60,...G(203,142),f0(R.Tc)+"°F","mid-coil")+ML.ring(...G(344,214),15)+ML.therm(400,340,...G(344,214),f0(R.liqT)+"°F","into the EEV"))]},
 static:(S)=>{const T=S.tout,P=MS.static(S,T),a=S.fault==="air";return [`After an hour off everything is ${f0(T)}°F. The chart says ${f0(P-(a?34:0)-14.7)} psig and your gauge says ${f0(P-14.7)}.${a?" The extra 34 psi is not refrigerant.":" It matches, so there's no air in it. It can't tell you how much refrigerant is in there."}`,()=>ML.still(S.ref,T,P,a)]},
 weigh:(S)=>{const w=haveOz(S),g=S.charge*reqOz(S);return [`${lbOz(g)} came out. The nameplate says ${lbOz(w)}${S.heads>1?" with both heads":""}.`,()=>ML.weigh(S.ref,g,w)]},
 volts:(S)=>{const b=S.fault==="comm";return [b?"231 V on S1 to S2, so the head has power. The signal on S2 to S3 is dead flat. Power off, wire S3 reads open from end to end.":"231 V on S1 to S2, and the signal on S2 to S3 keeps jumping. The boards are talking.",()=>ML.volts(1,!b)]},
 amps:(S,R)=>{const A=R.watts/231/.98;return [R.off?`${f1(Math.max(.2,A))} A. Only the boards are on.`:`${f1(A)} A at ${f0(S.Hz)} Hz. Without a table for that speed it doesn't tell you much.`,()=>ML.amps(Math.max(.2,A),R.off?0:S.Hz)]},
 fanm:(S,R)=>{const b=S.fault==="ofan",off=R.off&&!b||S.defrost;return [b?"The 325 V DC, the 15 V DC and the speed command all get to the motor. It doesn't turn and sends nothing back.":off?"The power is there. The speed command is zero, so the board wants the fan off.":"The power and the speed command are there, the motor turns and its pulses are steady.",()=>ML.plug([["#c0392b","motor supply","325 V DC"],["#1b1f22","ground","0 V"],["#f4f1ea","electronics supply","15 V DC"],["#e2a91c","speed command",off?"0 V DC":"4 V DC"],["#7a4a24","feedback",b||off?"no pulses":"pulses",b]],!b&&!off,b?"POWER IN, NO MOVEMENT: BAD MOTOR":off?"NOT ASKED TO RUN":"GOOD",!b)]},
 uvw:(S)=>{const b=S.fault==="comp";return ["Power off, 10 minutes, bus under 50 V DC. "+(b?"1.3 Ω between each pair, but U reads 0.4 Ω to the shell.":"1.3 Ω between each pair and OL to the shell. The windings are good."),()=>ML.uvw(b)]},
 ipm:(S)=>{const b=S.fault==="ipm";return ["Power off, 10 minutes, bus under 50 V DC. "+(b?"Phase U reads 0.00 V in both directions: shorted.":"Every phase reads 0.4 V one way and OL the other. The module is good."),()=>ML.ipm(b)]}};
/* the checks that prove each cause. Any one set is enough */
const PROVE={low:[["flares"],["weigh"]],leak:[["flares"]],over:[["weigh"]],air:[["static"]],valve:[["stems"]],kink:[["lines"]],eevC:[["click"]],eevO:[["click"]],rv:[["rv"]],dirtyIn:[["filter"]],dirtyOut:[["ocoil"]],ofan:[["fanm"]],thermRoom:[["troom"],["air","board"]],thermCoil:[["tcoil"]],comm:[["volts"]],cross:[["zone"],["lines"]],ipm:[["ipm"]],comp:[["uvw"]],drain:[["drain"]],none:[["board"]]};
const WHY={
 low:"The coil is starved with the EEV wide open and almost no subcooling, so refrigerant is missing. Refrigerant doesn't get used up: it leaked. Recover the rest, cut off the bad flare and make a new one instead of tightening it, pressure test, pull a vacuum, then weigh in the nameplate charge.",
 over:"10 oz more came out than the nameplate allows. The extra liquid backs up in the outdoor coil, so head pressure, watts and subcooling go up while suction looks normal. Weigh in the nameplate charge plus whatever the line set needs.",
 air:"Nobody pulled a proper vacuum. Air can't condense, so it sits in the outdoor coil and adds its own pressure on top. Running, it looks a lot like an overcharge. The hour with the unit off tells them apart. Recover it all, evacuate to 500 microns, and weigh in fresh refrigerant.",
 valve:"The small valve was never opened all the way, and it pinches the flow like any restriction: EEV wide open, high superheat, liquid backed up in the outdoor coil. Open the stem until it stops and put the cap back on tight.",
 kink:"The flat spot chokes the small line. The EEV opened all the way trying to make up for it, and liquid backed up in the outdoor coil. Recover, cut out the bad piece and put in new tube. Bending it back leaves a weak spot.",
 eevC:"The board asks for 480 steps and the needle stays put. A good coil on a silent valve means the valve body is stuck. The readings look like any other restriction, so the ticking is what tells you. Replace the valve.",
 eevO:"The valve can't close down, so liquid runs through the coil and back to the compressor. Zero superheat, and in time it washes the oil out. Replace the valve.",
 rv:"The board did its part: there is voltage on the coil. The slide inside never moved, so the head stays on the cold side. Make sure the coil itself isn't open, then replace the valve.",
 dirtyIn:["No air over the coil means no heat to pick up. Suction drops to about 50 psig, the coil runs far below freezing and ices, and superheat still looks normal. Clean the filters, the coil and the wheel, let the ice melt, and check again.","In heating the head is the condenser. With no air over it the heat can't get out, so head pressure climbs until the board stops on P1, rests and tries again. Same dirty filter as in summer, opposite reading. Clean the filters, the coil and the wheel."],
 dirtyOut:"The coil can't get rid of the heat. Head pressure climbs with the afternoon until the board stops on P1, rests and tries again. Clean the coil, and find out what keeps blowing into it.",
 ofan:"Power and command get to the motor and it doesn't turn. The electronics are inside the motor, so it's a new motor. The board stopped the compressor before the head pressure could do damage.",
 thermRoom:"The sensor reads 6°F low, so the board thinks the room is done and slows the compressor down. Compare the board's room temperature with your own thermometer whenever the comfort doesn't match the speed. Replace the sensor.",
 thermCoil:"The coil sensor is open. Without it the board can't guard against ice, or hold the fan back until the coil is warm in heating, so it won't run. Replace the sensor.",
 comm:"The head has power, but the signal wire is open at the splice. Pull one unbroken cable from block to block and land each number on the same number.",
 cross:"Port A's lines go to one room and its cable to the other. Zone A calls, port A opens, and the wrong head gets cold. Swap either the lines or the cables, not both. Some outdoor units have a wiring check that finds this for you.",
 ipm:"One switch in the power module is shorted, so it can't make three phases. The windings check out, so the compressor can stay. Replace the board or module with fresh heat sink paste. Always ohm the compressor first: a grounded one takes the new board with it.",
 comp:"The winding is grounded to the shell. That's what tripped the breaker, and now the inverter shuts itself off to stay alive. It needs a compressor. Test the power module too, because a grounded compressor often takes it along.",
 drain:"The pan filled up and the float switch stopped the cooling before it ran down the wall again. Clear the hose, make sure it runs downhill all the way, and pour water through it before you leave.",
 none:["That's defrost, and it's normal. Frost builds on the outdoor coil in cold, damp weather. The board switches to cooling for a few minutes, stops the fans and melts it. The steam is melted frost. Show them, and make sure the water has somewhere to go.","That's how an inverter is supposed to run. At this load it holds the room at a few hundred watts by running slowly. Shutting off and starting again would use more and swing the temperature. Leave it alone."]};
const NOT={low:"Low charge opens the EEV all the way and superheat still runs high. Bubbles or the scale would show it.",over:"Too much refrigerant raises head pressure and subcooling. Only the scale proves it.",air:"Air raises the head pressure while it runs, and leaves the standing pressure well above the chart after an hour off.",valve:"A half-shut valve starves the coil with the EEV wide open, and the stem would still turn out.",kink:"A kink starves the coil with the EEV wide open, and you'd find the flat spot along the line.",
 eevC:"Stuck nearly shut, the coil starves whatever the board asks for, and the valve stays silent at power-up.",eevO:"Stuck open, superheat sits near zero, and the valve stays silent at power-up.",rv:"With a stuck reversing valve it cools in heat mode, even with voltage on the coil.",dirtyIn:"Then you'd feel weak air and see the dirt. In cooling the suction drops, in heating the head pressure climbs.",dirtyOut:"Then you'd see the dirt, and head pressure would run high on hot afternoons.",
 ofan:"With a dead fan motor it stops within seconds of starting.",thermRoom:"Then the sensor's resistance would be off the chart for the air around it.",thermCoil:"An open coil sensor reads OL, and the board won't run at all.",comm:"Without a signal between the boards the outdoor unit never starts.",cross:"Crossed zones cool the wrong room.",ipm:"Then the power module fails the diode test and the compressor never starts.",comp:"Then a winding reads to the shell and the compressor never starts.",drain:"Then water backs up when you pour it in, and the float switch stops the cooling.",none:"Something here isn't normal. Keep looking."};
NOT.leak=NOT.low;WHY.leak=WHY.low;
const P="/mini-split/",MORE={low:["Charging","charging"],leak:["Charging","charging"],over:["Charging","charging"],air:["Install","install"],valve:["Install","install"],kink:["Install","install"],eevC:["EEVs and thermistors","eev-and-thermistors"],eevO:["EEVs and thermistors","eev-and-thermistors"],thermRoom:["EEVs and thermistors","eev-and-thermistors"],thermCoil:["EEVs and thermistors","eev-and-thermistors"],rv:["Heating and defrost","heating-and-defrost"],none:["Heating and defrost","heating-and-defrost"],dirtyIn:["Heating and defrost","heating-and-defrost"],dirtyOut:["Inverter compressors","inverter-compressors"],ofan:["Inverter compressors","inverter-compressors"],ipm:["Inverter compressors","inverter-compressors"],comp:["Inverter compressors","inverter-compressors"],comm:["Multi-zone and codes","multi-zone-and-codes"],cross:["Multi-zone and codes","multi-zone-and-codes"],drain:["Multi-zone and codes","multi-zone-and-codes"]};
const CSRC={low:["hs","ac"],leak:["hs","ac"],over:["hs","ac"],air:["nc","ma"],valve:["hs","ac"],kink:["ac","hs"],eevC:["ev","mi"],eevO:["ev","mi"],rv:["mi","le"],dirtyIn:["hs","ac"],dirtyOut:["mr","hs"],ofan:["fm"],thermRoom:["le"],thermCoil:["le"],comm:["hs","le"],cross:["xf","xd"],ipm:["ip","hs","da"],comp:["mi","da"],drain:["hs"],none:["em","mi"]};
let CI=0,CALL=null,LG=0,DONE=[],TOLD="",SCORE={};try{SCORE=JSON.parse(localStorage.getItem("ms-calls2")||"{}")}catch(e){}
const ok4=(f,v)=>v===f||(f==="leak"&&v==="low")||(f==="low"&&v==="leak");
const txtOf=(v,c)=>Array.isArray(v)?v[c.o.mode==="heat"?(c.f==="none"?0:1):(c.f==="none"?1:0)]:v;
function mountCalls(el){
 const show=k=>{const svg=$("mcSvg"),S=CALL.S,R=S.R,X=MS.sense(S,R),out=k?DO[k](S,R,X):null;let d=out?out[1]():[MS.VB,MS.scene(S,R,{closed:1})];if(d[0]===MS.VB&&innerWidth<620)d=[crop(S.heads),d[1]];if(typeof d==="string")d=[k&&["filter","icoil","drain"].includes(k)?MA.HVB:ML.VB,d];svg.setAttribute("viewBox",d[0]);paint(svg,d[1]);
  $("mcCap").innerHTML=out?`<b>${LAB[k]}:</b> ${out[0]}`:"How it looks when you walk up. Pick a check to take a reading.";el.querySelectorAll(".lg").forEach(b=>b.classList.toggle("on",b.dataset.lg===k))};
 const acts=()=>{$("mcAct").innerHTML=LOOK[LG][1].filter(([k])=>k!=="zone"||CALL.S.heads>1).map(([k,t,m])=>`<button class="btn" data-act="${k}"${DONE.includes(k)?" data-done":""}><span>${DONE.includes(k)?"✓ ":""}${t}</span><i>${m} min</i></button>`).join("");press(el,"lg0",LG)};
 const clock=()=>{$("mcT").textContent=`Time on this call: ${DONE.reduce((a,k)=>a+MIN[k],0)} min`};
 const log=()=>{$("mcLog").innerHTML=DONE.length?DONE.map(k=>`<button class="lg" data-lg="${k}"><b>${LAB[k]}:</b> ${DO[k](CALL.S,CALL.S.R,MS.sense(CALL.S,CALL.S.R))[0]}</button>`).join(""):`<p class="note">Nothing yet.</p>`};
 const open=i=>{CI=i;const c=CALLS[i];CALL={c,S:callSim(c)};DONE=[];LG=0;TOLD="";
  $("mcSay").innerHTML=`“${c.say}”`;$("mcSel").innerHTML=CALLS.map((_,k)=>`<option value="${k}"${k===i?" selected":""}>Call ${k+1}${SCORE[k]?" ✓ "+SCORE[k]+" min":""}</option>`).join("");$("mcPick").value="";$("mcRes").innerHTML="";$("mcN").textContent=`${Object.keys(SCORE).length} of ${CALLS.length} solved`;acts();clock();log();show(null)};
 el.innerHTML=`<div class="msCalls"><div class="lsPane a"><div class="group"><div class="msRow"><select id="mcSel" aria-label="Service call"></select><span class="note" id="mcN"></span></div><p class="lsSay" id="mcSay"></p></div></div>
  <div class="v msView"><div class="lsBox"><svg id="mcSvg" viewBox="${MS.VB}" role="img" aria-label="What you see"></svg></div><p class="msCap" id="mcCap" aria-live="polite"></p></div>
  <div class="s lsPane"><div class="group"><h3>Check something</h3><div class="btns">${LOOK.map(([t],i)=>`<button class="btn" data-lg0="${i}">${t}</button>`).join("")}</div><div class="lsAct" id="mcAct"></div></div>
   <div class="group" style="margin-top:14px"><div class="msRow"><h3>What you found</h3><span class="msClock" id="mcT"></span></div><div class="lsLog" id="mcLog"></div></div>
   <div class="group" style="margin-top:14px"><h3>What's wrong with it?</h3><select id="mcPick" aria-label="Your answer"><option value="">Choose…</option><option value="none">Nothing: this is normal</option>${MS.FG.map(([g,l])=>`<optgroup label="${g}">${opt(l,"")}</optgroup>`).join("")}</select><div class="btns"><button class="btn blue" id="mcCheck">That's my answer</button><button class="btn" id="mcNext">Next call</button></div><div id="mcRes" aria-live="polite"></div></div></div></div>
  <p class="note" style="margin-top:12px">Any order, but time counts, like it does on a real call. The minutes are our estimates. Voltages, resistances and step counts are typical of the manuals we read. Use the book for the unit in front of you.</p>`;
 el.addEventListener("change",e=>{if(e.target.id==="mcSel")open(+e.target.value);if(e.target.id==="mcPick")$("mcRes").innerHTML=""});
 el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const c=CALLS[CI];
  if(b.dataset.lg0!=null){LG=+b.dataset.lg0;acts()}
  if(b.dataset.act){const k=b.dataset.act;if(!DONE.includes(k))DONE.push(k);acts();clock();log();show(k)}
  if(b.dataset.lg)show(b.dataset.lg);
  if(b.id==="mcNext"){let i=CI;for(let n=0;n<CALLS.length;n++){i=(i+1)%CALLS.length;if(!SCORE[i])break}if(SCORE[i])i=(CI+1)%CALLS.length;open(i);el.scrollIntoView({block:"start"})}
  if(b.id==="mcCheck"){const v=$("mcPick").value,r=$("mcRes");if(!v){r.innerHTML=`<p class="lsRes no">Pick a cause first.</p>`;return}
   if(!ok4(c.f,v)){r.innerHTML=`<p class="lsRes no"><b>That's not it.</b> ${NOT[v]}</p>`;return}
   const sets=PROVE[c.f],mine=DONE.reduce((a,k)=>a+MIN[k],0);
   if(!sets.some(s=>s.every(k=>DONE.includes(k)))){r.innerHTML=`<p class="lsRes mid"><b>Could be.</b> But nothing you've checked proves it yet. What would you look at or measure to be sure?</p>`;return}
   if(!SCORE[CI]||mine<SCORE[CI]){SCORE[CI]=mine;try{localStorage.setItem("ms-calls2",JSON.stringify(SCORE))}catch(_){}}
   const best=sets.map(s=>[s.reduce((a,k)=>a+MIN[k],0),s]).sort((a,b)=>a[0]-b[0])[0],m=MORE[c.f];
   r.innerHTML=`<p class="lsRes ok"><b>${c.f==="none"?"Right, nothing is wrong.":"Right."}</b> ${txtOf(WHY[c.f],c)}</p><p class="note">You took ${mine} min and ${DONE.length} check${DONE.length>1?"s":""}. The shortest proof: ${best[1].map(k=>LAB[k].toLowerCase()).join(", then ")}, ${best[0]} min. More in the lesson: <a href="${P+m[1]}/">${m[0]}</a>.</p>${srcs(CSRC[c.f])}`;$("mcN").textContent=`${Object.keys(SCORE).length} of ${CALLS.length} solved`;$("mcSel").options[CI].textContent=`Call ${CI+1} ✓ ${SCORE[CI]} min`}});
 let first=CALLS.findIndex((_,i)=>!SCORE[i]);open(first<0?0:first)}

/* ---------- Error codes ---------- */
const CODEROWS=[["E1","Ohm the room sensor and compare it with the chart at room temperature. Check its plug.",null],
 ["E2","Ohm the coil sensor the same way.",{fault:"thermCoil"}],["E3","Ohm the outdoor coil sensor. When it's wrong, defrost starts late or never.",null],
 ["E4","Charge first (a short charge runs hot), then a stuck EEV or a dirty outdoor coil. Make sure the sensor is tight on the pipe.",null],
 ["E5","Line voltage first. Then the cable: same number to same number, tight, no splices.",{fault:"comm"}],
 ["E6","Clear the drain, then see that the float moves freely and the pump runs, if there is one.",{fault:"drain",tout:90,sp:72,tin:78},300],
 ["E7","Does the fan spin freely? Then the motor's supply, speed command and feedback.",{fault:"ofan"},1],
 ["E8","Voltage on the reversing valve coil, then which pipe is hot.",{fault:"rv",mode:"heat",tout:38,sp:70,tin:64}],
 ["P1","In cooling: the outdoor coil and fan, an overcharge, air in the system. In heating: the head's filter and blower wheel.",{fault:"dirtyOut",tout:110},300],
 ["P2","The coil isn't getting enough refrigerant. Look for a leak, a shut valve or a kink before you add anything.",{fault:"low"}],
 ["P3","Ohm the compressor to the shell, then test the power module. Power off and wait 10 minutes first.",{fault:"ipm"}]];
const BRANDS=[["Mitsubishi Electric Trane","https://www.mitsubishicomfort.com/"],["Daikin","https://www.daikinac.com/"],["Fujitsu","https://www.fujitsugeneral.com/us/"],["LG","https://lghvac.com/"]];
function mountCodes(el){
 el.innerHTML=`<p class="lsSay">Every brand has its own codes, and the same letters mean different things on two brands. These are this simulator's codes. What carries over is how you read one, and what you check first.</p>
 <div class="lsTwo"><div class="lsPane"><div class="group"><h3>Read the blinks</h3><div class="lsBox"><svg id="bkSvg" viewBox="0 0 640 230" role="img" aria-label="Wall head with two lamps that blink a code"></svg></div>
   <p style="margin:0;font-size:14.5px;line-height:1.45">No display on this one. Count the green blinks, then wait for the pause. Amber dark = E code, amber lit = P code.</p><div class="btns"><button class="btn blue" id="bkGo">Watch the lamps</button></div>
   <label class="lsPick">What does it say? <select id="bkSel"><option value="">Choose…</option>${opt(Object.keys(MS.CODES).map(k=>[k,k]),"")}</select></label><div id="bkRes" aria-live="polite"></div></div></div>
  <div class="lsPane"><div class="group"><h3>Where a code can hide</h3><ul style="margin:0;padding-left:20px;display:grid;gap:8px;font-size:14.5px;line-height:1.5"><li><b>On the head:</b> a display, or lamps that blink a count, pause and repeat.</li><li><b>On the outdoor board:</b> a small display or a row of LEDs behind the service cover. Some also show live values.</li><li><b>In the remote:</b> many brands have a check mode that steps through the codes until the head beeps.</li><li><b>In the history:</b> a code that cleared itself is often still stored. Write them all down before you cut the power.</li></ul></div></div></div>
 <div class="lsPane" style="margin-top:12px"><table class="lsTbl msTbl"><tr><th>Code</th><th>What the board saw</th><th>Check first</th><th></th></tr>${CODEROWS.map(([k,c,o],i)=>`<tr><td><b>${k}</b></td><td>${MS.CODES[k]}</td><td>${c}</td><td>${o?`<button class="btn" data-mk="${i}">Make it happen</button>`:""}</td></tr>`).join("")}</table></div>
 <div class="lsPane" style="margin-top:12px"><div class="group"><h3>The real lists</h3><p style="margin:0;font-size:14.5px;line-height:1.5">Look up the model number's service manual at the maker: ${BRANDS.map(([n,u])=>`<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join(", ")}.</p>${srcs(["mr","le","hs"])}</div></div>`;
 let cur="",run=0,tm=[];const keys=Object.keys(MS.CODES),lamp=(g,a)=>{const s=$("bkSvg");s.querySelector("#bkG").setAttribute("fill",g?"#4dff9a":"#33473c");s.querySelector("#bkGg").setAttribute("opacity",g?.8:0);s.querySelector("#bkA").setAttribute("fill",a?"#ffb52e":"#4a3f2a");s.querySelector("#bkAg").setAttribute("opacity",a?.75:0)};
 $("bkSvg").innerHTML=ML.wrap("",`<rect width="640" height="230" fill="#efe9dc"/>${ML.headFront({x:35,y:26,s:3,on:false})}<rect x="412" y="98" width="152" height="60" rx="10" fill="#e9edef" stroke="#8e979c"/>`+[["bkG","bkGg","#4dff9a",452,"run"],["bkA","bkAg","#ffb52e",524,"timer"]].map(([i,g,c,x,t])=>`<circle id="${g}" cx="${x}" cy="118" r="24" fill="${c}" opacity="0" filter="url(#zSoft)"/><circle id="${i}" cx="${x}" cy="118" r="10" fill="#33473c" stroke="#59636a" stroke-width="1.5"/>`+K.txt(x,150,t,{fill:"#22272a"})).join(""));
 const next=()=>{let k;do k=K.pick(keys);while(k===cur);cur=k};const stop=()=>{tm.forEach(clearTimeout);tm=[];lamp(0,0)};
 const play=()=>{stop();const n=+cur[1],p=cur[0]==="P";$("bkGo").textContent="Watch again";for(let r=0;r<3;r++){const t0=600+r*(n*900+2600);for(let i=0;i<n;i++)tm.push(setTimeout(()=>lamp(1,p),t0+i*900),setTimeout(()=>lamp(0,p),t0+i*900+430))}tm.push(setTimeout(()=>lamp(0,p),200),setTimeout(()=>lamp(0,0),600+3*(n*900+2600)))};
 next();lamp(0,0);
 el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.id==="bkGo")play();if(b.dataset.mk){const r=CODEROWS[+b.dataset.mk];window.__ls.showTab("sim");window.__msLoad(r[2],r[3]||60);scrollTo({top:0})}});
 el.addEventListener("change",e=>{if(e.target.id!=="bkSel"||!e.target.value)return;const v=e.target.value,r=$("bkRes"),row=CODEROWS.find(x=>x[0]===v);if(!tm.length&&$("bkGo").textContent==="Watch the lamps"){r.innerHTML=`<p class="lsRes mid">Watch the lamps first.</p>`;e.target.value="";return}
  if(v===cur){run++;stop();r.innerHTML=`<p class="lsRes ok"><b>${v}: ${MS.CODES[v]}.</b> ${row[1]}${run>1?" That's "+run+" in a row.":""}</p>`;next();$("bkGo").textContent="Watch the next one";e.target.value=""}
  else{run=0;r.innerHTML=`<p class="lsRes no">It isn't ${v}. ${v[0]!==cur[0]?"Look at the amber lamp.":"Count again, from pause to pause."}</p>`}})}

window.__ms={get SIM(){return SIM},fresh,stepN,readsOf,CALLS,callSim,DO,PROVE,LOOK,MS};
window.LESSON={id:"ms-tool",sec:"Mini-splits",secHref:"/",title:"Mini-split simulator",lead:"An inverter heat pump with one to four wall heads. Run it from the remote, open it up, break it, and work the service calls.",
 tabs:[{id:"sim",label:"Run it",mount:mountRun},{id:"in",label:"Look inside",mount:mountIn},{id:"calls",label:"Service calls",mount:mountCalls},{id:"codes",label:"Error codes",mount:mountCodes}],steps:[],tasks:[],sources:[]};
})();
