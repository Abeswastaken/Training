/* ============ 3-PHASE PAGE: its parts in the tables of the Wiring Board ============
 KNOB   where the handle or the button of a part is, in units of the part. A station has one place for each of its buttons, the hand switch one for each position
 FLIPT  what the button on its card says      SHN SHP  its name (or how to get it from its label: contactors have the letter there that they have on the schematic) and its outline on the connection diagram */
Object.assign(KNOB,{panel3:[[44,18,86,66]],disc3:[[14,16,126,88]],fdisc3:[[14,16,126,58]],sta2:[[32,16,48,58],[32,84,48,58]],sta3:[[40,14,50,54],[40,84,50,56],[40,158,50,58]],hoa:[[14,10,28,56],[43,10,30,30],[74,10,28,56]],sel2:[[18,12,72,66]],bas:[[14,10,80,56]]});
Object.assign(FLIPT,{panel3:["Switch the breaker on","Switch the breaker off"],disc3:["Switch it on","Switch it off"],fdisc3:["Switch it on","Switch it off"],bas:["Let the building system call","End the call"]});
Object.assign(PNAME,{P3:"top of fuse 3"});
Object.assign(SHF,{panel3:1,sta2:1,sta3:1,bas:1,m3:1,m6:1,m9:1});
Object.assign(SHN,{panel3:"PANEL",disc3:"DISC",fdisc3:"DISC",fh2:"FU1 FU2",fh1:"FU3",cpt:"CPT",rot3:"ROTATION",cont3:p=>tag3(p),ol3:p=>/\bOL\d?$/.test(p.label)?tag3(p):"OL",tdr:"TR",pmon:"PHASE MONITOR",sta2:"STATION",sta3:"STATION",hoa:"H-O-A",sel2:"RUN-JOG",bas:"BAS",fstat:"FREEZE",smk:"SMOKE",vib:"VIB",afs:"AIRFLOW",m3:"MOTOR",m6:"MOTOR",m9:"MOTOR",sc3:"COMP",cpw:"COMP",heat3:"HEATER",cch:"CCH"});
{const pole=(k,h,a=0,b=h,y)=>[30,70,110].map(x=>shV(k,x,a,b,y)).join(""),
 /* a contact between two terminals on the right edge */
 rt=(k,w,a,b,x)=>{const m=(a+b)/2;return shL(`M${w} ${a}H${x}V${m-13}M${w} ${b}H${x}V${m+13}`)+`<g transform="translate(${x} ${m}) rotate(90) scale(.6)">${ladSym(k,null)}</g>`},
 coil=(w,a,b,x,s)=>{const m=(a+b)/2;return shL(`M${w} ${a}H${x}V${m-13}M${w} ${b}H${x}V${m+13}`)+`<circle cx="${x}" cy="${m}" r="13" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/>`+(s?shT(x,m+4.5,s,12):"")},
 mot=(s)=>(p,t)=>{const q=termsOf(p).filter(r=>r[4]!=="p"),side=q[0][1]>=t.w,cy=side?95:118,cx=side?150:q.length<4&&q[0][1]<60?q[1][1]:t.w/2,r=side?62:56,/* leads beside the circle: each one enters it at its own height, the outermost lowest */outer=a=>{const l=q.filter(b=>(b[1]<cx)===(a[1]<cx)&&Math.abs(b[1]-cx)>r*.94).sort((x,y)=>Math.abs(y[1]-cx)-Math.abs(x[1]-cx)),y=((l.length-1)/2-l.indexOf(a))*26,e=Math.sqrt(r*r-y*y);return shL(`M${a[1]} 0V${cy+y}H${a[1]<cx?cx-e:cx+e}`)};return shO(cx,cy,r)+q.map(a=>side?shL(`M${a[1]} ${a[2]}H${cx+Math.sqrt(Math.max(0,r*r-(a[2]-cy)**2))}`):(d=>d<=r*.94?shL(`M${a[1]} 0V${cy-Math.sqrt(r*r-d*d)}`):outer(a))(Math.abs(a[1]-cx))).join("")+shT(cx,cy+5,typeof s==="function"?s(p):s)};
Object.assign(SHP,{
 panel3:shPan([30,70,110]),disc3:()=>shB(0,0,140,130)+pole("no",130),fdisc3:()=>shB(0,0,140,170)+pole("no",170,0,82,41)+pole("fuse",170,82,170,126),
 fh2:()=>shB(0,0,100,110)+shV("fuse",30,0,110)+shV("fuse",70,0,110),fh1:()=>shB(0,0,60,110)+shV("fuse",30,0,110),
 /* H1-H2 and H3-H4 overlap: that is why one strap in the middle is enough for 480 V */
 cpt:()=>shB(0,0,180,120)+shL("M30 0V34M110 0V34M70 0V46M150 0V46")+shWave(30,110,34,false)+shWave(70,150,46,false)+shL("M46 62H134M46 67H134",1.5)+shL("M50 120V84M130 120V84")+shWave(50,130,84,true),
 rot3:shRing(70,90,50,shT(70,95,"ROTATION",11)),
 cont3:p=>shB(0,0,210,150)+pole("no",150)+shV("no",150,0,150,44)+shV("nc",180,0,150,106)+coil(210,50,100,192),
 ol3:()=>shB(0,0,210,110)+pole("ol",110)+rt("nc",210,10,40,182)+rt("no",210,70,100,182),
 tdr:()=>shB(0,0,140,140)+coil(0,40,100,28,"TR")+shL("M140 30H92V52M140 70H112M140 110H112")+shL("M92 52L110 68")+[[92,52],[112,70],[112,110]].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="3" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.6"/>`).join(""),
 pmon:()=>shB(0,0,170,190)+shL("M30 0V40M70 0V40M110 0V40")+shB(18,40,110,40,3)+shT(73,65,"L1 L2 L3",12)+rt("no",170,110,150,138),
 sta2:()=>shB(0,0,110,150)+shH("pbno",110,40)+shH("pbnc",110,110),
 sta3:()=>shB(0,0,130,230)+shH("pbno",130,30)+shH("pbnc",130,60)+shH("pbno",130,100)+shH("pbnc",130,130)+shH("pbnc",130,190)+`<path d="M65 24V52M65 94V122" fill="none" stroke="var(--muted)" stroke-width="1.4" stroke-dasharray="4 3"/>`,
 hoa:()=>shB(0,0,120,130)+shH("sel",120,40)+shH("sel",120,90),
 sel2:shSide("sel"),bas:shSide("no"),fstat:shSide("tcF"),smk:shSide("sd"),vib:shSide("nc"),afs:shSide("fsO"),cch:shSide("heat"),
 m3:mot(p=>p.st.hp+" HP"),m6:mot(p=>p.st.hp+" HP"),m9:mot(p=>p.st.hp+" HP"),sc3:mot("COMP"),cpw:mot("COMP"),
 heat3:p=>shB(0,0,200,170)+shL("M30 0V130M70 0V80M110 0V130")+[[30,130,110,130],[30,60,70,60],[70,100,110,100]].map(([a,y,b])=>{const m=(a+b)/2,k=y===130?1:.62;return shL(`M${a} ${y}H${m-22*k}M${m+22*k} ${y}H${b}`)+`<g transform="translate(${m} ${y}) scale(${k})">${ladSym("heat",null)}</g>`}).join("")+shL("M70 80V100")+[[30,60],[70,60],[70,100],[110,100]].map(q=>shD(...q)).join("")+rt("tl",200,50,100,168)})}
/* the parts of this page: its own and those of the Wiring Board that go with them */
const TPH_TYPES=new Set("panel3 disc3 fdisc3 fh2 fh1 cpt rot3 cont3 ol3 tdr pmon sta2 sta3 hoa sel2 bas fstat smk vib afs m3 m6 m9 sc3 cpw heat3 cch xfmr tstat relay hps lps lpc fuse toggle start stop lamp cont cfan cap1 tb nut".split(" "));
