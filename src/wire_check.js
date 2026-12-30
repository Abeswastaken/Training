/* ============ WIRING BOARD: a board of your own ============
 boardCheck(B)  [[kind, text, part id, wire id], …]  kind: "bad" it can't work or isn't safe, "warn" it may work but look at it, "ok" right as it is
                It looks at the wires first, then lets a copy of the board run: with nothing calling, with every call, in defrost, and with each safety switch open
 boardRead(d)   a saved board: this page's, the short kind out of a link, or one from the page before this one. null: there is no board in it.
                board.note says what could not be taken over
 boardSlim(B)   a board as short text, for a link */

/* the terminals a part gets its power at, and the volts it is made for */
const FEED={cont:[["A1","A2"]],relay:[["A","B"]],seq:[["H1","H2"]],comp:[["C","R"]],cfan:[["BK","WH"]],blower:[["BK","WH"],["BU","WH"],["RD","WH"]],strip:[["1","2"]],inducer:[["1","2"]],hsi:[["1","2"]],gasv:[["1","2"]],sol:[["1","2"]],rv:[["1","2"]],
 efan:[["1","2"]],dheat:[["1","2"]],pump:[["1","2"]],zv:[["Y1","Y2"]],lamp:[["1","2"]],clock:[["1","N"]],dfb:[["R","C"]],ifc:[["L1","N"]],aqua:[["L1","L2"]],xfmr:[["240","COM"],["208","COM"]],xfmr1:[["H","N"]]};
const madeFor=(p,t)=>/^(relay|seq|gasv|rv|zv|dfb|dmp)$/.test(p.type)?24:/^(inducer|hsi|pump|ifc|aqua|xfmr1)$/.test(p.type)?120:p.type==="xfmr"?(t==="208"?208:240):p.st.v||240;
/* switches: the two sides of every contact, and the amps such a contact is good for. No maker's rating, but far above what a coil takes */
const POLES={toggle:[[["1","2"]],16],start:[[["3","4"]],10],stop:[[["1","2"]],10],boxstat:[[["1","2"]],16],lpc:[[["1","2"]],16],hps:[[["1","2"]],6],lps:[[["1","2"]],6],float:[[["1","2"]],6],limit:[[["1","2"]],6],roll:[[["1","2"]],6],psw:[[["1","2"]],6],dft:[[["1","2"]],6],door:[[["1","2"]],16],relay:[[["1","3"],["1","2"],["4","6"],["4","5"]],12]};
const SAFE=["hps","lps","float","limit","roll","psw"],MOVERS=["comp","cfan","blower","strip","dheat","pump","inducer","gasv"];

function boardCheck(B){
 const out=[],said=new Set(),N=p=>`<b>${pName(p)}</b>: `,add=(k,s,p,w)=>{if(said.has(s))return;said.add(s);out.push([k,s,p&&p.id,w&&w.id])};
 if(!B.parts.length)return [["warn","There is nothing on the board yet."]];
 if(!B.wires.length)return [["warn","No wire joins anything yet."]];
 const net=B.nets(),at=(p,t)=>net.net.get(tkey(p.id,t)),all=t=>B.ofType(t),wired=p=>termsOf(p).filter(q=>B.isWired(p,q[0])).map(q=>q[0]),panels=B.parts.filter(p=>/^panel/.test(p.type)),xf=[...all("xfmr"),...all("xfmr1")];

 /* ---------- what is joined by wire alone ---------- */
 const hot=new Map(),neutral=new Set();
 panels.forEach(p=>{Object.entries({panel:{L1:0,L2:1},panel2:{L1:0,L2:1,L3:0,L4:1},panel1:{H:0}}[p.type]).forEach(([t,leg])=>{const n=at(p,t),o=hot.get(n);
   if(!o)hot.set(n,{leg,p,t});else if(o.leg!==leg)add("bad","L1 and L2 are joined by wire alone. That is a dead short: the breaker trips the moment you switch it on.",p);else add("warn",N(p)+"two breakers feed the same wires. With one of them off, they are still live.",p)})});
 panels.forEach(p=>{const n=at(p,"N"),g=at(p,"G");neutral.add(n);
  if(hot.has(n))add("bad",N(p)+"a hot leg and N are joined by wire alone. That is a dead short.",p);if(hot.has(g))add("bad",N(p)+"a hot leg goes straight to G, the ground. That is a dead short.",p);
  if(n===g)add("bad",N(p)+"N and G are joined on your board. They may only meet in the main panel. Here, the bare metal carries part of the current that comes back.",p)});
 const com=new Set();xf.forEach(p=>{const r=at(p,"R"),c=at(p,"C");com.add(c);
  if(r===c)add("bad",N(p)+"R and C are joined by wire alone. That shorts its 24 V side.",p);
  if(hot.has(r)||hot.has(c))add("bad",N(p)+"line voltage is joined to its 24 V side.",p);
  else if(neutral.has(r)||neutral.has(c))add("bad",N(p)+"its 24 V side is joined to N. If that neutral ever opens, line voltage ends up on the thermostat wires.",p);
  if(B.isWired(p,"R")&&net.members[r].some(k=>{const q=B.byId(k.split(":")[0]),t=k.split(":")[1];return q&&q!==p&&!["fuse","tb","nut"].includes(q.type)&&!(q.type==="ifc"&&t==="S1")}))add("warn",N(p)+"there is no fuse on its 24 V side. A short in the thermostat cable then burns the transformer out. A 3 A fuse right behind R prevents that.",p)});
 all("ifc").forEach(p=>{if(["S2","C","MC"].some(t=>com.has(at(p,t))))["S2","C","MC"].forEach(t=>com.add(at(p,t)))});
 B.wires.forEach(w=>{if(w.off)add("warn",`One end of the ${WCOL[w.c][0]} wire at ${pName(B.byId(w.a.p))} hangs loose.`,null,w)});

 /* ---------- switches on the wrong side ---------- */
 B.parts.forEach(p=>{if(!POLES[p.type])return;if(p.type!=="relay"&&wired(p).length===1)add("warn",N(p)+`only its ${tName(p,wired(p)[0])} has a wire, so it can't switch anything.`,p);for(const [a,b] of POLES[p.type][0]){if(!B.isWired(p,a)||!B.isWired(p,b))continue;const x=at(p,a),y=at(p,b);
   if(x===y){add("warn",N(p)+"a wire goes around it, so it can't switch anything.",p);break}
   if(neutral.has(x)||neutral.has(y)){add("bad",N(p)+"it switches the neutral. What hangs behind it stops, but stays live. Put it in the hot wire.",p);break}
   if(com.has(x)||com.has(y)){add("warn",N(p)+"it sits on the C side. It works, but a wire that rubs through to ground then goes around it. Switches belong on the R side.",p);break}}});

 /* ---------- parts that ought to be there ---------- */
 const comps=all("comp").filter(p=>wired(p).length);
 if(!panels.length)add("warn","There is no panel on the board, so nothing gets any power.");
 if(comps.length&&panels.length){if(!all("disc").length&&!all("fdisc").length)add("warn","There is no disconnect. The code wants one within sight of a unit with a compressor.",comps[0]);if(!all("hps").length)add("warn","There is no high pressure switch. When the condenser fan fails, only the compressor's own overload is left to stop it.",comps[0])}
 const broken=B.parts.filter(p=>everyF(p).some(f=>isF(p,f)));if(broken.length)add("warn",`You broke ${broken.map(p=>`<b>${pName(p)}</b>`).join(", ")} on purpose. This check looks at the wiring as if everything were new.`,broken[0]);

 /* ---------- a copy of the board, with new parts, runs ---------- */
 const has=t=>B.parts.some(p=>p.type===t),ts=has("tstat")||has("tstathp"),man=has("toggle")||has("start")||has("boxstat")||has("lpc"),box=!ts&&["boxstat","efan","dheat","lpc","clock"].some(has);
 const calls=C=>{C.parts.forEach(p=>{if(p.type==="toggle"||p.type==="door")p.st.in=true});if(box)C.env.box=Math.max(41,...C.ofType("boxstat").map(p=>p.st.sp+p.st.dif+3));const st=C.ofType("start");if(st.length){C.after(1,()=>{st.forEach(p=>{p.st.in=true});C.changed()});C.after(1.8,()=>{st.forEach(p=>{p.st.in=false});C.changed()})}},tset=(C,o)=>C.parts.forEach(p=>{if(/^tstat/.test(p.type))Object.assign(p.st,{mode:"off",fan:"auto"},o)});
 const list=[["With nothing calling",12,C=>{tset(C,{});if(box){C.env.box=Math.min(30,...C.ofType("boxstat").map(p=>p.st.sp-5));C.env.ps=C.env.pd=2}if(!ts&&!has("boxstat")&&!has("start"))C.parts.forEach(p=>{if(p.type==="toggle")p.st.in=false})}]];
 if(ts)list.push(["On a call for cooling",45,C=>{calls(C);tset(C,{mode:"cool",sp:60})}],["On a call for heat",has("ifc")?110:45,C=>{calls(C);tset(C,{mode:"heat",sp:85});C.env.Tout=35;C.env.room=66}],["With the fan switch on",10,C=>{calls(C);tset(C,{fan:"on"})}]);
 else list.push([man?"With everything switched on":"With the power on",45,calls]);
 if(has("clock")||has("dfb"))list.push(["In defrost",25,C=>{calls(C);tset(C,{mode:"heat",sp:85});Object.assign(C.env,{Tout:35,room:66,frost:.8,coil:15});C.after(12,()=>{C.ofType("clock").forEach(p=>T.clock.go(p,null,C));C.ofType("dfb").forEach(p=>{if(!p.st.d)T.dfb.do[0][1](p,C)});C.changed()})}]);
 if(box&&has("lpc")&&comps.length)list.push(["When it starts again after a pump-down",25,C=>{calls(C);C.env.pd=190;C.env.ps=24}]);
 const got=new Map(),on=p=>MOVERS.includes(p.type)||p.type==="efan"?Math.abs(p.st.w||0)>.45||!!p.st.on:/^(cont|relay)$/.test(p.type)?!!p.st.in:/^(sol|rv)$/.test(p.type)?!!p.st.on:p.type==="lamp"?p.st.l>.5:false,runs=C=>C.parts.filter(on).map(p=>p.id),ends=[],burnt=new Set(),worked=new Set();let trip=false;
 list.forEach(([name,secs,set],k)=>{const C=mkBoard();C.load(B.dump());C.world=machine;C.env=newEnv(box?{kind:"box",Tout:90,box:41,ps:100,pd:120,coil:30,min:480}:{min:480});if(C.parts.some(p=>p.st.zone!=null))C.env.zones=[66,66];
  C.wires.forEach(w=>{delete w.open;delete w.bad;delete w.sh;delete w.gr});C.parts.forEach(p=>{p.st=freshSt(p)});set(C);C.changed();const dry=new Map();
  for(let t=0;t<secs;t+=.25){C.tick(.25);
   C.parts.forEach(p=>{const F=FEED[p.type];if(F){const g=got.get(p.id)||{v:0,m:1,i:0,t:F[0]};F.forEach(q=>{if(F.length>1&&!B.isWired(p,q[0]))return;const v=C.v(p,q[0],q[1]),m=madeFor(p,q[0]);if(v/m>g.v/g.m)Object.assign(g,{v,m,t:q})});got.set(p.id,g);if(on(p)&&t>5)worked.add(p.id)}
    if(POLES[p.type]){const i=Math.max(0,...C.els.filter(e=>e.p===p&&e.t==="sw").map(e=>cx.abs(e.I)));/* a motor may take a lot for a moment when it starts */if(i>POLES[p.type][1]){const n=(dry.get("i"+p.id)||0)+1;dry.set("i"+p.id,n);if(n>12)got.set("i"+p.id,i)}else dry.delete("i"+p.id)}
    if(/^tstat/.test(p.type)){const w=wired(p);for(const a of w)for(const b of w){const v=C.v(p,a,b);if(v>40)got.set("v"+p.id,Math.max(v,got.get("v"+p.id)||0))}if(t>4&&B.isWired(p,"R")&&!p.st.dis)got.set("d"+p.id,1)}
    if(p.type==="strip"&&p.st.on&&!turning(C,"blower")){const s=(dry.get(p.id)||0)+.25;dry.set(p.id,s);if(s>25)add("bad",N(p)+"it heats while no blower moves air over it.",p)}})}
  C.parts.forEach(p=>{const o=B.byId(p.id);if(p.st.burnt||p.st.burst)burnt.add(p.id);if((p.type==="cont"||p.type==="relay")&&(p.st.nf||0)>14)add("bad",N(o)+`${name.toLowerCase()} it chatters: it pulls in, lets go, and pulls in again. Its own contact takes the power from its coil.`,o)});
  C.msgs.forEach(([s,kind])=>{const p=C.parts.find(q=>q.st.trip||q.st.trip2)||C.parts.find(q=>q.st.blown||q.st.b1||q.st.b2)||C.parts.find(q=>q.st.burnt||q.st.burst),o=p&&B.byId(p.id);
   if(kind==="bad"){trip=true;if(![...said].some(x=>x.endsWith(s)))add("bad",`${name}: ${s}`,o)}
   else if(/overload opened/.test(s)){const c=/^The compressor/.test(s);if(!/pump-down/.test(name))trip=true;if(![...said].some(x=>x.includes(s)))if(/pump-down/.test(name)&&c)add("bad",N(comps[0])+"it can't start again after a pump-down. The high side still has its pressure then, and a piston compressor needs a start capacitor with a potential relay to push against it. A scroll starts without.",comps[0]);else add("bad",`${name}: ${s}${c?" C needs one leg, R the other one, and S the same leg as R, but through the capacitor.":" Look at its start winding and the capacitor."}`,c?comps[0]:null)}
   else if(kind==="warn"&&![...said].some(x=>x.endsWith(s)))add("warn",`${name}: ${s}`)});
  if(!k){const l=C.parts.filter(p=>MOVERS.includes(p.type)&&on(p));if(l.length&&(ts||man))add("warn",`${l.map(p=>`<b>${pName(p)}</b>`).join(", ")}: ${l.length>1?"they run":"it runs"} although nothing calls. Something goes around the switch that should control ${l.length>1?"them":"it"}.`,B.byId(l[0].id))}
  else ends.push(C)});

 /* every safety switch, opened while things run: something has to stop */
 if(!trip)B.parts.filter(p=>SAFE.includes(p.type)&&wired(p).length===2).forEach(p=>{let stops=false,cr=false;ends.forEach(E=>{const was=runs(E);if(!was.length)return;const D=E.clone(),q=D.byId(p.id);q.st.fail=true;D.changed();D.run(5);const now=new Set(runs(D));if(was.some(i=>!now.has(i)))stops=true;if(p.type==="hps"&&D.ofType("comp").some(c=>now.has(c.id)))cr=true});
  if(cr)add("bad",N(p)+"the compressor runs on when it opens. It belongs in the circuit of the contactor's coil.",p);else if(!stops&&ends.some(E=>runs(E).length))add("warn",N(p)+"when it opens, nothing stops. Put it in the circuit of the coil that it should drop out.",p)});

 /* ---------- did every part get what it is made for ---------- */
 const good=[];B.parts.forEach(p=>{const w=wired(p),g=got.get(p.id),v=x=>`${Math.round(x)} V`;
  if(!w.length){if(p.type!=="burner")add("warn",N(p)+"it has no wires yet.",p);return}
  if(got.has("v"+p.id))add("bad",N(p)+`${v(got.get("v"+p.id))} between its terminals. It is made for 24 V.`,p);
  if(got.has("d"+p.id))add("warn",N(p)+"its display stays blank. It has no batteries, so it needs C as well as R.",p);
  if(got.has("i"+p.id))add("bad",N(p)+`${amp(got.get("i"+p.id))} goes through it. That is too much for its contact. Let it switch the coil of a contactor.`,p);
  if(!g||burnt.has(p.id))return;const r=g.v/g.m,ends2=g.t.filter(t=>B.isWired(p,t));
  if(r>1.25)add("bad",N(p)+`it gets ${v(g.v)}, but it is made for ${g.m} V.`,p);
  else if(g.v<3){if(trip&&ends2.length===2)return;if(ends2.length<2&&p.type!=="blower")add("bad",N(p)+`${ends2.length?`only its ${tName(p,ends2[0])} has a wire`:`nothing is on ${g.t.map(t=>tName(p,t)).join(" and ")}`}. Current needs a way in and a way back.`,p);else add("bad",N(p)+"it got no voltage in any test. Its circuit is open somewhere, on the way in or on the way back.",p)}
  else if(r<.72&&p.type==="comp")add("bad",N(p)+`only ${v(g.v)} between C and R, and it needs 240 V there. C goes to one leg, R to the other one, and S through the capacitor to the same leg as R.`,p);
  else if(r<.72)add("bad",N(p)+`it gets ${v(g.v)} at most, but it is made for ${g.m} V.${g.m===240&&g.v>104&&g.v<130?" That is one leg to N. It belongs between L1 and L2.":" Something else is in series with it, or it is on the wrong voltage."}`,p);
  else if(!FEED[p.type]||["xfmr","xfmr1"].includes(p.type))return;else good.push(p)});
 if(good.length)add("ok",`${good.map(p=>`<b>${pName(p)}</b>`).join(", ")}: the right voltage in the test.`);
 if(!trip&&B.parts.some(p=>SAFE.includes(p.type)&&wired(p).length===2)&&!out.some(q=>/when it opens/.test(q[1])))add("ok","Every safety switch stops something when it opens.");
 const rank={bad:0,warn:1,ok:2};return out.sort((a,b)=>rank[a[0]]-rank[b[0]])}

/* ---------- saved boards ---------- */
/* what makes a part what it is, whether it runs or not: its settings and trip points, how it lies, its handles. And what you broke */
const ownKeys=p=>[...(T[p.type].set||[]).map(q=>q[0]),"flip","up","zone",...(T[p.type].prog||[]),...({hps:["hi","re"],lps:["lo","hi"]}[p.type]||[])],hand=p=>/^(panel|disc|fdisc)/.test(p.type)?["on","on2"]:/^(toggle|door|bas)$/.test(p.type)?["in"]:/^(hoa|sel2|dob)$/.test(p.type)?["at"]:p.type==="vfd"?["mode","hr"]:[],brokeKeys=p=>{const f=(CARD[p.type]||{}).faults||[];return (typeof f==="function"?f(p):f).flatMap(q=>Object.keys(q[1]))};
const keepSt=p=>{const z=T[p.type].init(),o={};[...ownKeys(p),...hand(p),...brokeKeys(p)].forEach(k=>{if(p.st[k]!==undefined&&p.st[k]!==z[k])o[k]=p.st[k]});if(p.sy)o.sy=p.sy;return o};
/* the same part, new out of the box: everything you set stays, everything you broke is whole */
const freshSt=p=>{const h=T[p.type].init();ownKeys(p).forEach(k=>{if(p.st[k]!==undefined)h[k]=p.st[k]});return h};
const boardSlim=B=>{const no=new Map(B.parts.map((p,i)=>[p.id,i]));return JSON.stringify({v:1,p:B.parts.map(p=>{const s=keepSt(p),a=[p.type,p.x/10,p.y/10,p.label||""];if(Object.keys(s).length)a.push(s);return a}),w:B.wires.map(w=>{const a=[no.get(w.a.p),w.a.t,no.get(w.b.p),w.b.t,w.c],o={};if(w.via&&w.via.length)o.via=w.via.map(q=>[q.x,q.y]);["off","open","bad"].forEach(k=>{if(w[k])o[k]=w[k]});if(Object.keys(o).length)a.push(o);return a})})};
/* the page before this one: its types and terminals, and what they are called here */
const OLDP={supply:["panel"],disc:["disc"],fuse:["nut",{1:"1",2:"1"}],fuse3:["fuse"],xfmr:["xfmr",{H1:"240",H2:"COM",X1:"R",X2:"C"}],xfmr120:["xfmr1",{H1:"H",H2:"N",X1:"R",X2:"C"}],tstat:["tstat"],tstatHP:["tstathp"],contactor:["cont"],relay:["relay",{A1:"A",A2:"B",COM:"1",NO:"3",NC:"2"}],hps:["hps"],lps:["lps"],limit:["limit"],psw:["psw"],lpc:["lpc"],tsw:["boxstat"],
 pbno:["start",{1:"3",2:"4"}],pbnc:["stop"],toggle:["toggle"],lamp24:["lamp",,{v:24}],lamp120:["lamp",,{v:120}],heater:["strip"],rvcoil:["rv"],hsi:["hsi"],gasvalve:["gasv"],lls:["sol",,{v:24}],comp:["comp"],fan:["cfan",{COM:"BK",RUN:"WH",ST:"BN"}],cap:["cap"],tb:["nut",{a:"1",b:"1",c:"1",d:"1"}],blower:["blower",{L:"BK",N:"WH"},{v:120}],inducer:["inducer",{L:"1",N:"2"}],ifc:["ifc",{L:"L1",BLW:"HEAT",RO:"LS",GV:"MV"}]};
const OLDC={"#1d2327":"bk","#d23a26":"rd","#f4f4f0":"wh","#2f9a4a":"gn","#2f6fd6":"bl","#e8c33a":"ye","#e0762a":"or","#7a4fb0":"pu","#8a5a2b":"br"};
function boardRead(d){
 if(!d||typeof d!=="object")return null;const txt=(s,n=40)=>String(s==null?"":s).replace(/[<>&"]/g,"").slice(0,n),num=(v,a,b,z=a)=>typeof v==="number"&&isFinite(v)?clampv(v,a,b):z,note=[];
 /* a short one from a link */
 if(d.v===1&&Array.isArray(d.p))d={parts:d.p.filter(Array.isArray).map((a,i)=>({id:"p"+i,type:a[0],x:a[1]*10,y:a[2]*10,label:a[3],st:a[4]})),wires:(Array.isArray(d.w)?d.w:[]).filter(Array.isArray).map(a=>({a:{p:"p"+a[0],t:a[1]},b:{p:"p"+a[2],t:a[3]},c:a[4],...(a[5]&&typeof a[5]==="object"?{...a[5],via:(Array.isArray(a[5].via)?a[5].via:[]).map(q=>({x:q[0],y:q[1]}))}:{})}))};
 if(!Array.isArray(d.parts)||!Array.isArray(d.wires))return null;
 const old=d.wires.some(w=>w&&/^#/.test(w.c))||d.parts.some(p=>p&&OLDP[p.type]&&!T[p.type]),B=mkBoard(),id=new Map(),tm=new Map();
 d.parts.forEach(q=>{if(!q||typeof q!=="object"||B.parts.length>150)return;let ty=q.type,s=q.st&&typeof q.st==="object"?q.st:{},x=num(q.x,0,1600),y=num(q.y,0,1100);
  if(old){const o=OLDP[ty];if(!o)return;if(ty==="fuse")note.push("A single 30 A fuse isn't a part any more. Its two wires are joined.");if(o[1])tm.set(q.id,o[1]);s={...o[2],...(ty==="tstat"||ty==="tstatHP"?s.mode==="fan"?{mode:"off",fan:"on"}:{mode:{cool:"cool",heat:"heat",em:"em heat"}[s.mode]||"off"}:{}),...(ty==="toggle"?{in:!!s.on}:{}),...(ty==="disc"?{on:s.on!==false}:{}),...(ty==="supply"?{on:false,amps:50}:{})};ty=o[0];x*=1.33;y*=1.36}
  const t=T[ty];if(!t)return;const st=t.init(),can=new Set([...ownKeys({type:ty}),...hand({type:ty}),...brokeKeys({type:ty,st:{...st,...s}})]);Object.keys(s).forEach(k=>{const v=s[k];if(can.has(k)&&["string","number","boolean"].includes(typeof v)&&(typeof v!=="number"||isFinite(v)))st[k]=typeof v==="string"?v.replace(/[^\w. -]/g,"").slice(0,16):v});
  /* a setting only takes the values it has on the page */
  (t.set||[]).forEach(([k,,o])=>{const z=t.init()[k];st[k]=isRange(o)?num(st[k],o[0],o[1],z):o.includes(st[k])?st[k]:z});
  const p=B.add(ty,clampv(Math.round(x/10)*10,0,1600-t.w),clampv(Math.round(y/10)*10,0,1100-t.h),txt(q.label),st),sy=q.sy||s.sy;if(typeof sy==="string")p.sy=txt(sy,12);id.set(q.id,p)});
 d.wires.forEach(w=>{if(!w||!w.a||!w.b||B.wires.length>400)return;const a=id.get(w.a.p),b=id.get(w.b.p);if(!a||!b)return;const ta=(tm.get(w.a.p)||{})[w.a.t]||String(w.a.t),tb=(tm.get(w.b.p)||{})[w.b.t]||String(w.b.t),qa=B.def(a,ta),qb=B.def(b,tb);if(!qa||!qb||qa[4]==="p"||qb[4]==="p"||a===b&&ta===tb)return;
  const c=old?OLDC[w.c]||"bk":WCOL[w.c]?w.c:"bk",via=old||!Array.isArray(w.via)?null:w.via.filter(q=>q&&isFinite(q.x)&&isFinite(q.y)).slice(0,12).map(q=>({x:clampv(Math.round(q.x/10)*10,0,1600),y:clampv(Math.round(q.y/10)*10,0,1100)})),n=B.join(a,ta,b,tb,c,via&&via.length?via:undefined);
  if(w.off==="a"||w.off==="b")n.off=w.off;if(w.open===true)n.open=true;if(typeof w.bad==="number"&&w.bad>0)n.bad=w.bad});
 if(old){spread(B);if(B.ofType("lpc").length)B.ofType("comp").forEach(p=>{p.st.scroll=true})}if(d.env&&typeof d.env==="object"&&!old){B.env=newEnv({});Object.keys(d.env).forEach(k=>{const v=d.env[k];if(k==="kind"&&v==="box")B.env.kind="box";else if(k==="zones"&&Array.isArray(v))B.env.zones=v.slice(0,4).map(q=>num(q,30,100,66));else if(typeof v==="number"&&isFinite(v)&&k in B.env)B.env[k]=v})}
 B.old=old;B.note=[...new Set(note)];B.changed();return B}
const isRange=o=>o.length===4&&typeof o[0]==="number"&&typeof o[3]==="string";
/* the parts are bigger here than they were: whoever overlaps moves to the nearest free spot */
function spread(B){const done=[];[...B.parts].sort((a,b)=>a.y+a.x/4-b.y-b.x/4).forEach(p=>{const t=T[p.type],hit=(x,y)=>done.some(q=>{const u=T[q.type];return x<q.x+u.w+40&&x+t.w+40>q.x&&y<q.y+u.h+50&&y+t.h+50>q.y});if(hit(p.x,p.y)){let best=1e9,bx=p.x,by=p.y;for(let x=0;x<=1600-t.w;x+=20)for(let y=20;y<=1100-t.h;y+=20){const g=Math.hypot(x-p.x,y-p.y);if(g<best&&!hit(x,y)){best=g;bx=x;by=y}}p.x=bx;p.y=by}done.push(p)})}
