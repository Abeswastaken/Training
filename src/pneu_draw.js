/* ============ PNEUMATIC BUILDER: the picture of a board ============
 V=mkView(svg)
 V.use(B)      show this board        V.sync(all)   parts or lines have changed: lay the lines again (all: every line from scratch)
 V.paint()     readings have changed  V.spin(dt)    wheels and moving dashes, every frame
 V.hit(x,y,tol,ports)  what is at a spot: {k:"port",p,t} {k:"part",p} {k:"line",l,at} or null
 V.edit show fittings to join, V.kinds only these kinds of them (a Set of air, water, duct, elec), V.hid nothing that only a tool can tell, V.diag drawing with symbols, V.pins ports whose pressure is tagged
 A part's picture is replaced only when it has changed, and the group around it never, so a press on a part is never lost */
const KNO={air:1,water:2,duct:3,elec:4},NAMEPX=6.3;
const pdir=(p,q)=>{const t=T[p.type];return q[1]>=t.w?0:q[2]>=t.h?1:q[1]<=0?2:3};
/* a tube is pushed over a barb. The air station has threaded pipe ends */
const PIPED={comp:1,dryer:1,filter:1,prv:1,prv2:1};
function mkView(svg){
 const NS="http://www.w3.org/2000/svg",el=(n,c,par)=>{const e=document.createElementNS(NS,n);if(c)e.setAttribute("class",c);if(par)par.appendChild(e);return e},set=(e,a,v)=>{v=""+v;if(e["_"+a]!==v){e["_"+a]=v;e.setAttribute(a,v)}};
 const V={B:null,edit:false,kinds:null,hid:false,diag:false,names:true,pins:[],sel:null,from:null,ghost:null,marks:[],notes:[],calm:!!(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches)};
 svg.innerHTML=PN_DEFS+`<defs><pattern id="pnDots" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="1" fill="var(--line)" opacity=".55"/></pattern></defs>`;
 const bg=el("rect","bg",svg),dots=el("rect","dots",svg),LY={};["room","duct","water","part","elec","air","name","tag","port","mark","note"].forEach(k=>LY[k]=el("g","ly-"+k,svg));
 dots.setAttribute("fill","url(#pnDots)");
 const R=BK.router(1600,1000);let pe=new Map(),le=new Map(),keys=new Map(),jt=[],boxes=[];V.res=new Map();
 V.use=B=>{V.B=B;Object.values(LY).forEach(g=>g.textContent="");pe=new Map();le=new Map();keys=new Map();V.res=new Map();V.sel=V.from=V.ghost=null;V.notes=[];V.marks=[];if(B)V.sync(true)};
 const nameBox=p=>{const l=labOf(p);if(!l||!p.label)return null;const w=p.label.length*NAMEPX,a=l[2]||"middle";return {x:p.x+l[0]-(a==="middle"?w/2:a==="end"?w:0),y:p.y+l[1]-12,w,h:16}};
 V.nameBox=nameBox;
 const inRoom=(x,y)=>V.B.parts.some(r=>r.type==="room"&&x>r.x&&x<r.x+T.room.w&&y>r.y&&y<r.y+T.room.h);
 const walls=()=>{R.clear();boxes=[];V.B.parts.forEach(p=>{const t=T[p.type];
   if(p.type==="room"){[[0,0,t.w,0],[0,t.h,t.w,0],[0,0,0,t.h],[t.w,0,0,t.h]].forEach(q=>R.box({x:p.x+q[0],y:p.y+q[1],w:q[2],h:q[3]},8));R.box({x:p.x+210,y:p.y+4,w:106,h:112},3);R.box({x:p.x+4,y:p.y+t.h-50,w:t.w-8,h:46},.6);boxes.push({x:p.x+205,y:p.y+4,w:110,h:112})}
   else{const b={x:p.x,y:p.y,w:t.w,h:t.h};R.box(b);boxes.push(b)}
   const n=nameBox(p);if(n){R.box(n,3);boxes.push(n)}})};
 const lines=()=>{const B=V.B,N={};return B.links.map(l=>{const pa=B.byId(l.a.p),pb=B.byId(l.b.p),qa=B.def(pa,l.a.t),qb=B.def(pb,l.b.t);let net;
   if(l.k==="elec")net=4e4+[...B.links.filter(o=>o.k==="elec")].findIndex(o=>o.a.p===l.a.p&&o.a.t===l.a.t);else{N[l.k]=N[l.k]||B.nets(l.k);net=KNO[l.k]*1e4+N[l.k].net.get(pkey(l.a.p,l.a.t))}
   /* a pinched tube still belongs to its net on the picture */
   return {id:l.id,net,k:l.k,a:{x:pa.x+qa[1],y:pa.y+qa[2],d:pdir(pa,qa)},b:{x:pb.x+qb[1],y:pb.y+qb[2],d:pdir(pb,qb)},via:l.via}})};
 const lkey=l=>[l.a.x,l.a.y,l.a.d,l.b.x,l.b.y,l.b.d,(l.via||[]).map(v=>v.x+","+v.y).join(";")].join();

 V.sync=all=>{const B=V.B;walls();const L=lines();L.forEach(l=>{const k=lkey(l);if(!all&&keys.get(l.id)===k&&V.res.has(l.id)&&R.free(V.res.get(l.id)))l.pts=V.res.get(l.id);keys.set(l.id,k)});
  V.res=R.route(L,all?3:1);V.L=L;const J=R.joints(L,V.res);jt=J.tees;
  /* parts */
  const ids=new Set(B.parts.map(p=>p.id));pe.forEach((o,id)=>{if(!ids.has(id)){o.g.remove();o.n.remove();pe.delete(id)}});
  B.parts.forEach(p=>{const t=T[p.type];let o=pe.get(p.id);if(!o){const g=el("g","part",LY[p.type==="room"?"room":"part"]);g.dataset.p=p.id;g.setAttribute("tabindex","0");g.setAttribute("role","button");
     const hit=el("rect","hit",g);set(hit,"x",-3);set(hit,"y",-3);set(hit,"width",t.w+6);set(hit,"height",t.h+6);const bd=el("g","bd",g),rt=el("g","rt",g),hl=el("rect","hl",g);set(hl,"x",-5);set(hl,"y",-5);set(hl,"width",t.w+10);set(hl,"height",t.h+10);set(hl,"rx",7);
     o={g,bd,rt,hl,n:el("text","nm",LY.name),a:0,s:null,r:null};pe.set(p.id,o)}
   set(o.g,"transform",`translate(${p.x} ${p.y})`);set(o.g,"aria-label",p.label||t.name);
   const l=labOf(p),show=V.names&&l&&p.label;o.n.style.display=show?"":"none";if(show){set(o.n,"x",p.x+l[0]);set(o.n,"y",p.y+l[1]);o.n.style.textAnchor=l[2]||"middle";o.n.setAttribute("class","nm"+(p.type!=="room"&&inRoom(p.x+l[0],p.y+l[1])?" in":""));if(o.n.textContent!==p.label)o.n.textContent=p.label}});
  /* lines: a gap in the lower line where another one passes over it */
  const lid=new Set(B.links.map(l=>l.id));le.forEach((o,id)=>{if(!lid.has(id)){o.g.remove();le.delete(id)}});
  L.sort((a,b)=>a.net-b.net).forEach(l=>{let o=le.get(l.id);if(!o){const g=el("g","ln "+l.k);g.dataset.l=l.id;o={g,l:B.links.find(x=>x.id===l.id),h:[],off:0};["o","c","s","f"].forEach(c=>o[c]=el("path",c,g));le.set(l.id,o)}
   LY[l.k].appendChild(o.g);o.h.forEach(h=>h.remove());o.h=(J.over.get(l.id)||[]).map(q=>{const h=el("path","h"+(inRoom(q.x,q.y)?" in":""));h.setAttribute("d",q.flat?`M${q.x-9} ${q.y}h18`:`M${q.x} ${q.y-9}v18`);o.g.insertBefore(h,o.g.firstChild);return h});
   const pts=V.res.get(l.id),x=B.links.find(q=>q.id===l.id);o.pts=pts;o.l=x;o.net=l.net;
   const barb=(id,t)=>l.k==="air"&&!V.diag&&!PIPED[B.byId(id).type]&&!(B.byId(id).type==="main")?7:0,d=BK.round(pts,V.diag?0:l.k==="duct"?14:l.k==="water"?9:8,[barb(x.a.p),barb(x.b.p)]);
   ["o","c","s","f"].forEach(c=>set(o[c],"d",d))});
  V.paint(true)};

 /* flow in each line: what goes in at the ports on one side of it has to come out on the other side */
 const linkFlow=()=>{const B=V.B,by=new Map(),out=new Map();B.links.forEach(l=>{if(l.k==="elec")return;const a=pkey(l.a.p,l.a.t),b=pkey(l.b.p,l.b.t);[[a,b,1],[b,a,-1]].forEach(([u,w,s])=>{if(!by.has(u))by.set(u,[]);by.get(u).push([w,l,s])})});
  const seen=new Set();by.forEach((_,r)=>{if(seen.has(r))return;const go=(u,from)=>{seen.add(u);let q=B.Q.get(u)||0;by.get(u).forEach(([w,l,s])=>{if(l===from||seen.has(w))return;const d=go(w,l);out.set(l.id,-s*d);q+=d});return q};go(r,null)});return out};
 V.flows=new Map();
 V.paint=force=>{const B=V.B;if(!B)return;const v={hid:V.hid,Tout:B.Tout};
  if(bg._d!==V.diag){bg._d=V.diag;svg.classList.toggle("diag",V.diag)}svg.classList.toggle("edit",V.edit);svg.classList.toggle("hid",V.hid);
  B.parts.forEach(p=>{const o=pe.get(p.id),t=T[p.type];if(!o)return;const s=V.diag?t.diag(p):t.draw(p,v);if(s!==o.s){o.s=s;o.bd.innerHTML=s}
   const r=t.rot&&!V.diag?t.rot(p):null,rk=r?r[2]:"";if(rk!==o.r){o.r=rk;o.rt.innerHTML=rk?`<g>${rk}</g>`:""}o.sp=r?r[3]:0;if(r)set(o.rt,"transform",`translate(${r[0]} ${r[1]})`);
   o.g.classList.toggle("sel",V.sel===p.id)});
  const fl=V.flows=V.hid?new Map():linkFlow();
  le.forEach((o,id)=>{const l=o.l,a=B.byId(l.a.p),b=B.byId(l.b.p);if(!a||!b)return;o.g.classList.toggle("sel",V.sel===id);let c,q=fl.get(id)||0;
   if(V.diag){o.v=0;o.c.style.stroke="";return}
   if(l.k==="air"){c=V.hid?"#86aab0":airCol((B.p(a,l.a.t)+B.p(b,l.b.t))/2);o.v=Math.abs(q)>.8?Math.sign(q)*Math.min(70,9*Math.sqrt(Math.abs(q))):0}
   else if(l.k==="water"){const k=B.circ.get(pkey(l.a.p,l.a.t)),t=(B.t(a,l.a.t)+B.t(b,l.b.t))/2;c=V.hid?(k==="hw"?"#b0503f":k==="chw"?"#5a86c4":"#93a0a6"):watCol(k,t);o.v=Math.abs(q)>.15?Math.sign(q)*(14+Math.min(60,9*Math.abs(q))):0}
   else if(l.k==="duct"){c="#ced5d9";const t=B.t(q>=0?a:b,q>=0?l.a.t:l.b.t);o.f.style.stroke=ductCol(t);o.v=Math.abs(q)>40?Math.sign(q)*(20+Math.min(60,Math.abs(q)/20)):0}
   else{const on=B.el(a,l.a.t);c=V.hid?"#59656b":on?"#e2a412":"#59656b";o.v=0}
   if(o.cc!==c){o.cc=c;o.c.style.stroke=c}o.g.classList.toggle("fl",!!o.v)});
  if(force||V._pin!==V.pins.length+":"+V.B.ver)places();tags();marks()};

 /* a free spot on a line of this net for a tag of width w */
 let taken=[];const over=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
 const crowd=(r,net)=>{let c=0;boxes.concat(taken).forEach(b=>c+=over(r,b));V.L.forEach(l=>{if(l.net===net)return;const pts=V.res.get(l.id);for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];if(Math.min(a.x,b.x)<r.x+r.w&&Math.max(a.x,b.x)>r.x&&Math.min(a.y,b.y)<r.y+r.h&&Math.max(a.y,b.y)>r.y){c+=220;break}}});const vb=V.view;if(vb&&(r.x<vb.x+2||r.y<vb.y+2||r.x+r.w>vb.x+vb.w-2||r.y+r.h>vb.y+vb.h-2))c+=2000;return c};
 const spot=(net,w)=>{let best=null,bc=1e9;V.L.forEach(l=>{if(l.net!==net)return;const pts=V.res.get(l.id);for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],len=Math.hypot(b.x-a.x,b.y-a.y);[.5,.35,.65,.2,.8].forEach((f,j)=>{const x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f,r={x:x-w/2,y:y-9,w,h:18},c=crowd(r,net)+j*6+Math.max(0,(a.y===b.y?w+16:40)-len)*3-Math.min(60,len/8);if(c<bc){bc=c;best=r}})}});return best};
 let tg=[];const places=()=>{V._pin=V.pins.length+":"+V.B.ver;taken=[];tg=[];const done=new Set();if(V.diag&&!V.pins.length)return;
  V.pins.forEach(([pid,port])=>{const p=V.B.byId(pid);if(!p||!V.B.isLinked(p,port))return;const net=1e4+V.B.netOf(p,port);if(done.has(net))return;done.add(net);const r=spot(net,68),c=r?crowd(r,net):0;/* no room for it: the reading would cover something else */if(r&&c<300){taken.push(r);tg.push({p,port,r,c})}})};V.tagCost=()=>tg.map(o=>[o.p.label||o.p.type,o.port,Math.round(o.c)]);
 const tags=()=>{let s=V.hid?"":tg.map(o=>`<g transform="translate(${o.r.x+34} ${o.r.y+9})"><rect x="-34" y="-9.5" width="68" height="19" rx="5"/><text y="4.5">${V.B.p(o.p,o.port).toFixed(1)} psi</text></g>`).join("");s+=V.B.links.map(l=>{if(!l.leak&&!l.kink||V.hid&&!l.seen||!V.res.get(l.id))return "";/* a pinch or a leak, near one end of the longest piece of the tube: a pressure tag may sit in the middle */
    const m=BK.mid(V.res.get(l.id)),x=m.a.x+(m.b.x-m.a.x)*.8,y=m.a.y+(m.b.y-m.a.y)*.8;
    return `<g transform="translate(${x} ${y}) rotate(${m.flat?0:90})">${l.kink?`<path d="M-11 -4.2Q0 3.4 11 -4.2V-6H-11ZM-11 4.2Q0 -3.4 11 4.2V6H-11Z" fill="var(--paper)"/><path d="M-11 -4.2Q0 3 11 -4.2M-11 4.2Q0 -3 11 4.2" fill="none" stroke="#10282d" stroke-width="1.6"/>`:""}${l.leak?pHiss(0,0,0):""}</g>`}).join("");if(LY.tag._s!==s){LY.tag._s=s;LY.tag.innerHTML=s}
  const j=V.diag?jt.map(t=>`<circle cx="${t.x}" cy="${t.y}" r="3"/>`).join(""):jt.map(t=>t.k==="air"?`<circle class="tee" cx="${t.x}" cy="${t.y}" r="5.2"/>`:t.k==="water"?`<circle class="teew" cx="${t.x}" cy="${t.y}" r="8"/>`:"").join("");
  if(LY.air._j!==j){LY.air._j=j;let g=LY.air.querySelector(".tees");if(!g)g=el("g","tees");g.innerHTML=j;LY.air.appendChild(g)}else{const g=LY.air.querySelector(".tees");if(g&&g!==LY.air.lastChild)LY.air.appendChild(g)}};
 /* fittings you can join, the line you are pulling, marks a check has put on, readings taken with a tool */
 const marks=()=>{const B=V.B;let s="";if(V.edit){const L=B.linked(),f=V.from,fk=f&&B.kind(f.p,f.t);
   B.parts.forEach(p=>portsOf(p).forEach(q=>{if(!open(p,q))return;const on=L.has(pkey(p.id,q[0])),me=f&&f.p===p&&f.t===q[0],fit=f&&!me&&linkKind(fk,q[4])&&!(f.p===p);
    s+=`<g transform="translate(${p.x+q[1]} ${p.y+q[2]})" class="pt ${q[4]}${on?" on":""}${me?" me":""}${fit?" fit":""}${f&&!fit&&!me?" dim":""}"><circle class="r" r="${me||fit?11:8}"/><circle class="d" r="${me||fit?4.5:3}"/></g>`}))}
  if(LY.port._s!==s){LY.port._s=s;LY.port.innerHTML=s}
  let m="";if(V.ghost&&V.from){const a=B.pos(V.from.p,V.from.t);m+=`<path class="gh ${B.kind(V.from.p,V.from.t)}" d="M${a.x} ${a.y}L${V.ghost.x} ${V.ghost.y}"/>`}
  V.marks.forEach(k=>{const p=k.p&&B.byId(k.p);if(p){const t=T[p.type];m+=`<rect class="mk ${k.c||""}" x="${p.x-7}" y="${p.y-7}" width="${t.w+14}" height="${t.h+14}" rx="9"/>`}else if(k.l&&V.res.get(k.l))m+=`<path class="mkl ${k.c||""}" d="${BK.round(V.res.get(k.l),8)}"/>`});
  if(LY.mark._s!==m){LY.mark._s=m;LY.mark.innerHTML=m}
  const n=V.notes.map((k,i)=>noteSvg(k,i)).join("");if(LY.note._s!==n){LY.note._s=n;LY.note.innerHTML=n}};
 /* a reading that was taken: the tool on the spot, its number beside it */
 const ICON={air:`<circle r="10" fill="#fdfdf9" stroke="#8a6420" stroke-width="3"/><path d="M0 1L5 -5" stroke="#c0261a" stroke-width="2" stroke-linecap="round"/>`,temp:`<rect x="-4" y="-11" width="8" height="16" rx="4" fill="#fdfdf9" stroke="#39434a" stroke-width="1.5"/><circle cy="7" r="5.5" fill="#c0261a" stroke="#39434a" stroke-width="1.5"/><path d="M0 7V-5" stroke="#c0261a" stroke-width="2.6"/>`,volt:`<rect x="-8" y="-11" width="16" height="22" rx="3" fill="#f2c230" stroke="#39434a" stroke-width="1.5"/><rect x="-5" y="-8" width="10" height="7" fill="#23303a"/><circle cy="5" r="3" fill="#39434a"/>`};
 const noteSvg=(k,i)=>{if(!k.r){const w=k.s.length*7.2+32;let bc=1e9;[[0,-30],[0,30],[50,-26],[-50,-26],[50,26],[-50,26],[70,0],[-70,0]].forEach(([dx,dy],j)=>{const r={x:k.x+dx-w/2,y:k.y+dy-13,w,h:26},c=crowd(r,k.net)+j*30+V.notes.reduce((q,o)=>q+(o!==k&&o.r?over(r,o.r)*3:0),0);if(c<bc){bc=c;k.r=r}})}
  const r=k.r,cx=r.x+r.w/2,cy=r.y+13;return `<g class="nt"><path d="M${k.x} ${k.y}L${cx} ${cy}"/><circle class="spot" cx="${k.x}" cy="${k.y}" r="4.5"/><rect x="${r.x}" y="${r.y}" width="${r.w}" height="26" rx="6"/><g transform="translate(${r.x+14} ${cy})">${ICON[k.k]}</g><text x="${r.x+27}" y="${cy+4.5}">${k.s}</text></g>`};
 V.spin=dt=>{if(V.calm||V.diag)return;pe.forEach(o=>{if(o.sp&&o.rt.firstChild){o.a=(o.a+o.sp*dt)%360;o.rt.firstChild.setAttribute("transform",`rotate(${o.a.toFixed(1)})`)}});le.forEach(o=>{if(o.v){o.off=(o.off-o.v*dt)%960;o.f.setAttribute("stroke-dashoffset",o.off.toFixed(1))}})};

 /* fittings that can be joined here */
 const open=(p,q)=>q[1]!=null&&!portIdle(p,q[0])&&(!V.kinds||V.kinds.has(q[4]==="eo"||q[4]==="ei"?"elec":q[4]));
 V.box=(m=22)=>{const B=V.B;let a=1e9,b=1e9,c=-1e9,d=-1e9;const add=r=>{a=Math.min(a,r.x);b=Math.min(b,r.y);c=Math.max(c,r.x+r.w);d=Math.max(d,r.y+r.h)};B.parts.forEach(p=>{const t=T[p.type];add({x:p.x,y:p.y,w:t.w,h:t.h});const n=nameBox(p);if(n)add(n)});
  V.res.forEach((pts,id)=>{const k=(V.L.find(l=>l.id===id)||{}).k,q=k==="duct"?20:6;pts.forEach(p=>add({x:p.x-q,y:p.y-q,w:2*q,h:2*q}))});if(a>c)return {x:0,y:0,w:800,h:500};return {x:a-m,y:b-m,w:c-a+2*m,h:d-b+2*m}};
 /* the background fills whatever the page shows */
 V.setView=b=>{V.view=b;[bg,dots].forEach(e=>{set(e,"x",b.x-400);set(e,"y",b.y-400);set(e,"width",b.w+800);set(e,"height",b.h+800)});if(V.B)places()};

 V.hit=(x,y,tol,ports)=>{const B=V.B;if(ports){/* on the body of a part only a press right on its fitting starts a line */
  const on=B.parts.some(p=>p.type!=="room"&&x>=p.x&&x<=p.x+T[p.type].w&&y>=p.y&&y<=p.y+T[p.type].h);let best=null,bd=tol*(on?.9:1.5);B.parts.forEach(p=>portsOf(p).forEach(q=>{if(!open(p,q))return;const d=Math.hypot(p.x+q[1]-x,p.y+q[2]-y);if(d<bd){bd=d;best={k:"port",p,t:q[0]}}}));if(best)return best}
  let hit=null;for(let i=B.parts.length-1;i>=0;i--){const p=B.parts[i],t=T[p.type];if(p.type!=="room"&&x>=p.x-2&&x<=p.x+t.w+2&&y>=p.y-2&&y<=p.y+t.h+2){hit={k:"part",p};break}}
  if(hit)return hit;let bl=null,ld=tol;V.res.forEach((pts,id)=>{const l=B.links.find(q=>q.id===id);if(!l)return;const n=BK.near(pts,x,y),d=n.d-(l.k==="duct"?18:l.k==="water"?4:2);if(d<ld){ld=d;bl={k:"line",l,at:n}}});if(bl)return bl;
  /* a near miss counts as well */
  let nd=tol;B.parts.forEach(p=>{if(p.type==="room")return;const t=T[p.type],d=Math.hypot(Math.max(p.x-x,0,x-p.x-t.w),Math.max(p.y-y,0,y-p.y-t.h));if(d<nd){nd=d;hit={k:"part",p}}});if(hit)return hit;
  B.parts.forEach(p=>{const n=nameBox(p);if(n&&!hit&&x>=n.x&&x<=n.x+n.w&&y>=n.y&&y<=n.y+n.h)hit={k:"part",p}});if(hit)return hit;
  const r=B.parts.find(p=>p.type==="room"&&x>=p.x&&x<=p.x+T.room.w&&y>=p.y&&y<=p.y+T.room.h);return r?{k:"part",p:r}:null};
 V.partEl=id=>(pe.get(id)||{}).g;
 return V}
