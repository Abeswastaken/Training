/* ============ 3-PHASE PAGE: the power circuit, drawn above the control ladder ============
 powPlan(B)       the blocks of the power circuit from the breaker on the left to the motors on the right, and the lines between them
 V=mkSView(svg)   the same calls as mkLView: the power circuit on top, drawn here, and the ladder of wire_lad.js under it
 How it works: a block stands one step to the right of the last block that feeds it, a block below another one when both hang on the same step.
 The lines are the real wires, laid by the router of board_kit.js, so a line can be clamped, followed and pulled like the wire that it is.
 A contactor whose other side leads nowhere but to itself ties leads together (the star of a wye-delta starter). It stands under the one it shares its leads with.
 Lines take the color of the leg that they are joined to. Amber and dashed: no leg, but volts that come back through a motor or a heater.
 In a service call (V.hid) everything is ink, and a wire that broke inside is drawn whole, as a paper diagram has it */
const PROW=30,PBAND=130,PLN=["L1","L2","L3"],PTN=["T1","T2","T3"];
/* l r: the terminals on the left and on the right, three to a band. w: how wide (tens). x: other points a meter can touch, [x,y] */
const PBLK={
 panel3:{r:PLN,w:90,x:{N:[30,88],G:[30,108]}},disc3:{l:PLN,r:PTN,w:70},fdisc3:{l:PLN,r:PTN,w:110,x:{P1:[55,0],P2:[55,30],P3:[55,60]}},
 cont3:{l:PLN,r:PTN,w:70},ol3:{l:PLN,r:PTN,w:70},m3:{l:PTN,w:110,x:{SH:[92,66]}},sc3:{l:PTN,w:110,x:{SH:[92,66]}},
 m6:{l:["T1","T2","T3","T6","T5","T4"],w:140,x:{SH:[124,216]}},m9:{l:["T1","T2","T3","T6","T5","T4","T7","T8","T9"],w:140,x:{SH:[124,346]}},cpw:{l:["T1","T2","T3","T7","T8","T9"],w:130,x:{SH:[114,216]}},
 heat3:{l:PLN,w:120},pmon:{l:PLN,w:80},rot3:{l:PLN,w:80}};
const pRowY=i=>i%3*PROW+(i/3|0)*PBAND;

function powPlan(B){
 const par=new Map(),f=k=>{while(par.has(k))k=par.get(k);return k},join=(a,b)=>{a=f(a);b=f(b);if(a!==b)par.set(a,b)},JT={tb:1,nut:1};
 const used=new Set(B.wires.flatMap(w=>[tkey(w.a.p,w.a.t),tkey(w.b.p,w.b.t)])),pt=e=>{const p=B.byId(e.p);return p&&PBLK[p.type]&&T[p.type].pt.includes(e.t)},jt=e=>{const p=B.byId(e.p);return p&&JT[p.type]};
 const lines=[],J=[];B.parts.forEach(p=>{if(p.type==="tb")[1,2,3,4].forEach(n=>join(tkey(p.id,""+n),tkey(p.id,n+"b")))});
 B.wires.forEach(w=>{const a=tkey(w.a.p,w.a.t),b=tkey(w.b.p,w.b.t);if(pt(w.a)&&pt(w.b)){join(a,b);lines.push({id:w.id,w,a:w.a,b:w.b})}else if((pt(w.a)||jt(w.a))&&(pt(w.b)||jt(w.b))){join(a,b);J.push(w)}});
 /* leads that meet in a wire nut or on a terminal strip: a line from the first one to each of the others. Each stands for the wire at its far end */
 const at=new Map();J.forEach(w=>[w.a,w.b].forEach(e=>{if(!pt(e))return;const n=f(tkey(e.p,e.t));if(!at.has(n))at.set(n,[]);if(!at.get(n).some(q=>q.e.p===e.p&&q.e.t===e.t))at.get(n).push({e,w})}));
 at.forEach(l=>l.slice(1).forEach((q,i)=>lines.push({id:q.w.id+"j"+i,w:q.w,a:l[0].e,b:q.e,jt:l[0].w})));
 const bl=B.parts.filter(p=>PBLK[p.type]&&T[p.type].pt.some(t=>used.has(tkey(p.id,t)))).map((p,i)=>{const d=PBLK[p.type],s=l=>(l||[]).filter(t=>used.has(tkey(p.id,t))).map(t=>f(tkey(p.id,t)));return {p,d,i,l:s(d.l),r:s(d.r),lev:null,h:Math.ceil(Math.max((d.l||[]).length,(d.r||[]).length)/3)}});
 /* from which side does each block get its power? */
 const fed=new Set(),out=b=>b.back?b.l:b.r,inn=b=>b.back?b.r:b.l,go=()=>{for(let on=true;on;){on=false;for(const b of bl){if(b.lev!=null)continue;const l=b.l.some(n=>fed.has(n)),r=b.r.some(n=>fed.has(n));if(!l&&!r)continue;b.back=!l;b.lev=1;out(b).forEach(n=>fed.add(n));on=true}}};
 bl.forEach(b=>{if(b.p.type==="panel3"){b.lev=0;b.root=true;b.r.forEach(n=>fed.add(n))}});go();
 for(;;){const left=bl.filter(b=>b.lev==null);if(!left.length)break;const b=left.find(q=>!q.l.some(n=>left.some(o=>o!==q&&o.r.includes(n))))||left[0];b.lev=1;b.root=true;b.back=false;out(b).forEach(n=>fed.add(n));go()}
 /* a star: the leads on its far side are joined with each other and go nowhere else */
 bl.forEach(b=>{if(b.root||!b.d.l||!b.d.r)return;const o=out(b);b.tie=o.length>1&&new Set(o).size<o.length&&!bl.some(q=>q!==b&&(q.l.some(n=>o.includes(n))||q.r.some(n=>o.includes(n))))});
 const from=b=>bl.filter(q=>q!==b&&!q.tie&&out(q).some(n=>inn(b).includes(n)));
 for(let k=0;k<bl.length+2;k++)bl.forEach(b=>{if(b.root)return;const m=Math.max(0,...from(b).map(q=>q.lev));b.lev=Math.min(9,b.tie?Math.max(1,m):m+1)});
 /* which band: beside the block that feeds it, or the next free one below */
 const cols=[...new Set(bl.map(b=>b.lev))].sort((a,b)=>a-b),bandOf=b=>{const s=from(b).filter(q=>q.band!=null);if(!s.length)return b.root&&b.p.type!=="panel3"?Math.max(0,...bl.filter(q=>q.band!=null).map(q=>q.band+q.h)):0;return b.tie?Math.max(...s.map(q=>q.band))+1:Math.min(...s.map(q=>q.band))};
 cols.forEach(c=>{const busy=new Set();[false,true].forEach(tie=>{const l=bl.filter(b=>b.lev===c&&!!b.tie===tie);l.forEach(b=>b.want=bandOf(b));l.sort((a,b)=>a.want-b.want||a.i-b.i).forEach(b=>{let k=b.want;while(Array.from({length:b.h},(_,i)=>k+i).some(q=>busy.has(q)))k++;b.band=k;for(let i=0;i<b.h;i++)busy.add(k+i)})})});
 /* the fed side is on the left, only a star has it on the right */
 bl.forEach(b=>{b.turn=!!(b.tie?!b.back:b.back)});
 const by=new Map(bl.map(b=>[b.p.id,b])),spot=(b,t)=>{const x=b.d.x&&b.d.x[t];if(x)return {x:b.x+x[0],y:b.y+x[1],d:1};let i=(b.d.l||[]).indexOf(t),L=true;if(i<0){i=(b.d.r||[]).indexOf(t);L=false}if(i<0)return null;if(b.turn)L=!L;return {x:b.x+(L?0:b.d.w),y:b.y+pRowY(i),d:L?2:0}};
 /* room between two columns: one track for each net that has to change its height there */
 const X0=30,Y0=60;bl.forEach(b=>{b.x=0;b.y=Y0+b.band*PBAND});const nets=new Map();lines.forEach(l=>{l.net=f(tkey(l.a.p,l.a.t));if(!nets.has(l.net))nets.set(l.net,[]);[l.a,l.b].forEach(e=>{const b=by.get(e.p),q=spot(b,e.t);nets.get(l.net).push({c:cols.indexOf(b.lev)*2+(q.d===0?1:-1),y:q.y})})});
 const gap=cols.map((_,i)=>{const g=i*2-1;let n=0;nets.forEach(l=>{const ys=new Set(l.map(q=>q.y));if(ys.size>1&&l.some(q=>q.c===g))n++});return n});let x=X0;
 cols.forEach((c,i)=>{const l=bl.filter(b=>b.lev===c),w=Math.max(...l.map(b=>b.d.w));if(i||gap[0])x+=i?40+10*gap[i]:10+10*gap[0];l.forEach(b=>b.x=x);x+=w});
 /* nets that end on the far side of the last column */{const g=cols.length*2-1;let n=0;nets.forEach(l=>{if(l.some(q=>q.c===g))n++});x+=n?20+10*n:0}
 const W=x+30,H=Y0+(bl.length?Math.max(...bl.map(b=>b.band+b.h)):0)*PBAND-20+(bl.some(b=>b.p.type==="panel3")&&!bl.some(b=>b.band+b.h>1)?20:0),R=BK.router(W,H+20),no=new Map([...nets.keys()].map((n,i)=>[n,i+1]));
 bl.forEach(b=>{const h=pRowY(Math.max((b.d.l||[]).length,(b.d.r||[]).length)-1);R.box({x:b.x,y:b.y-30,w:b.d.w,h:h+(b.p.type==="panel3"?90:b.d.r?40:60)})});
 const L=lines.map(l=>({id:l.id,net:no.get(l.net),k:"elec",a:spot(by.get(l.a.p),l.a.t),b:spot(by.get(l.b.p),l.b.t)})),res=R.route(L,3),jn=R.joints(L,res);
 /* the piece of a line that it shares with no other one: a clamp around it reads this wire and nothing else */
 const G=10,edges=pts=>{const o=[];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],n=Math.round(Math.max(Math.abs(b.x-a.x),Math.abs(b.y-a.y))/G);for(let j=0;j<n;j++)o.push([a.x+(b.x-a.x)*j/n,a.y+(b.y-a.y)*j/n,a.x+(b.x-a.x)*(j+1)/n,a.y+(b.y-a.y)*(j+1)/n])}return o},ek=e=>e[0]<e[2]||e[1]<e[3]?e.join():[e[2],e[3],e[0],e[1]].join(),cnt=new Map();
 lines.forEach(l=>{l.pts=res.get(l.id);edges(l.pts).forEach(e=>cnt.set(ek(e),(cnt.get(ek(e))||0)+1))});
 lines.forEach(l=>{let best=[],run=[];const flat=e=>e[1]===e[3],end=()=>{if(run.length>best.length)best=run;run=[]};edges(l.pts).forEach(e=>{if(cnt.get(ek(e))>1)return end();if(run.length&&flat(run[0])!==flat(e))end();run.push(e)});end();const e=best[best.length>>1];l.own=e?{x:(e[0]+e[2])/2,y:(e[1]+e[3])/2,flat:flat(e)}:(m=>({x:m.x,y:m.y,flat:m.flat}))(BK.mid(l.pts))});
 /* the control ladder starts right under the lowest symbol, or the lowest line */
 const low=Math.max(...bl.map(b=>b.y+pRowY(Math.max((b.d.l||[]).length,(b.d.r||[]).length)-1)+(b.p.type==="panel3"?66:b.d.r?18:48)),...lines.flatMap(l=>l.pts.map(q=>q.y)),0)+6;
 return {bl,lines,tees:jn.tees.map(q=>({...q,net:[...no].find(n=>n[1]===q.net)[0]})),by,spot,nets:[...nets.keys()],W,H:Math.min(H,low)}}

function mkSView(svg){
 const NS="http://www.w3.org/2000/svg",el=(n,c,par)=>{const e=document.createElementNS(NS,n);if(c)e.setAttribute("class",c);if(par)par.appendChild(e);return e},set=(e,a,v)=>{v=""+v;if(e["_"+a]!==v){e["_"+a]=v;e.setAttribute(a,v)}},html=(e,s)=>{if(e._s!==s){e._s=s;e.innerHTML=s}};
 svg.innerHTML="";const bg=el("rect","bg",svg),gI=el("g","",svg),I=mkLView(gI),gP=el("g","",svg),gH=el("g","ly-lit",gP),gL=el("g","ly-line",gP),gB=el("g","ly-item",gP),gT=el("g","",gP),gK=el("g","",svg),gM=el("g","ly-probe",svg);
 {const b=gI.querySelector(".bg");if(b)b.remove()}
 const V={probes:{},lift:null,clamp:null};["hid","live","sel","marks","lit","calm","ts","row"].forEach(k=>Object.defineProperty(V,k,{get:()=>I[k],set:v=>{I[k]=v}}));V.cols=I.cols;
 let P=null,ve=-1,hp=0,dx=0,px=0,W=0,H=0,side=false,color=new Map(),groups=new Map(),paths=new Map();const stick={};
 V.use=B=>{V.B=B;V.probes={};V.lift=V.clamp=null;ve=-1;I.use(B);if(B)V.sync()};
 const ink="var(--ink)",z=n=>+(n*(V.ts||1)).toFixed(1),tx=(x,y,s,n=12,c=ink,a="middle",w=700)=>lsT(x,y,s,z(n),c,a,w);

 /* ---------- colors: which leg is a point joined to? ---------- */
 const sides=()=>{color=new Map();const B=V.B;if(V.hid||!V.live)return;const N=B.nets().net,adj=new Map(),put=(a,b)=>{if(!adj.has(a))adj.set(a,[]);adj.get(a).push(b)};B.els.forEach(e=>{if(e.t==="sw"&&e.on&&e.r<300||e.w&&e.w.id&&!e.sh){put(e.a,e.b);put(e.b,e.a)}});
  B.parts.forEach(p=>{if(p.type!=="panel3"||!p.st.on)return;legsOf(p.st).forEach(([v],i)=>{if(v<8||p.st.lost===PLN[i])return;const q=[N.get(tkey(p.id,PLN[i]))],seen=new Set(q);while(q.length){const x=q.pop();color.set(x,color.has(x)&&color.get(x)!=="ABC"[i]?"S":"ABC"[i]);(adj.get(x)||[]).forEach(y=>{if(!seen.has(y)){seen.add(y);q.push(y)}})}})})};
 const COL={A:"var(--lsA)",B:"var(--lsB)",C:"var(--lsC)",S:"var(--bad)"},leg=key=>color.get(V.B.nets().net.get(key));
 /* f: volts that come back */const colOf=key=>{if(V.hid||!V.live)return {c:ink};const c=leg(key);if(c)return {c:COL[c]};const v=V.B.phasor(key);return v&&cx.abs(v)>12?{c:"var(--warn)",f:1}:{c:"var(--lsN)"}};
 I.tint=key=>{const c=leg(key);return c?COL[c]:"var(--lsN)"};

 /* ---------- symbols ---------- */
 const on=(p,k)=>{if(V.hid||!V.live)return null;const e=V.B.els.find(q=>q.p===p&&q.k===k);return e?e.t!=="sw"||e.on:false},amp1=(p,k)=>{const e=V.live&&!V.hid&&V.B.els.find(q=>q.p===p&&q.k===k);return e&&!e.P?cx.abs(e.I):0};
 const at=(x,y,s,k=1)=>`<g transform="translate(${x} ${y})${k===1?"":` scale(${k})`}">${s}</g>`,ln=(d,c,w)=>lsP(d,c,w),link=(x,a,b)=>lsP(`M${x} ${a}V${b}`,"var(--muted)",1.3,'stroke-dasharray="3 4"');
 /* an arc that lies on its two contacts, or stands off them */const brk=(o,c,d)=>lsP("M-22 0H-13",c)+lsP("M22 0H13",d)+lsP(`M-13 ${o===false?-8:-1.5}A15 12 0 0 1 13 ${o===false?-8:-1.5}`,ink,2.6)+`<circle cx="-13" cy="0" r="2.4" fill="${c}"/><circle cx="13" cy="0" r="2.4" fill="${d}"/>`;
 /* three rows with the same symbol at x, u: from there to the edges of the block */
 const poles=(b,k,x,f)=>[0,1,2].map(i=>at(x,i*PROW,f(on(b.p,k+(i+1)),i))).join("");
 const row=(x1,x2,y,c)=>x2-x1>.5?ln(`M${x1} ${y}H${x2}`,c):"";
 const two=(b,sym,k,lk)=>{const w=b.d.w,m=w/2,L=b.turn?b.d.r:b.d.l,R=b.turn?b.d.l:b.d.r;return (lk?link(m,-10,PROW*2+4):"")+L.map((t,i)=>row(0,m-22,i*PROW,b.c(t))+row(m+22,w,i*PROW,b.c(R[i]))+tx(2,i*PROW-6,t,10.5,"var(--muted)","start",600)+tx(w-2,i*PROW-6,R[i],10.5,"var(--muted)","end",600)).join("")+poles(b,k,m,(o,i)=>ladSym(sym,o,{a:b.c(L[i]),b:b.c(R[i])}))};
 const gnd=(x,y)=>lsP(`M${x} ${y}V${y+6}M${x-9} ${y+6}H${x+9}M${x-5.5} ${y+10}H${x+5.5}M${x-2} ${y+14}H${x+2}`,"var(--muted)",1.8),dot=(x,y,c)=>`<circle cx="${x}" cy="${y}" r="3" fill="${c}"/>`,ring=(x,y,c=ink)=>`<circle cx="${x}" cy="${y}" r="3.4" fill="var(--paper)" stroke="${c}" stroke-width="1.8"/>`;
 const hot=p=>!V.hid&&V.live&&Math.abs(p.st.w||0)>.3,wCol=(p,i)=>{const e=!V.hid&&V.live&&V.B.el(p,"m");return e&&cx.abs(e.Ip[i])>.4?"#e2541b":ink};
 /* a coil that stands (x, from y1 to y2) or lies (y, from x1 to x2) */
 const coilV=(x,y1,y2,c)=>{const m=(y1+y2)/2;return `<g transform="translate(${x} ${m}) rotate(90)">${lsP("M-20 0"+lsHumps(4,5),c,2.6)}</g>`+ln(`M${x} ${y1}V${m-20}M${x} ${m+20}V${y2}`,ink)},coilH=(y,x1,x2,c)=>{const m=(x1+x2)/2;return at(m,y,lsP("M-20 0"+lsHumps(4,5),c,2.6))+ln(`M${x1} ${y}H${m-20}M${m+20} ${y}H${x2}`,ink)};
 const heatV=(x,y1,y2,c,k)=>{const n=k?6:4,h=k?36:18,m=(y1+y2)/2,s=h/n;let d=`M${x} ${y1}V${m-h/2}`;for(let i=0;i<n;i++)d+=`L${x+(i%2?-7:7)} ${m-h/2+s*(i+.5)}`;return ln(d+`L${x} ${m+h/2}V${y2}`,c,c===ink?LSW:3)};
 const stat=p=>{if(V.hid||!V.live)return "";const s=p.st,w=Math.abs(s.w||0),wr=(s.w<0)!==(s.ar===-1);return p.type==="heat3"?s.q>.3?s.q.toFixed(1)+" kW":"":s.hum?"hums":s.burnt?"burnt":w>.45?(/^m\d/.test(p.type)?Math.round(w*1800).toLocaleString("en-US")+" rpm":"runs")+(wr?", backward":""):w>.03?"slowing down":""};
 const cap1=(b,i,x)=>tx(3,pRowY(i)-6,b.d.l[i],10.5,"var(--muted)","start",600)+row(0,x,pRowY(i),b.c(b.d.l[i])),box=(b,x,h)=>`<rect class="mbox" x="${x}" y="-16" width="${b.d.w-x-6}" height="${h+32}" rx="9" style="stroke-dasharray:none;stroke-width:2"/>`;
 const under=(b,x,y)=>{const s=stat(b.p);return s?tx(x,y,s,12,ink):""},star=(b,k,c0)=>b.d.l.slice(k,k+3).map((t,i)=>{const y=pRowY(k+i);return cap1(b,k+i,30)+coilH(y,30,82,wCol(b.p,c0+i))+ln(`M82 ${y}H92`,ink)}).join("")+ln(`M92 ${pRowY(k)}V${pRowY(k+2)}`,ink)+dot(92,pRowY(k+1),ink);
 /* T1 to T4 around T2 to T5 around T3 to T6: that way no line crosses another one */
 const nest=b=>[0,1,2].map(i=>{const x=104-i*28;return cap1(b,i,24)+cap1(b,5-i,24)+ln(`M24 ${pRowY(i)}H${x}M24 ${pRowY(5-i)}H${x}`,ink)+coilV(x,pRowY(i),pRowY(5-i),wCol(b.p,i))}).join("");
 const round=(b,s)=>{const r=36,t=stat(b.p).split(", ");return `<circle cx="66" cy="30" r="${r}" fill="${hot(b.p)?"var(--lsOn)":"var(--paper)"}" stroke="${ink}" stroke-width="${LSW}"/>`+[0,1,2].map(i=>cap1(b,i,66-Math.sqrt(r*r-(i*30-30)**2))).join("")+tx(66,t[0]?t[1]?21:26:34.5,s,14)+t.map((q,i)=>q?tx(66,(t[1]?36:42)+i*13,q,11,ink,"middle",600):"").join("")+lsP("M92 55V66","var(--muted)",1.8)+gnd(92,66)};
 const DRAW={
  panel3:b=>PLN.map((t,i)=>tx(2,i*30+5,t,15,b.c(t),"start")).join("")+link(56,-10,PROW*2-10)+poles(b,"b",56,(o,i)=>brk(o,V.hid||!V.live?ink:legsOf(b.p.st)[i][0]>8?COL["ABC"[i]]:"var(--lsN)",b.c(PLN[i])))+[0,1,2].map(i=>row(22,34,i*30,V.hid||!V.live?ink:legsOf(b.p.st)[i][0]>8?COL["ABC"[i]]:"var(--lsN)")+row(78,90,i*30,b.c(PLN[i]))).join("")+tx(2,92.5,"N",13,"var(--muted)","start")+tx(2,112.5,"G",13,"var(--muted)","start")+lsP("M30 88H52M30 108H52V112","var(--muted)",1.8)+lsP("M52 88V108","var(--muted)",1.8)+gnd(52,108)+ring(30,88,"var(--muted)")+ring(30,108,"var(--muted)"),
  disc3:b=>two(b,"tog","d",1),cont3:b=>two(b,"no","p",1),ol3:b=>two(b,"ol","h"),
  fdisc3:b=>{const [x,y]=b.turn?[80,30]:[30,80],L=b.turn?PTN:PLN,R=b.turn?PLN:PTN,m=i=>b.c("P"+(i+1));return link(x,-10,PROW*2+4)+[0,1,2].map(i=>row(0,8,i*30,b.c(L[i]))+row(52,58,i*30,m(i))+row(102,110,i*30,b.c(R[i]))+tx(1,i*30-6,L[i],10.5,"var(--muted)","start",600)+tx(109,i*30-6,R[i],10.5,"var(--muted)","end",600)+tx(y,i*30-9.5,"F"+(i+1),10.5,ink)).join("")+poles(b,"d",x,(o,i)=>ladSym("tog",o,b.turn?{a:m(i),b:b.c(R[i])}:{a:b.c(L[i]),b:m(i)}))+poles(b,"f",y,(o,i)=>ladSym("fuse",o,b.turn?{a:b.c(L[i]),b:m(i)}:{a:m(i),b:b.c(R[i])}))},
  m3:b=>round(b,b.p.st.hp+" HP"),sc3:b=>round(b,"COMP"),
  m6:b=>box(b,16,pRowY(5))+nest(b)+lsP(`M124 ${pRowY(5)+16}V${pRowY(5)+26}`,"var(--muted)",1.8)+gnd(124,pRowY(5)+26)+under(b,62,pRowY(5)+31),
  m9:b=>box(b,16,pRowY(8))+nest(b)+star(b,6,3)+lsP(`M124 ${pRowY(8)+16}V${pRowY(8)+26}`,"var(--muted)",1.8)+gnd(124,pRowY(8)+26)+under(b,62,pRowY(8)+31),
  cpw:b=>box(b,16,pRowY(5))+star(b,0,0)+star(b,3,3)+lsP(`M114 ${pRowY(5)+16}V${pRowY(5)+26}`,"var(--muted)",1.8)+gnd(114,pRowY(5)+26)+under(b,58,pRowY(5)+31),
  heat3:b=>{const g=k=>amp1(b.p,k)>.3?"#e2541b":ink,wo=V.hid?0:b.p.st.wo;return cap1(b,0,98)+cap1(b,1,60)+cap1(b,2,98)+[[60,0,30,"h1"],[60,30,60,"h2"],[98,0,60,"h3"]].map(([x,a,c,k],i)=>wo===i+1?ln(`M${x} ${a}v5M${x} ${c}v-5`,ink)+lsP(`M${x-5} ${(a+c)/2-5}l10 10m0 -10l-10 10`,"var(--bad)",2.2):heatV(x,a,c,g(k),k==="h3")).join("")+[[60,0],[60,30],[60,60]].map(q=>dot(...q,ink)).join("")+under(b,72,92)},
  pmon:b=>[0,1,2].map(i=>cap1(b,i,20)).join("")+`<rect x="20" y="-14" width="56" height="88" rx="4" fill="var(--paper)" stroke="${ink}" stroke-width="${LSW}"/>`+tx(48,35,"PM",15),
  rot3:b=>[0,1,2].map(i=>cap1(b,i,20)).join("")+`<rect x="20" y="-14" width="56" height="88" rx="4" fill="var(--paper)" stroke="${ink}" stroke-width="${LSW}"/>`+tx(48,28,"ROTA-",12)+tx(48,43,"TION",12)};
 /* a contactor and its overload have the letters here that they have in the ladder */
 const title=p=>p.type==="cont3"||p.type==="ol3"&&/\bOL\d?$/.test(p.label)?tag3(p):p.type==="ol3"?"OL":p.label||T[p.type].short;

 /* ---------- where everything goes ---------- */
 /* over the whole window of a wide screen the ladder stands beside the power circuit, else below it */
 const wide=()=>{const w=V.wrap;return !!w&&P.bl.length>0&&document.body.classList.contains("big")&&w.clientWidth>=1100&&P.W+I.box(0).w<w.clientWidth*1.1};
 const place=()=>{const any=P.bl.length>0,b=I.box(0),h=any?P.H+28:0;side=wide();W=side?P.W+b.w:Math.max(b.w,any?P.W:0);H=side?Math.max(h,b.h):h+b.h;hp=side?0:h;px=any&&!side?(W-P.W)/2:0;dx=side?P.W:(W-b.w)/2;set(gI,"transform",`translate(${dx} ${hp})`);set(gP,"transform",`translate(${px} 0)`);if(V.nt)set(V.nt,"x",px>0?0:4)};
 V.sync=()=>{const B=V.B;ve=B.ver;P=powPlan(B);const any=P.bl.length>0;gL.textContent=gB.textContent=gT.textContent="";groups=new Map();paths=new Map();
  I.cols=Math.max(V.cols,any?Math.min(9,(P.W-112)/LCOL):0);I.sync();
  if(any){const v=svcOf(B),t=el("text","lt sec mid",gT);if(V.ts)t.style.fontSize=z(14)+"px";set(t,"x",P.W/2);set(t,"y",16);t.textContent=`Power, ${v} V, 3-phase`;
   /* one net after the other: where two of them cross, the later one runs over the earlier one with a gap beside it */
   P.nets.forEach(n=>{const l=P.lines.filter(q=>q.net===n),d=q=>BK.round(q.pts,6),c=el("path","",gL);set(c,"d",l.map(d).join(""));set(c,"fill","none");set(c,"stroke","var(--paper)");set(c,"stroke-width",8);l.forEach(q=>{q.g=el("g","",gL);paths.set(q.id,q)});P.tees.filter(q=>q.net===n).forEach(q=>{const e=el("circle","ld",gL);set(e,"cx",q.x);set(e,"cy",q.y);set(e,"r",3.4);e._l=l[0]})});
   P.bl.forEach(q=>{const g=el("g","li",gB),r=el("rect","hit",g);g.dataset.p=q.p.id;set(g,"transform",`translate(${q.x} ${q.y})`);const h=pRowY(Math.max((q.d.l||[]).length,(q.d.r||[]).length)-1);q.H=h+(q.p.type==="panel3"?66:q.d.r?18:48);set(r,"x",2);set(r,"y",-40);set(r,"width",q.d.w-4);set(r,"height",q.H+40);set(r,"rx",6);q.bd=el("g","",g);q.c=t=>colOf(tkey(q.p.id,t)).c;q.g=g;groups.set(q.p.id,q)});
   const nt=el("text","lt note",gT);set(nt,"y",P.H+16);V.nt=nt}else V.nt=null;
  place();V.paint()};
 /* a line with a gap in its middle, for a wire that is broken or pulled off */
 const cut=pts=>{const m=BK.mid(pts),i=pts.findIndex((q,k)=>k&&BK.near([pts[k-1],q],m.x,m.y).d<.5),fl=m.flat,g=k=>fl?{x:m.x+k*9*Math.sign(pts[i].x-pts[i-1].x),y:m.y}:{x:m.x,y:m.y+k*9*Math.sign(pts[i].y-pts[i-1].y)};return {m,a:[...pts.slice(0,i),g(-1)],b:[g(1),...pts.slice(i)]}};
 const DASH=' stroke-dasharray="7 5"';
 /* the lever between two contactors: a dashed line from coil to coil with the wedge of a mechanical interlock */
 const levers=()=>{const done=new Set(),mid=p=>{const a=I.at(tkey(p.id,"A1")),b=I.at(tkey(p.id,"A2"));return a&&b&&{x:(a.x+b.x)/2+dx,y:(a.y+b.y)/2+hp}};let s="";
  V.B.parts.forEach(p=>{if(p.type!=="cont3"||!p.st.mi||done.has(p.id))return;const q=mate3(p,V.B);if(!q)return;done.add(q.id);let [a,b]=[mid(p),mid(q)];if(!a||!b||Math.abs(a.y-b.y)<50)return;if(a.y>b.y)[a,b]=[b,a];
   const y=Math.abs(a.x-b.x)<4?(a.y+b.y)/2:b.y-36;s+=lsP(`M${a.x} ${a.y+19}V${y-8}M${a.x} ${y+8}`+(Math.abs(a.x-b.x)<4?`V${b.y-19}`:`H${b.x}V${b.y-19}`),"var(--muted)",1.6,'stroke-dasharray="5 4"')+at(a.x,y,`<path d="M-7 -6H7L0 7Z" fill="var(--paper)" stroke="var(--muted)" stroke-width="1.6" stroke-linejoin="round"/>`)+tx(a.x-13,y+4,"mech. interlock",10.5,"var(--muted)","end",600)});return s};
 V.paint=()=>{const B=V.B;if(!B)return;if(ve!==B.ver)return V.sync();sides();
  let back=false;if(P&&P.bl.length){
   P.lines.forEach(l=>{const w=l.w,off=w.off||w.open&&!V.hid,a=colOf(tkey(l.a.p,l.a.t)),b=colOf(tkey(l.b.p,l.b.t)),st=(pts,c)=>{if(c.f)back=true;return `<path class="lb" d="${BK.round(pts,6)}" stroke="${c.c}"${c.f?DASH:""}/>`};l.col=a;
    if(!off)return html(l.g,st(l.pts,a));const q=cut(l.pts);l.cut=q;html(l.g,`<path d="M${q.a[q.a.length-1].x} ${q.a[q.a.length-1].y}L${q.b[0].x} ${q.b[0].y}" stroke="var(--paper)" stroke-width="9"/>`+st(q.a,a)+st(q.b,b)+at(q.m.x,q.m.y,lsP("M-6 -6L6 6M6 -6L-6 6","var(--bad)",2.4)))});
   gL.querySelectorAll(".ld").forEach(d=>set(d,"fill",d._l.col.c));
   P.bl.forEach(b=>{html(b.bd,tx(b.d.w/2,-24,title(b.p),12.5)+DRAW[b.p.type](b));b.g.classList.toggle("sel",V.sel===b.p.id);b.g.classList.toggle("mk",V.marks.some(m=>m.p===b.p.id))});
   const s=back?"Dashed amber: joined to no leg. Its volts come back through a motor or a heater.":"";if(V.nt.textContent!==s)V.nt.textContent=s;
   /* lines that are followed or picked */
   let h="";P.lines.forEach(l=>{if(V.lit&&V.lit.has(l.w.id)||V.sel===l.w.id||V.marks.some(m=>m.w===l.w.id))h+=BK.round(l.pts,6)});html(gH,h?`<path d="${h}"/>`:"")}
  I.paint();html(gK,levers());marks()};

 /* ---------- what a meter touches ---------- */
 const inP=()=>P&&P.bl.length;
 V.at=key=>{if(inP()){if(key[0]==="~"){const l=P.lines.find(q=>q.w.id===key.slice(1));if(!l||!l.w.off||!l.cut)return null;const e=l.w.off==="a"===(l.a.p===l.w.a.p&&l.a.t===l.w.a.t)?l.cut.b[0]:l.cut.a[l.cut.a.length-1];return {x:e.x+px,y:e.y,d:1}}
   const [id,t]=key.split(":"),b=P.by.get(id),q=b&&P.spot(b,t);if(q)return {x:q.x+px,y:q.y,d:1}}
  const q=I.at(key);return q&&{...q,x:q.x+dx,y:q.y+hp}};
 V.leadAt=(x,y,tol)=>["b","a"].find(k=>stick[k]&&(BK.near([stick[k][1],stick[k][2]],x,y).d<Math.max(6,tol)||Math.hypot(stick[k][0].x-x,stick[k][0].y-y)<tol))||null;
 V.tip=k=>({x:stick[k][0].x,y:stick[k][0].y,d:1});
 const marks=()=>{let n="";const c=V.clamp&&inP()&&P.lines.find(l=>l.w.id===V.clamp.w);if(c)n+=`<g class="pb" transform="translate(${c.own.x+px} ${c.own.y}) rotate(${c.own.flat?0:-90}) scale(.62)">${CLAMP_S}</g>`;
  ["a","b"].forEach(k=>{const q=V.lift&&V.lift.k===k?V.lift:V.probes[k]&&V.at(V.probes[k]);stick[k]=q?ladLead(q,k):null;if(q)n+=stick[k].s});html(gM,n)};
 const wireAt=(x,y,tol)=>{let best=null,bd=tol;P.lines.forEach(l=>{const n=BK.near(l.pts,x,y),far=Math.hypot(l.own.x-x,l.own.y-y);if(n.d<bd-.5||best&&Math.abs(n.d-bd)<=.5&&far<best.far){bd=Math.min(bd,n.d);best={l,n,far}}});return best&&{k:"wire",w:best.l.w,at:{x:best.l.own.x+px,y:best.l.own.y,f:best.n.f}}};
 V.hit=(X,y,tol,o={})=>{if(!inP()||(side?X>=dx:y>=hp))return I.hit(X-dx,y-hp,tol,o);const x=X-px;
  if(o.terms){let best=null,bd=tol*1.5;P.bl.forEach(b=>[...(b.d.l||[]),...(b.d.r||[]),...Object.keys(b.d.x||{})].forEach(t=>{const q=P.spot(b,t),d=Math.hypot(q.x-x,q.y-y);if(d<bd){bd=d;best={k:"term",p:b.p,t,key:tkey(b.p.id,t)}}}));P.lines.forEach(l=>{if(!l.w.off)return;const q=V.at("~"+l.w.id);if(!q)return;const d=Math.hypot(q.x-X,q.y-y);if(d<bd){bd=d;best={k:"loose",w:l.w,key:"~"+l.w.id}}});if(best)return best}
  const w=o.wires&&wireAt(x,y,tol*1.4);if(w)return w;const b=P.bl.find(b=>x>=b.x&&x<=b.x+b.d.w&&y>=b.y-40&&y<=b.y+b.H);return b?{k:"part",p:b.p,e:{}}:wireAt(x,y,tol)};
 V.spots=()=>[...(inP()?[["Power",px,0,P.W,P.H+28]]:[]),...I.spots().map(([n,x,y,w,h])=>[n,x+dx,y+hp,w,h])];
 V.spin=()=>{};V.box=(m=12)=>{if(P&&wide()!==side)place();return {x:-m+8,y:-m,w:W+m,h:H+2*m}};
 V.setView=b=>{V.view=b;set(bg,"x",b.x-400);set(bg,"y",b.y-400);set(bg,"width",b.w+800);set(bg,"height",b.h+800)};
 V.partEl=id=>{const b=groups.get(id);return b?b.g:I.partEl(id)};V.wireEl=id=>{const l=P&&P.lines.find(q=>q.w.id===id);return l?l.g:null};V.plan=()=>({...I.plan(),pow:P});V.items=()=>I.items();
 return V}
