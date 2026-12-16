// Oil furnace: normal cycle numbers, then each fault's symptom.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/fullheat.html');await p.waitForTimeout(400);
await p.evaluate(()=>{document.getElementById('discOk')?.click();document.querySelector('[data-sim=oil]').click()});
const ev=(f,a)=>p.evaluate(f,a);
const R=()=>ev(()=>{const s=window.__rt.SIMS.oil,S=s.S;return {st:s.stText(S),P:Math.round(S.pumpP),vac:+S.vac.toFixed(1),cad:Math.round(S.cadR),gph:+S.gph.toFixed(2),lam:+S.lam.toFixed(2),smoke:+S.smoke.toFixed(1),co2:+S.co2.toFixed(1),o2:+S.o2.toFixed(1),co:Math.round(S.co),net:Math.round(S.net),eff:+S.eff.toFixed(1),br:+S.breech.toFixed(3),of:+S.over.toFixed(3),rise:Math.round(S.Tsup-S.Troom),Tpl:Math.round(S.Tpl),room:+S.Troom.toFixed(1),soot:+S.soot.toFixed(2),pool:+(S.pool*128).toFixed(2),coH:Math.round(S.coHouse),dead:S.dead,lockC:S.lockCount}});
const logs=(n=4)=>ev(n=>window.__rt.SIMS.oil.logs.slice(0,n).map(l=>l[1]),n);
const fresh=(o={})=>ev(o=>{const s=window.__rt.SIMS.oil;s.sliders.forEach(x=>s.V[x.k]=x.v);document.getElementById('restart').click();Object.assign(s.V,o.V||{});s.S.Troom=60;(o.F||[]).forEach(k=>s.F[k]=true);Object.assign(s.S,o.S||{})},o);
const fails=[];const chk=(c,m)=>{if(!c)fails.push(m)};const OUT={};
const run=(sec)=>ev(n=>window.__rt.step(n,0.5),Math.round(sec/0.5));
await fresh();await run(20);console.log('t20 ',JSON.stringify(await R()));await run(40);console.log('t60 ',JSON.stringify(await R()));await run(600);OUT.t660=await R();console.log('t660',JSON.stringify(OUT.t660));
console.log(await logs(8));
for(const [name,o,sec] of [["air34",{V:{air:34}},600],["air80",{V:{air:80}},300],["psi100",{V:{pump:100}},300],["nozzle",{F:["nozzle"]},300],["ofilter",{F:["ofilter"]},400],["leak",{F:["leak"]},400],
 ["coupling",{F:["coupling"]},60],["motorOL",{F:["motorOL"]},60],["igniter",{F:["igniter"]},60],["gap",{F:["gap"]},120],["cad",{F:["cad"]},60],["cadLight",{F:["cadLight"]},30],
 ["water",{F:["water"]},900],["chimney",{F:["chimney"]},600],["baro",{F:["baro"]},300],["soot",{F:["soot"]},400],["blower",{F:["blower"]},600],["empty",{F:["empty"]},80],["drip",{F:["drip"]},1500]]){
 await fresh(o);await run(sec);OUT[name]=await R();console.log(name.padEnd(9),JSON.stringify(OUT[name]));console.log('          ',(await logs(3)).join(' | ').slice(0,300))}
// puffback by repeated resets
await fresh({F:["igniter"]});await run(60);
for(let i=0;i<4;i++){await ev(()=>{const s=window.__rt.SIMS.oil;const r=s.resets(s.S);const b=r.find(x=>/reset/i.test(x[0]));if(b)b[1]()});await run(60)}
OUT.resets=await R();console.log('resets',JSON.stringify(OUT.resets),(await logs(3)).join(' | ').slice(0,300));
await ev(()=>{const s=window.__rt.SIMS.oil;s.F.igniter=false;const r=s.resets(s.S);r.forEach(x=>{if(/30 s|reset button/i.test(x[0]))x[1]()})});await run(60);
OUT.fixed=await R();console.log('fixed ',JSON.stringify(OUT.fixed),(await logs(3)).join(' | ').slice(0,300));
await fresh();await run(120);await p.screenshot({path:'oil.png'});
const T=OUT.t660;chk(T.st==='firing'&&T.P===140&&T.cad<1600&&T.smoke<=1,'normal burner should fire clean at 140 psi');chk(T.co2>=11&&T.co2<=13.5,'normal CO2 '+T.co2);chk(T.eff>=84&&T.eff<=88,'normal efficiency inside NORA 84-88% ideal: '+T.eff);chk(T.net>=350&&T.net<=500,'normal net stack inside NORA 350-500 F: '+T.net);
chk(OUT.air34.smoke>2||OUT.air34.st!=='firing','closed air band should smoke');chk(OUT.air80.co2<OUT.t660.co2,'open air band lowers CO2');
['coupling','motorOL','igniter','empty','cad'].forEach(k=>chk(/lockout/.test(OUT[k].st),k+' should lock out'));chk(OUT.cadLight.st!=='firing','stray light should block start');
chk(OUT.ofilter.vac>6||/recycle|lockout/.test(OUT.ofilter.st),'clogged filter should starve the pump');chk(OUT.chimney.coH>0,'blocked chimney should put CO in the house');chk(OUT.blower.st==='limit open'||/limit/.test(OUT.blower.st),'dead blower should open the limit');
chk(OUT.resets.lockC>=2&&OUT.resets.pool>0,'repeated resets should pool oil');chk(OUT.fixed.dead==='puff','lighting a pooled chamber should puff back');
console.log(fails.length?'FAIL\n'+fails.join('\n'):'testoil: all checks passed');
console.log('ERR',errs);await b.close();process.exit(fails.length||errs.length?1:0)})();
