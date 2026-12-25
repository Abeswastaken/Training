/* ============ WIRING BOARD: meter practice ============
 MTASKS[i]: n short name, h title, how the method in a few steps, make() → a new exercise with other values each time:
  B the board, fn the dial at the start, ask, kind "opts" | "num" | "sels", q the question, opts [[key, text]], unit, rows and pick for "sels",
  need(reads, m)  what is still missing: an answer without the readings behind it doesn't count. "" when nothing is
  right(answer)   true, or what is wrong with it
  why             the explanation, with the values of this exercise
  deadMeter       the meter shows 0 V everywhere, clampErr amps the clamp is off by
 A reading: {fn, o, x the number, A and B the terminals each lead was joined to, w the wire in the clamp, on: the power was on} */
const mPick=l=>l[Math.floor(Math.random()*l.length)],mRnd=(a,b)=>a+Math.random()*(b-a),/* bare metal and the bars in the panel are ground */
mIs=(B,m,k)=>k==="gnd"?m.some(q=>{const [id,t]=q.split(":"),p=B.byId(id);return p&&(t==="SH"||/^panel/.test(p.type)&&/^[GN]$/.test(t))}):m.includes(k);
const mBoard=(parts,wires,st,o={})=>{const B=mkBoard();mk(B,parts,wires,st);B.env=newEnv(o.env||{});B.world=machine;B.zones=(o.zones||[]).map(z=>({...z}));if(o.f)o.f(B);B.run(o.run||1);/* what fails while it runs */if(o.then){o.then(B);B.changed();B.run(60)}B.simT=0;B.msgs=[];return B};
/* the readings between two points, newest first. A point is "key.TERMINAL" or "gnd" */
const mFind=(B,reads,fn,P,Q,f)=>{const p=P==="gnd"?P:jK(B,P),q=Q==="gnd"?Q:jK(B,Q);return reads.filter(r=>r.fn===fn&&r.x!==undefined&&(mIs(B,r.A,p)&&mIs(B,r.B,q)||mIs(B,r.A,q)&&mIs(B,r.B,p))&&(!f||f(r))).reverse()};
/* nothing else hung on one of the two points, so the ohms are those of the part alone */
const mAlone=(B,k)=>r=>{const id=B.key(k).id+":";return [r.A,r.B].some(m=>m.every(q=>q.startsWith(id)||q[0]==="~"&&m.length===1))};
const mUnplug=(B,l)=>l.split(",").forEach(s=>{const [a,b,e]=s.trim().split(/\s+/),w=mWire(B,a,b);if(w)w.off=e});
const mWire=(B,a,b)=>{const p=jK(B,a),q=jK(B,b);return B.wires.find(w=>{const x=tkey(w.a.p,w.a.t),y=tkey(w.b.p,w.b.t);return x===p&&y===q||x===q&&y===p})};
const vN=x=>x.toFixed(1)+" V",oN=x=>x===Infinity?"OL":x.toFixed(1)+" Ω";
const COND24=`pa panel 10 40 Panel
x xfmr 270 70 Transformer
fu fuse 440 130 Fuse
ts tstat 660 40 Thermostat
hp hps 270 320 High pressure switch
lp lps 460 320 Low pressure switch
cc cont 270 450 Contactor`,CW24=`pa.L1 x.240 bk
pa.L2 x.COM rd
x.R fu.1 rd
fu.2 ts.R rd
x.C ts.C bl
ts.Y lp.2 ye
lp.1 hp.2 ye
hp.1 cc.A1 ye
cc.A2 x.C bl`,CZ24=[{x:230,y:20,w:330,h:210,t:"Air handler, indoors",k:"in"},{x:230,y:260,w:360,h:370,t:"Outdoor unit"}];
const CONDP=`pa panel 10 40 Panel
di disc 30 290 Disconnect
x xfmr 270 70 Transformer
sw toggle 450 110 Cooling call
cc cont 270 450 Contactor
ca cap 520 470 Run capacitor
fa cfan 790 280 Condenser fan
co comp 800 490 Compressor`,CONDW=`pa.L1 di.L1 bk
pa.L2 di.L2 rd
di.T1 cc.L1 bk
di.T2 cc.L2 rd
cc.L1 x.240 bk
cc.L2 x.COM rd
x.R sw.1 rd
sw.2 cc.A2 ye
cc.A1 x.C bl
cc.T1 co.C bk
cc.T1 fa.BK bk
cc.T2 ca.C rd
ca.C co.R rd
ca.C fa.WH wh
ca.HERM co.S bl
ca.FAN fa.BN br`,CONDZ=[{x:230,y:260,w:750,h:430,t:"Outdoor unit"}];

const MTASKS=[
{n:"Is it dead?",h:"Is it safe to touch?",
 how:"First measure at a point that has to be live, so you know that the meter works. Then measure where you want to work: from leg to leg, and from each leg to ground. Then go back to the live point once more. A meter can also fail while you work.",
 make(){const v=mPick(["dead","dead","1","2","12"]),dm=Math.random()<.3;
  const B=mBoard(`pa panel 10 40 Panel
di fdisc 230 90 Disconnect
cc cont 440 100 Contactor
rc cap1 640 160 Run capacitor
co comp 800 130 Compressor`,`pa.L1 di.L1 bk
pa.L2 di.L2 rd
di.T1 cc.L1 bk
di.T2 cc.L2 rd
cc.T1 co.C bk
cc.T2 rc.1 rd
rc.1 co.R rd
rc.2 co.S bl`,{di:{on:false,w1:v.includes("1"),w2:v.includes("2")}},{env:{hold:77}});
  const live=r=>mFind(B,r,"v","di.L1","di.L2").concat(mFind(B,r,"v","di.L1","gnd"),mFind(B,r,"v","di.L2","gnd"));
  const t={B,fn:"v",deadMeter:dm,kind:"opts",q:"What do you say?",ask:"You want to replace this contactor and have switched off the disconnect. Is it really dead at L1 and L2 of the contactor? The breaker is still on.",
   opts:[["dead","It's dead, I can start"],["1","L1 is still live"],["2","L2 is still live"],["12","Both are still live"],["meter","My meter doesn't work"]],
   need(r,m){const a=m.ans.v;if(a==="meter")return live(r).some(q=>q.x<50)||!t.deadMeter?"":"You haven't shown that yet. Measure at a point that has to be live.";
    if(t.deadMeter&&live(r).length)return "The meter shows 0 V at a point that has to be live. Something is wrong with it.";
    if(a==="dead"){const p=mFind(B,r,"v","cc.L1","cc.L2")[0],g1=mFind(B,r,"v","cc.L1","gnd")[0],g2=mFind(B,r,"v","cc.L2","gnd")[0],l=live(r).filter(q=>q.x>50);if(!p&&!g1&&!g2)return "You haven't measured anything at L1 and L2 of the contactor yet.";
     if(!g1||!g2)return "Between the two legs isn't enough. One leg alone can still be live. Measure each one to ground, at G of the panel.";if(!p)return "Measure between L1 and L2 as well.";
     const n=q=>r.indexOf(q);if(!l.some(q=>n(q)<Math.min(n(p),n(g1),n(g2))))return "How do you know that the meter works? Measure at the top of the disconnect first, where it has to be live. Then do the rest again.";
     if(!l.some(q=>n(q)>Math.max(n(p),n(g1),n(g2))))return "Almost. Go back to the live point once more: a lead can break while you work."}
    else if(!mFind(B,r,"v","cc.L1","gnd").length&&!mFind(B,r,"v","cc.L2","gnd").length)return "Measure each leg to ground first.";return ""},
   right(a){if(a==="meter"){if(t.deadMeter){t.deadMeter=false;return "Right: 0 V at the top of the disconnect can't be. You would have called a live contactor dead. Here is another meter, go on with that one."}return "The meter is fine."}
    return a===v?true:a==="dead"?`You would have got a shock. Look at your readings to ground again.`:"That doesn't fit your readings to ground."},
   why:v==="dead"?"0 V from leg to leg and from each leg to ground, and the meter still worked before and after. Now it's proven dead.":v==="12"?"The handle moved, but both blades still make contact. Switch off the breaker, and lock it.":`Only leg ${v} is still live, with 120 V to ground: one blade of the disconnect no longer opens. From leg to leg you read 0 V, so that reading alone would have fooled you.`};return t}},

{n:"Follow the 24 V",h:"Where does the 24 V end?",
 how:"Leave the black lead on C of the transformer. Go along the circuit with the red lead: fuse, thermostat, switch after switch. As long as you read about 24 V, everything up to there is good. The first part with 24 V in front of it and 0 V behind it is open. Then check it: put both leads across that part, and you read the full 24 V.",
 make(){const v=mPick(["fu","ts","lp","hp","cc"]),names={fu:"The fuse",ts:"The thermostat",lp:"The low pressure switch",hp:"The high pressure switch",cc:"None of them: the coil gets 24 V"},io={fu:["fu.1","fu.2"],ts:["ts.R","ts.Y"],lp:["lp.2","lp.1"],hp:["hp.2","hp.1"],cc:["cc.A1","cc.A2"]};
  const B=mBoard(COND24,CW24,{pa:{amps:15},ts:{mode:"cool",sp:70}},{zones:CZ24,run:3,f:C=>{const s=C.key(v).st;if(v==="fu")s.blown=true;else if(v==="ts")s.yf=true;else if(v==="cc")s.coil="open";else s.fail=true}});
  return {B,fn:"v",spot:[230,20,400,230],kind:"opts",q:"What is open?",ask:"The thermostat calls for cooling, but the contactor doesn't pull in. Find the place where the 24 V ends.",opts:Object.keys(names).map(k=>[k,names[k]]),
   need(r){const [a,b]=io[v];if(mFind(B,r,"v",a,b,q=>q.x>15).length)return "";const f=(k,g)=>mFind(B,r,"v",k,"x.C",g).length;if(v!=="cc"&&f(a,q=>q.x>15)&&f(b,q=>q.x<5))return "";return r.length<2?"Measure first. Leave one lead on C of the transformer.":"Your readings don't show that yet. You need 24 V in front of the open part and 0 V behind it, or 24 V straight across it."},
   right:a=>a===v||`Your readings say something else. ${v==="cc"?"The 24 V get further than that.":"Look for the last point with 24 V."}`,
   why:v==="cc"?"24 V reach the coil from A1 to A2, and it doesn't pull in. So the whole circuit in front of it is good, and the contactor is bad.":`In front of ${names[v].toLowerCase()} there are about 26 V, behind it 0 V. ${v==="lp"?"Before you blame the switch, look at the pressures: usually the refrigerant is gone.":v==="hp"?"Before you blame the switch, look for a dirty coil or a fan that doesn't turn.":v==="fu"?"Don't just put in a new one. Find out why it blew.":"The display says cool, but its contact between R and Y stays open."}`}}},

{n:"Coil or voltage?",h:"The contactor doesn't pull in. Is it the contactor?",
 how:"Measure at the coil first, with a call for cooling. 0 V: the coil is innocent, look in front of it. About 24 V and it doesn't pull in: switch off, pull one wire off the coil and measure its ohms. This kind has about 11 Ω. OL means burnt open. With both wires on you would measure the transformer next to it.",
 make(){const v=mPick(["volt","open","jam"]),B=mBoard(COND24,CW24,{pa:{amps:15},ts:{mode:"cool",sp:70}},{zones:CZ24,run:3,f:C=>{if(v==="volt")C.key(mPick(["hp","lp"])).st.fail=true;else if(v==="open")C.key("cc").st.coil="open";else C.key("cc").st.jam=true}});
  const alone=mAlone(B,"cc");return {B,fn:"v",spot:[240,290,360,340],kind:"opts",q:"What is wrong?",ask:"The thermostat calls for cooling, but the contactor doesn't pull in.",opts:[["volt","The coil gets no voltage"],["open","The coil is burnt open"],["jam","The coil is good, but the contactor is stuck"]],
   need(r){const V=mFind(B,r,"v","cc.A1","cc.A2",q=>q.on)[0];if(!V)return "Measure the voltage at the coil first, with the power on.";if(V.x<15)return "";const o=mFind(B,r,"o","cc.A1","cc.A2");if(!o.length)return "The coil gets its voltage. Now measure its ohms, with the power off.";
    return o.some(alone)?"":"With both wires on, the meter also reads the transformer behind them. Pull one wire off the coil and measure again."},
   right:a=>a===v||"That doesn't fit your readings.",
   why:v==="volt"?"0 V at the coil. The contactor can't do anything without voltage, so a new one would change nothing. One of the switches in front of it is open.":v==="open"?"The coil gets about 26 V, but on its own it reads OL. It is burnt open: replace the contactor.":"The coil gets about 26 V and reads 11 Ω, so it's good. But something keeps the contacts from moving: dirt, an insect, or melted plastic. Replace the contactor."}}},

{n:"Which fuse?",h:"Which fuse is blown?",
 how:"With the power off: ohms from end to end of each fuse. 0 Ω is good, OL is blown. With the power on: measure crosswise, from the top of one fuse to the bottom of the other. 240 V means that the fuse at the bottom lead is good. Don't trust a reading to ground at the bottom of a fuse: voltage can come back through the load from the other leg.",
 make(){const v=mPick(["1","2","12","0"]),B=mBoard(`pa panel 20 60 Panel
di fdisc 260 60 Disconnect
dh dheat 490 200 Heater`,`pa.L1 di.L1 bk
pa.L2 di.L2 rd
di.T1 dh.1 bk
di.T2 dh.2 rd`,{pa:{amps:20},di:{amps:15,b1:v.includes("1"),b2:v.includes("2")},dh:{open:v==="0"}},{});
  const ok=n=>r=>{const o=3-n;return mFind(B,r,"o","di.P"+n,"di.T"+n).length||mFind(B,r,"v","di.P"+n,"di.T"+n,q=>q.x>100).length||mFind(B,r,"v","di.P"+o,"di.T"+n).length};
  return {B,fn:"v",kind:"opts",q:"Which one is blown?",ask:"This electric heater stays cold. Check the two fuses in the disconnect. You can touch the metal cap at the top of each fuse.",opts:[["1","The left fuse"],["2","The right fuse"],["12","Both fuses"],["0","None, both are good"]],
   need(r){return ok(1)(r)&&ok(2)(r)?"":r.length?"You can't be sure about both of them yet. Measure each one from end to end in ohms with the power off, or crosswise with the power on.":"Measure first."},
   right:a=>a===v||"That doesn't fit your readings.",
   why:v==="0"?"Both fuses are good, and 240 V arrive at the heater. So the heater itself is burnt open.":v==="12"?"Both are blown. Look for the short before you put in new ones.":`The ${v==="1"?"left":"right"} fuse is blown. From its bottom end to ground you still read 120 V: that voltage comes from the other leg, back through the heater. That's why you measure crosswise.`}}},

{n:"Find C, S and R",h:"Find C, S and R of a compressor",
 how:"Measure between all three pairs. The biggest reading is from S to R, because the meter goes through both windings. The terminal that is left over is C. From C, the smaller reading leads to R (thick wire, few turns), the bigger one to S. Check: C to R plus C to S gives R to S.",
 make(){const k=["C","S","R"],o=k.slice().sort(()=>Math.random()-.5),at={C:o[0],S:o[1],R:o[2]},mix={C:"1",S:"2",R:"3"},M={...T.comp.M,rm:mRnd(.5,1.6),ra:mRnd(2.2,5)},B=mBoard(`co comp 60 40 Compressor`,"",{co:{at,mix,M}},{});
  const real=Object.fromEntries(k.map(q=>[at[q],q])),l=(a,b)=>B.ohms(jK(B,"co."+at[a]),jK(B,"co."+at[b]));
  return {B,fn:"o",kind:"sels",q:"Which one is which?",ask:"All wires are off, and the marks at the terminals can't be read any more. Find out which one is C, which is S and which is R.",rows:[["C","Terminal 1, top"],["S","Terminal 2, middle"],["R","Terminal 3, bottom"]],pick:k,
   need(r){const n=[["C","S"],["S","R"],["C","R"]].filter(([a,b])=>mFind(B,r,"o","co."+a,"co."+b).length).length;return n===3?"":`You have measured ${n} of 3 pairs. Measure all three.`},
   right(a){const g=[a.C,a.S,a.R];if(new Set(g).size<3)return "Each letter can only be there once.";if(k.every(q=>a[q]===real[q]))return true;return real[k.find(q=>a[q]==="C")]==="C"?"C is right. From C, the smaller reading goes to R.":"The biggest reading is between S and R. The terminal that isn't part of it is C."},
   why:`R to S: ${oN(l("R","S"))}, C to S: ${oN(l("C","S"))}, C to R: ${oN(l("C","R"))}. So terminal ${mix[at.C]} is C, ${mix[at.S]} is S and ${mix[at.R]} is R.`}}},

{n:"Burnt out?",h:"Is this compressor burnt out?",
 how:"All wires off. Measure the three pairs first. OL from C to both others: the overload inside is open, or C is burnt off. OL to one of them only: that winding is burnt open. Then from each terminal to bare metal of the shell: anything but OL is a short to ground. A megohmmeter also finds weak insulation that a normal meter doesn't see.",
 make(){const v=mPick(["ok","start","run","gnd","ol"]),B=mBoard(`cc cont 40 80 Contactor
ca cap 260 60 Run capacitor
co comp 470 60 Compressor`,`cc.T1 co.C bk
ca.C co.R rd
ca.HERM co.S bl`,{co:v==="ol"?{ol:true,h:1.2}:v==="gnd"?{gr:mRnd(2,60)}:v==="ok"?{}:{wo:v}},{f:C=>mUnplug(C,"cc.T1 co.C b,ca.C co.R b,ca.HERM co.S b")});
  const o=(a,b)=>B.ohms(jK(B,"co."+a),b==="g"?jK(B,"co.SH"):jK(B,"co."+b));
  return {B,fn:"o",kind:"opts",q:"What do you say?",ask:`Its wires are pulled off and the power is off. ${v==="ol"?"The shell is too hot to touch.":"The shell is cool."} Check the windings and the insulation.`,tell:()=>v==="ol"?"The compressor's shell is <b>too hot to touch</b>.":"The compressor's shell is cool.",
   opts:[["ok","The windings are good"],["start","The start winding is open"],["run","The run winding is open"],["gnd","It's shorted to ground"],["ol","Its overload is open, let it cool down"]],
   need(r){const n=[["C","S"],["S","R"],["C","R"]].filter(([a,b])=>mFind(B,r,"o","co."+a,"co."+b).length).length,g=["C","S","R"].some(k=>mFind(B,r,"o","co."+k,"co.SH").length);return n<3?`You have measured ${n} of 3 pairs. Measure all three.`:g||v!=="ok"&&v!=="gnd"?"":"Good, but there is one more test: from a terminal to bare metal of the shell."},
   right:a=>a===v||"That doesn't fit your readings.",
   why:v==="ok"?`C to R ${oN(o("C","R"))}, C to S ${oN(o("C","S"))}, R to S ${oN(o("R","S"))}, and OL to the shell. Nothing is wrong with the windings. Look at the capacitor, the contactor and the pressures before you condemn a compressor.`:v==="ol"?`R to S still reads ${oN(o("R","S"))}, so both windings are whole. Only the way to C is open, and the shell is hot. That's the overload. Let it cool down, which can take hours, and find out why it got hot.`:v==="gnd"?`From a terminal to the shell you read ${oN(o("C","g"))}. It should be OL. This compressor trips the breaker, and it's finished.`:`R to S and C to ${v==="start"?"S":"R"} read OL, while C to ${v==="start"?"R":"S"} still shows ${oN(o("C",v==="start"?"R":"S"))}. The ${v} winding is burnt open.`}}},

{n:"Run capacitor",h:"Check a dual run capacitor",
 how:"Power off, and discharge the capacitor. Note where the wires go, then pull them off: with the wires on, the meter reads the motors too. Measure from C to HERM and from C to FAN. Each side has to be within the percentage on the label, here 6 % up or down.",
 make(){const uh=mPick([35,40,45,50,55]),uf=mPick([5,7.5]),v=mPick(["ok","h","f","hf"]),bad=()=>mRnd(.55,.88),good=()=>mRnd(.96,1.03),kh=v.includes("h")?bad():good(),kf=v.includes("f")?bad():good();
  const B=mBoard(CONDP,CONDW,{pa:{on:false},ca:{uh,uf,kh,kf}},{zones:CONDZ}),a=uh*kh,b=uf*kf,lim=u=>`${(u*.94).toFixed(1)} to ${(u*1.06).toFixed(1)} µF`;
  return {B,fn:"c",spot:[430,430,320,260],kind:"opts",q:"Which side is good?",ask:"The power is off, it's proven dead, and the capacitor is discharged. Is it still good? Read the label, then measure both sides.",opts:[["ok","Both sides are good"],["h","HERM is too weak"],["f","FAN is too weak"],["hf","Both are too weak"]],
   need(r){const h=mFind(B,r,"c","ca.C","ca.HERM").length,f=mFind(B,r,"c","ca.C","ca.FAN").length;return h&&f?"":r.some(q=>q.bad==="par")&&!h&&!f?"The wires are still on, so the meter can't read the capacitor alone. Tap the wire at HERM or FAN and pull it off.":h?"Now the FAN side.":f?"Now the HERM side.":"Measure from C to HERM and from C to FAN."},
   right:q=>q===v||`Work out the limits. ${uh} µF at 6 % may have ${lim(uh)}, ${uf} µF may have ${lim(uf)}.`,
   why:`HERM reads ${a.toFixed(1)} µF and may have ${lim(uh)}. FAN reads ${b.toFixed(1)} µF and may have ${lim(uf)}. ${v==="ok"?"Both are good.":v==="hf"?"Both are too low.":`Only the ${v==="h"?"HERM":"FAN"} side is too low, but it's one can: replace all of it.`}`}}},

{n:"µF while it runs",h:"Measure a capacitor while it runs",
 how:"Clamp the wire at HERM: that current all flows through the capacitor. Measure the voltage from HERM to C. Then µF = 2,652 × amps ÷ volts. The number comes from 60 Hz. The good thing about it: you test the capacitor under load, and nothing has to come off.",
 make(){const uh=mPick([45,50,55,60]),k=Math.random()<.5?mRnd(.97,1.03):mRnd(.6,.85),B=mBoard(CONDP,CONDW,{ca:{nolab:true}},{zones:CONDZ,run:140,then:C=>{Object.assign(C.key("ca").st,{uh,kh:k})}}),u=uh*k;
  return {B,fn:"a",spot:[430,430,440,260],kind:"num",unit:"µF",q:"How many µF does the HERM side have?",ask:"The unit is running, and the label on the capacitor can't be read any more. Find out how many µF its HERM side still has, without switching off.",
   need(r){const a=r.find(q=>q.fn==="a"&&q.w===mWire(B,"ca.HERM","co.S").id),v=mFind(B,r,"v","ca.HERM","ca.C").length;return a&&v?"":a?"Now the voltage, from HERM to C.":v?"Now the current. Clamp the blue wire at HERM.":"You need two readings: the amps in the wire at HERM, and the volts from HERM to C."},
   right(x){if(Math.abs(x-u)<=u*.06)return true;return x<1?"µF = 2,652 × amps ÷ volts. Did you leave out the 2,652?":"That's not it. µF = 2,652 × amps ÷ volts, with the amps of the wire at HERM and the volts from HERM to C."},
   get why(){const i=B.amps(mWire(B,"ca.HERM","co.S")),v=B.between(jK(B,"ca.HERM"),jK(B,"ca.C"));return `2,652 × ${i.toFixed(1)} A ÷ ${Math.round(v)} V = ${(2652*i/v).toFixed(1)} µF. ${k<.9?`The unit's data plate asks for ${uh} µF, so this one is too weak.`:`The unit's data plate asks for ${uh} µF, so this one is good.`} Don't wonder about the ${Math.round(v)} V: the motor makes more voltage across its capacitor than the 240 V of the line.`}}}},

{n:"Small currents",h:"How much does the 24 V circuit take?",
 how:"A clamp meter may be off by half an amp. With 15 A that doesn't matter, with 0.8 A it does. Wind the wire ten times through the jaw: the meter reads ten times the current, and its error stays the same. Divide by 10. Then VA = volts × amps.",
 make(){const n=mPick([["re","gv"],["re","cc"],["re","gv","cc"],["z1","re"],["z1","cc","re"]]),err=mPick([-.4,-.3,.3,.4]),P={re:["re relay 440 60 Fan relay","re.A","re.B"],gv:["gv gasv 440 260 Gas valve","gv.1","gv.2"],cc:["cc cont 640 180 Contactor","cc.A1","cc.A2"],z1:["z1 zv 440 260 Zone valve","z1.Y1","z1.Y2"]};
  const B=mBoard(`pa panel1 20 60 Breaker
x xfmr1 220 70 Transformer
`+n.map(k=>P[k][0]).join("\n"),`pa.H x.H bk
pa.N x.N wh
`+n.map((k,i)=>`${i?P[n[i-1]][1]:"x.R"} ${P[k][1]} rd
${P[k][2]} ${i?P[n[i-1]][2]:"x.C"} bl`).join("\n"),{},{run:30}),I=()=>cx.abs(B.el(B.key("x"),"t").I2),V=()=>B.v(B.key("x"),"R","C");
  return {B,fn:"a",clampErr:err,kind:"num",unit:"VA",q:"How many VA do these loads take together?",ask:`${n.length===2?"Two":"Three"} loads hang on this 40 VA transformer, and all of them are on. How many VA do they take together? Remember that a clamp meter is off by a few tenths of an amp.`,
   need(r){const a=r.filter(q=>q.fn==="a"),v=mFind(B,r,"v","x.R","x.C").length;return !a.length?"Clamp a wire first. The current of all the loads together flows through the one at R.":!a.some(q=>q.o.wrap===10)?"At such a small current the error of the clamp is too big. Take 10 turns.":!v?"Now the voltage from R to C.":""},
   right(x){const s=V()*I();if(Math.abs(x-s)<=s*.12)return true;return Math.abs(x-s*10)<s*1.5?"You forgot to divide by 10.":Math.abs(x-I())<.15?"Those are the amps. VA = volts × amps.":"That's not it. Take the wire at R, ten turns, divide by 10, then multiply by the volts from R to C."},
   get why(){return `Together they draw ${I().toFixed(2)} A at ${vN(V())}: ${(I()*V()).toFixed(0)} VA. ${I()*V()<38?"The 40 VA transformer can do that.":"That's all a 40 VA transformer can give."}`}}}},

{n:"Burnt contacts",h:"Is the contactor worn?",
 how:"With the contactor in and the motors running, measure across each pole: L1 to T1, then L2 to T2. A good contact drops next to nothing, because both sides are the same point. Several volts across a closed contact mean that it's burnt and gets hot. There is no fixed limit: compare the two poles. This only works under load.",
 make(){const v=mPick(["1","2","12","0"]),q=()=>+mRnd(.09,.24).toFixed(3),B=mBoard(CONDP,CONDW,{},{zones:CONDZ,run:200,then:C=>{const s=C.key("cc").st;if(v.includes("1"))s.r1=q();if(v.includes("2"))s.r2=q()}}),d=n=>B.between(jK(B,"cc.L"+n),jK(B,"cc.T"+n));
  return {B,fn:"v",spot:[230,430,320,260],kind:"opts",q:"Which contact is burnt?",ask:"This unit runs, but the contactor is getting old. Find out whether its contacts are still good, without taking anything apart.",opts:[["1","The left one, L1 to T1"],["2","The right one, L2 to T2"],["12","Both"],["0","None, both are good"]],
   need(r){const f=n=>mFind(B,r,"v","cc.L"+n,"cc.T"+n,z=>z.on).length;return f(1)&&f(2)?"":f(1)||f(2)?"Now the other pole.":"Measure across each closed pole while the unit runs."},right:a=>a===v||"That doesn't fit your readings.",
   get why(){const a=d(1),b=d(2);return `L1 to T1 drops ${vN(a<.12?0:a)}, L2 to T2 ${vN(b<.12?0:b)}. ${v==="0"?"Both are as good as a piece of wire.":`At about 15 A, ${vN(Math.max(a,b))} make ${Math.round(Math.max(a,b)*16)} W of heat inside the contactor. Replace it before it burns up.`}`}}}},

{n:"Bad splice",h:"24 V that disappear",
 how:"A bad splice has hardly any effect as long as no current flows. That's why you read the full 24 V with the wire off, and next to nothing when it's connected. So measure with everything connected and calling: put both leads on the two ends of the same wire. A good wire shows 0 V. The bad one shows the missing volts.",
 make(){const W=[["fu.2","ts.R","The red wire from the fuse to the thermostat"],["ts.Y","lp.2","The yellow wire from the thermostat to the outdoor unit"],["lp.1","hp.2","The yellow wire between the pressure switches"],["hp.1","cc.A1","The yellow wire from the high pressure switch to the coil"],["cc.A2","x.C","The blue wire from the coil to the transformer"]],i=Math.floor(Math.random()*W.length),B=mBoard(COND24,CW24,{pa:{amps:15},ts:{mode:"cool",sp:70}},{zones:CZ24,run:3,f:C=>{mWire(C,W[i][0],W[i][1]).bad=mRnd(50,110)}});
  return {B,fn:"v",spot:[230,290,400,340],kind:"opts",q:"Which wire is it?",ask:"The contactor doesn't pull in. When you pull a wire off the coil, you read about 26 V between that wire and the other one. With the wire back on, most of it is gone. One of the wires has a bad splice. Which one?",opts:W.map((w,k)=>[String(k),w[2]]),
   need(r){return mFind(B,r,"v",W[i][0],W[i][1],q=>q.on&&q.x>3).length?"":"Your readings don't show that yet. Measure along a wire: one lead at each end of it, while the thermostat calls."},right:a=>a===String(i)||"That wire is good: there is hardly any voltage from one end to the other.",
   get why(){return `${vN(B.between(jK(B,W[i][0]),jK(B,W[i][1])))} are lost along this one wire, and only ${vN(B.v(B.key("cc"),"A1","A2"))} are left for the coil. Make a new splice.`}}}},

{n:"Find the short",h:"What blows the fuse?",
 how:"Leave the power off and look for the short in ohms, from the Y side to C. Pull the loads off one after the other. When the short is gone, you've just pulled off the bad one. Measure that one alone to make sure. If the short stays with all loads off, it's in the cable.",
 make(){const v=mPick(["cc","re","wire"]),B=mBoard(`pa panel1 20 60 Breaker
x xfmr1 220 70 Transformer
fu fuse 390 210 Fuse
ts tstat 540 40 Thermostat
re relay 480 330 Fan relay
cc cont 790 260 Contactor`,`pa.H x.H bk
pa.N x.N wh
x.R fu.1 rd
fu.2 ts.R rd
x.C ts.C bl
ts.Y re.A ye
re.B x.C bl
ts.Y cc.A1 ye
cc.A2 ts.C bl`,{pa:{on:false},fu:{blown:true},ts:{mode:"cool",sp:88},...(v==="wire"?{}:{[v]:{coil:"short"}})},{zones:[{x:740,y:200,w:240,h:260,t:"Outdoor unit"}],f:C=>{if(v==="wire")mWire(C,"ts.Y","cc.A1").sh=mWire(C,"cc.A2","ts.C").id}});
  const alone=k=>mAlone(B,k);return {B,fn:"o",kind:"opts",q:"Where is the short?",ask:"The fuse blows as soon as the thermostat calls for cooling. The power is off now. Y feeds two coils: the fan relay indoors and the contactor outdoors.",opts:[["cc","The contactor's coil"],["re","The fan relay's coil"],["wire","The cable to the outdoor unit"]],
   need(r){if(v==="cc"||v==="re")return (v==="cc"?mFind(B,r,"o","cc.A1","cc.A2",alone("cc")):mFind(B,r,"o","re.A","re.B",alone("re"))).length?"":"You haven't measured that coil alone yet. Pull one of its wires off.";
    const w=mWire(B,"ts.Y","cc.A1"),b=mWire(B,"cc.A2","ts.C"),id=[B.key("cc").id,B.key("re").id],off=m=>!m.some(q=>id.some(z=>q.startsWith(z+":")));return r.some(q=>q.fn==="o"&&q.x<3&&(off(q.A)||off(q.B))&&[q.A,q.B].some(m=>m.includes(tkey(w.a.p,w.a.t))||m.includes("~"+w.id)))?"":"Show it: pull both coils off on the Y side, and measure from Y to C once more."},
   right:a=>a===v||"That doesn't fit your readings.",
   why:v==="wire"?"With both coils off there is still almost 0 Ω from Y to C. The insulation of the cable is worn through somewhere, often where it goes through sheet metal.":`${v==="cc"?"The contactor's":"The relay's"} coil alone reads 0.6 Ω. A good one has about ${v==="cc"?"11":"17.5"} Ω. It pulls so much current that the fuse blows at every call.`}}}
];
