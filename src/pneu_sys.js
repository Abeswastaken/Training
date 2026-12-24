/* ============ PNEUMATIC BUILDER: the ready systems, and the class textbook's 3-way valve figures ============
 mk(B,parts,lines)  parts {key:[type,x,y,label,state,where its name goes]}, lines "key.PORT key.PORT" or ["key.PORT key.PORT",[[x,y],…]]
 SYS[key]           n: name on its button, h: heading, one: what it is, f(B): builds it, oa: outdoor °F, pins: ports with a pressure tag,
                    zoom: [name,x,y,w,h] spots to look at closely, tries: [button, what to watch, do(B)], sl: what the sliders change,
                    tell(B): the sentence under the board, reads(B): the numbers under it, job: the build job with the same piping */
const mk=(B,parts,lines)=>{const o={};Object.keys(parts).forEach(k=>{const [t,x,y,l,st,lab]=parts[k];const p=B.add(t,x,y,l,st);if(l==="")p.label="";p.k=k;if(lab)p.lab=lab;o[k]=p});
 lines.forEach(l=>{const [s,via]=Array.isArray(l)?l:[l],[a,b]=s.split(" ").map(q=>q.split("."));B.join(B.key(a[0]),a[1],B.key(b[0]),b[1],via)});return o};
/* a working day has gone by: the tank is full and the main air stands in every line */
const primeAir=B=>B.parts.forEach(p=>{if(p.type==="comp"){B.setP(p,"T",80);p.st.P=80}if(p.type==="prv"||p.type==="main")B.setP(p,"OUT",p.st.set)});
const loadSys=(B,S)=>{B.clear();B.Tout=S.oa??30;S.f(B);primeAir(B);B.run(S.settle||240)};
const station=(x,y)=>({comp:["comp",x,y+30,"Compressor"],dry:["dryer",x+220,y+50,"Dryer"],fil:["filter",x+320,y+90,"Filter"],prv:["prv",x+390,y+40,"PRV"]}),STATION=["comp.OUT dry.IN","dry.OUT fil.IN","fil.OUT prv.IN"];
/* numbers and words for the line under the board */
const btu=q=>Math.abs(q)<150?"0":(q<0?"−":"")+nfmt(Math.round(Math.abs(q)/100)*100),deg=t=>Math.round(t)+"°F",deg1=t=>t.toFixed(1)+"°F",psi=p=>p.toFixed(1)+" psi";
const howOpen=o=>o>.985?"all the way open":o<.015?"shut":pct(o)+" open";
const offBy=(T,sp)=>{const d=T-sp;return Math.abs(d)<.15?"right at the setting":`${Math.abs(d).toFixed(1)}°F ${d>0?"above":"below"} the setting`};
/* one room, one thermostat, one valve */
const tellRoom=B=>{const r=B.key("room"),ts=B.key("ts"),v=B.key("v"),c=B.key("fc")||B.key("load"),b=B.p(ts,"B"),rv=B.key("rv"),q=c.st.Q||0,hot=B.heats(c)!==false;
 return `${r.label==="Room"?"The room":"The office"} is at <b>${deg1(r.st.T)}</b>, ${offBy(r.st.T,ts.st._sp??ts.st.sp)}. The thermostat sends <b>${psi(b)}</b>${rv?`, the relay turns that into <b>${psi(B.p(rv,"B"))}</b>`:""}. ${v.type==="v3"?`That holds the ${B.key("src")?"boiler":""} port ${howOpen(B.linkAt(v,"NO").some(l=>[l.a.p,l.b.p].includes(B.key("src").id))?1-v.st.open:v.st.open)}`:`The valve is ${howOpen(v.st.open)}`}, so the fan coil gives ${Math.abs(q)<300?`no ${hot?"heat":"cooling"}`:`<b>${btu(Math.abs(q))} Btu/h</b> of ${q>0?"heat":"cooling"}`}.${r.st.win>.03?" It's so warm that somebody opened the window.":""}`};
const readRoom=B=>{const r=B.key("room"),ts=B.key("ts"),v=B.key("v"),c=B.key("fc")||B.key("load");return [["Room",deg1(r.st.T)],["Main air",psi(B.p(ts,ts.st.pipes===1?"B":"M")||0)],["Branch",psi(B.p(ts,"B"))],["Valve",pct(v.st.open)],["Outdoors",deg(B.Tout)],["To the room",btu(c.st.Q||0)+" Btu/h"]]};
const SL={out:["Outdoors","°F",-20,105,1,B=>B.Tout,(B,v)=>{B.Tout=v}],gain:["Heat from people, lights, sun","Btu/h",0,24000,500,B=>B.key("room").st.gain,(B,v)=>{B.key("room").st.gain=v}],sp:["Thermostat set to","°F",60,80,.5,B=>B.key("ts").st.sp,(B,v)=>{B.key("ts").st.sp=v}]};
const airOff=B=>{B.off=true};
const SYS={
heat:{n:"Heating",h:"One room with a hot water valve",oa:20,one:"The thermostat turns room temperature into air pressure. The pressure works the valve.",
 f(B){mk(B,{room:["room",560,20,"Office",{T:71.3,gain:2000}],...station(0,0),ts:["tstat",590,50,"Thermostat"],fc:["fcoil",680,170,"Fan coil",{ua:340}],bo:["boiler",0,330,"Boiler",{Tb:180}],pu:["pump",190,300,"Pump"],v:["v2",380,260,"Heating valve",{normal:"NO",spring:"4-8"}]},
  [...STATION,"prv.OUT ts.M","ts.B v.A","bo.S pu.IN","pu.OUT v.W1","v.W2 fc.W1","fc.W2 bo.R"])},
 pins:[["ts","M"],["ts","B"]],sl:["out","gain","sp"],tell:tellRoom,reads:readRoom,job:0,
 foc:1,zoom:[["Air station",-10,0,520,170],["Thermostat and valve",370,0,360,390]],
 tries:[["Much colder outside","The room cools. A colder room means less pressure from this thermostat, and the spring opens the valve wider.",B=>{B.Tout=-10}],
  ["A room full of people","People give off heat. The room warms up, the branch pressure rises and pushes the valve shut.",B=>{B.key("room").st.gain=16000}],
  ["Turn the thermostat to 76°F","The branch falls at once. The valve opens long before the room has changed.",B=>{B.key("ts").st.sp=76}],
  ["Shut the main air","The branch bleeds down to 0 psi and the spring opens the valve. NO, normally open: lost air means full heat.",airOff]]},
cool:{n:"Cooling",h:"One room with a chilled water valve",oa:92,one:"The same thermostat, but a valve that air opens. A warmer room gives more pressure and more cold water.",
 f(B){mk(B,{room:["room",490,20,"Office",{T:74.5,gain:5000}],ma:["main",0,60,"Main air"],ts:["tstat",520,50,"Thermostat",{sp:74}],fc:["fcoil",610,170,"Fan coil",{ua:900}],ch:["chiller",0,330,"Chiller",{Tb:44}],pu:["pump",210,300,"Pump"],v:["v2",340,260,"Cooling valve",{normal:"NC",spring:"9-13"}]},
  ["ma.OUT ts.M","ts.B v.A","ch.S pu.IN","pu.OUT v.W1","v.W2 fc.W1","fc.W2 ch.R"])},
 pins:[["ts","M"],["ts","B"]],sl:["out","gain","sp"],tell:tellRoom,reads:readRoom,job:3,
 zoom:[["Thermostat and valve",320,0,340,390]],
 tries:[["The sun comes in","The room warms up, the branch rises over 9 psi and opens the valve wider.",B=>{B.key("room").st.gain=11000}],
  ["Shut the main air","The branch bleeds to 0 psi and the spring shuts the valve. NC, normally closed: lost air means no cooling.",airOff],
  ["Fit a reverse acting thermostat","Wrong way around: a warmer room now gives less pressure, the valve shuts, and the room gets warmer still. It runs away.",B=>{B.key("ts").st.act="RA";B.key("room").st.T=75.5}],
  ["Reverse acting, and a NO valve","Both turned around, so it cools again. And now lost air means full cooling, which a computer room wants.",B=>{B.key("ts").st.act="RA";Object.assign(B.key("v").st,{normal:"NO",spring:"4-8"})}]]},
one:{n:"One-pipe",h:"One-pipe thermostat with a restrictor",oa:20,one:"One tube goes to this thermostat. A restrictor feeds it a little air all the time, and the thermostat lets more or less of it out.",
 f(B){mk(B,{room:["room",490,20,"Office",{T:71.3,gain:2000}],ma:["main",0,60,"Main air"],re:["restrictor",150,110,"Restrictor"],ts:["tstat",520,50,"One-pipe thermostat",{pipes:1}],fc:["fcoil",610,170,"Fan coil",{ua:340}],bo:["conv",0,330,"Converter",{Tb:180}],pu:["pump",200,300,"Pump"],v:["v2",340,260,"Heating valve",{normal:"NO",spring:"4-8"}]},
  ["ma.OUT re.A","re.B ts.B","re.B v.A","bo.S pu.IN","pu.OUT v.W1","v.W2 fc.W1","fc.W2 bo.R"])},
 pins:[["ma","OUT"],["ts","B"]],sl:["out","gain","sp"],tell:tellRoom,reads:B=>readRoom(B).map(r=>r[0]==="Main air"?["Main air",psi(B.p(B.key("ma"),"OUT"))]:r),job:2,
 foc:1,zoom:[["Restrictor",80,60,340,200],["Thermostat and valve",320,0,340,390]],
 tries:[["Much colder outside","A colder room opens the thermostat's nozzle. More air escapes than the restrictor lets in, so the branch falls and the valve opens.",B=>{B.Tout=-10}],
  ["Dirt plugs the restrictor","No air comes in, and the thermostat lets the rest out. The branch falls to 0 psi: full heat, whatever the room does.",B=>{B.key("re").st.fault="plug"}],
  ["Somebody bores the restrictor out","Now more air comes in than the thermostat can let out. The branch can't fall under 10 psi any more, so the valve stays shut and the room gets cold.",B=>{B.key("re").st.fault="open"}],
  ["Shut the main air","Nothing feeds the tube any more. The branch falls to 0 psi and the valve opens.",airOff]]},
seq:{n:"Heat, then cool",h:"One thermostat runs heating and cooling in turn",oa:55,one:"The heating valve moves from 3 to 7 psi, the cooling valve from 9 to 13 psi. In between, both are shut.",
 f(B){mk(B,{room:["room",430,20,"Office",{T:71.8,gain:6000}],ma:["main",0,40,"Main air"],ts:["tstat",450,40,"Thermostat"],fh:["fcoil",450,190,"Heating coil",{ua:340},[60,84]],fc:["fcoil",610,190,"Cooling coil",{ua:900},[60,84]],bo:["boiler",0,280,"Boiler",{Tb:180}],ph:["pump",150,250,"Pump"],vh:["v2",280,210,"Heating valve",{normal:"NO",spring:"3-7",pos:true,posL:true,pstart:3,pspan:4}],
  ch:["chiller",0,470,"Chiller",{Tb:44}],pc:["pump",190,440,"Chilled water pump"],vc:["v2",310,400,"Cooling valve",{normal:"NC",spring:"9-13",pos:true,posL:true,pstart:9,pspan:4}]},
  ["ma.OUT ts.M","ma.OUT vh.M","ma.OUT vc.M","ts.B vh.A","ts.B vc.A","bo.S ph.IN","ph.OUT vh.W1","vh.W2 fh.W1","fh.W2 bo.R","ch.S pc.IN","pc.OUT vc.W1","vc.W2 fc.W1","fc.W2 ch.R"])},
 pins:[["ts","M"],["ts","B"]],sl:["out","gain","sp"],job:5,
 tell(B){const r=B.key("room"),ts=B.key("ts"),h=B.key("vh").st.open,c=B.key("vc").st.open;return `The office is at <b>${deg1(r.st.T)}</b>, ${offBy(r.st.T,ts.st.sp)}. The thermostat sends <b>${psi(B.p(ts,"B"))}</b>. ${h>.015&&c>.015?`<b>Both valves are open</b>: heating ${pct(h)}, cooling ${pct(c)}. They work against each other.`:h>.015?`The heating valve is ${howOpen(h)}, the cooling valve is shut.`:c>.015?`The cooling valve is ${howOpen(c)}, the heating valve is shut.`:"Both valves are shut: this is the gap between heating and cooling."}`},
 reads(B){return [["Room",deg1(B.key("room").st.T)],["Branch",psi(B.p(B.key("ts"),"B"))],["Outdoors",deg(B.Tout)],["Heating valve",pct(B.key("vh").st.open)],["Cooling valve",pct(B.key("vc").st.open)],["To the room",btu((B.key("fh").st.Q||0)+(B.key("fc").st.Q||0))+" Btu/h"]]},
 tr:[0,1,3,4],zoom:[["Thermostat",420,0,340,270],["Both valves",230,190,230,330]],
 tries:[["A cold morning","The branch falls under 7 psi. Only the heating valve opens.",B=>{B.Tout=5;B.key("room").st.gain=1000}],
  ["A hot afternoon","The branch climbs through 7 to 9 psi with both valves shut. Over 9 psi the cooling valve opens.",B=>{B.Tout=95;B.key("room").st.gain=9000}],
  ["Both valves set to 3 to 13 psi","Now they overlap: hot and chilled water run at the same time and fight each other. That is money down the drain.",B=>{["vh","vc"].forEach(k=>Object.assign(B.key(k).st,{pstart:3,pspan:10}))}],
  ["Shut the main air","The heating valve is NO and opens, the cooling valve is NC and shuts: lost air means heat.",airOff]]},
byp:{n:"3-way valve",h:"3-way mixing valve that fails to bypass",oa:20,one:"The pump always runs. The valve mixes hot boiler water with water that comes back from the room. Without air, the boiler port is shut.",
 f(B){figBuild(B,{eq:"boiler",valve:"mixing",act:"RA"},true)},pins:[["ts","M"],["ts","B"]],sl:["out","gain","sp"],tell:tellRoom,reads:readRoom,drill:1,
 zoom:[["The valve",170,200,300,270],["Thermostat",370,0,510,270]],
 tries:[["Much colder outside","This thermostat is reverse acting: a colder room gives more pressure. That opens port NC to the boiler.",B=>{B.Tout=-10}],
  ["Shut the main air","The spring shuts port NC. The pump still runs, but only around the bypass: no heat from the boiler.",airOff],
  ["Fit a direct acting thermostat","Wrong way around: a warm room now opens the boiler port, and the room gets warmer still.",B=>{B.key("ts").st.act="DA";B.key("room").st.T=73}]]},
rev:{n:"Reversing relay",h:"The same 3-way valve, failing to heat, with a reversing relay",oa:20,one:"The boiler is on port NO, so lost air means heat. This thermostat is reverse acting, so a relay turns its signal over.",
 f(B){figBuild(B,{eq:"boiler",valve:"mixing",act:"DA"},true);const ts=B.key("ts"),v=B.key("v"),ma=B.key("ma");ts.st.act="RA";ma.x=170;B.cut(B.between(ts,"B"));B.cut(B.between(ma,"OUT"));
  const r=B.add("rev",330,120,"Reversing relay",{flip:true});r.k="rv";[[ma,"OUT",ts,"M"],[ma,"OUT",r,"M"],[ts,"B",r,"P"],[r,"B",v,"A"]].forEach(q=>B.join(...q))},pins:[["ts","M"],["ts","B"],["rv","B"]],sl:["out","gain","sp"],tell:tellRoom,reads:B=>{const r=readRoom(B);r[3]=["At the valve",psi(B.p(B.key("v"),"A"))];return r},job:4,
 zoom:[["The relay",280,90,330,200],["The valve",170,200,300,270]],
 tries:[["Much colder outside","A colder room gives more pressure from this thermostat. The relay sends 16 psi minus that: less. The spring opens port NO to the boiler.",B=>{B.Tout=-10}],
  ["Shut the main air","The relay's outlet falls to 0 psi and port NO to the boiler opens all the way: lost air means full heat.",airOff],
  ["Leave the relay out","The thermostat goes straight to the valve. A warm room now opens the boiler port, and the room runs away.",B=>{const ts=B.key("ts"),rv=B.key("rv"),v=B.key("v");B.drop(rv);B.join(ts,"B",v,"A");B.key("room").st.T=73}]]},
reset:{n:"Outdoor reset",h:"Colder outside, hotter water",oa:20,one:"The controller reads the outdoor temperature and sets how hot the water has to be. In warm weather a PE switch stops the pump and the boiler.",
 f(B){mk(B,{room:["room",660,230,"Building",{T:72,loss:382,gain:1000}],bb:["baseboard",700,350,"Radiators",{ua:250}],ma:["main",0,20,"Main air"],bo:["boiler",40,330,"Boiler",{hoa:"auto",Tb:180}],v:["v3",230,250,"Mixing valve",{body:"mixing",spring:"5-10"}],tee:["tee",270,430,"",{up:true}],pu:["pump",390,300,"Pump",{hoa:"auto"}],
  xw:["xwell",530,300,"Water transmitter"],rc:["rc",300,50,"Reset controller",{rng:"40-240",act:"RA",tr:40,mid:6.5,sp:160,spLo:180,spHi:90}],re:["restrictor",560,70,"Restrictor",{size:"0.007"}],xo:["xout",700,20,"Outdoor transmitter"],pe:["pe",840,80,"Warm weather PE",{sp:8.4,diff:1,flip:true},[48,104,"start"]]},
  ["bo.S v.NC","v.COM pu.IN","pu.OUT xw.W1","xw.W2 bb.W1","bb.W2 tee.B","tee.A bo.R","tee.C v.NO","ma.OUT rc.M","ma.OUT re.A","re.B xo.B","xo.B rc.MA","xo.B pe.P","xw.B rc.CV","rc.B v.A","pe.Bk pu.E","pe.Bk bo.E"])},
 pins:[["rc","M"],["rc","CV"],["rc","MA"],["rc","B"]],sl:["out"],job:9,
 tell(B){const rc=B.key("rc").st,pe=B.key("pe").st,w=B.t(B.key("xw"),"W1");return pe.on?`It's <b>${deg(B.Tout)}</b> outdoors, warm enough. The outdoor signal is <b>${psi(B.p(B.key("pe"),"P"))}</b>, so the PE switch has opened its NC contact: pump and boiler are <b>off</b>.`:`It's <b>${deg(B.Tout)}</b> outdoors, so the controller wants <b>${deg(rc.spE)}</b> water. The water leaves at <b>${deg(w)}</b>. The controller sends <b>${psi(rc.P)}</b> and the boiler port is ${howOpen(B.key("v").st.open)}.`},
 reads(B){return [["Outdoors",deg(B.Tout)],["Outdoor signal",psi(B.p(B.key("xo"),"B"))],["Water wanted",deg(B.key("rc").st.spE||0)],["Water now",deg(B.t(B.key("xw"),"W1"))],["Controller sends",psi(B.key("rc").st.P||0)],["Building",deg1(B.key("room").st.T)]]},
 tr:[3,4,5],zoom:[["Controller",240,0,260,240],["Outdoor signal",480,0,480,240],["Valve and pump",190,230,430,260]],
 tries:[["50°F outside","The outdoor signal rises to 8.4 psi. The controller now wants only 105°F water, because the building loses less heat.",B=>{B.Tout=50}],
  ["Bitter cold, −5°F","The outdoor signal falls, and the controller wants the hottest water on its schedule, 180°F. The water settles a few degrees lower: a proportional controller needs that difference to hold the valve open.",B=>{B.Tout=-5}],
  ["Summer, 75°F","The outdoor signal passes 9.4 psi. The PE switch opens its contact and stops the pump and the boiler.",B=>{B.Tout=75}],
  ["Shut the main air","The spring shuts port NC to the boiler. The water only goes around: the building slowly cools.",airOff]]},
ahu:{n:"Air handler",h:"Air handler with outdoor air, a hot water coil and two controllers",oa:45,one:"One controller mixes outdoor and return air to 55°F, never less than a minimum of outdoor air. The other one heats that air to 65°F.",
 f(B){mk(B,{ma:["main",0,20,"Main air"],el:["louver",0,190,"Exhaust louver"],ed:["damper",60,190,"Exhaust damper",{normal:"NC",spring:"8-13"},[84,4,"start"]],rp:["plen",170,190,"",{down:true}],rd:["damper",130,310,"Return damper",{normal:"NO",spring:"8-13",vert:true}],ol:["louver",0,430,"Outdoor louver"],od:["damper",60,430,"Outdoor damper",{normal:"NC",spring:"8-13"}],mp:["plen",170,430,"Mixing box"],
  af:["afilter",250,430,"Filter"],xm:["xduct",310,430,"Mixed air",{},[50,106]],co:["coil",410,430,"Hot water coil"],fa:["fan",500,430,"Supply fan"],xd:["xduct",610,430,"Discharge air",{},[50,106]],room:["room",710,330,"Zone",{T:71.8,loss:200,gain:13400}],
  rc1:["rc",260,20,"Mixed air controller",{rng:"50-150",sp:55,tr:20,act:"DA",pi:true}],gs:["grad",430,50,"Minimum position",{set:9.5}],hs:["hisel",540,60,"High selector"],ep:["ep",680,40,"Fan interlock"],rc2:["rc",860,20,"Discharge controller",{rng:"50-150",sp:65,tr:40,act:"DA",pi:true}],
  bo:["boiler",0,630,"Boiler",{Tb:175}],pu:["pump",320,600,"Pump"],vh:["v2",170,560,"Hot water valve",{normal:"NO",spring:"4-8",cv:.05}]},
  ["el.D ed.D1","ed.D2 rp.D1","rp.D3 rd.D1","rd.D2 mp.D3","ol.D od.D1","od.D2 mp.D1","mp.D2 af.D1","af.D2 xm.D1","xm.D2 co.D1","co.D2 fa.D1","fa.D2 xd.D1","xd.D2 room.SA","room.RA rp.D2","bo.S vh.W1","vh.W2 pu.IN","pu.OUT co.W1","co.W2 bo.R",
   "ma.OUT rc1.M","ma.OUT gs.M","ma.OUT hs.M","ma.OUT rc2.M","xm.B rc1.CV","rc1.B hs.A","gs.B hs.C","hs.B ep.NC","ep.C od.A","ep.C rd.A","ep.C ed.A","fa.AUX ep.E","xd.B rc2.CV","rc2.B vh.A"])},
 pins:[["rc1","B"],["gs","B"],["ep","C"],["rc2","B"]],sl:["out","gain"],job:7,
 tell(B){const a=B.key("rc1").st,o=B.key("od").st.open,fa=B.key("fa").st.run,mn=B.p(B.key("gs"),"B")>B.p(B.key("rc1"),"B")+.1;return !fa?`The fan is <b>off</b>. The EP valve has no current and lets the air out of the damper line, so the outdoor damper is ${howOpen(o)}.`:`Mixed air is <b>${deg(B.t(B.key("xm"),"D1"))}</b> (set to ${a.sp}°F) with the outdoor damper ${howOpen(o)}${mn?`. The <b>minimum position</b> holds it there: ${psi(B.p(B.key("gs"),"B"))} is more than the controller's ${psi(B.p(B.key("rc1"),"B"))}`:""}. The coil brings the air to <b>${deg(B.t(B.key("xd"),"D1"))}</b>, and the zone is at <b>${deg1(B.key("room").st.T)}</b>.`},
 reads(B){return [["Outdoors",deg(B.Tout)],["Outdoor damper",pct(B.key("od").st.open)],["Mixed air",deg(B.t(B.key("xm"),"D1"))],["Discharge air",deg(B.t(B.key("xd"),"D1"))],["Hot water valve",pct(B.key("vh").st.open)],["Airflow",nfmt(B.q(B.key("fa"),"D2"))+" cfm"]]},
 tr:[1,2,3,4],zoom:[["Controllers",250,0,760,230],["Dampers",-20,170,300,390],["Coil and fan",300,400,420,170]],
 tries:[["Winter, 0°F","Less outdoor air would do, so the mixed air controller sends less. The minimum position switch now sends more, and the high selector lets the higher one through.",B=>{B.Tout=0}],
  ["Stop the fan","The fan's contact opens and the EP valve lets the damper air out. The outdoor damper shuts, to keep the coil from freezing.",B=>{B.key("fa").st.hoa="off"}],
  ["Mild, 60°F","60°F air can't be cooled by mixing. The controller goes to full outdoor air.",B=>{B.Tout=60}],
  ["Shut the main air","Outdoor and exhaust dampers are NC and shut. The return damper and the hot water valve are NO and open.",airOff]]},
dn:{n:"Day and night",h:"Two main air pressures: day and night",oa:20,one:"A time clock changes the main air from 13 to 18 psi. The thermostat feels that and changes over to its night setting.",
 f(B){const s=station(0,0);s.prv=["prv2",390,40,"Day/night PRV"];mk(B,{room:["room",590,20,"Office",{T:71.3,gain:2000}],...s,ck:["clock",410,220,"Time clock",{occ:false}],ts:["tstat",620,50,"Day/night thermostat",{mode:"dn",sp:72,spN:64}],fc:["fcoil",710,170,"Fan coil",{ua:340}],bo:["boiler",0,330,"Boiler",{Tb:180}],pu:["pump",150,300,"Pump"],v:["v2",280,260,"Heating valve",{normal:"NO",spring:"4-8"}]},
  [...STATION,"ck.O prv.E","prv.OUT ts.M","ts.B v.A","bo.S pu.IN","pu.OUT v.W1","v.W2 fc.W1","fc.W2 bo.R"])},
 pins:[["ts","M"],["ts","B"]],sl:["out","gain"],
 tell(B){const n=B.p(B.key("ts"),"M")>15.5,ts=B.key("ts");return `Main air is <b>${psi(B.p(ts,"M"))}</b>, so the thermostat is on its <b>${n?"night":"day"}</b> setting, ${ts.st._sp??72}°F. `+tellRoom(B)},reads:readRoom,
 foc:1,tr:[0,1,2,3],zoom:[["Air station and clock",-10,0,560,330],["Thermostat",560,0,380,280]],
 tries:[["The clock switches to night","18 psi in the main. The thermostat feels it and goes over to 64°F: the valve shuts and the office cools down slowly.",B=>{B.key("ck").st.occ=true}],
  ["Night, but the PRV sticks","The clock calls, but the main air stays at 13 psi. The thermostat never finds out that it is night.",B=>{B.key("ck").st.occ=true;B.key("prv").st.fault="stuckDay"}],
  ["Shut the main air","No air, no signal: the NO valve opens and heats all night.",airOff]]}
};

/* ---------- the class textbook's (Ch. 2) Figures 2-11 (mixing) and 2-12 (diverting) ---------- */
const EQN={conv:"HW converter",boiler:"HW boiler",chiller:"CW chiller",hwcoil:"HW coil",cwcoil:"CW coil"};
const FIGS=[];["mixing","diverting"].forEach(v=>["conv","boiler","chiller","hwcoil","cwcoil"].forEach(eq=>["DA","RA"].forEach(act=>FIGS.push({eq,valve:v,act}))));
const heatingEq=eq=>eq==="conv"||eq==="boiler"||eq==="hwcoil";
/* heating: failsafe heat is NO to the load and a DA thermostat, bypass is NC and RA. Cooling: failsafe cooling is NO and RA, bypass is NC and DA */
const failsafeOf=f=>{const h=heatingEq(f.eq),toLoad=h?f.act==="DA":f.act==="RA";return toLoad?(h?"Heat":"Cooling"):"Bypass"};
/* the plant's SUPPLY always sits at (160,330), its RETURN at (160,430). Gives the lines the learner has to make */
function figBuild(B,f,solved){B.clear();const h=heatingEq(f.eq),coil=/coil/.test(f.eq),mix=f.valve==="mixing",toLoad=failsafeOf(f)!=="Bypass",LP=toLoad?"NO":"NC",BP=toLoad?"NC":"NO";
 B.Tout=h?20:92;const src=f.eq==="conv"?["conv",10,310,"HW converter",{Tb:180}]:h?["boiler",40,310,coil?"HW plant":"HW boiler",{Tb:180}]:["chiller",0,310,coil?"CW plant":"CW chiller",{Tb:44}];
 const nm=mix?"3-way mixing valve":"3-way diverting valve",X=coil&&mix?570:540,V=(x,y,lay,lab)=>["v3",x,y,nm,{body:f.valve,lay:solved?lay:coil?"mir":"std",spring:"4-8"},lab];
 const P={room:["room",X,20,"Room",{T:h?71:73.5,gain:h?1500:6000}],ma:["main",380,40,"Main air"],ts:["tstat",X+30,50,"Thermostat",{act:solved?f.act:h?"RA":"DA",ask:!solved,sp:h?72:73}],load:["fcoil",X+120,170,coil?EQN[f.eq]:"Fan coil",{ua:h?340:900}],src};let sol,given;
 if(!coil&&mix){Object.assign(P,{v:V(230,230,LP==="NC"?"std":"swap"),tee:["tee",270,410,"",{up:true}],pu:["pump",390,280,"Pump"]});
  sol=["src.S v."+LP,"tee.C v."+BP,"v.COM pu.IN"];given=["pu.OUT load.W1","load.W2 tee.B","tee.A src.R"]}
 else if(!coil){Object.assign(P,{v:V(290,370,LP==="NO"?"std":"swap",[126,40,"start"]),tee:["tee",210,310,""],pu:["pump",390,280,"Pump"]});
  given=["src.S tee.A","tee.B pu.IN","pu.OUT load.W1"];sol=["load.W2 v.COM","v."+LP+" src.R","v."+BP+" tee.C"]}
 else if(mix){Object.assign(P,{v:V(330,360,LP==="NO"?"mir":"mirswap"),tee:["tee",480,310,""],pu:["pump",200,280,"Pump"]});
  given=["src.S pu.IN","pu.OUT tee.A","tee.B load.W1"];sol=["load.W2 v."+LP,"tee.C v."+BP,"v.COM src.R"]}
 else{Object.assign(P,{v:V(330,230,LP==="NC"?"mir":"mirswap"),tee:["tee",370,410,"",{up:true}],pu:["pump",200,280,"Pump"]});
  given=["src.S pu.IN","load.W2 tee.B","tee.A src.R"];sol=["pu.OUT v.COM","v."+LP+" load.W1","v."+BP+" tee.C"]}
 mk(B,P,[...given,...(solved?sol:[]),"ma.OUT ts.M","ts.B v.A"]);primeAir(B);return {sol,LP,BP}}
