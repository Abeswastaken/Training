// Mini-split simulator with real presses while it redraws: heads, outdoor unit, parts, remote, every service call (refused without proof, solved with it), every code's "make it happen"
// node ../tests/testms.js
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:950}});const fails=[],errs=[];const ok=(c,m)=>{if(!c)fails.push(m)};
p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(()=>{localStorage.clear();localStorage.setItem('ls-disc','1')});await p.goto('file://'+process.cwd()+'/full-tool-ms-tool.html');await p.waitForTimeout(300);
const down=async(x,y,ms=100)=>{await p.mouse.move(x,y);await p.mouse.down();await p.waitForTimeout(ms);await p.mouse.up()};
const press=async(sel,ms)=>{const r=await (await p.$(sel)).boundingBox();await down(r.x+r.width/2,r.y+r.height/2,ms)};
// a point where the part is really on top
const spot=k=>p.evaluate(k=>{const s=document.querySelector(`#miSvg [data-p="${k}"]`);if(!s)return null;const r=s.getBoundingClientRect();for(let i=1;i<24;i++)for(let j=1;j<24;j++){const x=r.x+r.width*i/24,y=r.y+r.height*j/24,h=document.elementFromPoint(x,y);if(h&&h.closest('.part')&&h.closest('.part').dataset.p===k)return [x,y]}return null},k);
await p.click('[data-spd="300"]');await p.waitForTimeout(400);await p.selectOption('#msHeads','2');await p.waitForTimeout(300);
let hit=0;for(let i=0;i<6;i++){const z=i%2;await press(`#msSvg [data-p="head${z}"]`,350);await p.waitForTimeout(150);if((await p.textContent('#msRemT')).endsWith('AB'[z]))hit++}ok(hit===6,`head taps while running: ${hit} of 6`);
await press('#msSvg [data-p="out"]',400);await p.waitForTimeout(150);ok(await p.isVisible('#miSvg'),'a tap on the outdoor unit opens Look inside');
for(const v of ['sys','head','board']){await p.click(`[data-iv="${v}"]`);const ps=await p.evaluate(()=>[...document.querySelectorAll('#miP button')].map(b=>b.dataset.ip));
 for(const k of ps){const pt=await spot(k);if(!pt){ok(false,`${v}: part ${k} can't be reached`);continue}await down(...pt,80);await p.waitForTimeout(40);ok(await p.evaluate(k=>document.querySelector(`#miP [data-ip="${k}"]`).getAttribute('aria-pressed')==='true',k),`${v}: tapping ${k} does nothing`)}}
await p.click('[data-ltab="sim"]');await p.click('#msReset');
for(const [k,re] of [['dn',/73/],['up',/74/],['fan',/HIGH/],['mode',/HEAT/],['mode',/COOL/],['test',/TEST/],['pwr',/OFF/],['pwr',/COOL/]]){await p.click(`[data-rk="${k}"]`);const t=await p.textContent('#msLcd');ok(re.test(t),`remote ${k}: ${t.replace(/\s+/g,' ')}`)}
await p.selectOption('#msF','low');await p.click('[data-rk="mode"]');await p.selectOption('#msHeads','4');await p.waitForTimeout(1000);
ok(!(await p.evaluate(()=>/NaN|undefined|Infinity/.test(document.getElementById('msSvg').innerHTML+document.getElementById('msR').innerText))),'NaN after changes');
await p.click('[data-ltab="calls"]');const N=await p.evaluate(()=>__ms.CALLS.map(c=>[c.f,__ms.PROVE[c.f][0]]));
for(let i=0;i<N.length;i++){await p.selectOption('#mcSel',String(i));await p.selectOption('#mcPick',N[i][0]);await p.click('#mcCheck');ok(/Could be/.test(await p.textContent('#mcRes')),`call ${i+1} accepted without proof`);
 for(const k of N[i][1]){const g=await p.evaluate(k=>__ms.LOOK.findIndex(l=>l[1].some(x=>x[0]===k)),k);await p.click(`[data-lg0="${g}"]`);await p.click(`[data-act="${k}"]`)}
 await p.click('#mcCheck');const t=await p.textContent('#mcRes');ok(/Right/.test(t),`call ${i+1} not solved: ${t.slice(0,80)}`);ok(!/NaN|undefined/.test(await p.evaluate(()=>document.getElementById('lsMain').innerText)),`call ${i+1} NaN`)}
await p.click('[data-ltab="codes"]');const codes=await p.evaluate(()=>[...document.querySelectorAll('[data-mk]')].map(b=>b.closest('tr').children[0].textContent.trim()));ok(codes.length>5,'codes listed '+codes.length);
for(const [c,h] of await p.evaluate(codes=>codes.map(c=>{document.querySelector('[data-ltab="codes"]').click();[...document.querySelectorAll('[data-mk]')].find(b=>b.closest('tr').children[0].textContent.trim()===c).click();const S=__ms.SIM;let h='nothing';for(let t=0;t<7200;t+=2){__ms.MS.step(S,2);if(S.code){h=S.code;break}}return [c,h]}),codes))ok(h===c,`make it happen ${c}: ${h}`);
ok(!errs.length,'page errors: '+errs.join(' | '));
console.log(fails.length?'FAIL\n'+fails.join('\n'):`testms: ${N.length} calls, ${codes.length} codes, all passed`);await b.close();process.exit(fails.length?1:0)})();
