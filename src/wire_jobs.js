/* ============ WIRING BOARD: the build jobs ============
 JOBS[i]: n short name, h title, ask what to do, env and st as in wire_sys.js, parts and given (wires that are there already) as text,
  sol    the wires of one right way, in the order Show me runs them. Any other way that passes the tests is just as right
  tests  [what is tested, f(B) → [passed, what happened]]. B is a fresh board of the job with the learner's wires on it, the power still off
  set    {part: [settings that may be changed]}, hints, done: what it was good for */
const JOBS=[
{n:"A light",h:"A light with a switch",
 ask:"Make the switch turn the 120 V light on and off. With the switch off, nothing at the light may be live.",
 parts:`pa panel1 60 60 Breaker
sw toggle 330 130 Switch
la lamp 560 120 Light`,st:{la:{v:120},sw:{in:false}},given:"",
 sol:["pa.H sw.1 bk","sw.2 la.1 bk","la.2 pa.N wh"],
 tests:[["Switch on",B=>{jOn(B);jSet(B,"sw",{in:true});B.run(1);const t=jBad(B);if(t)return [false,t];const l=B.key("la").st.l;return [l>.9,l>.9?`The light gets ${jV(B,"la","1","2")} and is bright.`:l>.05?`The light is dim: it gets only ${jV(B,"la","1","2")}.`:"The light stays dark. It needs a way from the breaker and a way back to neutral."]}],
  ["Switch off",B=>{jOn(B);jSet(B,"sw",{in:false});B.run(1);const t=jBad(B);if(t)return [false,t];return B.key("la").st.l>.05?[false,"The light is still on. The switch has to be in its way, not beside it."]:[true,"The light is dark."]}],
  ["Touch the light with the switch off",B=>{jOn(B);jSet(B,"sw",{in:false});B.run(1);const g=Math.max(jG(B,"la.1"),jG(B,"la.2"));return B.key("la").st.l>.05?[false,"The light is still on, so it's live as well."]:g>30?[false,`There are still ${Math.round(g)} V to ground at the light, although it is dark. The switch sits in the neutral. Put it in the hot wire.`]:[true,"0 V to ground at both of its terminals."]}]],
 hints:["The current needs a way there and a way back: out at the breaker's hot terminal, through the light, home to N.","The switch goes into the hot wire. From the breaker to the switch, from the switch to the light.","From the light's other terminal a white wire goes straight to N."],
 done:"The switch opens the hot wire, so a dark light is also a dead one. With the switch in the neutral the light would go dark too, but it would stay live and could shock you while you change the bulb."},

{n:"Series, parallel",h:"Two switches, two lights",
 ask:"Both 24 V lights come on together, but only when the switch is on <b>and</b> the door is shut. Each light has to get the full 24 V.",
 parts:`pa panel1 20 40 Breaker
x xfmr1 200 50 Transformer
fu fuse 360 210 Fuse
sw toggle 480 40 Switch
dr door 660 50 Door switch
l1 lamp 560 280 Light 1
l2 lamp 730 280 Light 2`,st:{sw:{in:false}},given:`pa.H x.H bk
pa.N x.N wh
x.R fu.1 rd`,
 sol:["fu.2 sw.1 rd","sw.2 dr.1 rd","dr.2 l2.2 ye","l2.2 l1.2 ye","l2.1 l1.1 bl","l1.1 x.C bl"],
 tests:[["Switch on, door shut",B=>{jOn(B);jSet(B,"sw",{in:true});B.run(1);const t=jBad(B);if(t)return [false,t];const a=B.key("l1").st.l,b=B.key("l2").st.l;return a>.8&&b>.8?[true,`Both lights are bright, with ${jV(B,"l1","1","2")} each.`]:a>.3&&b>.3?[false,`Both lights are dim: they share the voltage, and each gets only ${jV(B,"l1","1","2")}. Put them side by side instead of one behind the other.`]:a>.8||b>.8?[false,`Only ${a>.8?"Light 1":"Light 2"} is on.`]:[false,"Both lights stay dark."]}],
  ["Switch off",B=>{jOn(B);jSet(B,"sw",{in:false});B.run(1);const t=jBad(B);if(t)return [false,t];return B.key("l1").st.l>.05||B.key("l2").st.l>.05?[false,"A light is on although the switch is off. The current finds a way around the switch."]:[true,"Both are dark."]}],
  ["Door open",B=>{jOn(B);jSet(B,"sw",{in:true});jSet(B,"dr",{in:false});B.run(1);const t=jBad(B);if(t)return [false,t];return B.key("l1").st.l>.05||B.key("l2").st.l>.05?[false,"A light is on although the door is open. The current finds a way around the door switch."]:[true,"Both are dark."]}]],

 hints:["Switches that all have to be closed lie in one line, one behind the other: in series.","Loads lie side by side: each one has its own way from the switched wire to C. That is parallel.","Fuse, switch, door switch, then on to one terminal of both lights. The other terminals of both lights go to C."],
 done:"Safeties are wired like these two switches: any one of them opens, and everything stops. Loads are wired like these two lights: each one gets the full voltage, and if one burns out the other stays on."},

{n:"Contactor",h:"The 24 V circuit of an air conditioner",
 ask:"Feed the transformer from the 240 V panel and pull in the contactor when the thermostat calls for cooling. The fuse protects the 24 V side. Either pressure switch must stop it. The thermostat has no batteries, so it needs R and C.",
 parts:`pa panel 10 40 Panel
x xfmr 270 70 Transformer
fu fuse 440 130 Fuse
ts tstat 660 40 Thermostat
hp hps 270 320 High pressure switch
lp lps 460 320 Low pressure switch
cc cont 270 450 Contactor`,st:{pa:{amps:15},ts:{batt:false}},given:"",zones:[{x:230,y:20,w:330,h:210,t:"Air handler, indoors",k:"in"},{x:230,y:260,w:360,h:370,t:"Outdoor unit"}],
 set:{ts:["mode","sp"]},
 sol:["pa.L1 x.240 bk","pa.L2 x.COM rd","x.R fu.1 rd","fu.2 ts.R rd","x.C ts.C bl","ts.Y lp.2 ye","lp.1 hp.2 ye","hp.1 cc.A1 ye","cc.A2 x.C bl"],
 tests:[["The 24 V side",B=>{jOn(B);jSet(B,"ts",{mode:"off"});B.run(2);const t=jBad(B);if(t)return [false,t];const v=B.v(B.key("x"),"R","C");return v<5?[false,"0 V between R and C: the transformer gets no voltage on its high side."]:v>29?[false,`${v.toFixed(1)} V between R and C is too much. The transformer hangs on its 208 V lead, and the panel gives 240 V.`]:v<21?[false,`Only ${v.toFixed(1)} V between R and C. Look at the high side of the transformer: 240 V belongs across COM and 240.`]:B.key("ts").st.dis?[true,`${v.toFixed(1)} V between R and C, and the thermostat's display is on.`]:[false,`${v.toFixed(1)} V at the transformer, but the thermostat's display is blank. It needs R and C.`]}],
  ["Call for cooling",B=>{jOn(B);jSet(B,"ts",{mode:"cool",sp:60});B.run(3);const t=jBad(B);if(t)return [false,t];return B.key("cc").st.in?[true,`${jV(B,"cc","A1","A2")} at the coil: the contactor pulls in.`]:B.key("ts").st.y?[false,`R and Y are joined in the thermostat, but the coil gets ${jV(B,"cc","A1","A2")}.`]:[false,"The thermostat can't call: its display is blank."]}],
  ["No call",B=>{jOn(B);jSet(B,"ts",{mode:"cool",sp:88});B.run(2);const t=jBad(B);if(t)return [false,t];return B.key("cc").st.in?[false,"The contactor is in without a call. The current finds a way around the thermostat."]:[true,"The contactor drops out."]}],
  ["Open the high pressure switch",B=>jTrip(B,"hp")],["Open the low pressure switch",B=>jTrip(B,"lp")],
  ["Short the contactor's coil",B=>{jOn(B);jSet(B,"ts",{mode:"cool",sp:60});jSet(B,"cc",{coil:"short"});B.run(60);const x=B.key("x").st;return x.burnt?[false,"The transformer burned out before the fuse did anything. All the current has to go through the fuse."]:B.key("fu").st.blown?[true,"The 3 A fuse blows and the transformer survives."]:[false,"Nothing happens, because the coil gets no voltage."]}]],
 hints:["Two circuits that never touch: 240 V to COM and 240 of the transformer, and 24 V from R around to C.","R goes through the fuse to the thermostat. Y comes back and runs through both pressure switches, one behind the other, to the coil.","The coil's other end and the thermostat's C go to C of the transformer."],
 done:"This is the circuit you'll trace most often. Everything that may stop the unit lies in one line in front of the coil, so with a call for cooling and no contactor you only have to find where the 24 V ends."},

{n:"Compressor",h:"A compressor with its run capacitor",
 ask:"The 24 V side is done: the switch pulls the contactor in. Now wire the 240 V side. Both legs go through the contactor, and the start winding gets its current through the run capacitor.",
 parts:`pa panel 20 40 Panel
di disc 40 300 Disconnect
x xfmr 260 60 Transformer
sw toggle 440 110 Cooling call
cc cont 270 300 Contactor
rc cap1 490 330 Run capacitor
co comp 690 330 Compressor`,env:{hold:77},zones:[{x:230,y:0,w:640,h:580,t:"Condensing unit"}],st:{sw:{in:false},cc:{lab:[137,130,"start"]}},
 given:`pa.L1 di.L1 bk
pa.L2 di.L2 rd
cc.L1 x.240 bk
cc.L2 x.COM rd
x.R sw.1 rd
sw.2 cc.A2 ye
cc.A1 x.C bl`,
 sol:["di.T1 cc.L1 bk","di.T2 cc.L2 rd","cc.T1 co.C bk","cc.T2 rc.1 rd","rc.1 co.R rd","rc.2 co.S bl"],
 tests:[["Contactor out",B=>{jOn(B);jSet(B,"sw",{in:false});B.run(2);const t=jBad(B);if(t)return [false,t];if(B.v(B.key("cc"),"L1","L2")<200)return [false,`${jV(B,"cc","L1","L2")} between L1 and L2 of the contactor. Bring both legs there from the disconnect.`];const g=Math.max(...["C","S","R"].map(k=>jG(B,"co."+k)));return g>30?[false,`The contactor is out, but the compressor still has ${Math.round(g)} V to ground. One leg goes around the contactor.`]:[true,"240 V wait at L1 and L2, and the compressor is dead."]}],
  ["Contactor in",B=>{jOn(B);jSet(B,"sw",{in:true});B.run(4);const t=jBad(B);if(t)return [false,t];return jComp(B,"co")}],
  ["Five minutes later",B=>{jOn(B);jSet(B,"sw",{in:true});B.run(300);const t=jBad(B);if(t)return [false,t];const s=B.key("co").st;return s.ol?[false,"Its overload has opened. It drew too much current."]:Math.abs(s.w)>.5?[true,`Still running, at ${amp(amps2(B,"co"))}.`]:[false,"It isn't running."]}]],
 hints:["From the disconnect both legs go to L1 and L2 of the contactor. What leaves at T1 and T2 is dead as soon as the contactor drops out.","C is where both windings meet. It gets one leg straight from T1.","R gets the other leg straight from T2. S gets the same leg, but through the capacitor: T2 to one side of it, the other side to S."],
 done:"The capacitor shifts the current in the start winding, and only two currents that are out of step can turn a motor. Without it the compressor hums at locked rotor current. This is the first thing to check when a compressor only hums."},

{n:"Two motors",h:"Two motors on one capacitor",
 ask:"The compressor and the condenser fan share a dual run capacitor. FAN is the small 5 µF side, HERM the big 55 µF side, C belongs to both. Wire the two motors.",
 parts:`pa panel 10 40 Panel
di disc 30 290 Disconnect
x xfmr 270 70 Transformer
sw toggle 450 110 Cooling call
cc cont 270 450 Contactor
ca cap 520 470 Run capacitor
fa cfan 790 280 Condenser fan
co comp 800 490 Compressor`,env:{},zones:[{x:230,y:260,w:750,h:430,t:"Outdoor unit"}],st:{sw:{in:false}},
 given:`pa.L1 di.L1 bk
pa.L2 di.L2 rd
di.T1 cc.L1 bk
di.T2 cc.L2 rd
cc.L1 x.240 bk
cc.L2 x.COM rd
x.R sw.1 rd
sw.2 cc.A2 ye
cc.A1 x.C bl`,
 sol:["cc.T1 co.C bk","cc.T1 fa.BK bk","cc.T2 ca.C rd","ca.C co.R rd","ca.C fa.WH wh","ca.HERM co.S bl","ca.FAN fa.BN br"],
 tests:[["Contactor in: the compressor",B=>{jOn(B);jSet(B,"sw",{in:true});B.run(4);const t=jBad(B);if(t)return [false,t];return jComp(B,"co")}],
  ["Contactor in: the fan",B=>{jOn(B);jSet(B,"sw",{in:true});B.run(4);const s=B.key("fa").st,i=amps2(B,"fa"),e=B.el(B.key("fa"),"m"),q=e?cx.abs(e.I2):0;return s.w<-.2?[false,"The fan turns backwards and blows the wrong way. White and brown are swapped."]:q>1.1?[false,`Brown carries ${amp(q)}, far more than it should. It hangs on the big side of the capacitor.`]:Math.abs(s.w)>.3&&B.iOf(B.key("ca"),"f")<.1?[false,"The fan turns, but nothing flows through the FAN side of the capacitor. That is where brown belongs."]:s.hum||i>.2&&Math.abs(s.w)<.3?[false,`The fan hums at ${amp(i)} and doesn't turn. Brown needs the FAN side of the capacitor, white the C terminal.`]:Math.abs(s.w)<.3?[false,"The fan stands still. It gets no voltage."]:i>1.8?[false,`The fan turns, but draws ${amp(i)} instead of about 1.5 A. It hangs on the big side of the capacitor.`]:[true,`It turns and draws ${amp(i)}.`]}],
  ["Ten minutes at 95°F",B=>{jOn(B);jSet(B,"sw",{in:true});B.run(600);const t=jBad(B);if(t)return [false,t];const c=B.key("co").st,f=B.key("fa").st;return c.ol||f.ol?[false,`The ${c.ol?"compressor":"fan motor"} got too hot and its overload opened.`]:Math.abs(c.w)>.5&&Math.abs(f.w)>.3?[true,`Both still run. Head pressure is ${psg(B.env.pd)}.`]:[false,"Not everything is running."]}],
  ["Contactor out",B=>{jOn(B);jSet(B,"sw",{in:false});B.run(2);const g=Math.max(...["co.C","co.S","co.R","fa.BK","fa.WH"].map(k=>jG(B,k)));return g>30?[false,`A motor still has ${Math.round(g)} V to ground. One leg goes around the contactor.`]:[true,"Both motors are dead."]}]],
 hints:["Compressor first: T1 to C. T2 to the C terminal of the capacitor, and from there to R. HERM to S.","The C terminal of the capacitor is not the common of the compressor. It is simply the leg that both motors share.","Fan: black to T1, white to C of the capacitor, brown to FAN."],
 done:"The C on the capacitor and the C on the compressor have nothing to do with each other: they are on opposite legs. Mixing them up is a classic. And a dual capacitor is really two in one can, so one side can die while the other one still works."},

{n:"Thermostat",h:"Connect a thermostat and the outdoor unit",
 ask:"The furnace is wired inside. Run the thermostat cable to its board, and the two wires to the outdoor contactor, through the low pressure switch. The thermostat has no batteries.",
 parts:`pa panel1 20 30 Breaker
ts tstat 10 440 Thermostat
x xfmr1 210 260 Transformer
bl blower 400 40 Blower
in inducer 610 70 Inducer
hs hsi 760 110 Igniter
bd ifc 390 280 Control board
li limit 400 550 Limit
ps psw 530 520 Pressure switch
gv gasv 680 520 Gas valve
lp lps 940 210 Low pressure switch
cc cont 920 370 Contactor`,env:{Tout:85,room:72},zones:[{x:180,y:20,w:710,h:640,t:"Furnace",k:"in"},{x:910,y:150,w:180,h:400,t:"Outdoor unit"}],st:{bl:{v:120},ts:{batt:false},x:{lab:[60,-14]},cc:{lab:[65,-17]}},
 set:{ts:["mode","fan","sp"]},
 given:`pa.H bd.L1 bk
pa.N bd.N wh
bd.XF x.H bk
x.N bd.N2 wh
bl.WH bd.N3 wh
in.2 bd.N4 wh
hs.1 bd.N5 wh
bd.HEAT bl.BU bl
bd.COOL bl.BK bk
bd.IND in.1 bk
bd.HSI hs.2 bk
x.R bd.S1 rd
x.C bd.S2 bl
bd.LS li.1 or
li.2 ps.1 or
ps.2 bd.PS or
bd.MV gv.1 ye
bd.MC gv.2 bl`,
 sol:["bd.R ts.R rd","bd.C ts.C bl","bd.W ts.W wh","bd.Y ts.Y ye","bd.G ts.G gn","bd.Y lp.1 ye","lp.2 cc.A2 ye","bd.C cc.A1 bl"],
 tests:[["The thermostat's display",B=>{jOn(B);jSet(B,"ts",{mode:"off"});B.run(2);const t=jBad(B);if(t)return [false,t];return B.key("ts").st.dis?[true,`${jV(B,"ts","R","C")} between R and C: the display is on.`]:[false,`The display is blank. The thermostat gets ${jV(B,"ts","R","C")} between R and C.`]}],
  ["Call for heat",B=>jCall(B,{mode:"heat",sp:85},{f:1,c:0,b:null})],["Call for cooling",B=>jCall(B,{mode:"cool",sp:60},{f:0,c:1,b:1})],["Fan switch to on",B=>jCall(B,{mode:"off",fan:"on"},{f:0,c:0,b:1})],
  ["Open the low pressure switch",B=>{jOn(B);jSet(B,"ts",{mode:"cool",sp:60});jSet(B,"lp",{fail:true});B.run(3);return B.key("cc").st.in?[false,"The contactor is in although the switch is open. The switch has to lie in the coil's circuit."]:B.key("bd").st.fan==="cool"?[true,"The contactor stays out, and the blower keeps running."]:[false,"The blower stops too. This switch may only stop the contactor."]}]],
 hints:["Letter to letter: R to R, C to C, W to W, Y to Y, G to G.","The outdoor unit gets two wires from the board, a second one on Y and a second one on C.","Y runs through the low pressure switch to one side of the contactor's coil, C to the other side."],
 done:"Each letter is a request: W heat, Y cooling, G fan. R is the feed, C the way back for all of them. The colors are only a habit. Always read the letters at both ends before you trust a color."},

{n:"Fan relay",h:"Fan relay with electric heat",
 ask:"Wire the blower and its relay. The blower has to run whenever the first strip is hot, and also by itself when the thermostat closes G. The strips must never get power through the relay.",
 parts:`pa panel 20 40 Panel
ts tstat 20 470 Thermostat
pb pblk 260 230 Power block
x xfmr 240 390 Transformer
fu fuse 400 510 Fuse
bl blower 480 50 Blower
re relay 500 330 Fan relay
se seq 700 350 Sequencer
s1 strip 790 90 Heat strip 1
s2 strip 790 200 Heat strip 2`,env:{Tout:35,room:66},zones:[{x:210,y:20,w:780,h:600,t:"Air handler",k:"in"}],st:{pa:{amps:60},ts:{mode:"off",sp:70},bl:{v:240}},
 set:{ts:["mode","fan","sp"]},
 given:`pa.L1 pb.1 bk
pa.L2 pb.2 rd
pb.1a x.240 bk
pb.2a x.COM rd
pb.1c se.M1 bk
se.M1 se.M3 bk
se.M2 s1.1 bk
se.M4 s2.1 bk
pb.2c s2.2 rd
s2.2 s1.2 rd
x.R fu.1 rd
fu.2 ts.R rd
x.C ts.C bl
ts.W se.H1 wh
se.H2 x.C bl`,
 sol:["ts.G re.A gn","re.B se.H2 bl","pb.1b re.3 bk","se.M2 re.2 bl","re.1 bl.BK bk","pb.2b bl.WH rd"],
 tests:[["Fan switch to on",B=>{jOn(B);jSet(B,"ts",{mode:"off",fan:"on"});B.run(20);const t=jBad(B);if(t)return [false,t];const h=A1(B,"s1","h")+A1(B,"s2","h");return h>1?[false,`The blower's relay feeds a heat strip with ${amp(h)}, without any call for heat.`]:pw(B,"bl")?[true,"The relay pulls in and the blower runs. The strips stay cold."]:[false,B.key("re").st.in?"The relay pulls in, but the blower stands still.":`The relay stays out: its coil gets ${jV(B,"re","A","B")}.`]}],
  ["Call for heat",B=>{jOn(B);jSet(B,"ts",{mode:"heat",sp:75});B.run(70);const t=jBad(B);if(t)return [false,t];const a=A1(B,"s1","h"),b=A1(B,"s2","h"),r=Math.max(B.iOf(B.key("re"),"nc1"),B.iOf(B.key("re"),"no1"));return r>12?[false,`${amp(r)} flow through the fan relay. Its contacts are made for a motor, not for heat strips.`]:B.key("s1").st.lim?[false,"The blower stands still, so the strips got too hot and their limits opened. At rest the relay joins 1 and 2: feed 2 from the switched side of the first strip."]:a<5||b<5?[false,"The strips don't get hot."]:pw(B,"bl")?[true,`Both strips draw ${amp(a)}, and the blower came on with the first one.`]:[false,"The strips glow, but the blower stands still. At rest the relay joins 1 and 2: feed 2 from the switched side of the first strip."]}],
  ["Fan on during a call for heat",B=>{jOn(B);jSet(B,"ts",{mode:"heat",sp:75,fan:"on"});B.run(70);const t=jBad(B);if(t)return [false,t];return pw(B,"bl")&&A1(B,"s1","h")>5?[true,"The blower runs on through the relay's other contact, and the strips stay on."]:[false,pw(B,"bl")?"The strips are off.":"The blower stands still, and the strips get too hot."]}],
  ["The call ends",B=>{jOn(B);jSet(B,"ts",{mode:"heat",sp:75});B.run(70);jSet(B,"ts",{sp:55});B.run(150);const t=jBad(B);if(t)return [false,t];return A1(B,"s1","h")>1?[false,"A strip stays on."]:pw(B,"bl")?[false,"The blower never stops."]:[true,"First strip 2, then strip 1 with the blower."]}]],
 hints:["The coil goes between G and C. That gives you the blower by itself.","The blower always hangs on terminal 1, the one that moves. Its other wire goes straight to L2.","3 gets L1 from the power block. 2 gets the switched side of the first strip, M2 of the sequencer. So whichever contact is made, the blower has power."],
 done:"This little trick is called a blower interlock. The strips can't get hot without air, and with G alone the strips stay dead, because contact 1 has left 2 when it touches 3."},

{n:"Seal-in",h:"Start, stop and a relay that holds itself in",
 ask:"One press on Start gets the exhaust fan going, one press on Stop ends it. After a power failure it must stay off until somebody presses Start again. The buttons work on 24 V, the fan on 120 V.",
 parts:`pa panel1 20 30 Breaker
x xfmr1 210 70 Transformer
sp stop 380 80 Stop
st start 540 80 Start
re relay 400 250 Relay
fa efan 740 120 Exhaust fan`,zones:[{x:180,y:20,w:480,h:400,t:"Control panel",k:"in"}],env:{},st:{x:{lab:[60,-14]},re:{sy:"CR"},fa:{v:120,sy:"EXH FAN"}},
 given:`pa.H x.H bk
pa.N x.N wh`,
 sol:["x.R sp.1 rd","sp.2 st.3 rd","st.4 re.A ye","re.B x.C bl","sp.2 re.1 rd","re.3 st.4 ye","pa.H re.4 bk","re.6 fa.1 bk","fa.2 pa.N wh"],
 tests:[["At rest",B=>{jOn(B);B.run(3);const t=jBad(B);if(t)return [false,t];return B.key("fa").st.w>.3||B.key("re").st.in?[false,"The fan starts without anybody touching a button."]:[true,"Nothing runs."]}],
  ["Press Start and let go",B=>{jOn(B);B.run(1);jPush(B,"st",true);B.run(2.5);const w=B.key("fa").st.w;let t=jBad(B);if(t)return [false,t];if(!B.key("re").st.in)return [false,`The relay doesn't pull in: its coil gets ${jV(B,"re","A","B")}.`];jPush(B,"st",false);B.run(4);t=jBad(B);if(t)return [false,t];return !B.key("re").st.in?[false,"The relay drops out as soon as you let go of Start. Its own contact 1 to 3 has to lie next to the button."]:B.key("fa").st.w>.3?[true,"The relay holds itself in and the fan runs."]:[false,"The relay holds itself in, but the fan doesn't run."]}],
  ["Press Stop and let go",B=>{const r=jRun(B);if(r)return r;jPush(B,"sp",true);B.run(.5);const o=B.key("re").st.in;jPush(B,"sp",false);B.run(8);return o?[false,"The relay stays in while Stop is pressed."]:B.key("re").st.in?[false,"It comes back on when you let go of Stop."]:B.key("fa").st.w>.3?[false,"The relay is out, but the fan still runs."]:[true,"The relay drops out and stays out."]}],
  ["Press both at once",B=>{jOn(B);B.run(1);jPush(B,"st",true);jPush(B,"sp",true);B.run(1.5);return B.key("re").st.in?[false,"Start wins. Stop has to come first in the line, in front of Start and the holding contact."]:[true,"Stop wins."]}],
  ["The power fails for a second",B=>{const r=jRun(B);if(r)return r;jOn(B,false);B.run(1);jOn(B);B.run(5);return B.key("re").st.in||B.key("fa").st.w>.3?[false,"The fan starts again by itself."]:[true,"It stays off until somebody presses Start."]}],
  ["What the buttons carry",B=>{const r=jRun(B);if(r)return r;const g=Math.max(...["sp.1","sp.2","st.3","st.4"].map(k=>jG(B,k)));return g>60?[false,`There are ${Math.round(g)} V to ground at a button. Leave 120 V to the relay's second contact.`]:[true,"Only 24 V. The fan's current goes through contact 4 to 6."]}]],
 hints:["First only this: R, Stop, Start, coil, C. It runs as long as you hold Start.","Now the holding contact: 1 to 3 lies next to the Start button. 1 goes to the wire between Stop and Start, 3 to the other side of Start.","The fan hangs on the relay's second contact: hot to 4, 6 to the fan, the fan to neutral."],
 done:"You find this seal-in circuit in every motor starter with a start and a stop button. It also gives you protection for free: after a power failure nothing starts by itself."},

{n:"Hard start",h:"Add a start capacitor and a potential relay",
 ask:"This compressor has trouble starting. Add the start capacitor and the potential relay to a unit that is already wired. The capacitor helps for the start only, then the relay has to take it out.",
 parts:`pa panel 20 40 Panel
di disc 40 300 Disconnect
x xfmr 260 60 Transformer
sw toggle 440 110 Cooling call
cc cont 270 300 Contactor
rc cap1 480 330 Run capacitor
pr potrel 590 90 Potential relay
sc scap 730 90 Start capacitor
co comp 790 330 Compressor`,env:{hold:77},zones:[{x:230,y:0,w:750,h:580,t:"Condensing unit"}],st:{sw:{in:false},cc:{lab:[137,130,"start"]}},
 given:`pa.L1 di.L1 bk
pa.L2 di.L2 rd
di.T1 cc.L1 bk
di.T2 cc.L2 rd
cc.L1 x.240 bk
cc.L2 x.COM rd
x.R sw.1 rd
sw.2 cc.A2 ye
cc.A1 x.C bl
cc.T1 co.C bk
cc.T2 rc.1 rd
rc.1 co.R rd
rc.2 co.S bl`,
 sol:["co.C pr.5 bk","pr.2 co.S bl","pr.1 sc.1 or","sc.2 co.R rd"],
 tests:[["Start against a head pressure of 380 psig",B=>{Object.assign(B.env,{ps:80,pd:380});jOn(B);B.run(1);jSet(B,"sw",{in:true});B.run(1.2);const t=jBad(B);if(t)return [false,t];const s=B.key("co").st;return Math.abs(s.w)>.5?[true,"It gets going at once."]:[false,`It hums at ${amp(amps2(B,"co"))} and doesn't turn. The start capacitor has to lie next to the run capacitor, from R to S, through the relay's contact 1 to 2.`]}],
  ["Three seconds later",B=>{jOn(B);B.run(1);jSet(B,"sw",{in:true});let q=0;for(let n=0;n<20;n++){B.tick(.05);q=Math.max(q,A1(B,"sc","h"))}B.run(3);const t=jBad(B);if(t)return [false,t];const i=A1(B,"sc","h");return Math.abs(B.key("co").st.w)<.5?[false,"The compressor isn't running."]:q<2?[false,"The start capacitor never got any current, not even during the start."]:i>.5?[false,`The start capacitor still carries ${amp(i)}. The relay's coil, 5 to 2, has to lie across the start winding, from C to S.`]:B.v(B.key("pr"),"5","2")>370?[false,`The relay's coil sees ${jV(B,"pr","5","2")}: it lies across the capacitor. It has to feel the start winding, so 5 goes to C.`]:[true,`The relay's coil sees ${jV(B,"pr","5","2")} and has opened its contact. The start capacitor carries nothing.`]}],
  ["After a minute",B=>{jOn(B);B.run(1);jSet(B,"sw",{in:true});B.run(60);const t=jBad(B);if(t)return [false,t];return jComp(B,"co")}]],
 hints:["The start capacitor lies next to the run capacitor: one side to R, the other side to S. But not directly.","The relay's contact 1 to 2 sits between them: capacitor to 1, 2 to S.","The coil, 5 to 2, feels the voltage of the start winding. 2 is on S already, so 5 goes to C."],
 done:"The faster the motor turns, the more voltage its start winding makes. At about 295 V this relay opens its contact and the start capacitor is out, long before it gets hot. At rest the contact is closed. So a relay with a dead coil leaves the start capacitor in until it bursts."},

{n:"Pump-down",h:"Pump-down for a walk-in cooler",
 ask:"The box thermostat may only open and close the liquid solenoid valve. The compressor follows the low side: the low pressure control starts and stops it, and the high pressure switch can stop it too. The solenoid and the contactor both have 240 V coils.",
 parts:`pa panel 20 40 Panel
di disc 40 330 Disconnect
pb pblk 260 80 Junction box
bt boxstat 500 60 Box thermostat
so sol 660 130 Liquid solenoid
ef efan 820 60 Evaporator fan
lc lpc 260 360 Low pressure control
hp hps 420 380 High pressure switch
cc cont 280 540 Contactor
ca cap 540 520 Run capacitor
fa cfan 800 320 Condenser fan
co comp 810 520 Compressor`,env:{kind:"box",Tout:90,box:41,ps:30,pd:240,coil:30},zones:[{x:230,y:20,w:750,h:250,t:"Walk-in box",k:"cold"},{x:230,y:300,w:750,h:420,t:"Condensing unit"}],
 st:{cc:{v:240,lab:[139,46,"start"]},so:{v:240},ef:{v:240},bt:{sp:36,dif:4},co:{scroll:true},hp:{hi:425,re:325}},
 given:`pa.L1 di.L1 bk
pa.L2 di.L2 rd
pa.L1 pb.1 bk
pa.L2 pb.2 rd
di.T1 cc.L1 bk
di.T2 cc.L2 rd
cc.T1 co.C bk
cc.T1 fa.BK bk
cc.T2 ca.C rd
ca.C co.R rd
ca.C fa.WH wh
ca.HERM co.S bl
ca.FAN fa.BN br
pb.1b ef.1 bk
ef.2 pb.2b rd`,
 sol:["pb.1a bt.1 bk","bt.2 so.1 pu","so.2 pb.2a rd","di.T1 lc.1 bk","lc.2 hp.1 bl","hp.2 cc.A2 bl","cc.A1 di.T2 rd"],
 tests:[["The box is warm",B=>{jOn(B);B.run(20);const t=jBad(B);if(t)return [false,t];return !B.key("so").st.on?[false,`The solenoid valve stays shut: its coil gets ${jV(B,"so","1","2")}.`]:!pw(B,"co")?[false,`The valve is open, but the compressor doesn't start. The contactor's coil gets ${jV(B,"cc","A1","A2")}.`]:[true,"The valve opens and the compressor runs."]}],
  ["The box gets cold",B=>{jOn(B);B.run(60);if(!pw(B,"co"))return [false,"The compressor isn't running."];B.env.box=35.5;B.run(4);if(B.key("so").st.on)return [false,"The valve stays open. The box thermostat has to lie in its circuit."];if(!pw(B,"co"))return [false,"The compressor stops together with the valve, and the refrigerant stays in the evaporator. Keep the thermostat out of the contactor's circuit."];B.run(90);return pw(B,"co")?[false,"The compressor never stops. The low pressure control has to lie in the contactor's circuit."]:[true,`The valve shuts, the compressor runs on, and at 3 psig the low pressure control stops it.`]}],
  ["The box gets warm again",B=>{jOn(B);B.run(60);B.env.box=35.5;B.run(200);if(pw(B,"co"))return [false,"The compressor didn't stop before."];B.env.box=41;B.run(90);const t=jBad(B);if(t)return [false,t];return pw(B,"co")?[true,"The valve opens, suction rises above 20 psig, and the compressor starts."]:[false,"The compressor doesn't come back."]}],
  ["Open the high pressure switch",B=>{jOn(B);B.run(30);if(!pw(B,"co"))return [false,"The compressor isn't running."];jSet(B,"hp",{fail:true});B.run(6);return pw(B,"co")?[false,"The compressor keeps running. The switch has to lie in the contactor's circuit."]:[true,"The compressor stops."]}]],
 hints:["Two circuits that have nothing to do with each other. In the box: L1, thermostat, solenoid valve, L2.","At the condensing unit: one leg from the disconnect, low pressure control, high pressure switch, coil, the other leg.","No wire goes from the thermostat to the contactor. The refrigerant carries the message."],
 done:"The compressor empties the low side before it stops, so no liquid can wait there for the next start. Before you work on a pump-down unit, remember: a warm box alone will start it, because the message comes through the pipe and not through a wire."},

{n:"Zone valves",h:"Two zone valves and a boiler",
 ask:"Each thermostat opens its own valve. As soon as one valve is open, its end switch starts the boiler control at T T. The transformer feeds the thermostats and valve motors only. The boiler control makes its own 24 V at T T: keep the two apart.",
 parts:`pa panel1 20 30 Breaker
sw toggle 200 90 Emergency switch
aq aqua 340 110 Boiler control
pu pump 680 80 Circulator
gv gasv 840 200 Gas valve
bu burner 650 240 Burners
x xfmr1 300 400 Transformer
z1 zv 470 470 Zone valve 1
z2 zv 620 470 Zone valve 2
t1 tstat 10 480 Thermostat 1
t2 tstat 800 480 Thermostat 2`,env:{Tout:20,boil:150,zones:[66,71]},zones:[{x:170,y:20,w:820,h:320,t:"At the boiler",k:"in"},{x:170,y:370,w:600,h:290,t:"Zone piping",k:"in"}],
 st:{t1:{mode:"heat",sp:60,zone:0},t2:{mode:"heat",sp:60,zone:1}},set:{t1:["mode","sp"],t2:["mode","sp"]},
 given:`pa.H sw.1 bk
sw.2 aq.L1 bk
pa.N aq.L2 wh
aq.C1 pu.1 bk
aq.C2 pu.2 wh
aq.B1 gv.1 ye
aq.B2 gv.2 bl
sw.2 x.H bk
pa.N x.N wh`,
 sol:["x.R t1.R rd","t1.W z1.Y1 wh","z1.Y2 x.C bl","x.R t2.R rd","t2.W z2.Y1 wh","z2.Y2 z1.Y2 bl","aq.T1 z1.R1 rd","aq.T2 z1.R2 or","z1.R1 z2.R1 rd","z1.R2 z2.R2 or"],
 tests:[["Zone 1 calls",B=>jZone(B,1)],["Zone 2 calls",B=>jZone(B,2)],
  ["Nobody calls",B=>{jOn(B);jSet(B,"t1",{sp:76});jSet(B,"t2",{sp:76});B.run(40);["t1","t2"].forEach(k=>jSet(B,k,{sp:52}));B.run(30);const t=jBad(B);if(t)return [false,t];return pw(B,"pu")||B.key("gv").st.on?[false,"The pump or the burners stay on."]:[true,"Both valves shut, the pump and the burners are off."]}],
  ["The two 24 V circuits",B=>{jOn(B);["t1","t2"].forEach(k=>jSet(B,k,{sp:80}));B.run(25);const N=B.nets().net,i=k=>B.isl[N.get(jK(B,k))];return i("x.R")===i("aq.T1")||i("x.C")===i("aq.T1")?[false,"The transformer and T T are joined somewhere. The two sources would work against each other. Only the red wires go to T T."]:[true,"They don't touch each other anywhere."]}]],
 hints:["Yellow wires are the valve's motor. Transformer R to the thermostat, W to one yellow wire, the other yellow wire back to C.","Red wires are the end switch, a dry contact. They go to T T of the boiler control and nowhere else.","The end switches lie side by side: one red wire of each valve to T, the other red wire of each valve to the other T."],
 done:"The end switch proves that the valve is really open before the pump starts. When one zone stays cold, ask two things: do the yellow wires get 24 V, and do the red wires close?"},

{n:"Defrost",h:"Defrost clock for a walk-in freezer",
 ask:"Wire the clock so that 4 feeds the box thermostat with the solenoid valve, and the fan. 3 feeds the heater. The DTFD switch keeps the fan off while the coil is warm, and ends the defrost through X.",
 parts:`pa panel 20 40 Panel
ck clock 160 330 Defrost clock
bt boxstat 430 60 Box thermostat
so sol 610 70 Liquid solenoid
ef efan 790 60 Evaporator fan
dt dtfd 640 290 DTFD switch
dh dheat 700 470 Defrost heater`,env:{kind:"box",unit:true,Tout:75,box:-2,coil:-15,ps:15,pd:200,frost:.6,min:595},zones:[{x:400,y:20,w:580,h:560,t:"Freezer box",k:"cold"}],
 st:{pa:{amps:20},so:{v:240},ef:{v:240},bt:{sp:-10,dif:4,in:true}},given:"",
 sol:["pa.L1 ck.1 bk","pa.L2 ck.N rd","ck.4 bt.1 bk","bt.2 so.1 pu","so.2 ck.N rd","ck.4 ef.1 bk","ef.2 dt.F bl","dt.C ck.N rd","ck.3 dh.1 or","dh.2 dt.C rd","dt.T ck.X br"],
 tests:[["Refrigeration",B=>{jOn(B);B.run(10);const t=jBad(B);if(t)return [false,t];return B.v(B.key("ck"),"1","N")<200?[false,"The clock's motor needs both legs, at 1 and N. Without them no time passes."]:A1(B,"dh","h")>1?[false,"The heater is on."]:!B.key("so").st.on?[false,`The solenoid valve stays shut: its coil gets ${jV(B,"so","1","2")}.`]:!pw(B,"ef")?[false,"The fan stands still."]:[true,"The clock runs, the valve is open and the fan turns. The heater is off."]}],
  ["Defrost",B=>{jOn(B);B.run(5);T.clock.go(B.key("ck"),null,B);B.changed();B.run(10);const t=jBad(B);if(t)return [false,t];return A1(B,"dh","h")<5?[false,"The heater stays cold. It hangs on 3."]:B.key("so").st.on?[false,"The solenoid valve is still open: cooling and heating at the same time."]:pw(B,"ef")?[false,"The fan still runs and blows the heat into the box."]:[true,`The heater draws ${amp(A1(B,"dh","h"))}. The valve is shut and the fan is off.`]}],
  ["The coil gets to 55°F",B=>{jOn(B);B.run(5);T.clock.go(B.key("ck"),null,B);B.changed();B.run(30);if(!B.key("ck").st.d)return [false,"The defrost ended at once, with a coil that is still full of ice."];B.env.frost=0;B.env.coil=60;B.run(5);return B.key("ck").st.d?[false,"Nobody ends the defrost, and the heater runs until the clock's own limit. T of the DTFD switch goes to X, C to N."]:[true,"C and T join, X gets its second leg, and the clock goes back to refrigeration."]}],
  ["The fan after the defrost",B=>{B.env.coil=60;B.env.frost=0;jOn(B);B.run(8);if(pw(B,"ef"))return [false,"The fan runs with a warm coil and blows water and heat into the box. Its circuit has to go through F and C."];B.env.coil=20;B.run(20);return pw(B,"ef")?[true,"It waits, and starts when the coil is below 30°F."]:[false,"The fan doesn't come back when the coil is cold."]}]],
 hints:["The feed first: one leg to 1, the other one to N. The clock joins 1 and 2 inside, so 4 is live in refrigeration and 3 in defrost.","From 4: thermostat, solenoid valve, back to N. And from 4: fan, F, C, back to N.","From 3: heater, back to N. T goes to X."],
 done:"A freezer full of ice has three suspects, and this circuit shows them all: the clock never gets to a defrost, the heater doesn't heat, or the defrost ends too early. Turn the dial by hand and watch what comes on."}
];

/* ---------- what the tests are made of ---------- */
const jSet=(B,k,o)=>{Object.assign(B.key(k).st,o);B.changed()},jOn=(B,v=true)=>{B.parts.forEach(p=>{if(/^panel/.test(p.type)){p.st.on=v;if(p.type==="panel2")p.st.on2=v}});B.changed()};
const jK=(B,s)=>{const [k,t]=s.split(".");return tkey(B.key(k).id,t)},jG=(B,s)=>B.between(jK(B,s),null),jV=(B,k,a,b)=>vlt(B.v(B.key(k),a,b));
/* what broke or tripped during a test */
const jBad=B=>{const m=B.msgs.find(q=>q[1]==="bad");return m?m[0]:""};
/* somebody holds a button down, or lets go */
const jPush=(B,k,v)=>{B.key(k).st.in=v;B.changed()};
const jTrip=(B,k)=>{jOn(B);jSet(B,"ts",{mode:"cool",sp:60});B.run(2);if(!B.key("cc").st.in)return [false,"The contactor wasn't in before."];jSet(B,k,{fail:true});B.run(2);return B.key("cc").st.in?[false,"The contactor stays in. This switch has to lie in the coil's circuit."]:[true,"The contactor drops out."]};
const jComp=(B,k)=>{const s=B.key(k).st,i=amps2(B,k);return s.ol?[false,"It hummed until its overload opened. C needs one leg, R the other one, and S the same leg as R, but through the capacitor."]:s.hum||i>40?[false,`It hums at ${amp(i)} and doesn't turn. C needs one leg, R the other one, and S the same leg as R, but through the capacitor.`]:Math.abs(s.w)<.5?[false,"The compressor stays off."]:i>19?[false,`It turns, but draws ${amp(i)} instead of about 15 A. Look at R and S and at the capacitor.`]:[true,`It starts and draws ${amp(i)}.`]};
/* one call of the thermostat at a furnace board. o: f the furnace, c the contactor, b the blower should run */
const jCall=(B,s,o)=>{jOn(B);jSet(B,"ts",{mode:"off",fan:"auto"});B.run(1);jSet(B,"ts",s);B.run(4);const t=jBad(B);if(t)return [false,t];if(!B.key("ts").st.dis)return [false,"The thermostat's display is blank, so it can't call."];
 const f=pw(B,"in"),c=!!B.key("cc").st.in,b=B.key("bd").st.fan==="cool",w=[];if(o.f!==(f?1:0))w.push(f?"the furnace starts to heat":"the furnace doesn't start");if(o.c!==(c?1:0))w.push(c?"the outdoor contactor pulls in":"the outdoor contactor stays out");if(o.b!=null&&o.b!==(b?1:0))w.push(b?"the blower runs":"the blower stands still");
 return w.length?[false,cap1(w.join(", and "))+"."]:[true,o.f?"The inducer starts: the board has seen W.":o.c?"The outdoor contactor pulls in and the blower runs.":"Only the blower runs."]};
const cap1=s=>s[0].toUpperCase()+s.slice(1);
const jRun=B=>{jOn(B);B.run(1);jPush(B,"st",true);B.run(.6);jPush(B,"st",false);B.run(4);const t=jBad(B);return t?[false,t]:B.key("re").st.in?null:[false,"The relay isn't in after a press on Start."]};
const jZone=(B,n)=>{const k="t"+n,z=B.key("z"+n),o=B.key("z"+(3-n));jOn(B);["t1","t2"].forEach(q=>jSet(B,q,{sp:50}));B.run(12);if(pw(B,"pu"))return [false,"The pump runs before anybody calls."];jSet(B,k,{sp:80});B.run(6);let t=jBad(B);if(t)return [false,t];
 if(pw(B,"pu"))return [false,"The pump starts at once and pushes against a valve that is still shut. T T may only get the end switch."];B.run(20);t=jBad(B);if(t)return [false,t];
 return z.st.pos<.9?[false,`Valve ${n} doesn't open: its yellow wires get ${vlt(B.v(z,"Y1","Y2"))}.`]:o.st.pos>.1?[false,"The other valve opens too."]:!pw(B,"pu")?[false,`Valve ${n} is open, but the boiler control doesn't pull in. Its end switch, the red wires, belongs across T T.`]:B.key("gv").st.on?[true,`Valve ${n} opens in about 15 s, then its end switch starts the pump and the burners.`]:[false,"The pump runs, but the burners don't light."]};

/* ---------- a job on a board ---------- */
function jobLoad(B,J){B.clear();mk(B,J.parts,J.given||"",JSON.parse(JSON.stringify(J.st||{})));B.wires.forEach(w=>{w.lock=true});B.zones=(J.zones||[]).map(z=>({...z}));B.env=newEnv(J.env||{});B.world=machine;jOn(B,false);return B}
/* the learner's wires and settings on new parts */
const jobFresh=(B,J)=>{const C=jobLoad(mkBoard(),J);C.wires=JSON.parse(JSON.stringify(B.wires));C.nid=B.nid;Object.keys(J.set||{}).forEach(k=>J.set[k].forEach(s=>{C.key(k).st[s]=B.key(k).st[s]}));C.changed();return C};
const jobMade=J=>{J.tests=J.tests.map(([t,f])=>({t,run:B=>f(jobFresh(B,J))}));return J};JOBS.forEach(jobMade);
const jobEnds=(B,s)=>{const [a,b,c]=s.split(" "),[k,at]=a.split("."),[q,bt]=b.split(".");return [B.key(k),at,B.key(q),bt,c]},jobHas=(B,s)=>{const [a,at,b,bt]=jobEnds(B,s);return B.netOf(a,at)===B.netOf(b,bt)};
/* the wires that are still missing: the next one, or all of them */
function jobSolve(B,J,one){let w=null;for(const s of J.sol){if(jobHas(B,s))continue;const [a,at,b,bt,c]=jobEnds(B,s);w=B.join(a,at,b,bt,c);if(one)return w}return one?null:w}
