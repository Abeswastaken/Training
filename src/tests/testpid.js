// Controls, PID tuning: every step through the buttons and sliders a learner uses, every kind of trouble in "Read the trend", free play, phone.
// Run from src/dist: node ../tests/testpid.js
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),errs=[],fails=[],ok=(c,m)=>{if(!c)fails.push(m)};
const open=async(w,h)=>{const p=await (await b.newContext({viewport:{width:w,height:h},hasTouch:w<700})).newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))errs.push(m.text())});
 await p.goto('file://'+process.cwd()+'/fullctl.html#pid');await p.waitForTimeout(300);await p.evaluate(()=>{const d=document.getElementById('discOk');if(d)d.click()});return p};
const p=await open(1400,950);
ok(await p.evaluate(()=>!document.getElementById('pidSec').hidden&&document.querySelector('.layout').hidden&&document.getElementById('hxNav').hidden&&document.getElementById('run').hidden),'#pid opens the section alone');
const go=i=>p.click(`[data-ptab="${i}"]`),g=()=>p.evaluate(()=>__pid.S().g),live=()=>p.evaluate(()=>(document.getElementById('pidLive')||{}).textContent||'');
/* a slider the way a person uses it: real key presses on it, or the plus and minus buttons */
const set=async(k,v)=>{const n=await p.evaluate(([k,v])=>{const i=document.getElementById('pid_'+k);const S=__pid.S(),c=S.x?S.x.c:S.c;let n=0,cur=+i.value;const l=[...Array(+i.max+1).keys()];i.focus();window.__t=null;return cur},[k,v]);
 for(let q=0;q<90;q++){const x=await p.evaluate(k=>{const S=__pid.S();return k==='sp'?S.z.sp:(S.x?S.x.c:S.c)[k]},k);if(Math.abs(x-v)<1e-6)return;await p.click(`[data-pst="${k}:${x<v?1:-1}"]`)}fails.push('slider '+k+' never got to '+v)};
const line=async(m,tap)=>{const [x,y]=await p.evaluate(m=>{const G=document.getElementById('pidG').getBoundingClientRect(),g=PIDA_geo(m);return [G.left+g*G.width,G.top+G.height*.3]},m);await p.mouse.move(x-(tap?0:60),y);await p.mouse.down();if(!tap){await p.mouse.move(x-20,y);await p.mouse.move(x,y)}await p.waitForTimeout(30);await p.mouse.up();await p.waitForTimeout(40)};
await p.evaluate(()=>{window.PIDA_geo=m=>(46+m/70*(784-46))/800});
const tops=()=>p.evaluate(()=>__pid.M.tops(__pid.S().R.H)),ans=async w=>{await p.click(`#pidAsk [data-pans]:has-text("${w}")`)};
// 1 on/off
await go(0);await set('diff',.5);ok(await g()===0,'1a not yet with one differential');await set('diff',3);ok(await g()===1,'1a both tried');await line(30);ok(await g()===1,'1b not at any minute');const t0=await tops();await line(t0[1]);ok(await g()===2,'1b line on a top '+t0);
// 2 P only
await go(1);await set('pb',4);ok(await g()===0,'2a band 4 still swings');await set('pb',7);ok(await g()===1,'2a band 7 calm '+await live());await line(12);ok(await g()===1&&!await p.$('[data-pans]'),'2b not at minute 12');await line(31);ok(!!await p.$('[data-pans]'),'2b question');await ans('valve is too small');ok(await g()===1,'2b wrong answer does not pass');await ans("P can't");ok(await g()===2,'2b right answer');
await set('oat',36);ok(await g()===2,'2c 36 not yet '+await live());await set('oat',42);ok(await g()===3,'2c 42 '+await live());ok(!!await p.$('[data-pgo="next"]'),'2 next button');await p.click('[data-pgo="next"]');
// 3 add I
ok(await p.evaluate(()=>__pid.tab)===2,'3 opens');await set('ti',5);ok(await g()===0,'3a ti 5 '+await live());await set('ti',15);await set('pb',8);ok(await g()===1,'3a '+await live());await line(66);ok(!!await p.$('[data-pans]'),'3b question '+await live());await ans('What the reset');ok(await g()===2,'3b');await set('pb',40);ok(await g()===2,'3c band alone '+await live());await set('ti',50);ok(await g()===3,'3c '+await live());
// 4 add D
await go(3);await set('td',.4);ok(await g()===0,'4a .4 '+await live());await set('td',1.2);ok(await g()===1,'4a '+await live());await p.check('[data-pflick]');ok(await g()===2,'4b '+await live());await set('td',0);ok(await g()===2,'4c still band 4 '+await live());await set('pb',9);await set('ti',16);ok(await g()===3,'4c '+await live());
// 5 the recipe
await go(4);await p.click('[data-pmode="p"]');ok(await g()===0,'5a band 12 does not swing');await set('pb',5);ok(await g()===0,'5a 5 dies out '+await live());await set('pb',3);ok(await g()===1,'5a 3 swings '+await live());
let t=await tops();await line(t[1]+1,true);await line(t[3]-1,true);ok(await g()===1,'5b not two in a row');await line(t[2],true);ok(await g()===2,'5b '+await live()+' '+await p.evaluate(()=>__pid.S().marks));await set('pb',4);ok(await g()===2,'5c 4');await set('pb',6.5);ok(await g()===3,'5c 6.5');
await p.click('[data-pmode="pi"]');await set('ti',4);ok(await g()===3,'5d ti 4 '+await live());await set('ti',20);await set('pb',8);ok(await g()===4,'5d '+await live());ok(await p.evaluate(()=>[0,1,2,3,4].every(i=>/✓/.test(document.querySelector(`[data-ptab="${i}"]`).textContent))),'all five steps ticked');
await p.click('[data-pgo="room"]');ok(await p.evaluate(()=>!!__pid.S().q&&__pid.S().g===3),'another room');
const found=await p.evaluate(()=>{const s=__pid.S();for(let pb=3;pb<=15;pb++)for(let ti=8;ti<=30;ti++)if(__pid.good(__pid.M.run({pb,ti},{q:s.q})))return [pb,ti];return null});ok(!!found,'the other room can be tuned');if(found){await set('ti',found[1]);await set('pb',found[0]);ok(await g()===4,'other room '+found+' '+await live())}
// read the trend: every case, wrong guess, guess without proof, proof, repair
await go(5);const ids=await p.evaluate(()=>Object.keys(__pid.CASES)),info=[];
for(const id of ids)for(let n=0;n<3;n++){await p.evaluate(id=>__pid.newCase(id),id);const need=await p.evaluate(id=>__pid.CASES[id].need,id);
 await p.click(`[data-pdx="${id}"]`);ok(await p.evaluate(()=>!__pid.S().x.right),id+': solved without a check');
 for(const k of ['tune','stem','pipe','temp','man'])await p.click(n?`.pidChk [data-pck="${k}"]`:`#pidHot [data-pck="${k==='man'?'tune':k}"]`,{force:true}).catch(()=>{});if(!n)await p.click('.pidChk [data-pck="man"]');
 const seen=await p.evaluate(()=>({...__pid.S().x.seen}));ok(Object.keys(seen).length===5&&Object.values(seen).every(t=>t.length>12&&!/NaN|undefined|null/.test(t)),id+': checks '+JSON.stringify(seen));if(!n)info.push([id,seen]);
 const wrong=ids.find(k=>k!==id&&k!=='none');await p.click(`[data-pdx="${wrong}"]`);ok(await p.evaluate(()=>!__pid.S().x.right),id+': wrong guess taken');
 await p.click(`[data-pdx="${id}"]`);ok(await p.evaluate(()=>__pid.S().x.right),id+': right guess not taken');
 if(await p.evaluate(id=>!!__pid.CASES[id].tune,id)){ok(await p.evaluate(()=>!__pid.S().x.good),id+': good before the repair');const m=await p.$('[data-pmode="pi"][aria-pressed="false"]');if(m)await m.click();await p.evaluate(()=>{__pid.moved('ti',20,true);__pid.moved('pb',8,true)});ok(await p.evaluate(()=>!!__pid.S().x.good),id+': settings 8/20 do not fix it: '+await live())}
 ok(!!await p.$('[data-pgo="case"]'),id+': no next room button');const h=await p.evaluate(()=>{const x=__pid.S().x;return [x.R.hold1,x.R.hold2,x.R.pp]});ok(h[0]<=1.2&&h[1]<=(id==='rev'?2:1.2),id+': after the repair '+h.map(v=>v.toFixed(2)))}
// free play
await go(6);await p.waitForTimeout(700);ok(await p.evaluate(()=>__pid.S().z.t>100),'free play runs');await p.click('#pidDk',{force:true});ok(await p.evaluate(()=>__pid.S().z.door===1),'door opens in the picture');await p.click('[data-pgo="man"]');ok(await p.evaluate(()=>__pid.S().z.man!=null),'manual');await p.click('[data-pgo="man"]');
for(const m of ['onoff','p','pid','pi'])await p.click(`[data-pmode="${m}"]`);await set('sp',68);await p.click('#pidRun');const t1=await p.evaluate(()=>__pid.S().z.t);await p.waitForTimeout(300);ok(await p.evaluate(()=>__pid.S().z.t)===t1,'pause');
// back to the trainer
await p.click('[data-sim="ddc"]');await p.waitForTimeout(150);ok(await p.evaluate(()=>document.getElementById('pidSec').hidden&&!document.querySelector('.layout').hidden&&!document.getElementById('hxNav').hidden&&!document.getElementById('run').hidden&&document.querySelector('[data-sim="ddc"]').getAttribute('aria-pressed')==='true'),'back to the trainer');
const a=await p.evaluate(()=>__rt.cur().S.t);await p.waitForTimeout(300);ok(await p.evaluate(()=>__rt.cur().S.t)>a,'the trainer runs again');
// phone: nothing wider than the screen, the line can be dragged with a finger, the trend stays in view
const q=await open(390,844);for(let i=0;i<7;i++){await q.evaluate(i=>__pid.go(i),i);await q.waitForTimeout(80);ok(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'phone wider than the screen, tab '+i)}
await q.evaluate(()=>{__pid.go(4);scrollTo(0,document.getElementById('pidSet').getBoundingClientRect().bottom+scrollY-700)});await q.waitForTimeout(100);ok(await q.evaluate(()=>{const r=document.querySelector('.pidTrend').getBoundingClientRect();return r.top>=-1&&r.bottom<450}),'phone: trend stays in view');
const r=await q.evaluate(()=>{const r=document.getElementById('pidG').getBoundingClientRect();return [r.left+r.width*.6,r.top+60]});await q.touchscreen.tap(...r);await q.waitForTimeout(60);ok(await q.evaluate(()=>Math.abs(__pid.S().m-39)<4),'phone: tap moves the line '+await q.evaluate(()=>__pid.S().m));
if(process.argv[2])info.forEach(([k,s])=>console.log(k,'\n  '+Object.entries(s).map(([a,b])=>a+': '+b).join('\n  ')));
console.log('FAILS',fails.length,fails);console.log('ERR',errs);await b.close();process.exit(fails.length||errs.length?1:0)})();
