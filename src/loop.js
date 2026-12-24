/* ============ CONTROL LOOPS: three plants on the trainer frame ============
 HWL  hot water loop: supply temperature by the outdoor temperature, pump speed by the pressure at the last floor
 MAU  direct-fired makeup air unit of a kitchen: a burner that has to start in the right order, and one loop on its gas valve
 REL  relief fan that holds the pressure of a building
 Models: loop_sim.js (LPM). Drawings: loop_art.js (LPA). Tools and sheets come from hx_core.js (HXT, HXS), as on the other two systems of this page */
SRC.ccx5=["Continuous Commissioning guidebook, chapter 5: slow the pump until the most open valve is almost open; one bad valve can hold the pump at full speed; a coil needs 1 to 5 psi","https://ccx.readthedocs.io/en/latest/Chapter5.html"];
SRC.calef7=["Caleffi idronics 7: mixing in hydronic systems (sensor in a well behind the pump, 2 to 3 minutes from end to end, 130\u00b0F or more back to the boiler)","https://www.caleffi.com/sites/default/files/media/external-file/Idronics_7_NA_Mixing%20in%20hydronic%20systems.pdf"];
SRC.otHyd=["BCcampus Open Textbook: control systems for hydronic heating (outdoor sensor on the north face, out of the sun, away from anything warm)","https://opentextbc.ca/plumbing3f/chapter/describe-control-systems-for-hydronic-systems/"];
SRC.caInd=["CaptiveAire industrial makeup air manual: 30 s purge, 15 s low fire, freezestat after 10 minutes, burner pressure 0.40 to 0.50 in., airflow switch at 0.15 in.","https://www.captiveaire.com/manuals/MakeUpAir/IndustrialMua_Manual.pdf"];
SRC.caSup=["CaptiveAire support: direct-fired heaters, common issues (0.15 to 0.8 in. across the burner; belt, filters, tubes)","https://support.captiveaire.com/portal/en/kb/articles/direct-fired-heaters-common-issues-and-solutions"];
SRC.caOim=["CaptiveAire direct-fired units: 7 to 14 in. w.c. of gas at the inlet, at most 5 in. at a natural gas burner","https://www.captiveaire.com/manuals/makeupair/direct-fired-mua-oim.pdf"];
SRC.halton=["Halton makeup air start-up guide: 0.4 to 0.6 in. across the burner, never under 0.2 or over 0.8; airflow is proved before the burner may light","https://halton.com/app/uploads/2024/07/Halton-MUA-Make-Up-Air-Systems-Start-Up-Guide-2024.pdf"];
SRC.ghQ=["Greenheck quick start, direct-fired: 0.6 to 0.7 in. across the burner, a steady flame signal above 1.25 V DC","https://content.greenheck.com/public/DAMProd/Original/10012/694984_QuickStartPilotIgnition.pdf"];
SRC.ghDg=["Greenheck DG manual: low fire has to cover the flame rod; set high fire by the temperature rise, not by the gas pressure","https://www.manualslib.com/manual/1441194/Greenheck-Dg.html?page=17"];
SRC.mx44=["Maxitrol modulating valve, troubleshooting table: stays at low fire when the coil gets no signal or the plunger is jammed","https://www.manualsdir.com/manuals/676114/floaire-fav-fah.html?page=34"];
SRC.hpacP=["HPAC Engineering: pressurization control in large commercial buildings (0.05 in.; outdoor port 10 to 15 ft above the building, indoor port away from doors and never in the return plenum)","https://www.hpac.com/iaq-ventilation/article/20927677/pressurization-control-in-large-commercial-buildings"];
SRC.achrP=["ACHR News: static pressure of a building, how to measure it (micromanometer, one hose outdoors out of the wind)","https://www.achrnews.com/articles/142437-static-pressure-test-a-building-to-expand-your-diagnostics"];
SRC.g36=["ASHRAE Guideline 36, relief fan sequence in the Modelica Buildings library: 5-minute average, 0.05 in., proportional only, damper from 5%, fan after 7 minutes","https://build.openmodelica.org/Documentation/Buildings.Controls.OBC.ASHRAE.G36.AHUs.MultiZone.VAV.SetPoints.ReliefFan.html"];

Object.assign(CTV,{hw:{p:["Hot water loop","hw"]},mau:{p:["Makeup air unit","mau"]},rel:{p:["Relief fan","rel"]}});
const lp2=x=>x.toFixed(2).replace("-","\u2212"),lp3=x=>(Math.abs(x)<.0005?0:x).toFixed(3).replace("-","\u2212"),lpHz=n=>`${(60*n).toFixed(0)} Hz`,lpK=v=>HXM.f0(Math.round(v/50)*50);
/* a healthy plant at the same settings, for the sheet */
const lpRef=(id,V,h,s)=>{const k=id+JSON.stringify(V)+(s?JSON.stringify(s):""),C=lpRef.c||(lpRef.c={});if(!C[k]){const M=LPM[id],S=Object.assign(M.init(V),s||{});for(let t=0;t<h[1];t+=h[0])M.step(S,{},V,h[0]);C[k]=S}return C[k]};
/* what all three have in common */
const LPX={view:"p",txvOnly:[],hidden:[],svcS:{},vsw:{},sheet:HXS,sheetName:"Loop check",ownIll:1,
 get art(){return this.id},get svg(){return LPA[this.id](this.p,this.look())},get boardAt(){return LPA[this.id+"Bd"]},get H(){return LPA[this.id+"H"][1]},at:0,
 say:{th:"Thermometer",pt:"Gauge",am:"Amp clamp",ma:"Manometer",vm:"Multimeter"},spot(id){return (this.spots.find(q=>q[0]===id)||[0,""])[1]},
 show(){},
 /* the clock starts again, the trend stays */
 zero(S){const t=S.t;S.t=0;S.tr.forEach(r=>r[0]-=t);S.trT=(S.trT||0)-t},
 /* dt seconds in small steps, with a point on the trend now and then */
 run(S,F,V,dt,h,lg){const M=LPM[this.id];for(let r=dt;r>1e-9;){const q=Math.min(h,r);r-=q;M.step(S,F,V,q,lg);if(S.t>=(S.trT??-1)){S.tr.push(this.pt(S,V));S.trT=S.t+this.every;if(S.tr.length>420)S.tr.splice(0,60)}this.after&&this.after(S,q)}},
 init(){const o=hxMain(this)&&this.S||{},V=this.V,S=LPM[this.id].init(V);S.tr=[];S.trT=-1;this.run(S,{},V,this.warm,this.big);this.zero(S);return Object.assign(S,{labels:o.labels,rd:{},_a:o._a})},
 onFault(k,on){const S=this.S;if(!on||!S.pre)return;const t=S.pre;S.pre=0;this.run(S,this.F,this.V,t,this.big);this.zero(S)},
 step(dt){const S=this.S,main=hxMain(this);this.run(S,this.F,this.V,dt,dt>=2?this.big:this.fine,main?(t,c)=>log(this,t,c):0);if(main)HXT.read(this)},
 mkey:S=>JSON.stringify(S.hd)+(S.night||0)+(S.door||0)+(S.on??1),
 /* AUTO or HAND: the learner takes the output of a loop */
 hand(q,z){const S=this.S,L=this.loops[q],now=()=>Math.round((S[L.s].out||0)/5)*5;S.hT=S.hT||{};
  if(L.can){const no=L.can(S);if(no){log(this,no,"w");return}}
  if(z){if(S.hd[q]==null){S.hd[q]=now();S.hT[q]=0;S.h0=Object.assign({},S.h0,{[q]:this.mark(S,q)})}S.hd[q]=HXM.cl(S.hd[q]+(z==="+"?10:-10),0,100);S.hT[q]=0;log(this,`${L.n} by hand: ${S.hd[q]}%.`)}
  else if(S.hd[q]!=null){S.hd[q]=null;log(this,`${L.n} is back on AUTO: the loop goes on from where you left it.`)}
  else{S.hd[q]=now();S.hT[q]=0;S.h0=Object.assign({},S.h0,{[q]:this.mark(S,q)});log(this,`${L.n} is in HAND at ${S.hd[q]}%. The loop can't move it any more.`,"w")}syncSwitches()},
 after(S,h){if(S.hT)for(const q in S.hT)if(S.hd[q]!=null)S.hT[q]+=h},
 /* how far a reading has swung over the last s seconds. c: its column on the trend */
 swing(S,c,s){const r=S.tr.filter(q=>q[0]>=S.t-s).map(q=>q[c]);return r.length?Math.max(...r)-Math.min(...r):0},
 go(id){const [k,a,z]=id.split(":");if(k==="hand")return this.hand(a);if(k==="man")return this.hand(a,z);if(k==="reset")return this.reset();if(k==="chk"){fwCheck(this,a);return}HXT.go(this,id)},
 seen(){const m=this.mystery,F=this.F;if(!m)return F;const G=Object.assign({},F),d=this.call&&this.call.did||{},w=this.prove[m[0]];if(w&&!w.some(x=>Array.isArray(x)?x.every(y=>d[y]):d[x]))G[m[0]]=false;return G},
 look(){const c=this.call;return LPA[this.id+"Look"](this.S,this.F,this.V,{hid:!!this.mystery,did:c&&!c.done?c.did:this.did||{},seen:this.prove?this.seen():this.F,sim:this})},
 draw(dt){const S=this.S,a=S._a||(S._a={now:0}),d=Math.min(.1,dt);a.now+=dt;Object.entries(this.move(S)).forEach(([k,v])=>a[k]=(a[k]||0)+d*v);HA.set(this.p,this.look());const e=document.getElementById(this.p+"gr");if(e){const h=LPA[this.id+"Graph"](S,this.V,{hid:!!this.mystery});if(e.__h!==h){e.__h=h;e.innerHTML=h}}},
 handSw(q,n){return {g:"Try it",q:1,l:S=>S.hd[q]!=null?`${n} back to AUTO`:`Take ${n[0].toLowerCase()+n.slice(1)} in HAND`,on:S=>S.hd[q]!=null,act(sim){sim.hand(q)}}},
 nameSw:{g:"Drawing",l:S=>`Names: ${S.labels===false?"off":"on"}`,on:S=>S.labels!==false,act(sim){sim.S.labels=sim.S.labels===false}},
 actions:[],resets(){return []},boom(){return {t:"",b:""}}};
/* a page object: what it brings itself, on top of what all three share (getters stay getters) */
const lpSim=o=>Object.defineProperties(Object.defineProperties({},Object.getOwnPropertyDescriptors(LPX)),Object.getOwnPropertyDescriptors(o));

/* ================================================================ hot water loop ================================================================ */
const HWL=lpSim({id:"hw",speed:60,p:"lh_",name:"Hot water loop",warm:7200,big:1,fine:.5,every:10,get parts(){return LPPARTS.hw},allParts:null,
 legend:[[CTA.grad,"Water, 45 to 180\u00b0F"],[LPA.lc[0],"Loop 1: water temperature"],[LPA.lc[1],"Loop 2: pressure"],["#ffd34d","Gauge"],["#ff9d4d","Thermometer"],["#ff8a5c","Amp clamp"]],
 tip:"Tap a part to read about it, a colored dot to put a tool there, AUTO on the controller to take an output over yourself.",
 lamps:[["pump","Pump runs","g"],["fire","Boiler fires","a"],["low","A floor is under 67\u00b0F","r"],["high","A floor is over 75\u00b0F","r"],["hand","Something is in HAND","a"]],
 loops:{v:{s:"L1",n:"The mixing valve"},p:{s:"L2",n:"The pump speed"}},mark:(S,q)=>q==="v"?{x:S.hd.v,T:S.Ts,v:S.v}:{x:S.hd.p},
 sliders:[
  {k:"oat",l:"Outdoor temperature",u:"\u00b0F",min:-10,max:70,step:5,v:30,n:[-10,70]},
  {k:"gain",l:"People, lights and sun",u:"%",min:0,max:100,step:10,v:20,n:[0,100],note:"100% is 70,000 Btu/h on each floor."},
  {k:"dpsp",l:"Pressure setpoint, loop 2",u:" psi",min:3,max:20,step:1,v:10,n:[8,12],note:"A floor gets its full 33 gpm with 10 psi across it."},
  {k:"tb",l:"Boiler water",u:"\u00b0F",min:140,max:200,step:5,v:190,n:[180,200],note:"The mixing valve can't make water hotter than this."},
  {k:"pb1",l:"Loop 1: proportional band",u:"\u00b0F",min:4,max:100,step:4,v:40,n:[24,72],more:1,note:"So far off the setpoint gives the full output."},
  {k:"ti1",l:"Loop 1: reset time",u:" min",min:.5,max:10,step:.5,v:3,n:[2,8],more:1},
  {k:"pb2",l:"Loop 2: proportional band",u:" psi",min:1,max:60,step:1,v:25,n:[15,50],more:1},
  {k:"ti2",l:"Loop 2: reset time",u:" min",min:.1,max:5,step:.1,v:.5,n:[.3,3],more:1}],
 faults:[["vStuck","Mixing valve seized almost shut"],["tsOut","Supply sensor hangs beside its well"],["oatOpen","Outdoor sensor: a wire is off"],["oatVent","Outdoor sensor hangs over the laundry vent"],["dpHigh","Pressure sensor dead, stuck at 22 psi"],["dpLow","Pressure sensor: its bypass was left open"],["vfdHand","Pump drive left in HAND"],["strain","Strainer plugged"],["coupl","Pump coupling broken"],["boilOff","Boiler locked out"],["z3","Top floor: its valve doesn't open"],["tune","Loop 2 tuned much too tight"]],
 scenarios:[{l:"A sensor wire falls off on a mild day",f:["oatOpen"],v:{oat:55},speed:60},{l:"Pump forgotten in HAND, 50\u00b0F outside",f:["vfdHand"],v:{oat:50},speed:60},{l:"The coldest day of the year, and the strainer is full",f:["strain"],v:{oat:-10},speed:60},{l:"Two at once: supply sensor out of its well, pump in HAND",f:["tsOut","vfdHand"],v:{oat:45},speed:60}],
 startMsg(){return "It has been running since this morning. It is 30\u00b0F outside, all three floors are warm, and both loops hold their setpoints."},
 pt:(S,V)=>[S.t,S.s1,S.L1.sp,S.L1.out,S.s2,V.dpsp,S.L2.out],
 val(id){const S=this.S,V=this.V,[k,a]=id.split(":");return k==="pt"?LPM.hw.pt(S,a):k==="th"?{tb:S.Tb,ts:S.Ts,tr:S.Tr,oa:V.oat}[a]:k==="am"?S.amp:null},
 fmt(id,v){return id.startsWith("pt")?`${ct1(v)} psi`:id.startsWith("am")?`${ct1(v)} A`:`${ct1(v)}\u00b0F`},
 tol(id,v){return id.startsWith("pt")?.8:id.startsWith("am")?.3:1.5},
 spots:[["pt:a","in front of the strainer"],["pt:b","between strainer and pump"],["pt:c","behind the pump"],["pt:z","across supply and return at the last floor"],["th:tb","on the pipe from the boiler"],["th:ts","on the supply pipe behind the pump"],["th:tr","on the return pipe"],["th:oa","outdoors in the shade"],["am:p","around one wire of the pump motor"]],
 get switches(){return this._sw||(this._sw=[...HXT.switches(["pt","th","am"],"Thermometer"),this.handSw("v","The mixing valve"),this.handSw("p","The pump speed"),
  {g:"Try it",l:S=>S.night?"Back to day: floors at 70\u00b0F":"Night setback: floors at 60\u00b0F",on:S=>!!S.night,act(sim){const S=sim.S;S.night=S.night?0:1;log(sim,S.night?"Night: the thermostats of the floors go down to 60\u00b0F. Their valves shut, and the pump slows down by itself.":"Morning: all three floors ask for heat at once. Watch the pump.")}},this.nameSw])},
 move(S){const g=q=>q>.2?6+q*.55:0,w=1-S.v;return {p:S.n*330*(this.F.coupl?0:1),b:g(S.v*S.Q),m:g(S.Q),c:g(w*S.Q),f0:g(S.q[0]*2),f1:g(S.q[1]*2),f2:g(S.q[2]*2)}},
 reads(S){const V=this.V,f=x=>`${ct0(x)}\u00b0F`;if(this.mystery)return [["Top floor",f(S.T[2])],["Second floor",f(S.T[1])],["First floor",f(S.T[0])],["Outdoors",f(V.oat)]];
  return [["Supply water",f(S.Ts)],["Mixing valve open",ctP(S.v)],["Pump",`${ct0(60*S.n)}<small>Hz</small>`],["Flow",`${ct0(S.Q)}<small>gpm</small>`],["Pressure, last floor",`${ct1(S.dp)}<small>psi</small>`],["Return water",f(S.Tr)],["Top floor",`${ct1(S.T[2])}\u00b0F`],["Pump motor",`${ct1(S.amp)}<small>A</small>`]].concat(hxMain(this)?[]:[["First floor",`${ct1(S.T[0])}\u00b0F`],["Boiler water",f(S.Tb)],["Water on the screen",f(S.s1)],["Its setpoint",f(S.L1.sp)],["Outdoors on the screen",f(S.oS)],["Pressure on the screen",`${ct1(S.s2)}<small>psi</small>`],["Pump asked for",`${ct0(S.L2.out)}%`]])},
 status(S){const V=this.V,F=this.F,T=S.T,a=Math.min(...T),b=Math.max(...T),rooms=b-a>4?`Top floor ${ct0(T[2])}\u00b0F, first floor ${ct0(T[0])}`:`Floors ${ct0(T[1])}\u00b0F`,sp=S.night?60:70;
  if(this.mystery)return `It is ${ct0(V.oat)}\u00b0F outside. ${rooms}, the thermostats are set to 70.`;
  if(S.Q<.5)return `No water moves. ${rooms}.`;if(a<sp-3)return `${b-a>4?"One floor is":"All floors are"} too cold. ${rooms}. Supply water ${ct0(S.Ts)}\u00b0F, pump ${ct0(60*S.n)} Hz.`;if(b>sp+5)return `The floors are too warm. ${rooms}. Supply water ${ct0(S.Ts)}\u00b0F, pump ${ct0(60*S.n)} Hz.`;
  return `It is ${ct0(V.oat)}\u00b0F outside, so the schedule asks for ${ct0(S.L1.sp)}\u00b0F water. The floors take ${ct0(S.Q)} gpm, and ${ct0(60*S.n)} Hz are enough for that. ${rooms}.`},
 lampOn(S){return {pump:S.n>.02,fire:S.fire>.02,low:Math.min(...S.T)<(S.night?57:67),high:Math.max(...S.T)>75,hand:!this.mystery&&(S.hd.v!=null||S.hd.p!=null||this.F.vfdHand)}},
 cmp:{t:9000,keep:["night"]},
 tests:[["ts",(g,S)=>{const t=g("th:ts");return t==null?"":`pipe ${ct1(t)}\u00b0F, screen ${ct1(S.s1)}\u00b0F`}],["ot",(g,S)=>{const t=g("th:oa");return t==null?"":`thermometer ${ct1(t)}\u00b0F, screen ${ct1(S.oS)}\u00b0F`}],["bt",g=>{const t=g("th:tb");return t==null?"":`${ct0(t)}\u00b0F`}],
  ["mx",(g,S)=>{const b=g("th:tb"),s=g("th:ts"),r=g("th:tr");if(b==null||s==null||r==null)return "";if(b-r<12)return "";return `${ct0(HXM.cl((s-r)/(b-r),0,1)*100)}% of the water comes from the boiler, the controller asks for ${ct0(S.L1.out)}%`}],
  ["dz",(g,S)=>{const x=g("pt:z");return x==null?"":`gauge ${ct1(x)} psi, screen ${ct1(S.s2)} psi`}],["st",g=>{const q=ct2(g,"pt:a","pt:b");return q?`${ct1(q[0]-q[1])} psi`:""}],["pu",g=>{const q=ct2(g,"pt:b","pt:c");return q?`it adds ${ct1(q[1]-q[0])} psi`:""}],["am",(g,S)=>{const x=g("am:p");return x==null?"":`${ct1(x)} A at ${ct0(60*S.n)} Hz`}],
  ["hv",(g,S)=>{const m=S.h0&&S.h0.v,t=g("th:ts");if(S.hd.v==null||!m||t==null||S.hT.v<150||Math.abs(S.hd.v-m.x)<20&&Math.abs(S.hd.v/100-m.v)<.2)return "";return Math.abs(S.Ts-m.T)>6?`set to ${S.hd.v}%, and the water went from ${ct0(m.T)} to ${ct0(S.Ts)}\u00b0F`:`set to ${S.hd.v}%, and the water stays at ${ct0(S.Ts)}\u00b0F`}],
  ["hp",(g,S)=>{if(S.hd.p==null||S.hT.p<150)return "";const w=HWL.swing(S,4,70);return w<1?`it stands still at ${ct1(S.s2)} psi`:`it still moves by ${ct1(w)} psi`}]],
 checks:[["ts","Supply water: your thermometer against the screen",()=>"",2],["ot","Outdoors: your thermometer against the screen",()=>"",2],["dz","Last floor: your gauge against the screen",()=>"",2],["mx","Mixing valve: thermometers on the boiler pipe, the supply and the return",()=>"",2],["bt","Boiler pipe: thermometer",()=>"",2],["st","Strainer: gauge before and behind it",()=>"",2],["pu","Pump: gauge before and behind it",()=>"",2],["am","Amps of the pump motor",()=>"",2],["hv","Mixing valve in HAND: move it by 20% or more. Does the water follow within three minutes? (thermometer on the supply)",()=>"",2],["hp","Pump in HAND for three minutes: does the pressure still swing?",()=>"",2],
  ["dr","Read the drive's display",(S,F)=>F.vfdHand?`HAND, 60 Hz. The controller asks for ${ct0(S.L2.out)}%, and the drive doesn't listen.`:`AUTO, ${lpHz(S.n)}. That is what the controller asks for.`],
  ["sc","Read the scale on the stem of the mixing valve",S=>`It stands at ${ctP(S.v)}. The controller asks for ${ct0(S.L1.out)}%.`],
  ["mv","Take the actuator off and turn the mixing valve by hand",(S,F)=>F.vStuck?"The stem doesn't move, not even with a wrench. The plug has seized in its seat.":"It moves from one end to the other without effort."],
  ["sw","Look at the supply sensor",(S,F)=>F.tsOut?"It dangles from its wire beside the pipe. Somebody pulled it out of the well and forgot it.":"It sits all the way down in its well, with heat paste around it."],
  ["os","Look at the outdoor sensor",(S,F)=>F.oatVent?"Right below it the vent of the laundry blows warm, wet air up the wall.":F.oatOpen?"One of its two wires has come off its screw.":"North wall, in the shade, and nothing warm near it."],
  ["oh","Lift the wires of the outdoor sensor and measure ohms",(S,F,V)=>{if(F.oatOpen)return "OL: no way through. A wire is open somewhere between here and the sensor.";const t=V.oat+(F.oatVent?35:0);return `${CTA.fmtV(CT.ohm(t),"ohm")}. The table says that is ${ct0(t)}\u00b0F. Wires and sensor are fine.`}],
  ["eq","Pressure sensor: shut its taps, open the bypass between them. It has to go to 0",(S,F)=>F.dpHigh?"It stays at 22.0 psi, with the same pressure on both sides. The sensor is dead.":F.dpLow?"The bypass is open already. Both sides feel the same pressure, so it shows 0 all the time.":`It goes to 0.0, and back to ${ct1(S.s2)} psi with the bypass shut. The sensor is fine.`],
  ["bd","Open the blow-down valve of the strainer",(S,F)=>F.strain?"Rust, scale and pipe dope, bucket after bucket.":"Clear water after two seconds."],
  ["co","Look at the coupling between motor and pump",(S,F)=>F.coupl?"The rubber insert lies in crumbs under the pump. The motor turns, and the shaft of the pump doesn't.":"The insert is whole, and both halves turn together."],
  ["bo","Look at the boiler's display",(S,F)=>F.boilOff?`The red light is on: flame failure, locked out. Its water is at ${ct0(S.Tb)}\u00b0F.`:`The burner runs as it should, and the water is at ${ct0(S.Tb)}\u00b0F.`],
  ["z3","Top floor: look at its valve",(S,F)=>F.z3?"The thermostat calls, and there are 24 V at the actuator. It hums and doesn't move. The pipe behind the valve is cold.":`It stands at ${ctP(S.x[2])}, and the pipe behind it is warm.`],
  ["tl","Look at the trend of loop 2",(S,F)=>{const w=HWL.swing(S,4,300);return w>2?`A saw: up and down by ${ct0(w)} psi all the time, and the pump goes up and down with it.`:Math.abs(S.s2-HWL.V.dpsp)>2?"A straight line, but not where the setpoint is.":"Nearly straight, right on the setpoint."}]],
 prove:{vStuck:["mx","hv","sc","mv"],tsOut:["ts","sw"],oatOpen:["oh","os"],oatVent:["ot","os"],dpHigh:["dz","eq"],dpLow:["dz","eq"],vfdHand:["dr"],strain:["st","bd"],coupl:["co",["am","pu"]],boilOff:["bt","bo"],z3:["z3"],tune:["hp","tl"]},
 sheetTip:"Loop by loop: what the screen says, what your own tools say, and what a healthy plant does at the same settings. Put the tools on the colored dots. Gray means it has changed since.",
 sheetHow:["<b>Screen and tool differ:</b> the sensor, its wires or its place. The loop does its best with a wrong number.","<b>They agree, but the reading is off its setpoint and the output stands at 0 or 100%:</b> the loop has done all it can. Look behind the output: valve, drive, pump, boiler.","<b>The output moves and nothing follows:</b> take it in HAND and go and see what really moves.","<b>Everything goes up and down together:</b> take the loop in HAND. If the swinging stops, it is the tuning."],
 sheetRows(g){return LPSHEET.hw(this,g)}});

/* ================================================================ makeup air unit ================================================================ */
const MAU=lpSim({id:"mau",speed:10,p:"lm_",name:"Makeup air unit",warm:1500,big:.5,fine:.25,every:5,get parts(){return LPPARTS.mau},allParts:null,
 legend:[["#4a63d0","Cold air"],["#8b9a9b","Air at 70\u00b0F"],["#ee6f24","Hot air"],["#e6c14a","Gas"],[LPA.lc[0],"The loop: sensor, controller, gas valve"],["#ff9d4d","Thermometer"],["#7db7ff","Manometer"],["#ff6f8e","Multimeter"]],
 tip:"Tap a part to read about it, a colored dot to put a tool there. Switch the unit off and on to watch the burner start.",
 lamps:[["fan","Air proved","g"],["flame","Flame proved","g"],["heat","Gas valve above low fire","a"],["exh","Exhaust fan runs","g"],["lock","Locked out","r"],["hand","Gas valve in HAND","a"]],
 loops:{g:{s:"L",n:"The gas valve",can:S=>S.st==="mod"||S.hd.g!=null?"":"The gas valve belongs to the flame safeguard until low fire is over. Then you can take it."}},mark:(S,q)=>({x:S.hd.g,T:S.Td}),
 sliders:[
  {k:"oat",l:"Outdoor temperature",u:"\u00b0F",min:-10,max:90,step:5,v:20,n:[-10,90]},
  {k:"sp",l:"Discharge air setpoint",u:"\u00b0F",min:50,max:90,step:1,v:70,n:[60,80]},
  {k:"pb",l:"Proportional band",u:"\u00b0F",min:10,max:160,step:5,v:80,n:[50,120],more:1,note:"A flame answers within seconds. That needs a wide band."},
  {k:"ti",l:"Reset time",u:" min",min:.1,max:4,step:.1,v:.5,n:[.3,2],more:1}],
 faults:[["aps","Airflow switch doesn't close"],["belt","Blower belt broken"],["filter","Filters plugged"],["spark","No spark"],["flame","Flame rod doesn't see the flame"],["gas","Gas pressure in front of the unit too low"],["modStuck","Gas valve stays at low fire"],["sens","Discharge sensor reads 12\u00b0F too cold"],["oatLock","Burner locked out above 40\u00b0F by a wrong setting"],["exh","Exhaust fan of the hood dead"],["tune","Loop tuned much too tight"]],
 scenarios:[{l:"Belt breaks in the middle of the lunch rush",f:["belt"],v:{oat:20},speed:10},{l:"10\u00b0F below zero, and the gas pressure is low",f:["gas"],v:{oat:-10},speed:60},{l:"Exhaust fan dead: where does the air go?",f:["exh"],v:{oat:30},speed:30},{l:"The flame rod is dirty: watch the start",f:["flame"],v:{oat:20},speed:1}],
 startMsg(){return "The hood and the unit have been running since the morning. It is 20\u00b0F outside, and the kitchen gets its air at 70."},
 pt:(S,V)=>[S.t,S.sd,V.sp,100*(S.cmd||0)],
 val(id){const S=this.S,F=this.F,V=this.V,U=LPM.mau,[k,a]=id.split(":");return k==="th"?{oa:V.oat,da:S.Td,kt:S.Tk}[a]:k==="ma"?{gi:U.gas(S,F),gm:U.mani(S,F),bp:S.bp||0,kp:S.P}[a]:k==="vm"?S.sig:null},
 fmt(id,v){const a=id.slice(3);return id.startsWith("th")?`${ct1(v)}\u00b0F`:id.startsWith("vm")?`${ct1(v)} V DC`:a==="kp"?`${lp3(v)} in.`:a==="bp"?`${lp2(v)} in.`:`${ct1(v)} in.`},
 tol(id,v){const a=id.slice(3);return id.startsWith("th")?1.5:id.startsWith("vm")?.6:a==="kp"?.012:a==="bp"?.05:.35},
 spots:[["th:oa","at the intake"],["th:da","in the duct behind the blower"],["th:kt","in the kitchen"],["ma:gi","on the gas pipe in front of the valves"],["ma:gm","on the gas pipe at the burner"],["ma:bp","on the tubes of the airflow switch"],["ma:kp","between the kitchen and outdoors"],["vm:fl","at the test jack of the flame safeguard"]],
 get switches(){return this._sw||(this._sw=[...HXT.switches(["th","ma"],"Thermometer"),{g:"Tools",q:1,label:"Multimeter",opts:()=>HXT.opts(cur,"vm","put away"),get:S=>S.vp||"",set(sim,v){const S=sim.S;S.vp="";if(v)HXT.go(sim,"vm:"+v);else syncSwitches()}},
  {g:"Try it",q:1,l:S=>S.on?"Switch the unit off":"Switch the unit on",on:S=>!!S.on,act(sim){const S=sim.S;S.on=S.on?0:1;if(!S.on){S.st="off";S.ts=0}log(sim,S.on?"Switched on. The fan comes first.":"Switched off: gas valves shut, fans stop. A lockout stays until somebody presses RESET.")}},
  {g:"Try it",q:1,l:S=>S.lock||S.fz?"Press RESET":"RESET (nothing to reset)",on:S=>!!(S.lock||S.fz),act(sim){sim.reset()}},this.handSw("g","The gas valve"),this.nameSw])},
 reset(){const S=this.S;if(!S.lock&&!S.fz){log(this,"There is nothing to reset. It runs, or it waits for something else.");return}const w=S.lock||"Freezestat";S.lock="";S.fz=0;S.frz=0;S.st="off";S.ts=0;S.nR=(S.nR||0)+1;log(this,`Reset after: ${w.replace(/, reset it by hand/,"").toLowerCase()}. It starts from the beginning: air, purge, spark.${S.nR>2?" That was the third reset. A safety that trips again and again has a reason: look for it first.":""}`,S.nR>2?"w":"");syncSwitches()},
 resets(S){return S.lock||S.fz?[["Press RESET on the panel",()=>this.reset()]]:[]},
 move(S){const F=this.F,q=S.air/4000;return {a:q>.05?14+46*q:0,f:F.belt?0:q*360,e:S.ex?52*S.ex:0,x:S.exh?700:0,g:S.lit?16+40*S.fire:0,d:Math.min(40,Math.abs(S.P)*420)}},
 seenLit:0,
 reads(S){const V=this.V;if(this.mystery)return [["Kitchen",`${ct0(S.Tk)}\u00b0F`],["Outdoors",`${ct0(V.oat)}\u00b0F`],["Panel",S.lock||S.fz?"locked out":"no fault shown"],["Back door",S.P<-.05?"hard to pull open":S.P>.12?"swings open":"normal"]];
  return [["Discharge air",`${ct0(S.Td)}\u00b0F`],["Gas valve",S.lit?ctP(Math.max(.04,S.gv)):"shut"],["Gas at the burner",`${ct1(LPM.mau.mani(S,this.F))}<small>in.</small>`],["Air across the burner",`${lp2(S.bp||0)}<small>in.</small>`],["Air into the kitchen",`${lpK(S.air)}<small>CFM</small>`],["Kitchen, outdoors = 0",`${lp3(S.P)}<small>in.</small>`],["Kitchen",`${ct0(S.Tk)}\u00b0F`],["Flame signal",`${ct1(S.sig)}<small>V</small>`]].concat(hxMain(this)?[]:[["Air on the screen",`${ct0(S.sd)}\u00b0F`],["Exhaust out",`${lpK(4400*(S.ex||0))}<small>CFM</small>`],["Gas in front of the valves",`${ct1(LPM.mau.gas(S,this.F))}<small>in.</small>`]])},
 status(S){const V=this.V,N=LPM.mau.names;if(this.mystery)return `It is ${ct0(V.oat)}\u00b0F outside and ${ct0(S.Tk)} in the kitchen. The panel says: ${S.lock?S.lock.toLowerCase():S.fz?"freezestat":N[S.st].toLowerCase()}.`;
  if(S.lock)return `Locked out: ${S.lock.replace(/, reset it by hand/,"").toLowerCase()}. ${S.air>800?`The fan blows ${ct0(S.Td)}\u00b0F air into the kitchen.`:"No air comes."}${S.exh?"":" The hood's fan is off."}`;if(S.fz)return "The freezestat has stopped the unit.";if(!S.on)return "Switched off.";
  if(S.st!=="mod")return `${N[S.st]}${S.st==="purge"?`: ${Math.ceil(30-S.ts)} s to go`:S.st==="low"?`: ${Math.ceil(15-S.ts)} s to go`:""}. Discharge air ${ct0(S.Td)}\u00b0F.`;
  const e=S.sd-V.sp;return `The burner runs at ${ctP(S.fire)} and warms the air from ${ct0(V.oat)} to ${ct0(S.Td)}\u00b0F.${Math.abs(e)>6?` The controller ${e<0?"wants more and can't get it":"still sees too much heat"}.`:""}${S.P<-.05?" The kitchen pulls air in through every gap.":S.P>.12?" The kitchen pushes air out through the doors.":""}`},
 lampOn(S){const lk=!!(S.lock||S.fz);return {fan:!!S.proof,flame:S.sig>1,heat:!!(S.lit&&S.gv>.08),exh:!!S.exh,lock:lk,hand:S.hd.g!=null}},
 cmp:{t:600,keep:["on"]},
 tests:[["da",(g,S)=>{const t=g("th:da");return t==null?"":`thermometer ${ct0(t)}\u00b0F, screen ${ct0(S.sd)}\u00b0F`}],["bp",(g,S)=>{const x=g("ma:bp");return x==null||S.fan<.95?"":`${lp2(x)} in. with the fan switched on`}],["gi",(g,S)=>{const x=g("ma:gi");return x==null?"":`${ct1(x)} in.${S.lit?" while it burns":", valves shut"}`}],["gm",(g,S)=>{const x=g("ma:gm");return x==null||S.st!=="mod"?"":`${ct1(x)} in. while the controller asks for ${ctP(S.cmd)}`}],
  ["fl",(g,S)=>S.vp==="fl"&&S.lit&&S.ts>1.5?`${ct1(S.sig)} V while it burns`:""],["kp",(g,S)=>{const x=g("ma:kp");return x==null?"":`${lp3(x)} in.${S.exh?" with the hood on":", and the hood doesn't pull"}`}],["dt",(g,S)=>{const a=g("th:oa"),b=g("th:da");return a==null||b==null?"":`${ct0(b-a)}\u00b0F warmer than outside`}],
  ["hg",(g,S)=>{if(S.hd.g==null||S.hT.g<100||S.st!=="mod")return "";const w=MAU.swing(S,1,60);return w<4?`it stands still at ${ct0(S.sd)}\u00b0F`:`it still moves by ${ct0(w)}\u00b0F`}]],
 checks:[["da","Discharge air: your thermometer against the screen",()=>"",2],["dt","Temperature rise: thermometer at the intake and in the duct",()=>"",2],["bp","Air pressure across the burner, with the fan switched on",()=>"",2],["gi","Gas pressure in front of the valves",()=>"",2],["gm","Gas pressure at the burner, while the loop has the valve",()=>"",2],["fl","Flame signal at the test jack while it burns (press RESET and watch)",()=>"",2],["kp","Kitchen against outdoors: manometer at the back door",()=>"",2],["hg","Gas valve in HAND for two minutes: does the temperature still swing?",()=>"",2],
  ["bl","Open the blower section",(S,F)=>F.belt?"The motor hums along, and the belt lies in two pieces under it.":"The belt is tight, and the wheel turns the right way."],
  ["fi","Pull a filter and hold it against the light",(S,F)=>F.filter?"A gray mat. No light comes through.":"Clean. You see light through it."],
  ["aj","Airflow switch: ohms across its contact, fan running",(S,F)=>{const b=lp2(S.bp||0);return S.fan<.5?["The fan is off. Of course it is open now.",0]:F.aps?`OL. There are ${b} in. at its tubes, and the contact stays open.`:S.bp>.15?`0 \u03a9: closed, with ${b} in. at its tubes.`:`OL: open. But there are only ${b} in. at its tubes, so it does its job.`}],
  ["sp","Look through the window at the burner while it tries to light",(S,F)=>F.spark?"Dark. No spark, no click from the igniter. After ten seconds the gas valves shut again.":F.flame?"A spark, then a steady blue flame over the full length of the burner. After ten seconds it goes out again.":S.lit?`A steady blue flame, about ${S.fire>.5?"a foot":"a hand"} long.`:F.aps||F.belt?"Nothing happens. It never gets as far as the spark.":["It isn't trying to light just now.",0]],
  ["ig","Hold the spark lead near bare metal while it tries (insulated pliers)",(S,F)=>F.spark?"Nothing jumps over. 120 V go into the ignition transformer, and nothing comes out.":F.aps||F.belt?["It never gets as far as the spark.",0]:"A fat blue spark."],
  ["rd","Take the flame rod out",(S,F)=>F.flame?"White crust all over, and a hairline crack in the porcelain.":"Clean metal, whole porcelain."],
  ["gr","Look at the gas regulator in front of the unit",(S,F)=>F.gas?"Its gauge shows 4.2 in. The tag on the unit asks for at least 7. Somebody has turned its screw when the new range was hooked up.":"Its gauge shows 9 in., as the tag on the unit asks."],
  ["mg","Gas valve: DC volts at its coil",(S,F)=>S.st!=="mod"?["Under 5 V: low fire or shut. The loop doesn't have the valve now.",0]:`${ct1(5+10*S.cmd)} V. That asks for ${ctP(S.cmd)}.${F.modStuck?" And the flame stays as short as at low fire. The plunger is jammed.":" And the flame follows."}`],
  ["lk","Look up the burner's outdoor lockout on the panel",(S,F)=>`Burner off above ${F.oatLock?40:65}\u00b0F outside. The plan says 65.`],
  ["ex","Go up and look at the hood's exhaust fan",(S,F)=>F.exh?"It stands still, and its motor is as hot as a stove.":S.exh?"It runs, and hot greasy air comes out.":"It waits: the interlock only lets it run while the makeup air is proved."],
  ["sn","Look at the discharge sensor in the duct",(S,F)=>F.sens?"Right beside the probe a hole in the duct was never closed. Cold outdoor air blows onto it.":"The probe sits in the middle of the duct, and the hole around it is sealed."],
  ["tl","Look at the trend",(S,F)=>{const w=MAU.swing(S,1,240);return S.st!=="mod"?["The burner isn't running, so there is nothing to see.",0]:w>12?`A wild saw: up and down by ${ct0(w)}\u00b0F, and the gas valve runs from one end to the other.`:Math.abs(S.sd-MAU.V.sp)>4?"A straight line, but not where the setpoint is.":"Nearly straight, right on the setpoint."}]],
 prove:{aps:["aj"],belt:["bl"],filter:["fi"],spark:["ig","sp"],flame:["fl","rd"],gas:["gi","gr"],modStuck:["gm","mg"],sens:["da","sn"],oatLock:["lk"],exh:["ex"],tune:["hg","tl"]},
 sheetTip:"What the panel says, what your own tools say, and what the makers ask for. Put the tools on the colored dots. Gray means it has changed since.",
 sheetHow:["<b>It stops before the purge:</b> no proof of air. Belt, filters, tubes, then the switch itself.","<b>It purges, tries for ten seconds and locks out:</b> look through the window. No flame: spark or gas. A flame that goes out again: the flame rod doesn't see it.","<b>It burns, and the air is too cold with the output at 100%:</b> gas pressure in front of the unit, or a gas valve that doesn't move.","<b>The panel is happy, and the cook isn't:</b> put your own thermometer into the duct.","<b>The hood takes 4,400 CFM, the unit brings 4,000.</b> A little less in than out keeps the smell in the kitchen."],
 sheetRows(g){return LPSHEET.mau(this,g)}});

/* ================================================================ relief fan ================================================================ */
const REL=lpSim({id:"rel",speed:60,p:"lr_",name:"Relief fan",warm:3600,big:1,fine:.5,every:10,get parts(){return LPPARTS.rel},allParts:null,
 legend:[["#3b8fe6","Outdoor air"],["#8b9a9b","Air of the building"],[LPA.lc[1],"The loop: sensor, controller, drive"],["#7db7ff","Micromanometer"],["#ff8a5c","Amp clamp"]],
 tip:"Tap a part to read about it, a colored dot to put a tool there. Then let more outdoor air in and wait: the fan has its rules.",
 lamps:[["damp","Relief damper open","g"],["fan","Relief fan runs","g"],["hi","Over 0.12 in.: doors stand open","r"],["lo","Under 0: outdoor air leaks in","r"],["hand","Relief fan in HAND","a"]],
 loops:{r:{s:"L",n:"The relief fan"}},mark:(S,q)=>({x:S.hd.r,P:S.P}),
 sliders:[
  {k:"oa",l:"Outdoor air the air handler asks for",u:"%",min:10,max:100,step:5,v:20,n:[10,100],note:"20% is for the people. On a cool day it goes up to 100% and cools for free."},
  {k:"sp",l:"Pressure setpoint",u:" in.",min:.01,max:.1,step:.01,v:.05,n:[.03,.07]},
  {k:"pb",l:"Proportional band",u:" in.",min:.01,max:.2,step:.01,v:.05,n:[.03,.1],more:1,note:"P only: one band above the setpoint gives 100%."},
  {k:"ti",l:"Reset time (0 = none)",u:" min",min:0,max:12,step:1,v:0,n:[0,12],more:1,note:"Reset brings it down to the setpoint. The guideline does without: a small offset hurts nobody."}],
 faults:[["damper","Relief damper doesn't open"],["belt","Relief fan's belt broken"],["vfd","Relief fan's drive on a fault"],["vHand","Relief fan's drive left in HAND"],["ref","Outdoor probe plugged by a wasp nest"],["pick","Indoor tube ends above the ceiling"],["oaStuck","Outdoor damper stuck wide open"],["toilet","Exhaust fan of the toilets dead"],["tune","Loop tuned much too tight"]],
 scenarios:[{l:"Free cooling starts: 100% outdoor air",f:[],v:{oa:100},speed:60},{l:"The same day, and the relief damper stays shut",f:["damper"],v:{oa:100},speed:60},{l:"Wasps have built a nest in the outdoor probe",f:["ref"],v:{oa:50},speed:60},{l:"Relief fan forgotten in HAND, minimum outdoor air",f:["vHand"],v:{oa:20},speed:60}],
 startMsg(){return "The air handler brings in 20% outdoor air, and the building stands a little above the pressure outside. The relief fan rests."},
 pt:(S,V)=>[S.t,S.a,V.sp,S.L.out||0],
 val(id){const S=this.S,[k,a]=id.split(":");return k==="ma"?a==="dr"?S.P:S.s:k==="am"?S.amp:null},
 fmt(id,v){return id.startsWith("am")?`${ct1(v)} A`:`${lp3(v)} in.`},tol(id){return id.startsWith("am")?.4:.012},
 spots:[["ma:dr","between the lobby and outdoors, one hose through the door"],["ma:tx","on the tubes at the pressure sensor"],["am:r","around one wire of the relief fan's motor"]],
 get switches(){return this._sw||(this._sw=[...HXT.switches(["ma","am"]),this.handSw("r","The relief fan"),{g:"Try it",q:1,l:S=>S.door?"Shut the loading dock door":"Open the loading dock door",on:S=>!!S.door,act(sim){const S=sim.S;S.door=S.door?0:1;log(sim,S.door?"The big door in the back stands open. No fan can hold a pressure against that.":"The big door is shut again.")}},this.nameSw])},
 move(S){const F=this.F,g=q=>q>150?12+q/420:0;return {o:g(S.qo||0),s:46,r:g(20000-(S.qo||0)),q:g(S.qr||0),t:g(S.qt||0)*2,l:g(Math.abs(S.net||0)),f:330,x:F.belt?0:S.n*760,y:F.toilet?0:620}},
 reads(S){const V=this.V;if(this.mystery)return [["Entrance doors",S.blow?"stand open by themselves":S.P>.1?"hardly close":S.P<-.06?"hard to pull open":"normal"],["Outdoor air asked for",`${ct0(V.oa)}%`]];
  const l=S.net||0;return [["Building, outdoors = 0",`${lp3(S.P)}<small>in.</small>`],["On the screen",`${lp3(S.a)}<small>in.</small>`],["Relief fan",`${ct0(60*S.n)}<small>Hz</small>`],["Its motor",`${ct1(S.amp)}<small>A</small>`],["Outdoor air in",`${lpK(S.qo||0)}<small>CFM</small>`],["Relief air out",`${lpK(S.qr||0)}<small>CFM</small>`],["Toilet exhaust",`${lpK(S.qt||0)}<small>CFM</small>`],[l<0?"Leaks in":"Leaks out",`${lpK(Math.abs(l))}<small>CFM</small>`]]},
 status(S){const V=this.V,P=lp3(S.P);if(this.mystery)return `The air handler asks for ${ct0(V.oa)}% outdoor air. The entrance doors ${S.blow?"stand open by themselves":S.P<-.06?"are hard to pull open":"behave"}.`;
  const how=S.blow?"The doors stand open by themselves":S.P<-.06?"Doors are hard to pull open, and air leaks in at every gap":S.P<0?"A little air leaks in":S.P>.1?"Doors hardly close":"A little air leaks out, as it should";
  return `${P} in. ${how}. ${S.n>.02?`The relief fan runs at ${ct0(60*S.n)} Hz${S.dm<.05?" against a shut damper":""}.`:S.tH>0?`The output has been above 25% for ${Math.floor(S.tH/60)} min ${Math.floor(S.tH%60)} s; the fan starts after 7 minutes.`:S.dm>.5?"The relief damper is open, the fan rests.":"The relief fan rests."}`},
 lampOn(S){return {damp:S.dm>.05,fan:S.n>.02,hi:S.P>.12||!!S.blow,lo:S.P<-.005,hand:S.hd.r!=null||!this.mystery&&!!this.F.vHand}},
 cmp:{t:5400,keep:["door"]},
 tests:[["dr",(g,S)=>{const x=g("ma:dr");return x==null?"":`your meter ${lp3(x)}, screen ${lp3(S.a)} in.`}],["tx",(g,S)=>{const x=g("ma:tx"),d=g("ma:dr");return x==null?"":`${lp3(x)} in. arrive there${d==null?"":`, ${lp3(d)} at the door`}`}],["am",(g,S)=>{const x=g("am:r");return x==null||S.n<.05?"":`${ct1(x)} A at ${ct0(60*S.n)} Hz`}],
  ["hr",(g,S)=>{if(S.hd.r==null||S.hT.r<420)return "";const w=REL.swing(S,1,240);return w<.02?`it stands still at ${lp3(S.a)} in.`:`it still moves by ${lp3(w)} in.`}]],
 checks:[["dr","Building against outdoors: your micromanometer against the screen",()=>"",2],["tx","What arrives at the pressure sensor, against the meter at the door",()=>"",2],["am","Amps of the relief fan's motor while it runs",()=>"",2],["hr","Relief fan in HAND for seven minutes: does the pressure still swing?",()=>"",2],
  ["rf","Open the relief fan and look inside",(S,F)=>F.belt?"The motor turns, the wheel doesn't. The belt lies in the damper.":F.damper?`The blades stand shut${S.n>.02?", and the wheel turns against them":""}. The actuator has its signal, and its linkage has come off.`:S.dm>.5?`The damper stands open, the belt is tight${S.n>.02?", and air rushes past you":""}.`:"The damper is shut, the belt is tight, and nothing moves. The controller asks for nothing."],
  ["dv","Read the drive's display",(S,F)=>F.vfd?`A fault code: overvoltage. It has been waiting for somebody since the night. The controller asks for ${ct0(S.L.out||0)}%.`:F.vHand?`HAND, 60 Hz. The controller asks for ${ct0(S.L.out||0)}%, and the drive doesn't listen.`:S.n>.02?`AUTO, ${lpHz(S.n)}. That is what the controller asks for.`:"Ready, 0 Hz. The controller hasn't started it."],
  ["mp","Climb up and look at the outdoor probe",(S,F)=>F.ref?"Wasps have built a nest between the two plates. No air gets into the tube.":"Both plates are clean, and you can blow through the tube."],
  ["pk","Find the end of the indoor tube",(S,F)=>F.pick?"It ends above the ceiling tiles. Up there the fan of the air handler sucks, so it is always lower than in the lobby.":"A small plate on the lobby wall, away from the doors and the vents."],
  ["od","Look at the outdoor air damper of the air handler",(S,F,V)=>F.oaStuck?`It stands wide open. The air handler asks for ${ct0(V.oa)}%. The rod has jumped off its ball.`:`It stands at ${ctP(S.oa)}, as the air handler asks.`],
  ["tf","Toilets: hold a sheet of paper to the exhaust grille",(S,F)=>F.toilet?"It falls down. Up on the roof the fan stands still.":"It sticks."],
  ["tl","Look at the trend",S=>{const w=REL.swing(S,1,1500);return w>.05?`Up and down by ${lp2(w)} in., again and again, and the fan goes from one end to the other each time.`:"No regular swing."}]],
 prove:{damper:["rf"],belt:["rf","am"],vfd:["dv"],vHand:["dv"],ref:["mp",["dr","tx"]],pick:["pk",["dr","tx"]],oaStuck:["od"],toilet:["tf"],tune:["hr","tl"]},
 sheetTip:"The pressure of a building is tiny: 0.05 in. w.c. is about 2 thousandths of a psi. Only your own meter at the door tells you if the screen is right. Gray means it has changed since.",
 sheetHow:["<b>Screen and door agree, and the pressure is wrong:</b> the loop knows it and can't help it. Look at the fan, its damper, its drive, and at the air that comes in.","<b>They don't agree:</b> the tubes or the sensor. Measure at the sensor too. If the wrong pressure arrives there, it is a tube.","<b>Too much air in is not always the relief fan's fault:</b> look at the outdoor damper and the other exhaust fans.","<b>P only leaves an offset:</b> at 100% outdoor air this one ends at 0.08 in., not at 0.05. That is normal."],
 sheetRows(g){return LPSHEET.rel(this,g)}});
