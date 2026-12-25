/* ============ WIRING BOARD: the ready systems ============
 mk(B,parts,wires)  puts parts and wires on a board
  parts: "key type x y label" in one line each, wires: "a.T b.T color" (a and b are keys, a third pair of numbers x,y is a point it runs through)
 SYS[k]: n name, one sentence, f(B) the board, zones, env, tell(B) the line under it, reads(B) the numbers, foc the piece a phone shows first, tries [button, what to watch, what it does] */
const wLine=(B,s)=>{const q=s.trim().split(/\s+/),[a,at]=q[0].split("."),[b,bt]=q[1].split("."),pa=B.key(a),pb=B.key(b);if(!pa||!pb)throw new Error("no part for wire "+s);return B.join(pa,at,pb,bt,q[2]||"bk",q.length>3?q.slice(3).map(v=>v.split(",").map(Number)):undefined)};
function mk(B,parts,wires,st={}){parts.trim().split("\n").forEach(l=>{const m=l.trim().match(/^(\S+) (\S+) (-?\d+) (-?\d+)(?: (.*))?$/);if(!m)throw new Error("bad part line: "+l);const p=B.add(m[2],+m[3],+m[4],m[5],st[m[1]]);p.k=m[1]});wires.trim().split("\n").forEach(l=>{if(l.trim())wLine(B,l)});return B}

const SYS={
cond:{n:"Air conditioner",h:"Air conditioner, outdoor unit",
 env:{},zones:[{x:230,y:20,w:330,h:210,t:"Air handler, indoors",k:"in"},{x:230,y:260,w:750,h:430,t:"Outdoor unit"}],
 f:B=>mk(B,`pa panel2 10 40 Panel
di disc 30 290 Disconnect
x xfmr 270 70 Transformer
fu fuse 440 130 Fuse
ts tstat 660 40 Thermostat
hp hps 270 320 High pressure switch
lp lps 440 320 Low pressure switch
cc cont 270 450 Contactor
ca cap 520 470 Run capacitor
fa cfan 790 280 Condenser fan
co comp 800 490 Compressor`,
`pa.L1 di.L1 bk
pa.L2 di.L2 rd
di.T1 cc.L1 bk
di.T2 cc.L2 rd
cc.T1 co.C bk
cc.T1 fa.BK bk
cc.T2 ca.C rd
ca.C co.R rd
ca.C fa.WH wh
ca.HERM co.S bl
ca.FAN fa.BN br
pa.L3 x.240 bk
pa.L4 x.COM rd
x.R fu.1 rd
fu.2 ts.R rd
x.C ts.C bl
ts.Y lp.2 ye
lp.1 hp.2 ye
hp.1 cc.A1 ye
cc.A2 x.C bl`)},
ah:{n:"Air handler",h:"Air handler with electric heat",
 env:{Tout:35,room:66},zones:[{x:210,y:20,w:780,h:680,t:"Air handler",k:"in"}],
 f:B=>mk(B,`pa panel 20 40 Panel
ts tstat 20 470 Thermostat
pb pblk 260 230 Power block
x xfmr 240 390 Transformer
fu fuse 400 510 Fuse
fl float 400 600 Float switch
bl blower 480 50 Blower
re relay 500 330 Fan relay
se seq 700 350 Sequencer
s1 strip 790 90 Heat strip 1
s2 strip 790 200 Heat strip 2`,
`pa.L1 pb.1 bk
pa.L2 pb.2 rd
pb.1a x.240 bk
pb.2a x.COM rd
pb.1b re.3 bk
pb.1c se.M1 bk
se.M1 se.M3 bk
se.M2 s1.1 bk
se.M4 s2.1 bk
pb.2b bl.WH rd
pb.2c s2.2 rd
s2.2 s1.2 rd
se.M2 re.2 bl
re.1 bl.BK bk
x.R fu.1 rd
fu.2 fl.2 rd
fl.1 ts.R rd
x.C ts.C bl
ts.G re.A gn
re.B x.C bl
ts.W se.H1 wh
se.H2 re.B bl`,{pa:{amps:60},ts:{mode:"heat",sp:70},bl:{v:240}})},
furn:{n:"Gas furnace",h:"Gas furnace with a control board",
 env:{Tout:20,room:66},zones:[{x:180,y:20,w:800,h:660,t:"Furnace",k:"in"}],
 f:B=>mk(B,`pa panel1 20 30 Breaker
ts tstat 10 440 Thermostat
dr door 210 70 Door switch
x xfmr1 210 260 Transformer
bl blower 400 40 Blower
in inducer 640 70 Inducer
hs hsi 830 110 Igniter
bd ifc 390 280 Control board
li limit 420 550 Limit
ro roll 560 550 Rollout switch
ps psw 700 520 Pressure switch
gv gasv 830 370 Gas valve
bu burner 810 550 Burners`,
`pa.H dr.1 bk
dr.2 bd.L1 bk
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
bd.R ts.R rd
bd.C ts.C bl
bd.W ts.W wh
bd.G ts.G gn
bd.LS li.1 or
li.2 ro.1 or
ro.2 ps.1 or
ps.2 bd.PS or
bd.MV gv.1 ye
bd.MC gv.2 bl`,{ts:{mode:"heat",sp:70},bl:{v:120}})},
hp:{n:"Heat pump",h:"Heat pump, outdoor unit",
 env:{Tout:34,room:67,frost:.5,pd:120,ps:110},zones:[{x:20,y:430,w:300,h:300,t:"Indoors",k:"in"},{x:340,y:20,w:680,h:710,t:"Outdoor unit"}],
 f:B=>mk(B,`pa panel2 20 30 Panel
di disc 220 60 Disconnect
x xfmr 40 480 Transformer
sq seq 190 500 Strip heat
ts tstathp 20 250 Thermostat
cc cont 370 60 Contactor
ca cap 610 80 Run capacitor
fa cfan 840 50 Condenser fan
co comp 850 230 Compressor
bd dfb 370 300 Defrost board
hp hps 660 320 High pressure switch
lp lps 660 430 Loss of charge switch
rv rv 610 590 Reversing valve
df dft 860 600 Coil thermostat`,
`pa.L1 di.L1 bk
pa.L2 di.L2 rd
di.T1 cc.L1 bk
di.T2 cc.L2 rd
cc.T1 co.C bk
cc.T1 bd.DF1 bk
bd.DF2 fa.BK bk
cc.T2 ca.C rd
ca.C co.R rd
ca.C fa.WH wh
ca.HERM co.S bl
ca.FAN fa.BN br
pa.L3 x.240 bk
pa.L4 x.COM rd
x.R ts.R rd
x.C ts.C bl
ts.R bd.R rd
ts.C bd.C bl
ts.Y bd.Y ye
ts.O bd.O or
ts.W2 bd.W2 wh
ts.W2 sq.H1 wh
sq.H2 x.C bl
bd.CC hp.1 ye
hp.2 lp.2 ye
lp.1 cc.A2 ye
cc.A1 bd.C bl
bd.RV rv.1 or
rv.2 bd.C bl
bd.T1 df.1 bk
bd.T2 df.2 bk`,{ts:{mode:"heat",sp:70},lp:{lo:23,hi:55}})},
cool:{n:"Walk-in cooler",h:"Walk-in cooler with pump-down",
 env:{kind:"box",Tout:90,box:41,ps:30,pd:240,coil:30},zones:[{x:230,y:20,w:750,h:250,t:"Walk-in box",k:"cold"},{x:230,y:300,w:750,h:400,t:"Condensing unit"}],
 f:B=>mk(B,`pa panel 20 40 Panel
di disc 40 330 Disconnect
pb pblk 260 80 Junction box
bt boxstat 500 60 Box thermostat
so sol 660 130 Liquid solenoid
ef efan 820 60 Evaporator fan
lc lpc 260 340 Low pressure control
hp hps 420 380 High pressure switch
cc cont 280 520 Contactor
ca cap 540 500 Run capacitor
fa cfan 800 320 Condenser fan
co comp 810 510 Compressor`,
`pa.L1 di.L1 bk
pa.L2 di.L2 rd
pa.L1 pb.1 bk
pa.L2 pb.2 rd
di.T1 cc.L1 bk
di.T2 cc.L2 rd
di.T1 lc.1 bk
lc.2 hp.1 bl
hp.2 cc.A2 bl
cc.A1 di.T2 rd
cc.T1 co.C bk
cc.T1 fa.BK bk
cc.T2 ca.C rd
ca.C co.R rd
ca.C fa.WH wh
ca.HERM co.S bl
ca.FAN fa.BN br
pb.1a bt.1 bk
bt.2 so.1 pu
so.2 pb.2a rd
pb.1b ef.1 bk
ef.2 pb.2b rd`,{cc:{v:240},so:{v:240},ef:{v:240},bt:{sp:36,dif:4},co:{scroll:true}})},
frz:{n:"Freezer defrost",h:"Walk-in freezer with a defrost clock",
 env:{kind:"box",unit:true,Tout:75,box:-2,coil:-15,ps:15,pd:200,frost:.6,min:595},zones:[{x:400,y:20,w:580,h:560,t:"Freezer box",k:"cold"}],
 f:B=>mk(B,`pa panel 20 40 Panel
ck clock 160 330 Defrost clock
bt boxstat 430 60 Box thermostat
so sol 610 70 Liquid solenoid
ef efan 790 60 Evaporator fan
dt dtfd 640 290 DTFD switch
dh dheat 700 470 Defrost heater`,
`pa.L1 ck.1 bk
pa.L2 ck.N rd
ck.4 bt.1 bk
ck.4 ef.1 bk
bt.2 so.1 pu
so.2 ck.N rd
ef.2 dt.F bl
dt.C ck.N rd
dt.T ck.X br
ck.3 dh.1 or
dh.2 dt.C rd`,{pa:{amps:20},so:{v:240},ef:{v:240},bt:{sp:-10,dif:4,in:true}})},
hard:{n:"Hard start kit",h:"Compressor with a start capacitor and a potential relay",
 env:{hold:77},zones:[{x:230,y:20,w:750,h:560,t:"Condensing unit"}],
 f:B=>mk(B,`pa panel 20 40 Panel
di disc 40 300 Disconnect
x xfmr 260 60 Transformer
sw toggle 440 110 Cooling call
cc cont 270 300 Contactor
rc cap1 480 330 Run capacitor
pr potrel 590 90 Potential relay
sc scap 730 90 Start capacitor
co comp 790 330 Compressor`,
`pa.L1 di.L1 bk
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
rc.2 co.S bl
co.C pr.5 bk
pr.2 co.S bl
pr.1 sc.1 or
sc.2 co.R rd`)},
boil:{n:"Boiler, two zones",h:"Hot water boiler with two zone valves",
 env:{Tout:20,boil:150,zones:[66,71]},zones:[{x:180,y:20,w:470,h:300,t:"At the boiler",k:"in"},{x:180,y:360,w:800,h:330,t:"Zone piping",k:"in"}],
 f:B=>mk(B,`pa panel1 20 30 Breaker
sw toggle 210 80 Emergency switch
aq aqua 350 100 Boiler control
pu pump 700 60 Circulator
gv gasv 860 190 Gas valve
bu burner 690 230 Burners
x xfmr1 210 400 Transformer
z1 zv 420 470 Zone valve 1
z2 zv 620 470 Zone valve 2
t1 tstat 20 550 Thermostat 1
t2 tstat 800 560 Thermostat 2`,
`pa.H sw.1 bk
sw.2 aq.L1 bk
pa.N aq.L2 wh
aq.C1 pu.1 bk
aq.C2 pu.2 wh
aq.B1 gv.1 ye
aq.B2 gv.2 bl
sw.2 x.H bk
pa.N x.N wh
x.R t1.R rd
x.C t1.C bl
x.R t2.R rd
x.C t2.C bl
t1.W z1.Y1 wh
z1.Y2 x.C bl
t2.W z2.Y1 wh
z2.Y2 z1.Y2 bl
aq.T1 z1.R1 rd
z1.R1 z2.R1 rd
aq.T2 z1.R2 or
z1.R2 z2.R2 or`,{t1:{mode:"heat",sp:70,zone:0},t2:{mode:"heat",sp:70,zone:1}})},
seal:{n:"Start-stop",h:"Start and stop buttons with a seal-in contact",
 env:{},zones:[{x:180,y:20,w:560,h:440,t:"Control panel",k:"in"}],
 f:B=>mk(B,`pa panel1 20 30 Breaker
x xfmr1 210 70 Transformer
sp stop 380 80 Stop
st start 540 80 Start
re relay 400 250 Relay
la lamp 600 340 Running light
fa efan 800 120 Exhaust fan`,
`pa.H x.H bk
pa.N x.N wh
x.R sp.1 rd
sp.2 st.3 rd
sp.2 re.1 rd
re.3 st.4 ye
st.4 re.A ye
re.B x.C bl
re.A la.1 ye
la.2 re.B bl
pa.H re.4 bk
re.6 fa.1 bk
fa.2 pa.N wh`,{la:{v:24},fa:{v:120}})}
};
/* a fresh board of a system */
function loadSys(B,y){B.clear();y.f(B);B.zones=(y.zones||[]).map(z=>({...z}));B.env=newEnv(y.env);B.world=machine;return B}
