/* ============ MOTORS PAGE: the ready systems ============ the same shape as tph_sys.js. The drive is in mot_drive.js, the parts around it in mot_parts.js
 Wire colors: 480 V brown orange yellow, on the line and on the motor side. 24 V DC: red is +24 V, black its common, blue what goes into a digital input. White is a speed or pressure signal, purple a relay of the drive */
const LINE3=`pa.L1 di.L1 br
pa.L2 di.L2 or
pa.L3 di.L3 ye
di.T1 vf.L1 br
di.T2 vf.L2 or
di.T3 vf.L3 ye`,OUT3=`
vf.T1 mo.T1 br
vf.T2 mo.T2 or
vf.T3 mo.T3 ye
vf.DG vf.DCOM bk
`,MOT10={mA:12.3,mRpm:1763,mHp:10,hp:10};
const SYS={
fan:{n:"Fan on 0-10 V",b:"Supply fan",h:"Supply fan, 10 hp. The automation system starts it and asks for a speed with 0-10 V. Three safety switches can stop it",
 env:envM({kind:"vav",vav:.8}),world:motW,zones:[{x:270,y:16,w:430,h:620,t:"Electrical room"},{x:450,y:660,w:360,h:260,t:"Air handler",b:1}],
 f:B=>mk(B,`pa panel3 20 40 Panel
di fdisc3 40 270 Fused disconnect
vf vfd 300 40 Drive
mo m3 480 700 Fan motor
bc ddc 820 40 Automation controller
fz fstat 840 350 Freezestat
sm smk 840 470 Smoke detector
hs hstat 840 590 High static switch`,LINE3+OUT3+`vf.P24 bc.C1 rd
bc.NO1 vf.DI1 bl
bc.AO vf.AI1 wh
bc.CM vf.AG3 bk
vf.R2C bc.UI pu
vf.R2B bc.CU pu
vf.P24 fz.1 rd
fz.2 sm.1 rd
sm.2 hs.1 rd
hs.2 vf.DI4 bl`,{pa:{amps:40},di:{amps:25},mo:{hp:10,dr:"fan",top:true},bc:{pct:75},hs:{sp:5},vf:{...MOT10,mode:"auto",d3:"none",dec:30}})},
pump:{n:"Pump on 4-20 mA",b:"Pump",h:"Hot water pump, 10 hp. A transmitter tells the drive the pressure in the loop, and the drive holds it",
 env:envM({kind:"loop",vo:.7}),world:motW,zones:[{x:270,y:16,w:430,h:620,t:"Drive"},{x:450,y:660,w:560,h:260,t:"Mechanical room",b:1}],
 f:B=>mk(B,`pa panel3 20 40 Panel
di fdisc3 40 270 Fused disconnect
vf vfd 300 40 Drive
mo m3 480 700 Pump motor
tg toggle 860 380 Pump switch
tx tx 860 700 Pressure transmitter`,LINE3+OUT3+`vf.P24 tg.1 rd
tg.2 vf.DI1 bl
vf.P24 tx.P rd
tx.M vf.AI2 wh`,{pa:{amps:40},di:{amps:25},mo:{hp:10,dr:"pump",top:true},tx:{q:"dp",full:30},vf:{...MOT10,mode:"auto",ref:"pid",a2:"ma",sp:12,full:30,lo:15,d3:"none",d4:"none",acc:10,dec:10,ti:5}})},
damp:{n:"Fan waits for its damper",b:"Damper first",h:"Outdoor air fan, 10 hp. The drive opens the damper first and starts the fan when the damper says that it is open",
 env:envM({kind:"damp"}),world:motW,zones:[{x:270,y:16,w:430,h:620,t:"Drive"},{x:450,y:660,w:360,h:260,t:"Outdoor air fan",b:1},{x:10,y:660,w:250,h:260,t:"Outdoor air duct",b:1}],
 f:B=>mk(B,`pa panel3 20 40 Panel
di fdisc3 40 250 Fused disconnect
tf x24 50 490 24 V transformer
vf vfd 300 40 Drive
mo m3 480 700 Fan motor
dm dmp 40 700 Damper actuator
bc ddc 820 40 Automation controller`,LINE3+OUT3+`di.T1 tf.H1 br
di.T2 tf.H2 or
tf.X1 vf.R1C pu
vf.R1B dm.1 pu
dm.2 tf.X2 bk
vf.P24 dm.S1 rd
dm.S2 vf.DI2 bl
vf.P24 bc.C1 rd
bc.NO1 vf.DI1 bl
bc.AO vf.AI1 wh
bc.CM vf.AG3 bk`,{pa:{amps:40},di:{amps:25},mo:{hp:10,dr:"fan",top:true},bc:{pct:80,nofb:true},dm:{tr:20},vf:{...MOT10,mode:"auto",d2:"permit",d3:"none",d4:"none",r1:"damper",dec:30}})},
tower:{n:"Cooling tower fan",b:"Tower fan",h:"Cooling tower fan, 10 hp. The drive holds the water at 80°F. A vibration switch can stop it",
 env:envM({kind:"twr",wet:68,load:.7,water:80}),world:motW,zones:[{x:270,y:16,w:430,h:620,t:"Drive"},{x:450,y:660,w:560,h:260,t:"Cooling tower",b:1}],
 f:B=>mk(B,`pa panel3 20 40 Panel
di fdisc3 40 270 Fused disconnect
vf vfd 300 40 Drive
mo m3 480 700 Tower fan
ba bas 840 300 Automation contact
vi vib 840 460 Vibration switch
tx tx 860 700 Water temperature`,LINE3+OUT3+`vf.P24 ba.1 rd
ba.2 vf.DI1 bl
vf.P24 vi.1 rd
vi.2 vf.DI4 bl
vf.P24 tx.P rd
tx.M vf.AI2 wh`,{pa:{amps:40},di:{amps:25},mo:{hp:10,dr:"tower",top:true},tx:{q:"t",full:120},vf:{...MOT10,mode:"auto",ref:"pid",a2:"ma",un:"f",sp:80,full:120,inv:"above",kp:4,ti:40,lo:12,slp:15,d3:"none",acc:20,dec:30}})},
byp:{n:"Drive with bypass",b:"Bypass",h:"Exhaust fan, 10 hp. Three contactors: when the drive is out of order, the motor can run straight from the line",
 env:envM({kind:"vav",vav:.8}),world:motW,zones:[{x:10,y:460,w:240,h:570,t:"",fac:1},{x:270,y:16,w:430,h:836,t:"Drive and bypass panel",fac:1},{x:760,y:16,w:450,h:380,t:"120 V control",b:1,fac:1}],
 f:B=>mk(B,`pa panel3 20 20 Panel
di fdisc3 40 240 Fused disconnect
c1 cont3 30 480 Contactor M1
c3 cont3 30 700 Contactor M3
ol ol3 30 910 Overload relay
vf vfd 300 40 Drive
c2 cont3 480 680 Contactor M2
mo m3 480 890 Fan motor
fu fh2 790 50 Primary fuses
tr cpt 920 50 Control transformer
fc fh1 1130 50 Control fuse
sm smk 790 260 Smoke detector
ds dob 960 240 Drive-Off-Bypass`,`pa.L1 di.L1 br
pa.L2 di.L2 or
pa.L3 di.L3 ye
di.T1 c1.L1 br
di.T2 c1.L2 or
di.T3 c1.L3 ye
c1.T1 vf.L1 br
c1.T2 vf.L2 or
c1.T3 vf.L3 ye
vf.T1 c2.L1 br
vf.T2 c2.L2 or
vf.T3 c2.L3 ye
c2.T1 mo.T1 br
c2.T2 mo.T2 or
c2.T3 mo.T3 ye
c1.L1 c3.L1 br
c1.L2 c3.L2 or
c1.L3 c3.L3 ye
c3.T1 ol.L1 br
c3.T2 ol.L2 or
c3.T3 ol.L3 ye
ol.T1 mo.T1 br
ol.T2 mo.T2 or
ol.T3 mo.T3 ye
di.T1 fu.1 br
di.T2 fu.3 or
fu.2 tr.H1 br
fu.4 tr.H4 or
tr.H3 tr.H2 bk
tr.X1 fc.1 rd
fc.2 sm.1 rd
sm.2 ds.1 rd
ds.1 ds.3 rd
ds.2 c1.A1 rd
ds.2 c3.21 rd
c3.22 c2.A1 rd
ds.4 c2.21 rd
c2.22 c3.A1 rd
c1.A2 c2.A2 wh
c2.A2 tr.X2 wh
c3.A2 ol.95 wh
ol.96 c1.A2 wh
vf.DG vf.DCOM bk
vf.P24 c2.13 rd
c2.14 vf.DI1 bl`,{pa:{amps:50},di:{amps:25},ol:{dial:12.3},mo:{hp:10,dr:"fan",top:true},c2:{mi:true},c3:{mi:true},vf:{...MOT10,mode:"auto",ref:"const",cf:45,d3:"none",d4:"none",stop:"coast",acc:10,dec:30}})},
nine:{n:"Nine-lead motor",b:"Nine leads",h:"Exhaust fan motor, 10 hp, 230/460 V, connected for 480 V. No drive: a motor to measure on",
 env:envM({tw:77,damp:0}),world:motW,zones:[{x:240,y:250,w:350,h:300,t:"Roof"}],
 f:B=>mk(B,`pa panel3 20 40 Panel
di fdisc3 290 40 Fused disconnect
mo m9 260 330 Fan motor`,`pa.L1 di.L1 br
pa.L2 di.L2 or
pa.L3 di.L3 ye
di.T1 mo.T1 br
di.T2 mo.T2 or
di.T3 mo.T3 ye
mo.T4 mo.T7 bk
mo.T5 mo.T8 bk
mo.T6 mo.T9 bk`,{pa:{amps:40},di:{amps:15,on:false},mo:{hp:10,dr:"fan"}})}
};
/* ---------- what the page says about a system while it runs ---------- */
const vfS=B=>B.key("vf").st,volt1=v=>(Math.abs(v)<.05?0:v).toFixed(1)+" V",hz1=v=>v.toFixed(1)+" Hz",dcOf=(B,a,b)=>B.dcV(jK(B,a),jK(B,b));
const drvTxt=(B,k="vf")=>{const s=B.key(k).st;return s.burnt?"The drive is <b>burnt out</b>. ":!s.pw?`The drive is <b>dark</b>${s.vdc>50?`, but there are still <b>${Math.round(s.vdc)} V DC</b> on its bus`:""}. `:s.tb<3?"The drive is <b>starting up</b>. ":s.flt?`The drive has <b>tripped</b>: ${s.flt} ${VF[s.flt]}. `:`The drive is in <b>${MODES[s.mode]}</b>${s.run?` and gives the motor <b>${hz1(s.hz)}</b>${s.wn&&s.wn!=="AF8C"?`. It says <b>${VW[s.wn]}</b>`:""}`:s.wn?` and says <b>${VW[s.wn]}</b>`:", and the motor has no power"}. `};
const turnTxt=(B,k,n)=>{const s=B.key(k).st,w=(s.w||0)*(s.ar||1),v=Math.abs(w);return s.burnt?`${n} is <b>burnt</b>. `:v>.04?`${n} turns${w<0?" <b>backward</b>":""} at <b>${Math.round(v*180)*10} rpm</b>. `:`${n} stands still. `};
const outR=B=>{const s=vfS(B);return [["Output",hz1(s.hz||0)],["Motor",amp(s.i||0)],["DC bus",Math.round(s.vdc)+" V"]]};
/* turn a key of the drive as a finger would */
const key1=(B,k)=>{kpKey(B.key("vf"),k,B);B.changed()},rest4=(B,f)=>{const p=B.key("pa");p.st.on=false;B.tick(.5);B.parts.forEach(q=>{if(q.st.w)q.st.w=0;if(q.type==="vfd")q.st.vdc=0});/* the drive goes dark by itself */B.tick(.05);if(f)f(B);p.st.on=true;B.changed()};
const SL={sig:["Speed the automation asks for","%",0,100,5,B=>B.key("bc").st.pct,(B,v)=>{B.key("bc").st.pct=v;B.changed()}],vav:["Boxes open in the building","%",10,100,5,B=>B.env.vav*100,(B,v)=>{B.env.vav=v/100}],mix:["Air before the coil","°F",0,80,1,B=>B.env.mix,(B,v)=>{B.env.mix=v}],
 vo:["Valves open in the building","%",5,100,5,B=>B.env.vo*100,(B,v)=>{B.env.vo=v/100}],set:["Pressure the drive holds","psi",4,25,.5,B=>vfS(B).sp,(B,v)=>{vfS(B).sp=v;B.changed()}],
 wet:["Wet bulb outdoors","°F",20,82,1,B=>B.env.wet,(B,v)=>{B.env.wet=v}],load:["Heat from the building","%",10,100,5,B=>B.env.load*100,(B,v)=>{B.env.load=v/100}],
 cf:["Speed of the drive","Hz",10,60,1,B=>vfS(B).cf,(B,v)=>{vfS(B).cf=v;B.changed()}],tw:["Temperature of the winding","°F",40,260,5,B=>B.env.tw,(B,v)=>{B.env.tw=v;B.changed()}],damp:["Damp in the winding","%",0,100,5,B=>B.env.damp*100,(B,v)=>{B.env.damp=v/100;B.changed()}],
 l3:["Volts of leg L3","%",85,105,1,B=>(B.ofType("panel3")[0].st.l3??1)*100,(B,v)=>{B.ofType("panel3")[0].st.l3=v/100;B.changed()}]};
const PW3="pa.L1 di.L1,pa.L2 di.L2,pa.L3 di.L3,di.T1 vf.L1,di.T2 vf.L2,di.T3 vf.L3",MW3="vf.T1 mo.T1,vf.T2 mo.T2,vf.T3 mo.T3";
Object.assign(SYS.fan,{sp:1,pre:60,pr:["vf.T1","vf.T2"],fn:"f",sl:["sig","vav","mix"],foc:0,
 one:"Two questions decide what a drive does. May it run? That is DI1, the start contact, and DI4, the safety switches. How fast? That is the 0-10 V signal on AI1: 0 V is 0 Hz, 10 V is 60 Hz.",
 tell:B=>drvTxt(B)+(B.key("fz").st.open?"The freezestat is <b>open</b>. ":B.key("sm").st.open?"The smoke detector is <b>open</b>. ":B.key("hs").st.open?"The high static switch is <b>open</b>. ":B.key("bc").st.in?`The automation system calls for the fan and asks for <b>${B.key("bc").st.pct} %</b>. `:"The automation system doesn't call. ")+turnTxt(B,"mo","The fan"),
 reads:B=>[...outR(B),["Signal on AI1",volt1(dcOf(B,"vf.AI1","vf.AG3"))],["Duct pressure",B.env.sp.toFixed(1)+" in. w.c."],["Coldest coil",fdeg(B.env.coil)]],
 path:[["Power in","480 V, three legs, 60 Hz. They go to L1, L2 and L3 and nowhere else: line volts on the motor side destroy the drive.",PW3],["Power out","T1, T2 and T3 go to the motor. The volts and the Hz go up and down together, about 460 V at 60 Hz and 230 V at 30 Hz.",MW3],
  ["Start","The drive gives 24 V DC at terminal +24V. When the relay of the automation controller closes, they come back at DI1. DCOM is the way home for all digital inputs, so it is tied to DGND.","vf.P24 bc.C1,bc.NO1 vf.DI1,vf.DG vf.DCOM"],
  ["Speed","The controller puts 0 to 10 V DC between AI1 and AGND.","bc.AO vf.AI1,bc.CM vf.AG3"],
  ["Safeties","The same 24 V run through the freezestat, the smoke detector and the high static switch to DI4. If one of them opens, the drive lets go of the motor at once, in Auto and in Hand.","vf.P24 fz.1,fz.2 sm.1,sm.2 hs.1,hs.2 vf.DI4"],
  ["Status","Relay 2 closes while the drive runs. That is how the controller knows that the fan was not only called, but also started.","vf.R2C bc.UI,vf.R2B bc.CU"]],
 tries:[["End the start command","The drive doesn't drop the motor. From 60 Hz down to 0 it takes 30 seconds, so from 45 Hz about 22. That is its deceleration time.",B=>{B.key("bc").st.in=false},1],
  ["Ask for 40 % speed","24 Hz. A fan's power falls with the cube of its speed: look at the amps, and at kW on the second page of the keypad (its arrow keys).",B=>{B.key("bc").st.pct=40},1],
  ["Press Hand, then break the start wire","In Hand the drive doesn't ask DI1 and AI1 any more. It keeps the speed it had, and the arrow keys change it.",B=>{key1(B,"hand");B.after(4,C=>{mWire(C,"bc.NO1","vf.DI1").off="a";C.changed()})},1],
  ["Let in air of 20°F","At 38°F the freezestat opens. DI4 loses its 24 V, the fan coasts, and the keypad says Start interlock 1. Warm the air up and push the red button: the fan starts by itself, because the start command never went away.",B=>{B.env.mix=20},10],
  ["Break the wire of the speed signal","0 V on AI1 means 0 Hz. So the fan slows down and stops turning, without a fault: with 0-10 V a drive can't tell a broken wire from a low speed.",B=>{mWire(B,"bc.AO","vf.AI1").off="a"},1],
  ["Switch the power off","The keypad goes dark after a few seconds, but the capacitors of the DC bus stay charged for minutes. Watch the number, and see how long it takes to get below 50 V.",B=>{B.key("di").st.on=false},10]],
 spots:[["Control side",600,40,340,560],["Power side",330,480,320,260],["Safeties",800,330,190,370],["Fan",460,660,330,250]]});
Object.assign(SYS.pump,{sp:1,pre:90,pr:["vf.AI2","vf.AG6"],fn:"m",cl:["tx.M","vf.AI2",770,250],sl:["vo","set"],foc:0,
 one:"Nobody tells this drive a speed. It gets the pressure in the loop as 4 to 20 mA, compares it with 12 psi, its setpoint, and finds the speed that keeps it there. That is PID control.",
 tell:B=>{const s=vfS(B);return drvTxt(B)+`The loop is at <b>${B.env.psi.toFixed(1)} psi</b>, and the drive ${s.pw?`reads <b>${s.s2==null?"no signal":(s.s2/100*s.full).toFixed(1)+" psi"}</b>`:"reads nothing"}. `+turnTxt(B,"mo","The pump")},
 reads:B=>[...outR(B),["Current on AI2",(B.dcI(B.key("vf"),"a2")*1e3).toFixed(1)+" mA"],["Pressure in the loop",B.env.psi.toFixed(1)+" psi"],["Water that moves",Math.round(B.env.flow*100)+" %"]],
 path:[["Power in","480 V, three legs, to L1, L2 and L3.",PW3],["Power out","From T1, T2 and T3 to the motor.",MW3],
  ["Transmitter","Two wires, and both its power and its message are on them. +24 V go to its + terminal. It lets 4 mA through at 0 psi and 20 mA at 30 psi. They go on into AI2, through a 100 Ω resistor in the drive, and home through AGND.","vf.P24 tx.P,tx.M vf.AI2"],
  ["Start","24 V DC through the pump switch to DI1.","vf.P24 tg.1,tg.2 vf.DI1,vf.DG vf.DCOM"]],
 tries:[["Close most of the valves","With less water moving the pressure goes up at first. The drive slows the pump until it is back at 12 psi.",B=>{B.env.vo=.15},1],
  ["Open all the valves","The pressure falls, and the drive speeds up. It doesn't jump: the setpoint is close when the integral part has done its work.",B=>{B.env.vo=1},1],
  ["Break a wire of the transmitter","0 mA is not 0 psi. 0 psi would be 4 mA. So the drive knows that something is wrong, and stops with fault 80A0.",B=>{mWire(B,"tx.M","vf.AI2").off="a"},1],
  ["Turn the gain up to 8, the integral down to 1 s","Now it answers far too hard. The pump races up and down, and never finds its pressure: it hunts.",B=>{const s=vfS(B);s.kp=8;s.ti=1;B.env.vo=.5},1],
  ["Swap two motor wires","It pumps with a quarter of the pressure. The drive sees too little, goes up to 60 Hz and stays there. Nothing trips.",B=>rest4(B,b=>swap3(b,"vf.T1 mo.T1","vf.T3 mo.T3")),1],
  ["Run the pump dry","No water, no pressure. The drive goes to 60 Hz, but look at the amps: 5 A, about what this motor takes with nothing to do.",B=>{B.key("mo").st.dry=true},1]],
 spots:[["Control side",560,40,390,560],["Power side",330,480,320,260],["Pump",460,660,560,250]]});
Object.assign(SYS.damp,{sp:1,pre:90,pr:["dm.1","dm.2"],sl:["sig"],foc:0,
 one:"A fan that starts against a closed damper can pull a duct flat. So the start command goes to the drive, the drive's relay 1 opens the damper, and only when its end switch closes does DI2 let the fan run.",
 tell:B=>{const d=B.key("dm").st;return drvTxt(B)+`The actuator is <b>${d.pos>.97?"open":d.pos<.03?"closed":Math.round(d.pos*100)+" % open"}</b>${d.slip&&d.pos>.1?", but the blades are <b>closed</b>":""}. `+turnTxt(B,"mo","The fan")},
 reads:B=>[...outR(B),["Volts on the actuator",vlt(B.v(B.key("dm"),"1","2"))],["DI2, damper is open",volt1(dcOf(B,"vf.DI2","vf.DCOM"))],["DI1, start command",volt1(dcOf(B,"vf.DI1","vf.DCOM"))]],
 path:[["Damper","24 V AC from a transformer of its own go through relay 1 of the drive (terminals C and B) to the actuator. The +24 V terminal of the drive is only for signals: it can give 250 mA, and this actuator alone takes more.","tf.X1 vf.R1C,vf.R1B dm.1,dm.2 tf.X2"],
  ["End switch","When the damper is nearly open, the switch inside the actuator closes and sends the drive's 24 V DC back to DI2. The drive calls this Run permissive.","vf.P24 dm.S1,dm.S2 vf.DI2,vf.DG vf.DCOM"],
  ["Start and speed","The relay of the automation controller to DI1, its 0-10 V to AI1.","vf.P24 bc.C1,bc.NO1 vf.DI1,bc.AO vf.AI1,bc.CM vf.AG3"],["Power","In at L1, L2 and L3, out at T1, T2 and T3.",PW3+","+MW3]],
 tries:[["Stop it, then start it again","The fan ramps down. Only then relay 1 lets go, and the spring closes the damper: it never shuts against a running fan. After 45 seconds it starts again: relay 1 clicks, the damper needs 20 seconds, its end switch closes, and the fan ramps up.",B=>{B.key("bc").st.in=false;B.changed();B.after(45,C=>{C.key("bc").st.in=true;C.changed()})},1],
  ["Break the wire of the end switch","The damper is open, but the drive can't know it. Its keypad says Run permissive, and the fan stops.",B=>{mWire(B,"dm.S2","vf.DI2").off="a"},1],
  ["Blow the transformer","No 24 V AC, so the spring closes the damper. The end switch opens and the fan stops, before the duct gets pulled in.",B=>{B.key("tf").st.open="pri"},1],
  ["Press Hand","In Hand it waits for the damper just the same. That is why this belongs into the drive and not into the building system.",B=>{B.key("bc").st.in=false;vfS(B).hr=40;B.changed();B.after(34,C=>key1(C,"hand"))},1],
  ["The shaft slips in its clamp","The actuator turns and its end switch closes, but the blades stay shut. The fan starts against a closed damper. Only a look at the blades shows it, or the amps.",B=>{B.key("dm").st.slip=true},1]],
 spots:[["Damper relay",-18,40,400,590],["Damper",20,660,250,260],["Control side",560,40,470,560],["Fan",460,660,330,250]]});
Object.assign(SYS.tower,{sp:10,pre:900,pr:["vf.AI2","vf.AG6"],fn:"m",cl:["tx.M","vf.AI2",818,250],sl:["wet","load"],foc:0,
 one:"The warmer the water, the faster the fan. On a pump more pressure means slower. So a tower needs the other direction: the output has to rise when the feedback is above the setpoint.",
 tell:B=>drvTxt(B)+`The water leaves the tower at <b>${fdeg(B.env.water)}</b>. `+(B.key("vi").st.open?"The vibration switch is <b>open</b>. ":"")+turnTxt(B,"mo","The fan"),
 reads:B=>[...outR(B),["Current on AI2",(B.dcI(B.key("vf"),"a2")*1e3).toFixed(1)+" mA"],["Water",fdeg(B.env.water)],["Wet bulb outdoors",fdeg(B.env.wet)]],
 path:[["Water temperature","A transmitter for 0 to 120°F: 4 mA at 0, 20 mA at 120. 80°F are 14.7 mA.","vf.P24 tx.P,tx.M vf.AI2"],["Start","The contact of the automation system to DI1.","vf.P24 ba.1,ba.2 vf.DI1,vf.DG vf.DCOM"],
  ["Vibration switch","If a blade breaks, the tower starts to shake and the switch opens. DI4 loses its 24 V and the drive lets go of the fan. Somebody has to climb up and push the button before it runs again.","vf.P24 vi.1,vi.2 vf.DI4"],["Power","In at L1, L2 and L3, out at T1, T2 and T3.",PW3+","+MW3]],
 tries:[["A cold night, 35°F wet bulb","The water gets cold without much air. The drive goes down to its minimum of 12 Hz, and after 30 seconds below 15 Hz it goes to sleep. That is no fault: when the water warms up by 5°F it starts by itself.",B=>{B.env.wet=35},10],
  ["A hot, humid day, 80°F wet bulb","60 Hz, and still over 85°F. No tower can cool its water below the wet bulb, and this one needs some degrees more. It isn't broken.",B=>{B.env.wet=80;B.env.load=1},60],
  ["Knock on the vibration switch","The fan coasts to a stop, and the keypad says Start interlock 1.",B=>{T.vib.do[0][1](B.key("vi"),B)},1],
  ["Turn the direction of the PID around","Set to feedback below setpoint, as for a pump, on a day that gets a little warmer. Warm water now means slower: the fan slows down until it stops, and the water gets hotter and hotter.",B=>{vfS(B).inv="below";B.env.wet+=3},10]],
 spots:[["Control side",560,40,420,560],["Tower",460,660,560,250],["Power side",330,480,320,260]]});
Object.assign(SYS.byp,{sp:1,pre:40,pr:["mo.T1","mo.T2"],fn:"f",sl:["cf","vav"],foc:0,
 one:"In Drive, M1 feeds the drive and M2 connects its output to the motor. In Bypass, both are open and M3 puts the motor straight on the line. M2 and M3 must never be closed together: line volts on the output destroy the drive.",
 tell:B=>`The switch is in <b>${cap1st0(B.key("ds").st.at)}</b>. `+(["c1","c2","c3"].filter(k=>shut3(B.key(k))).length?`${["c1","c2","c3"].filter(k=>shut3(B.key(k))).map(k=>B.key(k).label.split(" ")[1]).join(" and ")} ${["c1","c2","c3"].filter(k=>shut3(B.key(k))).length>1?"are":"is"} in. `:"All contactors are out. ")+drvTxt(B)+(B.key("ol").st.trip?"The overload relay has <b>tripped</b>. ":"")+turnTxt(B,"mo","The fan"),
 reads:B=>[["Motor",amp(Math.max(...[1,2,3].map(n=>B.wiresAt(B.key("mo"),"T"+n).reduce((a,w)=>a+B.amps(w),0))))],["Drive output",hz1(vfS(B).hz||0)],["DC bus",Math.round(vfS(B).vdc)+" V"],["Coil M2",vlt(B.v(B.key("c2"),"A1","A2"))],["Coil M3",vlt(B.v(B.key("c3"),"A1","A2"))],["Duct pressure",B.env.sp.toFixed(1)+" in. w.c."]],
 path:[["Drive","Line, M1, drive, M2, motor.","pa.L1 di.L1,pa.L2 di.L2,pa.L3 di.L3,di.T1 c1.L1,di.T2 c1.L2,di.T3 c1.L3,c1.T1 vf.L1,c1.T2 vf.L2,c1.T3 vf.L3,vf.T1 c2.L1,vf.T2 c2.L2,vf.T3 c2.L3,c2.T1 mo.T1,c2.T2 mo.T2,c2.T3 mo.T3"],
  ["Bypass","Line, M3, overload relay, motor. The drive watches the motor's amps itself. On the line nobody would, so this way needs an overload relay of its own.","c1.L1 c3.L1,c1.L2 c3.L2,c1.L3 c3.L3,c3.T1 ol.L1,c3.T2 ol.L2,c3.T3 ol.L3,ol.T1 mo.T1,ol.T2 mo.T2,ol.T3 mo.T3"],
  ["Coils for Drive","The switch feeds M1 directly, and M2 only through the resting contact 21-22 of M3.","ds.2 c1.A1,ds.2 c3.21,c3.22 c2.A1,c1.A2 c2.A2,c2.A2 tr.X2"],["Coil for Bypass","M3 gets its voltage only through the resting contact 21-22 of M2.","ds.4 c2.21,c2.22 c3.A1,c3.A2 ol.95,ol.96 c1.A2,c1.A2 c2.A2,c2.A2 tr.X2"],
  ["Smoke detector","It sits before the switch. So it stops the fan in Drive and in Bypass. A safety that is only wired to the drive does nothing in Bypass.","tr.X1 fc.1,fc.2 sm.1,sm.2 ds.1,ds.1 ds.3"],["Start contact of the drive","The drive may only run while its output contactor is closed. So M2's contact 13-14 is the start command on DI1.","vf.P24 c2.13,c2.14 vf.DI1,vf.DG vf.DCOM"]],
 tries:[["Turn it to Bypass","M1 and M2 drop out, M3 pulls in, and the motor jumps to 60 Hz: all of its starting amps at once, and no way to run slower.",B=>{B.key("ds").st.at="off";B.changed();B.after(2,C=>{C.key("ds").st.at="bypass";C.changed()})},1],
  ["Find smoke while it runs in Bypass","The fan stops. The smoke detector sits before the switch.",B=>{B.key("ds").st.at="bypass";B.changed();B.after(8,C=>{T.smk.do[0][1](C.key("sm"),C);C.changed()})},1],
  ["Push M3 in while the drive runs","The bar between M2 and M3 holds it out.",B=>{T.cont3.do[0][1](B.key("c3"),B)},1],
  ["Do the same without the bar","Line volts meet the output of the drive. It is destroyed in an instant.",B=>{B.key("c2").st.mi=B.key("c3").st.mi=false;B.after(1,C=>{T.cont3.do[0][1](C.key("c3"),C);C.changed()})},.1],
  ["Swap two legs at the panel, then use both ways","A drive makes its own three phases, so the fan still turns the right way in Drive. In Bypass it turns backward.",B=>{B.key("pa").st.rev=true;B.changed();B.after(12,C=>{C.key("ds").st.at="off";C.changed()});B.after(30,C=>{C.key("ds").st.at="bypass";C.changed()})},1]],
 spots:[["M1 and M3",20,460,250,580],["M2 and motor",460,560,320,530],["120 V control",770,30,430,370],["Drive",290,30,420,590]]});
Object.assign(SYS.nine,{sp:1,pre:1,pr:["mo.T1","mo.SH"],fn:"g",sl:["tw","damp"],foc:0,
 one:"The disconnect is off. Every phase of this motor has two coils. For 480 V they lie one behind the other: 4 with 7, 5 with 8, 6 with 9. Use Ohms to see the coils, and the megger to see the insulation.",
 tell:B=>isOn(B)&&B.key("di").st.on?turnTxt(B,"mo","The fan"):`The disconnect is <b>off</b>. The winding is at <b>${fdeg(B.env.tw)}</b>. `,
 reads:B=>[["Winding",fdeg(B.env.tw)],["Leg L1",amp(B.iOf(B.key("di"),"f1"))],["Leg L2",amp(B.iOf(B.key("di"),"f2"))],["Leg L3",amp(B.iOf(B.key("di"),"f3"))]],
 path:[["High voltage, 480 V","L1 to 1, L2 to 2, L3 to 3. Then 4 to 7, 5 to 8 and 6 to 9.","di.T1 mo.T1,di.T2 mo.T2,di.T3 mo.T3,mo.T4 mo.T7,mo.T5 mo.T8,mo.T6 mo.T9"]],
 tries:[["Switch it on","It starts straight across the line: about 85 A for some seconds, then 10.",B=>{B.key("di").st.on=true},1],["Heat the winding to 180°F","Its insulation is as good as before, but the megger reads far less: every 18°F more cut the reading in half.",B=>{B.env.tw=180},1],
  ["Let it get damp","Megohms fall, and the reading doesn't climb any more while the test goes on. That is what the polarization index shows.",B=>{B.env.damp=.8},1],["Put one winding to ground","A path from the copper to the frame. The megger finds it, and so does an ohmmeter when it is as bad as this one.",B=>{B.key("mo").st.gr=900},1]],
 spots:[["Motor leads",250,310,330,120],["Disconnect",270,30,190,210]]});
/* the far ends of two wires change places */
function swap3(B,a,b){const f=s=>mWire(B,...s.split(" ")),x=f(a),y=f(b),e=(w,s)=>{const [k,t]=s.split(" ")[1].split("."),id=B.key(k).id;return w.a.p===id&&w.a.t===t?"a":"b"},ex=e(x,a),ey=e(y,b),q=x[ex];x[ex]=y[ey];y[ey]=q;B.changed()}
