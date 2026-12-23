/* ============ HYDRONIC AIR HANDLER (boiler, circulator, zone valve, hot water coil) ============
 The model is HM.ahu in heat_sim.js, the drawing is HA in heat_art.js. */
SRC.hadp=["ADP B Series hydronic air handler instructions: with the factory aquastat the blower waits for 130°F water (60 s delay without it) and stops 30 s after the thermostat call ends","https://www.adpnow.com/dA/b3e937bd08/BSeries_Installation_Instruction_A1.pdf"];
SRC.hfd=["HeatingHelp forum: hydro-air blower runs on after the thermostat is satisfied (pipe aquastat, sensor placement, 10-15°F differential)","https://forum.heatinghelp.com/discussion/198729/hydronic-gas-heating-w-blower-cold-air-blowing-long-after-thermostat-reaches-temp-set"];
SRC.hwc=["First Co HWC hot water coil data: HWC1520 at 1200 CFM, 70°F entering air: 66.3 MBH at 3 GPM / 180°F, 74.3 at 5 GPM, 42.2 at 3 GPM / 140°F","https://firstco.com/wp-content/uploads/2021/08/HWC_09_15_2025.pdf"];
SRC.hctl=["IRC hydronic heating controls (zone valve end switches fire the boiler, high limit no more than 210°F, outdoor reset)","https://www.jaspector.com/codes/irc-2024/ch20-boilers-water-heaters/hydronic-heating-controls-irc-2024/"];
SRC.hair=["BC Plumbing textbook: air elimination, air locks (gurgling, uneven heat), bleeding from the highest point","https://opentextbc.ca/plumbing4f/wp-json/pressbooks/v2/chapters/136"];
SRC.hfill=["ACHR News: Pressurization of closed hydronic systems (standard 12 psig cold fill, tank air charge matched to fill pressure, relief should never open in normal operation)","https://www.achrnews.com/articles/97047-pressurization-of-closed-hydronic-systems"];
SRC.hdt=["Heating coil delta T: Btu/h = 500 × GPM × water ΔT, and 1.08 × CFM × air ΔT","https://industrialmonitordirect.com/blogs/knowledgebase/hvac-heating-coil-delta-t-calculating-heat-transfer-when-boiler-temperature-drops"];
SRC.hzv=["ACHR News: troubleshooting hot water zone valves (24 V at the terminals, the end switch makes just before the valve is fully open and starts the burner and circulator, jump it to test it)","https://www.achrnews.com/articles/86037-troubleshooting-hot-water-zone-valves"];
SRC.hzvm=["Resideo V8043 zone valve instructions: the end switch isn't made when the valve is opened by hand; the lever goes back to automatic when the valve gets power; the switch closes at the end of the opening stroke","https://customer.resideo.com/resources/Techlit/TechLitDocuments/95-0000s/95-6983EF.pdf"];
SRC.hzvo=["HeatingHelp forum: a zone valve that doesn't spring shut, so its end switch never lets go","https://forum.heatinghelp.com/discussion/181814/honeywell-v8043f10-zone-valve-getting-stuck-open"];
SRC.htank=["PM Magazine: diagnosing pressure and air problems in closed loops (a failed diaphragm tank fills with water, the relief valve drips on every heating cycle; tap it, then press its air valve)","https://www.pmmag.com/articles/107442-diagnosing-pressure-and-air-issues-in-closed-loop-systems"];
SRC.emahu=["The Engineering Mindset: air handling units explained","https://theengineeringmindset.com/air-handling-units-explained/"];
SRC.empump=["The Engineering Mindset: circulating pump basics","https://theengineeringmindset.com/circulating-pump-basics-how-a-pump-works-hvac-heating-pump-working-principle/"];

PHOTOS.ahu={boiler:[gimg("cast iron hot water boiler residential")],trid:[gimg("boiler tridicator pressure temperature gauge")],aquastat:[gimg("boiler aquastat L8148")],relief:[gimg("boiler pressure relief valve 30 psi")],expt:[gimg("hydronic expansion tank")],fill:[gimg("boiler fill valve pressure reducing")],
 circ:[gimg("Taco 007 circulator pump")],zv:[gimg("Taco zone valve 570")],coil:[gimg("hydronic air handler hot water coil")],vent:[gimg("coil air vent manual bleeder")],bal:[gimg("circuit setter balancing valve")],strainer:[gimg("bronze Y strainer")],
 fdelay:[gimg("strap on aquastat pipe sensor")],board:[gimg("hydronic air handler control board")],blower:[gimg("air handler blower ECM")],bcap:[gimg("blower motor run capacitor")],afilter:[gimg("air handler filter")],readout:[gimg("clamp on pipe thermometer hydronic")],tstat:[gimg("heating thermostat")],house:[gimg("supply register warm air")]};

const WLAMP=[["call","Heat call","g"],["zv","Zone valve open","g"],["es","End switch","g"],["pump","Circulator","g"],["fire","Boiler firing","g"],["hot","Coil hot","g"],["fan","Blower","g"],["rel","Relief valve open","r"]];
function wSvg(p){const V={set:70,out:25,bset:180,gpm:4,cfm:1200,fdon:130},S=HM.ahu.init(V),L=HM.ahu.look(S,{},V,0),k=HA.pen(p,L);
 return HA.defs()+HA.house(p,L,{plenum:[296,152],noCO:1})+HA.ahu(p,L)+HA.ahuReads(p,L)+`<g ${k.a("labels")}>${HA.houseTags({noCO:1})}${HA.ahuTags()}</g>`}

const AHU={legend:[["#d8432e","Hot water"],["#3d7de0","Cold water"],["var(--air-warm)","Warm air",1],["var(--air-cool)","Cool air",1]],id:"ahu",p:"w_",name:"Hydronic air handler",svg:wSvg("w_"),lamps:WLAMP,txvOnly:[],
 sliders:[
  {k:"set",l:"Thermostat (heating)",u:"°F",min:50,max:85,step:1,v:70,n:[65,75],note:"Normal 65–75°F"},
  {k:"out",l:"Outdoor temperature",u:"°F",min:-20,max:65,step:1,v:25,note:"Colder outdoors means longer runs."},
  {k:"bset",l:"Boiler water temperature",u:"°F",min:110,max:210,step:5,v:180,n:[160,190],note:"The aquastat's setting. This coil was sized for 180°F water; at 140°F it gives about a third less heat."},
  {k:"gpm",l:"Water flow (balancing valve)",u:" GPM",min:0.5,max:9,step:0.5,v:4,n:[3,6],note:"About 4 GPM here. At that flow the coil takes 30 to 35°F out of the water."},
  {k:"cfm",l:"Blower airflow",u:" CFM",min:400,max:2000,step:50,v:1200,n:[1000,1400],note:"1200 CFM for this coil.",more:1},
  {k:"fdon",l:"Blower waits for coil water at",u:"°F",min:80,max:160,step:5,v:130,n:[110,140],note:"So it doesn't blow cold air. ADP's factory aquastat waits for 130°F.",more:1}],
 faults:[["zvMotor","Zone valve motor burned out"],["zvStuck","Zone valve stuck open"],["endSw","Zone valve end switch fails open"],["circ","Circulator seized"],["air","Air trapped in the coil"],["lowP","Fill valve plugged, pressure low"],["wlog","Expansion tank full of water"],
  ["strainer","Strainer full of sludge"],["boiler","Boiler locked out (won't fire)"],["coilDirty","Coil fins clogged with dust"],["afilter","Dirty air filter"],["blower","Blower motor fails"],["bcap","Blower run capacitor weak"],["fdelay","Fan delay sensor failed (reads cold)"],
  ["freeze","Coil froze and split"]],
 hidden:["freeze"],
 scenarios:[{l:"Boiler hot, house cold: circulator seized on a 5°F night",f:["circ"],v:{out:5}},
  {l:"Relief valve dumping water: expansion tank dead, boiler set to 200°F",f:["wlog"],v:{bset:200}},
  {l:"Weak heat with nothing broken: boiler turned down to 145°F, balancing valve nearly shut",f:[],v:{bset:145,gpm:1.5}}],
 startMsg(){return `Hydronic air handler started. House ${this.S.Troom.toFixed(1)}°F, outdoors ${this.V.out}°F. Boiler aquastat ${this.V.bset}°F.`},
 parts:{
  board:{n:"Air handler control",s:"Takes the thermostat's call and runs the zone valve and the blower.",w:"A 24 V control in the air handler.",
   y:"Order of events: heat call; 24 volts to the zone valve; when the valve is open its end switch closes; the circulator and the boiler start; hot water reaches the coil; the sensor on the pipe lets the blower start. When the call ends the zone valve springs shut and the blower runs 30 s more.",f:"No 24 volts at the zone valve during a call: check the transformer and the thermostat wires first.",src:["hzv","hadp"],faults:[]},
  zv:{n:"Zone valve",s:"Lets hot water through to this coil, and tells the boiler to start.",w:"A 24 V motor on a brass valve, with a spring that shuts it, a manual lever and an end switch.",
   y:"The motor needs time to open it: 30 seconds here, and it depends on the make. The end switch closes at the end of that travel, and that is what starts the circulator and the boiler. The lever opens the valve by hand, but it doesn't close the end switch, and it drops back to automatic when the motor gets power.",
   f:"Motor burned out: 24 volts arrive, nothing moves, nothing else starts. End switch bad: the valve is open but the circulator and the boiler never get the call; jump the two end switch wires to prove it. Stuck open: the end switch never lets go, so the boiler and the circulator run with no call.",src:["hzvm","hzv","hzvo"],faults:["zvMotor","zvStuck","endSw"]},
  circ:{n:"Circulator",s:"Moves the hot water around the loop.",w:"A small wet-rotor pump. It sits after the expansion tank and pumps away from it, so it raises the pressure in the loop.",y:"It runs whenever the end switch calls.",
   f:"Seized: the boiler gets hot and shuts off on its aquastat, the pipes at the coil stay cool, and the blower never starts. Volts at the pump and no flow point at the pump.",src:["hzv","empump"],faults:["circ"]},
  coil:{n:"Hot water coil",s:"Hot water in the tubes, house air across the fins.",w:"Copper tubes with aluminum fins. It is sized like a First Co HWC1520: 66,300 BTU/h with 3 GPM of 180°F water and 1200 CFM of 70°F air.",
   y:"The heat leaves the water and enters the air, so you can measure it twice: 500 × GPM × water temperature drop, and 1.08 × CFM × air temperature rise. More flow helps a little; hotter water helps a lot.",
   f:"Air in the tubes: gurgling, cool top tubes, almost no heat. Clogged fins: less air and less heat. A coil in freezing air with no water moving can freeze and split.",src:["hwc","hdt","hair","emahu"],faults:["air","coilDirty","freeze"]},
  vent:{n:"Coil air vent",s:"Lets air out at the coil's high point.",w:"A small bleeder valve at the top of the coil.",y:"Bleed it with the pump off, until solid water comes with no spitting.",
   f:"Air that keeps coming back means the pressure is too low at the top of the system, or air is getting in somewhere.",src:["hair"],faults:["air"]},
  trid:{n:"Tridicator",s:"One gauge for boiler pressure and water temperature.",w:"The black needle is psi, the red one is °F.",y:"A house system is filled to about 12 psi cold and gains a few psi when it is hot.",
   f:"Low: air collects at the high points and the flow stops. Climbing toward 30 psi as the boiler heats up: the expansion tank isn't doing its job.",src:["hfill","htank"],faults:[]},
  aquastat:{n:"Boiler aquastat",s:"Holds the boiler water at its setting.",w:"A switch with a sensor in the boiler water. Here it fires the burner 15°F under the setting and stops it at the setting.",y:"180°F is common for a coil like this. Outdoor reset lowers it in mild weather. Keep the high limit at or below the boiler maker's maximum.",
   f:"Set too low: the coil can't make enough heat, and the water may never get hot enough to start the blower. A boiler that shuts off on its aquastat while the house is cold isn't getting rid of its heat.",src:["hctl","hadp"],faults:[]},
  boiler:{n:"Boiler",s:"Heats the water.",w:`Cast iron sections full of water over a gas burner: ${(HM.AHU.input/1000).toFixed(0)},000 BTU/h in, ${Math.round(HM.AHU.eff*100)}% efficient here.`,y:"It fires on the call from the zone valve's end switch, and its aquastat turns the burner on and off.",f:"Locked out: the valve and the pump work, the house gets the heat left in the water, and then the air goes cold.",src:["hctl","hzv"],faults:["boiler"]},
  relief:{n:"Relief valve",s:"Opens at 30 psi so the boiler can't burst.",w:"A spring-loaded valve on the boiler with a pipe down to the floor.",y:"It should never open in normal operation. The pipe carries scalding water away from people, so never cap it.",f:"Dripping every time the boiler heats up: look at the expansion tank first, not at the valve.",src:["hfill","htank"],faults:[]},
  expt:{n:"Expansion tank",s:"Gives hot water somewhere to grow into.",w:"A steel tank with a rubber diaphragm: water on one side, air on the other, charged to the fill pressure.",y:"Water takes up more room when it is hot. The air cushion takes up that extra water with only a few psi of rise.",
   f:"Diaphragm broken: the tank fills with water and the pressure climbs until the relief valve opens. Tap it: a good tank sounds hollow, a full one thuds. Press its air valve: water means replace it.",src:["htank","hfill"],faults:["wlog"]},
  fill:{n:"Fill valve",s:"Adds water to hold the cold fill pressure.",w:"A pressure-reducing valve set to about 12 psi.",y:"It should hardly ever feed. Water it adds brings in fresh air and minerals.",f:"Plugged or shut while the system has a small leak: the pressure falls, air collects at the coil, and bleeding it only helps for a while.",src:["hfill","hair"],faults:["lowP"]},
  bal:{n:"Balancing valve",s:"Sets how much water goes through the coil.",w:"A valve with two taps for a meter, so you can read the flow.",y:"Set it to the design flow: about 4 GPM here.",f:"Nearly shut: a big water temperature drop and little heat.",src:["hdt"],faults:[]},
  strainer:{n:"Strainer",s:"Catches rust and sludge before it reaches the boiler and the pump.",w:"A Y-shaped fitting with a screen behind a plug.",y:"Clean it after any work on the piping and once a year.",f:"Packed with sludge: the flow drops, the water cools far too much on its way through the coil, and the house heats slowly.",src:["hdt","hair"],faults:["strainer"]},
  fdelay:{n:"Fan delay sensor",s:"Keeps the blower off until the coil is hot.",w:"A sensor strapped to the coil's supply pipe.",
   y:"The blower waits for 130°F water here, like ADP's factory aquastat. Two ways to stop it, on the Fan control switch: the board stops it 30 s after the call ends (ADP, Rinnai), or a strap-on pipe aquastat keeps it running until the pipe cools, which gets the leftover heat out of the coil.",
   f:"Reading cold all the time: the coil gets hot but the blower never starts. A strap-on aquastat in the wrong place can blow cool air long after the call.",src:["hadp","hfd"],faults:["fdelay"]},
  blower:{n:"Blower",s:"Moves house air across the coil.",w:"A squirrel-cage wheel and motor.",y:"Air comes in through the filter and leaves at the top, through the coil.",f:"Volts at the motor, a good capacitor and no rotation: the motor is dead. No volts at the motor with a hot coil: look at the sensor and the control.",src:["emahu"],faults:["blower"]},
  bcap:{n:"Blower run capacitor",s:"Helps the PSC blower motor start and run.",w:"A single run capacitor, 7.5 µF on this motor.",y:"",f:"Weak: the blower runs slow. The air that comes out is hotter, but the house gets less heat.",src:["beacon"],faults:["bcap"]},
  afilter:{n:"Air filter",s:"Keeps dust off the coil.",w:"In the return, before the blower.",y:"",f:"Dirty: less air. The air that comes out is hotter, but the house gets less heat.",src:["emahu"],faults:["afilter"]},
  readout:{n:"Water and air readings",s:"What thermometers and flow readings at the coil would show.",w:"Water in and out with its flow, air in and out with its flow, and the heat worked out from each side.",
   y:"500 × GPM × (water in - water out) should match 1.08 × CFM × (air out - air in). The heat can't go anywhere else, so if the two don't match, one reading is wrong.",f:"Big water drop and little heat: not enough water. Small water drop and hot air: not enough air.",src:["hdt"],faults:[]},
  tstat:{n:"Thermostat",s:"Calls for heat when the house is cool.",w:"Low voltage, 24 V.",y:"It closes R to W. The control does the rest.",f:"",src:["hzv"],faults:[]},
  house:{n:"House",s:"Where the heat goes.",w:"Heat leaks out through walls, windows and gaps.",y:"The colder it is outdoors, the longer the system runs in each hour.",f:"",src:[],faults:[]}},
 init(){return Object.assign(HM.ahu.init(this.V),{ang:0,iang:0,aoff:0,woff:0,labels:true})},
 switches:[
  {l:S=>`Thermostat: ${S.mode}`,on:S=>S.mode==="heat",act(sim){sim.S.mode=sim.S.mode==="heat"?"off":"heat";log(sim,`Thermostat set to ${sim.S.mode}.`)}},
  {l:S=>`Fan: ${S.fan}`,on:S=>S.fan==="on",act(sim){sim.S.fan=sim.S.fan==="auto"?"on":"auto";log(sim,`Fan set to ${sim.S.fan}.`)}},
  {l:S=>`Fan control: ${S.fctl==="board"?"board, 30 s off delay":"strap-on pipe aquastat"}`,on:S=>S.fctl==="pipe",act(sim){sim.S.fctl=sim.S.fctl==="board"?"pipe":"board";log(sim,sim.S.fctl==="board"?"Fan control: the board. The blower starts when the coil water is hot and stops 30 s after the call.":"Fan control: a strap-on pipe aquastat. The blower follows the pipe temperature, so it keeps going after the call until the pipe cools.")}},
  {l:S=>`Zone valve lever: ${S.manual?"manual":"auto"}`,on:S=>S.manual,act(sim){sim.S.manual=!sim.S.manual;log(sim,sim.S.manual?"Zone valve lever on manual: the valve is open. The lever doesn't close the end switch, so the pump and the boiler still wait for a call.":"Zone valve lever back on auto.")}},
  {l:S=>`Names: ${S.labels===false?"off":"on"}`,on:S=>S.labels!==false,act(sim){sim.S.labels=sim.S.labels===false}}],
 actions:[],
 resets(S){const r=[],busy=!!this.mystery,did=this.call&&this.call.did||{};
  if(S.air>.05&&(!busy||did.vent))r.push(["Bleed the coil",()=>{S.air=0;if(this.F.air){this.F.air=false;syncFaults()}log(this,this.F.lowP?"Air bled out, but the pressure is still low, so it will collect again.":"Bled until solid water came out. The flow is back.")}]);
  if(this.F.lowP&&(!busy||did.fill))r.push(["Clean the fill valve and fill to 12 psi",()=>{this.F.lowP=false;syncFaults();log(this,"Filled to 12 psi cold. Now find the leak that let it drop, and bleed the coil.")}]);
  if(this.F.boiler&&(!busy||did.blr))r.push(["Reset the boiler",()=>{this.F.boiler=false;syncFaults();log(this,"Boiler reset. If it locks out again, read its fault code.")}]);
  return r},
 reads(S){const run=S.gpm>.05,k=v=>(Math.round(v/100)*100).toLocaleString("en-US")+"<small>BTU/h</small>";return [["House",`${S.Troom.toFixed(1)}°F`],["Supply",`${f0(S.Tsup)}°F`],["Air rise",S.blowerOn?`${f0(S.Tsup-S.Troom)}°F`:"—"],["Boiler",`${f0(S.Tb)}°F`],["Pressure",`${f0(S.psi)} psi`],["Water flow",`${S.gpm.toFixed(1)}<small>GPM</small>`],
  ["Water drop",run?`${f0(S.ewt-S.lwt)}°F`:"—"],["Heat to the air",S.blowerOn?k(1.08*S.cfm*(S.Tsup-S.Troom)):"—"],["State",this.stText(S)]]},
 stText(S){return HM.ahu.state(S)},
 status(S){return HM.ahu.say(S,this.F,this.V)},
 cmp:{t:900,keep:["mode","fan","fctl","manual"],pick:S=>S.blowerOn&&S.calling&&S.run>300||(S.gpm>.05?.6:S.es?.5:S.zv>.9?.4:0)},
 checks:[
  ["filt","Air filter",(S,F)=>F.afilter?"Gray and packed solid. No light comes through.":"Clean. Light comes through it.",1],
  ["zvv","Zone valve volts",(S,F)=>F.zvMotor?"25 volts at its motor on a call, and it doesn't move. Power off, the motor reads OL: open.":F.zvStuck?"0 volts with no call, and yet the valve is open.":"25 volts at its motor on a call, and the motor drives it open."],
  ["spr","Zone valve, call off",(S,F)=>F.zvStuck?"The thermostat is off and it stays open. The spring is broken, and the end switch is still closed.":"With the thermostat off it springs shut in a few seconds."],
  ["esw","End switch",(S,F)=>F.endSw?"Its two wires jumped: the circulator and the boiler start at once. The switch itself never closes.":"Its two wires jumped: nothing changes, so the switch works by itself."],
  ["pmp","Circulator volts",(S,F)=>F.circ?"120 volts on a call. It hums, it is hot, and nothing turns: seized.":F.endSw||F.zvMotor?"0 volts: it hasn't been told to run.":"120 volts on a call, and it runs."],
  ["blr","Boiler panel",(S,F)=>F.boiler?"It has its call, but its red light blinks: ignition lockout.":"No fault. It fires on a call and stops at its setting."],
  ["vent","Coil air vent",(S,F)=>S.air>.2||F.air?"Opened with the pump off: it spits air for a long time before any water comes.":F.wlog?"Solid water.":"Solid water right away."],
  ["fill","Fill valve",(S,F)=>F.lowP?"Its screen is plugged with scale, so no water gets in. A pump flange has been dripping for weeks.":"It feeds to 12 psi cold and stops."],
  ["tank","Expansion tank",(S,F)=>F.wlog?"Tapped: a dull thud from top to bottom, and water comes out of the air valve: the diaphragm is broken.":"Tapped: the air side sounds hollow. Its air valve lets out air, not water."],
  ["scr","Strainer screen",(S,F)=>F.strainer?"The screen is packed with black sludge.":"The screen is clean."],
  ["fins","Coil fins",(S,F)=>F.coilDirty?"A gray blanket of lint and pet hair covers the side the air comes in.":"Clean fins."],
  ["sen","Fan delay sensor",(S,F)=>F.fdelay?"The pipe is hot to the touch and the sensor still reads 50°F: it is bad.":"It reads the same as the thermometer on the pipe."],
  ["blow","Blower motor volts",(S,F)=>F.blower?"120 volts with the coil hot, a good capacitor, and the wheel doesn't turn: the motor is dead.":F.fdelay?"0 volts with the coil hot: the control hasn't told it to run.":F.bcap?"120 volts. It turns, but slowly, and it is hot.":"120 volts once the coil is hot, and it runs at full speed."],
  ["cap","Blower capacitor",(S,F)=>F.bcap?"3.1 µF. The label says 7.5.":"7.4 µF. The label says 7.5."]],
 prove:{zvMotor:["zvv"],zvStuck:["spr"],endSw:["esw"],circ:["pmp"],air:["vent"],lowP:["fill"],wlog:["tank"],strainer:["scr"],boiler:["blr"],coilDirty:["fins"],afilter:["filt"],blower:["blow"],bcap:["cap"],fdelay:["sen"]},
 onSlider(){},
 step(dt){HM.ahu.step(this.S,this.F,this.V,dt,htEv(this))},
 draw(dt){const S=this.S;HM.ahu.spin(S,this.F,dt);HA.set(this.p,HM.ahu.look(S,htSeen(this),this.V,performance.now(),{labels:S.labels}))},
 boom(){return{t:"",b:"",wreck:0}}};
AHU.lampOn=S=>({call:S.calling,zv:S.zv>=.95||S.manual,es:S.es,fire:S.fire,pump:S.pump,hot:S.Twc>=AHU.V.fdon,fan:S.blowerOn,rel:S.relief});
