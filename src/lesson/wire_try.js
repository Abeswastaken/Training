/* ============ Tasks with a bench ============
 Each of these gives the mount(el,done) of a task. The question stands on top, the bench on the left, everything to press on the right (on a phone one under the other).
 WL.rounds(o)  several short rounds, other ones each time. n how many, make(i,used) => R, end what stands there when all are done, and the settings of the bench as in WL.bench,
               under what stands under the bench, as in WL.step,
               or scene: a drawing of its own in place of the bench (box, draw, note as in WL.scene). Then R.S is its state, and a press on it gives right({p})
   R: B the board (left out: the one that is there), ask, kind, right(answer,W) => true or a sentence about what is wrong, why the explanation after it, start(W), after(W), fn, leads, keep, hint, way(W) what a test does
      in a scene also tap(p,S,W) what a press on the drawing does when it isn't the answer
   kind  press  a press on the board or on a diagram is the answer: right gets {h what was hit, lad on the ladder diagram}. With R.probe only a press on a part is one, points and lines are there for the meter
         lead   where the leads are is the answer: right is asked each time a reading comes in
         opts   one of R.opts [[key,text]]       multi  any number of them, then Check: right gets a Set of keys
         mark   parts on the drawing that are chosen by pressing them, then Check: right gets a Set of their ids. can: the Set of ids that may be chosen, tip: what to say to a press on any other part
         order  the lines R.opts are pressed in the order in which they happen. R.order: their keys in that order, tip: what to say when one is pressed too early
         num    a number with R.unit             check  only a Check button
         R.acts [[text, f(board or state,W)],…] buttons that do something to the machine before the answer
         R.mark ids of parts the question points at, R.hold what to say when somebody presses the drawing before the answer is given: without it such a press does what it always does
 WL.job(o)     something to wire: J a job as in wire_jobs.js, small its places on a phone
 WL.call(o)    a service call: from ["group cause", ...] another one each time, opts the causes to choose from (all of the group), pull: with the button that takes off the end of a line (on a ladder) */
WL.room=el=>{el.innerHTML=`<div class="wbT"><div class="wbAsk"></div><div class="wbL"></div><div class="wbR"><div class="wbD"></div><div class="wbP"></div></div><div class="wbO" aria-live="polite"></div></div>`;const q=s=>el.querySelector(s);return {ask:q(".wbAsk"),left:q(".wbL"),dock:q(".wbD"),pan:q(".wbP"),out:q(".wbO"),
 /* the start of the task is in sight again */
 top(){const r=q(".wbAsk").getBoundingClientRect(),nav=document.querySelector(".lsTabs"),h=nav?nav.offsetHeight:0;if(r.top<h||r.top>innerHeight-160)scrollBy({top:r.top-h-10,behavior:"smooth"})}}};
WL.res=(c,s)=>`<div class="lsRes ${c}">${WX.nb(s)}</div>`;WL.btns=l=>`<div class="btns">${l.map(([k,t,c])=>`<button type="button" class="btn ${c||""}" data-w="${k}">${t}</button>`).join("")}</div>`;
/* what there is to press for a question */
WL.Q={press:()=>"",lead:()=>"",check:()=>WL.btns([["check","Check","blue"]]),mark:(R,st)=>st.done?"":WL.btns([["check","Check","blue"]]),
 order:(R,st)=>`<div class="ans">${(st.done?R.order.map(k=>R.opts.find(o=>o[0]===k)):R.opts).map(([k,s])=>{const n=st.seq.indexOf(k);return `<button type="button" class="ansB ord${n<0?"":" ok"}" data-w="ord" data-v="${k}"${n<0?"":" disabled"}><i>${n<0?"":n+1}</i><span>${s}</span></button>`}).join("")}</div>`,
 opts:(R,st)=>`<div class="ans">${R.opts.map(([k,s])=>`<button type="button" class="ansB${st.done&&st.v===k?" ok":""}" data-w="opt" data-v="${k}" aria-pressed="${st.v===k}"${st.done?" disabled":""}>${s}</button>`).join("")}</div>`,
 multi:(R,st)=>`<div class="ans">${R.opts.map(([k,s])=>`<button type="button" class="ansB tick" data-w="tick" data-v="${k}" aria-pressed="${st.sel.has(k)}"${st.done?" disabled":""}>${s}</button>`).join("")}</div>${st.done?"":WL.btns([["check","Check","blue"]])}`,
 num:(R,st)=>`<div class="numQ"><span><input type="text" inputmode="decimal" autocomplete="off" aria-label="Your answer" value="${WX.esc(st.v)}"${st.done?" disabled":""}> ${R.unit||""}</span>${st.done?"":`<button type="button" class="btn blue" data-w="check">Check</button>`}</div>`};
WL.rounds=o=>(el,done)=>{const F=WL.room(el),n=o.n||5,used=[];let i=-1,R=null,W=null,st=null;el._t={get R(){return R},get W(){return W},get i(){return i},get st(){return st},n};
 const tx=f=>typeof f==="function"?f(W,st):f||"";
 const head=()=>{F.ask.innerHTML=`<div class="wbN">${o.name||"Round"} ${i+1} of ${n}<span class="wbPip" aria-hidden="true">${Array.from({length:n},(_,k)=>`<i class="${k<i||k===i&&st.done?"ok":k===i?"now":""}"></i>`).join("")}</span></div><div>${WX.nb(tx(R.ask))}</div>`},
  pan=()=>{F.pan.innerHTML=(R.acts&&!st.done?WL.btns(R.acts.map((q,k)=>["act:"+k,q[0],"sm"])):"")+(R.q?`<h3>${R.q}</h3>`:"")+WL.Q[R.kind](R,st)+(R.hint&&!st.done?st.hint?`<p class="wbWhy">${WX.nb(tx(R.hint))}</p>`:`<div class="btns"><button type="button" class="btn sm" data-w="hint">Hint</button></div>`:"")},
  out=h=>{F.out.innerHTML=h||"";if(h&&!WL.wide())F.out.scrollIntoView({block:"nearest",behavior:"smooth"})};
 const right=()=>{st.done=true;if(R.after)R.after(W);marks();if(!o.scene)W.BN.hintLine();head();pan();out(WL.res("ok",`<b>Right.</b> ${tx(R.why)}`)+WL.btns([["next",i===n-1?"Finish":"Next","blue"]]))};
 /* what the question points at, and what has been chosen on the drawing */
 const marks=()=>{if(!R.mark&&R.kind!=="mark")return;W.U.marks=[...(R.mark||[]).filter(p=>!st.sel.has(p)).map(p=>({p,c:"q"})),...(R.kind==="mark"?[...st.sel]:[]).map(p=>({p,c:st.done?"ok":""}))];W.BN.paint(true)};
 const answer=(v,still)=>{if(!R||st.done)return;const r=R.right(v,W);if(r===true)return right();if(still)return;st.miss++;out(WL.res("bad",typeof r==="string"?r:o.no||"Not that one. Look again."))};
 const next=()=>{i++;if(i>=n){i=n-1;F.pan.innerHTML="";out(WL.res("ok",tx(o.end)||`All ${n} right.`)+WL.btns([["again","Again, with others",""]]));F.out.querySelector("button").focus({preventScroll:true});return done(true)}
  R=o.make(i,used,W);st={done:false,miss:0,sel:new Set(),seq:[],v:"",hint:false};
  if(o.scene){if(!W)W=WL.draw(F.left,{...o.scene,S:()=>R.S,tap:(p,S,q)=>{if(st.done)return;if(R.kind==="press")answer({p});else if(R.tap)R.tap(p,S,q)}});else{W.S=R.S;W.draw()}if(R.start)R.start(W);head();pan();out();if(i)F.top();return}
  if(!W)W=WL.bench(F.left,{/* as long as nobody may touch it, the line under the drawing says so, and not what one can do there */hintNow:W=>R&&!st.done&&R.hold||(o.handsOff&&o.handsOff(W)?" ":""),...o,...R.bench,B:R.B,dock:F.dock,fn:R.fn||o.fn,leads:R.leads||o.leads,tap:(h,lad)=>{if(st.done)return false;if(R.kind==="press"){if(R.probe&&(!h||h.k!=="part"))return false;if(h)answer({h,lad});return true}
    if(R.kind==="mark"){const p=h&&h.p;if(p&&R.can.has(p.id)){W.BN.hush();if(st.sel.has(p.id))st.sel.delete(p.id);else st.sel.add(p.id);marks()}else if(p&&R.tip)W.BN.say(R.tip);return true}
    if(R.hold){if(h)W.BN.say(R.hold);return true}return false},on:(k,d)=>{if(k==="note"&&R&&!st.done&&R.kind==="lead")answer(null,true);if(o.on)o.on(k,d,W,st)}}),o.under&&WL.below(W,o);
  else if(R.B&&R.B!==W.M.B)W.set(R.B,{fn:R.fn||o.fn,leads:R.leads||o.leads,keep:R.keep});
  W.U.marks=[];if(R.start)R.start(W);if(W.under)W.under();marks();W.BN.paint(true);W.BN.hintLine();head();pan();out();if(i)F.top()};
 el.addEventListener("click",e=>{const b=e.target.closest("[data-w]");if(!b||b.disabled||!el.contains(b))return;const k=b.dataset.w;
  if(k.startsWith("act:")){R.acts[+k.slice(4)][1](o.scene?W.S:W.M.B,W);if(o.scene)W.draw();else{W.M.B.changed();W.BN.show({stay:true});if(W.under)W.under()}out()}
  else if(k==="next")next();else if(k==="again"){i=-1;used.length=0;next();F.top()}else if(k==="hint"){st.hint=true;pan()}else if(k==="opt"){st.v=b.dataset.v;pan();answer(st.v)}
  else if(k==="ord"){const v=b.dataset.v;if(v!==R.order[st.seq.length]){st.miss++;out(WL.res("bad",R.tip||"Not yet. Something else has to happen before that."));return}st.seq.push(v);if(st.seq.length===R.order.length)right();else{pan();out();const n=F.pan.querySelector('[data-w="ord"]:not(:disabled)');if(n)n.focus({preventScroll:true})}}
  else if(k==="tick"){const v=b.dataset.v;if(st.sel.has(v))st.sel.delete(v);else st.sel.add(v);b.setAttribute("aria-pressed",st.sel.has(v))}
  else if(k==="check"){if(R.kind==="num"){const t=F.pan.querySelector("input").value.trim().replace(",",".").replace("−","-"),x=parseFloat(t);st.v=t;if(!isFinite(x))return out(WL.res("bad","Type a number first."));answer(x)}else answer(R.kind==="multi"||R.kind==="mark"?new Set(st.sel):null)}});
 el.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.tagName==="INPUT"&&F.pan.contains(e.target)){e.preventDefault();const b=F.pan.querySelector('[data-w="check"]');if(b)b.click()}});next()};
/* ---------- something to wire ---------- */
WL.job=o=>(el,done)=>{const J=o.J,F=WL.room(el),/* some have only numbers to set, and no wire to join */wired=!!J.sol.length;let W=null,hint=0,shown=false;const T=el._t={get W(){return W},job:J};
 const board=()=>{const B=WX.mkBoard();WX.jobLoad(B,J);return WL.place(B,o.small)};
 const pan=()=>{const B=W.M.B,set=Object.keys(J.set||{}).map(k=>{const p=B.key(k);return `<div class="setP"><b>${WX.esc(p.label)}</b>${WX.T[p.type].set.filter(s=>J.set[k].includes(s[0])).map(s=>W.BN.setRow(p,s)).join("")}</div>`}).join("");
  F.pan.innerHTML=`${set}${WL.btns([["test","Test it","blue"],["hint","Hint"],["show","Show me"],["over","Start over"]])}${hint?`<ol class="hints">${J.hints.slice(0,hint).map(h=>`<li>${h}</li>`).join("")}</ol>`:""}<p class="wbWhy">${J.sol.length?"The power is off when you start. Join two terminals with a wire, then switch it on or press Test it.":"The power is off when you start, and the keypad needs it. Press a part to get at its card."}</p>`;F.pan.querySelector('[data-w="hint"]').disabled=hint>=J.hints.length};
 const open=()=>{hint=0;shown=false;const B=board();if(!W)W=WL.bench(F.left,{...(wired?{}:{meter:false}),...o,B,dock:F.dock,wire:wired,settable:p=>(J.set||{})[p.k]||[],on:(k,d)=>{if(k==="change"||k==="tune"){W.BN.stopTests();F.out.innerHTML="";if(k==="tune"&&d)pan()}}});else W.set(B);
  W.M.room=W.BN.roomFor(B,C=>WX.jobSolve(C,J));if(wired)W.BN.setTool("wire");W.BN.show();F.ask.innerHTML=`<div>${WX.nb(J.ask)}</div>`;F.out.innerHTML="";pan()};
 el.addEventListener("click",async e=>{const b=e.target.closest("[data-w]");if(!b||b.disabled||!el.contains(b))return;const k=b.dataset.w;
  if(k==="hint"){hint++;pan()}else if(k==="over"){open();F.top()}
  else if(k==="show"){const B=W.M.B;shown=true;W.BN.undoPut();WX.doTo(B,{k:"power",v:false});if(J.sol.some(s=>!WX.jobHas(B,s)))B.wires.filter(w=>!w.lock).forEach(B.cut);if(!WL.wide())F.top();W.BN.showMe(C=>WX.jobSolve(C,J,true),()=>WX.jobTold(B,J))}
  else if(k==="test"){const all=await W.BN.runTests(J.tests,F.out,b);if(all===null)return;const own=!shown;F.out.insertAdjacentHTML("beforeend",all?WL.res("ok",`<b>${own?"It works.":"It works. Now start over and do it without looking."}</b> ${J.done}`):WL.res("bad","Not yet. The lines that failed say what happened."));F.out.lastElementChild.scrollIntoView({block:"nearest",behavior:"smooth"});if(all&&own)done(true)}});open()};
/* ---------- a service call ---------- */
WL.call=o=>(el,done)=>{const F=WL.room(el),from=o.from.map(s=>{const [g,a]=s.split(" "),c=WX.CALLS.find(q=>q.g===g&&q.a===a);if(!c)throw new Error("no call "+s);return c});let W=null,last=null;const C=()=>W?W.M:{};el._t={get W(){return W},get C(){return W.M},call:true,from:o.from,go(i,v){open(from[i],v)}};
 const pan=()=>{const m=C(),X=WX.CAUSES[m.c.s];F.pan.innerHTML=`<h3>What you measured</h3>${WX.readList(m.reads,WX.HOWR)}${m.done?"":`<h3>What is the cause?</h3><div class="ans">${m.opts.map(k=>{const r=m.out[k];return `<button type="button" class="ansB${r?" "+r[0]:""}" data-w="ans" data-v="${k}"${r&&r[0]==="no"?" disabled":""}>${X[k].t}</button>${r&&m.ans===k?`<p class="ansW">${WX.nb(r[1])}</p>`:""}`}).join("")}</div>${WL.btns([["giveup","I give up, show me","sm"]])}`}`};
 const open=(which,v)=>{const l=from.filter(c=>c!==last),c=last=which||WX.pick(l.length?l:from),G=WX.GROUPS[c.g],vi=v===undefined?Math.floor(Math.random()*WX.vary(c.s,c.a)):v,B=WX.callBoard(c,c.a,vi),m={c,vi,seen:new Map(),gauge:[],opts:(o.opts||G.cause).slice().sort(()=>Math.random()-.5),out:{},done:false,fixed:false,ans:null};B.tick(.01);
  if(!W)W=WL.bench(F.left,{h:o.h,view:o.view,pull:o.pull,B,dock:F.dock,sp:G.sp,quiet:(w)=>!w||!w.M.done,settable:p=>C().done?null:/^tstat/.test(p.type)?["mode","fan","sp"]:[],spot:()=>{const Y=WX.SYS[c.s];return Y.spots?Y.spots[Y.foc||0].slice(1):null},spots:()=>WL.wide()?null:WX.SYS[c.s].spots||null,
   reads:b=>{const g=C().c&&WX.GROUPS[C().c.g];return g&&g.see?g.see(b).map(([k,v,f])=>[k,(f||WX.psg)(v)]):[]},on:k=>{const q=C();if(!q||!q.c||q.done)return;if(k==="live"){WX.seeAll(q.B,q.seen);WX.gaugeAt(q)}else if(k==="note"){const h=F.pan.querySelector(".nbB");if(h)h.outerHTML=WX.readList(q.reads,WX.HOWR)}}});
  else{C().done=false;W.S.speed=G.sp||1;W.set(B,{fn:"v"})}
  Object.assign(C(),m);F.ask.innerHTML=`<blockquote class="cust">“${WX.esc(c.c)}”</blockquote><div>${WX.nb(G.at)}</div>`;F.out.innerHTML="";W.BN.strip(true);pan()};
 const solved=own=>{const m=C(),X=WX.CAUSES[m.c.s][m.c.a],t=k=>WX.textOf(X[k],m.vi,m.B,m.c.g);m.done=true;const N=W.BN;N.U.hid=false;N.sync(false);N.closeCard();N.meterShow();N.bar();N.strip(true);N.paint(true);pan();
  F.out.innerHTML=WL.res("ok",`<b>${own?"Solved.":"The answer:"} ${X.t}.</b> ${t("why")}<br><br>${t("fix")}`)+WL.btns([["mend","Repair it","blue"],["again","Another call",""]]);F.out.scrollIntoView({block:"nearest",behavior:"smooth"});if(own)done(true)};
 /* nothing else while an answer is being checked */
 el.addEventListener("click",async e=>{const b=e.target.closest("[data-w]");if(!b||b.disabled||!el.contains(b)||W&&W.busy)return;const k=b.dataset.w,m=C();
  if(k==="again"){open();F.top()}else if(k==="giveup")solved(false);else if(k==="mend"){W.S.speed=WX.SYS[m.c.s].sp||1;const B=WX.callMend(m.c);W.set(B,{keep:true});Object.assign(C(),{done:true});b.remove();if(!WL.wide())F.top()}
  else if(k==="ans"){if(m.done)return;const v=b.dataset.v;W.busy=true;m.ans=v;m.out[v]=["may","Checking it against your readings…"];pan();await new Promise(r=>setTimeout(r,40));/* what one sees at this moment counts as well */if(m.B&&m.seen){WX.seeAll(m.B,m.seen);WX.gaugeAt(m)}let r;try{r=await WX.callJudge(m,v)}finally{W.busy=false}if(r.ok)return solved(true);m.out[v]=r.no?["no",r.no]:["may",r.may];pan()}});open()};
