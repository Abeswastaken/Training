/* ============ Sensors and signals: the model, without drawing ============
 SG.K         resistance sensors: t2, t3 (10K thermistors type II and III), k20 (20K thermistor), pt (platinum, 1000 ohms), p1 (platinum, 100 ohms), ni (nickel, 1000 ohms)
 SG.ohm       (kind, \u00b0F) => ohms, SG.deg (kind, ohms) => the temperature a controller makes of it: past the ends of its table it shows the last number
 SG.wire      (feet) => ohms of a pair of 22 AWG wires, out and back
 SG.look      a duct with a static pressure transmitter, its wires, and the input of a controller: everything somebody could read there
 SG.meter     what a multimeter shows at one of the four places
 The numbers are from the makers' sheets listed under Sources in the lesson. */
const SG={};
(G=>{
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ln=Math.log;G.cl=cl;
/* Precon: a row every 5 degrees from -35 to 240 */
const row=(a,s)=>s.split(" ").map((v,i)=>[a+5*i,+v]);
const T2=row(-35,"280100 234100 196300 165100 139300 118000 100200 85350 72910 62480 53640 46230 39910 34560 30000 26100 22760 19900 17440 15310 13480 11880 10500 9298 8250 7331 6532 5826 5209 4663 4182 3757 3381 3047 2750 2486 2251 2041 1854 1686 1535 1400 1278 1168 1070 980.5 899.6 826.8 760.7 700.7 646.1 596.4 551.5 510.2 472.5 438.3"),
 T3=row(-35,"203600 173600 148300 127100 109200 94070 81230 70320 61020 53070 46270 40420 35390 31060 27310 24060 21240 18790 16650 14780 13150 11720 10460 9354 8378 7516 6754 6078 5479 4947 4472 4049 3671 3333 3031 2759 2515 2296 2098 1920 1759 1614 1482 1362 1254 1156 1066 984 909.8 841.9 779.8 723 671 623.3 579.5 539.4"),
 T20=[[0,192600],[20,101000],[30,74400],[35,64100],[40,55300],[50,41400],[60,31440],[70,24020],[75,21060],[80,18500],[90,14370],[100,11240],[105,9970],[110,8860],[120,7030],[130,5610],[140,4510],[150,3650],[160,2970],[170,2430],[180,2000],[190,1650],[200,1380],[210,1150]],
 NI=[[-50,674],[-40,699],[-30,725],[-20,751],[-10,777],[0,803],[10,830],[20,858],[30,885],[40,914],[50,942],[60,971],[70,1000],[80,1030],[90,1060],[100,1090],[110,1121],[120,1152],[130,1184],[140,1216],[150,1248],[160,1281],[170,1314],[180,1348],[190,1382],[200,1417],[210,1452],[220,1487]];
/* between two rows: thermistors on a curve, metals on a line. Past the last row it goes on in the same way */
const mid=(t,x,log)=>{let i=1;while(i<t.length-1&&t[i][0]<x)i++;const [a,p]=t[i-1],[b,q]=t[i],f=(x-a)/(b-a);return log?Math.exp(ln(p)+(ln(q)-ln(p))*f):p+(q-p)*f},
 back=(t,r,log)=>{const up=t[1][1]>t[0][1];let i=1;while(i<t.length-1&&(up?t[i][1]<r:t[i][1]>r))i++;const [a,p]=t[i-1],[b,q]=t[i],l=log?ln:x=>x;return a+(b-a)*(l(r)-l(p))/(l(q)-l(p))};
/* platinum, 385 curve (IEC 60751) */
const plat=F=>{const c=(F-32)/1.8;return 1000*(1+3.9083e-3*c-5.775e-7*c*c)},unplat=r=>32+1.8*(-3.9083e-3+Math.sqrt(3.9083e-3**2-4*-5.775e-7*(1-r/1000)))/(2*-5.775e-7);
G.K={
 t2:{n:"10K thermistor, type II",s:"10K type II",ohm:F=>mid(T2,F,1),deg:r=>back(T2,r,1),ntc:1},
 t3:{n:"10K thermistor, type III",s:"10K type III",ohm:F=>mid(T3,F,1),deg:r=>back(T3,r,1),ntc:1},
 k20:{n:"20K thermistor",s:"20K",ohm:F=>mid(T20,F,1),deg:r=>back(T20,r,1),ntc:1},
 pt:{n:"platinum, 1000 \u03a9",s:"Pt1000",ohm:plat,deg:unplat},
 p1:{n:"platinum, 100 \u03a9",s:"Pt100",ohm:F=>plat(F)/10,deg:r=>unplat(r*10)},
 ni:{n:"nickel, 1000 \u03a9",s:"Ni1000",ohm:F=>mid(NI,F),deg:r=>back(NI,r)}};
G.ohm=(k,F)=>G.K[k].ohm(F);
G.LO=-40;G.HI=250;
G.deg=(k,r)=>{const q=G.K[k],a=q.ohm(G.LO),b=q.ohm(G.HI);if(q.ntc)return r>=a?G.LO:r<=b?G.HI:q.deg(r);return r<=a?G.LO:r>=b?G.HI:q.deg(r)};
G.wire=ft=>2*ft*16.14/1000;
/* ---------- a transmitter, its wires and an input ----------
 V: fan (%), out and rng: what the transmitter is set to, inS and inT: what the input is set to (signal, and the pressure at its top)
 F: sup no 24 V, w24 its wire is broken, wire the signal wire is broken, dead transmitter, tube the tubing is off, zero it no longer reads zero at zero, rng its range switch stands on 5 */
G.SIG={mA:{n:"4-20 mA",lo:4,hi:20,u:"mA"},v2:{n:"2-10 V",lo:2,hi:10,u:"V"},v10:{n:"0-10 V",lo:0,hi:10,u:"V"}};
G.TOP=1.9;G.RI=250;G.RW=12;G.OFF=.18;
G.duct=V=>G.TOP*(V.fan/100)**2;
G.look=(S,F,V)=>{const p=S.p,g=G.SIG[V.out],loop=V.out==="mA",i=G.SIG[V.inS],rng=F.rng?5:V.rng,sup=F.sup?0:24,
 pw=!!sup&&!F.w24&&!(loop&&F.wire),on=pw&&!F.dead,feels=(F.tube?0:p)+(F.zero?G.OFF:0),f=cl(feels/rng,0,1),sent=on?g.lo+(g.hi-g.lo)*f:0;
 /* a voltage into 250 ohms, and a loop into an input for volts, both end past the top */
 const raw=loop?i.u==="mA"?sent:on?17:0:F.wire?0:i.u==="mA"?sent*4:sent,fi=(raw-i.lo)/(i.hi-i.lo),lost=i.lo>0&&raw<i.lo*.9,over=raw>i.hi*1.03;
 return {p,g,i,loop,rng,sup,pw,on,shown:on?Math.min(feels,rng):null,top:feels>rng,sent,raw,arr:F.wire&&!loop?0:sent,lost,over,scr:lost||over?null:cl(fi,0,1)*V.inT}};
/* places: sup the controller's 24 V, pwr the transmitter's two power terminals, out its signal (volts only), in the input. fn: v or ma (the meter sits in the wire) */
G.meter=(S,F,V,at,fn)=>{const q=G.look(S,F,V);if(!at)return null;if(fn==="ma")return q.loop?q.sent:0;
 if(at==="sup")return q.sup;if(at==="pwr")return !q.pw?0:!q.loop||F.dead?24:24-q.sent*(G.RI+G.RW)/1000;if(at==="out")return q.loop?0:q.sent;
 return q.loop&&q.i.u==="mA"?q.raw*G.RI/1000:q.i.u==="mA"?q.raw/4:q.raw};
G.init=V=>({p:G.duct(V),r:0,q:0});
G.step=(S,F,V,dt)=>{S.p+=(G.duct(V)-S.p)*(1-Math.exp(-dt/1.2));if(Math.abs(S.p-G.duct(V))<.002)S.p=G.duct(V)};
})(SG);
