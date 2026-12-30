// Two things of a page with the same id: the code moves only the first one, and the other stands still (a jet that never shows, water that doesn't flow). Checked at every place of every page.
// From src: node tests/testids.js [part of a path] . A gradient that is there twice, word for word the same, does no harm. SHARD, LESSONS: see walk.js
const {chromium}=require('playwright'),K=require('./walk.js'),list=K.pages(process.argv[2]);let bad=0,did=0;
(async()=>{const b=await chromium.launch(),t0=Date.now();
 await K.run(b,list,async(pg,sim,{p})=>{const seen=new Set();await K.places(p,async lab=>{did++;const r=await p.evaluate(()=>{const m=new Map(),o=[];document.querySelectorAll('[id]').forEach(e=>{if(!m.has(e.id))m.set(e.id,[]);m.get(e.id).push(e)});
   for(const [id,l] of m)if(l.length>1){if(l.every(e=>/^(lineargradient|radialgradient|clippath|filter|pattern|symbol|mask|marker)$/i.test(e.tagName))&&l.every(e=>e.outerHTML===l[0].outerHTML)||l.every(e=>!e.childElementCount&&e.tagName==='g'&&!e.textContent))continue;
    o.push([id,l.length+' times: '+l.slice(0,3).map(e=>e.tagName+' in '+((e.parentElement.closest('[id]')||{}).id||'?')).join(', ')])}return o});
  for(const [id,t] of r)if(!seen.has(id)){seen.add(id);bad++;console.log(pg,sim||'',lab+':','"'+id+'"',t)}},{sim})});
 await b.close();console.log(`${list.length} pages, ${did} places, ${Math.round((Date.now()-t0)/1e3)} s: ${bad||K.bad?bad+K.bad+' to look at':'all good'}`)})();
