/* ============ WIRING BOARD: the picture of a board ============
 V=mkWView(svg)
 V.use(B)       show this board       V.sync(all)  parts or wires have changed: lay the wires again (all: every wire from scratch)
 V.paint()      readings have changed V.spin(dt)   what turns, and the marks that move along a wire with current, every frame
 V.hit(x,y,tol,o) what is at a spot: {k:"term",p,t,key} {k:"loose",w,key} {k:"part",p} {k:"wire",w,at} or null. o.terms: ends count first, o.free: only ends a wire can go on
 V.edit  show the ends you can join   V.hid    nothing that only a tool can tell   V.live  glow on what is live, marks on what carries current
 V.setPaper(f)  1: the board. 0: its connection diagram, as the sheet in the door has it (wire_sheet.js). In between: the board on the left, the sheet on the right
 V.probes {a,b} two points the meter touches, V.lift {k,x,y} a lead in the hand and where its tip is, V.clamp {w,x,y} the wire its jaw is around
 The group around a part stays the same when its picture changes, so a press on a part is never lost */
const pts2len=pts=>{let s=0;for(let i=1;i<pts.length;i++)s+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);return s};
/* cut the first u units off a line of points. Gives the new points and the way it runs there */
const cutStart=(pts,u)=>{const p=pts.map(q=>({x:q.x,y:q.y}));while(p.length>1){const l=Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y);if(l>u||p.length===2){const k=Math.min(.9,u/(l||1));p[0]={x:p[0].x+(p[1].x-p[0].x)*k,y:p[0].y+(p[1].y-p[0].y)*k};break}u-=l;p.shift()}return p};
/* which circuit a terminal belongs to: 24 V (l), line voltage (h) or whatever it is wired to (null). Parts of other pages say it themselves: volt(p,t) */
const LOWT={tstat:1,tstathp:1,gasv:1,rv:1,zv:1,fuse:1,hps:2,lps:2,float:2,limit:2,roll:2,psw:2,dft:2,start:2,stop:2,toggle:0,boxstat:0,lpc:0,tb:0,nut:0};
const voltOf=(p,t)=>{if(T[p.type].volt)return T[p.type].volt(p,t);if(p.type in LOWT)return LOWT[p.type]===1?"l":null;switch(p.type){case "cont":return t==="A1"||t==="A2"?p.st.v===24?"l":"h":"h";case "relay":return t==="A"||t==="B"?"l":null;case "seq":return t[0]==="H"?"l":"h";case "xfmr":case "xfmr1":return t==="R"||t==="C"?"l":"h";case "ifc":return /^(L1|XF|N\d?|HEAT|COOL|IND|HSI)$/.test(t)?"h":"l";case "dfb":return /^DF[12]$/.test(t)?"h":"l";case "aqua":return /^[TB]/.test(t)?"l":"h";case "sol":case "lamp":return p.st.v===24?"l":"h";default:return "h"}};
/* what a wire is fastened with: s under a screw, t a push-on connector, n a wire nut on the part's own lead */
const LEADS={xfmr:/COM|208|240/,xfmr1:/H|N/,cfan:/./,blower:/./,inducer:/./,hsi:/./,sol:/./,rv:/./,efan:/./,pump:/./,zv:/./,dtfd:/./};
const SCREWS={panel:/./,panel1:/./,panel2:/./,pblk:/^[12]$/,disc:/./,fdisc:/./,xfmr:/^[RC]$/,xfmr1:/^[RC]$/,tstat:/./,tstathp:/./,boxstat:/./,lpc:/./,clock:/./,aqua:/./,tb:/./,cont:/^[LT]/};
const fastOf=(p,t)=>T[p.type].fast||(LEADS[p.type]&&LEADS[p.type].test(t)?"n":SCREWS[p.type]&&SCREWS[p.type].test(t)?"s":p.type==="nut"?"":"t");

let dotN=0;
/* where the name of a zone stands: at the top on the left, or at the bottom (b:1) where wires come in from above */
const zoneLab=z=>({x:z.x+4,y:z.b?z.y+z.h-21:z.y+2,w:Math.min(z.w-8,z.t.length*8.5+16),h:18});
/* the jaw of a clamp meter around a line that runs flat through 0,0, and the meter below it */
const CLAMP_S=`<path d="M-7 10Q-17 6 -17 -4Q-17 -17 0 -18Q17 -17 17 -4Q17 6 7 10" fill="none" stroke="#14181a" stroke-width="9" stroke-linecap="round"/><path d="M-7 10Q-17 6 -17 -4Q-17 -17 0 -18Q17 -17 17 -4Q17 6 7 10" fill="none" stroke="#e8b521" stroke-width="6" stroke-linecap="round"/><path d="M0 -22V-14" stroke="#14181a" stroke-width="1.6"/><path d="M-15 12H15L18 24V74H-18V24Z" fill="#e8b521" stroke="#14181a" stroke-width="1.6"/><path d="M-11 22H11V38H-11Z" fill="#b9d3bf" stroke="#14181a" stroke-width="1.2"/><circle cy="54" r="9" fill="#23282b"/><path d="M0 54V47" stroke="#fff" stroke-width="1.8"/>`;
function mkWView(svg){
 const NS="http://www.w3.org/2000/svg",el=(n,c,par)=>{const e=document.createElementNS(NS,n);if(c)e.setAttribute("class",c);if(par)par.appendChild(e);return e},set=(e,a,v)=>{v=""+v;if(e["_"+a]!==v){e["_"+a]=v;e.setAttribute(a,v)}};
 const V={B:null,edit:false,hid:false,live:true,sel:null,from:null,ghost:null,marks:[],probes:{},lift:null,clamp:null,only:null,lit:null,/* how large the names are */ns:1,calm:!!(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches)};
 const dotId="wbDots"+ ++dotN;svg.innerHTML=`<defs><pattern id="${dotId}" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="1" fill="var(--line)" opacity=".55"/></pattern></defs>`;
 const bg=el("rect","bg",svg),dots=el("rect","dots",svg),LY={};["zone","glow","part","wire","end","name","sheet","term","mark","probe"].forEach(k=>LY[k]=el("g","ly-"+k,svg));dots.setAttribute("fill",`url(#${dotId})`);
 const R=BK.router(1600,1100);let pe=new Map(),we=new Map(),keys=new Map(),cls=new Map();V.res=new Map();
 const SH=mkSheet(LY.sheet);LY.sheet.style.display="none";V.paper=1;let shOld=true;
 V.setPaper=f=>{V.paper=f;LY.sheet.style.display=f<1?"":"none";if(f>=1)return;if(shOld&&V.B){shOld=false;SH.build(V)}SH.clip(V.view,f)};
 V.use=B=>{V.B=B;Object.values(LY).forEach(g=>{if(g===LY.sheet)return;g.textContent="";g._s=null});pe=new Map();we=new Map();keys=new Map();V.res=new Map();own=new Map();V.sel=V.from=V.ghost=V.lit=null;V.marks=[];V.probes={};V.lift=V.clamp=null;if(B)V.sync(true)};
 /* where a part's name stands: a fixed place, which the wires keep clear of, or (null in the part's list) the first free spot around it once the wires lie */
 const boxOf=(p,l)=>{const k=V.ns,w=p.label.length*6.4*k;return {x:p.x+l[0]-(l[2]==="start"?0:l[2]==="end"?w:w/2),y:p.y+l[1]-12*k,w,h:16*k}};
 /* p.lab: where this part has its name, false: it shows none */const fixLab=p=>{const l=p.lab||T[p.type].lab;return p.lab===false||!l||!p.label||l[2]===null?null:l};let own=new Map();
 const nameBox=p=>{const l=fixLab(p)||own.get(p.id);return l?boxOf(p,l):null};V.nameBox=nameBox;V.nameAt=p=>fixLab(p)||own.get(p.id);
 const meets=(r,a,b,m)=>Math.max(a.x,b.x)>r.x-m&&Math.min(a.x,b.x)<r.x+r.w+m&&Math.max(a.y,b.y)>r.y-m&&Math.min(a.y,b.y)<r.y+r.h+m;
 /* gives the parts that found no free spot, each with the spot that the fewest wires cross */
 const names=()=>{const was=own,B=V.B,bx=[],ln=[],left=[];own=new Map();B.parts.forEach(p=>{const t=T[p.type],l=fixLab(p);bx.push({x:p.x,y:p.y,w:t.w,h:t.h},...termsOf(p).filter(q=>q[4]!=="p").map(q=>({x:p.x+q[1]-11,y:p.y+q[2]-11,w:22,h:22})));if(l)bx.push(boxOf(p,l))});
  (B.zones||[]).forEach(z=>{const a={x:z.x,y:z.y},b={x:z.x+z.w,y:z.y},c={x:z.x+z.w,y:z.y+z.h},d={x:z.x,y:z.y+z.h};bx.push(zoneLab(z),...[[a,b],[b,c],[c,d],[d,a]].map(q=>({x:Math.min(q[0].x,q[1].x)-3,y:Math.min(q[0].y,q[1].y)-3,w:Math.abs(q[1].x-q[0].x)+6,h:Math.abs(q[1].y-q[0].y)+6})))});
  V.res.forEach(q=>{for(let i=1;i<q.length;i++)ln.push([q[i-1],q[i]])});
  B.parts.forEach(p=>{const t=T[p.type];if(!t.lab||!p.label||p.lab===false||fixLab(p))return;const w=t.w,h=t.h,at=[[w/2,-8],[w/2,h+17],[0,-8,"start"],[w,-8,"end"],[0,h+17,"start"],[w,h+17,"end"]];if(was.has(p.id))at.unshift(was.get(p.id));[13,9].forEach(d=>[.5,.3,.7,.12,.9].forEach(k=>at.push([w+d,h*k+5,"start"],[-d,h*k+5,"end"])));
   let l=null,n=99;for(const q of at){const r=boxOf(p,q);if(bx.some(b=>b.x<r.x+r.w+2&&b.x+b.w>r.x-2&&b.y<r.y+r.h&&b.y+b.h>r.y))continue;const c=ln.filter(s=>meets(r,s[0],s[1],5)).length;if(c<n){n=c;l=q;if(!c)break}}
   if(l&&!n){own.set(p.id,l);bx.push(boxOf(p,l))}else if(l)left.push([p,l])});return left};
 const walls=()=>{R.clear();V.B.parts.forEach(p=>{const t=T[p.type];R.box({x:p.x,y:p.y,w:t.w,h:t.h});const l=fixLab(p)||own.get(p.id);if(l)R.box(boxOf(p,l),15)});(V.B.zones||[]).forEach(z=>{R.box(zoneLab(z),15)})};
 const lines=()=>{const B=V.B;return B.wires.map((w,i)=>{const pa=B.byId(w.a.p),pb=B.byId(w.b.p),qa=B.def(pa,w.a.t),qb=B.def(pb,w.b.t);return {id:w.id,net:i+1,k:"elec",a:{x:pa.x+qa[1],y:pa.y+qa[2],d:tdir(pa,qa)},b:{x:pb.x+qb[1],y:pb.y+qb[2],d:tdir(pb,qb)},via:w.via}})};
 const lkey=l=>[l.a.x,l.a.y,l.a.d,l.b.x,l.b.y,l.b.d,(l.via||[]).map(v=>v.x+","+v.y).join(";")].join();
 /* 24 V or line voltage, for every joined point: from the parts that are only one or the other, then on through switches that can be either */
 const classes=()=>{const B=V.B,N=B.nets().net,c=new Map();B.parts.forEach(p=>termsOf(p).forEach(q=>{const v=voltOf(p,q[0]);if(v)c.set(N.get(tkey(p.id,q[0])),v)}));
  for(let i=0;i<6;i++){let n=0;B.parts.forEach(p=>{const ts=termsOf(p),own=T[p.type].grp;if(!ts.length||!own&&voltOf(p,ts[0][0])!==null&&p.type!=="relay")return;(own||(p.type==="relay"?[["1","2","3"],["4","5","6"]]:p.type==="tb"?[["1","1b"],["2","2b"],["3","3b"],["4","4b"]]:[ts.map(q=>q[0])])).forEach(g=>{const ns=g.map(t=>N.get(tkey(p.id,t))),h=ns.find(k=>c.has(k));if(h!=null)ns.forEach(k=>{if(!c.has(k)){c.set(k,c.get(h));n++}})})});if(!n)break}
  /* nothing decides it yet: a safety switch is in the 24 V circuit most of the time */
  B.parts.forEach(p=>{if(LOWT[p.type]===2)termsOf(p).forEach(q=>{const k=N.get(tkey(p.id,q[0]));if(!c.has(k))c.set(k,"l")})});return c};
 const clsOf=w=>{const N=V.B.nets().net;return cls.get(N.get(tkey(w.a.p,w.a.t)))||cls.get(N.get(tkey(w.b.p,w.b.t)))};V.isLow=w=>clsOf(w)==="l";
 /* a control wire is thinner than those that carry the motor */
 const thin=e=>{const p=V.B.byId(e.p),d=T[p.type];return !!(d.thin&&d.thin(p,e.t))};V.isCtl=w=>!V.isLow(w)&&(thin(w.a)||thin(w.b));

 V.sync=all=>{const B=V.B;walls();cls=classes();const L=lines();L.forEach(l=>{const k=lkey(l);if(!all&&keys.get(l.id)===k&&V.res.has(l.id)&&R.free(V.res.get(l.id)))l.pts=V.res.get(l.id);keys.set(l.id,k)});
  V.res=R.route(L,all?3:1);V.L=L;let left=names();
  /* no room for a name: keep some free for it, and lay the wires once more */
  if(all&&left.length){const r0=V.res,o0=own;own.forEach((l,id)=>R.box(boxOf(B.byId(id),l),15));left.forEach(q=>{const r=boxOf(q[0],q[1]);R.box({x:r.x-5,y:r.y-5,w:r.w+10,h:r.h+10},30)});V.res=R.route(L,3);own=new Map([...own,...left.map(q=>[q[0].id,q[1]])]);if(names().length>=left.length){V.res=r0;own=o0}}
  const J=R.joints(L,V.res);
  const z=(B.zones||[]).map(q=>`<g class="zn ${q.k||""}"><rect x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}" rx="10"/><text x="${q.x+11}" y="${zoneLab(q).y+15}">${q.t}</text></g>`).join("");if(LY.zone._s!==z){LY.zone._s=z;LY.zone.innerHTML=z}
  const ids=new Set(B.parts.map(p=>p.id));pe.forEach((o,id)=>{if(!ids.has(id)){o.g.remove();o.n.remove();pe.delete(id)}});
  B.parts.forEach(p=>{const t=T[p.type];let o=pe.get(p.id);if(!o){const g=el("g","part",LY.part);g.dataset.p=p.id;g.setAttribute("tabindex","0");g.setAttribute("role","button");
     const hit=el("rect","hit",g);set(hit,"x",-3);set(hit,"y",-3);set(hit,"width",t.w+6);set(hit,"height",t.h+6);const bd=el("g","bd",g),rt=el("g","rt",g),ov=el("g","ov",g),hl=el("rect","hl",g);set(hl,"x",-5);set(hl,"y",-5);set(hl,"width",t.w+10);set(hl,"height",t.h+10);set(hl,"rx",7);
     o={g,bd,rt,ov,hl,n:el("text","nm",LY.name),a:[],s:null,r:null,q:null};pe.set(p.id,o)}
   set(o.g,"transform",`translate(${p.x} ${p.y})`);set(o.g,"aria-label",p.label||t.name);
   const l=fixLab(p)||own.get(p.id);o.n.style.display=l?"":"none";if(l){set(o.n,"x",p.x+l[0]);set(o.n,"y",p.y+l[1]);o.n.style.textAnchor=l[2]||"middle";o.n.style.fontSize=V.ns===1?"":13.5*V.ns+"px";if(o.n.textContent!==p.label)o.n.textContent=p.label}});
  const wid=new Set(B.wires.map(w=>w.id));we.forEach((o,id)=>{if(!wid.has(id)){o.g.remove();o.gl.remove();o.e.remove();we.delete(id)}});
  L.forEach(l=>{const w=B.wires.find(x=>x.id===l.id);let o=we.get(l.id);if(!o){const g=el("g","wi",LY.wire);g.dataset.w=l.id;o={g,gl:el("path","gl",LY.glow),e:el("g","we",LY.end),h:[],off:0};["o","c","s","f"].forEach(c=>o[c]=el("path",c,g));we.set(l.id,o)}
   LY.wire.appendChild(o.g);const low=V.isLow(w);o.g.setAttribute("class","wi "+(low?"lo ":V.isCtl(w)?"hi ctl ":"hi ")+"c-"+w.c+(we._sel===w.id?" sel":""));o.gl.setAttribute("class","gl "+(low?"lo":"hi"));o.low=low;o.w=w;
   let pts=V.res.get(l.id);o.pts=pts;if(w.off){const r=w.off==="a"?pts:[...pts].reverse(),c=cutStart(r,26);o.free=c[0];pts=w.off==="a"?c:c.reverse()}else o.free=null;o.show=pts;
   o.h.forEach(h=>h.remove());o.h=(J.over.get(l.id)||[]).map(q=>{const h=el("path","h");h.setAttribute("d",q.flat?`M${q.x-7} ${q.y}h14`:`M${q.x} ${q.y-7}v14`);o.g.insertBefore(h,o.g.firstChild);return h});
   const d=BK.round(pts,7);["o","c","s","f"].forEach(c=>set(o[c],"d",d));set(o.gl,"d",d);o.e.innerHTML=ends(w,l,o)});
  shOld=true;V.setPaper(V.paper);V.paint(true)};
 /* the two ends of a wire: under a screw, in a push-on connector, in a wire nut, or hanging loose */
 const ends=(w,l,o)=>{const B=V.B;return [["a",l.a],["b",l.b]].map(([k,q])=>{const e=w[k],p=B.byId(e.p),a=q.d*90;
   if(w.off===k){const f=o.free,n=o.show[k==="a"?1:o.show.length-2]||f,an=Math.atan2(f.y-n.y,f.x-n.x)/RAD;return `<g transform="translate(${f1(f.x)} ${f1(f.y)}) rotate(${f1(an)})"><path d="M0 0H10M0 0L9.5 -2.6M0 0L9.5 2.6" stroke="#e09a62" stroke-width="1.5" stroke-linecap="round"/><path d="M0 0H10" stroke="#8a4a20" stroke-width=".6"/></g>`}
   const f=fastOf(p,e.t),W=o.low?4.4:6.4;
   return f==="s"?`<g transform="translate(${q.x} ${q.y}) rotate(${a})"><rect x="-6" y="${-W*.42}" width="9" height="${W*.84}" rx="1" fill="url(#r_cuH)" stroke="#4e200c" stroke-width=".5"/></g>`
    :f==="t"?`<g transform="translate(${q.x} ${q.y}) rotate(${a})"><path d="M-9 -5H5Q9 -4.6 12 -3V3Q9 4.6 5 5H-9Q-11 5 -11 3V-3Q-11 -5 -9 -5Z" fill="${o.low?"#c94a5e":"#3f78c8"}" fill-opacity=".88" stroke="${o.low?"#6d1524":"#173f86"}" stroke-width=".8"/><path d="M-8 -3H4" stroke="#fff" stroke-opacity=".5" stroke-width="1.3" stroke-linecap="round"/></g>`
    :f==="n"?`<g transform="translate(${q.x} ${q.y}) rotate(${a-90})"><path d="M-6 6L-4 -7Q0 -10 4 -7L6 6Q0 9 -6 6Z" fill="url(#r_yelV)" stroke="#6a4a00" stroke-width=".8"/><path d="M-2.8 -5v11M0 -6v12M2.8 -5v11" stroke="#8f6a06" stroke-width=".8"/></g>`:""}).join("")};
 /* how live a point is: volts to its own circuit's return for 24 V, volts to ground for line voltage */
 let cRef=[];const refs=()=>{cRef=V.B.parts.flatMap(p=>{const t=p.type==="xfmr"||p.type==="xfmr1"?"C":p.type==="aqua"?"_c":null;return t?[tkey(p.id,t)]:[]})};
 V.liveAt=(key,low)=>{const B=V.B;return low&&cRef.length?Math.max(...cRef.map(r=>B.between(key,r))):B.between(key,null)};
 V.paint=force=>{const B=V.B;if(!B)return;const e=B.env||{},v={hid:V.hid,room:e.room,zones:e.zones,min:e.min,fire:e.flame||e.fire,blink:(performance.now()/420|0)%4===0};svg.classList.toggle("edit",!!V.edit);
  B.parts.forEach(p=>{const o=pe.get(p.id);if(!o)return;const s=WA[p.type](p,v);if(s!==o.s){o.s=s;o.bd.innerHTML=s}
   const r=WROT[p.type]?WROT[p.type](p):null,rk=r?r.map(q=>q[3]).join("|"):"";if(rk!==o.r){o.r=rk;o.rt.innerHTML=r?r.map(q=>`<g transform="translate(${q[0]} ${q[1]}) scale(1 ${q[2]})"><g>${q[3]}</g></g>`).join(""):""}o.sp=r?r.map(q=>q[4]):[];const over=WOV[p.type]?WOV[p.type](p,v):null;if(over!==o.q){o.q=over;o.ov.innerHTML=over||""}o.g.classList.toggle("sel",V.sel===p.id)});
  refs();const show=V.live&&!V.hid;B.wires.forEach(w=>{const o=we.get(w.id);if(!o)return;o.g.classList.toggle("sel",V.sel===w.id);const lit=V.lit&&V.lit.has(w.id);o.gl.classList.toggle("lit",!!lit);let on=false,i=0;
   if(show){const k=w.off==="a"?"~"+w.id:tkey(w.a.p,w.a.t),k2=w.off==="b"?"~"+w.id:tkey(w.b.p,w.b.t);on=Math.max(V.liveAt(k,o.low),w.open?V.liveAt(k2,o.low):0)>(o.low?8:40);i=B.amps(w)}
   o.gl.classList.toggle("on",on);const fl=i>(o.low?.012:.05);o.v=fl?14+Math.min(46,(o.low?26:9)*Math.sqrt(i)):0;o.g.classList.toggle("fl",fl)});
  if(V.paper<1){if(SH.old(V.B))SH.build(V);else SH.paint(V)}marks()};
 const marks=()=>{const B=V.B;let s="";if(V.edit){const L=B.wired(),f=V.from,fk=f&&f.key;
   B.parts.forEach(p=>termsOf(p).forEach(q=>{if(q[4]==="p"||V.only&&!V.only(p,q[0]))return;const k=tkey(p.id,q[0]),on=L.has(k),me=fk===k;s+=`<g transform="translate(${p.x+q[1]} ${p.y+q[2]})" class="pt${on?" on":""}${me?" me":""}${f&&!me?" fit":""}"><circle class="r" r="${me?11:8}"/><circle class="d" r="${me?4.5:3}"/></g>`}))}
  if(LY.term._s!==s){LY.term._s=s;LY.term.innerHTML=s}
  let m="";if(V.ghost&&V.from){const a=V.at(V.from.key);m+=`<path class="gh" d="M${a.x} ${a.y}L${V.ghost.x} ${V.ghost.y}"/>`}
  V.marks.forEach(k=>{const p=k.p&&B.byId(k.p);if(p&&k.t){const q=B.pos(p,k.t);m+=`<circle class="mk ${k.c||""}" cx="${q.x}" cy="${q.y}" r="15"/>`}else if(p){const t=T[p.type];m+=`<rect class="mk ${k.c||""}" x="${p.x-7}" y="${p.y-7}" width="${t.w+14}" height="${t.h+14}" rx="9"/>`}else if(k.w&&V.res.get(k.w))m+=`<path class="mkl ${k.c||""}" d="${BK.round(V.res.get(k.w),7)}"/>`});
  if(LY.mark._s!==m){LY.mark._s=m;LY.mark.innerHTML=m}
  let n="";const pr=V.probes;const dim=(f,s)=>f&&s?`<g opacity=".3">${s}</g>`:s;/* the meter has two leads and a clamp: what isn't measuring right now is faint */n+=dim(V.mt==="cl",["a","b"].map(k=>pr[k]?probe(k,pr[k]):"").join(""))+dim(V.mt==="ld",V.clamp?jaw(V.clamp):"");if(LY.probe._s!==n){LY.probe._s=n;LY.probe.innerHTML=n}};
 /* where a point is: "p3:T1", or "~w7" for the loose end of a wire. d: the way out of there */
 V.at=key=>{const B=V.B;if(key[0]==="~"){const o=we.get(key.slice(1));if(!o||!o.free)return null;const w=o.w,n=o.show[w.off==="a"?1:o.show.length-2]||o.free,f=o.free,l=Math.hypot(f.x-n.x,f.y-n.y)||1;return {x:f.x+(f.x-n.x)/l*8,y:f.y+(f.y-n.y)/l*8,d:1}}
  const [id,t]=key.split(":"),p=B.byId(id);if(!p)return null;const q=termsOf(p).find(r=>r[0]===t);if(!q)return null;return {x:p.x+q[1],y:p.y+q[2],d:q[4]==="p"?3:tdir(p,q)}};
 const probe=(k,key)=>{const up=V.lift&&V.lift.k===k,q=up?{x:V.lift.x,y:V.lift.y,d:V.lift.d}:V.at(key);stick[k]=null;if(!q)return "";const red=k==="b",vb=V.view||{x:0,y:0,w:1000,h:700};/* the handle leans away from the part and stays inside the picture */
  let a=q.d*90+(red?34:-34);if(q.d===0)a=red?62:20;if(q.d===2)a=red?118:160;if(q.d===3)a=red?-52:-128;if(q.d===1)a=red?56:124;const end=(b,l)=>({x:q.x+l*Math.cos(b*RAD),y:q.y+l*Math.sin(b*RAD)});let e=end(a,74);if(e.y<vb.y+4||e.y>vb.y+vb.h-4)a=-a;e=end(a,74);if(e.x<vb.x+4||e.x>vb.x+vb.w-4)a=180-a;e=end(a,74);stick[k]=[q,end(a,18),e,q.d];
  const c=red?["#c9281b","#7c140b","#f0776a"]:["#23282b","var(--lead,#000)","#7d868c"],by=vb.y+vb.h+6,bx=vb.x+vb.w/2+(red?26:-26),c1=end(a,140);
  return `<g class="pb"><path d="M${f1(e.x)} ${f1(e.y)}C${f1(c1.x)} ${f1(c1.y)} ${f1((bx+e.x)/2)} ${f1(by-40)} ${f1(bx)} ${f1(by)}" fill="none" stroke="${red?c[0]:"var(--leadW,#23282b)"}" stroke-width="4" stroke-opacity=".42" stroke-linecap="round"/><g transform="translate(${f1(q.x)} ${f1(q.y)}) rotate(${f1(a)})"><path d="M0 0L6 -1.5H16V1.5H6Z" fill="#e8ecee" stroke="#4d555a" stroke-width=".7"/><rect x="15" y="-4.6" width="5" height="9.2" rx="1.6" fill="${c[0]}" stroke="${c[1]}" stroke-width=".8"/><path d="M20 -4.4H60Q72 -4 76 -2V2Q72 4 60 4.4H20Z" fill="${c[0]}" stroke="${c[1]}" stroke-width=".9"/><path d="M23 -2.2H60" stroke="${c[2]}" stroke-width="1.6" stroke-linecap="round"/></g><circle cx="${f1(q.x)}" cy="${f1(q.y)}" r="2" fill="#fff" stroke="${c[1]}" stroke-width=".8"/></g>`};
 /* the lead under a point: its colored handle, or its tip */
 const stick={};V.leadAt=(x,y,tol)=>["b","a"].find(k=>stick[k]&&V.probes[k]&&(BK.near([stick[k][1],stick[k][2]],x,y).d<Math.max(7,tol)||Math.hypot(stick[k][0].x-x,stick[k][0].y-y)<tol))||null;
 V.tip=k=>({x:stick[k][0].x,y:stick[k][0].y,d:stick[k][3]});
 /* the jaw of the clamp around one wire */
 const jaw=k=>{const o=we.get(k.w);if(!o)return "";const n=BK.near(o.show,k.x,k.y),x=n.x,y=n.y;let flat=true;for(let i=1;i<o.show.length;i++){const a=o.show[i-1],b=o.show[i];if(Math.abs(BK.near([a,b],k.x,k.y).d-n.d)<.01){flat=Math.abs(a.y-b.y)<1;break}}
  return `<g class="pb" transform="translate(${f1(x)} ${f1(y)}) rotate(${flat?0:-90})">${CLAMP_S}</g>`};
 V.spin=dt=>{if(V.calm)return;pe.forEach(o=>{(o.sp||[]).forEach((s,i)=>{if(!s)return;const g=o.rt.children[i];if(!g)return;o.a[i]=((o.a[i]||0)+s*360*dt*.62)%360;g.firstChild.setAttribute("transform",`rotate(${o.a[i].toFixed(1)})`)})});we.forEach(o=>{if(o.v){o.off=(o.off-o.v*dt)%960;o.f.setAttribute("stroke-dashoffset",o.off.toFixed(1))}})};

 V.box=(m=20)=>{const B=V.B;let a=1e9,b=1e9,c=-1e9,d=-1e9;const add=r=>{a=Math.min(a,r.x);b=Math.min(b,r.y);c=Math.max(c,r.x+r.w);d=Math.max(d,r.y+r.h)};B.parts.forEach(p=>{const t=T[p.type];add({x:p.x,y:p.y,w:t.w,h:t.h});const n=nameBox(p);if(n)add(n)});(B.zones||[]).forEach(z=>add({x:z.x,y:z.y,w:z.w,h:z.h}));V.res.forEach(pts=>pts.forEach(p=>add({x:p.x-4,y:p.y-4,w:8,h:8})));if(a>c)return {x:0,y:0,w:800,h:500};return {x:a-m,y:b-m,w:c-a+2*m,h:d-b+2*m}};
 V.setView=b=>{V.view=b;[bg,dots].forEach(e=>{set(e,"x",b.x-400);set(e,"y",b.y-400);set(e,"width",b.w+800);set(e,"height",b.h+800)});if(V.paper<1)SH.clip(b,V.paper);if(V.B)marks()};
 V.hit=(x,y,tol,o={})=>{const B=V.B;if(o.terms){const on=B.parts.some(p=>x>=p.x+4&&x<=p.x+T[p.type].w-4&&y>=p.y+4&&y<=p.y+T[p.type].h-4);let best=null,bd=tol*(on?1:1.5);
   B.parts.forEach(p=>termsOf(p).forEach(q=>{if(o.free&&q[4]==="p"||V.only&&o.free&&!V.only(p,q[0]))return;const d=Math.hypot(p.x+q[1]-x,p.y+q[2]-y);if(d<bd){bd=d;best={k:"term",p,t:q[0],key:tkey(p.id,q[0])}}}));
   if(!o.free)we.forEach((q,id)=>{if(!q.free)return;const a=V.at("~"+id),d=Math.hypot(a.x-x,a.y-y);if(d<bd){bd=d;best={k:"loose",w:q.w,key:"~"+id}}});if(best)return best}
  let hit=null;for(let i=B.parts.length-1;i>=0;i--){const p=B.parts[i],t=T[p.type];if(x>=p.x-1&&x<=p.x+t.w+1&&y>=p.y-1&&y<=p.y+t.h+1){hit={k:"part",p};break}}
  if(hit&&!o.wires)return hit;let bl=null,ld=tol*(o.wires?1.4:1);we.forEach((q,id)=>{const n=BK.near(q.show,x,y),d=n.d-2;if(d<ld){ld=d;bl={k:"wire",w:q.w,at:n}}});if(bl)return bl;if(hit)return hit;
  let nd=tol;B.parts.forEach(p=>{const t=T[p.type],d=Math.hypot(Math.max(p.x-x,0,x-p.x-t.w),Math.max(p.y-y,0,y-p.y-t.h));if(d<nd){nd=d;hit={k:"part",p}}});if(hit)return hit;
  B.parts.forEach(p=>{const n=nameBox(p);if(n&&!hit&&x>=n.x&&x<=n.x+n.w&&y>=n.y&&y<=n.y+n.h)hit={k:"part",p}});return hit};
 /* where a clamp goes that is put around this wire by itself */
 V.mid=id=>BK.mid(we.get(id).show);
 V.partEl=id=>(pe.get(id)||{}).g;V.wireEl=id=>(we.get(id)||{}).g;
 return V}
