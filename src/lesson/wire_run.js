/* ============ The bench in a lesson ============
 WX (wire_pre.js) is the Wiring Board: its model, its drawings and its bench (wire_bench.js). WL puts benches into a lesson page.
 WL.bench(host,o)  a bench inside host. o: B the board, dock where the card of a part opens (default: under the bench), view "board" | "ladder" | "both", views the switch between the two pictures (default true),
                   stack both pictures one under the other, meter false without a meter, fn the dial, leads ["cc.A1","cc.A2"], wire wires can be joined, sp speed, h how high it may be on a wide screen, big false without Enlarge,
                   ref a second board for the ladder diagram, and the hooks of mkBench: tell reads quiet settable breaks tap hit spot spots meterFn. on(kind,data) hears what happens: act, change, note, live, view
                   gives W {BN, S, M, U, set(B,o) another board, got(fn,P,Q,f) the newest reading between two points, off() }
 WL.step(o)        a Learn step with a bench: t, body, make() => the board, todo [[what to do, (W)=>true when it's done]], end what it shows, and the bench's own settings
 WL.see(o)         See it: a ready system (k) or a board (make), with circuits to follow (paths) and things to try (tries)
 WL.rounds(o)      a task of several rounds: need, make(n) => {B, ask, kind, ...}
 WL.job(o)         wire it: a job as in wire_jobs.js      WL.call(o)  a service call: g the group, cause the ones to choose from */
const WL={n:0,all:[],cur:null,wide:()=>matchMedia("(min-width:900px)").matches,calm:matchMedia("(prefers-reduced-motion:reduce)").matches};
/* another place for the parts of a board on a narrow screen: "key x y, key x y" */
WL.place=(B,s)=>{if(s&&!WL.wide())s.split(",").forEach(q=>{const [k,x,y]=q.trim().split(/\s+/),p=B.key(k);p.x=+x;p.y=+y});return B};
WL.html=(p,o)=>{const b=(k,t,c="",x="")=>`<button type="button" class="btn sm ${c}" data-b="${k}" ${x}>${t}</button>`;return `<div class="drawing" data-b="drawing">
 <div class="bBar" data-b="bar" role="toolbar" aria-label="Board">${b("power","Power off","red")}
  <span class="bSeg" data-b="views" role="group" aria-label="Show the board as"${o.views===false||o.stack?" hidden":""}><button type="button" data-v="board">Board</button><button type="button" data-v="ladder">Ladder</button><button type="button" data-v="both" data-b="vBoth" hidden>Both</button></span>
  <span class="bSeg" data-b="tools" role="group" aria-label="What a tap on a terminal does" hidden><button type="button" data-tool="wire">Wire</button><button type="button" data-tool="meter">Meter</button></span>
  <span class="bSp"><span data-b="spots"></span></span><span class="bR">${b("undo","Undo","","hidden")}${b("big","Enlarge","","aria-pressed=\"false\""+(o.big===false?" hidden":""))}</span></div>
 <div class="bBox" data-b="box"><div class="bWrap" data-b="wrap"><svg data-b="board" class="brd" role="group" aria-label="The board"></svg></div><div class="bWrap" data-b="wrapL" hidden><svg data-b="ladder" class="lad" role="group" aria-label="The same circuit as a ladder diagram"></svg></div><div class="bkSay" data-b="say" role="status" hidden></div></div>
 <div class="mtr" data-b="mtr" role="group" aria-label="Multimeter"><div class="lcd" data-b="lcd" aria-live="off"></div><div class="mtrK" aria-hidden="true"><svg viewBox="-34 -34 68 68" data-b="knob"></svg></div>
  <div class="mtrF" role="group" aria-label="What to measure"><button type="button" data-fn="v">Volts</button><button type="button" data-fn="o">Ohms</button><button type="button" data-fn="a">Amps</button><button type="button" data-fn="c">µF</button></div><div class="mtrL" data-b="leads"></div></div>
 <div class="mtrS" data-b="mtrS" role="status"></div><div class="hint" data-b="hint"></div></div>
<p class="wbWatch" data-b="watch" hidden></p><div class="strip"><div class="stLine" data-b="tell"></div><div class="reads" data-b="reads"></div></div>`};
WL.bench=(host,o)=>{const p="wb"+(++WL.n)+"_",root=document.createElement("div"),sh=document.createElement("div"),els={};root.className="bdw wbB"+(o.stack?" stk":"");root.innerHTML=WL.html(p,o);host.appendChild(root);
 sh.className="sheet dock";sh.hidden=true;sh.setAttribute("role","region");sh.setAttribute("aria-labelledby",p+"T");sh.innerHTML=`<button type="button" class="btn x" data-b="sheetX">Close</button><h2 id="${p}T" data-b="sheetT"></h2><div data-b="sheetB"></div>`;els.sheet=sh;(o.dock||root).prepend(sh);
 if(!o.dock)root.append(sh);[...root.querySelectorAll("[data-b]"),...sh.querySelectorAll("[data-b]")].forEach(e=>{els[e.dataset.b]=e});
 const S={view:o.stack?"both":o.view||"board",tool:o.wire?"wire":"meter",paused:false,speed:o.sp||1,card:null,ctab:null},M={B:o.B,reads:[],acts:[],undo:[],room:null},W={S,M,o,root,sheet:sh,zones:[root,sh],p,seen:true,w:0},say=(k,d)=>{if(o.on)o.on(k,d,W);if(W.hear)W.hear(k,d)};
 const share=o.stack?[.56,.44]:[1,1],big=()=>o.h||470,h={at:()=>M,id:p,stack:o.stack,wide:WL.wide,joins:()=>!!o.wire&&!W.shut,meterOn:()=>o.meter!==false,ref:o.ref,
  height:v=>{const k=v===W.BN.VL?share[1]:share[0],r=innerHeight-(o.meter===false?210:300);return WL.wide()?Math.max(o.stack?200:300,Math.min(big()*(o.stack?1.5:1),r)*k):Math.max(o.stack?190:260,Math.min(innerHeight*(o.stack?.8:.52),o.stack?640:440)*k)},
  acted:a=>say("act",a),changed:()=>say("change"),tuned:d=>say("tune",d),noted:e=>say("note",e),live:()=>say("live"),viewed:()=>say("view"),panel:()=>say("panel"),busy:()=>!!W.busy,meter:r=>o.meterFn?o.meterFn(r,W):r};
 ["tell","reads","quiet","settable","breaks","tap","hit","spot","spots","notes"].forEach(k=>{if(o[k])h[k]=(...a)=>o[k](...a,W)});if(!o.reads)h.reads=()=>[];if(!o.tell)h.tell=()=>"";
 /* the bench asks for its height while it is being made */
 W.BN={};const BN=W.BN=WX.mkBench(k=>els[k]||null,S,h);W.U=BN.U;W.MT=BN.MT;W.$=k=>els[k];if(o.nm||!WL.wide())BN.VB.ns=o.nm||1.25;if(o.fn)BN.MT.fn=o.fn;
 if(S.view!=="board"){els.wrap.hidden=S.view==="ladder";els.wrapL.hidden=false;els.box.classList.toggle("two",S.view==="both")}
 W.lead=l=>{BN.U.probes={};if(l){const [a,b]=l.map(s=>WX.jK(M.B,s));Object.assign(BN.U.probes,a?{a}:{},b?{b}:{});BN.MT.next=b?"a":"b"}BN.meterShow();BN.paint(true)};
 /* puts another board on the bench. keep: the same machine again, so the leads stay on */
 W.set=(B,q={})=>{M.B=B;M.reads=[];M.acts=[];M.undo=[];if(q.o)Object.assign(o,q.o);BN.hush();if(q.fn)BN.MT.fn=q.fn;BN.show({stay:q.keep});if(!q.keep)W.lead(q.leads);return W};
 W.got=(fn,P,Q,f)=>WX.mFind(M.B,M.reads,fn,P,Q,f)[0];W.key=k=>M.B.key(k);W.st=k=>M.B.key(k).st;W.v=(k,a,b)=>M.B.v(M.B.key(k),a,b);
 W.watch=t=>{const e=els.watch,s=t||"";if(e._s!==s){e._s=s;e.innerHTML=s;e.hidden=!s}};
 W.off=()=>{WL.all=WL.all.filter(q=>q!==W);if(BN.isBig())BN.big(false);if(WL.eye)WL.eye.unobserve(root);if(WL.size)WL.size.unobserve(root);root.remove();sh.remove()};
 root._w=W;WL.all.push(W);BN.show();W.lead(o.leads);if(o.lit)BN.U.lit=new Set(WX.pathOf(M.B,o.lit));W.w=root.clientWidth;WL.eye.observe(root);WL.size.observe(root);WL.go();return W};
/* only a bench that can be seen runs. One that had no width when it was made, in a tab that was shut, finds its size when it opens */
WL.eye=new IntersectionObserver(l=>l.forEach(e=>{if(e.target._w)e.target._w.seen=e.isIntersecting}),{rootMargin:"60px"});
WL.size=new ResizeObserver(l=>l.forEach(e=>{const W=e.target._w,w=e.target.clientWidth;if(!W||!w||Math.abs(w-W.w)<2)return;W.w=w;W.BN.resize()}));
WL.go=()=>{if(WL.on)return;WL.on=true;let last=0;const loop=t=>{requestAnimationFrame(loop);const dt=Math.min(.1,Math.max(0,(t-last)/1000));last=t;if(!dt||document.hidden)return;WL.all.forEach(W=>{if(W.root.offsetParent&&(W.seen||W.BN.isBig()))W.BN.step(dt,t)})};requestAnimationFrame(loop);
 const at=e=>{const W=WL.all.find(q=>q.zones.some(z=>z.contains(e.target)));if(W)WL.cur=W;return W};
 document.addEventListener("click",e=>{const W=at(e);if(W)W.BN.click(e)});document.addEventListener("pointerdown",at);["input","change"].forEach(n=>document.addEventListener(n,e=>{const W=at(e);if(W)W.BN[n](e)}));
 document.addEventListener("keydown",e=>{if(WL.cur&&WL.cur.root.offsetParent)WL.cur.BN.keys(e)});document.fonts&&document.fonts.ready.then(()=>WL.all.forEach(W=>{if(W.root.offsetParent)W.BN.resize()}))};
/* ---------- a list of things to do, ticked off one after the other ---------- */
WL.todo=(el,W,list,end)=>{let i=0;const out=()=>{el.innerHTML=`<h3>Do this</h3><ol class="wbDo">${list.map((l,k)=>`<li class="${k<i?"ok":k===i?"now":""}"><i aria-hidden="true">${k<i?"✓":k+1}</i><span>${l[0]}</span></li>`).join("")}</ol>${i===list.length&&end?`<p class="lsRes ok">${typeof end==="function"?end(W):end}</p>`:""}`;W.watch(i<list.length?`<b>Do this:</b> ${list[i][0]}`:end?`<b>✓</b> ${typeof end==="function"?end(W):end}`:"")};
 const look=()=>{let n=i;while(i<list.length&&list[i][1](W))i++;if(i!==n)out()};W.todo={now:()=>i<list.length?list[i]:null,at:()=>i};const old=W.hear;W.hear=(k,d)=>{if(old)old(k,d);W.last=k==="tap"?d:W.last;look()};out();look()};
/* ---------- Learn ---------- */
WL.step=o=>({t:o.t,body:o.body,math:o.math,mathT:o.mathT,wb:1,own(el,ctl,dock){const W=WL.bench(el,{...o,B:o.make(),dock,tap:o.tap||(o.pick?(h,v,u,W)=>{W.last=h;const r=o.pick(h,W);W.hear("tap",h);return r!==false}:undefined)});this.W=W;
 if(o.btns){ctl.hidden=false;ctl.innerHTML=`<div class="btns wbBt"></div><div class="wbTd"></div>`;const box=ctl.firstChild;const draw=()=>{box.innerHTML=o.btns(W).map(([k,t,on])=>`<button type="button" class="btn sm" data-w="${k}"${on===undefined?"":` aria-pressed="${!!on}"`}>${t}</button>`).join("")};draw();W.redo=draw;
  box.addEventListener("click",e=>{const b=e.target.closest("[data-w]");if(!b)return;o.press(b.dataset.w,W);draw();const n=box.querySelector(`[data-w="${b.dataset.w}"]`);if(n)n.focus({preventScroll:true});W.hear("btn",b.dataset.w)})}
 W.hear=W.hear||(()=>{});if(o.todo){ctl.hidden=false;const td=ctl.querySelector(".wbTd")||ctl;WL.todo(td,W,o.todo,o.end)}if(o.start)o.start(W);return ()=>W.off()}});
