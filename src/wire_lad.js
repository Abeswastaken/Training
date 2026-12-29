/* ============ WIRING BOARD: the ladder diagram of whatever is wired ============
 ladPlan(B,hid)  sorts a board into circuits between two rails and every circuit into pieces in series and in parallel
 V=mkLView(svg)  the same calls as the picture of the board has (wire_draw.js), so the page can show either one
 A 3-phase power circuit is not in it: tph_lad.js draws that. T[type].pt names the terminals of such a part, T[type].thru says that its legs go straight on.
 Whatever takes power from two of the legs gets a section of its own, with these legs as rails
 How it works: joined terminals are one point. Contacts and loads run from point to point. A point with two of them left puts these two in
 series, two between the same two points are in parallel, until each circuit is one piece between its rails. What does not fold that way
 gets a row of its own with numbered points. Contacts and wires that are broken are drawn whole during a service call, as a paper diagram has them */
const LAD_W={mot:1.7,start:1.7,cap:1,box:1.05,gap:.8,tap:.8,fuse:.85},LCOL=88,LROW=64,LRAIL=26;
const LROOT={relay:"FR",cont:"CC",zv:"ZV",efan:"EVAP FAN",toggle:"SW",tstat:"TSTAT",lamp:"LIGHT",sol:"LLS",strip:"HEAT",xfmr:"TRANS",xfmr1:"TRANS",aqua:"TRANS",potrel:"PR",seq:"SEQ"};
const LOADS={coil:1,mot1:1,tm:1,zv:1,lamp:1,sol:1,heat:1,run:1,mot:1,start:1,xf:1,box:1,cap:1};

function ladPlan(B,hid){
 const id=new Map();let n=0;const key=(p,t)=>tkey(p.id,t),at=k=>{if(!id.has(k))id.set(k,n++);return id.get(k)};
 B.parts.forEach(p=>{termsOf(p).forEach(q=>at(key(p,q[0])));(T[p.type].inner||[]).forEach(t=>at(key(p,t)))});at("gnd");
 const par=Array.from({length:n},(_,i)=>i),f=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i},join=(a,b)=>{par[f(a)]=f(b)};
 const E=[],src=[],cnt={},num=new Map();
 /* two relays are FR1 and FR2 on the diagram. p.sy: a part's own short name */
 B.parts.forEach(p=>{const r=LROOT[p.type];if(r&&!p.sy){cnt[r]=(cnt[r]||0)+1;num.set(p.id,cnt[r])}});
 const nameOf=(p,s)=>{const r=LROOT[p.type];if(!r||!s)return s||"";return s.replace(r,p.sy||(cnt[r]>1?r+(/^[A-Z]{2}$/.test(r)?"":" ")+num.get(p.id):r))};
 const leg=(p,t)=>(T[p.type].pt||[]).includes(t),legs=[];B.parts.forEach(p=>{(T[p.type].pt||[]).forEach(t=>{if(B.isWired(p,t))legs.push([p,t])});if(p.type==="panel3")["N","G"].forEach(t=>{if(B.isWired(p,t))legs.push([p,t])})});
 B.wires.forEach(w=>{const a=at(tkey(w.a.p,w.a.t)),b=at(tkey(w.b.p,w.b.t)),out=w.off||w.open&&!hid;if(out&&leg(B.byId(w.a.p),w.a.t)&&leg(B.byId(w.b.p),w.b.t))return;if(out)E.push({sym:"gap",w,a,b,nm:w.off?"wire off":"broken",o:900});else join(a,b)});
 /* the parts as they are made, not as they are right now: a burnt coil is still on the diagram */
 B.parts.forEach((p,i)=>{const t=T[p.type];if(!t.el)return;const st=t.init();(t.set||[]).forEach(s=>{if(p.st[s[0]]!==undefined)st[s[0]]=p.st[s[0]]});const q={...p,st},K=k=>k==="gnd"?at("gnd"):at(key(p,k));let j=0;
  const put=(a,b,o={},x)=>{if(o.pw){if(t.thru)join(K(a),K(b));return}if(!o.sym||o.sym==="wire"||o.sym==="brk"){if(o.sym==="wire")join(K(a),K(b));return}E.push({p,k:o.k,sym:o.sym,nm:nameOf(p,o.nm),ta:a,tb:b,a:K(a),b:K(b),o:i*10+j++,...x})};
  t.el(q,{z:put,sw:(a,b,on,o)=>{if(o&&o.sym==="ol"){join(K(a),K(b));return}put(a,b,o)},cap:(a,b,uf,o)=>put(a,b,o),dc(){},src(){},mot3(){},
   xf:(a,b,c,d,nn,r,x,m,o)=>{if(o.sym==="tap"){E.push({p,k:o.k,sym:"tap",nm:o.nm,ta:a,tb:c,a:K(a),b:K(c),o:i*10+j++});return}if(o.sym!=="xf")return;const tap=p.type==="xfmr"&&!B.isWired(p,"240")&&B.isWired(p,"208")?"208":a;E.push({p,k:o.k,sym:"xf",nm:nameOf(p,o.nm),ta:tap,tb:b,a:K(tap),b:K(b),o:5000+i});if(!src.some(s=>s.p===p))src.push({p,l:K(c),r:K(d),tl:c,tr:d,low:1,...(p.type==="cpt"?{v:120,ln:"X1",rn:"X2"}:{v:24,ln:p.type==="aqua"?"":"R",rn:p.type==="aqua"?"":"C"})})},
   mot:(run,com,start,M,w,o)=>{E.push({p,k:o.k,sym:"mot",nm:o.nm,ta:run,tb:com,a:K(run),b:K(com),o:i*10+j++});E.push({p,k:o.k,sym:"start",nm:"",ta:start,tb:com,a:K(start),b:K(com),o:i*10+j++})}});
  if(p.type==="panel")src.unshift({p,l:K("L1"),r:K("L2"),n:K("N"),tl:"L1",tr:"L2",v:p.st.v,ln:"L1",rn:"L2"});if(p.type==="panel2")src.unshift({p,l:K("L1"),r:K("L2"),n:K("N"),tl:"L1",tr:"L2",v:p.st.v,ln:"L1",rn:"L2",tt:p.st.amps+" A breaker"},{p,l:K("L3"),r:K("L4"),n:K("N"),tl:"L3",tr:"L4",v:p.st.v,ln:"L1",rn:"L2",tt:p.st.amps2+" A breaker"});if(p.type==="panel1")src.unshift({p,l:K("H"),r:K("N"),tl:"H",tr:"N",v:120,ln:"L1",rn:"N"})});
 E.forEach(e=>{e.a=f(e.a);e.b=f(e.b)});src.forEach(s=>{s.l=f(s.l);s.r=f(s.r);if(s.n!=null)s.n=f(s.n)});
 /* the points of a 3-phase power circuit, each with the terminal it is named after. 0 the breaker, 1 behind a contactor, 2 before one, 3 at a motor */
 const feed=new Map(),near=(p,t)=>p.type==="panel3"?0:p.type==="cont3"&&t[0]==="T"?1:/^(cont3|f?disc3)$/.test(p.type)?2:3;legs.forEach(([p,t])=>{const k=f(at(key(p,t))),o=feed.get(k);if(!o||near(p,t)<near(o.p,o.t))feed.set(k,{p,t})});
 const rail=new Set([...src.flatMap(s=>[s.l,s.r,s.n]).filter(x=>x!=null),...feed.keys()]),short=E.filter(e=>e.a===e.b);
 let G=E.filter(e=>e.a!==e.b).map(e=>({u:e.a,v:e.b,t:{leaf:e,w:LAD_W[e.sym]||1,h:1,o:e.o,load:!!LOADS[e.sym]}}));const seen=new Set(),drop=new Set(),extra=[];
 const flip=t=>t.leaf?{...t,rev:!t.rev}:{...t,c:(t.ser?[...t.c].reverse():t.c).map(flip)};
 const ser=(a,b)=>{const c=[...(a.ser?a.c:[a]),...(b.ser?b.c:[b])];return {ser:1,c,w:c.reduce((s,q)=>s+q.w,0),h:Math.max(...c.map(q=>q.h)),o:order(c),load:c.some(q=>q.load)}};
 /* a start winding stays right under its run winding, whatever hangs on it */
 const order=c=>{const m=c.flatMap(leaves).find(l=>l.sym==="start");return m?m.o:Math.min(...c.map(q=>q.o))};
 const para=(a,b)=>{const st=q=>leaves(q).some(l=>l.sym==="start")?0:1,c=[...(a.par?a.c:[a]),...(b.par?b.c:[b])],s0=c.some(q=>leaves(q).some(l=>l.sym==="mot"));c.sort((x,y)=>(s0?0:st(x)-st(y))||x.o-y.o);const m=s0?null:c.find(q=>!st(q));return {par:1,c,w:Math.max(...c.map(q=>q.w)),h:c.reduce((s,q)=>s+q.h,0),o:m?m.o:Math.min(...c.map(q=>q.o)),load:c.some(q=>q.load)}};
 const leaves=t=>t.leaf?[t.leaf]:t.c.flatMap(leaves);
 const fold=()=>{for(let go=true;go;){go=false;const deg=new Map(),by=new Map();G.forEach(e=>{[e.u,e.v].forEach(x=>{if(!deg.has(x))deg.set(x,[]);deg.get(x).push(e)})});
   /* loose ends */
   const loose=G.filter(e=>[e.u,e.v].some(x=>!rail.has(x)&&deg.get(x).length===1));if(loose.length){loose.forEach(e=>leaves(e.t).forEach(l=>drop.add(l)));G=G.filter(e=>!loose.includes(e));go=true;continue}
   for(const e of G){const k=Math.min(e.u,e.v)+"-"+Math.max(e.u,e.v),o=by.get(k);if(o){o.t=para(o.t,o.u===e.u?e.t:flip(e.t));G=G.filter(q=>q!==e);go=true;break}by.set(k,e)}if(go)continue;
   for(const [x,l] of deg){if(rail.has(x)||l.length!==2)continue;const [a,b]=l;if(a===b)continue;const A=a.v===x?a:{u:a.v,v:a.u,t:flip(a.t)},C=b.u===x?b:{u:b.v,v:b.u,t:flip(b.t)};G=G.filter(q=>q!==a&&q!==b);if(A.u===C.v){leaves(A.t).concat(leaves(C.t)).forEach(q=>drop.add(q))}else G.push({u:A.u,v:C.v,t:ser(A.t,C.t)});go=true;break}}};
 fold();
 /* a point in a bridge: take the piece that matters least out and show it by itself */
 for(let i=0;i<20;i++){const bad=G.filter(e=>!rail.has(e.u)||!rail.has(e.v));if(!bad.length)break;const mid=e=>+rail.has(e.u)+ +rail.has(e.v),e=bad.sort((x,y)=>mid(x)-mid(y)||(x.t.load-y.t.load)||y.t.o-x.t.o)[0];extra.push(e);G=G.filter(q=>q!==e);fold()}
 /* one section for each pair of rails of a source */
 const secs=[];const take=(l,r,o)=>{const m=G.filter(e=>e.u===l&&e.v===r||e.u===r&&e.v===l);if(!m.length)return;G=G.filter(e=>!m.includes(e));let t=null;m.forEach(e=>{const q=e.u===l?e.t:flip(e.t);t=t?para(t,q):q});secs.push({...o,l,r,t})};
 /* global SVC, svcOf, legNo -- from tph_parts.js. Without a 3-phase panel on the board nobody asks for them */
 if(feed.size){const sv=svcOf(B),no=o=>o.t==="N"?3:o.t==="G"?4:legNo(o.t),nm=o=>o.t.length<2?o.t:(near(o.p,o.t)%2?"T":"L")+(no(o)+1),two=new Map();
  G.forEach(e=>{const a=feed.get(e.u),b=feed.get(e.v);if(!a||!b)return;const [l,r]=no(a)<=no(b)?[e.u,e.v]:[e.v,e.u],k=l+"-"+r;if(!two.has(k)||two.get(k).o>e.t.o)two.set(k,{l,r,o:e.t.o})});
  [...two.values()].sort((x,y)=>x.o-y.o).forEach(({l,r})=>{const a=feed.get(l),b=feed.get(r),c=[a,b].find(o=>near(o.p,o.t)===1);take(l,r,{p:a.p,tl:a.t,tr:b.t,p2:b.p,pw:1,ln:nm(a),rn:nm(b),v:no(b)<3?sv:Math.round(SVC[sv].legs[no(a)%3][0]),tt:c?"behind "+(c.p.label||"the contactor"):""})})}
 src.forEach(s=>{take(s.l,s.r,s);if(s.n!=null){take(s.l,s.n,{...s,rn:"N",tr:"N",v:120});take(s.r,s.n,{...s,ln:"L2",tl:"L2",rn:"N",tr:"N",v:120})}});
 G.forEach(e=>extra.push(e));/* between rails that don't belong together */
 const shown=new Set();const mark=t=>leaves(t).forEach(l=>{if(l.p)shown.add(l.p.id)});secs.forEach(s=>mark(s.t));extra.forEach(e=>mark(e.t));
 const idle=B.parts.filter(p=>!shown.has(p.id)&&!["panel","panel1","panel2","pblk","tb","nut"].includes(p.type)&&!T[p.type].pt&&(T[p.type].terms||[]).some(q=>B.wires.some(w=>w.a.p===p.id&&w.a.t===q[0]||w.b.p===p.id&&w.b.t===q[0])));
 return {secs,extra,idle,short,flip,node:(p,t)=>f(at(key(p,t))),f:k=>f(at(k))}}

/* "the control transformer", but "Transformer 2" */
const theName=p=>{const n=p.label||T[p.type].short;return /^[A-Z][a-z]+( [a-z]+)*$/.test(n)?"the "+n.toLowerCase():n};

/* a test lead on a point of the diagram: [its tip, where its handle begins and ends], s: its drawing */
const ladLead=(q,k)=>{const red=k==="b",c=red?["#c9281b","#7c140b"]:["#23282b","var(--lead,#000)"],a=red?58:122,e=l=>({x:q.x+l*Math.cos(a*Math.PI/180),y:q.y+l*Math.sin(a*Math.PI/180)});
 return Object.assign([q,e(14),e(60)],{s:`<g class="pb" transform="translate(${q.x} ${q.y}) rotate(${a})"><path d="M0 0L6 -1.5H14V1.5H6Z" fill="#e8ecee" stroke="#4d555a" stroke-width=".7"/><path d="M14 -4.2H46Q56 -3.6 60 -2V2Q56 3.6 46 4.2H14Z" fill="${c[0]}" stroke="${c[1]}" stroke-width=".9"/></g>`})};

/* plan: another planner with the same answer. V.tint(key): the color of a point that no closed contact joins to a rail */
function mkLView(svg,plan=ladPlan){
 const NS="http://www.w3.org/2000/svg",el=(n,c,par)=>{const e=document.createElementNS(NS,n);if(c)e.setAttribute("class",c);if(par)par.appendChild(e);return e},set=(e,a,v)=>{v=""+v;if(e["_"+a]!==v){e["_"+a]=v;e.setAttribute(a,v)}};
 const V={B:null,hid:false,live:true,sel:null,marks:[],probes:{},lift:null,clamp:null,lit:null,calm:true,/* the fewest columns between two rails, and the circuits side by side instead of one under the other */cols:5.6,row:false};svg.innerHTML="";const bg=el("rect","bg",svg),gH=el("g","ly-lit",svg),gB=el("g","ly-line",svg),gI=el("g","ly-item",svg),gP=el("g","ly-probe",svg);
 let P=null,items=[],bars=[],texts=[],spots=[],W=0,H=0,ve=-1,els=new Map(),color=new Map();
 V.use=B=>{V.B=B;V.sel=V.lit=null;V.marks=[];V.probes={};V.lift=V.clamp=null;ve=-1;if(B)V.sync(true)};
 /* a piece that joins two rows of one circuit gets a row of its own in between */
 const bridge=(e,put)=>{const w=e.t.w*LCOL,rows=n=>{const r=[];bars.forEach(b=>{if(b.n===n&&!b.v)r.push({y:b.y1,a:Math.min(b.x1,b.x2),b:Math.max(b.x1,b.x2)})});items.forEach(i=>{const st=i.e.sym==="start";if(i.u===n&&!(st&&i.rev))r.push({y:i.y,a:i.x-i.w/2,b:i.x-i.w/2});if(i.v===n&&!(st&&!i.rev))r.push({y:i.y,a:i.x+i.w/2,b:i.x+i.w/2})});return r},in_=r=>r.b-r.a>60?[r.a+20,r.b-20]:[r.a,r.b];let best=null;
  rows(e.u).forEach(p=>rows(e.v).forEach(q=>{const up=p.y<q.y?p:q,lo=up===p?q:p;if(Math.abs(lo.y-up.y-LROW)>2)return;const [ua,ub]=in_(up),[la,lb]=in_(lo);
   [[ua,Math.max(la,ua+w)],[Math.max(ua,la+w),la]].forEach(([xu,xl])=>{if(xu>ub+.5||xl>lb+.5)return;const c=Math.abs(xu-xl)+(xu+xl)*.01;if(!best||c<best.c)best={c,up:up.y,lo:lo.y,xu,xl,a:up===p}})}));
  if(!best)return false;const {up,lo,xu,xl,a}=best,cut=up+LROW/2-1,sh=v=>v>cut?v+LROW:v;items.forEach(i=>i.y=sh(i.y));bars.forEach(b=>{b.y1=sh(b.y1);b.y2=sh(b.y2)});texts.forEach(t=>t.y=sh(t.y));
  const nu=a?e.u:e.v,nl=a?e.v:e.u,left=xu<xl,l2=lo+LROW,ym=up+LROW,cutBar=(x,yy)=>{const b=bars.find(b=>!b.v&&b.y1===yy&&b.x1<x-.5&&b.x2>x+.5);if(b){bars.push({...b,x1:x});b.x2=x}};cutBar(xu,up);cutBar(xl,l2);
  bars.push({n:nu,x1:xu,x2:xu,y1:up,y2:ym,v:1},{n:nl,x1:xl,x2:xl,y1:ym,y2:l2,v:1});const uLeft=left===a;put(uLeft?e.t:P.flip(e.t),Math.min(xu,xl),Math.max(xu,xl),ym-LROW/2,left?nu:nl,left?nl:nu);return true};
 /* ---------- where everything goes ---------- */
 const lay=()=>{const B=V.B;P=plan(B,V.hid);items=[];bars=[];texts=[];spots=[];const cols=Math.max(V.cols,...P.secs.map(s=>s.t.w)),XL=LRAIL+30,XR=XL+cols*LCOL;let y=0,yLow=0,xEnd=XR;
  const put=(t,x0,x1,y0,u,v)=>{/* gives nothing, fills items and bars. u and v are the points at its two ends */
   const h=t.h*LROW;
   if(t.leaf){const w=t.w*LCOL,e=t.leaf,load=e.sym==="mot"||e.sym==="start"?!t.rev:LOADS[e.sym],x=load?x1-w:x0;items.push({e,rev:!!t.rev,x:x+w/2,y:y0+LROW/2,w,u,v});if(load&&x-x0>1)bars.push({n:u,x1:x0,x2:x,y1:y0+LROW/2,y2:y0+LROW/2});if(!load&&x1-(x+w)>1)bars.push({n:v,x1:x+w,x2:x1,y1:y0+LROW/2,y2:y0+LROW/2});return}
   if(t.par){let yy=y0;t.c.forEach(c=>{put(c,x0,x1,yy,u,v);yy+=c.h*LROW});const y1=y0+LROW/2,low=side=>{let q=y0,m=y1;t.c.forEach(c=>{if(!inside(c,side))m=q+LROW/2;q+=c.h*LROW});return m};bars.push({n:u,x1:x0,x2:x0,y1,y2:low(0),v:1});bars.push({n:v,x1:x1,x2:x1,y1,y2:low(1),v:1});return}
   /* in series: what is left over goes in front of the first piece with a load in it */
   const slack=x1-x0-t.w*LCOL,st0=t.c[0].leaf&&t.c[0].leaf.sym==="start"&&t.c[0].rev,li=st0?1:t.c.findIndex(c=>c.load);let x=x0,a=u;t.c.forEach((c,i)=>{let w=c.w*LCOL;if(i===(li<0?t.c.length-1:li))w+=slack;const b=i===t.c.length-1?v:mid(c,t.c[i+1]);put(c,x,x+w,y0,a,b);x+=w;a=b})};
  const ends=t=>t.leaf?(t.rev?[t.leaf.b,t.leaf.a]:[t.leaf.a,t.leaf.b]):t.ser?[ends(t.c[0])[0],ends(t.c[t.c.length-1])[1]]:ends(t.c[0]);const mid=(a,b)=>ends(a)[1],/* does this side of a piece begin inside a motor, behind its overload? */inside=(t,s)=>t.leaf?t.leaf.sym==="start"&&!!t.rev===(s===0):t.ser?inside(t.c[s?t.c.length-1:0],s):t.c.every(c=>inside(c,s));
  /* a circuit between two legs of a 3-phase supply goes by the name of what it feeds */const loadName=t=>{const l=t.leaf?LOADS[t.leaf.sym]&&t.leaf.p?t.leaf:null:t.c.map(loadName).find(Boolean);return l&&l.p?l.p.label:l};
 const section=(s,XL,XR)=>{const h=s.t.h*LROW,low=!!s.low,y0=y+(low?74:44);texts.push({k:"sec mid",x:(XL+XR)/2,y:y+(low?14:26),s:low?`${s.v} V from ${s.p.type==="aqua"?"inside the boiler control":theName(s.p)}`:`${s.v} V`+(s.tt?", "+s.tt:"")});
   if(low)items.push({e:{p:s.p,k:"t",sym:"sec",nm:`${T[s.p.type].short}, ${s.v} V side`,ta:s.tl,tb:s.tr},x:(XL+XR)/2,y:y+46,w:60,u:s.l,v:s.r,sec:1}),bars.push({n:s.l,x1:XL,x2:(XL+XR)/2-30,y1:y+46,y2:y+46}),bars.push({n:s.r,x1:(XL+XR)/2+30,x2:XR,y1:y+46,y2:y+46});
   const yt=low?y+46:y0-6,yb=y0+h-LROW/2+ (s.t.par?0:0);bars.push({n:s.l,x1:XL,x2:XL,y1:yt,y2:Math.max(yb,y0+LROW/2),v:1,rail:1});bars.push({n:s.r,x1:XR,x2:XR,y1:yt,y2:Math.max(yb,y0+LROW/2),v:1,rail:1});
   texts.push({k:"rail",x:XL,y:yt-7,s:s.ln});texts.push({k:"rail",x:XR,y:yt-7,s:s.rn});put(s.t,XL,XR,y0,s.l,s.r);spots.push([s.pw?loadName(s.t)||`${s.v} V`:`${s.v} V`,XL-34,y-6,XR-XL+68,y0+h+10-y]);y=y0+h+14};
  P.secs.forEach((s,i)=>{const dx=V.row?i*(XR-XL+LRAIL+46):0;if(V.row)y=0;section(s,XL+dx,XR+dx);yLow=Math.max(yLow,y);xEnd=XR+dx});y=yLow;
  P.extra=P.extra.filter(e=>{if(!bridge(e,put))return true;y+=LROW;return false});
  if(P.extra.length){texts.push({k:"sec",x:XL-LRAIL,y:y+17,s:"Between numbered points"});y+=30;const num=new Map(),nn=k=>{if(!num.has(k))num.set(k,num.size+1);return num.get(k)};
   P.extra.forEach(e=>{const w=e.t.w*LCOL;put(e.t,XL+40,XL+40+w,y,e.u,e.v);[[XL+40,e.u],[XL+40+w,e.v]].forEach(([x,k])=>texts.push({k:"num",x,y:y+LROW/2,s:nn(k),n:k}));y+=e.t.h*LROW});
   num.forEach((q,k)=>{const b=bars.find(z=>z.n===k&&!z.rail&&z.y1<y-P.extra.reduce((s,e)=>s+e.t.h*LROW,0));if(b)texts.push({k:"num",x:b.x1,y:b.y1,s:q,n:k})})}
  if(P.idle.length){texts.push({k:"note",x:XL-LRAIL,y:y+18,s:"Not in a complete circuit: "+P.idle.map(p=>p.label||T[p.type].short).join(", ")});y+=28}
  if(!P.secs.length&&!P.extra.length){texts.push({k:"note",x:XL-LRAIL,y:y+22,s:P.idle.length?"No complete circuit yet.":"Nothing is wired yet."});y+=40}
  W=xEnd+LRAIL+30;H=y+8};
 /* the two ends of an item as points a meter can touch */
 const tl=it=>it.rev?it.e.tb:it.e.ta,tr=it=>it.rev?it.e.ta:it.e.tb;
 const real=(p,t)=>{if(t&&t[0]!=="_")return t;/* a point inside a part: the terminal it belongs to */const m={comp:{_r:"R",_c:"C",_s:"S"},cfan:{_r:"WH",_c:"BK",_s:"BN"},blower:{_m:"BK",_c:"WH"},aqua:{_t:"T1",_c:"B2"},strip:{}}[p.type];return m&&m[t]||null};
 const keyOf=(it,side)=>{if(!it.e.p)return null;const t=real(it.e.p,side?tr(it):tl(it));return t?tkey(it.e.p.id,t):null};
 V.sync=()=>{lay();ve=V.B.ver;gB.textContent="";gI.textContent="";els=new Map();
  bars.forEach(b=>{b.el=el("path","lb"+(b.rail?" rail":""),gB);b.el.setAttribute("d",`M${b.x1} ${b.y1}L${b.x2} ${b.y2}`)});
  /* a dot where three lines meet */
  const cnt=new Map();const add=(x,y,n)=>{const k=x.toFixed(1)+","+y.toFixed(1);cnt.set(k,{c:(cnt.get(k)||{c:0}).c+1,x,y,n})};items.forEach(i=>{const st=i.e.sym==="start";if(!(st&&i.rev))add(i.x-i.w/2,i.y,i.u);if(!(st&&!i.rev))add(i.x+i.w/2,i.y,i.v)});bars.forEach(b=>{if(!b.v){add(b.x1,b.y1,b.n);add(b.x2,b.y2,b.n)}});
  cnt.forEach(q=>{const on=bars.filter(b=>b.v&&Math.abs(b.x1-q.x)<.5&&b.y1<=q.y+.5&&b.y2>=q.y-.5&&b.y2-b.y1>1);if(!on.length)return;const through=on.some(b=>b.y1<q.y-1),down=on.some(b=>b.y2>q.y+1);if(q.c+(through?1:0)+(down?1:0)>=3){const d=el("circle","ld",gB);d.setAttribute("cx",q.x);d.setAttribute("cy",q.y);d.setAttribute("r",3.4);d._n=q.n}});
  items.forEach((it,i)=>{const g=el("g","li"+(it.e.w?" gapi":""),gI);it.g=g;if(it.e.p)g.dataset.p=it.e.p.id;set(g,"transform",`translate(${it.x} ${it.y})`);const r=el("rect","hit",g);set(r,"x",-it.w/2+4);set(r,"y",-30);set(r,"width",it.w-8);set(r,"height",56);it.bd=el("g","",g)});
  texts.forEach(t=>{const e=el("text","lt "+t.k,gI);if(V.ts&&t.k!=="num")e.style.fontSize=13.5*V.ts+"px";set(e,"x",t.x);set(e,"y",t.y+(t.k==="num"?4.5:0));e.textContent=t.s;if(t.k==="num"){const c=document.createElementNS(NS,"circle");c.setAttribute("cx",t.x);c.setAttribute("cy",t.y);c.setAttribute("r",9);c.setAttribute("class","lnum");gI.insertBefore(c,e)}});
  V.paint(true)};
 /* which rail a point is joined to through closed contacts */
 const sides=()=>{const B=V.B;color=new Map();if(V.hid||!V.live)return;const adj=new Map(),put=(a,b)=>{if(!adj.has(a))adj.set(a,[]);adj.get(a).push(b)};B.els.forEach(e=>{if(e.t==="sw"&&e.on&&e.r<300){put(e.a,e.b);put(e.b,e.a)}else if(e.sym==="tap"){put(e.a,e.c);put(e.c,e.a)}});
  const N=B.nets().net,go=(s,c)=>{const q=[s],seen=new Set(q);while(q.length){const x=q.pop();color.set(x,color.has(x)&&color.get(x)!==c?"S":c);(adj.get(x)||[]).forEach(y=>{if(!seen.has(y)){seen.add(y);q.push(y)}})}};
  P.secs.forEach(s=>{if(s.pw)return;const l=N.get(tkey(s.p.id,s.tl)),r=N.get(tkey(s.p.id,s.tr)),v=cx.abs(cx.sub(B.phasor(tkey(s.p.id,s.tl)),B.phasor(tkey(s.p.id,s.tr))));if(v>s.v*.3){if(!s.done)go(l,"A"),go(r,"B")}})};
 const COL={A:"var(--lsA)",B:"var(--lsB)",S:"var(--bad)"};
 const colOf=key=>{if(V.hid||!V.live||!key)return "var(--ink)";const c=color.get(V.B.nets().net.get(key));return c?COL[c]:V.tint?V.tint(key):"var(--lsN)"};
 /* color of a point of the plan: any terminal that belongs to it. A pulled wire can split it, so an item takes its own terminal */
 const nodeCol=n=>{if(V.hid||!V.live)return "var(--ink)";let c=null;for(const it of items){if(!it.e.p)continue;for(const [m,t] of [[it.u,tl(it)],[it.v,tr(it)]]){if(m===n&&t){const k=tkey(it.e.p.id,t),q=color.get(V.B.nets().net.get(k));if(q){c=COL[q];break}const z=V.tint?V.tint(k):"var(--lsN)";if(z!=="var(--lsN)"){c=z;break}}}if(c)break}return c||"var(--lsN)"};
 const isOn=it=>{const B=V.B,e=it.e;if(!e.p)return false;if(e.sym==="mot"||e.sym==="start")return Math.abs(e.p.st.w||0)>.3;const x=B.els.find(q=>q.p===e.p&&q.k===e.k);if(!x)return LOADS[e.sym]?false:false;if(x.t==="sw")return x.on;const v=cx.abs(x.V),nom=voltOf(e.p,e.ta==="H1"||e.ta==="A"||e.ta==="A1"?e.ta:real(e.p,e.ta)||e.ta)==="l"?24:e.sym==="heat"||e.sym==="mot1"||e.sym==="lamp"||e.sym==="sol"||e.sym==="coil"?(e.p.st.v||(["inducer","hsi","pump"].includes(e.p.type)?120:240)):240;return v>nom*.6};
 /* V.ts makes the letters bigger where the diagram has to be small */
 const tx=(x,y,t,z,...r)=>lsT(x,y,t,+(z*(V.ts||1)).toFixed(1),...r);
 V.paint=()=>{const B=V.B;if(!B||!P)return;if(ve!==B.ver)return V.sync();sides();const nc=new Map(),cn=n=>{if(!nc.has(n))nc.set(n,nodeCol(n));return nc.get(n)};bars.forEach(b=>set(b.el,"stroke",cn(b.n)));gB.querySelectorAll(".ld").forEach(d=>set(d,"fill",cn(d._n)));
  const letters=(it,w)=>{const m={comp:{_c:"C",_r:"R",s:"S"},cfan:{_c:"BK",_r:"WH",s:"BN"},blower:{_c:"WH",_m:"",s:""}}[it.e.p.type];return !m?"":tx(-w+11,15,m[tl(it)],10.5,"var(--muted)","start",600)+tx(w-11,15,m[tr(it)],10.5,"var(--muted)","end",600)+tx(it.rev?w-11:-w+11,LROW+15,m.s,10.5,"var(--muted)",it.rev?"end":"start",600)};
  const L=(e,t,x,an)=>{const q=e.p&&t&&t[0]!=="_"?termsOf(e.p).find(r=>r[0]===t):null;return q&&q[3]&&q[3]!=="coil"?tx(x,e.sym==="xf"||e.sym==="sol"||e.sym==="box"?26:15,/^(black|white|brown|brn\/wht|blue|red)$/.test(q[3])?q[0]:q[3]==="yellow"?"YEL":q[3],10.5,"var(--muted)",an,600):""};
  items.forEach(it=>{const e=it.e,w=it.w/2,a=e.p?colOf(tkey(e.p.id,tl(it))):cn(it.u),b=e.p?colOf(tkey(e.p.id,tr(it))):cn(it.v),on=V.hid||!V.live?null:isOn(it),load=LOADS[e.sym],nm=e.p?e.nm:e.nm;let s="";
   if(it.sec){s=lsP(`M-30 0H-20`,a)+lsP("M30 0H20",b)+lsP("M-20 0"+lsHumps(4,5),"var(--ink)",2.6)+lsP("M-20 -10H20M-20 -14H20","var(--ink)",1.6)}
   else if(e.sym==="mot"){/* overload, then the two windings. The part's common terminal is on the side of the overload */
    const cL=it.rev,q=cL?-1:1,ol=!(e.p.st.ol&&!V.hid),ox=cL?-w+24:w-24,rx=cL?20:-20;s=lsP(`M${-w} 0H${cL?-w+6:-w+13}`,a)+lsP(`M${w} 0H${cL?w-13:w-6}`,b);
    s+=`<rect class="mbox" x="${-w+6}" y="-24" width="${2*w-12}" height="${LROW+45}" rx="8"/>`+`<g transform="translate(${ox} 0) scale(.8)">${ladSym("ol",on===null?null:ol,{a:cL?a:cIn(e,it),b:cL?cIn(e,it):b})}</g>`+lsP(cL?`M${ox+17} 0H${rx-20}`:`M${rx+20} 0H${ox-17}`,cIn(e,it))+`<g transform="translate(${rx} 0)">${ladSym("run",on,{a:cL?cIn(e,it):a,b:cL?b:cIn(e,it)})}</g>`+lsP(cL?`M${rx+20} 0H${w-6}`:`M${-w+6} 0H${rx-20}`,cL?b:a)+tx(rx,-9,"run",11,"var(--muted)","middle",600)+letters(it,w)}
   else if(e.sym==="start"){/* it begins behind the overload, on the row above */const c=cIn(e,it),rx=it.rev?20:-20,cx0=it.rev?-w+45:w-45;s=lsP(it.rev?`M${cx0} ${-LROW}V0H${rx-20}`:`M${cx0} ${-LROW}V0H${rx+20}`,c)+lsP(it.rev?`M${rx+20} 0H${w}`:`M${-w} 0H${rx-20}`,it.rev?b:a)+`<circle cx="${cx0}" cy="${-LROW}" r="3.4" fill="${c}"/><g transform="translate(${rx} 0)">${ladSym("run",on,{a:it.rev?c:a,b:it.rev?b:c})}</g>`+tx(rx,-9,"start",11,"var(--muted)","middle",600)}
   else s=(w>22?lsP(`M${-w} 0H-22`,a)+lsP(`M${w} 0H22`,b):"")+ladSym(e.sym,on,{a,b,t:e.sym==="coil"?e.nm:e.sym==="box"?"":""});
   /* names above, terminal letters below */
   const title=e.sym==="start"||e.sym==="coil"||it.sec?"":nm;
   s+=(title?tx(0,e.sym==="mot"?-28:/^pb/.test(e.sym)?-27:e.sym==="sel"?-34:-19,title,12,"var(--ink)"):"")+(e.sym==="mot"||e.sym==="start"||it.sec?"":L(e,tl(it),-w+5,"start")+L(e,tr(it),w-5,"end"));
   if(it.s!==s){it.s=s;it.bd.innerHTML=s}it.g.classList.toggle("sel",!!(e.p&&V.sel===e.p.id));it.g.classList.toggle("mk",V.marks.some(m=>e.p&&m.p===e.p.id))});
  /* a circuit that is being followed: its lines, and what lies between two of its points */
  let h="";if(V.lit&&V.lit.size){const on=new Set();B.wires.forEach(w=>{if(V.lit.has(w.id)){on.add(P.node(B.byId(w.a.p),w.a.t));on.add(P.node(B.byId(w.b.p),w.b.t))}});bars.forEach(b=>{if(on.has(b.n))h+=`M${b.x1} ${b.y1}L${b.x2} ${b.y2}`});items.forEach(i=>{if(on.has(i.u)&&on.has(i.v)&&i.e.sym!=="box")h+=`M${i.x-i.w/2} ${i.y}H${i.x+i.w/2}`})}
  if(gH._s!==h){gH._s=h;gH.innerHTML=h?`<path d="${h}"/>`:""}
  /* the start winding begins behind the overload, inside the box: its line to the outside is left away */
  marks()};
 const cIn=(e,it)=>colOf(tkey(e.p.id,"_c"));
 V.at=key=>{const [id,t]=key[0]==="~"?[]:key.split(":");if(!id)return null;for(const it of items){if(!it.e.p||it.e.p.id!==id)continue;if(real(it.e.p,tl(it))===t)return {x:it.x-it.w/2+(it.sec?0:4),y:it.y,d:1};if(real(it.e.p,tr(it))===t)return {x:it.x+it.w/2-(it.sec?0:4),y:it.y,d:1}}
  /* a terminal that no symbol shows: another one on the same joined point */
  const B=V.B,n=B.netAt(key);for(const it of items){if(!it.e.p)continue;for(const s of [0,1]){const k=keyOf(it,s);if(k&&B.netAt(k)===n)return {x:it.x+(s?1:-1)*(it.w/2-4),y:it.y,d:1}}}return null};
 const stick={};V.leadAt=(x,y,tol)=>["b","a"].find(k=>stick[k]&&(BK.near([stick[k][1],stick[k][2]],x,y).d<Math.max(6,tol)||Math.hypot(stick[k][0].x-x,stick[k][0].y-y)<tol))||null;
 V.tip=k=>({x:stick[k][0].x,y:stick[k][0].y,d:1});
 const marks=()=>{let n="";["a","b"].forEach(k=>{const q=V.lift&&V.lift.k===k?V.lift:V.probes[k]&&V.at(V.probes[k]);stick[k]=q?ladLead(q,k):null;if(q)n+=stick[k].s});if(gP._s!==n){gP._s=n;gP.innerHTML=n}};
 /* the circuits one by one, for a small screen: [name,x,y,w,h] */
 V.spots=()=>spots.map((s,i)=>{const n=spots.filter(q=>q[0]===s[0]).length;return n>1?[`${s[0]}, ${["first","second","third","fourth"][spots.slice(0,i).filter(q=>q[0]===s[0]).length]}`,...s.slice(1)]:s});
 V.spin=()=>{};V.box=(m=12)=>({x:-m+8,y:-m,w:W+m,h:H+2*m});
 V.setView=b=>{V.view=b;set(bg,"x",b.x-400);set(bg,"y",b.y-400);set(bg,"width",b.w+800);set(bg,"height",b.h+800)};
 V.hit=(x,y,tol,o={})=>{if(o.terms){let best=null,bd=tol*1.5;items.forEach(it=>[0,1].forEach(s=>{const k=keyOf(it,s);if(!k)return;const d=Math.hypot(it.x+(s?1:-1)*(it.w/2-4)-x,it.y-y);if(d<bd){bd=d;const [id,t]=k.split(":");best={k:"term",p:V.B.byId(id),t,key:k}}}));if(best)return best}
  let h=null;items.forEach(it=>{if(Math.abs(x-it.x)<it.w/2-4&&Math.abs(y-it.y)<30)h=it.e.w?{k:"wire",w:it.e.w,at:{x,y,f:.5}}:{k:"part",p:it.e.p,e:it.e}});return h};
 V.partEl=id=>{const it=items.find(i=>i.e.p&&i.e.p.id===id);return it&&it.g};V.wireEl=()=>null;
 V.plan=()=>P;V.items=()=>items;
 return V}
