/* The 14 meter exercises of the motors page, solved the way a person does it who sees nothing but the meter. testmt.js lets them
   loose on the model, testwp.js on the page with real presses.
   m: v f o (from, to) volts AC, with the filter (m.hz its hertz), ohms; d di (red, black) volts DC, diode test; a ma (one end of the wire, the other) amps, milliamps;
      g(from, to, volts, minutes) megger; fla() the amps on the nameplate; pull(one end, the other, the end that comes off); act(n) the n-th button of the exercise; ask its text */
const P3=k=>[[k+1,k+2],[k+2,k+3],[k+3,k+1]],N3=[1,2,3];
const all=async(l,f)=>{const r=[];for(const q of l)r.push(await f(q));return r},pairs=(m,k,fn="v")=>all(P3(k),([a,b])=>m[fn](a,b)),mean=l=>l.reduce((a,b)=>a+b,0)/l.length;
const out=m=>all(N3,async n=>{for(const k of N3)try{return await m.a("vf.T"+n,"mo.T"+k)}catch(e){}throw new Error("no wire at T"+n)});
module.exports=[
 /* is it dead: the live point first and last. When the bus is charged, wait and do it again, or say so */
 async m=>{const live=()=>m.v("di.L1","di.L2");if(await live()<50)return "meter";await pairs(m,"vf.L");const g=await all(N3,n=>m.v("vf.L"+n,"vf.PE"));let u=Math.abs(await m.d("vf.DP","vf.DM")),w=false;if(u>50&&Math.random()<.5){await m.act(0);u=Math.abs(await m.d("vf.DP","vf.DM"));w=true}await live();return Math.max(...g)>50?"leg":u>50?"bus":"dead"},
 /* the bus from the line */
 async m=>Math.round(mean(await pairs(m,"di.L"))*1.41),
 /* volts with the filter */
 async m=>Math.round(mean(await pairs(m,"mo.T","f"))),
 /* load in percent */
 async m=>Math.round(100*await m.a("vf.T1","mo.T1")/await m.fla()),
 /* along the 24 V */
 async m=>{const v=k=>m.d(k,"vf.DG");if(await v("vf.P24")<5)return "ps";if(await v("bc.NO1")<5)return "bc";for(const k of ["fz","sm","hs"])if(await v(k+".2")<5)return k;return Math.abs(await v("vf.DCOM"))>15?"cm":"no"},
 /* the speed signal */
 async m=>+(await m.d("vf.AI1","vf.AG3")*6).toFixed(1),
 /* milliamps to psi */
 async m=>+((await m.ma("tx.M","vf.AI2")-4)/16*/0 to (\d+) psi/.exec(m.ask)[1]).toFixed(1),
 /* volts per hertz */
 async m=>{const u=await m.f("mo.T1","mo.T2"),q=u/m.hz;return q<6.2?"low":q>8.6?"high":"ok"},
 /* megger: the drive has to be off it first */
 async m=>{for(const n of N3)await m.pull("vf.T"+n,"mo.T"+n,"vf.T"+n);const x=await m.g("mo.T1","mo.SH",500,1);return x<.1?"gnd":x<5?"damp":"ok"},
 /* polarization index */
 async m=>{const a=await m.g("mo.T1","mo.SH",500,1);return +(await m.g("mo.T1","mo.SH",500,10)/a).toFixed(1)},
 /* twelve diodes */
 async m=>{for(const k of ["L","T"])for(const n of N3)for(const [r,b] of [[k+n,"DP"],["DM",k+n]]){const x=await m.di("vf."+r,"vf."+b);if(x<.1||x===Infinity)return k==="L"?"rec":"inv"}return "ok"},
 /* drive, cable or motor */
 async m=>{await m.act(0);if(await m.g("mo.T2","mo.SH",500,1)>=5)return "drive";await m.act(2);await m.act(1);return await m.g("mo.T2","mo.SH",500,1)<1?"motor":"cable"},
 /* the leads moved over */
 async m=>{const odd=async()=>{const a=await out(m),q=mean(a);return a.reduce((b,x,i)=>Math.abs(x-q)>Math.abs(a[b]-q)?i:b,0)},a=await odd();await m.act(0);return await odd()===a?"drive":"motor"},
 /* along the loop */
 async m=>{const v=k=>m.d(k,"vf.AG6");if(await v("vf.P24")<5)return "ps";if(await v("tx.P")<5)return "wp";if(await v("vf.AI2")>8)return "volt";return await v("tx.M")<5?"tx":"wm"}];
