// Hydronic air handler model: the coil against First Co's table, water side = air side, the order of events, then each fault.
const {HM,go,chk,done}=require('./_heat.js');
const near=(a,b,t,m)=>chk(Math.abs(a-b)<=t,`${m}: ${a.toFixed(1)} (expected ${b})`);
near(HM.coilQ(3,1200,180,70)/1000,66.3,1.5,'coil 3 GPM 180°F');near(HM.coilQ(5,1200,180,70)/1000,74.3,2.5,'coil 5 GPM 180°F');near(HM.coilQ(3,1200,140,70)/1000,42.2,1.5,'coil 3 GPM 140°F');
const N=go('ahu',12).S,wat=S=>500*S.gpm*(S.ewt-S.lwt),air=S=>1.08*S.cfm*(S.Tsup-S.Troom);
near(wat(N),air(N),200,'water side and air side');chk(N.ewt-N.lwt>28&&N.ewt-N.lwt<38,'water drop '+(N.ewt-N.lwt));chk(N.psi>12&&N.psi<20,'pressure '+N.psi);
{const t={};const r=go('ahu',240,{each:S=>{if(S.es&&!t.es)t.es=S.t;if(S.pump&&!t.p)t.p=S.t;if(S.blowerOn&&!t.b){t.b=S.t;t.w=S.Twc}if(!S.calling&&S.blowerOn&&!t.o)t.o=S.t;if(t.o&&!S.blowerOn&&!t.x)t.x=S.t;t.max=Math.max(t.max||0,S.psi)}});
 chk(t.es>20&&t.es<35,'end switch at '+t.es);chk(t.p>=t.es,'pump before the end switch');chk(t.w>=130,'blower on at '+t.w);near(t.x-t.o,30,2,'blower off delay');chk(t.max<25,'pressure peaks at '+t.max);chk(r.S.Troom>68.5&&r.S.Troom<71.5,'room '+r.S.Troom)}
// the strap-on aquastat runs the blower on after the call
{const t={};go('ahu',240,{s:{fctl:'pipe'},each:S=>{if(t.on&&!S.calling&&S.blowerOn&&!t.o)t.o=S.t;if(S.blowerOn)t.on=1;if(t.o&&!S.blowerOn&&!t.x)t.x=S.t}});chk(t.x-t.o>30,'pipe aquastat should run longer than 30 s: '+(t.x-t.o))}
const R=(k,m=12,o={})=>go('ahu',m,{f:{[k]:true},...o});
{const r=R('zvMotor').S;chk(!r.es&&!r.pump&&!r.fire,'zvMotor: something runs')}
{const r=R('endSw').S;chk(r.zv>.95&&!r.es&&!r.pump,'endSw')}
{const r=R('zvStuck',12,{s:{Troom:75}}).S;chk(!r.calling&&r.es&&r.pump&&!r.blowerOn,'zvStuck: pump should run with no call')}
{const r=R('circ',20).S;chk(r.gpm===0&&r.Tb>160&&r.Twc<110&&!r.blowerOn,'circ')}
{const r=R('air').S;chk(r.gpm<.5&&r.gpm>0&&r.psi>12,'air')}
{const r=R('lowP',20).S;chk(r.psi<9&&r.air>.8,'lowP: air should collect at low pressure')}
{const r=R('wlog',25).S;chk(r.psi>=29.5&&r.puddle>0,'wlog: relief valve should open')}
{const r=R('strainer').S;chk(r.gpm<2&&r.ewt-r.lwt>50,'strainer: drop '+(r.ewt-r.lwt))}
{const r=R('boiler',60).S;chk(!r.fire&&r.Tb<110,'boiler: water should cool off')}
{const r=R('coilDirty').S;chk(r.ewt-r.lwt<26&&r.gpm===4,'coilDirty')}
for(const k of ['afilter','bcap']){const r=R(k).S;chk(r.Tsup-r.Troom>58&&r.Q<N.Q*.75,k)}
for(const k of ['blower','fdelay']){const r=R(k).S;chk(r.Twc>150&&!r.blowerOn&&r.want===(k==='blower'),k)}
{const r=go('ahu',12,{v:{bset:145,gpm:1.5}}).S;chk(r.Q<N.Q*.65,'cool boiler and little flow should give weak heat')}
// the lever opens the valve but doesn't make the end switch; the motor takes it back
{const r=go('ahu',1,{s:{manual:true,Troom:75}}).S;chk(!r.es&&!r.pump&&r.manual,'manual lever should not start the pump')}
{const r=go('ahu',1,{s:{manual:true}}).S;chk(!r.manual&&r.es,'the motor should take the lever back')}
done('testahu');
