// Boiler page: the four models (boil_sim.js, sta_sim.js) without a browser, then the page itself (run from dist/).
const fs=require('fs'),path=require('path');const src=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const {BLM,STM}=new Function(src('comb_sim.js')+src('boil_sim.js')+src('sta_sim.js')+';return {BLM,STM}')();
const bad=[];const chk=(c,m)=>{if(!c)bad.push(m)},near=(a,b,t,m)=>chk(Math.abs(a-b)<=t,`${m}: ${(+a).toFixed(2)} (expected ${b})`);
/* run a model for so many seconds; fx = what the page does to the state when the fault is switched on */
const run=(M,secs,o={})=>{const V={...M.V0,...o.v},S=Object.assign(M.init(V,o.app,o.type),o.s),F=o.f||{},ev=[];let hi=-99;if(o.fx)o.fx(S,F,V);
 for(let t=0;t<secs&&!S.dead;t+=.5){M.step(S,F,V,.5,(x,a)=>{if(x==='boom')S.dead=a;else ev.push(x)});hi=Math.max(hi,S.p??S.P2??S.P)}return {S,F,V,ev,hi,said:r=>ev.some(x=>r.test(x))}};
const H=BLM.hw,T=BLM.steam,P=STM.prv,W=STM.trap;
// steam table: 0, 15 and 100 psi gauge
near(BLM.tsat(0),212,.6,'boiling point at 0 psi');near(BLM.tsat(15),250,1.2,'at 15 psi');near(BLM.tsat(100),338,1.5,'at 100 psi');near(BLM.psat(250),15.1,.6,'pressure at 250°F');
// hot water: a healthy house, then the faults
{const r=run(H,7200);chk(r.S.p>14&&r.hi<20&&!r.said(/Relief/),'healthy system: '+r.hi);chk(r.said(/Aquastat opens at 180/)&&r.said(/closes at 170/),'aquastat cycles between 170 and 180')}
{const r=run(H,3600,{f:{waterlog:1},fx:(S,F,V)=>H.tank(S,F,V)});chk(r.hi>29.9&&r.said(/Relief valve lifts at 30/),'waterlogged tank should lift the relief valve: '+r.hi)}
{const r=run(H,1200,{f:{lowFill:1},fx:(S,F,V)=>{H.refill(S,F,V);S.p=H.pres(S,F,V)}});chk(r.S.p<10&&r.said(/top of the system/),'5 psi leaves the top of the house under a vacuum')}
{const a=run(H,3000),b=run(H,3000,{f:{pumpFail:1}});chk(b.S.z[1].T<a.S.z[1].T-1&&b.said(/Aquastat opens/),'no circulator: the boiler gets hot, the rooms don\'t')}
{const r=run(H,9000,{f:{gasStuck:1,reliefStuck:1},s:{Tb:170,flame:true},v:{t1:60,t2:60}});chk(r.S.dead==='pressure'&&r.said(/Manual-reset high limit/),'gas stuck, relief stuck: '+r.S.dead)}
{const r=run(H,9000,{f:{gasStuck:1},s:{Tb:170,flame:true},v:{t1:60,t2:60}});chk(!r.S.dead&&r.hi<31,'the relief valve alone saves the boiler')}
{const r=run(H,9000,{f:{leak:1,fillFail:1,lwco:1}});chk(r.said(/dry firing/i)||r.said(/low water/i),'leak without make-up water ends in low water')}
{const r=run(H,3600,{f:{fillStuck:1}});chk(r.hi>29.9&&r.hi<61,'a leaking fill valve can\'t push past the city\'s 60 psi: '+r.hi)}
// steam
{const r=run(T,2400);chk(r.said(/Steam reached the end of the main/)&&r.hi<=1.6,'healthy steam system: '+r.hi);near(r.S.L,.6,.06,'water line after the first call')}
{const r=run(T,9000,{f:{ptStuck:1},v:{t1:80}});chk(r.said(/High limit tripped at 5/),'pressuretrol stuck: the high limit catches it')}
{const a=run(T,1500,{f:{returnLeak:1,feedFail:1}}),b=run(T,1500,{f:{returnLeak:1,feedFail:1},s:{hart:false}});chk(a.S.L>.25&&b.S.L<.05,`Hartford loop keeps water in the boiler: ${a.S.L.toFixed(2)} with it, ${b.S.L.toFixed(2)} without`)}
// reducing station
for(const [ld,p] of [[0,15.5],[50,15.1],[100,14.8]])near(run(P,300,{s:{load:ld}}).S.P2,p,.25,`outlet at ${ld}% load`);
{const r=run(P,900,{s:{load:0},f:{seat:1}});chk(r.said(/Relief valve open/),'worn seat creeps up to the relief valve')}
{const r=run(P,300,{s:{load:50},f:{sense:1}});chk(r.S.lift>.95&&r.hi<=25.5,'plugged sensing pipe: wide open, the relief valve holds 25')}
{const r=run(P,900,{s:{load:50},f:{sense:1,rvStuck:1}});chk(r.S.dead==='burst','plugged sensing pipe and dead relief valve')}
// trap station: 28 in. of water weigh 1 psi; live steam lost is the Department of Energy's figure for a 1/8 in. hole at 100 psi
near(28/W.IN,1,.03,'28 in. of water');near(run(W,600,{app:'main',f:{open:1}}).S.Ws,52.8,3,'live steam through a stuck trap');
{const r=run(W,900);chk(r.S.P<.2&&r.S.fl===0,'20°F: the coil runs without pressure and drains by gravity')}
{const r=run(W,1200,{v:{oa:45,lift:10}});chk(r.S.fl>.15&&r.S.hamN>3,'mild day and overhead return: the coil stalls and knocks')}
{const r=run(W,900,{v:{oa:8},f:{shut:1}});chk(!r.S.fan&&r.said(/freezestat tripped/i),'trap stuck shut trips the freezestat')}
{const r=run(W,2500,{v:{oa:5},f:{strain:1,fz:1}});chk(r.S.dead==='freeze','no freezestat: the coil freezes')}
{const r=run(W,900,{v:{oa:35},type:'td'});chk(r.S.fl>.1,'a disc trap floods a coil that has no pressure')}
{const c={P:0,Tm:70,Tw:75,T1:75,T2:75},a=run(W,1500,{app:'main',v:{mv:10},s:c}),b=run(W,1500,{app:'main',v:{mv:10,ret:.5},f:{short:1},s:c}),d=run(W,900,{app:'main',f:{shut:1},s:c}),e=run(W,1500,{app:'main',v:{mv:10},s:{...c,dv:true}});
 chk(a.S.hamN<=3&&b.S.hamN>10&&e.S.hamN===0,`cold main: 28 in. ${a.S.hamN} bangs, 10 in. ${b.S.hamN}, drain open ${e.S.hamN}`);chk(d.S.dead==='hammer','thrown open with a shut trap: '+d.S.dead)}
{const V={...W.V0},S=W.init(V,'main','ib'),F={prime:1},go=n=>{for(let i=0;i<n*2;i++)W.step(S,F,V,.5)};go(60);chk(S.Ws>40,'lost water seal blows steam');S.vin=false;go(180);S.vin=true;go(60);chk(S.Ws<1,'shut for three minutes, the bucket trap fills up again')}
console.log(bad.length?'MODEL FAIL\n '+bad.join('\n '):'testboil: models OK');
// the page
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:900}}),errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+process.cwd()+'/fullboiler.html');await p.waitForTimeout(300);
 const r=await p.evaluate(()=>{const R=window.__rt,f=[],ok=(c,m)=>{if(!c)f.push(m)},$=i=>document.getElementById(i);$('discOk')?.click();const q=(sim,re)=>sim.switches.find(w=>w.l&&re.test(w.l(sim.S)));
  for(const id of ['hyd','steam','prv','trp']){document.querySelector(`[data-sim="${id}"]`).click();if($('run').textContent==='Pause')$('run').click();const sim=R.cur();ok(sim.id===id,id+' not shown');
   const keys=[...new Set([...document.querySelectorAll('.drawing [data-p]')].map(e=>e.dataset.p))];ok(Object.keys(sim.parts).every(k=>keys.includes(k)||id==='trp'),id+': a part has no place on the drawing');
   for(const k of Object.keys(sim.parts)){R.openPart(k);ok(!$('sheet').hidden&&$('sheetB').querySelector('svg'),`${id}: card ${k}`)}
   $('sheet').querySelector('.x')?.click();
   /* the big failures end the way their button says */
   sim.scenarios.forEach((s,i)=>{document.querySelector('[data-tab="failures"]').click();document.querySelector(`[data-sc="${i}"]`).click();if($('run').textContent==='Pause')$('run').click();for(let k=0;k<30000&&!sim.S.dead;k++)sim.step(.5);const want=!/stalls|both gate valves/.test(s.l);ok(!!sim.S.dead===want,`${id}: "${s.l}" ended ${sim.S.dead}`);R.reset(sim)});
   sim.sliders.forEach(s=>sim.V[s.k]=s.v);Object.keys(sim.F).forEach(k=>sim.F[k]=false);R.reset(sim)}
  /* one drawing for the coil, another for the main; the piping drawing hides the cut-open one */
  const t=R.SIMS.trp;t.switches[0].set(t,'main');ok(t.S.app==='main'&&t.S.type==='ib'&&t.hide('coil')&&!t.hide('main'),'trap station on the main');q(t,/piping drawing/).act(t);ok($('w_vcut').getAttribute('display')==='none'&&$('w_visoM').getAttribute('display')!=='none','piping drawing');q(t,/cut-open/).act(t);
  document.querySelector('[data-sim="steam"]').click();const s=R.SIMS.steam;s.pipe(false);ok(s.S.two===false&&!s.faults.filter(x=>!s.na(x[0])).some(x=>x[0]==='trapOpen'),'one-pipe steam has no radiator traps');q(s,/One-pipe main/).act(s);ok(s.S.cnt&&!s.spots().some(x=>x[0]==='dr'),'counterflow has no wet return');
  return f});
 bad.push(...r,...errs.map(e=>'page error: '+e));console.log(bad.length?'FAIL\n '+bad.join('\n '):'testboil: all checks passed');if(bad.length)process.exitCode=1;await b.close()})();
