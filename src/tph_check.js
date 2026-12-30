/* ============ 3-PHASE PAGE: a board of your own ============
 tphCheck(B)  [[kind, text, part id, wire id], …], like boardCheck in wire_check.js, which also reads and writes saved boards.
  First the wires: what is joined by wire alone, what sits between the panel and every motor, and which contactors must never be in together.
  Then copies of the board run: with nothing calling, after every way to start it, and from there with every STOP, overload relay and safety switch in turn,
  and with one contactor welded while the other one is called. It gives the browser a moment now and then, so that the page stays alive. */
Object.assign(FEED,{cont3:[["A1","A2"]],tdr:[["A1","A2"]],cch:[["1","2"]]});
Object.assign(POLES,{cont3:[[["13","14"],["21","22"]],10],ol3:[[["95","96"],["97","98"]],10],tdr:[[["15","18"],["15","16"]],10],pmon:[[["1","2"]],10],sta2:[[["1","2"],["3","4"]],10],sta3:[[["S1","S2"],["F3","F4"],["R3","R4"],["F1","F2"],["R1","R2"]],10],
 hoa:[[["1","2"],["3","4"]],10],sel2:[[["1","2"]],10],bas:[[["1","2"]],10],fstat:[[["1","2"]],10],smk:[[["1","2"]],10],vib:[[["1","2"]],10],afs:[[["1","2"]],10],heat3:[[["1","2"]],10]});
/* amps of a motor in the table that sizes its fuses and its breaker, NEC 430.250. The dial goes by the nameplate */
const NECA={2:{460:3.4,230:6.8,200:7.8},3:{460:4.8,230:9.6,200:11},5:{460:7.6,230:15.2,200:17.5},10:{460:14,230:28,200:32.2},20:{460:27,230:54,200:62.1},40:{460:52,230:104,200:120}},
 STDA=[1,3,6,10,15,20,25,30,35,40,45,50,60,70,80,90,100,110,125,150,175,200,225,250,300],stdUp=x=>STDA.find(a=>a>=x-.01)||x;
const MOT_T=["m3","m6","m9","sc3","cpw"],SAFE_T=["pmon","fstat","smk","vib","afs","hps","lps","lpc","heat3"];
const plate=(p,B)=>p.type==="cpw"?56:p.type==="sc3"?13.6:ampsHp(p.st.hp,p.type==="m9"?(svcOf(B)===480?460:230):p.st.v);

/* the three legs of the panel, and the way that every point gets its power from there. add takes down what is wrong with the wires alone
 legs  point → {k: its leg, p: the panel}     dist from  how many poles, fuses and heaters lie between a point and the panel, and which leg it is
 feed(x)  all parts that the power of a point goes through     kind(those, types…)  the ones of these types */
function powerWays(B,add,N){const net=B.nets(),at=(p,t)=>net.net.get(tkey(p.id,t)),all=t=>B.ofType(t),panels=all("panel3");
 /* ---------- what is joined by wire alone ---------- */
 const legs=new Map(),volt=panels.length?panels[0].st.v:480;
 panels.forEach(p=>{const n=at(p,"N"),g=at(p,"G");L123.forEach(k=>{const x=at(p,"L"+k),o=legs.get(x);
   if(!o)legs.set(x,{k,p});else if(o.k!==k)add("bad",`L${o.k} and L${k} are joined by wire alone. That is a dead short: the breaker trips the moment you switch it on.`,p);else add("warn",N(p)+"two breakers feed the same wires. With one of them off, they are still live.",p);
   if(x===n)add("bad",N(p)+`L${k} and N are joined by wire alone. That is a dead short.`,p);if(x===g)add("bad",N(p)+`L${k} goes straight to G, the ground. That is a dead short.`,p)});
  if(n===g)add("bad",N(p)+"N and G are joined on your board. They may only meet where the service comes in. Here, the bare metal carries part of the current that comes back.",p)});
 B.wires.forEach(w=>{if(w.off)add("warn",`One end of the ${WCOL[w.c][0]} wire at ${pName(B.byId(w.a.p))} hangs loose.`,null,w)});

 /* ---------- the way from the panel: poles, fuses, heaters. dist: how many of them lie between a point and the panel ---------- */
 const E=[];B.parts.forEach(p=>{if(/^(f?disc3|cont3|ol3)$/.test(p.type))L123.forEach(n=>E.push({a:at(p,"L"+n),b:at(p,"T"+n),p,n}));else if(p.type==="fh2")[["1","2"],["3","4"]].forEach(([a,b])=>E.push({a:at(p,a),b:at(p,b),p}));else if(p.type==="cont")[["L1","T1"],["L2","T2"]].forEach(([a,b])=>{if(B.def(p,a)&&B.def(p,b))E.push({a:at(p,a),b:at(p,b),p})})});
 const nb=new Map(),from=new Map([...legs].map(([k,o])=>[k,o.k])),link=(x,y,e)=>{if(x===y)return;if(!nb.has(x))nb.set(x,[]);nb.get(x).push([y,e])};E.forEach(e=>{link(e.a,e.b,e);link(e.b,e.a,e)});
 const dist=new Map([...legs.keys()].map(k=>[k,0]));{let q=[...legs.keys()];while(q.length){const l=[];q.forEach(x=>(nb.get(x)||[]).forEach(([y])=>{if(!dist.has(y)){dist.set(y,dist.get(x)+1);from.set(y,from.get(x));l.push(y)}}));q=l}}
 /* everything that a point gets its power through */
 const feed=x=>{const s=new Set(),seen=new Set(),go=y=>{if(seen.has(y))return;seen.add(y);(nb.get(y)||[]).forEach(([z,e])=>{if(dist.get(z)<dist.get(y)){s.add(e.p);go(z)}})};if(dist.has(x))go(x);return s},kind=(s,...t)=>[...s].filter(p=>t.includes(p.type));
 return {net,at,all,panels,legs,volt,E,dist,from,feed,kind}}

/* what both checks write their findings with. late: this only follows from something else, so it comes after the rest */
const checkPad=B=>{const out=[],said=new Set();return {out,N:p=>`<b>${pName(p)}</b>: `,add:(k,s,p,w,late=0)=>{if(said.has(s))return;said.add(s);out.push([k,s,p&&p.id,w&&w.id,late])},wired:p=>termsOf(p).filter(q=>B.isWired(p,q[0])).map(q=>q[0]),/* the browser gets a moment, so that the page stays alive */breathe:()=>new Promise(r=>setTimeout(r,0))}};
const andList=l=>l.length<2?l.join(""):`${l.slice(0,-1).join(", ")} and ${l[l.length-1]}`;
async function tphCheck(B){
 const {out,N,add,wired,breathe}=checkPad(B),and=andList;
 if(!B.parts.length)return [["warn","There is nothing on the board yet."]];
 if(!B.wires.length)return [["warn","No wire joins anything yet."]];
 const {net,at,all,panels,legs,volt,E,dist,from,feed,kind}=powerWays(B,add,N);

 const loads=[...B.parts.filter(p=>MOT_T.includes(p.type)||p.type==="heat3")].filter(p=>wired(p).length),info=new Map();
 loads.forEach(p=>{const heat=p.type==="heat3",names=termsOf(p).filter(q=>q[4]!=="p"&&(!heat||q[0][0]==="L")).map(q=>q[0]),on=names.filter(t=>dist.has(at(p,t))),f=new Map(on.map(t=>[t,feed(at(p,t))])),any=new Set([...f.values()].flatMap(s=>[...s]));info.set(p.id,{f,any});if(!on.length||!panels.length)return;
  /* a contactor in each of its leads */
  const bare=on.filter(t=>!kind(f.get(t),"cont3","cont").length);
  if(bare.length===on.length)add("warn",N(p)+(heat?"no contactor sits in front of it. It heats as soon as the power is on, whether air moves or not.":"no contactor sits in front of it. It runs as soon as the power is on, and starts by itself after every power failure."),p);
  else if(bare.length)add("bad",N(p)+`${and(bare.map(t=>tName(p,t)))} ${bare.length>1?"go":"goes"} around the contactor. With the contactor out the ${heat?"heater":"motor"} is still live.`,p);
  /* an overload relay for every winding */
  if(!heat&&p.type!=="sc3"){const no=on.filter(t=>!kind(f.get(t),"ol3").length),w=p.type==="m6"?[["T1","T4"],["T2","T5"],["T3","T6"]].filter(q=>q.some(t=>on.includes(t))&&q.filter(t=>on.includes(t)).every(t=>no.includes(t))).map(q=>q.filter(t=>on.includes(t))[0]):no;
   /* slow fuses of no more than 125 % of its nameplate amps do the same work */const fu=no.length===on.length&&on.every(t=>kind(f.get(t),"fdisc3").some(q=>q.st.amps<=plate(p,B)*1.25));
   if(fu)add("ok",N(p)+"it has no overload relay, but its slow fuses are small enough to protect it: no more than 125 % of its nameplate amps.",p);else if(no.length===on.length)add("bad",N(p)+"it has no overload relay. With a leg missing or a stuck shaft, nothing stops it before it burns. The fuses are far too big for that.",p);
   else if(w.length)add("bad",N(p)+`${and(w.map(t=>tName(p,t)))} ${w.length>1?"go":"goes"} around the overload relay, so it can't see what that winding carries.`,p)}
  if(!kind(any,"disc3","fdisc3").length)add("warn",N(p)+`there is no disconnect between the panel and the ${heat?"heater":"motor"}. The code wants one within sight of it that you can lock. If the panel is in sight, its breaker will do.`,p)});
 /* fuses: slow ones up to 175 % of the biggest motor and the amps of the others. A breaker up to 250 %. Then the next size there is */
 const nec=p=>NECA[p.st.hp]&&/^m[369]$/.test(p.type)?NECA[p.st.hp][p.type==="m9"?(volt===480?460:230):p.st.v]||NECA[p.st.hp][460]:0,small=x=>`${+x.toFixed(1)} A`;
 [...all("fdisc3"),...panels].forEach(d=>{const own=loads.filter(p=>d.type==="panel3"?!kind(info.get(p.id).any,"fdisc3").length&&info.get(p.id).f.size:info.get(p.id).any.has(d));if(!own.length||own.some(p=>!nec(p)))return;const l=own.map(nec).sort((a,b)=>b-a),k=d.type==="panel3"?2.5:1.75,m=stdUp(l[0]*k+l.slice(1).reduce((a,x)=>a+x,0));
  if(d.st.amps>m)add("warn",N(d)+`${d.type==="panel3"?"its breaker has":"its fuses have"} ${d.st.amps} A. For ${own.length>1?"these motors":`a motor of ${own[0].st.hp} hp`} the code allows ${m} A${d.type==="panel3"?"":" with slow fuses"}. A short in the motor must open them fast.`,d)});

 /* ---------- the control transformer ---------- */
 const lo=new Map(),hot1=new Map();
 all("cpt").forEach(p=>{const [h1,h2,h3,h4,x1,x2]=["H1","H2","H3","H4","X1","X2"].map(t=>at(p,t));if(!wired(p).length)return;
  if(x1===x2)add("bad",N(p)+"X1 and X2 are joined by wire alone. That shorts its 120 V side.",p);
  if([x1,x2].some(x=>dist.has(x)))add("bad",N(p)+"one of the three legs is joined to its 120 V side. Every coil and button behind it gets line voltage.",p);else{lo.set(x2,p);hot1.set(x1,p)}
  if(!p.st.g&&B.isWired(p,"X2"))add("warn",N(p)+"X2 isn't grounded. A wire that touches metal then does nothing at first, and a second one can bridge a STOP or a safety switch. Ground X2.",p);
  const ends=[h1,h2,h3,h4].filter(x=>dist.has(x));
  if(ends.some(x=>!kind(feed(x),"fh2").length))add("warn",N(p)+"it has no fuses of its own on the line side. When it shorts, only the big fuses in front of it can open, and they are far too slow for it.",p);
  const need=100/volt,f=new Set(ends.flatMap(x=>kind(feed(x),"fh2")));f.forEach(q=>{if(q.st.amps>need*5.05)add("warn",N(q)+`they have ${q.st.amps} A. 100 VA at ${volt} V are only ${need.toFixed(2)} A, and the code allows up to five times that: ${[.5,1,2].filter(a=>a<=need*5.05).pop()} A.`,q)});
  if(B.isWired(p,"X1")&&net.members[x1].some(k=>{const q=B.byId(k.split(":")[0]);return q&&q!==p&&!["fh1","tb","nut"].includes(q.type)}))add("warn",N(p)+"there is no fuse between X1 and the control circuit. A short in a coil or a button cable then burns the transformer out.",p)});
 all("xfmr").forEach(p=>{const r=at(p,"R"),c=at(p,"C");if(r===c)add("bad",N(p)+"R and C are joined by wire alone. That shorts its 24 V side.",p);if(dist.has(r)||dist.has(c))add("bad",N(p)+"line voltage is joined to its 24 V side.",p);else{lo.set(c,p);hot1.set(r,p)}});

 /* ---------- switches on the wrong side, or bypassed ---------- */
 const around=new Set(),TWO=new Set(["sta3","sta2","hoa","ol3","cont3","tdr","relay"]);
 B.parts.forEach(p=>{if(!POLES[p.type])return;if(!TWO.has(p.type)&&p.type!=="heat3"&&wired(p).length===1)add("warn",N(p)+`only its ${tName(p,wired(p)[0])} has a wire, so it can't switch anything.`,p);
  for(const [a,b] of POLES[p.type][0]){if(!B.def(p,a)||!B.isWired(p,a)||!B.isWired(p,b))continue;const x=at(p,a),y=at(p,b);if(x===y){const st=p.type==="stop"||p.type==="sta2"&&a==="1"||p.type==="sta3"&&a==="S1",ov=p.type==="ol3"&&a==="95";around.add(p.id+a);
    if(st)add("bad",N(p)+"a wire goes around STOP, so it can't stop anything.",p);else if(ov)add("bad",N(p)+"a wire goes around 95 and 96. When it trips, the motor runs on.",p);else if(SAFE_T.includes(p.type))add("bad",N(p)+`a wire goes around ${p.type==="heat3"||p.type==="pmon"?"its contact":"it"}, so it can't stop anything.`,p);
    else add("warn",N(p)+`a wire goes around ${TWO.has(p.type)?`${tName(p,a)} and ${tName(p,b)}`:"it"}, so ${TWO.has(p.type)?"this contact":"it"} can't switch anything.`,p);continue}
   /* the contact of an overload relay may sit behind the coil, everybody does that */
   if(p.type!=="ol3"&&(lo.has(x)||lo.has(y))){const q=lo.get(x)||lo.get(y);add("warn",N(p)+`it sits on the ${q.type==="cpt"?"X2":"C"} side. It works, but a wire that rubs through to metal then goes around it. Switches belong between ${q.type==="cpt"?"X1":"R"} and the coil.`,p)}}});

 /* ---------- contactors that must never be in together ---------- */
 const cs=all("cont3").filter(p=>L123.filter(n=>B.isWired(p,"L"+n)&&B.isWired(p,"T"+n)).length>1);
 const meet=l=>{const par=new Map(),f=x=>{while(par.has(x)&&par.get(x)!==x)x=par.get(x);return x};E.forEach(e=>{if(e.p.type==="cont"||e.p.type==="fh2"||e.p.type==="cont3"&&!l.includes(e.p))return;const a=f(e.a),b=f(e.b);if(a!==b)par.set(a,b)});const r=new Map();for(const [x,o] of legs){const y=f(x);if(r.has(y)&&r.get(y)!==o.k)return [r.get(y),o.k].sort();r.set(y,o.k)}return null};
 const clash=[];if(!meet([]))cs.forEach((a,i)=>{const m=meet([a]);if(m)add("bad",N(a)+`when it pulls in, L${m[0]} and L${m[1]} meet through its poles. That is a dead short.`,a);else cs.slice(i+1).forEach(b=>{if(meet([b]))return;const q=meet([a,b]);if(q)clash.push([a,b,q])})});

 if(!panels.length)add("warn","There is no panel on the board, so nothing gets any power.");
 const broken=B.parts.filter(p=>everyF(p).some(f=>isF(p,f)));if(broken.length)add("warn",`You broke ${broken.map(p=>`<b>${pName(p)}</b>`).join(", ")} on purpose. This check looks at the wiring as if everything were new.`,broken[0]);
 if(!panels.length||out.some(q=>q[0]==="bad"&&/dead short/.test(q[1])))return tphRank(out);

 /* ---------- copies of the board, with new parts, run ---------- */
 const has=t=>B.parts.some(p=>p.type===t),W=p=>wired(p).length>1,hoas=all("hoa").filter(W),tst=all("tstat").filter(W),btn=[...all("start").filter(W).map(p=>[p,true,"START"]),...all("sta2").filter(p=>B.isWired(p,"3")&&B.isWired(p,"4")).map(p=>[p,"start","START"]),...all("sta3").flatMap(p=>[["fwd","F","FORWARD"],["rev","R","REVERSE"]].filter(q=>B.isWired(p,q[1]+"3")&&B.isWired(p,q[1]+"4")).map(q=>[p,q[0],q[2]]))],
  manual=hoas.length||tst.length||btn.length||["bas","toggle"].some(has),many=new Set(btn.map(q=>q[2])).size<btn.length;
 const fresh=()=>{const C=mkBoard();C.load(B.dump());C.env=null;tphWorld(C);C.wires.forEach(w=>{delete w.open;delete w.bad;delete w.sh;delete w.gr});C.parts.forEach(p=>{p.st=freshSt(p);if(/^(panel3|f?disc3|panel|disc|fdisc)$/.test(p.type))p.st.on=true;if(p.type==="tdr")p.st.sec=Math.min(p.st.sec,20);if(p.type==="pmon")p.st.dm=Math.min(p.st.dm,.05)});C.each=peaks;C.changed();return C};
 /* what calls: nothing at all, or everything that can stay on */
 const ask=(C,call,hoa="auto",t={mode:"cool",sp:60})=>C.parts.forEach(p=>{const s=p.st;if(p.type==="hoa")s.at=call?hoa:"off";else if(p.type==="bas"||p.type==="toggle")s.in=call;else if(p.type==="sel2")s.at="run";else if(p.type==="tstat")Object.assign(s,{mode:"off",fan:"auto"},call?t:{})});
 const run=(C,p)=>MOT_T.includes(p.type)||p.type==="cfan"?Math.abs(p.st.w||0)>.45:p.type==="heat3"?p.st.q>.3:false,runs=C=>C.parts.filter(p=>run(C,p)).map(p=>p.id),shut=C=>C.parts.filter(p=>p.type==="cont3"&&shut3(p)).map(p=>p.id);
 /* a light for a trip only comes on in the tests further down */
 const lights=C=>C.ofType("lamp").forEach(p=>{const v=C.v(p,"1","2"),g=got.get(p.id);if(g&&v>g.v)Object.assign(g,{v,m:p.st.v})});
 const got=new Map(),amp0=new Map(),over=new Map(),pulled=new Map(),hums=new Map(),turn=new Map(),good=new Map(),safe=new Map(),xfV=new Map(),peak=new Map(),lost=new Set();let trip=false,chat=false;
 const watch=C=>C.parts.forEach(p=>{const F=FEED[p.type];if(p.type==="cpt")xfV.set(p.id,Math.max(xfV.get(p.id)||0,C.v(p,"X1","X2")||0));if(F){const g=got.get(p.id)||{v:0,m:madeFor(p,F[0][0]),t:F[0]};F.forEach(q=>{if(F.length>1&&!B.isWired(p,q[0]))return;const v=C.v(p,q[0],q[1]),m=madeFor(p,q[0]);if(v/m>g.v/g.m)Object.assign(g,{v,m,t:q})});got.set(p.id,g)}
   if(POLES[p.type]&&p.type!=="ol3"){const i=Math.max(0,...C.els.filter(e=>e.p===p&&e.t==="sw"&&!e.pw).map(e=>cx.abs(e.I)));if(i>POLES[p.type][1]){const n=(over.get(p.id)||0)+1;over.set(p.id,n);if(n>8)amp0.set(p.id,Math.max(i,amp0.get(p.id)||0))}else over.delete(p.id)}
   if(p.type==="cont3"?shut3(p):p.type==="cont"&&p.st.in)pulled.set(p.id,(pulled.get(p.id)||new Set()).add(C.way));if(p.type==="cont3"&&(p.st.nf||0)>14)chat=true,add("bad",N(B.byId(p.id))+"it chatters: it pulls in, lets go, and pulls in again. Its own contact takes the power from its coil.",B.byId(p.id))});
 /* the most volts that a winding ever got, looked at after every small step: big fuses are gone in no time */
 const peaks=C=>{C.parts.forEach(p=>{if(!MOT_T.includes(p.type))return;const e=C.el(p,"m"),v=e&&e.Vp?Math.max(...e.Vp.map(cx.abs)):0,k=peak.get(p.id);if(v>(k?k.v:0))peak.set(p.id,{v,r:v/e.M.v,rate:e.M.v})});return false};
 /* runs until nothing changes any more */
 const settle=(C,max)=>{let still=0,was="";for(let t=0;t<max&&still<2.5;t+=.25){C.tick(.25);watch(C);const k=C.parts.map(p=>p.type==="tdr"?`${p.st.on&&!p.st.done?t:p.st.done}`:MOT_T.includes(p.type)||p.type==="cfan"?((p.st.w||0)*50|0):p.type==="cont3"||p.type==="relay"||p.type==="cont"?!!(p.st.in):p.type==="pmon"?p.st.on:p.type==="tstat"?JSON.stringify([p.st.y,p.st.wait]):"").join();still=k===was?still+.25:0;was=k;if(C.msgs.some(m=>m[1]==="bad"))break}return C};
 const words=(name,C)=>C.msgs.forEach(([s,k])=>{if(!k||C.ofType("pmon").some(p=>s.startsWith(p.label+":")))return;const p=C.parts.find(q=>q.st.trip&&(q.type==="panel3"||q.type==="ol3"))||C.parts.find(q=>L123.some(n=>q.st["b"+n]))||C.parts.find(q=>q.st.burnt),o=p&&B.byId(p.id);if(k==="bad"){trip=true;if(!out.some(q=>q[1].endsWith(s)))add("bad",`${name}: ${s}`,o)}else if(!/overload|protector/i.test(s)&&!out.some(q=>q[1].endsWith(s)))add("warn",`${name}: ${s}`,o)});

 if(manual){const C=fresh();ask(C,false);C.way="idle";C.changed();settle(C,9);words("With nothing calling",C);const l=C.parts.filter(p=>run(C,p));if(l.length&&loads.some(p=>kind(info.get(p.id).any,"cont3","cont").length))add("warn",`${and(l.map(p=>`<b>${pName(p)}</b>`))}: ${l.length>1?"they run":"it runs"} although nothing calls. Something goes around the switch that should control ${l.length>1?"them":"it"}.`,B.byId(l[0].id));await breathe()}
 const ways=[];(hoas.length?["auto","hand"]:[""]).forEach(h=>(tst.length?[["On a call for cooling",{mode:"cool",sp:60}],["With the fan switch on",{fan:"on"}],...(tst.some(p=>B.isWired(p,"W"))?[["On a call for heat",{mode:"heat",sp:90}]]:[])]:[["",{}]]).forEach(([tn,t])=>(btn.length?btn:[null]).forEach(b=>{
  const n=[h?`In ${h==="hand"?"Hand":"Auto"}`:"",tn,b?`after ${b[2]}${many?` on ${pName(b[0])}`:""}`:""].filter(Boolean).join(", ")||(manual?"With everything switched on":"With the power on");ways.push({n:n[0].toUpperCase()+n.slice(1),h,t,b})})));
 const start=(w,C)=>{ask(C,true,w.h||"auto",w.t);C.way=w.n;C.changed()},push=(C,b,on)=>{const p=C.byId(b[0].id);p.st.in=on?b[1]:false;C.changed()};
 const ends=[];for(const w of ways.slice(0,8)){const C=fresh();start(w,C);if(w.b){settle(C,6);push(C,w.b,true);for(let t=0;t<.75;t+=.25){C.tick(.25);watch(C)}w.held=shut(C).length;push(C,w.b,false)}settle(C,50);words(w.n,C);w.C=C;const now=runs(C);if(w.b&&w.held&&!shut(C).length&&!C.msgs.some(m=>m[1]==="bad"))w.drop=true;if(now.length||shut(C).length)ends.push(w);
  /* what the motors make of it */
  C.parts.forEach(p=>{if(!MOT_T.includes(p.type))return;const e=C.el(p,"m"),o=B.byId(p.id),v=e.Vp.map(cx.abs),i=e.Ip.map((q,k)=>cx.abs(q)/e.P[k].s),r=v.map(x=>x/e.M.v),mx=Math.max(...r),im=Math.max(...i);if(mx<.08)return;
   const g=good.get(p.id)||{r:0};if(mx>g.r)good.set(p.id,{r:mx,v:Math.max(...v),w:w.n,rate:e.M.v});
   if(p.st.hum)hums.set(p.id,[w.n,r]);else if(Math.abs(p.st.w)>.45){if(!turn.has(p.id))turn.set(p.id,new Map());turn.get(p.id).set(w.n,Math.sign(p.st.w*(p.st.ar||1)));
    if(p.type==="cpw"&&Math.max(...i.slice(3))<im*.05)add("bad",N(o)+"it runs on half of its winding. About a second after the start the other contactor has to bring in 7, 8 and 9.",o);
    else if(Math.min(...i)<im*.7&&im>e.M.a*.2)add("bad",N(o)+`it runs, but one of its windings carries ${amp(Math.min(...i)*Math.min(...e.P.map(q=>q.s)))} and another one ${amp(im*Math.min(...e.P.map(q=>q.s)))}. ${p.type==="cpw"?"7 belongs on the leg of 1, 8 on the leg of 2, and 9 on the leg of 3.":"One of its leads has no power or sits on the wrong terminal."}`,o);
    else if(mx>.8){/* what goes through its relay, next to its nameplate */
     let S=[0,0];e.P.forEach((q,k)=>{S=cx.add(S,cx.mul(e.Vp[k],[e.Ip[k][0],-e.Ip[k][1]]))});const line=cx.abs(S)/(Math.sqrt(3)*volt),fla=plate(p,B),l=kind(info.get(p.id).any,"ol3");
     l.forEach(q=>{const c=C.byId(q.id),x=Math.max(...L123.map(n=>C.iOf(c,"h"+n)||0));if(x<line*.2)return;const sh=x/line,near=[1,.577,.5].find(a=>Math.abs(sh-a)<.07);if(!near)return;const want=fla*near,why=near===1?`The nameplate of ${pName(o)} says ${amp(want)}`:near===.577?`The nameplate of ${pName(o)} says ${amp(fla)}, but in delta only 58 % of that goes through the relay: ${amp(want)}`:`${pName(o)} takes up to ${amp(fla)}, and half of that goes through this relay: ${amp(want)}`;
      if(q.st.dial>want*1.16)add("bad",N(q)+`its dial says ${q.st.dial} A. ${why}. Set like this it can't protect the motor.`,q);else if(q.st.dial<want*.92)add("warn",N(q)+`its dial says ${q.st.dial} A. ${why}. Set like this it trips although nothing is wrong.`,q);else good.set(q.id,true)})}}});
  await breathe()}
 if(ways.length&&ways.every(w=>w.b&&w.drop))add("warn",`${ways[0].b[2]==="START"?"It runs only as long as you press START":"It runs only as long as you press a button"}. To make it stay on, put contact 13-14 of the contactor beside the button.`,ways[0].b[0]);
 hums.forEach(([n,r],id)=>{const p=B.byId(id),k=r.filter(x=>x<.3).length;add("bad",N(p)+`${n[0].toLowerCase()+n.slice(1)} it hums and doesn't turn. ${k?"A leg is missing: at least one of its windings gets hardly any volts.":Math.min(...r)<Math.max(...r)*.85?"Its windings don't get the same volts: a lead is on the wrong terminal.":"Two of its leads are on the wrong terminals, so its windings pull against each other."}`,p);trip=true});
 /* a motor of three leads goes by its nameplate, the others by what each winding gets */
 peak.forEach((k,id)=>{const p=B.byId(id),g=good.get(id),v=x=>`${Math.round(x)} V`,nm=p.type==="m3"?`it is made for ${p.st.v} V and gets ${volt} V`:"";
  if(k.r>1.17)add("bad",N(p)+(nm?`${nm}.`:`${p.type==="m9"?"it is connected for the low voltage, 230 V, and":"each of its windings"} gets ${p.type==="m9"?volt+" V":`${v(k.v)}, and they are made for ${v(k.rate)}`}.`)+" It takes far too many amps and burns out.",p);
  else if(g&&g.r<.8&&!hums.has(id))add("bad",N(p)+(nm?`${nm}. It has little torque, takes too many amps under load and gets hot.`:p.type==="m6"?`it ends up in wye. Each of its windings gets ${v(g.v)}, and they are made for ${v(g.rate)}. With its full load on, it takes too many amps like this.`:`it is connected for the high voltage, 460 V, and gets ${volt} V. It has little torque, takes too many amps under load and gets hot.`),p);
  /* it had power for a while, and none in the end */
  else if(!g&&k.r>.3&&!trip){if(chat||ways.every(w=>w.b&&w.drop)){lost.add(id);return}const f=info.get(id).f,by=t=>f.has(t)?kind(f.get(t),"cont3").map(q=>q.id):[],w1=new Set(["T1","T2","T3"].flatMap(by)),x=ways.some(w=>w.C&&["T4","T5","T6"].some(t=>by(t).some(q=>!w1.has(q)&&shut(w.C).includes(q))));lost.add(id);
   add("bad",N(p)+(p.type==="m6"&&x?"it starts in wye, but in delta both ends of each winding sit on the same leg, so it gets nothing. In delta T6 goes with T1, T4 with T2, and T5 with T3.":p.type==="m6"?"it starts in wye and then loses its power. The contactor for delta doesn't pull in, or its power circuit is open.":"it starts and then loses its power."),p)}});
 loads.forEach(p=>{if(MOT_T.includes(p.type)?!good.has(p.id):!ways.some(w=>w.C&&w.C.byId(p.id).st.q>.3))if(!trip&&!lost.has(p.id)){const l=kind(info.get(p.id).any,"cont3","cont"),no=l.filter(q=>!pulled.has(q.id));
   add("bad",N(p)+`it got no power in any test. ${!info.get(p.id).f.size?"None of its wires leads back to the panel.":no.length?`${and(no.map(q=>`<b>${pName(q)}</b>`))} never pulled in.`:"Its contactor pulls in, but one of the wires is missing."}`,p,null,2)}});
 turn.forEach((m,id)=>{const p=B.byId(id),d=[...m.values()],f=[...m].filter(q=>/FORWARD/.test(q[0])).map(q=>q[1]),r=[...m].filter(q=>/REVERSE/.test(q[0])).map(q=>q[1]);if(f.length&&r.length){if(f[0]===r[0])add("bad",N(p)+"FORWARD and REVERSE turn it the same way. One of the two contactors has to swap two of the three legs.",p);else if(f[0]<0)add("warn",N(p)+"FORWARD turns it against its arrow and REVERSE with it. Swap any two of its three leads.",p);else good.set("dir"+id,p)}
  else if(p.type!=="cpw"&&d.length&&d.every(x=>x<0))add("bad",N(p)+(p.type==="sc3"?"it turns the wrong way round. A scroll doesn't pump like that, and it wears out fast. Swap any two of its three leads.":"it turns against its arrow. Swap any two of its leads"+(p.type==="m3"?".":" on the side of the panel.")),p);else good.set("dir"+id,p)});

 /* ---------- from there: STOP, overload relays, safety switches ---------- */
 const stops=[...all("stop").map(p=>[p,true]),...all("sta2").filter(p=>B.isWired(p,"1")&&B.isWired(p,"2")).map(p=>[p,"stop"]),...all("sta3").filter(p=>B.isWired(p,"S1")&&B.isWired(p,"S2")).map(p=>[p,"stop"])],heldBy=w=>shut(w.C),feeds=id=>loads.filter(p=>[...info.get(p.id).any].some(q=>q.id===id));let stopOk=0,olOk=0,safeOk=0;
 if(btn.length&&!stops.length&&!trip)add("warn","There is a START button but no STOP.",btn[0][0]);
 if(!trip)for(const w of ends){const was=heldBy(w).filter(id=>feeds(id).length),ran=runs(w.C);if(!was.length)continue;
  for(const [p,k] of stops){if(around.has(p.id+(p.type==="sta3"?"S1":"1")))continue;const C=w.C.clone(),q=C.byId(p.id);q.st.in=k;C.changed();C.run(1.2);const left=heldBy({C}).filter(id=>was.includes(id));if(left.length){add("bad",N(p)+`STOP doesn't stop ${and(left.flatMap(id=>feeds(id)).filter((x,i,a)=>a.indexOf(x)===i).map(x=>`<b>${pName(x)}</b>`))}. The holding contact must not go around it, and it belongs in front of everything else.`,p);continue}
   q.st.in=false;C.changed();C.run(3);if(w.b&&heldBy({C}).some(id=>was.includes(id)))add("bad",N(p)+"it starts again by itself when you let go of STOP.",p);else stopOk++}
  for(const p of all("ol3")){const mine=loads.filter(x=>info.get(x.id).any.has(p)&&ran.includes(x.id));if(!mine.length)continue;const nc=B.isWired(p,"95")&&B.isWired(p,"96");if(!nc){add("bad",N(p)+`${B.isWired(p,"97")||B.isWired(p,"98")?"97-98 only closes when it trips, that is for a light. ":""}${B.isWired(p,"97")||B.isWired(p,"98")?"Its":"its"} contact 95-96 isn't in any circuit, so when it trips, the motor runs on. It belongs in the circuit of the coil.`,p);continue}if(around.has(p.id+"95"))continue;
   const C=w.C.clone();C.byId(p.id).st.trip=true;C.byId(p.id).st.h=3;C.changed();C.run(2);lights(C);const on=heldBy({C}),l=mine.filter(x=>[...info.get(x.id).any].some(q=>q.type==="cont3"&&on.includes(q.id)&&was.includes(q.id)));if(l.length)add("bad",N(p)+`when it trips, ${and(l.map(x=>`<b>${pName(x)}</b>`))} ${l.length>1?"run":"runs"} on. Its contact 95-96 belongs in the circuit of the coil.`,p);else olOk++}
  /* a switch has to stop what it protects: pressures a compressor, air and heat a heater, frost and smoke a fan. If that isn't on the board, anything */
  for(const p of B.parts.filter(p=>SAFE_T.includes(p.type)&&(/^(heat3|pmon)$/.test(p.type)?B.isWired(p,"1")&&B.isWired(p,"2"):W(p))&&!around.has(p.id+"1"))){const own=x=>/^(hps|lps|lpc)$/.test(p.type)?["sc3","cpw"].includes(x.type):p.type==="heat3"?x===p:p.type==="afs"?x.type==="heat3":/^(fstat|smk)$/.test(p.type)?x.st.dr==="fan":p.type==="vib"?x.st.dr==="tower":false,there=loads.filter(own),mine=(there.length?there:loads).filter(x=>ran.includes(x.id));if(!mine.length)continue;
   const C=w.C.clone();C.byId(p.id).st.fail=true;C.changed();C.run(2);lights(C);const on=heldBy({C}),l=mine.filter(x=>[...info.get(x.id).any].some(q=>on.includes(q.id)&&was.includes(q.id))),s=safe.get(p.id)||{yes:0,no:[]};if(there.length?!l.length:l.length<mine.length)s.yes++;else s.no.push([w,l,was.some(id=>!on.includes(id))]);safe.set(p.id,s)}
  await breathe()}
 safe.forEach((s,id)=>{const p=B.byId(id);if(!s.no.length)return;const [w,l,some]=s.no[0],who=`${and(l.map(x=>`<b>${pName(x)}</b>`))} ${l.length>1?"run":"runs"} on`,n=w.n[0].toLowerCase()+w.n.slice(1);
  if(!s.yes)add("bad",N(p)+(some?`when it opens, ${who}. It belongs in front of every coil that ${l.length>1?"they need":"it needs"}.`:"when it opens, nothing stops. It belongs in the circuit of the coil that it should drop out."),p);
  else add("bad",N(p)+`${n}, ${who} when it opens. ${w.h==="hand"?"Put it in front of the switch, so that it counts in Hand as well as in Auto.":"It has to count however the motor was started."}`,p)});

 /* ---------- a heater has to know whether air moves, a compressor wants a high pressure switch ---------- */
 for(const h of loads.filter(p=>p.type==="heat3")){const w=ends.find(w=>w.C.byId(h.id).st.q>.3);if(!w||trip)continue;const mine=kind(info.get(h.id).any,"cont3").map(q=>q.id),fans=loads.filter(x=>x.st.dr==="fan"&&runs(w.C).includes(x.id));
  /* somebody else's fan stops, or the starter of the fan on this board drops out */
  const C=w.C.clone();if(fans.length)fans.forEach(x=>kind(info.get(x.id).any,"cont3").forEach(q=>{C.byId(q.id).st.coil="open"}));else C.parts.forEach(p=>{if(p.type==="afs")p.st.fail=true});C.changed();C.run(2);
  if(mine.length&&heldBy({C}).some(id=>mine.includes(id)))add("warn",N(h)+"it doesn't ask whether air moves. When the fan stops, only its limit is left to keep the duct from burning. Put an airflow switch in the circuit of its contactor's coil.",h)}
 loads.filter(p=>["sc3","cpw"].includes(p.type)).forEach(p=>{if(!all("hps").some(W))add("warn",N(p)+"there is no high pressure switch in its control circuit. When the condenser fan fails, only its own protector is left to stop it.",p)});

 /* ---------- one contactor welded, the other one called: does anything keep them apart? ---------- */
 const apart=[];if(!trip)for(const [a,b,m] of clash){let bar=false,bang=false;for(const [x,y] of [[a,b],[b,a]])for(const w of ways.slice(0,8)){if(!(pulled.get(y.id)||new Set()).has(w.n)||bang)continue;const C=fresh();C.byId(x.id).st.weld=true;start(w,C);let on=0;const q=C.byId(y.id);if(w.b){C.run(1);push(C,w.b,true)}for(let t=0;t<24&&!bang;t+=.25){if(w.b&&t===3)push(C,w.b,false);C.tick(.25);if(shut3(q)||C.msgs.some(z=>z[1]==="bad"))bang=true;else if(C.v(q,"A1","A2")>q.st.v*.7)on+=.25}if(on>1)bar=true}
  const na=pName(a),nb=pName(b);if(bang)add("bad",`<b>${na}</b> and <b>${nb}</b>: nothing keeps them apart. When one of them hangs and the other one pulls in, L${m[0]} and L${m[1]} meet. Lead the coil of each through 21-22 of the other one.`,a);
  else if(bar)add("warn",`<b>${na}</b> and <b>${nb}</b>: only the mechanical interlock keeps them apart. The coil that is held out buzzes until it burns. Lead the coil of each through 21-22 of the other one as well.`,a);else apart.push([na,nb]);await breathe()}

 all("pmon").forEach(p=>{if(L123.some(n=>!B.isWired(p,"L"+n))||!B.isWired(p,"1")||!B.isWired(p,"2")||ways.some(w=>w.C&&w.C.byId(p.id).st.on))return;const f=ways.map(w=>w.C&&w.C.byId(p.id).st).find(s=>s&&s.live),k=f&&f.f;
  add("bad",N(p)+(!f?"its three legs get no power, so its contact stays open.":p.st.nv!==volt?`it is set for ${p.st.nv} V and gets ${volt} V, so its contact stays open.`:k==="reverse"?"its three legs come in the wrong order, so its contact stays open. Swap any two of them.":`its contact stays open: ${PMF[k]||"it never saw three good legs"}.`),p)});

 /* ---------- did the transformer give its 120 V, and did every coil and light get what it is made for ---------- */
 let xr=1;const dead=all("cpt").filter(p=>{const v=xfV.get(p.id);if(v===undefined||!wired(p).length||v>102&&v<138)return false;if(v>3)xr=v/120;
  const h=volt===480,[h1,h2,h3,h4]=["H1","H2","H3","H4"].map(t=>at(p,t)),n=new Set([h1,h2,h3,h4].map(x=>from.get(x)).filter(Boolean)).size,two=(a,b)=>from.has(a)&&from.has(b)&&from.get(a)!==from.get(b),
   fits=h?h2===h3&&two(h1,h4)||h1===h4&&two(h2,h3):h1===h3&&h2===h4&&two(h1,h2)||two(h1,h2)&&![h1,h2].includes(h3)&&![h1,h2].includes(h4)||two(h3,h4)&&![h3,h4].includes(h1)&&![h3,h4].includes(h2);
  if(!fits)add("bad",N(p)+(n<2?`it gives nothing, because ${n?"only one of the legs gets":"none of the legs gets"} to it. It needs two, each one through a fuse.`:`${v<3?"it gives nothing":`it gives ${Math.round(v)} V in place of 120 V`}. On ${volt} V, ${h?"the two legs go to H1 and H4, and a link joins H2 and H3":"one leg goes to H1 and H3, and the other one to H2 and H4"}.`),p);return v<3});
 /* why a coil or a light gets too few volts */
 const lowWhy=(p,v,m)=>v>100&&v<140&&m>140?"That is what the control transformer gives.":v>18&&v<32?"That is the 24 V of the thermostat circuit.":"Something else is in series with it, or it is on the wrong wires.";
 const fine=[];B.parts.forEach(p=>{const w=wired(p),g=got.get(p.id),v=x=>`${Math.round(x)} V`;if(!w.length){add("warn",N(p)+"it has no wires yet.",p);return}
  if(amp0.has(p.id))add("bad",N(p)+`${amp(amp0.get(p.id))} go through it. That is too much for its contact. Let it switch the coil of a contactor.`,p);
  if(!g)return;const r=g.v/g.m,e2=g.t.filter(t=>B.isWired(p,t));if(/^(xfmr|xfmr1)$/.test(p.type)&&r>.8&&r<1.2||xr!==1&&r/xr>.78&&r/xr<1.2||g.v<3&&e2.length>1&&dead.length&&g.m===120)return;
  if(r>1.2)add("bad",N(p)+`it gets ${v(g.v)}, but it is made for ${g.m} V.${volt===240&&g.v>195&&g.v<218?" That is the high leg, L2. Only L1 and L3 have 120 V to N.":""}`,p);
  else if(g.v<3){if(trip&&e2.length===2)return;if(e2.length<2)add("bad",N(p)+`${e2.length?`only its ${tName(p,e2[0])} has a wire`:`nothing is on ${g.t.map(t=>tName(p,t)).join(" and ")}`}. Current needs a way in and a way back.`,p);
   else add("bad",N(p)+"it got no voltage in any test. Its circuit is open somewhere, on the way in or on the way back.",p,null,1)}
  else if(r<.78)add("bad",N(p)+`it gets ${v(g.v)} at most, but it is made for ${g.m} V. ${lowWhy(p,g.v,g.m)}`,p);else fine.push(p)});

 /* ---------- what is right ---------- */
 if(fine.length)add("ok",`${and(fine.map(p=>`<b>${pName(p)}</b>`))}: the right voltage in the test.`);
 const ms=[...good.keys()].filter(id=>String(id).startsWith("dir")).map(id=>good.get(id));if(ms.length&&!trip)add("ok",`${and(ms.map(p=>`<b>${pName(p)}</b>`))}: ${ms.length>1?"they turn the way their arrows point":"it turns the way its arrow points"}, with the right volts on every winding.`);
 if(stopOk&&!out.some(q=>/STOP/.test(q[1])))add("ok","STOP stops everything, and nothing starts again by itself.");
 if(olOk&&!out.some(q=>/95-96|its dial/.test(q[1])))add("ok",`${all("ol3").length>1?"Every overload relay stops its motor, and its dial fits":"The overload relay stops the motor, and its dial fits"} the nameplate.`);
 apart.forEach(([a,b])=>add("ok",`<b>${a}</b> and <b>${b}</b> can't come in together, even when one of them hangs.`));
 if(safe.size&&[...safe.values()].every(s=>!s.no.length))add("ok",`${safe.size>1?"Every safety switch stops":"The safety switch stops"} something when it opens${hoas.length?", in Hand as well as in Auto":""}.`);
 return tphRank(out)}
const tphRank=l=>{const r={bad:0,warn:1,ok:2};return l.sort((a,b)=>r[a[0]]-r[b[0]]||(a[4]||0)-(b[4]||0))};

/* the machine around a board of your own follows from what is on it. No fan motor on the board: somebody else's fan moves the air */
const OWNENV={rtu:{kind:"rtu",Tout:95,room:77,cfm:1600},cooler:{kind:"cooler",Tout:90,box:36,ps:67,pd:195},tower:{kind:"tower",Tout:92,wet:76,water:86}};
const ownFan=B=>B.parts.some(p=>/^m[369]$/.test(p.type)&&p.st.dr==="fan");
function tphWorld(B){B.world=mach3;const h=t=>B.parts.some(p=>p.type===t),k=h("sc3")?"rtu":h("cpw")?"cooler":B.parts.some(p=>p.st.dr==="tower")?"tower":"";
 if(!B.env||k&&B.env.kind!==k)B.env=envT(OWNENV[k]||{});if(!k)delete B.env.kind;if(!ownFan(B)&&B.env.air<.05)B.env.air=1;return B}
