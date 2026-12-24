// Controls, calibration: every thermostat with every kind of trouble, worked through with the real buttons by following the "Next" line and the trouble table.
// Then the pairs of "Which way does it fail?", press and hold, keyboard, and a phone. Run from src/dist: node ../tests/testcal.js [only this thermostat]
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),errs=[],fails=[],ok=(c,m)=>{if(!c)fails.push(m)},only=process.argv[2];
const open=async(w,h,calm)=>{const p=await (await b.newContext({viewport:{width:w,height:h},hasTouch:w<700,reducedMotion:calm?'reduce':'no-preference'})).newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))errs.push(m.text())});
 await p.goto('file://'+process.cwd()+'/fullctl.html#cal');await p.waitForTimeout(300);await p.evaluate(()=>{const d=document.getElementById('discOk');if(d)d.click()});return p};
const p=await open(1400,950,true),S=()=>p.evaluate(()=>{const s=__cal.V().s;return {...s,want:CALM_(s)}}),pr=(q,o)=>p.click('#calSec '+q,o);
await p.evaluate(()=>{window.CALM_=s=>__cal.M.want(s)});
ok(await p.evaluate(()=>!document.getElementById('calSec').hidden&&document.querySelector('.layout').hidden&&document.getElementById('hxNav').hidden&&document.getElementById('run').hidden),'#cal opens the section alone');
const ff=s=>p.evaluate(s=>{const S=__cal.V().s;for(let t=0;t<s;t+=.25)__cal.M.step(S,.25)},s);
const slide=async(id,v)=>{await p.evaluate(([id,v])=>{const e=document.getElementById(id);e.focus();e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},[id,v])};
const nx=()=>p.evaluate(()=>{const s=__cal.V().s,n=__cal.next(s);return {...n,p:s.p,want:__cal.M.want(s),main:s.main,lost:s.lost,warm:s.warm}});
/* what a learner does: the next line, and the trouble table when the screw does nothing */
const play=async(id,kind,log)=>{const U=await p.evaluate(id=>({...__cal.M.U[id]}),id);let fixed=false;
 for(let i=0;i<90;i++){const n=await nx();log.push(n.k||'done');if(n.i<0)return i;
  if(/undefined|NaN|null/.test(n.t))fails.push(id+' '+kind+': text '+n.t);
  if(n.part==='wait'){await ff(300);continue}
  if(n.part==='main'){await pr('[data-csel="main"]');if(U.dn)await pr(`[data-cmn="${n.k==='mainN'?18:13}"]`);else await slide('calM',U.main)}
  else if(n.part==='cover')await pr('.calTools [data-cp="cover"]');else if(n.part==='gauge'||n.part==='port')await pr(`[data-cgo="${n.part}"]`);
  else if(n.part==='sens'){await pr('[data-csel="sens"]');await slide('calS',await p.evaluate(id=>{const U=__cal.M.U[id],s=__cal.V().s;return U.list.findIndex(x=>Math.abs(__cal.M.sens(U,x)-s.jobSens)<.05)},id))}
  else if(n.part==='dial'||n.part==='niteDial'){const s=await S(),N=n.part==='niteDial';await pr(`[data-csel="${n.part}"]`);await slide(N?'calN':'calD',Math.round((n.k==='end'?N?s.spN:s.sp:s.room)*2)/2)}
  else if(n.part==='therm'){await pr('[data-csel="therm"]');await slide('calT',0)}
  else if(n.part==='screw'||n.part==='nite'){const s=await S(),e=s.want-s.tgt,big=Math.abs(e)>1.4||s.want<.05||s.want>s.main-.1;
   /* somebody who has found out which way the screw goes. off: how far it is really out, also when the needle sits at one end */
   const o=s.noz&&s.restr>.01?(n.part==='nite'?s.offN:s.off):e;await pr(`[data-csel="${n.part}"]`);await p.evaluate(d=>{const e=document.querySelector(`#calSec [data-ctn="${d}"]`);e.focus();e.click()},(o>0?-1:1)*U.dir*(big?2:.25));await ff(6);continue}
  else if(n.part===null&&/screw does nothing/.test(n.t)){fixed=true;await pr('[data-csel="air"]');await pr(n.p<.05?'[data-cgo="restr"]':'[data-cgo="clean"]')}
  else if(n.part===null&&/still moves/.test(n.t)){await ff(8);const m=await nx();if(kind==='slow'&&!fixed){ok(/still moves/.test(m.t),id+' slow: the needle is there after 8 s');fixed=true;await pr('[data-csel="air"]');await pr('[data-cgo="restr"]')}continue}
  await ff(6)}
 return -1};
const units=await p.evaluate(()=>__cal.IDS.map(id=>[id,__cal.M.U[id].kinds])),sum={};
for(const [i,[id,kinds]] of units.entries()){if(only&&only!==id)continue;await pr(`[data-ctab="${i}"]`);
 for(const kind of kinds)for(let r=0;r<(kind==='cal'?3:1);r++){await p.evaluate(k=>__cal.newJob(k),kind);const log=[],s0=await S();
  ok(s0.say&&s0.where&&!/undefined|NaN/.test(await p.textContent('#calJob')),id+' '+kind+': work order');
  await pr('[data-cgo="check"]');ok(!await p.evaluate(()=>__cal.V().passed),`${id} ${kind}: passes before anything is done`);
  const n=await play(id,kind,log);ok(n>=0,`${id} ${kind}: not done after 90 steps: ${log.slice(-12).join(' ')} | ${JSON.stringify(await nx()).slice(0,300)}`);
  if(kind==='slow'){const u=(await S()).used;if(!u.restr){await pr('[data-csel="air"]');await pr('.calTools [data-cp="cover"]');await pr('[data-cgo="restr"]');await ff(300);await play(id,kind,log)}}
  await pr('[data-cgo="check"]');const v=await p.evaluate(()=>({p:__cal.V().passed,r:__cal.V().res,t:document.getElementById('calRes').textContent}));
  ok(v.p,`${id} ${kind}: not accepted: ${JSON.stringify(v.r.filter(x=>!x[0]))}`);ok(!/undefined|NaN/.test(v.t),`${id} ${kind}: text ${v.t}`);sum[id+' '+kind]=n;
  if(kind==='none'||kind==='therm')ok((await S()).turn===0,`${id} ${kind}: the guide turned a screw that was right`)}}
if(only&&only!=='pair'){console.log('FAILS',fails.length,fails.slice(0,20),'ERR',errs,JSON.stringify(sum));await b.close();process.exit(fails.length||errs.length?1:0)}
/* things that can't be done, each with its message */
await pr('[data-ctab="0"]');await p.evaluate(()=>__cal.newJob('cal'));const note=()=>p.textContent('#calNext'),wait=()=>p.waitForTimeout(60);
await pr('[data-cgo="gauge"]');await wait();ok(/under the cover/.test(await note()),'gauge with the cover on: '+await note());await pr('[data-csel="screw"]');await p.evaluate(()=>{const e=document.querySelector('#calSec [data-ctn="2"]');e.focus();e.click()});await wait();ok(/under the cover/.test(await note())&&(await S()).turn===0,'screw with the cover on');
await p.focus('#calSvg [data-cp="cover"]');await p.keyboard.press('Enter');ok(!(await S()).cover,'Enter on the cover');await pr('[data-cgo="gauge"]');await pr('.calTools [data-cp="cover"]');await wait();ok(/in the way/.test(await note())&&!(await S()).cover,'cover on over the gauge');
await p.evaluate(()=>document.querySelector('#calSvg [data-cp="screw"]').dispatchEvent(new MouseEvent('click',{bubbles:true})));ok(await p.evaluate(()=>__cal.V().sel)==='screw','a tap on the screw brings up its buttons');
{const m=await p.$('#calSec [data-ctn="2"]'),q=await m.boundingBox();await p.mouse.move(q.x+q.width/2,q.y+10);await p.mouse.down();await p.waitForTimeout(1000);await p.mouse.up();const t=(await S()).turn;ok(t>=6&&t<=14,'press and hold turned '+t+' eighths');await p.waitForTimeout(300);ok((await S()).turn===t,'it stops when you let go')}
{await p.waitForTimeout(50);const w0=(await S()).t;await pr('[data-cgo="wait"]');await p.waitForTimeout(4600);const s=await S();ok(s.t-w0>280&&s.warm<.25,'stand back: '+(s.t-w0).toFixed(0)+' s, '+s.warm)}
await pr('[data-ctab="1"]');await p.evaluate(()=>__cal.newJob('cal'));await pr('.calTools [data-cp="cover"]');await pr('[data-csel="nite"]');await p.evaluate(()=>{const e=document.querySelector('#calSec [data-ctn="2"]');e.focus();e.click()});await wait();ok(/day side works/.test(await note()),'NITE screw at 13 psi');
await pr('[data-ctab="4"]');await p.evaluate(()=>__cal.newJob('cal'));await pr('.calTools [data-cp="cover"]');await pr('[data-cgo="gauge"]');await wait();ok(/test point screw/.test(await note()),'TK: gauge before the test point');await p.evaluate(()=>document.querySelector('#calSvg [data-cp="wrong"]').dispatchEvent(new MouseEvent('click',{bubbles:true})));await wait();ok(/acting strip/.test(await note()),'TK: the other screw');
await p.uncheck('#calGuide');await wait();ok(await p.evaluate(()=>!document.querySelector('.calTools .nx')&&!document.querySelector('.calSt .now')),'no hints without the guide');await p.check('#calGuide');
/* the pairs: each job with all four, only one of them is right */
await pr('[data-ctab="5"]');const jobs=await p.evaluate(()=>__cal.JOBS.map(j=>[j.k,__cal.combo(j)]));
for(const [k,[a,d]] of jobs){await p.evaluate(k=>__cal.newPair(k),k);const l=[['DA','NO'],['DA','NC'],['RA','NO'],['RA','NC']].filter(x=>x[0]!==a||x[1]!==d);l.push([a,d]);
 for(const [x,y] of l){await pr(`[data-cpa="${x}"]`);await pr(`[data-cpd="${y}"]`);await pr('[data-cgo="ptest"]');await p.waitForFunction(()=>!__cal.V().run,null,{timeout:9000});const v=await p.evaluate(()=>({ok:__cal.V().ok,r:__cal.V().res.map(q=>q[1]),t:document.getElementById('calSteps').textContent}));
  ok(v.ok===(x===a&&y===d),`${k} ${x}+${y}: ${v.ok} ${JSON.stringify(v.r)}`);ok(!/undefined|NaN/.test(v.t),k+' text')}}
ok(await p.evaluate(()=>[...document.querySelectorAll('#calMore .calTb tbody i')].length===0),'all four pairs are filled in');
{await p.evaluate(()=>__cal.newPair('off'));await slide('calX',4);await p.waitForTimeout(900);ok(await p.evaluate(()=>/\d+% open|open|shut/.test(document.getElementById('calSvg').textContent)),'the opening is written on the drawing');await p.check('#calAir');await p.waitForTimeout(900);ok(await p.evaluate(()=>__cal.V().br)<.1,'no air');}
/* phone */
{const q=await open(390,844),P=x=>q.evaluate(x);for(let i=0;i<6;i++){await q.click(`[data-ctab="${i}"]`);await q.waitForTimeout(150);const r=await P(()=>({w:document.documentElement.scrollWidth,small:[...document.querySelectorAll('#calSec button,#calSec input[type=range]')].filter(e=>e.offsetParent).map(e=>[e.textContent.slice(0,14),e.getBoundingClientRect().height]).filter(x=>x[1]<34)}));ok(r.w<=390,'phone tab '+i+': '+r.w+' wide');ok(!r.small.length,'phone tab '+i+': small buttons '+JSON.stringify(r.small))}
 await q.click('[data-ctab="2"]');await P(()=>__cal.newJob('cal'));const bx=await P(()=>{const e=document.querySelector('#calSvg [data-cp="cover"]');e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});await q.mouse.move(...bx);await q.mouse.down();await q.waitForTimeout(110);await q.mouse.up();ok(!await P(()=>__cal.V().s.cover),'phone: a slow press on the cover')}
console.log('FAILS',fails.length,fails.slice(0,20),'ERR',errs,JSON.stringify(sum));await b.close();process.exit(fails.length||errs.length?1:0)})();
