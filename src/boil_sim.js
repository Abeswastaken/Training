/* ============ Boilers: the machines, no drawing and no page in here ============
 BLM.hw    : a two-story house with a cast-iron hot water boiler, one circulator and two zones with zone valves
 BLM.steam : the same house on low pressure steam, two-pipe or one-pipe
 init(V) gives a state S; step(S,F,V,dt,ev) moves it dt seconds and reports events through ev(text, "b" bad | "w" warning | "" plain, 1 = a person standing there would notice it).
 The drawings are in boil_art.js (BLA). Used by the boiler trainers (boil.js) and the boiler lessons, tested by tests/testboil.js.
 Where the numbers come from (links in boil.js SRC):
 - baseboard output: Slant/Fin Fine/Line 30 table, Btu/h per foot against water temperature, 65°F air at the floor
 - circulator: Taco 007 range (0 to 23 gpm, 0 to 11 ft) with a parabola through it; pipe friction from the same Slant/Fin sheet (525 millinches a foot at 4 gpm)
 - pressure: 0.433 psi per foot of height; tank air by Boyle's law; water swells about 3.5% from 50 to 180°F
 - burner: Weil-McLain CGa series 3 (vent damper, spark-lit pilot, 15 s to prove it, 5 minutes between tries), Resideo S8610 (1.0 microamp to prove the pilot)
 - radiators: 240 Btu/h per square foot of EDR with steam at 215°F in a 70°F room; the thermostats' and pipes' time lags are this model's own */
const BLM={ATM:14.7};
BLM.cl=(v,a,b)=>Math.max(a,Math.min(b,v));
BLM.lerp=(a,b,f)=>a+(b-a)*f;
/* saturated steam table: temperature °F, absolute pressure psi */
BLM.SAT=[[32,.0886],[60,.2563],[80,.507],[100,.95],[120,1.695],[140,2.892],[160,4.745],[180,7.515],[200,11.53],[212,14.696],[220,17.19],[230,20.78],[240,24.97],[250,29.82],[260,35.42],[270,41.85],[280,49.18],[300,66.98],[320,89.6],[340,117.9],[360,152.9],[380,195.6],[400,247.1],[440,381.5]];
/* gauge pressure at which water of T °F boils (negative = under a vacuum) */
BLM.psat=T=>{const a=BLM.SAT;let i=1;while(i<a.length-1&&a[i][0]<T)i++;const [x,p]=a[i-1],[y,q]=a[i],f=(T-x)/(y-x);return Math.exp(Math.log(p)+(Math.log(q)-Math.log(p))*f)-BLM.ATM};
/* boiling temperature at a gauge pressure */
BLM.tsat=P=>{const a=BLM.SAT,z=Math.log(Math.max(.09,P+BLM.ATM));let i=1;while(i<a.length-1&&Math.log(a[i][1])<z)i++;const [x,p]=a[i-1],[y,q]=a[i];return x+(y-x)*(z-Math.log(p))/(Math.log(q)-Math.log(p))};

/* ---------------- the gas burner both boilers have ----------------
 a vent damper that has to open first, a pilot lit by a spark and proven by its own flame current, then the main burners.
 want: every control in the chain says yes. No lockout on natural gas: it rests 5 minutes and tries again. */
BLM.QB=22.8;                                    // Btu a second into the water: 100,000 Btu/h of gas at 82%
BLM.fire0=()=>({cock:true,st:"off",dmp:0,tT:0,waitT:0,spark:false,pilot:false,main:false,flame:false,uA:0,Tm:140});
BLM.uaGood=3.2;BLM.uaBad=.4;
BLM.fire=(S,F,dt,want,ev)=>{const off=()=>{S.spark=S.pilot=S.main=false;S.uA=0};
 if(!want){if(S.st!=="off"){S.st="off";off()}}
 else if(S.st==="off"){S.st="damper";S.tT=0}
 S.dmp=BLM.cl(S.dmp+(want||S.flame?dt:-dt)/12,0,1);
 if(S.st==="damper"&&S.dmp>=.99){S.st="pilot";S.tT=0;if(!S.said.lit1)ev("Vent damper open. Spark and pilot gas on.","",0)}
 if(S.st==="pilot"){S.tT+=dt;S.spark=true;if(S.tT>=3)S.pilot=S.cock;S.uA=S.pilot?Math.min(F.flameRod?BLM.uaBad:BLM.uaGood,S.uA+dt*1.6):0;if(S.pilot){S.uaL=S.uA;S.uaT=S.t}
  if(S.uA>=1&&S.tT>=5){S.st="main";S.spark=false;S.main=true;if(!S.said.lit1&&!S.flame){S.said.lit1=1;ev("Pilot flame proven. Main gas valve open, burners lit.","",0)}}
  else if(S.tT>=15){S.st="wait";S.waitT=300;off();ev(S.cock?"The pilot lit, but the control never proved it. After 15 s it shut the gas and waits 5 minutes before the next try.":"15 seconds of spark and no pilot: the gas is shut off. The control waits 5 minutes before the next try.","w",0)}}
 else if(S.st==="wait"){S.waitT-=dt;if(S.waitT<=0){S.st="pilot";S.tT=0}}
 /* a gas valve stuck open keeps burning no matter what the controls say, once it has been lit */
 const was=S.flame;S.flame=S.cock&&(S.main||(!!F.gasStuck&&was));S.runaway=S.flame&&!S.main;
 if(!S.cock&&S.main){S.st="pilot";S.tT=12;off()}
 if(S.runaway&&!S.runT){S.runT=1;ev("The controls called for the burner to stop. The gas valve didn't close, and it keeps firing.","b",1)}if(!S.runaway)S.runT=0;
 return S.flame?1:0};
/* the iron: with water on it, it stays near the water. Dry, it heats until it cracks. Returns "crack" when it does. With the burner off and no water on it, it takes hours to cool.
 Water on hot, dry iron: above 600°F it flashes and the boiler bursts, above 350°F the iron cracks. Both limits are this model's own */
BLM.wetHot=S=>S.Tm>600?"flash":S.Tm>350?"shock":"";
BLM.iron=(S,q,wet,Tw,dt)=>{if(wet>=1||!q){S.Tm+=(Tw-S.Tm)*Math.min(1,dt/(wet>=1?20:2400));return ""}S.Tm+=q*(1-wet)*dt/13;return S.Tm>=1000?"crack":""};

/* ---------------- hot water ---------------- */
BLM.hw={
 /* LW: how full the boiler still is when the pipe above it, where the low water probe sits, has run empty */
 LW:.97,CB:250,VS:20,VT:4.4,RUPTURE:200,FT:40,UA:.0833,CR:1250,CITY:60,
 V0:{t1:68,t2:68,out:25,hi:180,diff:10,mr:220,rv:30,fill:12,pre:12,ht:18},
 /* where the pressure gauge and the pipe thermometer can go */
 SPOTS:[["tee","tank tee"],["suc","pump inlet"],["dis","pump outlet"],["top","upstairs bleeder"],["air","tank's air valve"]],
 TEMPS:[["sup","boiler supply"],["ret","boiler return"],["r1","downstairs return"],["r2","upstairs return"]],
 ZN:["Downstairs","Upstairs"],
 ex:T=>Math.max(0,T-50)*.00027,
 /* baseboard, Btu/h for one foot: dT = average water minus room air */
 fin:(dT,gpm)=>dT<=0?0:160*Math.pow(dT/45,1.373)*BLM.cl(1+.057*Math.log2(Math.max(gpm,.1))/2,.7,1.08),
 /* what the fill valve and the tank are really set to. lowFill: somebody set both for 5 psi */
 set(F,V){return F.lowFill?5:V.fill},pre(F,V){return F.waterlog?0:F.lowFill?5:V.pre},
 init(V){const z=T=>({T,call:false,zv:0,end:false,lever:false,air:0,gpm:0,tr:110,loop:112,q:0,out:0});
  const S=Object.assign({t:0,dead:null,z:[z(66.4),z(66)],Tb:142,Tr:110,L:1,n:0,vw:0,p:V.fill,relief:false,lost:0,steam:false,svc:true,pumpMode:"auto",side:"away",fillOpen:true,ff:false,purge:0,out:0,add:0,pumpOn:false,run:false,Q:0,H:0,tt:false,opOpen:false,mrTrip:false,lwTrip:false,dry:false,pt:"dis",ptT:0,th:"sup",thT:0,said:{},cond:0,cold:0,deficit:0,labels:true,Tsys:0,bleed:0,lwTest:0,rvTest:0},BLM.fire0());
  S.Tsys=this.tsys(S);S.last=S.Tsys;this.refill(S,{},V);S.p=this.pres(S,{},V);return S},
 tsys:S=>.5*S.Tb+.25*(S.z[0].loop+S.z[1].loop),
 /* air in the tank as pressure times volume. Waterlogged: the diaphragm is torn and nearly all of it is gone */
 air(F,V){return ((F.lowFill?5:V.pre)+BLM.ATM)*this.VT*(F.waterlog?.04:1)},
 /* the tank's air charge, and enough water for the cold fill pressure plus what the water has swollen since */
 refill(S,F,V){S.n=this.air(F,V);S.vw=Math.max(0,this.VT-S.n/(this.set(F,V)+BLM.ATM))+this.VS*this.ex(S.Tsys)},
 /* the tank loses its air (diaphragm torn) or gets a new one: the pressure is the same for the moment, what follows isn't */
 tank(S,F,V){const p=S.p;S.n=this.air(F,V);S.vw=Math.max(0,this.VT-S.n/(p+BLM.ATM))},
 /* pressure at the tank connection from the air left in the tank */
 pres(S,F,V){if(S.vw<=0)/* the tank has no water left in it: the fill valve alone holds the pressure, a little lower the faster it has to feed */return S.fillOpen&&!F.fillFail?Math.max(0,Math.min(this.set(F,V),S.n/this.VT-BLM.ATM)+10*S.vw):S.vw>-.02?Math.max(0,S.n/this.VT-BLM.ATM)*(1+S.vw/.02):0;const g=this.VT-S.vw;return g<=.001?999:Math.max(0,S.n/g-BLM.ATM)},
 /* what the circulator pushes through the open zones: gpm in each, total, head in feet */
 flow(S){const run=S.run,c=S.z.map(z=>z.zv*(z.air>=.8?0:1-z.air)/.575),sc=c[0]+c[1];
  if(!run){const g=c.map((x,i)=>x>.3&&S.L>=1?.3*Math.sqrt(Math.max(0,S.Tb-S.z[i].loop)/40):0);return {q:g,Q:g[0]+g[1],H:0,hz:0}}
  if(sc<.02)return {q:[0,0],Q:0,H:11,hz:11};
  const Q=Math.sqrt(11/(.0208+.03+1/(sc*sc)));return {q:c.map(x=>Q*x/sc),Q,H:11-.0208*Q*Q,hz:Q*Q/(sc*sc)}},
 /* pressure at a spot, psi. The tank tee stays put; the pump lifts or lowers everything else against it */
 at(S,V,k){const f=S.fl||{Q:0,H:0,hz:0},q=.0065*f.Q*f.Q,H=f.H/2.31,hz=f.hz/2.31,away=S.side==="away",st=.433*V.ht;let p;
  if(k==="suc")p=away?S.p-.2*q:S.p+q-H;else if(k==="dis")p=away?S.p+H:S.p+q;else if(k==="top")p=(away?S.p+H-.5*hz:S.p-.5*hz)-st;else p=S.p;return p},
 temp(S,k){return k==="sup"?S.Tb:k==="r1"?S.z[0].tr:k==="r2"?S.z[1].tr:S.Tr},
 step(S,F,V,dt,ev=()=>{}){let r=dt;while(r>1e-9&&!S.dead){const h=Math.min(.5,r);this.sub(S,F,V,h,ev);r-=h}},
 sub(S,F,V,dt,ev){const cl=BLM.cl,said=S.said,z=S.z,c=this;S.t+=dt;
  /* thermostats, zone valves and their end switches */
  z.forEach((r,i)=>{const set=i?V.t2:V.t1,n=c.ZN[i];if(!r.call&&r.T<=set-.5){r.call=true;ev(`${n} thermostat calls for heat.`,"",1)}else if(r.call&&r.T>=set+.5){r.call=false;ev(`${n} is at ${r.T.toFixed(1)}\u00b0F. Its thermostat stops calling.`,"",1)}
   const pow=r.call&&S.svc,mot=pow&&!(i===1&&F.zvShut),open=mot||r.lever||S.purge===i+1||(i===0&&F.zvOpen);r.zv=cl(r.zv+(open?dt/15:-dt/6),0,1);r.end=mot&&r.zv>=.97&&!(i===1&&F.endSw)});
  const tt=S.svc&&z.some(r=>r.end);if(tt&&!S.tt)ev("Zone valve open. Its end switch starts the circulator and asks for the burner.","",0);S.tt=tt;
  /* temperature controls. A sensor well that is out of the water reads low */
  const sensed=S.L<.85?Math.min(S.Tb,120):S.Tb;
  if(F.aqStuck)S.opOpen=false;else if(!S.opOpen&&sensed>=V.hi){S.opOpen=true;if(S.main||S.st==="pilot")ev(`Aquastat opens at ${Math.round(S.Tb)}\u00b0F: burner off${S.run?", circulator keeps running":""}.`,"",0)}else if(S.opOpen&&sensed<=V.hi-V.diff){S.opOpen=false;if(tt)ev(`Aquastat closes at ${Math.round(S.Tb)}\u00b0F: burner back on.`,"",0)}
  if(!S.mrTrip&&!F.mrFail&&sensed>=V.mr){S.mrTrip=true;ev(`Manual-reset high limit tripped at ${Math.round(S.Tb)}\u00b0F. It stays off until somebody presses its button.`,"b",1)}
  if(!S.lwTrip&&!F.lwcoFail&&S.L<c.LW){S.lwTrip=true;ev("Low water: the low water cutoff shut the burner off.","b",1)}
  S.lwTest=Math.max(0,S.lwTest-dt);S.limits=S.svc&&!S.mrTrip&&!S.lwTrip&&!(S.lwTest>0&&!F.lwcoFail);const q=BLM.fire(S,F,dt,tt&&!S.opOpen&&S.limits,ev)*BLM.QB;
  /* circulator and flow */
  S.pumpOn=S.svc&&(S.pumpMode==="on"||S.pumpMode==="auto"&&tt);S.run=S.pumpOn&&!F.pumpFail&&S.L>.5;const f=S.fl=c.flow(S);S.Q=f.Q;S.H=f.H;
  let qe=0;z.forEach((r,i)=>{r.gpm=f.q[i];const mc=r.gpm*.1388;
   if(r.gpm>.05){let tr=r.tr;for(let k=0;k<6;k++){const h=c.FT*c.fin((S.Tb+tr)/2-r.T,r.gpm)/3600;tr=(tr+cl(S.Tb-h/mc,r.T,S.Tb))/2}r.tr+=(tr-r.tr)*Math.min(1,dt/45);r.loop+=((S.Tb+r.tr)/2-r.loop)*Math.min(1,dt/30);r.q=mc*(S.Tb-r.tr);qe+=r.q;r.out=c.FT*c.fin(r.loop-r.T,r.gpm)/3600}
   else{r.out=c.FT*c.fin(r.loop-r.T,.1)/3600*.8;r.loop-=r.out*dt/22;r.loop=Math.max(r.T,r.loop);r.tr+=(r.loop-r.tr)*Math.min(1,dt/60);r.q=0}
   r.T+=(r.out-c.UA*(r.T-V.out)+(i?1:-1)*.01*(z[0].T-z[1].T))/c.CR*dt});
  S.Tr=S.Q>.05?(z[0].gpm*z[0].tr+z[1].gpm*z[1].tr)/S.Q:S.Tr+(z[0].tr*.5+z[1].tr*.5-S.Tr)*Math.min(1,dt/120);
  /* the boiler: iron and water, less of it as the water drops */
  const wet=S.L>.4?1:S.L/.4;S.dry=S.L<.4;S.Tb+=(q*wet-qe-.003*(S.Tb-65))/(c.CB*(.3+.7*S.L))*dt;
  if(S.dry&&!said.dry){said.dry=1;ev("The water is below the hot surfaces and the burner is on: dry firing.","b",1)}if(!S.dry)said.dry=0;
  if(BLM.iron(S,q,wet,S.Tb,dt)){ev("boom","crack");return}
  /* water: swelling, leaks, the fill valve, the purge hose */
  S.Tsys=c.tsys(S);S.vw+=c.VS*(c.ex(S.Tsys)-c.ex(S.last));S.last=S.Tsys;let p=c.pres(S,F,V);
  if(F.leak)S.vw-=.012*dt*cl(p/6,.3,1);if(F.weep){S.vw-=2e-5*dt;S.lost+=2e-5*dt}/* about a drip a second */
  const ok=S.fillOpen&&!F.fillFail,want=c.set(F,V);let add=0;if(ok){if(p<want-.02)add=.05*cl((want-p)/1.5,0,1);if(F.fillStuck)add+=.002*Math.sqrt(Math.max(0,c.CITY-p)/48);if(S.ff)add+=.12*Math.sqrt(Math.max(0,c.CITY-p)/48)}
  if(add>0&&(S.dry||S.Tm>600&&S.L<.6)){const b=BLM.wetHot(S);if(b){ev("boom",b);return}}
  S.add=add;S.vw+=add*dt;if(add>.03&&S.Tb>150&&S.ff){S.cold+=dt;if(S.cold>20&&!said.cold){said.cold=1;ev("Cold city water is going into a hot boiler. Cast iron can crack from that: shut the burner off and let it cool first.","w",1)}}else if(S.Tb<130)S.cold=said.cold=0;
  S.out=S.purge?.025*Math.sqrt(p)*(z[S.purge-1].zv>.5?1:0):0;S.vw-=S.out*dt;
  S.rvTest=Math.max(0,S.rvTest-dt);if(S.rvTest>0&&!F.reliefStuck&&p>1){const v=.03*Math.sqrt(p/12)*dt;S.vw-=v;S.lost+=v}
  S.deficit=S.vw<0?-S.vw:0;S.L=1-cl((S.deficit-1)/8,0,1);
  /* steam forms when the water is hotter than its boiling point at this pressure */
  p=c.pres(S,F,V);const ps=BLM.psat(S.Tb);S.steam=S.Tb>212&&ps>p;if(S.steam)p=ps;
  /* short of water with a hole in the system: nothing holds a pressure, so it boils at 212 and the steam escapes. Without a hole the steam itself keeps the pressure up */
  if(S.deficit>0&&S.Tb>212&&(F.leak||S.purge)){S.Tb=212;S.vw-=.003*dt;S.steam=true;p=0}
  if(S.steam&&!said.steam&&!S.deficit){said.steam=1;ev(`The water passed boiling (${Math.round(S.Tb)}\u00b0F). Steam is forming inside the boiler.`,"b",1)}if(!S.steam)said.steam=0;
  if(F.reliefStuck)S.relief=false;else if(!S.relief&&p>=V.rv){S.relief=true;if(!(S.t-said.rvT<120))ev(S.steam?`Relief valve lifts at ${V.rv} psi and blows steam.`:`Relief valve lifts at ${V.rv} psi. Water runs out of the discharge pipe.`,"b",1);said.rvT=S.t}else if(S.relief&&p<=V.rv-4)S.relief=false;
  if(S.relief){const v=S.steam?.0031*dt/* what 100,000 Btu/h can boil away */:Math.min(.12*dt,Math.max(.002,S.vw-(c.VT-S.n/(V.rv-4+BLM.ATM))));S.vw-=v;S.lost+=v;if(S.steam){/* the steam takes its heat along, 930 Btu a pound */S.Tb=Math.min(S.Tb-v*7440/(c.CB*(.3+.7*S.L)),BLM.tsat(V.rv));p=Math.min(p,V.rv)}else p=Math.min(V.rv,c.pres(S,F,V))}
  if(p>60&&!said.p60){said.p60=1;ev(`Pressure ${Math.round(p)} psi and climbing.${V.rv>60?` The relief valve is set at ${V.rv} psi.`:" Nothing is letting it out."}`,"b",1)}if(p<50)said.p60=0;
  S.p=p;if(p>=c.RUPTURE){ev("boom","pressure");return}
  /* air. The highest pipe has the least pressure: below zero there, air gets in through the vent */
  const top=S.top=c.at(S,V,"top"),u=z[1],d=z[0];
  if(top<0&&!S.purge){u.air=Math.min(1,u.air+dt/240);if(!said.top){said.top=1;ev(`The top of the system is at \u2212${Math.abs(top).toFixed(1)} psi, below the air outside. Air is getting in up there.`,"w",0)}}if(top>.5)said.top=0;
  /* the bleeder at the top of the upstairs loop: air out while there is pressure up there, air in when there isn't */
  if(S.bleed>0){S.bleed=Math.max(0,S.bleed-dt);if(top<0){u.air=Math.min(1,u.air+dt/60);S.bled="in"}else if(u.air>0){u.air=Math.max(0,u.air-dt*Math.sqrt(top+.3)/70);S.bled="air";if(u.air<=0)S.bleed=Math.min(S.bleed,4)}else{S.bled="water";S.vw-=.0015*dt}}
  if(S.deficit>.3){u.air=1;d.air=Math.max(d.air,cl((S.deficit-.8)/2,0,1))}
  if(F.air&&S.run){u.air=Math.min(.85,u.air+dt/500);d.air=Math.min(.25,d.air+dt/1500)}
  /* a working separator catches what the water still carries along; a pocket that has stopped the flow has to be bled or purged */
  else if(S.run&&top>=0)z.forEach(r=>{if(r.air>0&&r.air<.8)r.air=Math.max(0,r.air-dt/900)});
  if(S.purge&&S.out>.06){const r=z[S.purge-1];if(r.air>0&&r.air-dt*S.out/3<=0)ev("No more bubbles in the bucket: that loop is full of water.","",1);r.air=Math.max(0,r.air-dt*S.out/3);r.loop+=(55-r.loop)*Math.min(1,dt*S.out/3);r.tr=r.loop}
  z.forEach((r,i)=>{const b=r.air>=.8&&r.gpm<.05&&S.run&&r.zv>.5;if(b&&!said["ab"+i]){said["ab"+i]=1;ev(`${c.ZN[i]} loop is air-bound: the pump runs and nothing moves through it.`,"w",0)}if(!b&&r.air<.5)said["ab"+i]=0});
  /* return water under 130 °F for long: the flue gas condenses on the iron */
  S.cond=S.flame&&S.Tr<130&&S.Q>.5?S.cond+dt:Math.max(0,S.cond-dt*2);if(S.cond>900&&!said.cond){said.cond=1;ev(`The return water has been under 130\u00b0F for 15 minutes. The flue gas is condensing on the iron and rusts it.`,"w",0)}if(S.cond<60)said.cond=0},
 /* one line: what is going on and why */
 say(S,F,V){const z=S.z,on=z.map((r,i)=>r.call?i:-1).filter(i=>i>=0),n=on.length===2?"Both floors call":on.length?`${this.ZN[on[0]]} calls`:"No call for heat",one=on.length===1,cap=x=>x[0].toUpperCase()+x.slice(1);
  if(S.purge)return `Purging the ${this.ZN[S.purge-1].toLowerCase()} loop into the bucket. ${S.ff?`Watch the gauge: ${S.p.toFixed(0)} psi. The relief valve lifts at ${V.rv}.`:"Lift the fast-fill lever to push harder."}`;if(!S.svc)return "The service switch is off.";
  if(S.ff)return `Fast fill is open: city water pushes in and the pressure climbs (${S.p.toFixed(0)} psi).`;
  if(S.runaway)return "The gas valve is stuck open. Nothing in the control chain can stop this burner.";if(S.lwTrip)return "The low water cutoff holds the burner off.";if(S.mrTrip)return "The manual-reset high limit holds the burner off until somebody resets it.";
  if(!on.length){const ov=F.zvOpen&&S.run;return S.run?`${n}, but the circulator runs.`:`${n}. The boiler rests${S.Tb>110?" and stays warm":""}.`}
  const wait=on.find(i=>z[i].zv<.97),open=on.filter(i=>z[i].end);
  if(!open.length)return z[on[0]].zv<.97?(z[on[0]].zv>0.01?`${n}. ${one?"The zone valve is":"The zone valves are"} opening.`:`${n}, but ${one?"its zone valve stays":"the zone valves stay"} shut.`):`${n} and the zone valve is open, but nothing starts.`;
  const w=S.run?`${S.Q.toFixed(1)} gallons a minute go around`:"the circulator isn't moving water";
  if(S.st==="damper")return `${n}. The vent damper opens before the burner may light.`;if(S.st==="pilot")return `${n}. The spark lights the pilot; the main burners wait until the control proves it.`;if(S.st==="wait")return `${n}. The pilot wasn't proven, so the gas is off. Next try in ${Math.ceil(S.waitT/60)} min.`;
  if(S.opOpen)return `${n}. The water is hot enough: the aquastat holds the burner off, ${w}.`;
  return `${n}. The burner is on and ${w}.`}
};

/* ---------------- low pressure steam ----------------
 The same house with one steam main in the basement, a radiator on each floor and one thermostat (downstairs).
 Everything starts full of air. Steam gets only as far as the air gets out: f = part of a pipe or radiator that holds steam, h = part of a radiator's iron that is hot.
 one-pipe: steam and water share the pipe, an air vent on each radiator and at the end of the main.
 two-pipe: a trap at the end of each radiator and of the main lets air and water into the dry return, and one vent there lets the air out.
 L is the height of the water in the boiler, 0 to 1. The gauge glass shows .25 to .85.
 Numbers: 240 Btu/h for a square foot of radiator at 215°F steam, 100 square feet on each floor; 7 lb of iron a square foot; the bare main loses five times the heat of an insulated one (HeatingHelp);
 30 inches of water for each psi to push condensate back into the boiler (BC plumbing textbook). Vent and trap speeds, delays and leak sizes are this model's own. */
BLM.steam={
 VB:16,UA:.0833,CR:1250,UAR:.046,HR:11165,HM:2400,KP:1.5,RUPTURE:45,B:50,BACK:120,
 NORM:.6,FEED:.5,LW1:.45,LW2:.38,HART:.33,CROWN:.25,FULL:.95,COCKS:[["top",.74],["middle",.54],["bottom",.41]],
 V0:{t1:68,out:25,cutin:.5,diff:1,hl:5,sv:15,v0:3,v1:3},
 AT:[.635,.947],                                // where along the main each radiator's pipe leaves it: downstairs, upstairs
 TEMPS:{two:[["r0i","downstairs trap, before it","TRAP DOWN, IN"],["r0o","downstairs trap, after it","TRAP DOWN, OUT"],["r1i","upstairs trap, before it","TRAP UP, IN"],["r1o","upstairs trap, after it","TRAP UP, OUT"],["me","end of the main","END OF MAIN"],["dr","dry return, at its vent","DRY RETURN"]],one:[["r0i","downstairs radiator, at its vent","RADIATOR DOWN"],["r1i","upstairs radiator, at its vent","RADIATOR UP"],["me","end of the main","END OF MAIN"],["dr","wet return","WET RETURN"]]},
 ZN:["Downstairs","Upstairs"],
 init(V){const S=Object.assign({t:0,dead:null,two:true,cnt:false,hart:true,svc:true,feedValve:true,z:[{T:66.6,q:0},{T:66.2,q:0}],r:[{f:0,h:.25,wat:0},{f:0,h:.2,wat:0}],Tw:195,P:0,fm:0,hm:.3,w:.6*this.VB,L:.6,ch:.6,fl:.6,out:0,dr:0,call:false,ptOpen:false,hlTrip:false,low1:false,lw2Trip:false,relief:false,feeding:false,flood:false,dry:false,boil:false,m:0,vent:0,blow:0,ham:0,hamAt:"",pool:0,endw:0,bd:0,bb:0,dn:0,sol:0,sludge:.15,surge:false,pF:0,gF:.6,th:"r1o",thT:0,tc:"",tcT:0,vm:0,rv:[0,0],said:{},labels:true,add:0,top:0,stk:0},BLM.fire0());S.Tm=195;S.sol=300*S.w;return S},
 tds(S){return S.sol/Math.max(1,S.w)},
 /* how fast air can leave a radiator (part of its volume a second) with a little pressure behind it */
 airR(S,F,V,i){if(S.two){if(i===1&&F.trapShut)return 1/30000;return 1/260*(F.mainVent?.1:1)*(i===1&&S.trapB?.03:i===0&&F.trapOpen?3:1)*(S.dr>.6?.12:1)}
  return F.radVent?1/30000:1/1500*[.5,1,2.4,4,7][Math.round(V["v"+i])-1]},
 airM(S,F){return S.two?(F.ftFail?1/900:1/70)*(F.mainVent?.1:1)*(S.dr>.6?.12:1):F.mainVent?1/900:1/60},
 /* thermometer */
 temp(S,F,k){const Ts=BLM.tsat(S.P),mix=(a,b,f)=>a+(b-a)*BLM.cl(f,0,1),end=i=>{const r=S.r[i],T=S.z[i].T;return S.two&&i===1&&F.trapShut?mix(T,96,r.h*3):mix(T,Ts-2,(r.h-.72)/.24)*(r.f>.97||r.h>.9?1:1)};
  if(k==="r0i"||k==="r1i")return end(+k[1]);
  if(k==="r0o"){const e=end(0);return S.trapB?e-1:mix(S.z[0].T,Math.max(S.z[0].T,e-48),(e-90)/80)}
  if(k==="r1o"){const e=end(1);return F.trapShut?S.z[1].T:mix(S.z[1].T,Math.max(S.z[1].T,e-48),(e-90)/80)}
  if(k==="me")return mix(75,Ts-1,(S.hm-.8)/.18);
  return S.two?S.trapB?Math.min(209,Ts-3):mix(72,150,Math.min(S.r[0].h,1)*1.1):mix(75,165,S.out*2.2)},
 step(S,F,V,dt,ev=()=>{}){let r=dt;while(r>1e-9&&!S.dead){const h=Math.min(.5,r);this.sub(S,F,V,h,ev);r-=h}},
 sub(S,F,V,dt,ev){const cl=BLM.cl,c=this,said=S.said,z=S.z,R=S.r,two=S.two;S.t+=dt;
  if(!S.call&&z[0].T<=V.t1-.5){S.call=true;ev("The thermostat calls for heat.","",1)}else if(S.call&&z[0].T>=V.t1+.5){S.call=false;ev(`Downstairs is at ${z[0].T.toFixed(1)}\u00b0F. The thermostat stops calling.`,"",1)}
  /* pressure controls: both sit on the pigtail */
  const ps=F.pigtail?S.pF:S.P,co=V.cutin+V.diff;if(!F.pigtail)S.pF=S.P;
  if(F.ptStuck)S.ptOpen=false;else if(!S.ptOpen&&ps>=co){S.ptOpen=true;ev(`Pressuretrol opens at ${ps.toFixed(1)} psi: burner off.`,"",0)}else if(S.ptOpen&&ps<=V.cutin){S.ptOpen=false;if(S.call)ev(`Pressuretrol closes at ${ps.toFixed(1)} psi: burner back on.`,"",0)}
  if(!S.hlTrip&&!F.hlFail&&ps>=V.hl){S.hlTrip=true;ev(`High limit tripped at ${ps.toFixed(1)} psi. It stays off until somebody presses its button.`,"b",1)}
  /* low water cutoffs. ch: the water in the float's own chamber, which a blowdown empties in two seconds. fl: where the float is. Mud under it holds it up (lwco1Fail). The low water cutoff lesson has two more: a stiff pivot that lets go only when the water rushes out (stiff1), and a plugged lower pipe, so the chamber no longer follows the boiler (plug1) */
  S.ch=S.bd>0?Math.max(.2,S.ch-.2*dt):S.ch+(S.L-S.ch)*Math.min(1,dt/(F.plug1?9000:1.5));S.fl=F.lwco1Fail?Math.max(.6,S.ch):F.stiff1&&!(S.bd>0)?Math.max(S.fl,S.ch):S.ch;
  const low=S.fl<c.LW1;if(low&&!S.low1&&!(S.bd>0))ev("Low water: the float dropped and shut the burner off.","b",1);S.low1=low;
  if(S.bd>0){S.bd=Math.max(0,S.bd-dt);if(!F.plug1)S.w-=.05*dt}
  if(!S.lw2Trip&&!F.lwco2Fail&&S.L<c.LW2){S.lw2Trip=true;ev("Second low water cutoff tripped. It needs a person to reset it.","b",1)}
  S.limits=S.svc&&!S.hlTrip&&!S.lw2Trip&&!S.low1;const q=BLM.fire(S,F,dt,S.call&&!S.ptOpen&&S.limits,ev)*BLM.QB;
  /* the boiler: heat the water, then make steam */
  const wet=S.L>c.CROWN?1:Math.max(0,S.L/c.CROWN);S.dry=S.L<c.CROWN;if(S.dry&&S.flame&&!said.dry){said.dry=1;ev("The water is below the hot surfaces and the burner is on: dry firing.","b",1)}if(!S.dry)said.dry=0;
  const Ts=BLM.tsat(S.P),C=S.w*8.33+150,loss=.004*(S.Tw-65);let m=0;
  if(S.Tw<Ts-.2){S.Tw=Math.min(Ts,S.Tw+(q*wet-loss)/C*dt)}else{m=Math.max(0,q*wet-loss)/970;S.Tw=q?Ts:Math.min(Ts,Math.max(65,S.Tw-loss/C*dt))}
  if(m>0&&!said.boil){said.boil=1;ev("The water boils. Steam pushes the air down the main.","",0)}if(!S.call&&!m)said.boil=0;S.boil=m>0;S.m=m;
  if(BLM.iron(S,q,wet,S.Tw,dt)){ev("boom","crack");return}
  /* steam: what the pipes and radiators take now, then how far the fronts move */
  const g=cl(Math.sqrt((S.P+.04)/.1),.6,4),dT=Ts-68,wetS=S.surge||S.flood?.7:1;
  const nM=(.0029*(F.bare?5:1)*dT*S.fm+c.HM*Math.max(0,S.fm-S.hm)/30)/970,nR=R.map((r,i)=>(c.UAR*Math.min(r.h,r.f)*(Ts-z[i].T)+c.HR*Math.max(0,r.f-r.h)/40)/970),leak=S.trapB?.0032:0;
  const need=nM+nR[0]+nR[1]+leak,av=m+S.P/c.KP/8,k=need>0?Math.min(1,av/need):1;
  const push=m>0||S.P>.02?(S.P>.005?1:cl(av/Math.max(need,1e-6),0,1)):0;S.vent=S.vm=0;S.rv[0]=S.rv[1]=0;
  if(push>0){const a=c.airM(S,F)*g*push;if(S.fm<1){const d=Math.min(a*dt,1-S.fm);S.fm+=d;S.vent=S.vm=d>1e-6?1:0;if(S.fm>=1&&!said.main){said.main=1;ev(two?"Steam reached the end of the main. The trap there closed on it.":"Steam reached the main vent. The vent closed.","",0)}}
   R.forEach((r,i)=>{if(S.fm>c.AT[i]&&r.f<1){const d=Math.min(c.airR(S,F,V,i)*g*push*dt,(S.two&&i===1&&F.trapShut?.35:1)-r.f);if(d>0){r.f+=d;S.vent=S.rv[i]=1}}})}
  if(k<.98&&S.P<=.005||!push){const b=1-k;S.fm=Math.max(0,S.fm-(push?b*.4:1)*dt/240);R.forEach(r=>r.f=Math.max(0,r.f-(push?b*.4:1)*dt/150));if(!push)said.main=0}
  S.hm+=(k*nM*970-.0029*(F.bare?5:1)*145*S.hm)/c.HM*dt;S.hm=cl(S.hm,0,1);
  R.forEach((r,i)=>{const out=c.UAR*r.h*Math.max(0,215-z[i].T)*(wetS<1?.85:1);r.h=cl(r.h+(k*nR[i]*970*wetS-out)/c.HR*dt,0,1);z[i].q=out;
   z[i].T+=(out-c.UA*(z[i].T-V.out)+(i?1:-1)*.01*(z[0].T-z[1].T))/c.CR*dt});
  const cond=k*need;S.P=Math.max(0,S.P+(m-cond)*c.KP*dt);
  /* a trap that can't close: once its radiator is full, steam runs into the dry return and holds the other traps shut */
  const tb=two&&!!F.trapOpen&&R[0].f>.95&&S.P+m>0;if(tb&&!S.trapB&&!said.tb){said.tb=1;ev("Steam blows through the downstairs trap into the dry return.","w",0)}S.trapB=tb;
  /* safety valve */
  if(!S.relief&&S.P>=V.sv&&!F.svStuck){S.relief=true;ev(`Safety valve pops at ${V.sv} psi and roars steam.`,"b",1)}else if(S.relief&&S.P<=V.sv-2)S.relief=false;
  if(S.relief){const d=Math.min(S.P-V.sv+2,.5*dt);S.P-=d;S.w-=d/c.KP/8.33}
  if(S.P>20&&!said.p20){said.p20=1;ev(`Pressure ${Math.round(S.P)} psi. A low pressure boiler is built for 15.`,"b",1)}if(S.P<16)said.p20=0;
  if(S.P>=c.RUPTURE){ev("boom","pressure");return}
  /* water: out as steam, back as condensate */
  const back=S.out/c.BACK;S.w-=(m*dt)/8.33;S.out+=cond*dt/8.33-back*dt;S.back=back;if(!F.returnLeak)S.w+=back*dt;
  if(F.returnLeak){const to=S.hart?c.HART:0;S.drain=S.w/c.VB>to;if(S.drain){S.w-=.008*dt;S.sol-=.008*dt*c.tds(S)}}else S.drain=false;
  /* two-pipe: the return has only its own height to push against the boiler's pressure, 30 inches for each psi */
  S.stk=two?30*S.P:30*(.05+Math.min(.15,m*6.5));const want=two&&S.stk>c.B?Math.min(4,(S.stk-c.B)/9):0;if(Math.abs(want-S.dr)>.001){const d=cl(want-S.dr,-.05*dt,.05*dt);S.dr+=d;S.w-=d}
  if(S.dr>.6&&!said.dr){said.dr=1;ev(S.stk>70?`${S.P.toFixed(1)} psi holds the water back. It can't get into the boiler any more and floods the dry return.`:`${S.P.toFixed(1)} psi holds the water back: it stands ${Math.round(S.stk)} inches up and floods the dry return.`,"w",1)}if(S.dr<.1)said.dr=0;
  /* feeder: the same float asks for water */
  let add=0;if(S.feedValve&&!F.feedFail&&(S.fl<c.FEED||S.feedOn&&S.fl<c.FEED+.03))add+=.04;S.feedOn=add>0;if(S.feedValve&&F.feedStuck&&S.L<1.04)add+=.005;if(S.hand>0){S.hand=Math.max(0,S.hand-dt);add+=.06}
  if(add>0&&S.dry){const b=BLM.wetHot(S);if(b){ev("boom",b);return}}
  if(add>0&&!S.feeding&&!(S.t-said.feedT<90)){said.feedT=S.t;ev("The feeder adds water.","",1)}S.feeding=add>0;S.add=add;S.w+=add*dt;S.sol+=add*dt*150;if(add>0&&S.Tw>120)S.Tw-=add*dt*8.33*(S.Tw-55)/C;
  /* dn: the bottom valve just cracked open for the slow drain test, gallons a second. Nobody fills it up again */
  if(S.dn>0){const d=Math.min(S.w,S.dn*dt);S.sol-=d*c.tds(S);S.w-=d}
  /* dirt: steam leaves it behind, every gallon of make-up brings more */
  if(S.bb>0){const d=Math.min(Math.max(0,S.w-.5),.15*dt);S.sol-=d*c.tds(S);S.w-=d;S.topup=(S.topup||0)+d;S.bb=Math.max(0,S.bb-dt);if(!S.bb){S.sludge*=.3;ev("Blowdown done. Fresh water goes back in up to the water line.","",1);S.hand=S.topup/.06;S.topup=0}}
  S.w=Math.max(0,S.w);S.sol=Math.max(0,S.sol);const tds=c.tds(S),sg=S.boil&&tds>(S.surge?900:1000);if(sg&&!S.surge)ev("The water line jumps in the glass. Dirty water foams and throws wet steam into the main.","w",0);S.surge=sg;
  S.L=cl(S.w/c.VB,0,1.05);const fl=S.L>c.FULL;if(fl&&!S.flood)ev("The boiler is overfull. Water gets into the steam main.","b",1);S.flood=fl||S.flood&&S.L>.88;if(!F.glassShut)S.gF=S.L;
  /* water hammer: water lying where steam wants to go */
  S.pool=F.sag?S.flame?S.pool:Math.min(.25,S.pool+dt/2400):0;S.endw=two&&F.ftFail?cl(S.endw+(m>0?nM*k/8.33*dt*1.5+.00012*dt:-.0006*dt),0,.6):0;
  const bang=(at,secs,why)=>{S.ham=secs;S.hamAt=at;if(!(S.t-said["h"+at]<240)){said["h"+at]=S.t;ev(why[0],"w",1);if(why[1])ev(why[1],"w",0)}};
  S.ham=Math.max(0,S.ham-dt);
  if(F.sag&&S.pool>.05&&S.fm>.74&&S.vent&&push){S.pool=0;bang("sag",45,["Bang! Bang! The main hammers as the steam comes through.","Water was lying in the sag. The steam picks it up and throws it down the pipe."])}
  if(S.endw>.12&&S.fm>.6&&push&&S.ham<=0&&S.t-(said.endT||-99)>70){said.endT=S.t;bang("end",14,["Banging at the far end of the main.","The trap there doesn't open, so the water has nowhere to go."])}
  if(S.trapB&&S.ham<=0&&S.t-(said.retT||-99)>80){said.retT=S.t;bang("ret",10,["Banging in the return pipe.","Steam in the return meets cooler water and collapses."])}
  const wetM=S.flood||S.surge&&S.fm>.3;if((wetM||S.dr>.6)&&push&&S.ham<=0&&S.t-(said.flT||-99)>(S.flood||!S.surge?50:110)){said.flT=S.t;bang(wetM?"main":"ret",12,[wetM?"The main hammers.":"The flooded return hammers.",S.surge&&!S.flood?"The foaming water throws water up into it.":""])}
  if(F.trapShut&&two)R[1].wat=cl(R[1].wat+(k*nR[1]>0?dt/500:-dt/4000),0,.6);else R[1].wat=Math.max(0,R[1].wat-dt/60);
  if(S.tcT>0)S.tcT=Math.max(0,S.tcT-dt)},
 /* one line: what is going on and why */
 say(S,F,V){const n=S.call?"The thermostat calls":"No call for heat",R=S.r;if(!S.svc)return "The service switch is off.";if(S.runaway)return "The gas valve is stuck open. Nothing in the control chain can stop this burner.";
  if(S.lw2Trip)return "The second low water cutoff holds the burner off until somebody resets it.";if(S.low1)return S.bd>0?"Blowdown: the float dropped and shut the burner off.":"The float low water cutoff holds the burner off.";if(S.hlTrip)return "The high limit holds the burner off until somebody resets it.";
  if(!S.call)return `${n}. The radiators ${R[0].h+R[1].h>.5?"give off what they stored":"rest"}.`;
  if(S.st==="damper")return `${n}. The vent damper opens before the burner may light.`;if(S.st==="pilot")return `${n}. The spark lights the pilot; the main burners wait until the control proves it.`;if(S.st==="wait")return `${n}. The pilot wasn't proven, so the gas is off. Next try in ${Math.ceil(S.waitT/60)} min.`;
  if(S.ptOpen)return `The system is up to pressure: the pressuretrol rests the burner until ${V.cutin} psi.`;
  if(!S.boil)return `${n}. The burner heats the water up to boiling.`;if(S.flood)return "The boiler is overfull. Steam throws water up into the main.";
  if(S.dr>.6)return `${S.P.toFixed(1)} psi holds the water ${S.stk>99?"far":Math.round(S.stk)+" inches"} up. The dry return is flooded, and the air can't get out.`;if(S.trapB)return "Steam blows through the downstairs trap into the return. The air upstairs can't get out against it.";
  if(S.surge)return "The dirty water foams. The line jumps in the glass, and wet steam goes up into the main.";if(S.two&&F.ftFail&&S.fm<.98)return `The trap at the end of the main doesn't open. The last of the air creeps out: steam is ${Math.round(S.fm*100)}% down the main.`;if(F.mainVent&&S.fm<.98)return `The big vent is stuck shut, so the air has no quick way out. Steam is ${Math.round(S.fm*100)}% down the main.`;
  if(S.fm>=.98&&!S.two&&F.radVent)return "The main is full of steam. The radiators' vents are plugged, so the air stays inside them.";if(S.fm>=.98&&S.two&&F.trapShut&&R[0].f>.9)return "The upstairs trap doesn't open. Air and water stay in that radiator.";
  if(S.fm<.98)return `Steam pushes the air down the main: ${Math.round(S.fm*100)}% there.`;
  if(R[0].f<.98||R[1].f<.98)return `The main is hot. The radiators fill as their air leaves: ${Math.round(R[0].h*100)}% hot downstairs, ${Math.round(R[1].h*100)}% upstairs.`;return "Everything is full of steam. The pressure starts to build."}
};
