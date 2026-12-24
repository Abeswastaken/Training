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
/* more: H, GH heights of its picture and of its graph on wide screens; views: it has several drawings, and its own look() */
HR.add=(SIM,svg,look,B,more)=>{HR.R[SIM.id]={SIM,svg,look,B,goes:new Set(),...more};HL.DEF[SIM.id]={...SIM.vsw,...Object.fromEntries(SIM.sliders.map(s=>[s.k,s.v]))};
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
 cam: the part of the 800 x 372 picture a one-column screen shows, [x,y,w,h]; camW: the same for wide ones. graph:false leaves the temperatures out, graphN:false only on one-column screens. bare:true: without the tools and their dots, for a picture that is only looked at. All of them can also come with the drawing settings (at).
 over(p, m, narrow): something extra on the picture, in its own coordinates. mv(m, narrow): what moves in it, for HA.set. gr: {t: title, f(m, box, narrow)} a graph of the lesson's own in place of the rig's. chips(m, narrow): a strip of displays under the picture, as for HR.chips */
HR.PH=372;HR.GB={x:74,y:34,w:304,h:112,ax:42};
HR.on=(p,m,n)=>{const s=HR.of(m),old=HR.live[p];s.p=p;s.nar=n;if(old&&old!==s&&old.id===s.id){if(old.S._a&&!s.S._a)s.S._a=old.S._a;if(old.S.px!=null&&!s.S.pxd){s.S.px=old.S.px;s.S.pxd=1}}HR.live[p]=s;return s};
HR.scene=(o={})=>{const g=(k,q)=>q&&q[k]!==undefined?q[k]:o[k],W=n=>n?452:800,RG=HR.R[o.rig]||{},cam=(n,q)=>g(n?"cam":"camW",q)||[0,0,800,RG.H||HR.PH],H=(n,q)=>{const c=cam(n,q);return Math.round(W(n)*c[3]/c[2])},gr=(n,q)=>g("graph",q)!==false&&!(n&&g("graphN",q)===false);
 const ch=q=>g("chips",q)?54:0;return {vb:(n,q)=>`0 0 ${W(n)} ${H(n,q)+ch(q)+(gr(n,q)?n?200:RG.GH||188:0)}`,
  draw(p,m,L,n,q){const s=HR.on(p,m,n),R=HR.R[m.kind],c=cam(n,q),y=H(n,q);if(R.views){s.view=g("view",q)||"p";s.show=v=>{m.vw=v}}const B=R.views?CHA[s.art+"B"]:R.B,G=g("gr",q),ov=g("over",q);let [a,t]=HR.pic(p,s,R,g("bare",q));if(G){t={t:G.t,still:1};s.graph=()=>G.f(m,n?{x:44,y:34,w:390,h:132}:{x:64,y:B.y,w:700,h:B.h},n);s.own=1}else if(s.own){delete s.graph;s.own=0}if(ov)a+=ov(p,m,n);
   return `<g data-rig="${p}"><svg x="0" y="0" width="${W(n)}" height="${y}" viewBox="${c.join(" ")}">${c[2]<800?HL.crop(a,c):a}</svg>${ch(q)?`<g id="${p}chp" transform="translate(0 ${y})"></g>`:""}${gr(n,q)?`<g transform="translate(0 ${y+ch(q)})">${n?HR.gframe(p,t.t,t.still):`<g transform="translate(0 ${38-B.y})">${HXG.frame(HA.pen(p,{}),B,t)}</g>`}</g>`:""}<g id="${p}boom" pointer-events="none"></g></g>`},
  set(p,m,n,q){HR.on(p,m,n).draw(0);if(ch(q))HL.fill(p+"chp",HR.chips(g("chips",q)(m,n),0,W(n)));if(g("mv",q))HA.set(p,g("mv",q)(m,n));const W0=W(n),H0=H(n,q),b=m.burst;HL.fill(p+"boom",b?`<rect width="${W0}" height="${H0}" fill="#b3261a" opacity=".22"/><rect x="${W0/2-150}" y="${H0/2-26}" width="300" height="52" rx="8" fill="#b3261a" stroke="#fff" stroke-width="2.500"/>${HL.txt(W0/2,H0/2+7,b.t,{a:"middle",s:19,c:"#fff",h:0})}`:"");document.querySelectorAll(`[data-rig="${p}"] [data-go]`).forEach(e=>{if(e.dataset.p!==e.dataset.go)e.dataset.p=e.dataset.go})},
  frame(p,m,n,q,dt){HR.on(p,m,n).draw(HL.calm?0:dt);if(g("mv",q))HA.set(p,g("mv",q)(m,n))}}};
/* the rig's picture without its graph, and what the graph's frame says. bare: without the tools, their dots and buttons */
HR.pic=(p,s,R,bare)=>{const f=HXG.frame,keep=[[HXA,"board"],[HXA,"port"]].concat(R.views?[[CHA,"port"],[CHA,"btn"]]:[]).map(([o,k])=>[o,k,o[k]]);let t={};HXG.frame=(k,B,x)=>{t=x||{};return ""};if(bare)keep.forEach(([o,k])=>{o[k]=()=>""});
 try{return [HR.keys(R.views?R.svg(p,s.look(),s.view):R.svg(p,R.look(s.S,s.F,s.V,{seen:s.seen(),sim:s})),R),t]}finally{HXG.frame=f;keep.forEach(([o,k,v])=>{o[k]=v})}};
/* a part that does something when it is pressed goes by what it does */
HR.keys=(a,R)=>a.replace(/data-p="\w+" data-go="([^"]+)"/g,(x,k)=>{R.goes.add(k);return `data-p="${k}"`});
/* ---------- the graph on a one-column screen ---------- */
HR.gframe=(p,t,still)=>{const B=HR.GB;return `<g pointer-events="none"><rect x="4" y="4" width="444" height="192" rx="8" style="fill:var(--paper);stroke:var(--panel-edge)"/><text x="14" y="22" style="font:600 14px var(--display),sans-serif;letter-spacing:.04em;text-transform:uppercase;fill:var(--ink)">${t||"Temperatures along the exchanger"}</text></g><g id="${p}gr" pointer-events="none"></g>${still?"":`<rect class="hxDrag" data-x0="${B.x}" data-w="${B.w}" x="${B.x-12}" y="${B.y-6}" width="${B.w+24}" height="${B.h+12}" fill="transparent" style="cursor:ew-resize;touch-action:pan-y"/>`}`};
HR.gdraw=g=>{const B=HR.GB,t=(y,s)=>`<text x="226" y="${y}" style="font:500 13px var(--body),sans-serif;text-anchor:middle;fill:var(--muted)">${s}</text>`,empty=!g.L.length&&!(g.pts||[]).length&&!(g.also||[]).length;
 if(empty){const w=(g.note||"").split(" "),k=Math.ceil(w.length/2);return w.length>6?t(88,w.slice(0,k).join(" "))+t(106,w.slice(k).join(" ")):t(96,g.note||"")}
 return HXG.draw({...g,note:"",rd:g.rd&&{...g.rd,t:[]}},B)+t(B.y+B.h+39,g.rd&&g.f!=null?g.rd.t.map(x=>x.trim().replace(/\s+/g," ")).join(", ").replace(/, Btu/," Btu"):g.note||"")};
HXT.graph=(s,B)=>{const e=document.getElementById(s.p+"gr");if(!e)return;const h=s.own?s.graph():s.nar?HR.gdraw(s.graph()):HXG.draw(s.graph(),B);if(e.__h!==h){e.__h=h;e.innerHTML=h}};
K.press=e=>HXA.hit(e,e.pointerType==="touch");
/* the marker on a graph belongs to the rig in the same drawing */
document.addEventListener("pointerdown",e=>{const t=e.target.closest&&e.target.closest(".hxDrag"),r=t&&t.closest("[data-rig]");if(r)cur=HR.live[r.dataset.rig]||cur},true);
/* ---------- panels ---------- */
HR.tap=(k,m)=>{const s=HR.of(m);if(s.parts[k]&&!HR.R[m.kind].goes.has(k)){m.pick=m.pick===k?null:k;return}m.pick=null;m.said="";s.heard=t=>{m.said=t};HR.as(s,()=>s.go(k));s.heard=null};
HR.part=(m,call)=>{const q=HR.of(m).parts[m.pick];if(!q)return "";return `<b>${q.n}.</b> ${q.w}${q.y?" "+q.y:""}${q.f&&!call?`<br><b>When it goes wrong:</b> ${q.f}`:""}`};
/* cams: [[key, button, camera, drawing], ...]. On wide screens the whole drawing fits. camsW is for a rig with several drawings: the ones to choose from there */
HR.cams=o=>HL.nar()?o.cams||[]:o.camsW||[];HR.eye=(o,m)=>{const l=HR.cams(o);return l.find(c=>c[0]===m.vw)||l.find(c=>c[3]&&c[3]===m.vw)||l[0]||[]};
HR.cam=(o,m)=>{const [,,cam,view]=HR.eye(o,m);return {...(cam?{cam}:{}),...(view?{view}:{})}};
/* See it on a rig. o as for HL.panel, and: rig, start(settings) gives the machine, sliders named after settings of the rig, faults [[key, label]], cams [[key, button, camera], ...] for one-column screens, look(key, m) => the camera that shows what a button just did, mute [presses whose report isn't worth a line] */
HR.see=o=>HL.panel(HR.cfg(o));
HR.cfg=o=>{
 return {kind:o.rig,p:"hs_",speeds:HR.SPD,tap:(k,m)=>{HR.tap(k,m);if((o.mute||[]).includes(k))m.said=""},scene:HR.scene(o),...o,at:m=>({...HR.cam(o,m),...(o.at?o.at(m):{})}),key:m=>(m.vw||"")+"|"+(o.key?o.key(m):""),
  init:st=>{const m=o.start?o.start(st):HR.m(o.rig,{...o.m,...st,V:{...(o.m||{}).V,...st.V},s:{...(o.m||{}).s,...st.s}});if(m.spd==null)m.spd=1;(o.sliders||[]).forEach(([k])=>{if(m[k]==null)m[k]=m.V[k]});HR.of(m).burst=r=>{m.burst=r};if(o.ready)o.ready(m,st);return m},
  set:(k,m)=>{m.V[k]=+m[k];if(o.set)o.set(k,m)},reads:o.reads||(m=>HR.of(m).reads(m.S)),
  note:m=>HR.dead(m)||(m.pick?HR.part(m):m.said?`${m.said} ${o.note(m)}`:o.note(m)),
  groups:m=>[...(HR.cams(o).length>1?[["Look at",HR.cams(o).map(([k,l])=>["vw_"+k,l,{on:HR.eye(o,m)[0]===k}])]]:[]),...(o.groups?o.groups(m):[]),...(o.faults?[["Break something",o.faults.map(([k,l])=>["f_"+k,l,{on:!!m.F[k]}])]]:[])],
  act:(k,m)=>{m.pick=null;m.said="";if(k.startsWith("f_")){const f=k.slice(2);setFault(HR.of(m),f,!m.F[f])}else if(k.startsWith("vw_"))m.vw=k.slice(3);else if(k.startsWith("go_"))HR.tap(k.slice(3),m);else if(!HR.job(k,m)&&o.act)o.act(k,m);if(o.look&&!k.startsWith("vw_"))m.vw=o.look(k,m)||m.vw}}};
/* a job on a rig in Try it, on a drawing of its own. o as for HR.see (m: how the rig stands at the start), and: t, intro, check(m) => true or what's still missing, ok(m), way(m) => the next button, "tap:part" or null to wait, for the site's own test */
HR.task=o=>({t:o.t,intro:o.intro,own:1,mount(el,done){const pre=K.uid("hj")+"_",c=HR.cfg(o);let M=null;this.at=()=>M;this.next=()=>({ok:o.check(M)===true,w:o.way(M)});
 HL.panel({...c,pre,p:pre+"d_",init:()=>M=c.init({})}).mount(el);el.insertAdjacentHTML("beforeend",'<div class="btns"><button type="button" class="btn blue kgo">Check</button></div><p class="kgr" aria-live="polite"></p>');
 el.querySelector(".kgo").addEventListener("click",()=>{const r=M.burst?"That went wrong. Press Start over and try again.":o.check(M),p=el.querySelector(".kgr");p.className="kgr lsRes "+(r===true?"ok":"no");p.innerHTML=r===true?"Yes. "+o.ok(M):r;done(r===true)})}});
/* some of a rig's buttons and handles look at the trainer's current rig */
HR.as=(s,fn)=>{const was=cur;cur=s;try{return fn()}finally{cur=was}};
/* the buttons for work on the exchanger itself: the rig's valve switches, and its jobs that can be done right now. HR.job(key, machine) does one. extra: more buttons for the first group. plain: don't mark the valves that aren't in their normal place (for a job where that would give the answer away) */
HR.jobs=(m,{valves="Valves",work="The job",extra=[],plain}={})=>HR.as(HR.of(m),()=>{const s=cur,S=m.S;return [[valves,s.switches.map((w,i)=>[w,i]).filter(([w])=>w.g==="Valves"&&w.act).map(([w,i])=>["sw_"+i,w.l(S),{on:!plain&&!!w.on(S)}]).concat(extra)],[work,s.actions.filter(a=>a.show(S)).map(a=>["jb_"+a.id,a.l])]].filter(g=>g[1].length)});
HR.job=(k,m)=>{const s=HR.of(m),a=k.startsWith("rs_")?{act:()=>s.resets(m.S)[+k.slice(3)][1]()}:k.startsWith("sw_")?s.switches[+k.slice(3)]:k.startsWith("jb_")?s.actions.find(a=>a.id===k.slice(3)):null;if(!a||m.S.dead)return false;const said=[];s.heard=t=>said.push(t);HR.as(s,()=>a.act(s));s.heard=null;m.said=said.join(" ");return true};
/* what it says when somebody has wrecked the rig. HR.see and HR.task show it */
HR.dead=m=>m.burst?`<b class="hrBad">${m.burst.t}.</b> ${m.burst.b.replace(/<\/p>\s*<p>/g," ").replace(/<\/?p>/g,"")} Press Start over.`:"";
/* the trainer's test sheet for this rig, with what has been read so far */
HR.sheet=m=>{const s=HR.of(m);return s.sheetRows(id=>HXT.get(s,id))};
/* go around with all the tools: thermometers and the given places */
HR.readAll=(m,ids)=>{const s=HR.of(m),S=m.S;S.rd={hi:1,ho:1,ci:1,co:1};S.m=S.m||{};ids.forEach(id=>{const v=s.val(id);if(v!=null&&isFinite(v))S.m[id]={v,k:""}});HXT.read(s)};
HR.wipe=m=>{const S=m.S;S.m={};S.rd={};S.gp=S.tp=S.fp="";HXT.read(HR.of(m))};
/* how the site's own test does the tests a learner does on a drawing */
HR.MEAS={xpipe:{hb:["dl:hi","dl:ho","dl:ci","dl:co","dl:qh","dl:qc"]},
 xgask:{hb:["dl:hi","dl:ho","dl:ci","dl:co","fl:h","fl:c"],ap:["dl:ho","dl:ci"],cl:["dl:ho","th:ho"],dxc:["pt:c2","pt:c3"],dxh:["pt:h2","pt:h3"],dsc:["pt:c1","pt:c2"],dsh:["pt:h1","pt:h2"],puc:["pt:c0","pt:c1"],puh:["pt:h0","pt:h1"],vt:["vt:0"]}};
/* the shell and tube has the same places, only the clip-on thermometer is needed on another pipe */
HR.MEAS.xbraz={dt:["th:hi","th:ho"],px:["pt:c","pt:h"],hb:["th:ci","th:co","fl:c"],cl:["th:co","dl:disp"],tp:["th:co","th:tap"],hr:["th:htg"],xo:["iv:c"],pr:["iv:c"],fv:["iv:f"]};
HR.MEAS.xstm={hb:["dl:co","dl:ci","fl:w"],st:["pt:s"],ss:["pt:m0","pt:m1"],tp:["pt:t1","pt:t2"],tt:["th:t1","th:t2"],cl:["dl:co"]};
HR.MEAS.xhrv={fl:["fl:as","fl:ae"],ef:["th:oa","th:ra","th:sa"],fo:["ma:fo","ma:fr"],co:["ma:c"],hd:["ma:h"],dt:["ctl"]};
HR.MEAS.xahr={ef:["th:oa","th:ra","th:sa"],hb:["th:oa","th:sa","fl:as","th:ra","th:ea","fl:ae"],df:["ma:f"],de:["ma:s","ma:e"],pu:["pt:p0","pt:p1"],fh:["th:fh","th:fc","fl:g"],av:["av"]};
HR.MEAS.xshel={...HR.MEAS.xgask,ap:["dl:ho","dl:co"],cl:["dl:co","th:co"],vt:["vt"]};
/* a service call on a rig. o as for HL.call, and: rig, f (the fault), v (settings), use [ids of the rig's checks to offer], own [ids of tests done on the drawing that are worth a hint], cams as in HR.see. The rig hides what the learner hasn't found out yet */
HR.call=o=>{const R=HR.R[o.rig],C=Object.fromEntries(R.SIM.checks.map(c=>[c[0],c])),prove=o.prove||R.SIM.prove[o.f],say=x=>m=>{const r=x[2](m.S,m.F,m.V,HR.of(m));return Array.isArray(r)?r[0]:r},
  hint=l=>l.split(":")[0];
 return HL.call({kind:o.rig,rec:false,speeds:HR.SPD,tap:HR.tap,part:m=>m.pick?HR.part(m,true):m.said,scene:HR.scene({graphN:false,...o}),ans:o.f,...o,prove,meas:Object.fromEntries(prove.flat().filter(k=>C[k]&&C[k][3]===2).map(k=>[k,HR.MEAS[o.rig][k].map(x=>/^(vw|sw|go)_/.test(x)?x:"tap:"+x)])),
  at:m=>HR.cam(o,m),key:m=>m.vw||"",m:{V:o.v,s:o.s},see:m=>HR.of(m).reads(m.S),
  checks:o.use.map(k=>({k,l:C[k][1],say:say(C[k])})),
  ready:m=>{const s=HR.of(m);s.call={get did(){return m.did||{}},done:false};s.mystery=[o.f];setFault(s,o.f,true);HR.settle(m,o.run||120);s.tested=(id,t)=>{if(t==="done"){m.did[id]=1;return}if(m.tell&&C[id])m.tell(id,hint(C[id][1]),t[0].toUpperCase()+t.slice(1)+".")};if(o.ready)o.ready(m)},
  side:m=>(HR.cams(o).length>1?`<div class="group"><h3>Look at</h3><div class="btns">${HR.cams(o).map(([k,l])=>`<button type="button" class="btn" data-run="vw_${k}" aria-pressed="${HR.eye(o,m)[0]===k}">${l}</button>`).join("")}</div></div>`:"")+(o.own?`<p class="chkO">Tests you do yourself on the drawing:</p><ul class="chkD">${o.own.map(k=>`<li class="${m.did[k]?"ok":""}">${C[k][1]}</li>`).join("")}</ul>`:""),
  ctl:m=>o.ctl?o.ctl(m):[],
  act:(k,m)=>{if(k.startsWith("vw_")){m.pick=null;m.vw=k.slice(3)}else if(!(o.plant&&HR.job(k,m))&&o.act)o.act(k,m)}})};
/* the repair is done: the rig shows everything again, and runs on until it has settled. What was found before it stays as it was found */
HR.mend=(m,sec=300)=>{const s=HR.of(m),f=(s.mystery||[])[0];s.mystery=null;s.tested=null;s.call.done=true;if(f)setFault(s,f,false);HR.settle(m,sec)};
/* ---------- small things for the pictures ---------- */
/* a strip of displays: [[name, value, bad, small print], ...], W wide */
HR.chips=(l,y,W=452,h=54)=>{const c=(W-4)/l.length;return `<rect y="${y}" width="${W}" height="${h}" fill="#59646b"/>`+l.map(([a,v,bad,w],i)=>`<rect x="${(3+i*c).toFixed(1)}" y="${y+4}" width="${(c-2).toFixed(1)}" height="${h-8}" rx="5" fill="${bad?"#ffd2c8":"#dfe7d2"}" stroke="${bad?"#b3261a":"#39434a"}" stroke-width="${bad?2:1}"/><text class="lsFix" x="${(3+i*c+c/2-1).toFixed(1)}" y="${y+19}" style="font:600 12.500px var(--display),sans-serif;letter-spacing:.03em;text-anchor:middle;fill:#24331f">${a}</text><text class="lsFix" x="${(3+i*c+c/2-1).toFixed(1)}" y="${y+40}" style="font:600 17px var(--mono),monospace;text-anchor:middle;fill:${bad?"#a3150c":"#14210f"}">${v}${w?`<tspan style="font-size:12px"> ${w}</tspan>`:""}</text>`).join("")};
/* a pressure gauge on a stem down to the pipe, with its reading in a box above. HR.needle turns it: L is filled for HA.set */
HR.gauge=(p,id,x,y,r=21,stem=26)=>`<rect x="${x-3.500}" y="${y+r}" width="7" height="${stem}" fill="#8a6420" stroke="#4e2410" stroke-width=".7"/><circle cx="${x}" cy="${y}" r="${r+3}" fill="url(#zSteel)" stroke="#39434a"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fdfdf9" stroke="#8a8f93" stroke-width=".7"/><path d="${Array.from({length:11},(_,i)=>{const a=(-135+27*i)*Math.PI/180,s=Math.sin(a),c=-Math.cos(a),q=r-(i%5?4.5:7);return `M${(x+s*(r-1.500)).toFixed(1)} ${(y+c*(r-1.500)).toFixed(1)}L${(x+s*q).toFixed(1)} ${(y+c*q).toFixed(1)}`}).join("")}" stroke="#2a2d30" stroke-width="1.200"/><path id="${p}${id}n" d="M${x} ${y+5}V${y-r+4}" stroke="#c0261a" stroke-width="2.200" stroke-linecap="round" transform="rotate(-135 ${x} ${y})"/><circle cx="${x}" cy="${y}" r="3" fill="#2a2d30"/><rect x="${x-36}" y="${y-r-27}" width="72" height="20" rx="4" fill="#dfe7d2" stroke="#5f6a55" stroke-width=".8"/><text id="${p}${id}" class="lsFix" x="${x}" y="${y-r-12}" style="font:600 13.500px var(--mono),monospace;text-anchor:middle;fill:#1c2a18"></text>`;
HR.needle=(L,id,x,y,v,max,unit="psi")=>{L[id+"n"]={transform:`rotate(${(-135+270*Math.max(-.03,Math.min(1.03,v/max))).toFixed(1)} ${x} ${y})`};L[id]={$:`${v.toFixed(1)} ${unit}`}};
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
/* ---------- a plate exchanger from the front ----------
 452 wide. The hot side's pipes come from the left, the cold side's from the right. o: bad (the cold pipes are swapped), y1, y2 heights of the connections, top, bot of the end plate, np:false leaves out the nameplate, names [hot in, hot out, cold in, cold out], fm:true adds a flow meter to both sides. frontSet fills in {hi,ho,ci,co} and flows {qh,qc}, frontGo moves the water */
HR.thm=(p,id,x,y,w=58)=>`<g><rect x="${x-w/2}" y="${y-13}" width="${w}" height="26" rx="6" fill="url(#zAlu)" stroke="#39434a"/><rect x="${x-w/2+5}" y="${y-9}" width="${w-10}" height="18" rx="2" fill="#dfe7d2" stroke="#5f6a55" stroke-width=".8"/><text id="${p}${id}" class="lsFix" x="${x}" y="${y+5}" style="font:600 14px var(--mono),monospace;text-anchor:middle;fill:#1c2a18"></text></g>`;
HR.arrow=(x,y,r)=>`<path d="M-9 -7L9 0L-9 7Z" transform="translate(${x} ${y}) rotate(${r})" fill="#ffd34d" stroke="#14181b"/>`;
HR.pipe=(p,id,d)=>HXA.pipe(d,`id="${p}${id}"`,20)+HXA.run(`id="${p}f${id}"`,d,2.600);
HR.front=(p,o={})=>{const {bad:w,y1=88,y2=230,top=20,bot=302,names:[A,B,C,D]=["Hot in","Hot out","Cold in","Cold out"]}=o,H="#e2e6e5",cy=(y1+y2)/2,h=bot-top,mt=(x,y,id)=>`<g><rect x="${x-33}" y="${y-13}" width="66" height="26" rx="5" fill="#2f6b45" stroke="#12301f"/><rect x="${x-29}" y="${y-9}" width="58" height="18" rx="2" fill="#dfe7d2" stroke="#5f6a55" stroke-width=".8"/><path d="M${x-22} ${y+13}v5M${x+22} ${y+13}v5" stroke="#14171a" stroke-width="2"/><text id="${p}${id}" class="lsFix" x="${x}" y="${y+5}" style="font:600 13px var(--mono),monospace;text-anchor:middle;fill:#1c2a18"></text></g>`,
  sx=o.fm?168:150,sw=452-2*sx;
 return `<rect width="452" height="${bot+30}" fill="url(#rfXwall)"/><rect y="${bot+4}" width="452" height="26" fill="url(#rfXslab)"/>
  <rect x="${sx}" y="${top}" width="${sw}" height="${h}" rx="4" fill="#000" opacity=".2" transform="translate(5 5)"/><rect x="${sx}" y="${top}" width="${sw}" height="${h}" rx="4" fill="url(#rfXbluev)" stroke="#14263a" stroke-width="1.500"/><rect x="${sx}" y="${bot-6}" width="24" height="14" fill="#244665" stroke="#14263a"/><rect x="${sx+sw-24}" y="${bot-6}" width="24" height="14" fill="#244665" stroke="#14263a"/>
  ${(o.bolts||[top+24,cy-39,cy+41,bot-26]).map(y=>[sx+12,sx+sw-12].map(x=>`<circle cx="${x}" cy="${y}" r="6.500" fill="#c9d1d5" stroke="#2a3136"/><path d="M${x-4} ${y}l2 -3.500h4l2 3.500l-2 3.500h-4z" fill="#8d989e" stroke="#2a3136" stroke-width=".8"/>`).join("")).join("")}
  ${[[196,y1],[196,y2],[256,y2],[256,y1]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="24" fill="url(#rfXironv)" stroke="#14181b" stroke-width="1.300"/>${[45,135,225,315].map(a=>`<circle cx="${(x+17.500*Math.cos(a*Math.PI/180)).toFixed(1)}" cy="${(y+17.500*Math.sin(a*Math.PI/180)).toFixed(1)}" r="3" fill="#c9d1d5" stroke="#2a3136" stroke-width=".7"/>`).join("")}`).join("")}
  ${HR.pipe(p,"hi",`M-6 ${y1}H190Q196 ${y1} 196 ${y1+.1}`)}${HR.pipe(p,"ho",`M196 ${y2+.1}Q196 ${y2} 190 ${y2}H-6`)}${HR.pipe(p,"ci",w?`M458 ${y1}H262Q256 ${y1} 256 ${y1+.1}`:`M458 ${y2}H262Q256 ${y2} 256 ${y2+.1}`)}${HR.pipe(p,"co",w?`M256 ${y2+.1}Q256 ${y2} 262 ${y2}H458`:`M256 ${y1+.1}Q256 ${y1} 262 ${y1}H458`)}${[["hi",196,y1],["ho",196,y2],["ci",256,w?y1:y2],["co",256,w?y2:y1]].map(([id,x,y])=>`<circle cx="${x}" cy="${y}" r="12.500" fill="url(#rfXiron)" stroke="#161b1e"/><circle cx="${x}" cy="${y}" r="8" fill="#23292d"/><path id="${p}e${id}" d="M${x-.01} ${y}h.02" stroke-width="13" stroke-linecap="round"/>`).join("")}
  ${o.np===false?"":`<rect x="176" y="${cy-33}" width="100" height="66" rx="4" fill="#e9edee" stroke="#59646b"/>${[[182,-28],[270,-28],[182,28],[270,28]].map(([x,y])=>`<circle cx="${x}" cy="${cy+y}" r="1.600" fill="#59646b"/>`).join("")}${HL.txt(226,cy-17,"Nameplate",{a:"middle",s:11.500,h:0})}<path d="M204 ${cy-11}V${cy+21}M198.500 ${cy+15}l5.500 7l5.500 -7" fill="none" stroke="#c0281c" stroke-width="3"/><path d="M248 ${cy+22}V${cy-10}M242.500 ${cy-4}l5.500 -7l5.500 7" fill="none" stroke="#2867c4" stroke-width="3"/>`}
  ${o.fm?"":HR.arrow(112,y1,0)+HR.arrow(112,y2,180)+(w?HR.arrow(340,y1,180)+HR.arrow(340,y2,0):HR.arrow(340,y2,180)+HR.arrow(340,y1,0))}${HL.txt(8,y1-22,A,{s:13.500,h:H})}${HL.txt(8,y2+38,B,{s:13.500,h:H})}${HL.txt(444,y1-22,w?C:D,{s:13.500,a:"end",h:H})}${HL.txt(444,y2+38,w?D:C,{s:13.500,a:"end",h:H})}${HR.thm(p,"a",o.fm?38:50,y1)}${HR.thm(p,"b",o.fm?38:50,y2)}${HR.thm(p,"c",o.fm?414:402,y2)}${HR.thm(p,"d",o.fm?414:402,y1)}${o.fm?mt(112,y1,"mh")+mt(340,w?y1:y2,"mc"):""}`};
HR.frontSet=(p,r,o={})=>{const L={},tc=t=>HXA.tc(t,o.sc||[40,180]),st=c=>({stroke:c}),d=o.show||{};L.hi=L.ehi=st(tc(r.hi));L.ho=L.eho=st(tc(r.ho));L.ci=L.eci=st(tc(r.ci));L.co=L.eco=st(tc(r.co));const t=k=>({$:(d[k]??r[k]).toFixed(1)});L.a=t("hi");L.b=t("ho");L.c=t(o.bad?"co":"ci");L.d=t(o.bad?"ci":"co");if(r.qh!=null){L.mh={$:`${r.qh<10?r.qh.toFixed(1):Math.round(r.qh)} gpm`};L.mc={$:`${r.qc<10?r.qc.toFixed(1):Math.round(r.qc)} gpm`}}HA.set(p,L)};
HR.frontGo=(p,dt,a=52,b=a)=>{const q=HR.qa[p]||(HR.qa[p]={h:0,c:0}),t=HL.calm?0:dt;q.h+=t*a;q.c+=t*b;const f=v=>({"stroke-dashoffset":(-v).toFixed(1)});HA.set(p,{fhi:f(q.h),fho:f(q.h),fci:f(q.c),fco:f(q.c)})};
/* ---------- a piece of the wall between the two waters, magnified ----------
 452 x 332. Left the wall, right the temperature on the way through it. m: h, c (the two waters), w1, w2 (both faces of the metal), wd (outside of the dirt), d (dirt, 0 to 1), q (speed of the water), Q (heat, its sign decides which way the arrows point), aw (width of the arrows). o: names [hot, cold, metal], metal (gradient), sc (color scale), X [lowest, highest temperature] or a function of m, chips(m), dn (name of the dirt) */
HR.ST=[[20,1],[42,1],[64,.9],[86,.65],[115,.1],[161,.1],[190,.65],[212,.9],[234,1],[256,1]];
HR.wall=(o={})=>{const T=HL.txt,[A,B,C]=o.names||["Hot water","Cold water","Copper"],tc=t=>HXA.tc(t,o.sc||[40,180]),AX=[36,88,140],one=o.d1||(v=>`${v}\u00b0F`),rag=x=>1.600*Math.sin(x*.21)+1.100*Math.sin(x*.53+1);
 return {vb:()=>"0 0 452 332",draw:p=>`<defs>${["a","b"].map(k=>`<linearGradient id="${p}g${k}" x1="0" y1="0" x2="0" y2="1"><stop id="${p}${k}0"/><stop id="${p}${k}1" offset="1"/></linearGradient>`).join("")}</defs>
  <rect id="${p}hot" width="312" height="106"/><rect y="104" width="312" height="21" fill="url(#${p}ga)"/><rect id="${p}cold" y="171" width="312" height="105"/><rect id="${p}cf" y="149" width="312" height="23" fill="url(#${p}gb)"/>
  ${HR.ST.map(([y,v],i)=>`<path id="${p}s${i}" d="M0 ${y}H312" stroke="#fff" stroke-width="${v<.2?2:2.600}" stroke-dasharray="${v<.2?"5 20":"16 24"}" stroke-linecap="round" opacity="${v<.2?.75:.6}"/>`).join("")}
  <path id="${p}dt" fill="url(#rfXdirt)" stroke="#3d2c14" stroke-width="1"/><rect x="-2" y="124" width="316" height="26" fill="url(#${o.metal||"zCuH"})" stroke="#4e2410" stroke-width="1.300"/>
  <g pointer-events="none">${AX.map((x,i)=>`<g id="${p}w${i}"><path d="M${x} 84q-7 9 0 18t0 18t0 18t0 18t0 18v5" fill="none" stroke="#14181b" stroke-opacity=".35" stroke-linecap="round"/><path d="M${x} 84q-7 9 0 18t0 18t0 18t0 18t0 18v5" fill="none" stroke="#ffd34d" stroke-linecap="round"/><path d="M${x-10} 176h20l-10 15z" fill="#ffd34d" stroke="#14181b" stroke-opacity=".35"/></g>`).join("")}</g>
  ${T(10,17,A,{s:13.500})}${T(10,271,B,{s:13.500})}${T(306,118,"Thin film of slow water",{s:12.500,a:"end"})}${T(306,141,C,{s:12.500,a:"end",h:o.metal?"#dfe4e6":"#d9a077"})}<g id="${p}lf">${T(306,165,"Thin film of slow water",{s:12.500,a:"end"})}</g><g id="${p}ld">${T(306,0,o.dn||"Dirt",{s:12.500,a:"end",h:"#cbb58f"})}</g>
  <rect x="312" width="140" height="276" fill="var(--paper)"/><rect x="312" y="104" width="140" height="21" fill="var(--panel)"/><rect x="312" y="124" width="140" height="26" fill="${o.metal?"#9aa5ab":"#b8693a"}" opacity=".55"/><rect id="${p}rd" x="312" y="150" width="140" fill="#8a6a3c" opacity=".55"/><rect id="${p}rf" x="312" y="149" width="140" height="23" fill="var(--panel)"/><path d="M312 0V276" stroke="#39434a"/>
  ${T(382,17,"Temperature",{a:"middle",s:13,h:0,c:"var(--ink)"})}<path d="M336 26H428M421 22l8 4l-8 4" fill="none" stroke="var(--muted)" stroke-width="1.500"/>${T(382,41,"warmer",{a:"middle",s:12,h:0,c:"var(--muted)"})}<path id="${p}ln" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/><circle id="${p}d1" r="5" fill="var(--hxh)" stroke="var(--paper)" stroke-width="2" cy="64"/><circle id="${p}d2" r="5" fill="var(--hxc)" stroke="var(--paper)" stroke-width="2" cy="242"/><text id="${p}t1" y="84" class="lsFix" style="font:600 14px var(--mono),monospace;fill:var(--ink)"></text><text id="${p}t2" y="232" class="lsFix" style="font:600 14px var(--mono),monospace;fill:var(--ink)"></text>
  <g id="${p}ch"></g>`,
 set(p,m){const {h,c,w1,w2,q}=m,D=Math.round((m.d||0)*34),wd=m.wd??w2,L={},[lo,hi]=o.X?typeof o.X==="function"?o.X(m):o.X:[Math.min(h,c)-4,Math.max(h,c)+4],X=t=>334+(t-lo)/(hi-lo)*96,x=t=>X(t).toFixed(1),y=150+D;L.hot={fill:tc(h)};L.cold={fill:tc(c),y:171+D,height:105-D};L.cf={y:149+D};L.rf={y:149+D};L.rd={height:D};L.a0={"stop-color":tc(h)};L.a1={"stop-color":tc(w1)};L.b0={"stop-color":tc(wd)};L.b1={"stop-color":tc(c)};
  L.dt={d:D?`M-2 148H314V${y}${Array.from({length:40},(_,i)=>`L${312-i*8} ${(y+rag(i*8)).toFixed(1)}`).join("")}L-2 ${y}Z`:"M0 0"};L.lf={transform:`translate(0 ${D})`};L.ld={transform:`translate(0 ${150+D/2+4.5})`,opacity:D>15?1:0};L.s5={transform:`translate(0 ${D})`};L.s6={opacity:D>16?0:.6};
  L.ln={d:`M${x(h)} 50V104L${x(w1)} 124L${x(w2)} 150L${x(wd)} ${y}L${x(c)} ${y+22}V262`};L.d1={cx:x(h)};L.d2={cx:x(c)};const a=v=>X(v)>390?{x:X(v)-9,"text-anchor":"end"}:{x:X(v)+9,"text-anchor":"start"};L.t1={...a(h),$:one(h)};L.t2={...a(c),$:one(c)};HA.set(p,L);
  const w=m.aw;AX.forEach((x,i)=>{const g=document.getElementById(p+"w"+i);if(!g)return;g.setAttribute("display",m.Q?"":"none");g.setAttribute("transform",m.Q<0?`rotate(180 ${x} 137)`:"");const [k,b]=g.children;k.setAttribute("stroke-width",(w+3).toFixed(1));b.setAttribute("stroke-width",w.toFixed(1));g.children[2].setAttribute("transform",`translate(${x} ${176+D*.6}) scale(${(.55+w/11).toFixed(2)}) translate(${-x} -176)`)});
  HL.fill(p+"ch",HR.chips(o.chips(m),276))},
 frame(p,m,nar,q,dt){const s=HR.qa[p+"w"]||(HR.qa[p+"w"]={a:0});s.a+=HL.calm?0:dt*(26+m.q*30);const L={};HR.ST.forEach(([,v],i)=>L["s"+i]={"stroke-dashoffset":(-s.a*v).toFixed(1)});HA.set(p,L)}}};
/* one picture on a one-column screen, another on a wide one */
HR.either=(a,b)=>({vb:(n,q)=>(n?a:b).vb(n,q),draw:(p,m,L,n,q)=>(n?a:b).draw(p,m,L,n,q),set:(p,m,n,q)=>(n?a:b).set(p,m,n,q),frame:(p,m,n,q,dt)=>(n?a:b).frame(p,m,n,q,dt)});
/* a drawing that is only looked at, for a question: built, filled in and read back */
HR.still=(html,fill)=>{const d=document.createElementNS("http://www.w3.org/2000/svg","svg");d.setAttribute("style","position:absolute;width:0;height:0");document.body.append(d);d.innerHTML=html;fill();const h=d.innerHTML;d.remove();return h};
HR.n=v=>Math.round(v).toLocaleString("en-US");
