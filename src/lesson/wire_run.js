/* ============ The bench in a lesson ============
 WX (wire_pre.js) is the Wiring Board: its model, its drawings and its bench (wire_bench.js). WL puts benches into a lesson page.
 WL.bench(host,o)  a bench inside host. o: B the board, dock where the card of a part opens (default: under the bench), view "board" | "sheet" | "ladder", views the pictures one can switch between (default all three, false for none),
                   stack the ladder diagram under the board (row: its circuits side by side on a wide screen, cols: the fewest columns), wipe a handle that pulls the connection diagram over the board (0 to 1: where it starts),
                   meter false without a meter, fns the functions it has ("v a", default all), fn the dial, leads ["cc.A1","cc.A2"], wire wires can be joined, sp speed, h how high it may be on a wide screen, low how small a phone may draw it so that all of it is in sight (0.6), big false without Enlarge,
                   ref a second board for the diagrams: the way it should be wired, and the hooks of mkBench: tell reads quiet settable breaks tap hit spot spots meterFn. on(kind,data,W) hears what happens: act change note live view wipe
                   gives W {BN, S, M, U, set(B,o) another board, read(fn,P,Q) the meter goes there by itself, got(fn,P,Q,f) the newest reading between two points, off() }
 WL.step(o)        a Learn step with a bench: t, body, make() => the board, todo [[what to do, (W)=>true when it's done, how a test does it]] ("what has come out || what to do now": the first half isn't told before), end what it shows, pick(h,W,ladder) a press the step takes for itself,
                   btns (W)=>[[key,text,on]] and press(key,W) buttons over the list (key "-" is a word between them), under(W) a picture under the meter that follows what happens (near: over the meter, right under the drawing), and the bench's own settings
 WL.see(o)         See it: a ready system k with circuits to follow and things to try
 The tasks are in wire_try.js */
const WL=window.__wl={/* also for the tests */X:WX,n:0,all:[],cur:null,wide:()=>matchMedia("(min-width:900px)").matches,calm:matchMedia("(prefers-reduced-motion:reduce)").matches};
/* another place for the parts of a board on a narrow screen: "key x y, key x y" */
WL.place=(B,s)=>{if(s&&!WL.wide())s.split(",").forEach(q=>{const [k,x,y,n]=q.trim().split(/\s+/),p=B.key(k);p.x=+x;p.y=+y;if(n==="-")p.lab=false});return B};
/* a small unit of a lesson's own: parts and wires as in WX.mk, their states, places for a phone, the air around it, and how many seconds it has run already */
WL.board=(parts,wires,st,small,env,t=1)=>{const B=WX.mk(WX.mkBoard(),parts,wires,st);WL.place(B,small);B.env=WX.newEnv(env||{});B.world=WX.machine;return B.settle(t)};
/* a ready system that has run for a while: a fresh copy of it is one clone away */
WL.READY={};WL.ready=k=>(WL.READY[k]||(WL.READY[k]=(()=>{const Y=WX.SYS[k],B=WX.mkBoard();WX.loadSys(B,Y);return B.settle(Y.pre)})())).clone();
/* the functions on the meter: all of them, or those the bench names in o.fns, "o g" */
WL.fns=(o,lad)=>{const l=WX.FNS||[["v","Volts"],["o","Ohms"],["a","Amps"],...(lad?[]:[["c","µF"]])],w=o.fns&&o.fns.split(" ");return w?l.filter(q=>w.includes(q[0])):l};
WL.VIEWS=[["board","Board"],["sheet","Diagram"],["ladder",WX.ladName||"Ladder"]];
WL.html=o=>{const b=(k,t,c="",x="")=>`<button type="button" class="btn sm ${c}" data-b="${k}" ${x}>${t}</button>`,lad=!!WX.ladHooks,vs=lad?[]:o.views===undefined?WX.VWS||["board","sheet","ladder"]:o.views||[];return `<div class="drawing" data-b="drawing">
 <div class="bBar" data-b="bar" role="toolbar" aria-label="${lad?"Ladder":"Board"}">${b("power","Power off","red",o.power===false?"hidden":"")}${o.pull?b("pull","Pull a wire","",'data-a="pullW" aria-pressed="false"'):""}
  <span class="bSeg" data-b="views" role="group" aria-label="Show it as"${o.stack||o.wipe!==undefined||vs.length<2?" hidden":""}>${WL.VIEWS.filter(v=>vs.includes(v[0])).map(v=>`<button type="button" data-v="${v[0]}">${v[1]}</button>`).join("")}<button type="button" data-v="both" data-b="vBoth" hidden>Both</button></span>
  <span class="bSeg" data-b="tools" role="group" aria-label="What a tap on a terminal does" hidden><button type="button" data-tool="wire">Wire</button><button type="button" data-tool="meter">Meter</button></span>
  <span class="bSp"><span data-b="spots"></span></span><span class="bR">${b("undo","Undo","","hidden")}${b("big","Enlarge","","aria-pressed=\"false\""+(o.big===false?" hidden":""))}</span></div>
 <div class="bBox" data-b="box"><div class="bWrap" data-b="wrap"><svg data-b="board" class="${lad?"ldv lad":"brd"}" role="group" aria-label="${lad?"The ladder diagram":"The board"}"></svg></div><div class="bWrap" data-b="wrapL" hidden><svg data-b="ladder" class="lad" role="group" aria-label="The same circuit as a ladder diagram"></svg></div><div class="bkSay" data-b="say" role="status" hidden></div></div>
 <div class="mtr" data-b="mtr" role="group" aria-label="Multimeter"><div class="lcd" data-b="lcd" aria-live="off"></div><div class="mtrK" aria-hidden="true"><svg viewBox="-34 -34 68 68" data-b="knob"></svg></div>
  <div class="mtrF" role="group" aria-label="What to measure">${WL.fns(o,lad).map(([k,t])=>`<button type="button" data-fn="${k}">${t}</button>`).join("")}</div><div class="mtrL" data-b="leads"></div></div>
 <div class="mtrS" data-b="mtrS" role="status"></div><div class="hint" data-b="hint"></div></div>
<p class="wbWatch" data-b="watch" role="status" hidden></p><div class="strip"><div class="stLine" data-b="tell"></div><div class="reads" data-b="reads"></div></div>`};
WL.bench=(host,o)=>{const p="wb"+(++WL.n)+"_",root=document.createElement("div"),sh=document.createElement("div"),els={};root.className="bdw wbB"+(WX.ladHooks?" wbLd":"")+(o.stack?" stk":"")+(o.meter===false?" nom":"")+(WL.fns(o,!!WX.ladHooks).length>4?" f8":"");root.innerHTML=WL.html(o);host.prepend(root);
 sh.className="sheet dock";sh.hidden=true;sh.setAttribute("role","region");sh.setAttribute("aria-labelledby",p+"T");sh.innerHTML=`<button type="button" class="btn x" data-b="sheetX">Close</button><h2 id="${p}T" data-b="sheetT"></h2><div data-b="sheetB"></div>`;els.sheet=sh;if(o.dock)o.dock.prepend(sh);else root.append(sh);
 [...root.querySelectorAll("[data-b]"),...sh.querySelectorAll("[data-b]")].forEach(e=>{els[e.dataset.b]=e});
 const S={view:o.stack?"both":o.view||"board",tool:o.wire?"wire":"meter",paused:false,speed:o.sp||1,card:null,ctab:null},M={B:o.B,reads:[],acts:[],undo:[],room:null},W={S,M,o,root,sheet:sh,zones:[root,sh],p,seen:true,w:0},say=(k,d)=>{if(o.on)o.on(k,d,W);if(W.hear)W.hear(k,d)};
 const h={at:()=>M,id:p,stack:o.stack,low:o.low,wide:WL.wide,power:()=>o.power!==false,joins:()=>!!o.wire&&!W.shut,meterOn:()=>o.meter!==false,ref:o.ref&&(()=>o.ref(W)),
  /* the most a picture may be high, so that board and meter fit on the screen together */
  height:v=>{const lad=v===W.BN.VL,ih=innerHeight,no=o.meter===false;if(WL.wide()&&o.stack){const l=Math.min(360,W.BN.VL.box(16).h);return lad?l:Math.max(340,Math.min(460,ih-(no?300:400)-l))}if(WL.wide())return Math.max(300,Math.min(o.h||480,ih-(no?220:310)));return o.stack?lad?360:Math.max(260,Math.min(420,ih*.5)):Math.max(280,Math.min(ih*(no?.66:.58),560))},
  acted:a=>say("act",a),changed:()=>say("change"),tuned:d=>say("tune",d),noted:e=>say("note",e),live:()=>say("live"),viewed:()=>say("view"),panel:()=>say("panel"),busy:()=>!!W.busy,meter:r=>o.meterFn?o.meterFn(r,W):r,
  /* without a meter a press on a terminal is a press on its part */
  tap:(t,v,u)=>{if(o.tap&&o.tap(t,v===W.BN.VL,u,W))return true;if(o.meter===false&&!o.wire&&t&&(t.k==="term"||t.k==="loose")){if(t.p)W.BN.openCard({p:t.p});return true}return false}};
 ["tell","reads","quiet","settable","breaks","hit","spot","spots","notes","handsOff","hintNow"].forEach(k=>{if(o[k])h[k]=(...a)=>o[k](...a,W)});if(!o.reads)h.reads=()=>[];if(!o.tell)h.tell=()=>"";
 /* the bench asks for its height while it is being made */
 W.BN={};if(WX.mkLad)h.mkLad=WX.mkLad;const BN=W.BN=WX.mkBench(k=>els[k]||null,S,WX.ladHooks?(W.LH=WX.ladHooks({...h,bn:()=>W.BN,draws:()=>false})).hooks:h);if(W.LH)Object.assign(BN.ACT,W.LH.ACTS);W.U=BN.U;W.MT=BN.MT;W.$=k=>els[k];if(o.nm||!WL.wide())BN.VB.ns=o.nm||1.25;if(o.meter===false)BN.VB.noG=true;if(o.fn)BN.MT.fn=o.fn;if(o.cols&&BN.VL)BN.VL.cols=o.cols;if(BN.VL)BN.VL.row=!!o.row&&WL.wide();if(o.stack&&!WL.wide())BN.VL.ts=1.22;
 if(S.view==="sheet")BN.VB.setPaper(0);if(S.view==="ladder"||S.view==="both"){els.wrap.hidden=S.view==="ladder";els.wrapL.hidden=false;els.box.classList.toggle("two",S.view==="both")}
 W.lead=l=>{BN.U.probes={};if(l){const [a,b]=l.map(s=>s&&WX.jK(M.B,s));Object.assign(BN.U.probes,a?{a}:{},b?{b}:{});BN.MT.next=a&&!b?"b":b&&!a?"a":"b"}BN.meterShow();BN.paint(true)};
 /* the meter by itself: read("v","cc.L1","cc.L2") puts the leads there, read("a","cc.T1","co.C",turns) the clamp around that wire. Gives what it shows */
 W.read=(fn,p,q,n=1)=>{BN.MT.fn=fn;if(fn==="a"){const w=WX.mWire(M.B,p,q);BN.MT.wrap=n;W.lead();BN.setClamp(w,BN.VB.mid(w.id))}else{BN.U.clamp=null;W.lead([p,q]);BN.jot()}
  /* a phone moves there too */
  if(!WL.wide()){const m=BN.U.clamp,l=m?[[m.x-150,m.y-90,m.x+150,m.y+150]]:W.LH?[p,q].map(s=>{const u=BN.VB.at(WX.jK(M.B,s));return [u.x-70,u.y-60,u.x+70,u.y+60]}):[p,q].map(s=>{const P=M.B.key(s.split(".")[0]),t=WX.T[P.type];return [P.x-40,P.y-50,P.x+t.w+40,P.y+t.h+40]}),[x,y,X,Y]=[0,1,2,3].map(i=>Math[i<2?"min":"max"](...l.map(b=>b[i])));BN.ZB.show({x,y,w:X-x,h:Y-y},1.7)}return BN.readNow()};
 /* puts another board on the bench. keep: the same machine again, so the leads stay on */
 W.set=(B,q={})=>{M.B=B;M.reads=[];M.acts=[];M.undo=[];if(q.o)Object.assign(o,q.o);BN.hush();if(q.fn)BN.MT.fn=q.fn;BN.show({stay:q.keep});if(!q.keep)W.lead(q.leads);return W};
 W.got=(fn,P,Q,f)=>WX.mFind(M.B,M.reads,fn,P,Q,f)[0];W.key=k=>M.B.key(k);W.st=k=>M.B.key(k).st;W.v=(k,a,b)=>M.B.v(M.B.key(k),a,b);W.lit=s=>{BN.U.lit=s?new Set(WX.pathOf(M.B,s)):null;BN.paint(true)};
 W.watch=t=>{const e=els.watch,s=t||"";if(e._s!==s){e._s=s;e.innerHTML=s;e.hidden=!s}};
 /* how the meter lies depends on the width of the bench: as on a phone, in two rows, in one */
 W.fit=()=>{const k=W.w<560?"s":W.w<900?"m":"l";["s","m","l"].forEach(c=>root.classList.toggle(c,c===k))};
 W.off=()=>{WL.all=WL.all.filter(q=>q!==W);if(BN.isBig())BN.big(false);WL.eye.unobserve(root);WL.size.unobserve(root);root.remove();sh.remove()};
 root._w=W;WL.all.push(W);W.w=root.clientWidth;W.fit();BN.show();W.lead(o.leads);if(o.lit)W.lit(o.lit);if(o.wipe!==undefined)WL.wipe(W,o.wipe,say);WL.eye.observe(root);WL.size.observe(root);WL.go();return W};
/* only a bench that can be seen runs. One that had no width when it was made, in a tab that was shut, finds its size when it opens */
WL.eye=new IntersectionObserver(l=>l.forEach(e=>{if(e.target._w)e.target._w.seen=e.isIntersecting}),{rootMargin:"60px"});
WL.size=new ResizeObserver(l=>l.forEach(e=>{const W=e.target._w,w=e.target.clientWidth;if(!W||!w||Math.abs(w-W.w)<2)return;W.w=w;W.fit();W.BN.resize();if(W.wipeTo)W.wipeTo(W.wf)}));
WL.go=()=>{if(WL.runs)return;WL.runs=true;matchMedia("(min-width:900px)").addEventListener("change",()=>WL.all.forEach(W=>{if(W.seat)W.seat()}));let last=0;const loop=t=>{requestAnimationFrame(loop);const dt=Math.min(.1,Math.max(0,(t-last)/1000));last=t;if(!dt||document.hidden)return;WL.all.forEach(W=>{if(!W.root.offsetParent||!W.seen&&!W.BN.isBig())return;W.BN.step(dt,t);/* a chart runs along (LL.time) */if(W.time)W.time.each();/* a thing to do can be done by time alone: a relay that pulls in, a card that opened */if((W.todo||W.under||W.o.each)&&(W.tk=(W.tk||0)+dt)>.12){W.tk=0;if(W.o.each)W.o.each(W);if(W.under)W.under();if(W.todo)W.todo.look()}})};requestAnimationFrame(loop);
 const at=e=>{const W=WL.all.find(q=>q.zones.some(z=>z.contains(e.target)));if(W)WL.cur=W;return W};
 document.addEventListener("click",e=>{const W=at(e);if(W)W.BN.click(e)});document.addEventListener("pointerdown",at);["input","change"].forEach(n=>document.addEventListener(n,e=>{const W=at(e);if(W)W.BN[n](e)}));
 document.addEventListener("keydown",e=>{if(WL.cur&&WL.cur.root.offsetParent)WL.cur.BN.keys(e)});document.fonts&&document.fonts.ready.then(()=>WL.all.forEach(W=>{if(W.root.offsetParent)W.BN.resize()}))};
/* ---------- a handle that pulls the connection diagram over the board: left of it the board, right of it its drawing ---------- */
WL.wipe=(W,f,say)=>{const V=W.BN.VB,svg=W.$("board"),g=document.createElementNS("http://www.w3.org/2000/svg","g");g.setAttribute("class","wipe");g.setAttribute("role","slider");g.setAttribute("tabindex","0");g.setAttribute("aria-label","How much of the picture is the unit, how much its drawing");g.setAttribute("aria-valuemin","0");g.setAttribute("aria-valuemax","100");
 g.innerHTML=`<path class="wl"/><g class="wk"><circle class="wh" r="34"/><circle class="wc" r="20"/><path class="wa" d="M-6 -7L-13 0L-6 7M6 -7L13 0L6 7"/></g>`;svg.appendChild(g);const line=g.querySelector(".wl"),knob=g.querySelector(".wk");W.wmin=W.wmax=f;
 W.wipeTo=v=>{const b=V.view;W.wf=v=Math.max(0,Math.min(1,v));V.setPaper(v<.04?0:v>.96?1:v);const x=Math.max(b.x+24,Math.min(b.x+b.w-24,b.x+b.w*v)),y=b.y+b.h*.5;line.setAttribute("d",`M${x} ${b.y}V${b.y+b.h}`);knob.setAttribute("transform",`translate(${x} ${y})`);g.setAttribute("aria-valuenow",Math.round(v*100));W.wmin=Math.min(W.wmin,v);W.wmax=Math.max(W.wmax,v);say("wipe",v)};
 const move=e=>{const u=W.BN.ZB.at(e.clientX,e.clientY),b=V.view;W.wipeTo((u.x-b.x)/b.w)};let on=null;
 knob.addEventListener("pointerdown",e=>{if(e.button)return;e.stopPropagation();e.preventDefault();on=e.pointerId;try{knob.setPointerCapture(on)}catch(_){}g.classList.add("on")});
 knob.addEventListener("pointermove",e=>{if(e.pointerId!==on)return;e.stopPropagation();move(e)});["pointerup","pointercancel"].forEach(n=>knob.addEventListener(n,e=>{if(e.pointerId!==on)return;e.stopPropagation();on=null;g.classList.remove("on")}));knob.addEventListener("touchstart",e=>e.preventDefault(),{passive:false});
 g.addEventListener("keydown",e=>{const d={ArrowLeft:-.05,ArrowRight:.05,Home:-1,End:1}[e.key];if(!d)return;e.preventDefault();e.stopPropagation();W.wipeTo(W.wf+d)});W.wipeTo(f)};
/* ---------- a list of things to do, ticked off one after the other ---------- */
WL.todo=(el,W,list,end)=>{let i=0;const fin=()=>WX.nb(typeof end==="function"?end(W):end),/* "what the line before has shown || what to do": the first half appears when it's time for it */tx=k=>{const q=list[k][0],[a,b]=(typeof q==="function"?q(W):q).split("||");return WX.nb(b?(k<=i?a.trim()+" ":"")+b.trim():a)},out=()=>{el.innerHTML=`<h3>Do this</h3><ol class="wbDo">${list.map((l,k)=>`<li class="${k<i?"ok":k===i?"now":""}"><i aria-hidden="true">${k<i?"✓":k+1}</i><span>${tx(k)}</span></li>`).join("")}</ol>${i===list.length&&end?`<p class="lsRes ok">${fin()}</p>`:""}`;W.watch(i<list.length?`<b>Do this:</b> ${tx(i)}`:end?`<b>✓</b> ${fin()}`:"")};
 const look=()=>{let n=i;while(i<list.length&&list[i][1](W)){i++;W.last=null}if(i!==n){out();/* some buttons are there for one line only */if(W.redo)W.redo()}};W.todo={get i(){return i},list,look};const old=W.hear;W.hear=(k,d)=>{if(old)old(k,d);if(k==="tap")W.last=d;look()};out();look()};
/* the newest reading of the clamp around the wire between these two terminals, and its amps */
WL.amp=(W,a,b,f)=>{const w=WX.mWire(W.M.B,a,b);return [...W.M.reads].reverse().find(r=>r.fn==="a"&&r.w===w.id&&r.x!==undefined&&(!f||f(r)))};WL.amps=r=>r.x/(r.o.wrap||1);
/* the card of this part is open */
WL.card=k=>W=>!!(W.S.card&&W.S.card.p&&W.S.card.p.k===k);
/* the leads rest on these two points now, whichever way round */
WL.on=(a,b)=>W=>{const {a:x,b:y}=W.U.probes;if(!x||!y||W.MT.fn==="a")return false;const N=W.M.B.nets().net,at=s=>N.get(WX.jK(W.M.B,s)),p=N.get(x),q=N.get(y),A=at(a),B=at(b);return p===A&&q===B||p===B&&q===A};
/* ---------- Learn ---------- */
/* what stands under the bench and fills in while things run: o.under(W) => html. near: right under the drawing, over the meter */
WL.below=(W,o)=>{const e=document.createElement("div");e.className="wbUn";W.$(o.near?"box":"drawing").after(e);W.under=()=>{const h=o.under(W);if(e._h!==h){e._h=h;e.innerHTML=h}}};
WL.step=o=>({t:o.t,body:o.body,math:o.math,mathT:o.mathT,wb:1,own(el,ctl,dock){const W=WL.bench(el,{...o,B:o.make(),dock,tap:o.pick?(h,lad,u,W)=>{if(!h)return false;const q={...h,lad},r=o.pick(h,W,lad);W.last=q;W.hear("tap",q);return r}:o.tap});this.W=W;W.hear=()=>{};
 if(o.under)WL.below(W,o);
 WL.side(W,o,ctl);if(W.under)W.under();return ()=>W.off()}});
/* beside a step: its buttons o.btns(W) => [[key,text,on]] with o.press(key,W), and the list of things to do. on: true, false, nothing, or "go" for the one that starts something. Both are left out when the step has none.
 On a phone the buttons stand under the drawing, where one sees what they do. up(key,W): after this one something happens on the drawing that one has to watch, so a phone goes back up to it. They are written again only when they change: a button that is replaced under a finger loses the press */
WL.side=(W,o,ctl)=>{if(o.btns){ctl.hidden=false;ctl.innerHTML=`<div class="btns wbBt"></div><div class="wbTd"></div>`;const box=ctl.firstChild,draw=()=>{const h=o.btns(W).map(([k,t,on])=>k==="-"?`<span class="wbBh">${t}</span>`:`<button type="button" class="btn sm${on==="go"?" blue":""}" data-w="${k}"${on===undefined||on==="go"?"":` aria-pressed="${!!on}"`}>${t}</button>`).join("");if(box._h!==h){box._h=h;box.innerHTML=h}};draw();W.redo=draw;W.seat=()=>WL.wide()?ctl.prepend(box):W.root.querySelector(".wbWatch").before(box);W.seat();
  box.addEventListener("click",e=>{const b=e.target.closest("[data-w]");if(!b)return;o.press(b.dataset.w,W);draw();if(o.up&&!WL.wide()&&o.up(b.dataset.w,W))W.root.scrollIntoView({block:"start",behavior:"smooth"});const n=box.querySelector(`[data-w="${b.dataset.w}"]`);if(n)n.focus({preventScroll:true});W.hear("btn",b.dataset.w)})}
 if(o.start){o.start(W);if(W.redo)W.redo()}if(o.todo){ctl.hidden=false;WL.todo(ctl.querySelector(".wbTd")||ctl,W,o.todo,o.end)}};
/* ---------- See it: a ready system, its circuits, and things that can go wrong with it ---------- */
/* o: k, paths and tries the numbers of those of the system that are shown, or lists of its own, start(W), begin(B) what has happened to the system some time (run seconds, 20) before one looks at it */
WL.see=o=>{let base=null;const ready=()=>{if(!o.begin)return WL.ready(o.k);if(!base){base=WL.ready(o.k);o.begin(base);base.changed();base.settle(o.run||20)}return base.clone()};return {intro:o.intro,mount(el){const Y=WX.SYS[o.k];el.innerHTML=`<div class="wbS"><div class="wbL"></div><div class="lsSide"><div class="wbD"></div><div class="wbC"></div></div></div>`;const box=el.querySelector(".wbC");let path=-1,trial=-1;
 const paths=(o.paths||Y.path.map((_,i)=>i)).map(i=>Y.path[i]),tries=(o.tries||Y.tries.map((_,i)=>i)).map(i=>typeof i==="number"?Y.tries[i]:i),foc=Y.spots&&Y.spots[Y.foc||0];
 const W=WL.bench(el.querySelector(".wbL"),{B:ready(),dock:el.querySelector(".wbD"),view:o.view,sp:Y.sp,leads:Y.pr,h:o.h||520,breaks:()=>true,tell:B=>Y.tell(B),reads:B=>Y.reads(B),spot:()=>foc?foc.slice(1):null,spots:()=>WL.wide()?null:Y.spots||null,pull:o.pull});if(o.start){o.start(W);W.BN.paint(true)}
 const pan=()=>{box.innerHTML=`${paths.length?"<h3>Follow a circuit</h3>":""}<div class="btns wbBt">${paths.map((y,i)=>`<button type="button" class="btn sm" data-path="${i}" aria-pressed="${path===i}">${y[0]}</button>`).join("")}</div>${path>=0?`<p class="wbWhy">${paths[path][1]}</p>`:""}
  <h3>Try this</h3><div class="wbTr">${tries.map((y,i)=>`<button type="button" class="tryB" data-try="${i}" aria-pressed="${trial===i}">${y[0]}</button>${trial===i?`<p class="wbWhy"><b>Watch:</b> ${y[1]}</p>`:""}`).join("")}</div><div class="btns"><button type="button" class="btn sm" data-back>Put it back as it was</button></div>`;
  W.watch(path>=0?`<b>${paths[path][0]}.</b> ${paths[path][1]}`:trial>=0?`<b>${tries[trial][0]}.</b> ${tries[trial][1]}`:"")};
 const fresh=y=>{const B=ready();B.tick(.01);W.S.speed=Y.sp||1;if(y){y[2](B);B.msgs=B.msgs.slice(-1);W.S.speed=y[3]||Y.sp||1;if(y[3]<1)B.after(.7,()=>{if(W.M.B===B)W.S.speed=1})}W.set(B,{keep:true})};
 box.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const up=()=>{if(!WL.wide())W.root.scrollIntoView({block:"start",behavior:"smooth"})};
  if(b.dataset.path!==undefined){const i=+b.dataset.path;path=path===i?-1:i;W.lit(path<0?null:paths[path][2]);pan();if(path>=0)up()}else if(b.dataset.try!==undefined){const i=+b.dataset.try;trial=trial===i?-1:i;path=-1;fresh(trial<0?null:tries[trial]);pan();if(trial>=0)up()}else{trial=path=-1;fresh();pan()}
  const n=b.dataset.path!==undefined?`[data-path="${b.dataset.path}"]`:b.dataset.try!==undefined?`[data-try="${b.dataset.try}"]`:"[data-back]";box.querySelector(n).focus({preventScroll:true})});pan();el._w=W}}};
