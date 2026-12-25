// Every lesson page: steps draw, See it responds, every task can be solved with real presses and can't be solved without its proof, no NaN, no phone overflow.
// node ../tests/testlessons.js [part of a file name]   for example: node ../tests/testlessons.js ref-
const {chromium}=require('playwright');const fs=require('fs');const want=process.argv[2]||'';
(async()=>{const b=await chromium.launch();const fails=[];const ok=(c,m)=>{if(!c)fails.push(m)};let solved=0,goals=0,other=0,own=0;const unsolved=[];
const files=fs.readdirSync('.').filter(f=>/^full-lesson-.*\.html$/.test(f)&&f.includes(want));if(!want)ok(files.length>=10,'lesson count '+files.length);
const BAD=/NaN|undefined|Infinity/;
/* runs in the page: look for a way to reach a See it goal, using only values the controls can take */
/* Carlyle service calls and hands-on jobs: what a learner does to prove the cause, or to finish the job */
const PD=['hf','hr','sv0',90,'off',95],CALLS={dreed:PD,gasket:PD,sreed:PD,coil:['hf','hr','coil'],wear:[30,'tap','glass'],flood:[70,'sucl','glass','Levap'],heater:['heat','on',20,'glass','tap'],sw:['on',60,'tap','ops'],oil:['glass'],cond:['disl','Lcond'],phase:['tb','Lcont'],ground:['tb']};
const HANDS=i=>{const A=__ls.L.tasks[i].api,u=(t,q)=>A.use(t,q),a=k=>A.act(k),look=k=>{u('look',k);A.S.zoom=null};['shut','lock','rec'].forEach(a);
 if(__ls.L.tasks[i].hands.id==='vp'){const d=A.S.dmg;for(let n=0;n<7;n++)u('wrench','b'+n);u('pry','head');u('wrench','b7');u('wrench','b6');u('hands','head');look('hg');u('scrape','hg');u('hands','hg');u('jack','plate');u('hands','plate');u('hands','reeds');['plate','reeds','deck'].forEach(look);a('g_'+d);u('scrape','deck');['reeds','pg','plate','hg','head','bolts'].forEach(k=>u('hands',k));A.S.tq=32;[1,6,3,4,0,7,2,5].forEach(n=>u('tq','b'+n))}
 else{u('wrench','cover');['cover','spring','vane'].forEach(k=>u('hands',k));u('wrench','seg');u('hands','seg');u('wrench','head');u('hands','head');look('head');a('r_all');u('hands','head');A.S.tq=32;u('tq','head');u('hands','seg');A.S.tq=5;u('tq','seg');a('v_big');u('hands','spring');u('hands','cover');A.S.tq=18;u('tq','cover')}
 ['vac','open','run'].forEach(a);return !!A.S.fin};
const FIND=i=>{const g=__ls.L.tasks[i].goal,cfg=__ls.L.see.cfg,out={t:g.t,set:!!g.start};if(g.sol)return {...out,sol:g.sol,log:g.sol.length>1};if(!cfg)return {...out,why:'See it is not a K.see'};const model=g.model||cfg.model,t0=performance.now(),late=()=>performance.now()-t0>8000;
 const C=(cfg.sliders||[]).map(([k,l,a,b,st,fmt])=>{const v=[];for(let n=0;a+n*st<=b+1e-9;n++)v.push(+(a+n*st).toFixed(6));return [k,v,fmt||String]}).concat((cfg.checks||[]).map(([k,l])=>[k,[false,true],()=>'']));
 const cls=new Map(),seen=[];let hit=null;const strip=x=>String(x).replace(/<[^>]+>/g,'').replace(/[\d.,\u2212-]+/g,'#');
 const run=S=>{let r;const R=model(S);try{r=g.check(S,R,[{S:{...S},R}])}catch(e){r='ERR '+e.message}if(seen.length<4000)seen.push([S,R]);if(r===true){hit=S;return true}const c=strip(r);if(!cls.has(c)&&cls.size<40)cls.set(c,S);return false};
 const S0={...cfg.init,...g.start};let r0;try{r0=g.check(S0,model(S0),[])}catch(e){r0=0}if(r0===true)out.start=true;
 const intro=(g.t+' '+g.intro).replace(/<[^>]+>/g,''),nums=(intro.match(/\u2212?-?\d+(\.\d+)?/g)||[]).map(x=>+x.replace('\u2212','-'));
 const cands=ends=>C.map(([k,v,fmt])=>[k,[...new Set([S0[k],...v.filter((x,j)=>typeof x==='boolean'||nums.includes(x)||ends&&(j===0||j===v.length-1)||(v.length<=12&&intro.toLowerCase().includes(String(fmt(x)).toLowerCase())))])]]);
 const tryAll=ends=>{let combos=[{}];for(const [k,v] of cands(ends)){const n=[];for(const c of combos)for(const x of v)n.push({...c,[k]:x});combos=n.length>3000?n.filter((_,j)=>j%Math.ceil(n.length/3000)===0):n}
  for(const c of combos){if(run({...S0,...c})||late())break}};tryAll(false);
 const done=new Set();while(!hit&&!late()){const nx=[...cls].reverse().find(([c])=>!done.has(c));if(!nx)break;done.add(nx[0]);for(const [k,v] of C){for(const x of v)if(run({...nx[1],[k]:x})||late())break;if(hit)break}}
 const n0=seen.length;if(!hit&&!late())tryAll(true);
 const diff=S=>Object.fromEntries(Object.entries(S).filter(([k])=>C.some(c=>c[0]===k)));
 if(hit){const R=model(hit);let bare;try{bare=g.check(hit,R,[])}catch(e){bare=false}return {...out,sol:[diff(hit)],log:bare!==true}}
 /* goals that need several logged readings */
 const some=a=>a.filter((_,j)=>j%Math.max(1,Math.floor(a.length/500))===0);let L=some(seen.slice(0,n0)).concat(some(seen.slice(n0))).concat([...cls.values()].map(S=>[S,model(S)])).map(([S,R])=>({S,R}));for(const [k,v] of C)for(const x of v){const S={...S0,[k]:x};L.push({S,R:model(S)})}
 const good=L=>{const e=L[L.length-1];try{return !!e&&g.check(e.S,e.R,L)===true}catch(_){return false}};if(!good(L))return {...out,why:[...cls.keys()].slice(-2).join(' | ').slice(0,160)};
 let step=Math.ceil(L.length/2);while(step>=1){for(let j=0;j<L.length;){const M=L.slice(0,j).concat(L.slice(j+step));if(M.length&&good(M))L=M;else j+=step}if(step===1)break;step=Math.ceil(step/2)}
 return {...out,sol:L.map(e=>diff(e.S)),log:true}};
async function one(f){const p=await b.newPage({viewport:{width:1280,height:900}});const errs=[];p.on('pageerror',e=>errs.push(process.env.STACK?e.stack:e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 /* a real press: down, 100 ms, up. A redraw in between would lose it */
 const press=async(h,x,y)=>{/* to the middle, or the tab bar that stays at the top may cover it */await h.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));const r=await h.boundingBox();if(!r)return false;await p.mouse.move(x??r.x+r.width/2,y??r.y+r.height/2);await p.mouse.down();await p.waitForTimeout(100);await p.mouse.up();return true};
 const isOk=i=>p.evaluate(i=>document.getElementById('lsTk'+i).classList.contains('ok'),i);
 await p.addInitScript(()=>{localStorage.setItem('ls-disc','1')});await p.goto('file://'+process.cwd()+'/'+f);await p.waitForTimeout(250);
 const n=await p.evaluate(()=>__ls.L.steps.length);ok(n>=4&&n<=9,`${f}: ${n} steps`);
 /* lessons that work with the Wiring Board's bench: testwl.js presses everything in them. Here only what every page has to do */
 const bench=await p.evaluate(()=>!!window.__wl);
 if(bench){own++;const at=w=>p.evaluate(()=>document.body.innerText).then(t=>ok(!BAD.test(t)&&t.length>400,`${f} ${w}: ${(t.match(BAD)||['empty'])[0]}`));
  for(let i=0;i<n;i++){await p.evaluate(i=>__ls.showStep(i),i);await p.waitForTimeout(60);await at(`step ${i+1}`)}for(const t of ['see','try'])if(await p.$(`[data-ltab="${t}"]`)){await p.click(`[data-ltab="${t}"]`);await p.waitForTimeout(120);await at(t)}}
 else{for(let i=0;i<n;i++){await p.evaluate(i=>__ls.showStep(i),i);
  const look=()=>p.evaluate(()=>({svg:document.getElementById('lsSvg').innerHTML,txt:document.getElementById('lsStepB').innerText+document.getElementById('lsCtl').innerText}));
  const r=await look();ok(r.svg.length>200,`${f} step ${i+1} empty`);ok(!BAD.test(r.svg+r.txt),`${f} step ${i+1} NaN`);
  for(const c of await p.$$('#lsCtl input[type=range]'))for(const end of ['min','max']){await c.evaluate((e,k)=>{e.value=e[k];e.dispatchEvent(new Event('input',{bubbles:true}))},end);const r=await look();ok(!BAD.test(r.svg+r.txt),`${f} step ${i+1} slider at ${end}: NaN`)}
  for(const c of await p.$$('#lsCtl [data-sev]')){await c.click();const r=await look();ok(!BAD.test(r.svg+r.txt),`${f} step ${i+1} choice: NaN`)}
  /* parts that say they can be tapped: a real press has to do something */
  if(await p.evaluate(()=>!!__ls.L.steps[__ls.ST.step].tap)){await p.evaluate(()=>document.getElementById('lsSvg').scrollIntoView({block:'center'}));
   const at=await p.evaluate(()=>{const o={};for(const e of document.querySelectorAll('#lsSvg [data-p]')){const k=e.dataset.p,r=e.getBoundingClientRect();if(o[k]||!r.width&&!r.height)continue;for(let i=1;i<64&&!o[k];i++){const x=r.x+r.width*((i*7)%16+.5)/16,y=r.y+r.height*((i*5)%8+.5)/8,h=document.elementFromPoint(x,y),q=h&&h.closest('[data-p]');if(q&&q.dataset.p===k)o[k]=[x,y]}}return Object.values(o).slice(0,5)});
   ok(at.length>0,`${f} step ${i+1}: nothing to tap`);let did=false;for(const [x,y] of at){const a=await look();await p.mouse.move(x,y);await p.mouse.down();await p.waitForTimeout(100);await p.mouse.up();const z=await look();did=did||a.svg+a.txt!==z.svg+z.txt}ok(did,`${f} step ${i+1}: tapping does nothing`)}}
 await p.click('[data-ltab="see"]');await p.waitForTimeout(80);
 /* a running panel only reacts as time passes: let half a minute of its own time go by first */
 const txt=()=>p.evaluate(()=>{const s=__ls.L.see,r=s&&s.run;if(r&&r.api){const v=Math.max(...r.speeds.map(x=>x[1]));for(let i=0;i<60;i++)r.step(r.api.S,.05*v);r.api.upd()}return (document.getElementById('seeReads')||document.getElementById('lsSee')).innerText});
 const all=()=>p.evaluate(()=>document.getElementById('lsSee').innerText+((document.getElementById('seeSvg')||{}).innerHTML||''));
 const sl=await p.$$('#lsSee input[type=range]');let moved=sl.length===0;await p.evaluate(()=>{const r=__ls.L.see&&__ls.L.see.run;if(r&&r.prep){r.prep(r.api.S);r.api.upd()}});
 for(const s of sl)for(const end of ['max','min']){const before=await txt();await s.evaluate((e,k)=>{e.value=e[k];e.dispatchEvent(new Event('input',{bubbles:true}))},end);if(before!==await txt())moved=true;ok(!BAD.test(await all()),`${f} See it slider at ${end}: NaN`)}
 ok(moved,`${f} See it sliders change nothing`);
 for(const s of await p.$$('#lsSee [data-sev]')){await s.click();ok(!BAD.test(await all()),`${f} See it choice: NaN`)}
 for(const s of await p.$$('#lsSee select')){for(const v of await s.$$eval('option',o=>o.map(x=>x.value)))await s.selectOption(v);ok(!BAD.test(await all()),`${f} See it list: NaN`)}
 for(const c of await p.$$('#lsSee input[type=checkbox]'))if(await c.isVisible())await c.check();
 ok(!BAD.test(await all()),`${f} See it NaN`);
 const lg=await p.$('#seeLog');if(lg){await lg.click();ok(await p.evaluate(()=>document.querySelectorAll('#seeLogT tr').length>=2),`${f} log row`)}
 const pl=await p.$('#seePlay');if(pl){const rs=await p.$('#seeReset');await rs.click();const a=await all();await press(pl);await p.waitForTimeout(500);await press(pl);ok(a!==await all(),`${f} Run does nothing`)}
 const rs=await p.$('#seeReset');if(rs)await rs.click();
 let miss=[];const set=async(k,v)=>{const r=await p.$(`#lsSee #se_${k}`);if(r){if(await r.evaluate(e=>e.tagName==='SELECT'))await r.selectOption(String(v));else{const got=await r.evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));return +e.value},v);if(Math.abs(got-v)>1e-6)miss.push(`${k}=${v}, the slider can only reach ${got}`)}return}
  const c=await p.$(`#lsSee [data-sec="${k}"]`);if(c){await c.setChecked(!!v);return}const o=await p.$(`#lsSee [data-sev="${k}"][data-v="${v}"]`);ok(!!o,`${f} no control for ${k}=${v}`);if(o)await o.click()};
 await p.click('[data-ltab="try"]');await p.waitForTimeout(80);
 const T=await p.evaluate(()=>__ls.L.tasks.map((t,i)=>({i,ans:t.ans||null,prove:t.prove||null,goal:!!t.goal,way:!!(t.goal&&t.goal.way),items:t.items||null,asks:t.asks?t.asks.map(a=>a[1]):null,drill:!!t.now,call:t.call?[t.call.f,t.call.fix.findIndex(x=>x[1])]:null,hands:!!t.hands,job:!!t.job,plot:!!t.job2,live:t.live||null,byHand:!!t.byHand,own:!!t.own})));ok(T.length>=2,`${f} tasks ${T.length}`);
 for(const t of T){const sel=`#lsTB${t.i}`,nm=`${f} task ${t.i+1}`;
  if(t.ans){const wrong=await p.$$eval(sel+' .casePick option',(o,a)=>o.map(x=>x.value).filter(v=>v&&v!==a),t.ans);
   await p.selectOption(sel+' .casePick',wrong[0]);await p.click(sel+' .caseCheck');ok(!(await isOk(t.i)),`${nm}: a wrong cause is accepted`);
   await p.selectOption(sel+' .casePick',t.ans);await p.click(sel+' .caseCheck');
   if(t.prove)ok(!(await isOk(t.i)),`${nm}: accepted without its proof`);
   for(const a of await p.$$(sel+' .caseAct'))await press(a);await p.click(sel+' .caseCheck');
   ok(await isOk(t.i),`${nm}: not solved by its answer`);if(await isOk(t.i))solved++;
   ok(!BAD.test(await p.evaluate(s=>document.querySelector(s).innerText,sel)),`${nm} NaN`)}
  else if(t.call){const [f,fx]=t.call,pick=async f=>{await p.selectOption(sel+' .c6Pk',f);await p.click(sel+' .c6Ck');return p.evaluate(s=>document.querySelector(s+' .c6Rs').innerText,sel)};
   ok(/haven't proved it/.test(await pick(f)),`${nm}: accepted without its proof`);await p.evaluate(([i,l])=>__ls.L.tasks[i].play(l),[t.i,CALLS[f]]);const other=await p.$$eval(sel+' .c6Pk option',(o,f)=>o.map(x=>x.value).find(v=>v&&v!==f),f);
   ok(/don't show that/.test(await pick(other)),`${nm}: a wrong cause is accepted`);const why=await pick(f);ok(!BAD.test(why),`${nm} NaN`);ok(/what do you do about it/i.test(why),`${nm}: not solved by its answer: ${why.slice(0,120)}`);
   const b=await p.$(`${sel} [data-fx="${fx}"]`);if(b)await press(b);ok(await isOk(t.i),`${nm}: the right repair doesn't finish it`);if(await isOk(t.i))solved++}
  else if(t.hands){const fin=await p.evaluate(HANDS,t.i);ok(fin&&await isOk(t.i),`${nm}: the job doesn't finish`);if(await isOk(t.i))solved++}
  else if(t.drill){const answer=async good=>{const q=await p.evaluate(i=>{const q=__ls.L.tasks[i].now();return {ans:q.ans,opts:!!q.opts,tol:q.tol||0,txt:q.q+q.why+(q.draw||'')}},t.i);ok(!BAD.test(q.txt),`${nm} NaN: ${q.txt.slice(0,80)}`);
    if(q.opts)await press(await p.$(`${sel} .drO[data-i="${good?q.ans:(q.ans?0:1)}"]`));else{await p.fill(sel+' .drIn input',String(good?+q.ans.toFixed(q.tol<.01?4:2):q.ans+q.tol*3+50));await press(await p.$(sel+' .drC'))}};
   await answer(false);ok(!(await isOk(t.i)),`${nm}: a wrong answer counts`);await press(await p.$(sel+' .drX'));
   for(let k=0;k<12&&!(await isOk(t.i));k++){await answer(true);if(!(await isOk(t.i)))await press(await p.$(sel+' .drX'))}
   ok(await isOk(t.i),`${nm}: right answers don't finish it`);if(await isOk(t.i))solved++}
  else if(t.asks){for(const k of t.asks){const s=await p.$(`${sel} .tapS[data-t="${k}"]`);await s.scrollIntoViewIfNeeded();
     const at=await s.evaluate(e=>{const r=e.getBoundingClientRect();for(const fy of [.5,.25,.75,.1,.9])for(const fx of [.5,.25,.75,.1,.9]){const x=r.x+r.width*fx,y=r.y+r.height*fy;if(document.elementFromPoint(x,y)===e)return [x,y]}return null});ok(!!at,`${nm}: spot ${k} is covered`);
     if(at){await p.mouse.move(...at);await p.mouse.down();await p.waitForTimeout(100);await p.mouse.up()}}
   ok(await isOk(t.i),`${nm}: tapping the right spots doesn't finish it`);if(await isOk(t.i))solved++}
  else if(t.live){const {ans,prove,fix}=t.live,pick=async v=>{await p.selectOption(sel+' .casePick',v);await press(await p.$(sel+' .caseCheck'));return p.evaluate(s=>document.querySelector(s+' .caseRes').innerText,sel)},wrong=await p.$$eval(sel+' .casePick option',(o,a)=>o.map(x=>x.value).filter(v=>v&&v!==a),ans);
   await pick(wrong[0]);ok(!(await isOk(t.i)),`${nm}: a wrong cause is accepted`);ok(/nothing you've checked proves it/.test(await pick(ans)),`${nm}: accepted without its proof`);
   const all=await p.$$eval(sel+' [data-run^="k_"]',b=>b.map(x=>x.dataset.run.slice(2)));for(const k of all.filter(k=>!prove.includes(k)))await press(await p.$(`${sel} [data-run="k_${k}"]`));
   ok(/nothing you've checked proves it/.test(await pick(ans)),`${nm}: accepted on checks that don't prove it`);for(const k of prove){const m=t.live.meas&&t.live.meas[k];if(!m){ok(all.includes(k),`${nm}: no check ${k}`);await press(await p.$(`${sel} [data-run="k_${k}"]`));continue}
    /* a measurement with tools in the drawing: put them away, press each spot, let the reading settle */
    const sp=await p.$$(sel+' [data-spd]'),aw=await p.$(sel+' [data-run="away"]');if(sp.length)await press(sp[sp.length-1]);if(aw)await press(aw);
    for(const y of m){const x=y.replace(/^tap:/,'');if(y.includes(':')&&!y.startsWith('go_')){const at=await p.evaluate(([s,x])=>{const e=document.querySelector(`${s} svg [data-p="${x}"]`);if(!e)return null;e.scrollIntoView({block:'center',behavior:'instant'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},[sel,x]);ok(!!at,`${nm}: nothing to tap at ${x}`);if(at){await p.mouse.move(...at);await p.mouse.down();await p.waitForTimeout(100);await p.mouse.up()}}else await press(await p.$(`${sel} [data-run="${x}"]`));await p.waitForTimeout(700)}
    const has=()=>p.evaluate(([i,k])=>!!__ls.L.tasks[i].at().did[k],[t.i,k]);for(let n=0;n<120&&!(await has());n++)await p.waitForTimeout(120);ok(await has(),`${nm}: measuring ${k} gives no result`)}
   const why=await pick(ans);ok(/^Right/.test(why),`${nm}: not solved by its answer: ${why.slice(0,100)}`);
   if(fix>=0){const n=(await p.$$(sel+' [data-fx]')).length;await press(await p.$(`${sel} [data-fx="${(fix+1)%n}"]`));ok(!(await isOk(t.i)),`${nm}: a wrong repair is accepted`);await press(await p.$(`${sel} [data-fx="${fix}"]`))}
   ok(await isOk(t.i),`${nm}: the right cause and repair don't finish it`);if(await isOk(t.i))solved++;ok(!BAD.test(await p.evaluate(s=>document.querySelector(s).innerText,sel)),`${nm} NaN`)}
  else if(t.own){/* a job on a rig with its own panel: next() says whether it is done and what to press now */
   const next=()=>p.evaluate(i=>__ls.L.tasks[i].next(),t.i),sp=await p.$$(sel+' [data-spd]');let q=await next();ok(!q.ok,`${nm}: done before anything is changed`);await press(await p.$(sel+' .kgo'));ok(!(await isOk(t.i)),`${nm}: accepted before anything is done`);if(sp.length)await press(sp[sp.length-1]);
   for(const t0=Date.now();!q.ok&&Date.now()-t0<40000;q=await next()){if(!q.w){await p.waitForTimeout(150);continue}
    if(Array.isArray(q.w)){/* a slider, or the buttons in place of one: [its key, the value] */const [k,v]=q.w,b=await p.$(`${sel} [data-sev="${k}"][data-v="${v}"]`);if(b){await b.click();continue}const r=await p.$(`${sel} input[id$="rn_${k}"]`);ok(!!r,`${nm}: no slider ${k}`);if(!r)break;await r.evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},v);continue}
    const h=await p.$(q.w.startsWith('tap:')?`${sel} svg [data-p="${q.w.slice(4)}"]`:`${sel} [data-run="${q.w}"]`);ok(!!h,`${nm}: nothing to press for ${q.w}`);if(!h)break;await press(h)}
   await press(await p.$(sel+' .kgo'));const msg=await p.evaluate(s=>document.querySelector(s+' .kgr').innerText,sel);ok(!BAD.test(msg),`${nm} answer NaN`);ok(await isOk(t.i),`${nm}: doing the job doesn't finish it: ${msg}`);if(await isOk(t.i))solved++}
  else if(t.byHand){/* play every round the way the board would. byHand(true) lets the waiting time pass at once and says what to press next */
   const q=()=>p.evaluate(i=>__ls.L.tasks[i].byHand(true),t.i);const t0=Date.now();await press((await p.$$(sel+' [data-spd]'))[1]);
   while(!(await isOk(t.i))&&Date.now()-t0<60000){const s=await q();if(!s.k){ok(false,`${nm}: nothing left to press`);break}const h=await p.$(`${sel} [data-run="${s.k}"]`);ok(!!h,`${nm}: no button ${s.k}`);if(h)await press(h)}
   ok(await isOk(t.i),`${nm}: playing it right doesn't finish it: ${await p.evaluate(s=>document.querySelector(s+' .runN').innerText,sel)}`);if(await isOk(t.i))solved++}
  else if(t.items){for(const x of t.items){const left=await p.$$(sel+' .ordB');let hit=null;for(const h of left)if(await h.evaluate((e,x)=>{const d=document.createElement('div');d.innerHTML=x;return e.textContent===d.textContent},x)){hit=h;break}if(hit)await press(hit)}
   ok(await isOk(t.i),`${nm}: the right order doesn't finish it`);if(await isOk(t.i))solved++}
  else if(t.job){const J=()=>p.evaluate(i=>{const J=__ls.L.tasks[i].job();return {c:J.c,air:J.air,txv:J.txv,v:J.txv?J.goal.SC:J.goal.SH,t:J.txv?10:(3*J.wb-80-J.tout)/2}},t.i);const go=async k=>press(await p.$(`${sel} [data-j="${k}"]`));
   await go('end');ok(!(await isOk(t.i)),`${nm}: packing up straight away counts`);if(!(await isOk(t.i)))await go('back');
   await go('plate');await go('filter');let j=await J();if(j.air<90)await go('newf');await p.fill(sel+' .drIn input',String(j.t));await press(await p.$(sel+' .drA .btn'));
   for(let k=0;k<30;k++){j=await J();const off=j.v-j.t;if(Math.abs(off)<=2)break;await go((j.txv?off>0:off<0)?(Math.abs(off)>6?'r8':'r4'):(Math.abs(off)>6?'a8':'a4'))}
   await go('wait');await go('end');ok(await isOk(t.i),`${nm}: a right charge isn't accepted (${JSON.stringify(j)})`);if(await isOk(t.i))solved++;ok(!BAD.test(await p.evaluate(s=>document.querySelector(s).innerText,sel)),`${nm} NaN`)}
  else if(t.plot){const J=()=>p.evaluate(i=>{const J=__ls.L.tasks[i].job2();return {at:J.at,want:J.want,ok:J.ok,r:J.r.t}},t.i);const go=async()=>press(await p.$(sel+' .plC'));
   await go();ok(!Object.keys((await J()).ok).length,`${nm}: a point in the wrong place is accepted`);
   for(const k of ['1','2','5','6']){const g=await p.$(`${sel} [data-drag="${k}"]`);await g.scrollIntoViewIfNeeded();const to=await p.evaluate(([i,s,k])=>{const J=__ls.L.tasks[i].job2(),e=document.querySelector(s+' svg'),q=e.createSVGPoint();q.x=J.G.X(J.want[k][0]);q.y=J.G.Y(J.want[k][1]);const r=q.matrixTransform(e.getScreenCTM());return [r.x,r.y]},[t.i,sel,k]);const c=await (await p.$(`${sel} [data-drag="${k}"] circle`)).boundingBox();
    await p.mouse.move(c.x+c.width/2,c.y+c.height/2);await p.mouse.down();await p.mouse.move((c.x+to[0])/2,(c.y+to[1])/2,{steps:3});await p.mouse.move(to[0],to[1],{steps:3});await p.mouse.up()}
   await go();const j=await J();ok(Object.keys(j.ok).length===4,`${nm}: points dragged to the right place aren't accepted (${JSON.stringify(j)})`);
   for(const good of [0,1]){for(const k of ['NRE','HOC','COP'])await p.fill(`${sel} [data-n="${k}"]`,String(good?Math.round(j.r[k]*100)/100:9));await press(await p.$(sel+' .plF .btn.blue'));ok(good?await isOk(t.i):!(await isOk(t.i)),`${nm}: ${good?"right numbers aren't":'wrong numbers are'} accepted`)}
   if(await isOk(t.i))solved++;ok(!BAD.test(await p.evaluate(s=>document.querySelector(s).innerText,sel)),`${nm} NaN`)}
  else if(t.way){goals++;await p.click(sel+' .kgs');await p.waitForTimeout(150);
   /* the drawing is redrawn while time runs, so find the part and its place in one go, then press there */
   const tapPart=async k=>{const at=await p.evaluate(k=>{const e=document.querySelector(`#seeSvg [data-p="${k}"]`);if(!e)return null;e.scrollIntoView({block:'center',behavior:'instant'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},k);ok(!!at,`${nm}: no part ${k}`);if(at){await p.mouse.move(...at);await p.mouse.down();await p.waitForTimeout(100);await p.mouse.up()}};
   const go=async(k,v)=>{if(k.startsWith('tap:'))return tapPart(k.slice(4));if(v!=null){const r=await p.$(`#rn_${k}`);if(r)return r.evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},v);return press(await p.$(`.runS [data-sev="${k}"][data-v="${v}"]`))}const h=await p.$(`[data-run="${k}"]`);ok(!!h,`${nm}: no button ${k}`);if(h)await press(h)};
   const state=()=>p.evaluate(i=>{const g=__ls.L.tasks[i].goal,S=__see(),c=g.check(S,S,[]);return {ok:c===true,w:g.way(S)}},t.i);let q=await state();if(q.ok)ok(false,`${nm}: the goal is met before anything is changed`);
   const sp=await p.$$('#lsSee [data-spd]');if(sp.length)await press(sp[sp.length-1]);const t0=Date.now();while(!q.ok&&Date.now()-t0<30000){if(q.w)await go(...[].concat(q.w));else await p.waitForTimeout(120);q=await state()}
   await press(await p.$('#lsGoal .kgc'));const msg=await p.evaluate(()=>document.querySelector('#lsGoal .kgr').innerText);ok(!BAD.test(msg),`${nm} answer NaN`);await p.click('[data-ltab="try"]');ok(await isOk(t.i),`${nm}: not reached with the controls: ${msg}`);if(await isOk(t.i))solved++}
  else if(t.goal){goals++;const r=await p.evaluate(FIND,t.i);
   if(r.start)ok(false,`${nm}: the goal is met before anything is changed`);
   if(!r.sol){unsolved.push(`${nm}: "${r.t}" (${r.why})`);await p.click(sel+' .kgo');continue}
   await p.click(sel+' .kgs');if(!r.set){const r0=await p.$('#seeReset');if(r0)await r0.click()}
   for(const S of r.sol){for(const k of Object.keys(S).sort((a,b)=>(typeof S[b]==='boolean')-(typeof S[a]==='boolean')))await set(k,S[k]);if(r.log)await p.click('#seeLog')}
   await press(await p.$('#lsGoal .kgc'));const msg=await p.evaluate(()=>document.querySelector('#lsGoal .kgr').innerText);ok(!BAD.test(msg),`${nm} answer NaN`);await p.click('[data-ltab="try"]');
   ok(await isOk(t.i),`${nm}: works on paper but not with the controls: ${msg} ${JSON.stringify(r.sol).slice(0,200)} ${miss.join(', ')}`);miss=[];if(await isOk(t.i))solved++}
  else{other++;const btn=(await p.$(sel+' .kgo'))||(await p.$(sel+' .btn.blue'));if(btn)await btn.click()}}}
 await p.click('[data-ltab="job"]');ok(await p.evaluate(()=>document.querySelectorAll('#lsJob .lsSrc a').length>=2),`${f} sources`);
 await p.setViewportSize({width:375,height:800});
 for(let i=0;i<n;i++){await p.evaluate(i=>{__ls.showTab('learn');__ls.showStep(i)},i);const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(o<=0,`${f} phone overflow step ${i+1}: ${o}`)}
 for(const t of ['see','try','job']){await p.evaluate(t=>__ls.showTab(t),t);const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(o<=0,`${f} phone overflow ${t} ${o}`)}
 ok(errs.length===0,`${f} errors: ${[...new Set(errs)].join(' | ')}`);await p.close()}
const q=files.slice();await Promise.all(Array.from({length:Math.min(5,files.length)},async()=>{while(q.length){const f=q.shift();try{await one(f)}catch(e){ok(false,`${f}: stopped: ${e.message.split('\n')[0]} (${(e.stack.match(/testlessons\.js:(\d+)/)||[])[1]||''})`)}}}));
console.log((fails.length?'FAIL\n'+fails.sort().join('\n'):`testlessons: all ${files.length} lessons passed`)+`\n${solved} tasks solved by the test, ${other} of a kind it can't solve,${own?` ${own} lessons with a test of their own (testwl.js),`:''} ${unsolved.length} goals it found no way to reach${unsolved.length?':\n '+unsolved.sort().join('\n '):''}`);await b.close();process.exit(fails.length?1:0)})();
