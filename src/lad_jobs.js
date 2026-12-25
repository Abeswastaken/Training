/* ============ LADDER BUILDER: the drawing jobs ============
 JOBS[i]: n short name, h title, ask what the machine has to do
  v cols parts st env   as in lad_sys.js. All parts are there from the beginning. Those that aren't on the paper yet wait in the tray
  rungs  what stands on the paper at the start. fix: those parts may be moved as well, otherwise they stay where they are
  sol    one right drawing. Any other one that passes the tests is just as right
  tests  [what is tested, B => [passed, what happened]]. B is a copy of the learner's drawing with the power still off
  set    {part: [settings that may be changed]}, hints, done: what it was good for */
/* a test with the power on. A short or smoke ends it, whatever else happens */
const jT=(t,f)=>[t,B=>{jOn(B);const r=f(B),x=jBad(B);return x?[false,x]:r}],yn=(ok,a,b)=>[!!ok,ok?a:b];
/* is this coil in, does this motor turn. A part that isn't on the drawing does nothing */
const onP=(B,k)=>{const p=B.key(k);return !!p&&!!dFind(B,p.id)},jIn=(B,k)=>onP(B,k)&&sIn(B,k),jRun=(B,k)=>onP(B,k)&&sRun(B,k),jHeat=(B,k)=>onP(B,k)&&!!sK(B,k).on;
/* what the thermostat wants: "cool", "heat" or "off". The room stays as warm as that takes */
const jCall=(B,w,fan="auto")=>{const h=LC(B).th;if(h)Object.assign(h.st,{mode:w==="heat"?"heat":"cool",sp:72,fan});B.env.hold=w==="cool"?80:w==="heat"?64:w==="off"&&h&&h.st.mode==="heat"?78:68;B.changed()};
const jPut=(B,k,o)=>{if(B.key(k)){Object.assign(sK(B,k),o);B.changed()}};
/* the overload trips: its small contact has to throw out the contactor, not stop the motor itself */
const jTrip=["The overload trips",k=>B=>{B.run(1);if(k)ladTap(B,k);B.run(3);const a=jRun(B,"pu");jPut(B,"oc",{trip:true});B.run(3);return !a?[false,"It never ran."]:jRun(B,"pu")?[false,"The pump runs on and burns out. The contact OL has to lie in the line of the coil."]:yn(!jIn(B,"mc"),"M drops out and the pump stops.","The pump stops, but M stays in. The small contact OL belongs in the line of the coil, not in that of the motor.")}],tripT=k=>jT(jTrip[0],jTrip[1](k));
/* what every ladder has in common, whatever it does. Lines that were there at the start stay as they are */
const jDraw=J=>["How it is drawn",B=>{const at=p=>dFind(B,p.id),on=B.parts.filter(at),mine=on.filter(p=>!p.given),out=p=>T[p.type].kind==="out",n=p=>`<b>${lNm(p)}</b>`;if(!mine.length)return [false,"Nothing has been drawn yet."];
 const hi=J.v===240&&mine.find(p=>B.doc.rungs[at(p).r].s==="hi");if(hi)return [false,`${n(hi)} is on the 240 V side. The thermostat, the switches and the coils of this machine are made for 24 V.`];
 for(const l of on.filter(out)){const w=wayOf(B,l),all=flatWay([...w.L,...w.R]);if(l.given){const q=all.find(p=>!p.given);if(q)return [false,`${n(q)} lies in the line of ${n(l)}. ${T[l.type].mot?"That line carries the whole current of the motor, and small contacts aren't made for it. They belong":"It belongs"} in the line of a coil.`];continue}
  const o=!J.series&&all.find(out);if(o)return [false,`${n(l)} and ${n(o)} lie in series, so they share the voltage. Each load needs a way of its own to both rails.`];
  const r=flatWay(w.R).find(p=>p.type!=="ol"&&!(J.series&&out(p)));if(r)return [false,`${n(r)} stands to the right of ${n(l)}. Switches and contacts belong on the left of a load, so that the load is dead when they open. Only the contact of an overload may stand on its right.`]}
 return [true,"The loads hang on the right rail, and what switches them stands on their left."]}];
const COOL="c1 co|cf c2\nf1 bl\nxf",COOLP=`c1 no CC
co comp COMP
cf cfan COND FAN
c2 no CC
f1 no FR
bl blower BLOWER
xf xfmr TRANS`;

const JOBS=[
{n:"Switch and light",h:"A switch and a light",v:120,cols:5,
 ask:"Draw the line in which SWITCH turns LIGHT on and off. When it is off, nothing at the light may be live.",
 parts:`sw sw SWITCH
la lamp LIGHT`,rungs:"",sol:"sw la",
 tests:[jT("SWITCH on",B=>{jPut(B,"sw",{in:true});B.run(1);return yn(onP(B,"la")&&sLit(B,"la"),`LIGHT gets ${vlt(sV(B,"la"))} and is lit.`,onP(B,"la")?"LIGHT stays dark. Both of them have to lie on one line, between the two rails.":"LIGHT isn't on the drawing yet.")}),
  jT("SWITCH off",B=>{B.run(1);return yn(!sLit(B,"la"),"LIGHT is dark.","LIGHT is lit although the switch is off. The switch has to lie in its line.")}),
  jT("Touch the light with SWITCH off",B=>{B.run(1);if(!onP(B,"la"))return [false,"There is no light to touch."];const p=B.key("la"),v=Math.max(B.between(tkey(p.id,"1"),null),B.between(tkey(p.id,"2"),null));return yn(v<30,"0 V to ground at both of its ends.",`Still ${Math.round(v)} V to ground at the light. Put the switch on its left, between L1 and the light.`)})],
 hints:["Press SWITCH, then an empty place on line 1. Or press the place first.","LIGHT goes on the same line, at its right end."],
 done:"A load lies between the two rails, and what switches it lies on its left, on the hot side. Every line of a ladder is drawn like this one."},

{n:"And, or",h:"One or the other, and the door",v:120,cols:5,
 ask:"FAN runs when switch A <b>or</b> switch B is on, <b>and</b> the door is closed. With the door open it never runs.",
 parts:`a sw A
b sw B
dr door DOOR
fa exh FAN`,rungs:"",sol:"a|b dr fa",
 tests:[jT("A on, door closed",B=>{jPut(B,"a",{in:true});B.run(3);return yn(jRun(B,"fa"),"FAN runs.","FAN stands still.")}),
  jT("B on, door closed",B=>{jPut(B,"b",{in:true});B.run(3);return yn(jRun(B,"fa"),"FAN runs.","FAN stands still. B has to be a way of its own around A.")}),
  jT("A and B off",B=>{B.run(3);return yn(!jRun(B,"fa"),"FAN stands still.","FAN runs, although nobody has switched it on.")}),
  jT("A on, door open",B=>{jPut(B,"a",{in:true});jPut(B,"dr",{in:false});B.run(3);return yn(!jRun(B,"fa"),"FAN stands still.","FAN runs with the door open. There is a way around DOOR.")}),
  jT("B on, door open",B=>{jPut(B,"b",{in:true});jPut(B,"dr",{in:false});B.run(3);return yn(!jRun(B,"fa"),"FAN stands still.","FAN runs with the door open. There is a way around DOOR.")})],
 hints:["What must be closed together lies one behind the other. What can stand in for each other lies side by side.","Put A, DOOR and FAN on line 1. Then take B, and press <b>beside</b> under A."],
 done:"One behind the other means <b>and</b>, side by side means <b>or</b>. Every ladder, however long, is made of these two."},

{n:"Stop and start",h:"A pump that keeps running",v:120,cols:6,env:{kind:"flow"},
 ask:"A push on START starts the pump, and it runs on when you let go. STOP and the overload OL stop it. After a power failure it must not start by itself.",
 parts:`m1 no M
oh olh OL
pu pump PUMP
sp pbnc STOP
st pbno START
ma no M
mc mcoil M
oc ol OL`,rungs:"m1 oh pu",sol:"m1 oh pu\nsp st|ma mc oc",
 tests:[jT("Power on, nobody pushes anything",B=>{B.run(2);return yn(!jRun(B,"pu"),"The pump stands still.","The pump starts by itself as soon as there is power.")}),
  jT("Push START and let go",B=>{B.run(1);jPut(B,"st",{in:true});B.run(1.5);const a=jIn(B,"mc");jPut(B,"st",{in:false});B.run(2);return a?yn(jRun(B,"pu"),"M pulls in and stays in. The pump runs.","The pump stops as soon as you let go. A contact of M has to lie beside START."):[false,`M doesn't pull in. Its coil gets ${onP(B,"mc")?vlt(sV(B,"mc")):"nothing"}.`]}),
  jT("Push STOP and let go",B=>{B.run(1);ladTap(B,"st");B.run(3);const a=jRun(B,"pu");ladTap(B,"sp");B.run(3);return !a?[false,"It never ran."]:yn(!jRun(B,"pu"),"The pump stops and stays off.","The pump runs on. STOP has to lie in series with everything that feeds M.")}),
  jT("Push START and STOP together",B=>{B.run(1);jPut(B,"sp",{in:true});jPut(B,"st",{in:true});B.run(2);return yn(onP(B,"sp")&&!jRun(B,"pu"),"STOP wins.",onP(B,"sp")?"The pump runs. STOP has to win.":"STOP isn't on the drawing yet.")}),
  jT("The power fails and comes back",B=>{B.run(1);ladTap(B,"st");B.run(3);const a=jRun(B,"pu");jOn(B,false);B.run(4);jOn(B);B.run(3);return !a?[false,"It never ran."]:yn(!jRun(B,"pu"),"The pump stays off until somebody pushes START.","The pump starts by itself. Somebody may have a hand in it.")}),
  tripT("st")],
 hints:["START closes the way to the coil M only for a moment. Something has to take over.","Put STOP, START, M (the coil) and OL on one line.","The contact M goes <b>beside</b> START, not beside STOP."],
 done:"This is the most used circuit there is. The contactor holds itself in. Whatever takes the voltage off its coil, STOP, the overload or a power failure, ends that, and only START begins it again."},

{n:"Two stations",h:"Start and stop from two places",v:120,cols:7,env:{kind:"flow"},
 ask:"The same pump gets a second pair of buttons at the other end of the hall. Either START starts it, either STOP stops it.",
 parts:`m1 no M
oh olh OL
pu pump PUMP
s1 pbnc STOP 1
s2 pbnc STOP 2
t1 pbno START 1
t2 pbno START 2
ma no M
mc mcoil M
oc ol OL`,rungs:"m1 oh pu",sol:"m1 oh pu\ns1 s2 t1|t2|ma mc oc",
 tests:[...[1,2].map(i=>jT(`Push START ${i} and let go`,B=>{B.run(1);ladTap(B,"t"+i);B.run(3);return yn(jRun(B,"pu"),"The pump runs and keeps running.",`The pump doesn't keep running. START ${i} and the contact M have to lie side by side.`)})),
  ...[1,2].map(i=>jT(`Push STOP ${i}`,B=>{B.run(1);ladTap(B,"t1");ladTap(B,"t2");B.run(3);const a=jRun(B,"pu");ladTap(B,"s"+i);B.run(3);return !a?[false,"It never ran."]:yn(!jRun(B,"pu"),"The pump stops and stays off.",`The pump runs on. STOP ${i} has to lie in series, where all ways go through it.`)})),
  tripT("t1")],
 hints:["Any STOP must be able to stop it: and. Any START must be able to start it: or.","Both STOP buttons lie one behind the other. Both START buttons and the contact M lie side by side."],
 done:"However many stations there are: STOP buttons in series, START buttons in parallel, and one holding contact beside all of them."},

{n:"Run and jog",h:"A selector for RUN and JOG",v:120,cols:7,env:{kind:"flow"},
 ask:"With the selector on RUN the pump works as before. On JOG it runs only as long as somebody holds START.",
 parts:`m1 no M
oh olh OL
pu pump PUMP
sp pbnc STOP
st pbno START
sr srun SEL
ma no M
mc mcoil M
oc ol OL`,rungs:"m1 oh pu",sol:"m1 oh pu\nsp st|(sr ma) mc oc",
 tests:[jT("RUN: push START and let go",B=>{B.run(1);ladTap(B,"st");B.run(3);return yn(jRun(B,"pu"),"The pump runs on.","The pump stops as soon as you let go.")}),
  jT("RUN: push STOP",B=>{B.run(1);ladTap(B,"st");B.run(3);const a=jRun(B,"pu");ladTap(B,"sp");B.run(3);return !a?[false,"It never ran."]:yn(!jRun(B,"pu"),"The pump stops.","The pump runs on.")}),
  jT("JOG: hold START, then let go",B=>{jPut(B,"sr",{pos:"JOG"});B.run(1);jPut(B,"st",{in:true});B.run(3);const a=jRun(B,"pu");jPut(B,"st",{in:false});B.run(3);return !a?[false,"The pump doesn't run while START is held. SEL may only open the way of the holding contact."]:yn(!jRun(B,"pu"),"It runs while START is held and stops when you let go.","It runs on after you let go. On JOG nothing may hold the coil.")}),
  jT("JOG: nobody touches START",B=>{jPut(B,"sr",{pos:"JOG"});B.run(3);return yn(!jRun(B,"pu"),"The pump stands still.","The pump runs, although nobody holds START.")}),
  tripT("st")],
 hints:["On JOG something has to take the holding contact out.","SEL goes in series with the contact M, on the same branch beside START."],
 done:"The selector doesn't touch START or STOP. It only opens the way of the holding contact, and without that the contactor lets go when your finger does."},

{n:"24 V cooling",h:"The 24 V side of an air conditioner",v:240,cols:6,env:{Tout:90,room:80},
 ask:"On a call for cooling the compressor and the blower run. HPS or LPS stops the compressor, and the blower runs on.",
 parts:COOLP+`
ty ty TSTAT
hp hps HPS
lp lps LPS
cc mcoil CC
tg tg TSTAT
fr coil FR`,rungs:COOL,sol:COOL+"\n24:\nty hp lp cc\ntg fr",
 tests:[jT("The thermostat calls for cooling",B=>{jCall(B,"cool");B.run(4);const a=jRun(B,"co"),b=jRun(B,"bl");return yn(a&&b,"CC and FR pull in. Compressor and blower run.",a?"The blower stands still.":b?"The compressor stands still.":"Neither of them runs.")}),
  jT("No call",B=>{jCall(B,"off");B.run(4);return yn(!jRun(B,"co")&&!jRun(B,"bl"),"Everything stands still.","Something runs although the thermostat doesn't call.")}),
  ...["HPS","LPS"].map((n,i)=>jT(`${n} opens`,B=>{jCall(B,"cool");B.run(4);const a=jRun(B,"co");jPut(B,i?"lp":"hp",{fail:true});B.run(4);return !a?[false,"The compressor never ran."]:jRun(B,"co")?[false,`The compressor runs on. ${n} has to lie in series with the coil CC.`]:yn(jRun(B,"bl"),"The compressor stops, the blower runs on.","The blower stops as well. It needs a line of its own.")})),
  jT("Fan switch ON, no call",B=>{jCall(B,"off","on");B.run(4);return yn(jRun(B,"bl")&&!jRun(B,"co"),"Only the blower runs.",jRun(B,"co")?"The compressor runs too.":"The blower stands still. TSTAT G has to feed FR.")})],
 hints:["Two loads, two lines: one for the coil CC, one for the coil FR.","TSTAT Y, then both pressure switches, then CC.","TSTAT G and FR make the second line."],
 done:"The thermostat and the pressure switches carry a few hundred milliamps at 24 V. The contactor's own contacts carry the 13 A of the compressor at 240 V."},

{n:"Fix it: two coils",h:"Nothing pulls in",v:240,cols:6,fix:true,env:{Tout:90,room:80},
 ask:"Somebody has drawn this. On a call for cooling the compressor and the blower should run, but both relays only buzz. Press <b>Run</b> and measure if you like, then put it right.",
 parts:COOLP+`
ty ty TSTAT
hp hps HPS
cc mcoil CC
fr coil FR`,rungs:COOL+"\n24:\nty hp fr cc",keep:COOL,sol:COOL+"\n24:\nty (hp cc)|fr",
 tests:[jT("The thermostat calls for cooling",B=>{jCall(B,"cool");B.run(4);const a=jRun(B,"co"),b=jRun(B,"bl"),v=k=>vlt(sV(B,k));return yn(a&&b,`CC and FR get ${v("cc")} each and pull in.`,a||b?`The ${a?"blower":"compressor"} stands still.`:`Nothing pulls in: CC gets ${onP(B,"cc")?v("cc"):"nothing"}, FR ${onP(B,"fr")?v("fr"):"nothing"}. They share the 24 V.`)}),
  jT("No call",B=>{jCall(B,"off");B.run(4);return yn(!jRun(B,"co")&&!jRun(B,"bl"),"Everything stands still.","Something runs although the thermostat doesn't call.")}),
  jT("HPS opens",B=>{jCall(B,"cool");B.run(4);const a=jRun(B,"co");jPut(B,"hp",{fail:true});B.run(4);return !a?[false,"The compressor never ran."]:yn(!jRun(B,"co"),"The compressor stops.","The compressor runs on. HPS has to lie in series with the coil CC.")})],
 hints:["Two loads in one line share the voltage. Each of these coils gets only a part of the 24 V.","Take FR off its place and put it <b>beside</b> CC, or beside HPS and CC."],
 done:"Loads never lie in series. Each one gets a way of its own to both rails, and with it the full voltage. An exception with a purpose is the lockout relay."},

{n:"Never together",h:"Heating and cooling, never together",v:24,cols:5,
 ask:"The switches HEAT and COOL pull in the relays HR and CR. When both are on, only the one that came first may be in. The other one has to wait.",
 parts:`sh sw HEAT
sc sw COOL
cn nc CR
hn nc HR
hr coil HR
cr coil CR`,rungs:"",sol:"sh cn hr\nsc hn cr",
 tests:[jT("Only HEAT is on",B=>{jPut(B,"sh",{in:true});B.run(2);return yn(jIn(B,"hr")&&!jIn(B,"cr"),"HR pulls in, CR stays out.",jIn(B,"cr")?"CR pulls in as well.":"HR doesn't pull in.")}),
  jT("Only COOL is on",B=>{jPut(B,"sc",{in:true});B.run(2);return yn(jIn(B,"cr")&&!jIn(B,"hr"),"CR pulls in, HR stays out.",jIn(B,"hr")?"HR pulls in as well.":"CR doesn't pull in.")}),
  jT("HEAT first, then COOL",B=>{jPut(B,"sh",{in:true});B.run(2);const a=jIn(B,"hr");jPut(B,"sc",{in:true});B.run(2);return !a?[false,"HR never pulled in."]:yn(jIn(B,"hr")&&!jIn(B,"cr"),"HR stays in and keeps CR out.",jIn(B,"cr")?"Both are in. A closed contact of HR has to lie in the line of CR.":"HR has dropped out.")}),
  jT("COOL first, then HEAT",B=>{jPut(B,"sc",{in:true});B.run(2);const a=jIn(B,"cr");jPut(B,"sh",{in:true});B.run(2);return !a?[false,"CR never pulled in."]:yn(jIn(B,"cr")&&!jIn(B,"hr"),"CR stays in and keeps HR out.",jIn(B,"hr")?"Both are in. A closed contact of CR has to lie in the line of HR.":"CR has dropped out.")}),
  jT("Then the first one goes off",B=>{jPut(B,"sh",{in:true});B.run(1);jPut(B,"sc",{in:true});B.run(1);jPut(B,"sh",{in:false});B.run(2);return yn(jIn(B,"cr")&&!jIn(B,"hr"),"HR drops out, and now CR pulls in.","CR doesn't pull in, although HR is off.")})],
 hints:["Each line has a switch, a contact of the other relay, and a coil.","The contact has to be closed as long as the other relay is out. Look at the names under the symbols: CR goes in front of HR."],
 done:"This is an interlock. Each relay holds the other one's line open. You find the same thing on heat pumps, reversing motors, and between a boiler and a chiller on one pipe."},

{n:"Air before heat",h:"No electric heat without air",v:240,cols:6,env:{Tout:30,room:64},
 ask:"On a call for heat the blower starts at once. The heat strip comes on only when AIR PS has proven that air moves, and LIMIT can switch it off. The blower keeps running when LIMIT opens.",
 parts:`f1 no FR
bl blower BLOWER
h1 no HC
hs strip HEAT
xf xfmr TRANS
tw tw TSTAT
fr coil FR
ap aps AIR PS
li lim LIMIT
hc mcoil HC`,rungs:"f1 bl\nh1 hs\nxf",sol:"f1 bl\nh1 hs\nxf\n24:\ntw fr|(ap li hc)",st:{hs:{v:240}},
 tests:[jT("The thermostat calls for heat",B=>{jCall(B,"heat");B.run(8);const a=jRun(B,"bl"),b=jHeat(B,"hs");return yn(a&&b,"The blower starts, AIR PS closes, the heat strip glows.",a?"The heat strip stays cold.":"The blower stands still.")}),
  jT("The blower is burnt out",B=>{jPut(B,"bl",{open:true});jCall(B,"heat");B.run(8);return yn(!jHeat(B,"hs"),"No air, no heat.","The heat strip glows without any air. That is how fires start.")}),
  jT("LIMIT opens",B=>{jCall(B,"heat");B.run(8);const a=jHeat(B,"hs");jPut(B,"li",{fail:true});B.run(3);return !a?[false,"The heat strip never came on."]:jHeat(B,"hs")?[false,"The heat strip glows on. LIMIT has to lie in the line of HC."]:yn(jRun(B,"bl"),"The heat goes off, and the blower cools the strip down.","The blower stops as well. The strip is still hot, so it has to run on.")}),
  jT("No call",B=>{jCall(B,"heat");B.run(2);jCall(B,"off");B.run(8);return yn(!jRun(B,"bl")&&!jHeat(B,"hs"),"Both are off.","Something is on although the thermostat doesn't call.")})],
 hints:["Two coils have to work: FR for the blower, HC for the heat. Both hang on TSTAT W.","FR gets the voltage straight from TSTAT W. In front of HC lie AIR PS and LIMIT.","Put FR on the line with TSTAT W, and the other three on a branch beside FR."],
 done:"A relay that has pulled in doesn't prove that air moves, and neither does a motor that runs. A switch in the air stream does. Makers of duct heaters say it in capitals: never without airflow."},

{n:"The blower runs on",h:"The blower runs on after the call",v:240,cols:6,env:{Tout:90,room:80},
 ask:"With the call for cooling the blower starts at once. When the call ends, it runs on for a minute and brings the last cold into the rooms. TD is a timer that waits when it stops.",
 parts:COOLP+`
ty ty TSTAT
cc mcoil CC
tg tg TSTAT
td tdo TD
t1 tno TD
fr coil FR`,rungs:COOL+"\n24:\nty cc",sol:COOL+"\n24:\nty cc\ntg td\nt1 fr",st:{td:{s:60}},set:{td:["s"]},
 tests:[jT("The thermostat calls for cooling",B=>{jCall(B,"cool");B.run(4);return yn(jRun(B,"bl"),"The blower starts at once.","The blower stands still.")}),
  jT("30 s after the call has ended",B=>{jCall(B,"cool");B.run(10);const a=jRun(B,"bl");jCall(B,"off");B.run(30);return !a?[false,"The blower never ran."]:jRun(B,"co")?[false,"The compressor is still running."]:yn(jRun(B,"bl"),"The compressor has stopped, the blower runs on.","The blower has stopped together with the compressor. The contact of the timer has to feed FR.")}),
  jT("90 s after the call has ended",B=>{jCall(B,"cool");B.run(10);const a=jRun(B,"bl");jCall(B,"off");B.run(90);return !a?[false,"The blower never ran."]:yn(!jRun(B,"bl"),"Now the blower is off as well.","The blower is still running.")})],
 hints:["TSTAT G doesn't feed FR any more. It feeds the timer.","The contact of TD opens late: its arrow points down. That contact feeds FR."],
 done:"Look at the arrow of a timed contact. It points the way in which it moves late. Down: it closes at once and opens late."},

{n:"Fix it: HAND",h:"HAND goes around the safeties",v:120,cols:7,fix:true,env:{kind:"vent",Tout:15,duct:70,lift:50},
 ask:"In AUTO this fan stops on smoke and before the coils freeze. In HAND it runs on, whatever happens. Move SMOKE and FREEZE so that nobody can go around them.",
 parts:`m1 no M
fa exh FAN
ho hand HOA
au auto HOA
tc tclk CLOCK
sd sd SMOKE
fz fzs FREEZE
mc mcoil M`,rungs:"m1 fa\nho|(au tc sd fz) mc",keep:"m1 fa",sol:"m1 fa\nho|(au tc) sd fz mc",st:{ho:{pos:"AUTO"},au:{pos:"AUTO"}},
 tests:[...["HAND","AUTO"].map(q=>jT(`${q}: the fan runs`,B=>{T.hand.turn(B.key("ho"),q,B);B.changed();B.run(3);return yn(jRun(B,"fa"),"FAN runs.","FAN stands still.")})),
  jT("AUTO: the clock opens",B=>{jPut(B,"tc",{in:false});B.run(3);return yn(!jRun(B,"fa"),"FAN stands still.","FAN runs, although the clock is open.")}),
  jT("HAND: the clock opens",B=>{T.hand.turn(B.key("ho"),"HAND",B);jPut(B,"tc",{in:false});B.run(3);return yn(jRun(B,"fa"),"FAN runs. That is what HAND is for.","FAN stands still. In HAND the clock must not stop it.")}),
  jT("OFF",B=>{T.hand.turn(B.key("ho"),"OFF",B);B.changed();B.run(3);return yn(!jRun(B,"fa"),"FAN stands still.","FAN runs with the selector on OFF.")}),
  ...["HAND","AUTO"].flatMap(q=>[["Smoke in the duct","sd"],["The air behind the coil gets too cold","fz"]].map(([t,k])=>jT(`${q}: ${low1st(t)}`,B=>{T.hand.turn(B.key("ho"),q,B);B.changed();B.run(3);const a=jRun(B,"fa");jPut(B,k,{fail:true});B.run(3);return !a?[false,"It never ran."]:yn(!jRun(B,"fa"),"FAN stops.",`FAN runs on. There is a way around ${k==="sd"?"SMOKE":"FREEZE"}.`)})))],
 hints:["Follow the way from L1 to the coil with the selector on HAND. Which contacts are on it?","Both safeties have to lie behind the place where the two ways meet again."],
 done:"HAND is there for testing. It may go around the clock and the thermostat, but never around a safety. If you find a unit drawn like the first one, tell somebody."},

{n:"Wait before a restart",h:"Five minutes between stop and start",v:240,cols:6,env:{Tout:90,room:80},
 ask:"After every stop the compressor waits 5 min, until the pressures have evened out. The very first call starts it at once. TD is a timer that waits when it stops, and its closed contact opens at once.",
 parts:COOLP.replace("\nf1 no FR\nbl blower BLOWER","")+`
ty ty TSTAT
hp hps HPS
tc tnc TD
ca no CC
cc mcoil CC
cb no CC
td tdo TD`,rungs:"c1 co|cf c2\nxf",sol:"c1 co|cf c2\nxf\n24:\nty hp tc|ca cc\ncb td",st:{td:{s:300}},
 tests:[jT("The first call",B=>{jCall(B,"cool");B.run(5);return yn(jRun(B,"co"),"The compressor starts at once.",onP(B,"cc")?`CC doesn't stay in. When TD opens its contact, something else has to hold CC.`:"There is no coil CC yet.")}),
  jT("It runs for ten minutes",B=>{jCall(B,"cool");B.run(600);return yn(jRun(B,"co"),"The compressor still runs.","The compressor has stopped by itself.")}),
  jT("The thermostat opens for 10 s and calls again",B=>{jCall(B,"cool");B.run(120);const a=jRun(B,"co");jCall(B,"off");B.run(10);const b=!jRun(B,"co");jCall(B,"cool");B.run(60);return !a?[false,"The compressor never ran."]:!b?[false,"It doesn't stop when the thermostat opens."]:yn(!jRun(B,"co"),"The compressor waits.","The compressor starts again right away, against the full pressure.")}),
  jT("5 min after the stop",B=>{jCall(B,"cool");B.run(120);const a=jRun(B,"co");jCall(B,"off");B.run(10);jCall(B,"cool");B.run(300);return !a?[false,"The compressor never ran."]:yn(jRun(B,"co"),"The time is up, and the compressor starts by itself.","It doesn't start any more.")}),
  jT("HPS opens",B=>{jCall(B,"cool");B.run(5);const a=jRun(B,"co");jPut(B,"hp",{fail:true});B.run(3);return !a?[false,"The compressor never ran."]:yn(!jRun(B,"co"),"The compressor stops.","The compressor runs on. HPS has to lie in series with everything that feeds CC.")})],
 hints:["The timer has to know when the compressor runs: let a contact of CC feed TD.","The closed contact of TD lies in the line of CC. It opens as soon as CC is in, so a second contact of CC has to lie beside it.","Line one: TSTAT Y, HPS, TD with CC beside it, and the coil CC. Line two: CC and the coil TD."],
 done:"The closed contact of TD only lets CC start, and the contact beside it lets CC go on. When CC drops out, both are open, and TD keeps its own open for 5 min."},

{n:"One trip is enough",h:"A lockout relay",v:240,cols:6,env:{Tout:90,room:80},
 ask:"When HPS or LPS opens, the compressor stays off, even when the switch closes again, and LOCKOUT is lit. Turning the thermostat off and on resets it. LR has a coil with many ohms.",
 series:1,parts:COOLP.replace("\nf1 no FR\nbl blower BLOWER","")+`
ty ty TSTAT
lx nc LR
hp hps HPS
lp lps LPS
lr lock LR
cc mcoil CC
l1 no LR
ll lamp LOCKOUT`,rungs:"c1 co|cf c2\nxf",sol:"c1 co|cf c2\nxf\n24:\nty (lx hp lp)|lr cc\nl1 ll",st:{ll:{c:"amber"}},
 tests:[jT("The thermostat calls",B=>{jCall(B,"cool");B.run(5);return !jRun(B,"co")||jIn(B,"lr")?[false,jIn(B,"lr")?"LR pulls in right away. As long as the switches are closed they have to be a way around its coil.":"The compressor doesn't run."]:yn(!onP(B,"ll")||!sLit(B,"ll"),"The compressor runs, LR stays out, LOCKOUT is dark.","The compressor runs, but LOCKOUT is lit although nothing is wrong. A contact of LR has to lie in its line.")}),
  jT("No call",B=>{jCall(B,"off");B.run(5);return yn(!jRun(B,"co"),"The compressor stands still.","The compressor runs although the thermostat doesn't call.")}),
  ...["HPS","LPS"].map((n,i)=>jT(`${n} opens`,B=>{jCall(B,"cool");B.run(5);const a=jRun(B,"co");jPut(B,i?"lp":"hp",{fail:true});B.run(3);return !a?[false,"The compressor never ran."]:jRun(B,"co")?[false,"The compressor runs on."]:yn(sLit(B,"ll")&&onP(B,"ll"),"The compressor stops, LR pulls in, and LOCKOUT is lit.","The compressor stops, but LOCKOUT stays dark.")})),
  jT("HPS closes again",B=>{jCall(B,"cool");B.run(5);const a=jRun(B,"co");jPut(B,"hp",{fail:true});B.run(3);jPut(B,"hp",{fail:false});B.run(5);return !a?[false,"The compressor never ran."]:yn(!jRun(B,"co")&&jIn(B,"lr"),"LR holds itself. The compressor stays off.","The compressor starts again. LR has to open the way through the switches with a contact of its own.")}),
  jT("Thermostat off and on",B=>{jCall(B,"cool");B.run(5);jPut(B,"hp",{fail:true});B.run(3);const a=jIn(B,"lr");jPut(B,"hp",{fail:false});jCall(B,"off");B.run(3);jCall(B,"cool");B.run(5);return !a?[false,"LR never pulled in."]:yn(jRun(B,"co")&&!jIn(B,"lr"),"LR has let go, and the compressor runs again.","It is still locked out. LR has to get its voltage through the thermostat.")})],
 hints:["This is the one circuit where two coils lie in series on purpose: LR and CC.","LR lies beside the safety switches. While they are closed, it has the same voltage on both ends and stays out.","A closed contact of LR goes in series with the switches, on their branch. An open one lights LOCKOUT."],
 done:"With a switch open the only way to CC leads through LR. LR has about twenty times the ohms of CC, so it takes nearly all of the voltage and pulls in, and CC drops out. LR has then opened the way through the switches, so nothing changes when they close again."},

{n:"Silence the horn",h:"An alarm that can be silenced",v:120,cols:6,
 ask:"When the water in the boiler is too low, ALARM lights up and HORN sounds. A push on SILENCE stops the horn, and it stays silent, but the light stays on. The next alarm has to sound again.",
 parts:`la lwn LWCO
ll lamp ALARM
kc nc AK
hn horn HORN
sb pbno SILENCE
ka no AK
ak coil AK`,rungs:"",sol:"la ll|(kc hn)|(sb|ka ak)",st:{ll:{c:"red"}},
 tests:[jT("Enough water",B=>{B.run(3);return yn(!sLit(B,"ll")&&!jHeat(B,"hn"),"Dark and silent.","There is an alarm although nothing is wrong.")}),
  jT("Too little water",B=>{B.env.low=true;B.run(3);const a=onP(B,"ll")&&sLit(B,"ll"),b=jHeat(B,"hn");return yn(a&&b,"ALARM is lit, HORN sounds.",a?"HORN is silent.":"ALARM stays dark.")}),
  jT("Push SILENCE and let go",B=>{B.env.low=true;B.run(3);const a=jHeat(B,"hn");ladTap(B,"sb");B.run(4);return !a?[false,"HORN never sounded."]:jHeat(B,"hn")?[false,"HORN sounds again as soon as you let go. AK has to hold itself."]:yn(sLit(B,"ll"),"HORN is silent, ALARM is still lit.","The light has gone out as well. Nobody would know that something is wrong.")}),
  jT("The water is back, then too low again",B=>{B.env.low=true;B.run(3);ladTap(B,"sb");B.run(4);B.env.low=false;B.run(3);const q=jHeat(B,"hn")||sLit(B,"ll")||jIn(B,"ak");B.env.low=true;B.run(3);return q?[false,"Something is still on, although the water is back. AK has to get its voltage through LWCO."]:yn(jHeat(B,"hn"),"HORN sounds for the new alarm.","HORN stays silent for the new alarm.")})],
 hints:["Everything hangs on LWCO: the light, the horn and the relay AK.","A closed contact of AK lies in front of HORN.","SILENCE pulls AK in, and an open contact of AK beside SILENCE holds it. It is the same as START and its holding contact."],
 done:"AK holds itself as long as the alarm lasts. When the trouble is over, it lets go, and the horn is ready for the next time."},

{n:"Standby pump",h:"A second pump takes over",v:120,cols:7,env:{kind:"flow"},
 ask:"With ENABLE on, pump 1 runs. If no water flows for 15 s, FR pulls in and holds itself: pump 1 stops and pump 2 starts. Only RESET brings pump 1 back. FLOW opens when water flows.",
 parts:`m1 no P1
u1 pump PUMP 1
m2 no P2
u2 pump PUMP 2
en sw ENABLE
f1 nc FR
p1 mcoil P1
f2 no FR
p2 mcoil P2
fn fsn FLOW
td td TD
t1 tno TD
f3 no FR
rs pbnc RESET
fr coil FR`,rungs:"m1 u1\nm2 u2",sol:"m1 u1\nm2 u2\nen (f1 p1)|(f2 p2)|(fn td)\nt1|f3 rs fr",st:{td:{s:15}},
 tests:[jT("ENABLE on",B=>{jPut(B,"en",{in:true});B.run(6);const a=jRun(B,"u1"),b=jRun(B,"u2");return yn(a&&!b,"Pump 1 runs, pump 2 waits.",b?a?"Both pumps run.":"Pump 2 runs instead of pump 1.":"Pump 1 stands still.")}),
  jT("Water flows for a minute",B=>{jPut(B,"en",{in:true});B.run(60);return yn(jRun(B,"u1")&&!jIn(B,"fr"),"FLOW is open, TD doesn't count, FR stays out.","FR has pulled in although water flows. FLOW has to feed TD.")}),
  jT("The coupling of pump 1 breaks",B=>{jPut(B,"en",{in:true});B.run(8);const a=jRun(B,"u1");jPut(B,"u1",{slip:true});B.run(20);return !a?[false,"Pump 1 never ran."]:!jRun(B,"u2")?[false,"20 s later pump 2 still stands."]:yn(!jRun(B,"u1"),"After 15 s pump 2 takes over, and pump 1 stops.","Pump 2 runs, but pump 1 runs on as well.")}),
  jT("Pump 1 is repaired, nobody pushes RESET",B=>{jPut(B,"en",{in:true});B.run(8);jPut(B,"u1",{slip:true});B.run(22);const a=jRun(B,"u2");jPut(B,"u1",{slip:false});B.run(30);return !a?[false,"Pump 2 never ran."]:yn(jRun(B,"u2")&&!jRun(B,"u1"),"FR holds itself, pump 2 runs on.","It has gone back to pump 1 by itself. FR has to hold itself with a contact beside that of TD.")}),
  jT("RESET",B=>{jPut(B,"en",{in:true});B.run(8);jPut(B,"u1",{slip:true});B.run(22);const a=jRun(B,"u2");jPut(B,"u1",{slip:false});ladTap(B,"rs",1);B.run(6);return !a?[false,"Pump 2 never ran."]:yn(jRun(B,"u1")&&!jRun(B,"u2"),"FR lets go, and pump 1 runs again.","Pump 1 doesn't come back.")}),
  jT("ENABLE off",B=>{jPut(B,"en",{in:true});B.run(8);jPut(B,"en",{in:false});B.run(25);return yn(!jRun(B,"u1")&&!jRun(B,"u2"),"Both pumps stand still.","A pump runs on.")})],
 hints:["Three things hang on ENABLE: P1, P2 and the timer TD. Each one has a contact in front of it.","FR's closed contact lies in front of P1, its open one in front of P2, FLOW in front of TD.","FR has a line of its own: TD's contact with a contact of FR beside it, then RESET, then the coil."],
 done:"The flow switch watches what counts, the water. A light on the motor starter would only say that the starter has pulled in. And because FR holds itself, somebody has to come and look at pump 1."}
];

/* ---------- a job on the bench ---------- */
const jobKeys=s=>(s||"").replace(/24:/g,"").match(/[^\s()|]+/g)||[],jobGiven=J=>jobKeys(J.fix?J.keep:J.rungs);
/* its board at the start. solved: with one right drawing on it */
function jobLoad(B,J,solved){ladMk(B,{v:J.v,cols:J.cols},J.parts,solved?J.sol:J.rungs,JSON.parse(JSON.stringify(J.st||{})));jobGiven(J).forEach(k=>{B.key(k).given=true});B.env=newEnv(J.env||{});B.world=ladWorld;if(J.v===240)B.doc.only="lo";docRoom(B);docWire(B);jOn(B,false);return B}
/* the learner's drawing and settings on new parts */
const jobFresh=(B,J)=>{const C=jobLoad(mkBoard(),J);C.doc=JSON.parse(JSON.stringify(B.doc));C.parts.forEach(p=>{const q=B.byId(p.id);if(q&&q.st.v!==undefined)p.st.v=q.st.v});Object.keys(J.set||{}).forEach(k=>J.set[k].forEach(s=>{C.key(k).st[s]=B.key(k).st[s]}));docWire(C);return C};
JOBS.forEach(J=>{J.tests=[...J.tests,jDraw(J)].map(([t,f])=>({t,run:B=>f(jobFresh(B,J))}))});
/* "Show me": the right drawing with its first n parts besides those that were given. Gives the last one of them, null when there are no more */
/* the parts as they are before anything has happened to them, on the drawing as it is */
function jobRest(B,J){const C=jobFresh(B,J);B.parts.forEach(p=>{const q=C.byId(p.id);if(q)p.st=q.st});B.env=C.env;B.simT=0;B.todo=[];B.msgs=[];B.changed()}
function jobStage(B,J,n){const fix=jobGiven(J),l=jobKeys(J.sol).filter(k=>!fix.includes(k));if(n>l.length)return null;const C=jobLoad(mkBoard(),J,true),d=B.doc=C.doc,on=new Set([...fix,...l.slice(0,n)].map(k=>B.key(k).id));
 d.rungs.forEach((g,r)=>{[g,...g.b].forEach(w=>{w.c=w.c.map(id=>on.has(id)?id:0)});DOC.tidy(d,r)});d.rungs=d.rungs.filter((g,r)=>!dBlank(d,r,-1));C.parts.forEach(p=>{const q=B.byId(p.id);if(q&&p.st.v!==undefined)q.st.v=p.st.v});docRoom(B);docWire(B);return n?B.key(l[n-1]):null}
