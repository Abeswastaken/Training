/* ============ Air side of a house: blower, ducts, rooms and coil. No drawing and no page in here ============
 One 3-ton system: gas furnace with an add-on coil in a hall closet, ducts in the attic, four rooms, one return grille in the hall ceiling.
 init(V) gives a state S; step(S,F,V,dt,ev) moves it dt seconds and reports events through ev(text, "b" bad | "w" warning | "" plain).
 Used by the Airflow trainer (air.js) and by the airflow lessons (lesson/air_run.js), drawn by air_art.js, tested by tests/testair.js.
 Where the numbers come from (links in air.js SRC):
 - blower: the maker's table for the Goodman GKS90703BX, CFM at 0.1 to 0.8 in. w.c. on four speeds, no filter counted. Past 0.8 in. this model lets each speed fall off to its own end point
 - 70,000 Btu/h in, 64,400 Btu/h out, temperature rise 35 to 65 degrees F (same sheet: 64,400 / (1.08 x CFM) gives the printed rises)
 - filter, coil and duct pressure drops: measureQuick's ranges, taken at 1,200 CFM; every drop follows the square of the airflow (fan law 2)
 - house leakage and doors: flow = C x P^0.65 through the walls, C from a blower door number (CFM50); a transfer grille with 1 square inch for each CFM keeps a closed bedroom under 3 Pa, a door undercut passes about 2 CFM per square inch at 3 Pa
 - moist air: ASHRAE saturation pressure, sea level
 Typical values picked for this model: watts, attic temperature, room loads, how fast ice grows and melts. */
const AFM={};
AFM.cl=(v,a,b)=>Math.max(a,Math.min(b,v));
AFM.PA=249.1; /* pascals in one inch of water */

/* ---------------- moist air (sea level) ---------------- */
AFM.air={P:14.696,
 pws(T){const R=T+459.67;if(T<32)return Math.exp(-1.0214165e4/R-4.8932428-5.3765794e-3*R+1.9202377e-7*R*R+3.5575832e-10*R**3-9.0344688e-14*R**4+4.1635019*Math.log(R));
  return Math.exp(-1.0440397e4/R-11.29465-2.7022355e-2*R+1.289036e-5*R*R-2.4780681e-9*R**3+6.5459673*Math.log(R))},
 Ws(T){const p=this.pws(T);return .621945*p/(this.P-p)},
 W(T,rh){const p=rh*this.pws(T);return .621945*p/(this.P-p)},
 rh(T,W){return W*this.P/(.621945+W)/this.pws(T)},
 h(T,W){return .24*T+W*(1061+.444*T)},
 dew(W){let a=-40,b=130;for(let i=0;i<34;i++){const m=(a+b)/2;if(this.Ws(m)>W)b=m;else a=m}return (a+b)/2},
 wb(T,W){let a=-20,b=T;for(let i=0;i<34;i++){const m=(a+b)/2,w=((1093-.556*m)*this.Ws(m)-.24*(T-m))/(1093+.444*T-m);if(w>W)b=m;else a=m}return (a+b)/2},
 gr:W=>W*7000};

/* ---------------- blower ---------------- */
AFM.T={sp:[.1,.2,.3,.4,.5,.6,.7,.8],hi:[1449,1409,1326,1273,1201,1194,1136,1018],med:[1192,1172,1141,1094,1046,973,904,793],ml:[981,962,943,917,888,830,764,665],lo:[750,730,714,692,657,620,570,502]};
AFM.END={hi:1.25,med:1.18,ml:1.14,lo:1.1};
AFM.SPD=[["lo","low"],["ml","medium-low"],["med","medium"],["hi","high"]];
AFM.RATED=.5;AFM.TONS=3;AFM.IN=70000;AFM.OUT=64400;AFM.RISE=[35,65];
/* CFM from the table for one speed at s in. w.c. */
AFM.tab=(k,s)=>{const t=AFM.T[k],sp=AFM.T.sp,n=sp.length;if(s<=sp[0])return t[0]+(sp[0]-s)*(t[0]-t[1])/.1;if(s<sp[n-1]){const i=Math.min(n-2,Math.floor((s-.1)/.1+1e-9)),f=(s-sp[i])/.1;return t[i]+(t[i+1]-t[i])*f}
 const e=AFM.END[k],x=(s-.8)/(e-.8);if(x>=1)return 0;const a=(t[n-2]-t[n-1])/.1*(e-.8)/t[n-1];return t[n-1]*(1-a*x-(1-a)*x*x)};
/* the same wheel in another state: c = share of the air, p = share of the pressure it can still make */
AFM.fan=(k,s,c=1,p=1)=>c*AFM.tab(k,s/p);
/* what is wrong with this blower: [c, p] */
AFM.wheel=F=>{let c=1,p=1;if(F.wheelDirty){c*=.76;p*=.66}if(F.capWeak){c*=.82;p*=.67}return [c,p]};
AFM.ECMAX=1.15; /* a constant-airflow motor can turn this wheel this much faster than the high speed tap */
/* watts at q CFM and s in. w.c. (typical; fits Lennox tables for a 3-ton blower with each motor) */
AFM.watts=(ecm,q,s,F={})=>q<5?0:ecm?25+q*(.155*q/1260+.235*s)*(F.wheelDirty?1.25:1):q*(.24+.068*q/1000)*(F.capWeak?1.15:1);

/* ---------------- ducts ---------------- */
AFM.Q0=1200;
/* name, design CFM, share of the walls, share of the sun, people and appliances Btu/h, length of its branch in ft */
AFM.ROOM=[["Living room",420,.32,.34,900,12],["Kitchen",260,.2,.18,1100,10],["Bedroom 1",280,.24,.26,300,22],["Bedroom 2",240,.24,.22,300,38]];
/* pressure drop of a clean 16x25x1 filter at 1,200 CFM */
AFM.merv=m=>{const t=[[4,.05],[8,.1],[11,.15],[13,.22],[16,.3]];for(let i=1;i<t.length;i++)if(m<=t[i][0]){const [a,x]=t[i-1],[b,y]=t[i];return x+(y-x)*(m-a)/(b-a)}return .3};
/* loss coefficient of a round damper by its blade angle from wide open */
AFM.damp=a=>{const t=[[0,.2],[10,.52],[20,1.5],[30,4.5],[40,11],[50,29],[60,108],[75,600],[90,4000]];for(let i=1;i<t.length;i++)if(a<=t[i][0]){const [p,x]=t[i-1],[q,y]=t[i];return Math.exp(Math.log(x)+(Math.log(y)-Math.log(x))*(a-p)/(q-p))}return 4000};
/* branch: pressure it takes at its design CFM with the damper open, and the velocity pressure at the damper */
AFM.BR=[[.0236,.037],[.03,.035],[.0472,.04],[.079,.03]];
AFM.SET=[21,21,16,0]; /* where the balancer left the dampers: degrees closed */
AFM.V0={set:75,out:95,dew:65,tap:4,htap:3,cpt:400,merv:8,ret:18,d0:21,d1:21,d2:16,d3:0,lat:18};
/* return duct for the airflow: friction goes with the fifth power of the diameter */
AFM.kDuct=D=>.055*Math.pow(18/D,5);

AFM.house={
 init(V){const W=AFM.air.W(V.set+1,.5);return {t:0,mode:"cool",fan:"auto",motor:"psc",deep:false,door:[1,1],call:false,comp:false,fire:false,blow:false,lim:false,delay:0,onT:0,offT:0,heatT:0,runT:0,limT:0,limN:0,
  T:AFM.ROOM.map(()=>V.set+1),W,ice:0,q:0,s:0,P:[0,0,0,0],fl:[0,0,0,0],qg:0,lkS:0,lkR:0,dz:[0,0],ph:0,n:0,Tret:V.set+1,Wret:W,Tsup:V.set+1,Wsup:W,Treg:AFM.ROOM.map(()=>V.set+1),Te:null,Thx:V.set+1,wet:false,sens:0,lat:0,watts:0,
  red:"open",blue:"open",hand:"red",tool:"mano",hood:"",pa:"",pb:"",hp:"pa",said:{}}},
 attic:V=>V.out>=70?V.out+25:V.out+5,
 wOut:V=>AFM.air.Ws(Math.min(V.dew,V.out)),
 /* which speed the blower gets in this state; "" = the constant-airflow motor, which gets a CFM target instead */
 speed(S,F,V){if(S.motor==="ecm")return "";const i=F.wrongTap?1:S.mode==="cool"&&(S.comp||S.offT>0)?V.tap:S.mode==="heat"&&(S.fire||S.lim||S.offT>0)?V.htap:1;return AFM.SPD[AFM.cl(Math.round(i),1,4)-1][0]},
 target(S,F,V){return S.mode==="cool"&&(S.comp||S.offT>0)?F.ecmSet?800:V.cpt*AFM.TONS:S.mode==="heat"&&(S.fire||S.lim||S.offT>0)?1100:600},
 /* every resistance in the loop, in. w.c. per CFM squared */
 K(S,F,V){const n=AFM.Q0*AFM.Q0,m=F.hiMerv?16:V.merv;
  const kg=.03/n+(F.grille2?.4/n:0),gR=Math.sqrt(n/.06)*(F.returnLeak?.25:.018); /* grille, and a leak in the return duct */
  const br=AFM.ROOM.map((r,i)=>{const q2=r[1]*r[1],[a,vp]=AFM.BR[i],ang=V["d"+i]||0;let k=(a+vp*(AFM.damp(ang)-.2))/q2;if(i>1&&F.closedRegs)k+=.9/q2;if(i===3&&F.crushed)k+=.6/q2;if(i===2&&F.disc)k=.018/q2;return k});
  return {grille:kg,gR,rduct:(F.smallRet?.29:AFM.kDuct(V.ret))/n,filt:AFM.merv(m)*(S.deep&&!F.hiMerv?.45:1)*(F.filterDirty?5:1)/n,coil:.17/n*(S.wet?1.2:1)*(F.coilDirty?3:1)/Math.pow(1-.9*AFM.cl(S.ice,0,1),2),trunk:.03/n,br,gS:Math.sqrt(n/.075)*(F.supplyLeak?.24:.022),m}},
 /* pressures in the closed bedrooms and the rest of the house, pascals against outdoors. fl = air into each room, qg = air into the return grille */
 zones(S,fl,qg,D=140){const L=(c,p)=>Math.sign(p)*c*Math.pow(Math.abs(p)/50,.65),shut=[0,1].filter(i=>!S.door[i]),c0=1760+320*(2-shut.length),open=fl[0]+fl[1]+[0,1].filter(i=>S.door[i]).reduce((a,i)=>a+fl[i+2],0);
  const pb=(q,ph)=>{let a=ph,b=ph+150;for(let i=0;i<26;i++){const m=(a+b)/2;if(D*Math.sqrt(m-ph)+L(320,m)>q)b=m;else a=m}return (a+b)/2};
  let a=-80,b=80;for(let i=0;i<26;i++){const ph=(a+b)/2;let n=open-qg-L(c0,ph);shut.forEach(j=>{n+=D*Math.sqrt(Math.max(0,pb(fl[j+2],ph)-ph))});if(n>0)a=ph;else b=ph}
  const ph=(a+b)/2;return {ph,dz:[0,1].map(i=>S.door[i]?0:pb(fl[i+2],ph)-ph)}},
 /* where the blower and this house agree: airflow, external static, the four test ports, air to every room */
 solve(S,F,V){const k=this.K(S,F,V),sp=this.speed(S,F,V),[c,p]=AFM.wheel(F),tgt=sp?0:this.target(S,F,V),M=AFM.ECMAX,Qb=sp?s=>AFM.fan(sp,s,c,p):s=>Math.min(tgt,AFM.fan("hi",s,c*M,p*M*M));
  const kr=1/Math.pow(1/Math.sqrt(k.grille)+k.gR,2)+k.rduct;let dz=[0,0],ph=0,out=null;
  for(let it=0;it<(S.door[0]&&S.door[1]?1:14);it++){
   /* supply side at total airflow q: find the trunk pressure that pushes all of it out */
   const back=[0,0,dz[0]/AFM.PA,dz[1]/AFM.PA],flows=pt=>k.br.map((x,i)=>Math.sqrt(Math.max(0,pt-back[i])/x)),sum=pt=>flows(pt).reduce((a,b)=>a+b,0)+k.gS*Math.sqrt(Math.max(0,pt+ph/AFM.PA));
   const trunk=q=>{let a=0,b=3;for(let i=0;i<30;i++){const m=(a+b)/2;if(sum(m)>q)b=m;else a=m}return (a+b)/2};
   const st=q=>(kr+k.filt+k.coil+k.trunk)*q*q+trunk(q);
   let a=1,b=1900;for(let i=0;i<30;i++){const m=(a+b)/2;if(Qb(st(m))>m)a=m;else b=m}
   const q=(a+b)/2,pt=trunk(q),fl=flows(pt),lkS=k.gS*Math.sqrt(Math.max(0,pt+ph/AFM.PA)),pj=(kr-k.rduct)*q*q,lkR=k.gR*Math.sqrt(pj);
   const room=fl.map((f,i)=>i===2&&F.disc?0:f),z=this.zones(S,room,q-lkR,F.noPath?30:140);
   out={q,s:st(q),pt,fl,room,lkS:lkS+(F.disc?fl[2]:0),lkR,qg:q-lkR,P:[-kr*q*q,-(kr+k.filt)*q*q,k.coil*q*q+k.trunk*q*q+pt,k.trunk*q*q+pt],k,sp,tgt,ph:z.ph,dz:z.dz};
   const e=Math.abs(z.dz[0]-dz[0])+Math.abs(z.dz[1]-dz[1])+Math.abs(z.ph-ph);dz=[dz[0]+.45*(z.dz[0]-dz[0]),dz[1]+.45*(z.dz[1]-dz[1])];ph+=.45*(z.ph-ph);if(it>3&&e<.05)break}
  if(!sp){let a=.2,b=M;for(let i=0;i<24;i++){const r=(a+b)/2;if(AFM.fan("hi",out.s,c*r,p*r*r)>out.q)b=r;else a=r}out.n=b/M}
  return out},
 key(S,F,V){return [S.mode,S.fan,S.motor,S.deep,S.door,S.comp,S.fire,S.lim,S.offT>0,S.heatT>0,S.wet,Math.round(S.ice*200),V.tap,V.htap,V.cpt,V.merv,V.ret,V.d0,V.d1,V.d2,V.d3,Object.keys(F).filter(k=>F[k])].join()},
 at(S,F,V){const k=this.key(S,F,V);if(S.ck!==k){S.ck=k;S.sol=this.solve(S,F,V)}return S.sol},

 /* cooling coil and compressor find their balance: the evaporator settles where the coil picks up as much heat as the compressor can pump */
 coil(cfm,T,W,odt,ua,low){const A=AFM.air,bf=AFM.cl(.2*cfm/AFM.Q0,.03,.35),hin=A.h(T,W),film=8.5/Math.max(.15,ua)*(low?2:1),act=(1-bf)*(low?.5:1),pump=34600*(low?.75:1);
  const comp=te=>pump*Math.max(.05,1+.018*(te-45))*(1-.006*(odt-95)),up=te=>{const adp=te+film*comp(te)/34600,a=Math.min(adp,T);return 4.5*cfm*act*Math.max(0,hin-A.h(a,A.Ws(a)))};
  let a=-25,b=78;for(let i=0;i<32;i++){const m=(a+b)/2;if(up(m)>comp(m))a=m;else b=m}
  const te=(a+b)/2,adp=Math.min(T,te+film*comp(te)/34600),x=act,wa=A.Ws(adp),wet=W>wa+1e-6;
  return {te,adp,T:T-x*(T-adp),W:wet?W-x*(W-wa):W,wet}},

 /* let hours go by quickly, then stop while the equipment runs steadily: what a tech finds on arrival */
 settle(S,F,V,hours=6){if(S.mode==="heat")S.W=AFM.air.W(70,.3);for(let i=0;i<hours*720;i++)this.sub(S,F,V,5,()=>{});for(let i=0;i<2000&&S.mode!=="off"&&!(S.comp&&S.runT>600||S.fire&&S.heatT>150)&&S.limN<3;i++)this.sub(S,F,V,5,()=>{});S.t=0;S.limN=0;S.said={};return S},
 /* let a house that was comfortable run for some hours */
 live(S,F,V,h){const heat=S.mode==="heat",t=V.set+(heat?-.5:.8);S.T=S.T.map(()=>t);S.W=AFM.air.W(t,heat?.3:.48);S.hall=t;S.call=S.comp=S.fire=S.lim=false;S.ice=0;return this.settle(S,F,V,h)},
 step(S,F,V,dt,ev=()=>{}){const m=dt>=2?2:.5;let r=dt;while(r>1e-9){const h=Math.min(m,r);this.sub(S,F,V,h,ev);r-=h}},
 sub(S,F,V,dt,ev){S.t+=dt;const A=AFM.air,R=AFM.ROOM,Ta=this.attic(V),Wo=this.wOut(V),said=S.said,f0=x=>Math.round(x).toLocaleString("en-US");
  /* the thermostat hangs in the hall: it feels the living room and kitchen, and the bedrooms only while their doors are open */
  const wt=R.map((r,i)=>i<2||S.door[i-2]?r[1]:0),hall=S.T.reduce((a,t,i)=>a+t*wt[i],0)/wt.reduce((a,b)=>a+b,0);S.hall=hall;
  const was=S.call;
  if(S.mode==="cool"){if(!S.call&&hall>V.set+.75)S.call=true;else if(S.call&&hall<V.set-.75)S.call=false}
  else if(S.mode==="heat"){if(!S.call&&hall<V.set-.75)S.call=true;else if(S.call&&hall>V.set+.75)S.call=false}else S.call=false;
  if(S.call!==was)ev(S.call?`The thermostat calls for ${S.mode==="cool"?"cooling":"heat"}.`:"The thermostat is satisfied.","");
  /* equipment */
  S.delay=Math.max(0,S.delay-dt);const c0=S.comp,f=S.fire,b0=S.blow;S.comp=S.mode==="cool"&&S.call&&(S.comp||S.delay<=0);
  if(c0&&!S.comp){S.delay=180;S.offT=Math.max(S.offT,45)}
  const heat=S.mode==="heat"&&S.call;S.onT=heat&&!S.lim?S.onT+dt:0;S.fire=heat&&!S.lim&&S.onT>=30;
  if(S.fire&&!f)ev("The burners light.","");S.heatT=S.fire?S.heatT+dt:0;if(f&&!S.fire)S.offT=120;
  if(!S.fire&&!S.comp)S.offT=Math.max(0,S.offT-dt);
  S.blow=S.fan==="on"||S.comp||S.fire&&S.heatT>=30||S.offT>0||S.lim;
  if(S.blow!==b0&&S.fan!=="on")ev(S.blow?S.comp?"The compressor and the blower start.":"The blower starts.":"The blower stops.","");
  /* air: the blower needs a few seconds to get up to speed */
  const o=this.at(S,F,V),to=S.blow?o.q:0;S.q+=(to-S.q)*Math.min(1,dt/4);if(!S.blow&&S.q<2)S.q=0;const x=o.q>0?S.q/o.q:0,q=S.q;
  S.P=o.P.map(p=>p*x*x);S.s=o.s*x*x;S.fl=o.room.map(a=>a*x);S.brq=o.fl.map(a=>a*x);S.lkS=o.lkS*x;S.lkR=o.lkR*x;S.qg=o.qg*x;S.dz=o.dz.map(p=>p*x*x);S.ph=o.ph*x*x;S.sp=S.blow?o.sp:"";S.n=o.n||0;S.pt=o.pt*x*x;
  S.watts=S.blow?AFM.watts(S.motor==="ecm",q,S.s,F):0;
  /* return air: what each room sends back, a little heat from the attic through the duct wall, and attic air through leaks */
  const sum=S.fl.reduce((a,b)=>a+b,0),Tg=sum>5?S.fl.reduce((a,b,i)=>a+b*S.T[i],0)/sum:hall,fr=q>5?S.lkR/q:0;S.Tg=Tg;
  const wrm=q>5?(Ta-Tg)*(1-Math.exp(-18/(1.08*q))):0;S.Tret=(1-fr)*(Tg+wrm)+fr*Ta;S.Wret=(1-fr)*S.W+fr*Wo;
  /* furnace and coil. The motor's own heat goes into the air too */
  let T=S.Tret+(q>60?S.watts*3.413/(1.08*q):0),W=S.Wret;const wet0=S.wet;S.wet=false;S.Te=null;
  if(S.comp&&q>30){const c=this.coil(q,T,W,V.out,(F.coilDirty?.85:1)*(1-.6*S.ice),F.lowCharge);T=c.T;W=c.W;S.Te=c.te;S.adp=c.adp;S.wet=c.wet;
   if(c.te<32){S.ice=Math.min(1,S.ice+dt*(32-c.te)/9000);if(S.ice>.12&&!said.ice){said.ice=1;ev(`Frost grows on the coil. The refrigerant in it is at ${f0(c.te)}\u00b0F.`,"w","ice")}}else S.ice=Math.max(0,S.ice-dt/5400)}
  else if(S.ice>0){S.ice=Math.max(0,S.ice-dt*(q>30?1/3600:1/14400));if(!S.ice&&said.ice){said.ice=0;ev("The coil has thawed.","")}}
  if(!S.comp&&wet0&&S.offT>0)S.wet=true;
  if(S.ice<.08)said.ice=0;
  /* the heat exchanger takes half a minute to warm up. The limit switch sits close to it, so it feels more than the supply air. Without air over it, it climbs 2 degrees a second */
  const full=AFM.OUT/(1.08*Math.max(q,60));if(S.hx==null){S.hx=0;S.Tlim=S.Tret}
  S.hx+=((S.fire?1:0)-S.hx)*Math.min(1,dt/(S.fire?25:q>30?35:200));if(q>60)T+=full*S.hx;
  if(q>200)S.Tlim+=(S.Tret+1.4*full*S.hx-S.Tlim)*Math.min(1,dt/15);else S.Tlim+=S.fire?2*dt:(S.Tret+20*S.hx-S.Tlim)*Math.min(1,dt/300);
  if(S.fire&&S.Tlim>170){S.lim=true;S.fire=false;S.limN++;S.limT=0;ev(`The high limit opens at ${f0(S.Tlim)}\u00b0F. The burners go out and the blower keeps running.`,"b","lim")}
  if(S.lim){S.limT+=dt;if(S.Tlim<130&&S.limT>60||!heat){S.lim=false;S.onT=0;S.offT=Math.max(S.offT,60);ev("The furnace has cooled down and the high limit closes again.","")}}
  if(S.blow&&q>1){S.Tsup=T;S.Wsup=W}else{S.Tsup+=(S.Tret-S.Tsup)*Math.min(1,dt/120)}
  S.sens=q>30?1.08*q*(S.Tret-S.Tsup):0;S.lat=S.comp&&q>30?4840*q*Math.max(0,S.Wret-S.Wsup):0;
  /* rooms. A supply leak pulls the same amount of outdoor air in through the walls */
  const sun=V.out>=70?6000*AFM.cl((V.out-70)/25,0,1.3):0,inf=60+Math.max(0,S.lkS-S.lkR),close=i=>i<2||S.door[i-2];
  R.forEach((r,i)=>{const fi=S.fl[i],br=S.brq[i],up=br>3?(Ta-S.Tsup)*(1-Math.exp(-(6+.42*r[5])/(1.08*br))):0;S.Treg[i]=fi>3||i===2&&br>3?S.Tsup+up:S.T[i];
   const Q=520*r[2]*(V.out-S.T[i])+sun*r[3]+r[4]+(S.blow?1.08*fi*(S.Treg[i]-S.T[i]):0)+1.08*inf*r[1]/AFM.Q0*(V.out-S.T[i])+(close(i)?420:70)*(hall-S.T[i]);S.T[i]+=Q*dt/3600/(3200*r[2])});
  /* moisture in the house, with the furniture and the walls soaking some of it up */
  S.W+=(sum>5&&S.blow?4.5*sum*(S.Wsup-S.W):0)*dt/3600/2500+(4.5*inf*(Wo-S.W)+V.lat/24)*dt/3600/2500;S.W=AFM.cl(S.W,.0008,.03);
  /* things a careful tech would write down, once the airflow has settled */
  S.runT=S.blow?S.runT+dt:0;if(S.runT>40&&q>60&&Math.abs(x-1)<.01){
   if(S.s>.55&&!said.hs){said.hs=1;ev(`External static pressure ${S.s.toFixed(2)} in. w.c. The furnace is rated for ${AFM.RATED}.`,"w","m")}if(S.s<.5)said.hs=0;
   if(S.comp&&q/3<330&&!said.lq){said.lq=1;ev(`${f0(q)} CFM is only ${f0(q/3)} CFM a ton. Cooling wants about 400.`,"w","m")}if(!S.comp||q/3>355)said.lq=0;
   const rise=S.Tsup-S.Tret;if(S.fire&&S.heatT>120&&rise>AFM.RISE[1]+1&&!said.rise){said.rise=1;ev(`Temperature rise ${f0(rise)}\u00b0F. The plate allows ${AFM.RISE[0]} to ${AFM.RISE[1]}. Too little air.`,"w","m")}if(rise<AFM.RISE[1]-3)said.rise=0}
  const rh=A.rh(hall,S.W);S.rh=rh;if(rh>.6&&!said.rh){said.rh=1;ev(`Indoor humidity ${f0(rh*100)}%. Over 60% feels clammy and grows mold.`,"w","rh")}if(rh<.55)said.rh=0},

 /* ---- instruments ---- */
 PORT:[["open","open to the room"],["p1","P1: return duct, before the filter"],["p2","P2: between filter and blower"],["p3","P3: between furnace and coil"],["p4","P4: after the coil"],["d1","under Bedroom 1's door"],["d2","under Bedroom 2's door"],["out","outdoors"]],
 HOOD:[["","in its case"],["r0","living room register"],["r1","kitchen register"],["r2","Bedroom 1 register"],["r3","Bedroom 2 register"],["ret","return grille"]],
 SPOT:[["","in its case"],["grl","air at the return grille"],["ret","return duct, at the furnace"],["sup","supply air, after the coil"],["r0","living room register"],["r1","kitchen register"],["r2","Bedroom 1 register"],["r3","Bedroom 2 register"],["hall","hall, by the thermostat"],["b1","in Bedroom 1"],["b2","in Bedroom 2"],["attic","attic"]],
 /* ---- a person with the tools. say(text) gets a line for the log ---- */
 put(S,w,a,say=()=>{}){if(S[w]===a)return;S[w]=a;S.mvT=S.t;const at=(l,x)=>l.find(y=>y[0]===x)[1];
  say(w==="red"||w==="blue"?`${w==="red"?"Red hose (+)":"Blue hose (\u2212)"}: ${at(this.PORT,a)}.`:w==="hood"?a?`Flow hood on the ${at(this.HOOD,a)}.`:"Flow hood put away.":`Thermo-hygrometer ${w==="pa"?1:2}: ${at(this.SPOT,a)}.`)},
 /* a tap on the drawing: tool:x picks a tool ("card" when it was picked already), jack:x picks up a hose, m: h: t: say where the hose, the hood or a probe goes, door: and damp: turn something in the house */
 tap(S,V,id,say=()=>{}){const [k,a]=id.split(":"),put=(w,x)=>this.put(S,w,x,say);
  if(k==="tool"){if(S.tool===a)return "card";S.tool=a}
  else if(k==="jack"){S.tool="mano";if(S.hand===a&&S[a]!=="open")put(a,"open");S.hand=a}
  else if(k==="m"){const c=S.red===a?"red":S.blue===a?"blue":"";if(c){S.hand=c;put(c,"open")}else{put(S.hand,a);const o=S.hand==="red"?"blue":"red";if(S[o]==="open")S.hand=o}}
  else if(k==="h")put("hood",S.hood===a?"":a);
  else if(k==="t"){const c=S.pa===a?"pa":S.pb===a?"pb":"";if(c){S.hp=c;put(c,"")}else{put(S.hp,a);S.hp=S.hp==="pa"?"pb":"pa"}}
  else if(k==="door"){S.door[+a]=S.door[+a]?0:1;say(`Bedroom ${+a+1}'s door is ${S.door[+a]?"open":"shut"}.`)}
  else if(k==="damp"){const v=V["d"+a],n=v>=70?0:Math.floor(v/10+1)*10,r=AFM.ROOM[+a][0].toLowerCase().replace("bedroom","Bedroom");V["d"+a]=n;say(`${r[0].toUpperCase()+r.slice(1)} damper: ${n?`${n}\u00b0 closed`:"wide open"}.`)}
  return ""},
 /* the air side as it is set now. A reading that was taken at another setting is out of date */
 mkey(S,F,V){if(S.blow)S.sk=this.speed(S,F,V)||String(Math.round(this.target(S,F,V)));return [S.sk,S.motor,S.deep,S.door.join(""),V.d0,V.d1,V.d2,V.d3,V.ret,V.merv,Math.round(S.ice*6),Object.keys(F).filter(k=>F[k]).sort().join()].join("|")},
 /* S.m = {D: between two ports, P: port against the room, H: hood, A: probes} fills itself with whatever the tools read, once they have been in place for a moment and the air has settled.
  did(test, text) is told about every test that is complete at the present settings */
 measure(S,F,V,did=()=>{}){const m=S.m||(S.m={});if(S.t-(S.mvT||0)<2||!S.blow||S.runT<20||S.sol&&Math.abs(S.q-S.sol.q)>.008*S.sol.q)return;const k=this.mkey(S,F,V),pt=x=>/^p\d$/.test(x),r=S.red,b=S.blue,v=this.mano(S),D=m.D||(m.D={}),P=m.P||(m.P={}),W=m.H||(m.H={}),A=m.A||(m.A={});
  if(pt(r)&&pt(b)&&r!==b)D[r+b]={v,k};else if(b==="open"&&r!=="open")P[r]={v,k};else if(r==="open"&&b!=="open")P[b]={v:-v,k};
  if(S.hood)W[S.hood]={v:this.hood(S),k};
  /* a probe's reading counts while the equipment runs steadily: c cooling, h heating, f only the fan */
  const on=S.comp&&S.runT>240?"c":S.fire&&S.heatT>150?"h":S.fan==="on"&&!S.comp&&!S.fire?"f":"";if(on)["pa","pb"].forEach(q=>{const x=S[q];if(x){const [t,w]=this.spot(S,V,x);A[x]={t,w,k:k+S.mode,on}}});
  const t=this.tests(S,F,V);for(const id in t)did(id,this.TEST[id][1](t[id]))},
 /* the tests a tech does with the tools: name, and the result in words */
 TEST:(()=>{const wc=x=>`${Math.abs(x).toFixed(2)} in. w.c.`;return {tesp:["P2 to P3, external static",wc],fd:["P1 to P2, across the filter",wc],cd:["P3 to P4, across the coil",wc],rd:["P1, return duct against the room",wc],sd:["P4, supply ducts against the room",wc],dr:["Under the shut door, against the hall",x=>`${Math.abs(x*AFM.PA).toFixed(1)} Pa`],
  hood:["Flow hood, all four registers",x=>`${Math.round(x).toLocaleString("en-US")} CFM together`],hr:["Flow hood on the return grille",x=>`${Math.round(x).toLocaleString("en-US")} CFM`],grt:["Return air, from the grille to the furnace",x=>`${Math.abs(x).toFixed(1)}\u00b0F apart`],split:["Temperature split, return to supply",x=>`${Math.abs(x).toFixed(1)}\u00b0F`]}})(),
 /* what has been measured at the present settings: {test: number} */
 tests(S,F,V){const m=S.m||{},k=this.mkey(S,F,V),{D={},P={},H={},A={}}=m,ok=x=>x&&x.k===k,r={},set=(i,x)=>{if(x!=null)r[i]=x},g=(x,y)=>ok(D[x+y])?D[x+y].v:ok(D[y+x])?-D[y+x].v:ok(P[x])&&ok(P[y])?P[x].v-P[y].v:null,o=x=>ok(P[x])?P[x].v:null;
  set("tesp",g("p3","p2"));set("fd",g("p1","p2"));set("cd",g("p3","p4"));set("rd",o("p1"));set("sd",o("p4"));[0,1].forEach(i=>{if(!S.door[i])set("dr",o("d"+(i+1)))});
  const h=[0,1,2,3].map(i=>H["r"+i]);if(h.every(ok))set("hood",h.reduce((a,x)=>a+x.v,0));if(ok(H.ret))set("hr",H.ret.v);
  const kt=k+S.mode,both=(x,y)=>A[x]&&A[y]&&A[x].k===kt&&A[y].k===kt?A[y].t-A[x].t:null;set("grt",both("grl","ret"));if(A.sup&&A.sup.on!=="f")set("split",both("ret","sup"));return r},
 /* pressure at a hose end, in. w.c. against the air where the manometer lies */
 p(S,k){return k==="p1"?S.P[0]:k==="p2"?S.P[1]:k==="p3"?S.P[2]:k==="p4"?S.P[3]:k==="d1"?S.dz[0]/AFM.PA:k==="d2"?S.dz[1]/AFM.PA:k==="out"?-S.ph/AFM.PA:0},
 mano(S){return this.p(S,S.red)-this.p(S,S.blue)},
 hood(S,k=S.hood){return k==="ret"?S.qg:k?S.fl[+k[1]]:0},
 /* temperature and moisture at a probe */
 spot(S,V,k){return k==="grl"?[S.Tg??S.hall,S.W]:k==="ret"?[S.Tret,S.Wret]:k==="sup"?[S.Tsup,S.Wsup]:k==="hall"?[S.hall??S.T[0],S.W]:k==="attic"?[this.attic(V),this.wOut(V)]:k==="b1"?[S.T[2],S.W]:k==="b2"?[S.T[3],S.W]:[S.Treg[+k[1]],S.blow&&S.fl[+k[1]]>3?S.Wsup:S.W]},

 say(S,F,V){const f0=x=>Math.round(x).toLocaleString("en-US"),q=S.q,cool=S.comp,x=[];
  if(!S.blow)return S.mode==="off"?"The system is off.":S.mode==="heat"&&S.fire?"The burners are on. The blower waits half a minute so it doesn't blow cold air.":S.call?S.mode==="heat"?"The thermostat calls for heat. The furnace gets ready to light.":"The thermostat calls. The compressor waits out its three-minute delay.":"The house is at its setting. Everything rests.";
  const what=S.lim?"The high limit is open: burners off, blower on to cool the furnace":cool?"Cooling":S.fire?"Heating":S.fan==="on"?"Fan only":"The blower runs on for a moment";
  x.push(`${what}. The blower moves ${f0(q)} CFM against ${S.s.toFixed(2)} in. w.c.`);
  if(cool&&S.ice>.35)x.push("Ice blocks the coil.");else if(cool&&S.Te!=null&&S.Te<32)x.push(`The refrigerant in the coil is at ${f0(S.Te)}\u00b0F, so frost grows on it.`);
  else if(S.s>AFM.RATED+.03)x.push("That is more static pressure than the furnace is rated for.");
  else if(cool&&q/3<345)x.push(`Only ${f0(q/3)} CFM a ton, though the static pressure is ${S.s<.35?"low":"not high"}.`);
  else if(cool)x.push(`${f0(q/3)} CFM for each ton of cooling.`);
  else if(S.fire&&S.heatT>90)x.push(`The air warms up by ${f0(S.Tsup-S.Tret)}\u00b0F on its way through.`);
  return x.join(" ")}
};

/* ---------------- duct friction (round), for the sizing lesson ---------------- */
/* in. w.c. lost in 100 ft: q CFM, d inches, e roughness in ft (steel .0003, flex pulled tight .003) */
AFM.fric=(q,d,e=.0003)=>{if(q<=0)return 0;const D=d/12,A=Math.PI*D*D/4,v=q/A,re=v/60*D/1.61e-4,f=.25/Math.pow(Math.log10(e/(3.7*D)+5.74/Math.pow(re,.9)),2);return f*100/D*Math.pow(v/4005,2)};
AFM.vel=(q,d)=>q/(Math.PI*d*d/576);
AFM.size=(q,fr,e=.0003)=>{let a=3,b=40;for(let i=0;i<40;i++){const m=(a+b)/2;if(AFM.fric(q,m,e)>fr)a=m;else b=m}return b};
