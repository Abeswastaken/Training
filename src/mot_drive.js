/* ============ MOTORS PAGE: what goes on inside a variable frequency drive ============
 No page code in here. The drive has the terminals, the menus and the fault codes of an ABB ACH580, a drive made for fans and pumps.
 Line volts become DC, the DC charges a capacitor (s.vdc), and the output is made from it: s.hz times a second, with volts that go along with the Hz.
 Only what the learner can meet is worked out: how the DC bus fills and empties, what the terminals say, the ramps, the speed signal, PID, and what makes it trip.
 VP     the settings: [name, screen it stands on, values or [from,to,step,unit], what it is when it comes out of the box]
 VF VW  the codes of faults and warnings
 vfdEl  what it is made of for the circuit (wire_sim.js)      vfdStep  one step of time      vfdTrip  it stops with a code */
const VAMP={2:3.4,3:4.8,5:7.6,10:14,20:27,40:52};
const VF={2310:"Overcurrent",2330:"Earth leakage",2340:"Short circuit",3130:"Input phase loss",3181:"Wiring or earth fault",3210:"DC link overvoltage",3220:"DC link undervoltage",3381:"Output phase loss",4310:"Excess temperature",7121:"Motor stall",7122:"Motor overload","80A0":"AI supervision"},
 VW={AFEE:"Start interlock 1",AFED:"Run permissive",A8A0:"AI supervision",AF8C:"PID sleep",A783:"Motor overload",A3A1:"DC link overvoltage"};
const HZ=v=>v.toFixed(1)+" Hz",VREF={ai1:"AI1",ai2:"AI2",pid:"PID",const:"Constant speed"},VDF={none:"Not used",lock:"Start interlock 1",permit:"Run permissive",const:"Constant speed"},VRO={none:"Not used",damper:"Damper control",run:"Running",fault:"Fault (-1)"};
const VUN={psi:"psi",wc:"in. w.c.",f:"°F"};
const VP={
 mA:["Motor nominal current","motor",[1,80,.1,"A"],14],mV:["Motor nominal voltage","motor",[180,500,1,"V"],460],mHz:["Motor nominal frequency","motor",[50,60,1,"Hz"],60],mRpm:["Motor nominal speed","motor",[800,3600,1,"rpm"],1750],mHp:["Motor nominal power","motor",[1,50,.5,"hp"],10],rot:["Phase order","motor",{uvw:"U V W",uwv:"U W V"},"uvw"],
 ref:["Speed reference from","start",VREF,"ai1"],a1:["AI1 signal","start",{v:"0-10 V",ma:"4-20 mA"},"v"],a2:["AI2 signal","start",{v:"0-10 V",ma:"4-20 mA"},"ma"],loss:["When a signal is lost","start",{fault:"Fault",last:"Last speed",none:"No action"},"fault"],stop:["Stop mode","start",{ramp:"Ramp",coast:"Coast"},"ramp"],
 acc:["Acceleration time","ramps",[1,120,1,"s"],20],dec:["Deceleration time","ramps",[1,120,1,"s"],20],ovc:["Overvoltage control","ramps",{on:"On",off:"Off"},"on"],
 lo:["Minimum frequency","limits",[0,60,1,"Hz"],0],hi:["Maximum frequency","limits",[10,90,1,"Hz"],60],cf:["Constant speed 1","limits",[0,60,1,"Hz"],30],il:["Maximum current","limits",[50,180,5,"%"],130],
 sp:["Setpoint","pid",[0,120,.5,""],12],full:["Sensor range","pid",[1,250,.5,""],30],inv:["Output rises when","pid",{below:"Feedback below setpoint",above:"Feedback above setpoint"},"below"],kp:["Gain","pid",[.1,20,.1,""],1],ti:["Integration time","pid",[1,120,1,"s"],10],slp:["Sleep below","pid",[0,40,1,"Hz"],0],
 d2:["DI2","io",{none:"Not used",permit:"Run permissive"},"none"],d3:["DI3","io",{none:"Not used",const:"Constant speed 1"},"const"],d4:["DI4","io",{none:"Not used",lock:"Start interlock 1"},"lock"],r1:["RO1","io",{damper:"Damper control",run:"Running",none:"Not used"},"damper"]};
const vpIsNum=k=>Array.isArray(VP[k][2]),vpTxt=(s,k)=>{const d=VP[k],v=s[k];if(!vpIsNum(k))return d[2][v];const u=k==="sp"||k==="full"?VUN[s.un||"psi"]:d[2][3],n=d[2][2]<1?(+v).toFixed(1):String(v);return n+(u==="°F"?u:u?" "+u:"")};
const vfdNew=()=>{const s={hp:10,un:"psi",mode:"off",hr:0,vdc:0,hz:0,t:30,log:[],di:0};Object.keys(VP).forEach(k=>{s[k]=VP[k][3]});return s};
/* what somebody programmed: it stays when the drive is wired anew */
const VPROG=[...Object.keys(VP),"un","hp"];
const V3=["1","2","3"],VPAIR=[["L1","L2"],["L2","L3"],["L3","L1"]];
/* volts and turns of the output for its Hz: they go up together as far as the bus allows, 460 V at 60 Hz for a 460 V motor */
const vfdOut=s=>{const top=s.vdc/1.35,v=Math.min(top,s.mV*s.hz/s.mHz+(s.hz<20?5.5*(1-s.hz/20):0)),m=Math.min(1.155,v/(.612*Math.max(1,s.vdc)));return {v,/* a meter without a filter sees every pulse of the bus */k:Math.max(1.02,s.vdc*Math.sqrt(1.732*m/Math.PI)/Math.max(1,v))}};
function vfdEl(p,c){const s=p.st,dead=s.burnt==="all",K3=(k,on,o)=>c.sw(k+"C",k+"B",on,{k:k+"n",sym:"no",nm:o}),nc=(k,on,o)=>c.sw(k+"C",k+"A",!on,{k:k+"c",sym:"nc",nm:o});
 c.z("PE","gnd",{r:.01,x:0,pw:1});
 /* the rectifier takes power, whatever the volts are: s.gl is what it lets through right now. A meter that reads true RMS shows more than the power alone needs, because the amps come in lumps */
 VPAIR.forEach(([a,b],i)=>{const has=k=>[a,b].includes(k),open=s.rx&&has("L"+s.rx);/* a shorted input diode joins its leg to the other two */c.z(a,b,{r:s.sho&&s.sho[0]==="L"&&has(s.sho.slice(0,2))?.8:open?1e7:Math.max(1,s.gl||2e4),x:0,dc:null,k:"r"+(i+1),sym:"box",nm:"DRIVE",pw:1})});
 c.dcv("DP","gnd",s.vdc/2,1e5,{k:"bp"});c.dcv("DM","gnd",-s.vdc/2,1e5,{k:"bm"});
 /* six diodes in front, six behind across the transistors. s.sho s.opn: "L1+" "T3-" one that is shorted or open */
 V3.forEach(n=>["L","T"].forEach(q=>{const t=q+n;[[t,"DP",t+"+"],["DM",t,t+"-"]].forEach(([a,b,k])=>{if(s.sho===k)c.dc(a,b,.05);else if(s.opn!==k&&!(q==="L"&&s.rx===n))c.dio(a,b,q==="L"?.46:.38)});c.ins(t,"gnd",.4)}));
 /* the output is three voltages against earth: the bus hangs on the line, and the line is grounded */
 if(s.run&&s.hz>0){const o=vfdOut(s),e=s.rot==="uwv"?-1:1;V3.forEach((n,i)=>{if(s.uo!==n)c.src("T"+n,"gnd",o.v/1.732*(s.wk===n?.93:1),-120*i*e,.08,.05*Math.min(1,s.hz/60),{f:s.hz,pk:o.k,vd:s.vdc,k:"u"+n,pw:1})})}
 /* control side */
 const on=!!s.pw;c.dcv("P24","DG",on&&!s.no24?24:0,on?8:1e6,{k:"p24"});c.dcv("P10","AG3",on?10:0,on?40:1e6,{k:"p10"});c.sw("AG3","AG6",true,{r:.01,sym:"wire"});c.sw("AG6","AG9",true,{r:.01,sym:"wire"});c.sw("AG9","DG",true,{r:.01,sym:"wire"});c.dc("DG","gnd",1e6);
 [1,2,3,4,5,6].forEach(n=>c.z("DI"+n,"DCOM",{r:3000,x:0,dc:3000,k:"i"+n,sym:"box",nm:"DI"+n}));
 /* aix: "2" an input that is burnt open */
 [["AI1","AG3","a1","1"],["AI2","AG6","a2","2"]].forEach(([a,g,k,n])=>{const r=s[k]==="ma"?100:2e5;if(s.aix!==n)c.z(a,g,{r,x:0,dc:r,k,sym:"box",nm:a})});
 c.dcv("AO1","AG9",on?s.o1||0:0,20,{k:"o1"});c.dci("AO2","AG9",on?(s.o2||0)/1e3:0,12,{k:"o2"});
 [["R1",s.r1o],["R2",s.r2o],["R3",s.r3o]].forEach(([k,v],i)=>{K3(k,v&&s.rbad!==k||s.rweld===k,"RO"+(i+1));nc(k,v,"RO"+(i+1))})}
/* it stops, shows a code and keeps it until somebody resets it */
function vfdTrip(p,S,B,code){const s=p.st;if(s.flt)return;code=String(code);s.flt=code;s.run=false;s.cmd=false;s.hz=0;s.hide=false;s.log=[[B.simT,code,Math.round((s.was||0)*10)/10,Math.round(s.vdc)],...(s.log||[])].slice(0,5);S.flip();if(s.line!==false)B.say(`${p.label} tripped: <b>${code} ${VF[code]}</b>.`,"warn")}
const vfdKill=(p,S,B,why)=>{const s=p.st;s.burnt="all";s.run=false;s.pw=false;s.hz=0;s.mode="off";s.flt=0;S.flip();B.say(why,"bad")};
/* the speed signal in percent, null when it is lost. A 4-20 mA signal below 4 mA is not a small speed, it is a broken wire */
const vfdSig=(p,B,k)=>{const s=p.st,m=s[k],v=B.dcI(p,k)*1e3,u=B.dcV(tkey(p.id,k==="a1"?"AI1":"AI2"),tkey(p.id,k==="a1"?"AG3":"AG6"));return m==="ma"?v<3.2?null:clampv((v-4)/16*100,0,100):clampv(u*10,0,100)};
function vfdStep(p,S,B){const s=p.st,dt=S.dt,A=VAMP[s.hp],k=t=>tkey(p.id,t);if(s.burnt==="all"){s.vdc*=Math.exp(-dt/60);return}
 const v=VPAIR.map(([a,b])=>S.v(p,a,b)),top=Math.max(...v),low=Math.min(...v),lost=top>100&&low<top*.7;s.lost=lost;s.line=top>100;
 /* the line on the output terminals finds its way through the transistors */
 const back=S.v(p,"T1","T2");if(!s.run&&back>150||s.run&&B.mixed)return vfdKill(p,S,B,s.run?`Bang. Line volts met the output of ${p.label} while it was running. Its transistors are blown.`:`Bang. ${p.label} got line volts on T1, T2 and T3, its output. Its transistors are blown.`);
 /* the common of its control side hangs almost free, so any line volts on one of these terminals lift all of them */
 const lift=S.v(p,"DG","PE");if(lift>60)return vfdKill(p,S,B,`Bang. ${Math.round(lift)} V AC got onto the control terminals of ${p.label}. They are made for 24 V DC, and its control board is burnt.`);
 const E=s.run&&s.hz>0?V3.map(n=>S.e(p,"u"+n)):[],I=E.map(e=>e?cx.abs(e.I):0),im=Math.max(0,...I),out=E.reduce((a,e)=>e?a-(e.V[0]*e.I[0]+e.V[1]*e.I[1]):a,0),sum=E.length?cx.abs(E.reduce((a,e)=>e?cx.add(a,e.I):a,[0,0])):0;
 s.i=im;s.kw=out/1e3;s.is=I;
 /* noch: the resistor that charges it gently at first is open, so it stays empty */
 /* the DC bus: the line charges it to its peaks, a little less under load. Without the line the control board lives on what is left, then a resistor empties the rest over minutes */
 const full=A*460*1.732*.8,ld=clampv(out/full,0,1.5),peak=(lost?1.4-.13*ld:1.414-.055*Math.min(1,ld*3))*top,cap=1.2e-4*s.hp,/* a short on the output is switched off long before the line feels it */give=Math.min(Math.max(0,out),2.5*full)*1.03,use=give+(s.pw?22:0);
 if(top>60&&!s.noch){const g=s.vdc<peak?1-Math.exp(-dt/.35):out<-.02*full?0:1-Math.exp(-dt/.25);s.vdc+=(peak-s.vdc)*g;if(Math.abs(peak-s.vdc)>6)B.slow=true}
 else if(s.vdc>.05){let u=s.vdc*s.vdc-2*use*dt/cap;/* the output stops at the undervoltage limit, what is left feeds only the control board */if(s.run&&out>0&&s.vdc>390)u=Math.max(u,390*390);s.vdc=Math.sqrt(Math.max(0,u))*Math.exp(-dt/(s.vdc>60?110:24));if(s.pw)B.slow=true}else s.vdc=0;
 /* a motor that is pushed faster than its Hz sends power back: nowhere to go with it but into the bus */
 if(out<-.025*full&&s.run){s.vdc=Math.min(900,Math.sqrt(s.vdc*s.vdc-2*(out+.02*full)*Math.min(dt,.05)/(cap*2.2)))}
 const rs=v.reduce((a,x)=>a+x*x,0)/Math.max(18,(give+(s.pw?22:8))*1.12);if(Math.abs(rs-(s.gl||0))>.004*rs){s.gl=rs}
 const pw=!s.dark&&(s.pw?s.vdc>185:s.vdc>300);if(pw!==!!s.pw){s.pw=pw;s.tb=0;S.flip();if(!pw){s.run=false;s.hz=0;s.flt=0;s.scr=null;s.cmd=false}}
 if(!pw){s.r1o=s.r2o=s.r3o=false;s.o1=s.o2=0;s.di=0;return}
 s.tb=(s.tb||0)+dt;const up=s.tb>3;if(!up)B.slow=true;
 /* digital inputs: on above 8 V, off below 4 V */
 let di=0;[1,2,3,4,5,6].forEach(n=>{const u=Math.max(Math.abs(B.dcV(k("DI"+n),k("DCOM"))),S.v(p,"DI"+n,"DCOM"));if(u>8||u>4&&s.di>>n-1&1)di|=1<<n-1});if(s.d1x)di&=~1;if(di!==s.di){s.di=di;S.flip()}const D=n=>di>>n-1&1;
 /* may it run, should it run */
 const want=up&&!s.flt&&(s.mode==="hand"||s.mode==="auto"&&!!D(1)),lock=s.d4==="lock"&&!D(4),permit=s.d2!=="permit"||!!D(2),cmd=want&&!lock;if(cmd!==!!s.cmd){s.cmd=cmd;S.flip()}
 let warn=want||s.mode==="auto"&&up?lock?"AFEE":want&&!permit?"AFED":0:0;
 /* the speed that is asked for: 100 % of a signal is the motor's 60 Hz, and the two limits cut off what is below or above them */
 const a1=vfdSig(p,B,"a1"),a2=vfdSig(p,B,"a2"),span=x=>clampv(s.mHz*x/100,Math.min(s.lo,s.hi),s.hi);s.s1=a1;s.s2=a2;let r=s.ref0||0,gone=false;
 if(s.mode==="hand")r=s.hr;else if(s.d3==="const"&&D(3))r=s.cf;else if(s.ref==="const")r=s.cf;
 else if(s.ref==="pid"){if(a2===null)gone=true;else{const e=(s.sp-a2/100*s.full)/s.full*100*(s.inv==="above"?-1:1),on=s.run||s.nap,u1=s.lo/s.mHz*100,u2=s.hi/s.mHz*100;/* it starts to count from the lowest speed */if(!on)s.ig=u1;const u0=s.kp*e+(s.ig||0);if(on&&!s.nap&&!(u0>u2&&e>0)&&!(u0<u1&&e<0))s.ig=clampv((s.ig||0)+s.kp*e*dt/s.ti,-100,u2);s.err=e;r=span(clampv(s.kp*e+(s.ig||0),0,100));if(on)B.slow=true;
   if(s.slp){if(!s.nap&&s.run&&e<=0&&r<=Math.max(s.slp,s.lo)+.01){s.nt=(s.nt||0)+dt;if(s.nt>30){s.nap=true;S.flip()}}else if(!s.nap)s.nt=0;else if(e>4){s.nap=false;s.nt=0;s.ig=u1;S.flip()}}else s.nap=false}}
 else{const a=s.ref==="ai2"?a2:a1;if(a===null)gone=true;else r=span(a)}
 if(!s.run&&s.ref!=="pid"||s.mode!=="auto")s.nap=false;if(s.nap&&!warn)warn="AF8C";
 if(gone&&s.mode==="auto"){s.gt=(s.gt||0)+dt;if(s.gt>.6){if(s.loss==="fault"&&want){vfdTrip(p,S,B,"80A0");return vfdIo(p,S,s)}warn=warn||(s.loss==="none"?0:"A8A0");if(s.loss==="none")r=s.lo}}else s.gt=0;
 r=clampv(r,Math.min(s.lo,s.hi),s.hi);s.ref0=r;s.warn0=warn;
 const go=cmd&&permit&&!s.nap;
 if(go&&!s.run){s.run=true;s.hz=s.hz||0;/* a motor that is still turning is caught at its speed */const m=vfdMot(p,B);if(m&&Math.abs(m.st.w)>.05)s.hz=Math.abs(m.st.w)*60;s.ts=0;s.big=0;S.flip()}
 if(!go&&s.run&&(s.stop==="coast"||!cmd&&lock||s.hz<=.6)){s.run=false;s.hz=0;s.kw=0;S.flip()}
 if(s.run)vfdTurn(p,S,B,{to:go?r:0,im,out,sum,I,A,full,ld,lost,top});else{s.i=0;s.is=[];s.kw=0}
 /* it gets warm with its load. Dust on its fins or a dead fan, and it gets much warmer */
 const rise=(8+42*ld)*(s.fins?2:1)*(s.cfan?2.05:1),amb=s.amb||30;s.t+=(amb+rise-s.t)*(1-Math.exp(-dt/240));if(!s.flt&&s.t>95)vfdTrip(p,S,B,"4310");
 if(!s.flt&&s.run&&s.oh>.9*VOL&&!warn)warn="A783";const w=s.flt?0:warn;if(w!==(s.wn||0)){s.wn=w;S.flip()}
 /* hq: its speed, smoothed. As long as the two differ, its numbers are on the move */
 s.hq=(s.hq||0)+((s.run?s.hz:0)-(s.hq||0))*(1-Math.exp(-dt/1.5));
 vfdIo(p,S,s)}
/* the motor on its output, through whatever is in between: the first one that shares a point with T1, T2 or T3 when all contacts are closed */
const vfdMot=(p,B)=>{if(!B.fz){const l=B.parts.filter(q=>/^m[369]$/.test(q.type));return l.length===1?l[0]:null}return B.parts.find(q=>/^m[369]$/.test(q.type)&&B.fz.has(B.nets().net.get(tkey(q.id,"T1"))))||null};
const VOL=1.56;/* 125 % of the motor's amps for good: a fault */
function vfdTurn(p,S,B,o){const s=p.st,dt=S.dt,{im,out,sum,I,A,full,lost}=o,trip=c=>vfdTrip(p,S,B,c);s.ts=(s.ts||0)+dt;s.was=s.hz;
 /* it wanted to catch a motor that still turns, but the wrong way round: it begins at the bottom */
 if(s.ts<.6&&s.hz>3&&im>A*1.4){s.hz=.5;B.moved=true;return}
 if(im>A*7||im>A*3&&s.hz<4||s.sho&&s.sho[0]==="T"&&s.hz>.5)return trip(2340);if(sum>A*.6||s.gf&&s.hz>1)return trip(2330);if(im>A*3)return trip(2310);if(s.vdc>840)return trip(3210);if(s.vdc<400)return trip(3220);
 /* a lost leg of the line: the bus sags between the peaks of the two that are left. A lost leg to the motor: no amps in it */
 s.ti1=lost||s.rx?out>.28*full?(s.ti1||0)+dt:s.ti1||0:0;if(s.ti1>3)return trip(3130);
 const some=im>A*.12,miss=s.hz>4&&(!some||Math.min(...I)<A*.03);s.to1=miss?(s.to1||0)+dt:0;if(s.to1>(some?1.5:4))return trip(3381);
 if(s.ti1>0||s.to1>0)B.slow=true;
 /* what the motor gets, held against the amps of its nameplate */
 s.oh=heatUp(s.oh||0,im/s.mA,dt,150);if(s.oh>=VOL)return trip(7122);if(s.oh>.7*VOL)B.slow=true;
 /* ramps: up as long as the amps stay below the limit, down no faster than the motor can follow without feeding back */
 const lim=im>A*s.il/100&&s.acc>=3,h0=s.hz;let h=s.hz;
 if(h<o.to-1e-6){if(!lim)h=Math.min(o.to,h+60/s.acc*dt);else h=Math.max(1,h-1.5*dt)}else if(h>o.to+1e-6){let n=Math.max(o.to,h-60/s.dec*dt);if(s.ovc==="on"){if(s.vdc>780)n=h;const m=h>4&&vfdMot(p,B);if(m)n=Math.max(n,Math.min(h,Math.abs(m.st.w)*60-.45))}h=n}else if(lim)h=Math.max(1,h-3*dt);
 s.lim=lim;s.hz=h<.5?o.to<.5?0:.5:h;if(Math.abs(s.hz-h0)>1e-6){B.slow=true;if(B.busy<=0&&Math.abs(s.hz-h0)>1)B.moved=true}
 /* it pushes with all it may and doesn't get anywhere */
 s.st1=im>A*s.il/118&&s.hz<15&&o.to>s.hz+1?(s.st1||0)+dt:Math.max(0,(s.st1||0)-dt);if(s.st1>0)B.slow=true;if(s.st1>20)return trip(7121)}
function vfdIo(p,S,s){/* the damper stays open until the fan has come down its ramp. When it coasts, relay 1 lets go at once */const r1=s.r1==="damper"?!!(s.cmd||s.run):s.r1==="run"?!!s.run:false,r2=!!s.run,r3=!s.flt;if(r1!==!!s.r1o||r2!==!!s.r2o||r3!==!!s.r3o){s.r1o=r1;s.r2o=r2;s.r3o=r3;S.flip()}
 const o1=clampv((s.run?s.hz:0)/s.mHz*10,0,10),o2=clampv((s.i||0)/VAMP[s.hp]*20,0,20);if(Math.abs(o1-(s.o1||0))>.01)s.o1=o1;if(Math.abs(o2-(s.o2||0))>.02)s.o2=o2}
