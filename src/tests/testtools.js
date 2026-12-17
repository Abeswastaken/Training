// Tool pages (P-H chart, mini-split): every tab renders, no NaN, calculator matches hand-checked values, faults move the cycle, no phone overflow
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const fails=[];const ok=(c,m)=>{if(!c)fails.push(m)};
const files=fs.readdirSync('.').filter(f=>/^full-tool-.*\.html$/.test(f)&&!f.includes('xw-tool'));
ok(files.length>=1,'tool count');
for(const f of files){const p=await b.newPage({viewport:{width:1280,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.addInitScript(()=>{localStorage.clear();localStorage.setItem('ls-disc','1')});await p.goto('file://'+process.cwd()+'/'+f);await p.waitForTimeout(300);
 const tabs=await p.$$eval('[data-ltab]',a=>a.map(x=>x.dataset.ltab));ok(tabs.length>=2,f+' tabs');
 for(const t of tabs){await p.click(`[data-ltab="${t}"]`);await p.waitForTimeout(150);
  ok(!(await p.evaluate(()=>/NaN|undefined|Infinity/.test(document.getElementById('lsMain').innerText+[...document.querySelectorAll('#lsMain svg')].map(s=>s.innerHTML).join('')))),`${f} ${t} NaN`)}
 if(f.includes('ph-tool')){
  // calculator: homework example R-134a 190/112/172 and 35/47. Opens on jake's sheet atmosphere (psia = psig + 12.2).
  // CoolProp R-134a: 202.2 psia sat 126.1°F, 47.2 psia sat 37.3°F, table COP 2.91; at 14.7: 126.9°F, 40.0°F, 2.89 (tool 2.88)
  await p.click('[data-ltab="calc"]');ok(await p.$eval('#pcAtm',e=>e.value)==='12.2','calculator opens on 12.2');let txt=await p.evaluate(()=>document.getElementById('pcOut').innerText);
  ok(/psig \+ 12\.2/.test(txt),'shows psig + 12.2');ok(/126\.1°F/.test(txt),'condensing 126.1 '+txt.slice(0,80));ok(/37\.3°F/.test(txt),'suction sat 37.3');ok(/2\.91 : 1/.test(txt),'table COP 2.91');ok(/3\.17 : 1/.test(txt),'sheet COP 3.17');
  await p.selectOption('#pcAtm','14.7');txt=await p.evaluate(()=>document.getElementById('pcOut').innerText);
  ok(/126\.9°F/.test(txt),'14.7: condensing 126.9 '+txt.slice(0,80));ok(/40\.0°F/.test(txt),'14.7: suction sat 40.0');ok(/2\.88 : 1/.test(txt),'14.7: table COP 2.88');ok(/3\.13 : 1/.test(txt),'14.7: sheet COP 3.13');
  await p.selectOption('#pcAtm','12.2');
  // faults change the readings
  await p.click('[data-ltab="chart"]');const r0=await p.evaluate(()=>document.getElementById('phR').innerText);
  for(const k of ['low','over','restr','cond','evap','comp']){await p.selectOption('#phF',k);const r=await p.evaluate(()=>document.getElementById('phR').innerText);ok(r!==r0,'fault '+k+' changes nothing')}
  for(const n of ['R-410A','R-454B','R-32','R-22','R-134a','R-404A']){await p.selectOption('#phN',n);ok(!(await p.evaluate(()=>/NaN|undefined|Infinity/.test(document.getElementById('phSvg').innerHTML+document.getElementById('phR').innerText))),'NaN '+n)}}

 if(f.includes('comp-tool')){
  // Carlyle model and serial decoders (service guide 06D/06E/06CC: model code, net oil pressure by serial)
  const c=await p.evaluate(()=>{const C=window.__c6,t=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent};
   return {m:t(C.decode('06DR3370DA3650')),m2:t(C.decode('06DM8 08')),bad:t(C.decode('06X1')),s94:t(C.serial('1094J')),s93:t(C.serial('0994J')),s84:t(C.serial('2084J')),s84b:t(C.serial('1984J')),s83:t(C.serial('0583J')),sbad:t(C.serial('99xx'))}});
  ok(/37 cfm/.test(c.m)&&/400\/460 V/.test(c.m)&&/low temperature/.test(c.m),'decode 06DR3370DA3650 '+c.m);ok(/medium temperature/.test(c.m2)&&/8 cfm/.test(c.m2),'decode 06DM808 '+c.m2);ok(/Start with 06D/.test(c.bad),'decode bad input');
  ok(/18 to 26/.test(c.s94)&&/Syracuse/.test(c.s94),'serial 1094J '+c.s94);ok(/16 to 22/.test(c.s93),'serial 0994J '+c.s93);ok(/16 to 22/.test(c.s84),'serial 2084J '+c.s84);ok(/12 to 18/.test(c.s84b),'serial 1984J '+c.s84b);ok(/12 to 18/.test(c.s83)&&/1983/.test(c.s83),'serial 0583J '+c.s83);ok(/Enter the first five/.test(c.sbad),'serial bad input');}

 if(f.includes('ms-tool')){
  // model signatures at steady state (no browser timing needed)
  const sig=await p.evaluate(()=>{const M=__ms,o={};for(const f of ['none','low','over','eevC','eevO','dirtyIn','dirtyOut','kink']){const S=M.fresh({mode:'cool',tout:95,sp:74,tin:80,heads:1,fault:f});const R=M.stepN(S,2400);o[f]={sh:R.sh,sc:R.sc,Ps:R.Ps,Pd:R.Pd,Te:R.Te,Hz:S.Hz,code:S.code}}
   const H=M.fresh({mode:'heat',tout:35,sp:70,tin:62,heads:1});for(let i=0;i<3;i++)M.stepN(H,1800);o.heat={frost:H.frost,t:H.tin[0]};
   const Z=M.fresh({mode:'cool',tout:95,sp:74,tin:80,heads:3});M.stepN(Z,1800);o.multi={hz:Z.Hz,t:Z.tin.slice(0,3)};
   o.calls=M.CALLS.map(c=>{const S=M.callSim(c);return S.R&&isFinite(S.R.Ps)?1:0});return o});
  const n=sig.none;ok(n.sh>5&&n.sh<12&&n.sc>5&&n.sc<12,'healthy sh/sc '+JSON.stringify(n));ok(n.Ps-14.7>100&&n.Ps-14.7<170,'healthy suction '+n.Ps);
  ok(sig.low.sh>20&&sig.low.sc<3,'low charge signature');ok(sig.over.sc>15&&sig.over.Pd>n.Pd+20,'overcharge signature');
  ok(sig.eevC.sh>20&&sig.eevC.sc>12,'eev closed signature');ok(sig.eevO.sh<2,'eev open signature');ok(sig.dirtyIn.Te<n.Te-8,'dirty indoor signature');
  ok(sig.dirtyOut.Pd>n.Pd+30,'dirty outdoor signature');ok(sig.kink.sh>12&&sig.kink.sc>12,'kink signature');
  ok(sig.multi.hz>20,'multi-zone runs');ok(sig.calls.every(Boolean),'all service calls solve');
  // UI: changing the fault and mode re-renders without errors
  await p.click('[data-ltab="sim"]');await p.selectOption('#msF','low');await p.selectOption('#msMode','heat');await p.selectOption('#msHeads','4');await p.waitForTimeout(1200);
  ok(!(await p.evaluate(()=>/NaN|undefined|Infinity/.test(document.getElementById('msSvg').innerHTML+document.getElementById('msR').innerText))),'ms sim NaN after changes');
  await p.click('[data-ltab="calls"]');await p.selectOption('#mcPick','low');await p.click('#mcCheck');ok(/Right/.test(await p.evaluate(()=>document.getElementById('mcRes').innerText)),'first call answer');}
 await p.setViewportSize({width:375,height:800});
 for(const t of tabs){await p.click(`[data-ltab="${t}"]`);const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(o<=0,`${f} phone overflow ${t} ${o}`)}
 ok(errs.length===0,`${f} errors: ${errs.join(' | ')}`);await p.close()}
console.log(fails.length?'FAIL\n'+fails.join('\n'):`testtools: all ${files.length} tools passed`);await b.close();process.exit(fails.length?1:0)})();
