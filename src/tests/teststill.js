// Buttons have to stay where they are while a system runs, or a tap hits the one that has moved under the finger. Runs every trainer and every running panel fast, touches nothing, and says which button moved on the screen and what changed its size.
// From src: node tests/teststill.js [part of a path] . W=1280 at a desk (otherwise a phone, 390). SECS=8: how long to watch each one (3). SHARD=1/2
const {chromium}=require('playwright'),K=require('./walk.js'),W=+process.env.W||390,SECS=+process.env.SECS||3,list=K.pages(process.argv[2]);let bad=0,did=0;
const init=()=>{/* Safari doesn't hold the page still by itself when something above gets taller, so do without that here too */document.addEventListener('DOMContentLoaded',()=>document.head.insertAdjacentHTML('beforeend','<style>*{overflow-anchor:none!important}</style>'));
 /* watch(sec): what moved in that time, without anybody touching anything */
 window.__watch=(sec,part)=>new Promise(done=>{const root=()=>document.querySelector(part||'main')||document.body,name=e=>(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):'')||e.tagName.toLowerCase(),out=[],seen=new Set();
  const snap=()=>{const m=new Map();root().querySelectorAll('*').forEach(e=>{if(e.ownerSVGElement||!e.getClientRects().length)return;const r=e.getBoundingClientRect();m.set(e,[r.left,r.top,r.width,r.height])});return m};
  /* what counts is the screen, with the buttons in sight: a page may well scroll along by itself */
  const at=[...root().querySelectorAll('.tabs,.runG,.lsSide .btns,.side .btns,.hxNav')].find(e=>e.getClientRects().length);if(at)at.scrollIntoView({block:'center',behavior:'instant'});
  setTimeout(()=>{let a=snap();const t0=performance.now(),iv=setInterval(()=>{const b=snap();
   for(const [e,r] of b){if(!e.matches('button,input,select,summary')||e.matches('.zoomB'))continue;const o=a.get(e);if(!o||o[1]<0||o[1]>innerHeight)continue;const dx=r[0]-o[0],dy=r[1]-o[1];if(Math.hypot(dx,dy)<2)continue;
    /* the cause: the innermost thing whose size changed, or that came or went */
    const ch=[...b].filter(([x,s])=>{const p=a.get(x);return !x.matches('button,input,select,summary')&&(p?Math.abs(p[3]-s[3])>1||Math.abs(p[2]-s[2])>1:s[3]>1)}).map(x=>x[0]),deep=ch.filter(x=>!ch.some(y=>y!==x&&x.contains(y))).slice(0,3),gone=[...a.keys()].filter(x=>!b.has(x)).slice(0,2);
    const why=deep.map(x=>name(x)+' "'+(x.textContent||'').trim().replace(/\s+/g,' ').slice(0,40)+'" '+(a.get(x)?a.get(x).slice(2).map(Math.round).join('x')+' to '+b.get(x).slice(2).map(Math.round).join('x'):'came')).concat(gone.map(x=>name(x)+' went')).join('; '),key=deep.map(name).join()+gone.map(name).join();if(seen.has(key))continue;seen.add(key);
    out.push(`"${(e.textContent||e.id||e.type).trim().slice(0,24)}" moved ${Math.round(dx)},${Math.round(dy)} after ${((performance.now()-t0)/1000).toFixed(1)} s: ${why||'?'}`)}
   a=b;if(performance.now()-t0>sec*1000){clearInterval(iv);done(out)}},90)},250)})};
(async()=>{const b=await chromium.launch(),t0=Date.now();
 await K.run(b,list,async(pg,sim,{p})=>{const watch=async(lab,s,max,part)=>{did++;(await p.evaluate(([s,part])=>__watch(s,part),[s,part])).slice(0,max).forEach(x=>{bad++;console.log(`${pg} ${lab}: ${x}`)})};
  if(sim){const fast=()=>p.evaluate(()=>{const s=document.getElementById('speed');if(s){s.value=[...s.options].map(o=>o.value).filter(v=>+v<=60).pop();s.dispatchEvent(new Event('change',{bubbles:true}))}});await fast();await p.waitForTimeout(400);await watch(sim,SECS,4);
   /* and with things going wrong: every ready-made scenario, a shorter while */
   const n=await p.evaluate(()=>document.querySelectorAll('[data-sc]').length);for(let i=0;i<n;i++){await p.evaluate(i=>document.querySelectorAll('[data-sc]')[i].click(),i);await fast();await p.waitForTimeout(300);await watch(`${sim}, scenario ${i+1}`,Math.max(1.5,SECS/2),3)}}
  else if(await p.evaluate(()=>!!window.__ls)){const fast=r=>p.evaluate(r=>document.querySelectorAll(r+' .runT').forEach(g=>{const l=g.querySelectorAll('[data-spd]');if(l.length&&g.getClientRects().length)l[l.length-1].click()}),r);
   for(const t of await p.$$eval('[data-ltab]',l=>l.map(x=>x.dataset.ltab)))if(t!=='learn'&&t!=='job'){await p.evaluate(t=>__ls.showTab(t),t);await p.waitForTimeout(350);await fast('#lsMain');await p.waitForTimeout(400);if(t!=='try'){await watch(t,SECS,4);continue}
    /* the jobs in Try it: each one that has a running panel */
    const n=await p.evaluate(()=>__ls.L.tasks?__ls.L.tasks.length:0);for(let i=0;i<n;i++)if(await p.evaluate(i=>!!document.querySelector('#lsTB'+i+' .runG button'),i))await watch('task '+(i+1),SECS/2,3,'#lsTB'+i)}}
  else await watch('page',SECS,4)},{w:W,init});
 await b.close();bad+=K.bad;console.log(`${list.length} pages at ${W} px, ${did} things watched for ${SECS} s, ${Math.round((Date.now()-t0)/1000)} s: ${bad?bad+' to look at':'nothing moved'}`);process.exit(bad?1:0)})();
