/* ============ Steam stations: the numbers, without any drawing ============
 STM.prv   a pressure reducing station: 100 psi in, 15 psi out, with bypass, strainer, drip trap and relief valve
 STM.trap  a steam trap station, either on a heating coil or on the drip leg of a steam main
 Pressures in psi above atmosphere, flows in lb/h, temperatures in °F. Needs boil_sim.js (BLM). */
const STM={};
/* how much steam a valve passes, 0 to 1: it stops growing once the outlet is below 58% of the inlet (absolute) */
STM.choke=(a,b)=>{const A=a+BLM.ATM,x=(A-(b+BLM.ATM))/A;return x<=0?0:x>=.42?1:Math.sqrt(1-(1-x/.42)**2)};
STM.prv={
 V0:{ps:100,set:15,byp:0,rv:25,tap:12},
 CAP:1500,          // PRV wide open, 100 psi in, lb/h
 BYP:1200,          // bypass wide open
 RV:3000,           // relief valve open, at its setting
 STO:.4,            // lb of steam that raise the low pressure main by 1 psi
 RATED:30,BURST:60, // the equipment downstream
 POCK:3,            // lb of water the drip pocket holds
 MAIN:14,           // lb of steam it takes to heat the low pressure main from cold
 init(V){return {t:0,load:50,vin:true,vout:true,P1:V.ps,Pb:V.set,P2:V.set,Ps:V.set,lift:.33,load0:.33,wt:.3,wet:0,T2:250,wq:0,rv:false,rvN:0,bd:0,W:500,Wb:0,Wr:0,ham:0,hamN:0,dirt:.1,now:0}},
 rvAt:(V,F)=>F.rvLow?V.set+1:V.rv,
 /* the sensing pipe: distance to the last fitting in pipe diameters */
 tap:(V,F)=>F.tap?2:V.tap,
 step(S,F,V,dt,ev=()=>{}){const n=Math.max(1,Math.ceil(dt/.1)),h=dt/n;for(let i=0;i<n&&!S.dead;i++)this.sub(S,F,V,h,ev)},
 sub(S,F,V,h,ev){const M=this,cl=BLM.cl,A=BLM.ATM,lag=(k,x,T)=>{S[k]+=(x-S[k])*Math.min(1,h/T)};S.t+=h;
  /* high pressure side: gate valve, strainer. A plugged screen costs pressure with the square of the flow */
  const R=F.strain?170:1.5,q=S.W/1000,bd=S.bd>0?(F.strain?180:420):0;
  if(S.vin)lag("P1",Math.max(0,V.ps-R*q*q-(bd?4:0)),.5);else{const e=S.lift>.02||F.seat?S.Pb:0;S.P1=Math.max(e,S.P1-(S.P1-e)*Math.min(1,h/(bd?1:S.lift>.02?2:F.seat?25:90)));if(S.P1<.1)S.P1=0}
  if(S.bd>0)S.bd=Math.max(0,S.bd-h);
  /* sensing pipe. Too close to the valve it reads the jet instead of the pipe */
  const tp=M.tap(V,F),near=cl((10-tp)/8,0,1),jet=near*5*(S.W/M.CAP)**1.3;
  if(F.sense)S.Ps=Math.max(0,S.Ps-S.Ps*h/4);else lag("Ps",Math.max(0,S.P2-jet),near>.3?1.1:.35);
  /* pilot, then the big diaphragm. The pilot opens as the outlet drops below the spring; the main valve needs a moment to follow */
  let po=cl((V.set+.5-S.Ps)/1,0,1);if(S.P1<3)po=0;S.po=po;
  const full=F.pilot?.05:F.diaph?.03:1,want=po*full*cl((S.P1-S.Pb)/7,.15,1);
  lag("lift",want,want>S.lift?1.2:1.9);if(S.lift<.001)S.lift=0;S.ld=F.pilot?po*.06:F.diaph?po*.25:S.lift>0||po>0?Math.max(S.lift,po*.6):0;
  if(S.wet>.5)S.lift=cl(S.lift+Math.sin(S.t*2.3)*.05*S.wet*(S.lift>.02?1:0),0,1);
  /* flow through the main valve, its worn seat, the bypass */
  const seat=F.seat?.045:0,ph=(S.P1+A)/(100+A),out=S.vout?S.P2:S.Pb;let W=M.CAP*ph*Math.max(S.lift,seat)*STM.choke(S.P1,out);if(!S.vout||!S.vin)W=0;
  S.W=W;lag("Pb",S.vout?S.P2+.4*q*q:S.vin&&(S.lift>.001||seat)?S.P1:Math.max(0,S.Pb-.05),S.vout?.3:4);
  const bo=Math.max(V.byp/100,F.byp?.05:0);S.Wb=M.BYP*(V.ps+A)/(100+A)*bo*STM.choke(V.ps,S.P2);
  /* low pressure main: iron to heat up, water in it, what the building takes, the relief valve */
  const Ts=BLM.tsat(Math.max(0,S.P2)),cold=cl((Ts-S.T2)/40,0,1),inn=(S.vout?W:0)+S.Wb;
  let warm=S.P2>.05||inn>1?cold*3200*cl(.12+S.P2/6,0,1):0;if(warm>inn*.97&&S.P2<.4)warm=inn*.97;S.warm=warm;
  S.T2=Math.min(Math.max(Ts,S.T2),S.T2+warm*h/3600/M.MAIN*180);if(inn<1&&S.P2<.05)S.T2=Math.max(70,S.T2-.02*h);
  S.wq=cl(S.wq+(warm-(S.wq>0?230:0))*h/3600,0,40);
  const use=S.load*10*(S.P2+A)/(15+A)*cl(S.P2/2,0,1);S.use=use;
  const at=M.rvAt(V,F),wp=F.weep?45*cl(S.P2/15,0,1.4):0;
  if(F.rvStuck)S.rv=false;else if(!S.rv&&S.P2>=at){S.rv=true;S.rvN++;S.rvT=S.t;ev("Relief valve open: steam roars out of the pipe on the roof.","b")}else if(S.rv&&S.P2<Math.max(at-3,at*.8)){S.rv=false}
  S.Wr=(S.rv?M.RV*(S.P2+A)/(25+A):0)+wp;
  const loss=S.P2>.05?16:0,net=((S.vout?W:0)+S.Wb-warm-use-S.Wr-loss)/3600;S.P2=cl(S.P2+net*h/M.STO,0,V.ps);
  /* water: the drip pocket ahead of the valve, and slugs in a cold main */
  const inp=S.vin?16:0,out2=F.drip?0:200;S.wt=cl(S.wt+(inp-(S.wt>.3?out2:0))*h/3600,0,M.POCK*1.3);if(S.bd>0&&S.vin)S.wt=Math.max(.3,S.wt-.12*h);
  lag("wet",S.wt>M.POCK&&S.W>20?1:0,3);
  const bang=S.wet>.6&&S.W>120?"in":S.wq>1.6&&inn>420?"out":"";if(S.ham>0)S.ham-=h;
  if(bang){S.hT=(S.hT||0)+h;if(S.hT>(bang==="in"?9:3)){S.hT=0;S.ham=.7;S.hamAt=bang;S.hamN++;if(bang==="in")S.lift=cl(S.lift+(S.hamN%2?.6:-.6),0,1);if(S.hamN===1||S.hamN%12===0)ev(bang==="in"?"Bang! A slug of water went through the reducing valve.":"Bang! Water lies in the cold main, and the steam throws it at the next elbow.","w")}}
  if(S.P2>M.BURST&&!S.dead){ev("boom","burst");S.dead=S.dead||"burst"}
 },
 T1:P=>BLM.tsat(P),
 /* one sentence on what the station is doing, and why */
 say(S,F,V){const M=this,f=x=>x.toFixed(1),o=[],run=S.vin&&S.vout;
  if(S.T2<205&&(S.warm>5||S.P2<1)){
   if(S.warm>5)return S.wq>1.6?"The main is still cold and steam comes in too fast: it turns to water quicker than the drips can take it away. Throttle back.":`The low pressure main warms up: ${Math.round(S.T2)}\u00b0F. The first steam all turns to water on the cold iron, and the drips carry it off.`;
   return "The station is shut and the low pressure main is cold. Warm it up through the bypass, slowly, before you open the reducing valve."}
  if(S.rv)return F.sense?"The pilot feels no outlet pressure, because its sensing pipe is plugged. It holds the main valve wide open, and only the relief valve keeps the pressure down.":F.rvLow?`The relief valve is set only a little above the working pressure, so every small rise opens it.`:V.byp>2?"The bypass lets in more steam than the building takes. Close it a little.":"The relief valve is open. More steam comes in than the building takes.";
  if(F.sense&&run)return "The pilot feels no outlet pressure, because its sensing pipe is plugged. The main valve goes wide open.";
  if(!run&&S.load<4&&S.Wb>20)return `The reducing valve is shut off and nobody uses steam, but the outlet climbs: ${f(S.P2)} psi. Steam gets ${V.byp>0?"in through the open bypass":"past the shut bypass valve"}.`;
  if(!run){if(V.byp>0||F.byp)return S.P2>V.set+3?`The reducing valve is shut off, and the bypass feeds the building by hand: ${f(S.P2)} psi. That is too much. Close it a little.`:S.P2<V.set-3&&S.load>0?`The reducing valve is shut off, and the bypass feeds the building by hand: ${f(S.P2)} psi. Open it a little more.`:S.load>0?"The reducing valve is shut off, and the bypass feeds the building by hand. Somebody has to stand here and watch the outlet gauge.":"The reducing valve is shut off and nobody uses steam.";return S.load>0?"The station is shut and the bypass too. The building gets no steam.":"The station is shut and nobody uses steam."}
  if(F.diaph||F.pilot)return S.load>0?`${F.diaph?"The big diaphragm is torn, so the pilot's steam can't push the main valve open.":"The pilot is plugged with dirt, so no steam reaches the big diaphragm."} The outlet gets almost nothing.`:"Nobody uses steam, so even a trickle keeps the pressure up.";
  if(S.wet>.5)return "The drip pocket is full. Water goes through the reducing valve with the steam: it bangs, the pressure jumps, and the seat wears out.";
  if(F.strain&&S.W>250)return `The plugged strainer costs ${Math.round(V.ps-S.P1)} psi at this flow. The reducing valve is wide open and still can't keep up.`;
  if((F.seat||F.byp)&&S.load<4)return `Nobody uses steam, and the main valve is ${S.lift>.01?"almost ":""}shut, but steam still gets past ${F.seat?"its worn seat":"the bypass valve"}. The outlet creeps up.`;
  if(M.tap(V,F)<7&&S.load>0)return "The sensing pipe is tapped too close to the valve. It reads the jet of steam, not the pipe, and the valve hunts: open, shut, open.";
  if(V.byp>0)return S.lift<.02?"The bypass alone feeds the building now. The reducing valve has closed by itself.":`The bypass carries part of the steam, so the reducing valve has closed down to ${Math.round(S.lift*100)}%.`;
  if(S.load<4)return `Nobody uses steam. The reducing valve is shut, and the outlet holds ${f(S.P2)} psi.`;
  if(S.lift>.93)return `The reducing valve is wide open and the outlet still sags: ${S.P1-S.P2<12?"there isn't enough pressure ahead of it.":"the building takes more than it can pass."}`;
  if(F.weep)return `The outlet is right, ${f(S.P2)} psi. The relief valve is far from its setting and still lets a little steam by.`;
  return `The outlet pressure pushes up on the pilot and its spring pushes down. They balance at ${f(S.P2)} psi with the main valve ${Math.round(S.lift*100)}% open.`}
};
/* ============ steam trap station ============
 app "coil": it drains a steam coil that heats 3,000 CFM of outdoor air to 70 degrees. A control valve throttles 15 psi steam, so the coil's pressure follows the weather.
 app "main": it drains the drip leg of 100 ft of 4 inch steam main at 100 psi.
 The trap itself is averaged here: what it passes over a minute, not each click. The drawing shows the clicks. */
STM.trap={
 V0:{oa:20,leg:28,lift:0,ret:0,mv:100},
 PS:15,PM:100,LAT:70,HC:24,EPS:.293,KAIR:3240,  // coil: 24 in. high; it warms the air 29% of the way to the steam
 IN:28,                                          // inches of hot water that weigh 1 psi
 KL:{coil:.12,main:.46},KC:.8,                   // lb of water per inch of leg, per inch of coil
 IRON:123,RUN:12,USE:5000,AREA:.0884,            // the main: Btu that warm it by 1 degree, lb/h of water it makes when hot, lb/h the building takes, square feet inside
 FZ:38,                                          // freezestat
 /* lb/h at 1 psi with the valve wide open, and how fast air gets out */
 TYPE:{ft:{coil:750,main:120,air:.02},ib:{coil:520,main:105,air:.0011},td:{coil:420,main:90,air:.0018}},
 HOLE:{coil:54.7,main:52.8},                     // live steam through a trap stuck open, lb/h (1/4 in. hole at 15 psi, 1/8 in. at 100)
 init(V,app="coil",type){const main=app==="main";return {t:0,app,type:type||(main?"ib":"ft"),vin:true,vout:true,tv:false,dv:false,bd:0,on:true,fan:true,fanF:1,trip:0,vp:.5,vi:.5,lat:70,top:70,low:70,P:main?this.PM:0,Pr:V.ret+V.lift*.433,back:0,air:main?0:.1,wt:0,h:0,fl:0,Tw:main?330:210,Tm:main?338:70,T1:main?330:208,T2:210,Wc:main?12:167,Wt:0,Ws:0,Wb:0,Wd:0,W:0,ice:0,ham:0,hamN:0,hurt:0,fzT:0,prT:0,held:false,jet:"none"}},
 leg:(S,F,V)=>F.short?(S.app==="coil"?2:10):V.leg,
 step(S,F,V,dt,ev=()=>{}){const n=Math.max(1,Math.ceil(dt/.25)),h=dt/n;for(let i=0;i<n&&!S.dead;i++)this.sub(S,F,V,h,ev)},
 sub(S,F,V,h,ev){const M=this,cl=BLM.cl,A=BLM.ATM,lag=(k,x,T)=>{S[k]+=(x-S[k])*Math.min(1,h/T)},coil=S.app==="coil",ty=M.TYPE[S.type],leg=M.leg(S,F,V),kl=M.KL[S.app];S.t+=h;S.legI=leg;
  /* water above the trap: first it fills the leg, then the coil or the main */
  const full=kl*leg;S.h=S.wt<=full?S.wt/kl:leg+(S.wt-full)/(coil?M.KC:6);S.fl=coil?cl((S.h-leg)/M.HC,0,1):0;S.wm=coil?0:Math.max(0,S.wt-full);
  let make=0;
  if(coil){
   const OA=S.fan?V.oa:62,K=M.KAIR*M.EPS*S.fanF;lag("fanF",S.fan&&S.on?1:.02,6);
   if(!S.on){S.vp=Math.max(0,S.vp-h/20);S.vi=S.vp}else if(!S.fan){S.vp=Math.min(1,S.vp+h/20);S.vi=.6}else{const e=M.LAT-S.lat;S.vi=cl(S.vi+e*.0008*h,0,1);S.vp=cl(S.vi+e*.012,0,1)}
   const Wv=330*S.vp*STM.choke(M.PS,S.P),need=OA+Wv*960/Math.max(K*(1-S.fl),1),a=S.air*A/(S.P+A),T1=OA+(need-OA)/Math.max(.03,1-a);
   let Pt;if(T1<211.5&&!F.vb){const at=cl(1-(need-OA)/(211.5-OA),0,1);if(at>S.air)lag("air",at,6);Pt=-.05}else Pt=cl(T1>=250?M.PS:BLM.psat(Math.max(T1,70)),S.on?-13.5:-8,M.PS);
   lag("P",Pt,S.P<-.2&&Pt<S.P?12:3);
   const Ts=BLM.tsat(S.P);S.Ts=Ts;S.ab=a;S.Wc=make=Math.max(0,Math.min(K*(1-S.fl)*(1-a)*(Ts-OA)/960,S.P>.5?1e4:Wv+2));S.W=Wv;
   /* what stands in the flooded tubes gives its heat to the air, and freezes when the air is cold enough */
   const mw=Math.max(.4,S.wt);S.Tw+=(make*(Ts-S.Tw)-K*S.fl*(S.Tw-OA))*h/3600/mw;S.Tw=Math.min(S.Tw,Ts);
   if(S.fl>.03&&S.Tw<32){S.ice+=K*S.fl*(32-OA)*h/3600/144/Math.max(.5,mw);S.Tw=32}else if(S.ice>0)S.ice=Math.max(0,S.ice-h/400);if(S.fl<=.03&&S.Tw<60)S.Tw=60;
   const hot=OA+M.EPS*(Ts-OA)*(1-a),wet=OA+M.EPS*(S.Tw-OA);S.top=S.vp<.01&&S.P<.1?OA+(hot-OA)*.3:hot;S.low=S.fl>.03?wet:S.top;lag("lat",S.top*(1-S.fl)+wet*S.fl,12);
   if(S.fan&&S.on&&S.low<M.FZ&&!F.fz){S.fzT+=h;if(S.fzT>25){S.fan=false;S.fzT=0;S.trip++;ev(`The freezestat tripped: the air behind the bottom of the coil was ${Math.round(S.low)}\u00b0F. The fan stops and the outdoor air damper closes.`,"b")}}else S.fzT=0;
   if(S.fl>.2&&S.Tw<150&&Wv>40&&S.on&&S.fan){S.hT=(S.hT||0)+h;if(S.hT>7){S.hT=0;S.ham=.8;S.hamN++;if(S.hamN===1||S.hamN===12||S.hamN%120===0)ev("The coil knocks. Steam bubbles collapse in the cold water that stands in its tubes.","w")}}
   if(S.ice>.12&&!S.dead){ev("boom","freeze");S.dead=S.dead||"freeze";return}
  }else{
   const mv=V.mv/100,cap=12000*Math.pow(mv,1.4),Ts=BLM.tsat(Math.max(0,S.P)),cold=cl((Ts-S.Tm)/40,0,1);S.Ts=Ts;
   let warm=cold*2600*cl(.12+S.P/8,0,1);if(S.P<.6)warm=Math.min(warm,cap*.98);const run=S.P>.5?M.RUN:0,use=M.USE*cl(S.P/100,0,1.2)*cl((S.P-3)/10,0,1),D=warm+run+use+S.Ws+(S.Wds||0),d=cap>0?D/cap:9;S.warm=warm;
   if(d<1){const x=.42*(1-Math.sqrt(1-d*d)),Pt=(M.PM+A)*(1-x)-A;S.P+=cl(Pt-S.P,-20*h,Math.min(4,(cap-D)/3600/.25)*h)}else S.P=Math.max(0,S.P-Math.min((D-cap)/3600/.25,12)*h);
   S.W=Math.min(cap,D);S.vel=S.W/3600*26.8*Math.pow(A/(S.P+A),.94)/M.AREA;S.Tm=Math.min(Math.max(Ts,S.Tm),S.Tm+warm*900*h/3600/M.IRON);if(cap<1&&S.P<1)S.Tm=Math.max(70,S.Tm-.03*h);
   S.Wc=make=warm+run;S.Tw+=(make*(Ts-S.Tw))*h/3600/Math.max(.6,S.wt);S.Tw=Math.min(S.Tw,Ts);if(make<1)S.Tw=Math.max(75,S.Tw-.04*h);
   /* water on the bottom of the main and steam rushing over it: it piles up into a slug */
   if(S.wm>1.5&&S.vel>30){S.hT=(S.hT||0)+h;if(S.hT>3.5){S.hT=0;S.ham=.8;S.hamN++;S.hurt+=cl(S.vel/80,.4,1)*cl(S.wm/6,.3,1);if(S.hamN===1||S.hamN===8||S.hamN%40===0)ev("Bang! Steam picks up the water on the bottom of the main and throws it at the elbow.","w");if(S.hurt>60&&!S.dead){ev("boom","hammer");S.dead=S.dead||"hammer";return}}}else S.hurt=Math.max(0,S.hurt-h/60);
  }
  if(S.ham>0)S.ham-=h;
  /* the return */
  const blow=S.Ws>5&&!S.tv&&S.vout?1.5:0;S.Pr=V.ret+(F.bp?9:0)+V.lift*.433+blow;S.back=S.tv?0:S.vout?S.Pr:1e3;
  const head=S.h/M.IN,push=S.P+head-S.back;S.push=push;S.head=head;
  /* the trap: how much water it can pass now */
  let can=!S.vin||push<=0||F.shut?0:ty[S.app]*Math.sqrt(push);if(F.strain)can*=.012;if(S.type==="td"&&S.P+head<4&&!F.open)can=0;if(F.vent&&S.type==="ft")can*=.9;
  const wat=S.wt>.02||make>1,mk=make*h/3600;let Wt=0;
  if(can>0){Wt=Math.min(can,(S.wt*3600/Math.max(h,.25))*.5+make);}
  /* no water left and the valve doesn't close: live steam */
  const stuck=F.open||F.prime&&S.type==="ib"&&!S.held,dry=S.wt<.12;let Ws=0;if(stuck&&S.vin&&!F.shut&&!F.strain&&dry&&S.back<900&&S.P>.2)Ws=M.HOLE[S.app]*(S.P+A)/((coil?M.PS:M.PM)+A)*Math.max(.25,STM.choke(S.P,Math.min(S.back,S.P)));
  S.Ws=Ws;
  /* a leaking check valve lets the return run backward */
  let Wb=0;const src=S.Pr-V.ret>0||V.ret>0||F.bp;if(F.check&&S.vout&&src){if(S.tv)Wb=140*Math.sqrt(Math.max(.2,S.Pr));else if(S.vin&&push<-.05&&!F.strain)Wb=110*Math.sqrt(-push)}S.Wb=Wb;
  /* drain valve and strainer blow-off, both into the open air */
  let Wd=0,Wds=0;if(S.dv){const c=2600*Math.sqrt(Math.max(.03,S.P+head));if(S.P+head>0)Wd=Math.min(c,S.wt*3600/Math.max(h,.25)*.6+make);if(S.wt<.1&&S.P>.2)Wds=420*(S.P+A)/(M.PM+A)}
  if(S.bd>0){S.bd=Math.max(0,S.bd-h);if(S.vin&&S.P+head>0){Wd+=Math.min((F.strain?20:700)*Math.sqrt(S.P+head),S.wt*3600/Math.max(h,.25)*.4)}}
  S.Wd=Wd;S.Wds=Wds;S.Wt=Wt;
  S.wt=Math.max(0,S.wt+mk+((S.tv?0:Wb)-Wt-Wd)*h/3600);const top=full+(coil?M.KC*M.HC:60);if(S.wt>top)S.wt=top;
  /* air leaves through the trap, if it gets there */
  if(coil&&S.air>0&&push>0&&S.vin&&!F.shut&&S.h<8){let r=ty.air;if(F.vent&&S.type==="ft")r=.00003;if(F.strain)r*=.02;if(S.P>.05)S.air=Math.max(0,S.air-r*h)}
  if(coil&&S.dv&&S.P>.05)S.air=Math.max(0,S.air-.03*h);
  /* what comes out of the test valve */
  const f1=Math.max(0,(Math.min(S.Tw,BLM.tsat(Math.max(0,S.P)))-212)/970);S.flash=f1;
  S.jet=!S.tv?"none":Ws>3?"live":S.Wm>4?(Math.min(S.Tw,S.T1)>205?"flash":"water"):Wb>3?"back":"none";
  S.cyc=S.type==="ft"?0:S.type==="td"?10:3600*.35/Math.max(2,make); // seconds from one discharge to the next
  /* thermometers strapped to the pipe ahead of the trap and behind it */
  S.Wm=(S.Wm||0)+(Wt-(S.Wm||0))*Math.min(1,h/6);const mov=S.Wm+Ws>3,hot=BLM.tsat(Math.max(0,S.P))-(coil?62*S.ab:0);if(mov)lag("T1",Ws>3?hot:Math.min(S.Tw,hot),20);else lag("T1",Math.min(82,S.T1),260);
  if(mov&&S.back<900)lag("T2",Math.min(S.T1,BLM.tsat(Math.max(0,S.back))),20);else lag("T2",F.bp&&S.vout&&F.check?225:Math.min(82,S.T2),260);
  /* an inverted bucket that lost its water: shut its outlet for a while, and condensate fills it again */
  if(!S.vin||!S.vout&&!S.tv)S.prT+=h;else{if(S.prT>120&&S.wt+(S.lq||0)>.3){if(F.prime&&S.type==="ib")S.held=true;S.rpT=S.t}if(S.prT>120&&S.rpT!==S.t)S.rpT=S.t;S.prT=0}
 },
 pc:P=>`${P<=-.05?"\u2212":""}${Math.abs(P).toFixed(1)} psi`,
 /* one or two sentences on what the station is doing, and why */
 say(S,F,V){const M=this,f=x=>x.toFixed(1),r=Math.round,pc=M.pc,up=`Water stands ${r(S.h)} in. above the trap${S.fl>.02?` and fills ${r(S.fl*100)}% of the coil`:S.wm>.5?", and it has reached the main":""}.`;
  if(S.app==="coil"){
   if(S.ice>.005)return "The water in the bottom tubes is freezing. Ice takes up more room than water, and the tubes will split.";
   if(!S.fan)return `The freezestat stopped the fan and shut the outdoor air damper. ${S.fl>.05?"Water still stands in the coil. Find out why before you press the red button.":"The coil has drained. Press the red button on it to start again."}`;
   if(!S.on){if(F.vb&&S.P<-1)return `The steam is off and what was in the coil has turned to water. That leaves a vacuum (${pc(S.P)}), and it holds the water up in the coil.`;if(F.check&&S.back>.3&&S.vin&&S.vout)return "The steam is off, and water from the return runs backward through the check valve, up into the coil.";return S.fl>.05?"The steam is off. The coil still holds water.":"The steam is off. The vacuum breaker has let air in, so the water could run out of the coil."}
   if(!S.vin)return "The trap's inlet valve is shut, so the water backs up toward the coil. "+up;if(!S.vout&&!S.tv)return "The outlet valve is shut, so the trap can't let the water go. "+up;
   if(S.dv&&S.Wd+S.Wds>5)return "The drain valve is open. Water leaves by itself, and live steam after it.";
   if(F.shut)return "The trap is stuck shut. "+up;if(F.strain)return "The strainer is plugged, and only a trickle gets to the trap. "+up;
   if(S.type==="td"&&S.P+S.head<4)return `A disc trap needs about 4 psi ahead of it to open. This coil runs at ${pc(S.P)}, so the disc stays down until enough water piles up on top of it. ${up}`;
   if(S.Ws>3)return `The trap never closes. It lets the water out, and ${r(S.Ws)} lb of live steam an hour behind it.`;
   if(S.air>.2&&S.P>.5&&S.ab>.12&&S.fl<.05)return F.vent&&S.type==="ft"?`There is ${f(S.P)} psi in the coil and it still doesn't get hot. Air fills about ${r(S.ab*100)}% of it, and the trap's air vent is plugged, so the air can't get out.`:`Steam pushes the air out of the coil through the trap.${S.type==="ib"?" This trap has only a small hole for air, so it takes a while.":""}`;
   if(S.fl>.03&&S.push<.35&&S.back>.05)return `The coil has stalled. Steam and water push with ${f(Math.max(0,S.P+S.head))} psi, the return pushes back with ${f(S.back)}. ${up}`;
   if(S.fl>.03&&S.P<-.5)return `The coil is in a vacuum (${pc(S.P)}), because the vacuum breaker doesn't open. The vacuum holds the water back. ${up}`;
   if(S.fl>.03)return "The water runs out of the coil again. "+up;
   return S.P<.4?`In this weather the coil needs so little steam that there is no pressure in it. Only the water in the pipe above the trap pushes: up to ${f(S.legI/M.IN)} psi from ${r(S.legI)} in.`:`The coil runs at ${f(S.P)} psi and makes ${r(S.Wc)} lb of water an hour. The trap lets it go and keeps the steam in.`}
  if(S.ham>0||S.wm>1.5&&S.vel>30)return `Steam races over ${f(S.wm)} lb of water in the main and throws it at the elbow.`;
  if(S.warm>25)return `The main warms up: ${r(S.Tm)}\u00b0F. The cold steel turns ${r(S.warm)} lb of steam an hour into water. ${S.dv?"It runs out of the open drain valve.":S.wm>.3?"That is more than the trap can pass, so water lies in the main.":"The leg catches it, and the trap lets it go."}`;
  if(V.mv<1)return S.Tm>200?"The main valve is shut. The main cools down.":"The main valve is shut and the main is cold.";
  if(!S.vin||!S.vout&&!S.tv)return `The ${S.vin?"outlet":"inlet"} valve is shut, so the leg fills up. `+up;
  if(F.shut)return "The trap is stuck shut. "+up;if(F.strain)return "The strainer is plugged, and only a trickle gets to the trap. "+up;
  if(S.Ws>3)return `${F.prime&&S.type==="ib"?"The water that seals the bucket is gone, so the bucket can't float and the valve hangs open":"The trap never closes"}. ${r(S.Ws)} lb of live steam an hour blow into the return.`;
  if(S.h>2)return "The trap catches up. "+up;
  return `The main turns about ${M.RUN} lb of steam an hour into water. It falls into the leg, and the trap ${S.type==="ft"?"lets it run out a little at a time":S.type==="td"?"spits it out every 10 seconds or so":"lets it out in bursts"}.`}
};
