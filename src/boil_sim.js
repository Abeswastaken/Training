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
BLM.fire0=()=>({st:"off",dmp:0,tT:0,waitT:0,spark:false,pilot:false,main:false,flame:false,uA:0,Tm:140});
BLM.uaGood=3.2;BLM.uaBad=.4;
BLM.fire=(S,F,dt,want,ev)=>{const off=()=>{S.spark=S.pilot=S.main=false;S.uA=0};
 if(!want){if(S.st!=="off"){S.st="off";off()}}
 else if(S.st==="off"){S.st="damper";S.tT=0}
 S.dmp=BLM.cl(S.dmp+(want||S.flame?dt:-dt)/12,0,1);
 if(S.st==="damper"&&S.dmp>=.99){S.st="pilot";S.tT=0;if(!S.said.lit1)ev("Vent damper open. Spark and pilot gas on.","",0)}
 if(S.st==="pilot"){S.tT+=dt;S.spark=true;if(S.tT>=3)S.pilot=true;S.uA=S.pilot?Math.min(F.flameRod?BLM.uaBad:BLM.uaGood,S.uA+dt*1.6):0;
  if(S.uA>=1&&S.tT>=5){S.st="main";S.spark=false;S.main=true;if(!S.said.lit1&&!S.flame){S.said.lit1=1;ev("Pilot flame proven. Main gas valve open, burners lit.","",0)}}
  else if(S.tT>=15){S.st="wait";S.waitT=300;off();ev("The pilot lit, but the control never proved it. After 15 s it shut the gas and waits 5 minutes before the next try.","w",0)}}
 else if(S.st==="wait"){S.waitT-=dt;if(S.waitT<=0){S.st="pilot";S.tT=0}}
 /* a gas valve stuck open keeps burning no matter what the controls say, once it has been lit */
 const was=S.flame;S.flame=S.main||(!!F.gasStuck&&was);S.runaway=S.flame&&!S.main;
 if(S.runaway&&!S.runT){S.runT=1;ev("The controls called for the burner to stop. The gas valve didn't close, and it keeps firing.","b",1)}if(!S.runaway)S.runT=0;
 return S.flame?1:0};
/* the iron: with water on it, it stays near the water. Dry, it heats until it cracks. Returns "crack" when it does */
BLM.iron=(S,q,wet,Tw,dt)=>{if(wet>=1||!q){S.Tm+=(Tw-S.Tm)*Math.min(1,dt/(wet>=1?20:240));return ""}S.Tm+=q*(1-wet)*dt/13;return S.Tm>=1000?"crack":""};

/* ---------------- hot water ---------------- */
BLM.hw={
 CB:250,VS:20,VT:4.4,RUPTURE:200,FT:40,UA:.0833,CR:1250,CITY:60,
 V0:{t1:68,t2:68,out:25,hi:180,diff:10,mr:220,rv:30,fill:12,pre:12,ht:18},
 /* where the pressure gauge and the pipe thermometer can go */
 SPOTS:[["tee","tank tee"],["suc","pump inlet"],["dis","pump outlet"],["top","top of the upstairs loop"],["air","tank's air valve"]],
 TEMPS:[["sup","boiler supply"],["ret","boiler return"],["r1","downstairs return"],["r2","upstairs return"]],
 ZN:["Downstairs","Upstairs"],
 ex:T=>Math.max(0,T-50)*.00027,
 /* baseboard, Btu/h for one foot: dT = average water minus room air */
 fin:(dT,gpm)=>dT<=0?0:160*Math.pow(dT/45,1.373)*BLM.cl(1+.057*Math.log2(Math.max(gpm,.1))/2,.7,1.08),
 set(F,V){return F.lowFill?5:V.fill},
 init(V){const z=T=>({T,call:false,zv:0,end:false,lever:false,air:0,gpm:0,tr:110,loop:112,q:0});
  const S=Object.assign({t:0,dead:null,z:[z(66.4),z(66)],Tb:142,Tr:110,L:1,n:0,vw:0,p:V.fill,relief:false,lost:0,steam:false,svc:true,pumpMode:"auto",side:"away",fillOpen:true,ff:false,purge:0,out:0,add:0,pumpOn:false,run:false,Q:0,H:0,tt:false,opOpen:false,mrTrip:false,lwTrip:false,dry:false,pt:"dis",ptT:0,th:"sup",thT:0,said:{},cond:0,cold:0,deficit:0,labels:true,Tsys:0},BLM.fire0());
  S.Tsys=this.tsys(S);S.last=S.Tsys;this.refill(S,{},V);S.p=this.pres(S,{},V);return S},
 tsys:S=>.5*S.Tb+.25*(S.z[0].loop+S.z[1].loop),
 /* the tank's air charge, and enough water for the cold fill pressure plus what the water has swollen since */
 refill(S,F,V){const pre=V.pre+BLM.ATM;S.n=pre*this.VT*(F.waterlog?.04:1);S.vw=Math.max(0,this.VT-S.n/(this.set(F,V)+BLM.ATM))+this.VS*this.ex(S.Tsys)},
 /* the tank loses its air (diaphragm torn) or gets a new one: the pressure is the same for the moment, what follows isn't */
 tank(S,F,V){const p=S.p;S.n=(V.pre+BLM.ATM)*this.VT*(F.waterlog?.04:1);S.vw=Math.max(0,this.VT-S.n/(p+BLM.ATM))},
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
  if(!S.lwTrip&&!F.lwcoFail&&S.L<.8){S.lwTrip=true;ev("Low water: the low water cutoff shut the burner off.","b",1)}
  S.limits=S.svc&&!S.mrTrip&&!S.lwTrip;const q=BLM.fire(S,F,dt,tt&&!S.opOpen&&S.limits,ev)*BLM.QB;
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
  if(F.leak)S.vw-=.02*dt*cl(p/6,.3,1);if(F.weep){S.vw-=.002*dt;S.lost+=.002*dt}
  const ok=S.fillOpen&&!F.fillFail,want=c.set(F,V);let add=0;if(ok){if(p<want-.02)add=.05*cl((want-p)/1.5,0,1);if(F.fillStuck)add+=.005;if(S.ff)add+=.12*Math.sqrt(Math.max(0,c.CITY-p)/48)}
  if(add>0&&S.Tm>600&&S.L<.6){ev("boom","flash");return}
  S.add=add;S.vw+=add*dt;if(add>.03&&S.Tb>150&&S.ff)S.cold+=dt;
  S.out=S.purge?.025*Math.sqrt(p)*(z[S.purge-1].zv>.5?1:0):0;S.vw-=S.out*dt;
  S.deficit=S.vw<0?-S.vw:0;S.L=1-cl((S.deficit-1)/8,0,1);
  /* steam forms when the water is hotter than its boiling point at this pressure */
  p=c.pres(S,F,V);const ps=BLM.psat(S.Tb);S.steam=S.Tb>212&&ps>p;if(S.steam)p=ps;if(S.deficit>0&&S.Tb>212){S.Tb=212;S.vw-=.004*dt;S.steam=true;p=0}
  if(S.steam&&!said.steam&&!S.deficit){said.steam=1;ev(`The water passed boiling (${Math.round(S.Tb)}\u00b0F). Steam is forming inside the boiler.`,"b",1)}if(!S.steam)said.steam=0;
  if(F.reliefStuck)S.relief=false;else if(!S.relief&&p>=V.rv){S.relief=true;if(!(S.t-said.rvT<120))ev(S.steam?`Relief valve lifts at ${V.rv} psi and blows steam.`:`Relief valve lifts at ${V.rv} psi. Water runs out of the discharge pipe.`,"b",1);said.rvT=S.t}else if(S.relief&&p<=V.rv-4)S.relief=false;
  if(S.relief){const v=S.steam?.012*dt:Math.min(.12*dt,Math.max(.002,S.vw-(c.VT-S.n/(V.rv-4+BLM.ATM))));S.vw-=v;S.lost+=v;if(S.steam){S.Tb=Math.min(S.Tb,BLM.tsat(V.rv));p=Math.min(p,V.rv)}else p=Math.min(V.rv,c.pres(S,F,V))}
  if(p>60&&!said.p60){said.p60=1;ev(`Pressure ${Math.round(p)} psi and climbing.${V.rv>60?` The relief valve is set at ${V.rv} psi.`:" Nothing is letting it out."}`,"b",1)}if(p<50)said.p60=0;
  S.p=p;if(p>=c.RUPTURE){ev("boom","pressure");return}
  /* air. The highest pipe has the least pressure: below zero there, air gets in through the vent */
  const top=S.top=c.at(S,V,"top"),u=z[1],d=z[0];
  if(top<0&&!S.purge){u.air=Math.min(1,u.air+dt/240);if(!said.top){said.top=1;ev(`The top of the system is at ${top.toFixed(1)} psi, below the air outside. Air is getting in up there.`,"w",0)}}if(top>.5)said.top=0;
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
  if(!S.svc)return "The service switch is off.";if(S.purge)return `Purging the ${this.ZN[S.purge-1].toLowerCase()} loop into the bucket. ${S.ff?`Watch the gauge: ${S.p.toFixed(0)} psi. The relief valve lifts at ${V.rv}.`:"Lift the fast-fill lever to push harder."}`;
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
