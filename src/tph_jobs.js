/* ============ 3-PHASE PAGE: the build jobs ============ (JOBS is explained in wire_jobs.js, the helpers are in wire_mk.js, wire_tools.js and tph_sys.js) */
/* wires that many jobs bring along: breaker to contactor, contactor to motor, and the control transformer as far as its fuse */
const J3IN=`pa.L1 di.L1 br
pa.L2 di.L2 or
pa.L3 di.L3 ye
di.T1 cc.L1 br
di.T2 cc.L2 or
di.T3 cc.L3 ye
`,J3OUT=`cc.T1 ol.L1 br
cc.T2 ol.L2 or
cc.T3 ol.L3 ye
ol.T1 mo.T1 br
ol.T2 mo.T2 or
ol.T3 mo.T3 ye
`,J3TR=`cc.L1 fu.1 br
cc.L2 fu.3 or
fu.2 tr.H1 br
fu.4 tr.H4 or
tr.H3 tr.H2 bk
tr.X1 fc.1 rd
`,J3BOX=(mo,more)=>`pa panel3 20 40 Panel
di fdisc3 290 60 Fused disconnect
cc cont3 290 280 Contactor M
ol ol3 290 470 Overload relay
mo m3 -10 560 ${mo}
fu fh2 580 70 Primary fuses
tr cpt 550 220 Control transformer
fc fh1 570 380 Control fuse
${more}`,J3Z=t=>[{x:270,y:16,w:480,h:570,t:"Combination starter"},{x:0,y:530,w:262,h:240,t}];
/* a finger on a button for half a second, then t seconds */
const jTap=(B,b,t=1,k="st")=>{B.key(k).st.in=b;B.changed();B.run(.5);B.key(k).st.in=false;B.changed();if(t)B.run(t)};
const jIn=(B,k="cc")=>shut3(B.key(k)),jW=(B,k="mo")=>(B.key(k).st.w||0)*(B.key(k).st.ar||1),jAnd=l=>l.length<2?l.join(""):l.slice(0,-1).join(", ")+" and "+l[l.length-1];
/* volts between the three legs at three terminals of a part */
const jLegs=(B,k,l)=>[[0,1],[1,2],[2,0]].map(([a,b])=>B.v(B.key(k),l[a],l[b])),jLegT=(l,v)=>[[0,1],[1,2],[2,0]].map(([a,b],i)=>`${l[a]}-${l[b]} ${vlt(v[i])}`).join(", ");
/* what is wrong with a motor that should be running now, or nothing */
const jMot=(B,{k="mo",ol="ol",n="The motor",back,cc="cc",no}={})=>{const p=B.key(k),s=p.st,w=jW(B,k),t=jBad(B),L=T[p.type].pt.slice(0,3),off=L.filter(q=>!B.isWired(p,q)),h=ol?legA(B,ol):[1,1,1];
 if(t)return t;if(cc&&!jIn(B,cc))return `${B.key(cc).label} doesn't stay in. Its coil gets ${jV(B,cc,"A1","A2")}. ${no||""}`.trim();if(off.length)return `Nothing is wired to ${jAnd(off)} of the motor yet.`;
 if(s.hum)return `${n} only hums at ${amp(Math.max(...h))} and doesn't turn. Between its leads: ${jLegT(L,jLegs(B,k,L))}.`;if(Math.abs(w)<.45)return `${n} doesn't get going. Between its leads: ${jLegT(L,jLegs(B,k,L))}.`;
 if(w<0!==!!back)return `${n} turns ${w<0?"backward":"forward"}. ${back?"Backward":"Forward"} is what it should do: any two of its three legs have to change places.`;
 return Math.min(...h)<Math.max(...h)*.6?`${n} runs, but the heaters of ${ol==="ol"?"the overload relay":B.key(ol).label} carry ${amps3(h)}. A leg that goes around its heater isn't protected.`:""};
const jRun=(B,k="mo",ol="ol")=>`${Math.round(Math.abs(jW(B,k))*1800).toLocaleString("en-US")} rpm and ${amps3(legA(B,ol))} in the three legs`;
/* a rotor that can't turn: the relay has to open the contactor, and nothing may burn */
const jJam=(B,{k="mo",ol="ol",cc="cc",go=B=>jTap(B,"start",0),n="The motor"}={})=>{jOn(B);B.key(k).st.stuck=true;go(B);B.run(1);const a=Math.max(...legA(B,ol)),t=jBad(B);if(t)return [false,t];if(!jIn(B,cc))return [false,`${B.key(cc).label} doesn't pull in, so there is nothing to protect yet.`];if(a<1)return [false,"No current runs through the overload relay."];
 let s=1;while(s<60&&!B.key(ol).st.trip){B.run(1);s++}if(!B.key(ol).st.trip)return [false,jBad(B)||"The overload relay never trips: the motor's current doesn't go through all of its heaters."];B.run(2);return jIn(B,cc)?[false,`The relay tripped after ${s} seconds, but the contactor stays in. Its contact 95-96 has to be in the coil's circuit.`]:[true,`${amp(a)} through the heaters. After ${s} seconds the relay trips and the contactor lets go.`]};
const jDead=(B,k,l,what)=>{const g=Math.max(...l.map(t=>jG(B,k+"."+t)));return g>30?`${what} still has ${Math.round(g)} V to ground.`:""};

const JOBS=[
{n:"Motor circuit",h:"Three legs to a pump",
 ask:"The control circuit is done. Now carry the three legs from the disconnect through the contactor and the overload relay to the pump. It has to turn the way its arrow points.",
 parts:J3BOX("Pump motor","st sta2 580 600 Station"),st:{pa:{amps:40},di:{amps:25},ol:{dial:12.3},mo:{hp:10,dr:"pump"}},zones:J3Z("Pump room"),
 given:`pa.L1 di.L1 br
pa.L2 di.L2 or
pa.L3 di.L3 ye
${J3TR}fc.2 st.1 rd
st.2 st.3 rd
st.4 cc.A1 rd
st.3 cc.13 rd
cc.14 cc.A1 rd
cc.A2 ol.95 wh
ol.96 tr.X2 wh`,
 sol:["di.T1 cc.L1 br","di.T2 cc.L2 or","di.T3 cc.L3 ye","cc.T1 ol.L1 br","cc.T2 ol.L2 or","cc.T3 ol.L3 ye","ol.T1 mo.T1 br","ol.T2 mo.T2 or","ol.T3 mo.T3 ye"],
 tests:[["Disconnect on, contactor out",B=>{jOn(B);B.run(1);const t=jBad(B),v=jLegs(B,"cc",PLN);if(t)return [false,t];if(Math.min(...v)<400)return [false,`At the top of the contactor: ${jLegT(PLN,v)}. All three pairs should have 480 V.`];const d=jDead(B,"mo",PTN,"The contactor is out, but the motor");return d?[false,d+" One leg goes around the contactor."]:[true,"480 V between all three legs at the contactor, and the motor is dead."]}],
  ["Press START",B=>{jOn(B);B.run(1);jTap(B,"start",5);const t=jMot(B,{n:"The pump"});return t?[false,t]:[true,`The pump turns the right way: ${jRun(B)}.`]}],
  ["Block the pump",B=>jJam(B)],
  ["Open the disconnect",B=>{jOn(B);B.key("di").st.on=false;B.changed();B.run(1);const t=jDead(B,"cc",PLN,"With the disconnect open the contactor")||jDead(B,"mo",PTN,"With the disconnect open the motor");return t?[false,t+" One leg goes around the disconnect."]:[true,"Everything behind the disconnect is dead."]}]],
 hints:["Each leg keeps its own lane: 1 to 1, 2 to 2, 3 to 3, all the way down.","From the bottom of the disconnect to the top of the contactor, from its bottom to the top of the overload relay, and from there to the motor's box.","If the pump turns backward, change any two of its three wires. Which two doesn't matter."],
 done:"Each leg goes through a blade, a fuse, a contact and a heater of its own. When one leg is missing you look for it in this order, and it is always one of these four or a wire between them."},

{n:"480 V transformer",h:"A control transformer on 480 V",
 ask:"This transformer has two 240 V windings on its high side, H1-H2 and H3-H4. Connect it to L1 and L2 of the 480 V panel through the two primary fuses, and feed the 120 V light from X1 through the control fuse. X2 is the grounded side.",
 parts:`pa panel3 20 60 Panel
fu fh2 330 60 Primary fuses
tr cpt 290 270 Control transformer
fc fh1 520 330 Control fuse
la lamp 660 380 Light`,st:{pa:{amps:15},la:{v:120}},given:"",
 sol:["pa.L1 fu.1 br","pa.L2 fu.3 or","fu.2 tr.H1 br","fu.4 tr.H4 or","tr.H3 tr.H2 bk","tr.X1 fc.1 rd","fc.2 la.1 rd","la.2 tr.X2 wh"],
 tests:[["The control voltage",B=>{jOn(B);B.run(4);const f=B.key("fu").st,x=B.key("tr"),v=B.v(x,"X1","X2"),w=Math.max(B.v(x,"H1","H2"),B.v(x,"H3","H4"));if(f.b1||f.b2||x.st.burnt)return [false,"A primary fuse blew. Each of the two windings is made for 240 V, and one of them got more than that. For 480 V they have to share: one behind the other."];const t=jBad(B);if(t)return [false,t];return v>108&&v<132?[true,`${v.toFixed(0)} V between X1 and X2. Each half of the high side has ${w.toFixed(0)} V.`]:[false,v<5?"0 V between X1 and X2. There is no complete way from L1 through both windings to L2.":`${v.toFixed(0)} V between X1 and X2 instead of about 120 V.`]}],
  ["The light",B=>{jOn(B);B.run(2);const l=B.key("la").st;return jBad(B)?[false,jBad(B)]:l.l>.85?[true,`It gets ${jV(B,"la","1","2")} and is bright.`]:[false,`It gets ${jV(B,"la","1","2")}.`]}],
  ["Take out one primary fuse, then the other",B=>{jOn(B);B.run(1);if(B.v(B.key("tr"),"X1","X2")<60)return [false,"The transformer gives no voltage yet."];for(const n of [1,2]){B.key("fu").st["b"+n]=true;B.changed();B.run(1);const v=B.v(B.key("tr"),"X1","X2");B.key("fu").st["b"+n]=false;B.changed();B.run(1);if(v>10)return [false,`FU${n} is out, and there are still ${v.toFixed(0)} V between X1 and X2. A leg goes around its fuse.`]}return [true,"Without either of them the transformer is dead. Both legs are fused."]}],
  ["Short the light",B=>{jOn(B);B.run(1);const a=B.key("la");if(B.v(a,"1","2")<60)return [false,"The light gets no voltage yet."];B.join(a,"1",a,"2","bk");B.run(8);const x=B.key("tr").st,c=B.key("fc").st,f=B.key("fu").st;return x.burnt?[false,"The transformer burned out. The control fuse has to be right behind X1, so that everything goes through it."]:c.b1?[true,"The control fuse blows, and the transformer survives."]:[false,f.b1||f.b2?"A primary fuse blew. The control fuse should have been in the way of that current.":"No fuse opened."]}]],
 hints:["For 480 V the two 240 V windings stand one behind the other. The current goes through both of them.","In at H1, out at H2, over to H3, out at H4. One short strap from H3 to H2 does it, and that is why these two terminals sit side by side.","X1 goes to the control fuse, from there to the light, and from the light home to X2."],
 done:"One behind the other for 480 V, side by side for 240 V. A transformer strapped for 240 V on a 480 V line blows its fuses at once. One strapped for 480 V on a 240 V line gives 60 V, and the contactors only buzz."},

{n:"240 V, high leg",h:"240 V delta with a high leg",
 ask:"An older shop: 240 V between any two legs, and one of the legs is the high leg. Strap the control transformer for 240 V and feed the pilot light from it. The 120 V work light hangs directly on the panel, on one leg and the neutral, through its own fuse. Pick the right leg.",
 parts:`pa panel3 20 60 Panel
fu fh2 350 60 Primary fuses
tr cpt 310 270 Control transformer
fc fh1 540 330 Control fuse
la lamp 660 380 Pilot light
f2 fh1 60 300 Light fuse
wl lamp 130 470 Work light`,st:{pa:{amps:15,v:240},la:{v:120},wl:{v:120},f2:{amps:3}},given:"",
 sol:["pa.L1 fu.1 bk","pa.L3 fu.3 bl","fu.2 tr.H1 bk","fu.4 tr.H4 bl","tr.H1 tr.H3 bk","tr.H2 tr.H4 bl","tr.X1 fc.1 rd","fc.2 la.1 rd","la.2 tr.X2 wh","pa.L1 f2.1 bk","f2.2 wl.1 bk","wl.2 pa.N wh"],
 tests:[["The control voltage",B=>{jOn(B);B.run(3);const x=B.key("tr"),f=B.key("fu").st,v=B.v(x,"X1","X2");return v>108&&v<132?[true,`${v.toFixed(0)} V between X1 and X2.`]:f.b1||f.b2||x.st.burnt?[false,jBad(B)||"A primary fuse blew."]:v>50&&v<75?[false,`Only ${v.toFixed(0)} V. The two windings stand one behind the other, as for 480 V. On 240 V they belong side by side: H1 with H3, and H2 with H4.`]:[false,v<5?"0 V between X1 and X2. Each winding needs one leg at each end.":`${v.toFixed(0)} V between X1 and X2 instead of about 120 V.`]}],
  ["The pilot light",B=>{jOn(B);B.run(2);return B.key("la").st.l>.85?[true,"It is bright."]:[false,`It gets ${jV(B,"la","1","2")}.`]}],
  ["The work light",B=>{jOn(B);B.run(5);const s=B.key("wl").st,p=B.key("pa"),v=B.v(B.key("wl"),"1","2"),hi=B.netOf(p,"L2"),on=B.netOf(B.key("wl"),"1"),of=B.netOf(B.key("f2"),"1");return s.open?[false,hi===of||hi===on?"It burned out. L2 is the high leg: 208 V to neutral. Take L1 or L3.":"It burned out: it got far more than 120 V."]:v>108&&v<132?[true,`${v.toFixed(0)} V, and it is bright.`]:[false,v<5?"0 V. It needs one leg at one end and the neutral at the other.":`It gets ${v.toFixed(0)} V.`]}],
  ["Take out the light fuse",B=>{jOn(B);B.run(1);if(B.key("wl").st.l<.5)return [false,"The work light doesn't work yet."];B.key("f2").st.b1=true;B.changed();B.run(1);return Math.max(jG(B,"wl.1"),jG(B,"wl.2"))>30?[false,"The light is still live with its fuse out."]:[true,"The light is dark and dead."]}]],
 hints:["Side by side means that both windings get the same two legs: H1 and H3 together on one, H2 and H4 together on the other.","Measure each leg to N before you connect the work light. One of the three is different.","L2 is the high leg here: about 208 V to neutral. L1 and L3 have 120 V. Between any two legs there are 240 V, so the transformer may take any pair."],
 done:"On a high-leg service always measure to neutral before you hang anything for 120 V on it. The high leg should be marked orange and sit in the middle, but don't trust that: measure."},

{n:"Two-wire control",h:"A fan that a contact starts and stops",
 ask:"The motor circuit is done. The contact of the building system closes when it wants the fan. Wire it to the contactor's coil, and make sure that the overload relay can stop the fan.",
 parts:J3BOX("Fan motor","ba bas 600 600 Automation contact"),st:{pa:{amps:20},di:{amps:12.5},ol:{dial:6.7},mo:{hp:5,dr:"fan"},ba:{in:false}},zones:J3Z("Air handler"),given:J3IN+J3OUT+J3TR,
 sol:["fc.2 ba.1 rd","ba.2 cc.A1 rd","cc.A2 ol.95 wh","ol.96 tr.X2 wh"],
 tests:[["A call",B=>{jOn(B);jSet(B,"ba",{in:true});B.run(8);const t=jMot(B,{n:"The fan"});return t?[false,t]:[true,`The contactor pulls in and the fan runs: ${jRun(B)}.`]}],
  ["No call",B=>{jOn(B);jSet(B,"ba",{in:false});B.run(2);const t=jBad(B);return t?[false,t]:jIn(B)?[false,"The contactor is in without a call. The current finds a way around the contact."]:[true,"The contactor is out."]}],
  ["Jam the fan",B=>jJam(B,{go:B=>jSet(B,"ba",{in:true})})],
  ["Lose the power for a moment",B=>{jOn(B);jSet(B,"ba",{in:true});B.run(3);jOn(B,false);B.run(2);const was=jIn(B);jOn(B);B.run(2);return was?[false,"The contactor stays in without power?"]:jIn(B)?[true,"It drops out, and it comes back by itself, because the contact is still closed. For a fan that nobody can reach that is what you want."]:[false,"The contactor doesn't pull in again."]}]],
 hints:["One way there, one way back: from the control fuse through the contact to A1, and from A2 home to X2.","The overload relay has a contact of its own, 95-96. It opens when the relay trips, so it belongs in the same line.","Fuse, contact, A1. A2, 95. 96, X2."],
 done:"This is two-wire control. After a power failure the motor starts by itself as soon as the voltage is back. A saw or a mixer must never do that. For those you need the next job."},

{n:"Start and stop",h:"A start and stop station",
 ask:"Press START and let go: the pump keeps running. Press STOP: it stops and stays off. After a power failure it must not start by itself.",
 parts:J3BOX("Pump motor","st sta2 580 600 Station"),st:{pa:{amps:40},di:{amps:25},ol:{dial:12.3},mo:{hp:10,dr:"pump"}},zones:J3Z("Pump room"),given:J3IN+J3OUT+J3TR+"cc.A2 ol.95 wh\nol.96 tr.X2 wh",
 sol:["fc.2 st.1 rd","st.2 st.3 rd","st.4 cc.A1 rd","st.3 cc.13 rd","cc.14 cc.A1 rd"],
 tests:[["Power on",B=>{jOn(B);B.run(2);const t=jBad(B);return t?[false,t]:jIn(B)?[false,"The contactor pulls in by itself, before anybody has pressed START."]:[true,"Nothing happens. It waits for START."]}],
  ["Press START and let go",B=>{jOn(B);B.run(1);B.key("st").st.in="start";B.changed();B.run(.5);const a=jIn(B);B.key("st").st.in=false;B.changed();B.run(4);const t=jBad(B);if(t)return [false,t];if(!a)return [false,`START is pressed, and the coil gets ${jV(B,"cc","A1","A2")}.`];if(!jIn(B))return [false,"It pulls in and drops out again as soon as you let go. The contactor's own contact 13-14 belongs beside START."];const m=jMot(B,{n:"The pump"});return m?[false,m]:[true,"The contactor holds itself in, and the pump runs."]}],
  ["Press STOP",B=>{jOn(B);B.run(1);jTap(B,"start",2);if(!jIn(B))return [false,"It doesn't run yet."];jTap(B,"stop",1);return jIn(B)?[false,"It goes on running. STOP has to be in front of both START and the contact 13-14."]:[true,"It stops and stays off."]}],
  ["Press both at once",B=>{jOn(B);B.run(1);const s=B.key("st").st;s.in="stop";s.keep="start";B.changed();B.run(1);const r=jIn(B);s.in=s.keep=false;return r?[false,"It runs although STOP is pressed. STOP must always win."]:[true,"STOP wins."]}],
  ["Lose the power for two seconds",B=>{jOn(B);B.run(1);jTap(B,"start",2);if(!jIn(B))return [false,"It doesn't run yet."];jOn(B,false);B.run(2);jOn(B);B.run(2);return jIn(B)?[false,"The pump starts by itself when the power comes back."]:[true,"It stays off until somebody presses START."]}]],
 hints:["STOP comes first: from the control fuse to STOP, from STOP to START, from START to the coil.","A second way leads around START: from 3 to the contactor's 13, and from 14 to A1. It closes together with the contactor.","Control fuse, 1. 2, 3. 4, A1. 3, 13. 14, A1."],
 done:"Three-wire control. The contact 13-14 is the memory: it remembers that somebody pressed START, and it forgets it when the power goes. That is called low-voltage protection."},

{n:"Overload, lights",h:"Overload contact, run light, trip light",
 ask:"Somebody left out the overload relay's contacts, so nothing stops the motor when the relay trips. Put 95-96 where it belongs. Then add a run light, and a trip light that comes on when the relay has tripped.",
 parts:J3BOX("Pump motor","st sta2 580 600 Station\nl1 lamp 760 600 Run light\nl2 lamp 760 440 Trip light"),st:{pa:{amps:40},di:{amps:25},ol:{dial:12.3},mo:{hp:10,dr:"pump"},l1:{v:120},l2:{v:120}},zones:J3Z("Pump room"),
 given:J3IN+J3OUT+J3TR+"fc.2 st.1 rd\nst.2 st.3 rd\nst.4 cc.A1 rd\nst.3 cc.13 rd\ncc.14 cc.A1 rd",
 sol:["cc.A2 ol.95 wh","ol.96 tr.X2 wh","st.4 l1.1 rd","l1.2 tr.X2 wh","fc.2 ol.97 rd","ol.98 l2.1 rd","l2.2 tr.X2 wh"],
 tests:[["Stopped",B=>{jOn(B);B.run(2);const t=jBad(B),a=B.key("l1").st.l>.3,b=B.key("l2").st.l>.3;return t?[false,t]:a||b?[false,`The ${a?"run":"trip"} light is on although nothing runs and nothing has tripped.`]:[true,"Both lights are dark."]}],
  ["Running",B=>{jOn(B);B.run(1);jTap(B,"start",4);const m=jMot(B,{n:"The pump"}),a=B.key("l1").st.l,b=B.key("l2").st.l;return m?[false,m]:a<.85?[false,a>.2?`The run light is dim: it shares the voltage with something. It gets ${jV(B,"l1","1","2")}.`:"The pump runs, but the run light is dark."]:b>.3?[false,"The trip light is on although nothing has tripped."]:[true,"The run light is bright, the trip light dark."]}],
  ["Block the pump",B=>{const r=jJam(B);if(!r[0])return r;const a=B.key("l1").st.l,b=B.key("l2").st.l;return a>.3?[false,"The relay has tripped, but the run light is still on."]:b<.85?[false,"The relay has tripped, but the trip light is dark. Its contact 97-98 closes when it trips."]:[true,r[1]+" The trip light comes on."]}],
  ["Reset it when it has cooled down",B=>{const r=jJam(B);if(!r[0])return r;B.key("mo").st.stuck=false;B.run(900);T.ol3.do[0][1](B.key("ol"),B);B.changed();B.run(2);return B.key("ol").st.trip?[false,"The relay doesn't reset."]:jIn(B)?[false,"The pump starts by itself when the relay is reset."]:B.key("l2").st.l>.3?[false,"The trip light stays on after the reset."]:[true,"The trip light goes out, and the pump waits for START."]}]],
 hints:["95-96 is closed and opens on a trip. It goes between A2 and X2, or anywhere else in the coil's line.","A light goes beside the coil, never in line with it: from A1 to X2.","The trip light needs its own way: control fuse, 97, 98, light, X2. 97-98 is open and closes on a trip."],
 done:"The relay never opens the motor's current by itself. It only opens a small contact, and the contactor does the work. If the contactor's own contacts are welded, a tripped relay stops nothing."},

{n:"Hand-Off-Auto",h:"A Hand-Off-Auto switch with safeties",
 ask:"In Auto the building system runs the fan, in Hand it runs by itself, in Off it stands still. The smoke detector and the freezestat must be able to stop it in Hand <b>and</b> in Auto.",
 parts:J3BOX("Fan motor","sm smk 800 60 Smoke detector\nfz fstat 800 200 Freezestat\nho hoa 800 340 Hand-Off-Auto\nba bas 800 530 Automation contact"),st:{pa:{amps:20},di:{amps:12.5},ol:{dial:6.7},mo:{hp:5,dr:"fan"},ba:{in:false},ho:{at:"off"}},zones:J3Z("Air handler"),given:J3IN+J3OUT+J3TR+"cc.A2 ol.95 wh\nol.96 tr.X2 wh",
 sol:["fc.2 sm.1 rd","sm.2 fz.1 rd","fz.2 ho.1 rd","ho.1 ho.3 rd","ho.4 ba.1 rd","ba.2 cc.A1 rd","ho.2 cc.A1 rd"],
 tests:[["Auto, with a call",B=>{jOn(B);jSet(B,"ho",{at:"auto"});jSet(B,"ba",{in:true});B.run(8);const t=jMot(B,{n:"The fan"});return t?[false,t]:[true,"The fan runs."]}],
  ["Auto, no call",B=>{jOn(B);jSet(B,"ho",{at:"auto"});jSet(B,"ba",{in:false});B.run(2);return jBad(B)?[false,jBad(B)]:jIn(B)?[false,"The contactor is in without a call."]:[true,"The contactor is out."]}],
  ["Hand, no call",B=>{jOn(B);jSet(B,"ho",{at:"hand"});jSet(B,"ba",{in:false});B.run(8);const t=jMot(B,{n:"The fan"});return t?[false,t]:[true,"The fan runs without the building system."]}],
  ["Off, with a call",B=>{jOn(B);jSet(B,"ho",{at:"off"});jSet(B,"ba",{in:true});B.run(2);return jIn(B)?[false,"The switch is in Off, but the contactor is in. The building system's contact goes around the switch."]:[true,"The contactor is out."]}],
  ["Smoke, with the switch in Hand",B=>jTrip3(B,"sm","hand","The fan runs on in Hand although the smoke detector is open. It has to be in front of the switch, where both ways begin.")],
  ["Freezestat, with the switch in Hand",B=>jTrip3(B,"fz","hand","The fan runs on in Hand although the freezestat is open. It has to be in front of the switch, where both ways begin.")],
  ["Freezestat, with the switch in Auto",B=>jTrip3(B,"fz","auto","The fan runs on in Auto although the freezestat is open.")]],
 hints:["The two safeties stand one behind the other, in front of everything else.","Behind them the way splits in two: one to the HAND contact, one to the AUTO contact. A short wire from 1 to 3 does it.","HAND goes straight to A1. AUTO goes through the building system's contact to A1."],
 done:"Hand means: don't ask the building system. It never means: don't look at the safeties. Somebody who leaves a fan in Hand over a winter weekend is glad about that."},

{n:"Nine leads, 480 V",h:"A nine-lead motor on 480 V",
 ask:"Each winding of this motor comes in two halves, so it can run on 230 or on 460 V. The service is 480 V. T1, T2 and T3 go to the overload relay. What about the other six?",
 parts:J3NINE,st:{pa:{amps:40},di:{amps:25},ol:{dial:12.3},mo:{hp:10,dr:"fan"}},zones:J3NZ,
 given:J3IN+"cc.T1 ol.L1 br\ncc.T2 ol.L2 or\ncc.T3 ol.L3 ye\n"+J3TR+"fc.2 st.1 rd\nst.2 st.3 rd\nst.4 cc.A1 rd\nst.3 cc.13 rd\ncc.14 cc.A1 rd\ncc.A2 ol.95 wh\nol.96 tr.X2 wh",
 sol:["ol.T1 mo.T1 br","ol.T2 mo.T2 or","ol.T3 mo.T3 ye","mo.T4 mo.T7 bk","mo.T5 mo.T8 bk","mo.T6 mo.T9 bk"],
 tests:[["Press START",B=>{jOn(B);B.run(1);jTap(B,"start",9);const t=j9(B,480);return t?[false,t]:[true,`The fan runs: ${jRun(B)}. The nameplate says 12.3 A.`]}],
  ["Volts on each half of a winding",B=>{jOn(B);B.run(1);jTap(B,"start",9);const e=B.el(B.key("mo"),"m"),v=e.P.map((q,i)=>B.between(tkey(B.key("mo").id,["T1","T2","T3","T7","T8","T9"][i]),i<3?tkey(B.key("mo").id,["T4","T5","T6"][i]):tkey(B.key("mo").id,"_n"))),a=Math.min(...v),b=Math.max(...v);return a>120&&b<150?[true,`Each half has about ${Math.round((a+b)/2)} V, just what it is made for.`]:[false,`They have ${Math.round(a)} to ${Math.round(b)} V. Each should have about 139 V.`]}],
  ["Block the fan",B=>jJam(B)]],
 hints:["High volts, halves in line. The current goes through the first half and then through the second half of the same winding.","T1-T4 is the first half of winding one, T7 begins its second half. So T4 goes to T7.","4 with 7, 5 with 8, 6 with 9. The second halves end in a star inside the motor."],
 done:"Add three to get to the next lead of the same winding: 1, 4, 7. High volts put the two halves in line, low volts put them side by side. Either way each half gets the same volts and carries the same amps."},

{n:"Nine leads, 240 V",h:"The same motor on 240 V",
 ask:"The same motor, now on a 240 V service. The nameplate says 24.6/12.3 A at 230/460 V. Connect all nine leads, and set the dial of the overload relay for this voltage.",
 parts:J3NINE,st:{pa:{amps:70,v:240},di:{amps:45},ol:{dial:12.3},mo:{hp:10,dr:"fan"}},set:{ol:["dial"]},zones:J3NZ,
 given:(J3IN+"cc.T1 ol.L1 br\ncc.T2 ol.L2 or\ncc.T3 ol.L3 ye\n"+J3TR).replace("tr.H3 tr.H2 bk","tr.H1 tr.H3 bk\ntr.H2 tr.H4 bl").replace(/ br/g," bk").replace(/ ye/g," bl")+"fc.2 st.1 rd\nst.2 st.3 rd\nst.4 cc.A1 rd\nst.3 cc.13 rd\ncc.14 cc.A1 rd\ncc.A2 ol.95 wh\nol.96 tr.X2 wh",
 sol:["ol.T1 mo.T1 bk","ol.T2 mo.T2 or","ol.T3 mo.T3 bl","mo.T1 mo.T7 bk","mo.T2 mo.T8 or","mo.T3 mo.T9 bl","mo.T4 mo.T5 bk","mo.T5 mo.T6 bk"],solSet:{ol:{dial:24.6}},
 tests:[["Press START",B=>{jOn(B);B.run(1);jTap(B,"start",9);const t=j9(B,240);return t?[false,t]:[true,`The fan runs: ${jRun(B)}.`]}],
  ["The dial",B=>{const d=B.key("ol").st.dial;return d>23.3&&d<25.9?[true,`${d} A: what the nameplate says for 230 V.`]:[false,d<23.3?`The dial says ${d} A. On 240 V this motor draws about 24 A when nothing is wrong, so the relay would trip.`:`The dial says ${d} A. That is more than the nameplate's 24.6 A: the motor could get too hot before the relay trips.`]}],
  ["Block the fan",B=>jJam(B)]],
 hints:["Low volts, halves side by side. Every half gets a full leg at its beginning.","T1 with T7, T2 with T8, T3 with T9, each pair on its leg. T4, T5 and T6 together make the second star.","The dial: 230 V is the lower voltage, so take the higher amps, 24.6 A."],
 done:"Half the volts, twice the amps, the same power. That is why a motor that was moved from a 480 V shop to a 240 V shop needs a new dial setting, bigger fuses and often a bigger contactor and wire."},

{n:"Run and jog",h:"A selector for Run and Jog",
 ask:"With the selector in Run, START works as always. In Jog the fan turns only for as long as START is pressed, to bump it. STOP works in both.",
 parts:J3BOX("Fan motor","st sta2 800 420 Station\nse sel2 800 250 Run-Jog"),st:{pa:{amps:15},di:{amps:6},ol:{dial:4.2},mo:{hp:3,dr:"fan"},se:{at:"run"}},zones:J3Z("Roof"),given:J3IN+J3OUT+J3TR+"cc.A2 ol.95 wh\nol.96 tr.X2 wh\nfc.2 st.1 rd",
 sol:["st.2 st.3 rd","st.4 cc.A1 rd","st.3 se.1 rd","se.2 cc.13 rd","cc.14 cc.A1 rd"],
 tests:[["Run: press START and let go",B=>{jOn(B);jSet(B,"se",{at:"run"});B.run(1);if(jIn(B))return [false,"It starts before anybody has pressed START."];jTap(B,"start",7);const t=jMot(B,{n:"The fan"});return t?[false,t]:[true,"The fan keeps running."]}],
  ["Run: press STOP",B=>{jOn(B);jSet(B,"se",{at:"run"});B.run(1);jTap(B,"start",2);if(!jIn(B))return [false,"It doesn't run yet."];jTap(B,"stop",1);return jIn(B)?[false,"STOP doesn't stop it."]:[true,"It stops."]}],
  ["Jog: press START",B=>{jOn(B);jSet(B,"se",{at:"jog"});B.run(1);if(jIn(B))return [false,"It starts before anybody has pressed START."];B.key("st").st.in="start";B.changed();B.run(.6);const a=jIn(B);B.key("st").st.in=false;B.changed();B.run(.5);return !a?[false,"START does nothing in Jog. The selector may only break the way of the contact 13-14."]:jIn(B)?[false,"It goes on running after you let go. In Jog the contact 13-14 has to be out of the circuit."]:[true,"In while START is pressed, out when you let go."]}],
  ["Jog: STOP and START together",B=>{jOn(B);jSet(B,"se",{at:"jog"});B.run(1);const s=B.key("st").st;s.in="start";s.keep="stop";B.changed();B.run(.6);const r=jIn(B);s.in=s.keep=false;return r?[false,"START works although STOP is pressed."]:[true,"STOP wins."]}]],
 hints:["Wire START, STOP and the seal-in as always. Then think about what has to be different in Jog.","In Jog nothing may hold the contactor in. So the selector goes into the way of the seal-in contact.","From 3 to the selector, from the selector to 13, from 14 to A1."],
 done:"A jog is hard on a motor and on the contacts: every bump draws the full starting current. For more than a few bumps a minute the starter has to be bigger."},

{n:"Reversing, power",h:"Reversing starter: the motor's side",
 ask:"Contactor F makes the tower fan turn forward. Wire contactor R so that it turns backward. Both share one overload relay. The control circuit is done.",
 parts:J3REV,st:{pa:{amps:40},di:{amps:25},ol:{dial:12.3},mo:{hp:10,dr:"tower"},cf:{mi:true},cr:{mi:true}},env:{kind:"tower",Tout:28,wet:24,water:62,ice:1},zones:J3RZ,
 given:J3RP+J3RT+"fc.2 st.S1 rd\nst.S2 st.R3 rd\nst.R3 st.F3 rd\nst.F4 cr.21 rd\ncr.22 cf.A1 rd\nst.F3 cf.13 rd\ncf.14 st.F4 rd\nst.R4 cf.21 rd\ncf.22 cr.A1 rd\nst.R3 cr.13 rd\ncr.14 st.R4 rd\ncf.A2 cr.A2 wh\ncr.A2 ol.95 wh\nol.96 tr.X2 wh",
 sol:["cf.L1 cr.L1 br","cf.L2 cr.L2 or","cf.L3 cr.L3 ye","cr.T1 ol.L3 br","cr.T2 ol.L2 or","cr.T3 ol.L1 ye"],
 tests:[["Press FORWARD",B=>{jOn(B);B.run(1);jTap(B,"fwd",14);const t=jMot(B,{n:"The fan",cc:"cf"});return t?[false,t]:[true,`Forward: ${jRun(B)}.`]}],
  ["Press REVERSE",B=>{jOn(B);B.run(1);jTap(B,"rev",14);const v=jLegs(B,"cr",PLN);if(!jBad(B)&&Math.min(...v)<400)return [false,`At the top of contactor R: ${jLegT(PLN,v)}. All three legs have to get there.`];const w=jW(B),t=jMot(B,{n:"The fan",cc:"cr",back:true});return t?[false,w>.45?"The fan turns forward again. With contactor R two of the three legs have to arrive swapped. If all three move over by one, or two are swapped on both sides of the contactor, nothing changes.":t]:[true,`Backward: ${jRun(B)}.`]}],
  ["Block the fan in reverse",B=>jJam(B,{cc:"cr",go:B=>jTap(B,"rev",0)})]],
 hints:["The top of R gets the same three legs as the top of F: L1 to L1, L2 to L2, L3 to L3.","Below, one leg stays where it is and the other two change places.","T2 of R goes to the middle of the overload relay. T1 of R goes to L3, T3 of R to L1."],
 done:"Swap any two legs and the field turns the other way. If F and R were ever in at the same time, those two legs would meet head on, a dead short. That is what all the interlocks are for."},

{n:"Reversing, control",h:"Reversing starter: the interlocks",
 ask:"FORWARD and REVERSE each hold themselves in, STOP stops both. These two contactors have no mechanical interlock, so the wiring has to keep one out while the other is in: use their normally closed contacts 21-22.",
 parts:J3REV,st:{pa:{amps:40},di:{amps:25},ol:{dial:12.3},mo:{hp:10,dr:"tower"}},env:{kind:"tower",Tout:28,wet:24,water:62,ice:1},zones:J3RZ,
 given:J3RP+"cf.L1 cr.L1 br\ncf.L2 cr.L2 or\ncf.L3 cr.L3 ye\ncr.T1 ol.L3 br\ncr.T2 ol.L2 or\ncr.T3 ol.L1 ye\n"+J3RT+"fc.2 st.S1 rd\ncf.A2 cr.A2 wh\ncr.A2 ol.95 wh\nol.96 tr.X2 wh",
 sol:["st.S2 st.F3 rd","st.F3 st.R3 rd","st.F4 cr.21 rd","cr.22 cf.A1 rd","st.F3 cf.13 rd","cf.14 st.F4 rd","st.R4 cf.21 rd","cf.22 cr.A1 rd","st.R3 cr.13 rd","cr.14 st.R4 rd"],
 tests:[["Press FORWARD and let go",B=>{jOn(B);B.run(1);if(jIn(B,"cf")||jIn(B,"cr"))return [false,"A contactor pulls in before anybody has pressed a button."];jTap(B,"fwd",14);const t=jMot(B,{n:"The fan",cc:"cf"});return t?[false,t]:[true,"F holds itself in and the fan turns forward."]}],
  ["Press REVERSE and let go",B=>{jOn(B);B.run(1);jTap(B,"rev",14);const t=jMot(B,{n:"The fan",cc:"cr",back:true});return t?[false,t]:[true,"R holds itself in and the fan turns backward."]}],
  ["Press REVERSE while it turns forward",B=>{jOn(B);B.run(1);jTap(B,"fwd",6);if(!jIn(B,"cf"))return [false,"F doesn't hold itself in yet."];let two=false;B.key("st").st.in="rev";B.changed();for(let i=0;i<20;i++){B.run(.05);if(jIn(B,"cf")&&jIn(B,"cr"))two=true}B.key("st").st.in=false;B.changed();B.run(.5);const t=jBad(B);return two||t?[false,"Both contactors are in at the same time: L1 meets L3. "+(t||"")]:[true,jIn(B,"cf")?"Nothing happens. F has to drop out first.":"F lets go before R pulls in."]}],
  ["R is stuck in, press FORWARD",B=>{jOn(B,false);jSet(B,"cr",{weld:true});jOn(B);B.run(.3);B.key("st").st.in="fwd";B.changed();B.run(.5);const i=jIn(B,"cf"),t=jBad(B);return i||t?[false,"F pulls in although R is still in. "+(t||"Its coil has to go through the closed contact 21-22 of R.")]:[true,"The open contact 21-22 of R keeps F out."]}],
  ["Press STOP",B=>{for(const [b,c] of [["fwd","cf"],["rev","cr"]]){jOn(B);B.run(1);jTap(B,b,2);if(!jIn(B,c))return [false,`${B.key(c).label} doesn't hold itself in yet.`];jTap(B,"stop",8);if(jIn(B,c))return [false,`STOP doesn't stop ${B.key(c).label}.`]}return [true,"It stops both."]}]],
 hints:["Think of two start and stop circuits that share one STOP.","Each coil's line goes through the closed contact 21-22 of the other contactor.","START contact 4, then 21-22 of the other one, then A1. The seal-in 13-14 goes around its own button only."],
 done:"The closed contact of each contactor lies in the other one's line. If a contactor welds shut, its contact stays open and the other one can't pull in. Real reversing starters have a mechanical interlock on top of that."},

{n:"One after the other",h:"Pump first, fan ten seconds later",
 ask:"One START for both: the pump starts at once, the fan ten seconds after it. If the pump's overload relay trips, both stop. If the fan's relay trips, only the fan stops. The timer's contact 15-18 closes when its time is up.",
 parts:J3SEQ,st:{pa:{amps:60},d1:{amps:25},d2:{amps:12.5},o1:{dial:12.3},o2:{dial:6.7},m1:{hp:10,dr:"pump"},m2:{hp:5,dr:"tower",top:true},td:{sec:3}},set:{td:["sec"]},solSet:{td:{sec:10}},env:{kind:"tower",Tout:92,wet:76,water:86},zones:J3SZ,given:J3SP+"fc.2 st.1 rd\no1.96 tr.X2 wh",
 sol:["st.2 st.3 rd","st.4 c1.A1 rd","st.3 c1.13 rd","c1.14 c1.A1 rd","c1.A1 td.A1 rd","td.A1 td.15 rd","td.18 c2.A1 rd","c1.A2 o1.95 wh","td.A2 c1.A2 wh","c2.A2 o2.95 wh","o2.96 o1.95 wh"],
 tests:[["Press START",B=>{jOn(B);B.run(1);if(jIn(B,"c1")||jIn(B,"c2"))return [false,"Something starts before anybody has pressed START."];jTap(B,"start",0);const t=jBad(B);if(t)return [false,t];if(!jIn(B,"c1"))return [false,`Contactor 1M doesn't stay in. Its coil gets ${jV(B,"c1","A1","A2")}.`];if(jIn(B,"c2"))return [false,"Contactor 2M pulls in at once, not after ten seconds."];let s=.5;while(s<40&&!jIn(B,"c2")){B.run(.5);s+=.5}if(!jIn(B,"c2"))return [false,"The pump runs, but the fan never starts."];if(s<8||s>12)return [false,`The fan starts after ${Math.round(s)} seconds. Set the timer to ten.`];B.run(14);const a=jMot(B,{k:"m1",ol:"o1",cc:"c1",n:"The pump"})||jMot(B,{k:"m2",ol:"o2",cc:"c2",n:"The fan"});return a?[false,a]:[true,`The pump at once, the fan after ${Math.round(s)} seconds.`]}],
  ["Press STOP",B=>{jOn(B);B.run(1);jTap(B,"start",14);if(!jIn(B,"c1")||!jIn(B,"c2"))return [false,"They don't both run yet."];jTap(B,"stop",1);return jIn(B,"c1")||jIn(B,"c2")?[false,`Contactor ${jIn(B,"c1")?"1M":"2M"} stays in.`]:[true,"Both stop."]}],
  ["The pump's relay trips",B=>{jOn(B);B.run(1);jTap(B,"start",14);if(!jIn(B,"c2"))return [false,"They don't both run yet."];B.key("o1").st.trip=true;B.key("o1").st.h=1.2;B.changed();B.run(1);return jIn(B,"c1")?[false,"The pump runs on."]:jIn(B,"c2")?[false,"The pump stops, but the fan runs on without it."]:[true,"Both stop."]}],
  ["The fan's relay trips",B=>{jOn(B);B.run(1);jTap(B,"start",14);if(!jIn(B,"c2"))return [false,"They don't both run yet."];B.key("o2").st.trip=true;B.key("o2").st.h=1.2;B.changed();B.run(1);return jIn(B,"c2")?[false,"The fan runs on."]:!jIn(B,"c1")?[false,"The pump stops too. The fan's contact 95-96 may only be in the line of contactor 2M."]:[true,"Only the fan stops."]}]],
 hints:["Begin with an ordinary start and stop circuit for contactor 1M.","The timer's coil A1-A2 lies beside the coil of 1M, so it begins to count when the pump starts. Its contact 15-18 feeds the coil of 2M.","Two overload contacts: the pump's is at the end of the common line, the fan's only behind the coil of 2M."],
 done:"The order protects the machine: no fan without a pump, no compressor without air. And two motors that start one after the other never add up their starting currents."},

{n:"Duct heater",h:"An electric duct heater with its safeties",
 ask:"The heat call may switch the heater on only when air moves and no limit is open. The terminals 1 and 2 of the heater are its automatic limit and its manual reset limit, one behind the other.",
 parts:J3HEAT,st:{pa:{amps:25},he:{kw:15,v:480},la:{v:120},ba:{in:false}},env:{air:1,cfm:1500,duct:62},zones:J3HZ,given:J3HP,
 sol:["fc.2 ba.1 rd","ba.2 af.1 rd","af.2 he.1 rd","he.2 cc.A1 rd","cc.A2 tr.X2 wh","cc.A1 la.1 rd","la.2 tr.X2 wh"],
 tests:[["Heat call, with air",B=>{jOn(B);jSet(B,"ba",{in:true});B.run(20);const t=jBad(B),q=B.key("he").st.q||0;return t?[false,t]:!jIn(B)?[false,`Contactor H stays out. Its coil gets ${jV(B,"cc","A1","A2")}.`]:B.key("la").st.l<.85?[false,"The heater works, but the light is dark."]:[true,`${q.toFixed(1)} kW, and the air leaves at ${Math.round(B.env.duct)}°F.`]}],
  ["No heat call",B=>{jOn(B);jSet(B,"ba",{in:false});B.run(3);return jIn(B)?[false,"The heater is on without a call."]:B.key("la").st.l>.3?[false,"The light is on without a call."]:[true,"The heater is off."]}],
  ["Heat call, no air",B=>{jOn(B);B.env.air=0;B.changed();B.run(2);jSet(B,"ba",{in:true});B.run(3);return jIn(B)?[false,"The elements glow without air. Its airflow switch has to be in the line."]:[true,"The airflow switch keeps it off."]}],
  ["A limit opens",B=>{jOn(B);jSet(B,"ba",{in:true});B.run(3);if(!jIn(B))return [false,"The heater doesn't work yet."];jSet(B,"he",{man:true});B.run(1);return jIn(B)?[false,"The limit is open, and the heater stays on."]:[true,"The contactor drops out."]}]],
 hints:["Everything that may stop the heater lies in one line in front of the coil.","Heat call, airflow switch, limits, coil. In which order doesn't matter to the heater.","The light goes beside the coil: from A1 to X2."],
 done:"A heater without air gets red hot within seconds. That is why it has three things that don't trust each other: the airflow switch, a limit that resets by itself, and one that somebody has to reset by hand."},

{n:"Phase monitor",h:"A phase monitor for a rooftop unit",
 ask:"After a storm this unit has lost its second compressor to a missing leg. Add the phase monitor: it has to see the three legs ahead of the contactors, and its contact 1-2 has to cut the 24 V of the whole unit.",
 parts:J3RTU,st:{pa:{amps:40,v:208},cc:{v:24},cb:{v:24},ol:{dial:5.8,cls:10},mb:{hp:2,v:200,dr:"fan",top:true},ca:{uf:5},pm:{nv:208,dm:.5},ts:{sp:60}},env:{kind:"rtu",Tout:95,room:77,cfm:1600},zones:J3UZ,given:J3UP,
 sol:["di.T1 pm.L1 bk","di.T2 pm.L2 rd","di.T3 pm.L3 bl","fs.2 pm.1 rd","pm.2 ts.R rd"],
 tests:[["Good power",B=>{jOn(B);B.run(45);const p=B.key("pm").st,t=jBad(B);if(t)return [false,t];if(!p.live)return [false,"The phase monitor is dark: it sees no voltage. Behind a contactor it would wait for the contactor, and the contactor for it."];if(p.f)return [false,`The monitor says: ${PMF[p.f]}. The power is good, so look at its own three wires.`];if(!jIn(B)||!jIn(B,"cb"))return [false,`The monitor is happy, but ${jIn(B)?"the blower":"the compressor"} doesn't start.`];return [true,"After half a minute its contact closes, and the unit starts."]}],
  ["Two legs swapped in the street",B=>{jOn(B,false);B.key("pa").st.rev=true;jOn(B);B.run(45);const s=B.key("co").st;return jIn(B)||jIn(B,"cb")?[false,`${jIn(B)?"The compressor":"The blower"} runs backward. The contact 1-2 has to cut the 24 V of both.`]:B.key("pm").st.f==="reverse"?[true,"The monitor sees the wrong order. Nothing starts."]:[false,"The monitor didn't see it."]}],
  ["A leg is lost while it runs",B=>{jOn(B);B.run(45);if(!jIn(B)||!jIn(B,"cb"))return [false,"The unit doesn't run yet."];B.key("pa").st.l3=0;B.changed();let s=0;while(s<30&&(jIn(B)||jIn(B,"cb"))){B.run(.5);s+=.5}return jIn(B)||jIn(B,"cb")?[false,`${jIn(B)?"The compressor":"The blower"} runs on with two legs.`]:[true,`After ${s} seconds both contactors are out.`]}]],
 hints:["The three sensing wires go to the bottom of the disconnect, before any contactor: L1 to L1, L2 to L2, L3 to L3.","The contact 1-2 goes into the red wire: from the fuse to 1, from 2 to R of the thermostat.","Good power, but the monitor says the order is wrong? Then two of its own wires are swapped."],
 done:"The monitor doesn't switch the motors, it only takes away the 24 V. And it can only see what is ahead of it: a contact that burns open in the contactor is behind it, and it won't notice."},

{n:"Wye-delta, power",h:"Wye-delta starter: the motor's side",
 ask:"All six leads of this 40 hp motor are brought out. The way through 1M to T1, T2 and T3 is done. Contactor S ties T4, T5 and T6 together for the start. Contactor D gives each of them a leg afterwards, so that every winding gets the full 480 V.",
 parts:J3WYD,st:{pa:{amps:100},ol:{dial:27.8},mo:{hp:40,dr:"fan"},c2:{mi:true},c3:{mi:true},td:{sec:10}},env:{cfm:30000},zones:J3WZ,
 given:J3WP+J3WT+"fc.2 st.1 rd\nst.2 st.3 rd\nst.4 c1.A1 rd\nst.3 c1.13 rd\nc1.14 c1.A1 rd\nc1.A1 td.A1 rd\ntd.A1 td.15 rd\ntd.16 c2.21 rd\nc2.22 c3.A1 rd\ntd.18 c3.21 rd\nc3.22 c2.A1 rd\nc1.A2 c2.A2 wh\nc2.A2 c3.A2 wh\nc3.A2 td.A2 wh\nc1.A2 ol.95 wh\nol.96 tr.X2 wh",
 sol:["c1.L1 c2.L1 br","c1.L2 c2.L2 or","c1.L3 c2.L3 ye","c2.T1 mo.T6 br","c2.T2 mo.T4 or","c2.T3 mo.T5 ye","c3.T1 mo.T4 or","c3.T2 mo.T5 ye","c3.T3 mo.T6 br","c3.L1 c3.L2 bk","c3.L2 c3.L3 bk"],
 tests:[["START: the first seconds, in wye",B=>{jOn(B);B.run(1);jTap(B,"start",1.5);const t=jBad(B),v=jCoil(B);if(t)return [false,t];return v.every(x=>x>225&&x<300)?[true,`Contactors 1M and S are in. Each winding has ${Math.round(v[0])} V instead of 480 V.`]:[false,`The windings have ${jAnd(v.map(x=>vlt(x)))}. In wye each should have about 277 V: T4, T5 and T6 have to be tied together, and to nothing else.`]}],
  ["After the change-over, in delta",B=>{jOn(B);B.run(1);jTap(B,"start",24);const t=jBad(B),v=jCoil(B);if(t)return [false,t];if(!jIn(B,"c2"))return [false,"Contactor D is not in."];return v.some(x=>x<60)?[false,`The windings have ${jAnd(v.map(x=>vlt(x)))}. A winding with 0 V has the same leg at both of its ends. T1 already has L1, so T4 needs another leg.`]:v.every(x=>x>440)?jMot(B,{n:"The fan",cc:"c1"})?[false,jMot(B,{n:"The fan",cc:"c1"})]:[true,`Each winding has ${Math.round(v[0])} V, and the fan is up to ${Math.round(Math.abs(jW(B))*1800).toLocaleString("en-US")} rpm.`]:[false,`The windings have ${jAnd(v.map(x=>vlt(x)))}. In delta each should have 480 V.`]}],
  ["Current in each winding",B=>{jOn(B);B.run(1);jTap(B,"start",26);const a=B.el(B.key("mo"),"m").Ip.map(cx.abs),l=legA(B);return Math.max(...a)<2||Math.abs(jW(B))<.9?[false,"The motor doesn't run in delta yet."]:Math.max(...a)>Math.min(...a)*1.2?[false,`The windings carry ${amps3(a)}. They should all carry the same.`]:[true,`${amps3(l)} through the heaters: that is one winding each. The line carries 1.73 times as much.`]}]],
 hints:["Tie one side of contactor S together with two short wires: L1 to L2, and L2 to L3. Its other side goes to T4, T5 and T6.","The windings are T1-T4, T2-T5 and T3-T6. In delta the end of each one goes to the beginning of the next.","T6 gets L1, T4 gets L2, T5 gets L3."],
 done:"In wye each winding gets 58 % of its volts, so the line sees a third of the starting current. But the torque drops to a third as well. A loaded compressor may never get going in wye. A fan usually does."},

{n:"Wye-delta, control",h:"Wye-delta starter: the timing",
 ask:"START brings in 1M, S and the timer. After ten seconds S has to let go before D pulls in. S and D together are a dead short across all three legs, and this pair has no mechanical interlock. The timer's contact 15-16 opens when its time is up, 15-18 closes.",
 parts:J3WYD,st:{pa:{amps:100},ol:{dial:27.8},mo:{hp:40,dr:"fan"},td:{sec:10}},env:{cfm:30000},zones:J3WZ,
 given:J3WP+"c1.L1 c2.L1 br\nc1.L2 c2.L2 or\nc1.L3 c2.L3 ye\nc2.T1 mo.T6 br\nc2.T2 mo.T4 or\nc2.T3 mo.T5 ye\nc3.T1 mo.T4 or\nc3.T2 mo.T5 ye\nc3.T3 mo.T6 br\nc3.L1 c3.L2 bk\nc3.L2 c3.L3 bk\n"+J3WT+"fc.2 st.1 rd\nc1.A2 c2.A2 wh\nc2.A2 c3.A2 wh\nc3.A2 td.A2 wh\nc1.A2 ol.95 wh\nol.96 tr.X2 wh",
 sol:["st.2 st.3 rd","st.4 c1.A1 rd","st.3 c1.13 rd","c1.14 c1.A1 rd","c1.A1 td.A1 rd","td.A1 td.15 rd","td.16 c2.21 rd","c2.22 c3.A1 rd","td.18 c3.21 rd","c3.22 c2.A1 rd"],
 tests:[["Press START",B=>{jOn(B);B.run(1);if(["c1","c2","c3"].some(k=>jIn(B,k)))return [false,"A contactor pulls in before anybody has pressed START."];jTap(B,"start",1.5);const t=jBad(B),l=["c1","c3","c2"].map(k=>jIn(B,k));return t?[false,t]:!l[0]?[false,"Contactor 1M doesn't stay in."]:!l[1]?[false,"Contactor S stays out, so the motor has no star point and doesn't turn."]:l[2]?[false,"Contactor D is in from the start."]:[true,"1M and S are in, D waits."]}],
  ["The change-over",B=>{jOn(B);B.run(1);jTap(B,"start",0);let two=false,at=0;for(let i=0;i<320&&!at;i++){B.run(.05);const s=jIn(B,"c3"),d=jIn(B,"c2");if(s&&d)two=true;if(d)at=i*.05+.5}const t=jBad(B);if(two||t)return [false,"S and D are in at the same time: a short across all three legs. "+(t||"")];if(!at)return [false,"D never pulls in."];B.run(8);return !jIn(B,"c1")?[false,"1M drops out at the change-over."]:jIn(B,"c3")?[false,"S pulls in again."]:Math.abs(jW(B))<.9?[false,"The motor doesn't get up to speed."]:[true,`After ${at.toFixed(0)} seconds S lets go and D pulls in. The fan is up to speed.`]}],
  ["S is stuck in",B=>{jOn(B);B.run(1);jTap(B,"start",2);if(!jIn(B,"c3"))return [false,"S doesn't pull in yet."];jSet(B,"c3",{weld:true});B.run(14);return jIn(B,"c2")||jBad(B)?[false,"D pulls in although S is still in. "+(jBad(B)||"Its coil has to go through the closed contact 21-22 of S.")]:[true,"D stays out. The motor runs on in wye until its overload relay trips, but nothing blows up."]}],
  ["Press STOP",B=>{jOn(B);B.run(1);jTap(B,"start",14);if(!jIn(B,"c2"))return [false,"It doesn't get to delta yet."];jTap(B,"stop",1);const l=["c1","c2","c3"].filter(k=>jIn(B,k));return l.length?[false,`${B.key(l[0]).label} stays in.`]:[true,"All three are out."]}]],
 hints:["1M is an ordinary start and stop circuit. The timer's coil lies beside the coil of 1M.","15 gets its voltage together with A1 of 1M. 15-16 leads to S, 15-18 leads to D.","Before each coil comes the closed contact 21-22 of the other one: 16, 21-22 of D, A1 of S. And 18, 21-22 of S, A1 of D."],
 done:"The motor is without power for a moment while S lets go and D pulls in: that is an open transition. Set the timer so that the fan has nearly all of its speed by then. Too early, and the change-over draws almost as much as starting in delta would."}
];
JOBS.forEach(J=>{J.world=mach3;J.env=envT(J.env);jobMade(J)});
