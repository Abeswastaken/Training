/* ============ Lesson: Reading a wiring diagram ============ */
(()=>{
/* a small cooling unit, without its fans so that there is less to look at. Panel and thermostat are outside of it: their wires are run on the job */
const UNIT=`pa panel 10 20 Panel
ts tstat 10 300 Thermostat
x xfmr 250 60 Transformer
hp hps 480 100 High pressure switch
cc cont 250 280 Contactor
rc cap1 460 300 Run capacitor
co comp 620 250 Compressor`,WIRES=`pa.L1 cc.L1 bk
pa.L2 cc.L2 rd
cc.L1 x.240 bk
cc.L2 x.COM rd
x.R ts.R rd
x.C ts.C bl
ts.Y hp.1 ye
hp.2 cc.A2 ye
cc.A1 x.C bl
cc.T1 co.C bk
cc.T2 rc.1 rd
rc.1 co.R rd
rc.2 co.S bl`,ZONE={x:210,y:14,w:600,h:450,t:"Cooling unit"},SMALL="pa 10 30,ts 240 40,x 30 262,hp 220 290,rc 330 262,cc 20 440,co 250 450",ZSMALL={x:-6,y:214,w:480,h:462,t:"Cooling unit",b:1};
const unit=(st={},o={})=>()=>{const w=WL.wide(),B=WX.mk(WX.mkBoard(),UNIT,WIRES,{ts:{mode:"cool",sp:72},...st});WL.place(B,SMALL);B.env=WX.newEnv({hold:77});B.world=WX.machine;B.zones=[{...(w?ZONE:ZSMALL)}];if(o.f)o.f(B);B.run(o.run||8);B.simT=0;B.msgs=[];return B};
const HV="pa.L1 cc.L1,pa.L2 cc.L2,cc.L1 x.240,cc.L2 x.COM,cc.T1 co.C,cc.T2 rc.1,rc.1 co.R,rc.2 co.S",LV="x.R ts.R,x.C ts.C,ts.Y hp.1,hp.2 cc.A2,cc.A1 x.C";
const isTerm=(h,s)=>h&&h.k==="term"&&h.p.k+"."+h.t===s,isWire=(W,a,b)=>{const w=W.S.card&&W.S.card.w;return !!w&&w===WX.mWire(W.M.B,a,b)};
const table=l=>`<table class="wbTb"><tbody>${l.map(r=>`<tr><th>${r[0]}</th><td>${r[1]}</td></tr>`).join("")}</tbody></table>`;
/* follow a circuit from part to part: [part, wires that light up with it, what is said] */
const TR=[[["ts","x.R ts.R","Right. In at R, through the contact that calls for cooling, out at Y."],["hp","ts.Y hp.1","Yes. The high pressure switch is closed as long as the pressure is all right."],["cc","hp.2 cc.A2","There is the load: the coil of the contactor. It does the pulling."],["x","cc.A1 x.C","And back to C. Now the circuit is closed."]],
 [["cc","pa.L1 cc.L1","Yes. Into L1 and through the first pole to T1."],["co","cc.T1 co.C","Right. Into C, through the run winding, out at R."],["cc","rc.1 co.R,cc.T2 rc.1","From R by way of the capacitor's terminal to T2, and through the second pole to L2."],["pa","pa.L2 cc.L2","Back in the panel. The compressor gets the full 240 V."]]];
const trace=(h,W)=>{if(!h)return false;const n=W.tr||0,all=TR.flat(),s=all[n];if(!s)return false;const p=h.p||null;if(!p){W.BN.say("Press a part, not a wire.");return true}
 if(p.k===s[0]){if(n===TR[0].length)W.way=[];(W.way=W.way||[]).push(s[1]);W.tr=n+1;W.lit(W.way.join(","));W.BN.say(s[2],"ok")}
 else W.BN.say(n===0?"Start at R of the transformer: where does the red wire go from there?":n===TR[0].length?"Start at L1 of the panel: where does the black wire go from there?":`Not yet. You are at the ${WX.esc(W.key(all[n-1][0]).label.toLowerCase())}. Which part comes next?`);return true};
/* a relay with one contact of each kind */
const RELAY=()=>{const w=WL.wide(),B=WX.mk(WX.mkBoard(),`pa panel1 10 30 Breaker
x xfmr1 190 40 Transformer
sw toggle 370 60 Switch
re relay 510 40 Relay
l1 lamp 720 20 Light 1
l2 lamp 720 140 Light 2`,`pa.H x.H bk
pa.N x.N wh
x.R sw.1 rd
sw.2 re.A ye
re.B x.C bl
x.R re.1 rd
re.1 re.4 rd
re.6 l1.1 or
re.5 l2.1 pu
l1.2 l2.2 bl
l2.2 x.C bl`,{sw:{in:false},l1:{v:24},l2:{v:24}});WL.place(B,"pa 10 30,x 200 40,sw 20 250,re 150 230,l1 320 220,l2 320 340");B.env=WX.newEnv({});B.world=WX.machine;B.run(1);B.simT=0;B.msgs=[];return B};

/* ---------- Try it, 1: the same part on another drawing ---------- */
const sym=(k,n,a,b)=>`<svg class="wbSy" viewBox="-70 -40 140 76" role="img" aria-label="Ladder symbol">${`<path d="M-66 0H-22M22 0H66" stroke="var(--ink)" stroke-width="2.4" fill="none" stroke-linecap="round"/>`}${WX.ladSym(k,null,{t:k==="coil"?n:""})}<text x="0" y="-22" text-anchor="middle">${k==="coil"?"":n}</text><text x="-60" y="17">${a}</text><text x="60" y="17" text-anchor="end">${b}</text></svg>`;
const byPart=(k,no)=>({h,lad})=>h.p&&h.p.k===k?true:h.p?`That's the ${WX.esc(h.p.label.toLowerCase())}. ${no||""}`:"Press a part.";
const FIND=[
 {v:"board",ask:()=>`The ladder diagram shows this coil:${sym("coil","CC","C1","C2")}Press the part it belongs to.`,r:byPart("cc","CC is the one whose coil pulls two contacts together."),why:"CC is the contactor. Its coil sits at the bottom, between C1 and C2.",way:"part:cc"},
 {v:"board",ask:()=>`The ladder diagram shows this contact:${sym("no","CC","L1","T1")}Press the part it belongs to.`,r:byPart("cc","A contact and a coil with the same letters are one part."),why:"L1 and T1 of CC are one pole of the contactor. The coil with the same letters moves it.",way:"part:cc"},
 {v:"board",ask:()=>`The ladder diagram shows this switch:${sym("pl","LPS","1","2")}Press the part it belongs to.`,r:byPart("lp","The bell under the arm means pressure, and the L stands for low."),why:"LPS is the low pressure switch. The bell under the arm stands for pressure.",way:"part:lp"},
 {v:"board",ask:()=>`The ladder diagram shows this symbol:${sym("fuse","FU","1","2")}Press the part it belongs to.`,r:byPart("fu","A thin strip in a small box: it melts when too much current flows."),why:"FU is the fuse in the 24 V circuit.",way:"part:fu"},
 {v:"board",ask:()=>`The ladder diagram shows this symbol:${sym("cap","CAP","C","HERM")}Press the part it belongs to.`,r:byPart("ca","Two plates that don't touch: they store charge."),why:"CAP is the run capacitor. Between C and HERM sits the compressor's half of it, between C and FAN the fan's half.",way:"part:ca"},
 {v:"ladder",ask:()=>"Here is the ladder diagram. Press the piece that does the pulling when the contactor gets 24 V.",r:({h,lad})=>h.e&&h.e.p&&h.e.p.k==="cc"?h.e.sym==="coil"?true:"That's one of its contacts. It gets pulled. What pulls it?":"Look for the letters CC in the 24 V circuit.",why:"The circle with CC in it is the coil. In the 240 V circuit you find the two contacts that it pulls in.",way:"li:cc.coil"},
 {v:"ladder",ask:()=>"Here is the ladder diagram. Press the contact that opens when the refrigerant has leaked out.",r:({h})=>h.p&&h.p.k==="lp"?true:h.p&&h.p.k==="hp"?"That one opens when the pressure gets too high.":"Without refrigerant the pressure is low. Which switch looks after that?",why:"LPS opens when the pressure falls too low. It sits in the 24 V circuit, so the contactor drops out and both motors stop.",way:"li:lp.pl"},
 {v:"ladder",ask:()=>"Here is the ladder diagram. Press the contact in the thermostat that asks for cooling.",r:({h})=>h.e&&h.p.k==="ts"?h.e.sym==="tc"?true:"Right part, wrong contact. The one you need goes from R to Y.":"It's the first switch after the fuse.",why:"R to Y. The zigzag under the arm stands for temperature. The arm lies below, so the contact closes when it gets warmer.",way:"li:ts.tc"},
 {v:"sheet",ask:()=>"Here is the connection diagram. A yellow wire starts at <b>Y</b> of the thermostat. Press the terminal at its other end.",r:({h})=>isTerm(h,"lp.2")?true:h.k==="term"?"Not that one. Start at Y and stay on the same line. Where it crosses another one, it only passes by.":"Press the small circle at the end of the line.",why:"It ends at terminal 2 of the low pressure switch. It is dashed because it's run on the job.",way:"term:lp.2"},
 {v:"sheet",ask:()=>"Here is the connection diagram. A blue wire starts at <b>HERM</b> of the capacitor. Press the terminal at its other end.",r:({h})=>isTerm(h,"co.S")?true:h.k==="term"?"Not that one. Start at HERM and stay on the same line.":"Press the small circle at the end of the line.",why:"HERM feeds S, the compressor's start winding. HERM stands for hermetic compressor.",way:"term:co.S"},
 {v:"sheet",ask:()=>"Here is the connection diagram. A brown wire starts at <b>FAN</b> of the capacitor. Press the terminal at its other end.",r:({h})=>isTerm(h,"fa.BN")?true:h.k==="term"?"Not that one. Start at FAN and stay on the same line.":"Press the small circle at the end of the line.",why:"It ends at the fan motor's brown lead, its start winding.",way:"term:fa.BN"},
 {v:"sheet",ask:()=>"Here is the connection diagram. Press the wire that brings C from the transformer to the contactor's coil.",r:({h})=>h.k==="wire"&&h.w===WX.mWire(h.B,"cc.A2","x.C")?true:h.k==="wire"?"That one goes somewhere else. Look for a blue wire that starts at C of the transformer.":"Press the line itself.",why:"It is blue and dashed: it runs from the air handler indoors to the unit outside.",way:"wire:cc.A2 x.C"}];
const find={name:"Find",n:6,meter:false,end:"The names, the symbols and the lines: you can go from one drawing to the other.",make(i,used,W){const kinds=["board","ladder","sheet"],v=kinds[i%3],l=FIND.filter(q=>q.v===v&&!used.includes(q)),q=WX.pick(l);used.push(q);return {B:i?null:WL.ready("cond"),kind:"press",ask:q.ask,why:q.why,right:(a,W)=>q.r({...a,h:{...a.h,B:W.M.B}}),way:()=>[q.way],start(W){W.BN.setView(q.v)}}}};

/* ---------- Try it, 2: a wire that went back on the wrong terminal ---------- */
/* [what happens now, what was put wrong: [wire, its new end], why] */
const WRONG=[
 ["The thermostat was changed yesterday. Since then it calls for cooling, and nothing starts.","ts.Y hp.1","ts.W hp.1","The yellow wire sat on W in place of Y. W calls for heat, so the call for cooling never got to the contactor."],
 ["The thermostat was changed yesterday. Since then the compressor runs whenever the fan switch is on On, even in a cool house.","ts.Y hp.1","ts.G hp.1","The yellow wire sat on G in place of Y. G calls for the indoor fan. On a call for cooling the thermostat closes both, so at first it all seemed to work. But with the fan switch on On, G stays closed all day, and so did the contactor."],
 ["The compressor was changed yesterday. Now it only hums, until its overload opens.","rc.2 co.S>rc.1 co.R","rc.2 co.R>rc.1 co.S","The wires on S and R were swapped. The start winding sat straight on the line, and the run winding got its current through the capacitor."],
 ["The transformer was changed yesterday. Now R to C reads more than 30 V.","cc.L1 x.240","cc.L1 x.208","The black wire sat on 208 in place of 240. With 240 V on the 208 V tap, everything on the 24 V side gets about 15% too much."],
 ["The contactor was changed yesterday. It pulls in, but the compressor doesn't make a sound.","cc.T1 co.C","cc.T2 co.C","The compressor's black wire sat on T2 in place of T1. Both of its ends were on the same leg, so there was no voltage between them."],
 ["The capacitor was changed yesterday. Now the compressor only hums, until its overload opens.","cc.T2 rc.1","cc.T2 rc.2","The red wire from T2 sat on the other tab, together with the wire to S. So the start winding got the line straight, and the run winding only through the capacitor."]];
const nets=B=>{const N=B.nets().net,m=new Map();B.parts.forEach(p=>WX.termsOf(p).forEach(q=>{const k=p.k+"."+q[0],n=N.get(WX.tkey(p.id,q[0]));if(!m.has(n))m.set(n,[]);m.get(n).push(k)}));const o={};m.forEach(l=>l.forEach(k=>{o[k]=l.slice().sort().join(" ")}));return o};
const differ=(B,R)=>{const a=nets(B),b=nets(R);return Object.keys(b).filter(k=>a[k]!==b[k])};
let sheet=null;
const wrong={name:"Job",n:2,wire:true,settable:p=>p.k==="ts"?["mode","fan","sp"]:[],end:"The drawing on the door shows how it has to be. Compare it terminal by terminal, and trust the letter more than the color.",ref:()=>sheet,
 make(i,used,W){const c=WX.pick(WRONG.filter(q=>!used.includes(q)));used.push(c);const off=B=>{WX.mains(B).forEach(p=>{p.st.on=false});B.changed()},R=unit({},{f:off})(),B=unit({},{f:B=>{const old=c[1].split(">"),nw=c[2].split(">"),l=old.map(s=>WX.mWire(B,...s.split(" "))),col=l.map(w=>w.c);l.forEach(w=>B.cut(w));nw.forEach((s,k)=>WX.wLine(B,s+" "+col[k]));off(B)}})();
  sheet=R;return {B,kind:"check",ask:`${c[0]} The board shows how it is wired now. <b>Diagram</b> and <b>Ladder</b> show the sheet on the door: that's how it should be. Find the difference and put it right.`,why:c[3],
   hint:W=>{const d=differ(W.M.B,R).filter(k=>!/\.(N|G)$/.test(k)),p=d.length?W.key(d[0].split(".")[0]):null;return p?`Compare what sits on the ${WX.esc(p.label.toLowerCase())}, on the board and on the diagram.`:"It all agrees now. Press Check."},
   right:(v,W)=>{const d=differ(W.M.B,R);if(d.length)return "Not yet. The board and the diagram still don't agree. Go through the wires of one part after the other.";return true},
   after(W){W.shut=true;W.BN.setTool("meter");W.BN.act({k:"power",v:true})},start(W){W.shut=false;W.BN.setView("board");W.BN.setTool("wire")},
   way:()=>c[2].split(">").map(s=>"cut:"+s).concat(c[1].split(">").map(s=>"join:"+s),["btn:check"])}}};

/* ---------- Try it, 3: what stops ---------- */
const LOADS=[["co","The compressor"],["fa","The condenser fan"],["cc","The contactor's coil"],["ts","The thermostat's display"]];
/* [what happens, how it is done to the board, what to say after it] */
const EVENTS=[
 ["The high pressure switch opens.",B=>{B.key("hp").st.fail=true},"It sits in line with the contactor's coil. No current through the coil, no contacts, so both motors stop. The display hangs between R and C and doesn't care."],
 ["The refrigerant leaks out and the low pressure switch opens.",B=>{B.key("lp").st.fail=true},"All switches in line with the coil do the same: any one of them opens, and the contactor drops out."],
 ["The 24 V fuse blows.",B=>{B.key("fu").st.blown=true},"It's the first thing after R. Everything on the 24 V side is behind it, the display too."],
 ["Somebody pulls the disconnect of the outdoor unit.",B=>{B.key("di").st.on=false},"Both motors lose their 240 V. But the 24 V come from the air handler, on a breaker of its own: the coil still gets its voltage and stays pulled in."],
 ["The breaker of the air handler trips.",B=>{B.key("pa").st.on2=false},"The transformer has no more power, so the whole 24 V side is dead. L1 and L2 of the contactor are still live."],
 ["The room is cool enough, and the thermostat opens R to Y.",B=>{B.key("ts").st.sp=85},"That's how it is stopped every day: the coil loses its 24 V, and the contactor lets go of both motors."],
 ["The black wire from T1 to the fan motor burns off.",B=>{WX.mWire(B,"cc.T1","fa.BK").open=true},"That wire feeds only the fan. The compressor has a wire of its own on T1 and runs on, but its pressure climbs without the fan."],
 ["The red wire from the capacitor's C to the compressor's R burns off.",B=>{WX.mWire(B,"ca.C","co.R").open=true},"Without its run winding the compressor stops. The fan gets the other leg from C of the capacitor by a wire of its own."],
 ["The red wire from T2 to the capacitor's C burns off.",B=>{WX.mWire(B,"cc.T2","ca.C").open=true},"C of the capacitor is a meeting point: both motors get their second leg from there. The coil is still pulled in."]];
const stopped=e=>{const B=WL.ready("cond");e[1](B);B.changed();B.run(20);const s=new Set();if(Math.abs(B.key("co").st.w)<.5)s.add("co");if(Math.abs(B.key("fa").st.w)<.5)s.add("fa");if(B.v(B.key("cc"),"A1","A2")<12)s.add("cc");if(B.v(B.key("ts"),"R","C")<12)s.add("ts");return s};
const stops={name:"Round",n:4,view:"ladder",meter:false,h:640,end:"Find the switch, look what is in line behind it, and you know what stops.",make(i,used){const e=WX.pick(EVENTS.filter(q=>!used.includes(q))),S=stopped(e);used.push(e);
 return {B:WL.ready("cond"),kind:"multi",keep:i>0,q:"What stops?",ask:e[0]+" The unit was running. Choose everything that stops or goes dead.",opts:LOADS,why:e[2],
  right:v=>{const miss=LOADS.filter(l=>S.has(l[0])&&!v.has(l[0])),much=LOADS.filter(l=>!S.has(l[0])&&v.has(l[0]));if(!miss.length&&!much.length)return true;return much.length?`${much[0][1]} ${much[0][0]==="cc"?"still gets its 24 V":much[0][0]==="ts"?"stays on":"runs on"}. Look on the ladder which way its current takes.`:v.size?"Something else stops as well. Look what sits behind it in the same circuit.":"Something does stop. Follow the circuit on the ladder."},
  after(W){e[1](W.M.B);W.M.B.changed();W.BN.sync(false)},way:()=>[...S].map(k=>`css:[data-w="tick"][data-v="${k}"]`).concat("btn:check")}}};

window.LESSON={id:"wire-read",sec:"Wiring board",secHref:"/wiring/",title:"Reading a wiring diagram",lead:"The sheet inside a unit's door has two drawings of the same wiring. Learn to go from the unit to the drawings and back, and to follow a circuit with a finger and with a meter.",
steps:[
 WL.step({t:"The sheet inside the door",body:`<p>Most units carry a sheet with their wiring, usually on the inside of the access panel or of the control box cover. One drawing on it is the <b>connection diagram</b>: every part as an outline, every terminal with its letter, every wire as a line. The parts sit about where they really are.</p><p>In the picture, the unit is on the left of the handle, and its drawing on the right.</p>`,
  mathT:"Short names you will meet often",math:table([["CC, CONT","contactor"],["COMP","compressor"],["CAP","capacitor"],["HPS, LPS","high and low pressure switch"],["TRANS","transformer"],["TSTAT","thermostat"],["COND FAN, OFM","condenser fan, outdoor fan motor"],["FU","fuse"]])+`<p>They differ from maker to maker. The legend on the sheet tells what this one uses.</p>`,
  make:unit(),wipe:.5,meter:false,
  todo:[["Pull the round handle all the way to the left, and then to the right.",W=>W.wmin<.12&&W.wmax>.88,["wipe:0","wipe:1"]],["The drawing calls one part <b>CC</b>. Find it and press it.",WL.card("cc"),["part:cc"]],["Now find <b>HPS</b> and press it.",WL.card("hp"),["part:hp"]]],
  end:"CC is the contactor, HPS the high pressure switch. The legend on the sheet explains the short names."}),
 WL.step({t:"One wire, from end to end",body:`<p>A line is a wire. The letters on it are its color: BLK, RED, BLU, YEL. <b>Solid</b> lines were put in at the factory. <b>Dashed</b> lines are run on the job: from the panel, and to the thermostat. Thick lines carry line voltage, thin ones 24 V.</p><p>Where two lines cross, the wires only pass each other. They are joined at a terminal or at a dot. (A few old drawings leave the dot away and let a wire that only passes make a small jump.)</p><p>The color helps you to find a wire. What counts is the <b>letter on the terminal</b>: somebody may have used whatever wire was on the truck.</p>`,
  make:unit(),view:"sheet",views:["board","sheet"],meter:false,
  pick(h,W){if(h.k!=="term")return false;const ok=isTerm(h,"hp.1");W.U.marks=[{p:h.p.id,t:h.t,c:ok?"ok":""}];W.BN.paint(true);if(W.todo&&W.todo.i===0)W.BN.say(ok?"Right: terminal 1 of the high pressure switch.":"Not that one. Start at Y of the thermostat and stay on the line that says YEL.",ok?"ok":"");return true},
  todo:[["A yellow wire starts at <b>Y</b> of the thermostat. Follow it and press the terminal at its other end.",W=>isTerm(W.last,"hp.1"),["term:hp.1"]],["Press any wire that is run on the job.",W=>!!(W.S.card&&W.S.card.w&&WX.shField(W.M.B,W.S.card.w)),["wire:x.R ts.R"]],["Two wires sit on <b>L1</b> of the contactor. Press the one that goes on to the transformer.",W=>isWire(W,"cc.L1","x.240"),["wire:cc.L1 x.240"]],["Press <b>Board</b> and see where that wire lies in the unit.",W=>W.S.view==="board",['css:[data-v="board"]']]],
  end:"Every line on the sheet is a wire you can put your finger on. Many of them don't run from the panel to the part, but on from one terminal to the next."}),
 WL.step({t:"The ladder: sorted by circuit",body:`<p>The second drawing is the <b>ladder diagram</b>, also called schematic. It has the same parts and leaves out where they are. The source is a rail on the left and a rail on the right. Every way from one to the other is a rung, with the switches first and the load at the end.</p><p>The connection diagram tells you <b>where a wire goes</b>. The ladder tells you <b>what makes a part run</b>.</p><p>One part can be in several places of the ladder. Pieces with the same letters belong together.</p>`,
  make:unit({ts:{mode:"cool",sp:80}}),stack:true,row:true,cols:3.8,meter:false,pick:()=>false,
  todo:[["Press the contactor in the upper picture. Count how often it lights up in the ladder.",WL.card("cc"),["part:cc"]],["In the ladder, press its <b>coil</b>: the circle with CC in it.",W=>!!(W.last&&W.last.lad&&W.last.e&&W.last.e.p&&W.last.e.p.k==="cc"&&W.last.e.sym==="coil"),["li:cc.coil"]],["Now press one of its <b>contacts</b>: two short bars with a gap.",W=>!!(W.last&&W.last.lad&&W.last.e&&W.last.e.p&&W.last.e.p.k==="cc"&&W.last.e.sym==="no"),["li:cc.no"]],["It's 77°F in the room. Press the thermostat and set it to 72°F. Watch both pictures.",W=>W.st("cc").in&&Math.abs(W.st("co").w)>.5,["part:ts",'css:[data-set="sp"][data-by="-1"]*8']]],
  end:"The coil got its 24 V and pulled both contacts in, and the compressor runs. In the unit that's one part. On the ladder it's in three places and in two circuits."}),
 WL.step({t:"Two circuits, two voltages",body:`<p>The <b>240 V circuit</b> does the work. Its wires are thick, and it can kill you. The <b>24 V circuit</b> only gives orders, over thin wire.</p><p>The two are never joined. They meet in just two parts. In the <b>transformer</b> a 240 V winding makes 24 V in a second one, through its iron core. In the <b>contactor</b> a 24 V coil pulls contacts together that carry 240 V.</p>`,
  make:unit(),btns:W=>[["hv","240 V circuit",W.cir==="hv"],["lv","24 V circuit",W.cir==="lv"]],press(k,W){W.cir=W.cir===k?"":k;W["did"+k]=true;W.lit(W.cir?W.cir==="hv"?HV:LV:null)},
  todo:[["Light up the 240 V circuit, and then the 24 V circuit.",W=>W.didhv&&W.didlv,["btn:hv","btn:lv"]],["Press the part that makes 24 V out of 240 V.",WL.card("x"),["part:x"]],["Press the part where 24 V switches 240 V.",WL.card("cc"),["part:cc"]],["Put one lead on R and the other one on C of the transformer.",WL.on("x.R","x.C"),["term:x.R","term:x.C"]]],
  end:W=>`${Math.round(W.v("x","R","C"))} V. A “24 V” transformer gives a little more as long as it has little to feed.`}),
 WL.step({t:"Follow a circuit",body:`<p>Why doesn't a part run? Follow its circuit: from one side of the source through every switch to the load, and from there back to the other side. Everything on that way has to be closed. The rest of the drawing you can forget.</p><p>Do it with your finger, first for the contactor's coil, then for the compressor. Look at any of the three pictures.</p>`,
  make:unit(),meter:false,pick:trace,
  todo:[["Start at <b>R</b> of the transformer. Press the parts the current goes through, one after the other, until you are back at the transformer.",W=>(W.tr||0)>=4,["part:ts","part:hp","part:cc","part:x"]],["Now the compressor. Start at <b>L1</b> of the panel, and go on until you are back at the panel.",W=>(W.tr||0)>=8,["part:cc","part:co","part:cc","part:pa"]]],
  end:"Two circuits, and the contactor is in both of them. If the compressor stands still, one of the two is open somewhere."}),
 WL.step({t:"Where does the voltage stop?",body:`<p>The thermostat calls, and nothing happens. The ladder tells you which switches have to be closed. The meter tells you which one isn't.</p><ul><li>Black lead on C, red lead on the way from R to the coil: <b>24 V up to the open switch, 0 V behind it</b>.</li><li>Both leads across a switch: <b>0 V when it's closed, 24 V when it's the one that is open</b>.</li></ul>`,
  make:unit({hp:{fail:true}}),
  todo:[["Black lead on <b>C</b> of the transformer, red lead on <b>Y</b> of the thermostat.",WL.on("x.C","ts.Y"),["term:x.C","term:ts.Y"]],["Now the red lead behind the high pressure switch: on its terminal <b>2</b>.",WL.on("x.C","hp.2"),['css:[data-lead="b"]',"term:hp.2"]],["One lead on each side of the switch: terminals <b>1</b> and <b>2</b>.",WL.on("hp.1","hp.2"),['css:[data-lead="a"]',"term:hp.1"]]],
  end:"24 V across it: this switch is open. The unit has stood still for a while, so the pressure is low, and the switch should have closed again by itself, unless it has a reset button. If it has only just opened, look first for what drove the pressure up: a dirty condenser, a fan that stands still, too much refrigerant."}),
 WL.step({t:"Drawn at rest",body:`<p>A drawing shows every contact <b>at rest</b>: no power, and nobody presses anything.</p><ul><li>Two bars with a gap: open at rest, <b>normally open</b>, NO.</li><li>The same with a slash through it: closed at rest, <b>normally closed</b>, NC.</li></ul><p>When the coil gets its voltage, all contacts of that relay change over at the same moment. This relay has one light on an NO contact, and one on an NC contact.</p>`,
  make:RELAY,stack:true,row:true,cols:3.2,meter:false,
  pick(h,W,lad){const p=h.p,i=W.todo?W.todo.i:9;if(!p||p.type!=="lamp"||i>2||i===1)return false;const on=p.st.l>.5;W.BN.say(on?`<b>${p.label}</b> is on.`:`<b>${p.label}</b> is dark. Its contact is ${p.k==="l1"?"open at rest":"open now"}.`,on?"ok":"");return true},
  todo:[["The switch is off, so the relay is at rest. Which light is on? Press it.",W=>!!(W.last&&W.last.p&&W.last.p.k==="l2"&&W.st("l2").l>.5),["part:l2"]],["Switch it on.",W=>W.st("sw").in&&W.st("l1").l>.5,["knob:sw"]],["Which light is on now? Press it.",W=>!!(W.last&&W.last.p&&W.last.p.k==="l1"&&W.st("l1").l>.5),["part:l1"]]],
  end:"The coil pulled, and both contacts changed over. On the paper it stays as it was. Always think of the drawing as the machine without power, and ask yourself what each coil will do."})
],
see:WL.see({k:"cond",view:"sheet",intro:"A whole air conditioner: the outdoor unit, the transformer in the air handler, the thermostat. It runs. Light up a circuit and look at it on the board, on the connection diagram and on the ladder. Then make something fail."}),
tryIntro:"",
tasks:[
 {t:"Same part, other drawing",intro:"Six short questions on an air conditioner. Each time you get one drawing and have to find something on it.",mount:WL.rounds(find)},
 {t:"One wire went back wrong",intro:"Somebody changed a part and mixed up a wire. The sheet on the door is right.",mount:WL.rounds(wrong)},
 {t:"What stops?",intro:"One thing opens. Read on the ladder what goes with it. After your answer it really happens on the board.",mount:WL.rounds(stops)},
 {t:"Service call: nothing starts",intro:"Use the ladder to see what has to be closed, and the meter to find out what isn't. An answer counts when your readings leave no other cause.",mount:WL.call({from:["condA hpsO","condA lpsO","condA wire24","condA tsY","condA xfO","condA coilO"],opts:["hpsO","lpsO","xfO","coilO","wire24","tsY","jam"]})}
],
job:`<h3>With the sheet in your hand</h3><ul>
<li><b>Take two photos before you touch a wire:</b> one of the sheet, one of the wiring as it is now.</li>
<li><b>Read the legend and the notes first.</b> The short names differ from maker to maker, and a star often marks something that not every unit has.</li>
<li><b>Ladder first, connection diagram second.</b> The ladder tells you which points to measure. The connection diagram tells you where to find them in the unit.</li>
<li><b>Don't trust a color.</b> In a 240 V circuit the white wire of a cable can be live. Look where the wire goes, and measure.</li>
<li><b>If the unit and the sheet don't agree,</b> somebody has changed something: another part, a jumper, a kit. Follow the wires before you believe either of them.</li>
<li><b>No sheet?</b> Write down the model number and look on the maker's website. Or draw your own ladder: the source, then the loads, then the switches in front of each.</li>
<li><b>Put the sheet back.</b> The next one needs it too.</li></ul>`,
sources:[["The Engineering Mindset: How relays work (coil, contacts, normally open and normally closed)","https://theengineeringmindset.com/how-relays-work/"],["The Engineering Mindset: Electrical transformer explained","https://theengineeringmindset.com/electrical-transformer-explained/"],["HVAC School: How to read AC schematics and diagrams (legend, solid and dashed lines)","https://hvacrschool.com/how-to-read-ac-schematics-and-diagrams-basics"],["Carrier: wiring diagrams 38A (connection diagram and ladder form on one label)","https://www.shareddocs.com/hvac/docs/1009/Public/0A/38A-1W.pdf"],["Contracting Business: Breaking down complicated schematics (drawn without power)","https://www.contractingbusiness.com/service/article/20859959/breaking-down-complicated-schematics"],["All About Circuits: Wires and connections (dots and crossing lines)","https://www.allaboutcircuits.com/textbook/reference/chpt-9/wires-and-connections/"],["Trane, 14.3 SEER2 heat pump J4HP5, installation manual (where the diagram is)","https://www.tranetechnologies.com/content/dam/common/oxbox/heat-pumps/doe_14-3_seer2_(j4hp5)/InstallationManual_J4HP5_14.3SEER2.pdf"],["EC&M: Electrical ladder drawing basics","https://ecmweb.com/basics/electrical-ladder-drawing-basics"],["ACHR News: Understanding wiring diagrams","https://www.achrnews.com/articles/88940-understanding-wiring-diagrams-is-a-necessity"]]};
})();
