/* ============ PNEUMATIC BUILDER: the build jobs and the 3-way valve drill ============
 JOBS[i]  n: name on its button, h: heading, ask: what has to be built, f(B): the parts and the lines that are given
          sol: the lines the learner has to make, set: {part: [settings that may be changed]}, ans: {part: {setting: right value}}
          tests: [{t: the situation, run(B): [passed, what was seen]}], each on its own copy of the board
          hints: [text, …] one more with each press, done: what to take away, sl: sliders to play with, pins: pressure tags
          tell(B), reads(B): the sentence and the numbers under the board, where the ones for a room with one valve don't fit */

/* ---------- what a test sees ---------- */
const hold=(B,T,s=420,k="room")=>{const r=B.key(k);r.st.T=r.st.hold=T;B.run(s)};
const atValve=(B,k="v")=>{const v=B.key(k);return B.isLinked(v,"A")?`The valve gets ${psi(B.p(v,"A"))} and stands ${howOpen(v.st.open)}`:`No tube reaches the valve, so its spring keeps it ${howOpen(v.st.open)}`};
/* heating valve in a cold and in a warm room, cooling valve the other way around */
const coldRoom=(T=66)=>({t:`The room gets cold, ${T}°F`,run(B){hold(B,T);const ok=B.key("v").st.open>.9;return [ok,`${atValve(B)}. ${ok?"The room gets full heat.":"The room stays cold."}`]}});
const warmRoom=(T=78)=>({t:`The room gets warm, ${T}°F`,run(B){hold(B,T);const ok=B.key("v").st.open<.05;return [ok,`${atValve(B)}. ${ok?"The heat is off.":"The room gets hotter and hotter."}`]}});
const twoHours=(o={})=>({t:o.t||"Two hours on an ordinary winter day",run(B){const r=B.key("room"),sp=B.key("ts").st.sp;r.st.hold=null;r.st.T=sp-1;let a=1e9,b=-1e9;B.run(5400);for(let i=0;i<30;i++){B.run(60);a=Math.min(a,r.st.T);b=Math.max(b,r.st.T)}
 const m=(a+b)/2,ok=Math.abs(m-sp)<1.6&&b-a<2;return [ok,b-a>=2?`The room swings between ${deg1(a)} and ${deg1(b)}.`:`The room settles at ${deg1(m)}. The thermostat is set to ${sp}°F.${r.st.win>.03?" It got so warm that somebody opened the window.":""}`]}});
const noAir=(want,say)=>({t:"The main air is lost",run(B){B.off=true;hold(B,B.key("ts").st.sp,900);const o=B.key("v").st.open,ok=want?o>.95:o<.05;return [ok,`The air bleeds away. ${atValve(B)}. ${say[ok?0:1]}`]}});

/* parts that several jobs share: one office, one valve */
const office=(x,o)=>({room:["room",x,20,"Office",{T:71,gain:2000}],ts:["tstat",x+30,50,"Thermostat",o||{}],fc:["fcoil",x+120,170,"Fan coil",{ua:340}]});
const LOOP=["bo.S pu.IN","pu.OUT v.W1","v.W2 fc.W1","fc.W2 bo.R"];

const JOBS=[
{n:"First tubes",h:"Give the thermostat its air and its valve",oa:20,
 ask:"This office is heated with hot water. The pipes are done, the tubes are not. Join the main air, the thermostat and the valve so that the thermostat holds the room at 72°F.",
 f(B){mk(B,{...office(490),ma:["main",0,60,"Main air"],bo:["boiler",0,330,"Boiler",{Tb:180}],pu:["pump",210,300,"Pump"],v:["v2",340,260,"Heating valve",{normal:"NO",spring:"4-8"}]},LOOP)},
 sol:["ma.OUT ts.M","ts.B v.A"],pins:[["ts","M"],["ts","B"]],sl:["out","gain","sp"],
 tests:[coldRoom(),warmRoom(),twoHours()],
 hints:["A two-pipe thermostat has two fittings. M takes in main air, all the time.","B is the branch. The thermostat lets out through B as much of the main air as the room temperature calls for.","The branch goes to the fitting on top of the valve, where the air pushes on the diaphragm."],
 done:"Main air goes into M and never changes. What comes out of B is the signal. This thermostat is direct acting: a colder room gives a lower pressure, and the spring opens the NO valve."},

{n:"Air station",h:"Clean, dry air at 20 psi",oa:20,
 ask:"The compressor is running, but its air is wet, oily and at 80 psi. Pipe the dryer, the filter and the reducing valve (PRV) in an order that makes sense, and set the PRV so the thermostat gets about 20 psi.",
 f(B){mk(B,{...office(640),comp:["comp",0,30,"Compressor"],fil:["filter",250,20,"Filter"],prv:["prv",340,20,"PRV",{set:0}],dry:["dryer",470,30,"Dryer",{},[40,118]],bo:["boiler",60,330,"Boiler",{Tb:180}],pu:["pump",270,300,"Pump"],v:["v2",440,260,"Heating valve",{normal:"NO",spring:"4-8"}]},[...LOOP,"ts.B v.A"])},
 sol:["comp.OUT dry.IN","dry.OUT fil.IN","fil.OUT prv.IN","prv.OUT ts.M"],set:{prv:["set"]},ans:{prv:{set:20}},pins:[["prv","IN"],["prv","OUT"],["ts","B"]],sl:["out"],
 tests:[{t:"Main air at the thermostat",run(B){B.run(900);const p=B.p(B.key("ts"),"M"),ok=p>17&&p<22.5;return [ok,`The thermostat gets ${psi(p)}. ${ok?"Enough to work any valve, and safe for a thermostat.":p<1?"No main air reaches it.":p<=17?"Too little: some valves need 13 psi and more to finish their stroke.":"Too much: thermostats are made for 25 psi at most."}`]}},
  {t:"Wet, oily air",run(B){const on=["comp","dry","fil","prv","ts"].map(k=>B.key(k)),walk=()=>{const seen=[on[0]];let net=B.netOf(on[0],"OUT");for(let i=0;i<5;i++){const nx=B.nets("air").members[net].map(k=>k.split(":")).filter(([id,t])=>["IN","M"].includes(t)&&!seen.some(p=>p.id===id)).map(([id])=>B.byId(id));if(nx.length!==1)return [seen,nx.length];seen.push(nx[0]);if(nx[0].type==="tstat")return [seen,1];net=B.netOf(nx[0],"OUT")}return [seen,0]};
   const [s,n]=walk(),ty=s.map(p=>p.type),i=t=>ty.indexOf(t);if(n>1)return [false,"The air splits up: part of it goes around a part of the station."];if(i("tstat")<0)return [false,`The air stops at the ${s[s.length-1].label.toLowerCase()}.`];
   if(i("dryer")<0)return [false,"The dryer is left out. Water gets into the tubes and plugs the tiny holes in the thermostat."];if(i("filter")<0)return [false,"The filter is left out. Oil from the compressor gets into the thermostat."];if(i("prv")<0)return [false,"There is no reducing valve in the line."];
   if(i("prv")<i("dryer")||i("prv")<i("filter"))return [false,`The ${i("prv")<i("dryer")?"dryer":"filter"} comes after the PRV. At 80 psi the water is squeezed out of the air, at 20 psi much of it stays in. Clean and dry the air first, then bring it down.`];return [true,"The dryer takes the water out and the filter the oil, both at tank pressure. Then the PRV brings it down."]}},
  coldRoom(),warmRoom()],
 hints:["The PRV comes last. Air holds less water at 80 psi than at 20 psi, so dry it while it is still at tank pressure.","Compressor, dryer, filter, PRV, thermostat.","Set the PRV to 20 psi. Tap the PRV, or use the slider under Settings."],
 done:"Compressor, dryer, filter, PRV: that is the order in the specification for US government buildings too (UFGS 15910N). The tank swings between 70 and 90 psi, and the PRV keeps the main air at 20 psi all the same."},

{n:"One tube",h:"A thermostat with only one tube",oa:20,
 ask:"Older buildings have only one tube in the wall. This thermostat has no fitting for main air: all it can do is let air out. Use the restrictor, a hole of 0.005 in., to make it work.",
 f(B){mk(B,{...office(490,{pipes:1}),ma:["main",0,60,"Main air"],re:["restrictor",180,110,"Restrictor"],bo:["conv",0,330,"Converter",{Tb:180}],pu:["pump",200,300,"Pump"],v:["v2",340,260,"Heating valve",{normal:"NO",spring:"4-8"}]},LOOP)},
 sol:["ma.OUT re.A","re.B ts.B","re.B v.A"],pins:[["ma","OUT"],["ts","B"]],sl:["out","gain","sp"],
 tests:[coldRoom(),warmRoom(),twoHours()],
 hints:["The restrictor lets a trickle of main air through. The thermostat lets some of it out again. What stays in the tube is the signal.","The restrictor sits between the main air and everything else.","The thermostat and the valve are both on the far side of the restrictor, on the same tube."],
 done:"The restrictor feeds the tube, the thermostat bleeds it. Without the restrictor, the main would push in air much faster than the thermostat can let it out, and the pressure would never change."},

{n:"Computer room",h:"Cooling that carries on without air",oa:92,
 ask:"Last month the air compressor died and the computers in this room overheated. Change the valve and the thermostat so that lost air means full cooling, and the room is still held at 72°F on a normal day.",
 f(B){mk(B,{...office(490,{act:"DA"}),ma:["main",0,60,"Main air"],bo:["chiller",0,330,"Chiller",{Tb:44}],pu:["pump",210,300,"Pump"],v:["v2",340,260,"Cooling valve",{normal:"NC",spring:"4-8"}]},[...LOOP,"ma.OUT ts.M","ts.B v.A"]);B.key("room").st.gain=5000;B.key("room").label="Computer room";B.key("fc").st.ua=900},
 sol:[],set:{v:["normal"],ts:["act"]},ans:{v:{normal:"NO"},ts:{act:"RA"}},pins:[["ts","M"],["ts","B"]],sl:["out","gain","sp"],
 tests:[noAir(true,["Cold water keeps running: the computers stay cool.","No cold water: the computers overheat again."]),
  {t:"The room gets warm, 78°F",run(B){hold(B,78);const ok=B.key("v").st.open>.9;return [ok,`${atValve(B)}. ${ok?"Full cooling.":"The room gets hotter and hotter."}`]}},
  {t:"The room gets cold, 66°F",run(B){hold(B,66);const ok=B.key("v").st.open<.05;return [ok,`${atValve(B)}. ${ok?"The cooling is off.":"The room gets colder and colder."}`]}},twoHours({t:"Two hours on a hot day"})],
 hints:["Without air only the spring is left. Which valve does the spring push open?","Now air shuts the valve. So a warm room has to give less pressure, not more.","Less pressure in a warmer room: that is a reverse acting thermostat."],
 done:"First decide what lost air has to do: that picks the valve. Then pick the thermostat that goes with it. Cooling with an NO valve needs a reverse acting (RA) thermostat."},

{n:"Wrong spare",h:"The only spare thermostat is reverse acting",oa:20,
 ask:"The boiler is on port NO of this 3-way valve, so lost air means heat. That needs a direct acting thermostat, but the only one on the truck is reverse acting. Put the reversing relay to work.",
 f(B){SYS.rev.f(B);["M","P","B"].forEach(t=>B.cut(B.between(B.key("rv"),t)))},
 sol:["ma.OUT rv.M","ts.B rv.P","rv.B v.A"],pins:[["ts","M"],["ts","B"],["rv","B"]],sl:["out","gain","sp"],
 tests:[{t:"The room gets cold, 66°F",run(B){hold(B,66);const o=1-B.key("v").st.open,ok=o>.9;return [ok,`${atValve3(B)}. ${ok?"The room gets full heat.":"The room stays cold."}`]}},
  {t:"The room gets warm, 78°F",run(B){hold(B,78);const o=1-B.key("v").st.open,ok=o<.05;return [ok,`${atValve3(B)}. ${ok?"The heat is off.":"The room gets hotter and hotter."}`]}},
  {t:"The main air is lost",run(B){B.off=true;hold(B,72,900);const o=1-B.key("v").st.open,ok=o>.95;return [ok,`The air bleeds away. ${atValve3(B)}. ${ok?"The room gets heat.":"The room gets no heat."}`]}},twoHours()],
 hints:["The relay sits between the thermostat and the valve.","IN is where the thermostat's signal goes in. OUT is where the turned-over signal comes out.","A relay makes its own output, so it needs main air on M."],
 done:"The relay sends 16 psi minus its signal: 3 psi in gives 13 psi out, 13 psi in gives 3 psi out. The valve now sees a direct acting thermostat."},

{n:"Heat, then cool",h:"One thermostat, two valves, never both open",oa:55,
 ask:"One thermostat has to run a heating valve and a cooling valve. Make the tubes, and set the two positioners so the valves take turns with a gap in between: heating on the lowest pressures, cooling on the highest.",
 f(B){SYS.seq.f(B);const c=(k,t)=>B.linkAt(B.key(k),t).forEach(B.cut);["M","B"].forEach(t=>c("ts",t));["vh","vc"].forEach(k=>["M","A"].forEach(t=>c(k,t)));Object.assign(B.key("vh").st,{pstart:3,pspan:12});Object.assign(B.key("vc").st,{pstart:3,pspan:12})},
 sol:["ma.OUT ts.M","ma.OUT vh.M","ma.OUT vc.M","ts.B vh.A","ts.B vc.A"],set:{vh:["pstart","pspan"],vc:["pstart","pspan"]},ans:{vh:{pstart:3,pspan:4},vc:{pstart:9,pspan:4}},pins:[["ts","M"],["ts","B"]],sl:["out","gain","sp"],tell:B=>SYS.seq.tell(B),reads:B=>SYS.seq.reads(B),
 tests:[{t:"The room gets cold, 68°F",run(B){hold(B,68);const h=B.key("vh").st.open,c=B.key("vc").st.open,ok=h>.9&&c<.03;return [ok,`The branch is at ${psi(B.p(B.key("ts"),"B"))}. Heating stands ${howOpen(h)}, cooling ${howOpen(c)}.`]}},
  {t:"The room gets warm, 76°F",run(B){hold(B,76);const h=B.key("vh").st.open,c=B.key("vc").st.open,ok=c>.9&&h<.03;return [ok,`The branch is at ${psi(B.p(B.key("ts"),"B"))}. Heating stands ${howOpen(h)}, cooling ${howOpen(c)}.`]}},
  {t:"From cold to warm, one step at a time",run(B){let bad=null,gap=0;for(let T=69;T<=75;T+=.25){hold(B,T,150);const h=B.key("vh").st.open,c=B.key("vc").st.open;if(h>.03&&c>.03&&!bad)bad=[T,h,c];if(h<.02&&c<.02)gap++}
   if(B.key("vh").st.open-B.key("vc").st.open>.9)return [false,"The valves don't move at all."];
   return [!bad&&gap>1,bad?`At ${deg1(bad[0])} both valves are open: heating ${pct(bad[1])}, cooling ${pct(bad[2])}. They work against each other.`:gap>1?"The heating valve is shut before the cooling valve starts. In between, both rest.":"There is no gap: as soon as one shuts, the other one opens. The least drift and they overlap."]}}],
 hints:["A valve with a positioner has two tubes: main air on M, and the thermostat's signal on top.","The heating valve is NO. Let it shut as the branch goes from 3 to 7 psi: start 3, span 4.","Leave a gap of 2 psi. The cooling valve then opens from 9 to 13 psi: start 9, span 4."],
 done:"3 to 7 psi for heating, 9 to 13 psi for cooling, and 2 psi in between where nothing runs. The positioners make sure of it, whatever the springs do under water pressure. (UFC 3-410-02A uses the same numbers.)"},

{n:"Fan interlock",h:"No fan, no outdoor air",oa:10,
 ask:"When this shop's supply fan stops, its outdoor air damper stays open, and in winter the cold air falls in. Use the EP valve, an air valve with a coil, so that the damper only gets air while the fan runs.",
 f(B){mk(B,{ma:["main",0,20,"Main air"],ep:["ep",240,30,"EP valve"],ol:["louver",20,210,"Outdoor louver"],od:["damper",130,210,"Outdoor damper",{normal:"NC",spring:"8-13"}],fa:["fan",290,210,"Supply fan"],room:["room",470,110,"Shop",{T:62,gain:9000,loss:200}]},["ol.D od.D1","od.D2 fa.D1","fa.D2 room.SA"])},
 sol:["ma.OUT ep.NC","ep.C od.A","fa.AUX ep.E"],pins:[["ma","OUT"],["ep","C"]],sl:["out"],
 tell(B){const f=B.key("fa").st.run,o=B.key("od").st.open;return `The fan ${f?"runs":"stands still"}. The damper gets <b>${psi(B.p(B.key("od"),"A"))}</b> and stands ${howOpen(o)}. ${o>.05?`Air at <b>${deg(B.Tout)}</b> ${f?"is blown":"falls"} into the shop.`:f?"The fan has no fresh air to blow.":"No cold air gets in."}`},
 reads(B){return [["Shop",deg1(B.key("room").st.T)],["Fan",B.key("fa").st.run?"On":"Off"],["At the damper",psi(B.p(B.key("od"),"A"))],["Damper",pct(B.key("od").st.open)],["Outdoors",deg(B.Tout)]]},
 tests:[{t:"The fan runs",run(B){B.key("fa").st.hoa="hand";B.run(240);const o=B.key("od").st.open,ok=o>.95;return [ok,`The damper gets ${psi(B.p(B.key("od"),"A"))} and stands ${howOpen(o)}.${ok?" Fresh air comes in.":" The fan has nothing to blow."}`]}},
  {t:"The fan stops",run(B){const f=B.key("fa").st;f.hoa="hand";B.run(180);const was=B.key("od").st.open;f.hoa="off";B.run(400);const o=B.key("od").st.open,ok=o<.05&&was>.5;return [ok,ok?"The coil lets go, the air runs out through NO, and the spring shuts the damper.":was<=.5?"The damper was shut already.":`The damper still gets ${psi(B.p(B.key("od"),"A"))} and stands ${howOpen(o)}. Air at ${deg(B.Tout)} falls into the shop.`]}},
  {t:"The main air is lost",run(B){B.off=true;B.run(600);const o=B.key("od").st.open;return [o<.05,`The damper stands ${howOpen(o)}.`]}}],
 hints:["The fan has a contact, AUX, that is live while it runs. Take a wire from it to the coil of the EP valve.","With current on the coil, NC is joined to COM. Without current, NO is joined to COM.","The main air goes to NC and the damper to COM. NO stays open to the room, so the air can get out."],
 done:"NC to the main air, COM to the damper, NO open to the room. With the fan off, the EP valve empties the actuator and the spring shuts the damper."},

{n:"Fresh air",h:"Never less than 30% outdoor air",oa:0,
 ask:"This controller mixes outdoor and return air to 55°F. On cold days it shuts the outdoor damper completely, and the people inside get no fresh air. Use the gradual switch and the high selector to keep the damper at least 30% open. Its spring works from 8 to 13 psi.",
 f(B){mk(B,{ma:["main",0,20,"Main air"],rc:["rc",240,20,"Mixed air controller",{rng:"50-150",sp:55,tr:20,mid:10.5,act:"DA"}],gs:["grad",420,50,"Minimum position",{set:0}],hs:["hisel",540,60,"High selector"],el:["louver",0,190,"Exhaust louver"],ed:["damper",60,190,"Exhaust damper",{normal:"NC",spring:"8-13"},[84,4,"start"]],rp:["plen",170,190,"",{down:true}],rd:["damper",130,310,"Return damper",{normal:"NO",spring:"8-13",vert:true}],
  ol:["louver",0,430,"Outdoor louver"],od:["damper",60,430,"Outdoor damper",{normal:"NC",spring:"8-13"}],mp:["plen",170,430,"Mixing box"],xm:["xduct",280,430,"Mixed air",{},[50,106]],fa:["fan",410,430,"Supply fan"],room:["room",570,330,"Zone",{T:70,loss:200,gain:15500}]},
  ["el.D ed.D1","ed.D2 rp.D1","rp.D3 rd.D1","rd.D2 mp.D3","ol.D od.D1","od.D2 mp.D1","mp.D2 xm.D1","xm.D2 fa.D1","fa.D2 room.SA","room.RA rp.D2","ma.OUT rc.M","xm.B rc.CV"])},
 sol:["ma.OUT gs.M","ma.OUT hs.M","rc.B hs.A","gs.B hs.C","hs.B od.A","hs.B rd.A","hs.B ed.A"],set:{gs:["set"]},ans:{gs:{set:9.5}},pins:[["rc","B"],["gs","B"],["hs","B"]],sl:["out"],
 tell(B){return `It's <b>${deg(B.Tout)}</b> outside. The controller sends <b>${psi(B.p(B.key("rc"),"B"))}</b>, the minimum position switch <b>${psi(B.p(B.key("gs"),"B"))}</b>. The outdoor damper gets <b>${psi(B.p(B.key("od"),"A"))}</b> and stands ${howOpen(B.key("od").st.open)}.`},
 reads(B){return [["Outdoors",deg(B.Tout)],["Controller",psi(B.p(B.key("rc"),"B"))],["Minimum switch",psi(B.p(B.key("gs"),"B"))],["At the damper",psi(B.p(B.key("od"),"A"))],["Outdoor damper",pct(B.key("od").st.open)],["Mixed air",deg(B.t(B.key("xm"),"D1"))]]},
 tests:[{t:"0°F outside",run(B){B.Tout=0;B.run(1500);const o=B.key("od").st.open,ok=o>.24&&o<.38;return [ok,`The controller sends ${psi(B.p(B.key("rc"),"B"))}, the damper gets ${psi(B.p(B.key("od"),"A"))} and stands ${howOpen(o)}.${ok?" That is the minimum.":o<=.24?" Not enough fresh air.":" Too much cold air: the coils behind it could freeze."}`]}},
  {t:"45°F outside",run(B){B.Tout=45;B.run(2400);const T=B.t(B.key("xm"),"D1"),o=B.key("od").st.open,ok=Math.abs(T-55)<4&&o>.4;return [ok,`The damper stands ${howOpen(o)} and the mixed air is at ${deg(T)}. ${ok?"The controller has taken over.":"The controller can't hold 55°F."}`]}},
  {t:"The three dampers together",run(B){B.Tout=45;B.run(1800);const a=B.key("od").st.open,b=B.key("rd").st.open,c=B.key("ed").st.open,ok=Math.abs(a+b-1)<.12&&Math.abs(a-c)<.1&&a>.2;return [ok,`Outdoor ${pct(a)}, exhaust ${pct(c)}, return ${pct(b)} open.${ok?" As much air leaves as comes in, and the rest goes around.":" All three have to move on the same signal."}`]}}],
 hints:["The gradual switch sends one steady pressure that you set by hand. The high selector passes on the higher one of its two signals.","The controller's B and the switch's OUT go to the two IN fittings of the selector, and its OUT goes to all three dampers. Switch and selector need main air on M.","30% of the way from 8 to 13 psi: 8 + 0.30 × 5 = 9.5 psi."],
 done:"When the controller asks for less than 9.5 psi, the selector passes on the 9.5 psi of the switch. The damper never gets less, so there is always 30% outdoor air."},

{n:"Warm weather",h:"No boiler above 65°F outside",oa:50,
 ask:"The boiler and the pump run all summer for nothing. Use the outdoor transmitter and the PE switch to stop both above 65°F. The transmitter sends 3 psi at −40°F and 15 psi at 160°F. The PE switch breaks its NC contact 1 psi above the pressure on its dial, so work out what to set.",
 f(B){mk(B,{room:["room",560,230,"Building",{T:72,loss:382,gain:1000}],bb:["baseboard",600,350,"Radiators",{ua:250}],ma:["main",0,20,"Main air"],re:["restrictor",200,70,"Restrictor",{size:"0.007"}],xo:["xout",360,20,"Outdoor transmitter"],pe:["pe",560,60,"PE switch",{sp:2,diff:1,flip:true},[86,40,"start"]],bo:["boiler",60,330,"Boiler",{hoa:"auto",Tb:160}],pu:["pump",320,300,"Pump",{hoa:"auto"}]},["bo.S pu.IN","pu.OUT bb.W1","bb.W2 bo.R"])},
 sol:["ma.OUT re.A","re.B xo.B","xo.B pe.P","pe.Bk pu.E","pe.Bk bo.E"],set:{pe:["sp"]},ans:{pe:{sp:8.3}},pins:[["ma","OUT"],["xo","B"]],sl:["out"],
 tell(B){const a=B.key("pu").st.run,b=B.key("bo").st.en;return `It's <b>${deg(B.Tout)}</b> outside, and the outdoor signal is <b>${psi(B.p(B.key("xo"),"B"))}</b>. The pump ${a?"runs":"stands still"}, the boiler is ${b?"on":"off"}.`},
 reads(B){return [["Outdoors",deg(B.Tout)],["Outdoor signal",psi(B.p(B.key("xo"),"B"))],["PE switch set to",B.key("pe").st.sp.toFixed(1)+" psi"],["Pump",B.key("pu").st.run?"On":"Off"],["Boiler",B.key("bo").st.en?"On":"Off"],["Building",deg1(B.key("room").st.T)]]},
 tests:[{t:"40°F outside",run(B){B.Tout=40;B.run(600);const a=B.key("pu").st.run,b=B.key("bo").st.en,ok=a&&b;return [ok,`The outdoor signal is ${psi(B.p(B.key("xo"),"B"))}. The pump ${a?"runs":"stands still"}, the boiler is ${b?"on":"off"}.`]}},
  {t:"It gets warmer, one degree at a time",run(B){B.Tout=40;B.run(600);let T=40;for(;T<=85;T++){B.Tout=T;B.run(90);if(!B.key("pu").st.run)break}const sig=3+12*(T+40)/200,b=B.key("bo").st.en,ok=T>=63&&T<=67&&!b;return [ok,T>85?"At 85°F the pump is still running.":`At ${T}°F, ${psi(sig)}, the pump stops${b?", but the boiler stays on":" and the boiler goes off"}.${ok?"":T<63?" Too early: the building still needs heat.":T>67?" Too late.":""}`]}},
  {t:"It gets cold again",run(B){B.Tout=80;B.run(900);B.Tout=40;B.run(900);const a=B.key("pu").st.run;return [a,a?"The signal falls, the contact makes again and the heating comes back.":"The pump stays off."]}}],
 hints:["A transmitter only bleeds air. Feed it through the restrictor, and let the PE switch listen on the tube between the two.","The NC contact is made while the pressure is low. That is when the heating has to run. Take a wire from it to the pump and one to the boiler.","65°F is 105 of the 200 degrees from −40 to 160°F. 3 + 12 × 105/200 = 9.3 psi. The contact breaks 1 psi above the dial, so set the dial to 8.3 psi."],
 done:"The temperature became a pressure, the pressure became a contact. The difference of 1 psi is about 17°F: the heating comes back at 48°F, so it doesn't switch on and off all day."},

{n:"Outdoor reset",h:"Hotter water in colder weather",oa:30,
 ask:"This building needs 180°F water when it's 0°F outside, and only 90°F water when it's 60°F. Pipe the receiver-controller and set its schedule. The boiler is on port NC of the mixing valve.",
 f(B){SYS.reset.f(B);const K=k=>B.key(k),c=(k,t)=>B.linkAt(K(k),t).forEach(B.cut);B.drop(K("pe"));K("bo").st.hoa=K("pu").st.hoa="hand";["CV","MA","B"].forEach(t=>c("rc",t));Object.assign(K("rc").st,{oaLo:0,spLo:120,oaHi:60,spHi:120})},
 sol:["xw.B rc.CV","re.B rc.MA","rc.B v.A"],set:{rc:["oaLo","spLo","oaHi","spHi","act"]},ans:{rc:{oaLo:0,spLo:180,oaHi:60,spHi:90,act:"RA"}},pins:[["rc","M"],["rc","CV"],["rc","MA"],["rc","B"]],sl:["out"],
 tell(B){const rc=B.key("rc"),w=B.t(B.key("xw"),"W1"),on=B.isLinked(rc,"MA");return `It's <b>${deg(B.Tout)}</b> outside. ${on?`The controller wants <b>${deg(rc.st.spE)}</b> water, and the`:"The controller gets no outdoor signal yet. The"} water leaves at <b>${deg(w)}</b>. The boiler port is ${howOpen(B.key("v").st.open)}.`},
 reads(B){const rc=B.key("rc");return [["Outdoors",deg(B.Tout)],["Outdoor signal",psi(B.p(B.key("xo"),"B"))],["Water wanted",B.isLinked(rc,"MA")?deg(rc.st.spE||0):"?"],["Water now",deg(B.t(B.key("xw"),"W1"))],["Controller sends",psi(rc.st.P||0)],["Boiler port",pct(B.key("v").st.open)]]},
 tests:[[0,180],[30,135],[60,90]].map(([o,w])=>({t:`${o}°F outside`,run(B){B.Tout=o;hold(B,72,4200);const T=B.t(B.key("xw"),"W1"),ok=Math.abs(T-w)<11;return [ok,`The water leaves at ${deg(T)}. ${ok?`Close to the ${w}°F it should be.`:`It should be about ${w}°F.`}`]}})),
 hints:["CV is for the variable it controls: the water transmitter. RESET is for the one that moves the setting: the outdoor transmitter.","The controller's branch B goes to the mixing valve.","Schedule: 180°F at 0°F outdoors, 90°F at 60°F outdoors. In between it follows a straight line.","Air opens port NC to the boiler. Water that is too cold has to give more air, so the controller stays reverse acting."],
 done:"The colder it is, the more heat the building loses, and the hotter the water has to be. Halfway between 0 and 60°F the controller wants a water temperature halfway between 180 and 90°F: 135°F."},

{n:"Two rooms",h:"One valve for two rooms",oa:20,
 ask:"The north room and the south room share one heating valve. Whichever room is colder has to get its heat. Pick the right relay out of the three and pipe it.",
 f(B){mk(B,{room:["room",620,20,"North room",{T:71,gain:1000}],ts:["tstat",650,50,"North thermostat"],fc:["fcoil",740,170,"Fan coil",{ua:340}],r2:["room",620,320,"South room",{T:71,gain:1000}],t2:["tstat",650,350,"South thermostat"],f2:["fcoil",740,470,"Fan coil",{ua:340}],ma:["main",0,20,"Main air"],hi:["hisel",150,30,"High selector"],lo:["losel",280,30,"Low selector"],av:["avg",410,30,"Averaging relay"],
  bo:["boiler",0,370,"Boiler",{Tb:180,cap:200000}],pu:["pump",170,340,"Pump"],v:["v2",300,300,"Heating valve",{normal:"NO",spring:"4-8",cv:.6}]},["bo.S pu.IN","pu.OUT v.W1","v.W2 fc.W1","v.W2 f2.W1","fc.W2 bo.R","f2.W2 bo.R","ma.OUT ts.M","ma.OUT t2.M"])},
 sol:["ma.OUT lo.M","ts.B lo.A","t2.B lo.C","lo.B v.A"],pins:[["ts","B"],["t2","B"],["v","A"]],sl:["out"],
 tell(B){const v=B.key("v");return `The north room is at <b>${deg1(B.key("room").st.T)}</b> and its thermostat sends <b>${psi(B.p(B.key("ts"),"B"))}</b>. The south room is at <b>${deg1(B.key("r2").st.T)}</b>, <b>${psi(B.p(B.key("t2"),"B"))}</b>. ${atValve(B)}.`},
 reads(B){return [["North room",deg1(B.key("room").st.T)],["North branch",psi(B.p(B.key("ts"),"B"))],["South room",deg1(B.key("r2").st.T)],["South branch",psi(B.p(B.key("t2"),"B"))],["At the valve",psi(B.p(B.key("v"),"A"))],["Valve",pct(B.key("v").st.open)]]},
 tests:[[66,76,"The north room is cold, the south room warm"],[76,66,"The south room is cold, the north room warm"],[76,76,"Both rooms are warm"]].map(([n,s,t])=>({t,run(B){B.key("r2").st.hold=B.key("r2").st.T=s;hold(B,n,600);const o=B.key("v").st.open,want=n<72||s<72,ok=want?o>.9:o<.05;
  return [ok,`North ${psi(B.p(B.key("ts"),"B"))}, south ${psi(B.p(B.key("t2"),"B"))}. ${atValve(B)}. ${want?(ok?"The cold room gets its heat.":"The cold room stays cold."):(ok?"Nobody needs heat.":"Both rooms get hotter.")}`]}})),
 hints:["These thermostats are direct acting. Which room gives the lower pressure, the cold one or the warm one?","The cold room gives the lower pressure. The valve has to get that one.","Both branches go to the two IN fittings of the low selector. Its OUT goes to the valve, and M needs main air."],
 done:"Direct acting thermostats and an NO valve: the colder room has the lower pressure, so the low selector picks it. With a cooling valve, or with reverse acting thermostats, you would need the high selector."}
];
/* a 3-way valve with the boiler on port NO */
function atValve3(B){const v=B.key("v");return B.isLinked(v,"A")?`The valve gets ${psi(B.p(v,"A"))} and the boiler port stands ${howOpen(1-v.st.open)}`:`No tube reaches the valve, so the boiler port stands ${howOpen(1-v.st.open)}`}

/* ---------- the drill: 20 ways to pipe a 3-way valve ----------
 The room is held cold, held warm, and then the air is shut. What counts is the heat or cooling that gets into the room */
const drillTests=f=>{const h=heatingEq(f.eq),load=failsafeOf(f)!=="Bypass",fullQ=9000,sees=B=>{const v=B.key("v"),q=Math.abs(B.key("load").st.Q||0),flow=Math.abs(B.q(v,"COM"));return [q,!["NO","NC","COM"].every(t=>B.isLinked(v,t))?"A port of the valve is still open: the water has no way around.":flow<.2?"No water runs through the valve.":q>fullQ?`The room gets ${btu(q)} Btu/h of ${h?"heat":"cooling"}.`:q<2500?`The room gets no ${h?"heat":"cooling"}: the water goes around.`:`The room gets only ${btu(q)} Btu/h of ${h?"heat":"cooling"}.`]};
 const at=(T,want,t)=>({t,run(B){hold(B,T,1500);const [q,s]=sees(B),ok=want?q>fullQ:q<2500&&/goes around/.test(s);return [ok,s+(ok?"":want?` It needs ${h?"heat":"cooling"} now.`:h?" It gets hotter and hotter.":" It gets colder and colder.")]}});
 return [h?at(66,true,"The room gets cold, 66°F"):at(79,true,"The room gets warm, 79°F"),h?at(78,false,"The room gets warm, 78°F"):at(67,false,"The room gets cold, 67°F"),
  {t:"The main air is lost",run(B){B.off=true;hold(B,B.key("ts").st.sp,2400);const [q,s]=sees(B),ok=load?q>fullQ:q<2500&&/goes around/.test(s);return [ok,s+(ok?" As asked.":load?` It should get full ${h?"heat":"cooling"}.`:" It should go around the room.")]}},
  {t:"The way the water runs through the valve",run(B){hold(B,h?70:75,900);const v=B.key("v"),ok=B.bodyOk(v);return [ok===true,ok==null?"No water runs through the valve.":ok?(f.valve==="mixing"?"In at two ports and out at COM: right for a mixing valve.":"In at COM and out at two ports: right for a diverting valve."):`It runs the wrong way for a ${f.valve} valve. The flow grabs the plug and slams it onto its seat.`]}}]};
/* a job as it starts: what is given can't be taken away */
const jobLoad=(B,J)=>{B.clear();B.Tout=J.oa??30;J.f(B);B.links.forEach(l=>{l.lock=true});primeAir(B);B.run(300)};
const lineOf=(B,s)=>s.split(" ").map(q=>{const [k,t]=q.split(".");return [B.key(k),t]});
const isMade=(B,s)=>{const [[a,x],[b,y]]=lineOf(B,s);return B.netOf(a,x)===B.netOf(b,y)&&B.kind(a,x)!=="eo"||B.links.some(l=>l.k==="elec"&&l.a.p===a.id&&l.a.t===x&&l.b.p===b.id&&l.b.t===y)};
/* the lines and settings of the answer. one: only the next thing that is missing */
const jobSolve=(B,J,one)=>{for(const s of J.sol){if(isMade(B,s))continue;const [[a,x],[b,y]]=lineOf(B,s);const l=B.join(a,x,b,y);if(one)return l}
 for(const k of Object.keys(J.ans||{})){const p=B.key(k),w=J.ans[k];if(Object.keys(w).some(q=>p.st[q]!==w[q])){Object.assign(p.st,w);B.changed();if(one)return p}}return null};
