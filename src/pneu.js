(()=>{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const NS="http://www.w3.org/2000/svg";
const BW=1600,BH=1000;
/*@PARTS@*/
/*@CARDS@*/
/* ---------- state ---------- */
let parts=[],links=[],nid=1,sel=null,pending=null,hist=[],speed=1,running=true,Tout=30,diagram=false,simT=0;
const portP=new Map(),portT=new Map(),portQ=new Map();let eLive=new Set();window.__airOff=false;
const gimg=q=>"https://www.google.com/search?tbm=isch&q="+encodeURIComponent(q);
const pdef=(p,id)=>portsOf(p).find(q=>q[0]===id);
const ppos=(p,id)=>{const q=pdef(p,id);return {x:p.x+q[1],y:p.y+q[2]}};
const byId=id=>parts.find(p=>p.id===id);
const K=(pid,port)=>pid+":"+port;
function addPart(type,x,y,label,st){const t=T[type];const n=parts.filter(p=>p.type===type).length+1;
 const p={id:"p"+(nid++),type,x:Math.round(x/10)*10,y:Math.round(y/10)*10,st:Object.assign(t.init(),st||{}),label:label||t.name.split(" (")[0]+(n>1?" "+n:"")};parts.push(p);return p}
function kindOf(p,port){const q=pdef(p,port);return q?q[4]:null}
function linkKind(ka,kb){if(ka==="eo"&&kb==="ei"||ka==="ei"&&kb==="eo")return "elec";if(ka===kb&&["air","water","duct"].includes(ka))return ka;return null}
function snapshot(){hist.push(JSON.stringify({parts,links,nid}));if(hist.length>60)hist.shift()}
function save(){try{localStorage.setItem("pn-board",JSON.stringify({parts,links,nid,Tout}))}catch(e){}}

/* ---------- nets ---------- */
function nets(kind){const idx=new Map();let n=1;
 parts.forEach(p=>portsOf(p).forEach(q=>{if(q[4]===kind)idx.set(K(p.id,q[0]),n++)}));
 const par=Array.from({length:n},(_,i)=>i);const f=i=>par[i]===i?i:(par[i]=f(par[i]));
 links.forEach(l=>{if(l.k!==kind||(kind==="air"&&l.kink))return;const a=idx.get(K(l.a.p,l.a.t)),b=idx.get(K(l.b.p,l.b.t));if(a&&b)par[f(a)]=f(b)});
 const map=new Map(),net=new Map();let m=1;idx.forEach((v,k)=>{const r=f(v);if(!map.has(r))map.set(r,m++);net.set(k,map.get(r))});
 const members=Array.from({length:m},()=>[]);net.forEach((v,k)=>members[v].push(k));
 return {net,n:m,members}}
function solveDense(A,b){const m=b.length;for(let c=0;c<m;c++){let pv=c;for(let r=c+1;r<m;r++)if(Math.abs(A[r][c])>Math.abs(A[pv][c]))pv=r;
  if(pv!==c){[A[c],A[pv]]=[A[pv],A[c]];[b[c],b[pv]]=[b[pv],b[c]]}const d=A[c][c];if(Math.abs(d)<1e-14)continue;
  for(let r=c+1;r<m;r++){const f=A[r][c]/d;if(!f)continue;const Ar=A[r],Ac=A[c];for(let k=c;k<m;k++)Ar[k]-=f*Ac[k];b[r]-=f*b[c]}}
 const x=new Float64Array(m);for(let r=m-1;r>=0;r--){let s=b[r];for(let k=r+1;k<m;k++)s-=A[r][k]*x[k];x[r]=Math.abs(A[r][r])>1e-14?s/A[r][r]:0}return x}
function linkedPorts(){const s=new Set();links.forEach(l=>{s.add(K(l.a.p,l.a.t));s.add(K(l.b.p,l.b.t))});return s}

/* ---------- rooms ---------- */
let roomCache=new Map();
function roomOf(p){if(roomCache.has(p.id))return roomCache.get(p.id);const t=T[p.type];const cx=p.x+t.w/2,cy=p.y+t.h/2;
 const r=p.type==="room"?null:parts.find(q=>q.type==="room"&&cx>q.x&&cx<q.x+T.room.w&&cy>q.y&&cy<q.y+T.room.h)||null;roomCache.set(p.id,r);return r}

/* ---------- electric ---------- */
function elecSolve(){const out=new Set();parts.forEach(p=>{const t=T[p.type];if(t.eo){const o=t.eo(p);Object.keys(o).forEach(k=>{if(o[k])out.add(K(p.id,k))})}});
 const live=new Set();links.forEach(l=>{if(l.k!=="elec")return;const a=K(l.a.p,l.a.t),b=K(l.b.p,l.b.t);if(out.has(a))live.add(b);if(out.has(b))live.add(a)});
 out.forEach(k=>live.add(k));eLive=live}

/* ---------- air (pneumatic) solver: implicit, with volumes ---------- */
let airLinked=new Set(),drawPrev=new Map();
function airTick(dt){const N=nets("air");const n=N.n;airLinked=linkedPorts();
 const C=new Float64Array(n),P=new Float64Array(n),cnt=new Float64Array(n);
 parts.forEach(p=>{const t=T[p.type];t.ports.forEach(q=>{if(q[4]!=="air")return;const k=K(p.id,q[0]),i=N.net.get(k);const v=(t.vol&&t.vol[q[0]])||0.6;C[i]+=v/14.7;P[i]+=portP.get(k)||0;cnt[i]++})});
 links.forEach(l=>{if(l.k!=="air")return;const a=N.net.get(K(l.a.p,l.a.t));const pa=ppos(byId(l.a.p),l.a.t),pb=ppos(byId(l.b.p),l.b.t);C[a]+=Math.hypot(pa.x-pb.x,pa.y-pb.y)*0.04/14.7});
 for(let i=1;i<n;i++)P[i]=cnt[i]?P[i]/cnt[i]:0;
 const steps=Math.max(1,Math.ceil(dt/0.4)),h=dt/steps/60;// minutes
 for(let s=0;s<steps;s++){const G=[],S=[],Q=[];const drawNow=new Map();
  const ctxFor=p=>({P:port=>P[N.net.get(K(p.id,port))]||0,
   g:(a,b,g)=>G.push([a==="atm"?0:N.net.get(K(p.id,a)),b==="atm"?0:N.net.get(K(p.id,b)),g]),
   src:(port,Tg,g,from)=>S.push([N.net.get(K(p.id,port)),Tg,g,from?N.net.get(K(p.id,from)):0,K(p.id,port)]),
   q:(port,f)=>Q.push([N.net.get(K(p.id,port)),f]),room:pp=>{const r=roomOf(pp);return r?r.st.T:null},
   Ta:port=>portT.get(K(p.id,port))??70,Tw:port=>portT.get(K(p.id,port))??70,Tout:()=>Tout,linked:port=>airLinked.has(K(p.id,port))});
  parts.forEach(p=>{const t=T[p.type];if(t.air)t.air(p,ctxFor(p))});
  links.forEach(l=>{if(l.k!=="air")return;const a=N.net.get(K(l.a.p,l.a.t)),b=N.net.get(K(l.b.p,l.b.t));if(l.kink)G.push([a,b,0.25]);if(l.leak)G.push([a,0,l.leak==="big"?40:3])});
  const m=n-1;if(m<=0)break;const A=Array.from({length:m},()=>new Float64Array(m)),rhs=new Float64Array(m);
  const st=(a,b,g)=>{if(a>0)A[a-1][a-1]+=g;if(b>0)A[b-1][b-1]+=g;if(a>0&&b>0){A[a-1][b-1]-=g;A[b-1][a-1]-=g}};
  for(let i=1;i<n;i++){A[i-1][i-1]+=C[i]/h+1e-9;rhs[i-1]+=C[i]/h*P[i]}
  G.forEach(([a,b,g])=>{if(a!==b)st(a,b,g)});
  S.forEach(([i,Tg,g,fr,key])=>{if(i>0){A[i-1][i-1]+=g;rhs[i-1]+=g*Tg}const d=drawPrev.get(key)||0;if(fr>0)rhs[fr-1]-=d});
  Q.forEach(([i,f])=>{if(i>0)rhs[i-1]+=f});
  const x=solveDense(A,rhs);for(let i=1;i<n;i++)P[i]=Math.max(-0.5,x[i-1]);
  S.forEach(([i,Tg,g,fr,key])=>{const f=g*(Tg-P[i]);drawNow.set(key,fr>0&&f>0?f:0)});drawPrev=drawNow}
 N.net.forEach((i,k)=>portP.set(k,P[i]));return N}

/* ---------- water and duct flow solvers (no storage) + upwind temperatures ---------- */
function flowSolve(kind,override){const N=nets(kind);const n=N.n,el=[];
 parts.forEach(p=>{const t=T[p.type];const f=kind==="water"?t.water:t.duct;if(!f)return;const save=override&&override.p===p?Object.assign({},p.st):null;if(save)Object.assign(p.st,override.st);
  const nd=port=>port==="gnd"?0:N.net.get(K(p.id,port));
  f(p,{g:(a,b,g,heat)=>el.push({a:nd(a),b:nd(b),g,heat,part:p,pa:a,pb:b}),pump:(a,b,H0,g)=>el.push({a:nd(a),b:nd(b),g,H0,part:p,pump:1,pa:a,pb:b})});
  if(save)p.st=save});
 const m=n-1;const A=Array.from({length:m},()=>new Float64Array(m)),rhs=new Float64Array(m);
 for(let i=0;i<m;i++)A[i][i]+=1e-6;
 el.forEach(e=>{const {a,b,g}=e;if(a===b)return;if(a>0)A[a-1][a-1]+=g;if(b>0)A[b-1][b-1]+=g;if(a>0&&b>0){A[a-1][b-1]-=g;A[b-1][a-1]-=g}
  if(e.H0){if(b>0)rhs[b-1]+=g*e.H0;if(a>0)rhs[a-1]-=g*e.H0}});
 const x=m>0?solveDense(A,rhs):[];const Pn=new Float64Array(n);for(let i=1;i<n;i++)Pn[i]=x[i-1];
 el.forEach(e=>{e.q=e.g*(Pn[e.a]-Pn[e.b])+(e.H0?e.g*e.H0:0)});
 return {N,el,P:Pn,kind}}
function roomT(p){const r=roomOf(p);return r?r.st.T:70}
function outT(e,Tin,q){const h=e.heat;q=Math.abs(q);if(!h)return Tin;
 if(h.src)return h.src.st.Tb;
 if(h.room){const eps=1-Math.exp(-h.ua/Math.max(1e-3,500*q));return Tin-eps*(Tin-roomT(h.room))}
 if(h.coilW){const c=h.coilW.st;const Cw=500*q,Ca=c.cA||0,Cmin=Math.min(Cw,Ca);if(Cmin<1e-3)return Tin;const eps=1-Math.exp(-4000/Cmin);const Qx=eps*Cmin*(Tin-(c.aIn??70));return Tin-Qx/Cw}
 if(h.coilA){const c=h.coilA.st;const Ca=1.08*q,Cw=c.cW||0,Cmin=Math.min(Cw,Ca);if(Cmin<1e-3)return Tin;const eps=1-Math.exp(-4000/Cmin);const Qx=eps*Cmin*((c.wIn??70)-Tin);return Tin+Qx/Ca}
 return Tin}
function temps(sol,dt,fixed){const {N,el}=sol,n=N.n;const T0=new Float64Array(n),cnt=new Float64Array(n);
 N.net.forEach((i,k)=>{T0[i]+=portT.get(k)??70;cnt[i]++});for(let i=1;i<n;i++)T0[i]=cnt[i]?T0[i]/cnt[i]:70;T0[0]=sol.kind==="duct"?Tout:70;
 Object.keys(fixed).forEach(i=>T0[i]=fixed[i]);
 const inc=Array.from({length:n},()=>[]);el.forEach(e=>{if(Math.abs(e.q)<1e-6)return;const up=e.q>0?e.a:e.b,dn=e.q>0?e.b:e.a;inc[dn].push([e,up])});
 let Ts=T0.slice();for(let it=0;it<40;it++){const Tn=Ts.slice();for(let i=1;i<n;i++){if(fixed[i]!=null)continue;let sq=0,st=0;inc[i].forEach(([e,up])=>{const q=Math.abs(e.q);sq+=q;st+=q*outT(e,Ts[up],e.q)});if(sq>1e-6)Tn[i]=st/sq;else Tn[i]=T0[i]+(70-T0[i])*0.0005*dt}Ts=Tn}
 const tau=sol.kind==="water"?6:2,al=1-Math.exp(-dt/tau);const Tf=new Float64Array(n);for(let i=0;i<n;i++)Tf[i]=fixed[i]!=null?fixed[i]:T0[i]+(Ts[i]-T0[i])*al;
 N.net.forEach((i,k)=>portT.set(k,Tf[i]));
 el.forEach(e=>{const up=e.q>0?e.a:e.b;e.Tin=Ts[up];e.Tout=outT(e,Ts[up],e.q)});
 /* flow out of each port into its net, for link animation */
 el.forEach(e=>{const ka=K(e.part.id,e.pa),kb=K(e.part.id,e.pb);if(e.pa!=="gnd")portQ.set(ka,(portQ.get(ka)||0)-e.q);if(e.pb!=="gnd")portQ.set(kb,(portQ.get(kb)||0)+e.q)});
 return Ts}

/* ---------- one simulation tick ---------- */
let lastW=null,lastD=null,lastAir=null;
/* one frame at 60x is 7 to 15 simulated seconds; the duct and water temperatures settle with 2 and 6 s time constants, so split it into steps of 2 s or less (bigger steps go unstable) */
function tick(dt){const n=Math.max(1,Math.ceil(dt/2-1e-9));for(let i=0;i<n;i++)tickStep(dt/n)}
function tickStep(dt){roomCache=new Map();portQ.clear();elecSolve();
 lastAir=airTick(dt);
 const S={P:null};
 /* ducts */
 const D=flowSolve("duct");const fixD={0:Tout};parts.forEach(p=>{if(p.type==="room"){const i=D.N.net.get(K(p.id,"RM"));if(i)fixD[i]=p.st.T}});
 D.el.forEach(e=>{if(e.heat&&e.heat.coilA){const c=e.heat.coilA.st;c.cA=1.08*Math.abs(e.q)}});
 temps(D,dt,fixD);D.el.forEach(e=>{if(e.heat&&e.heat.coilA){const c=e.heat.coilA.st;c.aIn=e.Tin;c.Q=1.08*Math.abs(e.q)*(e.Tout-e.Tin)}if(e.heat&&e.heat.roomIn){const r=e.heat.roomIn;r.st.Qair=e.q>0?1.08*e.q*(e.Tin-r.st.T):0;r.st.cfm=Math.max(0,e.q)}});lastD=D;
 /* water */
 const Wt=flowSolve("water");Wt.el.forEach(e=>{if(e.heat&&e.heat.coilW){const c=e.heat.coilW.st;c.cW=500*Math.abs(e.q)}});
 temps(Wt,dt,{});const Qsrc=new Map(),flows=new Map();
 Wt.el.forEach(e=>{const h=e.heat;const q=Math.abs(e.q);flows.set(e.part.id,Math.max(flows.get(e.part.id)||0,q));if(!h)return;
  if(h.src)Qsrc.set(h.src.id,500*q*(e.Tout-e.Tin));if(h.room){h.room.st.Q=500*q*(e.Tin-e.Tout)}if(h.coilW){h.coilW.st.wIn=e.Tin}});lastW=Wt;
 {const n=Wt.N.n,par=Array.from({length:n},(_,i)=>i),f=i=>par[i]===i?i:(par[i]=f(par[i]));Wt.el.forEach(e=>{if(e.a>0&&e.b>0)par[f(e.a)]=f(e.b)});const kd=new Map();
  Wt.el.forEach(e=>{const t=e.part.type,r=f(e.a||e.b);if(t==="boiler"||t==="conv")kd.set(r,"hw");else if(t==="chiller"&&!kd.has(r))kd.set(r,"chw")});wCirc=new Map();Wt.N.net.forEach((i,k)=>{const c=kd.get(f(i));if(c)wCirc.set(k,c)})}
 /* rooms */
 parts.forEach(p=>{if(p.type!=="room")return;let Q=(p.st.Qair||0)+p.st.gain-p.st.loss*(p.st.T-Tout);parts.forEach(q=>{if((q.type==="fcoil"||q.type==="baseboard")&&roomOf(q)===p)Q+=q.st.Q||0});p.st.Qnet=Q;p.st.T+=Q/400*dt/3600;p.st.T=Math.max(-20,Math.min(130,p.st.T))});
 /* part states */
 const ctx=p=>({P:port=>portP.get(K(p.id,port))||0,E:port=>eLive.has(K(p.id,port)),Tw:port=>portT.get(K(p.id,port))??70,Ta:port=>portT.get(K(p.id,port))??70,Qsrc:pp=>Qsrc.get(pp.id)||0,flow:pp=>flows.get(pp.id)||0});
 parts.forEach(p=>{const t=T[p.type];if(t.step)t.step(p,ctx(p),dt)});
 /* wet air from a failed dryer slowly plugs restrictors */
 if(parts.some(p=>p.type==="dryer"&&p.st.fault==="dryer")){parts.forEach(p=>{if(p.type==="restrictor"){p.st.wet=Math.min(1,(p.st.wet||0)+dt/1800)}if(p.type==="filter")p.st.water=Math.min(1,(p.st.water||0)+dt/600)})}
 simT+=dt}

/* ---------- drawing ---------- */
const svg=$("board");
const airCol=P=>P<0.4?"#8fa5a3":P>26?"#063f3c":`hsl(176,${55+P}%,${Math.max(22,62-P*1.6)}%)`;
/* pipe colors follow STYLE.md: a loop with a boiler or converter is hot water (red supply, darker red as it cools), a loop with a chiller is chilled water (blue supply, purple return) */
let wCirc=new Map();
const wCol=(k,Tt)=>k==="hw"?(Tt>=140?"#c0392b":Tt>=100?"#a5281b":"#7d1d14"):k==="chw"?(Tt<=52?"#2f6fd6":"#7a5cd0"):"#8b949a";
const aCol=Tt=>Tt>=80?"#e0662a":Tt<=62?"#3d8fe0":"#8b949a";
function stub(p,q){const t=T[p.type];const lx=q.x-p.x,ly=q.y-p.y,d=14;return ly<=2?{x:q.x,y:q.y-d}:ly>=t.h-2?{x:q.x,y:q.y+d}:lx<=2?{x:q.x-d,y:q.y}:lx>=t.w-2?{x:q.x+d,y:q.y}:{x:q.x,y:q.y+d}}
function route(l){const pa=byId(l.a.p),pb=byId(l.b.p);if(!pa||!pb)return null;const a=ppos(pa,l.a.t),b=ppos(pb,l.b.t),sa=stub(pa,a),sb=stub(pb,b);return {a,b,sa,sb,pts:l.pts||[]}}
function linkD(l,r){const f=v=>Math.round(v*10)/10;const {a,b,sa,sb,pts}=r;
 if(l.k==="water"||l.k==="duct"){const P=[a,sa];let cur=sa;const via=pts.length?pts:[{x:(sa.x+sb.x)/2,y:sa.y}];
  via.forEach(v=>{P.push({x:v.x,y:cur.y},{x:v.x,y:v.y});cur=v});P.push({x:cur.x,y:sb.y},sb,b);
  return "M"+P.map(q=>f(q.x)+" "+f(q.y)).join(" L")}
 const P=[sa,...pts,sb];let d=`M${f(a.x)} ${f(a.y)} L${f(sa.x)} ${f(sa.y)}`;
 if(P.length===2){const L=Math.hypot(sb.x-sa.x,sb.y-sa.y),k=Math.max(20,L*.35),sag=Math.min(40,L*.12);const ua={x:(sa.x-a.x)/14,y:(sa.y-a.y)/14},ub={x:(sb.x-b.x)/14,y:(sb.y-b.y)/14};
  d+=` C${f(sa.x+ua.x*k)} ${f(sa.y+ua.y*k+sag)} ${f(sb.x+ub.x*k)} ${f(sb.y+ub.y*k+sag)} ${f(sb.x)} ${f(sb.y)}`}
 else{const Q=[{x:2*sa.x-a.x,y:2*sa.y-a.y},...P,{x:2*sb.x-b.x,y:2*sb.y-b.y}];for(let i=1;i<Q.length-2;i++){const p0=Q[i-1],p1=Q[i],p2=Q[i+1],p3=Q[i+2];d+=` C${f(p1.x+(p2.x-p0.x)/6)} ${f(p1.y+(p2.y-p0.y)/6)} ${f(p2.x-(p3.x-p1.x)/6)} ${f(p2.y-(p3.y-p1.y)/6)} ${f(p2.x)} ${f(p2.y)}`}}
 return d+` L${f(b.x)} ${f(b.y)}`}
function linkVal(l){const ka=K(l.a.p,l.a.t),kb=K(l.b.p,l.b.t);
 if(l.k==="air")return {P:portP.get(ka)||0,Pb:portP.get(kb)||0};
 if(l.k==="water"||l.k==="duct"){const qa=portQ.get(ka)||0,qb=portQ.get(kb)||0;return {T:portT.get(ka)??70,q:(qa-qb)/2}}
 return {live:eLive.has(ka)||eLive.has(kb)}}
let dashOff=0;
function linkSvg(l){const r=route(l);if(!r)return "";const d=linkD(l,r),v=linkVal(l),s=sel===l.id?" sel":"";const hit=`<path d="${d}" class="lhit" data-l="${l.id}"/>`;
 if(diagram){if(l.k==="air")return `<path d="${d}" fill="none" stroke="#000" stroke-width="1.3"/>`+hit;if(l.k==="water")return `<path d="${d}" fill="none" stroke="#000" stroke-width="3.2"/>`+hit;
  if(l.k==="duct")return `<path d="${d}" fill="none" stroke="#000" stroke-width="16"/><path d="${d}" fill="none" stroke="#fff" stroke-width="13"/>`+hit;return `<path d="${d}" fill="none" stroke="#000" stroke-width="1" stroke-dasharray="2 3"/>`+hit}
 if(l.k==="air"){const P=Math.max(v.P,v.Pb);let o=`<path d="${d}" class="lk${s}" fill="none" stroke="#0d2e2c" stroke-width="5.5" stroke-linecap="round" opacity=".55"/><path d="${d}" class="lk${s}" fill="none" stroke="${airCol(P)}" stroke-width="3.5" stroke-linecap="round"/>`;
  if((l.leak||l.kink)&&!ts){const pa=r.sa,pb=r.sb;const mx=(pa.x+pb.x)/2,my=(pa.y+pb.y)/2;o+=l.leak?`<g class="flash2"><path d="M${mx} ${my} q8 -10 0 -18 M${mx+6} ${my} q10 -12 2 -22" stroke="#9fb7b5" stroke-width="2" fill="none"/></g><circle cx="${mx}" cy="${my}" r="4" fill="#d23a26"/>`:`<path d="M${mx-8} ${my} l4 -6 l4 12 l4 -12 l4 6" stroke="#d23a26" stroke-width="2.5" fill="none"/>`}
  return o+hit}
 if(l.k==="water"){const c=wCol(wCirc.get(K(l.a.p,l.a.t)),v.T),q=v.q;return `<path d="${d}" class="lk${s}" fill="none" stroke="#4d555a" stroke-width="10" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="6.5" stroke-linejoin="round"/>`+(Math.abs(q)>0.05?`<path d="${d}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 10" stroke-dashoffset="${(-(q>0?1:-1)*dashOff*Math.min(3,Math.abs(q))).toFixed(1)}" opacity=".85"/>`:"")+hit}
 if(l.k==="duct"){const c=aCol(v.T),q=v.q;return `<path d="${d}" class="lk${s}" fill="none" stroke="#6f787e" stroke-width="22" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#c9cfd4" stroke-width="18" stroke-linejoin="round"/>`+(Math.abs(q)>20?`<path d="${d}" fill="none" stroke="${c}" stroke-width="3" stroke-dasharray="10 14" stroke-dashoffset="${(-(q>0?1:-1)*dashOff*Math.min(3,Math.abs(q)/600)).toFixed(1)}"/>`:"")+hit}
 return `<path d="${d}" class="lk${s}" fill="none" stroke="${v.live?"#d23a26":"#1d2327"}" stroke-width="2" stroke-dasharray="${v.live?"none":"6 4"}"/>`+hit}
function tagSvg(l){if(!l.tag)return "";const r=route(l);if(!r)return "";const v=linkVal(l);const x=(r.sa.x+r.sb.x)/2,y=(r.sa.y+r.sb.y)/2-14;
 const s=l.k==="air"?`${Math.max(v.P,v.Pb).toFixed(1)} psig`:l.k==="water"?`${Math.round(v.T)}°F ${Math.abs(v.q).toFixed(1)} gpm`:l.k==="duct"?`${Math.round(v.T)}°F ${Math.round(Math.abs(v.q))} cfm`:(v.live?"LIVE":"dead");
 const w=s.length*6.2+12;return `<g class="tag" data-l="${l.id}"><rect x="${x-w/2}" y="${y-10}" width="${w}" height="18" rx="9" fill="#1d2327" opacity=".88"/><text x="${x}" y="${y+3}" text-anchor="middle" font-size="11" font-family="var(--mono)" fill="#e9ecee">${s}</text></g>`}
const KC={air:"#0b8f88",water:"#c0392b",duct:"#6f787e",eo:"#1d2327",ei:"#1d2327"};
function portsSvg(){const L=linkedPorts();return parts.map(p=>portsOf(p).filter(q=>q[1]!=null).map(q=>{const x=p.x+q[1],y=p.y+q[2];const pend=pending&&pending.p===p.id&&pending.t===q[0];const ln=L.has(K(p.id,q[0]));
 const shape=q[4]==="duct"?`<rect x="${x-6}" y="${y-6}" width="12" height="12" rx="2" class="pt" fill="${pend?"#ffd84a":ln?"#9aa5ab":"#fff"}" stroke="${KC[q[4]]}" stroke-width="2"/>`:q[4]==="eo"||q[4]==="ei"?`<rect x="${x-5}" y="${y-5}" width="10" height="10" class="pt" fill="${pend?"#ffd84a":ln?"#1d2327":"#fff"}" stroke="#1d2327" stroke-width="1.6" transform="rotate(45 ${x} ${y})"/>`:`<circle cx="${x}" cy="${y}" r="5.5" class="pt" fill="${pend?"#ffd84a":ln?KC[q[4]]:"#fff"}" stroke="${KC[q[4]]}" stroke-width="2"/>`;
 return `<g class="port${pend?" pend":""}" data-p="${p.id}" data-t="${q[0]}" tabindex="0" role="button" aria-label="${esc(p.label)} port ${esc(q[3]||q[0])}, ${kName(q[4])}"><circle cx="${x}" cy="${y}" r="${HIT}" fill="transparent"/>${shape}${q[3]?`<text x="${x}" y="${y+(q[2]===0?-9:q[2]>=T[p.type].h-2?17:4)}" dx="${q[1]<=2?-9:q[1]>=T[p.type].w-2?9:0}" text-anchor="${q[1]<=2?"end":q[1]>=T[p.type].w-2?"start":"middle"}" class="plbl">${q[3]}</text>`:""}</g>`}).join("")).join("")}
function partSvg(p){const t=T[p.type];const body=diagram&&t.diag?t.diag(p):t.draw(p);const ly=p.type==="room"?-8:-8-(t.ports.some(q=>q[2]===0&&q[3])?12:0);
 return `<g class="pp${p.type==="room"?" rm":""}${sel===p.id?" sel":""}${p.st.fault&&!diagram&&!ts?" faulty":""}" data-id="${p.id}" transform="translate(${p.x} ${p.y})" tabindex="0" role="button" aria-label="${esc(p.label)}: ${esc(t.name)}. Enter opens its card, arrow keys move it.">${p.type==="room"?"":`<rect class="hl" x="-4" y="-4" width="${t.w+8}" height="${t.h+8}" rx="6"/>`}${body}${p.type==="room"?`<rect class="rmBar" x="0" y="0" width="${t.w}" height="30"/>`:""}<text x="${p.type==="room"?8:t.w/2}" y="${p.type==="room"?18:ly}" text-anchor="${p.type==="room"?"start":"middle"}" class="plab${diagram?" dg":""}">${esc(p.label)}</text></g>`}
/* the board is redrawn several times a second: remember which part or port has keyboard focus and put it back */
function focusKey(){const a=document.activeElement;if(!a||!svg.contains(a))return null;return a.classList.contains("port")?`.port[data-p="${a.dataset.p}"][data-t="${a.dataset.t}"]`:a.dataset.id?`.pp[data-id="${a.dataset.id}"]`:null}
function render(){const fk=focusKey();renderBoard();if(fk){const e=svg.querySelector(fk);if(e)e.focus({preventScroll:true})}}
function renderBoard(){const rooms=parts.filter(p=>p.type==="room"),rest=parts.filter(p=>p.type!=="room");
 svg.classList.toggle("diagram",diagram);
 $("gRooms").innerHTML=rooms.map(partSvg).join("");$("gLinks").innerHTML=links.filter(l=>l.k==="duct").map(linkSvg).join("")+links.filter(l=>l.k==="water").map(linkSvg).join("");
 $("gParts").innerHTML=rest.map(partSvg).join("");$("gTubes").innerHTML=links.filter(l=>l.k==="air"||l.k==="elec").map(linkSvg).join("");
 $("gPorts").innerHTML=portsSvg();$("gTags").innerHTML=links.map(tagSvg).join("");renderHandles();readouts()}
function renderHandles(){const g=$("gHandles");const l=sel&&links.find(x=>x.id===sel);if(!l){g.innerHTML="";return}const r=route(l);if(!r){g.innerHTML="";return}
 const P=[r.sa,...r.pts,r.sb];let h="";for(let k=0;k<P.length-1;k++){const m={x:(P[k].x+P[k+1].x)/2,y:(P[k].y+P[k+1].y)/2};h+=`<circle class="wadd" data-l="${l.id}" data-i="${k}" cx="${m.x}" cy="${m.y}" r="6"/>`}
 r.pts.forEach((q,i)=>h+=`<circle class="wh" data-l="${l.id}" data-i="${i}" cx="${q.x}" cy="${q.y}" r="8"/>`);g.innerHTML=h}
function readouts(){const c=parts.find(p=>p.type==="comp"),pr=parts.find(p=>p.type==="prv"||p.type==="prv2");
 $("rTank").textContent=c?Math.round(c.st.P||0)+" psig":"--";$("rMain").textContent=pr?(pr.st.pout||0).toFixed(1)+" psig":"--";
 $("rOut").textContent=Tout+"°F";$("rTime").textContent=fmtT(simT);$("airOff").setAttribute("aria-pressed",window.__airOff)}
const fmtT=s=>{const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return (h?h+" h ":"")+m+" min"};
function say(msg,c=""){const d=document.createElement("div");d.innerHTML=`<span class="${c}">${esc(msg)}</span>`;const L=$("log");L.prepend(d);while(L.children.length>150)L.lastChild.remove()}
function svgPt(ev){const pt=svg.createSVGPoint();pt.x=ev.clientX;pt.y=ev.clientY;return pt.matrixTransform(svg.getScreenCTM().inverse())}

/* ---------- part and link sheets ---------- */
function setVal(p,k,v){const o=(T[p.type].settings||[]).find(s=>s[0]===k);if(!o)return false;if(o[2]==="num"){if(String(v).trim()===""||!isFinite(+v))return false;v=clampv(+v,o[3],o[4])}else{const opt=o[3].find(x=>String(x[0])===v);v=opt?opt[0]:v}p.st[k]=v;return true}
function srcList(keys){return keys&&keys.length?`<h4>Sources</h4><ul>${keys.map(k=>PSRC[k]).filter(Boolean).map(s=>s[1]?`<li><a href="${s[1]}" target="_blank" rel="noopener">${esc(s[0])}</a></li>`:`<li>${esc(s[0])}</li>`).join("")}</ul>`:""}
function readLine(p){const s=p.st,t=p.type;const r=[];
 if(["v2","v3","damper"].includes(t))r.push(`Actuator ${(s.P||0).toFixed(1)} psig, stroke ${Math.round((s.x||0)*100)}%`+(t==="v3"?`, NO port ${Math.round((1-(s.open||0))*100)}% open, NC ${Math.round((s.open||0)*100)}%`:`, ${Math.round((s.open||0)*100)}% open`));
 if(t==="tstat")r.push(`Room ${(s._tr??70).toFixed(1)}°F, setpoint ${s._sp??s.sp}°F, acting ${s._act||s.act}, branch ${(s.P||0).toFixed(1)} psig`);
 if(t==="rc")r.push(`CV ${s.cv==null?"--":s.cv.toFixed(1)+"°F"}, setpoint ${s.spE==null?s.sp:s.spE.toFixed(1)}°F${s.reset?` (reset, outdoor ${s.oa.toFixed(0)}°F)`:""}, output ${(s.P||0).toFixed(1)} psig`);
 if(/^x/.test(t))r.push(`Reads ${(s.tv??0).toFixed(1)}°F, output ${(s.P||0).toFixed(1)} psig`);
 if(t==="comp")r.push(`Tank ${Math.round(s.P||0)} psig, ${s.run?"running":"stopped"}, ran ${s.hrs?Math.round(100*s.on/s.hrs):0}% of the time${s.relief?", RELIEF VALVE OPEN":""}`);
 if(t==="prv"||t==="prv2")r.push(`In ${Math.round(s.pin||0)} psig, out ${(s.pout||0).toFixed(1)} psig`);
 if(t==="pe")r.push(`Air ${(s.P||0).toFixed(1)} psig: ${s.on?"R-W made (NO live)":"R-B made (NC live)"}`);
 if(t==="room")r.push(`${s.T.toFixed(1)}°F, net heat ${Math.round((s.Qnet||0)/100)/10}k Btu/h`);
 if(t==="boiler"||t==="conv"||t==="chiller")r.push(`Water ${Math.round(s.Tb)}°F`);
 if(["rev","avg","hisel","losel","booster","ratio","grad","ip"].includes(t))r.push(`Output ${(s.P||0).toFixed(1)} psig`);
 return r.join(" · ")}
function openSheet(p){sel=p.id;pending=null;const t=T[p.type],c=CARD[p.type]||{};
 const set=(t.settings||[]).map(([k,lab,ty,a,b,stp])=>ty==="sel"?`<label class="fs">${esc(lab)}<select data-set="${k}">${a.map(o=>`<option value="${esc(o[0])}"${String(p.st[k])===String(o[0])?" selected":""}>${esc(o[1])}</option>`).join("")}</select></label>`:`<label class="fs">${esc(lab)}<input type="number" data-set="${k}" min="${a}" max="${b}" step="${stp}" value="${p.st[k]}"></label>`).join("");
 const fl=(c.faults||[]).map(f=>`<option value="${f[0]}"${p.st.fault===f[0]?" selected":""}>${esc(f[1])}</option>`).join("");
 $("sheetT").textContent=p.label;
 $("sheetB").innerHTML=`<p class="sub">${esc(t.name)}</p><p class="rd" id="sheetRd">${esc(readLine(p))}</p>${set?`<div class="fset">${set}</div>`:""}
  ${c.s?`<h4>What it does</h4><p>${esc(c.s)} ${esc(c.w||"")}</p>`:""}${c.y?`<h4>Normal</h4><p>${esc(c.y)}</p>`:""}${c.f?`<h4>How it fails</h4><p>${esc(c.f)}</p>`:""}
  <p class="note">Ports: ${portsOf(p).filter(q=>q[1]!=null).map(q=>(q[3]||q[0])+" ("+({air:"control air",water:"water",duct:"duct",eo:"electric out",ei:"electric in"})[q[4]]+")").join(", ")}</p>
  ${fl&&!ts?`<h4>Break it</h4><label class="fs">Fault<select data-fault><option value="">None (working)</option>${fl}</select></label>`:""}
  <div class="btns"><button class="btn" data-act="rename">Rename</button><button class="btn" data-act="dup">Duplicate</button><button class="btn red" data-act="del">Delete</button></div>
  <p><a href="${gimg(t.name)}" target="_blank" rel="noopener">Photo search: ${esc(t.name)}</a></p>${srcList(c.src)}`;
 $("sheet").hidden=false;render()}
function openLink(l){sel=l.id;pending=null;const v=linkVal(l);const nm={air:"Control air tubing",water:"Water pipe",duct:"Duct",elec:"Electric wire"}[l.k];
 $("sheetT").textContent=nm;const a=byId(l.a.p),b=byId(l.b.p);
 $("sheetB").innerHTML=`<p class="sub">${esc(a.label)} ${esc(l.a.t)} to ${esc(b.label)} ${esc(l.b.t)}</p><p class="rd" id="sheetRd">${esc(linkRead(l))}</p>
  <div class="btns"><button class="btn" data-lact="tag">${l.tag?"Remove gauge tag":"Pin a reading"}</button>${l.k==="air"&&!ts?`<button class="btn" data-lact="leak">${l.leak?"Fix the leak":"Make it leak"}</button><button class="btn" data-lact="kink">${l.kink?"Unkink":"Kink it"}</button>`:""}<button class="btn" data-lact="reset">Reset route</button><button class="btn red" data-lact="del">Delete</button></div>
  <p class="note">Drag the small dots on the line to add bends; drag a white handle to move one.</p>`;$("sheet").hidden=false;render()}
function linkRead(l){const v=linkVal(l);return l.k==="air"?`${Math.max(v.P,v.Pb).toFixed(2)} psig${Math.abs(v.P-v.Pb)>0.3?` (${v.P.toFixed(1)} at one end, ${v.Pb.toFixed(1)} at the other)`:""}`:l.k==="water"?`${v.T.toFixed(1)}°F, ${Math.abs(v.q).toFixed(2)} gpm`:l.k==="duct"?`${v.T.toFixed(1)}°F, ${Math.round(Math.abs(v.q))} cfm`:(v.live?"Live":"Dead")}

/* ---------- interaction ---------- */
let drag=null;
svg.addEventListener("pointerdown",ev=>{const hd=ev.target.closest(".wh,.wadd");if(hd){const l=links.find(x=>x.id===hd.dataset.l);if(l){snapshot();if(!l.pts)l.pts=[];let i=+hd.dataset.i;
  if(hd.classList.contains("wadd")){const r=route(l);const P=[r.sa,...r.pts,r.sb];l.pts.splice(i,0,{x:Math.round((P[i].x+P[i+1].x)/2),y:Math.round((P[i].y+P[i+1].y)/2)})}
  drag={lh:l,i};svg.setPointerCapture(ev.pointerId);ev.preventDefault();render()}return}
 const po=ev.target.closest(".port");if(po){portTap(po.dataset.p,po.dataset.t);ev.preventDefault();return}
 const tg=ev.target.closest(".tag");if(tg){const l=links.find(x=>x.id===tg.dataset.l);if(l)openLink(l);return}
 const lh=ev.target.closest(".lhit");if(lh){const l=links.find(x=>x.id===lh.dataset.l);if(l)openLink(l);return}
 const pp=ev.target.closest(".pp");if(pp){const p=byId(pp.dataset.id);const pt=svgPt(ev);drag={part:p,dx:pt.x-p.x,dy:pt.y-p.y,moved:false,start:pt,kids:p.type==="room"?parts.filter(q=>q!==p&&roomOf(q)===p).map(q=>[q,q.x-p.x,q.y-p.y]):[]};svg.setPointerCapture(ev.pointerId);ev.preventDefault();return}
 sel=null;pending=null;$("sheet").hidden=true;render()});
svg.addEventListener("pointermove",ev=>{if(!drag)return;const pt=svgPt(ev);
 if(drag.lh){drag.lh.pts[drag.i]={x:Math.max(0,Math.min(BW,Math.round(pt.x/5)*5)),y:Math.max(0,Math.min(BH,Math.round(pt.y/5)*5))};lightRender();return}
 if(Math.hypot(pt.x-drag.start.x,pt.y-drag.start.y)>4){if(!drag.moved)snapshot();drag.moved=true}
 if(drag.moved){const p=drag.part;p.x=Math.max(0,Math.min(BW-T[p.type].w,pt.x-drag.dx));p.y=Math.max(10,Math.min(BH-T[p.type].h,pt.y-drag.dy));drag.kids.forEach(([q,dx,dy])=>{q.x=p.x+dx;q.y=p.y+dy});
  /* move only the dragged groups now; redraw the lines once per frame */
  [p,...drag.kids.map(k=>k[0])].forEach(q=>{const g=svg.querySelector(`.pp[data-id="${q.id}"]`);if(g)g.setAttribute("transform",`translate(${q.x} ${q.y})`)});lightRender()}});
let lrQueued=false;function lightRender(){if(lrQueued)return;lrQueued=true;requestAnimationFrame(()=>{lrQueued=false;
 $("gLinks").innerHTML=links.filter(l=>l.k==="duct").map(linkSvg).join("")+links.filter(l=>l.k==="water").map(linkSvg).join("");
 $("gTubes").innerHTML=links.filter(l=>l.k==="air"||l.k==="elec").map(linkSvg).join("");$("gPorts").innerHTML=portsSvg();$("gTags").innerHTML=links.map(tagSvg).join("");renderHandles()})}
/* iPhone/iPad Safari does not honor touch-action on SVG parts, so a drag turns into a page scroll: block the browser's touch scrolling when a touch starts on something draggable, or while a drag is running */
const DRAGGABLE=".pp:not(.rm),.port,.wh,.wadd,.lhit,.tag,.rmBar";
svg.addEventListener("touchstart",e=>{if(e.target.closest&&e.target.closest(DRAGGABLE))e.preventDefault()},{passive:false});
svg.addEventListener("touchmove",e=>{if(drag)e.preventDefault()},{passive:false});
svg.addEventListener("pointercancel",()=>{if(drag&&drag.part&&drag.moved){snapDrop(drag);save()}drag=null;render()});
const snapDrop=d=>{[d.part,...d.kids.map(k=>k[0])].forEach(q=>{q.x=Math.round(q.x/10)*10;q.y=Math.round(q.y/10)*10});roomCache=new Map()};
svg.addEventListener("pointerup",()=>{if(!drag)return;const d=drag;drag=null;if(d.lh){save();render();return}if(!d.moved)openSheet(d.part);else{snapDrop(d);save();render()}});
function portTap(pid,port){if(pending&&!byId(pending.p))pending=null;if(!pending){pending={p:pid,t:port};render();return}
 if(pending.p===pid&&pending.t===port){pending=null;render();return}
 const a=byId(pending.p),b=byId(pid);const k=linkKind(kindOf(a,pending.t),kindOf(b,port));
 if(!k){say(`Can't join ${kName(kindOf(a,pending.t))} to ${kName(kindOf(b,port))}. Air goes to air, water to water, duct to duct, and electric out to electric in.`,"w");pending={p:pid,t:port};render();return}
 snapshot();let A=pending,B={p:pid,t:port};if(k==="elec"&&kindOf(a,pending.t)==="ei"){[A,B]=[B,A]}
 links.push({id:"l"+(nid++),k,a:A,b:B});pending=null;say(`${({air:"Tube",water:"Pipe",duct:"Duct",elec:"Wire"})[k]}: ${byId(A.p).label} ${A.t} to ${byId(B.p).label} ${B.t}.`);save();render()}
const kName=k=>({air:"control air",water:"water",duct:"duct",eo:"electric out",ei:"electric in"})[k]||k;
document.addEventListener("change",ev=>{const t=ev.target;const p=byId(sel);
 if(t.dataset.set!=null&&p){snapshot();if(!setVal(p,t.dataset.set,t.value)){hist.pop();t.value=p.st[t.dataset.set];return}if(t.type==="number")t.value=p.st[t.dataset.set];say(`${p.label}: ${t.closest("label").firstChild.textContent.trim()} set to ${t.options?t.options[t.selectedIndex].text:t.value}.`);save();render();return}
 if(t.dataset.fault!=null&&p){p.st.fault=t.value||undefined;if(t.value==="linkage")p.st.stuckAt=p.st.open||0;if(t.value==="stuck")p.st.x=p.st.x||0;if(!t.value){p.st.over=0;if(p.type==="boiler")p.st.lock=false}say(t.value?`${p.label}: fault added (${t.options[t.selectedIndex].text}).`:`${p.label} repaired.`,t.value?"w":"");save();render();return}
 if(t.id==="speed"){speed=+t.value;return}
 if(t.id==="outT"){Tout=+t.value;$("outTv").textContent=Tout+"°F";save();return}
 if(t.id==="drEquip"||t.id==="drValve"||t.id==="drGiven")drillPrompt()});
document.addEventListener("input",ev=>{if(ev.target.id==="outT"){Tout=+ev.target.value;$("outTv").textContent=Tout+"°F"}});
document.addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;
 if(b.dataset.add){snapshot();const wrap=$("boardWrap");const sc=BW/svg.clientWidth;const p=addPart(b.dataset.add,wrap.scrollLeft*sc+80+Math.random()*120,wrap.scrollTop*sc+60+Math.random()*120);say(`Added ${p.label}. Drag it into place, then tap a port and another port to connect them.`);save();render();if(innerWidth<1000)$("boardWrap").scrollIntoView({behavior:"smooth"});return}
 if(b.dataset.act){const p=byId(sel);if(!p)return;const a=b.dataset.act;
  if(a==="rename"){const n=prompt("Name for this part",p.label);if(n)p.label=n.slice(0,30)}
  if(a==="dup"){snapshot();const q=addPart(p.type,p.x+30,p.y+30);q.st=JSON.parse(JSON.stringify(p.st));delete q.st.fault}
  if(a==="del"){snapshot();links=links.filter(l=>l.a.p!==p.id&&l.b.p!==p.id);parts=parts.filter(x=>x!==p);sel=null;$("sheet").hidden=true;say(`Deleted ${p.label}.`)}
  if(a!=="del")openSheet(p);save();render();return}
 if(b.dataset.lact){const l=links.find(x=>x.id===sel);if(!l)return;const a=b.dataset.lact;snapshot();
  if(a==="tag")l.tag=!l.tag;if(a==="leak"){l.leak=l.leak?undefined:"small";say(l.leak?"Tube leaking.":"Leak fixed.",l.leak?"w":"")}if(a==="kink"){l.kink=!l.kink;say(l.kink?"Tube kinked.":"Kink cleared.",l.kink?"w":"")}
  if(a==="reset")delete l.pts;if(a==="del"){links=links.filter(x=>x!==l);sel=null;$("sheet").hidden=true}else openLink(l);save();render();return}
 if(b.dataset.ex){loadEx(b.dataset.ex);return}
 if(b.dataset.fig!=null){figLoad(+b.dataset.fig,true);return}
 switch(b.id){
  case "undo":if(hist.length){const s=JSON.parse(hist.pop());parts=s.parts;links=s.links;nid=s.nid;sel=null;pending=null;$("sheet").hidden=true;save();render()}break;
  case "clear":if(confirm("Clear the whole board?")){snapshot();parts=[];links=[];sel=null;save();render()}break;
  case "loadEx":loadEx($("exSel").value);break;
  case "run":running=!running;b.textContent=running?"Pause":"Run";b.setAttribute("aria-pressed",!running);break;
  case "airOff":window.__airOff=!window.__airOff;say(window.__airOff?"Main air off: the PRV outlet is shut and the lines bleed down. Every valve and damper goes to its normal (failsafe) position.":"Main air back on.",window.__airOff?"w":"");readouts();break;
  case "diagBtn":diagram=!diagram;b.setAttribute("aria-pressed",diagram);render();break;
  case "printBtn":{const was=diagram;diagram=true;render();setTimeout(()=>{window.print();diagram=was;render()},100);break}
  case "pngBtn":savePng();break;
  case "checkBtn":runCheck();break;
  case "zoomIn":zoom=Math.min(1.6,zoom+0.2);applyZoom();break;
  case "zoomOut":zoom=Math.max(0.4,zoom-0.2);applyZoom();break;
  case "sheetX":$("sheet").hidden=true;sel=null;render();break;
  case "mOk":$("modal").hidden=true;break;
  case "drLoad":drillLoad(false);break;case "drCheck":drillCheck();break;case "drAns":drillLoad(true);break;
  case "tsStart":tsStart();break;case "tsSubmit":tsSubmit();break;case "tsGive":tsGive();break;
  case "theme":{const r=document.documentElement;const dark=r.dataset.theme?r.dataset.theme==="dark":matchMedia("(prefers-color-scheme:dark)").matches;r.dataset.theme=dark?"light":"dark";try{localStorage.setItem("hvac-theme",r.dataset.theme)}catch(e){}break}
 }});
document.addEventListener("keydown",e=>{if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;if((e.key==="Delete"||e.key==="Backspace")&&sel){const l=links.find(x=>x.id===sel),p=byId(sel);if(l){snapshot();links=links.filter(x=>x!==l)}else if(p){snapshot();links=links.filter(x=>x.a.p!==p.id&&x.b.p!==p.id);parts=parts.filter(x=>x!==p);say(`Deleted ${p.label}.`)}sel=null;$("sheet").hidden=true;save();render()}if(e.key==="Escape"){pending=null;sel=null;$("sheet").hidden=true;render()}
 const f=document.activeElement;if(f&&svg.contains(f)&&(e.key==="Enter"||e.key===" ")){e.preventDefault();if(f.classList.contains("port"))portTap(f.dataset.p,f.dataset.t);else if(f.dataset.id){const p=byId(f.dataset.id);if(p)openSheet(p)}return}
 const mv={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];const fp=f&&f.dataset&&f.dataset.id&&byId(f.dataset.id);if(mv&&fp){e.preventDefault();snapshot();const kids=fp.type==="room"?parts.filter(q=>q!==fp&&roomOf(q)===fp):[];[fp,...kids].forEach(q=>{q.x=clampv(q.x+mv[0],0,BW-T[q.type].w);q.y=clampv(q.y+mv[1],10,BH-T[q.type].h)});roomCache=new Map();save();render()}});
function renderPalette(){$("palette").innerHTML=CATS.map(c=>`<details class="pcat"${c==="Air supply"||c==="Controllers"?" open":""}><summary>${c}</summary><div class="pal">${Object.entries(T).filter(([k,t])=>t.cat===c).map(([k,t])=>`<button class="palItem" data-add="${k}" title="${esc((CARD[k]||{}).s||"")}">${esc(t.name)}</button>`).join("")}</div></details>`).join("")}
const HIT=matchMedia("(pointer:coarse)").matches?24:11;
let zoom=1;function applyZoom(){svg.style.width=Math.round(BW*zoom)+"px";svg.style.height=Math.round(BH*zoom)+"px"}
function savePng(){const was=diagram;diagram=true;render();const clone=svg.cloneNode(true);clone.setAttribute("width",BW);clone.setAttribute("height",BH);clone.style.width=BW+"px";clone.style.height=BH+"px";
 clone.querySelectorAll(".port,.lhit,#gHandles *,.hl,.rmBar,.bgGrid,defs pattern").forEach(e=>e.remove());const st=document.createElementNS(NS,"style");st.textContent=`text{font-family:Arial Narrow,Arial,sans-serif}.plab{font-size:11px;font-weight:700;fill:#000}.plbl{font-size:9px;font-weight:600;fill:#000}`;clone.insertBefore(st,clone.firstChild);
 const bg=document.createElementNS(NS,"rect");bg.setAttribute("width",BW);bg.setAttribute("height",BH);bg.setAttribute("fill","#fff");clone.insertBefore(bg,clone.firstChild);
 const s=new XMLSerializer().serializeToString(clone);const img=new Image();img.onload=()=>{const c=document.createElement("canvas");c.width=BW*1.5;c.height=BH*1.5;const x=c.getContext("2d");x.scale(1.5,1.5);x.drawImage(img,0,0);const a=document.createElement("a");a.download="pneumatic-diagram.png";a.href=c.toDataURL("image/png");a.click()};
 img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s);diagram=was;render();say("Diagram saved as pneumatic-diagram.png.")}
function showModal(t,b){$("mT").textContent=t;$("mB").innerHTML=b;$("modal").hidden=false}

/* ---------- builders for examples ---------- */
const A=(t,x,y,l,st)=>addPart(t,x,y,l,st);
function L(a,ap,b,bp,pts){const k=linkKind(kindOf(a,ap),kindOf(b,bp));if(!k)throw new Error("bad link "+a.type+ap+b.type+bp);let x={p:a.id,t:ap},y={p:b.id,t:bp};if(k==="elec"&&kindOf(a,ap)==="ei")[x,y]=[y,x];const l={id:"l"+(nid++),k,a:x,b:y};if(pts)l.pts=pts;links.push(l);return l}
function reset(){parts=[];links=[];sel=null;pending=null;portP.clear();portT.clear();drawPrev=new Map();simT=0;window.__airOff=false;drill=null;ts=null;$("tsBox").hidden=true;$("sheet").hidden=true}
function supply(x=20,y=60){const c=A("comp",x,y,"Compressor"),d=A("dryer",x+210,y+10,"Dryer"),f=A("filter",x+320,y+18,"Filter"),r=A("prv",x+400,y-30,"PRV");
 L(c,"OUT",d,"IN");L(d,"OUT",f,"IN");L(f,"OUT",r,"IN");c.st.P=80;portP.set(K(c.id,"T"),80);return r}
/* boiler, pump and valve on the left; the return leaves the coil to the right, drops below everything and comes back under the pump to the boiler RETURN */
function hwLoop(x,y,coilPart,valve,vin,vout,rx,spts){const bo=A("boiler",x,y,"Boiler",{Tb:175}),pu=A("pump",x+170,y-16,"Pump");L(bo,"S",pu,"IN");L(pu,"OUT",valve,vin);L(valve,vout,coilPart,"W1",spts);
 const w2=ppos(coilPart,"W2");L(coilPart,"W2",bo,"R",[{x:rx??w2.x+30,y:y+180},{x:x+150,y:y+180}]);return {bo,pu}}
const EX={
 heat:{n:"Single zone heating: DA thermostat, NO valve",m:"Two-pipe DA thermostat on a normally open hot water valve. Warm the room with the Room card (people, lights, sun) and watch the branch rise and the valve close. Press Air off: the NO valve fails open, to heat.",f(){
  const r=supply();const rm=A("room",760,300,"Office",{T:66});const ts=A("tstat",800,330,"Thermostat");const fc=A("fcoil",900,430,"Fan coil");
  const v=A("v2",560,470,"Heating valve",{normal:"NO",spring:"4-8"});const g=A("gauge",650,360,"Branch gauge");
  hwLoop(160,560,fc,v,"W1","W2");L(r,"OUT",ts,"M",[{x:560,y:200},{x:760,y:260}]);L(ts,"B",v,"A",[{x:858,y:500},{x:700,y:500}]);L(g,"P",v,"A")}},
 cool:{oa:85,n:"Single zone cooling: DA thermostat, NC valve",m:"DA thermostat on a normally closed chilled water valve. A warmer room raises the branch and opens the NC valve. Air off: the NC valve fails closed (no cooling).",f(){
  const r=supply();const rm=A("room",760,300,"Office",{T:76,gain:4000});const ts=A("tstat",800,330,"Thermostat",{sp:74});const fc=A("fcoil",900,430,"Fan coil");
  const v=A("v2",560,470,"Cooling valve",{normal:"NC",spring:"9-13"});const ch=A("chiller",120,560,"Chiller",{Tb:46}),pu=A("pump",330,540,"Pump");
  L(ch,"S",pu,"IN");L(pu,"OUT",v,"W1");L(v,"W2",fc,"W1");L(fc,"W2",ch,"R",[{x:1050,y:740},{x:310,y:740}]);L(r,"OUT",ts,"M",[{x:560,y:200},{x:760,y:260}]);L(ts,"B",v,"A",[{x:858,y:500},{x:700,y:500}])}},
 raMix:{n:"RA thermostat, boiler, 3-way mixing valve (Fig. 2-11: failsafe bypass)",m:"The class textbook (Ch. 2), Figure 2-11: HW boiler with an RA thermostat: the boiler pipes to the NC port, so it fails to bypass. Press Air off and watch the boiler port close.",f(){figBuild({eq:"boiler",valve:"mixing",act:"RA"},true)}},
 raRev:{n:"RA thermostat + reversing relay: failsafe heat",m:"Same boiler and mixing valve, but the boiler is on the NO port (failsafe heat). An RA thermostat alone would run away, so a reversing relay (16 − input) flips its signal. Air off: the valve fails to heat.",f(){
  figBuild({eq:"boiler",valve:"mixing",act:"DA"},true);const ts=parts.find(p=>p.type==="tstat");ts.st.act="RA";const v=parts.find(p=>p.type==="v3");
  links=links.filter(l=>!(l.k==="air"&&(l.a.p===ts.id&&l.a.t==="B"||l.b.p===ts.id&&l.b.t==="B")));const rv=A("rev",ts.x-140,ts.y+150,"Reversing relay");const prv=parts.find(p=>p.type==="prv");
  L(prv,"OUT",rv,"M");L(ts,"B",rv,"P");L(rv,"B",v,"A")}},
 reset:{n:"Boiler outdoor reset + warm weather shutdown",m:"An outdoor transmitter resets the hot water setpoint on a dual-input receiver-controller (0°F outdoor: 180°F water; 60°F: 130°F). The RC (reverse acting) drives the mixing valve; the boiler is on the NC port, so it fails to bypass (class textbook Ch. 2, Fig. 2-11, boiler + RA). A PE switch on the outdoor signal stops the pump and boiler in warm weather (its R-B contact opens as the outdoor signal rises). Slide Outdoor and watch the setpoint move.",f(){
  const r=supply();const rm=A("room",980,560,"Building",{T:68,loss:600,gain:3000});const fc=A("baseboard",1080,700,"Baseboard");const fc2=A("baseboard",1080,640,"Baseboard 2");
  const bo=A("boiler",120,560,"Boiler",{hoa:"auto",Tb:175});const v=A("v3",330,494,"Mixing valve",{body:"mixing",spring:"3-7"});const pu=A("pump",520,544,"Pump",{hoa:"auto"});const xw=A("xwell",680,538,"Supply water transmitter");const tr=A("tee",365,700,"Bypass tee",{up:true});
  L(bo,"S",v,"NC");L(v,"COM",pu,"IN");L(pu,"OUT",xw,"W1");L(xw,"W2",fc2,"W1");L(fc2,"W2",fc,"W2");L(fc,"W1",tr,"B",[{x:1040,y:810},{x:600,y:810}]);L(tr,"A",bo,"R");L(tr,"C",v,"NO");
  const rc=A("rc",620,300,"Reset controller",{rng:"40-240",act:"RA",tr:40,sp:160});const xo=A("xout",820,40,"Outdoor transmitter");const re=A("restrictor",760,190,"0.007 restrictor",{size:"0.007"});const pe=A("pe",980,260,"Warm weather PE",{sp:8.4,diff:1});
  L(r,"OUT",rc,"M",[{x:560,y:200}]);L(xw,"B",rc,"CV",[{x:720,y:480}]);L(r,"OUT",re,"A",[{x:620,y:190}]);L(re,"B",xo,"B");L(xo,"B",rc,"MA",[{x:840,y:440}]);L(xo,"B",pe,"P",[{x:900,y:380}]);L(rc,"B",v,"A",[{x:500,y:450}]);
  L(pe,"Bk",pu,"E");L(pe,"Bk",bo,"E")}},
 seq:{n:"Sequenced heating and cooling from one thermostat",m:"One DA thermostat runs a NO heating valve over 3 to 7 psi and a NC cooling valve over 9 to 13 psi. Between 7 and 9 psi both are shut: that 2 psi is the deadband. Each valve has a pilot positioner set to its range, because UFC 3-410-02A calls for positive positioners on sequenced actuators (bare spring ranges shift with the water force on the plug). Raise the room's internal gain to push it into cooling.",f(){
  const r=supply();const rm=A("room",700,300,"Office",{T:70,gain:4000});const ts=A("tstat",740,330,"Thermostat",{sp:72});const h=A("fcoil",880,360,"Heating coil");const c=A("fcoil",880,440,"Cooling coil");
  const vh=A("v2",560,470,"Heating valve",{normal:"NO",spring:"3-7",pos:true,pstart:3,pspan:4});hwLoop(160,560,h,vh,"W1","W2",1040,[{x:826,y:560}]);
  /* chilled water: chiller SUPPLY to the pump, pump to the valve, valve to the coil IN, coil OUT back to the chiller RETURN */
  const vc=A("v2",1360,560,"Cooling valve",{normal:"NC",spring:"9-13",pos:true,pstart:9,pspan:4});const ch=A("chiller",1260,800,"Chiller",{Tb:46}),pc=A("pump",1500,780,"CHW pump");
  L(ch,"S",pc,"IN");L(pc,"OUT",vc,"W2",[{x:1594,y:650}]);L(vc,"W1",c,"W1",[{x:1300,y:620},{x:850,y:620}]);L(c,"W2",ch,"R",[{x:1070,y:960},{x:1480,y:960}]);
  L(r,"OUT",ts,"M",[{x:560,y:200},{x:700,y:260}]);L(ts,"B",vh,"A",[{x:800,y:535},{x:640,y:450}]);L(ts,"B",vc,"A",[{x:800,y:535},{x:1300,y:535}]);
  L(r,"OUT",vh,"M",[{x:660,y:200},{x:680,y:492}]);L(r,"OUT",vc,"M",[{x:1480,y:200}])}},
 ahu:{oa:45,n:"Air handler: mixed air dampers, minimum position, fan interlock, discharge air",m:"A mixed-air receiver-controller (DA, 55°F) and a minimum-position switch feed a high selector, so outdoor air never drops below minimum. An EP valve passes that signal to the dampers only while the fan runs; with the fan off the dampers exhaust and outdoor air closes. A second controller holds 60°F discharge air with the NO hot water valve. Try the fan's starter switch, then Outdoor.",f(){
  const r=supply(20,60);const lo=A("louver",30,552,"OA louver");const oa=A("damper",130,528,"OA damper",{normal:"NC",spring:"8-13"});const fi=A("afilter",300,552,"Filter");
  const xm=A("xduct",400,552,"Mixed air transmitter");const co=A("coil",530,540,"HW coil");const fa=A("fan",660,534,"Supply fan");const xd=A("xduct",810,552,"Discharge transmitter");
  const rm=A("room",960,540,"Zone",{T:68,loss:500,gain:20000});
  const ra=A("damper",340,700,"RA damper",{normal:"NO",spring:"8-13"});const ea=A("damper",780,808,"EA damper",{normal:"NC",spring:"8-13"});const le=A("louver",680,832,"Exhaust louver");
  L(lo,"D",oa,"D1");L(oa,"D2",fi,"D1");L(fi,"D2",xm,"D1");L(xm,"D2",co,"D1");L(co,"D2",fa,"D1");L(fa,"D2",xd,"D1");L(xd,"D2",rm,"SA");
  L(rm,"RA",ea,"D2",[{x:930,y:800}]);L(ea,"D1",le,"D");L(rm,"RA",ra,"D2",[{x:900,y:772}]);L(ra,"D1",fi,"D1",[{x:286,y:772}]);
  const bo=A("boiler",40,820,"Boiler",{Tb:175}),pu=A("pump",210,804,"Pump");const vh=A("v2",380,860,"HW valve",{normal:"NO",spring:"4-8"});
  L(bo,"S",pu,"IN");L(pu,"OUT",vh,"W1");L(vh,"W2",co,"W1",[{x:560,y:950}]);L(co,"W2",bo,"R",[{x:590,y:985},{x:200,y:985}]);
  const rc1=A("rc",560,200,"Mixed air controller",{rng:"50-150",sp:55,tr:10,act:"DA"});const gs=A("grad",720,210,"Minimum position",{set:9.5});const hs=A("hisel",860,220,"High selector");const ep=A("ep",1000,200,"EP valve (fan interlock)");
  const rc2=A("rc",1160,180,"Discharge air controller",{rng:"50-150",sp:60,tr:10,act:"DA"});
  L(r,"OUT",rc1,"M",[{x:580,y:160}]);L(r,"OUT",gs,"M",[{x:735,y:160}]);L(r,"OUT",hs,"M",[{x:870,y:160}]);L(r,"OUT",rc2,"M",[{x:1180,y:150}]);
  L(xm,"B",rc1,"CV",[{x:460,y:430},{x:610,y:360}]);L(rc1,"B",hs,"A",[{x:780,y:360}]);L(gs,"B",hs,"C",[{x:840,y:330}]);L(hs,"B",ep,"NC",[{x:980,y:330}]);
  L(ep,"C",oa,"A",[{x:1040,y:420},{x:600,y:470},{x:160,y:470}]);L(ep,"C",ra,"A",[{x:1040,y:420},{x:600,y:470},{x:360,y:640}]);L(ep,"C",ea,"A",[{x:1040,y:420},{x:930,y:500},{x:850,y:730}]);
  L(fa,"AUX",ep,"E",[{x:780,y:470},{x:1080,y:150}]);L(xd,"B",rc2,"CV",[{x:1000,y:470},{x:1210,y:380}]);L(rc2,"B",vh,"A",[{x:1320,y:420},{x:1320,y:880},{x:620,y:830},{x:425,y:830}])}},
 dn:{n:"Day/night: two-pressure main air",m:"A two-pressure PRV supplies 13 psi by day and 18 psi at night (Honeywell TP971, TP970 series). The day/night thermostat sees the higher main air and drops to its night setpoint (64°F). Close the timer's contact to switch to night.",f(){
  const c=A("comp",20,60,"Compressor"),d=A("dryer",230,70,"Dryer"),f=A("filter",340,78,"Filter"),r=A("prv2",420,30,"Day/night PRV");L(c,"OUT",d,"IN");L(d,"OUT",f,"IN");L(f,"OUT",r,"IN");c.st.P=80;portP.set(K(c.id,"T"),80);
  const ck=A("clock",560,180,"Night setback timer",{occ:false});L(ck,"O",r,"E");
  const rm=A("room",760,300,"Office",{T:70});const ts=A("tstat",800,330,"Day/night thermostat",{mode:"dn",sp:72,spN:64});const fc=A("fcoil",900,430,"Fan coil");
  const v=A("v2",560,470,"Heating valve",{normal:"NO",spring:"4-8"});hwLoop(160,560,fc,v,"W1","W2");L(r,"OUT",ts,"M",[{x:760,y:260}]);L(ts,"B",v,"A",[{x:858,y:500},{x:700,y:500}])}},
 blank:{n:"Air supply only (start building)",m:"Compressor, dryer, filter and PRV. Add parts from the left and pipe them up.",f(){supply()}}
};
function loadEx(k){snapshot();reset();const e=EX[k]||EX.heat;if(EX[k])$("exSel").value=k;Tout=e.oa??30;$("outT").value=Tout;$("outTv").textContent=Tout+"°F";e.f();settle();say((EX[k]||EX.heat).m);save();render();$("checkOut").innerHTML=""}
function settle(){for(let i=0;i<40;i++)tick(3)}

/* ---------- valve piping drill: the class textbook's (Ch. 2) Figures 2-11 (mixing) and 2-12 (diverting) ---------- */
const EQN={conv:"HW converter",boiler:"HW boiler",chiller:"CW chiller",hwcoil:"HW coil",cwcoil:"CW coil"};
const FIGS=[];["mixing","diverting"].forEach(v=>["conv","boiler","chiller","hwcoil","cwcoil"].forEach(eq=>["DA","RA"].forEach(act=>FIGS.push({eq,valve:v,act}))));
const heatingEq=eq=>eq==="conv"||eq==="boiler"||eq==="hwcoil";
/* the rule: heating failsafe heat = NO to the load + DA; bypass = NC + RA. Cooling: failsafe cooling = NO + RA; bypass = NC + DA */
const failsafeOf=f=>{const h=heatingEq(f.eq);const toLoad=h?f.act==="DA":f.act==="RA";return toLoad?(h?"Heat":"Cooling"):"Bypass"};
function figBuild(f,solved){const r=supply();const h=heatingEq(f.eq),coil=/coil/.test(f.eq);
 const rm=A("room",980,300,"Room",{T:h?66:77,gain:h?1500:9000});const ts=A("tstat",1020,330,"Thermostat",{act:solved?f.act:(h?"RA":"DA"),sp:h?72:74});
 const term=A("fcoil",1120,430,coil?(h?"HW coil":"CW coil"):"Load (fan coil)");
 /* every plant is placed so its SUPPLY port sits at (200,560) */
 let src;if(f.eq==="conv")src=A("conv",50,536,"HW converter",{Tb:180});else if(f.eq==="boiler"||f.eq==="hwcoil")src=A("boiler",80,530,f.eq==="hwcoil"?"HW plant":"HW boiler",{Tb:180});else src=A("chiller",40,534,f.eq==="cwcoil"?"CW plant":"CW chiller",{Tb:44});
 const toLoad=failsafeOf(f)!=="Bypass";const LP=toLoad?"NO":"NC",BP=toLoad?"NC":"NO";// valve port toward the plant or coil, and toward the bypass
 const nm=f.valve==="mixing"?"3-way mixing valve":"3-way diverting valve";const sol=[];// links the student has to make: [a,ap,b,bp,pts]
 /* layouts drawn so the solved piping has no (or one) crossing: the plant or coil port is on the side, the bypass port on the bottom */
 const lay=(mir)=>solved?(mir?(LP==="NC"?"mir":"mirswap"):(LP==="NC"?"std":"swap")):(mir?"mir":"std");
 let v;
 if(!coil&&f.valve==="mixing"){// on the supply leaving the plant
  v=A("v3",420,464,nm,{body:"mixing",lay:lay(false),spring:"4-8"});const pu=A("pump",620,514,"Pump");const t1=A("tee",455,700,"Bypass tee",{up:true});
  sol.push([src,"S",v,LP],[t1,"C",v,BP],[v,"COM",pu,"IN"]);L(pu,"OUT",term,"W1",[{x:900,y:560}]);L(term,"W2",t1,"B",[{x:1270,y:720}]);L(t1,"A",src,"R")}
 else if(!coil){// on the return going back to the plant
  v=A("v3",345,370,nm,{body:"diverting",lay:lay(false),spring:"4-8"});const pu=A("pump",620,514,"Pump");const t1=A("tee",380,540,"Bypass tee",{up:true});
  L(src,"S",t1,"A");L(t1,"B",pu,"IN");L(pu,"OUT",term,"W1",[{x:900,y:560}]);
  sol.push([term,"W2",v,"COM",[{x:1270,y:400},{x:950,y:400}]],[v,LP,src,"R",[{x:250,y:466}]],[v,BP,t1,"C"])}
 else if(f.valve==="mixing"){// on the coil return
  const pu=A("pump",300,514,"Pump");const t1=A("tee",480,540,"Bypass tee");v=A("v3",560,624,nm,{body:"mixing",lay:lay(true),spring:"4-8"});
  L(src,"S",pu,"IN");L(pu,"OUT",t1,"A");L(t1,"B",term,"W1",[{x:900,y:560}]);
  sol.push([term,"W2",v,LP,[{x:1270,y:720}]],[t1,"C",v,BP,[{x:500,y:790},{x:615,y:790}]],[v,"COM",src,"R",[{x:300,y:720}]])}
 else{// on the coil supply
  const pu=A("pump",300,514,"Pump");v=A("v3",440,464,nm,{body:"diverting",lay:lay(true),spring:"4-8"});const t1=A("tee",475,700,"Bypass tee",{up:true});
  L(src,"S",pu,"IN");L(term,"W2",t1,"B",[{x:1270,y:720}]);L(t1,"A",src,"R");
  sol.push([pu,"OUT",v,"COM"],[v,LP,term,"W1",[{x:900,y:560}]],[v,BP,t1,"C"])}
 if(solved)sol.forEach(([a,ap,b,bp,pts])=>L(a,ap,b,bp,pts));
 L(r,"OUT",ts,"M",[{x:560,y:200},{x:980,y:260}]);L(ts,"B",v,"A",[{x:1078,y:500},{x:960,y:500},{x:v.x+55,y:v.y-50}]);
 return {v,ts,src,term,sol}}
function figLoad(i,solved){const f=FIGS[i];snapshot();reset();figBuild(f,solved);settle();save();render();
 say(`Figure 2-${f.valve==="mixing"?11:12}: ${EQN[f.eq]}, ${f.valve} valve, ${f.act} thermostat. Failsafe: ${failsafeOf(f)}.`);$("checkOut").innerHTML=""}
let drill=null;
function drillPrompt(){const eq=$("drEquip").value,valve=$("drValve").value,g=$("drGiven").value;
 $("drTask").innerHTML=`Pipe the <b>${valve}</b> valve on the <b>${EQN[eq]}</b>${g==="random"?"":` so it fails to <b>${g==="load"?(heatingEq(eq)?"heat":"cooling"):"bypass"}</b>`}, then set the thermostat action.`}
function drillLoad(answer){const eq=$("drEquip").value,valve=$("drValve").value;let g=$("drGiven").value;if(g==="random")g=Math.random()<.5?"load":"bypass";
 const h=heatingEq(eq);const act=g==="load"?(h?"DA":"RA"):(h?"RA":"DA");const f={eq,valve,act};snapshot();reset();const b=figBuild(f,answer);drill={f,vId:b.v.id,tsId:b.ts.id,want:g};settle();save();render();
 const fs=g==="load"?(h?"heat":"cooling"):"bypass";
 $("drTask").innerHTML=answer?`Answer shown: ${valve} valve on the ${EQN[eq]}, failsafe ${fs}: the ${eq.includes("coil")?"coil":"plant"} is on the <b>${g==="load"?"NO":"NC"}</b> port and the thermostat is <b>${act}</b>. Press Air off to see it fail ${fs}.`:
  `Failsafe <b>${fs}</b>. Connect the three open valve ports (NO, NC, COM) to the tee or equipment ports that need them, set the thermostat's action on its card, then press Check.`;
 $("checkOut").innerHTML=""}
function drillCheck(){const v=drill&&byId(drill.vId),ts=drill&&byId(drill.tsId);if(!v||!ts){drill=null;showCheck([["warn","Load a drill first (Load drill or Show answer)."]]);return}const out=[];
 const open=["NO","NC","COM"].filter(pt=>!links.some(l=>l.k==="water"&&(l.a.p===v.id&&l.a.t===pt||l.b.p===v.id&&l.b.t===pt)));
 if(open.length){out.push(["bad",`The valve's ${open.join(", ")} port${open.length>1?"s are":" is"} not piped yet.`]);showCheck(out);return}
 const fa=failAnalysis(v);if(!fa){out.push(["bad","No water flows through the valve: check the piping makes a loop through the pump."]);showCheck(out);return}
 const h=heatingEq(drill.f.eq);const fs=fa.toLoad?(h?"heat":"cooling"):"bypass",want=drill.want==="load"?(h?"heat":"cooling"):"bypass";
 out.push([fs===want?"ok":"bad",`On loss of air this valve fails to ${fs}${fs===want?", as asked":`, but the task wants ${want}. Swap the NO and NC piping`}. (The ${fa.ex.label} is on the ${fa.toLoad?"NO":"NC"} side.)`]);
 const need=fa.toLoad===h?"DA":"RA";out.push([ts.st.act===need?"ok":"bad",`Thermostat ${ts.st.act}: ${ts.st.act===need?"correct":"wrong, it needs "+need}. With the ${fa.toLoad?"NO":"NC"} port to the ${h?"heat":"cooling"}, a warmer room must ${need==="DA"?"raise":"lower"} the branch.`]);
 const bd=bodyCheck(v);if(bd)out.push(bd);showCheck(out)}

/* ---------- failsafe analysis: which exchanger a valve controls, and where it goes with no air ---------- */
function failAnalysis(v){const xs=[0,1];const res=xs.map(x=>{const st={open:v.type==="v3"?x:(v.st.normal!=="NC"?1-x:x)};const s=flowSolve("water",{p:v,st});const m=new Map();s.el.forEach(e=>{if(e.heat&&(e.heat.src||e.heat.room||e.heat.coilW))m.set(e.part.id,Math.abs(e.q))});return m});
 let best=null,bd=0.05;res[0].forEach((q0,id)=>{const q1=res[1].get(id)||0;if(Math.abs(q0-q1)>bd){bd=Math.abs(q0-q1);best=id}});if(!best)return null;
 const ex=byId(best),q0=res[0].get(best),q1=res[1].get(best)||0;return {ex,q0,q1,toLoad:q0>q1,heating:exHeating(ex)}}
function exHeating(ex){if(ex.type==="boiler"||ex.type==="conv")return true;if(ex.type==="chiller")return false;
 const W=flowSolve("water");const comp=new Set([ex.id]);let grew=true;while(grew){grew=false;W.el.forEach(e=>{if(comp.has(e.part.id))return;const k=[...comp].some(id=>W.el.some(f=>f.part.id===id&&(f.a===e.a||f.a===e.b||f.b===e.a||f.b===e.b)&&f.a&&f.b&&e.a&&e.b));if(k){comp.add(e.part.id);grew=true}})}
 const ty=[...comp].map(id=>byId(id).type);const hot=ty.includes("boiler")||ty.includes("conv"),cold=ty.includes("chiller");if(hot&&!cold)return true;if(cold&&!hot)return false;return null}
function bodyCheck(v){if(!lastW)return null;const els=lastW.el.filter(e=>e.part===v);const q=pt=>els.filter(e=>e.pb===pt).reduce((s,e)=>s+e.q,0);// flow from COM into NO/NC side
 const qn=q("NO"),qc=q("NC");if(Math.abs(qn)+Math.abs(qc)<0.2)return null;const asMix=qn<=0.05&&qc<=0.05,asDiv=qn>=-0.05&&qc>=-0.05;
 if(v.st.body==="mixing"&&asDiv&&!asMix)return ["warn","Water enters this mixing valve at COM and leaves by NO and NC: that's diverting. Use a diverting body here, or move the valve."];
 if(v.st.body==="diverting"&&asMix&&!asDiv)return ["warn","Water enters this diverting valve at NO and NC and leaves at COM: that's mixing. Use a mixing body here, or move the valve."];
 return ["ok",`Flow direction matches the ${v.st.body} body.`]}

/* ---------- check my build ---------- */
function signalTargets(p,port,sign){const N=nets("air");const out=[];const seen=new Set();const q=[[N.net.get(K(p.id,port)),sign,p.label]];
 const relIn={rev:{P:-1},booster:{P:1},ratio:{P:1},avg:{A:1,C:1},hisel:{A:1,C:1},losel:{A:1,C:1}};
 while(q.length){const [n,s]=q.shift();if(seen.has(n+":"+s))continue;seen.add(n+":"+s);
  N.members[n].forEach(k=>{const [pid,pt]=k.split(":");const x=byId(pid);if(!x||x===p&&pt===port)return;
   if(["v2","v3","damper"].includes(x.type)&&pt==="A"||x.type==="pe"&&pt==="P")out.push({dev:x,sign:s});
   const ri=relIn[x.type];if(ri&&ri[pt])q.push([N.net.get(K(x.id,"B")),s*ri[pt]]);
   if(x.type==="ep"&&(pt==="NC"||pt==="NO"))q.push([N.net.get(K(x.id,"C")),s]);
   if(x.type==="swr"&&(pt==="X"||pt==="Y"))q.push([N.net.get(K(x.id,"C")),s]);
   if(["restrictor","needle","shutoff","check"].includes(x.type))q.push([N.net.get(K(x.id,pt==="A"?"B":"A")),s])})}
 return out}
function runCheck(){const out=[];const L=linkedPorts();const has=t=>parts.some(p=>p.type===t);
 if(has("comp")&&!has("dryer"))out.push(["warn","No air dryer. Water from the compressor will reach the tubing and plug restrictors and nozzles (UFGS 15910N calls for a refrigerated dryer)."]);
 parts.forEach(p=>{const t=p.type,s=p.st;const P=port=>portP.get(K(p.id,port))||0;const lk=port=>L.has(K(p.id,port));
  if(["tstat","rc","rev","avg","hisel","losel","booster","ratio","grad","ip"].includes(t)&&!(t==="tstat"&&s.pipes===1)){if(!lk("M"))out.push(["bad",`${p.label}: its M (main) port has no air line.`]);else if(P("M")<10&&!window.__airOff)out.push(["bad",`${p.label}: only ${P("M").toFixed(1)} psi at M. It needs main air (about 20 psi).`])}
  if(["tstat","rc","rev","avg","hisel","losel","booster","ratio","grad","ip","v2","v3","damper","pe"].includes(t)){const hi=T[t].ports.filter(q=>q[4]==="air"&&q[1]!=null).map(q=>P(q[0])).reduce((a,b)=>Math.max(a,b),0);if(hi>25.5)out.push(["bad",`${p.label}: ${hi.toFixed(0)} psi on its ports. That's tank pressure; thermostats are rated 25 psi and actuators 30 psi. Feed it from the PRV.`])}
  if(t==="tstat"&&s.pipes===1){const N=nets("air");const n=N.net.get(K(p.id,"B"));const ok=N.members[n].some(k=>{const x=byId(k.split(":")[0]);return x.type==="restrictor"});out.push(ok?["ok",`${p.label}: one-pipe, fed through a restrictor.`]:["bad",`${p.label}: a one-pipe thermostat needs main air fed into its B line through a 0.005 in. restrictor.`])}
  if(/^x/.test(t)){const N=nets("air");const n=N.net.get(K(p.id,"B"));const ok=N.members[n].some(k=>{const [pid,pt]=k.split(":");const x=byId(pid);return x.type==="restrictor"||x.type==="rc"&&pt==="CV"});if(!ok)out.push(["bad",`${p.label}: a transmitter needs restricted supply air: a 0.007 in. restrictor from main, or the CV port of a receiver-controller.`])}
  if(["v2","v3","damper"].includes(t)&&!lk("A"))out.push(["warn",`${p.label}: actuator not connected to any signal.`]);
  if(["v2","v3","damper"].includes(t)&&lk("A")){const N=nets("air");const n=N.net.get(K(p.id,"A"));if(N.members[n].some(k=>{const [pid,pt]=k.split(":");const x=byId(pid);return x&&(x.type==="prv"||x.type==="prv2")&&pt==="OUT"}))out.push(["warn",`${p.label}: its actuator is fed straight from main air, so it just sits at one end of its stroke. Put a thermostat or controller between the main and the actuator.`])}
  if(["tstat","rc"].includes(t)&&!signalTargets(p,"B",1).length)out.push(["warn",`${p.label}: its B (branch) output drives nothing. Pipe B to a valve, damper or relay.`]);
  if(["v2","v3","damper"].includes(t)&&s.pos&&!lk("M"))out.push(["bad",`${p.label}: the positioner needs main air on M.`]);
  if(t==="pe"&&!lk("W")&&!lk("Bk"))out.push(["warn",`${p.label}: neither contact is wired to anything.`]);
  if(["pump","fan","boiler","chiller"].includes(t)&&s.hoa==="auto"&&!lk("E"))out.push(["warn",`${p.label} is on Auto but nothing is wired to its ${t==="fan"?"START":"ENABLE"} input, so it never runs.`]);
  if(t==="v3"){const bd=bodyCheck(p);if(bd&&bd[0]!=="ok")out.push(bd)}
  if(t==="damper"){const D=nets("duct");const n1=D.net.get(K(p.id,"D1")),n2=D.net.get(K(p.id,"D2"));const oaSide=[n1,n2].some(n=>D.members[n].some(k=>byId(k.split(":")[0]).type==="louver"));
   const fs=s.normal==="NO"?"open":"closed";out.push([oaSide&&s.normal==="NO"?"warn":"ok",`${p.label}: fails ${fs} on loss of air${oaSide?(s.normal==="NO"?". An outdoor-air or exhaust damper that fails open lets freezing air in; outdoor and exhaust dampers are normally NC.":" (outdoor or exhaust side: closed protects the coils)."):"."}`])}});
 /* controllers to valves: action vs failsafe */
 parts.filter(p=>p.type==="tstat"||p.type==="rc").forEach(c=>{const act=c.type==="tstat"?(c.st._act||c.st.act):c.st.act;const cs=act==="DA"?1:-1;
  signalTargets(c,"B",1).forEach(({dev,sign})=>{if(dev.type==="damper"||dev.type==="pe")return;const fa=failAnalysis(dev);if(!fa){out.push(["warn",`${dev.label}: no water flows through it, so its failsafe can't be checked. Pipe it into a loop with a running pump.`]);return}
   const h=fa.heating;const fsName=dev.type==="v3"?"to "+(fa.toLoad?(h===false?"cooling":h?"heat":"the load"):"bypass"):(fa.toLoad?"open":"closed");
   if(h==null){out.push(["warn",`${dev.label}: fails ${fsName}. Can't tell if it is heating or cooling (no boiler or chiller in its loop).`]);return}
   const dLoad=fa.toLoad?-1:1;const good=dLoad*cs*sign*(h?1:-1)<0;const via=sign<0?" through a reversing relay":"";
   out.push([good?"ok":"bad",`${dev.label}: fails ${fsName} on loss of air. ${c.label} is ${act}${via}: ${good?(h?"a warmer room cuts the heat. Correct.":"a warmer room adds cooling. Correct."):(h?"a warmer room ADDS heat, so the room runs away hot. Use "+(act==="DA"?"RA":"DA")+", swap the NO/NC piping, or add a reversing relay.":"a warmer room CUTS cooling, so the room runs away hot. Use "+(act==="DA"?"RA":"DA")+", swap the NO/NC piping, or add a reversing relay.")}`])});
  const tg=signalTargets(c,"B",1).filter(x=>x.dev.type!=="damper"&&x.dev.type!=="pe");
  /* the branch range a device strokes over: its positioner range if it has one, else its bare spring range */
  const rng=d=>d.st.pos?[d.st.pstart??3,(d.st.pstart??3)+(+d.st.pspan||12)]:(SPRINGS[d.st.spring]||[3,7]);const rs=d=>d.st.pos?`positioner ${rng(d)[0]} to ${rng(d)[1]} psig`:`spring ${d.st.spring} psig`;
  if(tg.length===1&&["v2","v3"].includes(tg[0].dev.type)){const d=tg[0].dev,r=rng(d);if(r[0]>9.5||r[1]<6.5)out.push(["warn",`${d.label} strokes over ${r[0]} to ${r[1]} psig, but ${c.label} sends about 8 psi at setpoint. The room will settle well away from setpoint. Pick a range that brackets 8 psi (for example 4 to 8 or 3 to 7 psig).`])}
  for(let i=0;i<tg.length;i++)for(let j=i+1;j<tg.length;j++){const a=tg[i].dev,b=tg[j].dev;const ra=rng(a),rb=rng(b);const fa=failAnalysis(a),fb=failAnalysis(b);
   if(fa&&fb&&fa.heating!=null&&fb.heating!=null&&fa.heating!==fb.heating&&tg[i].sign===tg[j].sign){if(Math.max(ra[0],rb[0])<Math.min(ra[1],rb[1]))out.push(["bad",`${a.label} (${rs(a)}) and ${b.label} (${rs(b)}) overlap: heating and cooling can both be open at once. Use 3 to 7 and 9 to 13 psig for a 2 psi deadband (UFC 3-410-02A).`]);
    else if(a.st.pos&&b.st.pos)out.push(["ok",`${a.label} and ${b.label} are sequenced by their positioners with a ${(Math.max(ra[0],rb[0])-Math.min(ra[1],rb[1])).toFixed(0)} psi deadband.`]);
    else out.push(["warn",`${a.label} and ${b.label} have a ${(Math.max(ra[0],rb[0])-Math.min(ra[1],rb[1])).toFixed(0)} psi deadband on bare springs. Spring ranges shift with the force of the water on the plug, so the deadband can close up. UFC 3-410-02A calls for positive positioners on actuators that are sequenced.`])}}});
 if(!parts.length)out.push(["warn","Nothing to check yet. Build or load a system first."]);else if(!out.length)out.push(["ok","No problems found by the checks this trainer runs."]);
 showCheck(out)}
function showCheck(out){const ic={ok:"✓",warn:"!",bad:"✗"};$("checkOut").innerHTML=`<h3>Check</h3><ul class="chk">${out.map(([l,m])=>`<li class="${l}"><b>${ic[l]}</b> ${esc(m)}</li>`).join("")}</ul>`;$("checkOut").scrollIntoView({behavior:"smooth",block:"nearest"})}

/* ---------- troubleshooting (service calls) ---------- */
const FAULTS=[
 {id:"prvLow",on:"prv",x:["heat","seq"],c:"The office is roasting and the heating valve never closes.",why:"Main air is only 6 psi, so the branch can't rise high enough to close the NO valve. The tank is fine: the PRV is set or failed low."},
 {id:"prvOpen",on:"prv",x:["heat","cool","seq","reset","ahu"],c:"Hissing from the thermostat and the room is out of control after the weekend.",why:"The PRV failed wide open: tank pressure (70 to 90 psi) is on the main line. Thermostats are rated 25 psi; the diaphragm ruptured and now bleeds."},
 {id:"welded",on:"comp",x:["heat","cool","seq","reset","ahu","dn"],c:"The compressor never shuts off and something in the mechanical room keeps popping.",why:"The pressure switch contacts are welded: the compressor runs past cut-out until the tank relief valve opens."},
 {id:"weak",on:"comp",x:["ahu"],c:"The control air compressor runs almost all the time.",why:"Worn compressor valves: it pumps far less air than it should, so it runs nearly nonstop to keep up. Check run time against the building's air use and look for leaks too."},
 {id:"leak",tube:"branch",x:["heat","dn"],c:"The room is too hot and the heating never seems to back off.",why:"The branch tube is leaking. The thermostat can't build branch pressure, so the NO heating valve stays open. Branch at the thermostat is low; a gauge at the valve reads the same low pressure."},
 {id:"kink",tube:"branch",x:["heat","cool"],c:"The valve barely moves no matter what the thermostat does.",why:"The branch tube is kinked. Pressure at the thermostat is right, but the actuator side lags far behind. Compare a gauge at each end."},
 {id:"cal",on:"tstat",x:["heat","cool","seq","dn"],c:"The room always runs about 4°F colder than the thermostat setting (heating).",why:"The thermostat is out of calibration (its element reads 4°F high). At setpoint it should read 8 psi; recalibrate it."},
 {id:"action",on:"tstat",x:["heat","cool"],c:"Since a thermostat was replaced the room swings to the extreme and stays there.",why:"The replacement thermostat is the wrong action. A warmer room moves the valve the wrong way: the room runs away."},
 {id:"diaphragm",on:"v2",x:["heat","cool","seq"],c:"The valve doesn't respond and the branch pressure is low everywhere.",why:"The valve actuator diaphragm is ruptured: it bleeds the branch down and the valve sits at its spring (normal) position."},
 {id:"overlap",on:"v2",x:["seq"],c:"The space is comfortable but the energy bill is way up; both coils feel warm and cold at the same time.",why:"The cooling valve was replaced with a 3 to 7 psi spring: it overlaps the heating valve's 3 to 7 psi range, so heating and cooling fight. Use 9 to 13 psi."},
 {id:"peSet",on:"pe",x:["reset"],oa:70,c:"It's a warm spring day, but the boiler and pump keep running.",why:"The warm weather PE switch is set 8 psi too high. Its R-B contact makes on a pressure fall to the setpoint and only breaks on a rise to setpoint plus differential (Honeywell P658). The outdoor signal never gets that high now, so R-B never breaks and the pump and boiler stay enabled all summer."},
 {id:"epCoil",on:"ep",x:["ahu"],c:"The outdoor air damper never opens, even with the fan running.",why:"The EP valve coil is burned open. The damper signal never gets past it, so the NC outdoor damper stays at its spring position (closed)."},
 {id:"linkage",on:"damper",x:["ahu"],c:"Mixed air temperature never changes, but the actuator moves.",why:"The outdoor damper linkage slipped: the actuator strokes but the blades stay put."},
 {id:"pump",on:"pump",x:["heat","reset","dn"],c:"No heat anywhere and the boiler cycles on its own.",why:"The circulator failed. No flow: the valve and thermostat are fine but no hot water reaches the coil."},
 {id:"boilerLock",on:"boiler",x:["heat","reset","dn","ahu"],c:"No heat; the boiler display shows a lockout.",why:"The boiler is locked out on its high limit. Reset it, then find out why (low flow, failed circulator)."},
 {id:"xmtr",on:"xwell",x:["reset"],c:"The building is too hot: the mixing valve sends full boiler water no matter how warm it gets.",why:"The supply water transmitter failed (output near 0 psi). The receiver-controller thinks the water is ice cold and drives the valve full to the boiler."},
 {id:"dryer",on:"dryer",x:["heat","reset","ahu"],c:"Water in the filter bowl, and the zones are drifting.",why:"The air dryer failed. Wet air is reaching the tubing; restrictors and nozzles will plug. Fix the dryer, then blow down the lines."}
];
let ts=null;
function tsStart(fid){const sys=$("tsSys").value;const opts=FAULTS.filter(f=>f.x.includes(sys));const f=opts.find(x=>x.id===fid)||opts[Math.floor(Math.random()*opts.length)];
 snapshot();reset();Tout=f.oa??EX[sys].oa??30;$("outT").value=Tout;$("outTv").textContent=Tout+"°F";EX[sys].f();
 if(f.tube){const t=parts.find(p=>p.type==="tstat");const l=links.find(l=>l.k==="air"&&(l.a.p===t.id&&l.a.t==="B"||l.b.p===t.id&&l.b.t==="B")&&parts.find(p=>p.id===(l.a.p===t.id?l.b.p:l.a.p)).type!=="gauge");if(f.id==="leak")l.leak="big";else l.kink=true}
 else{const p=parts.find(p=>p.type===f.on&&(f.id!=="overlap"||p.st.normal==="NC"));if(f.id==="overlap"){p.st.spring="3-7"}else{p.st.fault=f.id;if(f.id==="linkage")p.st.stuckAt=0}}
 if(f.id==="weak"){const c=parts.find(p=>p.type==="comp");portP.set(K(c.id,"T"),c.st.cutIn+1)}
 settle();for(let i=0;i<30;i++)tick(10);parts.forEach(p=>{if(p.type==="comp"){p.st.hrs=0;p.st.on=0}});
 ts={f,sys,tries:0,start:simT};const ch=FAULTS.filter(x=>x.x.includes(sys));
 $("tsCall").innerHTML=`<p><b>Customer:</b> “${esc(f.c)}”</p><p class="note">Tap tubes to read pressures, open part cards, add test gauges, try Air off. Then pick the cause.</p>`;
 $("tsAns").innerHTML=ch.sort(()=>Math.random()-.5).map(x=>`<option value="${x.id}">${esc(faultName(x))}</option>`).join("");$("tsBox").hidden=false;$("tsRes").innerHTML="";save();render()}
function faultName(f){return ({prvLow:"PRV set or failed low",prvOpen:"PRV failed wide open",welded:"Compressor pressure switch welded",weak:"Compressor worn (low output)",leak:"Branch tube leaking",kink:"Branch tube kinked",cal:"Thermostat out of calibration",action:"Thermostat wrong action",diaphragm:"Valve diaphragm ruptured",overlap:"Valve spring ranges overlap",peSet:"PE switch set wrong",epCoil:"EP valve coil burned",linkage:"Damper linkage slipped",pump:"Pump failed",boilerLock:"Boiler high limit lockout",xmtr:"Transmitter failed",dryer:"Air dryer failed"})[f.id]}
function tsSubmit(){if(!ts)return;const a=$("tsAns").value;ts.tries++;if(a===ts.f.id){const score=Math.max(0,100-(ts.tries-1)*20);$("tsRes").innerHTML=`<p class="ok"><b>Correct.</b> ${esc(ts.f.why)}</p><p>Score: <b>${score}</b> (${ts.tries} ${ts.tries>1?"tries":"try"}).</p>`;say(`Service call solved: ${faultName(ts.f)}. Score ${score}.`);ts=null}
 else $("tsRes").innerHTML=`<p class="bad">Not that. Keep checking (−20).</p>`}
function tsGive(){if(!ts)return;$("tsRes").innerHTML=`<p><b>Answer: ${esc(faultName(ts.f))}.</b> ${esc(ts.f.why)}</p>`;ts=null}

/* ---------- loop ---------- */
let last=performance.now(),acc=0;
function frame(now){try{const dt=Math.min(0.25,(now-last)/1000);last=now;acc+=dt;
 if(acc>=0.12){const a=acc;acc=0;if(running)tick(a*speed);dashOff=(dashOff+6)%1400;
  if(!drag)render();const rd=$("sheetRd");if(rd&&!$("sheet").hidden){const p=byId(sel);const l=links.find(x=>x.id===sel);rd.textContent=p?readLine(p):l?linkRead(l):""}}}
 catch(e){console.error(e)}finally{requestAnimationFrame(frame)}}

/* ---------- start ---------- */
speed=+$("speed").value||1;zoom=innerWidth<700?0.7:innerWidth<1100?0.7:0.9;applyZoom();
try{const t=(localStorage.getItem("hvac-theme")||localStorage.getItem("wt-theme"));if(t)document.documentElement.dataset.theme=t}catch(e){}
renderPalette();
$("exSel").innerHTML=Object.entries(EX).map(([k,e])=>`<option value="${k}">${esc(e.n)}</option>`).join("");
$("figList").innerHTML=FIGS.map((f,i)=>`<button class="btn sm" data-fig="${i}">2-${f.valve==="mixing"?11:12} · ${EQN[f.eq]} · ${f.act} → ${failsafeOf(f)}</button>`).join("");
/* a saved board from an older build, or a corrupted one, must not brick the page: check every part and line, drop bad lines */
function validSave(s){if(!s||!Array.isArray(s.parts)||!Array.isArray(s.links)||!Number.isInteger(s.nid))return null;const ids=new Set();
 for(const p of s.parts){if(!p||!T[p.type]||typeof p.id!=="string"||!/^p\d+$/.test(p.id)||ids.has(p.id)||!isFinite(p.x)||!isFinite(p.y)||!p.st||typeof p.st!=="object")return null;ids.add(p.id);if(typeof p.label!=="string")p.label=T[p.type].name}
 const okEnd=e=>e&&ids.has(e.p)&&portsOf(s.parts.find(p=>p.id===e.p)).some(q=>q[0]===e.t);
 const links=s.links.filter(l=>l&&typeof l.id==="string"&&/^l\d+$/.test(l.id)&&["air","water","duct","elec"].includes(l.k)&&okEnd(l.a)&&okEnd(l.b)&&(l.pts==null||Array.isArray(l.pts)&&l.pts.every(q=>q&&isFinite(q.x)&&isFinite(q.y))));
 return {parts:s.parts,links,nid:s.nid,Tout:isFinite(s.Tout)?+s.Tout:30}}
let loaded=false;try{const s=validSave(JSON.parse(localStorage.getItem("pn-board")||"null"));if(s){parts=s.parts;links=s.links;nid=s.nid;Tout=s.Tout;tick(0.1);loaded=true}}catch(e){parts=[];links=[];loaded=false}
if(!loaded){EX.heat.f();settle()}
$("outT").value=Tout;$("outTv").textContent=Tout+"°F";drillPrompt();
render();requestAnimationFrame(frame);
if(innerWidth<700){const w=$("boardWrap");w.scrollLeft=420*zoom;w.scrollTop=250*zoom}/* phones: start on the thermostat and valve */
window.__pn={tsStart,FAULTS,get ts(){return ts},get drill(){return drill},validSave,setVal,T,EX,FIGS,get parts(){return parts},get links(){return links},tick,loadEx,figLoad,runCheck,failAnalysis,portP,portT,addPart,L,reset,render,figBuild,drillLoad,drillCheck,failsafeOf,setTout:v=>{Tout=v},byId,signalTargets};

/* ---------- disclaimer + feedback (FB-Enable) ---------- */
const FEEDBACK={form:"https://docs.google.com/forms/d/e/1FAIpQLScaqpadGdwDY_CanACDH3X_ZAQ44LzrCwDYcaxIuaxYk6A5UA/viewform",entry:"entry.249128714"};
const DISC_VER="1";
let CM=null,cmState="off";
(async()=>{try{if(window.claude&&window.claude.use){CM=await window.claude.use("comments");if(CM){try{cmState=await CM.canSendToClaude()}catch(e){cmState="off"}}}}catch(e){CM=null}})();
async function refreshFb(){if(CM){try{cmState=await CM.canSendToClaude()}catch(e){cmState="off"}}const to=CM&&cmState==="available";$("fbTo").textContent=to?"Sends straight to Claude as a comment on this page.":"No sign-in needed.";$("fbSend").textContent=to?"Send to Claude":"Send"}
async function sendFb(){const msg=$("fbMsg").value.trim();if(!msg){$("fbStatus").textContent="Please write something first.";return}
 const text=`[${$("fbType").value}] ${msg}\n\nFrom: ${$("fbName").value.trim()||"anonymous"}\nContext: Pneumatic Builder, ${parts.length} parts, ${links.length} lines, ${navigator.userAgent}`;
 $("fbSend").disabled=true;$("fbStatus").textContent="Sending...";
 try{if(CM&&cmState==="available"){try{const anchor=await CM.anchorFor($("boardWrap"));await CM.sendToClaude({anchor,text:text.slice(0,3900)});$("fbStatus").textContent="Sent to Claude.";$("fbMsg").value="";setTimeout(()=>$("fb").hidden=true,1500);return}
   catch(e){if(e&&e.code==="consent_required"){$("fbStatus").textContent="Not sent: allow comments for this page when asked, then press Send again.";return}
    if(e&&!["claude_unavailable","capability_removed","forbidden"].includes(e.code)){$("fbStatus").textContent=`Couldn't send to Claude (${e.code||"error"}). Press Send again to use the form.`;cmState="off";return}cmState="off"}}
  const body=new URLSearchParams();body.append(FEEDBACK.entry,"[Pneumatics] "+text);await fetch(FEEDBACK.form.replace(/\/viewform.*$/,"/formResponse"),{method:"POST",mode:"no-cors",body});
  $("fbStatus").textContent="Thanks, it was sent.";$("fbMsg").value="";setTimeout(()=>$("fb").hidden=true,1200)}
 catch(e){$("fbStatus").innerHTML=`Couldn't send from here. <a href="${FEEDBACK.form}" target="_blank" rel="noopener">Open the feedback form</a>.`}finally{$("fbSend").disabled=false}}
document.addEventListener("click",e=>{const id=e.target.id;
 if(id==="discOk"){$("disc").hidden=true;try{localStorage.setItem("pn-disc",DISC_VER)}catch(_){}}
 else if(id==="about")$("disc").hidden=false;
 else if(id==="feedback"){$("fbStatus").textContent="";refreshFb();$("fb").hidden=false;$("fbMsg").focus()}
 else if(id==="fbCancel")$("fb").hidden=true;else if(id==="fbSend")sendFb()});
{let seen=null;try{seen=localStorage.getItem("pn-disc")}catch(_){}if(seen!==DISC_VER)$("disc").hidden=false}
/* Escape closes the Feedback and message boxes, and the About box once the disclaimer has been accepted */
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;let ok=null;try{ok=localStorage.getItem("pn-disc")}catch(_){}
 for(const id of ["fb","modal"])if(!$(id).hidden){$(id).hidden=true;e.stopImmediatePropagation();return}
 if(!$("disc").hidden&&ok===DISC_VER){$("disc").hidden=true;e.stopImmediatePropagation()}},true);
})();
