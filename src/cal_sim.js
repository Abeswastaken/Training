/* ============ Calibrating a pneumatic thermostat: the model, without drawing ============
 CALM.U        five thermostats with the numbers from their makers' sheets (the sources are in ctl_cal.js)
 CALM.job      a work order: thermostat, room, what is wrong with it (kind), what the people in the room say
 CALM.step     time goes by: the strip cools down after your hands, the branch fills or empties
 CALM.want     the pressure the thermostat asks for right now. settled: the same with cool hands and the dial at the room temperature
 CALM.check    what somebody would look at who checks the work afterwards
 kind: cal out of calibration, none nothing wrong, sens throttling range or sensitivity in the wrong place, restr restrictor shut by dirt, slow half shut,
       noz nozzle shut by dirt, main main air too low, therm the thermometer on the thermostat reads wrong */
const CALM={};
(M=>{
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),abs=Math.abs;M.cl=cl;
/* main: pressure on the job, ok: the range that will do. sens: lowest and highest, psi per degree (tr: the slide is marked in degrees per 10 psi). dir: which way the screw goes, +1 = clockwise raises the branch.
   need: what has to be open before the gauge goes in. th: has a thermometer you can turn */
M.U={
tp970:{n:"Honeywell TP970",model:{DA:"TP970A",RA:"TP970B"},main:18,ok:[17,19],tgt:8,tol:1,tr:1,list:[2,3,4,5,6,8,10],dir:-1,th:1,dial:[60,90],kinds:["cal","none","sens","restr","slow","noz","main","therm"]},
tp971:{n:"Honeywell TP971",model:{DA:"TP971A"},main:13,ok:[12.5,13.5],night:18,okN:[17.5,18.5],tgt:8,tol:1,tr:1,list:[2,3,4,5,6,8,10],dir:-1,th:1,dial:[60,90],dn:1,kinds:["cal","none","restr","noz","therm"]},
t4002:{n:"Johnson Controls T-4002",model:{DA:"T-4002",RA:"T-4002"},main:20,ok:[18,22],mid:1,tol:.5,list:[1,1.5,2,2.5,3,3.5,4],dir:1,dial:[55,85],kinds:["cal","none","sens","restr","slow","noz","main"]},
th192:{n:"Siemens (Powers) TH 192",model:{DA:"TH 192 S",RA:"TH 192 S"},main:18,ok:[18,25],tgt:7.5,tol:.5,list:[1,1.5,2,2.5,3,3.5,4],dir:1,th:1,thru:1,dial:[45,85],kinds:["cal","none","sens","restr","slow","noz","main","therm"]},
tk:{n:"TK-1001 / TK-1101",model:{DA:"TK-1001",RA:"TK-1101"},main:15,ok:[14,16],tgt:8,tol:1,tr:1,list:[2,3,4,5,6,8,10],dir:-1,port:1,dial:[55,85],kinds:["cal","none","sens","restr","slow","noz","main"]}};
M.night=S=>!!M.U[S.id].dn&&S.main>=15.5;
/* throttling range (degrees for 10 psi) and sensitivity (psi per degree) are the same thing written two ways */
M.val=(U,s)=>U.tr?10/s:s;M.sens=(U,v)=>U.tr?10/v:v;
/* what the thermostat runs, and the range of its spring */
const RUN={DA:[["a normally open hot water valve",[[3,7],[4,8],[5,10]]],["a normally closed chilled water valve",[[8,12],[8,13],[9,13]]]],RA:[["a normally closed hot water valve",[[3,7],[4,8],[5,10]]],["a normally open chilled water valve",[[8,12],[8,13],[9,13]]]]};
const ROOMS=["Room 214","The reading room","Exam room 3","The break room","Office 108","The music room","Suite 330","The copy room","Classroom 12","The mail room"];
const SAY={cold:["It's always cold in here.","We're wearing coats at our desks.","It never gets warm enough."],hot:["It's way too warm in here.","We had to open a window again.","It's stuffy and hot, all day."],swing:["First it's too hot, then it's too cold. All day long."],drift:["Cold in the morning, hot in the afternoon."],pm:["Nobody has looked at this one in years. Please check it.","It's on the list for the yearly check."],night:["The heat never sets back at night.","It's freezing in here until ten."]};
M.job=(id,kind,rnd=Math.random)=>{const U=M.U[id],pick=l=>l[Math.floor(rnd()*l.length)],sgn=()=>rnd()<.5?-1:1,r=(a,b)=>a+rnd()*(b-a),act=pick(Object.keys(U.model)),d=act==="RA"?-1:1,[runs,sp]=pick(RUN[act]),spring=pick(sp);
 const js=2.5,jobSens=rnd()<.7?js:M.sens(U,pick(U.tr?[3,5]:[2,3])),S={id,act,kind,where:pick(ROOMS),runs,spring,tgt:U.mid?(spring[0]+spring[1])/2:U.tgt,jobSens,sens:jobSens,off:0,offN:0,main:U.main,restr:1,noz:1,thErr:0,warm:0,cover:true,gauge:false,port:false,p:0,t:0,turn:0,turnN:0,sk:sgn()*r(1,2),used:{},saw:{},lost:0};
 let e=0,say;/* e: how far the room is off its setpoint. More branch air than there should be makes a room colder with DA and warmer with RA */
 if(kind==="cal"){S.off=sgn()*r(3,6.5);if(U.dn){if(rnd()<.35)S.off*=.1;S.offN=sgn()*r(3,6.5);if(rnd()<.25&&abs(S.off)>2)S.offN*=.1}e=-d*S.off/S.sens;if(rnd()<.2||abs(e)<.7)say=abs(e)<.7&&U.dn?pick(SAY.night):pick(SAY.pm)}
 else if(kind==="none"){S.off=sgn()*r(0,.35);S.offN=sgn()*r(0,.35);if(rnd()<.5){e=r(-.4,.4);say=pick(SAY.pm)}else e=sgn()*r(2.5,4)}
 else if(kind==="sens"){const v=M.val(U,jobSens),bad=U.tr?v<5&&rnd()<.5?10:2:rnd()<.5?1:4;S.sens=M.sens(U,bad);S.off=sgn()*r(1.5,3);e=sgn()*r(.8,1.6);say=pick(S.sens>jobSens?SAY.swing:SAY.drift)}
 else if(kind==="restr"){S.restr=0;e=d*r(3,4.5)}
 else if(kind==="slow"){S.restr=.03;e=sgn()*r(.6,1.4);say=pick(SAY.swing)}
 else if(kind==="noz"){S.noz=0;e=-d*r(3,4.5)}
 else if(kind==="main"){S.main=Math.round(r(4.4,5.6)*2)/2;e=d*r(2,3)}
 else if(kind==="therm"){S.thErr=sgn()*r(3,4.5);e=r(-.4,.4)}
 if(kind==="restr"||kind==="noz"||kind==="main")S.off=sgn()*r(0,2.6);
 S.sp=Math.round(cl(r(70,75),70.6-Math.min(0,e),78.5-Math.max(0,e)));S.spN=U.dn?Math.round(r(60,65)):0;S.dial=S.sp;S.dialN=S.spN||S.sp;S.room=Math.round((S.sp+e)*10)/10;S.e=e;
 if(kind==="therm")say=`We set it to ${S.sp}, and it says ${Math.round(S.room+S.thErr)}. Is it broken?`;
 S.say=say||pick(e<0?SAY.cold:SAY.hot);S.p=M.want(S);S.off0=S.off;S.offN0=S.offN;return S};
M.want=(S,o={})=>{const n=o.night??M.night(S),main=o.main??S.main;if(main<1||S.restr<.01)return 0;if(!S.noz)return main;
 const T=S.room+(o.cool?0:S.warm),dial=o.dial??(n?S.dialN:S.dial);return cl(S.tgt+(S.act==="RA"?-1:1)*S.sens*(T-dial)+(n?S.offN:S.off),0,main)};
M.settled=(S,night)=>M.want(S,{cool:1,dial:S.room,night,main:M.U[S.id].dn?night?18:13:S.main});
M.inBand=(S,night)=>abs(M.settled(S,night)-S.tgt)<=M.U[S.id].tol+.05;
/* the thermostat's own thermometer */
M.pointer=S=>S.room+S.warm*.7+S.thErr;
M.step=(S,dt)=>{S.t+=dt;S.warm*=Math.exp(-dt/75);if(S.warm<.02)S.warm=0;const w=M.want(S),up=w>S.p,tau=S.restr<.01?1.5:up?(S.restr<.5?50:1.3):(S.restr<.5?9:1);S.bleed=!up&&S.p-w>.25;S.p+=(w-S.p)*(1-Math.exp(-dt/tau));if(abs(w-S.p)<.005)S.p=w;
 /* a reading counts when the needle rests, the hands are gone and the dial is at the room temperature */
 const n=M.night(S);if(S.gauge&&S.warm<.25&&abs(w-S.p)<.15&&abs((n?S.dialN:S.dial)-S.room)<=.5)S.saw[n?"n":"d"]=true};
/* read at rest, with cool hands and the dial at the room temperature, and in the band */
M.done=(S,night)=>!!S.saw[night?"n":"d"]&&M.inBand(S,!!night);
/* ---------- what your hands do ---------- */
const hand=(S,w)=>{S.warm=Math.min(2.8,S.warm+w)};
M.cover=S=>{S.cover=!S.cover;hand(S,S.cover?.4:1.6)};
M.canGauge=S=>{const U=M.U[S.id];return S.gauge||((!S.cover||U.thru)&&(!U.port||S.port))};
M.gauge=S=>{if(!M.canGauge(S))return false;S.gauge=!S.gauge;hand(S,.5);return true};
M.port=S=>{if(S.cover||S.gauge)return false;S.port=!S.port;hand(S,.3);return true};
M.setDial=(S,v,night)=>{const U=M.U[S.id],k=night?"dialN":"dial";v=cl(v,...(night?[55,85]:U.dial));if(v===S[k])return;S[k]=v;if(!S.cover)hand(S,.04)};
/* n: eighths of a turn, + is clockwise. One eighth is about 1 psi */
M.turn=(S,n,night)=>{if(S.cover)return false;const d=n*M.U[S.id].dir,k=night?"offN":"off",e=abs(S[k]);if(night){S.offN+=d;S.turnN+=n;S.saw.n=false}else{S.off+=d;S.turn+=n;S.saw.d=false}hand(S,.1);S.lost=!S.noz||S.restr<.01||!!night!==M.night(S)||S.main<S.tgt-1?S.lost+1:0;S.away=abs(S[k])>e?(S.away||0)+abs(n):0;return true};
M.setSens=(S,v)=>{if(S.cover||v===S.sens)return false;const c=(v-S.sens)*S.sk;S.off+=c;S.offN+=c;S.sens=v;S.saw={};hand(S,.3);return true};
M.setTherm=(S,v)=>{if(S.cover)return false;S.thErr=v;return true};
M.clean=S=>{if(S.cover)return false;if(!S.used.noz)S.used.noz=S.noz?"good":"bad";S.noz=1;S.lost=0;S.saw={};hand(S,.8);return true};
M.newRestr=S=>{if(S.cover)return false;if(!S.used.restr)S.used.restr=S.restr<.5?"bad":"good";S.restr=1;S.lost=0;S.saw={};hand(S,.8);return true};
M.setMain=(S,v)=>{S.main=cl(v,0,25)};
/* ---------- looking it over at the end: [right or not, what is seen] ---------- */
const f1=x=>x.toFixed(1),F="\u00b0F";
M.sensT=(U,s)=>U.tr?`${+(10/s).toFixed(1)}${F}`:`${+s.toFixed(2)} psi per ${F}`;
M.check=S=>{const U=M.U[S.id],o=[],lo=+(S.tgt-U.tol).toFixed(1),hi=+(S.tgt+U.tol).toFixed(1);
 if(U.dn)o.push([S.main>=U.ok[0]&&S.main<=U.ok[1],`Main air is back at day pressure, ${U.main} psi (now ${f1(S.main)})`]);else o.push([S.main>=U.ok[0]&&S.main<=U.ok[1],`Main air ${f1(S.main)} psi. The job calls for ${U.ok[0]} to ${U.ok[1]}`]);
 if(S.restr<.01)o.push([false,"The branch has no air, whatever the dial says"]);else if(S.restr<.5)o.push([false,"The needle takes minutes to come up"]);if(!S.noz)o.push([false,"The branch stays at main air pressure, whatever the dial says"]);
 for(const n of U.dn?[0,1]:[0]){const v=M.settled(S,!!n),w=U.dn?n?"Night: ":"Day: ":"";o.push(S.saw[n?"n":"d"]?[M.inBand(S,!!n),`${w}${f1(v)} psi with the dial at the room temperature and cool hands. ${lo} to ${hi} is right`]:[false,`${w}${w?"n":"N"}obody has read the gauge yet with the dial at the room temperature, cool hands and the needle at rest`])}
 if(!U.dn||abs(S.sens-S.jobSens)>.05)o.push([abs(S.sens-S.jobSens)<.05,`${U.tr?"Throttling range":"Sensitivity"} ${M.sensT(U,S.sens)}. The drawing says ${M.sensT(U,S.jobSens)}`]);
 if(U.th)o.push([abs(S.thErr)<=1,`Its thermometer reads ${f1(S.room+S.thErr)}${F}, yours ${f1(S.room)}${F}`]);
 if(U.dn)o.push([abs(S.dial-S.sp)<=.5&&abs(S.dialN-S.spN)<=.5,`Dials at ${S.dial}${F} for the day and ${S.dialN}${F} for the night. The job says ${S.sp} and ${S.spN}`]);else o.push([abs(S.dial-S.sp)<=.5,`Dial at ${S.dial}${F}. The job says ${S.sp}`]);
 o.push([!S.gauge&&S.cover&&!S.port,S.gauge?"The gauge is still in":S.port?"The test point screw is still open: air leaks out":S.cover?"Gauge off, cover on":"The cover is still off"]);return o};
M.pass=S=>M.check(S).every(c=>c[0]);
})(CALM);
