/* ============ Ladder diagrams in a lesson ============
 WX (lad_in.js … lad_out.js) is the Ladder Builder: its model, its drawing, its bench. WL (wire_run.js, wire_try.js) puts it into a lesson: WL.bench, WL.step, WL.rounds and WL.call work with it as with a wiring board.
 LL.B(Y)         a ladder of the lesson's own, as text: {v, cols, parts, rungs, st, env, pre} as in lad_sys.js. It has been running for pre seconds (1)
 LL.step(o)      WL.step with what most ladders in a lesson want: hop: a reading stays at its point while the other lead rests on the point ref,
                 map: the picture of the voltage along line map (0 the first one), right under the drawing, mapIf(W) when it is there
 LL.map(W,r)     that picture: how high every point of the line lies over the right rail, and the two leads on it
 LL.volts(W)     words for the drawing: the volts of every piece of line, against the right rail
 LL.quiz(k,o)    rounds with the questions of /ladder/ (lad_quiz.js), k their kind: sym find now stop lose order
 LL.time(host,o) a run as a chart that one can drag through: W the bench that shows the moment, make() the ladder at second 0 with all that will happen put off by B.after, T how many seconds,
                 lanes [[name,(B) => it is on],…], sp how fast it plays, at where it starts, say(B,t) a sentence for the moment, on(t) hears where the line stands
 LL.symbols(o)   See it: every symbol there is, and the part it stands for
 LL.volt(o)      See it: a ladder with all its volts written on it, k which one, tries what can be done to it
 LL.tab(rows)    a small table, the first row is its head. With a 1 behind it words stand in it instead of numbers */
const LL={};
LL.B=Y=>WX.loadSys(WX.mkBoard(),{v:24,cols:5,...Y}).settle(Y.pre===undefined?1:Y.pre);
/* the two rails a line lies between: hot and ret are points of them */
LL.rails=(B,r=0)=>{const lo=B.doc.rungs[r].s==="lo",x=lo&&B.parts.find(p=>p.type==="xfmr");if(x)return {hot:"fu:2",ret:x.id+":C",n:["R","C"],v:24};const n=WX.railNames(B.doc.v);return {hot:"ln:"+n[0],ret:"ln:"+n[1],n,v:B.doc.v}};
/* the pieces of a line from left to right: a point of each, from where to where it goes, and the parts between them */
LL.pts=(W,r=0,k=-1)=>{const B=W.M.B,G=W.BN.VB.geo(),w=WX.dRow(B.doc,r,k),l=[],P=[];w.c.forEach((id,i)=>{if(id)l.push({p:B.byId(id),x:G.x(w.f+i+.5)})});
 l.forEach((q,i)=>{if(!i)P.push({key:WX.tkey(q.p.id,"1"),a:G.x(w.f),b:q.x});P.push({key:WX.tkey(q.p.id,"2"),a:q.x,b:i<l.length-1?l[i+1].x:G.x(w.t)})});return {l,P,y:G.y(r,k)}};
LL.map=(W,r=0)=>{const B=W.M.B,V=W.BN.VB,{l,P}=LL.pts(W,r),R=LL.rails(B,r),G=V.geo(),/* in pixels of the screen, so that every point stands right under its place on the drawing, whatever its size */Z=W.BN.ZB,wr=W.$("wrap"),ww=wr.clientWidth||600,off=W.$("board").getBoundingClientRect().left-wr.getBoundingClientRect().left,X=x=>Math.round(((x-Z.box.x)*Z.s+off)*10)/10,on=B.byId("ln").st.on,top=34,bot=106,H=128,full=Math.max(R.v,on?B.between(R.hot,R.ret):0),Y=v=>Math.round((bot-(bot-top)*v/full)*10)/10,N=B.nets().net,C={A:"var(--lsA)",B:"var(--lsB)",S:"var(--bad)",M:"var(--lsM)",N:"var(--muted)"};
 l.forEach(q=>{q.x=X(q.x)});const Q=P.map(q=>({...q,a:X(q.a),b:X(q.b),s:on?V.side(q.key):"N",v:on?B.between(q.key,R.ret):0})),x0=X(G.x0),x1=X(G.x1),T=(x,y,s,c,a)=>`<text class="${c}" x="${x}" y="${y}"${a?` style="text-anchor:${a}"`:""}>${s}</text>`;
 let g=`<path class="ax" d="M${x0} ${Y(full)}H${x1}M${x0} ${bot}H${x1}"/>${T(x0-6,Y(full)+4.5,`${Math.round(full)} V`,"at","end")}${T(x0-6,bot+4.5,"0 V","at","end")}${T(x0,14,`Volts from each point to ${R.n[1]}`,"ti")}`;
 Q.forEach(q=>{g+=`<path class="ar" d="M${q.a} ${bot}V${Y(q.v)}H${q.b}V${bot}Z" fill="${C[q.s]}"/>`});
 /* what lies between two pieces: a step down is what the meter shows across it */
 l.forEach((q,i)=>{const a=Q[i],b=Q[i+1],d=Math.abs(a.v-b.v),u=on?B.between(a.key,b.key):0;g+=`<path class="ax" d="M${q.x} ${bot}v5"/>${T(q.x,bot+18,WX.lNm(q.p),"nm")}`;if(d>1)g+=`<path class="dr" stroke="var(--ink)" d="M${q.x} ${Y(a.v)}V${Y(b.v)}"/>${u>1?T(q.x+(q.x-x0<56?7:-7),(Y(a.v)+Y(b.v))/2+5,`${Math.round(u)} V`,"dv",q.x-x0<56?"start":"end"):""}`});
 Q.forEach(q=>{g+=`<path class="v" stroke="${C[q.s]}"${q.s==="N"&&on?' stroke-dasharray="2 8"':""} d="M${q.a+2} ${Y(q.v)}H${q.b-2}"/>`});
 /* the leads, each at the height of its point */
 const at=k=>{const s=W.U.probes[k];if(!s)return null;const n=N.get(s);let i=Q.findIndex(q=>q.key===s);if(i<0)i=Q.findIndex(q=>N.get(q.key)===n);if(i<0&&N.get(R.hot)===n)i=0;if(i<0&&N.get(R.ret)===n)i=Q.length-1;return i<0?null:{x:(Q[i].a+Q[i].b)/2,v:Q[i].v,i,key:Q[i].key}};
 const a=W.MT.fn==="v"&&at("a"),b=W.MT.fn==="v"&&at("b"),dot=(p,c)=>`<circle cx="${p.x}" cy="${Y(p.v)}" r="7.5" fill="${c}" stroke="#fff" stroke-width="2.2"/><circle cx="${p.x}" cy="${Y(p.v)}" r="9" fill="none" stroke="var(--ink)" stroke-width=".9"/>`;
 if(a&&b){const same=a.i===b.i;if(same){a.x-=10;b.x+=10}const u=on?B.between(a.key,b.key):0,y1=Y(a.v),y2=Y(b.v),s=y2>y1?1:-1;if(Math.abs(y1-y2)>16)g+=`<path class="br" d="M${a.x} ${y1}H${b.x}V${y2-12*s}" stroke-dasharray="none"/><path d="M${b.x} ${y2-9*s}l-5 ${-9*s}h10Z" fill="var(--brass)"/>`;else g+=`<path class="br" d="M${a.x} ${y1}H${b.x}"/>`;
  g+=`<text class="bt" x="${x1}" y="15" style="text-anchor:end">meter: ${Math.round(u)} V</text>`}
 if(a)g+=dot(a,"#23282b");if(b)g+=dot(b,"#cf3526");return `<svg class="lmap" viewBox="0 0 ${ww} ${H}" role="img" aria-label="Volts from each point of the line to ${R.n[1]}">${g}</svg>`};
/* the volts of every piece of line, on the piece */
LL.volts=W=>{const B=W.M.B,V=W.BN.VB,out=[];if(!B.byId("ln").st.on)return out;B.doc.rungs.forEach((g,r)=>{const R=LL.rails(B,r);WX.dRows(B.doc,r).forEach(k=>{const {P,y}=LL.pts(W,r,k);P.forEach((q,i)=>{if(k>=0&&(!i||i===P.length-1))return;const v=B.between(q.key,R.ret),s=V.side(q.key);out.push({x:(q.a+q.b)/2,y,t:String(Math.round(v)),c:s})})})});return out};
/* a reading stays where the lead has been, as long as the other one was on the point ref ("x.C") */
LL.crumbs=(W,ref)=>{const B=W.M.B,N=B.nets().net,c=N.get(WX.jK(B,ref)),m=new Map();W.M.reads.forEach(r=>{if(r.fn!=="v"||r.x===undefined)return;const {a,b}=r.o,q=N.get(a)===c?b:N.get(b)===c?a:null;if(q&&N.get(q)!==c)m.set(N.get(q),{key:q,x:r.x})});return [...m.values()].map(q=>{const p=LL.mid(W,q.key);return p&&{...p,t:String(Math.round(q.x)),c:q.x>5?"A":"B"}}).filter(Boolean)};
/* the middle of the piece of line that a point lies on, where there is room for a word */
LL.mid=(W,key)=>{const B=W.M.B,N=B.nets().net,n=N.get(key);for(let r=0;r<B.doc.rungs.length;r++)for(const k of WX.dRows(B.doc,r)){const {P,y}=LL.pts(W,r,k),q=P.find(q=>N.get(q.key)===n);if(q)return {x:(q.a+q.b)/2,y}}return W.BN.VB.at(key)};
LL.step=o=>{const r=typeof o.map==="number"?o.map:null,st=o.start;return WL.step({near:r!==null,...(r!==null?{under:W=>!o.mapIf||o.mapIf(W)?LL.map(W,r):""}:{}),...o,start(W){if(o.hop)W.BN.VB.tagF=()=>LL.crumbs(W,o.hop);if(o.volts)W.BN.VB.tagF=()=>LL.volts(W);if(W.M.B.doc.rungs.length<3){W.BN.VB.low=W.M.B.doc.rungs.length>1?8:26;W.BN.frame()}if(st)st(W);W.BN.paint(true)}})};

LL.volt=o=>WL.see({paths:[],...o,start(W){W.BN.VB.tagF=()=>LL.volts(W)}});
LL.tab=(l,words)=>`<div class="wbTs${words?"":" ltN"}"><table class="wbTb">${l.map((r,i)=>`<tr>${r.map((c,j)=>i?j||!words?`<td>${c}</td>`:`<th>${c}</th>`:`<td class="hd">${c}</td>`).join("")}</tr>`).join("")}</table></div>`;

/* ---------- the questions of the reading practice ---------- */
LL.svg=q=>`<svg viewBox="${q.box}" aria-hidden="true">${q.svg}</svg>`;
/* the questions say Tap, with a mouse one clicks */
LL.say=s=>WL.tap()==="Tap"||!s?s:s.replace(/\bTap\b/g,"Click").replace(/\btap\b/g,"click");
LL.asR=q=>{const txt=v=>q.why(v||new Set()).filter(Boolean).join("<br>"),R={B:q.B,mark:q.mark||[],tip:LL.say(q.tip),ask:`${q.big?`<div class="lqB">${LL.svg(q.big)}<div>`:""}${q.s?`<div>${q.s}</div>`:""}<div><b>${LL.say(q.q)}</b></div>${q.big?"</div></div>":""}`,why:()=>txt(R.sel),
  start(W){W.ask=true;W.U.rest=true;W.BN.show({stay:true})},after(W){W.ask=false;W.U.rest=false;W.BN.show({stay:true});if(q.after)q.B.after(1.5,()=>q.after(q.B))}};
 const nm=id=>`<b>${WX.lNm(q.B.byId(id))}</b>`;
 if(q.can&&q.one)Object.assign(R,{kind:"press",right:v=>{const p=v.h&&v.h.p;return p&&q.right.has(p.id)?true:p&&!q.can.has(p.id)?R.tip:"Not that one."},way:()=>["pid:"+[...q.right][0]]});
 else if(q.can)Object.assign(R,{kind:"mark",can:q.can,right(s){R.sel=s;const miss=[...q.right].filter(p=>!s.has(p)).length,bad=[...s].filter(p=>!q.right.has(p));if(!s.size)return `${WL.tap()} the parts on the drawing first, then press Check.`;return !miss&&!bad.length?true:`${q.right.size-miss} of ${q.right.size} found${bad.length?`, but ${bad.map(nm).join(" and ")} ${bad.length>1?"don't":"doesn't"} belong there`:""}.`},way:()=>[...q.right].map(id=>"pid:"+id).concat("btn:check")});
 else if(q.list)Object.assign(R,{kind:"order",hold:"First put the lines in their order.",opts:LL.mix(q.list.map((s,i)=>[String(i),s])),order:q.list.map((_,i)=>String(i)),right:()=>true,way:()=>q.list.map((_,i)=>`css:[data-w="ord"][data-v="${i}"]`)});
 else Object.assign(R,{kind:"opts",hold:"First choose one of the answers.",opts:q.opts.map((o,i)=>[String(i),`${o.svg?LL.svg(o):""}${o.t?`<span>${o.t}</span>`:""}`]),right:v=>+v===q.ok});return R};
LL.mix=l=>{const a=l.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.length>1&&a.every((q,i)=>q===l[i])?LL.mix(l):a};
WL.tap=()=>matchMedia("(pointer:coarse)").matches?"Tap":"Click";
/* only: a filter for questions, lv: how hard the first one is */
LL.quiz=(k,o={})=>WL.rounds({n:5,meter:false,power:false,quiet:W=>!!(W&&W.ask),handsOff:W=>!!W.ask,hintNow:W=>W.ask?/^(sym|order)$/.test(k)?" ":`${WL.tap()} a part on the drawing to choose it.`:"",...o,make(i,used){const D=WX.ROUNDS.find(r=>r.k===k);let q=null;for(let j=0;j<200&&!q;j++){q=D.make((o.lv||0)+i);if(q&&(j<150&&used.includes(q.id)||o.only&&!o.only(q)))q=null}used.push(q.id);return LL.asR(q)}});

/* ---------- a run as a chart ---------- */
/* runs the ladder once from start to end: when each lane is on, and a copy of the ladder every two seconds */
LL.rec=o=>{const B=o.make(),snap=[],on=o.lanes.map(()=>[]),dt=.25;B.idle=1;for(let i=0;i*dt<=o.T+1e-6;i++){const t=i*dt;if(i%8===0)snap.push(B.clone());o.lanes.forEach(([,f],j)=>{const v=!!f(B),l=on[j],q=l[l.length-1];if(v&&(!q||q[1]!=null))l.push([t,null]);else if(!v&&q&&q[1]==null)q[1]=t});B.tick(dt)}on.forEach(l=>{const q=l[l.length-1];if(q&&q[1]==null)q[1]=o.T});
 return {on,at(t){const C=snap[Math.min(snap.length-1,Math.floor(t/2+1e-6))].clone(),d=t-C.simT;if(d>1e-6)C.tick(d);return C}}};
LL.clock=t=>t<59.5?`${Math.round(t)} s`:`${Math.floor(Math.round(t)/60)}:${String(Math.round(t)%60).padStart(2,"0")}`;
LL.time=(host,o)=>{const W=o.W,R=LL.rec(o),el=document.createElement("div");el.className="ltm";let w=0,t=o.at||0,run=false,ask=null;const Lh=25,top=30;
 el.innerHTML=`<div class="ltmC"><svg role="img" aria-label="${o.label||"What is on at which moment"}"></svg><input type="range" min="0" max="${o.T}" step="${o.T>200?1:.5}" value="${t}" data-r="time" aria-label="Moment of the run"></div><div class="ltmB"><button type="button" class="btn sm blue" data-play>Play</button><span aria-live="off"></span></div>`;host.append(el);
 const svg=el.querySelector("svg"),inp=el.querySelector("input"),btn=el.querySelector("[data-play]"),say=el.querySelector("span"),H=top+o.lanes.length*Lh+26;let X=null;
 const draw=()=>{const cw=el.clientWidth;if(!cw)return;w=cw;const narrow=w<560,L=narrow?98:128,r=16,pw=w-L-r;X=q=>L+pw*q/o.T;svg.setAttribute("viewBox",`0 0 ${w} ${H}`);const big=o.T>400?120:o.T>150?(narrow?60:30):o.T>60?(narrow?30:15):o.T>25?10:5;
   let g="";for(let q=0;q<=o.T+1e-6;q+=big)g+=`<path class="gr" d="M${X(q)} ${top-3}V${H-24}"/><text class="tk" x="${X(q)}" y="${H-8}" style="text-anchor:middle">${LL.clock(q)}</text>`;
   o.lanes.forEach(([n],i)=>{const y=top+i*Lh;g+=`<text class="ln" x="${L-10}" y="${y+16}" style="text-anchor:end">${n}</text><rect class="ba" x="${L}" y="${y+2}" width="${pw}" height="${Lh-6}" rx="4"/>${R.on[i].map(([a,b])=>`<rect x="${X(a)}" y="${y+2}" width="${Math.max(2,X(b)-X(a))}" height="${Lh-6}" rx="4" fill="${o.lanes[i][2]||"var(--lsA)"}"/>`).join("")}`});
   svg.innerHTML=g+`<g class="hand"><path class="hd" d="M0 ${top-6}V${H-24}"/><rect class="hk" x="-23" y="4" width="46" height="21" rx="6"/><text class="ht" y="19"></text></g>`;
   Object.assign(inp.style,{left:L-17+"px",width:pw+34+"px",top:0,height:(H-20)/H*100+"%"});hand()};
 const hand=()=>{if(!X)return;svg.querySelector(".hand").setAttribute("transform",`translate(${Math.round(X(t)*10)/10} 0)`);svg.querySelector(".ht").textContent=LL.clock(t);inp.setAttribute("aria-valuetext",LL.clock(t));const s=o.say?o.say(W.M.B,t):"";if(say._s!==s){say._s=s;say.innerHTML=s}};
 const hold=on=>{W.S.paused=!on;run=on;btn.textContent=on?"Pause":t>=o.T-.01?"Play it again":"Play";W.S.speed=o.sp||1},go=q=>{t=Math.max(0,Math.min(o.T,q));W.set(R.at(t),{keep:true});hand();if(o.on)o.on(t)};
 inp.addEventListener("input",()=>{if(run)hold(false);t=+inp.value;hand();if(!ask)ask=requestAnimationFrame(()=>{ask=null;go(t);btn.textContent="Play"})});
 btn.addEventListener("click",()=>{if(run)return hold(false);if(t>=o.T-.01){go(0);inp.value=0}hold(true)});
 const sz=new ResizeObserver(()=>{if(Math.abs(el.clientWidth-w)>1)draw()});sz.observe(el);W.S.paused=true;W.set(R.at(t),{keep:true});draw();
 return W.time={el,R,get t(){return t},go(q){hold(false);go(q);inp.value=t},play:hold,/* called while the bench runs */each(){if(!run)return;t=Math.min(o.T,W.M.B.simT);inp.value=t;hand();if(o.on)o.on(t);if(t>=o.T-.01)hold(false)},off(){sz.disconnect()}}};

/* ---------- the book of symbols ---------- */
LL.symbols=o=>({intro:o.intro,mount(el){const T=WX.T,B=WX.mkBoard(),cats=[...new Set(Object.values(T).map(t=>t.cat).filter(Boolean))],kinds=Object.keys(T).filter(k=>T[k].cat);
 /* a contact of a timer looks different for each kind of timer, so both timers lie on this board */
 const c1=B.add("td",0,0,"TD"),c2=B.add("tdo",0,0,"TDO"),list=[];kinds.forEach(k=>{list.push({k,p:{type:k,id:"s"+k,label:T[k].short,st:T[k].init(),x:0,y:0}});if(/^(tno|tnc)$/.test(k))list.push({k:k+"D",p:{type:k,id:"s"+k+"D",label:"TDO",st:T[k].init(),x:0,y:0},late:true})});
 const name=q=>T[q.p.type].name+(/^t(no|nc)$/.test(q.p.type)?q.late?", waits when its coil lets go":", waits when its coil pulls in":""),coil=p=>/^(coil|mo)$/.test(typeof T[p.type].sym==="function"?T[p.type].sym(p,B):T[p.type].sym),sym=q=>LL.svg({svg:WX.ladSymOf(q.p,B,null,coil(q.p)?{}:{}),box:"-30 -30 60 58"});
 const on={};Object.entries(WX.SYS).forEach(([k,Y])=>Y.parts.split("\n").forEach(l=>{const t=l.trim().split(/\s+/)[1];(on[t]=on[t]||new Set()).add(k)}));
 let cat=cats[0],cur=list.find(q=>q.p.type==="no");
 el.innerHTML=`<div class="syT" role="group" aria-label="Kinds of symbols">${cats.map(c=>`<button type="button" class="btn sm" data-cat="${c}">${c}</button>`).join("")}</div><div class="syW"><div class="syG"></div><div class="syC" aria-live="polite"></div></div>`;const G=el.querySelector(".syG"),C=el.querySelector(".syC");
 const card=()=>{const p=cur.p,a=WX.ladArt(p,B,true),c=WX.CARD[p.type]||{},x=k=>{const v=c[k];return typeof v==="function"?v(p,B):v||""},l=[...on[p.type]||[]];C.innerHTML=`<h3>${name(cur)}</h3><div class="syP"><figure>${sym(cur)}<figcaption>on the drawing</figcaption></figure><figure>${a?LL.svg({svg:a.s,box:`-4 -4 ${a.w+8} ${a.h+8}`}):""}<figcaption>the part itself</figcaption></figure></div><p>${x("s")}</p>${WL.wide()?`<p>${x("w")}</p>`:""}${l.length?`<p class="syN">On the Ladder Builder: ${l.slice(0,3).map(k=>`<a href="/ladder/#run/${k}">${WX.SYS[k].n}</a>`).join(", ")}</p>`:""}`};
 const pan=()=>{el.querySelectorAll("[data-cat]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.cat===cat));G.innerHTML=list.filter(q=>T[q.p.type].cat===cat).map(q=>`<button type="button" class="syB" data-sy="${q.k}" aria-pressed="${q===cur}">${sym(q)}<span>${name(q)}</span></button>`).join("")};
 el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.cat){cat=b.dataset.cat;cur=list.find(q=>T[q.p.type].cat===cat);pan();card()}else if(b.dataset.sy){cur=list.find(q=>q.k===b.dataset.sy);G.querySelectorAll("[data-sy]").forEach(q=>q.setAttribute("aria-pressed",q===b));card()}});pan();card()}});
