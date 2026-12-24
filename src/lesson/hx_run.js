/* ============ Heat exchanger lessons: the trainer's rigs, running inside a lesson ============
 Uses lesson/run.js, hx_core.js and the rigs a lesson needs (hx_pipe.js, ...), with lesson/hx_pre.js in front of them.
 Every rig becomes a machine for HL: HL.M[rig] runs its model, HR.scene shows its drawing, HR.tap passes a press on to the rig (thermometers, tool dots, valve handles), and the rig's own checks prove a service call. So a lesson can't disagree with the trainer. */
/* first in the page: the same patterns inside a hidden drawing would win otherwise, and then nothing is filled */
document.body.insertAdjacentHTML("afterbegin",`<svg width="0" height="0" style="position:absolute;width:0;height:0" aria-hidden="true" focusable="false">${HXA.defs()}</svg>`);HXA.defs=()=>"";
HL.MV=[];
const HR={R:{},w:new WeakMap(),live:{},SPD:[["Pause",0],["Real time",1],["10x",10]],SLOW:[["Pause",0],["Real time",1],["60x",60]],
 of(m){const s=HR.w.get(m.S);s.F=m.F;s.V=m.V;return s},
 /* time passes until everything has settled */
 settle(m,sec){const s=HR.of(m);for(let t=0;t<sec;t++)s.step(1);return m},
 /* a rig with these settings V, faults F and state s that has run for a while (run: seconds). The rest of o lands on the machine */
 m(rig,o={}){const {V,F={},s,run=60,...r}=o,m=HL.new(rig,{V,s});Object.assign(m,r);const q=HR.of(m);Object.keys(F).forEach(k=>{if(F[k])setFault(q,k,true)});return HR.settle(m,run)},
 /* sliders as the rig has them. o: {key: [label, min, max, step]} where a lesson wants its own */
 sl:(rig,keys,o={})=>keys.map(k=>{const s=HR.R[rig].SIM.sliders.find(x=>x.k===k),[l=s.l,a=s.min,b=s.max,st=s.step]=o[k]||[];return [k,l,a,b,st,v=>(st<1?(+v).toFixed(1):v)+s.u]})};
/* SIM with the functions that draw it, and the box of its graph */
HR.add=(SIM,svg,look,B)=>{HR.R[SIM.id]={SIM,svg,look,B};HL.DEF[SIM.id]={...SIM.vsw,...Object.fromEntries(SIM.sliders.map(s=>[s.k,s.v]))};
 HL.M[SIM.id]={look:()=>({}),step(S,F,V,dt){const s=HR.w.get(S);if(S.dead)return;s.F=F;s.V=V;s.step(dt)},
  init(V){const s=Object.create(SIM);s.faults=SIM.faults;s.F={};s.V=V;s.S=null;s.S=s.init();HR.w.set(s.S,s);return s.S}}};
if(typeof XPIPE!=="undefined")HR.add(XPIPE,HXA.pipeSvg,HXA.pipeLook,HXA.pipeB);
if(typeof XGASK!=="undefined")HR.add(XGASK,HXA.gaskSvg,HXA.gaskLook,HXA.gaskB);
if(typeof XBRAZ!=="undefined")HR.add(XBRAZ,HXA.brazSvg,HXA.brazLook,HXA.brazB);
if(typeof XSHEL!=="undefined")HR.add(XSHEL,HXA.shelSvg,HXA.shelLook,HXA.shelB);
if(typeof XSTM!=="undefined")HR.add(XSTM,HXA.stmSvg,HXA.stmLook,HXA.stmB);
if(typeof XCOIL!=="undefined")HR.add(XCOIL,HXA.coilSvg,HXA.coilLook,HXA.coilB);
if(typeof XHRV!=="undefined")HR.add(XHRV,HXA.hrvSvg,HXA.hrvLook,HXA.hrvB);
if(typeof XAHR!=="undefined")HR.add(XAHR,HXA.ahrSvg,HXA.ahrLook,HXA.ahrB);
/* ---------- the rig as a scene ----------
 cam: the part of the 800 x 372 picture a one-column screen shows, [x,y,w,h]; camW: the same for wide ones. graph:false leaves the temperatures out, graphN:false only on one-column screens. All of them can also come with the drawing settings (at) */
HR.PH=372;HR.GB={x:74,y:34,w:304,h:112,ax:42};
HR.on=(p,m,n)=>{const s=HR.of(m),old=HR.live[p];s.p=p;s.nar=n;if(old&&old!==s&&old.id===s.id){if(old.S._a&&!s.S._a)s.S._a=old.S._a;if(old.S.px!=null&&!s.S.pxd){s.S.px=old.S.px;s.S.pxd=1}}HR.live[p]=s;return s};
HR.scene=(o={})=>{const g=(k,q)=>q&&q[k]!==undefined?q[k]:o[k],W=n=>n?452:800,cam=(n,q)=>g(n?"cam":"camW",q)||[0,0,800,HR.PH],H=(n,q)=>{const c=cam(n,q);return Math.round(W(n)*c[3]/c[2])},gr=(n,q)=>g("graph",q)!==false&&!(n&&g("graphN",q)===false);
 return {vb:(n,q)=>`0 0 ${W(n)} ${H(n,q)+(gr(n,q)?n?200:188:0)}`,
  draw(p,m,L,n,q){const s=HR.on(p,m,n),R=HR.R[m.kind],c=cam(n,q),y=H(n,q),f=HXG.frame;let a,t;HXG.frame=(k,B,x)=>{t=x;return ""};try{a=R.svg(p,R.look(s.S,s.F,s.V,{seen:s.seen(),sim:s}))}finally{HXG.frame=f}a=HR.keys(a);
   return `<g data-rig="${p}"><svg x="0" y="0" width="${W(n)}" height="${y}" viewBox="${c.join(" ")}">${c[2]<800?HL.crop(a,c):a}</svg>${gr(n,q)?`<g transform="translate(0 ${y})">${n?HR.gframe(p,(t||{}).t):`<g transform="translate(0 ${38-R.B.y})">${HXG.frame(HA.pen(p,{}),R.B,t||{})}</g>`}</g>`:""}</g>`},
  set(p,m,n){HR.on(p,m,n).draw(0);document.querySelectorAll(`[data-rig="${p}"] [data-go]`).forEach(e=>{if(e.dataset.p!==e.dataset.go)e.dataset.p=e.dataset.go})},
  frame(p,m,n,q,dt){HR.on(p,m,n).draw(HL.calm?0:dt)}}};
/* a part that does something when it is pressed goes by what it does */
HR.keys=a=>a.replace(/data-p="\w+" data-go="([^"]+)"/g,'data-p="$1"');
/* ---------- the graph on a one-column screen ---------- */
HR.gframe=(p,t)=>{const B=HR.GB;return `<g pointer-events="none"><rect x="4" y="4" width="444" height="192" rx="8" style="fill:var(--paper);stroke:var(--panel-edge)"/><text x="14" y="22" style="font:600 14px var(--display),sans-serif;letter-spacing:.04em;text-transform:uppercase;fill:var(--ink)">${t||"Temperatures along the exchanger"}</text></g><g id="${p}gr" pointer-events="none"></g><rect class="hxDrag" data-x0="${B.x}" data-w="${B.w}" x="${B.x-12}" y="${B.y-6}" width="${B.w+24}" height="${B.h+12}" fill="transparent" style="cursor:ew-resize;touch-action:pan-y"/>`};
HR.gdraw=g=>{const B=HR.GB,t=(y,s)=>`<text x="226" y="${y}" style="font:500 13px var(--body),sans-serif;text-anchor:middle;fill:var(--muted)">${s}</text>`,empty=!g.L.length&&!(g.pts||[]).length&&!(g.also||[]).length;
 if(empty){const w=(g.note||"").split(" "),k=Math.ceil(w.length/2);return w.length>6?t(88,w.slice(0,k).join(" "))+t(106,w.slice(k).join(" ")):t(96,g.note||"")}
 return HXG.draw({...g,note:"",rd:g.rd&&{...g.rd,t:[]}},B)+t(B.y+B.h+39,g.rd&&g.f!=null?g.rd.t.map(x=>x.trim().replace(/\s+/g," ")).join(", ").replace(/, Btu/," Btu"):g.note||"")};
HXT.graph=(s,B)=>{const e=document.getElementById(s.p+"gr");if(!e)return;const h=s.nar?HR.gdraw(s.graph()):HXG.draw(s.graph(),B);if(e.__h!==h){e.__h=h;e.innerHTML=h}};
/* the marker on a graph belongs to the rig in the same drawing */
document.addEventListener("pointerdown",e=>{const t=e.target.closest&&e.target.closest(".hxDrag"),r=t&&t.closest("[data-rig]");if(r)cur=HR.live[r.dataset.rig]||cur},true);
/* ---------- panels ---------- */
HR.tap=(k,m)=>{const s=HR.of(m);if(s.parts[k]){m.pick=m.pick===k?null:k;return}m.pick=null;m.said="";s.heard=t=>{m.said=t};s.go(k);s.heard=null};
HR.part=(m,call)=>{const q=HR.of(m).parts[m.pick];return `<b>${q.n}.</b> ${q.w}${q.y?" "+q.y:""}${q.f&&!call?`<br><b>When it goes wrong:</b> ${q.f}`:""}`};
/* See it on a rig. o as for HL.panel, and: rig, start(settings) gives the machine, sliders named after settings of the rig, faults [[key, label]], cams [[key, button, camera], ...] for one-column screens, mute [presses whose report isn't worth a line] */
HR.see=o=>{const cams=o.cams||[],cam=m=>(cams.find(c=>c[0]===m.vw)||cams[0]||[])[2];
 return HL.panel({kind:o.rig,p:"hs_",speeds:HR.SPD,tap:(k,m)=>{HR.tap(k,m);if((o.mute||[]).includes(k))m.said=""},scene:HR.scene(o),...o,at:m=>({...(cam(m)?{cam:cam(m)}:{}),...(o.at?o.at(m):{})}),key:m=>(m.vw||"")+"|"+(o.key?o.key(m):""),
  init:st=>{const m=o.start?o.start(st):HR.m(o.rig,{...o.m,...st,V:{...(o.m||{}).V,...st.V},s:{...(o.m||{}).s,...st.s}});if(m.spd==null)m.spd=1;(o.sliders||[]).forEach(([k])=>{if(m[k]==null)m[k]=m.V[k]});if(o.ready)o.ready(m,st);return m},
  set:(k,m)=>{m.V[k]=+m[k];if(o.set)o.set(k,m)},reads:o.reads||(m=>HR.of(m).reads(m.S)),
  note:m=>m.pick?HR.part(m):m.said?`${m.said} ${o.note(m)}`:o.note(m),
  groups:m=>[...(HL.nar()&&cams.length>1?[["Look at",cams.map(([k,l],i)=>["vw_"+k,l,{on:m.vw?m.vw===k:i===0}])]]:[]),...(o.groups?o.groups(m):[]),...(o.faults?[["Break something",o.faults.map(([k,l])=>["f_"+k,l,{on:!!m.F[k]}])]]:[])],
  act:(k,m)=>{m.pick=null;m.said="";if(k.startsWith("f_")){const f=k.slice(2);setFault(HR.of(m),f,!m.F[f])}else if(k.startsWith("vw_"))m.vw=k.slice(3);else if(k.startsWith("go_"))HR.tap(k.slice(3),m);else if(o.act)o.act(k,m)}})};
/* how the site's own test does the tests a learner does on a drawing */
HR.MEAS={xpipe:{hb:["dl:hi","dl:ho","dl:ci","dl:co","dl:qh","dl:qc"]},
 xgask:{hb:["dl:hi","dl:ho","dl:ci","dl:co","fl:h","fl:c"],ap:["dl:ho","dl:ci"],cl:["dl:ho","th:ho"],dxc:["pt:c2","pt:c3"],dxh:["pt:h2","pt:h3"],dsc:["pt:c1","pt:c2"],dsh:["pt:h1","pt:h2"],puc:["pt:c0","pt:c1"],puh:["pt:h0","pt:h1"],vt:["vt:0"]}};
/* a service call on a rig. o as for HL.call, and: rig, f (the fault), v (settings), use [ids of the rig's checks to offer], own [ids of tests done on the drawing that are worth a hint], cams as in HR.see. The rig hides what the learner hasn't found out yet */
HR.call=o=>{const R=HR.R[o.rig],C=Object.fromEntries(R.SIM.checks.map(c=>[c[0],c])),cams=o.cams||[],cam=m=>(cams.find(c=>c[0]===m.vw)||cams[0]||[])[2],prove=o.prove||R.SIM.prove[o.f],say=x=>m=>{const r=x[2](m.S,m.F,m.V,HR.of(m));return Array.isArray(r)?r[0]:r},
  hint=l=>l.split(":")[0];
 return HL.call({kind:o.rig,rec:false,speeds:HR.SPD,tap:HR.tap,part:m=>m.pick?HR.part(m,true):m.said,scene:HR.scene({graphN:false,...o}),ans:o.f,...o,prove,meas:Object.fromEntries(prove.flat().filter(k=>C[k]&&C[k][3]===2).map(k=>[k,HR.MEAS[o.rig][k].map(x=>"tap:"+x)])),
  at:m=>cam(m)?{cam:cam(m)}:{},key:m=>m.vw||"",m:{V:o.v},see:m=>HR.of(m).reads(m.S),
  checks:o.use.map(k=>({k,l:C[k][1],say:say(C[k])})),
  ready:m=>{const s=HR.of(m);s.call={get did(){return m.did||{}},done:false};s.mystery=[o.f];setFault(s,o.f,true);HR.settle(m,o.run||120);s.tested=(id,t)=>{if(m.tell&&C[id])m.tell(id,hint(C[id][1]),t+".")};if(o.ready)o.ready(m)},
  side:(m,n)=>(n&&cams.length>1?`<div class="group"><h3>Look at</h3><div class="btns">${cams.map(([k,l],i)=>`<button type="button" class="btn" data-run="vw_${k}" aria-pressed="${m.vw?m.vw===k:i===0}">${l}</button>`).join("")}</div></div>`:"")+(o.own?`<p class="chkO">Tests you do yourself on the drawing:</p><ul class="chkD">${o.own.map(k=>`<li class="${m.did[k]?"ok":""}">${C[k][1]}</li>`).join("")}</ul>`:""),
  ctl:m=>o.ctl?o.ctl(m):[],
  act:(k,m)=>{if(k.startsWith("vw_"))m.vw=k.slice(3);else if(o.act)o.act(k,m)}})};
/* the repair is done: the rig shows everything again, and runs on until it has settled. What was found before it stays as it was found */
HR.mend=(m,sec=300)=>{const s=HR.of(m),f=(s.mystery||[])[0];s.mystery=null;s.tested=null;s.call.done=true;if(f)setFault(s,f,false);HR.settle(m,sec)};
/* ---------- small things for the pictures ---------- */
/* a strip of displays: [[name, value, bad, small print], ...], W wide */
HR.chips=(l,y,W=452,h=54)=>{const c=(W-4)/l.length;return `<rect y="${y}" width="${W}" height="${h}" fill="#59646b"/>`+l.map(([a,v,bad,w],i)=>`<rect x="${(3+i*c).toFixed(1)}" y="${y+4}" width="${(c-2).toFixed(1)}" height="${h-8}" rx="5" fill="${bad?"#ffd2c8":"#dfe7d2"}" stroke="${bad?"#b3261a":"#39434a"}" stroke-width="${bad?2:1}"/><text class="lsFix" x="${(3+i*c+c/2-1).toFixed(1)}" y="${y+19}" style="font:600 12.500px var(--display),sans-serif;letter-spacing:.03em;text-anchor:middle;fill:#24331f">${a}</text><text class="lsFix" x="${(3+i*c+c/2-1).toFixed(1)}" y="${y+40}" style="font:600 17px var(--mono),monospace;text-anchor:middle;fill:${bad?"#a3150c":"#14210f"}">${v}${w?`<tspan style="font-size:12px"> ${w}</tspan>`:""}</text>`).join("")};
/* a slider that follows a finger on the drawing: a rectangle with class hrPull, data-k (the slider's key), data-x0, data-w (drawing units), data-a, data-b (its values at both ends) */
{let on=null;const mv=e=>{if(!on)return;const m=on.svg.getScreenCTM(),i=document.getElementById("lc_"+on.k);if(!m||!i)return;const f=Math.max(0,Math.min(1,((e.clientX-m.e)/m.a-on.x0)/on.w));i.value=on.a+(on.b-on.a)*f;i.dispatchEvent(new Event("input",{bubbles:true}))};
 document.addEventListener("pointerdown",e=>{const t=e.target.closest&&e.target.closest(".hrPull");if(!t)return;const d=t.dataset;on={svg:t.closest("#lsSvg")||t.ownerSVGElement,k:d.k,x0:+d.x0,w:+d.w,a:+d.a,b:+d.b};mv(e)});document.addEventListener("pointermove",mv);["pointerup","pointercancel"].forEach(n=>document.addEventListener(n,()=>{on=null}))}
HR.pull=(k,x0,w,a,b,y,h)=>`<rect class="hrPull" data-k="${k}" data-x0="${x0}" data-w="${w}" data-a="${a}" data-b="${b}" x="${x0-14}" y="${y}" width="${w+28}" height="${h}" fill="transparent" style="cursor:ew-resize;touch-action:pan-y"/>`;
/* ---------- the bench's exchanger alone, cut open from end to end ----------
 452 wide, 170 high, for a machine of the rig xpipe. The graph under it has the same left and right end, so a place on the pipe is a place on the graph */
HR.PX={x:76,w:300,n:25};
HR.tube=(p,m,o={})=>{const {x:X,w:W,n:N}=HR.PX,q=W/N,k=HA.pen(p,{}),A=HXA,E=X+W,seg=(id,y,h)=>Array.from({length:N},(_,i)=>`<rect id="${p}${id}${i}" x="${(X+i*q).toFixed(1)}" y="${y}" width="${q+.6}" height="${h}"/>`).join(""),br='stroke="#5e400e" stroke-width=".8"',
  noz=(x,id)=>`<g fill="none"><path d="M${x} -4V76" stroke="#14181b" stroke-width="19"/><path d="M${x} -4V76" stroke="url(#rfXironv)" stroke-width="16.500"/><path d="M${x-.01} -4L${x} 76" stroke="#87949a" stroke-width="16"/><path id="${p}n${id}" d="M${x} -4V84" stroke-width="10"/></g><rect x="${x-13}" y="64" width="26" height="8" rx="1.500" fill="url(#zBrassH)" ${br}/>`+A.run(`id="${p}fn${id}"`,`M${x} -4V86`);
 return `<rect width="452" height="176" fill="url(#rfXwall)"/>`
  +A.cu(`M-4 112H${X}`,`id="${p}hin"`,17)+A.run(`id="${p}fi0"`,`M-4 112H${X}`)+A.cu(`M${E} 112H456`,`id="${p}hout"`,17)+A.run(`id="${p}fo0"`,`M${E} 112H456`)+noz(X+26,"L")+noz(E-26,"R")
  +`<rect x="${X}" y="74" width="${W}" height="76" fill="#55626a" stroke="#14181b" stroke-width="1.400"/><rect x="${X}" y="74" width="${W}" height="8" fill="url(#rfXhat)"/><rect x="${X}" y="142" width="${W}" height="8" fill="url(#rfXhat)"/>${seg("c",82,60)}<path d="M${X+16.500} 74h19M${E-35.500} 74h19" stroke="#59646b" stroke-width="9"/><path id="${p}nmL" d="M${X+26} 70V84" stroke-width="10"/><path id="${p}nmR" d="M${E-26} 70V84" stroke-width="10"/>
  <rect x="${X-2}" y="95" width="${W+4}" height="34" fill="url(#zCuH)" stroke="#4e2410"/>${seg("h",100,24)}
  <g pointer-events="none" stroke="#ffd34d" stroke-width="2.200" fill="none" stroke-linecap="round">${[...Array(6)].map((_,i)=>{const x=X+25+50*i;return `<g id="${p}w${i}"><path d="M${x} 98q-3 -3 0 -6t0 -5m-3.500 3l3.500 -4l3.500 4"/><path d="M${x} 126q-3 3 0 6t0 5m-3.500 -3l3.500 4l3.500 -4"/></g>`}).join("")}</g>`
  +A.run(`id="${p}fi"`,`M${X} 112H${E}`,2.6)+A.run(`id="${p}fct"`,`M${X+34} 88.500H${E-34}`)+A.run(`id="${p}fcb"`,`M${X+12} 135.500H${E-12}`)
  +[X,E].map(x=>`<rect x="${x-6}" y="70" width="12" height="84" rx="3" fill="url(#rfXironv)" stroke="#14181b"/><rect x="${x-9}" y="100" width="18" height="24" rx="3" fill="url(#zBrassH)" ${br}/>`).join("")
  +A.th(k,"tA",34,106,42,1,"thermo")+A.th(k,"tB",418,106,42,1,"thermo")+A.th(k,"tC",X+78,74,28,1,"thermo")+A.th(k,"tD",E-78,74,28,1,"thermo")
  +HL.txt(34,40,"Hot in",{a:"middle",s:13,h:"#e4e7e6"})+HL.txt(418,40,"Hot out",{a:"middle",s:13,h:"#e4e7e6"})+HL.txt(X+40,17,"",{s:13,h:"#e4e7e6",id:`id="${p}lL"`})+HL.txt(E-40,17,"",{s:13,a:"end",h:"#e4e7e6",id:`id="${p}lR"`})
  +`<g id="${p}aL"><path d="M${X+26} 22l-6.500 -9h13z" fill="#ffd34d" stroke="#14181b" stroke-width=".8"/></g><g id="${p}aR"><path d="M${E-26} 22l-6.500 -9h13z" fill="#ffd34d" stroke="#14181b" stroke-width=".8"/></g>`
  +(o.mark===false?"":`<g id="${p}pr" pointer-events="none"><path d="M0 64V160" stroke="#111" stroke-width="1.600" stroke-dasharray="4 3"/><path d="M-7 160H7L0 169Z" fill="#111"/></g>`)};
HR.tubeSet=(p,m,o={})=>{const {S,V}=m,{x:X,w:W,n:N}=HR.PX,L={},r=S.o,cf=S.way==="cf",tc=T=>HXA.tc(T,o.sc||[40,180]),q=HR.qa[p]||(HR.qa[p]={h:0,c:0,t:0}),st=c=>({stroke:c}),To=tc(S.co),Ti=tc(V.Tc),fl=(f,v)=>({opacity:f>.05?.95:0,"stroke-dashoffset":v.toFixed(1)}),f=m.f??.5;
 for(let i=0;i<N;i++){const z=HXM.at(r,(i+.5)/N);L["h"+i]={fill:tc(z[0])};L["c"+i]={fill:tc(z[1])}}
 L.hin=st(tc(V.Th));L.hout=st(tc(S.ho));L.nL=L.nmL=st(cf?To:Ti);L.nR=L.nmR=st(cf?Ti:To);
 const d=[...Array(6)].map((_,i)=>{const z=HXM.at(r,(25+50*i)/W);return z[0]-z[1]}),mx=Math.max(20,...d.map(Math.abs));d.forEach((v,i)=>L["w"+i]={opacity:r.still?0:Math.max(.05,Math.min(1,Math.abs(v)/mx*.95)).toFixed(2)});
 const c=cf?1:-1;L.fi=fl(S.qh,-q.h);L.fi0=fl(S.qh,-q.h);L.fo0=fl(S.qh,-q.h);L.fct=L.fcb=fl(S.qc,c*q.c);L.fnL=fl(S.qc,c*q.c);L.fnR=fl(S.qc,-c*q.c);
 L.tA={$:V.Th.toFixed(1)};L.tB={$:S.ho.toFixed(1)};L.tC={$:(cf?S.co:V.Tc).toFixed(1)};L.tD={$:(cf?V.Tc:S.co).toFixed(1)};L.lL={$:cf?"Cold out":"Cold in"};L.lR={$:cf?"Cold in":"Cold out"};L.aL={transform:cf?`rotate(180 ${X+26} 17.500)`:""};L.aR={transform:cf?"":`rotate(180 ${X+W-26} 17.500)`};L.pr={transform:`translate(${(X+f*W).toFixed(1)} 0)`};
 ["tAok","tBok","tCok","tDok"].forEach(k=>L[k]={opacity:0});HA.set(p,L)};
HR.qa={};HR.tubeGo=(p,m,dt)=>{const q=HR.qa[p]||(HR.qa[p]={h:0,c:0}),t=HL.calm?0:Math.min(.1,dt||0);q.h+=t*(18+m.S.qh*22);q.c+=t*(18+m.S.qc*22);HR.tubeSet(p,m,q.o)};
/* that exchanger over its temperatures, with a marker that a slider f moves (px: one that a finger moves, as on the bench). gh: height of the graph; g(m): more for the graph; chips(m): a strip of displays below */
HR.tubeScene=(o={})=>{const B={x:HR.PX.x,y:214,w:HR.PX.w,h:o.gh||116},yc=B.y+B.h+30;
 return {vb:()=>`0 0 452 ${yc+(o.chips?56:0)}`,
  draw:(p,m,L,n)=>(o.px&&HR.on(p,m,n),`<g data-rig="${p}">`)+HR.tube(p,m,o)+`<rect y="176" width="452" height="${yc-176}" fill="var(--paper)"/>${HL.txt(12,197,o.t||"Temperatures along the pipe",{s:14,h:0,c:"var(--ink)"})}<g id="${p}g" pointer-events="none"></g><g id="${p}ch"></g>${o.mark===false?"":o.px?`<rect class="hxDrag" data-x0="${B.x}" data-w="${B.w}" x="${B.x-14}" y="60" width="${B.w+28}" height="${B.y+B.h-60}" fill="transparent" style="cursor:ew-resize;touch-action:pan-y"/>`:HR.pull("f",B.x,B.w,0,1,60,B.y+B.h-60)}</g>`,
  set(p,m,n){if(o.px){HR.on(p,m,n);m.f=m.S.px??.5}(HR.qa[p]||(HR.qa[p]={h:0,c:0})).o=o;HR.tubeSet(p,m,o);const r=m.S.o,f=m.f,z=f==null?null:HXM.at(r,f),L=m.V.L;
   HL.fill(p+"g",HXG.draw({L:HXG.lines(r),ends:[[0,m.V.Th,"h"],[1,r.ho,"h"],[0,HXM.at(r,0)[1],"c"],[1,HXM.at(r,1)[1],"c"]],also:o.also||[m.V.Th,m.V.Tc],xl:["0 ft",`${L} ft`],...(z&&o.mark!==false?{f,rd:{p:z,c:["h","c"],t:[]}}:{}),...(o.g?o.g(m):{})},{...B,ax:42}));if(o.chips)HL.fill(p+"ch",HR.chips(o.chips(m),yc))},
  frame(p,m,n,q,dt){const f=m.S.px??.5;if(o.px&&m.f!==f)this.set(p,m,n);HR.tubeGo(p,m,dt)}}};
/* one picture on a one-column screen, another on a wide one */
HR.either=(a,b)=>({vb:(n,q)=>(n?a:b).vb(n,q),draw:(p,m,L,n,q)=>(n?a:b).draw(p,m,L,n,q),set:(p,m,n,q)=>(n?a:b).set(p,m,n,q),frame:(p,m,n,q,dt)=>(n?a:b).frame(p,m,n,q,dt)});
/* a drawing that is only looked at, for a question: built, filled in and read back */
HR.still=(html,fill)=>{const d=document.createElementNS("http://www.w3.org/2000/svg","svg");d.setAttribute("style","position:absolute;width:0;height:0");document.body.append(d);d.innerHTML=html;fill();const h=d.innerHTML;d.remove();return h};
HR.n=v=>Math.round(v).toLocaleString("en-US");
