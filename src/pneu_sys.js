/* ============ PNEUMATIC BUILDER: the ready systems, and the class textbook's 3-way valve figures ============
 mk(B,parts,lines)  parts {key:[type,x,y,label,state,where its name goes]}, lines "key.PORT key.PORT" or ["key.PORT key.PORT",[[x,y],…]]
 SYS[key]           n: name on its button, h: heading, one: what it is, f(B): builds it, oa: outdoor °F, pins: ports with a pressure tag,
                    zoom: spots to look at closely, tries: things to change with what to watch, tell(B): the sentence under the board */
const mk=(B,parts,lines)=>{const o={};Object.keys(parts).forEach(k=>{const [t,x,y,l,st,lab]=parts[k];const p=B.add(t,x,y,l,st);if(l==="")p.label="";p.k=k;if(lab)p.lab=lab;o[k]=p});
 lines.forEach(l=>{const [s,via]=Array.isArray(l)?l:[l],[a,b]=s.split(" ").map(q=>q.split("."));B.join(B.key(a[0]),a[1],B.key(b[0]),b[1],via)});return o};
/* a working day has gone by: the tank is full and the main air stands in every line */
const primeAir=B=>B.parts.forEach(p=>{if(p.type==="comp"){B.setP(p,"T",80);p.st.P=80}if(p.type==="prv"||p.type==="main")B.setP(p,"OUT",p.st.set)});
const loadSys=(B,S)=>{B.clear();B.Tout=S.oa??30;S.f(B);primeAir(B);B.run(S.settle||240)};
const station=(x,y)=>({comp:["comp",x,y+30,"Compressor"],dry:["dryer",x+220,y+50,"Dryer"],fil:["filter",x+320,y+90,"Filter"],prv:["prv",x+390,y+40,"PRV"]}),STATION=["comp.OUT dry.IN","dry.OUT fil.IN","fil.OUT prv.IN"];
const SYS={
heat:{n:"Heating",h:"One room with a hot water valve",oa:20,one:"The thermostat turns room temperature into air pressure. The pressure works the valve.",
 f(B){mk(B,{room:["room",560,20,"Office",{T:71.3,gain:2000}],...station(0,0),ts:["tstat",590,50,"Thermostat"],fc:["fcoil",680,170,"Fan coil",{ua:260}],bo:["boiler",0,330,"Boiler",{Tb:180}],pu:["pump",190,300,"Pump"],v:["v2",380,260,"Heating valve",{normal:"NO",spring:"4-8"}]},
  [...STATION,"prv.OUT ts.M","ts.B v.A","bo.S pu.IN","pu.OUT v.W1","v.W2 fc.W1","fc.W2 bo.R"])},
 pins:[["ts","M"],["ts","B"]]},
cool:{n:"Cooling",h:"One room with a chilled water valve",oa:92,one:"The same thermostat, but a valve that air opens. A warmer room gives more pressure and more cold water.",
 f(B){mk(B,{room:["room",490,20,"Office",{T:74.5,gain:5000}],ma:["main",0,60,"Main air"],ts:["tstat",520,50,"Thermostat",{sp:74}],fc:["fcoil",610,170,"Fan coil",{ua:900}],ch:["chiller",0,330,"Chiller",{Tb:44}],pu:["pump",210,300,"Pump"],v:["v2",340,260,"Cooling valve",{normal:"NC",spring:"9-13"}]},
  ["ma.OUT ts.M","ts.B v.A","ch.S pu.IN","pu.OUT v.W1","v.W2 fc.W1","fc.W2 ch.R"])},
 pins:[["ts","M"],["ts","B"]]},
one:{n:"One-pipe",h:"One-pipe thermostat with a restrictor",oa:20,one:"One tube goes to this thermostat. A restrictor feeds it a little air all the time, and the thermostat lets more or less of it out.",
 f(B){mk(B,{room:["room",490,20,"Office",{T:71.3,gain:2000}],ma:["main",0,60,"Main air"],re:["restrictor",150,110,"Restrictor"],ts:["tstat",520,50,"One-pipe thermostat",{pipes:1}],fc:["fcoil",610,170,"Fan coil",{ua:260}],bo:["conv",0,330,"Converter",{Tb:180}],pu:["pump",200,300,"Pump"],v:["v2",340,260,"Heating valve",{normal:"NO",spring:"4-8"}]},
  ["ma.OUT re.A","re.B ts.B","re.B v.A","bo.S pu.IN","pu.OUT v.W1","v.W2 fc.W1","fc.W2 bo.R"])},
 pins:[["ma","OUT"],["ts","B"]]},
seq:{n:"Heat, then cool",h:"One thermostat runs heating and cooling in turn",oa:55,one:"The heating valve moves from 3 to 7 psi, the cooling valve from 9 to 13 psi. In between, both are shut.",
 f(B){mk(B,{room:["room",430,20,"Office",{T:71.8,gain:6000}],ma:["main",0,40,"Main air"],ts:["tstat",450,40,"Thermostat"],fh:["fcoil",450,190,"Heating coil",{ua:260},[60,84]],fc:["fcoil",610,190,"Cooling coil",{ua:900},[60,84]],bo:["boiler",0,280,"Boiler",{Tb:180}],ph:["pump",150,250,"Pump"],vh:["v2",280,210,"Heating valve",{normal:"NO",spring:"3-7",pos:true,posL:true,pstart:3,pspan:4}],
  ch:["chiller",0,470,"Chiller",{Tb:44}],pc:["pump",190,440,"Chilled water pump"],vc:["v2",310,400,"Cooling valve",{normal:"NC",spring:"9-13",pos:true,posL:true,pstart:9,pspan:4}]},
  ["ma.OUT ts.M","ma.OUT vh.M","ma.OUT vc.M","ts.B vh.A","ts.B vc.A","bo.S ph.IN","ph.OUT vh.W1","vh.W2 fh.W1","fh.W2 bo.R","ch.S pc.IN","pc.OUT vc.W1","vc.W2 fc.W1","fc.W2 ch.R"])},
 pins:[["ts","M"],["ts","B"]]},
byp:{n:"3-way valve",h:"3-way mixing valve that fails to bypass",oa:20,one:"The pump always runs. The valve mixes hot boiler water with water that comes back from the room. Without air, the boiler port is shut.",
 f(B){figBuild(B,{eq:"boiler",valve:"mixing",act:"RA"},true)},pins:[["ts","M"],["ts","B"]]},
rev:{n:"Reversing relay",h:"The same 3-way valve, failing to heat, with a reversing relay",oa:20,one:"The boiler is on port NO, so lost air means heat. This thermostat is reverse acting, so a relay turns its signal over.",
 f(B){figBuild(B,{eq:"boiler",valve:"mixing",act:"DA"},true);const ts=B.key("ts"),v=B.key("v"),ma=B.key("ma");ts.st.act="RA";ma.x=170;B.cut(B.between(ts,"B"));B.cut(B.between(ma,"OUT"));
  const r=B.add("rev",330,120,"Reversing relay",{flip:true});r.k="rv";[[ma,"OUT",ts,"M"],[ma,"OUT",r,"M"],[ts,"B",r,"P"],[r,"B",v,"A"]].forEach(q=>B.join(...q))},pins:[["ts","M"],["ts","B"],["rv","B"]]},
reset:{n:"Outdoor reset",h:"Colder outside, hotter water",oa:20,one:"The controller reads the outdoor temperature and sets how hot the water has to be. In warm weather a PE switch stops the pump and the boiler.",
 f(B){mk(B,{room:["room",660,230,"Building",{T:72,loss:382,gain:1000}],bb:["baseboard",700,350,"Radiators",{ua:250}],ma:["main",0,20,"Main air"],bo:["boiler",40,330,"Boiler",{hoa:"auto",Tb:180}],v:["v3",230,250,"Mixing valve",{body:"mixing",spring:"5-10"}],tee:["tee",270,430,"",{up:true}],pu:["pump",390,300,"Pump",{hoa:"auto"}],
  xw:["xwell",530,300,"Water transmitter"],rc:["rc",300,40,"Reset controller",{rng:"40-240",act:"RA",tr:40,sp:160,spLo:180,spHi:90}],re:["restrictor",560,70,"Restrictor",{size:"0.007"}],xo:["xout",700,20,"Outdoor transmitter"],pe:["pe",840,80,"Warm weather PE",{sp:8.4,diff:1,flip:true},[48,104,"start"]]},
  ["bo.S v.NC","v.COM pu.IN","pu.OUT xw.W1","xw.W2 bb.W1","bb.W2 tee.B","tee.A bo.R","tee.C v.NO","ma.OUT rc.M","ma.OUT re.A","re.B xo.B","xo.B rc.MA","xo.B pe.P","xw.B rc.CV","rc.B v.A","pe.Bk pu.E","pe.Bk bo.E"])},
 pins:[["rc","M"],["rc","CV"],["rc","MA"],["rc","B"]]},
ahu:{n:"Air handler",h:"Air handler with outdoor air, a hot water coil and two controllers",oa:45,one:"One controller mixes outdoor and return air to 55°F, never less than a minimum of outdoor air. The other one heats that air to 65°F.",
 f(B){mk(B,{ma:["main",0,20,"Main air"],el:["louver",0,190,"Exhaust louver"],ed:["damper",60,190,"Exhaust damper",{normal:"NC",spring:"8-13"},[84,4,"start"]],rp:["plen",170,190,"",{down:true}],rd:["damper",130,310,"Return damper",{normal:"NO",spring:"8-13",vert:true}],ol:["louver",0,430,"Outdoor louver"],od:["damper",60,430,"Outdoor damper",{normal:"NC",spring:"8-13"}],mp:["plen",170,430,"Mixing box"],
  af:["afilter",250,430,"Filter"],xm:["xduct",310,430,"Mixed air",{},[50,106]],co:["coil",410,430,"Hot water coil"],fa:["fan",500,430,"Supply fan"],xd:["xduct",610,430,"Discharge air",{},[50,106]],room:["room",710,330,"Zone",{T:71.8,loss:500,gain:21000}],
  rc1:["rc",260,20,"Mixed air controller",{rng:"50-150",sp:55,tr:20,act:"DA",pi:true}],gs:["grad",430,50,"Minimum position",{set:9.5}],hs:["hisel",540,60,"High selector"],ep:["ep",680,40,"Fan interlock"],rc2:["rc",860,20,"Discharge controller",{rng:"50-150",sp:65,tr:40,act:"DA",pi:true}],
  bo:["boiler",0,630,"Boiler",{Tb:175}],pu:["pump",320,600,"Pump"],vh:["v2",170,560,"Hot water valve",{normal:"NO",spring:"4-8",cv:.05}]},
  ["el.D ed.D1","ed.D2 rp.D1","rp.D3 rd.D1","rd.D2 mp.D3","ol.D od.D1","od.D2 mp.D1","mp.D2 af.D1","af.D2 xm.D1","xm.D2 co.D1","co.D2 fa.D1","fa.D2 xd.D1","xd.D2 room.SA","room.RA rp.D2","bo.S vh.W1","vh.W2 pu.IN","pu.OUT co.W1","co.W2 bo.R",
   "ma.OUT rc1.M","ma.OUT gs.M","ma.OUT hs.M","ma.OUT rc2.M","xm.B rc1.CV","rc1.B hs.A","gs.B hs.C","hs.B ep.NC","ep.C od.A","ep.C rd.A","ep.C ed.A","fa.AUX ep.E","xd.B rc2.CV","rc2.B vh.A"])},
 pins:[["rc1","B"],["gs","B"],["ep","C"],["rc2","B"]]},
dn:{n:"Day and night",h:"Two main air pressures: day and night",oa:20,one:"A time clock changes the main air from 13 to 18 psi. The thermostat feels that and changes over to its night setting.",
 f(B){const s=station(0,0);s.prv=["prv2",390,40,"Day/night PRV"];mk(B,{room:["room",590,20,"Office",{T:71.3,gain:2000}],...s,ck:["clock",410,220,"Time clock",{occ:false}],ts:["tstat",620,50,"Day/night thermostat",{mode:"dn",sp:72,spN:64}],fc:["fcoil",710,170,"Fan coil",{ua:260}],bo:["boiler",0,330,"Boiler",{Tb:180}],pu:["pump",150,300,"Pump"],v:["v2",280,260,"Heating valve",{normal:"NO",spring:"4-8"}]},
  [...STATION,"ck.O prv.E","prv.OUT ts.M","ts.B v.A","bo.S pu.IN","pu.OUT v.W1","v.W2 fc.W1","fc.W2 bo.R"])},
 pins:[["ts","M"],["ts","B"]]}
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
 const P={room:["room",X,20,"Room",{T:h?71:73.5,gain:h?1500:6000}],ma:["main",380,40,"Main air"],ts:["tstat",X+30,50,"Thermostat",{act:solved?f.act:h?"RA":"DA",sp:h?72:73}],load:["fcoil",X+120,170,coil?EQN[f.eq]:"Fan coil",{ua:h?300:900}],src};let sol,given;
 if(!coil&&mix){Object.assign(P,{v:V(230,230,LP==="NC"?"std":"swap"),tee:["tee",270,410,"",{up:true}],pu:["pump",390,280,"Pump"]});
  sol=["src.S v."+LP,"tee.C v."+BP,"v.COM pu.IN"];given=["pu.OUT load.W1","load.W2 tee.B","tee.A src.R"]}
 else if(!coil){Object.assign(P,{v:V(290,370,LP==="NO"?"std":"swap",[126,40,"start"]),tee:["tee",210,310,""],pu:["pump",390,280,"Pump"]});
  given=["src.S tee.A","tee.B pu.IN","pu.OUT load.W1"];sol=["load.W2 v.COM","v."+LP+" src.R","v."+BP+" tee.C"]}
 else if(mix){Object.assign(P,{v:V(330,360,LP==="NO"?"mir":"mirswap"),tee:["tee",480,310,""],pu:["pump",200,280,"Pump"]});
  given=["src.S pu.IN","pu.OUT tee.A","tee.B load.W1"];sol=["load.W2 v."+LP,"tee.C v."+BP,"v.COM src.R"]}
 else{Object.assign(P,{v:V(330,230,LP==="NC"?"mir":"mirswap"),tee:["tee",370,410,"",{up:true}],pu:["pump",200,280,"Pump"]});
  given=["src.S pu.IN","load.W2 tee.B","tee.A src.R"];sol=["pu.OUT v.COM","v."+LP+" load.W1","v."+BP+" tee.C"]}
 mk(B,P,[...given,...(solved?sol:[]),"ma.OUT ts.M","ts.B v.A"]);primeAir(B);return {sol,LP,BP}}
