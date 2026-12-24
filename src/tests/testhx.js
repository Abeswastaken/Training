// Heat exchangers: the shared physics against an independent solution, each rig against its maker's rating, every fault within what is possible, and a real press on every part.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');const src=path.join(__dirname,'..');
const core=fs.readFileSync(path.join(src,'hx_core.js'),'utf8'),cut=core.search(/\/\* -+ drawing parts -+ \*\//);
const fails=[],ok=(n,c,x='')=>{if(!c)fails.push(n+' '+x)},near=(n,a,b,t)=>ok(n,Math.abs(a-b)<=t,`${a} should be ${b} ± ${t}`);
ok('physics can be cut out of hx_core.js',cut>0);const M=new Function(core.slice(0,cut)+';return HXM')();
/* ---- two streams, stepped along the wall. Counterflow: guess the outlet until the inlet fits ---- */
const step=(ty,Ch,Cc,Th,Tc,UA,n=4000)=>{const go=co=>{let h=Th,c=ty==='pf'?Tc:co;for(let i=0;i<n;i++){const q=UA/n*(h-c);h-=q/Ch;c+=(ty==='pf'?q:-q)/Cc}return [h,c]};
 if(ty==='pf'){const [h,c]=go();return {ho:h,co:c}}let a=Tc,b=Th;for(let i=0;i<60;i++){const m=(a+b)/2;go(m)[1]>Tc?b=m:a=m}return {ho:go((a+b)/2)[0],co:(a+b)/2}};
[[1000,1000,140,60,1500],[2000,900,180,50,2600],[900,2000,180,50,2600],[5400,5400,72,20,16200]].forEach(a=>{for(const ty of ['cf','pf']){const o=M.meet(ty,...a),s=step(ty,...a);near(`${ty} ${a} hot out`,o.ho,s.ho,.05);near(`${ty} ${a} cold out`,o.co,s.co,.05);near(`${ty} heat lost is heat won`,a[0]*(a[2]-o.ho),a[1]*(o.co-a[3]),.5);
  const e=ty==='cf'?[a[2]-o.co,o.ho-a[3]]:[a[2]-a[3],o.ho-o.co];near(`${ty} Q is UA x LMTD`,o.Q,a[4]*M.lmtd(...e),o.Q*2e-3);
  const p0=M.at(o,0),p1=M.at(o,1);near(`${ty} line starts right`,p0[0],a[2],.01);near(`${ty} line ends right`,p1[0],o.ho,.05);near(`${ty} cold line`,ty==='cf'?p1[1]:p0[1],a[3],.05)}});
ok('parallel flow never crosses',(()=>{for(let u=100;u<2e4;u*=1.4){const o=M.meet('pf',1000,700,140,60,u);if(o.co>o.ho+1e-6)return false}return true})());
/* one shell pass, two tube passes: the correction factor times counterflow gives the same heat */
[[2000,1500,180,60,1800],[30000,30000,180,130,15700]].forEach(a=>{const o=M.meet('s2',...a);near('two passes: F x LMTD',o.Q,a[4]*M.F2(a[2],o.ho,a[3],o.co)*M.lmtd(a[2]-o.co,o.ho-a[3]),o.Q*4e-3);const m=M.at(o,1);near('two passes: they meet at the far end',m[1],m[2],.1)});
/* crossflow, neither side mixed: 80 x 80 squares */
{const N=80,U=2,A=Array(N).fill(0);let hs=0;for(let i=0;i<N;i++){let h=1;for(let j=0;j<N;j++){const q=U/N*(h-A[j])/(1+U/N);h-=q;A[j]+=q}hs+=h/N}near('crossflow share at NTU 2',M.eff('xf',2,1),1-hs,.012)}
/* saturated steam, from the steam tables */
[[0,212],[5,227.1],[15,249.7],[50,297.7]].forEach(([p,T])=>near(`steam at ${p} psi`,M.satT(p),T,.8));near('heat in a pound of steam at 250 F',M.hfg(250),945.5,2);
/* ---- the page ---- */
(async()=>{const b=await chromium.launch(),errs=[],p=await b.newPage({viewport:{width:1280,height:900}});p.on('pageerror',e=>errs.push(String(e.stack).split('\n').slice(0,4).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|net::/.test(m.text()))errs.push(m.text())});
const url='file://'+process.cwd()+'/fullhx.html';await p.goto(url);await p.waitForTimeout(300);
await p.evaluate(()=>{const d=document.getElementById('disc');if(d)d.hidden=true;
 window.run=(id,V={},F=[],secs=0,S={})=>{const s=__rt.SIMS[id];if(__rt.cur()!==s)document.querySelector(`#hxNav [data-sim="${id}"]`).click();Object.assign(s.V,Object.fromEntries(s.sliders.map(q=>[q.k,q.v])),s.vsw||{},V);if(V.dev!=null)s.V.dev=V.dev;__rt.reset(s);F.forEach(f=>{s.F[f]=true;s.onFault&&s.onFault(f,true)});Object.assign(s.S,S);if(secs)__rt.step(secs*2,.5);return s.S}});
const run=(...a)=>p.evaluate(a=>{const S=run(...a),o={};for(const k in S)if(['number','boolean','string'].includes(typeof S[k])||Array.isArray(S[k])||(k==='o'&&S[k]))o[k]=S[k];return JSON.parse(JSON.stringify(o))},a);
/* a drawing is kept up to date through its ids: each has to start with the prefix of its own rig */
{const r=await p.evaluate(()=>{const o=[],P=Object.values(__rt.SIMS).map(s=>s.p);if(new Set(P).size<P.length)o.push('two rigs with the same prefix');for(const s of Object.values(__rt.SIMS)){run(s.id);const ids=[...document.querySelectorAll('#draw-'+s.id+' [id]')].map(e=>e.id),x=ids.filter(i=>!i.startsWith(s.p)&&!/^(rf[A-Z]|z[A-Z])/.test(i));if(ids.length<20||x.length)o.push(`${s.id}: ${ids.length} ids, not its own: ${x.slice(0,3)}`)}return o});ok('ids of the drawings',!r.length,r.join('; '))}
/* maker's ratings */
let S=await run('xcoax',{ewt:85,n:100},[],600);near('coax: 85 F water, 8 gpm: heat into the water',S.Q,44600,900);near('coax: compressor',S.kW,2.37,.08);near('coax: suction',S.ps,144,4);near('coax: discharge',S.pd,347,14);near('coax: pressure lost',S.p[2]-S.p[3],3.7,.2);
S=await run('xcoax',{m:1,af:1,fz:1,ewt:50},[],600);near('coax in heating, 50 F water: heat out of the water',-S.Q,29300,2500);near('coax in heating: suction',S.ps,108,9);
S=await run('xhrv',{oa:32,ds:70},[],900);near('HRV: airflow',S.fs,140,4);near('HRV: balanced',S.fs,S.fe,3);near('HRV: share of the heat',(S.sa-32)/(70-32),.69,.03);
for(const [d,e] of [[0,.75],[1,.58],[2,.55]]){S=await run('xahr',{dev:d,oa:40,rpm:20},[],1500);near(`device ${d}: share recovered`,(S.sa1-40)/32,e,.03)}
S=await run('xstm',{},[],600);near('steam: pounds an hour',S.W,S.Q/960,12);near('steam: 100 gpm heat',S.Q,50000*(S.To-S.Ti),600);
S=await run('xshel',{},[],600);near('shell and tube: both waters, the same heat',S.o.Ch*(180-S.ho),S.o.Cc*(S.co-S.T),6e3);
S=await run('xgask',{},[],600);near('plate: 2 F approach',S.co-52,0,.3);near('plate: 100 tons',S.Q,1.2e6,1.5e4);
S=await run('xbraz',{},[],600);near('combi: 4 gpm from 50 to 120',S.Q||S.o.Q,140000,1500);near('combi: tap',S.co,120,1);
S=await run('xtank',{use:3.8,aq:120,mix:140},[],5400);ok('tank: 3.8 gpm for an hour and a half stays above 108 F',S.out>108,S.out);
S=await run('xcoil',{},[],900);near('coil: supply air',S.la,90,1);near('coil: water gives what the air takes',S.o.Ch*(140-S.ho),S.o.Cc*(S.la-S.ma),2500);
S=await run('xpipe',{},[],300);near('pipe: counterflow',S.co,108.3,.5);const cf=S.o.Q;S=await p.evaluate(()=>{const s=run('xpipe');s.dir='pf';__rt.step(600,.5);return JSON.parse(JSON.stringify(s.o))});ok('pipe: parallel gives less',S.Q<cf*.9,S.Q+' '+cf);
/* gas furnace: 80,000 Btu/h in. The air takes what the gas gives; the water that drops out can't be more than burning makes (CH4: 36 g of water for 844 Btu, so 9.4 lb in 100,000 Btu); the condensing one ends below its dew point, the 80% one far above */
for(const [d,e,t] of [[0,95,100],[1,80.5,385]]){S=await run('xfurn',{dev:d},[],900);const q=1.08*S.cfm*(S.Ts-S.Tr);near(`furnace ${d}: share of the heat`,q/800,e,2.5);near(`furnace ${d}: gas in the vent`,S.T2,t,12);ok(`furnace ${d}: rise as on the plate`,S.Ts-S.Tr>35&&S.Ts-S.Tr<65,S.Ts-S.Tr);const max=80000/1e5*9.4/8.34;ok(`furnace ${d}: water`,d?S.gph===0:S.gph>.3*max&&S.gph<max,`${S.gph} of ${max}`)}
S=await run('xfurn',{dev:0},['trap'],1800);ok('furnace: a plugged trap opens the pressure switch',!S.fl&&S.dr<.85,S.dr);S=await run('xfurn',{dev:0},['plug'],600);ok('furnace: closed tubes, the switch stays closed',S.fl===1&&S.dr>1.3&&S.co>200,JSON.stringify([S.fl,S.dr,S.co]));S=await run('xfurn',{dev:1},['crack'],600);ok('furnace: a crack raises the oxygen',S.o2>8.5,S.o2);
/* every fault on every rig, at four odd settings each: numbers stay numbers, and no water or air gets warmer than the hottest or colder than the coldest that comes in */
const bad=await p.evaluate(()=>{const out=[],R=__rt;let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(const s of Object.values(R.SIMS))for(const f of [null,...s.faults.map(x=>x[0])])for(let n=0;n<4;n++){const V={};s.sliders.forEach(q=>{V[q.k]=n?q.min+Math.round((q.max-q.min)*rnd()/q.step)*q.step:q.v});if(s.id==='xahr')V.dev=n%3;if(s.id==='xfurn')V.dev=f&&s.na(f)!==(s.V.dev===1)?s.V.dev:n%2;if(f&&s.na&&(s.V.dev=V.dev??s.V.dev,s.na(f)))continue;
  try{const S=run(s.id,V,f?[f]:[],400);s.draw(.1);const t=JSON.stringify(S,(k,v)=>typeof v==='number'&&!isFinite(v)?'NaN!':v);if(/NaN!/.test(t))out.push(`${s.id} ${f} ${JSON.stringify(V)}: not a number near ${t.slice(Math.max(0,t.indexOf('NaN!')-40),t.indexOf('NaN!')+5)}`);
   const tx=s.reads(S).map(r=>r.join(' ')).join('|')+s.status(S);if(/NaN|undefined|Infinity/.test(tx))out.push(`${s.id} ${f}: ${tx.slice(0,160)}`);
   const o=S.o;if(o&&!o.still&&o.Q!=null){const lo=Math.min(o.Th,o.Tc)-.01,hi=Math.max(o.Th,o.Tc)+.01;if(o.ho<lo||o.ho>hi||o.co<lo||o.co>hi)out.push(`${s.id} ${f} ${JSON.stringify(V)}: ${o.Th} ${o.Tc} gives ${o.ho} ${o.co}`)}}catch(e){out.push(`${s.id} ${f}: ${e.message}`)}}
 return out});ok('faults at odd settings',!bad.length,bad.slice(0,6).join('\n   '));
/* deep links, and the tabs that share one rig */
for(const [h,id,dev] of [['pipe','xpipe'],['plate','xgask'],['brazed','xbraz'],['shell','xshel'],['steam','xstm'],['coax','xcoax'],['coil','xcoil'],['tank','xtank'],['hrv','xhrv'],['wheel','xahr',0],['heatpipe','xahr',1],['loop','xahr',2],['furnace','xfurn',0],['furnace80','xfurn',1]]){const q=await b.newPage();await q.goto(url+'#'+h);await q.waitForTimeout(120);const r=await q.evaluate(()=>[__rt.cur().id,__rt.cur().V.dev,document.querySelectorAll('#hxNav [aria-pressed="true"]').length]);ok('link #'+h,r[0]===id&&(dev==null||r[1]===dev)&&r[2]===1,r.join());await q.close()}
/* press every part the way a finger does, while the water runs: down, a tenth of a second, up */
let presses=0;for(const [id,dev] of [['xpipe'],['xgask'],['xbraz'],['xshel'],['xstm'],['xcoax'],['xcoil'],['xtank'],['xhrv'],['xahr',0],['xahr',1],['xahr',2],['xfurn',0],['xfurn',1]]){
 await p.evaluate(([id,dev])=>{run(id,dev!=null?{dev}:{});scrollTo(0,0)},[id,dev]);await p.waitForTimeout(150);
 const spots=await p.evaluate(()=>{const s=__rt.cur(),svg=document.getElementById('draw-'+s.id),o={};svg.querySelectorAll('.part[data-p]').forEach(g=>{const k=g.dataset.p+(g.dataset.go?':'+g.dataset.go:'');if(o[k]||g.dataset.p.startsWith('_'))return;const r=g.getBoundingClientRect();if(!r.width)return;for(const u of [.5,.3,.7,.15,.85,.05,.95])for(const v of [.5,.3,.7,.15,.85,.05,.95]){const x=r.left+r.width*u,y=r.top+r.height*v,e=document.elementFromPoint(x,y);if(e&&e.closest('.part')===g){o[k]=[x,y,g.dataset.p,!!g.dataset.go];return}}o[k]=null});return o});
 for(const [k,q] of Object.entries(spots)){if(!q)continue;await p.evaluate(()=>{document.getElementById('sheet').hidden=true;window.__b=JSON.stringify([__rt.cur().logs.length,__rt.cur().S.m,__rt.cur().S.gp,__rt.cur().S.tp,__rt.cur().S.fp,__rt.cur().S.mp,document.getElementById('draw-'+__rt.cur().id).innerHTML.length])});
  await p.mouse.move(q[0],q[1]);await p.mouse.down();await p.waitForTimeout(q[3]?90:60);await p.mouse.up();presses++;if(q[3])await p.waitForTimeout(120);
  const r=await p.evaluate(()=>{const s=__rt.cur();return {card:!document.getElementById('sheet').hidden,t:document.getElementById('sheetT').textContent,moved:window.__b!==JSON.stringify([s.logs.length,s.S.m,s.S.gp,s.S.tp,s.S.fp,s.S.mp,document.getElementById('draw-'+s.id).innerHTML.length])}});
  ok(`press ${id}${dev??''} ${k}`,r.card||(q[3]&&r.moved),JSON.stringify(r))}}
ok('presses made',presses>180,presses);
await p.setViewportSize({width:390,height:844});await p.waitForTimeout(200);ok('no phone overflow',await p.evaluate(()=>document.documentElement.scrollWidth<=392));
await b.close();ok('page errors',!errs.length,errs.slice(0,4).join(' | '));console.log(fails.length?'FAIL\n'+fails.join('\n'):`testhx: all checks passed (${presses} presses)`);console.log('ERR',JSON.stringify(errs.slice(0,4)));process.exit(fails.length?1:0)})();
