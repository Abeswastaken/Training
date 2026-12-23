/* ============ AIRFLOW TRAINER: a house you test yourself ============
 The machine is in air_sim.js (AFM), the drawing in air_art.js (AFA). This file is the page around them: tools, switches, test sheet and charts, checks, part texts. */
SRC.gks=["Goodman GKS9 furnace: blower table (CFM at each external static pressure, without a filter), temperature rise 35 to 65\u00b0F","https://apps.goodmanmfg.com/brochures/files/54233b684b858SS-GKS9.pdf"];
SRC.gmh=["Goodman furnace manual: where to read static pressure (return between filter and blower, supply between furnace and coil)","https://www.manualslib.com/manual/716765/Goodman-Mh95.html?page=32"];
SRC.nci4=["ACHR News: four static pressure readings (filter up to 20%, coil 40%, supply duct 20% and return duct 20% of the fan's rating)","https://www.achrnews.com/articles/131530-duct-dynasty-four-essential-static-pressure-readings-for-diagnostics"];
SRC.mqtesp=["measureQuick: total external static pressure (most equipment is rated for 0.5 in. w.c., and over 70% of tested systems are above it)","https://support.measurequick.com/portal/en/kb/articles/total-external-static-pressure"];
SRC.mqdrop=["measureQuick: pressure drops of filters by MERV, coils and ducts","https://support.measurequick.com/portal/en/kb/articles/component-pressure-drops"];
SRC.mqcpt=["measureQuick: CFM per ton (400 as a rule, less in humid climates, more in dry ones)","https://support.measurequick.com/portal/en/kb/articles/cfm-per-ton"];
SRC.nci=["National Comfort Institute: measure and interpret static pressures","https://trutechtools.com/content/brands/testo/documents/National%20Comfort%20Institute%20-%20Measure%20and%20Interpret%20Static%20Pressures.pdf"];
SRC.fanlaw=["HVAC School: the three fan laws and fan curves","https://hvacrschool.com/the-3-fan-laws-and-fan-curve-charts"];
SRC.ecm=["HVAC School: how blowers behave (a PSC motor loses airflow and watts as static rises, a constant-airflow motor speeds up and draws more)","https://hvacrschool.com/blowers-props-and-how-they-behave-or-misbehave"];
SRC.manD=["Energy Vanguard: sizing ducts (Manual D limits: 900 feet a minute in supply ducts, 700 in returns)","https://energyvanguard.com/blog/duct-design-5-sizing-ducts"];
SRC.temd=["The Engineering Mindset: duct sizing and design (round duct, smooth bends, friction and fittings)","https://theengineeringmindset.com/ductwork-sizing-calculation-and-design-for-efficiency/"];
SRC.cptEV=["Energy Vanguard: the right airflow for an air conditioner","https://energyvanguard.com/blog/whats-the-correct-air-flow-for-an-air-conditioner"];
SRC.bal=["Contracting Business: how to balance a home's air system (hood every register, damper the ones over 110%, all within 10%, static last)","https://www.contractingbusiness.com/service/how-balance-residential-hvac-system"];
SRC.xfer=["Building America: transfer grilles (closed rooms within 3 Pa of the house, 1 square inch of free area for each CFM)","https://basc.pnnl.gov/resource-guides/transfer-grilles"];
SRC.ucut=["Energy Vanguard: can a door undercut work as a return path?","https://www.energyvanguard.com/blog/can-door-undercuts-work-as-return-air-pathways"];
SRC.heq=["Engineering ToolBox: air heat equations (1.08 \u00d7 CFM \u00d7 \u0394T, 0.68 \u00d7 CFM \u00d7 \u0394grains)","https://engineeringtoolbox.com/cooling-heating-equations-d_747.html"];
SRC.split=["Proctor Engineering: target temperature split for each return temperature and humidity (within 3\u00b0F is fine)","https://www.proctoreng.com/dnld/Temp_airflow.pdf"];
SRC.psylib=["PsychroLib: moist air formulas from the ASHRAE Handbook","https://github.com/psychrometrics/psychrolib"];
SRC.lowair=["HVAC School: what happens when the evaporator gets less air (colder coil, more moisture out, less capacity, ice)","https://hvacrschool.com/impacts-of-decreasing-evaporator-air-flow/"];
SRC.ev32=["HVAC School: why the evaporator has to stay above 32\u00b0F","https://www.hvacrschool.com/32-saturation-evap-temperature"];

PHOTOS.air={filt:[gimg("furnace filter rack dirty pleated filter")],blow:[gimg("furnace blower wheel packed with dust")],furn:[gimg("upflow gas furnace with evaporator coil closet")],ecoil:[gimg("dirty evaporator A coil underside")],
 plen:[gimg("supply plenum static pressure test port")],trunk:[gimg("insulated supply trunk duct attic")],flex:[gimg("crushed flex duct attic")],damp:[gimg("round duct manual balancing damper quadrant handle")],reg:[gimg("ceiling supply register lever")],
 rgrille:[gimg("ceiling return air filter grille")],rduct:[gimg("return duct leak attic")],mano:[gimg("dual port manometer static pressure tips furnace")],hood:[gimg("flow hood balometer ceiling register")],thermo:[gimg("HVAC psychrometer probe duct supply return")],
 tstat:[gimg("digital thermostat hallway")],lines:[gimg("frozen suction line evaporator coil")],attic:[gimg("attic ductwork insulation")],rooms:[gimg("room by room airflow manual j")],door:[gimg("bedroom door undercut return air")],xfer:[gimg("transfer grille above bedroom door")]};

const afMain=sim=>Object.prototype.hasOwnProperty.call(sim,"faults");
/* the drawing doesn't show a hidden fault until the look that finds it has been taken */
const afSeen=sim=>{const m=sim.mystery;if(!m)return sim.F;const F=Object.assign({},sim.F),d=sim.call&&sim.call.did||{};if(!AFLOOK[m[0]]||!d[AFLOOK[m[0]]])F[m[0]]=false;return F};
/* the look (not the measurement) that finds each fault */
const AFLOOK={filterDirty:"fl",hiMerv:"fl",grille2:"gr",smallRet:"rs",coilDirty:"cl",wheelDirty:"wh",capWeak:"cp",wrongTap:"sp",ecmSet:"sp",crushed:"at",disc:"at",closedRegs:"rg",noPath:"rg",supplyLeak:"at",returnLeak:"at",lowCharge:"gg"};
const AFN={sp:["","low","medium-low","medium","high"],rooms:["Living room","Kitchen","Bedroom 1","Bedroom 2"]};
const af0=x=>Math.round(x).toLocaleString("en-US"),afu=(v,u)=>`${v}<small>${u}</small>`;

const AIR={id:"air",p:"a_",name:"House air system",txvOnly:[],hidden:[],svcS:{},sheet:AFS,at:1,
 legend:[["#4a97e6","Cold air",1],["#8799a6","Room air",1],["#e27a35","Hot air",1],["#ffd34d","Where the picked tool can go"]],
 tip:"Pick a tool below the house, then tap where it goes. Tap a damper to close it a little, or a bedroom door to shut it. Anything else you tap tells you what it does.",
 lamps:[["call","Thermostat calls","g"],["fan","Blower","g"],["cool","Compressor","g"],["heat","Burners","a"],["ice","Ice on the coil","r"],["lim","High limit open","r"]],
 sliders:[
  {k:"set",l:"Thermostat",u:"\u00b0F",min:60,max:85,step:1,v:75,n:[68,78],note:"In the hall. Turn it far down (or up, in heat mode) to keep the equipment running while you test."},
  {k:"out",l:"Outdoor temperature",u:"\u00b0F",min:-10,max:110,step:1,v:95,note:"The attic is about 25 degrees hotter than outdoors on a sunny day."},
  {k:"d0",l:"Damper: living room",u:"\u00b0 closed",min:0,max:90,step:1,v:21,n:[0,45],note:"The handle outside shows the blade inside: 0 is wide open, 90 is shut."},
  {k:"d1",l:"Damper: kitchen",u:"\u00b0 closed",min:0,max:90,step:1,v:21,n:[0,45]},
  {k:"d2",l:"Damper: Bedroom 1",u:"\u00b0 closed",min:0,max:90,step:1,v:16,n:[0,45],note:"Bedroom 2 has no damper. It sits at the end of the longest run and gets too little as it is."},
  {k:"ret",l:"Return duct",u:" in. round",min:12,max:20,step:1,v:18,n:[16,20],note:"3 tons need 1,200 CFM. To stay under 700 feet a minute that takes 18 in."},
  {k:"merv",l:"Filter",u:"",f:v=>`MERV ${v}`,min:4,max:16,step:1,v:8,n:[4,13],note:"16 \u00d7 25 in. The higher the number, the finer it filters, and the more pressure it takes."},
  {k:"tap",l:"Cooling speed (PSC motor)",u:"",f:v=>AFN.sp[v],min:1,max:4,step:1,v:4,n:[4,4],show:S=>S.motor==="psc",note:"Which wire of the motor is connected. The maker's table gives the CFM for each."},
  {k:"cpt",l:"Cooling airflow (constant-airflow motor)",u:" CFM a ton",min:250,max:450,step:10,v:400,n:[350,450],show:S=>S.motor==="ecm",note:"Set with switches on the control board. 400 as a rule, 350 where it is humid, up to 450 where it is dry."},
  {k:"htap",l:"Heating speed (PSC motor)",u:"",f:v=>AFN.sp[v],min:1,max:4,step:1,v:3,n:[3,4],show:S=>S.motor==="psc",note:"It has to keep the temperature rise between 35 and 65\u00b0F.",more:1},
  {k:"dew",l:"Outdoor dew point",u:"\u00b0F",min:20,max:78,step:1,v:65,note:"65 and up feels muggy. Below 50 is dry.",more:1},
  {k:"lat",l:"Moisture from people, cooking and showers",u:" lb a day",min:5,max:40,step:1,v:18,n:[8,25],note:"A family of four gives off something like 15 to 20 lb of water a day.",more:1}],
 faults:[["filterDirty","Filter plugged with dust"],["hiMerv","Filter too fine for its size (1 in. MERV 16)"],["grille2","Forgotten second filter in the return grille"],["smallRet","Return duct too small"],["coilDirty","Cooling coil plugged with dust"],
  ["wheelDirty","Blower wheel packed with dust"],["capWeak","Blower motor's capacitor is weak"],["wrongTap","Blower wired to its low speed"],["ecmSet","Blower set up for 2 tons"],
  ["crushed","Flex duct to Bedroom 2 crushed"],["disc","Duct to Bedroom 1 came off"],["closedRegs","Bedroom registers pushed shut"],["noPath","Transfer grilles over the bedroom doors covered"],["supplyLeak","Supply trunk leaks into the attic"],["returnLeak","Return duct sucks in attic air"],["lowCharge","Low on refrigerant (the air is fine)"]],
 na(k){return this.S.motor==="ecm"?k==="capWeak"||k==="wrongTap":k==="ecmSet"},
 scenarios:[
  {l:"Iced coil: plugged MERV 13 filter, small return, bedrooms shut off, thermostat at 62 on a mild night",f:["filterDirty","smallRet","closedRegs"],v:{merv:13,set:62,out:74,dew:62},s:{pre:.1,nf:3}},
  {l:"Furnace that trips on its limit: packed blower wheel, plugged coil",f:["wheelDirty","coilDirty"],v:{out:12,set:72},s:{mode:"heat",pre:2,nf:2}},
  {l:"The new motor hides it: plugged filter and small return, and still nearly 1,200 CFM",f:["filterDirty","smallRet"],v:{},s:{motor:"ecm",pre:3,nf:2}},
  {l:"Ducts leak on both sides on a muggy day",f:["supplyLeak","returnLeak"],v:{dew:75,out:93},s:{pre:8,nf:2}}],
 startMsg(){return "A 3-ton air conditioner on a gas furnace. Ducts in the attic, one return grille in the hall ceiling. Everything is healthy to start with."},
 init(){const o=afMain(this)&&this.S||{},S=AFM.house.init(this.V);S.dead=null;if(this.V.out<58)S.mode="heat";this.live(S,{},3);S.m={};S.off={};["labels","view","tool"].forEach(k=>{if(o[k]!==undefined)S[k]=o[k]});return S},
 /* let a house that was comfortable run for some hours */
 live(S,F,h){const heat=S.mode==="heat",t=this.V.set+(heat?-.5:.8);S.T=S.T.map(()=>t);S.W=AFM.air.W(t,heat?.3:.48);S.hall=t;S.call=S.comp=S.fire=S.lim=false;S.ice=0;AFM.house.settle(S,F,this.V,h)},
 /* hours that have passed with the fault in place before you arrive. With nf faults it waits for the last one */
 prep(){const S=this.S,h=S.pre;if(!h||this.faults.filter(f=>this.F[f[0]]).length<(S.nf||1))return;delete S.pre;delete S.nf;this.live(S,this.F,h)},
 /* some faults only exist on one kind of blower motor: fit it, and put the old one back when the fault is cleared */
 onFault(k,on){const S=this.S,need={ecmSet:"ecm",capWeak:"psc",wrongTap:"psc"},m=need[k],main=afMain(this);
  if(on&&m){if(main)Object.keys(need).forEach(o=>{if(need[o]!==m&&this.F[o])setFault(this,o,false,true)});
   if(S.motor!==m){const old=S.motor;this.motor(m);S.motor0=old;if(main&&!this.call)log(this,m==="ecm"?"This one only happens to a constant-airflow motor, so the furnace has one now.":"This one only happens to a PSC motor, so the furnace has one now.","w")}}
  else if(!on&&m&&S.motor0&&!Object.keys(need).some(o=>o!==k&&this.F[o])){this.motor(S.motor0);S.motor0=""}
  this.prep()},
 motor(m){this.S.motor=m;if(this===cur)renderControls()},
 /* taps on the drawing: tool:x picks a tool, jack:x picks up a hose, m: h: t: say where it goes */
 go(id){const S=this.S,[k,a]=id.split(":"),nm=(l,x)=>l.find(y=>y[0]===x)[1],P=AFM.house;
  if(k==="tool"){if(S.tool===a)openPart(a==="temp"?"thermo":a);else S.tool=a}
  else if(k==="jack"){S.tool="mano";if(S.hand===a&&S[a]!=="open")this.put(a,"open");S.hand=a}
  else if(k==="m"){const c=S.red===a?"red":S.blue===a?"blue":"";if(c){S.hand=c;this.put(c,"open")}else{this.put(S.hand,a);const o=S.hand==="red"?"blue":"red";if(S[o]==="open")S.hand=o}}
  else if(k==="h")this.put("hood",S.hood===a?"":a);
  else if(k==="t"){const c=S.pa===a?"pa":S.pb===a?"pb":"";if(c){S.hp=c;this.put(c,"")}else{this.put(S.hp,a);S.hp=S.hp==="pa"?"pb":"pa"}}
  else if(k==="door"){S.door[+a]=S.door[+a]?0:1;log(this,`Bedroom ${+a+1}'s door is ${S.door[+a]?"open":"shut"}.`)}
  else if(k==="damp"){const v=this.V["d"+a],n=v>=70?0:Math.floor(v/10+1)*10;this.V["d"+a]=n;log(this,`${AFN.rooms[+a]} damper: ${n?`${n}\u00b0 closed`:"wide open"}.`);if(this===cur&&tab==="controls")renderControls();fwCmpSync()}
  syncSwitches()},
 put(w,a){const S=this.S;if(S[w]===a)return;S[w]=a;S.mvT=S.t;const L=AFM.house,n=w==="red"||w==="blue"?`${w==="red"?"Red hose (+)":"Blue hose (\u2212)"}: ${L.PORT.find(x=>x[0]===a)[1]}.`:w==="hood"?a?`Flow hood on the ${L.HOOD.find(x=>x[0]===a)[1]}.`:"Flow hood put away.":`Thermo-hygrometer ${w==="pa"?1:2}: ${L.SPOT.find(x=>x[0]===a)[1]}.`;log(this,n)},
 switches:[
  {g:"Thermostat",q:1,label:"Mode",opts:[["cool","cool"],["heat","heat"],["off","off"]],get:S=>S.mode,set(sim,v){const S=sim.S,V=sim.V;S.mode=v;if(!(sim.call&&!sim.call.done)){if(v==="heat"&&V.out>60){V.out=25;V.set=70;S.T=S.T.map(()=>68);S.W=AFM.air.W(68,.3)}if(v==="cool"&&V.out<70){V.out=95;V.set=75;S.T=S.T.map(()=>76.5);S.W=AFM.air.W(76,.48)}if(sim===cur)renderControls()}log(sim,`Thermostat set to ${v}.${v==="heat"&&V.out===25?" It is 25\u00b0F outside now.":""}`)}},
  {g:"Thermostat",q:1,l:S=>`Fan: ${S.fan}`,on:S=>S.fan==="on",act(sim){const S=sim.S;S.fan=S.fan==="on"?"auto":"on";log(sim,S.fan==="on"?"Fan switch on: the blower runs all the time.":"Fan switch on auto: the blower follows the equipment.")}},
  {g:"Tools",q:1,label:"Red hose (+)",opts:AFM.house.PORT,get:S=>S.red,set(sim,v){sim.S.tool="mano";sim.put("red",v)}},
  {g:"Tools",q:1,label:"Blue hose (\u2212)",opts:AFM.house.PORT,get:S=>S.blue,set(sim,v){sim.S.tool="mano";sim.put("blue",v)}},
  {g:"Tools",q:1,label:"Flow hood",opts:AFM.house.HOOD,get:S=>S.hood,set(sim,v){sim.S.tool="hood";sim.put("hood",v)}},
  {g:"Tools",q:1,label:"Thermo-hygrometer 1",opts:AFM.house.SPOT,get:S=>S.pa,set(sim,v){sim.S.tool="temp";sim.put("pa",v)}},
  {g:"Tools",q:1,label:"Thermo-hygrometer 2",opts:AFM.house.SPOT,get:S=>S.pb,set(sim,v){sim.S.tool="temp";sim.put("pb",v)}},
  {g:"Bedroom doors",q:1,l:S=>`Bedroom 1: ${S.door[0]?"open":"shut"}`,on:S=>!S.door[0],act(sim){sim.go("door:0")}},
  {g:"Bedroom doors",q:1,l:S=>`Bedroom 2: ${S.door[1]?"open":"shut"}`,on:S=>!S.door[1],act(sim){sim.go("door:1")}},
  {g:"Equipment",label:"Blower motor",opts:[["psc","PSC (four speeds)"],["ecm","constant airflow (ECM)"]],get:S=>S.motor,set(sim,v){if(sim.call&&!sim.call.done){log(sim,"Finish the service call before you swap the motor.","w");return}sim.motor(v);log(sim,v==="ecm"?"Constant-airflow motor: it speeds up until it gets the airflow it is set for.":"PSC motor: one steady speed for each wire.")}},
  {g:"Equipment",label:"Filter thickness",opts:[["1","1 in."],["4","4 in. media filter"]],get:S=>S.deep?"4":"1",set(sim,v){sim.S.deep=v==="4";log(sim,sim.S.deep?"4 in. media filter: deep folds, about four times the paper, less than half the pressure drop.":"1 in. pleated filter.")}},
  {g:"Drawing",label:"Duct color",opts:[["","none: arrows show the temperature"],["p","pressure: blue pulls, orange pushes"]],get:S=>S.view||"",set(sim,v){sim.S.view=v}},
  {g:"Drawing",l:S=>`Names: ${S.labels===false?"off":"on"}`,on:S=>S.labels!==false,act(sim){sim.S.labels=sim.S.labels===false}}],
 actions:[{id:"thaw",q:1,l:"Thaw the coil (cooling off, fan on)",show:S=>S.ice>.05&&!(S.mode==="off"&&S.fan==="on"),act(sim){sim.S.mode="off";sim.S.fan="on";log(sim,"Cooling off, fan on. The ice melts into the drain pan. It takes about an hour.","w");syncSwitches()}},
  {id:"away",l:"Put all the tools away",show:S=>S.red!=="open"||S.blue!=="open"||!!S.hood||!!S.pa||!!S.pb,act(sim){Object.assign(sim.S,{red:"open",blue:"open",hand:"red",hood:"",pa:"",pb:"",hp:"pa"});log(sim,"Tools packed up. Put the plugs back in the test holes.");syncSwitches()}}],
 resets(){return []},
 reads(S){const V=this.V,r=(S.rh||0)*100;
  if(this.mystery)return [["Thermostat",`${V.set}\u00b0F<small>set, ${(S.hall??S.T[0]).toFixed(0)} now</small>`],["Outdoors",`${Math.round(V.out)}\u00b0F`],["Humidity inside",`${Math.round(r)}%`],["Equipment",this.stText(S)]];
  const on=S.blow&&S.q>60,lo=Math.min(...S.T),hi=Math.max(...S.T),cool=S.mode!=="heat";
  return [["External static",on?afu(S.s.toFixed(2),"in. w.c."):"\u2014"],["Airflow",on?afu(af0(S.q),"CFM"):"\u2014"],cool?["For each ton",on&&S.comp?afu(af0(S.q/AFM.TONS),"CFM"):"\u2014"]:["Temperature rise",on&&S.fire&&S.heatT>60?`${(S.Tsup-S.Tret).toFixed(0)}\u00b0F`:"\u2014"],["Blower",on?`${af0(S.watts)} W`:"off"],
   ["Return, supply",on?`${S.Tret.toFixed(0)}, ${S.Tsup.toFixed(0)}\u00b0F`:"\u2014"],["Registers",on?afu(af0(S.fl.reduce((a,b)=>a+b,0)),"CFM"):"\u2014"],["Rooms",`${lo.toFixed(0)} to ${hi.toFixed(0)}\u00b0F`],["Humidity",`${Math.round(r)}%`]]},
 stText(S){return S.lim?"burners off, blower on":S.comp?"cooling":S.fire?S.blow?"heating":"burners lit":S.blow?"blower only":S.call?"starting":S.mode==="off"?"off":"resting"},
 status(S){if(!this.mystery)return AFM.house.say(S,this.F,this.V);const w={cool:"Cooling.",heat:"Heating.",off:"The thermostat is off."}[S.mode],x=[];
  x.push(S.comp?"It cools, and the blower runs.":S.fire?S.blow?"The burners are lit and the blower runs.":"The burners are lit. The blower starts in a moment.":S.blow?S.lim?"The burners have gone out and the blower keeps running.":"Only the blower runs.":S.mode==="off"?w:"It rests.");
  if(S.ice>.12)x.push("There is frost on the big refrigerant line.");if(![S.m.D,S.m.P,S.m.H,S.m.A].some(o=>o&&Object.keys(o).length))x.push("Start by measuring: static pressure or the flow hood.");return x.join(" ")},
 lampOn:S=>({call:S.call,fan:S.blow,cool:S.comp,heat:S.fire,ice:S.ice>.12,lim:S.lim}),
 cmp:{t:10800,keep:["mode","motor","deep","door","fan"],pick:S=>S.comp?S.runT>400?.9:.3:S.fire?S.heatT>150?.9:.3:.05},
 checks:[
  ["tesp","Static pressure across the furnace: P2 to P3",()=>"",2],["fd","Across the filter: P1 to P2",()=>"",2],["cd","Across the coil: P3 to P4",()=>"",2],["rd","Return duct: P1 against the room",()=>"",2],["sd","Supply ducts: P4 against the room",()=>"",2],
  ["hood","Flow hood on all four registers",()=>"",2],["grt","Return air at the grille and at the furnace",()=>"",2],["split","Return air at the furnace and supply air after the coil",()=>"",2],["dr","Under a shut bedroom door, against the hall",()=>"",2],
  ["fl","Slide the filter out",(S,F,V)=>F.filterDirty?`MERV ${V.merv}, covered with grey felt and bent toward the blower. No light gets through.`:F.hiMerv?"Clean and new. The frame says 16 \u00d7 25 \u00d7 1, MERV 16.":`Clean. The frame says 16 \u00d7 25 \u00d7 ${S.deep?4:1}, MERV ${V.merv}.`],
  ["gr","Open the return grille and look up",(S,F)=>F.grille2?"A second filter sits in the grille, black with dust.":"Nothing in there but a clean duct."],
  ["rs","Measure the return duct",(S,F,V)=>{const d=F.smallRet?14:V.ret,v=AFM.vel(1200,d);return `${F.smallRet?"One 14 in. flex duct":`${d} in. round metal`} for 3 tons. ${af0(1200)} CFM would move through it at ${af0(v)} feet a minute${v>710?", and a return should stay under 700.":", which is fine for a return."}`}],
  ["wh","Take the blower door off and look at the wheel",(S,F)=>F.wheelDirty?"The blades are packed. You can't see the scoop in them any more.":"Clean. Every blade has its scoop."],
  ["cp","Test the blower motor's capacitor",(S,F)=>S.motor==="ecm"?["This motor has no run capacitor.",0]:F.capWeak?"The label says 10 \u00b5F. It measures 6.1.":"The label says 10 \u00b5F. It measures 9.8."],
  ["sp","Control board: which speed is it set to?",(S,F,V)=>S.motor==="ecm"?`The switches are set for ${af0(F.ecmSet?800:V.cpt*3)} CFM. The outdoor unit is ${AFM.TONS} tons.`:F.wrongTap?"The motor's low speed wire is on the terminal for both cooling and heating. The high and medium wires are parked.":`Cooling uses the ${AFN.sp[V.tap]} speed, heating the ${AFN.sp[V.htap]} speed.`],
  ["cl","Open the coil box and look at the coil from below",(S,F)=>S.ice>.35?["A block of ice. Thaw it first.",0]:F.coilDirty?"A mat of dust and hair covers the side where the air goes in.":S.comp?"Clean fins, and water runs down them into the pan.":"Clean fins."],
  ["rg","Walk through the rooms: registers, grilles, doors",(S,F)=>`${F.closedRegs?"In both bedrooms the lever on the register is pushed shut.":"All four registers are open."} ${F.noPath?"Cardboard is taped over the transfer grilles above the bedroom doors.":"The transfer grilles above the bedroom doors are clear."}`,1],
  ["at","Go up in the attic and follow the ducts",(S,F)=>F.crushed?"A box of Christmas decorations sits on the flex duct to Bedroom 2 and has pressed it flat.":F.disc?`The pipe to Bedroom 1 has come off its boot.${S.blow?" It blows across the insulation.":""}`:F.supplyLeak?`Two seams of the supply trunk are open, and the tape hangs down.${S.blow?" You feel the air blowing out from three feet away.":""}`:F.returnLeak?`A joint in the return duct has a gap as wide as a hand.${S.blow?" It pulls a tissue in.":""}`:"All the ducts are connected, sealed and wrapped. The flex is pulled tight."],
  ["gg","Gauges and a pipe thermometer at the outdoor unit",(S,F)=>!S.comp||S.runT<240?["The compressor has to run for a few minutes first.",0]:F.lowCharge?`The refrigerant boils at ${Math.round(S.Te)}\u00b0F, and the big line is ${Math.round(28+(S.Tret-75)*.6)} degrees warmer than that. The coil is starved: low on refrigerant.`:`The refrigerant boils at ${Math.round(S.Te)}\u00b0F, superheat 10, subcooling 10. The charge is right.`]],
 prove:{filterDirty:[["fd","fl"]],hiMerv:[["fd","fl"]],grille2:[["rd","gr"]],smallRet:[["rd","rs"]],coilDirty:[["cd","cl"]],wheelDirty:[["tesp","wh"]],capWeak:[["tesp","cp"]],wrongTap:[["tesp","sp"]],ecmSet:[["tesp","sp"]],crushed:[["hood","at"]],disc:[["hood","at"]],closedRegs:[["hood","rg"],["sd","rg"]],noPath:[["dr","rg"]],supplyLeak:[["hood","at"]],returnLeak:[["grt","at"]],lowCharge:[["tesp","gg"],["hood","gg"]]},
 step(dt){const S=this.S;if(S.pre){delete S.nf;this.prep();if(S.pre){this.live(S,this.F,S.pre);delete S.pre}}
  AFM.house.step(S,this.F,this.V,dt,(t,c,how)=>{if(this.mystery&&how){if(how==="m"||how==="rh")return;if(how==="ice")t="Frost shows on the big refrigerant line.";if(how==="lim")t="The burners go out. The blower keeps running."}log(this,t,c)});
  if(afMain(this))this.measure()},
 /* the air side as it is set now. A reading that was taken at another setting is out of date */
 mkey(){const S=this.S,V=this.V;if(S.blow)S.sk=AFM.house.speed(S,this.F,V)||String(Math.round(AFM.house.target(S,this.F,V)));return [S.sk,S.motor,S.deep,S.door.join(""),V.d0,V.d1,V.d2,V.d3,V.ret,V.merv,Math.round(S.ice*6),this.faults.filter(f=>this.F[f[0]]).map(f=>f[0]).join()].join("|")},
 /* the test sheet fills itself with whatever the tools read, once they have been in place for a moment and the blower is up to speed */
 measure(){const S=this.S,H=AFM.house,m=S.m;if(S.t-(S.mvT||0)<2||!S.blow||S.runT<20)return;const k=this.mkey(),pt=x=>/^p\d$/.test(x),r=S.red,b=S.blue,v=H.mano(S),D=m.D||(m.D={}),P=m.P||(m.P={}),W=m.H||(m.H={}),A=m.A||(m.A={}),ok=x=>x&&x.k===k,did=(id,x,u)=>{if(x!=null)fwDid(this,id,u(x))},wc=x=>`${Math.abs(x).toFixed(2)} in. w.c.`;
  if(pt(r)&&pt(b)&&r!==b)D[r+b]={v,k};else if(b==="open"&&r!=="open")P[r]={v,k};else if(r==="open"&&b!=="open")P[b]={v:-v,k};
  const g=(x,y)=>ok(D[x+y])?D[x+y].v:ok(D[y+x])?-D[y+x].v:ok(P[x])&&ok(P[y])?P[x].v-P[y].v:null,o=x=>ok(P[x])?P[x].v:null;
  did("tesp",g("p3","p2"),wc);did("fd",g("p1","p2"),wc);did("cd",g("p3","p4"),wc);did("rd",o("p1"),wc);did("sd",o("p4"),wc);
  [0,1].forEach(i=>{if(!S.door[i])did("dr",o("d"+(i+1)),x=>`${Math.abs(x*AFM.PA).toFixed(1)} Pa`)});
  if(S.hood)W[S.hood]={v:H.hood(S),k};const h=[0,1,2,3].map(i=>W["r"+i]);if(h.every(ok))did("hood",h.reduce((a,x)=>a+x.v,0),x=>`${af0(x)} CFM together`);
  /* air: a probe's reading counts while the equipment runs steadily */
  const on=S.comp&&S.runT>240?"c":S.fire&&S.heatT>150?"h":S.fan==="on"&&!S.comp&&!S.fire?"f":"",kt=k+S.mode;if(!on)return;
  ["pa","pb"].forEach(q=>{const x=S[q];if(x){const [t,w]=H.spot(S,this.V,x);A[x]={t,w,k:kt,on}}});const both=(x,y)=>A[x]&&A[y]&&A[x].k===kt&&A[y].k===kt?A[y].t-A[x].t:null;
  did("grt",both("grl","ret"),x=>`${Math.abs(x).toFixed(1)}\u00b0F apart`);if(on!=="f")did("split",both("ret","sup"),x=>`${Math.abs(x).toFixed(1)}\u00b0F`)},
 draw(dt){const S=this.S,F=afSeen(this),V=this.V,p=this.p;S.ang=((S.ang||0)+(dt||0)*Math.min(900,S.q*.7))%360;HA.set(p,AFA.look(S,F,V,{pres:S.view==="p"&&!this.mystery,ang:S.ang}));AFA.move(p,AFA.air2(S,F,V),dt||0,S.off||(S.off={}))},
 boom(){return {t:"",b:"",wreck:0}},
 parts:{
  rgrille:{n:"Return grille",s:"Where the house's air goes back to the furnace.",w:"One big grille in the hall ceiling. All 1,200 CFM go through it.",y:"Every room has to get its air back to this grille: through open doors, or through a transfer grille when a door is shut.",
   f:"Whistles or rattles when it is too small. Look behind it: somebody may have put a second filter up there years ago and forgotten it.",src:["nci4"],faults:["grille2"]},
  rduct:{n:"Return duct",s:"Pulls the air back to the furnace.",w:"Here 18 in. round, across the attic and down beside the furnace. The air in it is below room pressure all the way.",y:"P1 tells how hard the blower has to pull: up to about 0.1 in. w.c. is fine. Keep the air under 700 feet a minute.",
   f:"Too small: P1 climbs and it hisses. A gap in the attic: it pulls in 120\u00b0F air, so the air at the furnace is warmer than the air at the grille.",src:["manD","nci4","temd"],faults:["smallRet","returnLeak"]},
  filt:{n:"Filter",s:"Keeps dust out of the blower and the coil.",w:"16 \u00d7 25 \u00d7 1 in., in a rack on the side of the furnace. The MERV number says how fine it filters.",y:"P1 to P2 is the filter's pressure drop. About 0.1 in. w.c. (20% of the furnace's rating) is what the budget allows. A clean 1 in. MERV 13 takes 0.15 to 0.30.",
   f:"Loaded with dust it can take more than the rest of the system together. A 4 in. filter has more paper and takes less than half as much.",src:["mqdrop","nci4"],faults:["filterDirty","hiMerv"]},
  blow:{n:"Blower",s:"Moves all the air.",w:"A squirrel-cage wheel on a motor. A PSC motor runs at one steady speed for each of its wires. A constant-airflow motor (ECM) speeds up until it gets the CFM it was set for.",
   y:"The maker's table gives the CFM for each speed and each static pressure. PSC: more static, less air, fewer watts. Constant airflow: more static, the same air, more watts, up to its limit.",
   f:"Little air at low static means the blower is the problem: a packed wheel, a weak capacitor, the wrong speed. Little air at high static means something is in its way.",src:["gks","fanlaw","ecm"],faults:["wheelDirty","capWeak","wrongTap","ecmSet"]},
  furn:{n:"Furnace",s:"70,000 Btu/h in, 64,400 out.",w:"The blower pushes the air up between the hot steel cells of the heat exchanger. The maker rates it for 0.5 in. w.c. of external static pressure.",
   y:"Heating is a second way to find the airflow: CFM = Btu/h out \u00f7 (1.08 \u00d7 temperature rise). This furnace has to stay between 35 and 65\u00b0F of rise.",
   f:"Too little air: the rise goes over the plate, and in the end the high limit opens. The burners go out, the blower cools the furnace, and it all starts again.",src:["gks","gmh","heq"],faults:[]},
  ecoil:{n:"Cooling coil",s:"Cools and dries the air.",w:"Two slabs of fins and copper tubes in an A, in a box on top of the furnace. The air comes in from below. Water drips into the pan.",
   y:"P3 to P4 is its pressure drop: about 0.2 in. w.c. when it is clean and wet. It belongs to the external static, because the furnace maker didn't count it.",
   f:"Dust collects on the underside, where nobody looks. With too little air, or too little refrigerant, the coil falls below 32\u00b0F and turns into a block of ice.",src:["mqdrop","nci4","lowair","ev32"],faults:["coilDirty"]},
  lines:{n:"Refrigerant lines",s:"To and from the unit outdoors.",w:"The big line with the black foam brings cold gas back to the compressor. The thin bare one brings liquid to the coil.",
   y:"Not part of the air side, but the big line tells you about it: in cooling it should be cold and sweaty.",f:"Frost on the big line means that the coil is below 32\u00b0F. Too little air is the first suspect, a low charge the second. Put gauges on only after the airflow is right.",src:["lowair","ev32"],faults:["lowCharge"]},
  plen:{n:"Supply plenum",s:"The box on top of the coil.",w:"Sheet metal, with the trunk leaving from its side.",y:"P4 is here: the pressure that is left to push the air through the supply ducts. About 0.1 in. w.c. is normal.",f:"High: something in the ducts or at the registers is shut. Low: a big leak, or little air to begin with.",src:["nci4","nci"],faults:[]},
  trunk:{n:"Supply trunk",s:"Carries the cold or hot air across the attic.",w:"Wrapped sheet metal. It gets smaller after the big rooms, so the air keeps its speed.",y:"Each branch takes the air that comes easily. The rooms at the end get what is left, unless somebody balances it.",
   f:"Open seams blow the air you paid for into the attic. Static pressure looks good, the maker's table looks good, and the registers together give much less.",src:["manD","temd"],faults:["supplyLeak"]},
  damp:{n:"Balancing damper",s:"A plate that holds one branch back.",w:"The handle outside stands the way the blade stands inside: along the pipe is open, across it is shut. A wing nut locks it.",
   y:"Close it a little on the rooms that get too much, and the air goes to the others. The first 20 degrees do little. Most of it happens between 30 and 60.",f:"Closing dampers adds static pressure. Measure it again when you are done.",src:["bal"],faults:["disc"]},
  flex:{n:"Flex duct",s:"The long run to Bedroom 2.",w:"A wire spiral with plastic skin and insulation. Quick to install, and easy to install badly.",y:"Pulled tight and held up every few feet it works. It still takes more pressure than smooth metal, and this is the longest run.",
   f:"Pressed flat, kinked or left loose it can cut a room's air to a fraction. The rest of the house barely notices.",src:["temd","manD"],faults:["crushed"]},
  reg:{n:"Supply register",s:"Lets the air into the room.",w:"A grille with a lever and a small damper behind it.",y:"The flow hood goes over it. Compare what you read with what the room was designed for: living room 420, kitchen 260, Bedroom 1 280, Bedroom 2 240 CFM.",
   f:"Shutting registers doesn't save money with one central system. The static pressure goes up, the open rooms get loud, and the shut rooms drift away from the rest.",src:["bal"],faults:["closedRegs"]},
  door:{n:"Bedroom door",s:"Shut, it cuts the room off from the return.",w:"Tap it to shut or open it. A gap of an inch under it passes about 60 CFM.",y:"The register pushes 240 to 280 CFM into the room. When the door is shut that air needs another way out.",
   f:"With no way out the room blows up like a balloon and the rest of the house goes below outdoor pressure. Less air gets in, and outdoor air is pulled in through the walls.",src:["ucut","xfer"],faults:[]},
  xfer:{n:"Transfer grille",s:"Lets a shut bedroom's air back to the hall.",w:"An opening above the door with a grille on each side. It needs 1 square inch of free area for each CFM.",y:"With it, a shut room stays within 3 pascals of the hall. Measure it with a hose under the door.",
   f:"People cover them because of light and noise. Then the pressure in the room rises to 10 pascals and more, and a fifth of the air stays out.",src:["xfer"],faults:["noPath"]},
  mano:{n:"Manometer",s:"Shows the difference between two pressures.",w:"The red hose is plus, the blue hose is minus. The display shows red minus blue. 1 in. w.c. is 249 pascals.",
   y:"Red on P3, blue on P2: total external static pressure. Blue on P2 and red open to the room: what the return side takes. Red on P3 and blue on P4: the coil.",
   f:"The supply hose goes between the furnace and the coil, as the furnace maker shows it. Some guides put it after the coil: then the coil's drop is missing, and the furnace looks better than it is.",src:["gmh","gks","mqtesp","nci"],faults:[]},
  hood:{n:"Flow hood",s:"Reads the CFM of one register.",w:"A cloth funnel over the register and a meter at its narrow end.",y:"Hood all four and add them up. Then compare with the maker's table: what is missing got lost in the attic.",f:"It has to cover the whole register and sit tight. A leak at its edge reads low.",src:["bal"],faults:[]},
  thermo:{n:"Thermo-hygrometers",s:"Two probes for temperature and moisture.",w:"Each shows the temperature, the wet-bulb temperature (WB) and the relative humidity (RH).",y:"One at the furnace's return and one after the coil: the difference is the split, about 17 to 22\u00b0F in cooling, less in humid air. In heating it is the temperature rise.",
   f:"A probe that can see the hot heat exchanger or the cold coil reads wrong. Move it around a corner.",src:["split","heq","psylib"],faults:[]},
  tstat:{n:"Thermostat",s:"Feels the hall, not the bedrooms.",w:"It turns the equipment on at three quarters of a degree above or below the setting.",y:"With the bedroom doors shut it knows nothing about them. A room can be miserable while the thermostat is satisfied.",f:"",src:[],faults:[]},
  attic:{n:"Attic",s:"120\u00b0F on a hot afternoon.",w:"This house runs the attic 25 degrees above outdoors in the sun. Real attics differ with the roof, the vents and the insulation.",y:"Every duct up here gains heat through its wrap, and the longest run gains the most.",f:"Look here first when one room is wrong: boxes on flex duct, pipes that came off, open seams.",src:[],faults:[]},
  rooms:{n:"Rooms",s:"Each was designed for a certain airflow.",w:"The design CFM comes from each room's heat gain and adds up to 1,200 for 3 tons.",y:"A room that gets too little air ends up warmer in summer and colder in winter than the hall.",f:"",src:["mqcpt","cptEV"],faults:[]}}};
AIR.svg=(()=>{const V=Object.assign({},AFM.V0),S=AFM.house.init(V),L=AFA.look(S,{},V);return AFA.defs()+AFA.house("a_",L)+AFA.kit("a_",L)})();
