const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m)};const res={};
await p.goto('file://'+process.cwd()+'/fullchill.html');await p.waitForTimeout(400);
await p.evaluate(()=>{document.getElementById('discOk')?.click()});
const ev=(f,a)=>p.evaluate(f,a);
const run=sec=>ev(n=>{const s=window.__rt.SIMS.chill;for(let i=0;i<n;i++)s.step(0.5)},Math.round(sec/0.5));
const fresh=(o={})=>ev(o=>{const s=window.__rt.SIMS.chill;s.sliders.forEach(x=>s.V[x.k]=x.v);document.getElementById('restart').click();Object.assign(s.V,o.V||{});Object.assign(s.S,o.S||{});(o.F||[]).forEach(k=>s.F[k]=true)},o);
const logs=(n=3)=>ev(n=>window.__rt.SIMS.chill.logs.slice(0,n).map(l=>l[1]).join(' | '),n);
const R=()=>ev(()=>{const s=window.__rt.SIMS.chill,S=s.S;return {st:s.stText(S),Q:Math.round(S.Qch),kwt:S.Qch>5?+(S.kW/S.Qch).toFixed(2):0,sup:+S.Tsup.toFixed(1),ret:+S.Tret.toFixed(1),ecw:+S.Tb.toFixed(1),lcw:+S.Tlc.toFixed(1),Pe:+S.Pe.toFixed(1),Pc:Math.round(S.Pc),eA:+(S.Tsup-s.ptT(S.Pe)).toFixed(1),cA:+(s.ptT(S.Pc)-S.Tlc).toFixed(1),lift:+S.lift.toFixed(1),lm:+S.liftMax.toFixed(1),fan:Math.round(S.fan*100),lv:Math.round(S.level),coc:+(S.cnd/300).toFixed(1),room:+S.Troom.toFixed(1),sc:+S.scale.toFixed(2)}});
for(const [n,o,sec] of [["base",{},1200],["load100 wb78",{V:{load:100,wb:78}},1500],["load50",{V:{load:50}},1500],["load30 tset85",{V:{load:30,tset:85,wb:72}},1500],["load15",{V:{load:15}},1500],
 ["condFoul",{F:["condFoul"],V:{load:100,wb:78}},1200],["evapFoul",{F:["evapFoul"]},900],["lowCharge",{F:["lowCharge"]},900],["noncond",{F:["noncond"]},900],["vanes",{F:["vanes"],V:{load:90}},1800],["sensor",{F:["sensor"],V:{load:30}},1800],
 ["towerFan",{F:["towerFan"]},1500],["towerFan30",{F:["towerFan"],V:{load:30,wb:68}},1500],["fill",{F:["fill"],V:{load:100,wb:78}},1500],["strainer",{F:["strainer"]},900],["makeup",{F:["makeup"]},7200],["blowdown",{F:["blowdown"]},40000],["chwPump",{F:["chwPump"]},300],
 ["sc1",{F:["condFoul","fill"],V:{load:100,wb:78}},1500]]){
 await fresh(o);await run(sec);const r=await R();res[n]=r;console.log(n.padEnd(13),JSON.stringify(r));console.log('    ',(await logs(3)).slice(0,330))}
// the model must behave: design point, each fault moves the right reading, trips happen
const X=res,in_=(v,a,b)=>v>=a&&v<=b,J=JSON.stringify;
ok(X.base.st==='running'&&in_(X.base.sup,43.5,44.5)&&in_(X.base.Q,215,235),'base 75% load '+J(X.base));
const d=X['load100 wb78'];ok(in_(d.Q,295,305)&&in_(d.kwt,0.5,0.58)&&in_(d.Pc,110,122)&&in_(d.eA,1,3)&&in_(d.cA,1,3)&&in_(d.ecw,84,86),'design point 300 t, 0.50-0.58 kW/ton, 110-122 psig, approaches 1-3°F '+J(d));
ok(X.load50.kwt<d.kwt&&X.load50.Pc<d.Pc,'part load lowers head pressure and kW/ton '+J(X.load50));
ok(X['load30 tset85'].st.includes('surge'),'light load with warm tower water surges '+J(X['load30 tset85']));
ok(X.condFoul.cA>=d.cA+3&&X.condFoul.Pc>d.Pc,'scaled condenser: wide condenser approach, higher head '+J(X.condFoul));
ok(X.evapFoul.eA>=X.base.eA+1.5,'fouled evaporator widens evap approach '+J(X.evapFoul));
ok(X.lowCharge.eA>=5&&X.lowCharge.Pe<X.base.Pe-3,'low charge: big evap approach, low suction '+J(X.lowCharge));
ok(X.noncond.cA>=6&&X.noncond.Pc>X.base.Pc+8,'air in the condenser raises head and condenser approach '+J(X.noncond));
ok(X.vanes.sup>50||X.vanes.room>78,'stuck vanes: building warms '+J(X.vanes));
ok(X.sensor.st==='running'&&in_(X.sensor.sup,38,40),'sensor 5°F high: real water held 5°F colder '+J(X.sensor));
ok(X.towerFan.st.includes('surge'),'tower fan trip leads to surge trip '+J(X.towerFan));
ok(X.fill.ecw>X['load100 wb78'].ecw+3,'clogged fill: warmer tower water '+J(X.fill));
ok(X.strainer.lcw>X.base.lcw+4,'clogged strainer: low condenser flow, wide range '+J(X.strainer));
ok(X.makeup.st.includes('condenser water flow')&&X.makeup.lv<30,'makeup stuck: basin empties, condenser flow trips '+J(X.makeup));
ok(X.blowdown.coc>6&&X.blowdown.sc>0.5,'blowdown stuck: cycles climb and scale builds '+J(X.blowdown));
ok(X.chwPump.st.includes('chilled water flow'),'chilled water pump coupling: flow trip '+J(X.chwPump));
// low leaving water trip reads the panel's own sensor: the same real water temperature trips a good sensor but not one reading 5°F high
const lw=await ev(()=>{const s=window.__rt.SIMS.chill,o={};for(const sen of [false,true]){s.sliders.forEach(x=>s.V[x.k]=x.v);document.getElementById('restart').click();s.F.sensor=sen;for(let i=0;i<600;i++)s.step(0.5);
  const snap=JSON.stringify(s.S);let hit=null;for(let tr=44;tr>=36&&!hit;tr-=0.1){Object.assign(s.S,JSON.parse(snap));s.S.Tret=tr;s.sub(0.05);if(s.S.trip)hit={tr:+tr.toFixed(1),sup:+s.S.Tsup.toFixed(1),trip:s.S.trip}}o[sen?'sensor':'good']=hit}s.F.sensor=false;return o});
ok(lw.good&&lw.good.trip==='low leaving chilled water'&&lw.sensor&&lw.sensor.trip!=='low leaving chilled water','low leaving water trip uses the sensed temperature '+J(lw));
await fresh();await run(900);await p.screenshot({path:'chill.png'});
await p.setViewportSize({width:390,height:800});await p.waitForTimeout(200);console.log('mobile sw',await ev(()=>document.documentElement.scrollWidth));
ok(await ev(()=>document.documentElement.scrollWidth)<=392,'phone overflow');
console.log('FAILS',fails);console.log('ERR',errs);await b.close();if(fails.length||errs.length)process.exit(1)})();
