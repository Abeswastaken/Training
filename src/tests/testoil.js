// Oil furnace model: a normal fire against the NORA and Beckett numbers, the primary's timing, then what each fault does.
const {HM,go,chk,done}=require('./_heat.js');
const at=(o,m=9)=>{let q=null;go('oil',m,{...o,each:S=>{if(S.st==='run'&&S.tm>240&&S.tm<242)q={...S,rise:HM.oil.rise(S)}}});return q};
const N=at({});chk(N,'normal burner never settles');
if(N){chk(N.psi===140&&N.cadR<1600&&N.smoke<=.5,`normal: ${N.psi} psi, ${N.cadR} ohms, smoke ${N.smoke}`);chk(N.co2>=11.5&&N.co2<=13,'CO2 '+N.co2);chk(N.o2>=3&&N.o2<=6,'O2 '+N.o2);chk(N.net>=350&&N.net<=500,'net stack '+N.net);chk(N.eff>=84&&N.eff<=88,'efficiency '+N.eff);chk(N.over<=-.005&&N.over>=-.025,'overfire '+N.over);chk(N.rise>=55&&N.rise<=85,'rise '+N.rise)}
// valve-on delay 15 s, lockout 15 s after the valve
{const t={};go('oil',2,{each:S=>{if(S.run&&t.m===undefined)t.m=S.t;if(S.valve&&t.v===undefined)t.v=S.t;if(S.flame&&t.f===undefined)t.f=S.t}});chk(Math.abs(t.v-t.m-15)<1.5,'valve-on delay '+(t.v-t.m));chk(t.f-t.v<3,'lights '+(t.f-t.v)+' s after the valve')}
{const t={};go('oil',2,{f:{igniter:true},each:S=>{if(S.valve&&t.v===undefined)t.v=S.t;if(S.lock&&t.l===undefined)t.l=S.t}});chk(Math.abs(t.l-t.v-15)<1.5,'trial for ignition '+(t.l-t.v))}
// settings
{const a=at({v:{air:36}}),b=at({v:{air:75}});chk(a&&a.smoke>2&&a.co2>N.co2+1,'air band closed: smoke and high CO2');chk(b&&b.co2<N.co2-2&&b.eff<N.eff,'air band open: low CO2, lower efficiency')}
{const a=at({v:{pump:100}});chk(a&&a.gph<N.gph*.88,'lower pump pressure should burn less oil')}
{const a=at({v:{cfm:700}});chk(!a||a.rise>85,'little air: rise over the plate')}
// no fire: lockout, and the reason shows in a reading
for(const k of ['coupling','motorOL','igniter','empty','cad','ovalve']){const r=go('oil',5,{f:{[k]:true}});chk(r.S.lock&&/[Ll]ockout/.test(r.say),`${k}: ${r.S.st}`)}
{const r=go('oil',3,{f:{cadLight:true}});chk(!r.S.run&&/won't start/.test(HM.oil.state(r.S)),'cadLight: '+HM.oil.state(r.S))}
{let v=0;go('oil',20,{f:{ofilter:true},each:S=>v=Math.max(v,S.vac)});chk(v>6,'clogged filter: vacuum '+v)}
// flame lost three times in one call: lockout
for(const k of ['leak','water']){let m=0;go('oil',40,{f:{[k]:true},each:S=>m=Math.max(m,S.recycles)});chk(m>0,k+': should lose its flame')}
{const r=go('oil',30,{f:{chimney:true}});chk(r.S.coHouse>0&&r.S.breech>0,'blocked chimney: '+r.S.coHouse+' ppm, breech '+r.S.breech)}
{const r=at({f:{baro:true}});chk(r&&r.breech>-.02,'regulator stuck open: breech '+(r&&r.breech))}
{const r=at({f:{soot:true}});chk(r&&r.net>N.net+60&&r.eff<N.eff-2,'sooted drum: net '+(r&&r.net))}
{let l=0;go('oil',15,{f:{blower:true},each:S=>l|=S.limOpen});chk(l,'dead blower should open the limit')}
// three lockouts in a row: restricted. Each try leaves oil behind; lighting it puffs
{const F={igniter:true},r=go('oil',2,{f:F});let p=r.S.pool;chk(p>0,'a try without fire should leave oil');for(let i=0;i<3&&!r.S.rlock;i++){HM.oil.reset?HM.oil.reset(r.S):Object.assign(r.S,{lock:false,st:'idle',tm:0});go('oil',2,{f:F,on:r.S,v:r.V})}chk(r.S.pool>p,'each reset should leave more oil: '+r.S.pool);chk(r.S.lockCount>=3,'lockouts counted: '+r.S.lockCount)}
{const r=go('oil',3,{s:{pool:.0125}});chk(r.S.dead==='puff'||r.S.puffT,'lighting a pooled chamber should puff back')}
done('testoil');
