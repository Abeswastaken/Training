/* ============ Three plants, each with one or two control loops: the models, without drawing ============
 LPM.pi    a controller with proportional band and reset time
 LPM.hw    hot water loop: the controller mixes the supply water by the outdoor temperature and holds the pressure at the last zone with the pump
 LPM.mau   direct-fired makeup air unit of a kitchen: burner sequence, one loop on the discharge air
 LPM.rel   relief fan on the roof that holds the building's pressure
 Each has init(V), step(S,F,V,h,log) and helpers. V = settings, F = faults that are on, S.hd = outputs that somebody has taken over by hand. °F, psi, gpm, CFM, in. w.c., seconds */
const LPM={};
(M=>{
const cl=HXM.cl,ex=Math.exp,abs=Math.abs,to=HXM.to,sq=Math.sqrt;
/* pb: change of the reading that moves the output from 0 to 100%. ti: reset time in minutes, 0 = P only. dir 1: output rises when the reading is too low.
   L keeps {I, out, sp, pv}. The reset stands still while the output sits at an end */
M.pi=(L,sp,pv,h,{pb,ti,dir=1,lo=0,hi=100,hand,off})=>{L.sp=sp;L.pv=pv;const k=100/pb*dir,P=k*(sp-pv);if(off){L.I=0;return L.out=0}
 if(hand!=null){L.I=hand-P;return L.out=cl(hand,0,100)}
 if(ti>0)L.I=cl((L.I||0)+P*h/(ti*60),lo-Math.max(P,0)-5,hi-Math.min(P,0)+5);else L.I=0;return L.out=cl(P+L.I,lo,hi)};

/* ================================================================ hot water loop ================================================================
 Three floors with one large coil each. A floor needs 333,000 Btu/h at 0°F outside and cools down with a time constant of 12 hours: 33 gpm of 180°F water, 20°F colder on the way out, at 10 psi across it.
 Pump 80 ft with everything shut, 100 gpm at 60 ft. The last floor is the farthest from the pump, and the pressure sensor sits there */
const H=M.hw={UA:3342,LOSS:4762,C:6e4,TB:190,KC:.0104,KV:.0104,KS:.001,KB:.001,KST:.0002,KM:.0008,P0:30,MIN:33,FT:2.31,FLA:10.6,IM:3.6};
/* the reset schedule: a straight line between two points, 180°F water at 0°F outside (V.s0) and 140 at 65 (V.s65). With the fault curve somebody has typed in 150 for the cold end */
H.cold=(F={},V={})=>F.curve?150:V.s0??180;H.mild=(V={})=>V.s65??140;H.sched=(o,F,V)=>{const a=H.cold(F,V);return a-(a-H.mild(V))*cl(o/65,0,1)};
/* equal percentage plug: the first half of the stroke lets through little */
H.cv=x=>x<.02?0:Math.pow(50,x-1);
/* what the pump moves at speed n, with the valves of the three floors x open. st: how much harder the strainer resists */
H.flow=(n,x,st=1,lk=0)=>{const kz=x.map(v=>{const c=Math.max(H.cv(v),lk);return c<=0?1e9:H.KC+H.KV/(c*c)}),go=h3=>{const q3=sq(h3/kz[2]),h2=h3+H.KS*q3*q3,q2=sq(h2/kz[1]),h1=h2+H.KS*(q3+q2)**2,q1=sq(h1/kz[0]),Q=q1+q2+q3;return {q:[q1,q2,q3],Q,h:[h1,h2,h3],need:h1+(H.KB+H.KST*st+H.KM)*Q*Q,has:80*n*n-.002*Q*Q}};
 if(n<=0)return {q:[0,0,0],Q:0,h:[0,0,0]};let a=0,b=80*n*n;for(let i=0;i<34;i++){const m=(a+b)/2,r=go(m);if(r.need>r.has)b=m;else a=m}return go(a)};
H.heat=(g,Ts,T)=>g<.02?0:500*g*(Ts-T)*(1-ex(-H.UA/(500*g)));
H.init=V=>({t:0,L1:{I:50},L2:{I:60},v:.5,n:.6,x:[.5,.5,.5],T:[70,70,70],Ts:160,s1:160,Tr:130,Tb:V.tb,dp:10,s2:10,Q:40,q:[13,13,13],oS:V.oat,hd:{},night:0,on:1,amp:3});
/* what the outdoor sensor tells the controller */
H.oat=(F,V)=>F.oatOpen?-40:V.oat+(F.oatVent?35:0);
H.step=(S,F,V,h)=>{const sp=S.night?60:70,L1=S.L1,L2=S.L2;S.oS=to(S.oS,H.oat(F,V),h,F.oatOpen?1:60);
 /* loop 1: supply temperature on the mixing valve. The actuator needs 90 s from end to end */
 const c1=M.pi(L1,H.sched(S.oS,F,V),S.s1,h,{pb:V.pb1,ti:V.ti1,hand:S.hd.v})/100;S.v+=cl((F.vStuck?.1:c1)-S.v,-h/90,h/90);S.c1=c1;
 /* loop 2: pressure at the last floor on the drive of the pump. It never goes under 20 Hz */
 const tn=F.tune,c2=M.pi(L2,V.dpsp,S.s2,h,{pb:tn?.8:V.pb2,ti:tn?.05:V.ti2,lo:H.MIN,hand:S.hd.p})/100,nc=F.vfdHand?1:c2;S.n+=cl(nc-S.n,-h*.06,h*.06);
 /* floors: each valve follows its own thermostat. More than 20 psi pushes the plugs off their seats */
 const lk=S.dp>20?cl((S.dp-20)/60,0,.3):0;S.x=S.x.map((x,i)=>{const w=i===2&&F.z3?0:cl((sp+1.25-S.T[i])/2.5,0,1);return x+cl(w-x,-h/90,h/90)});
 const st=F.strain?350:1,W=H.flow(F.coupl?0:S.n,S.x,st,F.z3?0:lk);S.q=W.q;S.Q=W.Q;S.h=W.h;S.st=st;S.lk=lk;S.dp=W.h[2]/H.FT;
 S.s2=to(S.s2,F.dpHigh?22:F.dpLow?0:S.dp,h,2.5);
 /* water: mixed in the valve, given off on the floors */
 let q=0,ret=0;S.qz=S.T.map((T,i)=>{const b=H.heat(S.q[i],S.Ts,T);q+=b;ret+=S.q[i]*(S.q[i]>.02?S.Ts-b/(500*S.q[i]):0);return b});const mv=cl(S.Q/40,.04,1.6);
 if(S.Q>.3){S.Ts=to(S.Ts,S.Tr+S.v*(S.Tb-S.Tr),h,14/mv);S.Tr=to(S.Tr,ret/S.Q,h,70/mv)}else{S.Ts=to(S.Ts,75,h,5e3);S.Tr=to(S.Tr,75,h,5e3)}
 S.s1=to(S.s1,F.tsOut?S.Ts-(S.Ts-70)*.42:S.Ts,h,12);
 /* the boiler holds its own temperature as long as it runs */
 const load=S.v*S.Q*500*(S.Tb-S.Tr);S.fire=0;if(F.boilOff)S.Tb=Math.max(70,S.Tb-load/3000*h/3600-h*.0004*(S.Tb-75));else{const w=cl((V.tb-S.Tb)*3e5+load,0,1.4e6);S.fire=w/1.4e6;S.Tb+=(w-load)/3000*h/3600}
 S.T=S.T.map((T,i)=>T+(S.qz[i]+V.gain/100*7e4-H.LOSS*(T-V.oat))/H.C*h/3600);
 /* amps on the motor cable: the part that only magnetizes the motor (3 hp, 208 V) stays the same at every speed, the rest does the work */
 S.amp=S.n<=0?0:F.coupl?H.IM+.1:Math.hypot(H.IM,7.7*S.n*S.n*(.35+.65*cl(S.Q/(100*S.n),0,1.1)));S.t+=h};
/* pressure where a gauge can go: before the strainer, pump in, pump out. z: difference across the last floor */
H.pt=(S,p)=>{const Q2=S.Q*S.Q,a=H.P0-H.KB*Q2*.3/H.FT,b=a-H.KST*(S.st||1)*Q2/H.FT,H1=S.Q>0?(80*S.n*S.n-.002*Q2)/H.FT:0;return p==="a"?a:p==="b"?b:p==="c"?b+H1:S.dp};

/* ================================================================ makeup air unit ================================================================
 Direct-fired, 4,000 CFM, 400,000 Btu/h into the air at high fire: 93°F of rise. Serves a kitchen with a 4,400 CFM exhaust hood.
 Order and timers after one maker's defaults: fan, air proved, 30 s purge, ignition, 15 s low fire, then the loop gets the gas valve */
const U=M.mau={CFM:4000,EXH:4400,RISE:92.6,LOW:.04,PRE:30,LFT:15,TRY:10,APS:.15,FRZ:600,HI:170,GAS:9};
U.names={off:"Off",prove:"Fan starts, waiting for proof of air",purge:"Purge",idle:"Fan only, no heat needed",ign:"Trying to light",low:"Low fire",mod:"The loop has the gas valve"};
U.init=V=>({t:0,st:"off",ts:0,on:1,L:{I:40},fan:0,air:0,gv:0,fire:0,Ti:V.oat,Td:V.oat,sd:V.oat,q:[],lock:"",frz:0,fz:0,exh:0,P:0,hd:{},Tk:74,sig:0,lit:0,seen:{}});
/* the air that gets through */
U.flow=(S,F)=>F.belt?0:U.CFM*S.fan*(F.filter?.62:1);
/* pressure drop of the air across the burner: this is what proves the fan */
U.bp=S=>.65*(S.air/U.CFM)**2;
/* gas: ahead of the valves, and behind the modulating valve */
U.gas=(S,F)=>(F.gas?4.2:U.GAS)-(F.gas?1.6:.8)*S.fire;U.mani=(S,F)=>S.lit?.12+4.88*S.fire*S.fire*1:0;
U.step=(S,F,V,h,log)=>{const go=s=>{S.st=s;S.ts=0},say=(t,c)=>log&&log(t,c),bad=t=>{S.lock=t;go("off");say(t+".","w")};S.ts+=h;
 S.fan+=cl((S.on&&!S.fz&&!/^High limit/.test(S.lock)?1:0)-S.fan,-h/5,h/5);S.air=to(S.air,U.flow(S,F),h,1.5);const bp=U.bp(S),proof=!F.aps&&bp>U.APS,lim=F.oatLock?40:65,call=V.oat<Math.min(V.sp-2,lim);S.bp=bp;S.proof=proof;S.call=call;
 if(!S.on||S.lock){if(S.st!=="off")go("off")}
 else if(S.st==="off"){if(S.fan>.4)go("prove")}
 else if(S.st==="prove"){if(proof&&S.fan>.95)go("purge");else if(S.ts>30)bad("No proof of air")}
 else if(!proof){bad("Air lost while running")}
 else if(S.st==="purge"){if(S.ts>=U.PRE)go(call?"ign":"idle")}
 else if(S.st==="idle"){if(call)go("ign")}
 else if(S.st==="ign"){S.lit=!F.spark&&S.ts>2?1:0;if(S.lit&&!F.flame&&S.ts>4)go("low");else if(S.ts>=U.TRY)bad("Ignition failed, no flame signal")}
 else if(S.st==="low"){if(S.ts>=U.LFT)go("mod")}
 else if(S.st==="mod"){if(!call&&S.ts>60)go("idle")}
 if((S.st==="low"||S.st==="mod")&&F.flame&&S.ts>2)bad("Flame signal lost, gas shut");
 S.lit=S.st==="low"||S.st==="mod"||S.st==="ign"&&S.lit?1:0;
 S.exh=S.on&&!F.exh&&proof?1:0;S.ex=to(S.ex||0,S.exh,h,2);
 /* the loop. Tuning: a flame answers within seconds, so it needs a wide band */
 const out=M.pi(S.L,V.sp,S.sd,h,{pb:F.tune?12:V.pb,ti:F.tune?.15:V.ti,hand:S.st==="mod"?S.hd.g:null,off:S.st!=="mod"})/100;
 S.cmd=S.st==="mod"?out:0;const w=F.modStuck?0:S.cmd;S.gv+=cl(w-S.gv,-h/12,h/12);
 S.fire=S.lit?cl(Math.max(U.LOW,S.gv),0,F.gas?.42:1):0;S.sig=S.lit?F.flame?.4:12:0;
 const flow=Math.max(S.air,150),rise=S.lit?S.fire*U.RISE*U.CFM/Math.max(flow,900):0;S.Td=to(S.Td,V.oat+rise,h,6);
 S.q.push([S.t,S.Td]);while(S.q.length>1&&S.q[1][0]<=S.t-4)S.q.shift();S.sd=to(S.sd,S.q[0][1]-(F.sens?12:0),h,10);
 if(S.Td>U.HI&&!S.lock)bad("High limit tripped, reset it by hand");
 /* the freezestat stops the whole unit, also one that is locked out and only blows cold air */
 if(S.on&&!S.fz&&S.air>1500&&S.sd<40){S.frz+=h;if(S.frz>U.FRZ){S.fz=1;if(S.lock)say("Freezestat: under 40\u00b0F for 10 minutes. The fan stops too.","w");else bad("Freezestat: under 40\u00b0F for 10 minutes")}}else S.frz=0;
 /* the kitchen: what the hood takes and the unit doesn't bring comes in through cracks and doors */
 const net=S.air-U.EXH*S.ex;S.net=net;S.P=to(S.P,Math.sign(net)*Math.pow(abs(net)/9000,1.54),h,4);
 S.Tk=to(S.Tk,74+.42*((S.air*S.Td+Math.max(0,-net)*V.oat)/(S.air+Math.max(0,-net)+300)-68)*cl((S.air+300)/4e3,0,1)+(S.exh?0:9),h,240);S.t+=h};

/* ================================================================ relief fan ================================================================
 An air handler brings in outdoor air. What the toilet exhaust and the cracks don't take out, the relief fan has to. The order follows ASHRAE Guideline 36:
 P only, 0.05 in. setpoint, damper from 5% on, fan on after 7 minutes above 25%, never under 10% speed, off after 5 minutes under 10% */
const R=M.rel={SUP:20000,TOI:1500,FAN:18500,LEAK:22000,MIN:10,ON:420,OFF:300,FLA:10};
R.init=()=>({t:0,L:{},P:.035,s:.035,a:.035,n:0,dm:0,on:0,tH:0,tL:0,door:0,hd:{},oa:.2,amp:0});
/* what the outdoor air damper of the air handler really lets in */
R.oa=(F,V)=>F.oaStuck?1:V.oa/100;
R.step=(S,F,V,h,log)=>{const say=(t,c)=>log&&log(t,c);
 /* the transmitter: indoors against outdoors, and the average the loop works with (Guideline 36 takes 5 minutes, here it is one) */
 const raw=F.ref?.13:F.pick?S.P-.075:S.P;S.s=to(S.s,raw,h,2);S.a=to(S.a,S.s,h,60);
 const out=M.pi(S.L,V.sp,S.a,h,{pb:F.tune?.01:V.pb,ti:F.tune?.1:V.ti,dir:-1,hand:S.hd.r});
 /* P only starts to work at the setpoint: the output is 0 there and 100% one band above it */
 if(S.hd.r!=null)S.on=S.hd.r>0?1:0;
 else if(!S.on){S.tH=out>R.MIN+15?S.tH+h:0;S.tL=0;if(S.tH>=R.ON){S.on=1;S.tH=0;say("The output has been above 25% for 7 minutes: the relief fan starts.")}}
 else{S.tL=out<R.MIN?S.tL+h:0;S.tH=0;if(S.tL>=R.OFF){S.on=0;S.tL=0;say("The output has been under 10% for 5 minutes: the relief fan stops.")}}
 const dc=(F.vHand||(S.hd.r!=null?S.hd.r>0:out>5||S.on))?1:0;S.dc=dc;S.dm+=cl((F.damper?0:dc)-S.dm,-h/45,h/45);
 const nc=F.vfd?0:F.vHand?1:S.on?Math.max(R.MIN,out)/100:0;S.nc=S.on?Math.max(R.MIN,out)/100:0;S.n+=cl(nc-S.n,-h/40,h/40);
 S.oa+=cl(R.oa(F,V)-S.oa,-h/60,h/60);S.qo=R.SUP*S.oa;S.qt=F.toilet?0:R.TOI;S.qr=F.belt?0:R.FAN*S.n*S.dm*sq(Math.max(0,1+S.P/(.6*S.n*S.n+.05)));
 /* an open relief damper lets some air out on its own. Over 0.15 in. the doors stand open by themselves */
 S.blow=S.P>(S.blow?.1:.15)?1:0;const C=R.LEAK*(S.door||S.blow?2.4:1)+R.LEAK*.35*S.dm,net=S.qo-S.qt-S.qr;S.net=net;S.P=to(S.P,cl(Math.sign(net)*Math.pow(abs(net)/C,1.54),-.5,.5),h,6);
 S.amp=S.n<=.02?0:F.belt?3.1:R.FLA*(.3+.62*Math.pow(S.n,2.4)*(S.dm>.2?1:.55));S.t+=h};
})(LPM);
