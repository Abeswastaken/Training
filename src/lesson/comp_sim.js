/* ============ Carlyle 06D bench: the model. Nothing here touches the page, so tests can call it ============
 An 06DR316 (4 cylinders, 15.9 cfm, 5 hp, 208/230-3-60, MCC 27 A) on an R-404A walk-in freezer.
 From Carlyle: displacement, unloading steps, oil pressure ranges, oil safety switch settings, 120 s delay, the pump-down test limits, MCC and RLA = MCC / 1.56.
 Ours (typical, not rating data): cylinder fill, power, temperatures, how fast things change, and how bad each fault is. */
const CS={N:"R-404A",MCC:27,CUTOUT:6,CUTIN:9.5,DELAY:120,HP:400};
CS.RLA=CS.MCC/1.56;
CS.P=T=>RF.at(CS.N,Math.max(RF.Tmin(CS.N)+.1,Math.min(RF.Tmax(CS.N)-.1,T)),"Pd");
CS.T=P=>RF.Tsat(CS.N,P,"Pd");
CS.g=P=>P-14.7;
CS.c0=RF.cycle(CS.N,{Te:-20,Tc:105,sh:30,sc:5,eff:.7});CS.PV=CS.c0.v1*CS.c0.Ps;
CS.DISP=C6.cfm(4,1.25);
/* faults: fl pumping left, off psi a minute the discharge side loses once stopped, run lb/min leaking back while it runs, hf/hr extra °F on the near and far head, dl extra °F on the discharge line */
CS.F={ok:{},dreed:{fl:.68,off:20,run:.3,hr:42,dl:22},gasket:{fl:.6,off:90,run:2,hf:92,dl:60},sreed:{fl:.56,hr:-62},coil:{},cond:{},low:{},wear:{},flood:{},heater:{},sw:{},oil:{},phase:{},ground:{}};
CS.f=S=>CS.F[S.f]||{};
CS.unl=S=>!!(S.coil&&!S.coilOff);
CS.frac=S=>(CS.f(S).fl??1)*(CS.unl(S)?.49:1);
/* lb/min the pistons move at this crankcase and discharge pressure */
CS.m=(S,Pc,Pd=S.Pd)=>CS.DISP*C6.ve(Pd/Math.max(1,Pc))*CS.frac(S)*Pc/CS.PV;
CS.nre=(Te,Tc)=>CS.c0.NRE*(1+(Te+20)*.0022-(Tc-105)*.0072);
CS.m0=CS.DISP*C6.ve(CS.c0.Pd/CS.c0.Ps)/CS.c0.v1;
CS.UA=CS.m0*60*CS.c0.NRE/15;
/* crankcase pressure that balances the pistons against a part-open suction valve */
CS.pc=(S,Pe)=>{if(S.sv>=1)return Pe*.97;const k=.3*S.sv/.12;let a=1,b=Pe;for(let i=0;i<16;i++){const c=(a+b)/2;CS.m(S,c)<k*Math.sqrt(Pe*Pe-c*c)?a=c:b=c}return (a+b)/2};
/* evaporator temperature where the coil's load matches what the pistons move */
CS.bal=S=>{let a=RF.Tmin(CS.N)+1,b=S.box;const Tc=CS.T(S.Pd);for(let i=0;i<16;i++){const c=(a+b)/2,cap=CS.m(S,CS.pc(S,CS.P(c)))*60*CS.nre(c,Tc);cap>CS.UA*(S.load??1)*(S.box-c)?b=c:a=c}return (a+b)/2};
CS.fresh=(o={})=>{const S={t:0,on:1,run:0,spin:0,sv:1,dv:1,coil:0,coilOff:0,box:-5,amb:85,sh:30,td:20,dil:.03,foam:0,lvl:.5,heater:1,htOk:1,wear:0,net:0,tmr:0,below:0,trip:0,hp:0,tRun:0,tOff:0,tShut:0,liq:0,slug:0,low:99,f:"ok",dq:0,ev:{},log:[],pd:null,pdR:null,starts:0,A:0,W:0,CR:1,serial:"3298J",...o};
 const warm=S.on&&!o.cold;S.Te=o.Te??(warm?-20:S.box-1);S.Pc=o.Pc??CS.P(S.Te);S.Pd=o.Pd??CS.P(warm?S.amb+S.td:S.amb+3);S.hf=S.hr=warm?190:S.amb;S.Td=warm?205:S.amb;S.Ts=warm?112:S.heater&&S.htOk?100:S.amb;S.Ta=0;
 if(S.on&&!o.cold){CS.settle(S)}return S};
/* run it to a steady state without the clock or the oil switch counting */
CS.settle=S=>{const keep={t:S.t,ev:S.ev,log:S.log};S.quiet=1;for(let i=0;i<260;i++)CS.tick(S,3);S.quiet=0;Object.assign(S,keep,{tmr:0,trip:0,pd:null,pdR:null});if(S.f==="wear"||S.f==="flood"||S.f==="oil"){S.tmr=0}};
CS.step=(S,dt)=>{let left=Math.max(0,dt);while(left>1e-6){const h=Math.min(.5,left);left-=h;CS.tick(S,h)}};
CS.tick=(S,h)=>{S.t+=h;const F=CS.f(S),ease=(a,b,tau)=>a+(b-a)*(1-Math.exp(-h/tau));
 if(S.f==="ground"&&S.on){S.on=0;S.brk=1}const run=!!(S.on&&!S.trip&&!S.hp&&S.f!=="phase");
 if(run&&!S.run){S.tRun=0;S.starts++;S.dq=0;S.low=99}
 if(!run&&S.run){S.tOff=0;S.dq=12.5}
 S.run=run;run?S.tRun+=h:S.tOff+=h;S.spin=ease(S.spin,run?1:0,.5);
 // low side
 S.Te=ease(S.Te,run&&S.sv>0?CS.bal(S):S.box-1,run?35:140);const Pe=CS.P(S.Te);
 if(S.sv>0){S.tShut=0;S.Pc=ease(S.Pc,run?CS.pc(S,Pe):Pe,S.sv>=1?1.5:5)}
 else{S.tShut+=h;if(run){const G=CS.m(S,S.Pc)*S.spin-(F.run||0)-.12;S.Pc=Math.max(1.2,S.Pc-G/60*34*h);S.low=Math.min(S.low,S.Pc)}
  else{const q=(F.off?F.off:1.2)*Math.max(0,S.Pd-S.Pc)/235;S.Pc=Math.min(S.Pd,S.Pc+(F.off?2*q/60*h:0)+Math.max(0,(S.low<99?S.low:S.Pc)+4.5-S.Pc)*(1-Math.exp(-h/45)))}}
 // high side
 if(run){const m=CS.m(S,S.Pc)*S.spin;if(S.dv>0){const Tc=Math.max(72,S.amb+S.td*Math.min(1.5,m/CS.m0));S.Pd=ease(S.Pd,CS.P(Math.min(RF.Tmax(CS.N)-3,Tc)),S.sv?45:200);if(CS.g(S.Pd)>=CS.HP)S.hp=1}
  else{S.Pd+=m/60*330*h;if(CS.g(S.Pd)>=CS.HP){S.Pd=CS.HP+14.7;S.hp=1;S.hpWhy="dv"}}}
 else{const d=S.dq*(1-Math.exp(-h/9));S.dq-=d;S.Pd-=d;const q=(F.off?F.off:1.2)*Math.max(0,S.Pd-S.Pc)/235;S.Pd=Math.max(F.off&&!S.sv?S.Pc:CS.P(S.amb+2)*.8,S.Pd-q/60*h)}
 // temperatures and power
 const R=C6.run({Te:CS.T(Math.max(6,S.Pc)),Tc:CS.T(S.Pd),sh:Math.max(2,S.sh),loaded:CS.unl(S)?2:4});S.CR=S.Pd/Math.max(1,S.Pc);
 S.W=run?R.W*(F.fl??1):0;S.A=run?Math.sqrt(49+Math.pow(S.W/398,2)):S.f==="phase"&&S.on&&S.tOff%150<6?85:0;const T2=Math.min(340,R.T2);
 S.Td=ease(S.Td,run?T2-8+(F.dl||0)-(S.sh<5?55:0):S.amb+5,run?40:500);
 const base=T2-26-(S.sh<5?50:0);S.hf=ease(S.hf,run?(CS.unl(S)?104:base+(F.hf||0)):S.amb+5,run?75:900);S.hr=ease(S.hr,run?base+(F.hr||0):S.amb+5,run?75:900);
 S.Ts=ease(S.Ts,run?(S.sh<5?38:112+(T2-215)*.15):S.heater&&S.htOk?100:S.amb-5,run?200:4000);
 // oil: refrigerant in it foams when the crankcase pressure drops
 const flood=S.sh<5||(S.liq&&S.sv>=1);S.dil=ease(S.dil,run?(flood?.46:.02):(S.heater&&S.htOk?.03:S.dil),run?240:4000);
 if(S.liq&&run){if(S.sv>=1){S.slug=1}if(S.tRun>600)S.liq=0}
 S.foam=ease(S.foam,run?Math.max(0,Math.min(1,S.dil*2.2-.04)):0,run?5:25);
 const pick=S.lvl<.07?0:1;S.net=(S.nb??22)*S.spin*(1-.8*S.wear)*(1-.95*S.foam)*pick;
 // oil safety switch: opens its contact on low net pressure, then counts
 if(run&&!S.quiet){if(S.net>=CS.CUTIN)S.below=0;else if(S.net<=CS.CUTOUT)S.below=1;if(S.f==="sw"){S.tmr+=h}else if(S.below)S.tmr+=h;else S.tmr=0;if(S.tmr>=CS.DELAY){S.trip=1;S.tmr=CS.DELAY}}else if(!run&&!S.trip)S.tmr=0;
 if(!run)S.below=1;
 CS.watch(S)};
/* the pump-down valve test, as the learner runs it */
CS.watch=S=>{const d=S.pd;if(!d){if(S.run&&!S.sv&&(CS.g(S.Pc)<=2||S.tShut>=75))S.pd={k:1,low:S.Pc};return}
 if(d.k===1){d.low=Math.min(d.low,S.Pc);if(S.sv){S.pd=null;return}if(!S.run){d.k=2;d.p0=S.p00??S.Pd;d.c0=S.Pc}else S.p00=S.Pd;return}
 if(S.run||S.sv){if(d.k<4)S.pd=null;return}
 if(d.k===2&&S.tOff>=30){d.p30=S.Pd;d.k=3}
 if(d.k===3&&S.tOff>=90){d.p90=S.Pd;d.c90=S.Pc;d.k=4;S.pdR={low:d.low,p0:d.p0,p30:d.p30,p90:d.p90,c0:d.c0,c90:d.c90,first:d.p0-d.p30,rate:d.p30-d.p90};S.ev.pd=1}};
/* what the net oil pressure should be for a serial number (06D, service guide section 3.9). kind: "" new, or service compressors from plant M, P or U */
CS.oilFor=s=>{const m=String(s).replace(/\s/g,"").match(/^(\d\d)(\d\d)([A-Za-z])/);if(!m||+m[1]<1||+m[1]>53)return null;const w=+m[1],y=+m[2]+(+m[2]>=50?1900:2000),pl=m[3].toUpperCase(),after=(yy,ww)=>y>yy||(y===yy&&w>=ww);
 const svc="MPU".includes(pl),hi=svc&&y<2001?after(1994,29):after(1994,10);return {w,y,pl,r:hi?[18,26]:after(1984,20)?[16,22]:[12,18]}};
CS.psi=P=>{const g=CS.g(P);return g<-.4?Math.round(-g*2.036)+" in. Hg":Math.max(0,Math.round(g))+" psig"};
window.CS=CS;
