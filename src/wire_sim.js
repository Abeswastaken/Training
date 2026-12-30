/* ============ WIRING BOARD: the electricity on one board. No page code in here, so a test can run on a copy ============
 Everything is worked out the way a circuit works: every terminal has a voltage, every wire a current, and the parts react to them.
 B=mkBoard()                         one board: its parts, its wires, and the machine they run (B.env: temperatures and pressures)
 B.add(type,x,y,label,state)         puts a part down.  B.join(part,terminal,part,terminal,color,via) runs a wire
 B.tick(seconds)                     lets time pass.  B.run(seconds) the same for a longer time
 B.after(seconds,f)                  does f(B) when that much time has passed
 B.each=f                            f(B) is called after every small step of time. When it gives true, the tick ends there, however much time is left
 B.volts(P,Q) B.ohms(P,Q) B.uf(P,Q)  what a meter reads between two points. A point is "partId:TERMINAL", or "~wireId" for a wire end that hangs loose
 B.amps(wire)                        what a clamp meter reads around one wire
 B.dcV(P,Q) B.dcA(wire)              the same for direct current: volts between two points, plus or minus, and amps
 B.meg(P,Q,V,min) B.diode(P,Q)       what a megohmmeter reads after so many minutes with V volts, and the diode test from P to Q
 B.changed()                         call it after a change to parts or wires: who is joined to whom is worked out again
 Wires: {id,a:{p,t},b:{p,t},c:color,via:[{x,y}],off:"a"|"b" pulled off at that end,open:true broken inside,bad: ohms of a bad splice,sh: id of the wire it is chafed against,lock:true can't be taken away}

 A part tells what it is made of in T[type].el(p,c). The names are its terminals, "_x" is a point inside it:
  c.z(a,b,{r,x,dc,...})     a load: ohms and reactance on AC, ohms on DC (left out: the same as r, null: open)
  c.sw(a,b,closed,{r,...})  a contact
  c.cap(a,b,uF)             a capacitor
  c.src(a,b,V,deg,r,x)      a source
  c.xf(a,b,x,y,n,r,x,m)     a transformer: a-b to x-y with n turns out for one turn in, r and x of the windings, m what it takes with no load (siemens)
  c.mot(run,com,start,M,w)  a motor with two windings, turning at w of its magnetic field (0 to 1)
  c.mot3([[a,b,phase,share,lost],..],M,w)  a 3-phase motor: each coil at its own two points, phase 0 to 2, share of the copper of its phase (1, or 1/2 when a phase has two halves),
                                 lost: the part of its turns that are shorted
  c.dc(a,b,ohms)            something only an ohmmeter sees
  c.src(..,{f:Hz,pk})        a source that makes its own frequency, as a drive does. Everything it reaches works with it. pk: how much more a meter without a filter reads
  c.dcv(a,b,V,ohms)         a DC source, plus at a          c.dci(a,b,A,V)  one that pushes so many amps out at a, with V volts at the most
  c.loop(a,b,A,V)           takes so many amps of direct current from a to b as long as there are V volts across it. None the other way round
  c.ins(a,b,M,{abs,vb})     insulation: megohms. abs: how much more current it takes in the first minute, vb: volts it doesn't stand
  c.dio(a,b,V)              a diode from a to b
 What else is written on an element (sym, nm, k) is for the ladder diagram and for step().
 B.doc is the drawing a board was made from, on the ladder pages (lad_doc.js). */
const tkey=(p,t)=>(p.id||p)+":"+t,RAD=Math.PI/180,W60=2*Math.PI*60,RON=.004;
const clampv=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- complex numbers as [real, imaginary] ---------- */
const cx={add:(a,b)=>[a[0]+b[0],a[1]+b[1]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1]],mul:(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]],div:(a,b)=>{const d=b[0]*b[0]+b[1]*b[1];return [(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d]},abs:a=>Math.hypot(a[0],a[1]),sc:(a,k)=>[a[0]*k,a[1]*k],inv:a=>{const d=a[0]*a[0]+a[1]*a[1];return [a[0]/d,-a[1]/d]}};

/* n equations with complex numbers, solved by elimination. A board has fewer than 120 joined points */
function csolve(n,Ar,Ai,br,bi){
 for(let c=0;c<n;c++){let pv=c,pm=-1;for(let r=c;r<n;r++){const m=Math.abs(Ar[r*n+c])+Math.abs(Ai[r*n+c]);if(m>pm){pm=m;pv=r}}
  if(pm<1e-16){Ar[c*n+c]=1;continue}
  if(pv!==c){for(let k=c;k<n;k++){let t=Ar[c*n+k];Ar[c*n+k]=Ar[pv*n+k];Ar[pv*n+k]=t;t=Ai[c*n+k];Ai[c*n+k]=Ai[pv*n+k];Ai[pv*n+k]=t}let t=br[c];br[c]=br[pv];br[pv]=t;t=bi[c];bi[c]=bi[pv];bi[pv]=t}
  const dr=Ar[c*n+c],di=Ai[c*n+c],dd=dr*dr+di*di;
  for(let r=c+1;r<n;r++){const ar=Ar[r*n+c],ai=Ai[r*n+c];if(!ar&&!ai)continue;const fr=(ar*dr+ai*di)/dd,fi=(ai*dr-ar*di)/dd;
   for(let k=c+1;k<n;k++){const xr=Ar[c*n+k],xi=Ai[c*n+k];if(!xr&&!xi)continue;Ar[r*n+k]-=fr*xr-fi*xi;Ai[r*n+k]-=fr*xi+fi*xr}
   br[r]-=fr*br[c]-fi*bi[c];bi[r]-=fr*bi[c]+fi*br[c]}}
 for(let r=n-1;r>=0;r--){let sr=br[r],si=bi[r];for(let k=r+1;k<n;k++){sr-=Ar[r*n+k]*br[k]-Ai[r*n+k]*bi[k];si-=Ar[r*n+k]*bi[k]+Ai[r*n+k]*br[k]}
  const dr=Ar[r*n+r],di=Ai[r*n+r],dd=dr*dr+di*di;br[r]=(sr*dr+si*di)/dd;bi[r]=(si*dr-sr*di)/dd}}

/* ---------- a motor with two windings ----------
 M: rm xm main winding, ra xa start winding, a start turns for one main turn, r2 x2 rotor and Xm magnetizing seen from the main winding (ohms),
    J how heavy it is (watts of torque times seconds until it is up to speed), rub watts of torque it takes to break loose
 The field of one winding swings back and forth: that is two fields that turn against each other. Standing still they pull equally hard, so
 without the start winding there is no torque, only a hum. */
const MOT={
 zfb(M,w){const f=s=>{const a=[0,M.Xm/2],b=[M.r2/2/Math.max(s,1e-5),M.x2/2];return cx.div(cx.mul(a,b),cx.add(a,b))};return [f(1-w),f(1+w)]},
 y(M,w){const [zf,zb]=MOT.zfb(M,w),s=cx.add(zf,zb),d=cx.sub(zf,zb),z11=cx.add([M.rm,M.xm],s),z12=cx.mul([0,-M.a],d),z21=cx.mul([0,M.a],d),z22=cx.add([M.ra,M.xa],cx.sc(s,M.a*M.a)),
  D=cx.sub(cx.mul(z11,z22),cx.mul(z12,z21));return [cx.div(z22,D),cx.sc(cx.div(z12,D),-1),cx.sc(cx.div(z21,D),-1),cx.div(z11,D)]},
 /* torque in watts at full field speed, from the voltages across the two windings */
 tq(M,w,Vm,Va){const [y11,y12,y21,y22]=MOT.y(M,w),Im=cx.add(cx.mul(y11,Vm),cx.mul(y12,Va)),Ia=cx.add(cx.mul(y21,Vm),cx.mul(y22,Va)),[zf,zb]=MOT.zfb(M,w),im=cx.abs(Im),ia=M.a*cx.abs(Ia);
  return (im*im+ia*ia)*(zf[0]-zb[0])+2*im*ia*(zf[0]+zb[0])*Math.sin(Math.atan2(Ia[1],Ia[0])-Math.atan2(Im[1],Im[0]))}};

/* ---------- a 3-phase motor ----------
 Its windings may be connected in any way: every coil is an element of its own between two points of the board, and wye, delta, a lost phase
 or two swapped leads come out of the wires. Coils of one phase lie in the same slots and share one field.
 Whatever the three phases do is the sum of a field that turns forward, one that turns backward and one that doesn't turn at all.
 M (ohms of one phase, all its copper in use): r1 x1 stator, r2 x2 rotor at full speed, kr kx p how they change with the slip, xm gc magnetizing; w is negative when it turns backward */
const TURN=[[1,0],[-.5,Math.sqrt(.75)],[-.5,-Math.sqrt(.75)]];
const MOT3={
 /* the shape is fitted to the test sheet of a Baldor EM3774T, 10 hp, 460 V: 12.3 A, power factor 83 %, 4.67 A with no load, 85.9 A and 171 % torque standing still, 282 % at most, 1763 rpm */
 pu:{r1:.0308,x1:.0452,xm:2.554,gc:.0231,r2:.02252,x2:.1767,kr:.289,kx:.5,p:.6},
 /* v and a: volts across one phase and amps through it at full load. q: the shape of another motor */
 of(v,a,o,q=MOT3.pu){const z=v/a,M={v,a,W:3*v*a*.761,p:q.p,kr:q.kr,kx:q.kx,gc:q.gc/z};["r1","x1","xm","r2","x2"].forEach(k=>{M[k]=q[k]*z});M.dc=q.r1*.83*z;M.T=M.W/.979;return Object.assign(M,o)},
 /* the same motor at q times 60 Hz: what works by magnetism goes with the frequency. Its speed is still counted in parts of the speed of a 60 Hz field.
  One that turns faster than its field (s below 0) feeds power back */
 at(M,q){if(!q||q===1)return M;const c=M.hz||(M.hz=new Map()),k=Math.round(q*1e3);if(!c.has(k)){if(c.size>900)c.clear();const n={...M,fq:k/1e3};delete n.hz;["x1","xm","x2"].forEach(j=>{n[j]*=k/1e3});c.set(k,n)}return c.get(k)},
 rot(M,s){const a=Math.max(Math.abs(s),1e-5),q=Math.pow(Math.min(a*(M.fq||1),1),M.p),yr=cx.inv([M.r2*(1+M.kr*q)/(s<0?-a:a),M.x2*(1-M.kx*q)]);return {yr,z:cx.inv(cx.add([M.gc,-1/M.xm],yr))}},
 g(M,w){const z=[M.r1,M.x1],u=w/(M.fq||1);return [MOT3.rot(M,1-u),MOT3.rot(M,1+u)].map(q=>[cx.div(q.z,cx.add(z,q.z)),q.yr[0]])},
 /* amps into coil i for one volt across coil j. t: what is left of the turns of a coil. The shorted ones make a ring that carries as much as a locked motor, and the coil has to make up for that */
 y(M,w,P){const [[f],[b]]=MOT3.g(M,w),yz=cx.inv([M.r1,M.x1]),c=[0,1,2].map(d=>cx.sc(cx.add(cx.mul(TURN[d],f),cx.mul(TURN[(3-d)%3],b)),1/3));
  return P.map((i,n)=>P.map((j,m)=>{const q=cx.sc(c[(j.f-i.f+3)%3],-j.s);return cx.sc(cx.mul(yz,n===m?cx.add([1/i.t,0],q):q),i.s)}))},
 /* the strength of the forward and the backward field, in volts */
 field(P,V){return [1,2].map(k=>{let s=[0,0];P.forEach((q,i)=>{s=cx.add(s,cx.sc(cx.mul(TURN[(k*q.f)%3],V[i]),q.s/3))});return s})},
 /* torque in watts at full field speed. Above zero pulls forward */
 tq(M,w,P,V){const [f,b]=MOT3.g(M,w),[vf,vb]=MOT3.field(P,V);return 3*((cx.abs(f[0])*cx.abs(vf))**2*f[1]-(cx.abs(b[0])*cx.abs(vb))**2*b[1])/(M.fq||1)}};

function mkBoard(){
 const B={parts:[],wires:[],nid:1,ver:1,simT:0,env:null,net:null,V:null,els:[],I:new Map(),msgs:[],todo:[],meter:null};
 let cache={},hash=null,dc=null,dkey=null,sv=0;
 /* who asks for volts or amps right after a change gets those of the board as it is now, not old numbers at new points */
 const now=()=>{if(sv!==B.ver)B.solve()};
 const def=(p,t)=>termsOf(p).find(q=>q[0]===t);
 /* somebody did something: the next moments go in short steps */
 B.changed=()=>{B.ver++;cache={};hash=null;dc=null;B.busy=Math.max(B.busy||0,.05)};
 B.byId=id=>cache.ids?cache.ids.get(id):(cache.ids=new Map(B.parts.map(p=>[p.id,p]))).get(id);
 B.key=k=>B.parts.find(p=>p.k===k);
 B.ofType=t=>B.parts.filter(p=>p.type===t);
 B.def=def;
 B.pos=(p,t)=>{const q=def(p,t);return q?{x:p.x+q[1],y:p.y+q[2]}:null};
 B.add=(type,x,y,label,st)=>{const t=T[type],n=B.ofType(type).length+1,p={id:"p"+(B.nid++),type,x,y,st:Object.assign(t.init?t.init():{},st||{}),label:label!=null?label:t.short+(n>1?" "+n:"")};B.parts.push(p);B.changed();return p};
 B.drop=p=>{B.wires=B.wires.filter(w=>w.a.p!==p.id&&w.b.p!==p.id);B.parts=B.parts.filter(q=>q!==p);B.changed()};
 B.join=(a,at,b,bt,c="bk",via)=>{if(!def(a,at)||!def(b,bt))throw new Error("no terminal "+a.type+"."+at+" or "+b.type+"."+bt);const w={id:"w"+(B.nid++),a:{p:a.id,t:at},b:{p:b.id,t:bt},c};if(via)w.via=via.map(v=>Array.isArray(v)?{x:v[0],y:v[1]}:v);B.wires.push(w);B.changed();return w};
 B.cut=w=>{B.wires=B.wires.filter(x=>x!==w);B.changed()};
 B.wiresAt=(p,t)=>B.wires.filter(w=>w.a.p===p.id&&w.a.t===t||w.b.p===p.id&&w.b.t===t);
 B.wired=()=>cache.wired||(cache.wired=new Set(B.wires.flatMap(w=>[w.off==="a"?"":tkey(w.a.p,w.a.t),w.off==="b"?"":tkey(w.b.p,w.b.t)])));
 B.isWired=(p,t)=>B.wired().has(tkey(p.id,t));
 B.dump=()=>JSON.stringify({parts:B.parts,wires:B.wires,nid:B.nid,env:B.env,doc:B.doc||undefined});
 B.load=s=>{const d=typeof s==="string"?JSON.parse(s):s;B.parts=d.parts;B.wires=d.wires;B.nid=d.nid;B.env=d.env||null;B.doc=d.doc||null;B.simT=0;B.msgs=[];B.todo=[];B.busy=.1;B.changed()};
 B.clear=()=>{B.parts=[];B.wires=[];B.env=null;B.doc=null;B.simT=0;B.msgs=[];B.todo=[];B.meter=null;B.changed()};
 B.clone=()=>{const C=mkBoard();C.load(B.dump());C.simT=B.simT;C.world=B.world;C.zones=B.zones;C.todo=B.todo.slice();return C};
 B.say=(s,kind)=>{B.msgs.push([s,kind||""]);if(B.msgs.length>40)B.msgs.shift()};

 /* ---------- who is joined to whom ---------- */
 B.nets=()=>{if(cache.nets)return cache.nets;const idx=new Map();let n=1;
  B.parts.forEach(p=>{termsOf(p).forEach(q=>idx.set(tkey(p.id,q[0]),n++));(T[p.type].inner||[]).forEach(k=>idx.set(tkey(p.id,k),n++))});
  B.wires.forEach(w=>{if(w.off)idx.set("~"+w.id,n++)});
  const par=Array.from({length:n},(_,i)=>i),f=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i};
  B.wires.forEach(w=>{if(w.open||w.bad)return;const a=idx.get(w.off==="a"?"~"+w.id:tkey(w.a.p,w.a.t)),b=idx.get(w.off==="b"?"~"+w.id:tkey(w.b.p,w.b.t));if(a&&b)par[f(a)]=f(b)});
  const map=new Map(),net=new Map();let m=0;idx.forEach((v,k)=>{const r=f(v);if(!map.has(r))map.set(r,m++);net.set(k,map.get(r))});
  const members=Array.from({length:m},()=>[]);net.forEach((v,k)=>members[v].push(k));
  return cache.nets={net,n:m,members}};
 B.netOf=(p,t)=>B.nets().net.get(tkey(p.id,t));
 B.netAt=k=>B.nets().net.get(k);

 /* ---------- what every part is made of right now ---------- */
 const collect=(gnd)=>{const N=B.nets().net,E=[];const K=(p,t)=>t==="gnd"?null:tkey(p.id,t),at=k=>k===null?-1:N.get(k);
  B.parts.forEach(p=>{const t=T[p.type];if(!t.el)return;const put=(k,a,b,o)=>{const e=Object.assign({t:k,p,ta:a,tb:b,ka:K(p,a),kb:K(p,b)},o);e.a=at(e.ka);e.b=at(e.kb);if(e.a===undefined||e.b===undefined)throw new Error(p.type+": no point "+a+" or "+b);E.push(e);return e};
   t.el(p,{z:(a,b,o)=>put("z",a,b,o),sw:(a,b,on,o)=>put("sw",a,b,{on:!!on,r:RON,...o}),cap:(a,b,uf,o)=>put("cap",a,b,{uf,...o}),src:(a,b,v,deg,r,x,o)=>put("src",a,b,{v,deg,r,x,...o}),
    xf:(a,b,c,d,n,r,x,m,o)=>{const e=put("xf",a,b,{n,r,x,m,...o});e.tc=c;e.td=d;e.kc=K(p,c);e.kd=K(p,d);e.c=at(e.kc);e.d=at(e.kd);return e},
    mot3:(P,M,w,o)=>{const e=put("mot3",P[0][0],P[0][1],{M,w,...o});e.P=P.map(([a,b,f,s,k])=>{const q={ta:a,tb:b,ka:K(p,a),kb:K(p,b),f,s:s||1,t:1-(k||0)};q.a=at(q.ka);q.b=at(q.kb);return q});return e},
    mot:(run,com,st,M,w,o)=>{const e=put("mot",run,com,{M,w,...o});e.tc=st;e.kc=K(p,st);e.c=at(e.kc);e.kd=e.kb;e.d=e.b;return e},dc:(a,b,r,o)=>put("dc",a,b,{r,...o}),
    dcv:(a,b,v,r,o)=>put("dcv",a,b,{v,r,...o}),dci:(a,b,i,vm,o)=>put("dci",a,b,{i,vm,...o}),loop:(a,b,i,vm,o)=>put("loop",a,b,{i,vm,...o}),ins:(a,b,mo,o)=>put("ins",a,b,{mo,...o}),dio:(a,b,v,o)=>put("dio",a,b,{v,...o})},B)});
  /* two wires that touch where their insulation is worn. Both ends of a wire are one point, so any end that is still on will do */
  B.wires.forEach(w=>{const q=w.sh&&B.wires.find(x=>x.id===w.sh);if(!q)return;const f=x=>x.off==="a"?"~"+x.id:tkey(x.a.p,x.a.t),ka=f(w),kb=f(q);E.push({t:"z",w,sh:1,ka,kb,a:N.get(ka),b:N.get(kb),r:.1,x:0})});
  /* one that touches bare metal: gr ohms to ground */
  B.wires.forEach(w=>{if(!w.gr)return;const ka=w.off==="a"?"~"+w.id:tkey(w.a.p,w.a.t);E.push({t:"z",w,sh:1,ka,kb:null,a:N.get(ka),b:-1,r:w.gr,x:0})});
  B.wires.forEach(w=>{if(!w.bad||w.open)return;const ka=w.off==="a"?"~"+w.id:tkey(w.a.p,w.a.t),kb=w.off==="b"?"~"+w.id:tkey(w.b.p,w.b.t);E.push({t:"z",w,ka,kb,a:N.get(ka),b:N.get(kb),r:w.bad,x:0})});
  return E};
 /* element to its admittance: one port [y], or two ports [y11,y12,y21,y22] */
 const admit=e=>{if(e.t==="z")return [cx.inv([Math.max(e.r,1e-4),(e.x||0)*(e.q||1)])];if(e.t==="sw")return e.on?[[1/e.r,0]]:null;if(e.t==="cap")return e.uf>0?[[1e-7,W60*(e.q||1)*e.uf*1e-6]]:null;if(e.t==="src")return [cx.inv([e.r,e.x])];
  if(e.t==="xf"){const y=cx.inv([e.r,e.x]);return [cx.add(cx.sc(y,e.n*e.n),[e.m*.25,-e.m]),cx.sc(y,-e.n),cx.sc(y,-e.n),y]}
  if(e.t==="mot")return MOT.y(e.M,e.w);if(e.t==="mot3"){e.M=MOT3.at(e.M,e.q);e.Y=MOT3.y(e.M,e.w,e.P);return [e.Y[0][0]]}return null};
 /* a drive makes its own Hz. Everything that its output reaches works with them, up to the earth and to other sources: B.fz says for every point which source that is.
  B.mixed: the line gets there as well */
 const zones=E=>{const S=E.filter(e=>e.t==="src"&&e.f!=null);B.fz=null;B.mixed=false;if(!S.length)return;const adj=new Map(),tie=(a,b)=>{if(a<0||b<0||a===b)return;[[a,b],[b,a]].forEach(([i,j])=>{if(!adj.has(i))adj.set(i,[]);adj.get(i).push(j)})};
  E.forEach(e=>{if(e.P)e.P.forEach(q=>tie(q.a,q.b));else if(e.t==="xf"){tie(e.a,e.b);tie(e.c,e.d);tie(e.a,e.c)}else if(e.t==="sw"?e.on:e.t==="z"||e.t==="cap"&&e.uf>0)tie(e.a,e.b);else if(e.t==="mot"){tie(e.a,e.b);tie(e.c,e.b)}});
  const fz=B.fz=new Map(),line=new Set(E.filter(e=>e.t==="src"&&e.f==null&&e.v>1).map(e=>e.a));S.forEach(s=>{const q=[s.a];while(q.length){const i=q.pop();if(i<0||fz.has(i))continue;fz.set(i,s);if(line.has(i))B.mixed=true;(adj.get(i)||[]).forEach(j=>q.push(j))}});
  E.forEach(e=>{const s=(e.P?e.P.flatMap(q=>[q.a,q.b]):[e.a,e.b]).map(i=>fz.get(i)).find(Boolean);if(s)e.q=s.f/60})};
 /* volts at every joined point, amps through every element. Point -1 is the earth */
 B.solve=()=>{sv=B.ver;const E=collect(),N=B.nets(),n=N.n;zones(E);let h=n+"|"+B.ver;const Y=E.map(e=>{const y=admit(e);if(y)for(const q of y)h+=","+q[0].toPrecision(7)+q[1].toPrecision(7);else h+="-";if(e.t==="src")h+=e.v+"@"+e.deg+(e.f||"");if(e.P)h+=e.w+"/"+e.M.a;return y});
  const M=B.meter;if(M)h+=M.a+M.b;B.els=E;
  if(h!==hash){hash=h;dc=null;const Ar=new Float64Array(n*n),Ai=new Float64Array(n*n),br=new Float64Array(n),bi=new Float64Array(n);
   const st=(a,b,c,d,y)=>{/* current into a, out of b, from the volts c minus d */const f=(i,j,s)=>{if(i<0||j<0)return;Ar[i*n+j]+=s*y[0];Ai[i*n+j]+=s*y[1]};f(a,c,1);f(a,d,-1);f(b,c,-1);f(b,d,1)};
   for(let i=0;i<n;i++)Ar[i*n+i]+=1e-10;/* no point floats without any path at all */
   E.forEach((e,i)=>{const y=Y[i];if(!y)return;if(e.P){e.P.forEach((q,n)=>e.P.forEach((r,m)=>st(q.a,q.b,r.a,r.b,e.Y[n][m])));return}st(e.a,e.b,e.a,e.b,y[0]);if(y.length>1){st(e.a,e.b,e.c,e.d,y[1]);st(e.c,e.d,e.a,e.b,y[2]);st(e.c,e.d,e.c,e.d,y[3])}
    if(e.t==="src"){const j=cx.mul(y[0],[e.v*Math.cos(e.deg*RAD),e.v*Math.sin(e.deg*RAD)]);if(e.a>=0){br[e.a]+=j[0];bi[e.a]+=j[1]}if(e.b>=0){br[e.b]-=j[0];bi[e.b]-=j[1]}}});
   if(M){const a=N.net.get(M.a),b=N.net.get(M.b);if(a!=null&&b!=null&&a!==b)st(a,b,a,b,[1e-7,0])}
   csolve(n,Ar,Ai,br,bi);B.V=[br,bi];B.solves=(B.solves||0)+1;
   /* islands: points that hang together through anything that conducts. n is the earth. Between two islands there is no voltage a meter could show */
   const isl=B.isl=Array.from({length:n+1},(_,i)=>i),f=i=>{while(isl[i]!==i)i=isl[i]=isl[isl[i]];return i},tie=(a,b)=>{isl[f(a<0?n:a)]=f(b<0?n:b)};
   E.forEach((e,i)=>{if(!Y[i])return;if(e.P){e.P.forEach(q=>tie(q.a,q.b));return}if(e.t!=="xf"||cx.abs(Y[i][0])>1e-8)tie(e.a,e.b);if(Y[i].length>1&&cx.abs(Y[i][3])>1e-8)tie(e.c,e.d)});for(let i=0;i<=n;i++)isl[i]=f(i)}
  const vv=i=>i<0?[0,0]:[B.V[0][i],B.V[1][i]];
  E.forEach((e,i)=>{const y=Y[i];e.V=cx.sub(vv(e.a),vv(e.b));if(!y){e.I=[0,0];if(e.c!=null)e.I2=[0,0];return}
   if(e.P){e.Vp=e.P.map(q=>cx.sub(vv(q.a),vv(q.b)));e.Ip=e.Y.map(r=>r.reduce((s,q,m)=>cx.add(s,cx.mul(q,e.Vp[m])),[0,0]));e.I=e.Ip[0];return}
   if(y.length>1){e.V2=cx.sub(vv(e.c),vv(e.d));e.I=cx.add(cx.mul(y[0],e.V),cx.mul(y[1],e.V2));e.I2=cx.add(cx.mul(y[2],e.V),cx.mul(y[3],e.V2))}
   else if(e.t==="src")e.I=cx.mul(y[0],cx.sub(e.V,[e.v*Math.cos(e.deg*RAD),e.v*Math.sin(e.deg*RAD)]));else e.I=cx.mul(y[0],e.V)});
  B.I=null;return B};
 const vat=k=>{now();const i=k==null?-1:B.nets().net.get(k);return i==null?null:i<0?[0,0]:[B.V[0][i],B.V[1][i]]};
 /* volts between two terminals of the same part, as step() and the drawings need them */
 B.v=(p,a,b)=>B.V?B.between(tkey(p.id,a),b==null?null:tkey(p.id,b)):0;
 /* volts between two points (null: the earth), 0 when nothing joins them */
 B.between=(P,Q)=>{now();const N=B.nets(),i=P==null?N.n:N.net.get(P),j=Q==null?N.n:N.net.get(Q);if(i==null||j==null||!B.isl||B.isl[i]!==B.isl[j])return 0;return apart(P,Q)};
 /* two voltages of different Hz don't cancel each other: a meter shows the root of their squares */
 const fzAt=k=>{now();const i=k==null?null:B.nets().net.get(k);return B.fz&&i!=null&&B.fz.get(i)||null},apart=(P,Q)=>{const a=vat(P),b=vat(Q);return B.fz&&fzAt(P)!==fzAt(Q)&&P!=null&&Q!=null?Math.hypot(cx.abs(a),cx.abs(b)):cx.abs(cx.sub(a,b))};
 /* the source whose Hz one of the two points has, null: the line's 60 */
 B.hzAt=(P,Q)=>fzAt(P)||fzAt(Q);
 B.phasor=k=>vat(k);
 B.el=(p,k)=>(now(),B.els).find(e=>e.p===p&&e.k===k);
 B.iOf=(p,k)=>{const e=B.el(p,k);return e?cx.abs(e.I):0};

 /* ---------- amps in every wire: what goes in at the terminals has to come out at the others ---------- */
 /* each(add): calls add(point, amps, 1 or -1) for whatever goes into a part at a point. own(e): the amps through an element */
 const flow=(each,own)=>{const N=B.nets(),inj=new Map(),add=(k,i,s)=>{if(k==null)return;const q=inj.get(k)||[0,0];q[0]+=s*i[0];q[1]+=s*i[1];inj.set(k,q)};each(add);
  const out=new Map(),by=new Map();B.wires.forEach(w=>{if(w.open){out.set(w.id,[0,0]);return}if(w.bad){const e=B.els.find(q=>q.w===w&&!q.sh);out.set(w.id,e?own(e):[0,0]);return}
   const ka=w.off==="a"?"~"+w.id:tkey(w.a.p,w.a.t),kb=w.off==="b"?"~"+w.id:tkey(w.b.p,w.b.t),n=N.net.get(ka);if(!by.has(n))by.set(n,[]);by.get(n).push([w,ka,kb])});
  by.forEach(ws=>{const ks=[...new Set(ws.flatMap(q=>[q[1],q[2]]))],m=ks.length;if(!ks.some(k=>{const i=inj.get(k);return i&&cx.abs(i)>1e-7}))return ws.forEach(q=>out.set(q[0].id,[0,0]));
   const id=new Map(ks.map((k,i)=>[k,i])),A=new Float64Array(m*m),Z=new Float64Array(m*m),r=new Float64Array(m),s=new Float64Array(m);A[0]=1;
   ws.forEach(([,a,b])=>{const i=id.get(a),j=id.get(b);if(i===j)return;if(i){A[i*m+i]++;A[i*m+j]--}if(j){A[j*m+j]++;A[j*m+i]--}});
   ks.forEach((k,i)=>{if(!i)return;const q=inj.get(k)||[0,0];r[i]=-q[0];s[i]=-q[1];if(!A[i*m+i])A[i*m+i]=1});
   csolve(m,A,Z,r,s);ws.forEach(([w,a,b])=>{const i=id.get(a),j=id.get(b);out.set(w.id,[r[i]-r[j],s[i]-s[j]])})});
  return out};
 B.currents=()=>(now(),B.I)||(B.I=flow(add=>B.els.forEach(e=>{if(e.t==="dc")return;if(e.P){e.P.forEach((q,i)=>{add(q.ka,e.Ip[i],1);add(q.kb,e.Ip[i],-1)});return}add(e.ka,e.I,1);add(e.kb,e.I,-1);if(e.I2){add(e.kc,e.I2,1);add(e.kd,e.I2,-1)}}),e=>e.I));
 B.amps=w=>cx.abs(B.currents().get(w.id)||[0,0]);

 /* ---------- direct current: 24 V controls, signals, the DC bus of a drive ----------
  For it a winding is just a piece of wire and a capacitor is a gap. D.v: volts to earth for every point that has a way to a DC source or to earth, D.i(e): amps through an element */
 const dcOhm=e=>e.t==="z"?e.dc===undefined?e.r:e.dc:e.t==="sw"?e.on?Math.max(e.r,.004):null:e.t==="dc"||e.t==="src"||e.t==="dcv"?e.r:null;
 let dE=null;/* the elements it was last worked out for: every step asks many times */
 const dcs=()=>{now();const E=B.els;if(E===dE)return B.D;dE=E;let k=B.ver+"";E.forEach(e=>{k+=e.t==="sw"?+e.on:e.t==="dc"?"d"+e.r:e.t==="dcv"?"v"+e.v.toFixed(3)+"/"+e.r:e.t==="dci"||e.t==="loop"?"i"+e.i.toPrecision(5):e.t==="z"&&e.dc!==undefined?"z"+e.dc:""});if(k===dkey)return B.D;dkey=k;B.J=null;
  if(!E.some(e=>e.t==="dcv"||e.t==="dci"))return B.D=null;const n=B.nets().n,G=[],put=(a,b,r,e)=>{if(r!=null&&isFinite(r)&&a!==b)G.push([a,b,1/Math.max(r,1e-3),e.t==="dcv"?e.v:0,e])};
  E.forEach(e=>{if(e.t==="xf"){if(e.dc!==null){put(e.a,e.b,(e.dc||[])[0],e);put(e.c,e.d,(e.dc||[])[1],e)}}else if(e.P){if(e.dc!==null)e.P.forEach(q=>put(q.a,q.b,(e.M.dc||e.M.r1)*q.t/q.s,e))}else if(e.t==="mot"){if(e.dc!==null){put(e.a,e.b,e.M.rm,e);put(e.c,e.d,e.M.ra,e)}}else put(e.a,e.b,dcOhm(e),e)});
  const C=E.filter(e=>e.t==="dci"||e.t==="loop"),par=Array.from({length:n},(_,i)=>i),f=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i},live=new Set(),gnd=new Set();
  G.forEach(([a,b])=>{if(a>=0&&b>=0)par[f(a)]=f(b)});C.forEach(e=>{if(e.a>=0&&e.b>=0)par[f(e.a)]=f(e.b)});G.forEach(([a,b,,v])=>{if(a<0||b<0)gnd.add(f(Math.max(a,b)));if(v)[a,b].forEach(i=>{if(i>=0)live.add(f(i))})});C.forEach(e=>{if(e.t==="dci")[e.a,e.b].forEach(i=>{if(i>=0)live.add(f(i))})});
  const id=new Map(),v=new Map(),how=new Map(C.map(e=>[e,e.t==="dci"?"i":""]));for(let i=0;i<n;i++)if(live.has(f(i)))id.set(i,id.size);else if(gnd.has(f(i)))v.set(i,0);const m=id.size;let x=null;
  /* a transmitter first as an open gap: it works only when the plus is on its plus side. Then it takes its amps, or less when the volts don't do */
  for(let t=0;t<4;t++){const A=new Float64Array(m*m),Z=new Float64Array(m*m),s=new Float64Array(m);x=new Float64Array(m);for(let i=0;i<m;i++)A[i*m+i]=1e-9;
   const st=(a,b,g,u)=>{const i=a<0?-1:id.get(a),j=b<0?-1:id.get(b);if(i==null||j==null)return;if(i>=0){A[i*m+i]+=g;x[i]+=g*u;if(j>=0)A[i*m+j]-=g}if(j>=0){A[j*m+j]+=g;x[j]-=g*u;if(i>=0)A[j*m+i]-=g}};
   G.forEach(([a,b,g,u])=>st(a,b,g,u));C.forEach(e=>{const h=how.get(e),i=e.a<0?-1:id.get(e.a),j=e.b<0?-1:id.get(e.b),q=e.t==="loop"?-e.i:e.i;if(h==="i"){if(i>=0)x[i]+=q;if(j>=0)x[j]-=q}else if(h==="v")st(e.a,e.b,1,e.vm);else if(h==="r")st(e.a,e.b,e.i/e.vm,0)});
   csolve(m,A,Z,x,s);let again=false;C.forEach(e=>{const u=(e.a<0?0:x[id.get(e.a)]||0)-(e.b<0?0:x[id.get(e.b)]||0),h=how.get(e);if(e.t==="dci"){if(h==="i"&&u>e.vm){how.set(e,"v");again=true}}else if(h===""&&t===0&&u>.5||h==="i"&&u<e.vm){how.set(e,h===""?"i":"r");again=true}});if(!again)break}
  id.forEach((i,k)=>v.set(k,x[i]));const V=i=>i<0?0:v.get(i)||0;
  return B.D={v,i:e=>{const u=V(e.a)-V(e.b);if(e.t==="dcv")return (u-e.v)/Math.max(e.r,1e-3);if(how.has(e)||e.t==="dci"||e.t==="loop"){const q=C.find(c=>c.p===e.p&&c.ta===e.ta&&c.t===e.t),h=q?how.get(q):"";return h==="i"?e.t==="loop"?e.i:-e.i:h==="r"?u*e.i/e.vm:h==="v"?u-e.vm:0}const r=dcOhm(e);return r==null?0:u/Math.max(r,1e-3)}}};
 const dcAt=k=>{const D=dcs(),i=k==null?-1:B.nets().net.get(k);return !D||i==null?null:i<0?0:D.v.has(i)?D.v.get(i):null};
 B.dcV=(P,Q)=>{const a=dcAt(P),b=dcAt(Q);return a==null||b==null?0:a-b};
 B.dcI=(p,k)=>{const D=dcs(),e=B.el(p,k);return D&&e?D.i(e):0};
 B.dcA=w=>{const D=dcs();if(!D)return 0;if(!B.J)B.J=flow(add=>B.els.forEach(e=>{if(e.P||e.t==="xf"||e.t==="mot"||e.t==="cap")return;const i=[D.i(e),0];if(Math.abs(i[0])<1e-9)return;add(e.ka,i,1);add(e.kb,i,-1)}),e=>[D.i(e),0]);return (B.J.get(w.id)||[0])[0]};

 /* ---------- the meter ---------- */
 B.volts=(P,Q)=>{const keep=B.meter;B.meter={a:P,b:Q};B.solve();const a=vat(P),b=vat(Q),v=a&&b?apart(P,Q):null;B.meter=keep;hash=null;B.solve();return v==null?null:v<.12?0:v};
 /* is either point still connected to something live? An ohmmeter there would be destroyed */
 B.hot=(P,Q)=>{const a=vat(P),b=vat(Q);if(!a||!b)return false;return cx.abs(a)>1||cx.abs(b)>1||cx.abs(cx.sub(a,b))>.3||Math.abs(B.dcV(P,Q))>.3};
 const dcNet=()=>{if(dc)return dc;const E=collect(),G=[];E.forEach(e=>{const g=(a,b,r)=>{if(r!=null&&isFinite(r)&&a!==b)G.push([a,b,1/Math.max(r,1e-3)])};
   if(e.t==="z")g(e.a,e.b,e.dc===undefined?e.r:e.dc);else if(e.t==="sw"){if(e.on)g(e.a,e.b,Math.max(e.r,.004))}else if(e.t==="dc")g(e.a,e.b,e.r);else if(e.t==="xf"){if(e.dc!==null){g(e.a,e.b,(e.dc||[])[0]);g(e.c,e.d,(e.dc||[])[1])}}else if(e.t==="mot3"){if(e.dc!==null)e.P.forEach(q=>g(q.a,q.b,(e.M.dc||e.M.r1)*q.t/q.s))}else if(e.t==="mot"&&e.dc!==null){g(e.a,e.b,e.M.rm);g(e.c,e.d,e.M.ra)}});return dc=G};
 /* ohms from a to b through the conductances G: [point, point, siemens] */
 const ohmOf=(G,a,b)=>{/* only what hangs together with the first probe */
  const adj=new Map(),put=(i,j,g)=>{if(!adj.has(i))adj.set(i,[]);adj.get(i).push([j,g])};G.forEach(([i,j,g])=>{put(i,j,g);put(j,i,g)});
  const id=new Map([[a,0]]),q=[a];while(q.length){const i=q.pop();(adj.get(i)||[]).forEach(([j])=>{if(!id.has(j)){id.set(j,id.size);q.push(j)}})}if(!id.has(b))return Infinity;
  const m=id.size,A=new Float64Array(m*m),Z=new Float64Array(m*m),r=new Float64Array(m),s=new Float64Array(m);
  id.forEach((i,nd)=>{if(nd===b){A[i*m+i]=1;return}(adj.get(nd)||[]).forEach(([j,g])=>{A[i*m+i]+=g;A[i*m+id.get(j)]-=g})});r[0]=1;
  csolve(m,A,Z,r,s);return r[0]};
 B.ohms=(P,Q)=>{const N=B.nets(),a=N.net.get(P),b=N.net.get(Q);if(a==null||b==null)return null;if(a===b)return 0;const o=ohmOf(dcNet(),a,b);return o>4e7?Infinity:o};
 /* a megohmmeter: it sees what an ohmmeter sees, and the insulation too. That takes more current at first, less and less while it soaks. V: its test volts, min: minutes with the button down. Gives megohms */
 B.meg=(P,Q,V=500,min=1)=>{const N=B.nets(),a=N.net.get(P),b=N.net.get(Q);if(a==null||b==null)return null;if(a===b)return 0;
  const G=dcNet().concat(collect().filter(e=>e.t==="ins"&&e.a!==e.b).map(e=>[e.a,e.b,e.vb&&V>=e.vb?1/2e4:(1+(e.abs||0)*Math.pow(Math.max(min,.02),-.7))/(e.mo*1e6)]));return ohmOf(G,a,b)/1e6};
 /* the diode test: volts it drops from the red lead at P to the black one at Q. Infinity: no way through. A winding or a closed contact drops nothing */
 B.diode=(P,Q)=>{const N=B.nets(),a=N.net.get(P),b=N.net.get(Q);if(a==null||b==null)return null;if(a===b)return 0;const E=collect(),L=[];dcNet().forEach(([i,j,g])=>{const r=1/g;if(r<4e3){L.push([i,j,r*1e-3],[j,i,r*1e-3])}});E.forEach(e=>{if(e.t==="dio")L.push([e.a,e.b,e.v])});
  const d=new Map([[a,0]]);for(let k=0,go=true;go&&k<40;k++){go=false;L.forEach(([i,j,v])=>{if(d.has(i)&&d.get(i)+v<(d.has(j)?d.get(j):2.5)-1e-9){d.set(j,d.get(i)+v);go=true}})}return d.has(b)?d.get(b):Infinity};
 /* a capacitance range reads right only on a capacitor with nothing else across it */
 B.uf=(P,Q)=>{const N=B.nets(),a=N.net.get(P),b=N.net.get(Q);if(a==null||b==null)return null;if(a===b)return {uf:null,why:"short"};const ohm=B.ohms(P,Q);if(ohm!=null&&ohm<1e4)return {uf:null,why:"par"};/* the resistor across a start capacitor, 15,000 Ω, doesn't bother it */
  const C=collect().filter(e=>e.t==="cap"&&e.uf>0);const adj=new Map();C.forEach(e=>{[[e.a,e.b],[e.b,e.a]].forEach(([i,j])=>{if(!adj.has(i))adj.set(i,[]);adj.get(i).push([j,e.uf])})});if(!adj.has(a)||!adj.has(b))return {uf:0};
  const id=new Map([[a,0]]),q=[a];while(q.length){const i=q.pop();(adj.get(i)||[]).forEach(([j])=>{if(!id.has(j)){id.set(j,id.size);q.push(j)}})}if(!id.has(b))return {uf:0};
  const m=id.size,A=new Float64Array(m*m),Z=new Float64Array(m*m),r=new Float64Array(m),s=new Float64Array(m);id.forEach((i,nd)=>{if(nd===b){A[i*m+i]=1;return}adj.get(nd).forEach(([j,g])=>{A[i*m+i]+=g;A[i*m+id.get(j)]-=g})});r[0]=1;csolve(m,A,Z,r,s);return {uf:1/r[0]}};

 /* ---------- time ---------- */
 const step1=dt=>{B.solve();let again=false;B.slow=false;B.soon=0;/* a part that moves slowly asks for steps of a tenth of a second. soon: in so many seconds something is going to switch, and a step should end there */
  const S={dt,env:B.env,v:(p,a,b)=>B.v(p,a,b),e:(p,k)=>B.el(p,k),i:(p,k)=>B.iOf(p,k),flip:()=>{again=true}};
  B.parts.forEach(p=>{const t=T[p.type];if(t.step)t.step(p,S,B)});
  if(B.world)B.world(B,dt);B.simT+=dt;
  if(B.todo.length){const l=B.todo.filter(q=>q.t<=B.simT+1e-6);if(l.length){B.todo=B.todo.filter(q=>!l.includes(q));l.forEach(q=>q.f(B));again=true}}return again};
 B.after=(s,f)=>{B.todo.push({t:B.simT+s,f})};
 /* motors that change speed and contacts that move need short steps. When everything stands still a step can be a second long */
 B.busy=0;
 B.tick=dt=>{let left=dt,n=0,end=false;while(left>1e-9&&n++<4000&&!end){let h=Math.min(left,B.busy>0?.012+B.rough/5:B.slow?.1+B.rough:B.idle||1);if(B.soon)h=Math.min(h,Math.max(.001,B.soon));B.todo.forEach(q=>{h=Math.min(h,Math.max(.001,q.t-B.simT))});const b=B.busy;B.moved=false;const again=step1(h);B.busy=again||B.moved?.05:Math.max(0,b-h);left-=h;if(B.each){B.solve();end=!!B.each(B)}}B.solve()};
 B.run=s=>{for(let i=0;i<s;i+=5)B.tick(Math.min(5,s-i))};
 /* it has been running for s seconds when somebody gets there: big steps, and the last seconds in small ones, so that nothing is caught halfway. The clock starts then.
  rough: seconds that a slow step may be longer meanwhile. A type that is always about to change something, like a drive with its PID loop, says so (lag), or a phone would work on it for ten seconds */
 B.rough=0;
 B.settle=(s=0)=>{const f=Math.min(4,s);B.idle=5;B.rough=Math.max(0,...B.parts.map(p=>T[p.type].lag||0));B.run(s-f);B.rough=0;B.idle=.2;B.run(f);B.idle=1;B.todo.forEach(q=>{q.t-=B.simT});B.simT=0;B.msgs=[];return B};
 return B}

/* ---------- what most parts do ---------- */
/* a motor speeds up or slows down. load(w): watts of torque that hold it back. Gives true while it is still changing */
/* a motor that is getting faster only sounds loud for a moment. One that hums stays where it is */
const picksUp=(a,b,dt)=>(Math.abs(b||0)-Math.abs(a||0))/dt>.02;
const spinUp=(p,S,B,e,load)=>{const s=p.st,M=e.M,h=S.dt;let w=s.w||0;const Vm=e.V,Va=e.V2,on=cx.abs(e.I)+cx.abs(e.I2)>1e-3;
 if(s.stuck){if(w){s.w=0;B.moved=true}return}
 if(!on){if(w){const n=w-Math.sign(w)*Math.min(Math.abs(w),h*(Math.abs(load(w))+(M.rub||0)*.5+1)/M.J*(M.coast||1));s.w=Math.abs(n)<.004?0:n;if(Math.abs(s.w-w)>1e-4)B.moved=true}return}
 const T0=MOT.tq(M,w,Vm,Va),L0=load(w);
 if(!w&&Math.abs(T0)<=(M.rub||0)+Math.max(0,load(0)))return;
 const d=1e-3,k=(MOT.tq(M,clampv(w+d,-1,1),Vm,Va)-load(w+d)-T0+L0)/d;/* how the pull changes with speed: makes a long step safe */
 let n=w+h*(T0-L0-(w?0:0))/M.J/Math.max(1,1-h*k/M.J);n=clampv(n,-.9995,.9995);if(Math.abs(n)<.003&&Math.abs(T0)<(M.rub||0)+Math.max(0,load(0)))n=0;
 if(Math.abs(n-w)>2e-5){s.w=n;if(Math.abs(n-w)>4e-4)B.moved=true}};
/* the same for a 3-phase motor. rub: what it takes to break loose and what is left to slow it down when the power is off. hv: what it turns is that many times heavier */
const spin3=(p,S,B,e,load)=>{const s=p.st,M=e.M,h=S.dt/(s.hv||1),w=s.w||0,on=e.Ip.some(i=>cx.abs(i)>1e-3*M.a),L=x=>Math.sign(x)*(load(x)+(M.rub||0));
 if(s.stuck){if(w){s.w=0;B.moved=true}return}
 if(!on){if(w){const n=w-Math.sign(w)*Math.min(Math.abs(w),h*(Math.abs(L(w))+.02*M.T)/M.J*(M.coast||1));s.w=Math.abs(n)<.004?0:n;if(Math.abs(s.w-w)>1e-4)B.moved=true}return}
 const T0=MOT3.tq(M,w,e.P,e.Vp),hold=(M.rub||0)+load(0);if(!w&&Math.abs(T0)<=hold)return;
 const top=Math.max(1,M.fq||1),d=1e-3,x=clampv(w+(w>0?-d:d),-top,top),k=(MOT3.tq(M,x,e.P,e.Vp)-L(x)-T0+L(w))/(x-w);
 let n=w+h*(T0-(w?L(w):Math.sign(T0)*hold))/M.J/Math.max(1,1-h*k/M.J);n=clampv(n,-.9999*top,.9999*top);if(w&&Math.sign(n)!==Math.sign(w)&&Math.abs(T0)<=hold)n=0;
 if(Math.abs(n-w)>1e-5){s.w=n;if(Math.abs(n-w)>4e-4)B.moved=true}};
/* a coil that pulls contacts in. pick and drop in volts */
const pullIn=(p,S,B,v,pick,drop,key="in")=>{const s=p.st;s.tf=(s.tf||0)+S.dt;const want=s[key]?v>=drop:v>=pick;if(want===!!s[key]||s.tf<.024)return false;s[key]=want;s.nf=(s.nf||0)+1;s.tf=0;S.flip();return true};
/* heat that builds up with the square of the current: fuses, breakers, overloads, windings. x: amps over the rated amps, tau: seconds */
const heatUp=(h,x,dt,tau)=>{const g=x*x;return g+(h-g)*Math.exp(-dt/tau)};
