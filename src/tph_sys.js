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
cb.A2 x.C bl`,{pa:{amps:40,v:208},cc:{v:24},cb:{v:24},ol:{dial:5.8,cls:10},mb:{hp:2,v:200,dr:"fan",top:true},pm:{nv:208,dm:.5},ts:{sp:74}})},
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
};
