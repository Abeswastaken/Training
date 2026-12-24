/* ============ PNEUMATIC BUILDER: the service calls ============
 WHY[system][cause]  t: the cause as an answer, sign: what you would find if this were it, see: the checks that show it, ends: every one of them, even two ends of one tube
 CALLS[i]  s: ready system, a: the cause, c: what the customer says, oa: outdoor °F, f(B): what is wrong, run: how long it has been wrong (s)
           opts: the answers to choose from, need: sets of checks, one whole set has to be taken before an answer counts
           why: what was going on, fix: what you do about it, mend(B): puts it right (left out: the fault is taken off its part)
 A check is "part.PORT" (gauge, thermometer or volt meter there), "look:part", "room:part" (your thermometer in the room) or "hiss:part.PORT" (the tube at that port) */
const WHY={
heat:{
 prv:{t:"The PRV lets too little air through",sign:"there would be plenty of air in front of the PRV and too little behind it",see:["prv.IN","prv.OUT"]},
 comp:{t:"The compressor has stopped",sign:"the tank would be empty",see:["comp.OUT"]},
 weld:{t:"The compressor's pressure switch doesn't stop it",sign:"the motor would run on and on, and the tank would go far over 90 psi",see:["look:comp"]},
 rel:{t:"The tank's relief valve is worn and opens too early",sign:"it would open below 90 psi, while the motor starts and stops as usual",see:["look:comp"]},
 dry:{t:"The air dryer has failed",sign:"there would be water in the filter's bowl, and the dryer would stand still",see:["look:dry","look:fil"]},
 clog:{t:"The filter is clogged",sign:"its element would be dark with dirt, and there would be less air behind it than in front",see:["look:fil"]},
 leak:{t:"The tube to the valve leaks",sign:"you would hear air hiss out of that tube",see:["hiss:ts.B","ts.B"]},
 kink:{t:"The tube to the valve is pinched shut",sign:"the two ends of that tube would read different pressures",see:["ts.B","v.A"],ends:true},
 cal:{t:"The thermostat is out of adjustment",sign:"it would send about 8 psi when the room is several degrees off its setting",see:["ts.B","look:ts"]},
 rupt:{t:"The thermostat's diaphragm is torn",sign:"air would hiss out of the thermostat",see:["look:ts"]},
 dia:{t:"The valve's diaphragm is torn",sign:"air would hiss out under the valve's dome",see:["look:v"]},
 stuck:{t:"The valve's stem is stuck",sign:"the valve would get the right pressure, but its pointer would not follow",see:["v.A","look:v"]},
 pump:{t:"The pump has failed",sign:"its shaft would stand still",see:["look:pu"]},
 bo:{t:"The boiler has locked itself out",sign:"it would show a red light, and its supply pipe would be cold",see:["look:bo","bo.S"]}},
cool:{
 act:{t:"The thermostat is the wrong kind for this valve",sign:"the pressure would fall as the room gets warmer",see:["ts.B","look:ts"]},
 leak:{t:"The tube to the valve leaks",sign:"you would hear air hiss out of that tube",see:["hiss:ts.B","ts.B"]},
 dia:{t:"The valve's diaphragm is torn",sign:"air would hiss out under the valve's dome",see:["look:v"]},
 main:{t:"There is no main air",sign:"the main air gauge would read 0 psi",see:["ma.OUT","ts.M"]},
 stuck:{t:"The valve's stem is stuck",sign:"the valve would get more than 13 psi and still stand shut",see:["v.A","look:v"]},
 ch:{t:"The chiller is off",sign:"the water coming out of it would be warm",see:["ch.S","look:ch"]},
 pump:{t:"The pump has failed",sign:"its shaft would stand still",see:["look:pu"]}},
one:{
 plug:{t:"The restrictor is plugged",sign:"there would be 20 psi in front of it and next to nothing behind it, with no leak to blame",see:["re.A","re.B"]},
 wrong:{t:"Somebody left out the restrictor",sign:"the pressure in the tube could never fall, however cold the room is",see:["re.B","look:re"]},
 leak:{t:"The tube to the valve leaks",sign:"you would hear air hiss out of that tube",see:["hiss:v.A","v.A"]},
 cal:{t:"The thermostat is out of adjustment",sign:"it would send about 8 psi when the room is several degrees off its setting",see:["ts.B","look:ts"]},
 dia:{t:"The valve's diaphragm is torn",sign:"air would hiss out under the valve's dome",see:["look:v"]},
 pump:{t:"The pump has failed",sign:"its shaft would stand still",see:["look:pu"]}},
seq:{
 mainc:{t:"The cooling positioner gets no main air",sign:"the gauge on its M fitting would read 0 psi",see:["vc.M"]},
 over:{t:"The two positioners are set to work at the same time",sign:"both valves would stand open together",see:["look:vh","look:vc"]},
 cal:{t:"The thermostat is out of adjustment",sign:"it would send about 8 psi when the room is several degrees off its setting",see:["ts.B","look:ts"]},
 diah:{t:"The heating valve's diaphragm is torn",sign:"air would hiss out under its dome",see:["look:vh"]},
 diac:{t:"The cooling valve's diaphragm is torn",sign:"air would hiss out under its dome",see:["look:vc"]},
 ch:{t:"The chiller is off",sign:"the water coming out of it would be warm",see:["ch.S","look:ch"]},
 pc:{t:"The chilled water pump has failed",sign:"its shaft would stand still",see:["look:pc"]}},
rev:{
 dead:{t:"The reversing relay puts out no air",sign:"it would have main air and a signal, but 0 psi at its outlet",see:["rv.M","rv.P","rv.B"]},
 swap:{t:"The new thermostat is the wrong kind",sign:"DA would be printed inside its cover",see:["look:ts","ts.B"]},
 leak:{t:"The tube to the valve leaks",sign:"you would hear air hiss out of that tube",see:["hiss:v.A","v.A"]},
 dia:{t:"The valve's diaphragm is torn",sign:"air would hiss out under the valve's dome",see:["look:v"]},
 main:{t:"There is no main air",sign:"the main air gauge would read 0 psi",see:["ma.OUT","ts.M"]},
 pump:{t:"The pump has failed",sign:"its shaft would stand still",see:["look:pu"]}},
reset:{
 oares:{t:"The restrictor of the outdoor transmitter is plugged",sign:"the outdoor signal would be near 0 psi, as if it were bitterly cold",see:["re.A","xo.B"]},
 card:{t:"The reset schedule is set the wrong way around",sign:"its card would ask for hotter water in warmer weather",see:["look:rc"]},
 pe:{t:"The warm weather switch is set too low",sign:"its contact would be open although it's cold outside",see:["pe.P","look:pe","pe.Bk"]},
 xw:{t:"The water transmitter sends no signal",sign:"it would read near 0 psi although the water is hot",see:["xw.B","xw.W1"]},
 dia:{t:"The mixing valve's diaphragm is torn",sign:"air would hiss out under the valve's dome",see:["look:v"]},
 pump:{t:"The pump has failed",sign:"it would get 120 V and still stand still",see:["look:pu","pu.E"]},
 bo:{t:"The boiler has locked itself out",sign:"it would show a red light, and its supply pipe would be cold",see:["look:bo","bo.S"]}},
ahu:{
 min:{t:"The minimum position is set to nothing",sign:"the gradual switch would send 0 psi",see:["gs.B","look:gs"]},
 ep:{t:"The coil of the EP valve is burned out",sign:"it would get 120 V and still let no air through to COM",see:["ep.E","ep.C","ep.NC"]},
 aux:{t:"The fan's contact doesn't close",sign:"the EP valve would get 0 V with the fan running",see:["ep.E","look:fa"]},
 link:{t:"The outdoor damper's linkage slips",sign:"the rod would move, but the blades would not",see:["od.A","look:od"]},
 dia:{t:"The outdoor damper's actuator leaks",sign:"air would hiss out of it",see:["look:od"]},
 vh:{t:"The hot water valve's diaphragm is torn",sign:"air would hiss out under its dome, and the coil would run at full heat",see:["look:vh"]},
 fil:{t:"The air filter is packed with dirt",sign:"you would see it on the filter",see:["look:af"]}},
dn:{
 stuck:{t:"The day/night PRV doesn't change over",sign:"the clock would call for night, but the main air would stay at 13 psi",see:["ck.O","prv.OUT"]},
 clock:{t:"The time clock is 12 hours off",sign:"its dial and your watch would not agree",see:["look:ck"]},
 cal:{t:"The thermostat is out of adjustment",sign:"it would send about 8 psi when the room is several degrees off its setting",see:["ts.B","look:ts"]},
 dia:{t:"The valve's diaphragm is torn",sign:"air would hiss out under the valve's dome",see:["look:v"]},
 comp:{t:"The compressor has stopped",sign:"the tank would be empty",see:["comp.OUT"]},
 bo:{t:"The boiler has locked itself out",sign:"it would show a red light, and its supply pipe would be cold",see:["look:bo","bo.S"]}}
};
const branchLine=(B,a,b)=>B.links.find(l=>l.k==="air"&&(l.a.p===B.key(a[0]).id&&l.a.t===a[1]&&l.b.p===B.key(b[0]).id&&l.b.t===b[1]||l.b.p===B.key(a[0]).id&&l.b.t===a[1]&&l.a.p===B.key(b[0]).id&&l.a.t===b[1]));
const flt=(k,v)=>B=>{B.key(k).st.fault=v};
const CALLS=[
{s:"heat",a:"prv",c:"It's way too warm in the office. I turned the thermostat down to 65, and an hour later it's just as warm.",f:B=>{B.key("prv").st.fault="prvLow";B.key("ts").st.sp=65},opts:["prv","leak","rupt","dia","stuck","bo"],need:[["prv.IN","prv.OUT"],["look:prv"],["prv.OUT","look:comp"],["ts.M","comp.OUT"],["ts.M","look:comp"]],
 why:"Main air was only 6 psi. The thermostat asked for as much as it could get, but the valve needs 8 psi to shut all the way.",fix:"You clean the PRV and set it back to 20 psi, and the thermostat back to 72°F.",mend:B=>{B.key("prv").st.fault=null;B.key("ts").st.sp=72}},
{s:"heat",a:"comp",c:"The whole building is overheated this morning, not only this office. It was fine yesterday evening.",f:B=>{const c=B.key("comp");c.st.fault="dead";B.setP(c,"T",0);c.st.P=0},opts:["comp","prv","rupt","dia","cal","leak"],need:[["comp.OUT"],["look:comp"]],
 why:"The compressor's motor had failed and the air ran out over night. Without air, every NO heating valve in the building opens.",fix:"You replace the motor. The tank fills up again, and the main air comes back.",mend:B=>{const c=B.key("comp");c.st.fault=null;B.setP(c,"T",78)}},
{s:"heat",a:"leak",c:"This office is always too warm in winter. The one next door, on the same boiler and compressor, is fine.",f:B=>{branchLine(B,["ts","B"],["v","A"]).leak="big"},opts:["leak","prv","comp","cal","bo","stuck"],need:[["hiss:ts.B"]],
 why:"The tube to the valve had a crack. The thermostat could not build up any pressure in it, so the valve stayed open.",fix:"You cut out the bad piece and put in a coupling.",mend:B=>B.links.forEach(l=>delete l.leak)},
{s:"heat",a:"kink",c:"Since the painters moved the filing cabinets, this office doesn't cool down any more. It must be over 80.",f:B=>{branchLine(B,["ts","B"],["v","A"]).kink=true;B.changed()},opts:["kink","leak","prv","rupt","cal","dia"],need:[["ts.B","v.A"]],
 why:"A cabinet stood on the tube. The thermostat sent its pressure, but nothing of it arrived at the valve.",fix:"You move the cabinet and replace the flattened piece of tube.",mend:B=>{B.links.forEach(l=>delete l.kink);B.changed()}},
{s:"heat",a:"cal",c:"The thermostat is set to 72, but it never gets above 68 in here. The office next door is fine.",f:flt("ts","cal"),opts:["cal","pump","bo","prv","stuck","leak"],need:[["ts.B","look:ts"],["ts.B","room:room"]],
 why:"The room was about 4°F colder than the setting, and the thermostat still sent about 8 psi, as if all were well. At 4°F below its setting it should have sent 0 psi.",fix:"You adjust it: at its setting, it has to send 8 psi."},
{s:"heat",a:"rupt",c:"There's a hiss somewhere behind my desk, and it's far too warm in here.",f:flt("ts","rupt"),opts:["rupt","leak","dia","prv","kink","cal"],need:[["look:ts"]],
 why:"The thermostat's diaphragm was torn. Its main air ran out into the room instead of into the branch, so the valve opened.",fix:"You replace the thermostat. It can't be repaired in the field."},
{s:"heat",a:"dia",c:"Too warm in the office again. The last technician put in a new thermostat, and nothing changed.",f:flt("v","diaphragm"),opts:["dia","prv","rupt","leak","cal","kink"],need:[["look:v"]],
 why:"The rubber in the valve's head was torn, and the air ran out of it. The spring pushed the valve open, whatever the thermostat sent.",fix:"You replace the diaphragm in the valve's head."},
{s:"heat",a:"stuck",c:"It has been 80 degrees in here since the first cold day this fall.",f:B=>{const v=B.key("v").st;v.fault="stuck";v.open=v.stuckAt=1;v.x=0},opts:["stuck","kink","leak","dia","rupt","prv"],need:[["v.A","look:v"]],
 why:"The valve got plenty of air, but its stem was stuck in the packing, all the way open.",fix:"You free the stem and put in new packing.",mend:B=>{const v=B.key("v").st;v.fault=null;v.stuckAt=0}},
{s:"heat",a:"pump",c:"No heat in the office since yesterday. The radiators in the hallway, on another loop, are hot.",run:1300,f:flt("pu","pump"),opts:["pump","bo","cal","prv","kink","stuck"],need:[["look:pu"]],
 why:"The pump's shaft was seized. The thermostat had opened the valve all the way, but no water moved.",fix:"You replace the pump."},
{s:"heat",a:"bo",c:"It's getting colder and colder in here. The thermostat is turned up as far as it goes.",run:1300,f:B=>{B.key("bo").st.fault="boilerLock";B.key("bo").st.Tb=74;B.key("ts").st.sp=80},opts:["bo","pump","cal","kink","stuck","leak"],need:[["look:bo"],["bo.S"]],
 why:"The boiler had locked itself out on its high limit. The valve was wide open, but the water was cold.",fix:"You find out why it got too hot, then reset it.",mend:B=>{const b=B.key("bo").st;b.fault=null;b.lock=false;B.key("ts").st.sp=72}},

{s:"heat",a:"weld",c:"Every few minutes something roars in the boiler room, so loud that I hear it up here. The offices are fine.",f:flt("comp","welded"),opts:["weld","rel","prv","clog","dry","comp"],need:[["look:comp"]],
 why:"The contacts of the pressure switch were welded together. The compressor never stopped, and at 110 psi the relief valve let the air out.",fix:"You replace the pressure switch. The relief valve did its job. Never plug one or set it higher.",mend:B=>{B.key("comp").st.fault=null}},
{s:"heat",a:"dry",c:"Thermostats all over the building act up, a new one every week. The last one we took off the wall had water in it.",f:B=>{B.key("dry").st.fault="dryer";B.key("fil").st.water=.8},opts:["dry","clog","prv","comp","weld","rel"],need:[["look:dry"]],
 why:"The dryer had stopped. The water in the air went past the filter and into the tubes, and from there into the thermostats.",fix:"You repair the dryer, empty the filter's bowl and blow out the tubes.",mend:B=>{B.key("dry").st.fault=null;B.key("fil").st.water=0}},

{s:"cool",a:"act",c:"We got a new thermostat this morning. Since then it's been getting hotter and hotter in here.",run:2400,f:B=>{B.key("ts").st.act="RA"},opts:["act","leak","dia","ch","main","pump"],need:[["look:ts","ts.B"]],
 why:"The new thermostat was reverse acting. As the room got warmer, it sent less air, and the NC cooling valve shut.",fix:"You put in a direct acting thermostat.",mend:B=>{B.key("ts").st.act="DA"}},
{s:"cool",a:"leak",c:"It's stuffy and warm in this office all afternoon. In the morning it's not so bad.",run:2400,f:B=>{branchLine(B,["ts","B"],["v","A"]).leak="big"},opts:["leak","act","ch","pump","dia","main"],need:[["hiss:ts.B"]],
 why:"The tube to the valve had a hole. The cooling valve needs more than 9 psi to open, and the thermostat could not build that up.",fix:"You cut out the bad piece and put in a coupling.",mend:B=>B.links.forEach(l=>delete l.leak)},
{s:"cool",a:"stuck",c:"The cooling hasn't worked since we turned it on this spring. The other offices are nice and cool.",run:2400,f:B=>{const v=B.key("v").st;v.fault="stuck";v.open=v.stuckAt=0;v.x=0},opts:["stuck","ch","pump","dia","act","leak"],need:[["v.A","look:v"]],
 why:"The valve got plenty of air, but after a winter without moving, its stem was stuck shut.",fix:"You free the stem and put in new packing.",mend:B=>{B.key("v").st.fault=null}},
{s:"cool",a:"ch",c:"It's almost 90 in the office, and what comes out of the fan coil feels like room air.",f:B=>{B.key("ch").st.hoa="off"},opts:["ch","pump","stuck","leak","act","dia"],need:[["ch.S"],["look:ch"]],
 why:"The chiller had been switched off. The valve was wide open, but the water in the loop was warm.",fix:"You find out who switched it off and why, then start it again.",mend:B=>{B.key("ch").st.hoa="hand"}},

{s:"one",a:"plug",c:"This office is much too warm. It got worse little by little, over the last few months.",f:flt("re","plug"),opts:["plug","leak","dia","cal","wrong","pump"],need:[["re.A","re.B","look:ts"],["re.A","re.B","hiss:v.A"],["re.A","re.B","hiss:ts.B"]],
 why:"Oil and dirt had closed the tiny hole. There were 20 psi in front of the restrictor and almost nothing behind it, so the valve opened all the way.",fix:"You put in a new restrictor, and look at the filter at the compressor: that is where the oil should have stayed."},
{s:"one",a:"wrong",c:"The office is freezing. The handyman worked on the tubing this morning.",run:1500,f:flt("re","open"),opts:["wrong","plug","leak","cal","dia","pump"],need:[["look:re"]],
 why:"The handyman had joined the two tubes with a plain coupling, right where the restrictor had been. The main pushed in more air than the thermostat could let out, so the valve stayed shut.",fix:"You put a 0.005 in. restrictor back in its place."},
{s:"one",a:"leak",c:"Too hot in here, and there's a hiss in the ceiling.",f:B=>{const l=branchLine(B,["re","B"],["v","A"])||B.linkAt(B.key("v"),"A")[0];l.leak="big"},opts:["leak","plug","dia","cal","wrong","pump"],need:[["hiss:v.A"]],
 why:"The restrictor lets in only a trickle of air, so with one tube even a small hole is enough to empty the line.",fix:"You cut out the bad piece and put in a coupling.",mend:B=>B.links.forEach(l=>delete l.leak)},

{s:"seq",a:"mainc",c:"It gets hot in here every afternoon. The heating in the morning works fine.",oa:92,run:2000,f:B=>{const l=branchLine(B,["ma","OUT"],["vc","M"]);l.kink=true;B.changed();B.setP(B.key("vc"),"M",0);B.key("room").st.gain=8000},opts:["mainc","over","diac","ch","pc","cal"],need:[["vc.M"]],
 why:"The cooling valve got the thermostat's signal, but its positioner had no main air to push with: that tube was pinched.",fix:"You replace the pinched piece of tube.",mend:B=>{B.links.forEach(l=>delete l.kink);B.changed()}},
{s:"seq",a:"over",c:"Nobody complains about the temperature. But the gas bill and the electric bill have both gone way up.",oa:50,f:B=>{Object.assign(B.key("vc").st,{pstart:3,pspan:10});Object.assign(B.key("vh").st,{pstart:3,pspan:10})},opts:["over","mainc","diah","diac","cal","ch"],need:[["look:vh","look:vc"]],
 why:"Both positioners were set from 3 to 13 psi. Hot and chilled water ran at the same time and fought each other, and the room stayed comfortable all the while.",fix:"You set heating to 3 to 7 psi and cooling to 9 to 13 psi.",mend:B=>{Object.assign(B.key("vh").st,{pstart:3,pspan:4});Object.assign(B.key("vc").st,{pstart:9,pspan:4})}},
{s:"seq",a:"diah",c:"In summer it's fine. But now, in the fall, it never gets below 78 in here.",oa:45,f:flt("vh","diaphragm"),opts:["diah","diac","over","mainc","cal","pc"],need:[["look:vh"]],
 why:"The heating valve's diaphragm was torn. That valve is NO, so it heated all the time, and the cooling valve opened to fight it.",fix:"You replace the diaphragm in the heating valve."},

{s:"rev",a:"dead",c:"It's roasting in here, and the thermostat doesn't do a thing.",f:flt("rv","dead"),opts:["dead","swap","leak","dia","main","pump"],need:[["rv.P","rv.B"]],
 why:"The relay had main air and a signal, but nothing came out. Without air, the valve's spring opens the port to the boiler.",fix:"You replace the relay."},
{s:"rev",a:"swap",c:"The thermostat was replaced last week. Now the room is far too hot, and turning it down makes it worse.",f:B=>{B.key("ts").st.act="DA";B.key("room").st.T=74},opts:["swap","dead","leak","dia","main","pump"],need:[["look:ts","ts.B"],["look:ts","v.A"]],
 why:"The new thermostat was direct acting. The relay turned its signal over, so a warmer room opened the valve even more.",fix:"With a direct acting thermostat the relay isn't needed: you take it out and run the branch straight to the valve. Here you put a reverse acting thermostat back in.",mend:B=>{B.key("ts").st.act="RA"}},

{s:"reset",a:"oares",c:"It's a mild day, and the radiators are so hot you can't touch them. Everybody has a window open.",oa:50,f:flt("re","plug"),opts:["oares","card","pe","xw","dia","bo"],need:[["xo.B","re.A"],["xo.B","look:rc"],["re.B","re.A"]],
 why:"No air got through the restrictor, so the outdoor signal fell to 0 psi. To the controller that means far below zero outside, and it asked for the hottest water on its schedule.",fix:"You put in a new 0.007 in. restrictor."},
{s:"reset",a:"card",c:"On mild days it's too hot. On really cold days, like today, we freeze.",oa:5,run:3300,f:B=>{Object.assign(B.key("rc").st,{spLo:90,spHi:180})},opts:["card","oares","xw","pe","dia","bo"],need:[["look:rc"]],
 why:"Somebody had set the schedule upside down: 90°F water at 0°F outside, and 180°F water at 60°F.",fix:"You set it to 180°F at 0°F, and 90°F at 60°F.",mend:B=>{Object.assign(B.key("rc").st,{spLo:180,spHi:90})}},
{s:"reset",a:"pe",c:"No heat this morning. It's 40 outside, and the boiler room is dead quiet.",oa:40,run:2700,f:B=>{Object.assign(B.key("pe").st,{sp:5.5,on:true})},opts:["pe","bo","pump","card","oares","dia"],need:[["look:pe","pe.P"],["pe.Bk","look:pe"],["pu.E","look:pe"]],
 why:"The PE switch was set so low that it saw warm weather at 40°F. It had cut off the pump and the boiler.",fix:"You set it back to 8.4 psi. It now stops the heating at about 67°F outside.",mend:B=>{B.key("pe").st.sp=8.4}},
{s:"reset",a:"xw",c:"The radiators are boiling hot, and they've been like that for days, whatever the weather.",oa:45,f:flt("xw","xmtr"),opts:["xw","oares","card","pe","dia","pump"],need:[["xw.B","xw.W1"],["xw.B","xw.W2"],["xw.B","look:bb"]],
 why:"The water transmitter sent almost nothing. To the controller that means ice cold water, so it kept the port to the boiler wide open.",fix:"You replace the transmitter."},
{s:"reset",a:"dia",c:"The boiler runs, the pump runs, and still the building is getting colder.",oa:15,run:2000,f:flt("v","diaphragm"),opts:["dia","card","pe","pump","bo","xw"],need:[["look:v"]],
 why:"The valve's diaphragm was torn. Port NC to the boiler stayed shut, and the pump only pushed the same water around.",fix:"You replace the diaphragm."},

{s:"ahu",a:"min",c:"People get headaches in here on cold days. It smells like yesterday's lunch.",oa:0,run:3600,f:B=>{B.key("gs").st.set=0;B.key("rc1").st.sp=65},opts:["min","ep","link","dia","fil","vh"],need:[["gs.B"],["look:gs"]],
 why:"On cold days the mixed air controller shuts the outdoor damper. Nothing kept it open any more: the minimum position was turned down to 0 psi.",fix:"You set the gradual switch to 9.5 psi: 30% outdoor air, always.",mend:B=>{B.key("gs").st.set=9.5}},
{s:"ahu",a:"ep",c:"It's stuffy in here, and too warm, although it's cool outside. The fan is running, I can hear it.",oa:50,run:3600,f:flt("ep","epCoil"),opts:["ep","aux","min","link","dia","fil"],need:[["ep.E","ep.C"],["ep.E","od.A"],["ep.E","look:ep"]],
 why:"The EP valve got its 120 V, but its coil was burned out. It never passed the air on to the dampers, so the outdoor damper stayed shut.",fix:"You replace the coil."},
{s:"ahu",a:"aux",c:"No fresh air since the electrician was here. The fan runs.",oa:50,run:3600,f:flt("fa","aux"),opts:["aux","ep","min","link","dia","fil"],need:[["ep.E"],["fa.AUX"]],
 why:"The fan's auxiliary contact was not connected any more. The EP valve got 0 V, so it let the air out of the dampers, as if the fan were off.",fix:"You put the wire back on the fan's contact."},
{s:"ahu",a:"link",c:"The mixed air stays warm all day, although it's cool outside. The people upstairs say there's no fresh air.",oa:50,run:3600,f:B=>{const d=B.key("od").st;d.fault="linkage";d.stuckAt=0;d.open=0},opts:["link","dia","ep","min","aux","fil"],need:[["look:od"]],
 why:"The clamp on the damper's shaft was loose. The rod went out, but the blades stayed shut.",fix:"You set the blades to match the rod and tighten the clamp.",mend:B=>{B.key("od").st.fault=null}},

{s:"dn",a:"stuck",c:"I come in at two in the morning to clean, and it's as warm as during the day. Who pays for that?",f:B=>{B.key("ck").st.occ=true;B.key("prv").st.fault="stuckDay"},opts:["stuck","clock","cal","dia","comp","bo"],need:[["ck.O","prv.OUT"],["ck.O","ts.M"],["ck.O","look:prv"],["look:ck","prv.OUT"],["look:ck","look:prv"]],
 why:"The clock called for night, but the PRV stayed at its day pressure of 13 psi. The thermostat never heard about the night.",fix:"You replace the switching valve in the day/night PRV."},
{s:"dn",a:"clock",c:"It's ten in the morning and we're all freezing. The cleaning crew says it's nice and warm at night.",f:B=>{B.key("ck").st.occ=true;B.key("ck").st.wrong=true},opts:["clock","stuck","cal","bo","dia","comp"],need:[["look:ck"]],
 why:"The clock was 12 hours off after a power failure. By day it sent the night pressure, 18 psi, and the thermostat went to 64°F.",fix:"You set the clock to the right time.",mend:B=>{B.key("ck").st.occ=false;B.key("ck").st.wrong=false}}
];
/* puts a call on a board: the ready system with its fault, some hours later */
const callLoad=(B,c)=>{const S=SYS[c.s];B.clear();B.Tout=c.oa??S.oa??30;S.f(B);primeAir(B);B.run(900);c.f(B);B.run(c.run||7200)};
const callMend=(B,c)=>{if(c.mend)c.mend(B);else B.parts.forEach(p=>{if(p.st.fault)p.st.fault=null});B.parts.forEach(p=>{if(p.type==="tstat")p.st.over=0})};
/* has one of the sets of checks been taken? took: the checks so far. Any gauge on the same tubes counts as the one that is asked for */
const callProved=(B,c,took)=>c.need.some(set=>set.every(id=>took.some(t=>t===id||samePlace(B,t,id))));
const samePlace=(B,a,b)=>{const h=s=>s.startsWith("hiss:")?s.slice(5):s;if(a.startsWith("hiss:")!==b.startsWith("hiss:"))return false;if(/^(look|room):/.test(a)||/^(look|room):/.test(b))return false;
 const [ka,ta]=h(a).split("."),[kb,tb]=h(b).split("."),p=B.key(ka),q=B.key(kb);if(!p||!q)return false;const x=B.kind(p,ta),y=B.kind(q,tb);if(x!==y||x==="water"||x==="duct")return false;
 if(x==="air")return B.netOf(p,ta)===B.netOf(q,tb);return B.links.some(l=>l.k==="elec"&&(l.a.p===p.id&&l.b.p===q.id||l.a.p===q.id&&l.b.p===p.id))||ka===kb&&ta===tb};
