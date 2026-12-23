// Service call: every visible fault has a complaint, and a call runs, scores and repairs for each fault.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[],fails=[];
const files=process.argv.slice(2).length?process.argv.slice(2):['full.html','fullctl.html','fullheat.html','fullmotor.html','fullboiler.html','fullair.html','fullcomb.html','fullchill.html'];
await Promise.all(files.map(async f=>{
 const p=await b.newPage();p.on('pageerror',e=>errs.push(f+': '+e.message));
 await p.goto('file://'+process.cwd()+'/'+f);await p.waitForTimeout(300);
 const r=await p.evaluate(async()=>{const $=id=>document.getElementById(id);$("discOk")?.click();const R=window.__rt,out=[];
  // tests the learner does on the drawing (no button): how to do each one, by hand on the state
  const onAll=(S,v)=>Object.keys(S.on).forEach(k=>S.on[k]=v),OWN={rest:[S=>{S.tap='sup';onAll(S,false)}],load:[S=>{S.tap='sup';onAll(S,true)}],fin:[S=>{S.tap='fin';onAll(S,true)}],man:[S=>{S.tap='man';onAll(S,true)}],dial:[S=>onAll(S,false)],
   clk:[(S,sim)=>{onAll(S,false);S.on.furn=true;sim.actions.find(a=>a.id==='swgo').act(sim)}],cells:[S=>{S.fire=true},S=>{S.probe='c1'},S=>{S.probe='c2'},S=>{S.probe='c3'},S=>{S.probe='c4'}],blw:[1,2,3,4].map(i=>S=>{S.fire=true;S.bl=false;S.tf=0;S.probe='c'+i}),
   fans:[S=>{S.fans.k=S.fans.b=S.fans.d=false;S.fan='auto';S.fire=false;S.door='closed'},S=>{S.fans.k=S.fans.b=S.fans.d=true}],door:[S=>{S.fans.k=true;S.door='open'}]};
  for(const id of Object.keys(R.SIMS)){(document.querySelector(`[data-sim="${id}"]`)||document.getElementById('sim'+id[0].toUpperCase()+id.slice(1)))?.click();const sim=R.SIMS[id];
   const vis=sim.faults.filter(x=>!sim.hidden.includes(x[0])).map(x=>x[0]);const C=R.svc.C[id]||{};
   const missing=vis.filter(k=>!C[k]),extra=Object.keys(C).filter(k=>!vis.includes(k));
   let bad=[];
   for(const k of vis){const pr=(sim.prove||{})[k];if(sim.checks){if(!pr||!pr.every(x=>sim.checks.some(c=>c[0]===x)))bad.push(k+':no check proves it');if(!C[k]||!C[k][2])bad.push(k+':no proof text')}
    R.svc.start(sim,k);if(!sim.F[k]||sim.call.f[0]!==k)bad.push(k+':notset');R.step(400);
    // without the proving check a right answer costs 10
    const wrongK=vis.find(x=>x!==k);R.svc.guess(sim,wrongK);R.svc.hint(sim);R.svc.guess(sim,k);
    if(sim.call.done!=="won"||sim.call.score!==(pr?50:60)||sim.F[k])bad.push(k+':score'+sim.call.score);
    if(sim.cmp&&!sim.call.cmp)bad.push(k+':no comparison');
    // with it, a clean call scores 100, and the fault's effects on the settings are repaired
    if(pr){R.svc.start(sim,k);R.step(200);const btn=document.querySelector(`[data-chk="${pr[0]}"]`);if(btn)btn.click();else(OWN[pr[0]]||[]).forEach(f=>{f(sim.S,sim);R.step(200,.5)});R.svc.guess(sim,k);if(sim.call.score!==100)bad.push(k+':clean call scored '+sim.call.score)}
    const fx=((C[k]||[])[1]||{}).fx||{};Object.keys(fx.v||{}).forEach(x=>{if(sim.V[x]!==sim.sliders.find(s=>s.k===x).v)bad.push(k+':'+x+' not repaired')})}
   // every one of those own tests gets ticked by doing it
   for(const c of (sim.checks||[]).filter(c=>c[3]===2)){sim.sliders.forEach(s=>sim.V[s.k]=s.v);R.reset(sim);(OWN[c[0]]||[]).forEach(f=>{f(sim.S,sim);R.step(300,.5)});if(!(sim.did||{})[c[0]])bad.push('own test '+c[0]+' never ticked')}
   // UI path
   $("svcNew").click();const nOpt=vis.filter(k=>!(sim.na&&sim.na(k))).length;/* svcStart picks a random fault and setup; sim.na hides faults that do not apply to it (one-pipe steam hides the trap faults) */const ok=!!$("svcPick")&&nOpt>0&&$("svcPick").options.length===nOpt+1;$("svcQuit").click();
   out.push({id,n:vis.length,missing,extra,bad,ui:ok,best:localStorage.getItem("rt-svc-"+id)})}
  return out});
 r.forEach(x=>{console.log(f.padEnd(14),JSON.stringify(x));
  if(!x.n)fails.push(f+' '+x.id+': no visible faults');
  if(x.missing.length||x.extra.length||x.bad.length||!x.ui)fails.push(f+' '+x.id+': '+JSON.stringify({missing:x.missing,extra:x.extra,bad:x.bad,ui:x.ui}))});
 await p.close()}));
console.log('ERR',errs);if(errs.length)fails.push('page errors');
console.log(fails.length?'FAIL\n'+fails.join('\n'):'testsvc: all checks passed');if(fails.length)process.exitCode=1;await b.close()})();
