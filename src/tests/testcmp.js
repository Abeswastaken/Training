// The comparison with a healthy system (fw_plus.js), on every trainer: node tests/testcmp.js [page ...]. Run it in src after python3 build_all.py.
// Each failure, both ends of each slider and each choice of a system: no reading may be NaN, undefined or empty, and with nothing wrong both sides must show the same.
const {chromium}=require('playwright');const path=require('path');
const ROOT=path.resolve(__dirname,'../..'),PAGES=process.argv.slice(2).length?process.argv.slice(2):['refrigeration','heating','airflow','hydronics','hx','chiller','controls'];
(async()=>{const b=await chromium.launch();let bad=0,all=0;
 await Promise.all([0,1,2].map(async()=>{let pg;while(pg=PAGES.shift()){const p=await b.newPage({viewport:{width:1280,height:844}});p.on('pageerror',e=>{bad++;console.log(pg,'ERROR',e.message)});await p.route(/^https?:/,r=>r.abort());await p.addInitScript(()=>['rt','ht','at','bt','xt','cg','ch','ct'].forEach(k=>localStorage.setItem(k+'-disc','1')));await p.goto('file://'+ROOT+'/'+pg+'/index.html');await p.waitForFunction(()=>window.__rt);
  for(const s of await p.evaluate(()=>Object.keys(__rt.SIMS))){const r=await p.evaluate(s=>{const x=document.querySelector(`[data-sim="${s}"]`);if(x)x.click();const sim=__rt.SIMS[s],out=[];let n=0;if(!sim.cmp)return {n,out:['no comparison']};
    const look=(w,f,same)=>{n++;try{const r=__rt.compare(sim,f);r.rows.forEach(q=>{const a=__rt.plain(q.a),b=__rt.plain(q.b);if([a,b].some(t=>!t.trim()||/NaN|undefined|Infinity|null|\[object/.test(t)))out.push(`${w}: ${q.l}: ${a} | ${b}`);else if(same&&q.m!=='eq')out.push(`${w}: nothing is wrong, but ${q.l}: ${a} | ${b}`)})}catch(e){out.push(w+': '+e.message)}};
    const V0={...sim.V},ch=[['',{}]];Object.entries(sim.vsw||{}).forEach(([k,v])=>(typeof v==='number'?[0,1,2]:k==='ref'?['a','l']:['1','2']).forEach(z=>{if(z!==v&&(z!==2||k==='dev'&&s==='xahr'))ch.push([` with ${k}=${z}`,{[k]:z}])}));
    ch.forEach(([t,v])=>{Object.assign(sim.V,V0,v);look('healthy'+t,[],true);sim.faults.forEach(f=>look(f[0]+t,[f[0]]));if(!t)sim.sliders.forEach(q=>{[q.min,q.max].forEach(z=>{if(z==null)return;sim.V[q.k]=z;look(q.k+'='+z,[])});sim.V[q.k]=V0[q.k]})});Object.assign(sim.V,V0);return {n,out:[...new Set(out)]}},s);
   all+=r.n;bad+=r.out.length;console.log(`${pg} ${s}: ${r.n} comparisons, ${r.out.length?r.out.length+' to look at':'fine'}`);r.out.slice(0,8).forEach(x=>console.log('     '+x.slice(0,220)))}
  await p.close()}}));
 console.log(`testcmp: ${all} comparisons, ${bad?bad+' to look at':'all good'}`);await b.close();process.exit(bad?1:0)})();
