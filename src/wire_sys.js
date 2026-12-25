/* ============ WIRING BOARD: the ready systems ============
 mk(B,parts,wires)  puts parts and wires on a board
  parts: "key type x y label" in one line each, wires: "a.T b.T color" (a and b are keys, a third pair of numbers x,y is a point it runs through)
 SYS[k]: n name (b shorter, for the service calls), one sentence, f(B) the board, zones, env, tell(B) the line under it, reads(B) the numbers, foc the piece a phone shows first, tries [button, what to watch, what it does] */
const wLine=(B,s)=>{const q=s.trim().split(/\s+/),[a,at]=q[0].split("."),[b,bt]=q[1].split("."),pa=B.key(a),pb=B.key(b);if(!pa||!pb)throw new Error("no part for wire "+s);return B.join(pa,at,pb,bt,q[2]||"bk",q.length>3?q.slice(3).map(v=>v.split(",").map(Number)):undefined)};
function mk(B,parts,wires,st={}){parts.trim().split("\n").forEach(l=>{const m=l.trim().match(/^(\S+) (\S+) (-?\d+) (-?\d+)(?: (.*))?$/);if(!m)throw new Error("bad part line: "+l);const o={...st[m[1]]},{sy,lab}=o;delete o.sy;delete o.lab;const p=B.add(m[2],+m[3],+m[4],m[5],o);p.k=m[1];if(sy)p.sy=sy;if(lab)p.lab=lab});wires.trim().split("\n").forEach(l=>{if(l.trim())wLine(B,l)});return B}

const SYS={
cond:{n:"Air conditioner",h:"Air conditioner, outdoor unit",
 env:{},zones:[{x:230,y:20,w:330,h:210,t:"Air handler, indoors",k:"in"},{x:230,y:260,w:750,h:430,t:"Outdoor unit"}],
 f:B=>mk(B,`pa panel2 10 40 Panel
di disc 30 290 Disconnect
x xfmr 270 70 Transformer
fu fuse 440 130 Fuse
ts tstat 660 40 Thermostat
hp hps 270 320 High pressure switch
lp lps 460 320 Low pressure switch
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
cc.A2 x.C bl`,{cc:{lab:[139,46,"start"]}})},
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
bd.MC gv.2 bl`,{x:{lab:[60,-14]},ts:{mode:"heat",sp:70},bl:{v:120}})},
hp:{n:"Heat pump",h:"Heat pump, outdoor unit",
 env:{Tout:34,room:67,frost:.5,pd:120,ps:110},zones:[{x:10,y:230,w:310,h:550,t:"Indoors",k:"in"},{x:340,y:20,w:680,h:760,t:"Outdoor unit"}],
 f:B=>mk(B,`pa panel2 20 30 Panel
di disc 220 60 Disconnect
x xfmr 160 260 Transformer
sq seq 40 410 Strip heat
ts tstathp 80 570 Thermostat
cc cont 370 60 Contactor
ca cap 610 80 Run capacitor
fa cfan 840 50 Condenser fan
co comp 850 230 Compressor
bd dfb 370 300 Defrost board
hp hps 690 330 High pressure switch
lp lps 690 440 Loss of charge switch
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
cool:{n:"Walk-in cooler",b:"Walk-in",h:"Walk-in cooler with pump-down",
 env:{kind:"box",Tout:90,box:41,ps:30,pd:240,coil:30},zones:[{x:230,y:20,w:750,h:250,t:"Walk-in box",k:"cold"},{x:230,y:300,w:750,h:420,t:"Condensing unit"}],
 f:B=>mk(B,`pa panel 20 40 Panel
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
co comp 810 520 Compressor`,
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
ef.2 pb.2b rd`,{cc:{v:240,lab:[139,46,"start"]},so:{v:240},ef:{v:240},bt:{sp:36,dif:4},co:{scroll:true},hp:{hi:425,re:325}})},
frz:{n:"Freezer defrost",b:"Freezer",h:"Walk-in freezer with a defrost clock",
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
hard:{n:"Hard start kit",b:"Hard start",h:"Compressor with a start capacitor and a potential relay",
 env:{hold:77},zones:[{x:230,y:0,w:750,h:560,t:"Condensing unit"}],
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
sc.2 co.R rd`,{cc:{lab:[137,130,"start"]}})},
boil:{n:"Boiler, two zones",b:"Boiler",h:"Hot water boiler with two zone valves",
 env:{Tout:20,boil:150,zones:[66,71]},zones:[{x:170,y:20,w:820,h:320,t:"At the boiler",k:"in"},{x:170,y:370,w:600,h:290,t:"Zone piping",k:"in"}],
 f:B=>mk(B,`pa panel1 20 30 Breaker
sw toggle 200 90 Emergency switch
aq aqua 340 110 Boiler control
pu pump 680 80 Circulator
gv gasv 840 200 Gas valve
bu burner 650 240 Burners
x xfmr1 300 400 Transformer
z1 zv 470 470 Zone valve 1
z2 zv 620 470 Zone valve 2
t1 tstat 10 480 Thermostat 1
t2 tstat 800 480 Thermostat 2`,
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
fa.2 pa.N wh`,{la:{v:24},re:{sy:"CR"},fa:{v:120,sy:"EXH FAN"},x:{lab:[60,-14]}})}
};
/* a fresh board of a system */
function loadSys(B,y){B.clear();y.f(B);B.zones=(y.zones||[]).map(z=>({...z}));B.env=newEnv(y.env);B.world=machine;return B}

/* ---------- what the page says about each system ----------
 one   the idea in a sentence or two
 tell  the line under the board: what is going on right now
 reads up to six numbers that count here
 path  [name, where the current goes, its wires "a.T b.T, …"] lights these wires up
 tries [button, what to watch, what it does to the board, how fast time runs]
 pr    the two points the meter is on when you get there
 spots [name, x, y, w, h] pieces of the board to look at on a small screen, foc: the one a phone shows first
 sl    sliders, sp: how fast time runs at the start, pre: seconds it has been running when you get there */
const A1=(B,k,e)=>{const p=B.key(k);return p?B.iOf(p,e):0},amp=x=>(x<.05?"0":x<10?x.toFixed(1):Math.round(x*10)/10)+" A",vlt=x=>(x<.5?"0":x<30?x.toFixed(1):Math.round(x))+" V",psg=x=>Math.round(x)+" psig",fdeg=x=>(Math.round(x)<0?"−":"")+Math.abs(Math.round(x))+"°F";
const pw=(B,k)=>{const p=B.key(k);return Math.abs(p.st.w||0)>.45};
/* what a compressor or a motor with an overload draws, both windings together */
const amps2=(B,k)=>{const p=B.key(k),e=p&&B.el(p,"m");return e?cx.abs(cx.add(e.I,e.I2||[0,0])):0};
const compTxt=(B,k="co")=>{const s=B.key(k).st;return s.hum?`The compressor <b>hums at ${amp(amps2(B,k))}</b> and doesn't turn. `:Math.abs(s.w)>.5?amps2(B,k)<.5?"The compressor is stopping. ":`The compressor runs at <b>${amp(amps2(B,k))}</b>. `:s.ol?"The compressor is hot and its <b>overload is open</b>. ":"The compressor is off. "};
const minTxt=m=>{const h=Math.floor(m/60)%24,q=Math.floor(m%60);return `${h%12||12}:${String(q).padStart(2,"0")} ${h<12?"AM":"PM"}`};
const press2=(B,k,on,t=.6)=>{const p=B.key(k);p.st.in=on;B.changed();B.after(t,C=>{C.key(k).st.in=!on;C.changed()})};
/* power off and on again, so that everything has to start from rest */
const restB=(B,f)=>{const p=B.parts.find(q=>/^panel/.test(q.type));p.st.on=false;if(p.type==="panel2")p.st.on2=false;B.tick(.3);B.parts.forEach(q=>{if(q.st.w)q.st.w=0});if(f)f(B);p.st.on=true;if(p.type==="panel2")p.st.on2=true;B.changed()};

Object.assign(SYS.cond,{sp:1,pre:240,job:3,pr:["cc.A1","cc.A2"],
 one:"A 24 V circuit decides, a 240 V circuit does the work. They meet in the contactor: its coil belongs to the first, its contacts to the second.",
 tell:B=>{const s=B.key("cc").st,t=B.key("ts").st;return `${t.y?"The thermostat calls for cooling. ":"No call for cooling. "}The contactor is <b>${s.in?"pulled in":"out"}</b>. ${compTxt(B)}${pw(B,"fa")?"The fan turns.":B.key("fa").st.hum?"The fan hums.":"The fan stands still."}`},
 reads:B=>[["Contactor coil",vlt(B.v(B.key("cc"),"A1","A2"))],["Compressor",amp(amps2(B,"co"))],["Fan",amp(amps2(B,"fa"))],["Suction",psg(B.env.ps)],["Head",psg(B.env.pd)],["Room",fdeg(B.env.room)]],
 path:[["24 V control","From R through the fuse, the thermostat, the low and the high pressure switch to the contactor's coil, and back to C. Any of them open, and the contactor drops out.","x.R fu.1,fu.2 ts.R,ts.Y lp.2,lp.1 hp.2,hp.1 cc.A1,cc.A2 x.C"],
  ["Line power","240 V waits at L1 and L2 of the contactor all the time, also when nothing runs. Only the disconnect or the breaker takes it away.","pa.L1 di.L1,pa.L2 di.L2,di.T1 cc.L1,di.T2 cc.L2"],
  ["Compressor","C gets one leg from T1. R gets the other leg straight from T2, and S gets it through the HERM side of the capacitor.","cc.T1 co.C,cc.T2 ca.C,ca.C co.R,ca.HERM co.S"],
  ["Condenser fan","Black gets the leg from T1, white the other one. Brown gets it through the FAN side of the same capacitor.","cc.T1 fa.BK,cc.T2 ca.C,ca.C fa.WH,ca.FAN fa.BN"]],
 tries:[["Turn the thermostat up to 80°F","R and Y come apart, the coil loses its 24 V and the contactor drops out. Both motors stop, but L1 and L2 stay live. Put the meter there and see.",B=>{B.key("ts").st.sp=80},1],
  ["Fail the compressor's side of the capacitor","The start winding gets no current. The compressor only hums at more than 100 A until its overload opens. The fan has its own side of the capacitor and keeps turning.",B=>restB(B,b=>{b.key("ca").st.kh=0;b.env.ps=b.env.pd=236}),1],
  ["Stop the condenser fan","The heat has nowhere to go. Head pressure climbs until the high pressure switch opens at 610 psig, and the contactor drops out. At 420 psig the switch closes again, but against that pressure the compressor can't get going: it hums until its overload opens.",B=>{B.key("fa").st.stuck=true},10],
  ["Lose all the refrigerant","Suction falls below 50 psig and the low pressure switch opens. The thermostat still calls, but the 24 V ends at that switch.",B=>{B.env.lost=true},10],
  ["Short the contactor's coil","A shorted coil pulls far more than 3 A through the 24 V circuit. The fuse blows and saves the transformer.",B=>{B.key("cc").st.coil="short"},1]],
 spots:[["24 V side",240,10,600,240],["Contactor",240,290,360,340],["Motors",500,270,480,420]],foc:1,sl:["out","room"]});

Object.assign(SYS.ah,{sp:10,pre:200,job:6,pr:["s1.1","s1.2"],
 one:"Two heat strips come on one after the other. The blower has to run whenever a strip is hot, so the relay's resting contact feeds it from the strip circuit.",
 tell:B=>{const t=B.key("ts").st,a=B.key("s1").st,b=B.key("s2").st,n=(a.on?1:0)+(b.on?1:0);return `${B.key("fl").st.wet?"The drain pan is full and the float switch is <b>open</b>. ":t.wh?"The thermostat calls for heat. ":"No call for heat. "}${n?`<b>${n===2?"Both strips are":"One strip is"} on</b>. `:"The strips are off. "}${a.lim||b.lim?"A strip got too hot and its <b>limit is open</b>. ":""}${pw(B,"bl")?`The blower runs, fed ${B.key("re").st.in?"through the fan relay":"by the strip circuit"}.`:"The blower stands still."}`},
 reads:B=>[["Heat strip 1",amp(A1(B,"s1","h"))],["Heat strip 2",amp(A1(B,"s2","h"))],["Blower",amp(A1(B,"bl","ol"))],["Fan relay coil",vlt(B.v(B.key("re"),"A","B"))],["Sequencer heater",vlt(B.v(B.key("se"),"H1","H2"))],["Room",fdeg(B.env.room)]],
 path:[["24 V control","R runs through the fuse and the float switch to the thermostat. G feeds the fan relay's coil, W the little heater inside the sequencer.","x.R fu.1,fu.2 fl.2,fl.1 ts.R,x.C ts.C,ts.G re.A,re.B x.C,ts.W se.H1,se.H2 re.B"],
  ["Heat strips","L1 goes through the sequencer to each strip, L2 straight to the other end. Inside each strip sit a limit and a fusible link.","pb.1c se.M1,se.M1 se.M3,se.M2 s1.1,se.M4 s2.1,pb.2c s2.2,s2.2 s1.2"],
  ["Blower while it heats","The load side of the first strip contact feeds terminal 2 of the relay. With the relay at rest 2 is joined to 1, so the blower comes on with the strip.","se.M2 re.2,re.1 bl.BK,pb.2b bl.WH"],
  ["Blower by itself","With 24 V on its coil the relay leaves 2 and joins 1 to 3. The blower now runs straight from L1, and no strip gets power through it.","pb.1b re.3,re.1 bl.BK,pb.2b bl.WH"]],
 tries:[["End the call for heat","The sequencer's heater goes cold. Its two contacts open one after the other, and the blower keeps running until the last strip is off.",B=>{B.key("ts").st.sp=60},10],
  ["Run only the fan","G pulls the relay in. Contact 1 leaves 2 and goes to 3: the blower runs from L1, and the strips stay off.",B=>{B.key("ts").st.sp=60;B.key("ts").st.fan="on";Object.assign(B.key("se").st,{t:0,a:false,b:false});["s1","s2"].forEach(k=>{B.key(k).st.t=75})},10],
  ["Burn out the blower motor","No air over the strips. They reach 170°F in about half a minute, their limits open, and close again when it has cooled down.",B=>{B.key("bl").st.wo="com"},10],
  ["Let the drain pan fill up","The float switch opens R for everything. Thermostat, relay and sequencer lose their 24 V at once.",B=>{B.key("fl").st.wet=true},10],
  ["Weld the first sequencer contact","The call ends, but strip 1 and the blower stay on. No thermostat can stop a welded contact, only the breaker.",B=>{B.key("se").st.weld=true;B.key("ts").st.sp=60},10]],
 spots:[["Relay and sequencer",470,40,360,440],["Heat strips",660,60,320,420],["24 V side",10,380,560,310]],foc:0,sl:["room"]});

Object.assign(SYS.furn,{sp:10,pre:0,pr:["bd.PS","bd.C"],
 one:"The board runs the heat in order: inducer, pressure switch, igniter, gas, flame, blower. Each step has to prove itself before the next one starts.",
 tell:B=>{const s=B.key("bd").st,q=s.q,m={idle:s.code==="ps closed"?"The thermostat calls, but the <b>pressure switch is closed already</b> with the inducer off. The board doesn't trust it and doesn't start. ":"The board waits for a call. ",draft:s.code==="ps open"?!s.ind?"<b>The pressure switch didn't close.</b> The board lets the inducer rest for 15 s and tries again. ":`${pw(B,"in")?"The inducer runs, but":"The inducer stands still, and"} <b>no 24 V comes back at PS</b>. The board won't open the gas valve. `:s.code==="limit or ps open"?"<b>No 24 V comes back at PS</b>, so the board has shut the gas valve. ":"The inducer starts. The board waits for the pressure switch. ",purge:"The inducer clears out the heat exchanger for 15 s. ",warm:A1(B,"hs","h")>.5?"The igniter heats up. ":"The board waits for the igniter, but <b>it stays dark</b>. ",trial:"<b>Gas on.</b> The board looks for a flame. ",retry:"No flame. The board waits a minute and tries again. ",lock:"Three tries without a flame: the board has <b>locked out</b>. ",heat:"The burners are lit. ",post:"The gas is off. The inducer clears out the rest. "}[q];
   return s.on?m+(pw(B,"bl")?"The blower runs. ":q==="heat"?"The blower comes on 30 s after the flame. ":""):s.blown?"The board is dead: its <b>3 A fuse</b> is blown.":"The board has no power."},
 reads:B=>[["Board",B.key("bd").st.on?{idle:"waiting",draft:"draft",purge:"purge",warm:"igniter",trial:"gas on",retry:"wait",lock:"locked out",heat:"heating",post:"post-purge"}[B.key("bd").st.q]:"dead"],["Igniter",amp(A1(B,"hs","h"))],["Gas valve",vlt(B.v(B.key("gv"),"1","2"))],["Blower",amp(A1(B,"bl","ol"))],["Air at the limit",fdeg(B.env.tx)],["Room",fdeg(B.env.room)]],
 path:[["Safety string","24 V leaves the board at LS and has to come back at PS: through the limit, the rollout switch and the pressure switch. If one is open, the board can't open the gas valve.","bd.LS li.1,li.2 ro.1,ro.2 ps.1,ps.2 bd.PS"],
  ["Thermostat","The board's own 3 A fuse sits between the transformer and R. W is the call for heat.","x.R bd.S1,x.C bd.S2,bd.R ts.R,bd.C ts.C,bd.W ts.W,bd.G ts.G"],
  ["Line power","L1 goes through the door switch to the board, and from there to everything on 120 V. The neutrals meet on the board.","pa.H dr.1,dr.2 bd.L1,pa.N bd.N,bd.XF x.H,x.N bd.N2,bl.WH bd.N3,in.2 bd.N4,hs.1 bd.N5"],
  ["Blower speeds","The board has one relay for the heating speed and one for the cooling speed. Never tie two speeds together: they are taps of the same winding.","bd.HEAT bl.BU,bd.COOL bl.BK,bl.WH bd.N3"]],
 tries:[["Block the flue","The pressure switch never closes, so the board never lights the burners. It lets the inducer run and flashes 3 times.",B=>{restB(B,b=>{b.key("ps").st.block=true})},10],
  ["Crack the igniter","The gas comes on, but nothing lights it. After 7 s the gas goes off again. Three tries, then the board locks out.",B=>{restB(B,b=>{b.key("hs").st.open=true})},10],
  ["Stop the blower motor","The burners light, but no air takes the heat away. At 200°F the limit opens and the board shuts the gas off.",B=>{B.key("bl").st.wo="com"},10],
  ["Take the blower door off","The door switch cuts L1 to the board. Fan, burners and the 24 V all stop at once.",B=>{B.run(100);B.key("dr").st.in=false},1],
  ["Turn the thermostat down","The gas goes off right away. The inducer runs on for 15 s and the blower for 2 minutes, to use the heat that is left.",B=>{B.run(120);B.key("ts").st.sp=60},10]],
 spots:[["Board",380,250,340,260],["Safety string",400,440,580,220],["Motors",390,20,590,260]],foc:0,sl:["room"]});

Object.assign(SYS.hp,{sp:10,pre:300,pr:["rv.1","rv.2"],
 one:"In winter the outdoor coil is the cold one, and it frosts. The board counts the minutes with a cold coil, then turns the heat pump around for a while to melt the ice.",
 tell:B=>{const s=B.key("bd").st,t=B.key("ts").st;return `${B.v(B.key("bd"),"R","C")<17?"The board has <b>no 24 V</b>, so nothing is controlled. ":s.d?`<b>Defrost.</b> The reversing valve has 24 V, the outdoor fan is off and the strips keep the house warm. `:t.y?`${t.mode==="cool"?"Cooling, with the reversing valve energized. ":`Heating. ${B.key("df").st.cold?`The coil is cold: <b>${Math.floor(s.t)} of ${s.int} min</b> until the next defrost. `:""}`}`:"No call. "}${compTxt(B)}${B.key("sq").st.a?"The strips help.":""}`},
 reads:B=>[["Outdoor coil",fdeg(B.env.coil)],["Frost",Math.round(B.env.frost*100)+"%"],["Compressor",amp(amps2(B,"co"))],["Reversing valve",vlt(B.v(B.key("rv"),"1","2"))],["W2 to the strips",vlt(B.v(B.key("sq"),"H1","H2"))],["Room",fdeg(B.env.room)]],
 path:[["Compressor call","Y goes to the board and comes out at CC. It runs through the high pressure and the loss of charge switch to the contactor's coil.","ts.Y bd.Y,bd.CC hp.1,hp.2 lp.2,lp.1 cc.A2,cc.A1 bd.C"],
  ["Reversing valve","O calls for cooling. The board passes it on to the valve, and in a defrost it puts 24 V there by itself.","ts.O bd.O,bd.RV rv.1,rv.2 bd.C"],
  ["Outdoor fan","It gets its leg through the board, between DF1 and DF2, so the board can stop it during a defrost.","cc.T1 bd.DF1,bd.DF2 fa.BK,ca.C fa.WH,ca.FAN fa.BN"],
  ["Strip heat","W2 comes from the thermostat when the heat pump can't keep up, and from the board during a defrost.","ts.W2 bd.W2,ts.W2 sq.H1,sq.H2 x.C"],
  ["Coil thermostat","Closed means the coil is cold. Without it the board never starts a defrost.","bd.T1 df.1,bd.T2 df.2"]],
 tries:[["Short the test pins","The board skips the wait. The valve gets 24 V, the fan stops and W2 comes on. When the coil thermostat opens at about 60°F, it all goes back.",B=>{B.key("df").st.cold=true;const s=B.key("bd").st;s.d=true;s.t=0;B.env.frost=Math.max(.5,B.env.frost);B.env.coil=Math.min(B.env.coil,24)},10],
  ["Wait for a defrost","Watch the minutes. After 60 with a cold coil the board starts a defrost, whether there is much ice or little.",B=>{B.key("bd").st.t=45},60],
  ["Fail the coil thermostat open","The board never hears that the coil is cold, so it never defrosts. The ice grows until the coil gets no air.",B=>{B.key("df").st.fail=true;B.env.frost=.7},60],
  ["Lose the refrigerant","The loss of charge switch opens at 23 psig and the compressor stops. The strips have to heat the house by themselves.",B=>{B.env.lost=true;B.env.room=66},10],
  ["Switch it to cooling","The thermostat puts 24 V on O. The reversing valve moves, and the indoor coil becomes the cold one.",B=>{B.env.room=78;B.env.Tout=85;B.env.frost=0;Object.assign(B.key("ts").st,{mode:"cool",sp:72});B.key("bd").st.t=0},10]],
 spots:[["Defrost board",330,230,480,300],["Contactor and motors",340,20,700,440],["Indoors",10,230,330,560]],foc:0,sl:["out","room"]});

Object.assign(SYS.cool,{sp:10,pre:600,job:9,pr:["so.1","so.2"],
 one:"The box thermostat never talks to the compressor. It only opens and closes a valve in the liquid line. The compressor pumps the low side down, and the low pressure control stops it.",
 tell:B=>{const t=B.key("bt").st,l=B.key("lc").st;return `The box is at <b>${fdeg(B.env.box)}</b>. ${B.key("so").st.on?"The solenoid valve is open and liquid flows. ":"The solenoid valve is shut. "}${compTxt(B)}${!l.in?`Suction is ${psg(B.env.ps)}, and the low pressure control waits for ${l.cin}.`:!B.key("so").st.on&&pw(B,"co")?`It pumps the low side down: ${psg(B.env.ps)}, and the control opens at ${l.cout}.`:""}`},
 reads:B=>[["Box",fdeg(B.env.box)],["Suction",psg(B.env.ps)],["Head",psg(B.env.pd)],["Solenoid coil",vlt(B.v(B.key("so"),"1","2"))],["Contactor coil",vlt(B.v(B.key("cc"),"A1","A2"))],["Compressor",amp(amps2(B,"co"))]],
 path:[["Box thermostat and valve","This is all the thermostat does: L1 through its contact to the solenoid valve, and back to L2.","pb.1a bt.1,bt.2 so.1,so.2 pb.2a"],
  ["Evaporator fan","It runs all the time, straight from the junction box.","pb.1b ef.1,ef.2 pb.2b"],
  ["Contactor coil","From L1 through the low pressure control and the high pressure switch to a 240 V coil. No wire comes from the box.","di.T1 lc.1,lc.2 hp.1,hp.2 cc.A2,cc.A1 di.T2"],
  ["Compressor and fan","The same as in any condensing unit: contactor, dual run capacitor, two motors.","cc.T1 co.C,cc.T1 fa.BK,cc.T2 ca.C,ca.C co.R,ca.HERM co.S,ca.C fa.WH,ca.FAN fa.BN"]],
 tries:[["Let the box reach its setting","The thermostat opens and the valve shuts. The compressor empties the low side, and at 3 psig its control opens. Everything stops with the refrigerant parked in the receiver.",B=>{B.env.box=36.1;B.key("bt").st.in=true},10],
  ["Leave the door open","The box warms to 40°F, the thermostat closes and the valve opens. Suction rises, and at 20 psig the low pressure control starts the compressor.",B=>{restB(B,b=>{b.env.box=39.97;b.key("bt").st.in=false;b.key("lc").st.in=false;b.env.ps=8})},10],
  ["Burn out the solenoid's coil","The valve stays shut although the thermostat calls. The box gets warm, the compressor is off, and nothing is wrong with it.",B=>{B.key("so").st.open=true},10],
  ["Stop the evaporator fan","Hardly any heat reaches the coil. Suction falls until the low pressure control opens, pressure comes back, and so on: it short-cycles.",B=>{B.key("ef").st.open=true},10]],
 spots:[["In the box",230,20,750,260],["Condensing unit",230,290,500,430],["Motors",520,310,460,410]],foc:1,sl:["box","out"]});

Object.assign(SYS.frz,{sp:60,pre:120,job:11,pr:["ck.3","ck.N"],
 one:"Four times a day the clock stops the cooling and turns on a heater. A switch on the coil ends the defrost and keeps the fan off until the coil is cold again.",
 tell:B=>{const s=B.key("ck").st,d=B.key("dt").st,b=B.key("bt").st;if(B.v(B.key("ck"),"1","N")<150)return "The clock has <b>no power</b>: no time passes and nothing runs.";return `It's <b>${minTxt(B.env.min)}</b>. ${s.d?`<b>Defrost</b>, ${Math.floor(s.t)} min so far. The heater ${B.key("dh").st.on?"glows":"stays cold"}. `:`Refrigeration. ${B.key("so").st.on?"The solenoid valve is open. ":B.env.box<=b.sp+b.dif?"The box is cold enough. ":"The box is too warm, but the solenoid valve is <b>shut</b>. "}`}${d.warm?"The coil is warm: the DTFD switch has turned over. ":""}${pw(B,"ef")?"The fan turns.":s.d?"The fan is off.":B.env.coil>31?"The fan waits for a cold coil.":"The fan stands still."}`},
 reads:B=>[["Clock",minTxt(B.env.min)],["Box",fdeg(B.env.box)],["Coil",fdeg(B.env.coil)],["Frost",Math.round(B.env.frost*100)+"%"],["Defrost heater",amp(A1(B,"dh","h"))],["Fan",amp(A1(B,"ef","m"))]],
 path:[["Refrigeration","Clock contact 2 to 4 feeds the box thermostat with the solenoid valve, and the fan. The fan's other leg runs through C and F of the DTFD switch.","ck.4 bt.1,bt.2 so.1,so.2 ck.N,ck.4 ef.1,ef.2 dt.F,dt.C ck.N"],
  ["Defrost heater","Clock contact 1 to 3 feeds the heater. While 3 is live, 4 is dead: never cooling and heating at the same time.","ck.3 dh.1,dh.2 dt.C,dt.C ck.N"],
  ["End of the defrost","When the coil is warm, the DTFD switch joins C and T. That gives terminal X its second leg, and a small coil in the clock ends the defrost.","dt.T ck.X,dt.C ck.N"]],
 tries:[["Start a defrost","4 goes dead: the valve shuts and the fan stops. 3 goes live and the heater glows. At 55°F the coil's switch ends it, and the fan waits until the coil is down to 30°F.",B=>{const p=B.key("ck");p.st.d=true;p.st.t=0;B.say("The clock started a defrost.")},60],
  ["Fail the DTFD switch","The coil gets warm, but C and T never join. Nobody ends the defrost, and the heater runs until the clock's own limit of 45 min.",B=>{B.key("dt").st.fail=true;const p=B.key("ck");p.st.d=true;p.st.t=0},60],
  ["Burn out the heater","The clock starts a defrost, but nothing melts. The coil never reaches 55°F, so each time the clock has to end it. The ice grows.",B=>{B.key("dh").st.open=true;const p=B.key("ck");p.st.d=true;p.st.t=0;B.env.frost=.8},60],
  ["Stop the clock's motor","The time stands still and no defrost ever comes. First you see thick ice, then a warm box.",B=>{B.key("ck").st.dead=true;B.env.frost=.85},60]],
 spots:[["Clock",140,300,280,300],["Freezer box",400,20,580,560]],foc:0,sl:["box","frost"]});

/* the start capacitor is out of the circuit */
const prOut=r=>r.fail||r.in&&!r.weld;
Object.assign(SYS.hard,{sp:1,pre:60,job:8,pr:["pr.5","pr.2"],
 one:"A big capacitor gives the start winding extra current for a fraction of a second. The potential relay feels the voltage that the winding itself makes and takes the capacitor out.",
 tell:B=>{const r=B.key("pr").st,c=B.key("sc").st;return `${compTxt(B)}${c.burst?"The <b>start capacitor has burst</b>. ":""}${B.v(B.key("pr"),"5","2")>20?`The relay's coil sees <b>${vlt(B.v(B.key("pr"),"5","2"))}</b>. Its contact is <b>${prOut(r)?"open":"closed"}</b>: the start capacitor is ${prOut(r)?"out":"in"}.`:`At rest the relay's contact is ${r.fail?"open, and it should be closed":c.burst?"closed":"closed: the start capacitor is ready for the next start"}.`}`},
 reads:B=>[["Compressor",amp(amps2(B,"co"))],["Start winding",amp((e=>e?cx.abs(e.I2):0)(B.el(B.key("co"),"m")))],["Relay coil 5 to 2",vlt(B.v(B.key("pr"),"5","2"))],["Start capacitor",amp(A1(B,"sc","h"))],["Suction",psg(B.env.ps)],["Head",psg(B.env.pd)]],
 path:[["Run circuit","The usual one: C gets one leg, R the other, S gets it through the run capacitor.","cc.T1 co.C,cc.T2 rc.1,rc.1 co.R,rc.2 co.S"],
  ["Start capacitor","It lies next to the run capacitor, from R to S, but only through the relay's contact 1 to 2.","pr.1 sc.1,sc.2 co.R,pr.2 co.S"],
  ["Relay coil","5 goes to C and 2 to S. So the coil lies across the start winding and feels the voltage it makes as the motor speeds up.","co.C pr.5,pr.2 co.S"]],
 tries:[["Stop it and start it again","Slow motion: the start takes only about a quarter of a second. The current jumps to over 100 A, the winding's own voltage climbs with the speed, and at 295 V the relay takes the start capacitor out.",B=>restB(B),.1],
  ["Start it against high pressure","Head at 380, suction at 80 psig. Without the kit this compressor stalls. With it, it gets going.",B=>restB(B,b=>{b.env.ps=80;b.env.pd=380}),1],
  ["The same with a dead start capacitor","It hums at more than 100 A and trips its overload.",B=>restB(B,b=>{b.env.ps=80;b.env.pd=380;b.key("sc").st.k=0}),1],
  ["Weld the relay's contact","The start capacitor stays in the circuit. It is made for a second or so, and before long it bursts.",B=>restB(B,b=>{b.key("pr").st.weld=true}),1],
  ["Open the relay's coil","An open coil never pulls the contact open. The end is the same: the start capacitor stays in until it bursts.",B=>restB(B,b=>{b.key("pr").st.coil="open"}),1]],
 spots:[["Start kit",460,40,360,420],["Contactor",240,40,320,440],["Compressor",470,300,510,260]],foc:0,sl:[]});

Object.assign(SYS.boil,{sp:10,pre:240,job:10,pr:["aq.T1","aq.T2"],
 one:"A thermostat only opens its own valve. When the valve is open, a switch in it starts the boiler and the pump. So the pump never pushes against a shut valve.",
 tell:B=>{const z=["z1","z2"].map(k=>B.key(k).st),a=B.key("aq").st;return `Zone 1: ${z[0].pos>.9?"valve open":z[0].pos>.05?"valve moving":"valve shut"}, end switch ${z[0].end&&!z[0].endfail?"<b>closed</b>":"open"}. Zone 2: ${z[1].pos>.9?"valve open":z[1].pos>.05?"valve moving":"valve shut"}, end switch ${z[1].end&&!z[1].endfail?"<b>closed</b>":"open"}. ${a.in?`The boiler control is pulled in: ${pw(B,"pu")?"the pump runs":"the pump stands still"}${B.key("gv").st.on?" and the burners are lit.":a.hl?", the burners wait for the water to cool down.":", the burners stay dark."}`:"The boiler and the pump are off."}`},
 reads:B=>[["Boiler water",fdeg(B.env.boil)],["Zone 1",fdeg(B.env.zones[0])],["Zone 2",fdeg(B.env.zones[1])],["Valve 1 motor",vlt(B.v(B.key("z1"),"Y1","Y2"))],["T to T",vlt(B.v(B.key("aq"),"T1","T2"))],["Pump",amp(A1(B,"pu","m"))]],
 path:[["Zone valve motors","The 40 VA transformer feeds both thermostats. Each one sends 24 V to the yellow wires of its own valve.","x.R t1.R,x.R t2.R,t1.W z1.Y1,z1.Y2 x.C,t2.W z2.Y1,z2.Y2 z1.Y2"],
  ["End switches","The red wires lie next to each other across T and T. Either valve can start the boiler. This 24 V comes from inside the boiler control: keep it away from the other transformer.","aq.T1 z1.R1,z1.R1 z2.R1,aq.T2 z1.R2,z1.R2 z2.R2"],
  ["Pump and gas valve","The boiler control's relay has two contacts: one gives 120 V to the pump at C1 and C2, the other 24 V to the gas valve at B1 and B2.","aq.C1 pu.1,aq.C2 pu.2,aq.B1 gv.1,aq.B2 gv.2"],
  ["Line power","The emergency switch feeds the boiler control and the zone transformer.","pa.H sw.1,sw.2 aq.L1,pa.N aq.L2,sw.2 x.H,pa.N x.N"]],
 tries:[["Call for heat in zone 2 too","Valve 2 takes about 15 s to open. The boiler and the pump run already, so nothing else changes.",B=>{B.key("t2").st.sp=76},10],
  ["Fail the end switch of zone 1","The valve is open, but nobody tells the boiler. Zone 1 stays cold until zone 2 calls, and then it gets heat by luck.",B=>{B.key("z1").st.endfail=true},10],
  ["Heat the water to the high limit","At 180°F the control opens B1 and the burners go out. The pump keeps running and takes the heat away.",B=>{B.env.boil=179},10],
  ["Burn out the motor of valve 1","24 V arrive at the yellow wires, but the valve doesn't move. Its end switch stays open.",B=>{B.key("z1").st.open=true},10],
  ["Turn off the emergency switch","It cuts L1 to everything: boiler control, zone transformer, pump.",B=>{B.key("sw").st.in=false},10]],
 spots:[["Boiler control",190,30,420,330],["Zone valves",280,360,500,310],["Thermostats",0,440,400,230]],foc:1,sl:["boil","z1","z2"]});

Object.assign(SYS.seal,{sp:1,pre:1,job:7,pr:["re.1","re.3"],
 one:"You press Start for a moment. The relay then holds itself in through its own contact, until Stop opens the circuit or the power fails.",
 tell:B=>{const s=B.key("re").st;return s.in?`The relay is <b>pulled in</b>${B.key("st").st.in?" and Start is pressed":s.weld===0?"":" and holds itself in through contact 1 to 3"}. ${pw(B,"fa")?"The fan runs.":B.key("fa").st.w>.02?"The fan starts.":"The fan stands still."}`:"The relay is <b>out</b>. Press Start on the board."},
 reads:B=>[["Relay coil",vlt(B.v(B.key("re"),"A","B"))],["Across Start",vlt(B.v(B.key("st"),"3","4"))],["Across Stop",vlt(B.v(B.key("sp"),"1","2"))],["Fan",amp(A1(B,"fa","m"))]],
 path:[["Start","From R through Stop, which is closed at rest, and through Start to the relay's coil, and back to C.","x.R sp.1,sp.2 st.3,st.4 re.A,re.B x.C"],
  ["Holding itself in","Contact 1 to 3 lies next to Start. Once the relay is in, the coil gets its 24 V through its own contact and Start can let go.","x.R sp.1,sp.2 re.1,re.3 st.4,st.4 re.A,re.B x.C"],
  ["The fan","The relay's second contact switches 120 V. The buttons never carry the fan's current.","pa.H re.4,re.6 fa.1,fa.2 pa.N"]],
 tries:[["Press Start","The coil gets 24 V and the relay pulls in. You let go after half a second, and it stays in.",B=>{press2(B,"st",true)},1],
  ["Start it, then press Stop","Stop opens for a moment. The coil loses its 24 V, contact 1 to 3 opens, and it stays off.",B=>{press2(B,"st",true);B.after(2.5,C=>press2(C,"sp",true))},1],
  ["Start it, then lose the power for a second","The power comes back, but the fan doesn't. Nothing starts by itself, and that's the point.",B=>{press2(B,"st",true);B.after(3,C=>{C.key("pa").st.on=false;C.changed()});B.after(4,C=>{C.key("pa").st.on=true;C.changed()})},1],
  ["Break contact 1 to 3","The fan runs only for as long as somebody holds Start.",B=>{B.key("re").st.nohold=true;press2(B,"st",true,2)},1]],
 spots:[["Buttons and relay",330,60,420,400]],foc:0,sl:[]});

/* sliders: name, unit, from, to, step, what it is now, what it sets */
const SL={out:["Outdoors","°F",-10,115,1,B=>B.env.Tout,(B,v)=>{B.env.Tout=v}],room:["Room","°F",50,95,1,B=>B.env.room,(B,v)=>{B.env.room=v}],box:["Box","°F",-20,60,1,B=>B.env.box,(B,v)=>{B.env.box=v}],
 boil:["Boiler water","°F",70,185,1,B=>B.env.boil,(B,v)=>{B.env.boil=v}],z1:["Zone 1","°F",55,80,1,B=>B.env.zones[0],(B,v)=>{B.env.zones[0]=v}],z2:["Zone 2","°F",55,80,1,B=>B.env.zones[1],(B,v)=>{B.env.zones[1]=v}],
 frost:["Frost on the coil","%",0,100,5,B=>B.env.frost*100,(B,v)=>{B.env.frost=v/100}]};
/* the wires of a path */
const pathOf=(B,s)=>s.split(",").map(l=>{const [a,b]=l.trim().split(/\s+/).map(q=>q.split(".")),pa=B.key(a[0]),pb=B.key(b[0]),w=B.wires.find(w=>w.a.p===pa.id&&w.a.t===a[1]&&w.b.p===pb.id&&w.b.t===b[1]||w.b.p===pa.id&&w.b.t===a[1]&&w.a.p===pb.id&&w.a.t===b[1]);if(!w)throw new Error("no wire "+l);return w.id});
