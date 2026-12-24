/* ============ Centrifugal chiller, cooling tower and both water loops: the model. No drawing in here ============
 300 tons, 54 to 44°F chilled water at 720 gpm, 85 to 94°F condenser water at 900 gpm, 78°F wet bulb.
 Temperatures in °F, pressures in psia, cooling in tons, flows in gpm, time in seconds. */
const CH={Q0:300,gE:720,gC:900,BAS:1500,MK:300,RLA:240,kW0:176,PB:14.696};
(C=>{
const cl=C.cl=(v,a,b)=>Math.max(a,Math.min(b,v)),near=(S,k,v,dt,tau)=>S[k]+=(v-S[k])*(1-Math.exp(-dt/tau));
/* ---- refrigerants: saturation tables ---- */
const psig=[[0,6.5],[10,12],[20,18.4],[25,22.1],[30,26.1],[35,30.4],[40,35],[45,40.1],[50,45.5],[55,51.3],[60,57.5],[65,64.1],[70,71.2],[75,78.7],[80,86.8],[85,95.3],[90,104],[95,114],[100,124],[105,135],[110,147],[115,159],[120,171],[125,185],[130,199],[140,229],[150,263]];
const vac=[[0,25.9],[10,24.5],[20,22.8],[30,20.7],[35,19.5],[40,18.1],[45,16.6],[50,14.9],[55,13]];
C.R={a:{id:"a",n:"R-134a",lp:0,hp:185,t:psig.map(([t,p])=>[t,p+C.PB]),nc:14},
 l:{id:"l",n:"R-123",lp:1,hp:29.7,t:vac.map(([t,v])=>[t,(29.92-v)*.49115]).concat([[82.1,C.PB],[85,15.6],[90,17.21],[95,18.95],[100,20.83],[105,22.84],[110,25],[120,29.81],[130,35.29]]),nc:3}};
Object.values(C.R).forEach(r=>r.g=r.t.map(([t,p])=>[1/(t+459.67),Math.log(p)]));
const seg=(g,f)=>{let i=1;while(i<g.length-1&&!f(g[i]))i++;return [g[i-1],g[i]]};
C.psia=(r,T)=>{const x=1/(T+459.67),[a,b]=seg(r.g,q=>x>=q[0]);return Math.exp(a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]))};
C.tsat=(r,p)=>{const y=Math.log(Math.max(.3,p)),[a,b]=seg(r.g,q=>y<=q[1]);return 1/(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]))-459.67};
/* what a compound gauge shows */
C.gauge=(r,p)=>p>=C.PB-.05?[p-C.PB,"psig"]:[(C.PB-p)*2.036,"in. Hg vacuum"];
C.show=(r,p)=>{const [v,u]=C.gauge(r,p);return `${v.toFixed(r.lp||u!=="psig"?1:0)} ${u}`};
/* ---- moist air at sea level ---- */
const pws=t=>{const T=t+459.67;return Math.exp(-10440.397/T-11.29465-.027022355*T+1.289036e-5*T*T-2.4780681e-9*T*T*T+6.5459673*Math.log(T))};
C.hs=t=>{const p=pws(t),w=.62198*p/(C.PB-p);return .24*t+w*(1061+.444*t)};
C.th=h=>{let a=0,b=140;for(let i=0;i<24;i++){const m=(a+b)/2;C.hs(m)<h?a=m:b=m}return (a+b)/2};
/* ---- cooling tower, enthalpy effectiveness (Braun). L, G in lb/h ---- */
C.G0=36e4;C.CT=1.28;/* so that a full load at 78°F wet bulb gives 85°F water, the usual rating */
C.tower=(gpm,air,Tin,wb,k=1)=>{const L=gpm*500,G=Math.max(.02,air)*C.G0,h1=C.hs(wb);if(gpm<20||Tin<=wb+.05)return {T:Math.min(Tin,Math.max(Tin,wb)),h2:h1};
 const N=C.CT*k*Math.pow(L/G,.4);let To=Tin-Math.min(6,(Tin-wb)*.5),Q=0;for(let i=0;i<7;i++){const cs=Math.max(.2,(C.hs(Tin)-C.hs(To))/Math.max(.05,Tin-To)),m=G*cs/L,x=Math.exp(-N*(1-m)),e=Math.abs(1-m)<1e-4?N/(1+N):(1-x)/(1-m*x);Q=e*G*(C.hs(Tin)-h1);To=(To+Math.max(wb+.05,Tin-Q/L))/2}return {T:To,h2:h1+Q/G}};
/* gallons a minute that go up as vapor: 1% of the water for every 12.5°F it cools (ASHRAE). The dry air takes the rest of the heat */
C.evap=(gpm,range)=>Math.max(0,gpm*range/1250);
/* on the way down through the fill: [share of the height, water °F, wet bulb of the air °F] */
C.prof=(S,n=16)=>{const T1=S.Tlc,T0=S.Tto??S.Tb,L=S.gC*500,G=Math.max(.02,S.air||0)*C.G0,h1=C.hs(S.wbIn);if(L<9000||T1-T0<.05)return [[0,S.Tb,S.wbIn],[1,S.Tb,S.wbIn]];
 const P=[],w=[0];for(let i=0;i<=n;i++){const T=T1-(T1-T0)*i/n,h=h1+L/G*(T-T0);P.push([T,h]);if(i){const q=P[i-1],f=x=>1/Math.max(.15,C.hs(x[0])-x[1]);w.push(w[i-1]+(f(q)+f(P[i]))/2)}}return P.map(([T,h],i)=>[w[i]/w[n],T,Math.min(T,C.th(h))])};
/* ---- shell and tube with one side at one temperature. foul: added resistance, area: share of the tubes that work ---- */
const ntu=(N0,f,foul,area)=>N0*area/f/(.45/Math.pow(f,.8)+.55+foul);
C.evapE=(f,foul=0,area=1)=>1-Math.exp(-ntu(1.792,Math.max(.05,f),foul,area));
C.condE=(f,foul=0,area=1)=>1-Math.exp(-ntu(1.735,Math.max(.05,f),foul,area));
/* ---- compressor ---- */
C.L0=54.3;
/* most lift the impeller can hold at this share of the design flow. Above it the gas flows back: surge */
C.surgeL=(x,n=1)=>n*n*(35+29*cl(x/n,0,1.2));
/* one surge: for two seconds the gas flows back and the motor has little to do, then the impeller catches it again. ph runs from 0 to 1 in SUR seconds */
C.SUR=7;C.BACK=.32;C.swing=ph=>ph<C.BACK?1-.28*Math.sin(Math.PI*ph/C.BACK):ph<.5?1+.09*Math.sin(Math.PI*(ph-C.BACK)/(.5-C.BACK)):1;
/* most cooling with the vanes wide open */
C.qMax=(lift,n=1)=>C.Q0*n*cl(1.06+.012*(C.L0-lift/(n*n)),.4,1.18);
C.part=x=>{x=cl(x,.1,1.1);return 1+.25*(1-x)+.118*(1-x)*(1-x)/x};
C.kwt=(lift,x,vfd)=>{const l=Math.max(.12,lift/C.L0);return (vfd?.58*Math.pow(l,1.1):.56*(.32+.68*l))*C.part(x)};
/* the drive looks for the slowest speed that still holds the lift and makes the tons */
C.speed=(lift,Q)=>{for(let n=.56;n<1;n+=.02)if(C.surgeL(Q/C.Q0,n)>lift+3&&C.qMax(lift,n)>Q)return n;return 1};
/* ---- the same plant, clean, in balance: what the log would say at this load ---- */
C.clean=(V,o={})=>{const r=C.R[V.ref||"a"],Q=o.Q??C.Q0*V.load/100,vfd=!!V.vfd,Tlw=o.Tlw??V.sp,gE=C.gE,gC=C.gC,x=Q/C.Q0,Tew=Tlw+Q*24/gE,Te=Tew-Q*24/gE/C.evapE(1);let Tb=o.Tb,k,Tlc,Tc,Qr,fan=1;
 const at=B=>{Tb=B;let kW=Q*.5;for(let i=0;i<8;i++){Qr=Q+kW*3412/12e3;Tlc=Tb+Qr*24/gC;Tc=Tb+Qr*24/gC/C.condE(1);k=C.kwt(Tc-Te,x,vfd);kW=Q*k}return kW};
 if(Tb==null){const off=n=>{let lo=V.wb,hi=V.wb+60;for(let i=0;i<26;i++){const m=(lo+hi)/2;at(m);C.tower(gC,n,Tlc,V.wb).T>m?lo=m:hi=m}return (lo+hi)/2};const full=off(1);if(full>=V.tset)at(full);else{let a=.1,b=1;for(let i=0;i<18;i++){const n=(a+b)/2;off(n)>V.tset?a=n:b=n}fan=(a+b)/2;at(off(fan))}}else at(Tb);
 const kW=Q*k;return {Q,x,Tew,Tlw,Te,Tb,Tlc,Tc,Qr,kW,kwt:k,fan,lift:Tc-Te,appE:Tlw-Te,appC:Tc-Tlc,appT:Tb-V.wb,range:Tlc-Tb,Pe:C.psia(r,Te),Pc:C.psia(r,Tc),dpE:C.dpE(1),dpC:C.dpC(1),vane:Q/C.qMax(Tc-Te,vfd?C.speed(Tc-Te,Q):1),n:vfd?C.speed(Tc-Te,Q):1,room:C.surgeL(x)-(Tc-Te)}};
/* pressure drop through the tubes: with the square of the flow */
C.dpE=(f,foul=0)=>(foul?10.4:9)*f*f;C.dpC=(f,foul=0)=>(foul?9.4:8)*f*f;
/* gauge readings in psi. Condenser water: the open basin stands on the roof, 37 ft over the pump. s0 before the strainer, s1 after it (pump inlet), p1 pump outlet, c0 into the condenser, c1 out of it.
   Chilled water: a closed loop, held at 20 psi at the pump inlet. q0 pump inlet, q1 pump outlet, e0 into the evaporator, e1 out of it */
C.psi=(S,F)=>{const c=S.gC/C.gC,k=c*c,e=S.gE/C.gE,j=e*e,run=S.cdw&&S.gC>1,s0=16-.8*k,s1=s0-(F.strainer?32:1.2)*k,c1=run?20.3+8.2*k:16,go=S.chw&&!F.chwPump,e1=20+(go?11*j:0);
 return {s0,s1,p1:run?s1+34-8*k:16,c0:c1+C.dpC(c,F.condFoul||S.scale>.4),c1,q0:20,q1:go?50-8*j:20,e0:e1+C.dpE(e,F.evapFoul),e1}};
/* ---- start-up: water first, then oil, then the motor ---- */
C.TRIP={chwf:"LOSS OF CHILLED WATER FLOW",cdwf:"LOSS OF CONDENSER WATER FLOW",oil:"LOW OIL PRESSURE",surge:"SURGE PROTECTION",hp:"HIGH CONDENSER PRESSURE",evt:"LOW EVAPORATOR REFRIGERANT TEMPERATURE",lcw:"LOW CHILLED WATER TEMPERATURE"};
C.init=V=>{const c=C.clean(V),r=C.R[V.ref||"a"];const E=C.evap(C.gC,c.range),cy=Math.max(1.05,Math.min(V.cset,C.MK*6)/C.MK),b0=E/(cy-1);return {t:0,call:1,chw:1,cdw:1,seq:"run",sq:0,on:1,trip:"",stopT:-999,Tew:c.Tew,Tlw:c.Tlw,Te:c.Te,Tc:c.Tc,Tb:c.Tb,Tlc:c.Tlc,Q:c.Q,Qb:c.Q,Qr:c.Qr,kW:c.kW,vane:c.vane,n:c.n,Pe:c.Pe,Pc:c.Pc,pa:0,lift:c.lift,gE:C.gE,gC:C.gC,fan:c.fan,fn:c.fan,lvE:.62,lvC:.3,sub:1,oilT:142,oilP:22,sN:[],sur:0,sph:0,lim:0,
  lvl:80,cnd:Math.min(V.cset,C.MK*6),bd:0,mk:0,mkA:E+b0+.03,bdA:b0,vcm:c.vane,vz:.7,Tsa:55,idle:0,jmp:0,ice:0,sT:0,hurt:"",E:C.evap(C.gC,c.range),Dr:.03,B:0,of:0,scale:0,Tr:74,pgm:r.lp?3:0,pg:1,wbIn:V.wb,h2:C.hs(c.Tlc-2),fsE:1,fsC:1,rec:0,warned:{}}};
C.flows=(S,F,V)=>{const cav=cl((S.lvl-8)/16,0,1);S.gE=S.chw&&!F.chwPump?C.gE*(V.ge??100)/100:0;S.gC=S.cdw?C.gC*(F.strainer?.7:1)*(V.gc??100)/100*cav:0;S.fsE=S.gE>C.gE*.5?1:0;S.fsC=S.gC>C.gC*.5&&!F.paddle?1:0};
C.sens=(S,F)=>S.Tlw+(F.sensor?5:0);
const TR=(S,k,say)=>{if(S.trip)return;if(S.jmp){if(!S.warned["j"+k]){S.warned["j"+k]=1;say(`${C.TRIP[k][0]+C.TRIP[k].slice(1).toLowerCase()}. The safeties are jumpered, so nothing stops the chiller.`,"b")}return}S.trip=k;S.on=0;S.seq="off";S.stopT=S.t;S.vane=0;S.sur=0;say(`Chiller tripped: ${C.TRIP[k].toLowerCase()}.`,"b")};
/* oil pump: what it makes and what gets past the filter. Cold oil is full of refrigerant and foams; a plugging filter lets less through every minute */
C.oil=(S,F)=>{const p=24*(1-.62*cl((118-S.oilT)/38,0,1));return [p,p*22/24*(F.oilfilt?.64+.2*Math.exp(-(S.of1||0)/900):1)]};
C.step=(S,F,V,dt,say=()=>{})=>{S.t+=dt;const r=C.R[V.ref||"a"],w=S.warned,once=(k,on,t,c)=>{if(on&&!w[k]){w[k]=1;say(t,c)}if(!on)w[k]=0};C.flows(S,F,V);
 /* the sequence */
 const seen=C.sens(S,F);S.sq+=dt;
 if(!S.call&&S.seq!=="off"){if(S.on)say("Chiller stopped. The vanes close, the motor coasts down, the oil pump runs on for a minute.");S.seq="off";S.on=0;S.stopT=S.t;S.vane=0;S.sur=0}
 if(S.call&&!S.trip&&S.seq==="off"&&!S.rec&&S.t-S.stopT>60){S.seq="flow";S.sq=0;say("Start: first both water flows have to prove themselves.")}
 if(S.seq==="flow"){if((S.fsE&&S.fsC||S.jmp)&&S.sq>5){S.seq="oil";S.sq=0;say("Both flow switches are closed. The oil pump starts.")}else if(S.sq>60)TR(S,S.fsE?"cdwf":"chwf",say)}
 if(S.seq==="oil"){if(S.sq>20){if(S.oilP>=15||S.jmp){S.seq="run";S.on=1;S.vane=.05;S.lt=0;say(`Oil pressure ${S.oilP.toFixed(0)} psi over the sump. The motor starts, the vanes open slowly.`)}else TR(S,"oil",say)}}
 /* oil */
 const pump=S.seq==="oil"||S.on||S.t-S.stopT<60&&S.stopT>0,oP=pump?C.oil(S,F)[1]:0;if(F.oilfilt&&S.on)S.of1=(S.of1||0)+dt;if(!F.oilfilt)S.of1=0;near(S,"oilP",oP,dt,4);
 near(S,"oilT",S.on?142:F.oilheat?76:150,dt,S.on?600:F.oilheat?14000:2400);if(S.on){S.lt=(S.lt||0)+dt;if(S.oilP<15&&S.lt>8)TR(S,"oil",say);once("oa",S.oilP<18&&S.lt>8&&S.oilP>=15,`Oil pressure ${S.oilP.toFixed(0)} psi and falling. It should be 18 to 30.`,"w")}
 if(S.on&&!S.fsE&&(S.ff=(S.ff||0)+dt)>3)TR(S,"chwf",say);else if(S.on&&!S.fsC&&(S.ff=(S.ff||0)+dt)>3)TR(S,"cdwf",say);else if(S.fsE&&S.fsC)S.ff=0;
 /* the building and the chilled water loop */
 const Qd=V.load/100*C.Q0,fE=S.gE/C.gE,fC=S.gC/C.gC;S.Qb=S.gE>20?Qd*cl((78-S.Tlw)/30,0,1)*cl(fE*1.6,0,1):0;near(S,"Tr",74+12*(1-Math.exp(-3*(Qd>0?1-S.Qb/Qd:0))),dt,3600);once("rm",S.Tr>78,`It is ${S.Tr.toFixed(0)}\u00b0F in the building now.`,"w");
 /* vanes: hold the leaving water that the control reads */
 const lift=S.lift,q1=C.qMax(lift,1),err=seen-V.sp;S.lim=0;
 if(S.on){const need=S.gE*(S.Tew-(V.sp-(F.sensor?5:0)))/24;if(V.vfd){const N=C.speed(lift,cl(need,.1*C.Q0,C.Q0*1.15));near(S,"n",N,dt,25)}else S.n=1;const qm=C.qMax(lift,S.n);let tg=cl(need/qm+err*.02,.1,1);S.vcm=tg;S.vane+=cl((tg-S.vane)*.05,-.012,.012)*dt;S.vane=cl(S.vane,.05,1);if(F.vanes)S.vane=.4;
  /* the building needs less than the machine can give: it stops and waits for warmer water */
  if(seen<V.sp-5&&S.lt>120){S.rec=1;S.seq="off";S.on=0;S.stopT=S.t;say("The water is 5\u00b0F under its setpoint and there is nothing left to cool. The chiller stops and waits.")}}
 else{S.n=V.vfd?0:1;S.vcm=0}
 if(S.rec&&S.Tew+(F.sensor?5:0)>V.sp+5){S.rec=0;S.stopT=S.t-60}
 /* cooling and power */
 let Q=S.on?S.vane*C.qMax(lift,S.n):0,x=Q/C.Q0,kW=0;
 if(S.on){kW=Q*C.kwt(lift,x,V.vfd);if(kW>C.kW0){S.lim=1;const k=C.kW0/kW;Q*=k;kW=C.kW0;S.vane=Math.min(S.vane,S.vane*k+.003)}once("lim",S.lim,"The motor is at 100% of its rated amps. The control holds the vanes back.","w")}
 /* surge */
 S.room=C.surgeL(x)-lift;if(!S.on)S.sur=0;else if(!S.sur&&S.lt>45&&S.room<0){S.sur=1;S.sph=0;once("su",1,`Surge: the gas flows back through the impeller. A deep whoosh, and the amps swing. ${lift.toFixed(0)}\u00b0F of lift is too much at ${(x*100).toFixed(0)}% load.`,"w")}
 if(S.sur){S.sph+=dt/C.SUR;if(S.sph>=1){S.sN.push(S.t);S.sph%=1;if(S.room>=0)S.sur=0}}else if(S.room>1.5||!S.on)w.su=0;
 S.sN=S.sN.filter(t=>S.t-t<480);if(S.sN.length>5){TR(S,"surge",say);S.sN=[]}
 const Qe=S.sur?Q*.78:Q;S.kW=S.sur?kW*C.swing(S.sph):kW;S.Q=Qe;S.x=x;
 /* evaporator */
 const aE=F.float?.4:F.lowCharge?.42:1,eE=C.evapE(fE,F.evapFoul?1.75:0,aE),Tlw=S.gE>20?S.Tew-Qe*24/S.gE:S.Tew;near(S,"Tlw",Tlw,dt,S.gE>20?18:400);
 near(S,"Te",S.on?(S.gE>20?S.Tew-Qe*24/S.gE/eE:S.Tew-30):S.Tew,dt,S.on?14:90);near(S,"Tew",S.Tlw+(S.gE>20?S.Qb*24/S.gE:0),dt,S.gE>20?170:4000);if(S.gE<=20)S.Tew+=(74-S.Tew)*dt/9000;
 /* condenser */
 const Qr=Qe+S.kW*3412/12e3;near(S,"Qr",Qr,dt,12);const sc=(F.condFoul?1.55:0)+1.1*S.scale,aC=(F.float?.72:1)*(1-.22*cl(S.pa/r.nc,0,1.2)),eC=C.condE(fC,sc,aC);
 near(S,"Tlc",S.gC>20?S.Tb+S.Qr*24/S.gC:S.Tb,dt,S.gC>20?14:600);near(S,"Tc",S.on?(S.gC>20?S.Tb+S.Qr*24/S.gC/eC:S.Tc+20):(S.gC>20?S.Tb:Math.max(S.Tlw,S.Tb-2)),dt,S.on?12:S.gC>20?420:3000);
 /* air: left in after a repair, or drawn in at a leak when the machine runs in a vacuum. The purge pumps it out */
 const pT=F.noncond?r.nc:r.lp&&F.airleak?(S.pg?.9:3.4):r.lp&&!S.pg?.8:0;near(S,"pa",pT,dt,pT>S.pa?r.lp?5000:300:900);if(r.lp)near(S,"pgm",!S.pg||F.noncond?0:F.airleak?48:3,dt,2500);
 S.Pc=C.psia(r,S.Tc)+S.pa;S.Tcs=C.tsat(r,S.Pc);S.Pe=C.psia(r,S.Te);near(S,"lift",S.on?S.Tcs-S.Te:Math.max(8,S.Tcs-S.Te+14),dt,S.on?6:120);
 near(S,"lvE",F.float?.3:F.lowCharge?.27:.62,dt,240);near(S,"lvC",F.float?.92:F.lowCharge?.1:.3,dt,240);near(S,"sub",F.float?11:1,dt,200);
 once("ice",S.on&&S.Te<35,`Refrigerant at ${S.Te.toFixed(0)}\u00b0F in the evaporator. At 33 the control stops the machine, so no tube can freeze and split.`,"w");
 if(S.on&&S.lt>60){if(S.Te<33)TR(S,"evt",say);else if(seen<36)TR(S,"lcw",say);else if(S.Pc>=r.hp+(r.lp?0:C.PB))TR(S,"hp",say)}
 /* tower: the fan drive holds the water at its setpoint, down to a tenth of its speed */
 const cmd=S.cdw?cl(S.fan+(S.Tb-V.tset)*.0035*dt,.1,1):0;S.fan=cmd;S.fn=F.towerFan?0:cmd*(F.belt?.45:1);S.air=Math.max(.11,S.fn)*(F.fill?.68:1);S.wbIn=V.wb+(F.recirc?5.5*cl(S.Qr/250,.3,1.1):0);
 const tw=C.tower(S.gC,S.air,S.Tlc,S.wbIn,F.fill?.55:F.nozzle?.62:1);S.Tto=tw.T;S.h2=tw.h2;if(S.gC>20)near(S,"Tb",tw.T,dt,C.BAS*.6/S.gC*60);else S.Tb+=(V.wb+6-S.Tb)*dt/9000;
 S.fA=F.towerFan||!cmd?0:21*(.28+.72*Math.pow(cmd,3)*(F.belt?.42:1));once("tf",F.towerFan&&S.Tb>V.tset+3,"The tower water gets warmer and warmer.","w");
 /* tower water: what evaporates leaves its minerals behind */
 S.rg=S.Tlc-S.Tb;S.E=C.evap(S.gC,S.rg);S.Dr=S.gC*3e-5;if(S.cnd>V.cset+15)S.bd=1;else if(S.cnd<V.cset-15)S.bd=0;S.B=S.bd&&!F.blowdown?9:0;
 S.mk=F.makeup?0:F.overflow?Math.max(13,cl((97-S.lvl)/4,0,1)*30):cl((82-S.lvl)/5,0,1)*30;const vol=S.lvl/100*C.BAS;let nv=vol+(S.mk-S.E-S.Dr-S.B)*dt/60;S.of=0;if(nv>C.BAS*.97){S.of=(nv-C.BAS*.97)/(dt/60);nv=C.BAS*.97}S.lvl=cl(nv/C.BAS*100,0,100);near(S,"mkA",S.mk,dt,14400);near(S,"bdA",S.B,dt,14400);
 S.cnd=Math.max(C.MK,S.cnd+(S.mk*(C.MK-S.cnd)+S.E*S.cnd)/Math.max(200,vol)*dt/60);S.cyc=S.cnd/C.MK;if(S.cyc>7)S.scale=Math.min(1,S.scale+dt/36e3);
 once("lv",S.lvl<30,`The tower basin is at ${S.lvl.toFixed(0)}%. Soon the pump draws air.`,"w");once("cy",S.cyc>6.6,`The tower water is ${S.cyc.toFixed(1)} times as concentrated as the city water. Scale starts to form.`,"w");
 S.Tsa=C.supply(S,V);S.vz=S.gE>20?cl(V.load/100*.85*34/Math.max(8,78-S.Tlw),.08,1):1;S.idle=!S.on&&S.gC>20?S.idle+dt:0;
 /* with the safeties bridged nothing stops the damage */
 S.ice=S.on&&S.gE<C.gE*.15&&S.Te<31?S.ice+dt/75:Math.max(0,S.ice-dt/300);S.sT=S.jmp&&S.sur?S.sT+dt:0;if(!S.hurt)S.hurt=S.ice>=1?"freeze":S.sT>600?"surge":""};
C.run=(S,F,V,sec,say,h=1)=>{for(let t=0;t<sec-1e-9;t+=h)C.step(S,F,V,Math.min(h,sec-t),say);return S};
/* air behind the cooling coil: as cold as the water allows. With less load the valve lets less water through, and the air stays near 55°F */
C.supply=(S,V)=>S.gE>20?Math.min(S.Tr,Math.max(55,S.Tlw+3+8*S.Qb/C.Q0)):S.Tr;
C.amps=S=>S.kW/C.kW0*C.RLA;
/* pumps: 20 hp for the tower water, 15 hp for the chilled water. A motor that turns nothing still draws a third */
C.pA=(S,F)=>({t:S.cdw?S.gC>1?14+11*S.gC/C.gC:13:0,e:S.chw?F.chwPump?6.5:8+11*S.gE/C.gE:0});
C.per=S=>S.on&&S.Q>8?S.kW/S.Q:null;
})(CH);
