/* ============ OIL FURNACE (flame-retention gun burner, R7184 style primary, fan and limit control) ============
 The model is HM.oil in heat_sim.js, the drawing is HA in heat_art.js. */
SRC.r7184=["Honeywell R7184 oil primary guide 69-1384: 15 s valve-on delay, 15/30/45 s lockout, 10 s ignition carryover, 60 s recycle, restricted lockout after 3, cad cell under 1600 Ω","https://inspectapedia.com/heat/Honeywell-R7184-Guide-69-1384.pdf"];
SRC.oilsys=["HVAC Excellence study guide: oil burners, pumps, nozzles, electrodes, cad cells and combustion benchmarks","https://open-exam-prep.com/study-guides/hvac-excellence/electric-oil-hydronics/oil-heating-systems"];
SRC.suntec=["Suntec A2VA-7116 pump bulletin: 100–200 psi, factory 100 psi, 6 in. Hg max vacuum single pipe, 12 in. Hg two pipe","https://image.stockpileexpress.com/ProductInfo/A2-VA-7116-B20_Ed4-jan2020.pdf"];
SRC.nora=["NORA combustion analysis chart: smoke 0, CO2 12–13%, O2 3–5%, CO under 50 ppm (0–10 ideal), efficiency 84–88%, overfire -0.01 to -0.02, breech -0.02 to -0.04 in. w.c., net stack 350–500°F","https://learning.noraweb.org/wp-content/uploads/2026/06/NORA-Combustion-Analysis-chart-2.pdf"];
SRC.sieg=["Wikipedia (German): Abgasverlust, Siegert fuel factors: leichtes Heizöl A2 0.68, B 0.007","https://de.wikipedia.org/wiki/Abgasverlust"];
SRC.testoOil=["Testo 300 manual: flue gas loss qA = (flue − air temp) × (A2 ÷ (21 − O2) + B); light fuel oil A2 0.68, B 0.007, CO2max 15.4%","https://www.manualslib.com/manual/1286672/Testo-300-Xxl.html?page=77"];
SRC.puff=["InspectAPedia: oil burner puffbacks (unburned oil in the chamber, repeated resets, dripping nozzle, failing pump cutoff, draft)","https://inspectapedia.com/heat/Oil_Burner_Puffbacks.htm"];
SRC.l4064=["Resideo L4064B fan and limit control: fan on 125°F, fan off 100°F, limit 200°F","https://www.supplyhouse.com/Resideo-L4064B2236-Fan-and-Limit-Controller-w-125-F-Fan-on-100-F-Fan-off-200-F-High-Limit-8-Insertion-L4064B2236"];
SRC.l4064i=["Honeywell L4064 fan and limit control instructions (limit factory set 200°F; fan on/off set to the furnace maker's values)","https://inspectapedia.com/heat/Honeywell_L4064_Fan_Limit_Switch.pdf"];
SRC.afg=["Beckett AF/AFG burner manual 6104: air shutter and air band set the air, igniter tilts back on its hinge, 1/7 hp 3450 rpm motor","https://www.beckettcorp.com/wp-content/uploads/2022/05/6104-Burner_Manual_092120.pdf"];
SRC.baro=["InspectAPedia: draft regulators (barometric dampers) on oil-fired equipment","https://inspectapedia.com/heat/Draft_Regulators.php"];

PHOTOS.oil={primary:[gimg("Honeywell R7184 oil primary control")],cad:[gimg("oil burner cad cell")],igniter:[gimg("Beckett oil burner electronic igniter")],nozzle:[gimg("oil burner nozzle 0.65 80 A")],
 electrodes:[gimg("oil burner electrode assembly")],pump:[gimg("Suntec A2VA oil pump")],ovalve:[gimg("oil burner solenoid valve nozzle line")],burner:[gimg("Beckett AFG oil burner")],motor:[gimg("oil burner motor 1/7 hp reset button")],tank:[gimg("275 gallon oil tank basement")],ofilter:[gimg("oil tank filter General 1A-25A")],
 oilline:[gimg("oil line vacuum gauge oil pump")],chamber:[gimg("oil furnace combustion chamber ceramic")],hx:[gimg("oil furnace drum heat exchanger")],baro:[gimg("barometric draft regulator oil")],plate:[gimg("oil furnace rating plate")],
 chimney:[gimg("chimney flue oil furnace")],fanlimit:[gimg("Honeywell L4064 fan limit control")],blower:[gimg("furnace blower motor and wheel")],bcap:[gimg("blower motor run capacitor")],
 afilter:[gimg("furnace filter")],analyzer:[gimg("oil combustion analyzer smoke tester")],tstat:[gimg("heating thermostat")],coalarm:[gimg("carbon monoxide alarm")],house:[gimg("supply register warm air")]};

const OLAMP=[["call","Heat call","g"],["mot","Burner motor","g"],["ign","Spark","a"],["valve","Oil valve","g"],["flame","Cad cell sees flame","g"],["fan","Blower","g"],["lim","Limit open","r"],["lock","Lockout","r"]];
/* what the drawing may show during a service call: [faults, things not looked at yet] */
const oilSeen=sim=>{const did=sim.call&&sim.call.did||{};return [htSeen(sim),sim.mystery?{tank:!did.tank,soot:!did.hx}:{}]};
function oSvg(p){const V={set:70,out:30,pump:140,air:50,drs:.04,cfm:1250,lim:200},S=HM.oil.init(V),L=HM.oil.look(S,{},V,0),k=HA.pen(p,L);
 return HA.defs()+HA.house(p,L,{plenum:[232,216],back:HA.chimney(p,L)})+HA.oil(p,L)+HA.oilReads(p,L)+`<g ${k.a("labels")}>${HA.houseTags()}${HA.oilTags(p,L)}</g>`+htWreck(p,342,210)}

const OIL={legend:[["#f0a52e","Oil flame"],["#e0662a","Hot flue gas"],["#8a4b1e","Heating oil"],["var(--air-warm)","Warm air",1],["var(--air-cool)","Cool air",1]],id:"oil",p:"o_",name:"Oil furnace",svg:oSvg("o_"),lamps:OLAMP,txvOnly:[],
 sliders:[
  {k:"set",l:"Thermostat (heating)",u:"°F",min:50,max:85,step:1,v:70,n:[65,75],note:"Normal 65–75°F"},
  {k:"out",l:"Outdoor temperature",u:"°F",min:-20,max:65,step:1,v:30,note:"Colder outdoors means longer runs."},
  {k:"pump",l:"Pump pressure",u:" psi",min:60,max:200,step:5,v:140,n:[130,150],note:"This burner is set to 140 psi. Oil flow = nozzle size × √(psi ÷ 100)."},
  {k:"air",l:"Air band (burner air)",u:"% open",min:10,max:100,step:1,v:50,n:[47,53],note:"Close it until the smoke just shows, then open it until the CO2 is 1.5 to 2 points lower and the smoke is back to 0."},
  {k:"drs",l:"Draft regulator setting",u:" in. w.c.",min:0.01,max:0.1,step:0.005,v:0.04,n:[0.03,0.05],note:"The breech draft it holds. Overfire should end up near -0.02.",more:1},
  {k:"cfm",l:"Heating airflow",u:" CFM",min:300,max:2000,step:10,v:1250,n:[1000,1500],note:"Set it so the rise lands inside the data plate's 55–85°F.",more:1},
  {k:"lim",l:"Limit opens at",u:"°F",min:150,max:260,step:5,v:200,n:[180,200],note:"Typically 200°F.",more:1}],
 faults:[["empty","Tank runs out of oil"],["ofilter","Oil filter clogged"],["leak","Air leak in the suction line"],["water","Water in the oil"],["coupling","Pump coupling broken"],["ovalve","Oil valve coil open (won't open)"],["drip","Oil valve leaks when closed (afterdrip)"],["nozzle","Nozzle partly clogged"],
  ["motorOL","Burner motor overload tripped"],["igniter","Igniter fails (no spark)"],["gap","Electrodes out of adjustment"],["cad","Cad cell dirty"],["cadLight","Stray light reaching the cad cell"],
  ["chimney","Chimney blocked"],["baro","Draft regulator stuck open"],["soot","Heat exchanger sooted up"],["blower","Blower motor fails"],["bcap","Blower run capacitor weak"],["afilter","Dirty air filter"],
  ["limitFail","Limit fails closed"],["coDead","CO alarm battery dead"]],
 hidden:["limitFail","coDead"],
 scenarios:[{l:"Puffback: late spark, after the homeowner pressed reset four times",f:["gap"],s:{pool:.0125,presses:4}},
  {l:"Carbon monoxide: chimney blocked, CO alarm battery dead",f:["chimney","coDead"]},
  {l:"Heat exchanger meltdown: blower dead, limit fails closed",f:["blower","limitFail"]}],
 startMsg(){return `Oil furnace started. House ${this.S.Troom.toFixed(1)}°F, outdoors ${this.V.out}°F, thermostat ${this.V.set}°F.`},
 parts:{
  primary:{n:"Oil primary control",s:"Runs the burner, and shuts the oil off if the cad cell doesn't see a flame.",
   w:"An electronic primary, Honeywell R7184 style, wired to the thermostat (T T), the burner motor, the igniter, the oil valve and the cad cell. It has a red reset button and one light. The text strip in the drawing is the trainer's: the real one has only the light.",
   y:"Order of events: heat call; safe start check (2 to 6 s, the cad cell must see dark); motor and spark on; oil valve opens 15 s later (valve-on delay); the cad cell must see flame within 15 s; the spark stays on 10 s more; run. If the flame goes out, the burner stops, waits 60 s and tries again.<ul><li>Light steady on: the cad cell sees flame.</li><li>2 s on, 2 s off: recycle, waiting to try again.</li><li>Half a second on, half a second off: lockout.</li></ul>",
   f:"No flame in time, or three flame losses in a row: lockout, and someone has to press the button. Three lockouts in a row: restricted lockout, which takes holding the button for 30 s. Press reset once. Every extra press sprays more oil into a cold chamber, and that oil can explode when it finally lights (puffback). A quick tap while the burner runs makes the light flash the cad cell's range: 1 flash is under 400 Ω, 2 is 400 to 800, 3 is 800 to 1600, 4 is 1600 or more.",
   src:["r7184","puff"],faults:[]},
  cad:{n:"Cad cell",s:"Sees the flame.",w:"A cadmium sulfide photocell inside the burner housing, looking down the air tube at the flame.",
   y:"Light lowers its resistance: over 20,000 Ω in the dark, 300 to 800 Ω with a good flame. The primary needs less than 1600 Ω to believe there is a fire, and it must see dark before it will start.",
   f:"Dirty or aimed wrong: the burner lights, burns about 15 s, then locks out although the fire was fine. Stray light: the primary sees 'flame' before it starts, so it never starts. Take it out, look at its face, and read it with a hand over it.",src:["r7184","oilsys"],faults:["cad","cadLight"]},
  igniter:{n:"Igniter",s:"Makes the spark that lights the oil spray.",w:"A solid-state igniter (about 14,000 to 20,000 V) on top of the burner, on a hinge so you can reach the nozzle line. Older burners used a 10,000 V transformer.",
   y:"It sparks during the 15 s valve-on delay, while the oil lights, and for 10 s after the flame is proved.",f:"No spark: oil sprays into the chamber for the whole trial and nothing lights. Each reset adds more unburned oil.",src:["oilsys","r7184"],faults:["igniter"]},
  electrodes:{n:"Electrodes",s:"Carry the spark to the edge of the oil spray.",w:"Two rods in ceramic insulators beside the nozzle.",y:"Set them with the burner maker's gauge. For this burner family: a 5/32 in. gap, 1/16 to 1/8 in. ahead of the nozzle and 1/4 to 5/16 in. above its center.",
   f:"Out of adjustment, or with a cracked insulator, the spark misses the spray: the oil lights late, with a rumble or a puff, and leaves soot.",src:["afg","oilsys"],faults:["gap"]},
  nozzle:{n:"Nozzle",s:"Breaks the oil into a fine cone of spray.",w:"A brass nozzle with its own strainer, stamped with its size at 100 psi, its spray angle and its pattern: 0.65 GPH, 80°, A (hollow) here.",
   y:`Flow goes up with the square root of the pressure. At 140 psi this 0.65 GPH nozzle delivers ${HM.OIL.gph.toFixed(2)} GPH: about ${f0(HM.OIL.gph*HM.OIL.btu/1000)},000 BTU/h with No. 2 oil at about 140,000 BTU per gallon.`,
   f:"Partly clogged: less oil and a lopsided spray. The CO2 falls because the air is now too much for the oil, yet the flame still smokes. Replace a nozzle at every annual service; don't try to clean it.",src:["oilsys"],faults:["nozzle"]},
  pump:{n:"Fuel pump",s:"Draws oil from the tank and delivers it at a set pressure.",w:"A gear pump, Suntec A2VA style, turned by the burner motor through a coupling. It has a pressure regulator, a bleeder port and its own cutoff valve.",
   y:"Adjustable from 100 to 200 psi; this burner runs at 140. Measure the pressure at the gauge port and the vacuum at the inlet. The cutoff valve closes when the pressure drops, so the nozzle doesn't dribble while the motor slows down.",
   f:"Motor running and 0 psi: no oil, air in the pump, or a broken coupling. The vacuum gauge and the bleeder tell you which.",src:["suntec","oilsys"],faults:["coupling"]},
  ovalve:{n:"Oil valve",s:"Holds the oil back until the fan and the spark are ready.",w:"A 120 V solenoid valve in the line from the pump to the nozzle. With no power it is closed.",
   y:"The primary starts the motor and the spark first and opens this valve 15 s later. By then the fan has cleared the chamber and there is a draft, so the oil lights clean. At the end of the call it closes at once.",
   f:"Coil open: the pump gauge shows full pressure, but nothing sprays and the primary locks out. A valve that doesn't close tight lets oil dribble into a hot chamber after shutdown (afterdrip): smoke, an oil smell and soot.",src:["r7184","afg","puff"],faults:["ovalve","drip"]},
  burner:{n:"Burner",s:"A flame-retention gun burner, Beckett AFG style.",w:"One shaft does two jobs: the motor on one side of the housing turns the fan inside it and, through a coupling, the pump on the other side. Air comes in through the air band, goes down the air tube and through the retention head, which spins it into the oil spray.",
   y:"The air band sets how much air. Do it with an analyzer: close it until a trace of smoke shows, note the CO2, then open it until the CO2 is 1.5 to 2 points lower. The smoke should be back to 0.",f:"Too little air: smoke, soot and CO. Too much: low CO2, a hotter stack and wasted oil. A fan wheel full of lint acts like a closed air band.",src:["afg","oilsys","nora"],faults:[]},
  motor:{n:"Burner motor",s:"Turns the fan and the pump at 3450 rpm.",w:"A 1/7 to 1/4 hp motor with its own overload button (red, on the motor; it isn't the primary's button).",y:"The primary switches it on at the start of every try.",f:"Overload tripped: the primary goes through its steps, but there is no fan, no oil and no noise except the spark, so it locks out. Press the button once, then read the amps and check that the pump turns freely.",src:["afg","oilsys"],faults:["motorOL"]},
  tank:{n:"Oil tank",s:"Holds the No. 2 heating oil.",w:"Typically a 275 gallon steel tank in the basement, with a fill pipe and a vent outside.",y:"Check the level before anything else on a no-heat call. The gauge on top can stick, so use a stick.",
   f:"Empty is one of the most common no-heat calls. After a delivery the pump is full of air: bleed it until the oil runs clear, then reset. Water collects at the bottom; paste on the stick finds it.",src:["oilsys"],faults:["empty","water"]},
  ofilter:{n:"Oil filter",s:"Catches sludge before it reaches the pump.",w:"A cartridge in a canister near the tank. The pump and the nozzle each have a finer strainer.",y:"Changed at every annual service.",f:"Clogged: the vacuum at the pump goes over 6 in. Hg on a one-pipe system and the pressure sags. The flame surges and goes out.",src:["suntec","oilsys"],faults:["ofilter"]},
  oilline:{n:"Oil line and vacuum gauge",s:"Brings oil from the tank to the pump.",w:"One copper line. The vacuum gauge at the pump shows how hard the pump has to pull.",
   y:"A tank next to the furnace needs only a few in. Hg or less. The pump maker's limit is 6 in. Hg with one pipe and 12 with two; more than that and air comes out of the oil.",
   f:"High vacuum: a clogged filter or a kinked line. Almost no vacuum, with bubbles at the bleeder that never stop: air leaks in at a fitting, and the flame flutters or goes out.",src:["suntec","oilsys"],faults:["leak"]},
  chamber:{n:"Combustion chamber",s:"Where the oil burns.",w:"A pot of ceramic fiber or firebrick under the heat exchanger. It glows, and that heat helps the oil burn clean.",y:"Measure the draft over the fire here: about -0.01 to -0.02 in. w.c.",
   f:"Oil soaked into it from failed starts can light with a bang (puffback) and blow soot through the house. Dry it out or replace it before you light the burner again.",src:["puff","nora"],faults:[]},
  hx:{n:"Heat exchanger",s:"A steel drum that takes the heat out of the flue gas.",w:"Hot gas snakes through the inside, around the baffles, while house air blows over the outside. Cut open here.",y:"Net stack temperature (flue gas minus room air) shows how much heat still goes up the chimney: about 350 to 500°F on a clean unit.",
   f:"Soot insulates the steel and narrows the passages: the net temperature climbs, the efficiency drops and the draft over the fire falls away. It comes from a smoky fire, so brush it out and fix the fire.",src:["nora","oilsys"],faults:["soot"]},
  baro:{n:"Draft regulator",s:"Keeps the chimney's pull steady.",w:"A weighted swinging gate on the flue pipe (barometric damper).",y:"When the chimney pulls too hard, the gate swings open and lets room air in. That holds the draft at the breech near its setting, about -0.02 to -0.04 in. w.c.",
   f:"Stuck open: the draft stays weak, the pressure over the fire goes positive, and smoke comes out into the room. On a cold start the gate should be shut.",src:["baro","nora"],faults:["baro"]},
  chimney:{n:"Chimney",s:"Makes the draft that pulls the flue gas out.",w:"Hot flue gas rises. A lined brick chimney here, with a cleanout door at the bottom.",y:"A warm chimney pulls harder than a cold one.",f:"Blocked by broken liner, debris or a nest: the draft turns positive, the fire smokes, and flue gas with carbon monoxide comes out into the basement.",src:["baro","nora"],faults:["chimney"]},
  fanlimit:{n:"Fan and limit control",s:"Starts the blower when the furnace is hot, and stops the burner if it gets too hot.",w:"A bimetal coil in the plenum turns a dial with three settings (Honeywell L4064 style).",
   y:"Blower on at about 125°F, off at about 100°F. The limit opens at about 200°F and stops the burner while the blower keeps running.",f:"A limit that keeps opening means too little air: filter, blower or capacitor. If the limit itself sticks closed, nothing stops the burner.",src:["l4064","l4064i"],faults:["limitFail"]},
  blower:{n:"Blower",s:"Moves house air across the heat exchanger.",w:"A squirrel-cage wheel and a PSC motor.",y:"It waits for the plenum to warm up, so the first air isn't cold.",f:"No blower: the burner stops on the limit, again and again. Volts at the motor and a good capacitor, but no rotation: the motor is dead.",src:["l4064"],faults:["blower"]},
  bcap:{n:"Blower run capacitor",s:"Helps the PSC blower motor start and run.",w:"A single run capacitor, 7.5 µF on this motor.",y:"",f:"Weak: the blower runs slow, the rise goes up and the limit opens. More than about 6% under its label means replace it.",src:["beacon"],faults:["bcap"]},
  afilter:{n:"Air filter",s:"Catches dust before it reaches the blower.",w:"In the return, before the blower.",y:"",f:"Dirty: little air, a high rise, and the burner stops on the limit. Look at it first: it costs nothing.",src:["safety"],faults:["afilter"]},
  analyzer:{n:"Combustion analyzer",s:"What a combustion test reads in the flue pipe.",w:"Smoke from a hand pump and a paper disc (scale 0 to 9), CO2, O2, CO, net stack temperature (flue gas minus room air) and the efficiency worked out from them. The two drafts come from a draft gauge.",
   y:"Targets for this kind of burner: smoke 0, CO2 about 12 to 13%, O2 about 3 to 5%, CO under 50 ppm (under 10 is ideal), net stack 350 to 500°F, efficiency 84 to 88%. Check the smoke first, then set the air.",
   f:"Smoke with high CO2: not enough air. Smoke with low CO2: a bad nozzle or low pump pressure. High net temperature: soot, or far too much air.",src:["nora","afg","testoOil","sieg"],faults:[]},
  plate:{n:"Data plate",s:"What this furnace should run at.",w:"The nozzle (0.65 GPH, 80°, A), the pump pressure (140 psi) and the temperature rise (55 to 85°F).",
   y:"Fit the nozzle and set the pressure from the plate, then set the air with the analyzer. Rise = supply air temperature minus return air temperature.",f:"A bigger nozzle isn't more heat: it overfires the drum, smokes and trips the limit.",src:["oilsys","nora"],faults:[]},
  tstat:{n:"Thermostat",s:"Calls for heat when the house is cool.",w:"Low voltage, two wires to T and T on the primary.",y:"It closes T to T. The primary decides everything after that.",f:"To rule it out, jump T to T at the primary: if the burner starts, look at the thermostat and its wires.",src:["r7184"],faults:[]},
  coalarm:{n:"CO alarm",s:"Warns the people in the house about carbon monoxide.",w:"A UL 2034 alarm has to sound within 1 to 4 hours at 70 ppm, 10 to 50 minutes at 150 ppm and 4 to 15 minutes at 400 ppm. (This trainer sounds it as soon as the house reaches 70 ppm.)",y:"The last line of defense when flue gas gets into the house.",f:"A dead battery means no warning.",src:["ul2034"],faults:["coDead"]},
  house:{n:"House",s:"Where the heat goes.",w:"Heat leaks out through walls, windows and gaps.",y:"The colder it is outdoors, the longer the burner runs in each hour.",f:"",src:[],faults:[]}},
 init(){return Object.assign(HM.oil.init(this.V),{ang:0,bang:0,aoff:0,labels:true,presses:0})},
 switches:[
  {l:S=>`Thermostat: ${S.mode}`,on:S=>S.mode==="heat",act(sim){sim.S.mode=sim.S.mode==="heat"?"off":"heat";log(sim,`Thermostat set to ${sim.S.mode}.`)}},
  {l:S=>`Fan: ${S.fan}`,on:S=>S.fan==="on",act(sim){sim.S.fan=sim.S.fan==="auto"?"on":"auto";log(sim,`Fan set to ${sim.S.fan}.`)}},
  {l:S=>`Names: ${S.labels===false?"off":"on"}`,on:S=>S.labels!==false,act(sim){sim.S.labels=sim.S.labels===false}}],
 actions:[],
 resets(S){const r=[],busy=!!this.mystery,did=this.call&&this.call.did||{},oz=f0(S.pool*128);
  if(S.lock&&!S.rlock)r.push(["Press the primary's reset button",()=>{S.lock=false;S.st="idle";S.tm=0;S.presses++;log(this,S.pool>.004?`Reset pressed. There is already about ${oz} oz of unburned oil in the chamber.`:"Reset pressed.","w")}]);
  if(S.rlock)r.push(["Hold the reset button for 30 s",()=>{S.lock=S.rlock=false;S.lockCount=0;S.st="idle";S.tm=0;S.presses++;log(this,"Restricted lockout cleared. Find out why it failed before you let it try again.","w")}]);
  if(S.tank<5&&(!busy||did.tank))r.push(["Fill the tank",()=>{this.F.empty=false;S.tank=200;syncFaults();log(this,"200 gallons delivered. There is still air in the pump and the line.")}]);
  if(S.air&&S.tank>=5&&(!busy||did.bleed))r.push(["Bleed the pump",()=>{S.air=false;log(this,"Bled at the bleeder port until the oil ran clear.")}]);
  if(this.F.motorOL&&(!busy||did.mot))r.push(["Press the motor's overload button",()=>{this.F.motorOL=false;syncFaults();log(this,"Motor overload reset. If it trips again, read the motor's amps and see if the pump turns freely.")}]);
  if(S.pool>.004&&!S.flame)r.push(["Clean the oil out of the chamber",()=>{S.pool=0;S.presses=0;log(this,"Chamber cleaned and dried. It is safe to light again.")}]);
  return r},
 reads(S){const q=HM.oil.rise(S),on=S.flame,d=v=>`${v>.0005?"+":""}${v.toFixed(3)}<small>in. w.c.</small>`;return [["House",`${S.Troom.toFixed(1)}°F`],["Supply",`${f0(S.Tsup)}°F`],["Temp rise",q===null?"—":`${f0(q)}°F`],["Pump",`${f0(S.psi)} psi`],["Vacuum",`${S.vac.toFixed(1)}<small>in. Hg</small>`],["Cad cell",S.cadR>=20000?"dark":`${f0(S.cadR)} Ω`],
  ["Smoke",on?`#${f0(S.smoke)}`:"—"],["CO2",on?`${S.co2.toFixed(1)}%`:"—"],["Net stack",on?`${f0(S.net)}°F`:"—"],["Breech",d(S.breech)],["Overfire",d(S.over)],["State",this.stText(S)]]},
 stText(S){return HM.oil.state(S)},
 status(S){return HM.oil.say(S,this.F,this.V)},
 cmp:{t:900,keep:["mode","fan"],pick:S=>S.st==="run"&&S.blowerOn&&S.tm>240||(S.flame?.6:S.valve?.5:S.mot?.4:0)},
 checks:[
  ["led","Light on the primary",(S)=>`${HM.oil.ledSay(S).replace(/^./,c=>c.toUpperCase())}.`,1],
  ["tank","Stick the tank",(S)=>S.tank<1?"The stick comes out dry.":`${f0(S.tank)} gallons.`,1],
  ["afilt","Air filter",(S,F)=>F.afilter?"Gray and packed solid. No light comes through.":"Clean. Light comes through it.",1],
  ["paste","Water paste on the stick",(S,F)=>S.tank<1?"Dry: there is nothing in the tank to test.":F.water?"The bottom 3 inches of the paste change color: water.":"No color change: no water."],
  ["ofilt","Oil filter",(S,F)=>F.ofilter?"The cartridge is packed with black sludge.":"The cartridge is clean and the canister is "+(S.tank<1?"empty.":"full of clear oil.")],
  ["bleed","Bleeder, into a jar",(S,F)=>F.coupling||F.motorOL?"Nothing comes out.":S.air||S.tank<1?"A little foam, then nothing: the pump has no oil.":F.leak?"Foam that never clears, even after a quart. Air is getting in at a loose flare nut.":F.ofilter?"A thin stream with no bubbles.":"A solid stream with no bubbles."],
  ["coup","Pump coupling",(S,F)=>F.coupling?"Both plastic ends are stripped. The motor turns, the pump doesn't.":"Whole and tight, and the pump turns freely."],
  ["ovt","Oil valve volts and ohms",(S,F)=>F.ovalve?"120 volts arrive 15 seconds after the motor starts, but the coil reads OL: open.":"120 volts arrive 15 seconds after the motor starts, and the coil has continuity."],
  ["shut","Nozzle after shutdown",(S,F)=>F.drip?"The fire goes out, then oil dribbles from the nozzle and burns smoky for 10 seconds.":"The fire goes out at once. No dribble."],
  ["noz","Take the nozzle out",(S,F)=>F.nozzle?"Varnish and grit in its strainer, and one side of the hole is blocked.":"Clean strainer, stamped .65 80° A."],
  ["mot","Burner motor",(S,F)=>F.motorOL?"120 volts during a try, but the red button on the motor has popped out and the motor is hot.":"The button is in. 120 volts and it runs at full speed."],
  ["spk","Spark test",(S,F)=>F.igniter?"120 volts in, no spark out: the igniter is dead.":"A strong blue spark."],
  ["gau","Electrode gauge",(S,F)=>F.gap?"The gap is 3/8 in. and the tips point away from the spray. One insulator is cracked.":"5/32 in. gap, right where the gauge wants them."],
  ["cadc","Take the cad cell out",(S,F)=>F.cad?"Its face is brown with soot. It reads over 3000 Ω even in bright light.":F.cadLight?"The cell is clean and good. But the igniter's gasket is gone, and room light shines onto the cell with the burner off.":"Clean face. 50,000 Ω with a hand over it, a few hundred in the light."],
  ["tap","Tap reset while it fires",(S)=>{if(S.st!=="run")return "This only works while the burner is firing with the spark off.";const [n,t]=HM.oil.tap(S.cadR);return `The light flashes ${n} time${n>1?"s":""}: ${t}.`}],
  ["chim","Chimney cleanout",(S,F)=>F.chimney?"No daylight. Broken liner and an old nest fill the flue.":"Daylight at the top. The flue is clear."],
  ["gate","Swing the draft regulator",(S,F)=>F.baro?"It is jammed wide open and doesn't move.":"It swings freely and falls shut."],
  ["hx","Heat exchanger cleanout",(S,F)=>S.soot>.5?"Soot a half inch thick on every pass.":S.soot>.12?"A light coat of soot.":"Clean steel with a little dust."],
  ["blow","Blower motor volts",(S,F)=>F.blower?"120 volts at the motor with the plenum hot, a good capacitor, and the wheel doesn't turn: the motor is dead.":F.bcap?"120 volts at the motor. It turns, but slowly, and it is hot.":"120 volts and it runs at full speed."],
  ["cap","Blower capacitor",(S,F)=>F.bcap?"3.1 µF. The label says 7.5.":"7.4 µF. The label says 7.5."]],
 prove:{empty:["tank"],ofilter:["ofilt"],leak:["bleed"],water:["paste"],coupling:["coup"],ovalve:["ovt"],drip:["shut"],nozzle:["noz"],motorOL:["mot"],igniter:["spk"],gap:["gau"],cad:["cadc"],cadLight:["cadc"],chimney:["chim"],baro:["gate"],soot:["hx"],blower:["blow"],bcap:["cap"],afilter:["afilt"]},
 onSlider(){},
 step(dt){HM.oil.step(this.S,this.F,this.V,dt,htEv(this))},
 draw(dt){const S=this.S,[F,hide]=oilSeen(this);if(!S.dead)HM.oil.spin(S,this.F,dt);HA.set(this.p,HM.oil.look(S,F,this.V,performance.now(),{labels:S.labels,lightF:this.F,hide}))},
 boom(kind){const F=this.F,S=this.S;
  if(kind==="puff")return{t:"Puffback",b:`<p>About ${(S.pool*128).toFixed(1)} oz of unburned oil had collected in the combustion chamber. When it finally lit, it exploded: the doors blew open, soot went through the basement and up the ducts, and the flue pipe came apart.</p><ul>
   ${F.igniter?li(1,"Igniter dead: every try sprayed oil with no spark."):""}${F.gap?li(1,"Electrodes out of adjustment: the spark missed the spray and the oil lit late."):""}
   ${li(S.presses>=2,`The reset button was pressed ${S.presses} times, and each press added more oil.`,"The reset button was pressed once at most.")}</ul>
   <p>Press reset once. If it locks out again, find the cause, and look for oil in the chamber before you light it.</p><small>Simplified: the sim explodes at about 1.5 oz of pooled oil.</small>`,wreck:1};
  if(kind==="melt")return{t:"Heat exchanger overheated",b:`<p>With no air across it, the drum overheated and split. The cabinet is a fire risk.</p><ul>${F.blower?li(1,"Blower motor dead: no airflow."):""}${F.afilter?li(1,"Air filter plugged."):""}${li(F.limitFail,"The limit failed closed.","Limit.")}</ul><p>The limit should have stopped the burner at 200°F. Never jumper a limit.</p><small>Simplified: the sim fails the drum at 700°F, much faster than in real life.</small>`,wreck:1};
  return{t:"Carbon monoxide filled the house",b:`<p>${F.chimney?"With the chimney blocked, the flue gas had nowhere to go and came out at the burner and the draft regulator":"Flue gas came out into the basement"}: ${f0(S.coHouse)} ppm. That is a life-threatening level.</p><ul>
   ${F.chimney?li(1,"Chimney blocked."):""}${li(F.coDead,"CO alarm battery dead: nobody was warned.","CO alarm.")}</ul><p>A draft test at every service and a working CO alarm on every level catch this.</p><small>Simplified: the build-up is sped up.</small>`,wreck:0};
 }};
OIL.lampOn=S=>({call:S.calling,mot:S.run,ign:S.ign,valve:S.valve,flame:S.cadR<1600,fan:S.blowerOn,lim:S.limOpen,lock:S.lock});
