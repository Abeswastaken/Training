/* What the search on the home page knows: every system, part, exercise and lesson step, read from the built pages.
   Run it from src after `python3 build_all.py`, then build again so that the home page gets the new list:
     node tests/mkindex.js          writes site_index.json
     node tests/mkindex.js check    says whether site_index.json still fits the pages (testsite.js runs this)
   site_index.json: {pages:{path:{sys:[[name,hash]],parts:[[name,hash,system]],jobs:[[name,hash]],tabs:[[name,hash]],calls:n}},lessons:{path:{id,tasks:n,steps:[title]}}} */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const SRC=path.join(__dirname,'..'),ROOT=path.join(SRC,'..'),FILE=path.join(SRC,'site_index.json');
const TRAIN={refrigeration:0,heating:0,airflow:0,combustion:0,chiller:0,hx:0,controls:0,hydronics:['hyd'],steam:['steam','prv','trp']},BENCH=['wiring','ladder','threephase','motors','pneumatics'];
/* tools: the tab with the parts, the buttons that pick a view of it (data-…) and the buttons of the parts */
const TOOLS={'ph-chart':null,'mini-split':['in','iv','ip'],'carlyle-06d':['cut','','part'],psychrometrics:null,'steam-traps':['cut','','trap'],ecm:['how','','ep'],crosswords:null};

/* these run in the page */
function trainer(only){const plain=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent.trim()},{SIMS,svc}=window.__rt,V=typeof CTV!=='undefined'?CTV:typeof CHV!=='undefined'?{chill:CHV}:{},o={sys:[],parts:[],calls:0},ids=only||Object.keys(SIMS);
 if(typeof HXTABS!=='undefined')HXTABS.forEach(([t,l])=>l.forEach(([id,s,d])=>{const h=Object.keys(HXHASH).find(k=>HXHASH[k][0]===id&&(HXHASH[k][1]||0)===(d||0));o.sys.push([l.length>1?`${t}: ${s}`:s,h])}));
 for(const id of ids){const M=SIMS[id],views=V[id]?Object.keys(V[id]):[''];o.calls+=Object.keys(svc.C[id]||{}).length;if(typeof HXTABS==='undefined'&&ids.length>1)o.sys.push([M.name,'part/'+id]);
  for(const v of views){if(v)o.sys.push([`${M.name}: ${V[id][v][0]}`,`part/${id}//${v}`]);const was=M.view;if(v)M.view=v;const P=M.parts;
   for(const k in P)if(P[k].n&&!o.parts.some(x=>x[0]===plain(P[k].n)))o.parts.push([plain(P[k].n),`part/${id}/${k}${v?'/'+v:''}`,M.name]);if(v)M.view=was}}
 if(typeof CTSEC!=='undefined')for(const k in CTSEC)o.sys.push([document.getElementById(CTSEC[k].btn).textContent.trim(),k]);
 return o}
function bench(){const W=window.__wr||window.__ld||window.__pn,o={sys:[],parts:[],jobs:[],calls:W.CALLS.length},{T,SYS}=W;
 for(const k in SYS){o.sys.push([SYS[k].n,'run/'+k]);const B=W.ready?W.ready(k):(()=>{const B=W.mkBoard();W.loadSys(B,SYS[k]);return B})();
  B.parts.forEach(p=>{const n=T[p.type].name;if(n&&!o.parts.some(x=>x[0]===n))o.parts.push([n,`part/${k}/${p.type}`,SYS[k].n])})}
 W.JOBS.forEach((j,i)=>o.jobs.push([j.n,'build/'+(i+1)]));(W.MTASKS||[]).forEach((j,i)=>o.jobs.push([j.n,'meter/'+(i+1)]));(W.ROUNDS||[]).forEach(r=>o.jobs.push([r.n,'read/'+r.k]));if(W.FIGS)o.jobs.push(['Pipe a 3-way valve','drill/0']);
 return o}
async function tool(rec){const L=window.__ls.L,wait=t=>new Promise(r=>setTimeout(r,t)),o={tabs:L.tabs.map(t=>[t.label,t.id]),parts:[],calls:((window.__ms||window.__c6||{}).CALLS||(window.__ecm||{}).CASES||[]).length};
 if(rec){const [tab,vw,pt]=rec,box=()=>document.getElementById('tab-'+tab),name=b=>{const q=b.cloneNode(true),t=q.querySelector('b');return (t||q).textContent.trim()};window.__ls.showTab(tab);await wait(150);
  const views=vw?[...box().querySelectorAll(`button[data-${vw}]`)].map(b=>[b.getAttribute('data-'+vw),name(b)]):[['','']];
  for(const [v,n] of views){if(v){box().querySelector(`button[data-${vw}="${v}"]`).click();await wait(60)}
   box().querySelectorAll(`button[data-${pt}]`).forEach(b=>{const t=name(b).replace(/^\d+\. /,'');if(!o.parts.some(x=>x[0]===t))o.parts.push([t,`${tab}/${v?`${vw}=${v}/`:''}${pt}=${b.getAttribute('data-'+pt)}`,n])})}}
 return o}

(async()=>{const lessons=[];for(const d of fs.readdirSync(ROOT)){if(d==='src'||d==='boiler-trainer'||!fs.statSync(path.join(ROOT,d)).isDirectory())continue;for(const e of fs.readdirSync(path.join(ROOT,d)))if(fs.existsSync(path.join(ROOT,d,e,'index.html')))lessons.push(d+'/'+e)}
 const out={pages:{},lessons:{}},jobs=[...Object.keys(TRAIN),...BENCH,...Object.keys(TOOLS),...lessons.sort()],b=await chromium.launch();let bad=0;
 const one=async()=>{const p=await b.newPage({viewport:{width:1280,height:900}});await p.route(/^https?:/,r=>r.abort());
  await p.addInitScript(()=>{for(const k of ['ld','wb','tb3','mb','ls','rt','pn'])localStorage.setItem(k+'-disc','1');Math.random=()=>.5});
  for(let q;(q=jobs.shift());){try{await p.goto('file://'+path.join(ROOT,q,'index.html'));
    if(q in TRAIN){await p.waitForFunction(()=>window.__rt);out.pages[q]=await p.evaluate(trainer,TRAIN[q]||null)}
    else if(BENCH.includes(q)){await p.waitForFunction(()=>window.__wr||window.__ld||window.__pn);out.pages[q]=await p.evaluate(bench)}
    else{await p.waitForFunction(()=>window.__ls);if(q in TOOLS)out.pages[q]=await p.evaluate(tool,TOOLS[q]);else out.lessons[q]=await p.evaluate(()=>{const L=window.__ls.L;return {id:L.id,tasks:L.tasks.length,steps:L.steps.map(s=>s.t)}})}
   }catch(e){bad++;console.log('NO',q,e.message.split('\n')[0])}}
  await p.close()};
 await Promise.all([1,2,3,4].map(one));await b.close();
 const sort=o=>Object.fromEntries(Object.keys(o).sort().map(k=>[k,o[k]])),row=o=>Object.entries(o).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n'),txt=`{"pages":{\n${row(sort(out.pages))}\n},"lessons":{\n${row(sort(out.lessons))}\n}}\n`;
 const n=k=>Object.values(out.pages).reduce((s,p)=>s+(Array.isArray(p[k])?p[k].length:p[k]||0),0);
 console.log(`${Object.keys(out.pages).length} pages, ${n('sys')} systems, ${n('parts')} parts, ${n('jobs')} exercises, ${n('calls')} service calls, ${Object.keys(out.lessons).length} lessons, ${Object.values(out.lessons).reduce((s,l)=>s+l.steps.length,0)} steps`);
 if(process.argv[2]==='check'){const was=fs.existsSync(FILE)?fs.readFileSync(FILE,'utf8').split('\n'):[],now=txt.split('\n'),d=now.filter(l=>!was.includes(l)).concat(was.filter(l=>!now.includes(l)));
  if(d.length||bad){d.slice(0,6).forEach(l=>console.log('  '+l.slice(0,160)));console.log('site_index.json is OLD: run node tests/mkindex.js');process.exit(1)}console.log('site_index.json is up to date')}
 else{if(bad)process.exit(1);fs.writeFileSync(FILE,txt);console.log('site_index.json written,',Math.round(txt.length/1024),'KB')}})();
