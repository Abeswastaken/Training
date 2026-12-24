/* ============ PID: one room with a reheat coil, and the loop that runs it (no DOM) ============
 Used by the Controls page (PID tuning) and by the lesson. One step is one second.
 Valve -> 45 s until its water reaches the coil -> coil (60 s) -> room (20 min) -> wall sensor (60 s).
 The valve wide open holds the room 60 degrees above outdoors. The actuator takes 90 s from end to end.
 Controller, every 5 s: 50% + 100/band x error + reset + rate, all in % of the valve. Error = setpoint - room.
 cfg c: mode onoff|p|pi|pid, pb band F, ti reset min, td rate min, diff F, oat F, noise true: the sensor flickers, nolim true: the reset has no limits and winds up.
 plant q: G heat F, tau, dead, coil: another room (s), stick: the stem moves only when the command is this far away (0 to 1), rev: the valve works backwards,
 hwp: the hot water swings by this share, off: error of the sensor F, sens: another delay of the sensor (s).
 A zone z can be changed while it runs: sp setpoint, door 1 = open, cold 1 = no hot water arrives, man = the valve in % by hand (null = automatic) */
const PIDM=(()=>{
const P={tau:1200,G:60,dead:45,coil:60,sens:60,stroke:90,door:25,scan:5},DEF={mode:"pi",pb:8,ti:12,td:0,diff:1,oat:30,noise:false},cl=(x,a,b)=>x<a?a:x>b?b:x;
const N={onoff:"On/off",p:"P only",pi:"PI",pid:"PID"};
/* a room that has been at rest at T0 for a long time */
function zone(c,T0,q={}){q={...P,...q};const v=cl((T0-c.oat)/q.G,0,1),rst=c.mode==="pi"||c.mode==="pid";
 return {t:0,T:T0,s:T0,m:T0,coil:v,v,vc:v,buf:new Float64Array(q.dead).fill(v),bi:0,I:rst?v*100-50:0,prev:T0,u:v*100,on:v>.5?1:0,sp:T0,door:0,p:0,d:0,err:0,rnd:q.seed||7,tr:0,st:0,man:null,q}}
const flick=z=>{z.rnd=z.rnd*16807%2147483647;return z.rnd/2147483647-.5};
function ctl(z,c){const e=z.sp-z.m,K=100/c.pb,dt=P.scan;z.err=e;z.p=0;z.d=0;
 if(z.man!=null)z.u=z.man;
 else if(c.mode==="onoff"){if(z.m<=z.sp-c.diff/2)z.on=1;else if(z.m>=z.sp+c.diff/2)z.on=0;if(z.on*100!==z.u&&z.t)z.st++;z.u=z.on*100}
 else{z.p=K*e;if(c.mode==="pid")z.d=-K*c.td*60*(z.m-z.prev)/dt;
  /* reset stands still while the valve is at its end already: otherwise it winds up */
  if(c.mode!=="p"){const n=z.I+z.p*dt/(c.ti*60),s=50+z.p+n+z.d;if(c.nolim||s>=0&&s<=100||s>100&&z.p<0||s<0&&z.p>0)z.I=n}else z.I=0;
  z.raw=50+z.p+z.I+z.d;z.u=cl(z.raw,0,100)}
 z.prev=z.m}
function step(z,c){const q=z.q;if(z.t%P.scan===0)ctl(z,c);
 /* actuator follows the command, all the way to the end when it's told 0 or 100%. vc: where it wants the stem. A sticky stem waits until the push is big enough */
 const w=z.u/100;if(Math.abs(w-z.v)>(q.stick||.01)||!q.stick&&(w<=0||w>=1))z.vc=w;const o=z.v;z.v+=cl(z.vc-z.v,-1/P.stroke,1/P.stroke);z.tr+=Math.abs(z.v-o);
 z.buf[z.bi]=z.v;z.bi=(z.bi+1)%q.dead;const x=z.buf[z.bi],hw=z.cold?0:1+(q.hwp?q.hwp*Math.sin(z.t/60*2*Math.PI/(q.hwT||16)):0);
 z.coil+=((q.rev?1-x:x)*hw-z.coil)/q.coil;
 z.T+=(c.oat+q.G*z.coil-(z.door?P.door:0)-z.T)/q.tau;z.s+=(z.T-z.s)/q.sens;
 z.t++;if(z.t%P.scan===0||!c.noise)z.m=c.noise?Math.round((z.s+flick(z)*.4)*10)/10+(q.off||0):z.s+(q.off||0)}
/* one line of the trend: minute, sensor, setpoint, command %, door, room, P, I, D, how far the valve really is open %, supply air F */
const row=z=>[z.t/60,z.m,z.sp,z.u,z.door,z.T,z.p,z.I,z.d,z.q.rev?100-z.v*100:z.v*100,55+45*z.coil];
/* the commissioning test: 68 since last night, setpoint to 72 at minute 5, door open from 35 to 40, over at 70 */
const END=70;
/* only a loop that never comes to rest has to run through the night first */
const night=(c,q)=>c.mode==="p"||c.mode==="onoff"||c.noise||q.stick||q.hwp?120:q.rev?300:0;
function run(c0,o={}){const c={...DEF,...c0},q=o.q||{},z=zone(c,o.T0??68,q),end=(o.end||END)*60,door=o.door!==false,ds=o.doorAt||35;z.sp=o.sp0??z.sp;for(let i=(o.pre??night(c,q))*60;i>0;i--)step(z,c);z.t=0;z.tr=z.st=0;const H=[row(z)];
 while(z.t<end){const m=z.t/60;if(z.t===(o.stepAt??5)*60)z.sp=o.sp??72;z.door=door&&m>=ds&&m<ds+5?1:0;if(o.manAt!=null&&z.t===o.manAt*60)z.man=o.man??avg(H.slice(-90),3);step(z,c);if(z.t%20===0)H.push(row(z))}
 return {c,H,z,...score(H,z,o,c.noise?5:1)}}
const avg=(l,k)=>l.reduce((a,b)=>a+b[k],0)/Math.max(1,l.length),span=(l,k)=>l.length?Math.max(...l.map(r=>r[k]))-Math.min(...l.map(r=>r[k])):0;
/* os: overshoot after the step. hold1, hold2: how far off at most from 15 minutes after the step until the door opens, and from 15 minutes after it opened. pp: swing over the last ten minutes. end: where it ends, off setpoint.
 trav: how far the stem travels in an hour, in full strokes. starts: how often on/off switches in an hour */
/* k: which column is judged: the sensor, or the room itself when the sensor flickers */
function score(H,z,o={},k=1){const e=H[H.length-1][0],s0=o.stepAt??5,d0=o.doorAt||35,a=H.filter(r=>r[0]>s0&&r[0]<d0),t=H.filter(r=>r[0]>=e-10),off=l=>l.length?Math.max(...l.map(r=>Math.abs(r[k]-r[2]))):0;
 return {os:Math.max(0,...a.map(r=>r[k]-r[2])),hold1:off(H.filter(r=>r[0]>=s0+15&&r[0]<d0)),hold2:off(H.filter(r=>r[0]>=d0+15)),pp:span(t,k),end:avg(t,k)-t[t.length-1][2],trav:z.tr/(e/60),starts:z.st/(e/60),swing:span(H.filter(r=>r[0]>=s0+15&&r[0]<d0),k)}}
/* the tops of the curve: minutes where the sensor turns around, at least .12 F above the lows beside it */
function tops(H,from=6){const o=[];for(let i=4;i<H.length-4;i++){const v=H[i][1];if(H[i][0]<from||H.slice(i-4,i+5).some((r,j)=>r[1]>v+(j<4?-1e-9:0)&&j!==4))continue;
 const lo=(a,b)=>Math.min(...H.slice(Math.max(0,a),b).map(r=>r[1]));if(v-Math.max(lo(i-30,i),lo(i,i+30))>.12)o.push(H[i][0])}return o}
/* minutes from a until the sensor has come to b degrees of setpoint */
const reach=(H,a,b=1)=>{const r=H.find(r=>r[0]>a&&Math.abs(r[1]-r[2])<=b);return r?r[0]-a:null};
return {P,DEF,N,END,zone,step,row,run,score,tops,reach,avg,span,cl}})();
