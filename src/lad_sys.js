/* ============ LADDER BUILDER: ten ladders that run ============
 SYS[k]: n short name, h title, one what it is, v cols parts rungs st as ladMk (lad_doc.js) reads them, env the machine around it (ladWorld), pre seconds it has been running when you get there, sp how fast time runs
  seq   what happens, in order: [text, (B,e) => it has happened, keys of the parts it is about]. A line is ticked when it happens and the ones before it are
  go    makes all of it happen, one after the other    re the line a new round begins with (0 when there is none), -1: only when the last round is over
  tries [button, what to watch, what it does to B, how fast time runs]
  tell  the sentence under the drawing, reads up to six numbers      sl sliders (SL), th there is a thermostat to work      pr the two points the meter is on at the start */
const sK=(B,k)=>B.key(k).st,sIn=(B,k)=>{const p=B.key(k);return !!T[p.type].pulled(p.st)},sRun=(B,k)=>(sK(B,k).w||0)>.45,sV=(B,k)=>{const p=B.key(k);return p?B.v(p,"1","2"):0},sLit=(B,k)=>(sK(B,k).l||0)>.5,sShut=(B,k)=>isShut(B.key(k),B);
const sAmp=(B,k,e="m")=>{const p=B.key(k);return amp(B.iOf(p,e))},sPow=B=>isOn(B)?"":"The power is <b>off</b>. ";
const ladFix=(B,k,o)=>{Object.assign(sK(B,k),o);B.changed()};
/* what is put off with B.after gets the board that it happens on: that may be a copy, made in the meantime */
/* somebody pushes a button for half a second */
const ladTap=(B,k,t=.5)=>{sK(B,k).in=true;B.changed();B.after(t,B=>{sK(B,k).in=false;B.changed()})};

const SYS={
ss:{n:"Stop and start",h:"A pump with STOP and START",v:120,cols:6,job:2,
 one:"The most used circuit there is. START is only pushed for a moment, yet the pump keeps running, because the contactor M holds itself in with one of its own contacts.",
 parts:`sp pbnc STOP
st pbno START
ma no M
mc mcoil M
oc ol OL
m1 no M
oh olh OL
pu pump PUMP
m2 no M
l1 lamp RUNNING
m3 nc M
l2 lamp STOPPED`,
 rungs:`sp st|ma mc oc
m1 oh pu
m2 l1
m3 l2`,st:{l2:{c:"white"}},env:{kind:"flow"},pre:1,pr:["mc.1","mc.2"],re:1,go:B=>{B.after(1,B=>ladTap(B,"st",1.5));B.after(7,B=>ladTap(B,"sp",1.5))},
 seq:[["The power is on, nothing runs yet. STOPPED is lit through the <b>normally closed</b> contact of M.",B=>sLit(B,"l2"),"m3 l2"],
  ["You push START. Now there is a way from L1 to the coil of M.",B=>sK(B,"st").in||sIn(B,"mc"),"sp st mc oc"],
  ["M pulls in. Its contact beside START closes and holds the coil.",B=>sIn(B,"mc"),"ma mc"],
  ["Its other contacts move at the same moment: the pump runs, RUNNING lights up, STOPPED goes dark.",B=>sRun(B,"pu")&&sLit(B,"l1"),"m1 pu m2 l1 m3 l2"],
  ["You let go of START. Nothing changes: the current goes through the contact beside it.",B=>sIn(B,"mc")&&!sK(B,"st").in,"ma"],
  ["You push STOP. The way to the coil is open, M drops out, and all its contacts go back.",B=>!sIn(B,"mc"),"sp mc"],
  ["You let go of STOP. The pump stays off: START is open, and so is the contact beside it.",B=>!sIn(B,"mc")&&!sK(B,"sp").in&&!sRun(B,"pu"),"st ma"]],
 tries:[["The power fails for a moment","The pump stops and stays off when the power is back. Somebody has to push START. Nothing starts by itself while a hand is in the machine.",B=>{ladTap(B,"st");B.after(4,B=>{jOn(B,false)});B.after(6.5,B=>jOn(B))}],
  ["The pump jams","It hums at five times its normal current. All of it goes through the heater OL in line 3. In about 15 s the contact OL in line 1 opens and M drops out. Press OL in line 1 to push its reset button.",B=>{ladTap(B,"st");B.after(4,B=>ladFix(B,"pu",{stuck:true}))},2],
  ["The contact beside START is burnt","The pump runs only as long as you keep your finger on START. That symptom always points at the holding contact.",B=>{ladFix(B,"ma",{fail:true});ladTap(B,"st",2.5)}],
  ["START and STOP at the same time","STOP wins. It lies in series with everything that could feed the coil.",B=>{sK(B,"sp").in=true;ladTap(B,"st",3);B.after(3,B=>ladFix(B,"sp",{in:false}))}]],
 tell:B=>sPow(B)+(sK(B,"oc").trip?"The overload has <b>tripped</b>. Somebody has to reset it. ":"")+(sIn(B,"mc")?"M is <b>pulled in</b>. ":"M is <b>out</b>. ")+(sRun(B,"pu")?"The pump runs.":sK(B,"pu").hum||sIn(B,"mc")&&sK(B,"pu").stuck?"The pump hums and doesn't turn.":"The pump stands still."),
 reads:B=>[["Coil of M",vlt(sV(B,"mc"))],["Pump",sAmp(B,"pu")],["Heat in OL",Math.round(Math.min(1,(sK(B,"oc").h||0)/1.35)*100)+" %"]]},

ac:{n:"Air conditioner",h:"A split air conditioner",v:240,cols:6,job:5,th:1,
 one:"240 V above, 24 V below. The thermostat switches a few hundred milliamps at 24 V, and the contactor CC does the heavy work with its two contacts in line 1.",
 parts:`c1 no CC
co comp COMP
cf cfan COND FAN
c2 no CC
cn nc CC
ch cch CCH
fr no FR
bl blower BLOWER
xf xfmr TRANS
ty ty TSTAT
hp hps HPS
lp lps LPS
cc mcoil CC
tg tg TSTAT
ir coil FR`,
 rungs:`c1 co|cf c2
cn ch
fr bl
xf
24:
ty hp lp cc
tg ir`,st:{ln:{amps:30}},env:{Tout:95,room:71},pre:60,sl:["room","out"],pr:["cc.1","cc.2"],go:B=>{B.after(1,B=>{B.env.room=78;B.changed()});B.after(30,B=>{B.env.room=70;B.changed()})},
 seq:[["The room is warmer than the set point. The thermostat joins R to Y and R to G.",B=>sK(B,"th").y&&sK(B,"th").g,"ty tg"],
  ["24 V get through both pressure switches to the coil of CC.",B=>sV(B,"cc")>19,"ty hp lp cc"],
  ["CC pulls in and closes both its contacts in line 1. Compressor and outdoor fan start.",B=>sIn(B,"cc")&&sRun(B,"co")&&sRun(B,"cf"),"c1 co cf c2"],
  ["The crankcase heater goes off: it hangs on a normally closed contact of CC.",B=>sIn(B,"cc")&&!sK(B,"ch").on,"cn ch"],
  ["The relay FR has pulled in as well, and the blower runs.",B=>sIn(B,"ir")&&sRun(B,"bl"),"ir fr bl"],
  ["The room has reached the set point. Y and G open, CC and FR drop out.",B=>!sK(B,"th").y&&!sIn(B,"cc")&&!sIn(B,"ir"),"ty tg cc ir"],
  ["Everything stops, and the crankcase heater is back on. It keeps refrigerant out of the oil.",B=>!sRun(B,"co")&&sK(B,"ch").on,"cn ch"]],
 tries:[["The outdoor fan stops","The heat can't get out, the pressure climbs. At 610 psig HPS opens in line 6. The coil of CC loses its voltage although the thermostat still calls.",B=>{ladFix(B,"th",{sp:68});B.after(6,B=>ladFix(B,"cf",{open:true}))},10],
  ["The refrigerant leaks out","The pressure falls until LPS opens at 50 psig. CC drops out. Look for the voltage: it now stands across LPS.",B=>{ladFix(B,"th",{sp:68});B.after(6,B=>{B.env.lost=true;B.changed()})},10],
  ["Fan switch to ON","Only G closes. FR pulls in and the blower runs by itself. Line 6 has no part in it.",B=>ladFix(B,"th",{fan:"on",mode:"off"})],
  ["A thermostat wire rubs on bare metal","The metal is joined to C, so that is a short on the 24 V side. The 3 A fuse blows before the transformer burns out. Without 24 V no relay can pull in.",B=>{ladFix(B,"th",{sp:68});B.after(4,B=>{mWire(B,"ty.2","hp.1").sh=sideC(B).id;B.changed()})}]],
 tell:B=>{const t=sK(B,"th"),e=B.env;return sPow(B)+(B.byId("fu").st.blown?"The fuse of the 24 V side has <b>blown</b>. ":"")+(t.y?"The thermostat calls for cooling. ":t.g?"The thermostat asks for the fan only. ":"The thermostat is satisfied. ")+(sIn(B,"cc")?"CC is <b>pulled in</b>. ":t.y?`CC is <b>out</b>${!sShut(B,"hp")?": HPS is open":!sShut(B,"lp")?": LPS is open":""}. `:"")+(e?`It is ${Math.round(e.room)}°F inside.`:"")},
 reads:B=>[["Coil of CC",vlt(sV(B,"cc"))],["Compressor",sAmp(B,"co")],["High side",psg(B.env.pd)],["Low side",psg(B.env.ps)]]},

lo:{n:"Lockout relay",h:"An air conditioner that locks itself out",v:240,cols:6,job:12,th:1,
 one:"HPS closes again by itself once the pressure has come down. Without the relay LR the compressor would start against the same trouble again and again. LR sees to it that one trip is enough.",
 parts:`c1 no CC
co comp COMP
cf cfan COND FAN
c2 no CC
xf xfmr TRANS
ty ty TSTAT
lx nc LR
hp hps HPS
lp lps LPS
lr lock LR
cc mcoil CC
l1 no LR
ll lamp LOCKOUT`,
 rungs:`c1 co|cf c2
xf
24:
ty (lx hp lp)|lr cc
l1 ll`,st:{ll:{c:"amber"},th:{sp:68},ln:{amps:30}},env:{Tout:95,room:76},pre:45,sl:["out"],pr:["lr.1","lr.2"],re:-1,go:B=>{B.after(3,B=>ladFix(B,"cf",{open:true}));B.after(200,B=>ladFix(B,"cf",{open:false}));B.after(230,B=>ladFix(B,"th",{mode:"off"}));B.after(233,B=>ladFix(B,"th",{mode:"cool"}))},
 seq:[["The thermostat calls. The 24 V take the easy way through LR's closed contact, HPS and LPS to the coil of CC.",B=>sK(B,"th").y&&sV(B,"cc")>19,"ty lx hp lp cc"],
  ["CC pulls in, the compressor runs. Both ends of the coil LR are at the same voltage, so LR gets nothing.",B=>sIn(B,"cc")&&sRun(B,"co")&&sV(B,"lr")<2,"cc c1 co c2 lr"],
  ["Now make the outdoor fan fail, with the button below. The pressure climbs until HPS opens.",B=>!sShut(B,"hp"),"cf hp"],
  ["The only way left to CC leads through the coil of LR. LR has many ohms, CC has few, so LR takes nearly all of the 24 V.",B=>sV(B,"lr")>16&&sV(B,"cc")<8,"lr cc"],
  ["LR pulls in and CC drops out. LR has also opened its own contact in line 4.",B=>sIn(B,"lr")&&!sIn(B,"cc"),"lr lx cc"],
  ["The pressure falls and HPS closes again. The compressor stays off all the same: LR's contact is open and LR holds itself.",B=>sShut(B,"hp")&&sIn(B,"lr")&&!sIn(B,"cc"),"hp lx lr"],
  ["Repair the fan, then turn the thermostat off and on again. LR loses its voltage, drops out, and everything can start.",B=>!sIn(B,"lr")&&sIn(B,"cc"),"ty lr cc"]],
 tries:[["The outdoor fan stops","The pressure climbs. When HPS opens, LR pulls in and the light comes on. It stays like that when HPS closes again.",B=>{ladFix(B,"cf",{open:true})},10],
  ["Repair the fan","The pressure is fine again, but LR still holds. Turn the thermostat to OFF and back to COOL.",B=>{ladFix(B,"cf",{open:true});B.idle=1;B.run(90);B.msgs=[];ladFix(B,"cf",{open:false})}],
  ["LR's contact is stuck closed","Now nothing locks out. HPS opens and closes, and the compressor short-cycles: exactly what LR is there to prevent.",B=>{ladFix(B,"lx",{stuck:true});ladFix(B,"cf",{open:true})},20]],
 tell:B=>{const t=sK(B,"th");return sPow(B)+(t.y?"The thermostat calls for cooling. ":"The thermostat doesn't call. ")+(sIn(B,"lr")?`LR is <b>pulled in</b>: locked out${sShut(B,"hp")?", although HPS has closed again":""}. `:"")+(sIn(B,"cc")?"CC is <b>pulled in</b>, the compressor runs.":"CC is <b>out</b>.")},
 reads:B=>[["Coil of LR",vlt(sV(B,"lr"))],["Coil of CC",vlt(sV(B,"cc"))],["High side",psg(B.env.pd)]]},

fu:{n:"Gas furnace",h:"A gas furnace with a fan and limit control",v:120,cols:5,job:9,th:1,
 one:"The thermostat has nothing to do with the blower here. The fan switch feels how warm the furnace is, starts the blower when there is warm air to blow, and stops it when the heat is used up.",
 parts:`fs fsw FAN
fm sw SUMMER
bl blower BLOWER
li lim LIMIT
xf xfmr TRANS
tw tw TSTAT
ro roll ROLLOUT
gv gv GAS VALVE`,
 rungs:`fs|fm bl
li xf
24:
tw ro gv`,st:{th:{mode:"heat",sp:70}},env:{Tout:25,room:73,duct:73},pre:5,sp:10,sl:["room","out"],pr:["gv.1","gv.2"],go:B=>{B.after(1,B=>{B.env.room=66;B.changed()});B.after(160,B=>{B.env.room=74;B.changed()})},
 seq:[["The room is cooler than the set point. The thermostat joins R to W.",B=>sK(B,"th").wh,"tw"],
  ["The gas valve gets its 24 V and opens. The burners light from the pilot.",B=>B.env.flame,"tw ro gv"],
  ["The blower waits. The furnace is still cold, and cold air would blow into the rooms.",B=>B.env.flame&&!sRun(B,"bl")&&B.env.duct>85,"fs bl"],
  ["At 130°F the fan switch closes and the blower starts.",B=>sShut(B,"fs")&&sRun(B,"bl"),"fs bl"],
  ["The room is warm enough. W opens, the gas valve closes, the flame is out.",B=>!sK(B,"th").wh&&!B.env.flame,"tw gv"],
  ["The blower runs on and brings the heat that is left in the furnace to the rooms.",B=>!B.env.flame&&sRun(B,"bl"),"fs bl"],
  ["At 90°F the fan switch opens and the blower stops.",B=>!sRun(B,"bl")&&!sShut(B,"fs"),"fs bl"]],
 tries:[["The blower doesn't start","The furnace gets too hot. At 200°F the limit opens the line of the transformer: no 24 V, no gas. It closes again at 175°F, and the burner cycles on the limit.",B=>{ladFix(B,"bl",{open:true});ladFix(B,"th",{sp:76})},10],
  ["A filter full of dirt","The blower runs, but too little air takes the heat away. The limit opens while the blower is running. That is the difference from a dead blower.",B=>{B.env.choke=true;ladFix(B,"th",{sp:76})},10],
  ["Blower for the summer","The switch beside the fan switch starts the blower without any heat.",B=>ladFix(B,"fm",{in:true}),1],
  ["The flame rolls out of the burner box","ROLLOUT opens and stays open, even when it is cold again. Somebody has to find out why, and only then push its button.",B=>{ladFix(B,"th",{sp:76});B.after(20,B=>{B.env.roll=true;B.after(3,B=>{B.env.roll=false})})},5]],
 tell:B=>{const e=B.env,t=sK(B,"th");return sPow(B)+(t.wh?"The thermostat calls for heat. ":"The thermostat is satisfied. ")+(e.flame?"The burners <b>are lit</b>. ":t.wh?`No flame${!sShut(B,"li")?": LIMIT is open":!sShut(B,"ro")?": ROLLOUT is open":""}. `:"")+(sRun(B,"bl")?"The blower <b>runs</b>. ":"The blower stands still. ")+`It is ${Math.round(e.room)}°F in the room.`},
 reads:B=>[["Furnace",fdeg(B.env.duct)],["Gas valve",vlt(sV(B,"gv"))],["Blower",sAmp(B,"bl")]]},

id:{n:"Furnace with inducer",h:"A furnace with an inducer and a spark igniter",v:120,cols:6,job:8,th:1,
 one:"Four things have to be proven one after the other before the main gas valve opens: no limit is open, the inducer runs, it really pulls air, and the pilot burns.",
 parts:`i1 no IDR
in inducer INDUCER
fs fsw FAN
bl blower BLOWER
xf xfmr TRANS
tw tw TSTAT
li lim LIMIT
ro roll ROLLOUT
ir coil IDR
i2 no IDR
ps aps AIR PS
ig ign IGN
mv no IGN
gv gv GAS VALVE`,
 rungs:`i1 in
fs bl
xf
24:
tw li ro ir
i2 ps ig|(mv gv)`,st:{th:{mode:"heat",sp:70}},env:{Tout:20,room:73,duct:73},pre:5,sp:1,sl:["room","out"],pr:["ig.1","ig.2"],go:B=>{B.after(1,B=>{B.env.room=66;B.changed()});B.after(160,B=>{B.env.room=74;B.changed()})},
 seq:[["The room is cooler than the set point: the thermostat joins R to W.",B=>sK(B,"th").wh,"tw"],
  ["LIMIT and ROLLOUT are closed, so the inducer relay IDR pulls in.",B=>sIn(B,"ir"),"tw li ro ir"],
  ["IDR's contact in line 1 starts the inducer. It clears old gas out of the furnace.",B=>sRun(B,"in"),"i1 in"],
  ["Once the inducer really pulls, the air pressure switch closes.",B=>sShut(B,"ps"),"ps"],
  ["Now the ignition control gets 24 V. It opens the pilot valve and sparks.",B=>sV(B,"ig")>17,"i2 ps ig"],
  ["The pilot burns and is proven. Only then the control closes its contact to the main gas valve.",B=>sIn(B,"ig")&&B.env.flame,"ig mv gv"],
  ["At 130°F the fan switch starts the blower.",B=>sRun(B,"bl")&&B.env.flame,"fs bl"],
  ["The room is warm enough. IDR drops out, and inducer, pilot and main flame go off together.",B=>!sIn(B,"ir")&&!B.env.flame,"tw ir i2 gv"],
  ["The blower runs until the furnace has cooled down to 90°F.",B=>!sRun(B,"bl")&&!sIn(B,"ir"),"fs bl"]],
 tries:[["A bird's nest in the vent","The inducer runs, but no air moves. AIR PS stays open, and nothing behind it gets any voltage. That is all it takes to keep a blocked furnace from firing.",B=>{B.env.air=false;ladFix(B,"th",{sp:76})}],
  ["The gas is shut off","The control sparks, but no pilot proves itself. After 90 s it gives up and locks out.",B=>{B.env.gas=false;ladFix(B,"th",{sp:76})},10],
  ["The inducer motor is burnt open","IDR pulls in and its contact closes, but nothing turns. Find where the way stops: IGN gets no voltage because AIR PS never closes.",B=>{ladFix(B,"in",{open:true});ladFix(B,"th",{sp:76})}],
  ["The blower doesn't start","The furnace overheats and LIMIT opens at 200°F. IDR drops out, and with it everything else.",B=>{ladFix(B,"bl",{open:true});ladFix(B,"th",{sp:76})},10]],
 tell:B=>{const e=B.env,t=sK(B,"th"),g=sK(B,"ig");return sPow(B)+(t.wh?"The thermostat calls for heat. ":"The thermostat is satisfied. ")+(sRun(B,"in")?"The inducer runs. ":"")+(g.lock?"The ignition control is <b>locked out</b>. ":e.flame?"The main burners <b>are lit</b>. ":g.prov?"The pilot burns. ":sV(B,"ig")>17?"The igniter <b>sparks</b>. ":"")+(sRun(B,"bl")?"The blower runs.":"The blower stands still.")},
 reads:B=>[["Furnace",fdeg(B.env.duct)],["IGN",vlt(sV(B,"ig"))],["Gas valve",vlt(sV(B,"gv"))]]},

bo:{n:"Boiler limits",h:"The limits of a hot water boiler",v:120,cols:7,job:13,th:1,
 one:"Everything that may stop the burner lies in one line, in series. Each switch in it can say no, and all of them have to say yes.",
 parts:`es sw EMERG SW
xf xfmr TRANS
c1 no CR
pu circ CIRC
tt tw TSTAT
cr coil CR
c2 no CR
lw lwco LWCO
hl hl HI LIMIT
ro roll ROLLOUT
op op OPER
gv gv GAS VALVE
la lwn LWCO
ll lamp LOW WATER`,
 rungs:`es xf
c1 pu
24:
tt cr
c2 lw hl ro op gv
la ll`,st:{es:{in:true},ll:{c:"red"},th:{mode:"heat",sp:70}},env:{kind:"boil",Tout:20,room:73,water:158},pre:5,sp:10,sl:["room"],pr:["op.1","op.2"],go:B=>{B.after(1,B=>{B.env.hold=66;B.changed()});B.after(1200,B=>{B.env.hold=75;B.changed()})},
 seq:[["A room gets cool. The thermostat closes, and the relay CR pulls in.",B=>sIn(B,"cr"),"tt cr"],
  ["CR's contact in line 2 starts the circulator.",B=>sRun(B,"pu"),"c1 pu"],
  ["Its other contact feeds the limits. All of them are closed, so the gas valve opens and the burner lights.",B=>B.env.flame,"c2 lw hl ro op gv"],
  ["The water reaches 180°F. OPER, the operating control, opens. The burner is off, the circulator runs on.",B=>!sShut(B,"op")&&!B.env.flame&&sRun(B,"pu"),"op gv"],
  ["The rooms cool the water down. At 170°F OPER closes, and the burner lights again.",B=>sShut(B,"op")&&B.env.flame,"op gv"],
  ["The room is warm. CR drops out, and burner and circulator stop.",B=>!sIn(B,"cr")&&!B.env.flame&&!sRun(B,"pu"),"tt cr"]],
 tries:[["OPER is stuck closed","The water gets hotter than 180°F. At 200°F HI LIMIT opens, and it stays open until somebody pushes its button. It has to, because it is the last one before the relief valve.",B=>{ladFix(B,"op",{stuck:true});ladFix(B,"th",{sp:78})},30],
  ["The water level drops","LWCO opens and the burner stops at once. Its second contact switches the light on.",B=>{ladFix(B,"th",{sp:78});B.after(20,B=>{B.env.low=true})},10],
  ["Emergency switch off","It opens the line of the transformer. Without 24 V nothing can hold: CR and the gas valve let go.",B=>{ladFix(B,"th",{sp:78});B.after(8,B=>ladFix(B,"es",{in:false}))},5]],
 tell:B=>{const e=B.env,t=sK(B,"th"),no=["lw","hl","ro","op"].filter(k=>!sShut(B,k));return sPow(B)+(t.wh?"The thermostat calls. ":"The thermostat is satisfied. ")+(e.flame?"The burner <b>is lit</b>. ":t.wh?`The burner is off${no.length?`: ${no.map(k=>B.key(k).label).join(" and ")} ${no.length>1?"are":"is"} open`:""}. `:"")+(sRun(B,"pu")?"The circulator runs.":"")},
 reads:B=>[["Water",fdeg(B.env.water)],["Gas valve",vlt(sV(B,"gv"))],["Room",fdeg(B.env.room)]]},

wf:{n:"Freezer with defrost",h:"A walk-in freezer with a defrost clock",v:240,cols:6,job:7,
 one:"The clock DT has two contacts that are never closed together: one for refrigeration, one for defrost. The compressor isn't on the clock at all. It follows the suction pressure.",
 parts:`ck ck DT
dn nc DT
bt bts T'STAT
so lls LLS
fd fdt FAN DLY
ef efan EVAP FAN
dd no DT
dh dheat DEF HTR
tt dtt TERM
rs ckr DT
lc lpc LPC
hp hps HPS
cc mcoil CC
c1 no CC
co comp COMP
cf cfan COND FAN
c2 no CC`,
 rungs:`ck
dn (bt so)|(fd ef)
dd dh|(tt rs)
lc hp cc
c1 co|cf c2`,st:{hp:{hi:400,lo:300},lc:{hi:15,lo:2},ln:{amps:30}},env:{kind:"box",Tout:85,box:-7,coil:-15,ps:15,pd:220,frost:.35,min:60},pre:200,sp:60,sl:["box","out"],pr:["so.1","so.2"],re:-1,go:B=>{B.after(2,B=>{B.env.box=-4;B.changed()});B.after(400,B=>T.ck.go(B.key("ck"),null,B))},
 seq:[["The box is warmer than the set point. T'STAT closes, and the liquid line solenoid LLS opens.",B=>sK(B,"so").on,"dn bt so"],
  ["Refrigerant gets to the coil and the suction pressure rises. LPC closes, CC pulls in, the compressor runs.",B=>sRun(B,"co"),"lc hp cc c1 co c2"],
  ["Turn the clock to a defrost, or wait for it. Its closed contact opens: LLS shuts and the fan stops.",B=>sIn(B,"ck")&&!sK(B,"so").on&&!sRun(B,"ef"),"dn so ef"],
  ["Its open contact closes: the heaters melt the ice off the coil.",B=>sK(B,"dh").on,"dd dh"],
  ["Nothing flows to the coil any more. The compressor pumps it empty, and LPC stops it at 2 psig.",B=>!sRun(B,"co")&&!sShut(B,"lc"),"lc cc co"],
  ["The ice is gone and the coil gets warm. At 55°F TERM closes and the release solenoid turns the clock back.",B=>!sIn(B,"ck")&&B.env.coil>40,"tt rs"],
  ["LLS opens and the compressor starts. The fan still waits, or it would blow the warmth and the wet into the box.",B=>sRun(B,"co")&&!sRun(B,"ef"),"so fd ef"],
  ["At 25°F on the coil FAN DLY closes and the fan runs.",B=>sRun(B,"ef")&&!sIn(B,"ck"),"fd ef"]],
 tries:[["Start a defrost now","Solenoid and fan go off, the heaters come on, the compressor pumps down and stops. Follow the lines on the right as they happen.",B=>T.ck.go(B.key("ck"),null,B),60],
  ["TERM doesn't close","The coil gets warmer and warmer, and nothing ends the defrost before the clock's own limit of 45 min.",B=>{ladFix(B,"tt",{fail:true});T.ck.go(B.key("ck"),null,B)},120],
  ["The heater is burnt open","The clock goes into defrost, but nothing melts and TERM never closes. After a few days the coil is a block of ice.",B=>{ladFix(B,"dh",{open:true});T.ck.go(B.key("ck"),null,B)},120],
  ["LLS doesn't open","The compressor pumps down and stops on LPC. It looks like a dead compressor, but nothing is wrong with it.",B=>{ladFix(B,"so",{open:true})},30]],
 tell:B=>{const e=B.env,d=sIn(B,"ck");return sPow(B)+(d?`<b>Defrost</b>${sK(B,"dh").on?", the heaters are on":""}. `:"Refrigeration. ")+(sK(B,"so").on?"LLS is open. ":"LLS is shut. ")+(sRun(B,"co")?"The compressor <b>runs</b>. ":`The compressor is off${!sShut(B,"lc")?": LPC is open":""}. `)+(sRun(B,"ef")?"The fan runs.":"The fan is off.")},
 reads:B=>[["Box",fdeg(B.env.box)],["Coil",fdeg(B.env.coil)],["Suction",psg(B.env.ps)],["Compressor",sAmp(B,"co")]]},

hp:{n:"Heat pump defrost",h:"A heat pump that thaws its outdoor coil",v:240,cols:6,job:11,th:1,
 one:"In winter the outdoor coil freezes over. A timer and a thermostat on the coil decide together when to thaw it: DR turns the system around for a few minutes, stops the outdoor fan and lets the electric heat make up for it.",
 parts:`c1 no CC
co comp COMP
dk nc DR
of cfan OUT FAN
c2 no CC
f1 no FR
bl blower BLOWER
h1 no HR
st strip HEAT
xf xfmr TRANS
ty ty TSTAT
hp hps HPS
cc mcoil CC
tg tg TSTAT
fr coil FR
to to TSTAT
d1 no DR
rv rvv RV
tw tw2 TSTAT
d3 no DR
hr coil HR
c3 no CC
df dft DFT
td td TD
t1 tno TD
d2 no DR
dr coil DR`,
 rungs:`c1 co|(dk of) c2
f1 bl
h1 st
xf
24:
ty hp cc
tg fr
to|d1 rv
tw|d3 hr
c3 df td|(t1|d2 dr)`,st:{td:{s:3600},th:{mode:"heat",sp:70},ln:{amps:60}},env:{Tout:30,room:68,coil:24,frost:.5},pre:120,sp:300,sl:["room","out"],pr:["dr.1","dr.2"],re:-1,go:B=>{B.env.hold=68},
 seq:[["The room calls for heat: Y and G close. O stays open, so the reversing valve RV gets no voltage and stands in heating.",B=>sK(B,"th").y&&!sK(B,"rv").on,"ty tg to rv"],
  ["CC pulls in. Compressor and outdoor fan run, and so does the blower.",B=>sIn(B,"cc")&&sRun(B,"co")&&sRun(B,"of")&&sRun(B,"bl"),"cc c1 co of c2 fr bl"],
  ["The outdoor coil gets colder than 31°F. DFT closes, and the timer TD begins to count.",B=>sShut(B,"df")&&sIn(B,"td"),"c3 df td"],
  ["After 60 min the contact of TD closes. DR pulls in and holds itself.",B=>sIn(B,"dr"),"t1 d2 dr"],
  ["DR gives voltage to RV: the hot gas goes to the outdoor coil. It also stops the outdoor fan and switches the electric heat on.",B=>sK(B,"rv").on&&!sRun(B,"of")&&sK(B,"st").on,"d1 rv dk of d3 hr h1 st"],
  ["The ice melts. When the coil has reached 55°F, DFT opens. DR and TD lose their voltage.",B=>!sShut(B,"df")&&!sIn(B,"dr"),"df dr td"],
  ["RV goes back, the outdoor fan starts, and the system heats again.",B=>!sK(B,"rv").on&&sRun(B,"of"),"rv of"]],
 tries:[["Go to the start of a defrost","TD has only seconds left. Watch lines 12 to 14, then see what DR's four contacts do.",B=>{sK(B,"td").t=3592;B.changed()},1],
  ["DFT stays closed","The coil is clear and warm, but nothing ends the defrost: the house is cooled in winter, with the electric heat working against it. A real board stops this after about 10 min.",B=>{ladFix(B,"df",{stuck:true});sK(B,"td").t=3590;B.changed()},10],
  ["DFT never closes","TD never counts, so there is no defrost. The coil turns into a block of ice.",B=>{ladFix(B,"df",{fail:true});B.env.frost=.9},300],
  ["Thermostat to COOL","O closes. RV gets its voltage from the thermostat instead of from DR.",B=>{B.env.Tout=90;B.env.room=78;ladFix(B,"th",{mode:"cool",sp:72})},10]],
 tell:B=>{const t=sK(B,"th"),d=sIn(B,"dr");return sPow(B)+(d?"<b>Defrost</b>: DR is pulled in. ":t.o?"Cooling. ":t.y?"Heating. ":"The thermostat is satisfied. ")+(sIn(B,"td")&&!d?`TD has counted ${Math.floor(sK(B,"td").t/60)} of ${Math.round(sK(B,"td").s/60)} min. `:"")+`The outdoor coil is at ${Math.round(B.env.coil)}°F${B.env.frost>.7?", covered with ice":B.env.frost>.15?", with frost on it":""}.`},
 reads:B=>[["Outdoor coil",fdeg(B.env.coil)],["Coil of DR",vlt(sV(B,"dr"))],["RV",vlt(sV(B,"rv"))],["Electric heat",amp(B.iOf(B.key("st"),"h"))]]},

lp:{n:"Two pumps",h:"A lead pump and a standby pump",v:120,cols:7,job:14,
 one:"A running motor doesn't prove that water moves. A flow switch does. If no water flows for 15 s, the relay FR takes the lead pump out, starts the other one and calls for help.",
 parts:`en sw ENABLE
f1 nc FR
p1 mcoil P1
f2 no FR
p2 mcoil P2
fn fsn FLOW
td td TD
t1 tno TD
f3 no FR
rs pbnc RESET
fr coil FR
f4 no FR
al lamp ALARM
kc nc AK
hn horn HORN
sb pbno SILENCE
ka no AK
ak coil AK
m1 no P1
u1 pump PUMP 1
m2 no P2
u2 pump PUMP 2`,
 rungs:`en (f1 p1)|(f2 p2)|(fn td)
t1|f3 rs fr
f4 al|(kc hn)|(sb|ka ak)
m1 u1
m2 u2`,st:{td:{s:15},al:{c:"red"}},env:{kind:"flow"},pre:1,pr:["fr.1","fr.2"],re:-1,go:B=>{B.after(1,B=>ladFix(B,"en",{in:true}));B.after(12,B=>ladFix(B,"u1",{slip:true}));B.after(40,B=>ladTap(B,"sb",.5));B.after(50,B=>ladFix(B,"u1",{slip:false}));B.after(52,B=>ladTap(B,"rs",.5))},
 seq:[["Switch ENABLE on. P1 pulls in through the closed contact of FR, and pump 1 starts.",B=>sK(B,"en").in&&sRun(B,"u1"),"en f1 p1 m1 u1"],
  ["At first no water moves, so TD counts. Then FLOW opens and TD goes back to zero.",B=>B.env.flow&&!sIn(B,"td"),"fn td"],
  ["Now break the coupling of pump 1, with the button below. Its motor still runs, but no water moves. FLOW closes and TD counts.",B=>sK(B,"u1").slip&&sIn(B,"td"),"u1 fn td"],
  ["After 15 s the contact of TD closes. FR pulls in and holds itself.",B=>sIn(B,"fr"),"t1 f3 fr"],
  ["FR's closed contact lets go of P1, its open one gives voltage to P2. Pump 2 takes over.",B=>sIn(B,"p2")&&!sIn(B,"p1")&&sRun(B,"u2"),"f1 p1 f2 p2 u2"],
  ["Light and horn are on. Push SILENCE: AK pulls in, holds itself and cuts the horn off. The light stays.",B=>sIn(B,"ak")&&!sK(B,"hn").on&&sLit(B,"al"),"sb ak ka kc hn al"],
  ["Repair pump 1 and push RESET. FR drops out, and pump 1 is the lead pump again.",B=>!sIn(B,"fr")&&sRun(B,"u1")&&!sK(B,"u1").slip,"rs fr p1 u1"]],
 tries:[["The coupling of pump 1 breaks","The motor turns, the water doesn't. A light on M1 would show a running pump. FLOW knows better.",B=>{if(!sK(B,"en").in)ladFix(B,"en",{in:true});B.after(sRun(B,"u1")?.2:6,()=>ladFix(B,"u1",{slip:true}))}],
  ["Repair pump 1","Nothing changes over by itself: FR holds until somebody pushes RESET. Whoever does that is standing at the pump.",B=>{ladFix(B,"en",{in:true});ladFix(B,"u1",{slip:true});B.run(22);B.msgs=[];ladFix(B,"u1",{slip:false})}],
  ["FLOW is stuck closed","Water flows, but the switch says it doesn't. After 15 s the good pump is taken out. The standby pump runs, and the alarm is false.",B=>{ladFix(B,"fn",{stuck:true});ladFix(B,"en",{in:true})}],
  ["P1's coil is burnt open","P1 never pulls in, no water flows, and 15 s later pump 2 is there.",B=>{ladFix(B,"p1",{coil:"open"});ladFix(B,"en",{in:true})}]],
 tell:B=>sPow(B)+(sK(B,"en").in?"":"ENABLE is off. ")+(sIn(B,"fr")?"FR is <b>pulled in</b>: pump 1 has failed. ":"")+(sRun(B,"u1")?`Pump 1 runs${sK(B,"u1").slip?", but its coupling is broken":""}. `:"")+(sRun(B,"u2")?"Pump 2 runs. ":"")+(B.env.flow?"Water flows.":"No water flows."),
 reads:B=>[["Pump 1",sAmp(B,"u1")],["Pump 2",sAmp(B,"u2")],["TD",sIn(B,"td")?`${Math.min(15,Math.floor(sK(B,"td").t))} of 15 s`:"0 of 15 s"]]},

mu:{n:"Make-up air fan",h:"A make-up air fan with a damper",v:120,cols:7,job:10,
 one:"HAND and AUTO choose who may start the fan. Smoke detector and freezestat lie behind both of them, so nobody can go around them with the selector switch.",
 parts:`ho hand HOA
au auto HOA
tc tclk CLOCK
sd sd SMOKE
fz fzs FREEZE
dm dmp DM
de es DM
mc mcoil M
oc ol OL
m1 no M
oh olh OL
fa exh FAN
m2 no M
l1 lamp RUNNING
m3 nc M
l2 lamp OFF`,
 rungs:`ho|(au tc) sd fz dm
de mc oc
m1 oh fa
m2 l1
m3 l2`,st:{tc:{in:false},l2:{c:"white"},ho:{pos:"AUTO"},au:{pos:"AUTO"},oh:{fla:5.8}},env:{kind:"vent",Tout:15,duct:70,lift:50},pre:2,sl:["out"],pr:["mc.1","mc.2"],go:B=>{B.after(1,B=>ladFix(B,"tc",{in:true}));B.after(40,B=>ladFix(B,"tc",{in:false}))},
 seq:[["The selector stands on AUTO. Press CLOCK: the time clock closes.",B=>sShut(B,"au")&&sShut(B,"tc"),"au tc"],
  ["SMOKE and FREEZE are closed. The damper motor DM gets its voltage and opens the damper. That takes 15 s.",B=>sV(B,"dm")>90,"sd fz dm"],
  ["Only when the damper is all the way open does its end switch close. M pulls in.",B=>sIn(B,"dm")&&sIn(B,"mc"),"dm de mc"],
  ["The fan starts. It never has to pull against a closed damper.",B=>sRun(B,"fa")&&sLit(B,"l1"),"m1 fa m2 l1"],
  ["CLOCK opens. The damper closes, its end switch opens, M drops out and the fan stops.",B=>!sShut(B,"tc")&&!sIn(B,"mc")&&!sRun(B,"fa"),"tc dm de mc fa"]],
 tries:[["Selector to HAND","The fan starts without the clock. SMOKE and FREEZE still have their say: they lie behind both ways.",B=>{T.hand.turn(B.key("ho"),"HAND",B);B.changed()}],
  ["Smoke in the duct","SMOKE opens. The damper closes and the fan stops, on HAND just as on AUTO.",B=>{T.hand.turn(B.key("ho"),"HAND",B);B.changed();B.run(20);B.msgs=[];B.after(3,B=>{B.env.smoke=true})}],
  ["The steam to the heating coil fails","It is 15°F outside. The air behind the coil gets as cold. At 38°F FREEZE opens before the water in the coils freezes, and it stays open.",B=>{ladFix(B,"tc",{in:true});B.run(40);B.msgs=[];B.after(3,B=>{B.env.steam=false})},5],
  ["The damper is stuck","DM has its voltage, but the end switch never closes. M gets nothing, so the fan can't suck the duct flat.",B=>{ladFix(B,"dm",{stuck:true});ladFix(B,"tc",{in:true})}]],
 tell:B=>{const s=sK(B,"dm").pos||0;return sPow(B)+`The selector is on <b>${sK(B,"ho").pos}</b>. `+(!sShut(B,"sd")?"SMOKE is <b>open</b>. ":"")+(!sShut(B,"fz")?"FREEZE is <b>open</b>. ":"")+`The damper is ${s>.98?"open":s<.02?"closed":`${Math.round(s*100)} % open`}. `+(sRun(B,"fa")?"The fan runs.":"The fan stands still.")},
 reads:B=>[["Damper motor",vlt(sV(B,"dm"))],["Coil of M",vlt(sV(B,"mc"))],["Air behind the coil",fdeg(B.env.duct)],["Fan",sAmp(B,"fa")]]}
};
/* the piece of line from the transformer to the top of the C rail */
const sideC=B=>B.wires.find(w=>w.rail==="R"&&B.byId(w.a.p).type==="xfmr");
/* makes a ladder of SYS on a board */
function loadSys(B,Y){ladMk(B,{v:Y.v,cols:Y.cols},Y.parts,Y.rungs,Y.st||{});B.env=newEnv(Y.env||{});B.world=ladWorld;B.changed();return B}
/* weather and rooms: name, unit, from, to, step, what it is now, set it */
const SL={room:["Room","°F",40,95,1,B=>B.env.room,(B,v)=>{B.env.room=v}],out:["Outdoors","°F",-10,115,1,B=>B.env.Tout,(B,v)=>{B.env.Tout=v}],box:["Box","°F",-20,60,1,B=>B.env.box,(B,v)=>{B.env.box=v}]};
