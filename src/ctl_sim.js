/* ============ One air handler and one room, on pneumatic or on digital controls: the model. No drawing in here ============
 4,000 CFM, 20% of it from outdoors. A hot water coil, then a chilled water coil, each on a 3-way valve: the water that
 doesn't go through the coil goes around it. °F, psi (gauge), gpm, Btu/h, scfm, volts, ohms, seconds.
 CT.p…  the pneumatic side: air station, main, thermostat, branch, two valve actuators
 CT.d…  the digital side: sensors, controller, program, electric actuators, building computer */
const CT={CFM:4000,CA:4320,GH:19.4,GC:28,UAW:1000,CR:4000,HW:180,CW:45,OAM:.2,
 HD:{UA:2200,qh:9700,qc:4320,fh:.2,fc:.62},CD:{UA:9246,qh:5832,qc:14000,fh:.6,fc:.22}};
(C=>{
const cl=C.cl=(v,a,b)=>Math.max(a,Math.min(b,v)),near=(S,k,v,dt,tau)=>S[k]+=(v-S[k])*(1-Math.exp(-dt/tau));
/* ---------------- the air handler and the room ----------------
 o: af air moving (1 = 4,000 CFM), oa share of outdoor air, fh and fc share of the water that goes through each coil */
C.lat=To=>.35*cl((To-50)/35,0,1);/* damp air: the cooling coil also has to make water out of vapor */
/* the plants. Hot water: 180°F when it is 0°F outside, less in mild weather, boiler off above 65°F. Chilled water: 45°F, chiller off below 50°F */
C.hws=To=>To>65?82:cl(180-To*.8,125,180);C.chws=To=>To<50?64:45;
/* the port to the coil opens with an equal percentage plug: half open lets about a sixth of the water through, and that gives about half of the heat */
C.eq=x=>x<=0?0:x>=1?1:(Math.pow(30,x)-1)/29;
C.air=(S,dt,V,F,o)=>{const af=Math.max(.02,o.af),ca=C.CA*af,To=V.oat;
 near(S,"thw",F.hwOff?76:C.hws(To),dt,240);near(S,"tcw",F.chwOff?70:C.chws(To),dt,240);
 const Tm=S.Tr+(To-S.Tr)*o.oa,ch=500*C.GH*o.fh,h=HXM.meet("xf",ch,ca,S.thw,Tm,HXM.ua(C.HD,ch,ca)),l=C.lat(To),cw=500*C.GC*o.fc,k=HXM.meet("xf",ca*(1+l),cw,S.T1,S.tcw,HXM.ua(C.CD,ca*(1+l),cw));
 S.Tm=Tm;const st=1-cl(o.af/.1,0,1);near(S,"T1",h.co+(Tm+(h.co-Tm)*.5-h.co)*st,dt,25);near(S,"T2",k.ho+(S.Tr+(S.T1-S.Tr)*.25-k.ho)*st,dt,25);/* without the fan the heat stays at the coil */S.Qh=h.Q;S.Qc=k.Q;S.af=o.af;S.oa=o.oa;S.fh=o.fh;S.fc=o.fc;
 near(S,"h1",o.fh>.015?h.ho:S.T1+4,dt,o.fh>.015?20:400);near(S,"c1",o.fc>.015?k.co:S.T2,dt,o.fc>.015?20:400);
 S.h2=S.h1*o.fh+S.thw*(1-o.fh);S.c2=S.c1*o.fc+S.tcw*(1-o.fc);
 S.Tr+=dt/3600*((o.af>.03?ca:60)*((o.af>.03?S.T2:To)-S.Tr)+C.UAW*(To-S.Tr)+V.load*700+(o.door||0)*2600*(To-S.Tr))/C.CR};
/* what share of the heat it could move a coil moves right now */
C.part=(S,V,k)=>{const ca=C.CA*Math.max(.02,S.af),h=k==="h",l=h?0:C.lat(V.oat),q=h?500*C.GH:500*C.GC,D=h?C.HD:C.CD,m=HXM.meet("xf",h?q:ca*(1+l),h?ca:q,h?S.thw:S.T1,h?S.Tm:S.tcw,HXM.ua(D,h?q:ca*(1+l),h?ca:q));return Math.abs(m.Q)<500?0:cl((h?S.Qh:S.Qc)/m.Q,0,1)};
C.air0=V=>({Tr:V.sp,door:0,Tm:V.sp+(V.oat-V.sp)*C.OAM,T1:70,T2:70,thw:C.hws(V.oat),tcw:C.chws(V.oat),h1:150,c1:55,h2:170,c2:47,Qh:0,Qc:0,af:1,oa:C.OAM,fh:0,fc:0});

/* ================ pneumatic ================
 Air station: 60 gallon tank (8 cubic feet), compressor 6 scfm, on at 70 and off at 90 psi, the building uses 2 scfm.
 So the compressor runs a third of the time and starts about 7 times an hour. */
/* use and PRV can also be set for one system alone: V.use, V.prv */
C.P={VT:8.02,Q:6,ON:70,OFF:90,RT:110,BURST:250,PRV:20,R2:25,use:2};
C.SPR={h:[3,7],c:[9,13],w:[8,13]};/* spring ranges: heating, cooling, and the wrong spring somebody put in */
C.spr=(k,F,S)=>S&&S.spr&&S.spr[k]||(k==="h"&&F.hSpr?C.SPR.w:C.SPR[k]);/* S.spr: a lesson's own springs {h:[from,to], c:[from,to]} */
/* where each valve really starts and ends. V.dp, a lesson's own: psi that the pump puts on a shut plug. The plug has a tenth of the diaphragm's area, so 10 psi of water count as much as 1 psi of air: the stem leaves one seat early and reaches the other one late.
 S.pos {h:[start, span], c:[start, span]}: positioners. They push as hard as it takes, with main air, so only their own two numbers count */
C.rng=(k,F,S,V)=>{const p=S.pos&&S.pos[k],[a,b]=C.spr(k,F,S),d=(V.dp||0)/10;return p?[p[0],p[0]+p[1]]:[a-d,b+d]};
/* what the thermostat asks for: 8 psi at its setpoint, 10 psi more or less over the throttling range */
C.want=(V,F,T)=>8+(F.rac?-1:1)*(T-V.sp-(F.cal?5:0))*10/V.tr;
/* and at which room temperature it sends this branch pressure */
C.tAt=(V,P,F={})=>V.sp+(F.cal?5:0)+(F.rac?-1:1)*(P-8)*V.tr/10;
C.pInit=V=>Object.assign(C.air0(V),{t:0,Pt:82,run:0,wat:.06,wet:0,clog:0,dew:38,Pf:80,Pm:20,Ps:20,Pp:8,Pb:8,Pa:8,Ph:8,Pc:8,bl:0,bulb:"",xh:.5,xc:0,rel:0,rl2:0,q:2,runT:0,offT:0,lr:165,lo:330,duty:.33,rup:0,over:0,fing:0,od:C.OAM,Tb:V.sp,m:{}});
C.pStep=(S,F,V,dt,ev=()=>{})=>{const P=C.P;S.t+=dt;
 /* --- compressor and tank --- */
 const was=S.run;if(F.comp||S.sw===0)S.run=0;/* S.sw 0: somebody has switched it off */else if(S.Pt<=P.ON)S.run=1;else if(S.Pt>=P.OFF&&!F.psw)S.run=0;
 if(S.run)S.runT+=dt;else S.offT+=dt;if(S.run!==was){if(S.run){S.lo=S.offT;S.runT=0}else{S.lr=S.runT;S.offT=0}}near(S,"duty",S.run,dt,1500);
 if(S.Pt>=P.RT&&!F.relief){if(!S.rel&&!S.rN)ev("The tank's relief valve pops at 110 psi.","w");S.rN=S.rel=1}if(S.Pt<100)S.rel=0;
 S.wat=cl(S.wat+(S.run?dt*(V.oat>60?5e-4:4e-4):0)*(F.drain?1:.2),0,.82);if(S.wat>.07&&!F.drain)S.wat=Math.max(.05,S.wat-dt*.01);/* the float lifts, and the tank blows its water out */
 const dr=F.drainOpen||S.dopen?8*(S.Pt+14.7)/94.7:0;if(dr)S.wat=Math.max(0,S.wat-dt*.02);
 const leak=F.leakMain?3.6*(S.Pm+14.7)/34.7:0,rl2=S.rl2?Math.max(0,3*(S.Pm-P.R2+1)):0,rup=S.rup?5*(S.Pm+14.7)/34.7:0,q=(V.use??P.use)*Math.max(0,S.Pm)/20+leak+rl2+rup;near(S,"q",Math.min(q,Math.max(0,S.Pt)*.4),dt,2);
 S.Pt=Math.max(0,S.Pt+dt/60*14.7/(P.VT*(1-.9*S.wat))*((S.run?P.Q:0)-S.q-dr-(S.rel?14:0)));
 if(S.Pt>=P.BURST)return "tank";
 /* --- dryer, filter, pressure reducing valve --- */
 near(S,"dew",F.dryer?78:38,dt,600);
 S.dpF=Math.min(S.Pt,(F.filt?60:.12)*S.q*S.q);S.Pf=S.Pt-S.dpF;
 const set=F.prv?Math.max(0,S.Pf-S.q/.15):(F.prvLow?12.6:(V.prv??P.PRV)+.6)-.3*S.q;near(S,"Pm",cl(Math.min(set,S.Pf-1),0,250),dt,F.prv?20:4);
 if(S.Pm>=P.R2&&!F.rel2){if(!S.rl2&&!S.r2N)ev("The relief valve in the main opens at 25 psi.","w");S.r2N=S.rl2=1}if(S.Pm<24)S.rl2=0;
 S.Ps=F.kink?S.Pm*.17:F.leakMain?S.Pm*.8:S.Pm;
 if(S.Ps>35&&!S.rup){S.over+=dt;if(S.over>25){S.rup=1;ev("The diaphragm inside the thermostat tore: it is made for 25 psi at most. Air blows out of it.","b")}}else S.over=0;
 /* --- water that gets into the lines ends up in the restrictor --- */
 if((S.wat>.55||S.dew>60)&&S.run)S.wet=cl(S.wet+dt*(S.wat>.55?9e-4:6e-4),0,1);if(S.wet>.45)S.clog=cl(S.clog+dt*1.6e-4,0,.9);
 /* --- thermostat. A finger on its bimetal warms it --- */
 near(S,"Tb",S.Tr+(S.fing?7:0),dt,S.fing||S.Tb-S.Tr>.6?12:45);
 const want=cl(C.want(V,F,S.Tb),0,S.Ps),bad=S.rup||F.restr,pp=S.rup?0:F.restr?0:F.nozz?S.Ps:Math.min(want,S.Ps*(1-.6*S.clog*S.clog)),one=V.pipes==="1",slow=1/(1-Math.min(.97,S.clog*1.05));
 near(S,"Pp",pp,dt,(one?pp>S.Pp?40:16:pp>S.Pp?5:4)*(pp>S.Pp&&!bad?slow:1));
 const lk=F.brLeak?one?.22:.33:1,dia=F.hDia&&S.bulb!=="h"?one?.35:.8:1;
 near(S,"Pb",S.Pp*(one?lk*dia:F.brLeak?.93:F.hDia?.95:1),dt,one?6:3);near(S,"Pa",S.Pb*(one?1:lk*dia),dt,4);
 /* --- actuators. A squeeze bulb on one of them takes the place of the branch line --- */
 const hold=S.bulb==="h"&&F.hDia?0:S.bulb?1:0;if(S.bulb){if(hold)S.bl=V.bp;else near(S,"bl",0,dt,5)}
 near(S,"Ph",S.bulb==="h"?S.bl:S.Pa*(F.hDia?.3:1),dt,2);near(S,"Pc",S.bulb==="c"?S.bl:S.Pa,dt,2);
 const go=(x,k,p)=>{const [a,b]=C.rng(k,F,S,V),t=cl((p-a)/(b-a),0,1);return Math.abs(t-S[x])<.012&&t>0&&t<1?S[x]:S[x]+(t-S[x])*(1-Math.exp(-dt/4))};
 S.xh=go("xh","h",S.Ph);S.xc=F.cStuck?Math.max(V.stk??.35,V.stk?go("xc","c",S.Pc):0):go("xc","c",S.Pc);
 /* V.od: a lesson's outdoor damper on air too. It stands at its minimum as long as there is air; without air its spring opens it ("no") or shuts it ("nc") */
 if(V.od)near(S,"od",S.Ps>5?C.OAM:V.od==="no"?1:0,dt,8);
 C.air(S,dt,V,F,{af:1,oa:V.od?S.od:C.OAM,fh:C.eq(F.mixRev?S.xh:1-S.xh),fc:C.eq(S.xc),door:S.door});return ""};
C.pRun=(S,F,V,secs,ev,h=1)=>{let r="";for(let x=0;x<secs&&!r;x+=h)r=C.pStep(S,F,V,h,ev);return r};

/* ================ digital ================ */
/* 10K type II thermistor: °C and ohms */
C.TH=[[-40,336450],[-30,177000],[-20,97060],[-10,55330],[0,32650],[10,19900],[20,12490],[25,10000],[30,8057],[40,5327],[50,3603],[60,2488],[70,1752],[80,1258],[90,917],[100,679]];
C.ohm=F=>{const c=cl((F-32)/1.8,-40,100);let i=1;while(i<C.TH.length-1&&C.TH[i][0]<c)i++;const a=C.TH[i-1],b=C.TH[i];return Math.exp(Math.log(a[1])+(Math.log(b[1])-Math.log(a[1]))*(c-a[0])/(b[0]-a[0]))};
C.deg=R=>{if(!(R<C.TH[0][1]))return -40;if(R<=C.TH[15][1])return 212;let i=1;while(i<C.TH.length-1&&C.TH[i][1]>R)i++;const a=C.TH[i-1],b=C.TH[i],l=Math.log;return 32+1.8*(a[0]+(b[0]-a[0])*(l(R)-l(a[1]))/(l(b[1])-l(a[1])))};
/* the controller feeds a sensor with 12 V through 15,000 ohms and reads the voltage that is left on the terminal */
C.VR=12;C.RP=15e3;C.vIn=R=>R===Infinity?C.VR:C.VR*R/(R+C.RP);
C.D={STROKE:95,SPRING:20,FZ:38,FLA:3.4,RUN:2.9,FREE:1.5,TRIP:2.2,DPS:1,MINOA:.2,MIX:50,PROVE:30};
C.dInit=V=>Object.assign(C.air0(V),{t:0,Tw:V.sp,occ:1,I:0,out:0,sc:0,lim:1,cmd:{h:0,c:0,d:.2,f:1},ao:[2,2,3.6],ah:0,ac:0,dm:.2,vh:0,vc:0,fcm:1,flt:0,fz:0,pr:0,air:1,amp:C.D.RUN,dp:.35,bas:{},hold:null,ov:{},lift:{},al:{},tr:[],trT:0,night:0,crk:null,hoa:0,m:{},vf:"dc"});
/* what hangs on each input right now, as resistance. Infinity = open. S.trip: a lesson has set the current switch to so many amps */
C.rIn=(S,F,V,k)=>k==="AI1"?F.rsOpen?Infinity:F.rsShort?.4:C.ohm(S.Tw+(F.rsDrift?5:0)):k==="AI2"?C.ohm(S.T2):k==="AI3"?C.ohm(V.oat+(F.ecoOat?17:0)):
 k==="DI1"?!F.fanStat&&S.amp>(S.trip??C.D.TRIP)?.3:Infinity:k==="DI2"?S.fz&&!F.fJump?Infinity:.3:k==="DI3"?S.dp>C.D.DPS?.3:Infinity:Infinity;
/* what the program believes */
C.sees=(S,F,V,k)=>{const r=S.lift[k]?Infinity:C.rIn(S,F,V,k);return k[0]==="A"?C.deg(r):r<1000};
/* the terminal voltages, positions and program run in steps of 5 seconds */
C.prog=(S,F,V,dt,ev)=>{const D=C.D,rs=C.sees(S,F,V,"AI1"),sa=C.sees(S,F,V,"AI2"),oa=C.sees(S,F,V,"AI3"),c=S.cmd,sp=S.spL=F.comm&&S.spL?S.spL:S.occ?V.sp:rs<72?65:80;/* without the network it keeps the last setpoint it was told */
 /* the freezestat stops the fan by wire. The program sees it open, shuts the damper and opens the hot water */
 const fz=!C.sees(S,F,V,"DI2");
 /* fan, and its proof */
 if(S.occ)c.f=1;else{if(rs<64)S.night=1;if(rs>66&&rs<79)S.night=0;if(rs>81)S.night=1;c.f=S.night}
 if(S.flt||fz)c.f=0;if(S.ov.f!=null)c.f=S.ov.f&&!S.flt&&!fz?1:0;
 if(c.f&&!C.sees(S,F,V,"DI1")){S.pr+=dt;if(S.pr>D.PROVE){S.flt=1;S.pr=0;c.f=0;ev("The fan was told to run, and no proof came back for 30 seconds. The program stops it and sends an alarm.","w")}}else S.pr=0;
 /* the loop: proportional plus integral. -100 = all heating, +100 = all cooling */
 const pb=F.tune?.8:V.pb,ti=(F.tune?1.5:V.ti)*60,e=rs-sp;if(c.f){const o=100*e/pb+S.I;if(Math.abs(o)<100||o*e<0)S.I=cl(S.I+100*e/pb*dt/ti,-100,100);S.out=cl(100*e/pb+S.I,-100,100)}
 S.eco=oa<V.hl&&S.occ;const u=S.out/100;
 /* outdoor air first where it is cool enough, chilled water after that. The damper opens slowly, and shuts again when the supply air gets under 50°F */
 S.lim=cl(Math.min(S.lim,S.dm+.08)+cl((sa-D.MIX)*.002,-.03,.0015)*dt,D.MINOA,1);const dw=S.eco?cl(D.MINOA+cl(u/.4,0,1)*(1-D.MINOA),0,S.lim):D.MINOA;
 c.h=cl(-u,0,1);c.c=S.eco?cl((u-.4)/.6,0,1):cl(u,0,1);c.d=S.occ?dw:0;
 if(!c.f){c.h=fz||V.oat<35&&!S.occ?1:0;c.c=0;c.d=0}
 if(F.ovr)c.h=.65;["h","c","d"].forEach(k=>{if(S.ov[k]!=null)c[k]=S.ov[k]});
 /* alarms */
 S.al={fz,fan:!!S.flt,filt:C.sees(S,F,V,"DI3"),rs:rs<=-39||rs>=211,room:Math.abs(e)>4&&S.occ&&S.t>1200};
 S.fcm=c.f;S.ao=[c.h,c.c,c.d].map(x=>2+8*x);S.sp=sp;
 /* what the building computer shows. Without the network it keeps the last values */
 const b={AI1:rs,AI2:sa,AI3:oa,AI4:cl(((S.lift.AI4||!C.pw(S,F)?0:2+8*S.ah)-2)/8,0,1),DI1:C.sees(S,F,V,"DI1"),DI2:!fz,DI3:S.al.filt,h:c.h,c:c.c,d:c.d,f:c.f,sp,out:S.out,al:Object.assign({},S.al),t:S.t};
 if(F.comm){if(!S.hold)S.hold=S.bas.sp?S.bas:b}else S.hold=null;S.bas=S.hold||b};
C.pw=(S,F)=>!F.pwr24&&!S.cut;/* 24 V at the actuators */
C.dStep=(S,F,V,dt,ev=()=>{})=>{const D=C.D;S.t+=dt;near(S,"Tw",S.Tr,dt,90);/* the sensor on the wall lags the air */
 S.sc-=dt;if(S.sc<=0){const h=Math.max(5,dt);S.sc=5;C.prog(S,F,V,h,ev)}
 /* freezestat: a long tube behind the heating coil. It has to be reset by hand */
 if(S.T1<D.FZ&&!S.fz&&!F.fJump){S.fz=1;ev("The freezestat trips: a part of the air behind the heating coil is under 38\u00b0F. The fan stops.","w")}
 /* fan and its motor. S.burnt, a lesson's own: the contactor's coil is burnt out */
 const on=(S.fcm||S.hoa)&&!S.burnt&&(!S.fz||F.fJump)/* HAND at the starter goes around the program, not around the freezestat */,turn=on&&!F.belt;near(S,"air",turn?F.filter?.72:1:0,dt,4);S.amp=on?F.belt?D.FREE:D.RUN-(F.filter?.35:0):0;S.dp=S.air*S.air*(F.filter?2.3:.35);
 /* 24 V moves an actuator through its stroke in 95 seconds. Without 24 V its spring takes over: hot water opens, chilled water and outdoor air shut */
 const pw=C.pw(S,F);if(pw)S.crk=null;/* wound by hand it stays there until the 24 V comes back */const ho=F.aoSwap?S.ao[1]:S.ao[0],co=F.aoSwap?S.ao[0]:S.ao[1],mv=(x,v,home)=>{const t=pw?cl(F.sig&&x==="ah"?v/10:(v-2)/8,0,1):home,r=dt/(pw?D.STROKE:D.SPRING),d=t-S[x];return pw&&Math.abs(d)<.012?S[x]:S[x]+cl(d,-r,r)};
 S.ah=F.hStuck?.06:mv("ah",ho,S.crk??1);S.ac=mv("ac",co,0);S.dm=F.oaStuck?1:mv("dm",S.ao[2],0);S.vh=F.hClamp?.05:S.ah;S.vc=S.ac;
 C.air(S,dt,V,F,{af:S.air,oa:S.dm,fh:C.eq(S.vh),fc:C.eq(S.vc),door:S.door});
 /* water that stands still in cold air freezes */
 if(S.T1<30&&S.air>.3&&(S.vh<.1||S.thw<90))S.ice=(S.ice||0)+dt;else S.ice=Math.max(0,(S.ice||0)-dt);
 S.trT-=dt;if(S.trT<=0){S.trT=20;const b=S.bas;S.tr.push([S.t,b.AI1,b.sp,b.h,b.c,b.d,b.AI2]);if(S.tr.length>181)S.tr.shift()}
 return S.ice>150?"freeze":""};
C.dRun=(S,F,V,secs,ev,h=1)=>{let r="";for(let x=0;x<secs&&!r;x+=h)r=C.dStep(S,F,V,h,ev);return r};
/* what a multimeter shows. k: the pair of terminals. f: dc volts, ac volts, ohms. null = the meter has nothing sensible to say */
C.volt=(S,F,V,k,f)=>{const cut=S.lift[k];
 if(/^AI[123]$|^DI/.test(k)){const r=C.rIn(S,F,V,k),d=k[0]==="D",vr=d?17:C.VR,rp=d?1e5:C.RP;if(f==="ac")return 0;if(f==="dc")return cut?vr:r===Infinity?vr:vr*r/(r+rp);return cut?r:r===Infinity?rp:r*rp/(r+rp)}
 const u=2+8*S.ah;
 if(k==="AI4"||k==="U")return f==="dc"?C.pw(S,F)?u:0:f==="ac"?0:null;
 if(/^AO/.test(k)){const v=S.ao[+k[2]-1];return f==="dc"?v:f==="ac"?0:null}
 if(k==="Y")return f==="dc"?F.aoSwap?S.ao[1]:S.ao[0]:f==="ac"?0:null;
 if(k==="PWR")return f==="ac"?24.8:f==="dc"?0:null;if(k==="ACT"||k==="V24")return f==="ac"?C.pw(S,F)?25.1:0:f==="dc"?0:null;
 if(k==="DO1")return f==="ac"?S.fcm&&!(S.fz&&!F.fJump)?.2:24.6:f==="dc"?0:null;return null};
})(CT);
