/* ============ Running machines inside a lesson ============
 A section says which machines it has: HL.M[kind]={init(V,type),step(S,F,V,dt,ev),look(S,F,V,ms,o)} and HL.DEF[kind]={its usual settings}. The model and the drawing are the ones its trainer uses, so a lesson can't disagree with the trainer.
 A machine in use is {kind, V settings, F faults, S state, t seconds, log, trk}. trk is only kept where the section has HL.sig[kind](S,F): for each signal the times it was on, {ind:[[2,80],[95,null]], ...}.
 A drawing is a scene {vb(narrow), draw(p,m,L,narrow,o), set(p,m,narrow,o), frame(p,m,narrow,o,seconds)}: p is the id prefix, narrow is true on one-column screens. A section can also bring a drawing of its own as HL.vb0, HL.draw0 and HL.set0 for lessons without a scene. */
const HL={M:{},DEF:{},sig:{}};
HL.nar=()=>!matchMedia("(min-width:900px)").matches;
HL.calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
HL.f0=x=>String(Math.round(x));HL.f1=x=>(+x).toFixed(1);
/* a pressure below the room's is shown with a real minus sign */
HL.neg=(x,d=2)=>(x>=.5*10**-d?"\u2212":"")+Math.abs(x).toFixed(d);
HL.new=(kind,o={})=>{const m={kind,V:{...HL.DEF[kind],...o.V},F:{...o.F},t:0,log:[],trk:{},boom:null};m.S=HL.M[kind].init(m.V,o.type);Object.assign(m.S,o.s);HL.mark(m);if(o.warm){HL.step(m,o.warm);const z=m.t;m.t=0;for(const k in m.trk)m.trk[k]=m.trk[k].map(([a,b])=>[a-z,b===null?null:b-z]);m.log.forEach(l=>{l[0]-=z})}return m};
HL.mark=m=>{if(!HL.sig[m.kind])return;const g=HL.sig[m.kind](m.S,m.F);for(const k in g){const a=m.trk[k]||(m.trk[k]=[]),last=a[a.length-1],on=last&&last[1]===null;if(g[k]&&!on)a.push([m.t,null]);else if(!g[k]&&on)last[1]=m.t}};
HL.step=(m,dt)=>{const ev=(t,a,c)=>{if(t==="boom"){if(!m.boom)m.boom=a}else m.log.push([m.t,a,c])};let r=dt;while(r>1e-9){const h=Math.min(.25,r);HL.M[m.kind].step(m.S,m.F,m.V,h,ev);m.t+=h;r-=h;HL.mark(m)}return m};
/* run on until fn(S) is true, at most max seconds */
HL.until=(m,fn,max=1200)=>{let n=0;while(!fn(m.S)&&n<max){HL.step(m,.25);n+=.25}return n<max};
/* warm: seconds it has already run when the clock starts at 0 */
/* a run recorded once and looked at by the second. ev:[[second,(m)=>change], ...]; m: a machine that is already set up; every: seconds from one picture to the next (long runs) */
HL.tape=(kind,o)=>{const m=o.m||HL.new(kind,o),q=o.every||.5,snap=[],ev=(o.ev||[]).slice();for(let i=0;i<=o.secs/q;i++){while(ev.length&&m.t>=ev[0][0]-1e-6)ev.shift()[1](m);HL.mark(m);snap.push([structuredClone(m.S),{...m.V},{...m.F}]);HL.step(m,q)}
 return {kind,secs:o.secs,trk:m.trk,log:m.log,at(t){const i=Math.max(0,Math.min(snap.length-1,Math.round(t/q))),[S,V,F]=snap[i];return {kind,S,V,F,t:i*q,trk:m.trk,log:m.log}}}};
/* fans and dashes: kept per drawing, so a redraw doesn't throw them back to the start. HL.MV: the names a section uses for them in its machines' states */
HL.MV=["dash"];HL.mv={};HL.spin=(p,m,dt)=>{if(!HL.M[m.kind].spin)return;const q=HL.mv[p]||(HL.mv[p]=Object.fromEntries(HL.MV.map(k=>[k,0])));Object.assign(m.S,q);if(dt&&!HL.calm)HL.M[m.kind].spin(m.S,m.F,dt);for(const k in q)q[k]=m.S[k]??q[k]};
/* hide: faults the picture must not give away yet */
HL.look=(m,ms=performance.now(),o={})=>HL.M[m.kind].look(m.S,o.hide?{...m.F,...o.hide}:m.F,m.V,ms,{lightF:m.F,m});
/* ---------- text on drawings ---------- */
/* capitals would turn µA into MA and mA into MA, so units like these keep their own letters */
HL.cap=t=>String(t).replace(/µ[A-Z]?|\bm[AV]\b/g,u=>`<tspan style="text-transform:none">${u}</tspan>`);
HL.txt=(x,y,t,o={})=>`<text class="lsFix" x="${x}" y="${y}" ${o.id||""} style="font:${o.w||600} ${o.s||14.5}px var(--display),sans-serif;letter-spacing:.045em;text-transform:uppercase;text-anchor:${o.a||"start"}${o.id&&/fill=/.test(o.id)?"":`;fill:${o.c||HA.DK}`}${o.h===0?"":`;paint-order:stroke;stroke:${o.h||"#e2e6e5"};stroke-width:4px;stroke-linejoin:round`}">${HL.cap(t)}</text>`;
HL.num=(x,y,t,o={})=>`<text class="lsFix" x="${x}" y="${y}" ${o.id||""} style="font:500 ${o.s||14}px var(--mono),monospace;text-anchor:${o.a||"start"}${o.id&&/fill=/.test(o.id)?"":`;fill:${o.c||HA.DK}`}${o.h?`;paint-order:stroke;stroke:${o.h};stroke-width:4px;stroke-linejoin:round`:""}">${t}</text>`;
/* a draft reading for the reading boxes, with a small unit */
HL.wc=x=>`${HL.neg(x)} <small>in. w.c.</small>`;
HL.tag=(x1,y1,x2,y2,t,o={})=>{const a=o.a||(x2<x1?"end":"start"),ex=a==="end"?x2+5:a==="start"?x2-5:x2,d=`M${x1} ${y1}L${ex} ${y2-5}`;return `<path d="${d}" stroke="#fff" stroke-opacity=".7" stroke-width="3.4" fill="none"/><path d="${d}" stroke="#39434a" stroke-width="1.3" fill="none"/><circle cx="${x1}" cy="${y1}" r="3" fill="#1f2528" stroke="#fff" stroke-width="1"/>`+HL.txt(x2,y2,t,{a,...o})};
HL.stamp=t=>t<100?`${Math.round(t)} s`:`${Math.floor(t/60)}:${String(Math.round(t%60)).padStart(2,"0")}`;
/* ---------- drawing a machine ---------- */
HL.vb=o=>o.scene?o.scene.vb(HL.nar(),o):HL.vb0(o);
HL.draw=(p,m,o)=>{HL.spin(p,m,0);const L=HL.look(m,performance.now(),{hide:o.hide&&o.hide(m)});let s=o.scene?o.scene.draw(p,m,L,HL.nar(),o):HL.draw0(p,m,L,o);return HL.only(s,o.tap?o.taps:[])};
/* leaves only these parts tappable (all of them without a list). With an empty list no part has a job: then a tap still says what it is (lesson.js) */
HL.only=(s,keys)=>keys?s.replace(/<[^>]*class="part"[^>]*>/g,t=>{const k=/data-p="([^"]*)"/.exec(t);return k&&keys.includes(k[1])?t:t.replace(/ tabindex="0"/,"").replace('class="part"',keys.length?'class="part" pointer-events="none"':'class="part"')}):s;
HL.set=(p,m,o)=>{HA.set(p,HL.look(m,performance.now(),{hide:o.hide&&o.hide(m)}));if(o.scene)return o.scene.set&&o.scene.set(p,m,HL.nar(),o);HL.set0(p,m,o)};
HL.frame=(p,m,dt,o={})=>{const ms=performance.now();HL.spin(p,m,dt);HA.set(p,HL.look(m,ms,{hide:o.hide&&o.hide(m)}));if(HL.led)HL.led(p,m,ms);if(o.scene&&o.scene.frame)o.scene.frame(p,m,HL.nar(),o,dt);if(o.pic&&o.pic.frame)o.pic.frame(p,m,dt,o)};
/* leaves out the names that the edge of a camera [x,y,w,h] would cut through. A text at x 0 belongs to a part that sits somewhere else by its own transform */
HL.crop=(s,[x0,y0,w,h])=>s.replace(/<text [^>]*?>[^<]*<\/text>/g,t=>{const g=(k,d)=>(t.match(k)||[0,d])[1],x=+g(/ x="([-\d.]+)"/,NaN),y=+g(/ y="([-\d.]+)"/,NaN),z=+g(/ ([\d.]+)px/,12),a=g(/text-anchor:(\w+)/,"start"),n=g(/>([^<]*)</,"").length*z*(/mono/.test(t)?.6:.5);if(isNaN(x)||isNaN(y)||!n||!x)return t;const l=a==="end"?x-n:a==="middle"?x-n/2:x,r=l+n,cut=l<x0&&r>x0+1||r>x0+w&&l<x0+w-1||y-z*.7<y0&&y>y0||y>y0+h&&y-z*.7<y0+h;return cut?"":t});
/* replaces the inside of a group that nobody taps, only when it has changed */
HL.fill=(id,h)=>{const e=document.getElementById(id);if(e&&e._h!==h){e._h=h;e.innerHTML=h}};
/* dots that travel along paths nobody sees. list: [[path, how many, color, turns a second, radius, how far they stray], ...]. HL.flow moves them, from a scene's set and frame; where they are is kept per drawing, so a slider doesn't throw them back */
HL.dots=(p,list)=>list.map(([d,n,c,,r],i)=>`<path id="${p}w${i}" d="${d}" fill="none"/>`+[...Array(n)].map((_,j)=>`<circle id="${p}w${i}_${j}" r="${r||3.6}" fill="${c}" stroke="#12161a" stroke-width=".6"/>`).join("")).join("");
/* the points of a path, 3 px apart. Asking the browser for each point of each dot in each picture is slow */
HL.ways={};HL.way=e=>{const d=e.getAttribute("d");let w=HL.ways[d];if(!w){const l=e.getTotalLength(),n=Math.max(1,Math.ceil(l/3));w=HL.ways[d]=Array.from({length:n+1},(_,i)=>{const z=e.getPointAtLength(l*i/n);return [z.x,z.y]})}return w};
HL.fa={};HL.flow=(p,list)=>{const t=performance.now(),q=HL.fa[p]||(HL.fa[p]={a:[]}),dt=q.t&&!HL.calm?Math.min(.1,(t-q.t)/1000):0;q.t=t;list.forEach(([,n,,v,,wide=5],i)=>{q.a[i]=(q.a[i]||0)+dt*v;const e=document.getElementById(p+"w"+i);if(!e)return;const W=HL.way(e);for(let j=0;j<n;j++){const c=document.getElementById(`${p}w${i}_${j}`);if(!c)break;const f=((q.a[i]+(j+((j*.5698)%1-.5)*.7)/n+.13*i)%1+1)%1,u=f*(W.length-1),k=Math.min(W.length-2,u|0),A=W[k],B=W[k+1],s=u-k;c.setAttribute("cx",(A[0]+(B[0]-A[0])*s+((j*.7549+.2)%1-.5)*2*wide).toFixed(1));c.setAttribute("cy",(A[1]+(B[1]-A[1])*s+((j*.4371+.6)%1-.5)*wide).toFixed(1));c.setAttribute("opacity",Math.min(1,f*9,(1-f)*9).toFixed(2))}})};
/* a Learn step on a lesson's own scene. o: scene, m(st) => machine (kept until the settings change), after(st,m). live: the machine keeps running at so many times real speed, with run(m,seconds) in place of HL.step if the lesson has more to do. by(st): drawing settings that follow the sliders, like the camera */
HL.on=o=>{let k=null,v=null;const m=st=>{const q=JSON.stringify(st);if(q!==k){k=q;v=o.m(st)}return v},c=st=>o.by?{...o,...o.by(st)}:o;return {...o,vb:st=>HL.vb(c(st)),draw(st){const a=m(st),q=c(st);queueMicrotask(()=>{HL.set("hl_",a,q);if(o.after)o.after(st,a)});return HL.draw("hl_",a,q)},frame(st,svg,dt){const a=m(st),q=c(st);if(o.live&&dt){(o.run||HL.step)(a,dt*o.live);HL.set("hl_",a,q)}HL.frame("hl_",a,dt,q)}}};
/* a Learn step that moves along a recorded run. o adds: tape, from, to, step, label, start, cam and the rest of HL.draw's settings */
HL.scrub=(t,body,o)=>{const p="hl_",at=st=>(typeof o.tape==="function"?o.tape(st):o.tape).at(st.t),R=o.rec===false?false:{t0:o.from,t1:o.to,...o.rec},q=st=>({...o,...(o.by?o.by(st):{}),rec:R});
 return {t,body,math:o.math,vb:st=>HL.vb(q(st)),init:{t:o.start??o.from,...o.init},ctl:K.ctl(...(o.ctl||[]),["t",o.label||"Seconds since the call",o.from,o.to,o.step||1,o.fmt||(v=>`${v} s`)]),play:["t",o.by1||o.step||1,o.ms||200],
  draw(st){const m=at(st),c=q(st);clearTimeout(HL.tmr);const s=HL.draw(p,m,c);queueMicrotask(()=>{HL.set(p,m,c);if(o.after)o.after(st,m)});return s},frame(st,svg,dt){if(o.scene||document.getElementById(p+"rL")||document.getElementById(p+"led"))HL.frame(p,at(st),dt,q(st))}}};
/* ---------- running panels (K.run) ----------
 o: intro (a sentence or two above See it), first:"groups" (the buttons come before the sliders), kind, p (id prefix), the drawing settings of HL.draw, note(m), reads(m), groups(m), act(key,m), tap(key,m), taps [the only parts that react], key(m) (the drawing is built again when it changes; m.view does the same), side(m,narrow) html for a block under the note, below(m) html for a block below the drawing (on one-column screens it goes under the note too), prep(m) puts the tools in place for the site's own test, so the readings show something. A section with a record (HL.OUT, HL.recSet) gets it moved out of the drawing to the top of the controls on one-column screens. */
HL.SPD=[["Pause",0],["Real time",1],["5x",5],["20x",20]];
HL.panel=o=>{const p=o.p,q=m=>({...(o.at?{...o,...o.at(m)}:o),recOut:HL.OUT&&HL.OUT(),tap:!!o.tap});
 const cfg={pre:o.pre,vb:m=>HL.vb(q(m)),init:o.init,step:o.step||HL.step,key:m=>HL.nar()+"|"+m.S.type+"|"+(m.view||"")+(o.key?"|"+o.key(m):""),draw:m=>HL.draw(p,m,q(m)),
 patch:(m,svg)=>{HL.set(p,m,q(m));svg.querySelectorAll(".part").forEach(e=>e.classList.toggle("on",!!m.pick&&e.dataset.p===m.pick))},frame:(m,dt)=>HL.frame(p,m,dt,q(m)),
 after:m=>{if(!HL.OUT&&!o.side&&!o.below)return;const root=document.getElementById((o.pre||"")+"seeSvg").closest(".lsSee"),side=root.querySelector(".lsSide");
  if(o.below){const h=HL.nar()?"":o.below(m);let e=root.querySelector(".hlU");if(!e){root.classList.add("hlSee");root.insertAdjacentHTML("beforeend",'<div class="hlW hlU"></div>');e=root.querySelector(".hlU")}if(e._h!==h){e._h=h;e.hidden=!h;e.innerHTML=h}}
  if(o.side||o.below){const h=(o.side?o.side(m,HL.nar()):"")+(o.below&&HL.nar()?o.below(m):"");let e=side.querySelector(".hlSide");if(h&&!e){side.querySelector(".runN").insertAdjacentHTML("afterend",'<div class="hlSide"></div>');e=side.querySelector(".hlSide")}if(e&&e._h!==h){e._h=h;e.hidden=!h;e.innerHTML=h}}if(!HL.OUT)return;let b=side.querySelector(".hlRec");const out=HL.nar()&&q(m).rec!==false&&!o.scene;if(out&&!b){side.querySelector(".runN").insertAdjacentHTML("afterend",`<div class="hlRec"><svg viewBox="0 0 452 ${HL.OUT().h}" role="img" aria-label="What the control board sees and switches on, over the last minutes">${HL.rec(p,m,{...q(m).rec,...HL.OUT(),one:true})}</svg></div>`);HL.recSet(p,m,{...q(m).rec,...HL.OUT(),one:true})}else if(!out&&b)b.remove()},
 reads:o.reads,note:o.note,groups:o.groups,act:o.act,speeds:o.speeds||HL.SPD,sliders:o.sliders,sliderT:o.sliderT,set:o.set,first:o.first,prep:o.prep};if(o.tap)cfg.tap=o.tap;
 /* fine: the machine moves with every repaint instead of eight times a second, for drawings whose parts move fast */
 if(o.fine){cfg.step=()=>{};cfg.frame=(m,dt)=>{if(dt){(o.step||HL.step)(m,dt*cfg.speeds[m.spd][1]);HL.set(p,m,q(m))}HL.frame(p,m,dt,q(m))}}
 return Object.assign(K.run(cfg),{intro:o.intro})};
/* See it. m: settings for HL.new, ready(m,start) runs once the machine is there, faults [[key,label]], parts {key:[name,what it does,(m)=>what it does now]}, same {drawing key: parts key} */
HL.see=o=>HL.panel({...o,p:"hs_",init:st=>{const m=HL.new(o.kind,{...o.m,...st,V:{...(o.m||{}).V,...st.V},F:{...(o.m||{}).F,...st.F}});if(o.ready)o.ready(m,st);return m},
 tap:(k,m)=>{const q=(o.same||{})[k]||k;m.pick=m.pick===q||!o.parts[q]?null:q},note:m=>m.pick?HL.partNote(o.parts[m.pick],m):o.note(m),
 groups:m=>o.groups(m).concat(o.faults?[["Break something",o.faults.map(([k,l])=>["f_"+k,l,{on:!!m.F[k]}])]]:[]),act:(k,m)=>{if(k.startsWith("f_")){const f=k.slice(2);m.F[f]=!m.F[f]}else o.act(k,m)}});
HL.partNote=([n,what,now],m)=>`<b>${n}.</b> ${what}${now?` <b>Now:</b> ${now(m)}`:""}`;
/* a job of the lesson's own in Try it: a running panel with a Check button. o as for HL.panel, and: t, intro, start() gives the machine, check(m) => true or what's still missing, ok(m), way(m) => the next button, [slider, value], "tap:part", or null to wait, for the site's own test */
HL.own=o=>({t:o.t,intro:o.intro,own:1,mount(el,done){const pre=K.uid("hj")+"_";let M=null;this.at=()=>M;this.next=()=>({ok:o.check(M)===true,w:o.way(M)});
 HL.panel({speeds:[["",1]],...o,intro:"",pre,p:pre+"d_",init:()=>M=o.start()}).mount(el);el.insertAdjacentHTML("beforeend",'<div class="btns" style="margin-top:10px"><button type="button" class="btn blue kgo">Check</button></div><p class="kgr" aria-live="polite"></p>');
 el.querySelector(".kgo").addEventListener("click",()=>{const r=o.check(M),p=el.querySelector(".kgr");p.className="kgr lsRes "+(r===true?"ok":"no");p.innerHTML=r===true?o.ok(M):r;done(r===true)})}});
/* ---------- a service call on running equipment ----------
 o: t, intro, kind, m (faults and settings), warm (seconds it has run before you get there), arrive (first note), see(m) => what anyone can see [[label,text]], checks [{k,l (button),run(m) time passes until the moment to look,say(m) => what you find,read:[label,(m)=>live reading]}],
 k_ checks may also set things with run. m.tell(key,label,text) adds something the learner measured with a tool in the drawing; meas {key: [what to press]} tells the site's own test how. prove [check keys; an inner list means all of those], hide [faults the drawing leaves out until one of the proving checks is made], causes [[key,label]], ans, why, hint, fix [[label, true if right, what happens, (m)=>the change it makes to the machine], ...], ctl(m) more buttons, act(key,m) */
HL.call=o=>({t:o.t,intro:o.intro,live:{ans:o.ans,meas:o.meas,prove:o.prove.flat(),fix:o.fix?o.fix.findIndex(f=>f[1]):-1},mount(el,done){const pre=K.uid("hc")+"_",p=pre+"d_";let M=null;this.at=()=>M;
 const norec=o.rec===false||!HL.OUT,proved=m=>o.prove.some(k=>Array.isArray(k)?k.every(x=>m.did[x]):m.did[k]),hid=m=>!proved(m)&&o.hide?Object.fromEntries(o.hide.map(k=>[k,false])):null,say=(x,m)=>typeof x==="function"?x(m):x;
 const rec={word:"The board's record",...o.rec,vals:false},pan=HL.panel({...o,p,pre,rec:norec?false:rec,at:m=>({rec:norec?false:{...rec,code:!!m.did.code},...(o.at?o.at(m):{})}),hide:hid,init:()=>{const m=M=HL.new(o.kind,o.m||{});if(o.warm)HL.step(m,o.warm);if(o.ready)o.ready(m);m.did={};m.found=[];m.tell=(k,l,t)=>{const h=`<b>${l}.</b> ${t}`,f=m.found.find(f=>f[0]===k);if(f&&f[1]===h)return;m.did[k]=1;m.found=m.found.filter(f=>f[0]!==k).concat([[k,h]]);notes()};return m},
  reads:m=>o.see(m).concat(o.checks.filter(c=>c.read&&m.did[c.k]).map(c=>[c.read[0],say(c.read[1],m),c.read[2]&&c.read[2](m)])),
  note:m=>o.part&&o.part(m)||m.last||o.arrive,groups:m=>[["Check something",o.checks.map(c=>["k_"+c.k,c.l,{on:!!m.did[c.k],say:HL.nar()&&m.lastK===c.k&&m.lastT}])]].concat(o.ctl?o.ctl(m):[["Thermostat",[["t_on",`Call for heat`,{on:m.V.set>=70}],["t_off","Turn it down",{on:m.V.set<70}]]]]),
  act:(k,m)=>{if(k==="t_on")m.V.set=o.m&&o.m.V&&o.m.V.set||72;else if(k==="t_off")m.V.set=55;else if(k.startsWith("k_")){m.pick=null;m.said="";const c=o.checks.find(c=>c.k===k.slice(2));m.did[c.k]=1;if(c.run)c.run(m);const t=say(c.say,m);m.lastK=c.k;m.lastT=t;m.last=`<b>${c.l}.</b> ${t}`;m.found=m.found.filter(f=>f[0]!==c.k).concat([[c.k,m.last]]);notes()}else if(o.act)o.act(k,m)}});
 pan.mount(el);const q=c=>el.querySelector(c);q(".lsSee").classList.add("hlSee");
 q(".lsSee").insertAdjacentHTML("beforeend",`<div class="hlW"><div class="group hlF" hidden><h3>What you've found</h3><ul class="cjL hlFl"></ul></div><div class="group hlP"><h3>What's wrong?</h3><select class="casePick" aria-label="What's wrong?"><option value="">Choose...</option>${o.causes.map(([k,n])=>`<option value="${k}">${n}</option>`).join("")}</select><div class="btns"><button type="button" class="btn blue caseCheck">Check</button></div><p class="caseRes" aria-live="polite"></p><div class="hlFx" hidden></div></div></div>`);
 const notes=()=>{q(".hlF").hidden=!M.found.length;q(".hlFl").innerHTML=M.found.map(f=>`<li>${f[1]}</li>`).join("")};
 const res=(c,h)=>{const r=q(".caseRes");r.className="caseRes"+(c?" lsRes "+c:"");r.innerHTML=h};
 el.addEventListener("click",e=>{if(e.target.id===pre+"seeReset"){notes();res("","");q(".hlFx").hidden=true}
  if(e.target.closest(".caseCheck")){const v=q(".casePick").value;if(!v)return res("","Pick a cause first.");
   if(v!==o.ans){q(".hlFx").hidden=true;return res("no","That isn't it. "+say(o.hint,M))}
   if(!proved(M))return res("mid","You may be right, but nothing you've checked proves it yet. Make the check that would settle it, then press Check again.");
   if(!o.fix){res("ok","Right. "+say(o.why,M));return done(true)}
   res("ok","Right. "+say(o.why,M)+" <b>What do you do about it?</b>");const f=q(".hlFx");f.hidden=false;f.innerHTML=`<div class="btns">${o.fix.map((x,i)=>`<button type="button" class="btn ordB" data-fx="${i}">${x[0]}</button>`).join("")}</div><p class="fxR" aria-live="polite"></p>`}
  const b=e.target.closest("[data-fx]");if(b){const x=o.fix[+b.dataset.fx],r=q(".fxR");r.className="fxR lsRes "+(x[1]?"ok":"no");r.innerHTML=x[2];if(x[3])x[3](M);if(x[1])done(true)}})}});
