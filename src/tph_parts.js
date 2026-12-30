/* ============ 3-PHASE PAGE: its own parts, added to those of the Wiring Board ============
 wire_parts.js explains how a part is written down. New here:
  btn      the buttons of a station, in the order of their places in KNOB. p.st.in is the one that is held
  pw:1     on an element: it belongs to the power circuit, and the schematic (tph_lad.js) draws it there and not in the control ladder
 Stacked parts wire straight down: the three legs always come in and go out at x = 30, 70 and 110.
 A service is written as three legs to ground, volts and degrees. Leg B of the 240 V delta is the high leg: 208 V to ground. */
const L123=["1","2","3"];
const SVC={208:{n:"208Y/120 V",legs:[[120,0],[120,-120],[120,120]]},240:{n:"240 V delta with a high leg",legs:[[120,0],[207.85,-90],[120,180]]},480:{n:"480Y/277 V",legs:[[277.1,0],[277.1,-120],[277.1,120]]}};
/* the three legs as they are right now. l1 l2 l3: how much of its volts a leg has. rev: two of them were swapped outside.
 turn: the panel was hooked up one or two places further on, in the same order. pri: one line on the high side of a delta-wye transformer bank is open. One winding still has its full volts, the other two share the same volts between them, so they get half, turned around */
const legsOf=s=>{let l=SVC[s.v].legs.map(q=>q.slice());if(s.turn)l=l.slice(s.turn).concat(l.slice(0,s.turn));if(s.rev)l=[l[2],l[1],l[0]];if(s.pri)l=l.map(([v,d],i)=>i?[v/2,180]:[v,0]);return l.map(([v,d],i)=>[v*(s["l"+(i+1)]==null?1:s["l"+(i+1)]),d])};

/* ---------- motors ----------
 The shape of six real ones, fitted to the test sheets of Baldor EM3558T, EM3611T, EM3615T, EM3774T, EM2334T and EM4110T: amps, no-load amps, starting amps, torque and speed.
 a: full load amps at 460 V, w: speed of its shaft, q: its windings and rotor for MOT3 (parts of volts over amps) */
const HP3={
 2:{a:2.6,w:1750,q:{r1:.0638,x1:.0462,xm:2.036,gc:.0285,r2:.0301,x2:.117,kr:.335,kx:.5,p:.6}},
 3:{a:4.2,w:1761,q:{r1:.0367,x1:.061,xm:1.665,gc:.0337,r2:.0267,x2:.077,kr:.153,kx:.315,p:.6}},
 5:{a:6.7,w:1755,q:{r1:.0363,x1:.065,xm:1.932,gc:.0415,r2:.0297,x2:.107,kr:.047,kx:.5,p:.6}},
 10:{a:12.3,w:1763,q:{r1:.0308,x1:.061,xm:2.56,gc:.0336,r2:.0227,x2:.143,kr:.26,kx:.5,p:1.3}},
 20:{a:24,w:1772,q:{r1:.0183,x1:.0633,xm:2.235,gc:.0245,r2:.0167,x2:.0856,kr:.729,kx:.421,p:.621}},
 40:{a:48,w:1777,q:{r1:.0163,x1:.068,xm:2.206,gc:.0176,r2:.0142,x2:.101,kr:1.1,kx:.364,p:1.3}}};
/* a 460 V motor in 230 V is wound for twice the amps, one for 200 V for 2.3 times */
const ampsHp=(hp,v)=>HP3[hp].a*({460:1,230:2,200:2.3})[v];
/* what a motor turns. t: seconds times its torque to bring it up to speed, f: part of the full load torque it takes */
const DR3={fan:{n:"a fan",t:5,f:.8},pump:{n:"a pump",t:.8,f:.82},tower:{n:"a cooling tower fan",t:9,f:.72},bare:{n:"nothing",t:.22,f:0}};
const M3S=new Map();
/* join: how its phases are made up of what comes out of the frame. "y" wye inside, "d" six leads, made for delta, "n" nine leads */
const motM=(hp,v,join,dr,sat)=>{const k=[hp,v,join,dr,(sat||1).toFixed(2)].join();if(!M3S.has(k)){const h=HP3[hp],a=ampsHp(hp,v),W=hp*746,T0=W/(h.w/1800);M3S.set(k,MOT3.of(join==="d"?v:v/Math.sqrt(3),join==="d"?a/Math.sqrt(3):a,{W,T:T0,J:DR3[dr].t*T0,rub:.02*T0},sat?{...h.q,xm:h.q.xm/sat}:h.q))}return M3S.get(k)};
/* far too many volts on a winding drive its iron into saturation: it takes a flood of amps even without a load. sat: how many times more than the test sheet says */
const iron3=(p,S,e)=>{const s=p.st,[[f]]=MOT3.g(e.M,s.w||0),[v]=MOT3.field(e.P,e.Vp),x=cx.abs(f)*cx.abs(v)/e.M.v/(e.M.fq||1),k=Math.log(s.sat||1),/* the last bit goes, too, when the volts are fine again */n=x<1.18&&k<.15?0:Math.round((k+.4*(Math.log(x>1.2?1+25*(x-1.2):1)-k))*10)/10;
 if(Math.abs(n-k)>.05){s.sat=n>.05?Math.exp(n):0;S.flip()}};
const load3=p=>{const s=p.st,q=DR3[s.dr],f=s.belt==="gone"?.01:(s.f||q.f)*(s.belt==="slip"?.45:1);return M=>{const n=M.W/M.T;return w=>M.T*(f*(w/n)**2*(w<0&&s.dr==="fan"?1.3:1)+(s.brg===true?.55:s.brg||0))}};/* brg: a bad bearing, as a number how tight */
/* the amps of every coil next to what it can carry for good */
const coilX=e=>Math.max(...e.P.map((q,i)=>cx.abs(e.Ip[i])/((e.M.top||e.M.a)*q.s)));
/* what somebody beside it notices. hum: it draws a lot and doesn't get going, brk: it still turns the old way against a field that was turned around. w: its speed before this step */
const feel3=(s,w,big,dt)=>{const n=s.w||0,g=dt>0?(Math.abs(n)-Math.abs(w))/dt:0;s.hum=big&&Math.abs(n)<.2&&Math.abs(g)<.01;s.brk=big&&Math.abs(n)>.02&&g<-.02};
/* time for one motor: its speed, its heat, and the smoke. The name of the point behind a broken winding is _x: nothing is joined to it */
const step3=(p,S,B,load)=>{const s=p.st,e=S.e(p,"m"),x=coilX(e);iron3(p,S,e);const M=e.M,w=s.w||0;spin3(p,S,B,e,load(M));feel3(s,w,x>2.2,S.dt);s.h=heatUp(s.h||0,x,S.dt,600);
 if(!s.burnt&&s.h>=2){s.burnt=true;s.wo=s.wo||1;s.gr=s.gr||900;S.flip();B.say("Smoke. The windings of the motor burned out.","bad")}};
const vis3=p=>{const s=p.st,w=s.w||0;return (Math.abs(w)>.45?w>0===(s.ar!==-1)?"turning the way its arrow points":"turning against its arrow":s.hum?"hums, but doesn't turn":Math.abs(w)>.03?"slowing down":s.burnt?"burnt":"standing still")+(s.belt==="gone"?", its belt is gone":s.belt==="slip"?", its belt squeals":"")+(s.felt?`, by hand its shaft ${s.stuck?"doesn't move":s.brg?"feels rough and stiff":"turns freely"}`:"")};
const DO3=[["Turn the shaft by hand",p=>{p.st.felt=true},p=>!p.st.felt&&Math.abs(p.st.w||0)<.05,1],["Put on a new belt",p=>{p.st.belt="";p.st.felt=false},p=>!!p.st.belt,1]];
const SETM=[["hp","Size",[2,3,5,10,20,40],"hp"],["dr","It turns",["fan","pump","tower","bare"],v=>DR3[v].n]];
/* coils to the leads that come out. One that is broken inside goes to a point that nothing else touches. shk: how many of the turns of coil sht are shorted, .04 is 4 % */
const coils=(s,l)=>l.map((q,i)=>s.wo===i+1?[q[0],"_x",q[2],q[3]]:s.sht===i+1?[q[0],q[1],q[2],q[3]||1,s.shk||.04]:q);
/* where a motor, what it drives and its open conduit box sit. m: the motor beside a fan with a belt, o: a motor that drives nothing, [x,y,r].
 l: the fan, pump or propeller. k: a motor behind its pump or propeller, [x of its fan cover, r]. b: [x,y,w,h, x,y of the hole the leads come through] */
const M3AT={side:{m:[196,136,31],o:[112,98,46],l:[72,98,58],k:[214,31],b:[206,34,56,92,216,80]},top:{m:[62,124,34],o:[78,124,42],l:[196,106,58],k:[26,31],b:[12,6,118,52,70,50]},
 m6:{m:[56,126,35],o:[132,126,42],l:[196,126,52],k:[22,31],b:[12,6,240,54,132,50]},m9:{m:[60,126,35],o:[150,126,42],l:[216,126,52],k:[30,31],b:[12,6,276,54,150,50]}};
const m3at=(k,s)=>M3AT[k==="m3"?s.top?"top":"side":k];
/* bare metal of the frame: the bolt on its foot */
const shAt=(k,s)=>{const {m,o,l,k:q}=m3at(k,s),d=s.dr;if(d==="pump"||d==="tower"){const x0=l[0]+(q[0]>l[0]?20:-20);return ["SH",Math.round(x0+Math.sign(q[0]-x0)*Math.max(26,Math.abs(q[0]-x0)*.62)),Math.round(l[1]+(d==="pump"?l[2]*.86+8:l[2]+3)-6),"","p"]}const c=d==="bare"?o:m;return ["SH",Math.round(c[0]-c[2]*1.03),Math.round(c[1]+c[2]+3.5),"","p"]};
const frame3=(p,c,t)=>{c.z("SH","gnd",{r:.01,x:0,pw:1});if(p.st.gr)c.z(t||"T1","gnd",{r:p.st.gr,x:0,k:"gr",pw:1});/* two of its phases touch */if(p.st.pp)c.z("T1","T2",{r:p.st.pp,x:0,k:"pp",pw:1})};

/* ---------- names for the drawing: "Contactor F" is F, "Contactor 2" is 2M ---------- */
const tag3=(p,d="M")=>{const m=/(?:^|\s)([A-Z0-9]{1,4})$/.exec(p.label||"");return m?/^\d+$/.test(m[1])?m[1]+d:m[1]:d};
/* the contactor on the other side of a mechanical interlock: the nearest one that has it too */
const mate3=(p,B)=>{let m=null,d=1e9;if(p.st.mi)B.parts.forEach(q=>{if(q!==p&&q.type==="cont3"&&q.st.mi){const r=Math.hypot(q.x-p.x,q.y-p.y);if(r<d){d=r;m=q}}});return m};
/* a button is down while a finger is on it, or when it was left pressed */
const dn3=(s,b)=>s.in===b||s.keep===b;
const fuses3=l=>l.length<2?"Fuse "+l[0]:`Fuses ${l.slice(0,-1).join(", ")} and ${l[l.length-1]}`;
const shut3=p=>!!(p.st.in||p.st.weld||p.st.push);
/* line to line volts at three terminals, what is wrong with them, and which way round they come */
const three=(p,S,B)=>{const v=[["L1","L2"],["L2","L3"],["L3","L1"]].map(([a,b])=>S.v(p,a,b)),av=(v[0]+v[1]+v[2])/3,un=av>1?100*Math.max(...v.map(x=>Math.abs(x-av)))/av:0,q=["L1","L2","L3"].map(t=>B.phasor(tkey(p.id,t))||[0,0]);
 const seq=k=>cx.abs(cx.add(q[0],cx.add(cx.mul(TURN[k],q[1]),cx.mul(TURN[3-k],q[2]))))/3;return {v,av,un,rev:seq(1)<seq(2)}};

Object.assign(T,{
/* ---------- power ---------- */
panel3:{name:"Breaker panel, 3-phase",short:"Panel",cat:"Power",w:210,h:150,lab:[105,-8],inner:["_a","_b","_c"],
 terms:[["L1",30,150,"L1"],["L2",70,150,"L2"],["L3",110,150,"L3"],["N",150,150,"N"],["G",180,150,"G"]],
 init:()=>({on:true,amps:40,v:480,h:0}),set:[["amps","Breaker",[15,20,25,30,35,40,45,50,60,70,80,90,100,125,150],"A"],["v","Service",[208,240,480],v=>SVC[v].n]],
 el(p,c){const s=p.st;legsOf(s).forEach(([v,d],i)=>{const a="_"+"abc"[i],b="L"+(i+1);if(v>1)c.src(a,"gnd",v,d,.02,.02,{k:"s"+(i+1),pw:1});c.sw(a,b,s.on&&s.lost!==b,{r:+s["r"+(i+1)]||RON,k:"b"+(i+1),sym:"brk",pw:1})});c.z("N","gnd",{r:.01,x:0});c.z("G","gnd",{r:.005,x:0})},
 step(p,S,B){const s=p.st;if(!s.on)return;const x=Math.max(...L123.map(n=>S.i(p,"b"+n)))/s.amps;s.h=heatUp(s.h||0,x,S.dt,60);if(x>9||s.h>1.35){s.on=false;s.trip=true;s.was=x*s.amps;s.h=0;S.flip();B.say(brkTxt("The",x),"bad")}},
 vis:p=>p.st.trip?"tripped":p.st.on?"on":"off",flip:p=>{const s=p.st;s.on=!s.on;s.trip=false;s.h=0}},
disc3:{name:"Disconnect, 3-pole",short:"Disconnect",cat:"Power",w:140,h:130,lab:[70,-8,null],
 terms:[["L1",30,0,"L1"],["L2",70,0,"L2"],["L3",110,0,"L3"],["T1",30,130,"T1"],["T2",70,130,"T2"],["T3",110,130,"T3"]],init:()=>({on:true}),
 el(p,c){const s=p.st;L123.forEach(n=>c.sw("L"+n,"T"+n,(s.on||s["w"+n])&&!s["o"+n],{k:"d"+n,sym:"no",nm:"DISC",pw:1}))},
 vis:p=>p.st.on?"on":"off",flip:p=>{p.st.on=!p.st.on}},
fdisc3:{name:"Fused disconnect, 3-pole",short:"Fused disconnect",cat:"Power",w:140,h:170,lab:[70,-8,null],
 terms:[["L1",30,0,"L1"],["L2",70,0,"L2"],["L3",110,0,"L3"],["T1",30,170,"T1"],["T2",70,170,"T2"],["T3",110,170,"T3"],["P1",30,82,"","p"],["P2",70,82,"","p"],["P3",110,82,"","p"]],
 init:()=>({on:true,amps:25,h1:0,h2:0,h3:0}),set:[["amps","Fuses",[3,5,6,10,15,20,25,30,35,40,45,50,60,70,80,90,100],"A"]],
 el(p,c){const s=p.st;L123.forEach(n=>{c.sw("L"+n,"P"+n,(s.on||s["w"+n])&&!s["o"+n],{k:"d"+n,sym:"no",nm:"DISC",pw:1});c.sw("P"+n,"T"+n,!s["b"+n],{r:.003,k:"f"+n,sym:"fuse",nm:"F"+n,pw:1})})},
 /* time-delay fuses: they carry five times their amps for 10 seconds, so a motor can start */
 step(p,S,B){const s=p.st,l=[];L123.forEach(n=>{if(s["b"+n])return;const x=S.i(p,"f"+n)/s.amps;s["h"+n]=heatUp(s["h"+n]||0,x,S.dt,150);if(x>13||s["h"+n]>1.6){s["b"+n]=true;l.push(n);S.flip()}});if(l.length)B.say(`${fuses3(l.map(n=>"F"+n))} in the disconnect blew.`,"bad")},
 vis:p=>p.st.on?"on":"off",flip:p=>{p.st.on=!p.st.on},do:[["Put in new fuses",p=>{L123.forEach(n=>{p.st["b"+n]=false;p.st["h"+n]=0})},p=>L123.some(n=>p.st["b"+n]),1]]},
fh2:{name:"Fuse block, two fuses",short:"Primary fuses",cat:"Power",w:100,h:110,lab:[50,-8],
 terms:[["1",30,0,"1"],["3",70,0,"3"],["2",30,110,"2"],["4",70,110,"4"]],init:()=>({amps:1,h1:0,h2:0}),set:[["amps","Fuses",[.5,1,2,3,5],"A"]],
 el(p,c){const s=p.st;c.sw("1","2",!s.b1,{r:.4,k:"f1",sym:"fuse",nm:"FU1"});c.sw("3","4",!s.b2,{r:.4,k:"f2",sym:"fuse",nm:"FU2"})},
 step(p,S,B){const s=p.st,l=[];[1,2].forEach(n=>{if(s["b"+n])return;const x=S.i(p,"f"+n)/s.amps;s["h"+n]=heatUp(s["h"+n]||0,x,S.dt,40);if(x>18||s["h"+n]>1.6){s["b"+n]=true;l.push("FU"+n);S.flip()}});if(l.length)B.say(`${fuses3(l)} blew.`,"bad")},
 /* the body of these fuses is paper or ceramic: nothing to see */
 vis:()=>"",do:[["Put in new fuses",p=>{const s=p.st;s.b1=s.b2=false;s.h1=s.h2=0},p=>p.st.b1||p.st.b2,1]]},
fh1:{name:"Fuse block, one fuse",short:"Control fuse",cat:"Power",w:60,h:110,lab:[30,-8],
 terms:[["1",30,0,"1"],["2",30,110,"2"]],init:()=>({amps:1.25,h1:0}),set:[["amps","Fuse",[1,1.25,2,3,5],"A"]],
 el(p,c){c.sw("1","2",!p.st.b1,{r:.12,k:"f1",sym:"fuse",nm:"FU3"})},
 step(p,S,B){const s=p.st;if(s.b1)return;const x=S.i(p,"f1")/s.amps;s.h1=heatUp(s.h1||0,x,S.dt,40);if(x>14||s.h1>1.6){s.b1=true;S.flip();B.say("The control fuse blew.","bad")}},
 vis:()=>"",do:[["Put in a new fuse",p=>{p.st.b1=false;p.st.h1=0},p=>p.st.b1,1]]},
/* two primary windings of 240 V and one of 120 V. One behind the other they are made for 480 V, side by side for 240 V */
cpt:{name:"Control transformer, 100 VA",short:"Control transformer",cat:"Power",w:180,h:120,lab:[90,60,null],
 terms:[["H1",30,0,"H1"],["H3",70,0,"H3"],["H2",110,0,"H2"],["H4",150,0,"H4"],["X1",50,120,"X1"],["X2",130,120,"X2"]],init:()=>({h:0,g:true}),set:[["g","X2",[true,false],v=>v?"grounded":"not grounded"]],
 el(p,c){const s=p.st;[["H1","H2","a"],["H3","H4","b"]].forEach(([a,b,k])=>{const op=s.open===k||s.open==="pri";c.xf(a,b,"X1","X2",.525,op||s.open==="sec"?4e10:12,6,op?0:s["sat"+k]?.05:1.2e-4,{dc:[op?null:22,s.open==="sec"?null:6],k,sym:"xf",nm:"CPT"})});if(s.g)c.sw("X2","gnd",true,{r:.01,k:"g",sym:"wire"})},
 step(p,S,B){const s=p.st;if(s.open)return;const a=S.v(p,"H1","H2"),b=S.v(p,"H3","H4");[["a",a],["b",b]].forEach(([k,v])=>{const on=v>330;if(on!==!!s["sat"+k]){s["sat"+k]=on;S.flip()}});
  const i=cx.abs(cx.add(S.e(p,"a").I2,S.e(p,"b").I2))/.83;s.h=heatUp(s.h||0,Math.max(i,s.sata||s.satb?14:0),S.dt,40);
  if(s.h>60){s.open="pri";s.burnt=true;s.h=0;s.sata=s.satb=false;S.flip();B.say(a>330||b>330?"Smoke. The control transformer burned out: its 240 V windings got 480 V.":"Smoke. The control transformer burned out: too much current for too long.","bad")}},
 vis:p=>p.st.burnt?"burnt":""},
rot3:{name:"Phase rotation tester",short:"Rotation tester",cat:"Power",w:140,h:160,lab:[70,-8],
 terms:[["L1",30,0,"L1"],["L2",70,0,"L2"],["L3",110,0,"L3"]],inner:["_s"],init:()=>({}),
 el(p,c){L123.forEach(n=>c.z("L"+n,"_s",{r:99e3,x:0,dc:null,k:"z"+n,sym:"box",nm:"TESTER",pw:1}))},
 step(p,S,B){const s=p.st,t=three(p,S,B);s.l1=S.v(p,"L1","_s")>60;s.l2=S.v(p,"L2","_s")>60;s.l3=S.v(p,"L3","_s")>60;s.seq=s.l1&&s.l2&&s.l3&&t.un<15?t.rev?"cba":"abc":""},
 vis:p=>p.st.seq==="abc"?"shows L1, L2, L3":p.st.seq==="cba"?"shows L3, L2, L1":[p.st.l1,p.st.l2,p.st.l3].filter(Boolean).length?"shows a lost phase":"dark"},

/* ---------- starters ---------- */
cont3:{name:"Contactor, 3-pole, with auxiliary contacts",short:"Contactor",cat:"Relays",w:210,h:150,lab:[70,64,null],
 terms:[["L1",30,0,"L1"],["L2",70,0,"L2"],["L3",110,0,"L3"],["13",150,0,"13"],["21",180,0,"21"],["T1",30,150,"T1"],["T2",70,150,"T2"],["T3",110,150,"T3"],["14",150,150,"14"],["22",180,150,"22"],["A1",210,50,"A1"],["A2",210,100,"A2"]],
 init:()=>({v:120}),set:[["v","Coil",[24,120,208,240,480],"V"],["mi","Mechanical interlock",[false,true],v=>v?"with the contactor next to it":"none"]],
 /* the coil of a size 1 contactor, 120 V: 230 VA to pull in, 28 VA to hold. The small 24 V kind on rooftop units: 60 and 10 VA */
 coil:v=>{const q=(v/120)**2;return v===24?[7,6.6,18,54.7,6.5]:[44,45,150,492,42].map(x=>x*q)},
 el(p,c){const s=p.st,on=shut3(p),n=tag3(p),z=T.cont3.coil(s.v);L123.forEach(k=>c.sw("L"+k,"T"+k,on&&s["r"+k]!=="open",{r:+s["r"+k]||.002,k:"p"+k,sym:"no",nm:n,pw:1}));
  c.sw("13","14",on&&!s.nof||!!s.now,{k:"a1",sym:"no",nm:n});c.sw("21","22",!on&&!s.ncf||!!s.ncw,{k:"a2",sym:"nc",nm:n});
  if(s.coil!=="open")c.z("A1","A2",s.coil==="short"?{r:z[4]*.06,x:0,k:"coil",sym:"coil",nm:n}:{r:z[on?2:0],x:z[on?3:1],dc:z[4],k:"coil",sym:"coil",nm:n})},
 step(p,S,B){const s=p.st,x=S.v(p,"A1","A2")/s.v,m=mate3(p,B),held=m&&shut3(m);s.vc=x*s.v;s.held=!!held;
  if(s.jam||held||s.coil){if(s.in){s.in=false;S.flip()}}else pullIn(p,S,B,x,.78,.55);
  if(held&&s.push){s.push=false;S.flip()}
  if(s.coil==="open"){s.buzz=false;return}s.buzz=x>.35&&!shut3(p)&&s.coil!=="short";
  /* a coil whose armature can't close keeps drawing its pull-in amps, about eight times what it is made to carry */
  const i=S.i(p,"coil")*(s.v===24?57.6/24:514*(s.v/120)**2/s.v);s.hc=heatUp(s.hc||0,i,S.dt,300);if(x>1.45)s.hc+=S.dt*3*x*x;
  if(s.hc>9.3){s.coil="open";s.burnt=true;s.hc=0;s.buzz=false;S.flip();B.say(x>1.45?`Smoke. The ${s.v} V coil of ${p.label} burned out: too many volts.`:`Smoke. The coil of ${p.label} burned out: its armature couldn't close.`,"bad")}},
 vis:p=>{const s=p.st;return (shut3(p)?"pulled in":s.buzz?"buzzes, but stays out":"out")+(s.burnt?", coil burnt":"")+(!s.cov&&(s.pit||L123.some(k=>s["r"+k]))?", contacts burnt":"")},
 do:[["Push it in with an insulated tool",(p,B)=>{const m=mate3(p,B);if(m&&shut3(m))B.say(`It doesn't move: the mechanical interlock holds it out while ${m.label} is in.`);else p.st.push=true},p=>!shut3(p)],["Let go",p=>{p.st.push=false},p=>p.st.push],["Take off its cover",p=>{p.st.cov=false},p=>p.st.cov,1],["Put its cover back on",p=>{p.st.cov=true},p=>p.st.cov===false]]},
/* three heaters and the contacts they move. The dial is the motor's nameplate amps: it trips at 120 % of that, sooner or later, and a class 10 relay within 10 seconds at 600 % */
ol3:{name:"Overload relay",short:"Overload relay",cat:"Relays",w:210,h:110,lab:[70,58,null],
 terms:[["L1",30,0,"L1"],["L2",70,0,"L2"],["L3",110,0,"L3"],["T1",30,110,"T1"],["T2",70,110,"T2"],["T3",110,110,"T3"],["95",210,10,"95"],["96",210,40,"96"],["97",210,70,"97"],["98",210,100,"98"]],
 init:()=>({dial:12.3,cls:20,man:true,h:0}),set:[["dial","Dial",[2,60,.1,"A"]],["cls","Trip class",[10,20,30]],["man","Reset",[true,false],v=>v?"by hand":"by itself"]],
 el(p,c){const s=p.st;L123.forEach(n=>c.sw("L"+n,"T"+n,s.o!==n,{r:s.loose===n?.55:.01,k:"h"+n,sym:"ol",nm:"OL",pw:1}));c.sw("95","96",!s.trip&&!s.ncf||!!s.ncw,{k:"nc",sym:"nc",nm:"OL"});c.sw("97","98",!!s.trip,{k:"no",sym:"no",nm:"OL"})},
 /* loose: a lug that sits loose makes heat of its own right beside the heater. A short is over before the strips have bent: their heat counts 40 times the dial at most */
 step(p,S,B){const s=p.st,x=Math.max(...L123.map(n=>S.i(p,"h"+n)))/s.dial;s.x=x;s.h=heatUp(s.h||0,Math.min(40,s.loose?x*1.65:x),S.dt,24.3*s.cls);
  if(!s.trip&&s.h>=1.44){s.trip=true;s.was=x;S.flip();B.say(`${p.label} tripped: ${(x*s.dial).toFixed(x*s.dial<20?1:0)} A through it, and its dial says ${s.dial} A.`,"warn")}
  else if(s.trip&&!s.man&&s.h<.6){s.trip=false;S.flip();B.say(`${p.label} has cooled down and reset itself.`)}},
 vis:p=>p.st.trip?"tripped: its yellow flag shows":"its flag is hidden",
 do:[["Push its reset button",(p,B)=>{if(p.st.h>.95)B.say("The reset button doesn't hold: the relay is still hot. Give it a few minutes.");else p.st.trip=false},p=>p.st.trip],["Push its test button",p=>{p.st.trip=true;p.st.test=true},p=>!p.st.trip]]},
tdr:{name:"Timer, on-delay",short:"Timer",cat:"Relays",w:140,h:140,lab:[70,-8],
 terms:[["A1",0,40,"A1"],["A2",0,100,"A2"],["15",140,30,"15"],["18",140,70,"18"],["16",140,110,"16"]],init:()=>({sec:5,v:120,t:0}),
 set:[["sec","Time",[.5,1,1.25,2,3,4,5,6,8,10,15,20,30,45,60,90,120,180,300],"s"],["v","Made for",[24,120,240],"V"]],
 el(p,c){const s=p.st,n=tag3(p,"TR"),d=!!s.done;if(!s.dead)c.z("A1","A2",{r:s.v*s.v/3,x:s.v*s.v/4,dc:null,k:"coil",sym:"coil",nm:n});c.sw("15","18",d&&!s.nof,{k:"no",sym:"tnoU",nm:n});c.sw("15","16",!d&&!s.ncf,{k:"nc",sym:"tncU",nm:n})},
 step(p,S,B){const s=p.st,on=!s.dead&&S.v(p,"A1","A2")>s.v*.75;s.on=on;if(on){if(!s.done){s.t=(s.t||0)+S.dt;B.slow=true;if(s.t>=s.sec-1e-6){s.done=true;S.flip()}}}else{s.t=0;if(s.done){s.done=false;S.flip()}}},
 vis:p=>!p.st.on?"its light is off":p.st.done?"its light is on":"its light blinks: it is timing"},
/* it looks at the three legs and closes a contact when they are good */
pmon:{name:"Phase monitor",short:"Phase monitor",cat:"Safeties",w:170,h:190,lab:[85,-8,null],
 terms:[["L1",30,0,"L1"],["L2",70,0,"L2"],["L3",110,0,"L3"],["1",170,110,"1"],["2",170,150,"2"]],inner:["_s"],init:()=>({un:4,uv:12,dm:.5,df:5,nv:480,f:"",t:0,tf:0,b:0}),
 set:[["nv","Line volts",[208,240,480],"V"],["un","Unbalance at most",[2,20,1,"%"]],["uv","Over and under volts",[2,25,1,"%"]],["df","Waits on a fault",[0,15,1,"s"]],["dm","Waits before it closes",[0,10,.5,"min"]]],
 el(p,c){L123.forEach(n=>c.z("L"+n,"_s",{r:180e3,x:0,dc:null,k:"z"+n,sym:"box",nm:"PM",pw:1}));c.sw("1","2",p.st.on&&!p.st.fail||!!p.st.stuck,{k:"c",sym:"no",nm:"PM"})},
 step(p,S,B){const s=p.st,q=three(p,S,B),n=s.nv;s.m=q.v.map(x=>Math.round(x)).join();s.u=q.un;/* a leg that is gone or two that are swapped: at once. The others wait */
  const f=Math.min(...q.v)<n*.62||q.un>25?"loss":q.rev?"reverse":Math.max(...q.v)>n*(1+s.uv/100)?"high":Math.min(...q.v)<n*(1-s.uv/100)?"low":q.un>s.un?"unbalance":"",quick=f==="loss"||f==="reverse";
  if(q.av<n*.1){s.f="";s.on&&(s.on=false,S.flip());s.b=s.dm*60;s.live=false;return}s.live=true;
  if(f){s.tf+=S.dt;B.slow=true;if(s.tf>=(quick?1:s.df)){if(s.f!==f){s.f=f;B.say(`${p.label}: ${PMF[f]}.`,"warn")}s.b=s.dm*60;if(s.on){s.on=false;S.flip()}}}
  else{s.tf=0;if(!s.on){s.b=Math.max(0,(s.b==null?s.dm*60:s.b)-S.dt);if(s.b<30)B.slow=B.slow||s.b<3;if(s.b<=0){s.on=true;s.f="";S.flip()}}}},
 vis:p=>!p.st.live?"dark":p.st.on?"its green light is on":p.st.f?`its red light is on: ${PMF[p.st.f]}`:"its green light blinks: it waits"},

/* ---------- stations and switches ---------- */
sta2:{name:"Start and stop station",short:"Station",cat:"Controls",w:110,h:150,lab:[55,-8],btn:["start","stop"],
 terms:[["3",0,40,"3"],["4",110,40,"4"],["1",0,110,"1"],["2",110,110,"2"]],init:()=>({}),hold:true,
 el(p,c){const s=p.st;c.sw("3","4",dn3(s,"start")&&!s.f3||!!s.w3,{k:"a",sym:"pbno",nm:"START"});c.sw("1","2",(!dn3(s,"stop")||s.w1)&&!s.f1,{k:"b",sym:"pbnc",nm:"STOP"})},vis:()=>""},
sta3:{name:"Forward, reverse and stop station",short:"Station",cat:"Controls",w:130,h:230,lab:[65,-8],btn:["fwd","rev","stop"],
 terms:[["F3",0,30,"3"],["F4",130,30,"4"],["F1",0,60,"1"],["F2",130,60,"2"],["R3",0,100,"3"],["R4",130,100,"4"],["R1",0,130,"1"],["R2",130,130,"2"],["S1",0,190,"1"],["S2",130,190,"2"]],init:()=>({}),hold:true,
 el(p,c){const s=p.st,f=dn3(s,"fwd"),r=dn3(s,"rev");c.sw("F3","F4",f&&!s.ff,{k:"a",sym:"pbno",nm:"FWD"});c.sw("F1","F2",!f,{k:"an",sym:"pbnc",nm:"FWD"});c.sw("R3","R4",r&&!s.rf,{k:"b",sym:"pbno",nm:"REV"});c.sw("R1","R2",!r,{k:"bn",sym:"pbnc",nm:"REV"});c.sw("S1","S2",!dn3(s,"stop")&&!s.sf||!!s.ws,{k:"s",sym:"pbnc",nm:"STOP"})},vis:()=>""},
hoa:{name:"Hand-Off-Auto switch",short:"Hand-Off-Auto",cat:"Controls",w:120,h:130,lab:[60,-8],
 terms:[["1",0,40,"1"],["2",120,40,"2"],["3",0,90,"3"],["4",120,90,"4"]],init:()=>({at:"auto"}),
 el(p,c){const s=p.st;c.sw("1","2",s.at==="hand"&&!s.hf,{k:"h",sym:"sel",nm:"HAND"});c.sw("3","4",s.at==="auto"&&!s.af,{k:"a",sym:"sel",nm:"AUTO"})},
 flips:p=>["hand","off","auto"].map(k=>[`Turn it to ${k[0].toUpperCase()+k.slice(1)}`,q=>{q.st.at=k},k===p.st.at]),vis:p=>`in ${p.st.at[0].toUpperCase()+p.st.at.slice(1)}`},
sel2:{name:"Run and jog switch",short:"Run-Jog",cat:"Controls",w:110,h:90,lab:[55,-8],terms:[["1",0,45,"1"],["2",110,45,"2"]],init:()=>({at:"run"}),
 el(p,c){c.sw("1","2",p.st.at==="run"&&!p.st.fail||!!p.st.stuck,{k:"c",sym:"sel",nm:"RUN"})},flips:p=>[[p.st.at==="run"?"Turn it to Jog":"Turn it to Run",q=>{q.st.at=q.st.at==="run"?"jog":"run"}]],vis:p=>p.st.at==="run"?"in Run":"in Jog"},
bas:{name:"Building automation contact",short:"Automation contact",cat:"Controls",w:110,h:80,lab:[55,-8],terms:[["1",0,40,"1"],["2",110,40,"2"]],init:()=>({in:true}),
 el(p,c){c.sw("1","2",p.st.in&&!p.st.fail||!!p.st.stuck,{k:"c",sym:"no",nm:"BAS"})},vis:p=>p.st.in?"its light is on":"its light is off",flip:p=>{p.st.in=!p.st.in}},
fstat:{name:"Freezestat, manual reset",short:"Freezestat",cat:"Safeties",w:110,h:90,lab:[55,-8],terms:[["1",0,45,"1"],["2",110,45,"2"]],init:()=>({sp:38}),
 el(p,c){c.sw("1","2",!p.st.open&&!p.st.fail,{k:"c",sym:"tcF",nm:"FREEZE"})},
 step(p,S,B){const s=p.st;if(!s.open&&S.env&&S.env.coil<=s.sp){s.open=true;S.flip();B.say(`${p.label} opened: some of its element is at ${s.sp}°F or colder.`,"warn")}},vis:p=>p.st.open?"its red button has popped out":"its red button is in",
 do:[["Push its reset button",(p,B)=>{if(B.env&&B.env.coil<p.st.sp+8)B.say("The button doesn't stay in: it is still too cold there.");else p.st.open=false},p=>p.st.open]]},
smk:{name:"Duct smoke detector",short:"Smoke detector",cat:"Safeties",w:110,h:90,lab:[55,-8],terms:[["1",0,45,"1"],["2",110,45,"2"]],init:()=>({}),
 el(p,c){c.sw("1","2",!p.st.open&&!p.st.fail,{k:"c",sym:"sd",nm:"SMOKE"})},vis:p=>p.st.open?"its red light is on":"its green light blinks",
 do:[["Spray test smoke",(p,B)=>{p.st.open=true;B.say(`${p.label} found smoke. Its contact opened.`,"warn")},p=>!p.st.open],["Push its reset button",p=>{p.st.open=false},p=>p.st.open]]},
vib:{name:"Vibration switch, manual reset",short:"Vibration switch",cat:"Safeties",w:110,h:90,lab:[55,-8],terms:[["1",0,45,"1"],["2",110,45,"2"]],init:()=>({}),
 el(p,c){c.sw("1","2",!p.st.open&&!p.st.fail,{k:"c",sym:"nc",nm:"VIB"})},vis:p=>p.st.open?"its reset button has popped out":"its reset button is in",
 do:[["Knock on it",(p,B)=>{p.st.open=true;B.say(`${p.label} opened.`,"warn")},p=>!p.st.open],["Push its reset button",p=>{p.st.open=false},p=>p.st.open]]},
afs:{name:"Airflow switch",short:"Airflow switch",cat:"Safeties",w:110,h:100,lab:[55,-8],terms:[["1",0,50,"1"],["2",110,50,"2"]],init:()=>({}),
 el(p,c){c.sw("1","2",p.st.in&&!p.st.fail||!!p.st.stuck,{k:"c",sym:"fsO",nm:"AIR"})},
 step(p,S,B){const s=p.st,q=S.env?S.env.air:0,on=s.in?q>.4:q>.5;if(on!==!!s.in){s.in=on;S.flip();if(!on)B.say(`${p.label} opened: too little air.`)}},vis:()=>""},

/* ---------- motors and what else runs on three phases ---------- */
m3:{name:"Motor, 3 leads",short:"Motor",cat:"Loads",w:270,h:190,lab:[135,206],inner:["_n","_x"],
 /* its conduit box sits on the side, or on top */
 terms:[["T1",270,50,"T1"],["T2",270,80,"T2"],["T3",270,110,"T3"],["SH",164,170,"","p"]],top:[["T1",30,0,"T1"],["T2",70,0,"T2"],["T3",110,0,"T3"]],at:s=>(s.top?T.m3.top:T.m3.terms.slice(0,3)).concat([shAt("m3",s)]),
 init:()=>({hp:10,v:460,dr:"fan",w:0,h:0,top:false}),set:[SETM[0],["v","Made for",[200,230,460],"V"],SETM[1],["top","Conduit box",[false,true],v=>v?"on top":"on the side"]],
 el(p,c){const s=p.st;c.mot3(coils(s,[["T1","_n",0],["T2","_n",1],["T3","_n",2]]),motM(s.hp,s.v,"y",s.dr,s.sat),s.w||0,{k:"m",sym:"mo",nm:"MOTOR",pw:1});frame3(p,c)},
 step(p,S,B){step3(p,S,B,load3(p))},vis:vis3,do:DO3},
m6:{name:"Motor, 6 leads, runs in delta",short:"Motor",cat:"Loads",w:270,h:190,lab:[135,206],inner:["_x"],
 terms:[1,2,3,4,5,6].map((n,i)=>["T"+n,30+40*i,0,"T"+n]).concat([["SH",20,164,"","p"]]),at:s=>T.m6.terms.slice(0,6).concat([shAt("m6",s)]),init:()=>({hp:40,v:460,dr:"fan",w:0,h:0}),set:[SETM[0],["v","Made for",[230,460],v=>v+" V delta"],SETM[1]],
 el(p,c){const s=p.st;c.mot3(coils(s,[["T1","T4",0],["T2","T5",1],["T3","T6",2]]),motM(s.hp,s.v,"d",s.dr,s.sat),s.w||0,{k:"m",sym:"mo",nm:"MOTOR",pw:1});frame3(p,c)},
 step(p,S,B){step3(p,S,B,load3(p))},vis:vis3,do:DO3},
/* nine leads, wye inside. Each phase is two coils. One behind the other for 460 V, side by side for 230 V */
m9:{name:"Motor, 9 leads, 230/460 V",short:"Motor",cat:"Loads",w:300,h:190,lab:[150,206],inner:["_n","_x"],
 terms:[1,2,3,4,5,6,7,8,9].map((n,i)=>["T"+n,30+30*i,0,"T"+n]).concat([["SH",24,164,"","p"]]),/* tags: leads that carry another mark than their number. They lie behind the others, in the order of their marks, so that their place gives nothing away */
 at(s){const l=T.m9.terms.slice(0,9),g=s.tags||{},o=l.filter(q=>!g[q[0]]).concat(l.filter(q=>g[q[0]]).sort((a,b)=>g[a[0]]<g[b[0]]?-1:1));return l.map(q=>[q[0],30+30*o.indexOf(q),q[2],g[q[0]]||q[3]]).concat([shAt("m9",s)])},init:()=>({hp:10,dr:"fan",w:0,h:0}),set:SETM,
 el(p,c){const s=p.st;c.mot3(coils(s,[["T1","T4",0,.5],["T2","T5",1,.5],["T3","T6",2,.5],["T7","_n",0,.5],["T8","_n",1,.5],["T9","_n",2,.5]]),motM(s.hp,230,"y",s.dr,s.sat),s.w||0,{k:"m",sym:"mo",nm:"MOTOR",pw:1});frame3(p,c)},
 step(p,S,B){step3(p,S,B,load3(p))},vis:vis3,do:DO3},
/* Copeland ZP51K3E-TF5, 4 tons, R-410A: 13.6 A at 45/130°F, 9.8 A at 50/100°F, 110 A with a locked rotor */
sc3:{name:"Scroll compressor, 3-phase, 4 tons",short:"Compressor",cat:"Loads",w:160,h:200,lab:[80,84,null],inner:["_n","_1","_2","_3","_x"],
 terms:[["T1",30,0,"T1"],["T2",70,0,"T2"],["T3",110,0,"T3"],["SH",150,150,"","p"]],init:()=>({w:0,h:0}),
 M:()=>M3S.get("sc3")||(M3S.set("sc3",MOT3.of(230/Math.sqrt(3),13.6,{W:4325,T:4446,J:1100,rub:60},{r1:.0398,x1:.0362,xm:2.668,gc:.0259,r2:.0291,x2:.0976,kr:.183,kx:.332,p:.847})),M3S.get("sc3")),
 el(p,c){const s=p.st;c.mot3(coils(s,[["T1","_1",0],["T2","_2",1],["T3","_3",2]]),T.sc3.M(),s.w||0,{k:"m",sym:"mo",nm:"COMP",pw:1});L123.forEach(n=>c.sw("_"+n,"_n",!s.ol,{r:.002,k:"o"+n,sym:"wire",pw:1}));frame3(p,c)},
 /* what it takes depends on the head and hardly on the suction. 1 at 45/130°F, .7 at 50/100°F. The wrong way round it moves nothing */
 load:e=>{const f=e?.03+.93*(e.pd+15)/490+.04*(e.ps+15)/145:.8;return M=>w=>M.T*(w<0?.14:.12+Math.max(0,f-.12)*w*w)},
 step(p,S,B){const s=p.st,e=S.e(p,"m"),i=Math.max(...e.Ip.map(cx.abs)),w0=s.w||0;s.i=i;if(!s.ol)spin3(p,S,B,e,T.sc3.load(S.env)(e.M));else if(s.w){s.w=0;B.moved=true}if(Math.abs(s.w||0)>.02)s.bk=s.w<0;
  feel3(s,w0,i>45,S.dt);/* no gas comes back to cool it when it runs backward or without refrigerant */const hot=Math.abs(s.w||0)>.45&&(s.w<0||S.env&&S.env.lost);s.h=s.ol?s.h*Math.exp(-S.dt/700):hot?s.h+(1.9-s.h)*(1-Math.exp(-S.dt/260)):heatUp(s.h||0,i/24.9,S.dt,100);
  if(!s.ol&&s.h>1.3){s.ol=true;s.w=0;S.flip();B.say(`The protector inside ${p.label.toLowerCase()} opened all three windings: it got too hot.`,"warn")}else if(s.ol&&s.h<.4){s.ol=false;S.flip();B.say(`${p.label} has cooled down and its protector closed again.`)}},
 vis:p=>p.st.hum?"hums, but doesn't start":Math.abs(p.st.w||0)>.45?p.st.w<0?"runs loud and rattling":"running":p.st.ol?"silent, and its shell is hot":"silent"},
/* Carlyle 06E-265, 25 hp, 460 V: 223 A with a locked rotor, 134 A when only the first winding has power, 56 A at most while it runs */
cpw:{name:"Semi-hermetic compressor with two windings",short:"Compressor",cat:"Loads",w:270,h:210,lab:[135,226],inner:["_n","_m","_x"],
 terms:[["T1",30,0,"1"],["T2",70,0,"2"],["T3",110,0,"3"],["T7",150,0,"7"],["T8",190,0,"8"],["T9",230,0,"9"],["SH",244,190,"","p"]],init:()=>({w:0,h:0}),
 M:()=>M3S.get("cpw")||(M3S.set("cpw",MOT3.of(460/Math.sqrt(3),40,{W:24950,T:25670,J:20000,rub:700,top:56},{r1:.035,x1:.1224,xm:2.384,gc:.0178,r2:.0259,x2:.0537,kr:.863,kx:.31,p:.618})),M3S.get("cpw")),
 el(p,c){const s=p.st;c.mot3(coils(s,[["T1","_n",0,.5],["T2","_n",1,.5],["T3","_n",2,.5],["T7","_m",0,.5],["T8","_m",1,.5],["T9","_m",2,.5]]),T.cpw.M(),s.w||0,{k:"m",sym:"mo",nm:"COMP",pw:1});frame3(p,c)},
 /* pistons compress whichever way the shaft turns. The less gas comes back and the lower the head, the less work: r is the compression ratio, the bracket behind it what clearance leaves of a stroke.
 It starts without load, its suction is held back until it is up to speed */
 load:e=>{const s=(e?e.ps:62)+15,r=Math.max(1,((e?e.pd:278)+15)/s),f=s*(r**.1-1)*Math.max(0,1-.05*(r**.91-1))/9.27;return M=>w=>M.T*(.1+.9*Math.abs(w)**6*f)},
 step(p,S,B){const s=p.st;step3(p,S,B,T.cpw.load(S.env));s.i=s.h},vis:p=>p.st.hum?"hums, but doesn't start":Math.abs(p.st.w||0)>.45?"running":p.st.burnt?"burnt":"silent"},
heat3:{name:"Duct heater, 3-phase",short:"Duct heater",cat:"Loads",w:200,h:170,lab:[100,186],
 terms:[["L1",30,0,"L1"],["L2",70,0,"L2"],["L3",110,0,"L3"],["1",200,50,"1"],["2",200,100,"2"]],init:()=>({kw:15,v:480}),set:[["kw","Size",[5,10,15,20],"kW"],["v","Made for",[208,240,480],"V"]],
 el(p,c){const s=p.st,r=3*s.v*s.v/s.kw/1000;[["L1","L2"],["L2","L3"],["L3","L1"]].forEach(([a,b],i)=>{if(s.wo!==i+1)c.z(a,b,{r,x:0,k:"h"+(i+1),sym:"heat",nm:"HEAT",pw:1})});c.sw("1","2",!s.lim&&!s.man&&!s.fail,{k:"lim",sym:"tl",nm:"LIMITS"})},
 step(p,S,B){const s=p.st,r=3*s.v*s.v/s.kw/1000,q=[1,2,3].reduce((a,n)=>a+S.i(p,"h"+n)**2*r,0)/1000,e=S.env;s.q=q;if(!e)return;const t=e.duct;
  if(!s.lim&&t>=150){s.lim=true;S.flip();B.say(`${p.label}: its automatic limit opened. The air is far too hot.`,"warn")}else if(s.lim&&t<=115){s.lim=false;S.flip();B.say(`${p.label}: its automatic limit closed again.`)}
  if(!s.man&&t>=200){s.man=true;S.flip();B.say(`${p.label}: its manual limit opened too.`,"bad")}},
 vis:p=>(p.st.cov?"its elements are out of sight in the duct":p.st.q>1?"its elements glow":"its elements are dark")+(p.st.wo&&!p.st.cov?", and the wire of one of them has burned through":"")+(p.st.man?", its red reset button has popped out":""),do:[["Push the red reset button",(p,B)=>{if(B.env&&B.env.duct>150)B.say("The button doesn't stay in: it is still too hot.");else p.st.man=false},p=>p.st.man],["Open the duct and look at the elements",p=>{p.st.cov=false},p=>p.st.cov,1],["Close the duct again",p=>{p.st.cov=true},p=>p.st.cov===false]]},
cch:{name:"Crankcase heater, 70 W",short:"Crankcase heater",cat:"Loads",w:110,h:60,lab:[55,-8],terms:[["1",0,30,"1"],["2",110,30,"2"]],init:()=>({v:240}),set:[["v","Made for",[240,480],"V"]],
 el(p,c){const s=p.st;if(!s.open)c.z("1","2",{r:s.v*s.v/70,x:0,k:"h",sym:"heat",nm:"CCH"})},step(p,S){p.st.on=S.i(p,"h")*S.v(p,"1","2")>30},vis:p=>p.st.on?"warm":"cold"}
});
const PMF={loss:"a phase is lost",reverse:"the phases are in the wrong order",high:"the volts are too high",low:"the volts are too low",unbalance:"the volts are not balanced"};

/* ---------- the machine around the starter: air, coil, duct, room, water, refrigerant ----------
 e.air    air through the duct, 1 = all of it. A fan that turns backward moves about a third
 e.mix    air temperature that reaches the coil (freezestat), e.duct behind a heater, e.water in a cooling tower
 e.kind   "rtu" rooftop unit, "cooler" walk-in with an R-404A compressor, "tower"; everything else is a fan or a pump */
const PT404=[[-40,4.3],[-30,9.6],[-20,16],[-10,23.6],[0,32.6],[10,43.1],[20,55.3],[30,69.3],[40,85.4],[50,103.6],[60,124.2],[70,147.4],[80,173.4],[90,202.4],[100,234.7],[110,270.4],[120,309.9],[130,353.6],[150,455]];
const psat404=t=>{const a=PT404;t=clampv(t,-40,150);for(let i=1;i<a.length;i++)if(t<=a[i][0]){const [x,p]=a[i-1],[y,q]=a[i];return p+(q-p)*(t-x)/(y-x)}return a[a.length-1][1]};
const envT=o=>newEnv({air:0,mix:58,coil:58,duct:62,water:85,cfm:4000,...(o||{})});
/* clog: how much of its air a fan still gets through the filters */
const moves=p=>{const w=(p.st.w||0)*(p.st.ar||1);return p.st.belt==="gone"?0:(p.st.clog||1)*(p.st.belt==="slip"?.55:1)*(w>0?w/.98:-w*.35/.98)};
/* what a pressure switch feels, and at which of its settings it moves */
const PSWS={hps:["pd","hi","re"],lps:["ps","lo","hi"],lpc:["ps","cin","cout"]};
function mach3(B,dt){const e=B.env,aim={};if(!e)return;const go=(k,tg,tau)=>{aim[k]=[tg,tau,e[k]];e[k]+=(tg-e[k])*(1-Math.exp(-dt/tau))},mot=B.parts.filter(p=>/^m[369]$/.test(p.type)),fans=mot.filter(p=>p.st.dr==="fan"),h=B.ofType("heat3")[0],c=B.ofType("sc3")[0]||B.ofType("cpw")[0];
 e.air=fans.length?Math.max(...fans.map(moves)):e.air;/* no fan, no more cold air from outside */go("coil",e.air>.2?e.mix:Math.max(e.mix+8,50),e.air>.2?25:90);
 if(h){const q=(h.st.q||0)*3412/(1.08*e.cfm),t=62+q/Math.max(e.air,.05);if(Math.abs(t-e.duct)>4&&(h.st.q||0)>.5)B.slow=true;go("duct",Math.min(t,900),e.air>.3?6:e.duct<t?60:200)}
 if(e.kind==="tower"){const f=mot.find(p=>p.st.dr==="tower"),q=f?moves(f):0;go("water",e.wet+(q>.6&&f.st.w>0?7+q*2:24),240);if(e.ice!=null)e.ice=clampv(e.ice+dt*(f&&f.st.w*(f.st.ar||1)<-.4?-1/600:0),0,1)}
 if(c){const run=c.type==="cpw"?Math.abs(c.st.w||0)>.45:(c.st.w||0)>.45,cf=!B.ofType("cfan").length||turning(B,"cfan");
  if(e.kind==="rtu"){const a=clampv(e.air,.05,1.1);go("pd",run?e.lost?30:psat410(e.Tout+(cf?20:66)):psat410((e.Tout+e.room)/2),run?16:34);go("ps",run?e.lost?4:psat410(e.room-20-14/a):psat410((e.Tout+e.room)/2),run?12:32);
   if(e.hold==null)e.room+=dt/3600*(.1*(e.Tout-e.room)-(run&&!e.lost?11*Math.min(1,a):0));else e.room=e.hold}
  else{go("pd",run?psat404(e.Tout+(cf?22:60)):psat404(e.Tout),run?14:60);go("ps",run?e.lost?-2:psat404((e.box||36)-11):Math.min(psat404(e.box||36),e.ps+2),run?9:30);if(e.box!=null)e.box+=dt/3600*(.12*(e.Tout-e.box)-(run?15:0))}
  /* the next step ends where a pressure reaches the setting of a switch, and the one after it is short. So a compressor that goes on and off all the time does it at the same moments, however fast time runs */
  let n=1e9;B.parts.forEach(p=>{const q=PSWS[p.type],a=q&&aim[q[0]];if(a)q.slice(1).forEach(k=>{const l=p.st[k],x=e[q[0]];if((l-a[2])*(l-x)<=0)B.moved=true;else if((a[0]-l)*(l-x)>0)n=Math.min(n,a[1]*Math.log((a[0]-x)/(a[0]-l)))})});if(n<1e8)B.soon=n+.002}}

/* ---------- what the drawing of the board, the cards and the line under the board need to know about them ----------
 volt(p,t) h line voltage and 120 V, l 24 V, null: whatever it is wired to       grp  terminals that switch each other, to find that out
 thin(p,t) a wire on this terminal carries the control circuit, not the motor       fast s screws, n leads joined with a wire nut
 tn  names of terminals that have the same number on them       col(p,t,B) the color of a wire that starts there
 sum(p,B,n) what it does now, [order, sentence]       val(p,B,n) its numbers, [[name, number]]       ctl the two ends of a control circuit
 mean(p,a,b,fn,x,B) what a reading between two of its terminals says, undefined: nothing special */
const LEGC={480:["br","or","ye"],240:["bk","or","bl"],208:["bk","rd","bl"]};
const svcOf=B=>{const p=B.parts.find(q=>q.type==="panel3");return p?p.st.v:480};
const legNo=t=>/^[LTP]\d$/.test(t)?(+t[1]-1)%3:-1,isLeg=t=>legNo(t)>=0;
const amps3=(a)=>{const m=Math.max(...a),d=m-Math.min(...a);return m<.05?"0 A":d<=Math.max(.15,m*.03)?amp(m):a.map(x=>x<.05?"0":x<10?x.toFixed(1):Math.round(x*10)/10).join(" / ")+" A"};
const PLN=["L1","L2","L3"],PTN=["T1","T2","T3"];
/* amps in the three legs, through the heaters of an overload relay */
const legA=(B,k="ol")=>["h1","h2","h3"].map(e=>B.iOf(B.key(k),e));
const mot3Sum=(p,B,n)=>{const s=p.st,w=Math.abs(s.w||0);return [1,s.hum?`${n} <b>hums and doesn't turn</b>`:s.burnt?`${n} is <b>burnt</b>`:w>.45?(s.w<0)!==(s.ar===-1)?`${n} turns <b>backward</b>`:`${n} runs`:w>.03?`${n} is slowing down`:`${n} stands still`]};
/* leads that belong to one winding, or to one star */
const COILS={m6:[["T1","T4"],["T2","T5"],["T3","T6"]],m9:[["T1","T4"],["T2","T5"],["T3","T6"],["T7","T8","T9"]],cpw:[["T1","T2","T3"],["T7","T8","T9"]]};
const motMean=(p,a,b,fn,x,B)=>{if(fn!=="o"||a==="SH"||b==="SH"||a===b)return;const g=COILS[p.type],one=!g||g.some(q=>q.includes(a)&&q.includes(b));if(!one)return x===Infinity?"No way through: these two leads belong to different windings.":"The meter finds a way from one winding to the other through what they are wired to.";
 return x===Infinity?"No way through: a winding is <b>open</b>.":undefined};
const legVolt=(p,a,b,fn,x,B)=>{if(fn!=="v"||!isLeg(a)||!isLeg(b)||a===b)return;const v=svcOf(B);return x>v*1.06||x<v*.94&&x>8?`Between two legs there should be about ${v} V.`:x>8?`${v} V between two legs, as it should be.`:undefined};
const hiLeg=(p,a,b,fn,x,B)=>{if(fn!=="v"||svcOf(B)!==240)return;const g=t=>t==="N"||t==="G",[l,q]=g(a)?[b,a]:[a,b];if(!g(q)||!isLeg(l)||x<30)return;return x>180?"This is the <b>high leg</b>: about 208 V to neutral, while the other two have 120 V. Nothing made for 120 V goes on it.":"120 V to neutral: not the high leg."};
{const contact={fast:"s",volt:()=>null,thin:()=>true},
 mot={fast:"n",volt:()=>"h",thin:()=>false,sum:mot3Sum,mean:motMean},iT=(B,p,l)=>l.map(t=>B.wiresAt(p,t).reduce((s,w)=>s+B.amps(w),0));
Object.entries({
 panel3:{fast:"s",volt:()=>"h",thin:()=>false,mean:(p,...r)=>hiLeg(p,...r)??legVolt(p,...r)},
 disc3:{fast:"s",volt:()=>"h",thin:()=>false,mean:(p,a,b,...r)=>a[0]===b[0]?legVolt(p,a,b,...r):undefined},
 fdisc3:{fast:"s",volt:()=>"h",thin:()=>false,mean:(p,a,b,...r)=>a[0]===b[0]?legVolt(p,a,b,...r):undefined},
 fh2:{fast:"s",volt:()=>"h",thin:()=>true},fh1:contact,
 cpt:{fast:"s",volt:()=>"h",thin:()=>true,ctl:["X1","X2"],val:(p,B)=>[["Control",vlt(B.v(p,"X1","X2"))]]},
 rot3:{fast:"s",volt:()=>"h",thin:()=>true},
 cont3:{fast:"s",volt:(p,t)=>/^[LT]/.test(t)?"h":t[0]==="A"?p.st.v===24?"l":p.st.v===120?"h":null:null,thin:(p,t)=>!/^[LT]/.test(t),grp:[["13","14"],["21","22"]],sum:(p,B,n)=>[0,`${n} is <b>${shut3(p)?"pulled in":"out"}</b>`],val:(p,B,n)=>[[n+" coil",vlt(B.v(p,"A1","A2"))]]},
 ol3:{fast:"s",volt:(p,t)=>/^[LT]/.test(t)?"h":null,thin:(p,t)=>!/^[LT]/.test(t),grp:[["95","96"],["97","98"]],sum:(p,B,n)=>p.st.trip?[0,`${n} has <b>tripped</b>`]:null},
 tdr:{fast:"s",volt:(p,t)=>t[0]==="A"?p.st.v===24?"l":p.st.v===120?"h":null:null,thin:()=>true,grp:[["15","18","16"]],sum:(p,B,n)=>p.st.on?[0,p.st.done?`${n} has <b>timed out</b>`:`${n} is timing`]:null},
 pmon:{fast:"s",volt:(p,t)=>t[0]==="L"?"h":null,thin:()=>true,grp:[["1","2"]],sum:(p,B,n)=>p.st.live&&p.st.f?[0,`${n}: <b>${PMF[p.st.f]}</b>`]:null},
 sta2:{...contact,grp:[["3","4"],["1","2"]],tn:{3:"START 3",4:"START 4",1:"STOP 1",2:"STOP 2"}},
 sta3:{...contact,grp:[["F3","F4"],["F1","F2"],["R3","R4"],["R1","R2"],["S1","S2"]],tn:{F3:"FORWARD 3",F4:"FORWARD 4",F1:"FORWARD 1",F2:"FORWARD 2",R3:"REVERSE 3",R4:"REVERSE 4",R1:"REVERSE 1",R2:"REVERSE 2",S1:"STOP 1",S2:"STOP 2"}},
 hoa:{...contact,grp:[["1","2"],["3","4"]],tn:{1:"HAND 1",2:"HAND 2",3:"AUTO 3",4:"AUTO 4"}},
 sel2:contact,bas:contact,fstat:contact,smk:contact,vib:contact,afs:contact,
 m3:{...mot,val:(p,B,n)=>[[n,amps3(iT(B,p,["T1","T2","T3"]))]]},m6:{...mot,val:(p,B,n)=>[["Each winding",amps3(B.el(p,"m").Ip.map(cx.abs))]]},m9:{...mot,val:(p,B,n)=>[[n,amps3(iT(B,p,["T1","T2","T3"]))]]},
 sc3:{...mot,val:(p,B,n)=>[[n,amps3(iT(B,p,["T1","T2","T3"]))]]},cpw:{...mot,val:(p,B,n)=>[["First winding",amps3(iT(B,p,["T1","T2","T3"]))],["Second winding",amps3(iT(B,p,["T7","T8","T9"]))]]},
 heat3:{fast:"s",volt:(p,t)=>t[0]==="L"?"h":null,thin:(p,t)=>t[0]!=="L",grp:[["1","2"]],sum:(p,B,n)=>[1,`${n} is ${p.st.q>.3?"hot":"cold"}`],val:(p,B,n)=>[[n,amps3(iT(B,p,["L1","L2","L3"]))]]},
 cch:{fast:"n",volt:()=>"h",thin:()=>true}
}).forEach(([k,o])=>{Object.assign(T[k],{col:(p,t,B)=>isLeg(t)?LEGC[svcOf(B)][legNo(t)]:t==="N"||t==="X2"||t==="A2"||t==="96"?"wh":t==="G"?"gn":t[0]==="H"?LEGC[svcOf(B)][+(t==="H2"||t==="H4")]:"rd"},o)});
/* pt: the terminals that belong to the power circuit, thru: its legs go straight on */
Object.entries({panel3:"L1 L2 L3",disc3:"L1 L2 L3 T1 T2 T3",fdisc3:"L1 L2 L3 T1 T2 T3",cont3:"L1 L2 L3 T1 T2 T3",ol3:"L1 L2 L3 T1 T2 T3",m3:"T1 T2 T3",sc3:"T1 T2 T3",m6:"T1 T2 T3 T4 T5 T6",m9:"T1 T2 T3 T4 T5 T6 T7 T8 T9",cpw:"T1 T2 T3 T7 T8 T9",heat3:"L1 L2 L3",pmon:"L1 L2 L3",rot3:"L1 L2 L3"}).forEach(([k,l])=>{T[k].pt=l.split(" ");T[k].thru=/^(panel3|f?disc3|ol3)$/.test(k)});
/* parts of the Wiring Board that sit in a control circuit here */
["start","stop","lamp","toggle","hps","lps","relay","fuse"].forEach(k=>{T[k].thin=()=>true})}
