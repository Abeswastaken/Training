/* ============ PNEUMATIC BUILDER: the model of one board. No page code in here, so a test can run on a copy ============
 B=mkBoard()                       one board: its parts, its lines, and the air, water, duct air and current in them
 B.add(type,x,y,label,state)       puts a part down.  B.join(a,port,b,port,via) runs a line between two ports
 B.tick(seconds)                   lets time pass.  B.off: main air is shut at the reducing valve
 B.p(part,port) psi  B.t(part,port) °F  B.q(part,port) gpm, cfm or scim out of the port into its line  B.el(part,port) live or dead
 B.changed()                       call it after a change to parts, lines or anything that joins ports: the nets are worked out again
 Lines: {id,k:"air"|"water"|"duct"|"elec",a:{p,t},b:{p,t},via:[{x,y}],leak:"small"|"big",kink:true,tag:true} */
const pkey=(pid,port)=>pid+":"+port;
/* a full matrix solved by elimination. The nets of a board are small (under 80 points) */
function solveDense(A,b){const m=b.length;for(let c=0;c<m;c++){let pv=c;for(let r=c+1;r<m;r++)if(Math.abs(A[r][c])>Math.abs(A[pv][c]))pv=r;
  if(pv!==c){[A[c],A[pv]]=[A[pv],A[c]];[b[c],b[pv]]=[b[pv],b[c]]}const d=A[c][c];if(Math.abs(d)<1e-14)continue;
  for(let r=c+1;r<m;r++){const f=A[r][c]/d;if(!f)continue;const Ar=A[r],Ac=A[c];for(let k=c;k<m;k++)Ar[k]-=f*Ac[k];b[r]-=f*b[c]}}
 const x=new Float64Array(m);for(let r=m-1;r>=0;r--){let s=b[r];for(let k=r+1;k<m;k++)s-=A[r][k]*x[k];x[r]=Math.abs(A[r][r])>1e-14?s/A[r][r]:0}return x}
const linkKind=(ka,kb)=>ka==="eo"&&kb==="ei"||ka==="ei"&&kb==="eo"?"elec":ka===kb&&["air","water","duct"].includes(ka)?ka:null;

function mkBoard(){
 const B={parts:[],links:[],nid:1,Tout:30,off:false,simT:0,P:new Map(),Tm:new Map(),Q:new Map(),live:new Set(),ver:1,circ:new Map(),lastW:null,lastD:null};
 let cache={},drawPrev=new Map(),rooms=new Map();
 B.changed=()=>{B.ver++;cache={};rooms=new Map()};
 B.byId=id=>B.parts.find(p=>p.id===id);
 B.named=l=>B.parts.find(p=>p.label===l);
 B.key=k=>B.parts.find(p=>p.k===k);
 B.ofType=t=>B.parts.filter(p=>p.type===t);
 B.def=(p,port)=>portsOf(p).find(q=>q[0]===port);
 B.pos=(p,port)=>{const q=B.def(p,port);return {x:p.x+q[1],y:p.y+q[2]}};
 B.kind=(p,port)=>{const q=B.def(p,port);return q?q[4]:null};
 B.p=(p,port)=>B.P.get(pkey(p.id,port))||0;
 B.t=(p,port)=>B.Tm.get(pkey(p.id,port))??70;
 B.q=(p,port)=>B.Q.get(pkey(p.id,port))||0;
 B.el=(p,port)=>B.live.has(pkey(p.id,port));
 B.add=(type,x,y,label,st)=>{const t=T[type],n=B.ofType(type).length+1;
  const p={id:"p"+(B.nid++),type,x,y,st:Object.assign(t.init(),st||{}),label:label||t.short+(n>1?" "+n:"")};B.parts.push(p);B.changed();return p};
 B.join=(a,ap,b,bp,via)=>{const k=linkKind(B.kind(a,ap),B.kind(b,bp));if(!k)throw new Error("no line fits "+a.type+" "+ap+" and "+b.type+" "+bp);
  let x={p:a.id,t:ap},y={p:b.id,t:bp};if(k==="elec"&&B.kind(a,ap)==="ei")[x,y]=[y,x];
  const l={id:"l"+(B.nid++),k,a:x,b:y};if(via)l.via=via.map(v=>Array.isArray(v)?{x:v[0],y:v[1]}:v);B.links.push(l);B.changed();return l};
 B.cut=l=>{B.links=B.links.filter(x=>x!==l);B.changed()};
 B.drop=p=>{B.links=B.links.filter(l=>l.a.p!==p.id&&l.b.p!==p.id);B.parts=B.parts.filter(x=>x!==p);B.changed()};
 B.linkAt=(p,port)=>B.links.filter(l=>l.a.p===p.id&&l.a.t===port||l.b.p===p.id&&l.b.t===port);
 B.between=(p,port)=>B.linkAt(p,port)[0];
 B.linked=()=>cache.linked||(cache.linked=new Set(B.links.flatMap(l=>[pkey(l.a.p,l.a.t),pkey(l.b.p,l.b.t)])));
 B.isLinked=(p,port)=>B.linked().has(pkey(p.id,port));
 B.dump=()=>JSON.stringify({parts:B.parts,links:B.links,nid:B.nid,Tout:B.Tout});
 B.load=s=>{const d=typeof s==="string"?JSON.parse(s):s;B.parts=d.parts;B.links=d.links;B.nid=d.nid;if(d.Tout!=null)B.Tout=d.Tout;B.changed()};
 B.clear=()=>{B.parts=[];B.links=[];B.P.clear();B.Tm.clear();B.Q.clear();B.live=new Set();drawPrev=new Map();B.simT=0;B.off=false;B.changed()};
 /* the same board once more, with everything in it as it stands: tests run on the copy */
 B.clone=()=>{const C=mkBoard();C.load(B.dump());C.P=new Map(B.P);C.Tm=new Map(B.Tm);C.live=new Set(B.live);C.off=B.off;return C};

 /* ---------- who is joined to whom ---------- */
 B.nets=kind=>{if(cache[kind])return cache[kind];const idx=new Map();let n=1;
  B.parts.forEach(p=>portsOf(p).forEach(q=>{if(q[4]===kind)idx.set(pkey(p.id,q[0]),n++)}));
  const par=Array.from({length:n},(_,i)=>i),f=i=>par[i]===i?i:(par[i]=f(par[i]));
  B.links.forEach(l=>{if(l.k!==kind||(kind==="air"&&l.kink))return;const a=idx.get(pkey(l.a.p,l.a.t)),b=idx.get(pkey(l.b.p,l.b.t));if(a&&b)par[f(a)]=f(b)});
  const map=new Map(),net=new Map();let m=1;idx.forEach((v,k)=>{const r=f(v);if(!map.has(r))map.set(r,m++);net.set(k,map.get(r))});
  const members=Array.from({length:m},()=>[]);net.forEach((v,k)=>members[v].push(k));
  return cache[kind]={net,n:m,members}};
 B.netOf=(p,port)=>{const k=B.kind(p,port);return B.nets(k==="eo"||k==="ei"?"elec":k).net.get(pkey(p.id,port))};
 /* parts and ports that share a line with this port, as [part, port] */
 B.mates=(p,port)=>{const N=B.nets(B.kind(p,port));return N.members[N.net.get(pkey(p.id,port))].map(k=>{const [a,b]=k.split(":");return [B.byId(a),b]})};

 /* ---------- rooms ---------- */
 B.roomOf=p=>{if(rooms.has(p.id))return rooms.get(p.id);const t=T[p.type],cx=p.x+t.w/2,cy=p.y+t.h/2;
  const r=p.type==="room"?null:B.parts.find(q=>q.type==="room"&&cx>q.x&&cx<q.x+T.room.w&&cy>q.y&&cy<q.y+T.room.h)||null;rooms.set(p.id,r);return r};

 /* ---------- current ---------- */
 const elec=()=>{const out=new Set();B.parts.forEach(p=>{const t=T[p.type];if(t.eo){const o=t.eo(p);Object.keys(o).forEach(k=>{if(o[k])out.add(pkey(p.id,k))})}});
  const live=new Set(out);B.links.forEach(l=>{if(l.k!=="elec")return;const a=pkey(l.a.p,l.a.t),b=pkey(l.b.p,l.b.t);if(out.has(a))live.add(b);if(out.has(b))live.add(a)});B.live=live};

 /* ---------- control air: every net is one volume, solved implicitly so big steps stay stable ---------- */
 const airTick=dt=>{const N=B.nets("air"),n=N.n,L=B.linked(),C=new Float64Array(n),P=new Float64Array(n),cnt=new Float64Array(n);
  B.parts.forEach(p=>{const t=T[p.type];t.ports.forEach(q=>{if(q[4]!=="air")return;const k=pkey(p.id,q[0]),i=N.net.get(k);C[i]+=((t.vol&&t.vol[q[0]])||.6)/14.7;P[i]+=B.P.get(k)||0;cnt[i]++})});
  B.links.forEach(l=>{if(l.k!=="air")return;const a=N.net.get(pkey(l.a.p,l.a.t)),pa=B.pos(B.byId(l.a.p),l.a.t),pb=B.pos(B.byId(l.b.p),l.b.t);C[a]+=Math.hypot(pa.x-pb.x,pa.y-pb.y)*.012/14.7});
  for(let i=1;i<n;i++)P[i]=cnt[i]?P[i]/cnt[i]:0;
  const steps=Math.max(1,Math.ceil(dt/.4)),h=dt/steps/60,m=n-1;if(m<=0)return;/* h in minutes */
  for(let s=0;s<steps;s++){const G=[],S=[],Q=[],drawNow=new Map();
   const ctx=p=>({off:B.off,P:port=>P[N.net.get(pkey(p.id,port))]||0,
    g:(a,b,g)=>G.push([a==="atm"?0:N.net.get(pkey(p.id,a)),b==="atm"?0:N.net.get(pkey(p.id,b)),g,pkey(p.id,a),pkey(p.id,b)]),
    src:(port,Tg,g,from)=>S.push([N.net.get(pkey(p.id,port)),Tg,g,from?N.net.get(pkey(p.id,from)):0,pkey(p.id,port),from&&pkey(p.id,from)]),
    q:(port,f)=>Q.push([N.net.get(pkey(p.id,port)),f,pkey(p.id,port)]),room:pp=>{const r=B.roomOf(pp);return r?r.st.T:null},
    Ta:port=>B.t(p,port),Tw:port=>B.t(p,port),Tout:()=>B.Tout,linked:port=>L.has(pkey(p.id,port))});
   B.parts.forEach(p=>{const t=T[p.type];if(t.air)t.air(p,ctx(p))});
   B.links.forEach(l=>{if(l.k!=="air")return;const a=N.net.get(pkey(l.a.p,l.a.t)),b=N.net.get(pkey(l.b.p,l.b.t));if(l.kink)G.push([a,b,.002]);if(l.leak)G.push([a,0,l.leak==="big"?40:3])});
   const A=Array.from({length:m},()=>new Float64Array(m)),rhs=new Float64Array(m);
   for(let i=1;i<n;i++){A[i-1][i-1]+=C[i]/h+1e-9;rhs[i-1]+=C[i]/h*P[i]}
   G.forEach(([a,b,g])=>{if(a===b)return;if(a>0)A[a-1][a-1]+=g;if(b>0)A[b-1][b-1]+=g;if(a>0&&b>0){A[a-1][b-1]-=g;A[b-1][a-1]-=g}});
   /* a relay fills its branch with main air: what it used in the last step is taken out of the main */
   S.forEach(([i,Tg,g,fr,key])=>{if(i>0){A[i-1][i-1]+=g;rhs[i-1]+=g*Tg}const d=drawPrev.get(key)||0;if(fr>0)rhs[fr-1]-=d});
   Q.forEach(([i,f])=>{if(i>0)rhs[i-1]+=f});
   const x=solveDense(A,rhs);for(let i=1;i<n;i++)P[i]=Math.max(0,x[i-1]);
   S.forEach(([i,Tg,g,fr,key])=>{const f=g*(Tg-P[i]);drawNow.set(key,fr>0&&f>0?f:0)});drawPrev=drawNow;
   if(s===steps-1){const put=(k,f)=>B.Q.set(k,(B.Q.get(k)||0)+f);G.forEach(([a,b,g,ka,kb])=>{if(!ka||a===b)return;const f=g*(P[a]-P[b]);put(ka,-f);put(kb,f)});Q.forEach(([i,f,k])=>put(k,f));
    S.forEach(([i,Tg,g,fr,k,kf])=>{const f=g*(Tg-P[i]);if(f>0||!kf)put(k,f);if(kf&&f>0)put(kf,-f)})}}
  N.net.forEach((i,k)=>B.P.set(k,P[i]))};
 /* sets the pressure of a whole net at once (a new board starts with a full tank, a torn line starts empty) */
 B.setP=(p,port,v)=>B.mates(p,port).forEach(([q,t])=>B.P.set(pkey(q.id,t),v));

 /* ---------- water and duct air: flows without storage, then temperatures carried downstream ---------- */
 B.flow=(kind,over)=>{const N=B.nets(kind),n=N.n,el=[];
  B.parts.forEach(p=>{const t=T[p.type],f=kind==="water"?t.water:t.duct;if(!f)return;const keep=over&&over.p===p?Object.assign({},p.st):null;if(keep)Object.assign(p.st,over.st);
   const nd=port=>port==="gnd"?0:N.net.get(pkey(p.id,port));
   f(p,{g:(a,b,g,heat)=>el.push({a:nd(a),b:nd(b),g,heat,part:p,pa:a,pb:b}),pump:(a,b,H0,g)=>el.push({a:nd(a),b:nd(b),g,H0,part:p,pump:1,pa:a,pb:b})});
   if(keep)p.st=keep});
  const m=n-1,A=Array.from({length:m},()=>new Float64Array(m)),rhs=new Float64Array(m);for(let i=0;i<m;i++)A[i][i]+=1e-6;
  el.forEach(e=>{const {a,b,g}=e;if(a===b)return;if(a>0)A[a-1][a-1]+=g;if(b>0)A[b-1][b-1]+=g;if(a>0&&b>0){A[a-1][b-1]-=g;A[b-1][a-1]-=g}
   if(e.H0){if(b>0)rhs[b-1]+=g*e.H0;if(a>0)rhs[a-1]-=g*e.H0}});
  const x=m>0?solveDense(A,rhs):[],Pn=new Float64Array(n);for(let i=1;i<n;i++)Pn[i]=x[i-1];
  el.forEach(e=>{e.q=e.g*(Pn[e.a]-Pn[e.b])+(e.H0?e.g*e.H0:0)});return {N,el,kind}};
 const roomT=p=>{const r=B.roomOf(p);return r?r.st.T:70};
 const outT=(e,Tin,q)=>{const h=e.heat;q=Math.abs(q);if(!h)return Tin;
  if(h.src)return h.src.st.Tb;
  if(h.room){const eps=1-Math.exp(-h.ua/Math.max(1e-3,500*q));return Tin-eps*(Tin-roomT(h.room))}
  if(h.coilW){const c=h.coilW.st,Cw=500*q,Ca=c.cA||0,Cm=Math.min(Cw,Ca);if(Cm<1e-3)return Tin;return Tin-(1-Math.exp(-4000/Cm))*Cm*(Tin-(c.aIn??70))/Cw}
  /* the metal of a duct coil and the duct behind it take about a minute to warm up or cool down */
  if(h.coilA)return q>20?Tin+(h.coilA.st.dT||0):Tin;
  return Tin};
 const temps=(sol,dt,fixed)=>{const {N,el}=sol,n=N.n,T0=new Float64Array(n),cnt=new Float64Array(n);
  N.net.forEach((i,k)=>{T0[i]+=B.Tm.get(k)??70;cnt[i]++});for(let i=1;i<n;i++)T0[i]=cnt[i]?T0[i]/cnt[i]:70;T0[0]=sol.kind==="duct"?B.Tout:70;
  Object.keys(fixed).forEach(i=>T0[i]=fixed[i]);
  const inc=Array.from({length:n},()=>[]);el.forEach(e=>{if(Math.abs(e.q)<1e-6)return;const up=e.q>0?e.a:e.b,dn=e.q>0?e.b:e.a;inc[dn].push([e,up])});
  /* six lines downstream a step, about once around a loop: water that comes back is as warm as it was, not as it will be when the valve has stood there for long */
  let Ts=T0.slice();const still=new Uint8Array(n);for(let it=0;it<6;it++){const Tn=Ts.slice();for(let i=1;i<n;i++){if(fixed[i]!=null)continue;let sq=0,st=0;inc[i].forEach(([e,up])=>{const q=Math.abs(e.q);sq+=q;st+=q*outT(e,Ts[up],e.q)});if(sq>1e-6)Tn[i]=st/sq;else still[i]=1}Ts=Tn}
  /* the water in a loop takes about 45 s to change over, the air in a duct 2 s. What stands still comes to room temperature in half an hour or so */
  const al=1-Math.exp(-dt/(sol.kind==="water"?45:2)),as=1-Math.exp(-dt/2000),Tf=new Float64Array(n);for(let i=0;i<n;i++)Tf[i]=fixed[i]!=null?fixed[i]:still[i]?T0[i]+(70-T0[i])*as:T0[i]+(Ts[i]-T0[i])*al;
  N.net.forEach((i,k)=>B.Tm.set(k,Tf[i]));
  el.forEach(e=>{const up=e.q>0?e.a:e.b;e.Tin=Ts[up];e.Tout=outT(e,Ts[up],e.q);
   /* flow out of each port into its line, for the moving dashes */
   const ka=pkey(e.part.id,e.pa),kb=pkey(e.part.id,e.pb);if(e.pa!=="gnd")B.Q.set(ka,(B.Q.get(ka)||0)-e.q);if(e.pb!=="gnd")B.Q.set(kb,(B.Q.get(kb)||0)+e.q)})};

 /* ---------- time ---------- */
 /* duct air settles within 2 s, so a long step is cut into steps of 2 s or less */
 B.tick=dt=>{const n=Math.max(1,Math.ceil(dt/2-1e-9));for(let i=0;i<n;i++)step(dt/n)};
 B.run=s=>{for(let i=0;i<s;i+=10)B.tick(Math.min(10,s-i))};
 const step=dt=>{B.Q.clear();elec();airTick(dt);
  const D=B.flow("duct"),fixD={0:B.Tout};B.parts.forEach(p=>{if(p.type==="room"){const i=D.N.net.get(pkey(p.id,"RM"));if(i)fixD[i]=p.st.T}});
  D.el.forEach(e=>{if(e.heat&&e.heat.coilA)e.heat.coilA.st.cA=1.08*Math.abs(e.q)});
  temps(D,dt,fixD);
  D.el.forEach(e=>{const h=e.heat;if(!h)return;if(h.coilA){const c=h.coilA.st,q=Math.abs(e.q),Ca=1.08*q,Cw=c.cW||0,Cm=Math.min(Cw,Ca),to=Cm>1e-3?(1-Math.exp(-4000/Cm))*Cm*((c.wIn??70)-e.Tin)/Ca:0;c.dT=(c.dT||0)+(to-(c.dT||0))*(1-Math.exp(-dt/60));c.aIn=e.Tin;c.aOut=e.Tout;c.Q=1.08*Math.abs(e.q)*(e.Tout-e.Tin)}if(h.roomIn){const r=h.roomIn;r.st.Qair=e.q>0?1.08*e.q*(e.Tin-r.st.T):0;r.st.cfm=Math.max(0,e.q)}});B.lastD=D;
  const W=B.flow("water");W.el.forEach(e=>{if(e.heat&&e.heat.coilW)e.heat.coilW.st.cW=500*Math.abs(e.q)});
  temps(W,dt,{});const Qsrc=new Map(),flows=new Map();
  W.el.forEach(e=>{const h=e.heat,q=Math.abs(e.q);flows.set(e.part.id,Math.max(flows.get(e.part.id)||0,q));if(!h)return;
   if(h.src)Qsrc.set(h.src.id,500*q*(e.Tout-e.Tin));if(h.room)h.room.st.Q=500*q*(e.Tin-e.Tout);if(h.coilW)h.coilW.st.wIn=e.Tin});B.lastW=W;
  /* which loop holds hot water and which chilled: a loop is what its boiler, converter or chiller is piped to */
  {const n=W.N.n,par=Array.from({length:n},(_,i)=>i),f=i=>par[i]===i?i:(par[i]=f(par[i]));W.el.forEach(e=>{if(e.a>0&&e.b>0)par[f(e.a)]=f(e.b)});const kd=new Map();
   W.el.forEach(e=>{const t=e.part.type,r=f(e.a||e.b);if(t==="boiler"||t==="conv")kd.set(r,"hw");else if(t==="chiller"&&!kd.has(r))kd.set(r,"chw")});B.circ=new Map();W.N.net.forEach((i,k)=>{const c=kd.get(f(i));if(c)B.circ.set(k,c)})}
  B.parts.forEach(p=>{if(p.type!=="room")return;let Q=(p.st.Qair||0)+p.st.gain-p.st.loss*(p.st.T-B.Tout);B.parts.forEach(q=>{if((q.type==="fcoil"||q.type==="baseboard")&&B.roomOf(q)===p)Q+=q.st.Q||0});
   /* over 83°F somebody opens the window, if it is cooler outside. Over 87°F the second and the third one follow */
   p.st.win=B.Tout<p.st.T-5?clampv((p.st.T-83)/4,0,3):0;Q-=p.st.win*450*(p.st.T-B.Tout);p.st.Qnet=Q;
   /* a test can hold a room at one temperature */
   if(p.st.hold!=null)p.st.T=p.st.hold;else p.st.T=clampv(p.st.T+Q/400*dt/3600,-20,130)});
  const ctx=p=>({P:port=>B.p(p,port),E:port=>B.el(p,port),Tw:port=>B.t(p,port),Ta:port=>B.t(p,port),Qsrc:pp=>Qsrc.get(pp.id)||0,flow:pp=>flows.get(pp.id)||0});
  B.parts.forEach(p=>{const t=T[p.type];if(t.step)t.step(p,ctx(p),dt)});
  /* wet air from a dead dryer slowly plugs the restrictors and fills the filter bowl */
  if(B.parts.some(p=>p.type==="dryer"&&p.st.fault==="dryer"))B.parts.forEach(p=>{if(p.type==="restrictor")p.st.wet=Math.min(1,(p.st.wet||0)+dt/1800);if(p.type==="filter")p.st.water=Math.min(1,(p.st.water||0)+dt/600)});
  B.simT+=dt};

 /* ---------- which exchanger a valve serves, and where it goes without air ---------- */
 B.failsafe=v=>{const res=[0,1].map(x=>{const st={open:v.type==="v3"?x:(v.st.normal!=="NC"?1-x:x)},s=B.flow("water",{p:v,st}),m=new Map();s.el.forEach(e=>{if(e.heat&&(e.heat.src||e.heat.room||e.heat.coilW))m.set(e.part.id,Math.abs(e.q))});return m});
  let best=null,bd=.05;res[0].forEach((q0,id)=>{const d=Math.abs(q0-(res[1].get(id)||0));if(d>bd){bd=d;best=id}});if(!best)return null;
  const ex=B.byId(best),q0=res[0].get(best),q1=res[1].get(best)||0;return {ex,q0,q1,toLoad:q0>q1,heating:B.heats(ex)}};
 B.heats=ex=>{if(ex.type==="boiler"||ex.type==="conv")return true;if(ex.type==="chiller")return false;
  const W=B.flow("water"),comp=new Set([ex.id]);let grew=true;while(grew){grew=false;W.el.forEach(e=>{if(comp.has(e.part.id))return;const k=[...comp].some(id=>W.el.some(f=>f.part.id===id&&(f.a===e.a||f.a===e.b||f.b===e.a||f.b===e.b)&&f.a&&f.b&&e.a&&e.b));if(k){comp.add(e.part.id);grew=true}})}
  const ty=[...comp].map(id=>B.byId(id).type),hot=ty.includes("boiler")||ty.includes("conv"),cold=ty.includes("chiller");return hot&&!cold?true:cold&&!hot?false:null};
 /* does the water run through the valve the way its body is made for */
 B.bodyOk=v=>{if(!B.lastW)return null;const els=B.lastW.el.filter(e=>e.part===v),q=pt=>els.filter(e=>e.pb===pt).reduce((s,e)=>s+e.q,0),qn=q("NO"),qc=q("NC");
  if(Math.abs(qn)+Math.abs(qc)<.2)return null;const mix=qn<=.05&&qc<=.05,div=qn>=-.05&&qc>=-.05;
  return v.st.body==="mixing"?!(div&&!mix):!(mix&&!div)};
 /* every valve, damper and switch a branch signal ends up at, and whether a relay on the way turned it over (sign -1) */
 B.targets=(p,port,sign=1)=>{const N=B.nets("air"),out=[],seen=new Set(),q=[[N.net.get(pkey(p.id,port)),sign]],rel={rev:{P:-1},booster:{P:1},ratio:{P:1},avg:{A:1,C:1},hisel:{A:1,C:1},losel:{A:1,C:1}};
  while(q.length){const [n,s]=q.shift();if(seen.has(n+":"+s))continue;seen.add(n+":"+s);
   N.members[n].forEach(k=>{const [pid,pt]=k.split(":"),x=B.byId(pid);if(!x||x===p&&pt===port)return;const to=o=>q.push([N.net.get(pkey(x.id,o)),s]);
    if(["v2","v3","damper"].includes(x.type)&&pt==="A"||x.type==="pe"&&pt==="P")out.push({dev:x,sign:s});
    const ri=rel[x.type];if(ri&&ri[pt])q.push([N.net.get(pkey(x.id,"B")),s*ri[pt]]);
    if(x.type==="ep"&&(pt==="NC"||pt==="NO"))to("C");if(x.type==="swr"&&(pt==="X"||pt==="Y"))to("C");
    if(["restrictor","needle","shutoff","check"].includes(x.type))to(pt==="A"?"B":"A")})}
  return out};
 return B}
