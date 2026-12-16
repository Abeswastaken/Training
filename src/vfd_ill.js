
// Parts-card drawings for the VFD tab (160x120); rectifier, inverter and scope use the 340x250 VFD.illL cards below
const igbt=(x,y)=>`<rect x="${x-9}" y="${y-9}" width="18" height="18" rx="2" fill="#2c3034"/><path d="M${x-3} ${y-5} V${y+5} M${x-3} ${y-2} L${x+4} ${y-6} M${x-3} ${y+2} L${x+4} ${y+6}" stroke="#e8c33a" stroke-width="1.4" fill="none"/>`;
VFD.ill={
 dcbus:`<line x1="14" y1="24" x2="146" y2="24" stroke="#c0281c" stroke-width="2.4"/><line x1="14" y1="96" x2="146" y2="96" stroke="${K}" stroke-width="2.4"/>${[40,80,120].map(x=>`<rect x="${x-14}" y="34" width="28" height="52" rx="6" fill="#2f4a73" stroke="${K}"/><rect x="${x-14}" y="34" width="28" height="8" rx="4" fill="#9aa3aa"/><line x1="${x}" y1="24" x2="${x}" y2="34" stroke="${K}"/><line x1="${x}" y1="86" x2="${x}" y2="96" stroke="${K}"/>`).join("")}${label(80,64,"",WH,6)}${label(80,14,"+ BUS ≈ 650 VDC ON 480 V",RD,7)}${label(80,112,"STAYS CHARGED: WAIT, THEN MEASURE",K,6)}`,
 keypad:`${box(40,8,80,104,"#2c3034",6)}<rect x="48" y="16" width="64" height="30" rx="2" fill="url(#zLcd)"/>${label(80,30,"45.0 Hz",K,9)}${label(80,41,"12.4 A",K,6)}<circle cx="60" cy="64" r="8" fill="#2fbf5a"/>${label(60,67,"RUN",WH,5)}<circle cx="100" cy="64" r="8" fill="#d23a26"/>${label(100,67,"STOP",WH,5)}<rect x="52" y="82" width="56" height="12" rx="3" fill="#59626a"/>${label(80,91,"RESET",WH,6)}`,
 hsfan:`<rect x="20" y="20" width="120" height="46" fill="url(#zAlu)" stroke="${K}"/>${Array.from({length:14},(_,i)=>`<rect x="${24+i*8.4}" y="66" width="4" height="30" fill="url(#zAlu)" stroke="${K}" stroke-width=".5"/>`).join("")}${[0,1,2].map(i=>igbt(46+i*34,43)).join("")}<circle cx="80" cy="106" r="0"/>${label(80,14,"IGBT MODULE ON THE HEATSINK",K,6)}${label(80,110,"fan pulls air through the fins",K,6)}`,
 fanload:`<circle cx="70" cy="58" r="44" fill="url(#zSteel)" stroke="${K}" stroke-width="1.2" filter="url(#zShadow)"/><circle cx="70" cy="58" r="34" fill="#3a3f44"/>${Array.from({length:12},(_,i)=>`<path d="M${70+12*Math.cos(i*Math.PI/6)} ${58+12*Math.sin(i*Math.PI/6)} L${70+32*Math.cos(i*Math.PI/6-0.35)} ${58+32*Math.sin(i*Math.PI/6-0.35)}" stroke="#c4cacf" stroke-width="3"/>`).join("")}<circle cx="70" cy="58" r="8" fill="#59626a"/>${label(138,40,"power",K,6)}${label(138,48,"≈ speed³",K,6)}${label(70,114,"CENTRIFUGAL FAN: VARIABLE TORQUE",K,6)}`,
 conveyor:`<rect x="10" y="40" width="140" height="10" rx="5" fill="#2c3034"/><circle cx="16" cy="45" r="9" fill="url(#zSteel)" stroke="${K}"/><circle cx="144" cy="45" r="9" fill="url(#zSteel)" stroke="${K}"/>${[40,80,110].map(x=>`<rect x="${x}" y="24" width="20" height="16" fill="#c9a24a" stroke="${K}"/>`).join("")}${box(108,62,26,22,"#59626a",3)}${box(80,64,28,18,"url(#zMotor)",5)}${label(121,96,"gearbox",K,6)}${label(94,96,"motor",K,6)}${label(80,114,"CONVEYOR: CONSTANT TORQUE",K,7)}`,
 plate:`<rect x="14" y="16" width="132" height="84" rx="4" fill="#d8dcdf" stroke="${K}" stroke-width="1.2"/>${[["HP 10","V 460"],["FLA 13.3","RPM 1765"],["SF 1.15","INS F"],["Hz 60","TEFC"]].map((r,i)=>`<text x="24" y="${36+i*16}" font-family="monospace" font-size="9" fill="${K}">${r[0]}</text><text x="84" y="${36+i*16}" font-family="monospace" font-size="9" fill="${K}">${r[1]}</text>`).join("")}<circle cx="20" cy="22" r="2" fill="#59626a"/><circle cx="140" cy="22" r="2" fill="#59626a"/>${label(80,112,"MOTOR NAMEPLATE",K,7)}`,
};
// Realistic 340x250 Parts cards (3/4 view, rz/real kit). They replace the flat chart cards above for these keys.
// 480 V phase colors as on the 3-Phase pages: L1 brown, L2 orange, L3 yellow.
VFD.illL=(()=>{
 const PH=["#8b5a2b","#e07b1a","#cfae0c"];
 // aluminium heatsink: base plate in 3/4 view with fins hanging below
 const sink=(x,y,w,d)=>{const dx=d*.6,dy=-d*.42;let f="";for(let i=0;i<20;i++){const fx=x+6+i*(w-12)/19;f+=`<path d="M${fx} ${y+14} V${y+64} L${fx+dx*.35} ${y+64+dy*.35} V${y+14+dy*.35} Z" fill="url(#r_alS)"/><rect x="${fx-2}" y="${y+14}" width="4" height="50" fill="url(#r_alV)"/>`}
  return `${rSh(x+w/2+dx/2,y+70,w*.62,9)}${f}${rBox(x,y,w,14,d,"al",{r:1})}`};
 // point on the top face of rBox(x,y,w,h,d): u along the width (px), t into the depth (0 front .. 1 back)
 const tp=(x,y,d,u,t)=>[x+u+t*d*.6,y-t*d*.42];
 // flat plated terminal tab with a screw, lying on a top face
 const tab=(cx,cy,m="chrome")=>`<path d="M${cx-9} ${cy+3} L${cx-5} ${cy-4} H${cx+9} L${cx+5} ${cy+3} Z" fill="url(#r_${m}V)" stroke="#000" stroke-opacity=".4" stroke-width=".6"/>${rBolt(cx,cy-.5,3.2)}`;
 const ring=(cx,cy,col,d)=>`${rWire(d,col)}<ellipse cx="${cx}" cy="${cy-.5}" rx="5.5" ry="3.2" fill="none" stroke="url(#r_cuV)" stroke-width="2"/>`;
 const T=(x,y,t,c="#e6eaec",fs=8,a="middle",halo)=>`<text x="${x}" y="${y}" text-anchor="${a}" font-family="IBM Plex Sans,sans-serif" font-size="${fs}" font-weight="700" fill="${c}"${halo?` stroke="#fff" stroke-width="3" stroke-opacity=".85" paint-order="stroke"`:""}>${t}</text>`;

 /* ---- diode bridge module on the heatsink, cutaway shows the six diode chips ---- */
 const rect=(()=>{const X=62,Y=150,W=196,H=40,D=64;
  const p=u=>tp(X,Y-H,D,u,.5);
  const ac=[34,70,106].map(p),dcP=p(142),dcN=p(170);
  const cut=`M${X+12} ${Y-6} V${Y-30} H${X+122} V${Y-6} Z`;
  const dies=Array.from({length:6},(_,k)=>{const cx=X+24+k*17.5;return `<rect x="${cx-5}" y="${Y-24}" width="10" height="10" fill="#4c5966" stroke="#9aa7b3" stroke-width=".6"/><path d="M${cx} ${Y-19} q4 -9 9 -2" fill="none" stroke="#e6eaec" stroke-width=".7"/>`}).join("");
  return `${sink(X-24,Y,W+48,92)}
  ${rBox(X,Y-H,W,H,D,"black",{r:3})}
  ${[[X+8,.5],[X+W-8,.5]].map(([u,t])=>{const [a,b]=tp(X,Y-H,D,u-X,t);return rBolt(a,b,4)}).join("")}
  ${rCut(cut)}${rClip("vr_cut",cut,`<rect x="${X+12}" y="${Y-30}" width="110" height="24" fill="#e9e4d6"/><rect x="${X+16}" y="${Y-28}" width="102" height="18" fill="url(#r_cuH)" opacity=".85"/>${dies}`)}
  ${T(X+160,Y-22,"~  ~  ~  +  −","#c9ced1",9)}
  <path d="M${X+136} ${Y-12} h8 l4 -5 v10 l-4 -5 m4 0 h8 m-8 -5 v10" fill="none" stroke="#c9ced1" stroke-width="1"/>
  ${ac.map(([a,b])=>tab(a,b)).join("")}${tab(dcP[0],dcP[1])}${tab(dcN[0],dcN[1])}
  ${ac.map(([a,b],i)=>ring(a,b,PH[i],`M${a-30+i*6} 0 C${a-20+i*6} 40 ${a-6} ${b-30} ${a} ${b-1}`)).join("")}
  <path d="M${dcP[0]-5} ${dcP[1]-1} h10 l6 -60 h-10 Z" fill="url(#r_cuV)" stroke="#4e200c" stroke-width=".6"/>
  <path d="M${dcN[0]-5} ${dcN[1]-1} h10 l26 -34 h-10 Z" fill="url(#r_cuV)" stroke="#4e200c" stroke-width=".6"/>
  ${T(dcP[0]-8,dcP[1]-50,"+","#c0281c",14,"end",1)}${T(dcN[0]+42,dcN[1]-30,"−","#1d2124",16,"start",1)}
  ${["L1","L2","L3"].map((n,i)=>T(ac[i][0]-14+i*3,44,n,rLight(PH[i],-.35),10,"start",1)).join("")}
  ${rL(ac[0][0]-12,ac[0][1]-30,40,40,6,44,"3 AC in")}
  ${rL(dcP[0]+8,dcP[1]-40,270,24,336,20,"+ DC to the bus","end")}
  ${rL(dcN[0]+22,dcN[1]-26,300,96,336,104,"− DC","end")}
  ${rL(X+50,Y-18,30,196,6,206,"6 diode chips (cutaway)")}
  ${rL(X+W+30,Y+40,290,200,336,212,"Aluminum heatsink","end")}
  ${RT(6,244,"Charges the bus to about 650 V DC on 480 V")}`})();

 /* ---- six-pack IGBT module with the gate driver board on top ---- */
 const inv=(()=>{const X=40,Y=152,W=240,H=36,D=80;
  const P=(u,t)=>tp(X,Y-H,D,u,t);
  // gate driver board over the middle of the module, on standoffs
  const b0=P(64,.12),b1=P(178,.12),b2=P(178,.9),b3=P(64,.9),lift=10;
  const brd=`M${b0[0]} ${b0[1]-lift} L${b1[0]} ${b1[1]-lift} L${b2[0]} ${b2[1]-lift} L${b3[0]} ${b3[1]-lift} Z`;
  const chip=(u,t,w,c="#1a1d20")=>{const [a,b]=P(u,t);return `<path d="M${a} ${b-lift} l${w} 0 l${w*.5} -${w*.35} l-${w} 0 Z" fill="${c}"/><path d="M${a} ${b-lift} l${w} 0 v2 l-${w} 0 Z" fill="#000" opacity=".5"/>`};
  const tr=Array.from({length:7},(_,k)=>{const [a,b]=P(70+k*16,.2),[c,d]=P(70+k*16,.8);return `<path d="M${a} ${b-lift} L${c} ${d-lift}" stroke="#c9a54a" stroke-width=".6" opacity=".7"/>`}).join("");
  const dcp=P(20,.3),dcn=P(20,.72),out=[P(198,.5),P(216,.5),P(234,.5)].map((q,i)=>[q[0]-i*0,q[1]]);
  const cut=`M${X+14} ${Y-6} V${Y-28} H${X+W-14} V${Y-6} Z`;
  const cell=(cx,lo)=>`<rect x="${cx-9}" y="${lo?Y-17:Y-26}" width="11" height="8" fill="#4c5966" stroke="#9aa7b3" stroke-width=".5"/><rect x="${cx+4}" y="${lo?Y-16:Y-25}" width="6" height="6" fill="#6b7480" stroke="#9aa7b3" stroke-width=".5"/>`;
  return `${sink(X-14,Y,W+28,108)}
  ${rBox(X,Y-H,W,H,D,"black",{r:3})}
  ${rCut(cut)}${rClip("vi_cut",cut,`<rect x="${X+14}" y="${Y-28}" width="${W-28}" height="22" fill="#e9e4d6"/>${[0,1,2].map(k=>`<rect x="${X+24+k*68}" y="${Y-27}" width="56" height="20" fill="url(#r_cuH)" opacity=".85"/>${[0,1].map(j=>`${cell(X+36+k*68+j*22,0)}${cell(X+36+k*68+j*22,1)}`).join("")}`).join("")}`)}
  ${[[6,.5],[W-6,.5]].map(([u,t])=>{const [a,b]=P(u,t);return rBolt(a,b,4)}).join("")}
  ${[b0,b1,b2,b3].map(([a,b])=>`<rect x="${a-1.5}" y="${b-lift}" width="3" height="${lift}" fill="url(#r_brassV)"/>`).join("")}
  <path d="${brd}" fill="#1f6b3a" stroke="#0d3a1e" stroke-width=".8"/><path d="M${b0[0]} ${b0[1]-lift} L${b1[0]} ${b1[1]-lift} v2.4 L${b0[0]} ${b0[1]-lift+2.4} Z" fill="#124a28"/>
  ${tr}${[0,1,2].map(k=>chip(78+k*34,.55,13)+chip(82+k*34,.25,7,"#e9e4d6")).join("")}${chip(160,.7,10,"#2a2f33")}
  ${(()=>{const [a,b]=P(84,.86);return `<rect x="${a}" y="${b-lift-5}" width="22" height="5" fill="#f1f3f3" stroke="#777" stroke-width=".5"/>${rHose(`M${a+11} ${b-lift-4} C${a+12} ${b-40} ${a+4} ${b-50} ${a+10} 0`,"#b9bec1",5)}`})()}
  ${tab(dcp[0],dcp[1],"cu")}${tab(dcn[0],dcn[1],"cu")}
  <path d="M${dcp[0]-5} ${dcp[1]-1} h10 l-4 -70 h-10 Z" fill="url(#r_cuV)" stroke="#4e200c" stroke-width=".6"/><path d="M${dcn[0]-5} ${dcn[1]-1} h10 l4 -70 h-10 Z" fill="url(#r_cuV)" stroke="#4e200c" stroke-width=".6"/>
  ${T(dcp[0]-14,dcp[1]-58,"+","#c0281c",14,"start")}${T(dcn[0]+14,dcn[1]-52,"−","#1d2124",16,"start")}
  ${out.map(([a,b],i)=>tab(a,b)+ring(a,b,PH[i],`M${a} ${b-1} C${a+2} ${b-18} ${a+30} ${b-14+i*4} 340 ${b-10+i*7}`)).join("")}
  ${["T1","T2","T3"].map((n,i)=>T(out[i][0]-1,out[i][1]+12,n,"#e6eaec",8)).join("")}
  ${rL(dcp[0]-4,dcp[1]-40,30,24,6,20,"DC bus in")}
  ${rL(out[2][0]+50,out[2][1]-8,316,72,336,70,"To the motor","end")}
  ${(()=>{const [a,b]=P(160,.45);return rL(a,b-lift,300,46,336,42,"Gate driver board","end")})()}
  ${(()=>{const [a,b]=P(84,.86);return rL(a+14,b-38,170,22,170,18,"Ribbon from control board")})()}
  ${rL(X+60,Y-18,40,204,6,214,"6 IGBT chips + diodes (cutaway)")}
  ${RT(336,244,"Heatsink and fan carry the heat away","end")}`})();

 /* ---- handheld scope on the drive output ---- */
 const scope=(()=>{const sx=58,sy=58,sw=170,sh=98,cy=sy+sh/2,dv=sh/6;
  // 60 Hz output: 1.5 cycles = 25 ms across 10 divisions (2.5 ms/div). Volts 500 V/div, pulses to the 650 V bus. Amps 10 A/div, 13 A rms = 18.4 A peak.
  const vp=650/500*dv,ip=18.4/10*dv;
  let pwm=`M${sx} ${cy}`;const N=30;for(let i=0;i<N;i++){const x=sx+i*sw/N,s=Math.sin((i+.5)/N*3*Math.PI),w=Math.abs(s)*sw/N*.92;pwm+=` H${x+(sw/N-w)/2} V${s>0?cy-vp:cy+vp} H${x+(sw/N+w)/2} V${cy}`}pwm+=` H${sx+sw}`;
  const cur=Array.from({length:91},(_,i)=>`${i?"L":"M"}${(sx+i*sw/90).toFixed(1)} ${(cy-ip*Math.sin(i/90*3*Math.PI)+(i%3===1?1:i%3===2?-1:0)).toFixed(1)}`).join(" ");
  const grid=Array.from({length:11},(_,i)=>`<line x1="${sx+i*sw/10}" y1="${sy}" x2="${sx+i*sw/10}" y2="${sy+sh}" stroke="#2c3a40" stroke-width=".6"/>`).join("")+Array.from({length:7},(_,i)=>`<line x1="${sx}" y1="${sy+i*dv}" x2="${sx+sw}" y2="${sy+i*dv}" stroke="${i===3?"#3d525a":"#2c3a40"}" stroke-width=".6"/>`).join("");
  const M=(x,y,t,c,a="start")=>`<text x="${x}" y="${y}" text-anchor="${a}" font-family="IBM Plex Mono,monospace" font-size="7.5" font-weight="600" fill="${c}">${t}</text>`;
  return `${rSh(150,236,120,8)}
  ${rBox(30,34,226,196,22,"black",{r:12})}
  <rect x="38" y="40" width="210" height="184" rx="8" fill="url(#r_paintF)"/>
  ${rHose("M300 0 V250",PH[0],7)}
  ${rCylV(84,10,30,9,"yel",{ry:3})}${rCylV(122,10,30,9,"paint",{ry:3})}
  ${rHose("M84 12 C84 -10 40 -6 0 6","#e8c33a",4)}${rHose("M122 12 C122 -14 290 -20 300 118","#3fb6c4",3.4)}
  <path d="M286 120 a24 24 0 1 1 28 0" fill="none" stroke="#e8c33a" stroke-width="7"/><path d="M286 120 a24 24 0 1 1 28 0" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="7" stroke-dasharray="1 10"/>
  ${rBox(286,118,28,40,10,"black",{r:4})}
  <rect x="${sx-6}" y="${sy-14}" width="${sw+12}" height="${sh+26}" rx="3" fill="#0d1114"/>
  <rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="#0b1418"/>${grid}
  <path d="${pwm}" fill="none" stroke="#ffd34d" stroke-width="1"/>
  <path d="${cur}" fill="none" stroke="#3fd6e0" stroke-width="1.8"/>
  ${M(sx+2,sy-5,"A 500 V/d","#ffd34d")}${M(sx+64,sy-5,"B 10 A/d","#3fd6e0")}${M(sx+sw-2,sy-5,"2.5 ms/d","#c9ced1","end")}
  ${M(sx+2,sy+sh+9,"A pk 650 V","#ffd34d")}${M(sx+sw/2+10,sy+sh+9,"60 Hz","#c9ced1","middle")}${M(sx+sw-2,sy+sh+9,"B 13 A rms","#3fd6e0","end")}
  <rect x="${sx-6}" y="${sy-14}" width="${sw+12}" height="${sh+26}" rx="3" fill="url(#rGlass)" opacity=".35"/>
  ${[0,1,2,3,4].map(k=>`<rect x="${60+k*34}" y="188" width="26" height="12" rx="3" fill="url(#r_blackV)"/>`).join("")}${[0,1,2].map(k=>`<rect x="${76+k*44}" y="206" width="34" height="10" rx="3" fill="url(#r_blackV)"/>`).join("")}
  <circle cx="226" cy="202" r="10" fill="url(#r_chromeV)"/><circle cx="226" cy="202" r="6" fill="url(#r_blackV)"/>
  ${rL(sx+12,cy-vp,24,26,6,20,"PWM volts T1–T2")}
  ${rL(sx+sw-30,cy-ip*.9,250,40,336,36,"Current in T1","end")}
  ${rL(314,140,330,176,336,190,"Clamp on motor lead T1","end")}
  ${RT(6,244,"Real drives switch 2–16 kHz; drawn slower")}`})();

 return {rectifier:rect,inverter:inv,scope};
})();
