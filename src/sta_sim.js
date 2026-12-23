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
