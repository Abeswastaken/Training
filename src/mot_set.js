/* ============ MOTORS PAGE: its parts in the tables of the Wiring Board ============ (the tables are explained in tph_set.js, the fields of the parts in tph_parts.js) */
Object.assign(KNOB,{vfd:[[78,216,66,30],[147,216,66,30],[216,216,66,30]],ddc:[[58,52,104,46]],dob:[[14,10,28,56],[43,10,30,30],[74,10,28,56]]});
Object.assign(SHF,{vfd:2,ddc:1,smk:1,fstat:1,hstat:1,vib:1,tx:1,dmp:1});
Object.assign(SHN,{vfd:"DRIVE",ddc:"AUTOMATION",pot:"SPEED",tx:p=>p.st.q==="t"?"TEMP":"PRESSURE",dmp:"DAMPER",hstat:"HI STATIC",dob:"DRIVE-OFF-BYPASS",x24:"TRANS"});
{const low={fast:"s",volt:()=>"l",thin:()=>true},DC=/^(P24|DG|DCOM|DI|P10|AI|AO|AG)/,PR=/^[LT]\d$/,isAG=t=>/^AG/.test(t),
 dcCol=(p,t)=>/^(P24|P10|C1|P|CU)$/.test(t)?"rd":/^(DG|DCOM|AG\d|CM)$/.test(t)?"bk":/^(DI\d|NO1|M)$/.test(t)?"bl":/^(AI\d|AO\d?)$/.test(t)?"wh":/^R\d/.test(t)?"pu":"rd",
 /* what a reading between two terminals of the drive says */
 mean=(p,a,b,fn,x,B)=>{const s=p.st,is=(q,w)=>[a,b].includes(q)&&[a,b].includes(w),y=Math.abs(x),L=/^L\d$/,O=/^T\d$/,both=r=>r.test(a)&&r.test(b),low=x<-.05?" Red is on the lower point, that's what the minus says.":"";
  if(is("DP","DM")){if(fn==="d")return y>50?s.line?`The DC bus: the peaks of the line, about 1.4 times its ${Math.round(B.v(p,"L1","L2"))} V.`+low:"<b>Still charged.</b> The line is off, but the capacitors are not empty. Wait, and measure again.":"The DC bus is as good as empty.";if(fn==="v"&&s.vdc>5)return "0 V AC, but this is the DC bus. Set the meter to <b>V DC</b>: there may be hundreds of volts."}
  if(fn==="v"&&both(L))return y>s.mV*.85&&y<s.mV*1.15?"480 V between two legs, as it should be.":y>8?"Between two legs there should be about 480 V.":undefined;
  if(fn==="f"&&both(O))return y<3?"0 V: the drive gives the motor nothing right now.":`This is what the motor feels: ${Math.round(y)} V at ${(s.hz||0).toFixed(1)} Hz, ${(y/Math.max(1,s.hz)).toFixed(1)} V for each Hz.`;
  if(fn==="f"&&both(L))return y>8?"The line: 60 Hz.":undefined;
  const pr=[["DI","DCOM"]].find(()=>[a,b].includes("DCOM")&&[a,b].some(t=>/^DI/.test(t)));
  if(fn==="d"&&pr){const n=[a,b].find(t=>/^DI/.test(t));return y>8?`The drive counts ${n} as on.`+low:y>4?`Between 4 and 8 V ${n} may be on or off.`:`The drive counts ${n} as off.`}
  if(fn==="d"&&is("P24","DG"))return y>20?"The drive's own 24 V supply works."+low:"The drive's 24 V are gone.";
  if(fn==="d"&&is("P10","AG3"))return y>9?"The drive's own 10 V, made for a speed knob."+low:"The drive's 10 V are gone.";
  if(fn==="d"&&(is("AI1","AG3")||is("AI2","AG6"))){const k=is("AI1","AG3")?"a1":"a2";return s[k]==="v"?`${y.toFixed(1)} V of 10 V: ${Math.round(y*10)} %, or ${(s.mHz*y/10).toFixed(1)} Hz if this is the speed signal.`+low:`This input is set to 4-20 mA. The current runs through 100 Ω in the drive, so ${y.toFixed(2)} V are ${(y*10).toFixed(1)} mA.`+low}
  if(fn==="d"&&is("AO1","AG9"))return `An output of the drive: ${y.toFixed(1)} V stand for ${(s.mHz*y/10).toFixed(1)} Hz.`+low;
  if(fn==="t"){const q=[a,b].find(t=>/^D[PM]$/.test(t)),o=[a,b].find(t=>/^[LT]\d$/.test(t));if(q&&o){const go=q==="DP"?b===o:a===o;return x===Infinity?go?"OL in the direction in which a diode should conduct: this one is <b>open</b>.":"OL: a diode blocks in this direction. Turn the leads around.":x<.1?"<b>Shorted.</b> Next to no volts lost: this diode is gone.":go?"One diode of the drive, and it is good: 0.3 to 0.7 V.":"It should block in this direction."}}
  if(fn==="g")return "<b>Never megger a drive.</b> Take the motor wires off it first and test the motor alone."};
Object.entries({
 vfd:{fast:"s",volt:(p,t)=>PR.test(t)||t==="DP"||t==="DM"?"h":DC.test(t)?"l":null,thin:(p,t)=>!PR.test(t),grp:[["R1C","R1A","R1B"],["R2C","R2A","R2B"],["R3C","R3A","R3B"]],mean,
  tn:{L1:"L1",DP:"DC bus +",DM:"DC bus −",AG3:"AGND by AI1",AG6:"AGND by AI2",AG9:"AGND by AO1",P10:"+10V",P24:"+24V",DG:"DGND",PE:"ground screw",...Object.fromEntries(["R1","R2","R3"].flatMap(r=>["A","B","C"].map(x=>[r+x,"RO"+r[1]+" "+x])))},
  sum:(p,B,n)=>{const s=p.st;return [0,s.burnt?`${n} is <b>burnt out</b>`:!s.pw?`${n} is <b>dark</b>`:s.flt?`${n} has <b>tripped</b>, ${s.flt} ${VF[s.flt]}`:`${n} is in <b>${MODES[s.mode]}</b>${s.run?` at ${s.hz.toFixed(1)} Hz`:""}`]},val:(p,B)=>[["Output",(p.st.hz||0).toFixed(1)+" Hz"],["DC bus",Math.round(p.st.vdc)+" V"]]},
 ddc:{...low,grp:[["C1","NO1"]],tn:{CM:"COM by AO1",CU:"COM by UI1",C1:"C1",NO1:"NO1"}},pot:low,tx:{...low,tn:{P:"+",M:"−"}},hstat:{fast:"s",volt:()=>null,thin:()=>true},dob:{fast:"s",volt:()=>null,thin:()=>true,grp:[["1","2"],["3","4"]],tn:{1:"DRIVE 1",2:"DRIVE 2",3:"BYPASS 3",4:"BYPASS 4"}},
 dmp:{fast:"s",volt:(p,t)=>t[0]==="S"?null:"l",thin:()=>true,grp:[["S1","S2"]],sum:(p,B,n)=>[1,`${n} is ${p.st.pos>.97?"open":p.st.pos<.03?"closed":"moving"}`],mean:(p,a,b,fn,x,B)=>fn==="v"&&[a,b].includes("1")&&[a,b].includes("2")?x>21?"The actuator gets its 24 V AC.":x>2?"Too little: it needs 24 V AC.":"No volts: its spring keeps it closed.":undefined},
 x24:{fast:"s",volt:(p,t)=>t[0]==="H"?"h":"l",thin:()=>true}
}).forEach(([k,o])=>{Object.assign(T[k],{col:(p,t,B)=>PR.test(t)?LEGC[svcOf(B)][(+t[1]-1)%3]:k==="x24"&&t[0]==="H"?LEGC[svcOf(B)][+(t==="H2")]:k==="x24"||k==="dmp"?t==="X2"||t==="2"?"bk":"pu":dcCol(p,t)},o)});
Object.assign(T.vfd,{pt:["L1","L2","L3","T1","T2","T3"]})}
/* the outlines for the connection diagram: a drive is drawn as a box with what is inside, the way its manual shows it */
{const say=(x,y,s,a="end")=>s?`<text class="tl" x="${x}" y="${y}" style="text-anchor:${a}">${s}</text>`:"",ring=(x,y)=>`<circle cx="${x}" cy="${y}" r="4" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.6"/>`,
 /* what the terminals of a drive are set to: its manual prints this beside them, and so does this diagram */
 uses=s=>({AI1:s.ref==="ai1"?`SPEED SIGNAL ${s.a1==="ma"?"4-20 mA":"0-10 V"}`:"",AI2:s.ref==="pid"||s.ref==="ai2"?`${s.ref==="pid"?"PID FEEDBACK":"SPEED SIGNAL"} ${s.a2==="ma"?"4-20 mA":"0-10 V"}`:"",AO1:"OUTPUT HZ",AO2:"MOTOR AMPS",DI1:"START",DI2:s.d2==="permit"?"RUN PERMISSIVE":"",DI3:s.d3==="const"?"CONSTANT SPEED":"",DI4:s.d4==="lock"?"START INTERLOCK":""}),
 /* the change-over contact of a relay on the left edge: C is hinged, A rests on it, B closes */
 ro=y=>shL(`M0 ${y}H34`)+shL(`M0 ${y+30}H22`)+shL(`M0 ${y+60}H22`)+shL(`M34 ${y}L22 ${y+27}`)+[[34,y],[22,y+30],[22,y+60]].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="3" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.6"/>`).join(""),
 dio=(x,y,r=1)=>`<g transform="translate(${x} ${y}) scale(${r}) rotate(-90)"><path d="M-9 -8V8L7 0Z" fill="var(--ink)"/><path d="M8 -9V9" stroke="var(--ink)" stroke-width="2.4"/></g>`;
Object.assign(SHP,{
 vfd:p=>{const u=uses(p.st);return shB(0,0,360,560)+shT(146,130,"DRIVE",26)+shT(146,156,`${p.st.hp} HP, 480 V`,13)+[["RO1",60,{damper:"DAMPER",run:"RUNNING"}[p.st.r1]],["RO2",170,"RUNNING"],["RO3",280,"FAULT (-1)"]].map(([t,y,f])=>ro(y)+say(44,y+30,t,"start")+say(44,y+44,f,"start")).join("")+
  T.vfd.terms.map(([k,,y])=>say(314,y-5,u[k])).join("")+
  /* rectifier, DC bus with its capacitors, inverter */
  shB(34,464,66,60,3)+dio(67,494,1.5)+shB(214,464,66,60,3)+shT(247,490,"DC",13)+shT(247,508,"3 AC",13)+shL("M100 476H214M100 512H214M118 476V490M118 498V512M160 476V496M200 504V512")+shL("M106 490H130M106 498H130",3)+ring(160,500)+ring(200,500)+shT(118,470,"DC BUS",11)+shT(160,470,"UDC+",11)+shT(200,525,"UDC−",11)+
  [[70,50],[110,67],[150,84],[210,230],[250,247],[290,264]].map(([a,b])=>shL(`M${a} 560V542L${b} 527V524`)).join("")},
 ddc:()=>shB(0,0,180,250)+shT(100,30,"AUTOMATION",13)+shL("M0 60H30M0 90H22M30 60L20 86")+shT(92,80,"START",12)+shT(92,150,"0-10 V",12)+shT(92,220,"STATUS",12)+shL("M0 130H40M0 160H40M0 200H40M0 230H40"),
 pot:()=>shB(0,0,120,120)+shL("M0 30H60V38M0 90H60V82")+`<path d="M60 38l-7 4l14 7l-14 7l14 7l-14 7l14 7l-7 5" fill="none" stroke="var(--ink)" stroke-width="2"/>`+shL("M0 60H40")+`<path d="M52 60l-13 -6v12z" fill="var(--ink)"/>`+shT(90,65,"10 kΩ",12),
 tx:p=>shB(0,0,130,150)+shL("M0 50H34M0 90H34")+shO(70,70,36)+shT(70,66,p.st.q==="t"?"TT":"PT",16)+shT(70,84,"4-20 mA",10)+shT(70,132,`0-${p.st.full} ${TXK[p.st.q].u}`,12),
 dmp:()=>shB(0,0,200,180)+shL("M40 0V46M70 0V46")+shO(55,60,16)+shT(55,65,"M",14)+shL("M120 0V34M150 0V34")+`<g transform="translate(135 34) scale(.5)">${ladSym("no",null)}</g>`+shT(135,66,"END SW",11)+shL("M20 110H180M20 140H180M60 96L100 124M100 126L140 154",2),
 hstat:shSide("ph"),dob:()=>shB(0,0,120,130)+shH("sel",120,40)+shH("sel",120,90),
 x24:()=>shB(0,0,120,120)+shL("M30 0V34M90 0V34M30 120V86M90 120V86")+shWave(30,90,34,false)+shL("M36 56H84M36 62H84",1.5)+shWave(30,90,86,true)})}
/* the parts of this page: its own and those of the other two pages that go with them */
const MOT_TYPES=new Set("vfd ddc pot tx dmp hstat dob x24 panel3 disc3 fdisc3 fh2 fh1 cpt cont3 ol3 start stop toggle hoa bas fstat smk vib relay lamp m3 m9 tb nut".split(" "));
/* no ladder diagram here: around a drive the connection diagram is what its manual shows. This stands in for it */
const noLad=svg=>{const V={svg,noLad:true,B:null,box:()=>({x:0,y:0,w:100,h:100}),hit:()=>null,at:()=>null,spots:()=>[]};["use","sync","paint","spin","setView","near"].forEach(k=>{V[k]=()=>{}});V.use=B=>{V.B=B};return V};
/* the functions of its meter, as they stand on its buttons */
const MFNS=[["v","V AC"],["f","V filter"],["d","V DC"],["o","Ohms"],["t","Diode"],["a","Amps"],["m","mA"],["g","Megger"]];
