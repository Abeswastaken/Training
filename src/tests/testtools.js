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

 if(f.includes('psy-tool')){
  // one air: typed at sea level and at 5,000 ft (PsychroLib: 75F 62.5 wet bulb = 64.4 and 82.0 grains), then dragged
  const row=()=>p.$$eval('#pyAr .pyR b',a=>a.map(x=>parseFloat(x.textContent)));await p.click('[data-ltab="point"]');
  let r=await row();ok(Math.abs(r[2]-49.8)<.3&&Math.abs(r[3]-55)<.2&&Math.abs(r[4]-64.4)<.3&&Math.abs(r[5]-28.07)<.05,'psy sea level '+r);
  await p.selectOption('#tab-point [data-elev]','5000');r=await row();ok(Math.abs(r[4]-82)<.5&&Math.abs(r[5]-30.8)<.1,'psy 5,000 ft '+r);await p.selectOption('#tab-point [data-elev]','0');
  const grab=async(id,a,b)=>{const q=await p.$eval(id+' [data-pc]',e=>{const z=e.getBoundingClientRect();return [z.x,z.y,z.width,z.height]});await p.mouse.move(q[0]+a[0]*q[2],q[1]+a[1]*q[3]);await p.mouse.down();for(let i=1;i<6;i++)await p.mouse.move(q[0]+(a[0]+(b[0]-a[0])*i/5)*q[2],q[1]+(a[1]+(b[1]-a[1])*i/5)*q[3]);await p.mouse.up()};
  await p.evaluate(()=>window.scrollTo(0,0));await grab('#pyA',[.6,.6],[.8,.6]);r=await row();ok(r[0]>88&&r[0]<96,'psy drag '+r);
  // two readings: every kind of machine gets its name, a coil gets its Btu
  await p.click('[data-ltab="proc"]');const two=async l=>{for(const [i,q] of l.entries()){await p.fill(`[data-g=two][data-k=T${i+1}]`,String(q[0]));await p.selectOption(`select[data-g=two][data-k=k${i+1}]`,q[1]);await p.fill(`[data-g=two][data-k=v${i+1}]`,String(q[2]))}return p.$eval('#pyBn h4',e=>e.textContent)};
  for(const [a,b,w] of [[[60,'rh',40],[95,'gr',31],'Heated'],[[90,'dp',42],[70,'dp',42],'Cooled, and nothing condensed'],[[80,'wb',67],[58,'wb',57],'Cooled and dried'],[[100,'wb',68],[73,'wb',68],'Cooled with water'],[[70,'rh',20],[70.7,'gr',45],'Humidified with steam'],[[75,'rh',60],[100,'gr',50],'Dried without a cold coil'],[[75,'rh',55],[75,'rh',35],'Drier, but not colder'],[[50,'gr',20],[90,'gr',40],'Heated and humidified'],[[78,'rh',50],[78,'rh',50],'Nothing changed']]){const n=await two([a,b]);ok(n===w,`psy machine ${JSON.stringify(a)} ${JSON.stringify(b)}: ${n}`)}
  await two([[80,'wb',67],[58,'wb',57]]);let t=await p.$eval('#pyBo',e=>e.innerText);ok(/28,512/.test(t)&&/3\.16/.test(t)&&/0\.75/.test(t),'psy coil numbers '+t);
  await p.click('[data-ltab="mix"]');t=await p.$eval('#pyMo',e=>e.innerText);ok(/79\.0/.test(t),'psy mix '+t);await p.fill('[data-g=mix][data-k=x]','85');t=await p.$eval('#pyMx',e=>e.innerText);ok(/50% outdoor air/.test(t),'psy share '+t);
  // practice: plot three in a row
  await p.click('[data-ltab="practice"]');for(let i=0;i<3;i++){await p.evaluate(()=>{const q=__psy.T[0].now();__psy.T[0].put(q.a.T,q.a.gr)});await p.click('.plC');await p.click('.plN')}ok(await p.$eval('[data-tk="0"]',e=>e.classList.contains('ok')),'psy plotting');
  const nan=await p.evaluate(()=>{let b=0;for(let i=0;i<400;i++)for(const q of [__psy.PD.read(),__psy.PD.which(),__psy.PD.work(),__psy.PD.mix()])if(/NaN|undefined|Infinity/.test(JSON.stringify(q))||(!q.opts&&!isFinite(q.ans))||(q.opts&&!q.opts[q.ans]))b++;return b});ok(nan===0,'psy practice questions broken: '+nan)}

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
 }   // the panel, parts, calls and codes are pressed for real in testms.js
 await p.setViewportSize({width:375,height:800});
 for(const t of tabs){await p.click(`[data-ltab="${t}"]`);const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(o<=0,`${f} phone overflow ${t} ${o}`)}
 ok(errs.length===0,`${f} errors: ${errs.join(' | ')}`);await p.close()}
console.log(fails.length?'FAIL\n'+fails.join('\n'):`testtools: all ${files.length} tools passed`);await b.close();process.exit(fails.length?1:0)})();
