/* ============ Carlyle 06D: two hands-on repairs, the valve plate and the pump end bearing head ============
 Pick a tool, tap a part. Drawn in inches with C6.p3, like the outside view, so every piece lines up with the one under it. */
/* run fn with another camera. V: {k px per inch, ox, oy, a and b: where +Z goes, c: how far +X drops, ax} */
C6.view=(V,fn)=>{const old=C6.V;C6.V=V;try{return fn()}finally{C6.V=old}};
C6.tone=(hex,f)=>{const n=parseInt(hex.slice(1),16),c=[n>>16,n>>8&255,n&255].map(v=>Math.round(Math.max(0,Math.min(255,f<1?v*f:v+(255-v)*(f-1)))));return `rgb(${c.join(",")})`};
/* outline of a rounded rectangle on the deck, [X,Z] points */
C6.rr=(x0,x1,z0,z1,r=.35)=>{const p=[];[[x1-r,z1-r,0],[x0+r,z1-r,90],[x0+r,z0+r,180],[x1-r,z0+r,270]].forEach(([x,z,a])=>{for(let i=0;i<=5;i++){const t=(a+i*18)*Math.PI/180;p.push([x+r*Math.cos(t),z+r*Math.sin(t)])}});return p};
C6.circ=(x,z,r,n=26)=>Array.from({length:n},(_,i)=>{const t=i/n*2*Math.PI;return [x+r*Math.cos(t),z+r*Math.sin(t)]});
C6.flat=(pts,y)=>"M"+pts.map(([x,z])=>C6.p3(x,y,z).join(" ")).join("L")+"Z";
/* a plate standing on the deck: outline, bottom, top, side colour, top paint, holes */
C6.slab3=(pts,y0,y1,side,top,holes=[],o="")=>{const v=C6.V,vx=(v.a||0)/(v.ax??1),n=pts.length;let s="";
 for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,nx=dz/L,nz=-dx/L;const ox=(a[0]+b[0])/2,oz=(a[1]+b[1])/2,cx=pts.reduce((q,p)=>q+p[0],0)/n,cz=pts.reduce((q,p)=>q+p[1],0)/n,sg=(ox-cx)*nx+(oz-cz)*nz>=0?1:-1,X=nx*sg,Z=nz*sg;if(X*vx+Z<=.001)continue;
  s+=`<path d="M${C6.p3(a[0],y0,a[1]).join(" ")}L${C6.p3(b[0],y0,b[1]).join(" ")}L${C6.p3(b[0],y1,b[1]).join(" ")}L${C6.p3(a[0],y1,a[1]).join(" ")}Z" fill="${C6.tone(side,.62+.5*Math.max(0,Z*.9-X*.35))}"/>`.replace("/>",` stroke="${C6.tone(side,.62+.5*Math.max(0,Z*.9-X*.35))}" stroke-width=".6"/>`)}
 return s+`<path d="${C6.flat(pts,y1)}${holes.map(h=>C6.flat(h,y1)).join("")}" fill-rule="evenodd" fill="${top}" ${o}/>`};
C6.hole=(x,z,r,y,d=.5,col="#1c2226")=>`<path d="${C6.flat(C6.circ(x,z,r),y)}" fill="${C6.tone(col,1.9)}"/><path d="${C6.flat(C6.circ(x,z,r*.96),y-Math.min(d,r*.35))}" fill="${col}" clip-path="none"/>`;
/* standing cap screw, seen from above. up: how far it is backed out */
C6.cap4=(x,z,y,up=0,c)=>{const X=[1,0,0],Z=[0,0,1],Y=[0,1,0];return (up?C6.stub([x,y,z],X,Z,Y,.15,up,"#9aa3a9","#9aa3a9"):`<path d="${C6.flat(C6.circ(x,z,.42),y)}" fill="#20272b" opacity=".35"/>`)+C6.stub([x,y+up,z],X,Z,Y,.36,.1,"#59636a","#77828a")+C6.stub([x,y+up+.1,z],X,Z,Y,.27,.27,"#2f373c",c||"#66717a")+C6.disc([x,y+up+.37,z],X,Z,.15,"#8b969d")};
C6.TP={L:8,W:3.1,cyl:[2.2,5.8],su:[1.5,6.5],di:[2.9,5.1],b:[[.5,-2.55],[4,-2.6],[7.5,-2.55],[.5,0],[7.500,0],[.5,2.55],[4,2.6],[7.5,2.55]],ring:[0,1,2,4,7,6,5,3]};
C6.outl=()=>C6.rr(0,C6.TP.L,-C6.TP.W,C6.TP.W,.5);
const c6Bh=()=>C6.TP.b.map(([x,z])=>C6.circ(x,z,.2,14));
/* gasket openings: suction on both ends, discharge in the middle, the web between them */
const c6Win=()=>[C6.rr(1.02,1.95,-2.05,2.05,.3),C6.rr(2.4,5.6,-2.05,2.05,.35),C6.rr(6.05,6.98,-2.05,2.05,.3)];
const c6Sh=(o=.28)=>`<path d="${C6.flat(C6.rr(-.25,C6.TP.L+.35,-C6.TP.W,C6.TP.W+.35,.6),-.06)}" fill="#000" opacity="${o}"/>`;
C6.L3={
 /* the block with its two cylinders. d: damage, clean: gasket scraped off */
 deck:(y,d,o={})=>{const T=C6.TP,out=C6.outl();let s=C6.slab3(out,y-1.9,y,"#76828a","url(#c6xHd)");if(!o.clean)s+=`<path d="${C6.flat(out,y)}${C6.flat(C6.rr(1,7,-2.1,2.1,.4),y)}" fill-rule="evenodd" fill="#4a3f35" opacity=".38"/>`;
  T.cyl.forEach((x,i)=>{const dp=i?1.15:.28;s+=`<path d="${C6.flat(C6.circ(x,0,1),y)}" fill="#dfe5e8"/>`;const id="c6bore"+i+(o.k||"");s+=`<clipPath id="${id}"><path d="${C6.flat(C6.circ(x,0,.97),y)}"/></clipPath><g clip-path="url(#${id})"><path d="${C6.flat(C6.circ(x,0,1),y)}" fill="#7e8a92"/><path d="${C6.flat(C6.circ(x,0,.97),y-dp)}" fill="url(#c6crown)"/>${d==="sreed"&&i===0?`<path d="${C6.flat(C6.rr(x-.75,x-.35,-.35,.1,.12),y-dp)}" fill="#4d565c"/><path d="${C6.flat(C6.rr(x-.5,x-.32,.2,.42,.06),y-dp)}" fill="#4d565c"/>`:""}</g><path d="${C6.flat(C6.circ(x,0,1),y)}" fill="none" stroke="#f3f6f7" stroke-width="1.600"/>`});
  s+=C6.hole(1.3,-1.65,.32,y)+C6.hole(4,0,.42,y);T.b.forEach(([x,z])=>{s+=C6.hole(x,z,.19,y)});
  if(!o.shear)[[1.5,1.62],[6.5,1.62],[1.5,-1.02],[6.5,-1.02]].forEach(([x,z],i)=>{if(i<2||1)s+=C6.stub([x,y,z],[1,0,0],[0,0,1],[0,1,0],.09,.42,"#c9d0d4","#f3f6f7")});return s},
 /* one suction valve per cylinder, on its two dowel pins, with its positioning springs */
 reeds:(y,d)=>C6.TP.su.map((x,i)=>{const sg=i?-1:1,br=d==="sreed"&&i===0,p=[];const w=.52;[[x-w*.45,-1.25],[x+w*.45,-1.25],[x+w*.9,-.75],[x+w*.95,.3],[x+w*.9,1.35],[x+w*.45,1.85],[x-w*.45,1.85],[x-w*.9,1.35],[x-w*.95,.3],[x-w*.9,-.75]].forEach(q=>p.push(q));
  let s=C6.slab3(p,y,y+.07,"#8a949a","#dbe1e4",[C6.circ(x,-1.02,.1,10),C6.circ(x,1.62,.1,10)],'stroke="#59636a" stroke-width="1"');
  if(br)s+=`<path d="${C6.flat([[x+.12,-.72],[x+.52,-.6],[x+.52,.52],[x+.28,.42],[x+.2,.12],[x-.02,-.2]],y+.075)}" fill="#6b757c"/><path d="${C6.flat([[x+.12,-.72],[x+.52,-.6],[x+.52,.52],[x+.28,.42],[x+.2,.12],[x-.02,-.2]],y+.075)}" fill="none" stroke="#c0281c" stroke-width="1.600" stroke-dasharray="4 3"/>`;
  [-1.02,1.62].forEach(z=>{const a=C6.p3(x-.34*sg,y+.09,z-.22),b=C6.p3(x+.1*sg,y+.32,z),c=C6.p3(x+.42*sg,y+.09,z+.2);s+=`<path d="M${a.join(" ")}Q${b.join(" ")} ${c.join(" ")}" stroke="#b8860b" stroke-width="2.600" fill="none" stroke-linecap="round"/>`});return s}).join(""),
 pg:(y,o={})=>C6.slab3(C6.outl(),y,y+.06,"#2b2925",o.new?"#5b4a3a":"#3d372f",[...c6Bh(),C6.circ(2.2,0,1.06),C6.circ(5.8,0,1.06),C6.circ(1.3,-1.65,.36,16),C6.circ(4,0,.46,16)]),
 /* valve plate: discharge reeds and their stops on top */
 plate:(y,d,o={})=>{const T=C6.TP;let s=C6.slab3(C6.outl(),y,y+.42,"#8b969d","url(#c6xPl)",c6Bh());const t=y+.42;s+=C6.hole(1.3,-1.65,.32,t)+C6.hole(4,0,.42,t);
  T.su.forEach(x=>{[-.55,0,.55].forEach(z=>{s+=`<path d="${C6.flat(C6.rr(x-.17,x+.17,z-.2,z+.2,.12),t)}" fill="#20272b"/>`})});
  T.di.forEach((x,i)=>{const br=d==="dreed"&&i===1,dirt=d==="dirt"&&i===1;s+=[-.5,0,.5].map(z=>`<path d="${C6.flat(C6.rr(x-.16,x+.16,z-.18,z+.18,.1),t)}" fill="#20272b"/>`).join("");
   s+=C6.slab3(br?[[x-.24,-1.15],[x+.24,-1.15],[x+.24,.05],[x+.05,.28],[x-.08,.12],[x-.24,.3]]:C6.rr(x-.24,x+.24,-1.15,1.15,.1),t,t+.06,"#8a949a","#e9eef0",[],'stroke="#59636a" stroke-width=".9"');
   if(br)s+=`<path d="${C6.flat([[x+.1,.55],[x+.27,.5],[x+.24,.95],[x+.02,.9]],t+.02)}" fill="#e9eef0" stroke="#59636a" stroke-width=".9"/>`;
   if(dirt){const q=C6.p3(x-.05,t+.12,.55);s+=`<path d="M${q[0]-9} ${q[1]+2}l6 -8l9 1l5 6l-7 5l-9 0z" fill="#7a3d1c" stroke="#3a1c0c"/>`}
   // the stop: a bar that arches over the reed, held by a cap screw at each end
   const arch=[];for(let k=0;k<=8;k++){const z=-1.35+k*.3375;arch.push([z,t+.1+.24*Math.sin(Math.PI*k/8)])}
   const sw=(o.jack&&i===0),bar=(dx)=>arch.map(([z,h])=>C6.p3(x+dx,h,z));if(!sw){const A=bar(-.13),B=bar(.13);s+=`<path d="M${A.map(p=>p.join(" ")).join("L")}L${B.reverse().map(p=>p.join(" ")).join("L")}Z" fill="#5f6a71" stroke="#2f373c" stroke-width=".8"/>`;s+=C6.cap4(x,-1.35,t+.06)+C6.cap4(x,1.35,t+.06)}
   else{const A=[[x-.05,1.5],[x+.2,1.28],[x+2.05,-.05],[x+1.85,.2]].map(([a,b],k)=>[a,b]);s+=C6.slab3([[x-.18,1.32],[x+.05,1.05],[x+1.75,2.05],[x+1.5,2.3]],t+.05,t+.2,"#4d565c","#77828a")+C6.cap4(x,1.35,t+.16)+C6.cap4(x,-1.35,t+.06,.5,"#d98a2a")}});
  if(d==="web")s+=`<path d="${C6.flat(C6.rr(1.75,2.65,.35,1.15,.3),t)}" fill="#2a211b" opacity=".55"/>`;return s},
 hg:(y,d,o={})=>{let s=C6.slab3(C6.outl(),y,y+.06,"#2b2925",o.new?"#5b4a3a":"#3d372f",[...c6Bh(),...c6Win()]);
  if(d==="web")s+=`<path d="${C6.flat([[1.9,.42],[2.12,.55],[2.45,.4],[2.45,1.05],[2.2,.92],[1.9,1.1]],y+.065)}" fill="#c9cfd2"/><path d="${C6.flat([[1.9,.42],[2.12,.55],[2.45,.4],[2.45,1.05],[2.2,.92],[1.9,1.1]],y+.065)}" fill="none" stroke="#120d0a" stroke-width="3.500" opacity=".9"/><path d="${C6.flat(C6.rr(1.85,2.5,.2,1.3,.2),y+.066)}" fill="#1a120d" opacity=".35"/>`;return s},
 head:(y)=>{let s=C6.slab3(C6.outl(),y,y+.42,"#87929a","#87929a")+C6.slab3(C6.rr(.12,C6.TP.L-.12,-C6.TP.W+.12,C6.TP.W-.12,.5),y+.42,y+1.5,"#7d888f","url(#c6xHd)");const t=y+1.5;
  for(let i=0;i<6;i++){const x=1.35+i*1.06;s+=C6.slab3(C6.rr(x-.13,x+.13,-1.9,1.9,.12),t,t+.16,"#6b767d","#a9b3b9")}return s},
 bolts:(y,b)=>C6.TP.b.map(([x,z],i)=>b[i]===2?"":`<g data-p="b${i}">${C6.cap4(x,z,y,b[i]===1?.34:0,b[i]===3?"#4aa86a":b[i]===4?"#d0453a":null)}</g>`).join("")};
C6.tdefs=()=>`<defs><linearGradient id="c6xPl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d3dade"/><stop offset=".55" stop-color="#b4bdc3"/><stop offset="1" stop-color="#98a2a8"/></linearGradient><radialGradient id="c6crown" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#f3f6f7"/><stop offset=".6" stop-color="#b9c2c7"/><stop offset="1" stop-color="#77828a"/></radialGradient><linearGradient id="c6mat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a7690"/><stop offset="1" stop-color="#3c546b"/></linearGradient></defs>`;
C6.VM={k:43,ox:112,oy:276,ax:.98,a:.32,b:.6,c:.12};
/* the exploded picture used in the lessons. o: {e: 0 closed to 1 open, hl: layer 0 to 6, dmg} */
C6.STACK=["Cylinder deck","Suction valves and positioning springs","Valve plate gasket","Valve plate with discharge valves","Cylinder head gasket","Cylinder head","Head screws (8)"];
C6.stack=(o={})=>{const e=o.e??1,g=1.22*e,L=C6.L3,gl=(i,s)=>o.hl===i||o.tap?`<g${o.tap?` data-p="${i}"`:""}${o.hl===i?' style="filter:drop-shadow(0 0 6px #e0a800) drop-shadow(0 0 2px #e0a800)"':""}>${s}</g>`:s;
 return C6.uniq(C6.defs()+C6.xdefs()+C6.tdefs()+C6.view({k:o.k||33,ox:o.ox??228,oy:o.oy??(300+20*e),ax:.98,a:.32,b:.42,c:.09},()=>{const y=[0,.02+g*.55,.1+g*1.05,.16+g*1.65,.58+g*2.5,.64+g*3.05,2.14+g*3.9];const [sx,sy]=C6.p3(4.2,-1.95,.3);
  return `<ellipse cx="${sx}" cy="${sy+6}" rx="170" ry="${60}" fill="url(#c6xSh)"/>`+gl(0,L.deck(y[0],o.dmg))+gl(1,L.reeds(y[1],o.dmg))+gl(2,L.pg(y[2]))+gl(3,L.plate(y[3],o.dmg))+gl(4,L.hg(y[4],o.dmg))+gl(5,L.head(y[5]))+gl(6,C6.TP.b.map(([x,z])=>C6.cap4(x,z,y[6],.3+.6*e)).join(""))}))};
/* ---------- the pump end, pulled apart along the shaft. o: {off: [pieces on the bench], hl, wear, e} ---------- */
C6.PUMP=["Crankshaft end","Pump end bearing head (bearing and oil pump)","Pump drive segment","Oil feed guide vane","Vane spring","Cover plate and its 4 screws"];
C6.VP={k:27,ox:150,oy:330,a:.34,b:.17};
/* on: which pieces are where: {cover, spring, vane, seg, head} each 0 fitted, 1 off. scr: {cover, seg, head} 0 tight, 1 loose/out, 2 torqued */
C6.pumpS=(S={})=>{const Xn=[1,0,0],Y=[0,1,0],Zv=[0,0,-1],cy=4.6,at=(x,dy=0,dz=0)=>[x,cy+dy,dz],st=(c,r,h,side,face,o="")=>C6.stub(c,Zv,Y,Xn,r,h,side,face,o),ring=(n,r,x,rr,h,ph=0)=>Array.from({length:n},(_,i)=>{const t=i/n*2*Math.PI+ph;return C6.cap3(at(x,Math.sin(t)*r,Math.cos(t)*r),Zv,Y,Xn,rr,h)}).join("");
 const P=S.pos||{},gl=(k,s)=>`<g data-p="${k}"${S.hl===k?' style="filter:drop-shadow(0 0 6px #e0a800) drop-shadow(0 0 2px #e0a800)"':""}>${s}</g>`;let s="";const [sx,sy]=C6.p3(8,-.4,0);
 s+=`<ellipse cx="${sx-10}" cy="${sy+12}" rx="300" ry="20" fill="url(#c6xSh)"/>`;
 // crankcase end: the block, its face and the opening
 s+=C6.poly([[-3.2,0,4.4],[0,0,4.4],[0,9.2,4.4],[-3.2,9.2,4.4]],"url(#c6xFr)")+C6.poly([[-3.2,9.2,4.4],[0,9.2,4.4],[0,9.2,-4.4],[-3.2,9.2,-4.4]],"#aeb7bd")+C6.poly([[0,0,4.4],[0,0,-4.4],[0,9.2,-4.4],[0,9.2,4.4]],"url(#c6xEnd)");
 s+=C6.disc(at(0),Zv,Y,2.9,"#20272b")+C6.disc(at(-.4,0,.1),Zv,Y,2.5,"#2f373c");
 if(P.head>.3)for(let i=0;i<8;i++){const t=i/8*2*Math.PI+Math.PI/8;s+=C6.disc(at(.02,Math.sin(t)*3.45,Math.cos(t)*3.45),Zv,Y,.2,"#15191c")}
 // crankshaft end
 const shaft=gl("shaft",st(at(-.4),.95,2.6,"url(#c6shaft)","#d5dadd",'stroke="#59636a" stroke-width=".8"')+C6.disc(at(2.21),Zv,Y,.3,"#20272b")+[-.6,.6].map(v=>C6.disc(at(2.21,v),Zv,Y,.13,"#15191c")).join(""));
 const seg=x=>gl("seg",st(at(x),.92,.3,"#6b767d","#c9d0d4",'stroke="#59636a" stroke-width=".8"')+C6.disc(at(x+.31),Zv,Y,.36,"#20272b")+C6.poly([[x+.31,cy+.55,-.92],[x+.31,cy+.55,.92],[x+.31,cy+.95,.4],[x+.31,cy+.95,-.4]],"#8b969d")+(S.scr&&S.scr.seg===1?"":[-.6,.6].map(v=>C6.cap3(at(x+.3,v),Zv,Y,Xn,.17,.16)).join("")));
 const head=x=>gl("head",st(at(x),4,.75,"url(#c6xAlS)","url(#c6xAl)",'stroke="#7f8a90"')+(S.scr&&S.scr.head===1?Array.from({length:8},(_,i)=>{const t=i/8*2*Math.PI+Math.PI/8;return C6.disc(at(x+.76,Math.sin(t)*3.45,Math.cos(t)*3.45),Zv,Y,.24,"#20272b")}).join(""):ring(8,3.45,x+.75,.28,.28,Math.PI/8))+st(at(x+.75),2.45,1.15,"url(#c6xAlS)","url(#c6xAl)",'stroke="#7f8a90"')+[...Array(4)].map((_,i)=>{const t=i/4*2*Math.PI+Math.PI/4;return C6.disc(at(x+1.91,Math.sin(t)*2,Math.cos(t)*2),Zv,Y,.17,"#15191c")}).join("")+C6.disc(at(x+1.91),Zv,Y,1.5,"#59636a")+C6.disc(at(x+1.7),Zv,Y,1.36,"url(#c6brz)")+C6.disc(at(x+1.4),Zv,Y,1.02,"#2b3236")
  +(S.wear?`<path d="M${C6.p3(x+1.7,cy-1.1,.3).join(" ")}l7 5M${C6.p3(x+1.7,cy-1.02,-.3).join(" ")}l6 5M${C6.p3(x+1.7,cy-.85,.75).join(" ")}l8 6" stroke="#8f3f14" stroke-width="2.600"/>`:"")+(()=>{const [a,b]=C6.p3(x+1.3,cy+2.4,0);return `<rect x="${a-7}" y="${b-12}" width="14" height="14" rx="2" fill="url(#c6brz)"/><rect x="${a-4}" y="${b-18}" width="8" height="7" fill="url(#c6brz)"/>`})());
 const vane=(x,flip)=>gl("vane",flip?st(at(x),.34,.75,"url(#c6brz)","#e3c173")+st(at(x+.75),.8,.4,"url(#c6brz)","#e3c173",'stroke="#7b5c20" stroke-width=".8"'):st(at(x),.8,.4,"url(#c6brz)","#e3c173",'stroke="#7b5c20" stroke-width=".8"')+st(at(x+.4),.34,.75,"url(#c6brz)","#e3c173"));
 const spring=x=>gl("spring",Array.from({length:7},(_,i)=>`<path d="${"M"+Array.from({length:24},(_,k)=>{const t=k/23*2*Math.PI;return C6.p3(x+i*.2+.2*k/23,cy+.5*Math.sin(t),.5*Math.cos(t)).join(" ")}).join("L")}" fill="none" stroke="#59636a" stroke-width="2.600"/>`).join(""));
 const cover=x=>gl("cover",st(at(x),2.4,.32,"#59636a","url(#c6xEnd)",'stroke="#2f373c" stroke-width=".8"')+(S.scr&&S.scr.cover===1?[...Array(4)].map((_,i)=>{const t=i/4*2*Math.PI+Math.PI/4;return C6.disc(at(x+.33,Math.sin(t)*2,Math.cos(t)*2),Zv,Y,.2,"#15191c")}).join(""):ring(4,2,x+.32,.26,.26,Math.PI/4)));
 // draw from the machine outward: whatever is further out covers what is behind it
 const x={head:0+(P.head||0),seg:2.25+(P.seg||0),vane:2.6+(P.vane||0),spring:3.1+(P.spring||0),cover:1.95+(P.cover||0)};
 if(P.axis)s+=`<path d="M${C6.p3(-1,cy,0).join(" ")}L${C6.p3(18.5,cy,0).join(" ")}" stroke="var(--muted)" stroke-dasharray="3 5"/>`;
 const items=[["shaft",-1,()=>shaft],["head",x.head,()=>head(x.head)],["seg",x.seg,()=>seg(x.seg)],["vane",x.vane,()=>vane(x.vane,S.flip)],["spring",x.spring,()=>spring(x.spring)],["cover",x.cover,()=>cover(x.cover)]];
 const inside=!P.head&&S.scr&&S.scr.cover!==1&&!P.cover;
 items.sort((a,b)=>a[1]-b[1]).forEach(([k,,f])=>{if(S.gone&&S.gone.includes(k))return;if(inside&&(k==="seg"||k==="vane"||k==="spring"))return;s+=f()});return s};
C6.pump=(o={})=>{const e=o.e??1,k=["shaft","head","seg","vane","spring","cover"][o.hl];return C6.uniq(C6.defs()+C6.xdefs()+C6.view(o.V||{k:25,ox:128,oy:316,a:.34,b:.17},()=>C6.pumpS({hl:k,wear:o.wear,scr:e>.2?{cover:0,seg:0,head:0}:{cover:0,seg:0,head:0},pos:e>.05?{axis:1,head:2.6*e,seg:5.6*e,vane:8.2*e,spring:10*e,cover:14.2*e}:{}})))};
