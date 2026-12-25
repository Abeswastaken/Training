/* ============ LADDER: the picture of a drawing ============
 V=mkDView(svg)    the same calls as the picture of a wiring board has (wire_draw.js), so the bench (wire_bench.js) can work with it
 V.use(B) V.sync() V.paint() V.spin(dt) V.hit(x,y,tol,o) V.at(point) V.box() V.setView(box)
 V.measure(w,h)    lays the drawing out for w pixels of width: the slots get as wide as there is room, small pictures of the real parts stand beside the lines when it is wide enough. The lines move closer together when that makes them all fit into h
 V.hid             a paper drawing: black lines, every contact the way it is without power. Only what a hand has set can be seen (seen in lad_parts.js), unless V.rest: then nothing has been touched
 V.edit            slots can be filled. V.arm: something is in the hand, so every slot that can take it shows. V.hand {x,y}: where it hangs. V.over: the slot under it. V.want: a slot that was chosen first
 V.marks [{p,c}|{w,c}|{r,k,c}]   things to point at: a part, a wire, a row
 V.noG           without the ground symbol: there is no meter that could reach it
 V.gap           the id of a part that isn't shown: an empty box with a question mark stands in its place
 V.tagF          gives words that stand at spots of the drawing: [{x,y,t,c}]
 V.side(point)   which rail it is joined to through closed contacts: "A" the left one, "B" the right one, "S" both, "M" neither, but at a voltage in between, "N" neither
 Slots are {r,k,x}: rung, row (-1 or the number of a branch), slot. {r,k,x,par:1}: beside the part in that slot, in a new branch
 Lines are colored by the rail they are joined to through closed contacts, and marks move along lines that carry current */
const LOADS={coil:1,mot1:1,tm:1,lamp:1,sol:1,heat:1,xf:1,box:1};
/* which circuit a point belongs to: 24 V (l) or line voltage (h) */
const voltOf=(p,t)=>p.type==="fu"||p.type==="xfmr"&&(t==="S1"||t==="C")?"l":p._lo?"l":"h";
/* is a load doing what it is there for */
const works=(p,B)=>{const s=p.st,t=T[p.type];if(t.mot)return s.w>.45;if(p.type==="lamp")return s.l>.5;if(t.pulled&&p.type!=="dmp"&&p.type!=="ign"&&p.type!=="ck")return p.type==="td"||p.type==="tdo"?!!s.in:t.pulled(s);if(s.on!==undefined)return !!s.on;const v=B.v(p,"1","2");return v>(s.v||24)*.6};
/* something that turns, at an angle of a degrees: seen from the front it turns, a mark on a shaft seen from the side goes up and down and is hidden behind it half of the time */
const ladTurn=(e,a)=>{const r=e.dataset.roll;if(!r)return e.setAttribute("transform",`rotate(${a.toFixed(1)})`);const b=(a+ +e.dataset.ph)*Math.PI/180;e.setAttribute("transform",`translate(0 ${(r*Math.sin(b)).toFixed(1)})`);e.setAttribute("opacity",Math.cos(b)>0?1:0)};
/* text inside the circle of a coil: its name when it is short enough */
const inCirc=p=>p.label.length<=4?p.label:({mcoil:"M",td:"TD",tdo:"TD",lock:"LR"})[p.type]||"CR";

function mkDView(svg){
 const NS="http://www.w3.org/2000/svg",el=(n,c,par)=>{const e=document.createElementNS(NS,n);if(c)e.setAttribute("class",c);if(par)par.appendChild(e);return e},set=(e,a,v)=>{v=""+v;if(e["_"+a]!==v){e["_"+a]=v;e.setAttribute(a,v)}},html=(g,s)=>{if(g._s!==s){g._s=s;g.innerHTML=s}};
 const V={B:null,hid:false,live:true,sel:null,marks:[],probes:{},lift:null,clamp:null,lit:null,edit:false,arm:null,hand:null,over:null,want:null,nums:false,pics:true,calm:true,W:700};svg.innerHTML="";
 const bg=el("rect","bg",svg),gB=el("g","ly-band",svg),gS=el("g","ly-slot",svg),gG=el("g","ly-lit",svg),gW=el("g","ly-line",svg),gF=el("g","ly-flow",svg),gT=el("g","ly-text",svg),gI=el("g","ly-item",svg),gR=el("g","ly-real",svg),gE=el("g","ly-edit",svg),gC=el("g","ly-clamp",svg),gN=el("g","ly-tag",svg),gP=el("g","ly-probe",svg);
 const fa=el("path","fl",gF),fb=el("path","fl",gF);
 let G=null,ve=-1,items=[],lines=[],reals=[],color=new Map(),off=0,small=false,M={},turn=[];const paths=new Map(),stick={};V.res=paths;
 V.use=B=>{V.B=B;V.sel=V.lit=null;V.marks=[];V.probes={};V.lift=V.clamp=V.arm=V.hand=V.over=V.want=null;ve=-1;V.sync(true)};
 const cols=()=>V.B.doc.cols;
 /* widths: line numbers on the left, on the right the numbers of the lines where a coil's contacts are, and the real parts */
 V.measure=(w,h)=>{const B=V.B,d=B.doc;V.W=w;V.Hi=h;small=w<620;const xr=d?Math.max(0,...B.parts.filter(p=>T[p.type].coil).map(p=>xlist(p).map(q=>q[0]).join(", ").length)):0,pic=V.pics&&w>=720?w>=880?104:92:0,ml=small?30:46,mr=(xr?Math.max(small?26:36,xr*(small?5.6:6.2)+(small?12:20)):small?16:22)+pic,n=d?cols():6,P=clampv((w-ml-mr)/n,small?60:74,pic?122:112),
  rows=d?dLines(d).n:5,lo=d&&d.rungs.some(g=>g.s==="lo"),head=small?42:48,sep=small?12:16,top=small?7:9,max=small?62:pic?74:68,L=h?clampv((h-top-26-14-(lo?head+sep:0))/(rows+(lo?.36:0)),57,max):max;
  M={P,L,x0:ml,top,mid:.54,head,sep,e:Math.min(26,P/2-3),mr,pic,gap:0};if(d)V.sync(true)};
 /* ---------- lay it out ---------- */
 V.sync=()=>{const B=V.B;if(!B||!B.doc)return;if(!M.P)return V.measure(V.W,V.Hi);G=docGeo(B,M);ve=B.ver;const d=B.doc,L=G.n;items=[];lines=[];reals=[];paths.clear();gW.textContent=gI.textContent="";gT._x=null;[gB,gS,gG,gT,gE,gC,gP,gR].forEach(g=>{g._s=null;g.innerHTML=""});
  B.parts.forEach(p=>{const c=G.cell.get(p.id);p._lo=!!c&&d.rungs[c.r].s==="lo"});
  B.wires.forEach(w=>{const q=G.path(w);if(!q||q.length<2)return;paths.set(w.id,q);const e=el("path","lb"+(w.rail?" rail":""),gW);e.setAttribute("d","M"+q.map(a=>`${f2(a.x)} ${f2(a.y)}`).join("L"));lines.push({w,e})});
  /* a rail that no line hangs on yet, and rows that have nothing on them */
  let ex="";Object.values(G.sec).forEach(S=>{ex+=`<path class="lb rail dead" d="M${G.x0} ${S.head}V${S.y1-6}M${G.x1} ${S.head}V${S.y1-6}"/>`});
  d.rungs.forEach((g,r)=>dRows(d,r).forEach(k=>{if(!dBlank(d,r,k))return;const w=dRow(d,r,k),y=G.y(r,k),a=G.x(w.f),b=G.x(w.t),up=k<0?null:G.y(r,w.p);ex+=`<path class="blank" d="M${a} ${k<0||w.f===0?y:up}${k<0||w.f===0?"":"V"+y}H${b}${k<0||w.t===d.cols?"":"V"+up}"/>`}));html(gB,ex);
  /* a dot where three lines meet */
  const n=new Map();B.wires.forEach(w=>[w.a.p,w.b.p].forEach(id=>n.set(id,(n.get(id)||0)+1)));B.parts.forEach(p=>{if(p.type==="jn"&&n.get(p.id)>2){const q=G.at(p,"1"),c=el("circle","ld",gW);set(c,"cx",q.x);set(c,"cy",q.y);set(c,"r",p.at.side?4.2:3.6);lines.push({j:p,e:c})}});
  /* texts that stay: volts, names of the rails, line numbers */
  let t="";const rn=railNames(d.v),hi=G.sec.hi,lo=G.sec.lo,big=small?15:16;
  t+=`<text class="lt rl" x="${G.x0}" y="${hi.head-7}">${rn[0]}</text><text class="lt rl" x="${G.x1}" y="${hi.head-7}">${rn[1]}</text>`;if(lo)t+=`<text class="lt rl" x="${G.x0}" y="${lo.head-9}">R</text><text class="lt rl" x="${G.x1}" y="${lo.head-9}">C</text>`;
  d.rungs.forEach((g,r)=>{const {lv,h}=dLevels(d,r);for(let i=0;i<h;i++){const y=G.rung[r].y+i*G.L+G.L*M.mid;t+=`<text class="lt ln" x="${G.x0-(small?9:14)}" y="${f2(y+4.6)}" style="font-size:${big-2}px">${L.base[r]+i}</text>`}});
  html(gT,t);
  /* symbols: every part in a slot, the breaker, the fuse, the 24 V winding */
  const it=(p,kind,x,y,w,h)=>{const g=el("g","li part",gI);g.dataset.p=p.id;g.setAttribute("tabindex","0");g.setAttribute("role","button");g.setAttribute("aria-label",(p.label||T[p.type].name)+", "+T[p.type].name);set(g,"transform",`translate(${f2(x)} ${f2(y)})`);const r=el("rect","hit",g);set(r,"x",-w/2+2);set(r,"y",-h*.56);set(r,"width",w-4);set(r,"height",h*.98);set(r,"rx",6);const bd=el("g","",g),q={p,kind,x,y,w,h,g,bd};items.push(q);return q};
  G.cell.forEach((c,id)=>it(B.byId(id),"cell",c.x,c.y,G.P,G.L));const ln=B.byId("ln"),fu=B.byId("fu"),xf=B.parts.find(p=>p.type==="xfmr");if(ln)it(ln,"line",(G.x0+G.x1)/2,hi.head-7,small?150:190,26);
  if(lo&&fu){const q=G.at(fu,"R");it(fu,"fu",q.x+M.e,q.y,G.P,G.L*.9)}if(lo&&xf){const q=G.at(xf,"S1");it(xf,"sec",q.x+M.e,q.y,G.P,G.L*.9)}
  /* the real parts beside their lines, one for each load */
  if(M.pic&&typeof ladPic==="function"){const by=new Map();G.cell.forEach((c,id)=>{const p=B.byId(id);if(T[p.type].kind!=="out")return;const k=Math.round(c.y);if(!by.has(k)||c.x>by.get(k).x)by.set(k,{p,x:c.x,y:c.y})});by.forEach(q=>{const g=el("g","rp",gR);g.dataset.p=q.p.id;reals.push({p:q.p,g,x:G.x1+M.mr-M.pic+4,y:q.y-G.L*.52+3,w:M.pic-10,h:G.L-10})})}
  V.paint(true)};
 const f2=v=>Math.round(v*10)/10;
 /* the numbers right of a coil: the lines where its contacts are, normally closed ones underlined */
 const xlist=p=>{const B=V.B,L=dLines(B.doc),m=new Map();if(LC(B).coil.get(p.label)!==p)return [];B.parts.forEach(q=>{if(q.label!==p.label||T[q.type].kind!=="in"||!(T[q.type].on===relOn||/^(nc|tno|tnc)$/.test(q.type)))return;const a=dFind(B,q.id);if(a){const n=L.of(a.r,a.k),c=/^(nc|tnc)$/.test(q.type);m.set(n+(c?"c":""),[n,c])}});return [...m.values()].sort((a,b)=>a[0]-b[0]||a[1]-b[1])};
 const xref=()=>{const B=V.B;let h="";G.cell.forEach((c,id)=>{const p=B.byId(id);if(!T[p.type].coil)return;const l=xlist(p);
   if(l.length)h+=`<text class="lt xr" x="${G.x1+(small?7:11)}" y="${f2(c.y+4.5)}">${l.map(q=>q[1]?`<tspan text-decoration="underline">${q[0]}</tspan>`:q[0]).join(", ")}</text>`});return h};
 /* ---------- colors ---------- */
 const sides=all=>{const B=V.B;color=new Map();if((V.hid||!V.live)&&!all||!B.V)return;const N=B.nets().net,adj=new Map(),put=(a,b)=>{if(!adj.has(a))adj.set(a,[]);adj.get(a).push(b)};B.els.forEach(e=>{if(e.t==="sw"&&e.on&&e.r<20){put(e.a,e.b);put(e.b,e.a)}else if(e.w&&e.r<20){put(e.a,e.b);put(e.b,e.a)}});
  const go=(k,c)=>{const s=N.get(k);if(s==null)return;const q=[s],seen=new Set(q);while(q.length){const x=q.pop();color.set(x,color.has(x)&&color.get(x)!==c?"S":c);(adj.get(x)||[]).forEach(y=>{if(!seen.has(y)){seen.add(y);q.push(y)}})}};
  const v=B.doc.v,[a,b]=railNames(v);if(B.byId("ln").st.on&&B.between("ln:"+a,"ln:"+b)>v*.25){go("ln:"+a,"A");go("ln:"+b,"B")}const xf=B.parts.find(p=>p.type==="xfmr"),fu=B.byId("fu");if(xf&&fu&&B.between(xf.id+":S1",xf.id+":C")>8){go(xf.id+":S1","A");go(xf.id+":C","B")}};
 const COL={A:"var(--lsA)",B:"var(--lsB)",S:"var(--bad)",M:"var(--lsM)"};
 V.side=k=>{if(V.hid||!V.live)sides(true);const s=side(k);return s};
 const side=k=>{const B=V.B,n=B.nets().net.get(k);if(n==null)return "N";if(!color.has(n)){/* joined to neither rail: is it at a voltage in between? */let c="N";const p=B.byId(k.split(":")[0]),lo=p&&(p._lo||p.type==="jn"&&B.doc.rungs[p.at.r].s==="lo"),xf=lo&&B.parts.find(q=>q.type==="xfmr"),[a,b]=lo?xf?[xf.id+":S1",xf.id+":C"]:[null,null]:railNames(B.doc.v).map(q=>"ln:"+q);
   if(a){const v=B.between(a,b),x=B.between(a,k),y=B.between(k,b);if(v>8&&x>v*.12&&y>v*.12)c="M"}color.set(n,c)}return color.get(n)};
 const colOf=k=>V.hid||!V.live?"var(--ink)":COL[side(k)]||"var(--lsN)";
 /* what the small text under a symbol says while it runs */
 const subOf=p=>{const t=T[p.type],s=p.st;if(!V.hid&&V.live&&(p.type==="td"&&s.in&&!s.out||p.type==="tdo"&&!s.in&&s.out)&&s.s<900)return `${Math.min(s.s,s.t).toFixed(0)} of ${secTxt(s.s)}`;if(!V.hid&&V.live&&p.type==="td"&&s.in&&!s.out)return `${Math.floor(s.t/60)} of ${secTxt(s.s)}`;return t.sub?t.sub(p,V.B)||"":""};
 const tall={pbno:1,pbnc:1,sel:1};
 /* a line that was taken off at one end: d what is left of it, x y its free end, clear of the terminal and of the point it comes from. On the level the end is lifted, on the way up or down it is cut short */
 const loose=w=>{const q=paths.get(w.id);if(!q)return null;const p=w.off==="a"?q:[...q].reverse(),e=p[0];let u=24,i=1,c=p[p.length-1];for(;i<p.length;i++){const a=p[i-1],b=p[i],l=Math.hypot(b.x-a.x,b.y-a.y);if(u<=l){c={x:a.x+(b.x-a.x)*u/l,y:a.y+(b.y-a.y)*u/l};break}u-=l}
  const rest=[...p.slice(i).reverse(),c],d="M"+rest.map(a=>`${f2(a.x)} ${f2(a.y)}`).join("L");if(i>1&&p.length>2)return {d,x:c.x,y:c.y};const s=Math.sign(e.x-c.x),x=c.x+(e.x-c.x)*.55+(Math.abs(e.x-c.x)<16?s*3:0),y=c.y-14;return {d:d+`Q${f2(x-s)} ${f2(c.y)} ${f2(x)} ${f2(y)}`,x,y}};
 let bare=new Set();
 const draw=it=>{const {p,kind}=it,t=T[p.type],B=V.B,k=q=>colOf(tkey(p.id,q)),paper=V.hid||!V.live,w2=G.P/2,/* the last bit of line at a terminal, gone when its line was taken off */stub=(q,d,c)=>bare.has(tkey(p.id,q))?"":lsP(d,c);
  if(V.gap===p.id)return lsP(`M${-M.e} 0H-19`,k("1"))+lsP(`M${M.e} 0H19`,k("2"))+`<rect class="gap" x="-19" y="-17" width="38" height="34" rx="7"/><text class="gapT" y="7">?</text>`;
  if(kind==="line"){const s=p.st,q=G.at(p,"G");/* the point where a lead reaches ground */return `${B.doc.v===24||V.edit||V.rest||V.noG||!(V.live||V.hid)?"":`<g transform="translate(${f2(q.x-it.x)} ${f2(q.y-it.y)})"><path d="M0 0V5M-8 5H8M-5 8.5H5M-2 12H2" fill="none" stroke="var(--ok)" stroke-width="2" stroke-linecap="round"/>${G.x1-G.x0<330?"":'<text class="lt brk" x="12" y="12" style="text-anchor:start">ground</text>'}</g>`}<text class="lt brk${s.trip?" bad":""}" x="0" y="4">${B.doc.v} V${s.v===24?"":`, ${s.amps} A breaker`}${s.trip?": tripped":s.on||!V.live?"":": off"}</text>`}
  if(kind==="fu"){const a=k("R"),b=k("2");return stub("R",`M${-M.e} 0H-22`,a)+stub("2",`M${M.e} 0H22`,b)+ladSym("fuse",paper?null:!(p.st.blown||p.st.fail),{a,b})+lsT(0,-12,"FU",12)+lsT(0,22,`${p.st.amps} A`,11,"var(--muted)","middle",600)}
  if(kind==="sec"){const a=k("S1"),b=k("C");return stub("S1",`M${-M.e} 0H-20`,a)+stub("C",`M${M.e} 0H20`,b)+lsP("M-20 0"+lsHumps(4,5),"var(--ink)",2.6)+lsP("M-20 -10H20M-20 -14H20","var(--ink)",1.6)+lsT(0,22,"24 V",12,"var(--muted)")}
  const a=k("1"),b=k("2"),sym=typeof t.sym==="function"?t.sym(p,B):t.sym,out=t.kind==="out",on=paper?V.hid&&!V.rest&&t.seen?t.on(p,B):null:out?works(p,B):isShut(p,B),lamp=p.type==="lamp"&&!paper&&p.st.l>.3,circ=/^(coil|mo)$/.test(sym),name=circ&&p.label.length<=4||sym==="box"&&p.label==="IGN"?"":t.letter?`${p.label} ${t.letter}`:p.label,sub=t.letter?"":subOf(p);
  let s=(M.e>22?stub("1",`M${-M.e} 0H-22`,a)+stub("2",`M${M.e} 0H22`,b):"")+ladSym(sym,on,{a,b,t:circ?inCirc(p):sym==="box"?"IGN":"",fill:lamp?COLL[p.st.c][1]:undefined});if(lamp)s=`<circle r="25" fill="${COLL[p.st.c][1]}" opacity="${f2(.28*p.st.l)}"/>`+s;
  /* a contact has its number at its foot, a load has it over it, so that the lines can lie close together. The text keeps the lines of a branch off */
  const y0=sym==="mtr"?-23:tall[sym]?(sym==="sel"?-33:-27):-20,fs=small?12:12.5,hal=q=>q.replace("<text ",'<text class="hal" ');if(name||sub&&out)s+=hal(lsT(0,y0,esc(name)+(sub&&out?`${name?" ":""}<tspan style="font-weight:600;font-size:11px;fill:var(--muted)">${esc(sub)}</tspan>`:""),fs));if(sub&&!out)s+=hal(lsT(12,24,esc(sub),10.5,"var(--muted)","start",600));return s};
 /* ---------- readings have changed ---------- */
 V.paint=()=>{const B=V.B;if(!B||!B.doc||!G)return;svg.classList.toggle("pull",!!V.pull);if(ve!==B.ver){const q=JSON.stringify(B.doc);if(q!==V._d||B.wires.length!==lines.filter(l=>l.w).length||lines.some(l=>l.w&&!B.wires.includes(l.w))){V._d=q;return V.sync()}ve=B.ver}V._d=V._d||JSON.stringify(B.doc);sides();
  bare=new Set(B.wires.filter(w=>w.off).map(w=>{const e=w[w.off];return tkey(e.p,e.t)}));
  lines.forEach(({w,e})=>{if(w)set(e,"d",w.off?loose(w).d:"M"+paths.get(w.id).map(a=>`${f2(a.x)} ${f2(a.y)}`).join("L"))});
  lines.forEach(({w,j,e})=>set(e,"stroke",w?w.open&&!V.hid?"var(--lsN)":colOf(w.off==="a"?"~"+w.id:tkey(w.a.p,w.a.t)):"none"));lines.forEach(({j,e})=>{if(j)set(e,"fill",colOf(tkey(j.id,"1")))});
  items.forEach(it=>{const s=draw(it);if(it.s!==s){it.s=s;it.bd.innerHTML=s}it.g.classList.toggle("sel",V.sel===it.p.id);const m=V.marks.find(q=>q.p===it.p.id);it.g.classList.toggle("mk",!!m);["bad","ok","q","miss"].forEach(c=>it.g.classList.toggle(c,!!m&&m.c===c))});
  /* wires that are broken or pulled off, as far as you can see that */
  let h="";B.wires.forEach(w=>{const q=paths.get(w.id);if(!q)return;const gapAt=(x,y,c)=>`<path d="M${x-6} ${y-6}l12 12m0 -12l-12 12" class="brkx ${c}"/>`;if(w.off){const e=loose(w);h+=`<circle class="cuE" cx="${f2(e.x)}" cy="${f2(e.y)}" r="3.6"/>`}else if((w.open||w.bad)&&!V.hid){const m=BK.mid(q);h+=gapAt(m.x,m.y,w.bad?"off":"")}});
  /* points of lines with the marks of whatever is pointed at */
  V.marks.forEach(m=>{const q=m.w&&paths.get(m.w);if(q)h+=`<path class="mkl ${m.c||""}" d="M${q.map(a=>`${a.x} ${a.y}`).join("L")}"/>`;if(m.r!=null){const w=dRow(B.doc,m.r,m.k),y=G.y(m.r,m.k);h+=`<rect class="mkr" x="${G.x(w.f)}" y="${y-G.L*.5}" width="${G.x(w.t)-G.x(w.f)}" height="${G.L}" rx="8"/>`}});if(V.sel&&paths.has(V.sel))h+=`<path class="mkl" d="M${paths.get(V.sel).map(a=>`${a.x} ${a.y}`).join("L")}"/>`;
  if(V.lit)V.lit.forEach(id=>{const q=paths.get(id);if(q)h+=`<path class="mkl" d="M${q.map(a=>`${a.x} ${a.y}`).join("L")}"/>`});
  if(V.nums)h+=wireNums();html(gC,h);const x=xref();if(gT._x!==x){gT._x=x;let g=gT.querySelector(".xrs");if(!g)g=el("g","xrs",gT);g.innerHTML=x}
  flow();real();edit();html(gN,(V.tagF?V.tagF()||[]:[]).map(q=>{const w=q.t.length*7.4+11;return `<g class="vt ${q.c||""}" transform="translate(${f2(q.x)} ${f2(q.y)})"><rect x="${f2(-w/2)}" y="-9.5" width="${f2(w)}" height="19" rx="5"/><text y="4.6">${q.t}</text></g>`}).join(""));marks()};
 /* wire numbers: 1 at the first one, one more after every part, the same for everything that is joined */
 const wireNums=()=>{const B=V.B,N=B.nets().net,num=new Map();let n=1,h="";const rn=[...G.cell.entries()].sort((a,b)=>a[1].y-b[1].y||a[1].x-b[1].x),seen=k=>{const i=N.get(k);if(i!=null&&!num.has(i))num.set(i,n++);return i};rn.forEach(([id])=>{["1","2"].forEach(t=>{const k=tkey(id,t),i=N.get(k),was=num.has(i);seen(k);if(!was){const c=G.cell.get(id);h+=`<text class="lt wn" x="${c.x+(t==="1"?-1:1)*(G.P/2-7)}" y="${c.y-6}" text-anchor="${t==="1"?"start":"end"}">${num.get(i)}</text>`}})});return h};
 /* marks that move along the lines with current, the way it runs from the left rail to the right one */
 const flow=()=>{const B=V.B;let a="",b="";if(!V.hid&&V.live&&B.V&&B.byId("ln").st.on){const I=B.currents();B.wires.forEach(w=>{const i=I.get(w.id),q=paths.get(w.id);if(!i||!q||cx.abs(i)<.004)return;const back=i[0]<0,l=(back?[...q].reverse():q).map(p=>`${f2(p.x)} ${f2(p.y)}`).join("L");if(cx.abs(i)<1)a+="M"+l;else b+="M"+l})}set(fa,"d",a||"M0 0");set(fb,"d",b||"M0 0")};
 V.spin=dt=>{if(!dt)return;off=(off+dt*46)%1200;const o=(-off).toFixed(1);fa.setAttribute("stroke-dashoffset",o);fb.setAttribute("stroke-dashoffset",o);turn.forEach(q=>{q.a=(q.a+dt*360*q.v())%360;ladTurn(q.e,q.a)})};
 /* the real part: only what you would see standing next to it */
 /* a part the way it stands there without power: the drawing on paper doesn't tell what the machine is doing */
 const restOf=p=>{const h=T[p.type].init(),s={...h};["v","c","hi","lo","s","fla","amps"].forEach(k=>{if(p.st[k]!==undefined)s[k]=p.st[k]});return {...p,st:s}};
 const real=()=>{if(!M.pic||typeof ladPic!=="function")return;reals.forEach(r=>{const s=ladPic(V.rest?restOf(r.p):r.p,V.B,r.w,r.h,V.hid);if(r.s===s.svg)return;r.s=s.svg;const old=turn.filter(q=>q.r===r).map(q=>q.a);turn=turn.filter(q=>q.r!==r);r.g.innerHTML=`<rect class="rpb" x="${r.x-3}" y="${r.y+1}" width="${r.w+6}" height="${r.h}" rx="7"/><g transform="translate(${f2(r.x)} ${f2(r.y+2)})">${s.svg}</g>`;[...r.g.querySelectorAll("[data-spin]")].forEach((e,i)=>{turn.push({r,e,a:old[i]||0,v:()=>V.rest?0:(r.p.st.w||0)*+e.dataset.spin});ladTurn(e,old[i]||0)})})};
 /* ---------- what the pencil shows ---------- */
 const slotsFor=()=>{const d=V.B.doc,l=[];d.rungs.forEach((g,r)=>{if(d.only&&g.s!==d.only)return;dRows(d,r).forEach(k=>{const w=dRow(d,r,k);for(let x=w.f;x<w.t;x++){if(!w.c[x-w.f])l.push({r,k,x});else if(!under(d,g,k,x))l.push({r,k,x,par:1})}})});return l};
 /* right under this part hangs another one that is beside it already, and nothing else is on their piece of the line: beside that one is the same */
 const under=(d,g,k,x)=>g.b.some(b=>b.p===k&&b.f<=x&&b.t>x&&b.c[x-b.f]&&(k<0?g.c.slice(b.f,b.t):g.b[k].c.slice(b.f-g.b[k].f,b.t-g.b[k].f)).filter(Boolean).length===1);
 const boxOf=s=>{const x=G.x(s.x+.5),y=G.y(s.r,s.k);return s.par?{x:x-G.P*.36,y:y+G.L*.27,w:G.P*.72,h:G.L*.34}:{x:x-G.P*.44,y:y-G.L*.42,w:G.P*.88,h:G.L*.84}};V.slotBox=boxOf;
 const same=(a,b)=>a&&b&&a.r===b.r&&a.k===b.k&&a.x===b.x&&!!a.par===!!b.par;
 const pill=(b,on)=>`<g class="slp${on?" on":""}"><path d="M${b.x} ${b.y-3}v${b.h*.55}h${b.w}v${-b.h*.55}"/><rect x="${b.x+b.w/2-19}" y="${b.y+b.h*.55-13}" width="38" height="20" rx="10"/><text x="${b.x+b.w/2}" y="${b.y+b.h*.55+1.5}">beside</text></g>`;
 const edit=()=>{let h="",e="";const d=V.B.doc;if(V.edit&&!V.hid){d.rungs.forEach((g,r)=>(d.only&&g.s!==d.only?[]:dRows(d,r)).forEach(k=>{const w=dRow(d,r,k),y=G.y(r,k);for(let x=w.f;x<w.t;x++)if(!w.c[x-w.f]&&(dBlank(d,r,k)||V.arm))h+=`<circle class="sl" cx="${f2(G.x(x+.5))}" cy="${y}" r="3"/>`}));
   if(V.arm)slotsFor().forEach(s=>{const b=boxOf(s),on=same(s,V.over);if(s.par&&!on&&(V.over||V.hand)&&!(V.over&&V.over.r===s.r&&V.over.k===s.k&&V.over.x===s.x))return;if(s.par)e+=pill(b,on);else h+=`<rect class="slb${on?" on":""}" x="${f2(b.x)}" y="${f2(b.y)}" width="${f2(b.w)}" height="${f2(b.h)}" rx="9"/>`});else if(V.over&&!V.over.par){const b=boxOf(V.over);h+=`<rect class="slb hov" x="${f2(b.x)}" y="${f2(b.y)}" width="${f2(b.w)}" height="${f2(b.h)}" rx="9"/><path class="plus" d="M${f2(b.x+b.w/2-8)} ${f2(b.y+b.h/2)}h16m-8 -8v16"/>`}
   if(V.want&&V.want.par)e+=pill(boxOf(V.want),true);else if(V.want){const b=boxOf(V.want);h+=`<rect class="slb on" x="${f2(b.x)}" y="${f2(b.y)}" width="${f2(b.w)}" height="${f2(b.h)}" rx="9"/><path class="plus" d="M${f2(b.x+b.w/2-9)} ${f2(b.y+b.h/2)}h18m-9 -9v18"/>`}
   /* the two ends of the branch that is chosen */
   handles().forEach(q=>{e+=`<g class="bh"><circle cx="${f2(q.x)}" cy="${f2(q.y)}" r="${small?13:11}"/><path d="M${f2(q.x-6)} ${f2(q.y)}l4 -4m-4 4l4 4m-4 -4h12m0 0l-4 -4m4 4l-4 4"/></g>`})}
  if(V.hand&&V.arm&&T[V.arm.type]){const t=T[V.arm.type],p={type:V.arm.type,st:t.init(),label:V.arm.label||t.short,id:"hand"};e+=`<g class="hnd" transform="translate(${f2(V.hand.x)} ${f2(V.hand.y)})"><rect x="-40" y="-34" width="80" height="66" rx="10"/>${ladSym(typeof t.sym==="function"?t.sym(p,V.B):t.sym,null,{t:/^(coil|mo)$/.test(t.sym)?inCirc(p):t.sym==="box"?"IGN":""})}</g>`}html(gS,h);html(gE,e)};
 /* the branch a chosen part stands on, with its two ends to pull */
 const handles=()=>{if(!V.sel||!V.edit||V.arm)return [];const q=dFind(V.B,V.sel);if(!q||q.k<0)return [];const w=dRow(V.B.doc,q.r,q.k),y=G.y(q.r,q.k);return ["f","t"].map(s=>({side:s,r:q.r,k:q.k,x:G.x(w[s]),y}))};
 V.handle=(x,y,tol)=>handles().find(q=>Math.hypot(q.x-x,q.y-y)<Math.max(13,tol))||null;V.gapAt=x=>Math.round((x-G.x0)/G.P);
 /* the slot under a point. par: also the places beside parts */
 V.slotAt=(x,y,par)=>{let best=null,bd=1e9;slotsFor().forEach(s=>{if(s.par&&!par)return;const b=boxOf(s);if(x<b.x-2||x>b.x+b.w+2||y<b.y-(s.par?6:2)||y>b.y+b.h+2)return;const q=Math.hypot(b.x+b.w/2-x,b.y+b.h/2-y)-(s.par?12:0);if(q<bd){bd=q;best=s}});return best};
 V.lineAt=(x,y)=>{if(x>G.x0-3)return null;for(let r=0;r<V.B.doc.rungs.length;r++){const g=G.rung[r];if(g&&y>=g.y&&y<g.y+g.h)return r}return null};
 V.slots=slotsFor;V.geo=()=>G;V.small=()=>small;V.items=()=>items;
 /* ---------- leads and clamp ---------- */
 V.at=key=>{if(key[0]==="~"){const w=V.B.wires.find(q=>q.id===key.slice(1)),e=w&&loose(w);return e?{x:e.x,y:e.y,d:1}:null}const i=key.lastIndexOf(":"),p=V.B.byId(key.slice(0,i)),q=p&&G.at(p,key.slice(i+1));return q?{...q,d:1}:null};
 V.leadAt=(x,y,tol)=>["b","a"].find(k=>stick[k]&&(BK.near([stick[k][1],stick[k][2]],x,y).d<Math.max(6,tol)||Math.hypot(stick[k][0].x-x,stick[k][0].y-y)<tol*.8))||null;V.tip=k=>({x:stick[k][0].x,y:stick[k][0].y,d:1});
 const marks=()=>{let n="";["a","b"].forEach(k=>{const q=V.lift&&V.lift.k===k?V.lift:V.probes[k]&&V.at(V.probes[k]);stick[k]=null;if(!q)return;const red=k==="b",c=red?["#c9281b","#7c140b"]:["#23282b","var(--lead,#000)"],a=red?58:122,r=a*Math.PI/180;stick[k]=[q,{x:q.x+14*Math.cos(r),y:q.y+14*Math.sin(r)},{x:q.x+58*Math.cos(r),y:q.y+58*Math.sin(r)}];
   n+=`<circle class="ptc" cx="${f2(q.x)}" cy="${f2(q.y)}" r="4.5"/><g class="pb" transform="translate(${f2(q.x)} ${f2(q.y)}) rotate(${a})"><path d="M0 0L6 -1.5H14V1.5H6Z" fill="#e8ecee" stroke="#4d555a" stroke-width=".7"/><path d="M14 -4.2H46Q56 -3.6 60 -2V2Q56 3.6 46 4.2H14Z" fill="${c[0]}" stroke="${c[1]}" stroke-width=".9"/><path d="M20 -4.2V4.2M24 -4.2V4.2" stroke="#fff" stroke-opacity=".35"/></g>`});
  if(V.clamp){const {x,y}=V.clamp,q=paths.get(V.clamp.w),flat=!q||BK.mid(q).flat;n+=`<g class="clp" transform="translate(${f2(x)} ${f2(y)}) rotate(${flat?0:90})"><path d="M-4 -13A13.5 13.5 0 1 0 4 -13" fill="none" stroke="#1b1f22" stroke-width="7"/><path d="M-4 -13A13.5 13.5 0 1 0 4 -13" fill="none" stroke="#f0b51d" stroke-width="3.6"/><path d="M-7 13H7L10 40H-10Z" fill="#f0b51d" stroke="#1b1f22" stroke-width="1.6"/></g>`}
  if(gP._s!==n){gP._s=n;gP.innerHTML=n}};
 /* ---------- what is at a spot ---------- */
 /* the middle of a symbol is the part itself, also for a fingertip that reaches as far as its two ends */
 V.hit=(x,y,tol,o={})=>{const B=V.B;if(!G)return null;const inPart=(it,w)=>Math.abs(x-it.x)<w&&y>it.y-it.h*.54&&y<it.y+it.h*.42;if(o.terms&&!items.some(it=>it.kind==="cell"&&inPart(it,13))){let best=null,bd=Math.max(tol*1.3,9);B.parts.forEach(p=>termsOf(p).forEach(t=>{const q=G.at(p,t[0]);if(!q||p.type==="line"&&!G.sec.hi)return;let h=Math.hypot(q.x-x,q.y-y);if(p.type==="jn"&&V.near!==2)h+=1.5;if(h<bd){bd=h;best={k:"term",p,t:t[0],key:tkey(p.id,t[0])}}}));B.wires.forEach(w=>{if(!w.off)return;const q=V.at("~"+w.id),h=Math.hypot(q.x-x,q.y-y);if(h<bd){bd=h;best={k:"loose",w,key:"~"+w.id}}});if(best)return best}
  let part=null;items.forEach(it=>{if(inPart(it,it.w/2-3))part=it});if(!part)reals.forEach(r=>{if(x>r.x&&x<r.x+r.w&&y>r.y&&y<r.y+r.h)part=r});
  /* a line: any spot along it, also under the edge of a symbol's box */
  let bw=null,wd=Math.max(tol,7);if(!part||o.wires||o.terms)paths.forEach((q,id)=>{const n=BK.near(q,x,y);if(n.d<wd){wd=n.d;bw={id,n}}});
  if(bw&&(o.wires||o.terms)&&!(part&&part.kind==="cell"&&Math.abs(x-part.x)<20)){const w=B.wires.find(q=>q.id===bw.id);if(o.wires)return {k:"wire",w,at:{x:bw.n.x,y:bw.n.y,f:bw.n.f}};
   /* a lead anywhere on a line: it goes to the end of this piece that is nearer, which is the same point as long as the line is whole */
   const e=bw.n.f<.5?w.a:w.b,p=B.byId(e.p);return {k:"term",p,t:e.t,key:w.off===(bw.n.f<.5?"a":"b")?"~"+w.id:tkey(p.id,e.t)}}
  if(part)return {k:"part",p:part.p};if(bw){const w=B.wires.find(q=>q.id===bw.id);return {k:"wire",w,at:{x:bw.n.x,y:bw.n.y,f:bw.n.f}}}return null};
 V.mid=id=>{const q=paths.get(id);return q?{...BK.mid(q),f:.5}:{x:0,y:0,f:.5}};
 V.partEl=id=>{const i=items.find(q=>q.p.id===id);return i&&i.g};V.wireEl=id=>{const l=lines.find(q=>q.w&&q.w.id===id);return l&&l.e};
 V.boxOf=p=>{const i=items.find(q=>q.p===p);return i?{x:i.x-i.w/2,y:i.y-i.h/2,w:i.w,h:i.h}:null};
 V.spots=()=>[];/* V.low: more room at the foot, where the leads of the meter hang */V.box=()=>({x:0,y:0,w:G?G.x1+M.mr:600,h:G?G.H+(small?10:14)+(V.low||0):300});
 V.setView=b=>{set(bg,"x",b.x-400);set(bg,"y",b.y-400);set(bg,"width",b.w+800);set(bg,"height",b.h+800)};V.setPaper=()=>{};
 return V}
