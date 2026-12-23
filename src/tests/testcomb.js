// Gas piping and burner models (comb_sim.js), no browser: pipe table, orifice table, clocking, chimney, house pressure, CO, then every fault.
const fs=require('fs'),path=require('path');
const CBM=new Function(fs.readFileSync(path.join(__dirname,'..','comb_sim.js'),'utf8')+';return CBM')();
const bad=[];const chk=(c,m)=>{if(!c)bad.push(m)},near=(a,b,t,m)=>chk(Math.abs(a-b)<=t,`${m}: ${a.toFixed(2)} (expected ${b})`);
const ON=(a='')=>({furn:a.includes('f'),wh:a.includes('w'),dryer:a.includes('d'),range:a.includes('r')});
const G=CBM.gas,B=CBM.burn;
const gas=(min,o={})=>{const V={...G.V0,...(o.s&&o.s.fuel==='lp'?G.SET.lp:{}),...o.v},S=Object.assign(G.init(),o.s),F=o.f||{},ev=[];G.step(S,F,V,min*60,t=>ev.push(t));return {S,F,V,r:S.r,ev}};
const burn=(min,o={})=>{const V={...B.V0,...o.v},S=Object.assign(B.init(V),o.s),F=o.f||{},ev=[];for(let t=0;t<min*60;t+=.5){B.step(S,F,V,.5,x=>ev.push(x));if(o.each)o.each(S)}return {S,F,V,ev,cell:i=>B.an({...S,probe:'c'+i},V)}};
// fuel gas code table, 0.5 in. w.c. loss: 1 in. pipe carries 320 CFH over 40 ft and 678 over 10 ft, 3/4 in. 247 over 20 ft, 1 1/4 in. 657 over 40 ft
for(const [d,L,q] of [[1,40,320],[1,10,678],[.75,20,247],[1.25,40,657],[.5,30,95]])near(CBM.drop(q,CBM.ID[d],L,CBM.FUEL.ng.cr),.5,.02,`${d} in. ${L} ft at ${q} CFH`);
near(CBM.orQ(.082,3.5,.6),19.0,.5,'#45 orifice, natural gas');near(CBM.orQ(.052,10,1.52),8.1,.3,'#55 orifice, propane');
// the trainer's own piping passes the table: every piece, sized for the longest run (meter to range)
{const L=G.V0.mlen+Math.max(...CBM.APP.map(a=>a[4])),q=a=>a[2]/G.V0.hv,ok=(d,c)=>CBM.drop(c,CBM.ID[d],L,CBM.FUEL.ng.cr)<=.505;chk(L===60,'longest run '+L);chk(ok(G.V0.msize,CBM.APP.reduce((s,a)=>s+q(a),0)),'main too small by the table');CBM.APP.forEach(a=>chk(ok(a[3],q(a)),a[1]+' branch too small by the table'))}
// a healthy house: everything holds, and the dial tells the truth
{const {r}=gas(1,{s:{on:ON('f')}});near(r.inp.furn,80000,300,'furnace input');near(r.pm.furn,3.5,.01,'manifold')}
{const {r,ev}=gas(1,{s:{on:ON('fwdr')}});chk(r.apps.every(a=>r.pin[a[0]]>=G.least({fuel:'ng'},a)),'everything on: an inlet is under its minimum');chk(!ev.length,'healthy house reports trouble: '+ev.join())}
{const {r}=gas(1,{s:{on:ON('fwd'),fuel:'lp'}});chk(r.apps.every(a=>a[0]==='range'||r.pin[a[0]]>=11),'propane inlets')}
{const S=Object.assign(G.init(),{on:ON('f')});G.step(S,{},G.V0,1);S.ang=0;S.sw={t:0,v:0};G.step(S,{},G.V0,120);near(7200/S.swLast*G.V0.hv,80000,900,'clocked input')}
// the orifices don't change with the gas: richer gas means more heat from the same flow
{const a=gas(1,{s:{on:ON('f')},v:{hv:1100}}).r,b=gas(1,{s:{on:ON('f')},v:{hv:950}}).r;near(a.qt,b.qt,.1,'flow with rich and lean gas');near(a.inp.furn/b.inp.furn,1100/950,.002,'input follows the heating value')}
{const a=gas(1,{s:{on:ON('f')},v:{ori:1.3}}).r;near(a.inp.furn,104000,300,'orifices drilled 30% too big')}
// gas faults
{const a=gas(1,{f:{svcDroop:1},s:{on:ON('f')}}),b=gas(1,{f:{svcDroop:1},s:{on:ON('fwdr')}});chk(a.r.pin.furn>4.5&&b.r.pin.furn<4.3,'worn regulator: fine alone, starved together')}
{const a=gas(6,{f:{lockup:1},s:{on:ON()}});chk(a.r.sup>14,'lockup should pass 14 in.');const b=gas(6,{s:{on:ON()}});chk(b.r.sup<7.8,'a good regulator locks up near its setting')}
{const a=gas(3,{f:{leak:1},s:{on:ON()}});near(a.r.qt,6,.01,'leak');chk(a.ev.length===1,'leak should be reported once')}
{const a=gas(1,{f:{csst:1},s:{on:ON('fr')}}).r;chk(a.pin.range<3.5&&a.pin.furn>6,'folded connector starves the range only')}
{const a=gas(1,{f:{cock:1},s:{on:ON('fw')}}).r,b=gas(1,{f:{cock:1},s:{on:ON('w')}}).r;chk(a.pin.furn<3.8&&b.pin.furn>6.5&&a.sup>6.5,'half closed shutoff: fine at rest, low when running')}
{const a=gas(1,{f:{screen:1},s:{on:ON('fw')}}).r;chk(a.pin.furn>6.5&&a.pm.furn<3,'plugged screen: inlet holds, manifold low')}
{const a=gas(1,{f:{manHigh:1},s:{on:ON('f')}}).r;near(a.inp.furn,92700,500,'manifold at 4.7 in.')}
{const t={tl:true,on:ON('fwdr')},a=gas(1,{f:{small:1},s:t}).r,b=gas(1,{v:{msize:1.25},s:t}).r;chk(a.dMain>1.5&&a.pin.wh<4.5&&b.pin.wh>5&&b.dMain<.3,'tankless heater on the old main')}
{const a=gas(1,{f:{lpLow:1},s:{fuel:'lp',on:ON('fwd')}}).r;chk(a.pin.furn<10&&a.inp.furn<76000,'cold, nearly empty tank')}
// the burner, tuned: what a natural draft furnace should read
const N=burn(8);{const a=N.cell(2);chk(a.o2>6&&a.o2<9,'O2 '+a.o2);chk(a.coaf<50,'CO '+a.coaf);chk(a.ts-70>270&&a.ts-70<370,'net stack '+(a.ts-70));chk(a.eff>76&&a.eff<83,'efficiency '+a.eff);near(N.S.input,80000,2000,'input');chk(N.S.fl==='blue'&&!N.S.bv&&!N.S.roll,'tuned burner');chk(N.S.spill===0,'a warm chimney should not spill');const w=-N.S.dr/CBM.PA;chk(w>.02&&w<.045,'draft '+w)}
{let spilled=0;burn(3,{each:S=>{if(S.t<5&&S.spill>.05)spilled=1}});chk(spilled,'a cold chimney should spill for a moment')}
{const {S}=burn(8,{s:{fuel:'lp',orif:'lp'},v:{mp:10}});near(S.input,80000,3000,'propane input');chk(S.coaf<100&&S.fl==='blue','tuned on propane')}
{const {S}=burn(3,{v:{mp:14}});near(S.r,2*N.S.r,.01,'four times the pressure is twice the gas')}
{const a=burn(6,{v:{sh:10}}).S,b=burn(6,{v:{sh:100}}).S;chk(/yellow/.test(a.fl)&&a.coaf>100,'closed shutter');chk(b.fl==='lifting','open shutter')}
{const c=burn(20,{v:{out:0}}).S.dr,w=burn(20,{v:{out:60}}).S.dr;chk(c<w*1.3,'a cold day should pull harder')}
// one fault at a time on the burner
{const {S}=burn(8,{f:{regHigh:1}});near(S.r,1.24,.03,'5.4 in. manifold');chk(S.coaf>100&&S.coaf<400,'overfired CO')}
{const {S}=burn(8,{f:{orif:1}});chk(S.r<.45&&S.o2>12&&S.fl==='flashback','natural gas through propane orifices')}
{const {S}=burn(2,{f:{orif:1},s:{fuel:'lp',orif:'lp'},v:{mp:10}});chk(S.roll,'propane through natural gas orifices should roll out')}
{const r=burn(8,{f:{bigOrif:1}});chk(r.cell(2).coaf>1000&&r.cell(1).coaf<60&&r.S.coaf<r.cell(2).coaf*.6,'one drilled orifice')}
{const r=burn(8,{f:{imp:1}});chk(r.cell(2).coaf>400&&r.cell(3).coaf<60&&Math.abs(r.cell(2).o2-r.cell(3).o2)<.1,'crooked burner: CO without low O2')}
{const {S}=burn(8,{f:{lint:1}});chk(/yellow/.test(S.fl)&&S.coaf>100&&Math.abs(S.o2-N.S.o2)<.3,'lint')}
{const {S,ev}=burn(5,{f:{soot:1}});chk(S.roll&&ev.some(e=>/rollout/i.test(e)),'soot should roll out')}
{const a=burn(.6,{f:{crack:1}}),b=burn(3,{f:{crack:1}});chk(b.cell(3).o2-a.cell(3).o2>3&&b.cell(3).coaf>a.cell(3).coaf+200&&Math.abs(b.cell(1).o2-a.cell(1).o2)<.1,'crack: cell 3 changes when the blower starts')}
{const {S}=burn(90,{f:{crack:1}});chk(S.room>4&&S.room<15,'crack: room CO '+S.room)}
// chimney and house
{const {S,ev}=burn(5,{f:{ventBlock:1}});chk(S.bv&&ev.some(e=>/reset by hand/.test(e)),'blocked chimney should trip the spill switch')}
{const {S}=burn(90,{f:{ventBlock:1,bvssJump:1,lint:1,bigOrif:1}});chk(!S.bv&&S.alarm,'jumpered switch on a blocked chimney should set off the alarm')}
{const {S}=burn(6,{f:{ventPartial:1},v:{out:50}});chk(S.spill>.05&&S.spill<.6&&!S.bv,'partly blocked chimney '+S.spill)}
{const {S}=burn(6,{f:{connLoose:1}});chk(S.gapSp>.5&&S.hoodSp===0&&!S.bv,'open elbow: hood fine, vent leaks')}
{const a=burn(8,{f:{coldChim:1},s:{fire:false,wh:true},v:{out:45}}).S,b=burn(8,{f:{coldChim:1},s:{wh:true},v:{out:45}}).S;chk(a.whSp>.1&&b.whSp<a.whSp,'big cold flue: the water heater alone spills')}
const all={k:true,b:true,d:true},wh={fire:false,wh:true};
{const {S}=burn(10,{s:{...wh,fans:all}});chk(!S.back&&S.spill===0,'a leaky house should draft with every fan on')}
{const a=burn(8,{f:{tight:1},s:{...wh,fans:{d:true}}}).S,b=burn(8,{f:{tight:1},s:{...wh,fans:{d:true},win:true}}).S;chk(a.back&&a.caz<-4&&!b.back&&b.spill===0,'tight house: dryer backdrafts, window cures it')}
{const a=burn(8,{f:{bigHood:1},s:{...wh,fans:{k:true},door:'open'}}).S,b=burn(8,{f:{bigHood:1},s:{...wh,fans:{k:true},door:'open'},v:{mua:900}}).S;chk(a.back&&!b.back,'900 CFM hood: backdrafts, make-up air cures it')}
{const a=burn(8,{f:{ret:1},s:{...wh,fan:'on'},v:{out:80}}).S,b=burn(8,{f:{ret:1},s:{...wh,fan:'on',door:'open'},v:{out:80}}).S;chk(a.back&&a.caz<-4&&b.caz>a.caz+3,'open return duct: basement goes negative, the open door evens it out')}
// a call that ends: the alarm needs time, like UL 2034 says
{const S=B.init(B.V0);S.room=0;let t70=0;for(let i=0;i<60*240&&!S.alarm;i++){S.room=72;B.sub(S,{},B.V0,1,()=>{});S.room=72;t70++}chk(t70/60>60&&t70/60<240,'alarm at 70 ppm after '+t70/60+' min')}
{const S=Object.assign(B.init(B.V0),{fire:false});let t=0;for(let i=0;i<3600&&!S.alarm;i++){S.room=405;B.sub(S,{},B.V0,1,()=>{});S.room=405;t++}chk(t/60>4&&t/60<15,'alarm at 400 ppm after '+t/60+' min')}
console.log(bad.length?'FAIL\n'+bad.join('\n'):'testcomb: all passed');process.exit(bad.length?1:0);
