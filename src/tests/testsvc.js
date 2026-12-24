// Service call: every visible fault has a complaint, and a call runs, scores and repairs for each fault.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[],fails=[];
const files=process.argv.slice(2).length?process.argv.slice(2):['full.html','fullctl.html','fullheat.html','fullmotor.html','fullboiler.html','fullair.html','fullcomb.html','fullchill.html','fullhx.html'];
await Promise.all(files.map(async f=>{
 const p=await b.newPage();p.on('pageerror',e=>errs.push(f+': '+e.message));
 await p.goto('file://'+process.cwd()+'/'+f);await p.waitForTimeout(300);
 const r=await p.evaluate(async()=>{const $=id=>document.getElementById(id);$("discOk")?.click();const R=window.__rt,out=[];
  // tests the learner does on the drawing (no button): how to do each one, by hand on the state
  const onAll=(S,v)=>Object.keys(S.on).forEach(k=>S.on[k]=v),OWN={rest:[S=>{S.tap='sup';onAll(S,false)}],load:[S=>{S.tap='sup';onAll(S,true)}],fin:[S=>{S.tap='fin';onAll(S,true)}],man:[S=>{S.tap='man';onAll(S,true)}],dial:[S=>onAll(S,false)],
   clk:[(S,sim)=>{onAll(S,false);S.on.furn=true;sim.actions.find(a=>a.id==='swgo').act(sim)}],cells:[S=>{S.fire=true},S=>{S.probe='c1'},S=>{S.probe='c2'},S=>{S.probe='c3'},S=>{S.probe='c4'}],blw:[1,2,3,4].map(i=>S=>{S.fire=true;S.bl=false;S.tf=0;S.probe='c'+i}),
   fans:[S=>{S.fans.k=S.fans.b=S.fans.d=false;S.fan='auto';S.fire=false;S.door='closed'},S=>{S.fans.k=S.fans.b=S.fans.d=true}],door:[S=>{S.fans.k=true;S.door='open'}],};
  // the boiler page's four systems: turn the valves and wait, as the learner would
  const sw=(sim,re)=>sim.switches.find(w=>w.l&&re.test(w.l(sim.S))).act(sim),wait=(sim,ok,max=7200)=>{for(let i=0;i<max&&!ok(sim.S);i+=5)R.step(10,.5)},off=[(S,sim)=>{wait(sim,S=>S.flame);sw(sim,/^Service switch/)}];
  const BY={hyd:{dp:[(S,sim)=>{wait(sim,S=>S.pumpOn);sim.go('pt:suc');R.step(60);sim.go('pt:dis')}],top:[(S,sim)=>{sim.V.t1=sim.V.t2=50;sim.go('pt:top')},S=>{}],hold:[(S,sim)=>{sim.V.t1=sim.V.t2=50},S=>{},S=>{S.fillOpen=false},S=>{}],aq:[(S,sim)=>{sim.V.t1=50;sim.V.t2=76;R.step(8000)}],off},
   steam:{trd:[(S,sim)=>{sim.go('th:r0i');wait(sim,S=>S.r[0].h>.95);R.step(60);sim.go('th:r0o')}],tru:[(S,sim)=>{sim.go('th:r1i');wait(sim,S=>S.r[1].h>.95);R.step(60);sim.go('th:r1o')}],fill:[(S,sim)=>{sim.go('th:me');R.step(1200)}],pt:[(S,sim)=>{sim.resets(S).forEach(x=>x[1]());sim.V.t1=80;sim.V.cutin=.5;sim.V.diff=.5;R.step(9000)}],hold:[(S,sim)=>{sim.V.t1=50;R.step(1800)},S=>{S.feedValve=false},S=>{}],bdn:[(S,sim)=>{wait(sim,S=>S.flame);R.step(20);sw(sim,/^Blow down float/)}],off},
   air:{tesp:[(S,sim)=>{sim.go('m:p3');sim.go('m:p2')}],fd:[(S,sim)=>{sim.put('red','p1');sim.put('blue','p2')}],cd:[(S,sim)=>{sim.put('red','p3');sim.put('blue','p4')}],rd:[(S,sim)=>{sim.put('red','open');sim.put('blue','p1')}],sd:[(S,sim)=>{sim.put('red','p4');sim.put('blue','open')}],
    hood:['r0','r1','r2','r3'].map(h=>(S,sim)=>sim.go('h:'+h)),grt:[(S,sim)=>{sim.go('t:grl');sim.go('t:ret')}],split:[(S,sim)=>{sim.put('pa','ret');sim.put('pb','sup')}],dr:[(S,sim)=>{sim.go('door:0');sim.put('red','d1');sim.put('blue','open')}]},
   prv:{creep:[S=>{S.load=0},S=>{}],iso:[S=>{S.load=0},S=>{S.vin=S.vout=false},S=>{},S=>{}],full:[S=>{S.load=100}],bdn:[(S,sim)=>sw(sim,/^Blow off/)]},
   trp:{tv:[S=>{S.vout=false;S.tv=true}],bdn:[(S,sim)=>sw(sim,/^Blow off/)],reprime:[S=>{S.vin=false},S=>{},S=>{S.vin=true},S=>{S.vout=false;S.tv=true}],backf:[S=>{S.vin=false;S.tv=true}]}};
  // the heat exchanger rigs: tap the thermometers, put the gauge and the flow meter on the pipes
  const tap=(...ids)=>ids.map(i=>(S,sim)=>sim.go(i)),two=(s,a,b)=>tap(`pt:${s}${a}`,`pt:${s}${b}`),T4=['dl:hi','dl:ho','dl:ci','dl:co'],WAT={hb:tap(...T4,'fl:h','fl:c'),ap:tap(...T4),cl:tap(...T4,'th:hi','th:ho','th:ci','th:co'),puh:two('h',0,1),dsh:two('h',1,2),dxh:two('h',2,3),puc:two('c',0,1),dsc:two('c',1,2),dxc:two('c',2,3)};
  const shut=v=>(S,sim)=>{const i=v.split(':')[1];if(i==null?S['v'+v]:S.iv[+i])sim.go(i==null?'iv:'+v:v)};
  Object.assign(BY,{xfurn:{ri:tap('th:sa','th:ra'),rt:tap('th:rm','th:ra'),fl:tap('fl:a'),gm:tap('ma:gm'),dr:tap('ma:dr'),fi:tap('ma:fi'),an:tap('ana')},xpipe:{hb:tap(...T4,'dl:qh','dl:qc')},xgask:{...WAT,vt:tap('vt:0')},xahr:{ef:tap('th:oa','th:ra','th:sa'),hb:tap('th:oa','th:sa','fl:as','th:ra','th:ea','fl:ae'),df:tap('ma:f'),de:tap('ma:s','ma:e'),pu:tap('pt:p0','pt:p1'),fh:tap('th:fh','th:fc','fl:g'),av:tap('av')},xhrv:{fl:tap('fl:as','fl:ae'),ef:tap('th:oa','th:ra','th:sa'),fo:tap('ma:fo','ma:fr'),co:tap('ma:c'),hd:tap('ma:h'),dt:tap('ctl')},xtank:{fl:tap('fl:h'),pu:tap('pt:b0','pt:b1'),hb:tap('dl:hi','dl:ho','fl:h'),li:[S=>S.T.fill(70),...tap('dl:hi')],dp:[(S,sim)=>{sim.V.use=2},...tap('th:out','th:well')],mx:[(S,sim)=>{sim.V.use=2},...tap('th:mix')],pr:[S=>S.T.fill(70),...tap('pt:cold')],vt:tap('vt'),ex:tap('exv'),tp:tap('tpv')},xcoil:{hb:tap('dl:hi','dl:ho','fl:w','th:ma','th:la','fl:air'),mx:tap('th:oa','th:ra','th:ma'),sn:tap('th:la'),df:tap('ma:f'),dc:tap('ma:c'),st:tap('pt:s0','pt:s1'),dw:tap('pt:ci','pt:co'),vt:tap('vt')},xcoax:{dp:tap('pt:in','pt:out'),dt:tap('th:in','th:out'),hr:tap('pt:in','pt:out','th:in','th:out'),rg:tap('rg'),pu:tap('pt:p0','pt:p1'),st:tap('pt:p1','pt:in')},xstm:{hb:tap('dl:co','dl:ci','fl:w'),st:tap('pt:s'),ss:tap('pt:m0','pt:m1'),tp:tap('pt:t1','pt:t2'),tt:tap('th:t1','th:t2'),cl:tap('dl:co')},xshel:{...WAT,vt:tap('vt:0'),tl:[shut('iv:2'),shut('iv:3'),...tap('pt:c2'),()=>{}]},xbraz:{dt:tap('th:hi','th:ho'),px:tap('pt:c','pt:h'),hb:tap('th:ci','th:co','fl:c'),cl:tap('th:co','dl:disp'),tp:tap('th:co','th:tap'),hr:tap('th:htg'),xo:[shut('c')],pr:[shut('c'),()=>{}],fv:[shut('f'),()=>{}]}});
  BY.chill={pn:tap('panel'),apE:tap('panel','dl:e1'),apC:tap('panel','dl:c1'),lw:tap('panel','dl:e1'),sg:tap('sight'),idle:[S=>{S.call=0;S.cdw=1;R.step(4600)},...tap('panel','dl:c0')],
   dE:tap('pt:e0','pt:e1'),dC:tap('pt:c0','pt:c1'),dS:tap('pt:s0','pt:s1'),dT:tap('pt:s1','pt:p1'),dP:tap('pt:q0','pt:q1'),fa:tap('am:f'),wb:tap('wb:o','wb:i'),cd:tap('cd:b','cd:m'),mt:tap('dl:mk','dl:bd')};
  const bulb=(k,...ps)=>[(S,sim)=>sim.putBulb(k),...ps.map(p=>(S,sim)=>{sim.V.bp=p}),(S,sim)=>sim.go('dl:s'+k)],cut=(S,sim)=>{if(!S.cut)sim.cut()},vf=f=>(S,sim)=>{if(S.vf!==f)sim.go('vf:'+f)};
  BY.pneu={tk:tap('dl:tk'),mg:tap('dl:pr'),fl:tap('dl:tk','dl:pf'),mn:tap('dl:pr','pt:m'),dw:[(S,sim)=>{if(!S.dopen)sim.drain()}],br:tap('th:rm','pt:b'),fg:[...tap('pt:b'),(S,sim)=>sim.finger()],bv:tap('pt:b','pt:h','pt:c'),sh:bulb('h',15),sc:bulb('c',15),
   sr:[...bulb('h',0),...[2,3,4,5,6,7,8,9,10,11,12,13,14].map(p=>(S,sim)=>{sim.V.bp=p})],hw:tap('th:h0'),cw:tap('th:c0'),cl:tap('th:h0','th:h1','th:h2')};
  BY.ddc={cs:[(S,sim)=>{if(!S.hoa)sim.hoa()}],rt:tap('th:rm','bp:AI1'),ot:tap('th:oa','bp:AI3'),r1:[vf('ohm'),...tap('vm:AI1'),(S,sim)=>sim.lift()],ln:[...tap('vm:AI1'),(S,sim)=>sim.lift(),...tap('bp:AI1')],hd:tap('bp:h','bp:c','bp:d'),fa:tap('am:fan'),d1:[(S,sim)=>{if(!S.hoa)sim.hoa()},vf('dc'),...tap('vm:DI1')],mx:tap('th:oa','th:mx','th:rm'),
   pw:[vf('ac'),...tap('vm:ACT')],yu:[vf('dc'),...tap('vm:Y','vm:U')],st:[vf('dc'),...tap('vm:U','dl:sh')],wy:[vf('dc'),...tap('vm:AO1','vm:Y')],sw:tap('dl:sw'),ho:[cut,...tap('dl:sh')],cr:[cut,(S,sim)=>sim.crank()],hw:tap('th:h0'),cw:tap('th:c0')};
  // the control loops: tools on the dots, an output in HAND, then wait and see
  const hand=(q,z,n)=>[(S,sim)=>{if(S.hd[q]==null)sim.go('hand:'+q);if(z)for(let i=0;i<3;i++)sim.go(`man:${q}:${z}`);R.step(n,.5)}],start=(S,sim)=>{sim.resets(S).forEach(x=>x[1]());R.step(160,.5)};
  BY.hw={ts:tap('th:ts'),ot:tap('th:oa'),bt:tap('th:tb'),mx:tap('th:tb','th:ts','th:tr'),dz:tap('pt:z'),st:tap('pt:a','pt:b'),pu:tap('pt:b','pt:c'),am:tap('am:p'),hv:[...tap('th:ts'),...hand('v','-',600)],hp:hand('p','',500)};
  BY.mau={da:tap('th:da'),dt:tap('th:oa','th:da'),bp:tap('ma:bp'),gi:tap('ma:gi'),gm:tap('ma:gm'),fl:[...tap('vm:fl'),start],kp:tap('ma:kp'),hg:hand('g','',400)};
  BY.rel={dr:tap('ma:dr'),tx:tap('ma:dr','ma:tx'),am:[(S,sim)=>{sim.V.oa=100;R.step(2400,.5)},...tap('am:r')],hr:hand('r','',1000)};
  const own=(sim,q)=>(BY[sim.id]||{})[q]||OWN[q]||[];
  for(const id of Object.keys(R.SIMS)){if(['hw','mau','rel'].includes(id))document.getElementById('simLoops')?.click();(document.querySelector(`[data-sim="${id}"]`)||document.getElementById('sim'+id[0].toUpperCase()+id.slice(1)))?.click();const sim=R.SIMS[id];
   const vis=sim.faults.filter(x=>!sim.hidden.includes(x[0])).map(x=>x[0]);const C=R.svc.C[id]||{};
   const missing=vis.filter(k=>!C[k]),extra=Object.keys(C).filter(k=>!vis.includes(k));
   let bad=[];
   for(const k of vis){const pr=(sim.prove||{})[k];if(sim.checks){if(!pr||!pr.flat().every(x=>sim.checks.some(c=>c[0]===x)))bad.push(k+':no check proves it');if(!C[k]||!C[k][2])bad.push(k+':no proof text')}
    R.svc.start(sim,k);if(!sim.F[k]||sim.call.f[0]!==k)bad.push(k+':notset');R.step(400);
    // without the proving check a right answer costs 10
    const wrongK=vis.find(x=>x!==k);R.svc.guess(sim,wrongK);R.svc.hint(sim);R.svc.guess(sim,k);
    if(sim.call.done!=="won"||sim.call.score!==(pr?50:60)||sim.F[k])bad.push(k+':score'+sim.call.score);
    if(sim.cmp&&!sim.call.cmp)bad.push(k+':no comparison');
    // with it, a clean call scores 100, and the fault's effects on the settings are repaired
    if(pr)for(const alt of pr){/* every way to prove it, each one alone */R.svc.start(sim,k);R.step(200);for(const q of [alt].flat()){const btn=document.querySelector(`[data-chk="${q}"]`);if(btn)for(let i=0;i<40&&!sim.call.did[q];i++){/* some checks can't tell yet: wait and try again */document.querySelector(`[data-chk="${q}"]`).click();if(!sim.call.did[q]){own(sim,q).forEach(f=>f(sim.S,sim));if(sim.resets)sim.resets(sim.S).forEach(x=>x[1]());R.step(200,.5)}}else own(sim,q).forEach(f=>{f(sim.S,sim);R.step(200,.5)})}R.svc.guess(sim,k);if(sim.call.score!==100)bad.push(`${k} proved by ${[alt].flat().join('+')}: clean call scored ${sim.call.score}`)}
    const fx=((C[k]||[])[1]||{}).fx||{};Object.keys(fx.v||{}).forEach(x=>{if(sim.V[x]!==sim.sliders.find(s=>s.k===x).v)bad.push(k+':'+x+' not repaired')})}
   // every one of those own tests gets ticked by doing it
   for(const c of (sim.checks||[]).filter(c=>c[3]===2&&!(sim.noChk&&sim.noChk(c[0])))){sim.sliders.forEach(s=>sim.V[s.k]=s.v);R.reset(sim);own(sim,c[0]).forEach(f=>{f(sim.S,sim);R.step(300,.5)});if(!(sim.did||{})[c[0]])bad.push('own test '+c[0]+' never ticked')}
   // UI path
   $("svcNew").click();const nOpt=vis.filter(k=>!(sim.na&&sim.na(k))).length;/* svcStart picks a random fault and setup; sim.na hides faults that do not apply to it (one-pipe steam hides the trap faults) */const ok=!!$("svcPick")&&nOpt>0&&$("svcPick").options.length===nOpt+1;$("svcQuit").click();
   out.push({id,n:vis.length,missing,extra,bad,ui:ok,best:localStorage.getItem("rt-svc-"+id)})}
  // go from system to system with a call open on each: nothing of the last ticket may be left behind (page errors are counted below)
  const all=Object.keys(R.SIMS),to=id=>{if(['hw','mau','rel'].includes(id))document.getElementById('simLoops')?.click();(document.querySelector(`[data-sim="${id}"]`)||document.getElementById('sim'+id[0].toUpperCase()+id.slice(1)))?.click()};
  if(all.length>1){for(const id of [...all,all[0]]){to(id);$("svcNew")?.click();if(R.cur().id!==id)out.push({id:id+' does not open',n:1,missing:[],extra:[],bad:['switching over'],ui:true})}for(const id of all){to(id);$("svcQuit")?.click()}}
  return out});
 r.forEach(x=>{console.log(f.padEnd(14),JSON.stringify(x));
  if(!x.n)fails.push(f+' '+x.id+': no visible faults');
  if(x.missing.length||x.extra.length||x.bad.length||!x.ui)fails.push(f+' '+x.id+': '+JSON.stringify({missing:x.missing,extra:x.extra,bad:x.bad,ui:x.ui}))});
 await p.close()}));
console.log('ERR',errs);if(errs.length)fails.push('page errors');
console.log(fails.length?'FAIL\n'+fails.join('\n'):'testsvc: all checks passed');if(fails.length)process.exitCode=1;await b.close()})();
