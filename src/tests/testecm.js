// ECM page: model numbers against the maker's tables, taps on moving drawings, service calls that need proof, phone text fit
const {chromium}=require('playwright');const fs=require('fs');
const src=fs.readFileSync(__dirname+'/../lesson/ecm_sim.js','utf8');const ES=new Function(src+';return ES')();
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m)};const near=(a,b,t=.5)=>Math.abs(a-b)<=t;
// model: table points come back exactly (Lennox CBA25UH, UHE and UHV, size 036)
ok(near(ES.cfm('psc','high',.1),1560)&&near(ES.cfm('psc','high',.5),1325)&&near(ES.watts('psc','low',.5),254),'PSC table');
ok(near(ES.cfm('x13','t3',.5),1153)&&near(ES.watts('x13','t5',.8),467)&&near(ES.cfm('x13','t1',.1),865),'X13 table');
ok(near(ES.cfm('vs','c1260',.8),1260)&&near(ES.watts('vs','c1260',.3),287)&&near(ES.watts('vs','c590',.8),176),'variable speed table');
// more restriction: static up on all; airflow down on PSC and X13; variable speed holds it and burns more watts
for(const m of ['psc','x13','vs']){const k=ES.M[m].call.cool,a=ES.solve(m,k,10,0),b=ES.solve(m,k,10,45);ok(b.e>a.e,m+' static rises');ok(near(b.e,-b.ret+b.sup,.01),m+' return and supply add up');
 if(m==='vs')ok(near(a.q,b.q,1)&&b.w>a.w,'variable speed holds airflow for more watts');else ok(b.q<a.q-20,m+' loses airflow');ok(m==='psc'?b.w<a.w:b.w>a.w,m+' watts direction')}
for(let d=0;d<=100;d+=10)for(let f=0;f<=100;f+=10)for(const m in ES.M)for(const k in ES.M[m].set){const r=ES.solve(m,k,d,f);if(!(r.q>100&&r.w>10&&r.e>0&&r.e<1.6))fails.push(`solve ${m} ${k} ${d} ${f} ${JSON.stringify(r)}`)}
// static is zero whenever the wheel isn't turning
for(const f of ['line','call','module','winding','seized','wet'])for(const call of ['off','fan','heat','cool'])ok(ES.op({m:'vs',fault:f,call}).e===0,`static with the blower dead: ${f} ${call}`);
ok(ES.op({m:'x13',fault:'tap',call:'off'}).e===0,'no call, no static');
// plugs
const X=(o,a,b)=>ES.read({m:'x13',v:240,call:'off',...o},a,b),V=(o,a,b)=>ES.read({m:'vs',v:240,call:'off',...o},a,b);
ok(X({},'L','N').v===238&&X({v:120},'N','L').v===119,'X13 line');ok(X({call:'fan'},'C','1').v===24.6&&X({call:'fan'},'C','3').v===0&&X({call:'cool'},'3','C').v===24.6&&X({call:'heat'},'C','4').v===24.6,'X13 taps');
ok(ES.dial(X({call:'fan',dc:true},'C','1'),'vac').v===0&&ES.dial(X({call:'fan',dc:true},'C','1'),'vdc').v===18,'DC taps need the DC dial');
ok(V({},'p4','p5').v===238&&V({},'c12','c1').v===24.6&&V({},'c15','c3').v===0&&V({call:'fan'},'c15','c1').v===24.6&&V({v:120},'p1','p2').k==='jump','variable speed plugs');
(async()=>{const b=await chromium.launch();const url='file://'+process.cwd()+'/full-tool-ecm-tool.html';
const open=async(w,h,extra={})=>{const p=await b.newPage({viewport:{width:w,height:h},...extra});p.on('pageerror',e=>fails.push('error '+e.message));await p.addInitScript(()=>{try{localStorage.setItem('ls-disc','1')}catch(e){}});await p.goto(url);await p.waitForTimeout(200);return p};
const desktop=async()=>{const p=await open(1280,1000);const tab=t=>p.click(`.lsTabs [data-ltab="${t}"]`);
ok(await p.evaluate(()=>document.querySelector('.lsTabs [aria-pressed="true"]').dataset.ltab)==='run','opens on Run it');
// a 120 ms press on a running drawing has to land (the old page rebuilt the drawing every frame and lost it)
const press=async(sel,read)=>{const pt=await p.evaluate(s=>{const all=[...document.querySelectorAll(s)];for(const e of all){const r=e.getBoundingClientRect();for(let i=1;i<12;i++)for(let j=1;j<12;j++){const x=r.left+r.width*i/12,y=r.top+r.height*j/12,h=document.elementFromPoint(x,y);if(h&&h.closest(s)===e)return [x,y]}}return null},sel);if(!pt)return 'not reachable';await p.mouse.move(...pt);await p.mouse.down();await p.waitForTimeout(120);await p.mouse.up();return p.evaluate(read)};
for(const k of ['filter','housing','wheel','motor','board','plug','damper','mano']){await p.evaluate(()=>scrollTo(0,0));const t=await press(`#eaRun [data-p="${k}"]`,()=>document.querySelector('#eaRun .part.on')?.dataset.p);ok(t===k,`tap on running blower: ${k} gave ${t}`)}
const ang=()=>p.evaluate(()=>document.querySelector('#eaRun [data-u=wheel]').getAttribute('transform'));const a0=await ang();await p.waitForTimeout(150);ok(await ang()!==a0,'wheel turns on a call');
await p.click('[data-call="off"]');const a1=await ang();await p.waitForTimeout(150);ok(await ang()===a1,'wheel stops with no call');ok(/^0\.00/.test(await p.textContent('#eaRun [data-u=mano]')),'manometer zero with no call');
await p.click('[data-call="cool"]');await p.click('[data-m="vs"]');await p.fill('#eaFil','40');ok(/still moves 1,260 CFM/.test(await p.textContent('#eaSay')),'variable speed sentence '+await p.textContent('#eaSay'));
// inside: parts on every motor, eight power steps
await tab('how');await p.click('#eaPlay');for(const m of ['x13','v30','vs']){await p.click(`[data-hm="${m}"]`);for(const k of await p.$$eval('#eaPB [data-ep]',e=>e.map(x=>x.dataset.ep))){const t=await press(`#eaM [data-p="${k}"]`,()=>document.querySelector('#eaM .part.on')?.dataset.p);ok(t===k,`tap on motor ${m}: ${k} gave ${t}`);await p.click(`#eaPB [data-ep="${k}"]`)}}
await p.click('#eaPlay');const seen=new Set();for(let i=0;i<8;i++){await p.click('#eaNext');seen.add(await p.textContent('#eaPh'))}ok(seen.size===8,'eight power steps '+seen.size);
// plugs: each motor shows only its own text, taps move the leads, goals tick
await tab('plugs');for(const [m,yes,no] of [['x13',/9-terminal/,/16-pin/],['vs',/16-pin/,/9-terminal|X13: one/],['v30',/4-pin/,/16-pin|9-terminal/]]){await p.click(`[data-pm="${m}"]`);const t=await p.textContent('#eaPT h3');const all=await p.textContent('#eaPT ul');ok(yes.test(t+all)&&!no.test(all),'plug text '+m)}
await p.click('[data-pm="x13"]');await p.click('[data-pc="fan"]');await p.click('#eaPl [data-pin="C"]');await p.click('#eaPl [data-pin="1"]');ok(/24\.6 VAC/.test(await p.textContent('#eaRd')),'fan tap reads 24.6');ok(await p.$$eval('#eaGo .ok',e=>e.length)===1,'goal ticked');
await p.focus('#eaPl [data-pin="3"]');await p.keyboard.press('Enter');ok(/tap|3/.test(await p.textContent('#eaRd')),'keyboard moves a lead');
// service calls: a right answer needs its own proof, a wrong one is never accepted, readings fit the motor
await tab('fix');const C=await p.evaluate(()=>__ecm.CASES.map(c=>({m:c.m,fault:c.fault,s:c.s,t:c.t})));ok(C.length===8&&new Set(C.map(c=>c.fault)).size===8,'eight different faults');ok(!C.some(c=>/burnt|rust|tap 1|filter/i.test(c.s+c.t)),'complaint gives the answer away');
const res=()=>p.textContent('#eaRes'),pick=async f=>{await p.selectOption('#eaPick',f);await p.click('#eaChk');return res()};
for(let i=0;i<C.length;i++){const c=C[i];await p.selectOption('#eaSel',String(i));ok(await p.$eval('[data-act="line"]',e=>e.disabled),'door first');ok(!(await p.$('#eaT [data-p="plug"]'))||await p.$('#eaT [data-p="door"]'),'door hides the answer');
 ok(!/^Right/.test(await pick(c.fault)),`${c.t}: accepted with no readings`);await p.click('[data-act="look"]');if(c.fault!=='wet'){const r=await pick(c.fault);ok(/Not proven/.test(r),`${c.t}: accepted on a look (${r})`)}
 const call=c.fault==='tap'?'heat':'cool';await p.click(`[data-tc="${call}"]`);for(const a of ['spin','line','lv','sp','wind'])await p.click(`[data-act="${a}"]`);const log=await p.textContent('#eaLog');
 ok(c.m==='vs'?/R to C/.test(log)&&!/\btaps?\b/.test(log):/C to/.test(log)&&!/R to C/.test(log),`${c.t}: readings fit the motor`);ok(['static','tap'].includes(c.fault)||/0\.00 in/.test(log),`${c.t}: static with the blower dead`);
 for(const f of Object.keys(ES.FAULTS))if(f!==c.fault){const r=await pick(f);ok(!/^Right/.test(r),`${c.t}: accepted ${f}`)}ok(/^Right/.test(await pick(c.fault)),`${c.t}: right answer refused: ${await res()}`)}
ok(/8 of 8/.test(await p.textContent('#eaCnt')),'solved count');
// bench: every fault shows in the readings, mystery needs all six
await tab('test');for(const [c,pair,re] of [['good',2,/match/],['open',1,/No path/],['winding',4,/Under 100/],['unequal',2,/10% apart/]]){await p.click(`[data-cond="${c}"]`);for(let i=0;i<=pair;i++)await p.click(`[data-pair="${i}"]`);ok(re.test(await p.textContent('#eaVd')),'bench '+c+' '+await p.textContent('#eaVd'))}
await p.click('[data-cond="myst"]');const my=await p.evaluate(()=>__ecm.M.myst);await p.selectOption('#eaMp',my);await p.click('#eaMc');ok(/Finish/.test(await p.textContent('#eaMr')),'mystery needs six readings');for(let i=0;i<6;i++)await p.click(`[data-pair="${i}"]`);await p.click('#eaMc');ok(/^Right/.test(await p.textContent('#eaMr')),'mystery solved');
// field card prints on one letter page
const pdf=await p.pdf({format:'Letter',preferCSSPageSize:true});ok((pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g)||[]).length===1,'field card is one page');
ok(await p.$$eval('[aria-live="polite"]',e=>e.length)>=6,'live regions');await p.close()};
// phone: nothing spills out of its drawing and nothing important is tiny; #plugs opens the plugs tab
const phone=async()=>{const m=await open(390,844);for(const t of ['run','how','plugs','fix','test']){await m.click(`.lsTabs [data-ltab="${t}"]`);await m.waitForTimeout(100);
 const bad=await m.evaluate(()=>{const o=[];document.querySelectorAll('.lsPanel:not([hidden]) .eaBox svg:not(#eaW1,#eaW2)').forEach(s=>{const R=s.getBoundingClientRect();s.querySelectorAll('text').forEach(x=>{const r=x.getBoundingClientRect();if(r.width&&(r.left<R.left-.5||r.right>R.right+.5||r.top<R.top-.5||r.bottom>R.bottom+.5))o.push(s.id+': '+x.textContent)})});return o});ok(!bad.length,`phone text cut off on ${t}: ${bad.join(', ')}`)}
await m.goto('about:blank');await m.goto(url+'#plugs');await m.waitForTimeout(150);ok(await m.evaluate(()=>document.querySelector('.lsTabs [aria-pressed="true"]').dataset.ltab)==='plugs','#plugs link');await m.close()};
// reduced motion: nothing turns by itself
const calm=async()=>{const q=await open(1280,900,{reducedMotion:'reduce'});const w=()=>q.evaluate(()=>document.querySelector('#eaRun [data-u=wheel]').getAttribute('transform'));const w0=await w();await q.waitForTimeout(200);ok(await w()===w0,'reduced motion');await q.close()};
// Carlyle 06D: same press test on its running cutaway
const carlyle=async()=>{const c=await b.newPage({viewport:{width:1280,height:1000}});await c.addInitScript(()=>localStorage.setItem('ls-disc','1'));await c.goto('file://'+process.cwd()+'/full-tool-comp-tool.html');await c.waitForTimeout(200);
 for(const k of await c.$$eval('#c6Svg circle[data-part]',e=>e.map(x=>x.dataset.part))){const r=await c.evaluate(k=>{const r=document.querySelector(`#c6Svg circle[data-part="${k}"]`).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]},k);await c.mouse.move(...r);await c.mouse.down();await c.waitForTimeout(100);await c.mouse.up();ok(await c.evaluate(k=>document.querySelector(`#c6Parts [data-part="${k}"]`).classList.contains('blue'),k),'Carlyle tap '+k);await c.click(`#c6Parts [data-part="${k}"]`)}await c.close()};
await Promise.all([desktop(),phone(),calm(),carlyle()]);
console.log(fails.length?'FAIL\n'+fails.join('\n'):'testecm: passed');await b.close();process.exit(fails.length?1:0)})();
