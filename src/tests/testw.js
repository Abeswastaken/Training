const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:950}});
const errs=[];const fails=[];const ok=(c,m)=>{if(!c)fails.push(m)};p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+process.cwd()+'/fullwire.html');await p.waitForTimeout(400);
await p.evaluate(()=>document.getElementById('discOk').click());
const ev=f=>p.evaluate(f);
const st=()=>ev(()=>{const W=window.__wt;return W.parts.map(x=>x.label+":"+JSON.stringify(Object.fromEntries(Object.entries(x.st).filter(([k,v])=>v!==false&&v!==0&&k!=="ang")))).join(" | ")});
const logs=()=>ev(()=>[...document.querySelectorAll('#log div')].slice(0,5).map(d=>d.textContent));
// example: power on, cool
await ev(()=>{const W=window.__wt;W.loadExample();W.parts.find(p=>p.type==="supply").st.on=true;W.parts.find(p=>p.type==="tstat").st.mode="cool";for(let i=0;i<5;i++)W.simulate(0.1);W.render()});
const s1=await st();console.log('EX cool:',s1);ok(/Contactor:\{"in":true\}/.test(s1)&&/Compressor:\{"run":true\}/.test(s1),'example cool: contactor in, compressor running');
// meter: V across contactor coil, ohms on comp
const mr=await ev(()=>{const W=window.__wt,m=W.meter;m.on=true;m.mode="V";const ct=W.parts.find(p=>p.type==="contactor"),c=W.parts.find(p=>p.type==="comp");m.red={p:ct.id,t:"A1"};m.black={p:ct.id,t:"A2"};const a=W.readMeter();m.red={p:c.id,t:"C"};m.black={p:c.id,t:"R"};const b=W.readMeter();m.mode="O";const c2=W.readMeter();W.parts.find(p=>p.type==="supply").st.on=false;W.simulate(0.1);const d=W.readMeter();m.red={p:c.id,t:"S"};const e=W.readMeter();m.mode="F";const cp=W.parts.find(p=>p.type==="cap");m.red={p:cp.id,t:"C"};m.black={p:cp.id,t:"HERM"};const f=W.readMeter();return [a,b,c2,d,e,f]});console.log('meter:',mr);ok(/^2[34]\.\d V AC/.test(mr[0]),'24 V across the coil');ok(/^2[34]\d V AC/.test(mr[1]),'240 V across the compressor');ok(/no Ω/.test(mr[2]),'ohms refused on a live circuit');ok(/µF/.test(mr[5]),'cap reads µF');
await p.waitForTimeout(300);await p.screenshot({path:'w1.png'});
// LPS open drops contactor
await ev(()=>{const W=window.__wt;W.parts.find(p=>p.type==="supply").st.on=true;W.simulate(0.1);W.parts.find(p=>p.type==="lps").st.open=true;W.simulate(0.1)});const s2=await st();console.log('lps open:',s2);ok(/Contactor:\{\}/.test(s2),'LPS open drops the contactor');
// cap fails -> hum -> overload
await ev(()=>{const W=window.__wt;W.parts.find(p=>p.type==="lps").st.open=false;W.parts.find(p=>p.type==="cap").st.bad=true;for(let i=0;i<100;i++)W.simulate(0.1)});const s3=await st();console.log('cap bad:',s3,await logs());ok(/Compressor:\{"ol":true/.test(s3),'bad cap: compressor trips on overload');
// short L1-L2 behind fuse? add wire from disc T1 to T2 (no fuse on T2 path) -> arc flash
await ev(()=>{const W=window.__wt;W.loadExample();const s=W.parts.find(p=>p.type==="supply");s.st.on=true;W.simulate(0.1);const d=W.parts.find(p=>p.type==="disc");W.termTap(d.id,"T1");W.termTap(d.id,"T2");W.simulate(0.1);W.render()});
const s4=await st();console.log('short:',s4,await logs());ok(/Panel:\{"tripped":true\}/.test(s4),'unfused short trips the breaker');await p.waitForTimeout(200);await p.screenshot({path:'w2.png'});
// short after fuse: contactor T1 to T2 with contactor pulled in -> fuse blows
await ev(()=>{document.getElementById('mOk').click();const W=window.__wt;W.loadExample();W.parts.find(p=>p.type==="supply").st.on=true;W.parts.find(p=>p.type==="tstat").st.mode="cool";W.simulate(0.1);W.simulate(0.1);const c=W.parts.find(p=>p.type==="contactor");W.termTap(c.id,"T1");W.termTap(c.id,"T2");W.simulate(0.1)});
const s5=await st();console.log('fused short:',s5,await logs());ok(/Fuse:\{"blown":true/.test(s5),'short after the fuse blows the fuse');
// 24V short R to C: with 3A fuse
await ev(()=>{document.getElementById('mOk').click();const W=window.__wt;W.loadExample();W.parts.find(p=>p.type==="supply").st.on=true;W.simulate(0.1);const t=W.parts.find(p=>p.type==="tstat");W.termTap(t.id,"R");W.termTap(t.id,"C");W.simulate(0.1)});
const s6=await st();console.log('R-C short:',s6,await logs());ok(/3A fuse:\{"blown":true/.test(s6)&&/Transformer:\{\}/.test(s6),'R-C short blows the 3 A fuse, transformer survives');
// contactor coil on 240
await ev(()=>{document.getElementById('mOk').click();const W=window.__wt;W.loadExample();W.parts.find(p=>p.type==="supply").st.on=true;W.simulate(0.1);const c=W.parts.find(p=>p.type==="contactor"),d=W.parts.find(p=>p.type==="disc");W.termTap(d.id,"T1");W.termTap(c.id,"A1");W.termTap(d.id,"T2");W.termTap(c.id,"A2");W.simulate(0.1)});
const s7=await st();console.log('coil on 240:',s7,await logs());ok(/Contactor:\{"burned":true/.test(s7),'24 V coil on 240 V burns');
// L1 to ground
await ev(()=>{document.getElementById('mOk').click();const W=window.__wt;W.loadExample();W.parts.find(p=>p.type==="supply").st.on=true;const g=W.addPart("gnd",900,100);W.simulate(0.1);const s=W.parts.find(p=>p.type==="supply");W.termTap(s.id,"L1");W.termTap(g.id,"G");W.simulate(0.1)});
const l8=await logs();console.log('L1-G:',l8);ok(/ARC FLASH/.test(l8[0]),'L1 to ground arc flash');
// 120V lamp L1-N works, on L1-L2 burns
await ev(()=>{document.getElementById('mOk').click();const W=window.__wt;W.loadExample();const s=W.parts.find(p=>p.type==="supply");s.st.on=true;const l=W.addPart("lamp120",900,100);W.termTap(s.id,"L1");W.termTap(l.id,"1");W.termTap(s.id,"N");W.termTap(l.id,"2");W.simulate(0.1)});
const l9=await ev(()=>window.__wt.parts.find(p=>p.type==="lamp120").st);console.log('lamp120 L1-N:',l9);ok(!l9.burned&&l9.v>110,'120 V lamp on L1-N lights');

// 40 VA transformer vs the 3 A fuse: extra 24 V coils across R and C. n contactors (0.6 A each) + m relays (0.16 A each) on top of the example's contactor
const over=(n,m,secs)=>p.evaluate(([n,m,secs])=>{document.getElementById('mOk').click();const W=window.__wt;W.loadExample();W.parts.find(p=>p.type==="supply").st.on=true;W.simulate(0.1);
 const t=W.parts.find(p=>p.type==="tstat"),f=W.parts.find(p=>p.type==="fuse3");
 const add=[];for(let k=0;k<n;k++)add.push("contactor");for(let k=0;k<m;k++)add.push("relay");add.forEach((ty,k)=>{const c=W.addPart(ty,900+k*10,300+k*10);W.termTap(t.id,"R");W.termTap(c.id,"A1");W.termTap(t.id,"C");W.termTap(c.id,"A2")});
 for(let i=0;i<secs*10;i++)W.simulate(0.1);const x=W.parts.find(p=>p.type==="xfmr");
 return {x:x.st.burned,f:f.st.blown,log:[...document.querySelectorAll('#log div')].slice(0,6).map(d=>d.textContent).join(" | "),smoke:document.getElementById('mB').textContent}},[n,m,secs]);
let r=await over(4,3,4);console.log('2.7 A, 4 s:',r.x,r.f);ok(!r.x&&!r.f,'brief 2.7 A overload: transformer rides through');
r=await over(4,3,15);console.log('2.7 A, 15 s:',r.x,r.f,r.smoke.slice(0,300));ok(r.x&&!r.f,'long 2.7 A overload burns the transformer, 3 A fuse holds');ok(/did not blow/.test(r.smoke),'message says the fuse did not blow (under its rating)');ok(!/would have blown instead/.test(r.smoke),'no wrong "fuse would have blown" message');
r=await over(6,0,15);console.log('3.3 A:',r.x,r.f);ok(r.f&&!r.x,'3.3 A overload: the 3 A fuse blows before the transformer burns');
console.log('FAILS',fails);console.log('ERR',errs);if(fails.length||errs.length)process.exitCode=1;
await b.close()})();
