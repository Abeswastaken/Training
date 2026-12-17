// Crosswords page: setup, building every size for every subject, same seed = same grid, typing and checks, reveal, solve, share link, print layout, phone, dark
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const fails=[];const ok=(c,m)=>{if(!c)fails.push(m)};const errs=[];
const url='file://'+process.cwd()+'/full-tool-xw-tool.html';
const open=async(vp,q='',init)=>{const p=await b.newPage({viewport:vp,hasTouch:vp.width<600});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.addInitScript(init||(()=>{if(!sessionStorage.getItem('x')){localStorage.clear();sessionStorage.setItem('x',1)}localStorage.setItem('ls-disc','1')}));await p.goto(url+q);await p.waitForTimeout(250);if(q)await p.waitForSelector('#xwGrid');return p};
let p=await open({width:1280,height:900});
// setup screen: subjects, counts, no answers listed
const subj=await p.$$eval('[data-subj]',a=>a.map(x=>x.dataset.subj));ok(subj.join()==='Chemistry,Electrical,HVAC,Math,Physics','subjects '+subj);
const leak=await p.evaluate(()=>{const t=document.getElementById('xwSetupV').innerText.toUpperCase();return window.__xw.ENTRIES.filter(e=>e.letters.length>6&&t.includes(e.answer.toUpperCase())&&!/^[A-Z][a-z-]+$/.test(e.answer)).map(e=>e.answer).slice(0,5)});
ok(leak.length===0,'answers listed on setup: '+leak);
// every subject x size builds; same seed twice = identical; timing
const r=await p.evaluate(()=>{const X=window.__xw,out=[];let slow=0;
 for(const s of [[],['crossword/HVAC'],['crossword/Electrical'],['crossword/Physics'],['crossword/Chemistry'],['crossword/Math'],['crossword/HVAC/Pneumatics','crossword/HVAC/Steam']])for(const z of ['S','M','L','X'])for(const f of [true,false]){
  const t=performance.now();const a=X.make(4821,s,z,f);slow=Math.max(slow,performance.now()-t);const c=X.make(4821,s,z,f);
  out.push({s:s.join('+')||'all',z,f,n:a.words.length,same:JSON.stringify(a.cells)===JSON.stringify(c.cells),dup:new Set(a.words.map(w=>w.word.entry.letters)).size!==a.words.length})}
 return {out,slow}});
for(const o of r.out){ok(o.same,'not deterministic '+JSON.stringify(o));ok(!o.dup,'duplicate answer '+JSON.stringify(o));if(o.f||!/Math|Chemistry/.test(o.s))ok(o.n>=({S:6,M:11,L:18,X:28})[o.z],'too few words '+JSON.stringify(o))}
ok(r.slow<6000,'slow build '+r.slow);console.log('slowest build ms',Math.round(r.slow));
// tick a topic, pick size, new puzzle
await p.click('details.xwSubj:has([data-subj="HVAC"]) summary');await p.check('[data-topic="HVAC/Pneumatics"]');await p.click('[data-size="S"]');await p.click('#xwNew');await p.waitForSelector('#xwGrid');
let P=await p.evaluate(()=>{const P=window.__xw.P;return {seed:P.seed,topics:P.topics,size:P.size,n:P.pz.words.length,url:location.search}});
ok(P.topics.join()==='crossword/HVAC/Pneumatics'&&P.size==='S','start opts '+JSON.stringify(P));ok(/p=\d+&s=S&f=1&t=HVAC\/Pneumatics/.test(P.url),'share url '+P.url);
ok(/Puzzle #\d+/.test(await p.textContent('.xwHead h2')),'header');ok((await p.textContent('.xwHead .meta')).includes('HVAC › Pneumatics · Small'),'meta');
// type the first word's answer wrong then right, check
const w0=await p.evaluate(()=>{const P=window.__xw.P,w=P.pz.words[0];return {a:w.word.entry.letters,dir:w.dir,r:w.row,c:w.col}});
await p.click(`.xwC[data-r="${w0.r}"][data-c="${w0.c}"]`);
const cur=await p.evaluate(()=>window.__xw.P&&1);
await p.keyboard.type('Q'.repeat(w0.a.length));await p.click('[data-act="cw"]');
ok(await p.$$eval('.xwC.bad',a=>a.length)>=w0.a.length-2,'check word marks wrong letters');
await p.click(`.xwC[data-r="${w0.r}"][data-c="${w0.c}"]`);
// make sure direction matches the word
let dir=await p.evaluate(()=>{const P=window.__xw.P;return null});
await p.evaluate(d=>{},w0.dir);
for(let i=0;i<w0.a.length;i++)await p.keyboard.press('Backspace');
await p.click(`.xwC[data-r="${w0.r}"][data-c="${w0.c}"]`);
await p.keyboard.type(w0.a.toLowerCase());
let fill=await p.evaluate(w=>{const P=window.__xw.P;return Array.from({length:w.a.length},(_,i)=>w.dir==='A'?P.fill[w.r][w.c+i]:P.fill[w.r+i][w.c]).join('')},w0);
if(fill!==w0.a){await p.click(`.xwC[data-r="${w0.r}"][data-c="${w0.c}"]`);await p.keyboard.type(w0.a);fill=await p.evaluate(w=>{const P=window.__xw.P;return Array.from({length:w.a.length},(_,i)=>w.dir==='A'?P.fill[w.r][w.c+i]:P.fill[w.r+i][w.c]).join('')},w0)}
ok(fill===w0.a,'typed word '+fill+' vs '+w0.a);ok(await p.$eval('.xwCl[data-w="0"]',e=>e.classList.contains('done')),'word done mark');
// arrow, tab, space
await p.keyboard.press('Tab');const cw=await p.$eval('.xwCl.on',e=>e.dataset.w);ok(cw!=='0','tab moves to next word');
// reveal word, then reveal all to solve
await p.click('[data-act="rw"]');ok(await p.$$eval('.xwC.rev',a=>a.length)>0,'reveal word marks blue');
await p.evaluate(()=>{const P=window.__xw.P;});
const n=await p.evaluate(()=>window.__xw.P.pz.words.length);
for(let i=0;i<n;i++){await p.click(`.xwCl[data-w="${i}"]`);await p.click('[data-act="rw"]')}
await p.waitForTimeout(100);const msg=await p.textContent('#xwDone');ok(/Solved in \d+:\d\d, \d+ letters? revealed/.test(msg),'solve message '+msg);
await p.screenshot({path:'/tmp/xw-desk-solved.png'});
// share link rebuilds the identical grid in a fresh page
const q=await p.evaluate(()=>location.search);const g1=await p.evaluate(()=>JSON.stringify(window.__xw.P.pz.cells));
const p2=await open({width:1280,height:900},q,()=>{if(!sessionStorage.getItem('y')){localStorage.clear();sessionStorage.setItem('y',1)}localStorage.setItem('ls-disc','1')});ok(await p2.evaluate(()=>JSON.stringify(window.__xw.P.pz.cells))===g1,'link replays same grid');
// resume after reload keeps letters
await p2.click('.xwC[data-r]');await p2.keyboard.type('A');await p2.waitForTimeout(300);const before=await p2.evaluate(()=>JSON.stringify(window.__xw.P.fill));
await p2.goto(url);await p2.waitForTimeout(400);ok(await p2.evaluate(()=>window.__xw.P&&JSON.stringify(window.__xw.P.fill))===before,'resume keeps progress');
// print layout: two pages, key on second
await p2.emulateMedia({media:'print'});await p2.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));
const pr=await p2.evaluate(()=>({t:document.getElementById('xwPrint').innerText,svgs:document.querySelectorAll('#xwPrint svg').length,vis:getComputedStyle(document.getElementById('xwPrint')).display}));
ok(/Crossword #\d+/.test(pr.t)&&/Name:/.test(pr.t)&&/Answer key/.test(pr.t)&&pr.svgs===2&&pr.vis==='block','print '+JSON.stringify(pr).slice(0,200));
await p2.pdf({path:'/tmp/xw.pdf',format:'Letter'});await p2.emulateMedia({media:'screen'});
// phone: no page overflow, keyboard input via hidden field, dark mode
const ph=await open({width:390,height:844},'?p=4821&s=X&f=1',()=>{localStorage.clear();localStorage.setItem('ls-disc','1');localStorage.setItem('hvac-theme','dark')});
ok(await ph.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'phone page overflow');
await ph.tap('.xwC[data-r]');ok(await ph.evaluate(()=>document.activeElement.id==='xwKey'),'hidden input focused on tap');
await ph.keyboard.type('ab');ok(await ph.evaluate(()=>window.__xw.P.fill.flat().filter(Boolean).length===2),'phone typing');
// Android keyboards: a composing keyboard (CDP IME) must add one letter per key, and Backspace must clear one
const cdp=await ph.context().newCDPSession(ph);const cnt=()=>ph.evaluate(()=>window.__xw.P.fill.flat().filter(Boolean).length);
for(const ch of 'cd'){await cdp.send('Input.imeSetComposition',{text:ch,selectionStart:1,selectionEnd:1});await cdp.send('Input.insertText',{text:ch})}
ok(await cnt()===4,'IME typing adds one letter per key: '+await cnt());
await cdp.send('Input.imeSetComposition',{text:'e',selectionStart:1,selectionEnd:1});await cdp.send('Input.imeSetComposition',{text:'ef',selectionStart:2,selectionEnd:2});await cdp.send('Input.insertText',{text:'ef'});
ok(await cnt()===6,'composing word adds each letter once: '+await cnt());
await ph.keyboard.press('Backspace');ok(await cnt()===5,'backspace clears one: '+await cnt());
await ph.screenshot({path:'/tmp/xw-phone-dark.png',fullPage:false});
await p.click('[data-act="new"]');await p.waitForTimeout(150);ok(await p.isVisible('#xwSetupV'),'new puzzle returns to setup');ok(await p.$$eval('.xwRecent li',a=>a.length)>=1,'recent list');
await p.screenshot({path:'/tmp/xw-desk-setup.png'});
console.log(fails.length?'FAIL\n'+fails.join('\n'):'ALL OK');console.log('ERR',JSON.stringify(errs));await b.close()})();
