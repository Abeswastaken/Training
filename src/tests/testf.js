// Gas furnace model: a normal cycle against the data plate and the board's timing, then what each fault does.
const {HM,go,chk,done}=require('./_heat.js');
const near=(a,b,t,m)=>chk(Math.abs(a-b)<=t,`${m}: ${a} (expected ${b})`);
// normal
for(const type of [80,96]){const t={};let gas=0,n=0;const r=go('furn',90,{type,each:S=>{n++;if(S.gvOn&&t.gv===undefined)t.gv=S.t;if(S.flame&&t.fl===undefined)t.fl=S.t;if(S.blowerOn&&t.bl===undefined)t.bl=S.t;if(S.flame)gas++;
  if(S.st==='run'&&S.tm>300&&!t.rise){t.rise=HM.furn.rise(S);t.uA=S.uA;t.co=S.co}}});
 chk(t.rise>=35&&t.rise<=65,`${type}%: rise ${t.rise} outside the plate`);chk(t.uA>=4&&t.uA<=6,`${type}%: flame current ${t.uA}`);chk(t.co<100,`${type}%: CO ${t.co}`);
 near(t.bl-t.gv,25,3,`${type}%: blower on after the gas valve`);chk(t.gv>30&&t.gv<50,`${type}%: gas at ${t.gv} s`);chk(!r.S.lock&&!r.S.dead&&!r.S.limTrips,`${type}%: locked out or tripped`);chk(r.S.Troom>68&&r.S.Troom<71.5,`${type}%: room ${r.S.Troom}`);chk(gas/n<.9,`${type}%: never cycles`)}
// no fire at all, and the board says why
const code=(r)=>HM.furn.code(r.S,r.F);
for(const [k,c] of [['ign',14],['gv',14],['fsDirty',14],['ground',14]]){const r=go('furn',12,{f:{[k]:true}});chk(r.S.lock===c&&code(r)===c,`${k}: lockout ${r.S.lock}, code ${code(r)}`);chk(r.log.filter(l=>/^Gas valve open: try/.test(l)).length===4,k+': should try four times')}
for(const k of ['inducer','psHose','ventFull']){let fl=0;const r=go('furn',4,{f:{[k]:true},each:S=>fl+=S.flame});chk(r.S.st==='waitPS'&&!fl&&code(r)===31,`${k}: ${r.S.st}, code ${code(r)}`)}
{const r=go('furn',4,{f:{psStuck:true}});chk(r.S.st==='psErr'&&code(r)===23,`psStuck: ${r.S.st}`)}
{const r=go('furn',4,{f:{fuse:true}});chk(!r.S.flame&&!r.S.ind&&code(r)===24,'fuse: something still runs')}
{const r=go('furn',4,{s:{door:false}});chk(!r.S.ind&&!r.S.blowerOn,'door off: something still runs')}
{const r=go('furn',60,{type:96,f:{trap:true}});chk(r.S.trapLvl>1,'trap: water should back up')}
// runs, but badly
{const a=go('furn',12).S,b=go('furn',12,{f:{filter:true}});chk(HM.furn.rise(b.S)>65||b.S.limTrips>0,'filter: rise should go over the plate');}
{const r=go('furn',20,{f:{blower:true}});chk(r.S.limTrips>0&&!r.S.dead,'blower: should trip the limit')}
{const r=go('furn',30,{f:{hxBlock:true}});chk(r.S.rollOpen,'hxBlock: should open the rollout switch')}
{const r=go('furn',90,{f:{crack:true}});chk(r.S.coHouse>0,'crack: should put some CO in the house')}
{const hi=go('furn',10,{v:{man:5.5}}).S,lo=go('furn',10,{v:{man:2}}).S;chk(HM.furn.rise(hi)>HM.furn.rise(lo)+20&&hi.co>300,'manifold pressure should change the rise and the CO')}
{const r=go('furn',10,{v:{cfm:1900}});chk(HM.furn.rise(r.S)<35,'too much air: rise should fall below the plate')}
// scenarios
chk(go('furn',60,{f:{blower:true,limitFail:true,rollFail:true}}).S.dead==='melt','melt scenario');
chk(go('furn',600,{f:{crack:true,coDead:true},v:{man:5.5}}).S.dead==='co','CO scenario');
chk(go('furn',60,{f:{hxBlock:true,rollFail:true}}).S.dead==='fire','fire scenario');
done('testf');
