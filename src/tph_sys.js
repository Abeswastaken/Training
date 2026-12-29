/* ============ 3-PHASE PAGE: the ready starters ============
 The same shape as wire_sys.js. The helpers that put a board together are in wire_mk.js, the parts in tph_parts.js.
 Wire colors: 480 V brown orange yellow, 208 V black red blue, 120 V control red and white, 24 V the usual thermostat colors */
const SYS={
dol:{n:"Start and stop",b:"Pump",h:"Condenser water pump, 10 hp, with a start and stop station",
 env:envT({}),world:mach3,zones:[{x:270,y:16,w:480,h:570,t:"Combination starter"},{x:0,y:530,w:262,h:240,t:"Pump room"}],
 f:B=>mk(B,`pa panel3 20 40 Panel
di fdisc3 290 60 Fused disconnect
cc cont3 290 280 Contactor M
ol ol3 290 470 Overload relay
mo m3 -10 560 Pump motor
fu fh2 580 70 Primary fuses
tr cpt 550 220 Control transformer
fc fh1 570 380 Control fuse
st sta2 580 600 Station
la lamp 760 610 Run light`,
`pa.L1 di.L1 br
pa.L2 di.L2 or
pa.L3 di.L3 ye
di.T1 cc.L1 br
di.T2 cc.L2 or
di.T3 cc.L3 ye
cc.T1 ol.L1 br
cc.T2 ol.L2 or
cc.T3 ol.L3 ye
ol.T1 mo.T1 br
ol.T2 mo.T2 or
ol.T3 mo.T3 ye
cc.L1 fu.1 br
cc.L2 fu.3 or
fu.2 tr.H1 br
fu.4 tr.H4 or
tr.H3 tr.H2 bk
tr.X1 fc.1 rd
fc.2 st.1 rd
st.2 st.3 rd
st.4 cc.A1 rd
st.3 cc.13 rd
cc.14 cc.A1 rd
cc.A2 ol.95 wh
ol.96 tr.X2 wh
st.4 la.1 rd
la.2 tr.X2 wh`,{pa:{amps:40},di:{amps:25},ol:{dial:12.3},mo:{hp:10,dr:"pump"},la:{v:120}})},
hoa:{n:"Fan with Hand-Off-Auto",b:"Supply fan",h:"Supply fan, 5 hp, with a Hand-Off-Auto switch",
 env:envT({}),world:mach3,zones:[{x:270,y:16,w:480,h:570,t:"Combination starter"},{x:0,y:530,w:262,h:240,t:"Air handler"}],
 f:B=>mk(B,`pa panel3 20 40 Panel
di fdisc3 290 60 Fused disconnect
cc cont3 290 280 Contactor M
ol ol3 290 470 Overload relay
mo m3 -10 560 Fan motor
fu fh2 580 70 Primary fuses
tr cpt 550 220 Control transformer
fc fh1 570 380 Control fuse
sm smk 800 60 Smoke detector
fz fstat 800 200 Freezestat
ho hoa 800 340 Hand-Off-Auto
ba bas 800 530 Automation contact
la lamp 580 620 Run light`,
`pa.L1 di.L1 br
pa.L2 di.L2 or
pa.L3 di.L3 ye
di.T1 cc.L1 br
di.T2 cc.L2 or
di.T3 cc.L3 ye
cc.T1 ol.L1 br
cc.T2 ol.L2 or
cc.T3 ol.L3 ye
ol.T1 mo.T1 br
ol.T2 mo.T2 or
ol.T3 mo.T3 ye
cc.L1 fu.1 br
cc.L2 fu.3 or
fu.2 tr.H1 br
fu.4 tr.H4 or
tr.H3 tr.H2 bk
tr.X1 fc.1 rd
fc.2 sm.1 rd
sm.2 fz.1 rd
fz.2 ho.1 rd
ho.1 ho.3 rd
ho.4 ba.1 rd
ba.2 ho.2 rd
ho.2 cc.A1 rd
cc.A2 ol.95 wh
ol.96 tr.X2 wh
fc.2 cc.13 rd
cc.14 la.1 rd
la.2 tr.X2 wh`,{pa:{amps:20},di:{amps:12.5},ol:{dial:6.7},mo:{hp:5,dr:"fan"},la:{v:120},cc:{},ho:{at:"auto"}})},
rev:{n:"Reversing starter",b:"Tower fan",h:"Cooling tower fan, 10 hp, that can turn backward to melt ice",
 env:envT({kind:"tower",Tout:28,wet:24,water:62,ice:1}),world:mach3,zones:[{x:270,y:16,w:730,h:570,t:"Reversing starter"},{x:0,y:530,w:262,h:240,t:"Cooling tower"}],
 f:B=>mk(B,`pa panel3 20 40 Panel
di fdisc3 290 60 Fused disconnect
cf cont3 290 280 Contactor F
cr cont3 540 280 Contactor R
ol ol3 290 470 Overload relay
mo m3 -10 560 Tower fan
fu fh2 840 70 Primary fuses
tr cpt 810 220 Control transformer
fc fh1 830 380 Control fuse
st sta3 620 560 Station`,
`pa.L1 di.L1 br
pa.L2 di.L2 or
pa.L3 di.L3 ye
di.T1 cf.L1 br
di.T2 cf.L2 or
di.T3 cf.L3 ye
cf.L1 cr.L1 br
cf.L2 cr.L2 or
cf.L3 cr.L3 ye
cf.T1 ol.L1 br
cf.T2 ol.L2 or
cf.T3 ol.L3 ye
cr.T1 ol.L3 br
cr.T2 ol.L2 or
cr.T3 ol.L1 ye
ol.T1 mo.T1 br
ol.T2 mo.T2 or
ol.T3 mo.T3 ye
cr.L1 fu.1 br
cr.L2 fu.3 or
fu.2 tr.H1 br
fu.4 tr.H4 or
tr.H3 tr.H2 bk
tr.X1 fc.1 rd
fc.2 st.S1 rd
st.S2 st.R3 rd
st.R3 st.F3 rd
st.F4 cr.21 rd
cr.22 cf.A1 rd
st.F3 cf.13 rd
cf.14 st.F4 rd
st.R4 cf.21 rd
cf.22 cr.A1 rd
st.R3 cr.13 rd
cr.14 st.R4 rd
cf.A2 cr.A2 wh
cr.A2 ol.95 wh
ol.96 tr.X2 wh`,{pa:{amps:40},di:{amps:25},ol:{dial:12.3},mo:{hp:10,dr:"tower"},cf:{mi:true},cr:{mi:true}})},
seq:{n:"Two motors in order",b:"Pump and fan",h:"Condenser pump first, tower fan ten seconds later",
 env:envT({kind:"tower",Tout:92,wet:76,water:86}),world:mach3,zones:[{x:270,y:16,w:760,h:570,t:"Two starters in one box"},{x:0,y:530,w:262,h:240,t:"Pump room"},{x:520,y:600,w:300,h:250,t:"Cooling tower"}],
 f:B=>mk(B,`pa panel3 20 40 Panel
d1 fdisc3 290 60 Pump disconnect
d2 fdisc3 540 60 Fan disconnect
c1 cont3 290 280 Contactor 1M
c2 cont3 540 280 Contactor 2M
o1 ol3 290 470 Pump overload
o2 ol3 540 470 Fan overload
m1 m3 -10 560 Pump motor
m2 m3 540 640 Fan motor
fu fh2 860 70 Primary fuses
tr cpt 830 220 Control transformer
fc fh1 850 380 Control fuse
td tdr 850 540 Timer TR
st sta2 880 720 Station`,
`pa.L1 d1.L1 br
pa.L2 d1.L2 or
pa.L3 d1.L3 ye
d1.L1 d2.L1 br
d1.L2 d2.L2 or
d1.L3 d2.L3 ye
d1.T1 c1.L1 br
d1.T2 c1.L2 or
d1.T3 c1.L3 ye
d2.T1 c2.L1 br
d2.T2 c2.L2 or
d2.T3 c2.L3 ye
c1.T1 o1.L1 br
c1.T2 o1.L2 or
c1.T3 o1.L3 ye
c2.T1 o2.L1 br
c2.T2 o2.L2 or
c2.T3 o2.L3 ye
o1.T1 m1.T1 br
o1.T2 m1.T2 or
o1.T3 m1.T3 ye
o2.T1 m2.T1 br
o2.T2 m2.T2 or
o2.T3 m2.T3 ye
c1.L1 fu.1 br
c1.L2 fu.3 or
fu.2 tr.H1 br
fu.4 tr.H4 or
tr.H3 tr.H2 bk
tr.X1 fc.1 rd
fc.2 st.1 rd
st.2 st.3 rd
st.4 c1.A1 rd
st.3 c1.13 rd
c1.14 c1.A1 rd
c1.A1 td.A1 rd
td.A1 td.15 rd
td.18 c2.A1 rd
c1.A2 o1.95 wh
td.A2 c1.A2 wh
c2.A2 o2.95 wh
o2.96 o1.95 wh
o1.96 tr.X2 wh`,{pa:{amps:60},d1:{amps:25},d2:{amps:12.5},o1:{dial:12.3},o2:{dial:6.7},m1:{hp:10,dr:"pump"},m2:{hp:5,dr:"tower",top:true},td:{sec:10}})},
wyd:{n:"Wye-delta starter",b:"Wye-delta",h:"Supply fan, 40 hp, started in wye",
 env:envT({cfm:30000}),world:mach3,zones:[{x:270,y:16,w:750,h:380,t:"Wye-delta starter"},{x:370,y:440,w:330,h:260,t:"Air handler"}],
 f:B=>mk(B,`pa panel3 20 40 Panel
c1 cont3 290 60 Contactor 1M
c2 cont3 540 60 Contactor D
c3 cont3 790 60 Contactor S
ol ol3 290 250 Overload relay
mo m6 400 480 Fan motor
fu fh2 80 260 Primary fuses
tr cpt 50 410 Control transformer
fc fh1 70 570 Control fuse
st sta2 780 540 Station
td tdr 790 280 Timer TR`,
`pa.L1 c1.L1 br
pa.L2 c1.L2 or
pa.L3 c1.L3 ye
c1.L1 c2.L1 br
c1.L2 c2.L2 or
c1.L3 c2.L3 ye
c1.T1 ol.L1 br
c1.T2 ol.L2 or
c1.T3 ol.L3 ye
ol.T1 mo.T1 br
ol.T2 mo.T2 or
ol.T3 mo.T3 ye
c2.T1 mo.T6 br
c2.T2 mo.T4 or
c2.T3 mo.T5 ye
c3.T1 mo.T4 or
c3.T2 mo.T5 ye
c3.T3 mo.T6 br
c3.L1 c3.L2 bk
c3.L2 c3.L3 bk
pa.L1 fu.1 br
pa.L2 fu.3 or
fu.2 tr.H1 br
fu.4 tr.H4 or
tr.H3 tr.H2 bk
tr.X1 fc.1 rd
fc.2 st.1 rd
st.2 st.3 rd
st.4 c1.A1 rd
st.3 c1.13 rd
c1.14 c1.A1 rd
c1.A1 td.A1 rd
td.A1 td.15 rd
td.16 c2.21 rd
c2.22 c3.A1 rd
td.18 c3.21 rd
c3.22 c2.A1 rd
c1.A2 c2.A2 wh
c2.A2 c3.A2 wh
c3.A2 td.A2 wh
c1.A2 ol.95 wh
ol.96 tr.X2 wh`,{pa:{amps:100},ol:{dial:27.8},mo:{hp:40,dr:"fan"},c2:{mi:true},c3:{mi:true},td:{sec:10},fu:{amps:1}})},
pws:{n:"Part-winding starter",b:"Compressor",h:"Walk-in compressor, 25 hp, started on its first winding",
 env:envT({kind:"cooler",Tout:90,box:36,ps:67,pd:195}),world:mach3,zones:[{x:270,y:16,w:500,h:380,t:"Part-winding starter"},{x:380,y:430,w:310,h:290,t:"Condensing unit"}],
 f:B=>mk(B,`pa panel3 20 40 Panel
c1 cont3 290 60 Contactor 1M
c2 cont3 540 60 Contactor 2M
o1 ol3 290 250 Overload 1
o2 ol3 540 250 Overload 2
co cpw 400 470 Compressor
fu fh2 80 260 Primary fuses
tr cpt 50 410 Control transformer
fc fh1 70 570 Control fuse
lc lpc 820 60 Low pressure control
hp hps 830 270 High pressure switch
td tdr 810 440 Timer TR`,
`pa.L1 c1.L1 br
pa.L2 c1.L2 or
pa.L3 c1.L3 ye
c1.L1 c2.L1 br
c1.L2 c2.L2 or
c1.L3 c2.L3 ye
c1.T1 o1.L1 br
c1.T2 o1.L2 or
c1.T3 o1.L3 ye
c2.T1 o2.L1 br
c2.T2 o2.L2 or
c2.T3 o2.L3 ye
o1.T1 co.T1 br
o1.T2 co.T2 or
o1.T3 co.T3 ye
o2.T1 co.T7 br
o2.T2 co.T8 or
o2.T3 co.T9 ye
pa.L1 fu.1 br
pa.L2 fu.3 or
fu.2 tr.H1 br
fu.4 tr.H4 or
tr.H3 tr.H2 bk
tr.X1 fc.1 rd
fc.2 lc.1 rd
lc.2 hp.1 rd
hp.2 c1.A1 rd
c1.A1 td.A1 rd
td.A1 td.15 rd
td.18 c2.A1 rd
c1.A2 c2.A2 wh
c2.A2 td.A2 wh
c2.A2 o2.95 wh
o2.96 o1.95 wh
o1.96 tr.X2 wh`,{pa:{amps:90},o1:{dial:28},o2:{dial:28},td:{sec:1},lc:{cin:50,cout:12},hp:{hi:395,re:300}})},
rtu:{n:"Rooftop unit",b:"Rooftop unit",h:"Rooftop unit, 4 tons, 208 V 3-phase",
 env:envT({kind:"rtu",Tout:95,room:77,cfm:1600}),world:mach3,zones:[{x:270,y:16,w:800,h:840,t:"Rooftop unit"},{x:0,y:520,w:255,h:190,t:"Room",k:"in"}],
 f:B=>mk(B,`pa panel3 20 40 Panel
di disc3 290 60 Disconnect
cc cont3 290 280 Contactor C
cb cont3 540 280 Contactor B
fa cfan 490 50 Condenser fan
ca cap1 690 90 Fan capacitor
co sc3 300 500 Compressor
ol ol3 540 470 Blower overload
mb m3 540 640 Blower motor
pm pmon 880 60 Phase monitor
x xfmr 910 300 Transformer
fs fuse 930 480 Fuse
hp hps 330 780 High pressure switch
lp lps 850 760 Low pressure switch
ts tstat 40 560 Thermostat`,
`pa.L1 di.L1 bk
pa.L2 di.L2 rd
pa.L3 di.L3 bl
di.T1 cc.L1 bk
di.T2 cc.L2 rd
di.T3 cc.L3 bl
cc.L1 cb.L1 bk
cc.L2 cb.L2 rd
cc.L3 cb.L3 bl
cc.T1 co.T1 bk
cc.T2 co.T2 rd
cc.T3 co.T3 bl
cc.T1 fa.BK bk
cc.T2 ca.1 rd
ca.1 fa.WH wh
ca.2 fa.BN br
cb.T1 ol.L1 bk
cb.T2 ol.L2 rd
cb.T3 ol.L3 bl
ol.T1 mb.T1 bk
ol.T2 mb.T2 rd
ol.T3 mb.T3 bl
di.T1 pm.L1 bk
di.T2 pm.L2 rd
di.T3 pm.L3 bl
cb.L1 x.COM bk
cb.L2 x.208 rd
x.R fs.1 rd
fs.2 pm.1 rd
pm.2 ts.R rd
x.C ts.C bl
ts.G ol.95 gn
ol.96 cb.A1 gn
ts.Y hp.1 ye
hp.2 lp.1 ye
lp.2 cc.A1 ye
cc.A2 cb.A2 bl
cb.A2 x.C bl`,{pa:{amps:40,v:208},cc:{v:24},cb:{v:24},ol:{dial:5.8,cls:10},mb:{hp:2,v:200,dr:"fan",top:true},ca:{uf:5},pm:{nv:208,dm:.5},ts:{sp:74}})},
heat:{n:"Electric duct heater",b:"Duct heater",h:"Duct heater, 15 kW, with its airflow switch and limits",
 env:envT({air:1,cfm:1500,duct:62}),world:mach3,zones:[{x:270,y:16,w:500,h:480,t:"Heater panel"},{x:790,y:16,w:260,h:480,t:"Duct"}],
 f:B=>mk(B,`pa panel3 20 40 Panel
cc cont3 290 60 Contactor H
he heat3 290 270 Duct heater
fu fh2 580 70 Primary fuses
tr cpt 550 220 Control transformer
fc fh1 570 380 Control fuse
af afs 860 80 Airflow switch
ba bas 860 260 Heat call
la lamp 60 300 Heat light`,
`pa.L1 cc.L1 br
pa.L2 cc.L2 or
pa.L3 cc.L3 ye
cc.T1 he.L1 br
cc.T2 he.L2 or
cc.T3 he.L3 ye
cc.L1 fu.1 br
cc.L2 fu.3 or
fu.2 tr.H1 br
fu.4 tr.H4 or
tr.H3 tr.H2 bk
tr.X1 fc.1 rd
fc.2 ba.1 rd
ba.2 af.1 rd
af.2 he.1 rd
he.2 cc.A1 rd
cc.A2 tr.X2 wh
cc.A1 la.1 rd
la.2 tr.X2 wh`,{pa:{amps:25},he:{kw:15,v:480},la:{v:120}})}
,
jog:{n:"Run and jog",b:"Exhaust fan",h:"Exhaust fan, 3 hp, that can be bumped",
 env:envT({}),world:mach3,zones:[{x:270,y:16,w:480,h:570,t:"Combination starter"},{x:0,y:530,w:262,h:240,t:"Roof"}],
 f:B=>mk(B,`pa panel3 20 40 Panel
di fdisc3 290 60 Fused disconnect
cc cont3 290 280 Contactor M
ol ol3 290 470 Overload relay
mo m3 -10 560 Fan motor
fu fh2 580 70 Primary fuses
tr cpt 550 220 Control transformer
fc fh1 570 380 Control fuse
st sta2 800 420 Station
se sel2 800 250 Run-Jog`,
`pa.L1 di.L1 br
pa.L2 di.L2 or
pa.L3 di.L3 ye
di.T1 cc.L1 br
di.T2 cc.L2 or
di.T3 cc.L3 ye
cc.T1 ol.L1 br
cc.T2 ol.L2 or
cc.T3 ol.L3 ye
ol.T1 mo.T1 br
ol.T2 mo.T2 or
ol.T3 mo.T3 ye
cc.L1 fu.1 br
cc.L2 fu.3 or
fu.2 tr.H1 br
fu.4 tr.H4 or
tr.H3 tr.H2 bk
tr.X1 fc.1 rd
fc.2 st.1 rd
st.2 st.3 rd
st.4 cc.A1 rd
st.3 se.1 rd
se.2 cc.13 rd
cc.14 cc.A1 rd
cc.A2 ol.95 wh
ol.96 tr.X2 wh`,{pa:{amps:15},di:{amps:6},ol:{dial:4.2},mo:{hp:3,dr:"fan"},se:{at:"run"}})}
};

/* ---------- what the page says about them ---------- */
/* a finger on a button long enough for a relay, and then t seconds that nobody has to wait for */
const tap3=(B,k,b)=>{B.key(k).st.in=b;B.changed();B.after(.5,C=>{C.key(k).st.in=false;C.changed()})};
const go3=(B,k,b,t=6)=>{if(k){B.key(k).st.in=b;B.changed();B.run(.4);B.key(k).st.in=false;B.changed()}B.run(t);B.msgs=[]};
/* amps in the three legs, through the heaters of an overload relay */
const legA=(B,k="ol")=>["h1","h2","h3"].map(e=>B.iOf(B.key(k),e));
/* a motor in words. a: its amps */
const motTxt=(B,k,a,n="The motor")=>{const s=B.key(k).st,m=Math.max(...a),w=(s.w||0)*(s.ar||1),two=Math.min(...a)<.1*m&&m>.6;
 return s.burnt?`${n} is <b>burnt</b>. `:s.hum?`${n} <b>hums at ${amp(m)}</b> and doesn't turn. `:Math.abs(w)<.03?`${n} stands still. `:m<.3?`${n} is coasting to a stop. `:Math.abs(w)<.93?w<0&&s.bk0?"":`${n} is getting up to speed at <b>${amp(m)}</b>. `:two?`${n} runs on <b>two legs</b>: ${amps3(a)}. `:`${n} runs${w<0?" <b>backward</b>":""} at <b>${amps3(a)}</b>. `};
const inTxt=(B,k,n)=>`${n||B.key(k).label} is <b>${shut3(B.key(k))?"pulled in":"out"}</b>. `,ctlV=B=>["Control",vlt(B.v(B.key("tr"),"X1","X2"))],coilV=(B,k,n="Contactor coil")=>[n,vlt(B.v(B.key(k),"A1","A2"))];
const legs3=(B,k,l=["Leg L1","Leg L2","Leg L3"])=>legA(B,k).map((x,i)=>[l[i],amp(x)]);
const noCtl=B=>isOn(B)&&B.v(B.key("tr"),"X1","X2")<60?"The control circuit has <b>no voltage</b>. ":"";
Object.assign(SYS.dol,{sp:1,pre:1,pr:["tr.X1","tr.X2"],sl:["valve","l3"],foc:0,
 one:"Three legs carry the motor's current through the disconnect, the contactor and the overload relay. A transformer makes 120 V for the circuit that decides when the contactor pulls in.",
 tell:B=>noCtl(B)+(B.key("ol").st.trip?"The overload relay has <b>tripped</b>. ":"")+inTxt(B,"cc")+motTxt(B,"mo",legA(B),"The pump"),
 reads:B=>[ctlV(B),coilV(B,"cc"),...legs3(B,"ol"),["Dial",B.key("ol").st.dial+" A"]],
 path:[["Power circuit","Each leg on its own way: breaker, disconnect, fuse, contactor, overload heater, motor. All three have to be whole.","pa.L1 di.L1,pa.L2 di.L2,pa.L3 di.L3,di.T1 cc.L1,di.T2 cc.L2,di.T3 cc.L3,cc.T1 ol.L1,cc.T2 ol.L2,cc.T3 ol.L3,ol.T1 mo.T1,ol.T2 mo.T2,ol.T3 mo.T3"],
  ["Control transformer","Two legs feed it through two small fuses. The strap from H3 to H2 puts its two 240 V windings one behind the other, for 480 V.","cc.L1 fu.1,cc.L2 fu.3,fu.2 tr.H1,fu.4 tr.H4,tr.H3 tr.H2"],
  ["Start circuit","From X1 through the control fuse, STOP and START to the coil, and back to X2 through the contact of the overload relay.","tr.X1 fc.1,fc.2 st.1,st.2 st.3,st.4 cc.A1,cc.A2 ol.95,ol.96 tr.X2"],
  ["Seal-in","The contactor's own contact 13-14 lies beside START. Once it is closed you can let go of the button.","st.3 cc.13,cc.14 cc.A1"]],
 tries:[["Press START","The coil gets 120 V and the contactor pulls in. Its contact 13-14 closes beside the button, so the pump goes on running when you let go.",B=>tap3(B,"st","start"),1],
  ["Lose fuse F3 while it runs","The pump keeps turning. The two legs that are left carry nearly twice the amps, and T3 still shows volts: the motor makes them itself. The overload relay trips after about six minutes.",B=>{go3(B,"st","start");B.key("di").st.b3=true},10],
  ["Start it with fuse F3 blown","On two legs the motor has no turning field. It only hums at several times its amps until the overload relay trips.",B=>{B.key("di").st.b3=true;B.run(.3);tap3(B,"st","start")},1],
  ["Lose fuse F1 while it runs","F1 also feeds the control transformer. But the running motor sends enough volts back through the closed contactor to hold the coil in. Press STOP, and it won't start again.",B=>{go3(B,"st","start");B.key("di").st.b1=true},1],
  ["Lose the power for two seconds","The contactor drops out and stays out when the power comes back. Nobody gets hurt by a pump that starts by itself. This is called low-voltage protection.",B=>{go3(B,"st","start");doTo(B,{k:"power",v:false});B.after(2,C=>doTo(C,{k:"power",v:true}))},1],
  ["Jam the pump","A motor that can't turn draws about seven times its amps. At that current a class 20 relay has to trip within 20 seconds. Then try to reset it at once.",B=>{B.key("mo").st.stuck=true;tap3(B,"st","start")},1],
  ["Turn the overload dial down to 7 A","Nothing is wrong with the motor, but the relay now thinks 7 A is all it may draw. It trips after some minutes.",B=>{go3(B,"st","start");B.key("ol").st.dial=7},60]],
 spots:[["Starter",270,40,250,560],["Transformer",530,40,270,480],["Station and light",540,560,340,230],["Pump",-20,520,290,250]]});

Object.assign(SYS.hoa,{sp:1,pre:60,pr:["cc.A1","cc.A2"],sl:["mix"],foc:1,
 one:"In Auto the building system decides, in Hand the fan simply runs. The smoke detector and the freezestat come first in the circuit, so they stop the fan in both.",
 tell:B=>noCtl(B)+(B.key("ol").st.trip?"The overload relay has <b>tripped</b>. ":"")+(B.key("sm").st.open?"The smoke detector is <b>open</b>. ":B.key("fz").st.open?"The freezestat is <b>open</b>. ":`The switch is in <b>${{hand:"Hand",off:"Off",auto:"Auto"}[B.key("ho").st.at]}</b>${B.key("ho").st.at==="auto"?B.key("ba").st.in?", and the building system calls":", and the building system doesn't call":""}. `)+motTxt(B,"mo",legA(B),"The fan"),
 reads:B=>[coilV(B,"cc"),...legs3(B,"ol"),["Air flow",Math.round(B.env.air*100)+" %"],["Coldest coil",fdeg(B.env.coil)]],
 path:[["Safeties first","From the control fuse through the smoke detector and the freezestat, before the switch. Whatever the switch says, either of them can stop the fan.","tr.X1 fc.1,fc.2 sm.1,sm.2 fz.1,fz.2 ho.1"],
  ["Auto","Through the lower contact of the switch and the contact of the building system to the coil.","ho.1 ho.3,ho.4 ba.1,ba.2 ho.2,ho.2 cc.A1,cc.A2 ol.95,ol.96 tr.X2"],
  ["Hand","The upper contact goes straight to the coil, around the building system.","ho.2 cc.A1,cc.A2 ol.95,ol.96 tr.X2"],
  ["Run light","It hangs on contact 13-14, not on the coil. So it says that the contactor really closed. It can't say that air moves.","fc.2 cc.13,cc.14 la.1,la.2 tr.X2"]],
 tries:[["End the call of the building system","In Auto that opens the coil's circuit and the fan stops. In Hand it would go on running.",B=>{doTo(B,{k:"flip",p:B.key("ba").id})},1],
  ["Turn it to Hand, then find smoke","The fan stops in Hand too. The smoke detector sits before the switch.",B=>{B.key("ho").st.at="hand";B.changed();B.after(3,C=>{T.smk.do[0][1](C.key("sm"),C);C.changed()})},1],
  ["Let in air of 20°F","Some of the coil gets down to 38°F. The freezestat opens before the water in it can freeze. Its red button pops out, and somebody has to push it back in.",B=>{B.env.mix=20},10],
  ["Break the belt","The contactor stays in and the run light stays on, but no air moves. The motor turns with nothing to do: its amps drop to about half. That is what gives it away.",B=>{B.key("mo").st.belt="gone"},1],
  ["Blow the control fuse","No 120 V, no coil. The three legs are still live at the top of the contactor.",B=>{B.key("fc").st.b1=true},1],
  ["Lower one leg to 95 %","Five percent less on one leg. The amps in the three legs come apart far more than the volts.",B=>{B.key("pa").st.l3=.95},1]],
 spots:[["Starter",270,40,250,560],["Control circuit",780,30,160,600],["Transformer",530,40,270,480],["Fan",-20,520,290,250]]});

Object.assign(SYS.rev,{sp:1,pre:1,pr:["cf.A1","cf.A2"],sl:["ice"],foc:0,
 one:"Two contactors feed the same motor. R swaps two legs, so the field turns the other way. If both ever closed at once, L1 and L3 would meet: three things keep that from happening.",
 tell:B=>noCtl(B)+(B.key("ol").st.trip?"The overload relay has <b>tripped</b>. ":"")+inTxt(B,"cf")+inTxt(B,"cr")+motTxt(B,"mo",legA(B),"The fan"),
 reads:B=>[coilV(B,"cf","Coil F"),coilV(B,"cr","Coil R"),...legs3(B,"ol"),["Ice on the fill",Math.round(B.env.ice*100)+" %"]],
 path:[["Forward","L1 to T1, L2 to T2, L3 to T3, straight through contactor F.","di.T1 cf.L1,di.T2 cf.L2,di.T3 cf.L3,cf.T1 ol.L1,cf.T2 ol.L2,cf.T3 ol.L3"],
  ["Reverse","Behind contactor R the legs L1 and L3 change places. L2 stays.","cf.L1 cr.L1,cf.L2 cr.L2,cf.L3 cr.L3,cr.T1 ol.L3,cr.T2 ol.L2,cr.T3 ol.L1"],
  ["Coil F","Through STOP and FORWARD, and then through the resting contact 21-22 of contactor R. While R is in, F can't get voltage.","fc.2 st.S1,st.S2 st.R3,st.R3 st.F3,st.F4 cr.21,cr.22 cf.A1,cf.A2 cr.A2,cr.A2 ol.95,ol.96 tr.X2"],
  ["Coil R","The same the other way round: through the resting contact of contactor F.","st.R4 cf.21,cf.22 cr.A1,cr.A2 ol.95,ol.96 tr.X2"]],
 tries:[["Press FORWARD","Contactor F pulls in, seals itself in, and its contact 21-22 opens the way to coil R.",B=>tap3(B,"st","fwd"),1],
  ["Press REVERSE while it runs forward","Nothing happens: contact 21-22 of contactor F is open, so coil R gets no voltage.",B=>{go3(B,"st","fwd",12);tap3(B,"st","rev")},1],
  ["Press STOP and REVERSE at once","The fan is still turning when the field turns round. That is called plugging: about 92 A for several seconds, and a hard blow for shaft and gear.",B=>{go3(B,"st","fwd",12);tap3(B,"st","stop");B.after(1,C=>tap3(C,"st","rev"))},1],
  ["Melt the ice","It is 28°F out. The fan first comes to a stop, then turns backward and blows the warm air from the water over the ice. Makers allow this only for minutes at a time.",B=>{B.env.ice=1;tap3(B,"st","rev")},60],
  ["Push contactor R in while F is in","The bar between the two contactors holds it out, with or without voltage. That is the mechanical interlock.",B=>{go3(B,"st","fwd",12);T.cont3.do[0][1](B.key("cr"),B)},1],
  ["Do the same without the bar","L1 and L3 meet through the two contactors. The fuses blow and the breaker trips, faster than you can look.",B=>{go3(B,"st","fwd",12);B.key("cf").st.mi=B.key("cr").st.mi=false;B.after(1,C=>{T.cont3.do[0][1](C.key("cr"),C);C.changed()})},.1]],
 spots:[["Contactors",270,260,500,340],["Transformer",800,40,240,480],["Station",600,530,170,270],["Fan",-20,520,290,250]]});

Object.assign(SYS.seq,{sp:1,pre:1,pr:["c2.A1","c2.A2"],sl:["out"],foc:0,
 one:"START pulls in the pump. Only when the pump's contactor is in can the timer count, and ten seconds later the fan starts. Stop the pump, and the fan stops with it.",
 tell:B=>noCtl(B)+(B.key("o1").st.trip?"The pump's overload relay has <b>tripped</b>. ":B.key("o2").st.trip?"The fan's overload relay has <b>tripped</b>. ":"")+motTxt(B,"m1",legA(B,"o1"),"The pump")+(B.key("td").st.on&&!B.key("td").st.done?`The timer is at ${Math.floor(B.key("td").st.t)} of ${B.key("td").st.sec} seconds. `:"")+motTxt(B,"m2",legA(B,"o2"),"The fan"),
 reads:B=>[coilV(B,"c1","Coil 1M"),coilV(B,"td","Timer"),coilV(B,"c2","Coil 2M"),["Pump",amps3(legA(B,"o1"))],["Fan",amps3(legA(B,"o2"))],["Tower water",fdeg(B.env.water)]],
 path:SYS.seq.path0||[],tries:[["Press START","First the pump, ten seconds later the fan. If both started at once, their starting amps would add up.",B=>tap3(B,"st","start"),1],
  ["Trip the pump's overload relay","Its contact is in the circuit of coil 1M. Contactor 1M drops out, its contact opens the way to the timer, and the fan stops as well.",B=>{go3(B,"st","start",25);B.key("o1").st.trip=true},1],
  ["Trip the fan's overload relay","Its contact is only in the circuit of coil 2M. The fan stops, the pump goes on.",B=>{go3(B,"st","start",25);B.key("o2").st.trip=true},1],
  ["Pull a fuse of the fan","The fan had its own three fuses. With one of them gone it hums or runs hot on two legs, and the pump doesn't notice.",B=>{B.key("d2").st.b2=true;tap3(B,"st","start")},1],
  ["Set the timer to 1 second","The fan comes in while the pump is still starting. Watch the panel: the two starting currents fall together.",B=>{B.key("td").st.sec=1;tap3(B,"st","start")},.1]]});

Object.assign(SYS.wyd,{sp:1,pre:1,pr:["mo.T1","mo.T4"],sl:[],foc:0,
 one:"First each winding gets 277 V instead of 480 V, and the motor takes a third of the starting amps. When the fan is nearly up to speed, contactor S lets go and contactor D gives each winding the full 480 V.",
 tell:B=>noCtl(B)+(B.key("ol").st.trip?"The overload relay has <b>tripped</b>. ":"")+(B.key("c1").st.in?B.key("c2").st.in?"The windings are in <b>delta</b>. ":B.key("c3").st.in?`The windings are in <b>wye</b>${B.key("td").st.on&&!B.key("td").st.done?`, ${Math.floor(B.key("td").st.t)} of ${B.key("td").st.sec} seconds`:""}. `:"The ends of the windings are <b>open</b>. ":"")+motTxt(B,"mo",legA(B),"The fan"),
 reads:B=>[["From the panel",amp(Math.max(...["b1","b2","b3"].map(e=>B.iOf(B.key("pa"),e))))],["In each winding",amps3(legA(B))],["Volts on a winding",vlt(B.v(B.key("mo"),"T1","T4"))],["Speed",Math.round(Math.abs(B.key("mo").st.w||0)*1800)+" rpm"],coilV(B,"c3","Coil S"),coilV(B,"c2","Coil D")],
 path:SYS.wyd.path0||[],tries:[["Press START","About 119 A in wye. After ten seconds S drops out, D pulls in, and there is a second, shorter jump. In delta the fan runs at 40 A from the panel and 23 A in each winding.",B=>tap3(B,"st","start"),1],
  ["Switch over after 3 seconds","The fan has only a third of its speed. In delta it now takes nearly the full starting amps, and the soft start was for nothing. Makers say: stay in wye until 75 to 80 % speed.",B=>{B.key("td").st.sec=3;tap3(B,"st","start")},1],
  ["The timer never switches","In wye the motor has a third of its torque. The fan asks for more than that at full speed, so it slips, and the windings carry too much. The relay in their circuit trips.",B=>{B.key("td").st.nof=true;B.key("td").st.ncf=false;B.key("td").st.sec=300;tap3(B,"st","start")},10],
  ["Weld the contacts of S","S stays closed, so its resting contact stays open and coil D gets no voltage. Without that contact the three legs would meet in S.",B=>{B.key("c3").st.weld=true;tap3(B,"st","start")},1],
  ["Lose leg L3 in wye","The wye has only two windings left between two legs. The fan hums and doesn't turn.",B=>{B.key("pa").st.lost="L3";tap3(B,"st","start")},1]]});

Object.assign(SYS.pws,{sp:1,pre:120,pr:["co.T1","co.T2"],sl:["out","box"],foc:0,
 one:"The compressor has two windings side by side. Contactor 1M puts the first one on the line, and one second later 2M adds the second. So the line never sees the full starting amps.",
 tell:B=>noCtl(B)+(B.key("o1").st.trip||B.key("o2").st.trip?"An overload relay has <b>tripped</b>. ":B.key("lc").st.in===false?"The low pressure control is <b>open</b>. ":B.key("hp").st.open?"The high pressure switch is <b>open</b>. ":"")+inTxt(B,"c1")+inTxt(B,"c2")+motTxt(B,"co",[0,1,2].map(i=>legA(B,"o1")[i]+legA(B,"o2")[i]),"The compressor"),
 reads:B=>[["First winding",amps3(legA(B,"o1"))],["Second winding",amps3(legA(B,"o2"))],coilV(B,"c1","Coil 1M"),coilV(B,"c2","Coil 2M"),["Suction",psg(B.env.ps)],["Head",psg(B.env.pd)]],
 path:SYS.pws.path0||[],tries:[["Start it from rest","1M pulls in: 134 A through the first winding. One second later 2M adds the second winding, and the compressor is up to speed.",B=>restB(B),.1],
  ["The second contactor never pulls in","One winding has to do all the work. It carries far more than its share, and its overload relay trips.",B=>restB(B,b=>{b.key("c2").st.coil="open"}),1],
  ["Lose all the refrigerant","Suction falls until the low pressure control opens. The coil circuit is dead, both contactors drop out.",B=>{B.env.lost=true},1],
  ["Let the condenser get too hot","Head pressure climbs to 395 psig and the high pressure switch opens.",B=>{B.env.Tout=128},10]]});

Object.assign(SYS.rtu,{sp:10,pre:300,pr:["pm.L1","pm.L2"],sl:["out","room"],foc:0,
 one:"The compressor and the blower are 3-phase, the condenser fan takes two of the legs. A phase monitor looks at all three and cuts the 24 V when one is missing or two are swapped.",
 tell:B=>{const c=B.key("co").st,p=B.key("pm").st,a=[1,2,3].map(n=>B.wiresAt(B.key("co"),"T"+n).reduce((s,w)=>s+B.amps(w),0));return (p.live&&!p.on?p.f?`The phase monitor is <b>open</b>: ${PMF[p.f]}. `:"The phase monitor waits before it closes. ":"")+(c.ol?"The compressor's own protector is <b>open</b>. ":"")+motTxt(B,"co",a,"The compressor")+motTxt(B,"mb",legA(B),"The blower")},
 reads:B=>[["Compressor",amps3([1,2,3].map(n=>B.wiresAt(B.key("co"),"T"+n).reduce((s,w)=>s+B.amps(w),0)))],["Blower",amps3(legA(B))],["Suction",psg(B.env.ps)],["Head",psg(B.env.pd)],["24 V side",vlt(B.v(B.key("x"),"R","C"))],["Room",fdeg(B.env.room)]],
 path:SYS.rtu.path0||[],tries:[["Swap two legs outside","Somebody worked on the service and two legs came back swapped. The phase monitor opens within a second or so, and nothing in the unit starts.",B=>{B.key("pa").st.rev=true},1],
  ["Swap two wires at the compressor","The monitor sees good power: the mistake comes after it. The scroll turns backward. It rattles, suction and head stay close together, and it draws little. Its protector opens after some minutes.",B=>{swap3(B,"cc.T1 co.T1","cc.T3 co.T3")},10],
  ["Swap two wires at the blower","The wheel turns backward and still moves about a third of the air. The coil gets too little heat, so suction falls.",B=>{swap3(B,"ol.T1 mb.T1","ol.T3 mb.T3")},10],
  ["Lose leg L2 at the pole","The running motors feed volts back into the dead leg. The monitor still sees that it is wrong and opens.",B=>{B.key("pa").st.l2=0},1],
  ["Stop the condenser fan","It only takes two legs and has its own capacitor. Without it the head pressure climbs until the high pressure switch opens.",B=>{B.key("fa").st.stuck=true},10]]});

Object.assign(SYS.heat,{sp:1,pre:120,pr:["cc.T1","cc.T2"],sl:["air"],foc:0,
 one:"Three elements in delta make 15 kW. They may only get power while air moves: the airflow switch and two limits sit in the coil's circuit.",
 tell:B=>noCtl(B)+(B.key("af").st.in?"":"The airflow switch is <b>open</b>. ")+(B.key("he").st.man?"The manual limit has <b>opened</b>. ":B.key("he").st.lim?"The automatic limit is <b>open</b>. ":"")+inTxt(B,"cc")+`The heater makes <b>${(B.key("he").st.q||0).toFixed(1)} kW</b>. `,
 reads:B=>[coilV(B,"cc"),...["L1","L2","L3"].map(t=>["Leg "+t,amp(B.wiresAt(B.key("he"),t).reduce((s,w)=>s+B.amps(w),0))]),["Air flow",Math.round(B.env.air*100)+" %"],["Behind the heater",fdeg(B.env.duct)]],
 path:SYS.heat.path0||[],tries:[["Cut the air to a third","The airflow switch opens before the elements can get too hot. The contactor drops out.",B=>{B.env.air=.33},1],
  ["Do the same with a stuck airflow switch","Now the elements glow in still air. At 150°F the automatic limit opens. If the duct went on heating up, the manual limit would open at 200°F and stay open until somebody pushes its button.",B=>{B.key("af").st.stuck=true;B.env.air=.1},1],
  ["Burn out one element","Two legs drop to 58 %, the third one keeps its amps. The heater makes two thirds of its heat.",B=>{B.key("he").st.wo=2},1],
  ["End the call for heat","The contactor drops out and the elements go cold.",B=>{B.key("ba").st.in=false},1]]});

Object.assign(SYS.jog,{sp:1,pre:1,pr:["cc.A1","cc.A2"],sl:[],foc:0,
 one:"In Run this is a plain start and stop circuit. In Jog the switch opens the way through contact 13-14, so the fan runs only as long as somebody holds START.",
 tell:B=>noCtl(B)+(B.key("ol").st.trip?"The overload relay has <b>tripped</b>. ":"")+`The switch is in <b>${B.key("se").st.at==="run"?"Run":"Jog"}</b>. `+inTxt(B,"cc")+motTxt(B,"mo",legA(B),"The fan"),
 reads:B=>[ctlV(B),coilV(B,"cc"),...legs3(B,"ol"),["Speed",Math.round(Math.abs(B.key("mo").st.w||0)*1800)+" rpm"]],
 path:SYS.jog.path0||[],tries:[["Start it in Run","The contactor pulls in and seals itself in through the closed switch.",B=>tap3(B,"st","start"),1],
  ["Bump it in Jog","One short push, and the fan coasts. Watch the arrow on its housing: that is how you check which way it turns before you put the belt under load.",B=>{B.key("se").st.at="jog";B.changed();tap3(B,"st","start")},1],
  ["Bump it with two leads swapped","It turns against the arrow. Swap any two of the three leads, and it turns the right way.",B=>{swap3(B,"ol.T1 mo.T1","ol.T3 mo.T3");B.key("se").st.at="jog";B.changed();tap3(B,"st","start")},1]]});
/* the far ends of two wires change places */
function swap3(B,a,b){const f=s=>mWire(B,...s.split(" ")),x=f(a),y=f(b),e=(w,s)=>{const [k,t]=s.split(" ")[1].split("."),id=B.key(k).id;return w.a.p===id&&w.a.t===t?"a":"b"},ex=e(x,a),ey=e(y,b),q=x[ex];x[ex]=y[ey];y[ey]=q;B.changed()}
/* sliders: [name, unit, from, to, step, get, set] */
const SL={out:["Outdoors","°F",-10,115,1,B=>B.env.Tout,(B,v)=>{B.env.Tout=v}],room:["Room","°F",50,95,1,B=>B.env.room,(B,v)=>{B.env.room=v}],box:["Box","°F",-20,60,1,B=>B.env.box,(B,v)=>{B.env.box=v}],
 mix:["Air before the coil","°F",0,80,1,B=>B.env.mix,(B,v)=>{B.env.mix=v}],air:["Air flow","%",0,100,5,B=>B.env.air*100,(B,v)=>{B.env.air=v/100}],ice:["Ice on the fill","%",0,100,5,B=>B.env.ice*100,(B,v)=>{B.env.ice=v/100}],
 valve:["Pump valve open","%",0,100,5,B=>{const f=B.key("mo").st.f;return f==null?100:(f-.38)/.44*100},(B,v)=>{B.key("mo").st.f=.38+.44*v/100}],l3:["Volts of leg L3","%",85,105,1,B=>(B.key("pa").st.l3??1)*100,(B,v)=>{B.key("pa").st.l3=v/100;B.changed()}]};
