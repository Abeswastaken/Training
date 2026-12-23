/* ============ GAS FURNACE (single stage, induced draft, 80% or 96%) ============
 The model is HM.furn in heat_sim.js, the drawing is HA in heat_art.js. */
SRC.bryseq=["Bryant 912S manual: heating sequence of operation (15 s prepurge, 17 s igniter, flame proved 5 to 7 s after the gas valve, 4 tries, blower at 25 s, 3 hour lockout)","https://www.manualslib.com/manual/2734754/Bryant-912s.html?page=81"];
SRC.brycode=["Bryant 310AAV manual: status codes 12 to 34, how the board counts, retries and resets","https://www.manualslib.com/manual/22340/Bryant-310aav.html?page=32"];
SRC.carfs=["Carrier troubleshooting guide TG-GFB80-02: flame sensor 0.5 µA minimum, 4.0 to 6.0 µA normal","https://www.shareddocs.com/hvac/docs/1009/Public/0D/TG-GFB80-02.pdf"];
SRC.carig=["Carrier 912SD manual: igniter 40 to 70 ohms cold, flame sensor cleaned with fine steel wool","https://www.manualslib.com/manual/2439931/Carrier-912sd.html?page=59"];
SRC.achrign=["ACHR News: hot surface igniters, silicon carbide and silicon nitride, and how to check them","https://www.achrnews.com/articles/84360-hot-surface-igniter-operation-and-troublehooting"];
SRC.hvsc=["HVAC School: cracked heat exchangers, what a crack does with an induced draft and how to find it","https://hvacrschool.com/heat-exchanger-crack-diagnosis/"];
SRC.ahrihx=["AHRI fact sheet: inspecting furnace heat exchangers, and tests that don't prove anything","https://www.ahrinet.org/system/files/2023-06/fact_sheet-IFHEIP.pdf"];
SRC.safety=["HVAC study guide: furnace safety controls and troubleshooting (limits, rollout, pressure switch, lockouts)","https://open-exam-prep.com/study-guides/az-hvac-contractor/heating-systems/furnace-safety-controls-troubleshooting"];
SRC.goodlim=["Goodman AMV8 manual: limit, rollout and pressure switch checks","https://www.manualslib.com/manual/61580/Goodman-Amv8.html?page=26"];
SRC.trane=["Trane furnace installer's guide: gas inlet 5.0 to 13.8 in. w.c., manifold 3.5 in. w.c.","https://elibrary.tranetechnologies.com/public/residential-hvac/Literature/Installation/18-CH100D1-1B-EN_07012020.pdf"];
SRC.gasp=["North NJ HVAC: natural gas pressure for a furnace, what low and high manifold pressure do","https://northnjhvac.com/natural-gas-pressure-furnace-proper-settings-troubleshooting/"];
SRC.ul2034=["BRK / First Alert: what levels of CO cause an alarm (UL 2034: 70 ppm within 60 to 240 min, 150 ppm within 10 to 50 min, 400 ppm within 4 to 15 min)","https://www.brkelectronics.com/blogs/installer-corner/what-levels-of-co-cause-an-alarm"];
SRC.achrcond=["ACHR News: how a condensing gas furnace works (the return air meets the secondary heat exchanger first)","https://www.achrnews.com/articles/154030-how-a-condensing-gas-furnace-works"];
SRC.emhx=["The Engineering Mindset: HVAC heat exchangers explained","https://theengineeringmindset.com/hvac-heat-exchangers-explained/"];

PHOTOS.furnace={inducer:[gimg("furnace inducer motor draft blower")],ps:[gimg("furnace pressure switch")],igniter:[gimg("furnace hot surface igniter")],fsensor:[gimg("furnace flame sensor rod")],
 gv:[gimg("furnace gas valve White-Rodgers 36J")],burners:[gimg("furnace inshot burners")],hx:[gimg("furnace tubular heat exchanger")],hx2:[gimg("condensing furnace secondary heat exchanger")],
 limit:[gimg("furnace high limit switch")],rollout:[gimg("furnace flame rollout switch manual reset")],board:[gimg("furnace integrated control board")],plate:[gimg("furnace rating plate temperature rise range")],blower:[gimg("furnace blower motor and wheel")],
 bcap:[gimg("blower motor run capacitor 7.5 uF")],filter:[gimg("furnace filter 16x25")],flue:[gimg("furnace vent pipe")],trap:[gimg("condensing furnace condensate trap")],
 gasline:[gimg("furnace gas shutoff valve drip leg")],door:[gimg("furnace door interlock switch")],tstat:[gimg("heating thermostat")],coalarm:[gimg("carbon monoxide alarm")],house:[gimg("supply register warm air")]};

const FLAMP=[["call","Heat call","g"],["ind","Inducer","g"],["ps","Press. switch","g"],["ign","Igniter","a"],["gv","Gas valve","g"],["flame","Flame","g"],["blower","Blower","g"],["lim","Limit open","r"],["roll","Rollout open","r"],["lock","Lockout","r"]];
const htEv=sim=>(t,a,c)=>{if(t==="boom"){if(!sim.S.dead)explode(sim,a)}else log(sim,a,c)};
/* the drawing during a service call: a fault you have to look for shows only after you have looked */
const htSeen=sim=>{const m=sim.mystery;if(!m)return sim.F;const F=Object.assign({},sim.F),did=sim.call&&sim.call.did||{};if(!((sim.prove||{})[m[0]]||[]).some(k=>did[k]))F[m[0]]=false;return F};
const FROWS=[["PRESSURE, IN. W.C."],["inTxt","Gas in"],["manTxt","Manifold"],["draftTxt","Draft"],["FLUE GAS"],["flueTxt","Temp"],["coFTxt","CO"],["FLAME SENSOR"],["uaTxt","Current"],["HOUSE AIR"],["limTxt","At limit"],["riseTxt","Rise"]];
/* smoke and a split cabinet, shown when the equipment is wrecked */
const htWreck=(p,x,y)=>`<g id="${p}burn" opacity="0" transform="translate(${x} ${y})" pointer-events="none"><g fill="#3c3f41" opacity=".9"><circle cx="0" cy="40" r="34"/><circle cx="-34" cy="0" r="27"/><circle cx="34" cy="-18" r="30"/><circle cx="4" cy="-50" r="23"/></g><g fill="#5b5f62" opacity=".85"><circle cx="-12" cy="22" r="18"/><circle cx="22" cy="-8" r="15"/></g><path d="M-66 62l16 22 -10 12 20 22" stroke="#ff5a3a" stroke-width="4" fill="none"/></g>`;
function fSvg(p){const V={set:70,out:30,cfm:1200,man:3.5,inlet:7,lim:165,boff:120},S=HM.furn.init(V),L=HM.furn.look(S,{},V,0),k=HA.pen(p,L);
 return HA.defs()+HA.house(p,L)+`<g transform="translate(168 100)">${HA.furnace(p,L)}</g>`+HA.inst({...k,part:"plate"},457,106,106,"INSTRUMENTS",FROWS)+`<g ${k.a("labels")}>${HA.houseTags()}<g transform="translate(168 100)">${HA.furnTags(p,L)}</g></g>`+htWreck(p,330,200)}

const FURNACE={legend:[["#3d7de0","Gas flame"],["#e0662a","Hot flue gas"],["var(--air-warm)","Warm air",1],["var(--air-cool)","Cool air",1]],id:"furnace",p:"f_",name:"Gas furnace",svg:fSvg("f_"),lamps:FLAMP,txvOnly:[],
 sliders:[
  {k:"set",l:"Thermostat (heating)",u:"°F",min:50,max:85,step:1,v:70,n:[65,75],note:"Normal 65–75°F"},
  {k:"out",l:"Outdoor temperature",u:"°F",min:-20,max:65,step:1,v:30,note:"Colder outdoors means longer runs."},
  {k:"cfm",l:"Heating airflow",u:" CFM",min:300,max:2000,step:10,v:1200,n:[1000,1500],note:"Set it so the temperature rise lands inside the data plate's 35–65°F."},
  {k:"man",l:"Manifold gas pressure",u:" in. w.c.",min:0.5,max:7,step:0.1,v:3.5,n:[3.2,3.8],note:"Natural gas: 3.5 in. w.c. is typical. The data plate has the real number."},
  {k:"inlet",l:"Gas supply (inlet) pressure",u:" in. w.c.",min:0,max:14,step:0.1,v:7,n:[5,13.8],note:"Natural gas: 5.0–13.8 in. w.c., 7 is typical.",more:1},
  {k:"lim",l:"High limit opens at",u:"°F",min:120,max:260,step:5,v:165,n:[160,200],note:"Typically 160–200°F, set at the factory.",more:1},
  {k:"boff",l:"Blower off delay",u:" s",min:90,max:180,step:30,v:120,n:[90,180],note:"90, 120, 150 or 180 seconds; 120 from the factory.",more:1}],
 faults:[["filter","Dirty air filter"],["blower","Blower motor fails"],["bcap","Blower run capacitor weak"],["fuse","24 V fuse on the board blown"],["ign","Hot surface igniter cracked"],["fsDirty","Flame sensor dirty (oxide coating)"],
  ["ground","Poor burner ground"],["gv","Gas valve coil open (won't open)"],["gasLow","Gas supply pressure drops"],["inducer","Inducer motor fails"],
  ["psStuck","Pressure switch stuck closed"],["psHose","Pressure switch hose split"],["vent","Vent partly blocked"],["ventFull","Vent blocked"],
  ["trap","Condensate trap clogged (96% only)"],["hxBlock","Heat exchanger restricted (soot)"],["crack","Cracked heat exchanger"],
  ["limitFail","High limit fails closed"],["rollFail","Rollout switch fails closed"],["coDead","CO alarm battery dead"]],
 hidden:["limitFail","rollFail","coDead"],
 na(f){return f==="trap"&&this.S.type!==96},
 scenarios:[{l:"Heat exchanger meltdown: blower dead, high limit and rollout switch fail closed",f:["blower","limitFail","rollFail"]},
  {l:"Carbon monoxide: cracked heat exchanger, overfired, CO alarm battery dead",f:["crack","coDead"],v:{man:5.5}},
  {l:"Flame rollout fire: sooted heat exchanger, rollout switch fails closed",f:["hxBlock","rollFail"]}],
 startMsg(){return `Gas furnace started. House ${this.S.Troom.toFixed(1)}°F, outdoors ${this.V.out}°F, thermostat ${this.V.set}°F.`},
 parts:{
  board:{n:"Control board",s:"Runs the heating sequence and watches the safeties.",
   w:"The integrated furnace control. It reads the thermostat (R, W, G, Y, C) and the safety switches, and runs the inducer, igniter, gas valve and blower in order. The purple 3 A fuse protects its 24 volts.",
   y:"Order of events: heat call; pressure switch must be open; inducer on; pressure switch closes; prepurge 15 s; igniter warms up 17 s; gas valve opens; flame must prove within 7 s; blower on 25 s after the gas valve. When the call ends: gas off, inducer runs 15 s more, blower runs 90 to 180 s more. The amber light is steady when all is well. A fault flashes a two-digit code: short flashes for the first digit, long for the second. Codes differ by brand, so read the chart on the door. These are Bryant's:"+
    `<ul>${Object.entries(HM.CODES).map(([c,[t,x]])=>`<li><b>${c}</b> (${HM.flashes(+c)}): ${t}. ${x}</li>`).join("")}</ul>`,
   f:"No light at all: no power (door switch, breaker). Steady light but a dead thermostat: check the 24 V and the fuse. A blown fuse means something shorted: find the bare thermostat wire before you put in another one.",
   src:["bryseq","brycode"],faults:["fuse"]},
  plate:{n:"Data plate and test instruments",s:"What this furnace should read, and what it reads now.",
   w:"The plate gives the input (80,000 BTU/h here), the temperature rise range (35 to 65°F here) and the manifold pressure (3.5 in. w.c. here). The dark panel shows what a manometer, a combustion analyzer, a microamp meter and two thermometers read right now.",
   y:"Commissioning a furnace means matching the readings to the plate. Rise = supply air temperature minus return air temperature. Rise too high: more air. Rise too low: less air.",
   f:"A rise above the range overheats the heat exchanger and trips the limit. A rise below it lets flue gas condense where it shouldn't.",src:["trane","carfs"],faults:[]},
  inducer:{n:"Inducer (draft) motor",s:"Pulls flue gas through the heat exchanger and pushes it up the vent.",
   w:"A small blower on the outlet of the heat exchanger.",
   y:"It runs first on every call and clears out any leftover gas. Because it pulls, the inside of the heat exchanger is below room pressure. The pressure switch proves that pull before the board allows any fire.",
   f:"A dead inducer, a blocked vent or a plugged condensate trap all look the same to the board: no proved draft, no fire, code 31. Volts at the plug with no rotation is a dead motor.",
   src:["bryseq","brycode"],faults:["inducer"]},
  ps:{n:"Pressure switch",s:"Proves the inducer is moving flue gas.",
   w:"A diaphragm switch on a hose to the inducer or collector box. It is open at rest and closes on suction (about -0.65 in. w.c. here; the number is printed on the switch).",
   y:"The board first checks that it is open, so a stuck switch can't fake a draft. Then it starts the inducer and waits for it to close.",
   f:"Stuck closed: the board refuses to start (code 23). Won't close (code 31): split or plugged hose, blocked vent, dead inducer, or water in the collector box. The switch is usually telling the truth, so measure the draft before you replace it.",
   src:["brycode","goodlim"],faults:["psStuck","psHose"]},
  igniter:{n:"Hot surface igniter",s:"Glows hot enough to light the gas.",w:"A silicon carbide or silicon nitride element in a ceramic block.",y:"It warms up for 17 s before the gas valve opens and goes off when the flame is being proved.",f:"A cracked element doesn't glow: the gas opens, nothing lights, and the board retries until it locks out. Unplug it and measure it cold: 40 to 70 ohms on this one, OL when it is broken. Hold it by the ceramic block; the element is brittle.",src:["bryseq","carig","achrign"],faults:["ign"]},
  fsensor:{n:"Flame sensor",s:"Proves there is a flame.",
   w:"A metal rod in the flame. The board puts AC on it. A flame passes current better one way than the other, so a tiny DC current flows through the flame to the grounded burner.",
   y:"This board needs at least 0.5 µA and normally reads 4 to 6 µA. Measure it with a microamp meter in series with the sensor wire.",
   f:"Burners that light, burn a few seconds and drop out, over and over, are the sign of a dirty rod or a bad ground. Clean the rod with fine steel wool. If the reading is still low, check the ground from the burner to the board.",
   src:["carfs","carig","bryseq"],faults:["fsDirty","ground"]},
  gv:{n:"Gas valve",s:"Opens the gas to the burners and sets the manifold pressure.",
   w:"A 24 V valve with two seats in a row and a regulator, plus a pressure tap on each side.",
   y:"Natural gas: 5.0 to 13.8 in. w.c. going in (7 is typical) and about 3.5 in. w.c. in the manifold. The orifices and the manifold pressure set the input.",
   f:"Too little manifold pressure: weak heat, low rise, poor lighting. Too much: high rise, limit trips, soot and carbon monoxide. If 24 V reaches the valve and no gas comes out, its coil is open.",
   src:["trane","gasp"],faults:["gv"]},
  burners:{n:"Burners",s:"Shoot the flame straight into the heat exchanger tubes.",w:"A row of inshot burners, one per tube, fed by orifices on the gas manifold. The flame carries across from burner to burner, which is why the igniter sits at one end and the flame sensor at the other.",y:"A healthy flame is blue, steady and goes straight into the tube.",f:"Yellow or lazy flames mean too much gas or too little air. A flame that moves when the blower starts points to a cracked heat exchanger.",src:["gasp","hvsc"],faults:[]},
  hx:{n:"Heat exchanger",s:"Keeps the flame and flue gas apart from the house air.",
   w:"Steel tubes or clamshells. Flue gas inside, house air outside. Cut open here so you can see the gas cool down as it goes from the burner to the inducer.",
   y:"It heats the air without mixing it with flue gas. The inducer keeps the inside at a lower pressure than the house air outside.",
   f:"Overheating from low airflow cracks it over the years. Because the blower pushes harder outside than the inducer pulls inside, house air blows <b>into</b> the flame: the flame moves when the blower starts and the CO in the flue goes up. Confirm it by looking (a borescope), then shut it down and red-tag it. Soot or rust narrows the passages until the flame rolls out.",
   src:["hvsc","ahrihx","emhx"],faults:["crack","hxBlock"]},
  hx2:{n:"Secondary heat exchanger",s:"96% furnace only: takes the last heat out of the flue gas.",w:"A stainless finned coil just above the blower. Flue gas goes through the primary tubes first, then through this coil to the inducer. House air goes the other way: it meets this coil first.",y:"It cools the flue gas below its dew point, so the water vapor turns to water and gives up its heat. That is how a furnace gets above 90%. The gas that is left is cool enough for a PVC vent.",f:"The water is acidic and has to drain through the trap. A dirty secondary cuts airflow just like a dirty filter.",src:["achrcond","emhx"],faults:[]},
  trap:{n:"Condensate trap",s:"96% furnace only: lets the water out and keeps the flue gas in.",w:"A small trap full of water between the collector box and the drain.",y:"Water from the secondary heat exchanger and the vent drains through it.",f:"A clogged trap backs water up into the collector box. The pressure switch loses its signal: the furnace shuts off mid-run and won't start again (code 31).",src:["brycode","achrcond"],faults:["trap"]},
  limit:{n:"High limit",s:"Shuts the gas off if the heat exchanger area gets too hot.",w:"A bimetal switch, closed when it is cool. This one opens at 165°F and closes again by itself when it cools.",y:"It protects the heat exchanger when too little air crosses it.",f:"When it opens, the gas shuts off and the blower keeps running for at least 4 minutes (code 33). Open for more than 3 minutes, or 10 trips in a row, and the board locks out (code 13). The limit is doing its job: look for a dirty filter, a weak blower, closed registers or too much gas.",src:["brycode","goodlim"],faults:["limitFail"]},
  rollout:{n:"Rollout switch",s:"Catches flame that comes out of the burner box.",w:"A bimetal switch near the burners with a red button. It doesn't reset itself.",y:"Flame should never reach it.",f:"A trip means the flame had nowhere to go: a sooted heat exchanger or a blocked vent. Find out why before you press the button.",src:["brycode","goodlim"],faults:["rollFail"]},
  blower:{n:"Blower",s:"Moves house air across the heat exchanger.",w:"A squirrel-cage wheel and motor.",y:"It starts 25 s after the gas valve opens, so the first air isn't cold, and runs on after the call to use the leftover heat.",f:"No blower: the limit trips within minutes. Volts at the motor and a good capacitor, but no rotation: the motor is dead.",src:["bryseq"],faults:["blower"]},
  bcap:{n:"Blower run capacitor",s:"Helps a PSC blower motor start and run.",w:"A single run capacitor, 7.5 µF on this motor.",y:"",f:"A weak capacitor makes the blower run slow and hot. Less air means a higher rise and limit trips. Measure it: more than about 6% under its label means replace it.",src:["beacon"],faults:["bcap"]},
  filter:{n:"Air filter",s:"Catches dust before it reaches the blower and the heat exchanger.",w:"In the return, before the blower.",y:"",f:"A dirty filter cuts airflow, raises the temperature rise and trips the limit. Look at it first: it costs nothing.",src:["safety"],faults:["filter"]},
  flue:{n:"Vent",s:"Carries the flue gas outside.",w:"80%: a metal vent for hot flue gas. 96%: plastic pipe for cool, wet flue gas, and here a second pipe that brings in outdoor air for the burners.",y:"The temperature and CO on the instrument panel are what a combustion analyzer would read here.",f:"Blocked: the pressure switch never closes. Partly blocked: it may close when the furnace is cold and open again once the flue gas gets hot, so the burners cut out mid-run.",src:["brycode","safety"],faults:["vent","ventFull"]},
  gasline:{n:"Gas supply",s:"Shutoff valve, sediment trap and supply pipe.",w:"A hand valve and a capped drop that catches dirt before it reaches the gas valve.",y:"Measure the inlet pressure with the furnace firing and with the other gas appliances on, not at rest.",f:"A supply that can't keep up reads fine at rest and sags as soon as gas flows: weak heat, poor lighting, flame dropping out.",src:["trane","gasp"],faults:["gasLow"]},
  door:{n:"Door switch",s:"Cuts the power when the blower door is off.",w:"A plunger switch in the 120 V supply.",y:"Take the door off and everything stops, the board's light included.",f:"A door that doesn't sit right looks like a dead furnace.",src:["safety"],faults:[]},
  tstat:{n:"Thermostat",s:"Calls for heat (W) when the house is cool.",w:"Low voltage, 24 V from the furnace board.",y:"It closes R to W. The furnace decides everything after that.",f:"A blank thermostat usually means no 24 V from the furnace.",src:["bryseq"],faults:[]},
  coalarm:{n:"CO alarm",s:"Warns the people in the house about carbon monoxide.",w:"A UL 2034 alarm has to sound within 1 to 4 hours at 70 ppm, 10 to 50 minutes at 150 ppm and 4 to 15 minutes at 400 ppm. (This trainer sounds it as soon as the house reaches 70 ppm.)",y:"The last line of defense when flue gas gets into the house.",f:"A dead battery means no warning.",src:["ul2034"],faults:["coDead"]},
  house:{n:"House",s:"Where the heat goes.",w:"Heat leaks out through walls, windows and gaps.",y:"The colder it is outdoors, the longer the burners run in each hour.",f:"",src:[],faults:[]}},
 init(){return Object.assign(HM.furn.init(this.V),{ang:0,iang:0,aoff:0,labels:true})},
 switches:[
  {l:S=>`Blower door: ${S.door?"on":"off"}`,on:S=>S.door,act(sim){sim.S.door=!sim.S.door;log(sim,sim.S.door?"Blower door on. Power restored.":"Blower door off. The door switch cuts the power.")}},
  {l:S=>`Thermostat: ${S.mode}`,on:S=>S.mode==="heat",act(sim){sim.S.mode=sim.S.mode==="heat"?"off":"heat";log(sim,`Thermostat set to ${sim.S.mode}.`)}},
  {l:S=>`Fan: ${S.fan}`,on:S=>S.fan==="on",act(sim){sim.S.fan=sim.S.fan==="auto"?"on":"auto";log(sim,`Fan set to ${sim.S.fan}.`)}},
  {l:S=>`Furnace: ${S.type}%`,on:S=>S.type===96,act(sim){const t=sim.S.type===80?96:80;const S=sim.S,keep={mode:S.mode,fan:S.fan,Troom:S.Troom,coHouse:S.coHouse,labels:S.labels,t:S.t};if(sim.call&&!sim.call.done){log(sim,"Finish the service call before you swap the furnace.","w");return}
   sim.S=Object.assign(sim.init(),HM.furn.init(sim.V,t),keep);log(sim,t===96?"Swapped to a 96% condensing furnace: secondary heat exchanger, plastic vent, condensate trap.":"Swapped to an 80% furnace: metal vent, no secondary heat exchanger.")}},
  {l:S=>`Names: ${S.labels===false?"off":"on"}`,on:S=>S.labels!==false,act(sim){sim.S.labels=sim.S.labels===false}}],
 actions:[],
 resets(S){const r=[];
  if(S.rollOpen)r.push(["Press the rollout reset button",()=>{if(S.Troll>200){log(this,"The rollout switch is still too hot to reset.","w");return}S.rollOpen=false;S.limT=0;log(this,"Rollout switch reset by hand. On a real furnace, find the cause before you do this.","w")}]);
  if(S.lock)r.push(["Cycle the power to clear the lockout",()=>{S.lock=S.trials=S.recycles=S.limTrips=0;S.limT=0;S.st="idle";S.tm=0;S.gvOn=S.ign=S.ind=false;S.pw=false;log(this,"Power off and on again. The lockout is cleared.")}]);
  return r},
 reads(S){const q=HM.furn.rise(S),c=HM.furn.code(S,this.F);return [["House",`${S.Troom.toFixed(1)}°F`],["Supply",`${f0(S.Tsup)}°F`],["Temp rise",q===null?"—":`${f0(q)}°F`],["Manifold",`${S.man.toFixed(1)}<small>in. w.c.</small>`],["Draft",`${S.draft>=.005?"-":""}${S.draft.toFixed(2)}<small>in. w.c.</small>`],["Flame",`${S.uA.toFixed(1)} µA`],["Flue CO",`${f0(S.co)} ppm`],["LED",c<0?"dark":c?`code ${c}`:"steady"],["State",this.stText(S)]]},
 stText(S){return HM.furn.state(S,this.F)},
 status(S){return HM.furn.say(S,this.F,this.V)},
 cmp:{t:900,keep:["type","mode","fan","door"],pick:S=>S.st==="run"&&S.blowerOn&&S.tm>150||(S.flame?.6:S.gvOn?.5:S.ind?.4:0)},
 checks:[
  ["led","Light on the board",(S,F)=>{const c=HM.furn.code(S,F);return c<0?"Dark: no power to the board.":c?`${HM.flashes(c)}: code ${c}. ${HM.CODES[c][0]}.`:"Steady on: no fault right now."},1],
  ["filter","Air filter",(S,F)=>F.filter?"Gray and packed solid. No light comes through.":"Clean. Light comes through it.",1],
  ["v24","24 V at R and C",(S,F)=>F.fuse?"0 volts at R and C, 26 volts at the transformer. The purple 3 A fuse between them reads open.":"26 volts AC. The fuse is good."],
  ["igo","Igniter ohms, unplugged",(S,F)=>F.ign?"OL: the element is open.":"52 ohms cold (40 to 70 is good)."],
  ["rod","Flame sensor rod",(S,F)=>F.fsDirty?"A white crust on the rod. Fine steel wool takes it off.":"Clean, bare metal."],
  ["gnd","Burner ground ohms",(S,F)=>F.ground?"Jumps between 40 ohms and OL. The ground screw is loose, with paint under it.":"0.2 ohms: a good ground."],
  ["gvc","Gas valve volts and ohms",(S,F)=>F.gv?"24 volts arrive while the board tries for ignition, but the coil reads OL: open.":"24 volts arrive during ignition and the coil has continuity."],
  ["gas","Inlet gas pressure",(S,F,V)=>F.gasLow?"4.0 in. w.c. at rest and 2.4 with the burners on. The supply can't keep up.":`${V.inlet.toFixed(1)} in. w.c. at rest, ${Math.max(0,V.inlet-.2).toFixed(1)} with the burners on.`],
  ["ind","Inducer volts",(S,F)=>F.inducer?"120 volts at the plug and the wheel stands still: the motor is dead.":"120 volts at the plug and the wheel spins up."],
  ["psr","Pressure switch ohms, at rest",(S,F)=>F.psStuck?"0 ohms with nothing pulling on it: stuck closed.":"OL: open at rest, as it should be."],
  ["hose","Pressure switch hose",(S,F)=>F.psHose?"Split near the switch. Suck on it and it leaks.":S.type===96&&S.trapLvl>1?"No cracks, but there is water in it.":"Soft, no cracks, no water."],
  ["vent","Vent, from outside",(S,F)=>F.ventFull?"A nest fills the opening.":F.vent?"Half of the opening is choked with twigs and frost.":"Open and clear."],
  ["trap","Condensate trap",(S,F)=>S.type!==96?"This 80% furnace makes no condensate, so it has no trap.":F.trap?"Packed with slime. Water pours out of the collector box when it comes off.":"Clean, and water runs through it."],
  ["hx","Borescope the tubes",(S,F)=>F.hxBlock?"The tubes are choked with soot.":F.crack?"A crack in the second pass, where the metal bends.":"Clean metal all the way, no cracks."],
  ["blow","Blower motor volts",(S,F)=>F.blower?"120 volts at the motor, the capacitor reads good, and the wheel doesn't turn: the motor is dead.":F.bcap?"120 volts at the motor. It turns, but slowly, and it is hot.":"120 volts and it runs at full speed."],
  ["cap","Blower capacitor",(S,F)=>F.bcap?"3.1 µF. The label says 7.5.":"7.4 µF. The label says 7.5."]],
 prove:{filter:["filter"],blower:["blow"],bcap:["cap"],fuse:["v24"],ign:["igo"],fsDirty:["rod"],ground:["gnd"],gv:["gvc"],gasLow:["gas"],inducer:["ind"],psStuck:["psr"],psHose:["hose"],vent:["vent"],ventFull:["vent"],trap:["trap"],hxBlock:["hx"],crack:["hx"]},
 onSlider(){},
 step(dt){HM.furn.step(this.S,this.F,this.V,dt,htEv(this))},
 draw(dt){const S=this.S;if(!S.dead)HM.furn.spin(S,this.F,dt);HA.set(this.p,HM.furn.look(S,htSeen(this),this.V,performance.now(),{labels:S.labels,lightF:this.F}))},
 boom(kind){const F=this.F,S=this.S;
  if(kind==="melt")return{t:"Heat exchanger overheated and failed",b:`<p>With no air across it, the heat exchanger kept taking heat from the burners until the steel warped and split. The cabinet is a fire risk.</p><ul>
   ${F.blower?li(1,"Blower motor dead: no airflow."):""}${F.filter?li(1,"Filter plugged."):""}
   ${li(F.limitFail,"High limit failed closed.","High limit.")}${li(F.rollFail,"Rollout switch failed closed.","Rollout switch.")}</ul>
   <p>The high limit is the switch that should have shut the gas off within minutes. Never jumper a limit.</p><small>Simplified: the sim fails the heat exchanger at 650°F, much faster than in real life.</small>`,wreck:1};
  if(kind==="fire")return{t:"Flame rollout started a fire",b:`<p>The flame couldn't get through the heat exchanger, so it rolled out of the burner box and cooked the wiring and the cabinet.</p><ul>
   ${F.hxBlock?li(1,"Heat exchanger choked with soot."):""}${F.ventFull||F.vent?li(1,"Vent blocked."):""}
   ${li(F.rollFail,"Rollout switch failed closed.","Rollout switch.")}</ul><small>Simplified.</small>`,wreck:1};
  return{t:"Carbon monoxide filled the house",b:`<p>Flue gas with high carbon monoxide spilled into the house and built up to ${f0(S.coHouse)} ppm. That is a life-threatening level.</p><ul>
   ${F.crack?li(1,"Cracked heat exchanger: the blower blew into the flame, made CO and pushed flue gas out at the burners."):""}
   ${S.man>4?li(1,`Overfired at ${S.man.toFixed(1)} in. w.c. manifold pressure, which makes far more CO.`):""}
   ${li(F.coDead,"CO alarm battery dead: nobody was warned.","CO alarm.")}</ul>
   <p>A combustion test at every service and a working CO alarm on every level catch this.</p><small>Simplified: the build-up is sped up.</small>`,wreck:0};
 }};
FURNACE.lampOn=S=>({call:S.calling,ind:S.ind&&!FURNACE.F.inducer,ps:S.psC&&S.door,ign:S.ign,gv:S.gvOn,flame:S.flame,blower:S.blowerOn,lim:S.limOpen,roll:S.rollOpen,lock:!!S.lock});
