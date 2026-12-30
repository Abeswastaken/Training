/* What the search on the home page knows: every system, part, exercise and lesson step, read from the built pages.
   Run it from src after `python3 build_all.py`, then build again so that the home page gets the new list:
     node tests/mkindex.js          writes site_index.json
     node tests/mkindex.js check    says whether site_index.json still fits the pages (testsite.js runs this)
   It also writes part_names.json, the trainers' words for their parts, for a tap on a part in a lesson's drawing: {system:{part:[name, what it is, picture it is in, if there is more than one]}}
   site_index.json: {pages:{path:{sys:[[name,hash]],parts:[[name,hash,system]],jobs:[[name,hash]],tabs:[[name,hash]],calls:n}},lessons:{path:{id,tasks:n,steps:[[title,words]]}}}. The words of a step are the ten that set its text apart from all the other steps, and every one of TERMS that is in it */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const SRC=path.join(__dirname,'..'),ROOT=path.join(SRC,'..'),FILE=path.join(SRC,'site_index.json'),NAMES=path.join(SRC,'part_names.json');
const TRAIN={refrigeration:0,heating:0,airflow:0,combustion:0,chiller:0,hx:0,controls:0,hydronics:['hyd'],steam:['steam','prv','trp']},BENCH=['wiring','ladder','threephase','motors','pneumatics'];
/* tools: the tab with the parts, the buttons that pick a view of it (data-…) and the buttons of the parts */
const TOOLS={'ph-chart':null,'mini-split':['in','iv','ip'],'carlyle-06d':['cut','','part'],psychrometrics:null,'steam-traps':['cut','','trap'],ecm:['how','','ep'],crosswords:null};

/* what somebody would look for, whatever the step is called */
const TERMS=['water hammer','short cycl','pump-down','pump down','leak','recover','vacuum','nitrogen','lockout','legionella','soot','superheat','subcooling','head pressure','suction pressure','rectification','dew point','bubble point','wet bulb','static pressure','voltage drop','short to ground','unloader','oil pressure','non-condensable','glycol','defrost','backflush','scale','cavitat','humidity','relief valve','high limit','rollout','carbon monoxide','orifice','manifold','spillage','draft','condensate','freeze','frozen','iced','frost','fouling','flash gas','flash steam','floodback','slugging','overcharge','undercharge','low charge','restriction','filter drier','sight glass','crankcase heater','burnout','acid','megger','megohm','multimeter','clamp','capacitor','contactor','transformer','overload','phase loss','imbalance','unbalance','locked rotor','inrush','ground fault','thermistor','4-20','0-10 v','setpoint','throttling range','reset','economizer','mixed air','thermostat','anticipator','igniter','flame sensor','cad cell','excess air','oxygen','efficiency','approach','surge','lift','blowdown','drift','makeup','biocide','purge','expansion tank','circulator','air separator','aquastat','low water','gauge glass','hartford','steam trap','bucket','thermostatic','vacuum breaker','pressuretrol','ventilation','filter','duct','register','balancing','fan law','friction rate','total equivalent length','psychrometer','humidifier','evaporative','altitude','elevation','r-410a','r-454b','r-32','r-22','r-134a','r-404a','a2l','reversing valve','txv','eev','piston','compression ratio','valve plate','torque','flare','line set','vfd','carrier frequency','nameplate','service factor','wye','delta','interlock','seal-in','timer','hopscotch','ladder'];
/* these run in the page */
function trainer(only){const plain=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent.trim()},{SIMS,svc}=window.__rt,o={sys:[],parts:[],calls:0,names:{}},ids=only||Object.keys(SIMS);
 if(typeof HXTABS!=='undefined')HXTABS.forEach(([t,l])=>l.forEach(([id,s,d])=>{const h=Object.keys(HXHASH).find(k=>HXHASH[k][0]===id&&(HXHASH[k][1]||0)===(d||0));o.sys.push([l.length>1?`${t}: ${s}`:s,h])}));
 for(const id of ids){const M=SIMS[id],V=M.views,was=M.view,Q=o.names[id]={},add=(k,p,v)=>{const n=p.n&&plain(p.n);if(n&&k!=='view'&&!Q[k])Q[k]=v?[p.n,p.s||'',v]:[p.n,p.s||''];if(n&&k!=='view'&&!o.parts.some(x=>x[0]===n))o.parts.push([n,`part/${id}/${k}${v?'/'+v:''}`,M.name])};o.calls+=Object.keys(svc.C[id]||{}).length;if(typeof HXTABS==='undefined'&&ids.length>1)o.sys.push([M.name,'part/'+id]);
  /* a machine with several pictures: a part goes with the first picture that shows it */
  if(V){for(const v in V){M.view=v;o.sys.push([`${M.name}: ${V[v][0]}`,`part/${id}//${v}`]);const s=M.svg,P=M.parts;for(const k in P)if(s.includes(`data-p="${k}"`))add(k,P[k],v)}M.view=was}
  const P=M.parts;for(const k in P)add(k,P[k])}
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
 const out={pages:{},lessons:{}},names={},jobs=[...Object.keys(TRAIN),...BENCH,...Object.keys(TOOLS),...lessons.sort()],b=await chromium.launch();let bad=0;
 const one=async()=>{const p=await b.newPage({viewport:{width:1280,height:900}});await p.route(/^https?:/,r=>r.abort());
  await p.addInitScript(()=>{for(const k of ['ld','wb','tb3','mb','ls','rt','pn'])localStorage.setItem(k+'-disc','1');Math.random=()=>.5});
  for(let q;(q=jobs.shift());){try{await p.goto('file://'+path.join(ROOT,q,'index.html'));
    if(q in TRAIN){await p.waitForFunction(()=>window.__rt);const {names:n,...o}=await p.evaluate(trainer,TRAIN[q]||null);out.pages[q]=o;Object.assign(names,n)}
    else if(BENCH.includes(q)){await p.waitForFunction(()=>window.__wr||window.__ld||window.__pn);out.pages[q]=await p.evaluate(bench)}
    else{await p.waitForFunction(()=>window.__ls);if(q in TOOLS)out.pages[q]=await p.evaluate(tool,TOOLS[q]);else out.lessons[q]=await p.evaluate(()=>{const L=window.__ls.L,plain=h=>{const d=document.createElement('div');d.innerHTML=String(h||'').replace(/<\/(p|li|td|th|h\d|div)>|<br>/g,' $&');return d.textContent};return {id:L.id,tasks:L.tasks.length,steps:L.steps.map(s=>[s.t,plain(s.body)+' '+plain(s.math)])}})}
   }catch(e){bad++;console.log('NO',q,e.message.split('\n')[0])}}
  await p.close()};
 await Promise.all([1,2,3,4].map(one));await b.close();
 /* words that are in few other steps, and more than once in this one, come first */
 const all=Object.values(out.lessons).flatMap(l=>l.steps),wordsOf=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[µμ]/g,'u').split(/[^a-z0-9-]+/).filter(w=>/^[a-z][a-z0-9-]{2,}$/.test(w)&&!/-$/.test(w)).map(w=>w.length>3&&/[^s]s$/.test(w)?w.slice(0,-1):w),df=new Map();
 all.forEach(s=>new Set(wordsOf(s[1])).forEach(w=>df.set(w,(df.get(w)||0)+1)));
 all.forEach(s=>{const tf=new Map(),own=new Set(wordsOf(s[0]));wordsOf(s[1]).forEach(w=>tf.set(w,(tf.get(w)||0)+1));s[1]=[...tf].filter(([w])=>!own.has(w)&&df.get(w)<all.length/6).map(([w,n])=>[w,(1+Math.log(n))*Math.log(all.length/df.get(w))*(df.get(w)===1?.8:1)]).sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:1)).slice(0,10).map(x=>x[0]).concat(TERMS.filter(t=>new RegExp('(^|[^a-z0-9])'+t,'i').test(s[1])).flatMap(t=>t.split(' '))).filter((w,i,a)=>a.indexOf(w)===i&&!own.has(w)).join(' ')});
 const sort=o=>Object.fromEntries(Object.keys(o).sort().map(k=>[k,o[k]])),row=o=>Object.entries(o).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n'),txt=`{"pages":{\n${row(sort(out.pages))}\n},"lessons":{\n${row(sort(out.lessons))}\n}}\n`,ntxt=`{\n${row(sort(names))}\n}\n`;
 const n=k=>Object.values(out.pages).reduce((s,p)=>s+(Array.isArray(p[k])?p[k].length:p[k]||0),0);
 console.log(`${Object.keys(out.pages).length} pages, ${n('sys')} systems, ${n('parts')} parts, ${n('jobs')} exercises, ${n('calls')} service calls, ${Object.keys(out.lessons).length} lessons, ${Object.values(out.lessons).reduce((s,l)=>s+l.steps.length,0)} steps`);
 if(process.argv[2]==='check'){const was=fs.existsSync(FILE)?fs.readFileSync(FILE,'utf8').split('\n'):[],now=txt.split('\n'),d=now.filter(l=>!was.includes(l)).concat(was.filter(l=>!now.includes(l)));
  const old=!fs.existsSync(NAMES)||fs.readFileSync(NAMES,'utf8')!==ntxt;if(old)console.log('  part_names.json has other words than the trainers');
  if(d.length||bad||old){d.slice(0,6).forEach(l=>console.log('  '+l.slice(0,160)));console.log('site_index.json is OLD: run node tests/mkindex.js');process.exit(1)}console.log('site_index.json is up to date')}
 else{if(bad)process.exit(1);fs.writeFileSync(FILE,txt);fs.writeFileSync(NAMES,ntxt);console.log('site_index.json written,',Math.round(txt.length/1024),'KB, part_names.json',Math.round(ntxt.length/1024),'KB')}})();
