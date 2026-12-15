
// Parts-card drawings for the Airflow tab (160x120)
const SHM="url(#zSteel)",SHMH="url(#zSteelH)",AIRC="#6fb3e8",AIRW="#e0662a";
const airArrow=(d,c=AIRC)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="4 3" marker-end="url(#zArrow)"/>`;

AIR.ill={
 filt:`<rect x="30" y="16" width="100" height="80" fill="url(#zPleat)" stroke="${K}" stroke-width="1.2" filter="url(#zShadow)"/><rect x="30" y="16" width="100" height="80" fill="none" stroke="#c9b48a" stroke-width="4"/>${label(80,30,"16×25×1",K,7)}${label(80,88,"MERV 8",K,7)}<path d="M136 56 h18" stroke="${K}" stroke-width="2" marker-end="url(#zArrow)"/>${label(146,48,"airflow",K,6)}${label(80,114,"PLEATED FILTER: ARROW TOWARD THE BLOWER",K,6)}`,
 blow:`<circle cx="70" cy="58" r="42" fill="url(#zSteel)" stroke="${K}" stroke-width="1.2" filter="url(#zShadow)"/><circle cx="70" cy="58" r="32" fill="#3a3f44"/>${Array.from({length:30},(_,i)=>`<line x1="${70+22*Math.cos(i*Math.PI/15)}" y1="${58+22*Math.sin(i*Math.PI/15)}" x2="${70+31*Math.cos(i*Math.PI/15+0.25)}" y2="${58+31*Math.sin(i*Math.PI/15+0.25)}" stroke="#c4cacf" stroke-width="2"/>`).join("")}<circle cx="70" cy="58" r="12" fill="url(#zMotor)" stroke="${K}"/>${box(120,40,28,18,"url(#zSteelH)",8)}${label(134,52,"cap",K,6)}<path d="M120 49 H82" stroke="#2c3034" stroke-width="1.4"/>${label(70,112,"FORWARD-CURVED WHEEL, MOTOR INSIDE",K,6)}`,
 furn:`${box(44,8,72,104,"url(#zCab)",3)}<rect x="52" y="18" width="56" height="34" rx="2" fill="#3a3f44"/>${[0,1,2,3].map(i=>`<path d="M${58+i*13} 48 q4 -14 8 0 z" fill="#3d7de0"/>`).join("")}<circle cx="80" cy="84" r="20" fill="#3a3f44" stroke="${K}"/>${Array.from({length:16},(_,i)=>`<line x1="${80+12*Math.cos(i*Math.PI/8)}" y1="${84+12*Math.sin(i*Math.PI/8)}" x2="${80+18*Math.cos(i*Math.PI/8+0.3)}" y2="${84+18*Math.sin(i*Math.PI/8+0.3)}" stroke="#c4cacf" stroke-width="1.6"/>`).join("")}${airArrow("M14 100 H42")}${label(22,92,"return",K,6)}${label(132,30,"burners",K,6)}${label(132,84,"blower",K,6)}`,
 ecoil:`<rect x="26" y="14" width="108" height="92" rx="3" fill="url(#zCab)" stroke="${K}" filter="url(#zShadow)"/><path d="M40 98 L80 24 L120 98" fill="none" stroke="url(#zFins)" stroke-width="16" stroke-linejoin="round"/><path d="M40 98 L80 24 L120 98" fill="none" stroke="#c47a45" stroke-width="2" stroke-dasharray="1 5"/><rect x="34" y="98" width="92" height="6" fill="#59626a"/>${airArrow("M80 112 V70")}${label(80,10,"CASED A-COIL",K,7)}${label(134,110,"drain pan",K,6)}`,
 plen:`<path d="M30 110 V40 H130 V110" fill="url(#zSteel)" stroke="${K}" stroke-width="1.2"/><rect x="104" y="40" width="54" height="24" fill="url(#zSteelH)" stroke="${K}"/>${airArrow("M80 104 V56 H150",AIRC)}<circle cx="44" cy="96" r="3" fill="#e8c33a" stroke="${K}"/><circle cx="44" cy="54" r="3" fill="#e8c33a" stroke="${K}"/>${label(26,100,"P3",K,6)}${label(26,58,"P4",K,6)}${label(130,30,"to trunk",K,6)}${label(80,22,"SUPPLY PLENUM",K,7)}`,
 trunk:`<rect x="6" y="36" width="148" height="34" fill="${SHMH}" stroke="${K}" stroke-width="1.2"/><rect x="6" y="30" width="148" height="6" fill="#d8cfa8" stroke="${K}" stroke-width=".6"/><rect x="6" y="70" width="148" height="6" fill="#d8cfa8" stroke="${K}" stroke-width=".6"/>${[40,80,120].map(x=>`<line x1="${x}" y1="36" x2="${x}" y2="70" stroke="${K}" stroke-width="1"/>`).join("")}<rect x="60" y="76" width="14" height="24" fill="${SHM}" stroke="${K}"/>${airArrow("M12 53 H148")}${label(67,110,"takeoff",K,6)}${label(80,22,"INSULATED SHEET METAL TRUNK",K,7)}`,
 damp:`<circle cx="70" cy="56" r="36" fill="${SHM}" stroke="${K}" stroke-width="1.2"/><circle cx="70" cy="56" r="32" fill="#3a3f44"/><rect x="68" y="24" width="4" height="64" fill="#c4cacf" transform="rotate(35 70 56)"/><path d="M106 56 h20" stroke="#59626a" stroke-width="4"/><path d="M126 46 a12 12 0 0 1 0 20" fill="none" stroke="${K}" stroke-width="2"/><rect x="124" y="50" width="22" height="5" fill="${RD}" transform="rotate(35 126 56)"/>${label(136,82,"locking",K,6)}${label(136,90,"quadrant",K,6)}${label(70,108,"BLADE ACROSS THE BRANCH",K,7)}`,
 flex:`<path d="M8 70 C40 40 70 90 100 60 S140 40 154 50" fill="none" stroke="#8d969c" stroke-width="22" stroke-linecap="round"/><path d="M8 70 C40 40 70 90 100 60 S140 40 154 50" fill="none" stroke="#c4cacf" stroke-width="20" stroke-dasharray="2 4" stroke-linecap="round"/>${label(80,22,"INSULATED FLEX DUCT",K,7)}${label(80,104,"pull it tight; sags and kinks add friction",K,6)}`,
 reg:`<rect x="34" y="30" width="92" height="60" rx="3" fill="${WH}" stroke="${K}" stroke-width="1.2" filter="url(#zShadow)"/><rect x="44" y="40" width="72" height="40" fill="#3a3f44"/>${Array.from({length:8},(_,i)=>`<rect x="44" y="${42+i*5}" width="72" height="2.6" fill="#e8ebe6"/>`).join("")}<rect x="120" y="54" width="10" height="12" fill="#c4cacf" stroke="${K}"/>${label(138,52,"lever",K,6)}${airArrow("M80 92 V112")}${label(80,22,"CEILING SUPPLY REGISTER",K,7)}`,
 rgrille:`<rect x="24" y="16" width="112" height="86" rx="3" fill="${WH}" stroke="${K}" stroke-width="1.2" filter="url(#zShadow)"/><rect x="32" y="24" width="96" height="70" fill="#3a3f44"/>${Array.from({length:14},(_,i)=>`<rect x="${32+i*7}" y="24" width="3" height="70" fill="#e8ebe6"/>`).join("")}${airArrow("M80 112 V100")}${label(80,10,"RETURN GRILLE (BIG, LOW VELOCITY)",K,6)}`,
 rduct:`<rect x="6" y="20" width="112" height="40" fill="${SHMH}" stroke="${K}" stroke-width="1.2"/><path d="M118 20 H154 V112 H118 V60 Z" fill="${SHM}" stroke="${K}" stroke-width="1.2"/>${airArrow("M12 40 H136 V106",AIRW)}${label(60,80,"return duct and chase",K,6)}${label(60,90,"700 fpm limit",K,6)}${label(60,12,"RETURN DUCT",K,7)}`,
 ports:`<rect x="6" y="64" width="148" height="34" fill="${SHMH}" stroke="${K}" stroke-width="1.2"/>${airArrow("M10 88 H150")}<path d="M60 64 V54 h2 V64 Z" fill="#2c3034"/><path d="M61 54 V30" stroke="#e9e9e2" stroke-width="3"/><path d="M61 64 V78 h-12" stroke="#59626a" stroke-width="3" fill="none"/>${label(30,50,"tip points",K,6)}${label(30,58,"upstream",K,6)}${box(80,10,52,40,"url(#zPlastic)",5)}<rect x="86" y="16" width="40" height="16" fill="url(#zLcd)"/>${label(106,28,"0.55",K,9)}<path d="M61 30 C61 18 70 14 80 24" fill="none" stroke="#e9e9e2" stroke-width="3"/>${label(80,114,"STATIC TIP IN A TEST PORT",K,7)}`,
 attic:`<path d="M10 70 L80 16 L150 70 Z" fill="#8a6d4d" stroke="${K}" stroke-width="1.2"/><path d="M22 70 L80 26 L138 70 Z" fill="#3a2f26"/><rect x="10" y="70" width="140" height="6" fill="#d8cfa8" stroke="${K}"/><rect x="34" y="58" width="92" height="10" fill="url(#zSteelH)" stroke="${K}"/>${label(80,48,"120°F",AIRW,9)}${label(80,92,"ducts lose heat and gain it",K,6)}${label(80,100,"through the insulation up here",K,6)}${label(80,114,"ATTIC: OUTDOORS + ABOUT 25°F",K,7)}`,
 rooms:`<rect x="10" y="20" width="140" height="80" fill="${WH}" stroke="${K}" stroke-width="1.6"/>${[45,80,115].map(x=>`<line x1="${x}" y1="20" x2="${x}" y2="100" stroke="${K}" stroke-width="1.2"/>`).join("")}${[["LIVING",420],["KITCHEN",260],["BED 1",280],["BED 2",240]].map((r,i)=>`${label(27.5+i*35,52,r[0],K,6)}${label(27.5+i*35,66,r[1],BL,8)}`).join("")}${label(80,14,"DESIGN CFM PER ROOM (MANUAL J)",K,6)}${label(80,114,"420 + 260 + 280 + 240 = 1200 CFM",K,6)}`,
 fanchart:`<path d="M24 10 V96 H150" fill="none" stroke="${K}" stroke-width="1.2"/><path d="M26 22 C70 26 110 50 140 92" fill="none" stroke="#2f6fd6" stroke-width="2.4"/><path d="M26 95 C70 90 110 60 146 20" fill="none" stroke="#c0281c" stroke-width="2.4"/><circle cx="104" cy="54" r="4" fill="${WH}" stroke="${K}"/>${label(56,22,"blower",BL,7)}${label(126,30,"ducts",RD,7)}${label(88,108,"CFM →",K,7)}<text x="14" y="60" font-size="7" font-family="sans-serif" font-weight="600" fill="${K}" transform="rotate(-90 14 60)">STATIC</text>${label(126,62,"operating point",K,6)}`,
 psychart:`<path d="M20 100 H150 V14" fill="none" stroke="${K}" stroke-width="1.2"/><path d="M20 98 C60 92 100 70 130 14" fill="none" stroke="${K}" stroke-width="1.6"/><path d="M20 99 C70 96 110 84 150 60" fill="none" stroke="#9aa3aa" stroke-dasharray="3 3"/><circle cx="66" cy="78" r="4" fill="#2f6fd6"/><circle cx="110" cy="72" r="4" fill="#c0281c"/><path d="M106 72 L70 78" stroke="${K}" stroke-dasharray="3 2"/>${label(56,70,"supply",BL,6)}${label(120,64,"return",RD,6)}${label(98,36,"saturation",K,6)}${label(85,112,"DRY BULB →",K,7)}${label(150,10,"grains",K,6)}`
};

// Big Parts-card drawings (340x250, realistic kit from real.js) for the chart parts and the rooms.
// Numbers are the trainer's default state: high tap, 16 in. return, 1,190 CFM at 0.56 in. w.c.
const aT=(x,y,t,o={})=>`<text x="${x}" y="${y}" text-anchor="${o.a||"middle"}" font-family="IBM Plex Sans,sans-serif" font-size="${o.s||8.5}" font-weight="${o.w||500}" fill="${o.c||"#4a5257"}"${o.h===0?"":` stroke="#fff" stroke-width="2.6" stroke-opacity=".85" paint-order="stroke" stroke-linejoin="round"`}${o.r?` transform="rotate(${o.r} ${x} ${y})"`:""}>${t}</text>`;
// clipboard: hardboard with a chrome clip, white sheet on it
const aBoard=(x,y,w,h)=>`${rSh(x+w/2+4,y+h+5,w*.55,7)}${rBox(x,y,w,h,8,"tan",{r:5,grain:true})}<rect x="${x+9}" y="${y+21}" width="${w-16}" height="${h-27}" fill="#000" opacity=".2" filter="url(#zSoft)"/><rect x="${x+8}" y="${y+18}" width="${w-16}" height="${h-26}" fill="#fbfaf4"/>${rBox(x+w/2-30,y-6,60,20,5,"chrome",{r:4})}${rBolt(x+w/2-20,y+4,2.6)}${rBolt(x+w/2+20,y+4,2.6)}`;
const aGrid=(X,Y,x0,x1,y0,y1,xs,ys,xf=v=>v,yf=v=>v,yRight)=>{let s="";
 for(const v of xs)s+=`<line x1="${X(v)}" y1="${y0}" x2="${X(v)}" y2="${y1}" stroke="#d3d8d6" stroke-width=".7"/>${aT(X(v),y0+11,xf(v))}`;
 for(const v of ys)s+=`<line x1="${x0}" y1="${Y(v)}" x2="${x1}" y2="${Y(v)}" stroke="#d3d8d6" stroke-width=".7"/>${yRight?aT(x1+3,Y(v)+3,yf(v),{a:"start"}):aT(x0-4,Y(v)+3,yf(v),{a:"end"})}`;
 return s+`<path d="M${x0} ${y1} V${y0} H${x1}" fill="none" stroke="#2a3135" stroke-width="1.1"/>`};
const aPoly=pts=>pts.map(p=>p.map(v=>v.toFixed(1)).join(",")).join(" ");
AIR.illL={
fanchart:(()=>{const x0=60,x1=206,y0=190,y1=68,X=q=>x0+(x1-x0)*q/2000,Y=s=>y0-(y0-y1)*s/1.4;
 const s0=AFAN.s0,b=AFAN.b,K=3.98e-7,q0=Math.sqrt(s0/(b+K)),sp0=K*q0*q0;
 const fan=[],sys=[];for(let q=0;q<=2000;q+=40){const s=s0-b*q*q;if(s>=0)fan.push([X(q),Y(s)]);const t=K*q*q;if(t<=1.4)sys.push([X(q),Y(t)])}
 return `${aBoard(10,24,214,222)}
 ${aT(117,59,"BLOWER CURVE vs DUCT CURVE",{s:9,w:700,c:"#2a3135"})}
 ${aGrid(X,Y,x0,x1,y0,y1,[0,500,1000,1500,2000],[0,.2,.4,.6,.8,1,1.2,1.4],v=>v,v=>v.toFixed(1))}
 <line x1="${x0}" y1="${Y(.5)}" x2="${x1}" y2="${Y(.5)}" stroke="#c98a12" stroke-width="1.2" stroke-dasharray="4 3"/>${aT(X(120),Y(.5)-3,"rated 0.5 in. w.c.",{a:"start",c:"#8a5a00",s:8,w:600})}
 <polyline points="${aPoly(fan)}" fill="none" stroke="#2f6fd6" stroke-width="2.4"/><polyline points="${aPoly(sys)}" fill="none" stroke="#c0281c" stroke-width="2.4"/>
 <circle cx="${X(q0)}" cy="${Y(sp0)}" r="4.5" fill="#fbfaf4" stroke="#2a3135" stroke-width="1.8"/>
 <path d="M${X(q0)+3} ${Y(sp0)+3} L${X(1720)} ${Y(.3)}" stroke="#2a3135" stroke-width=".9"/>${aT(X(1760),Y(.3)+9,"operating",{s:8.5,w:700,c:"#2a3135"})}${aT(X(1760),Y(.3)+19,"point",{s:8.5,w:700,c:"#2a3135"})}
 ${aT(117,y0+22,"Airflow, CFM",{s:8.5,w:600,c:"#2a3135"})}${aT(30,(y0+y1)/2,"Static, in. w.c.",{s:8.5,w:600,c:"#2a3135",r:-90})}
 ${aT(x0,y0+36,"blue: blower, high tap",{s:8.5,w:700,c:"#2f6fd6",a:"start"})}${aT(x1,y0+36,"red: ducts",{s:8.5,w:700,c:"#c0281c",a:"end"})}
 ${rSh(286,206,46,6)}${rBox(250,80,64,118,12,"yel",{r:10})}<rect x="257" y="88" width="50" height="102" rx="7" fill="url(#r_blackF)"/>
 ${rLcd(262,96,40,36,["0.56","in. w.c."],13)}
 ${[[270,150],[294,150],[270,172],[294,172]].map(([x,y])=>`<rect x="${x-9}" y="${y-7}" width="18" height="14" rx="5" fill="url(#r_paintF)"/>`).join("")}
 ${rCylV(268,68,82,4,"chrome",{ry:1.4})}${rCylV(296,68,82,4,"chrome",{ry:1.4})}
 ${rHose("M268 68 C268 46 300 36 340 36","#cfe3ea",3.2)}${rHose("M296 68 C296 54 318 50 340 50","#c0281c",3.2)}
 ${aT(336,14,"Hoses to P2 (after the filter)",{a:"end",s:9,w:600,c:"#2a3135"})}${aT(336,26,"and P3 (supply plenum)",{a:"end",s:9,w:600,c:"#2a3135"})}
 ${aT(284,224,"TESP = the dot's height",{s:9.5,w:600,c:"#2a3135"})}${aT(284,238,"1,190 CFM at 0.56 in. w.c.",{s:9,w:600,c:"#2a3135"})}`})(),
psychart:(()=>{const x0=36,x1=184,y0=204,y1=66,gmax=140,X=T=>x0+(x1-x0)*(T-40)/60,Y=g=>y0-(y0-y1)*g/gmax;
 const sat=[],h50=[];for(let T=40;T<=100;T+=1){const g=PSY.Ws(T)*7000;if(g<=gmax)sat.push([X(T),Y(g)]);const h=PSY.Wrh(T,.5)*7000;if(h<=gmax)h50.push([X(T),Y(h)])}
 const R=[76.7,64.5],Sp=[55.0,58.6],ws=Sp[1]/7000,wb=PSY.wb(Sp[0],ws),rh=PSY.rh(Sp[0],ws)*100;
 return `${aBoard(10,24,214,222)}
 ${aT(104,58,"PSYCHROMETRIC CHART (SEA LEVEL)",{s:9,w:700,c:"#2a3135"})}
 ${aGrid(X,Y,x0,x1,y0,y1,[40,50,60,70,80,90,100],[0,20,40,60,80,100,120,140],v=>v,v=>v,true)}
 <polyline points="${aPoly(sat)}" fill="none" stroke="#2a3135" stroke-width="2"/><polyline points="${aPoly(h50)}" fill="none" stroke="#7d868c" stroke-width="1.2" stroke-dasharray="4 3"/>
 ${aT(X(58),Y(106),"100% RH",{s:8,w:700,c:"#2a3135",a:"end"})}${aT(X(88),Y(PSY.Wrh(88,.5)*7000)+2,"50% RH",{s:8,a:"start"})}
 <path d="M${X(R[0])} ${Y(R[1])} L${X(Sp[0])+5} ${Y(Sp[1])+.4}" stroke="#2f6fd6" stroke-width="1.8" stroke-dasharray="4 2"/>
 <circle cx="${X(R[0])}" cy="${Y(R[1])}" r="4.5" fill="#c0281c" stroke="#fff"/><circle cx="${X(Sp[0])}" cy="${Y(Sp[1])}" r="4.5" fill="#2f6fd6" stroke="#fff"/>
 ${aT(X(R[0])+7,Y(R[1])+3,"Return",{s:8,w:700,c:"#a01e14",a:"start"})}${aT(X(R[0])+7,Y(R[1])+13,"77°F, 64 gr",{s:8,w:700,c:"#a01e14",a:"start"})}${aT(X(52),Y(Sp[1])+14,"Supply 55°F, 59 gr",{s:8,w:700,c:"#1f56b0",a:"start"})}${aT(X(59),Y(27),"coil line: cooler and drier",{s:8,w:600,c:"#1f56b0",a:"start"})}
 ${aT(113,y0+23,"Dry bulb, °F",{s:8.5,w:600,c:"#2a3135"})}${aT(x1+20,y1-8,"gr/lb",{s:8,w:600,c:"#2a3135"})}
 ${rSh(286,228,44,6)}${rBox(254,96,58,124,10,"blue",{r:12})}<rect x="260" y="104" width="46" height="108" rx="8" fill="url(#r_blackF)"/>
 ${rLcd(264,112,38,58,[Sp[0].toFixed(1)+"°F","WB "+wb.toFixed(1),Math.round(rh)+"% RH"],10)}
 ${[[274,186],[292,186]].map(([x,y])=>`<rect x="${x-8}" y="${y-7}" width="16" height="14" rx="5" fill="url(#r_paintF)"/>`).join("")}
 ${rCylV(283,14,96,3,"chrome",{ry:1})}${rCylV(283,26,36,4.5,"black",{ry:1.4})}
 ${rBox(236,8,104,16,6,"galv",{r:1})}${aT(250,20,"supply duct",{a:"start",s:8,w:600,c:"#2a3135"})}
 ${aT(292,58,"Probe in",{a:"start",s:9,w:600,c:"#2a3135"})}${aT(292,70,"the supply",{a:"start",s:9,w:600,c:"#2a3135"})}
 ${aT(283,240,"Digital psychrometer",{s:9.5,w:600,c:"#2a3135"})}`})(),
rooms:(()=>{const rm=[[16,112,"Living",420,42],[112,186,"Kitchen",260,149],[186,256,"Bed 1",280,221],[256,326,"Bed 2",240,291]];
 const cy=92,fy=204,dx=10,dy=-7;
 return `${rSh(171,226,166,8)}
 <path d="M0 ${cy-4} L171 4 L342 ${cy-4} Z" fill="#7d6a52" filter="url(#rGrain)"/><path d="M0 ${cy-4} L171 4 L342 ${cy-4}" fill="none" stroke="#4a3a2a" stroke-width="3"/><path d="M16 ${cy-6} L171 14 L326 ${cy-6} Z" fill="#3a2f26"/>
 <rect x="18" y="${cy-14}" width="306" height="9" fill="#e4d29c" filter="url(#rGrain)"/>
 ${rCylH(38,296,cy-22,6,"galv",{grain:true})}<rect x="38" y="${cy-28}" width="258" height="12" fill="#e8d9a8" opacity=".35"/><ellipse cx="38" cy="${cy-22}" rx="2" ry="6" fill="url(#r_galvV)"/>
 ${rm.map(r=>{const m=r[4];return `<path d="M${m} ${cy-17} V${cy-4}" stroke="#6d757b" stroke-width="7"/><path d="M${m} ${cy-17} V${cy-4}" stroke="#b9c0c4" stroke-width="5" stroke-dasharray="1.5 2"/>`}).join("")}
 <path d="M16 ${cy} H326 L${326+dx} ${cy+dy} H${16+dx} Z" fill="#cfc6b4"/>
 ${rm.map(([a,b2],i)=>`<rect x="${a}" y="${cy}" width="${b2-a}" height="${fy-cy}" fill="${["#efe6d6","#e9eee6","#ece4ea","#e6ebef"][i]}"/><path d="M${a} ${cy} L${a+dx} ${cy+dy} V${fy+dy} L${a} ${fy}" fill="#000" opacity=".06"/>`).join("")}
 ${rm.slice(1).map(([a])=>`<rect x="${a-3}" y="${cy}" width="6" height="${fy-cy}" fill="#d9cdb6" stroke="#a89a85" stroke-width=".8"/><rect x="${a-2}" y="${fy-46}" width="4" height="46" fill="#bfb29a" opacity=".7"/>`).join("")}
 <path d="M16 ${fy} H326 L${326+dx} ${fy+dy} H${16+dx} Z" fill="#b48a5a" filter="url(#rGrain)"/><rect x="12" y="${fy}" width="318" height="12" fill="url(#zBrick)"/>
 <rect x="10" y="${cy}" width="7" height="${fy-cy}" fill="#d9cdb6" stroke="#a89a85"/><rect x="325" y="${cy}" width="7" height="${fy-cy}" fill="#d9cdb6" stroke="#a89a85"/>
 ${rm.map(([a,b2,n,d,m],i)=>{const c=i?(a+b2)/2:90;return `<rect x="${m-12}" y="${cy}" width="24" height="4" fill="#f4f4f0" stroke="#7d868c" stroke-width=".6"/>${i?[-7,0,7].map(o=>`<path d="M${m+o} ${cy+6} q${o*.6} 10 ${o*1.3} 20" fill="none" stroke="#2f6fd6" stroke-width="1.5" stroke-dasharray="3 2"/>`).join(""):""}${aT(c,cy+46,n.toUpperCase(),{s:9,w:700,c:"#2a3135"})}${aT(c,cy+58,"design",{s:8})}${aT(c,cy+69,d+" CFM",{s:8.5,w:600,c:"#1f56b0"})}`}).join("")}
 <path d="M22 ${cy+4} H62 L52 ${cy+48} H32 Z" fill="#30363a" opacity=".92"/><path d="M26 ${cy+6} H58" stroke="#5a6266" stroke-width="2"/>
 ${rBox(28,cy+48,28,22,5,"black",{r:3})}${rLcd(31,cy+52,22,12,["422"],8)}${rCylV(42,cy+70,fy-2,2,"al",{top:false})}
 ${rL(54,cy+62,70,cy+84,58,cy+98,"Flow hood: 422 CFM")}
 ${aT(171,cy-40,"ATTIC: TRUNK AND BRANCHES",{s:8.5,w:700,c:"#efe6d6",h:0})}
 ${aT(171,236,"420 + 260 + 280 + 240 = 1,200 CFM design (3 tons × 400)",{s:9.5,w:600,c:"#2a3135"})}
 ${aT(171,247,"The flow hood reads what each room really gets",{s:8.5})}`})()
};
