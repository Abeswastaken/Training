/* ============ Airflow drawings: the house cut open lengthwise, its ducts, furnace and coil, and the test instruments ============
 AFA.house(p,L,o) is the still picture (800 x 384 without the instruments, which AFA.kit puts below). AFA.look(S,F,V,o) says how it looks in state S: attributes for HA.set.
 AFA.lanes/AFA.move are the arrows in the ducts: they are moved along their path, one transform per arrow, so nothing is redrawn and taps are never lost.
 Everything that can be tapped is a .part; data-go sends a tap to the page (move a hose, the flow hood or a probe).
 Uses HA (heat_art.js) for letters and shading and the z* gradients from rz.js. */
const AFA={};
AFA.G={reg:[73,197,389,504],room:[[12,134],[138,256],[326,452],[452,556]],grl:293};
/* rooms are drawn left to right: Bedroom 2, Bedroom 1, hall, living room, kitchen. ORD: model room for each register from the left */
AFA.X=[389,504,197,73];AFA.LX=[358,532,229,103];
AFA.ramp=(v,s)=>{if(v<=s[0][0])return s[0][1];for(let i=1;i<s.length;i++)if(v<=s[i][0])return HA.mix(s[i-1][1],s[i][1],(v-s[i-1][0])/(s[i][0]-s[i-1][0]));return s[s.length-1][1]};
/* color of moving air: cold blue, room air grey, hot red */
AFA.air=T=>AFA.ramp(T,[[45,"#1f6fdc"],[60,"#4a97e6"],[73,"#8799a6"],[79,"#9b9690"],[86,"#c58a58"],[98,"#e27a35"],[125,"#dd4623"]]);
/* color of a pressure: below the room blue, above it orange */
AFA.pr=p=>{const f=Math.sqrt(Math.min(1,Math.abs(p)/.5));return HA.mix("#f1f4f4",p<0?"#4b8fe0":"#ee7f3a",f)};
AFA.defs=()=>HA.defs()+`<defs>
 <linearGradient id="rfAatt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b3d30"/><stop offset="1" stop-color="#7a6650"/></linearGradient>
 <linearGradient id="rfAfoil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef2f4"/><stop offset=".3" stop-color="#c3cbd1"/><stop offset=".75" stop-color="#98a3aa"/><stop offset="1" stop-color="#6f7a81"/></linearGradient>
 <linearGradient id="rfAfoilv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#dfe5e8"/><stop offset=".3" stop-color="#bcc5cb"/><stop offset="1" stop-color="#727d84"/></linearGradient>
 <linearGradient id="rfAshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c262c" stop-opacity=".34"/><stop offset=".28" stop-color="#1c262c" stop-opacity="0"/><stop offset=".85" stop-color="#1c262c" stop-opacity="0"/><stop offset="1" stop-color="#1c262c" stop-opacity=".12"/></linearGradient>
 <linearGradient id="rfAshadev" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1c262c" stop-opacity=".3"/><stop offset=".3" stop-color="#1c262c" stop-opacity="0"/><stop offset=".85" stop-color="#1c262c" stop-opacity="0"/><stop offset="1" stop-color="#1c262c" stop-opacity=".12"/></linearGradient>
 <linearGradient id="rfAwbed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe8ee"/><stop offset="1" stop-color="#cbd8e1"/></linearGradient>
 <linearGradient id="rfAwbeb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ebe4ec"/><stop offset="1" stop-color="#dacfdd"/></linearGradient>
 <linearGradient id="rfAwhall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5efe2"/><stop offset="1" stop-color="#e8dfcb"/></linearGradient>
 <linearGradient id="rfAwliv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3ecd9"/><stop offset="1" stop-color="#e5dabf"/></linearGradient>
 <linearGradient id="rfAwkit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e7eee2"/><stop offset="1" stop-color="#d3dfcb"/></linearGradient>
 <linearGradient id="rfAwclo" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c9cfd2"/><stop offset="1" stop-color="#b3babe"/></linearGradient>
 <linearGradient id="rfAbox" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#333d43"/><stop offset="1" stop-color="#4b575e"/></linearGradient>
 <linearGradient id="rfAcell" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6d777d"/><stop offset=".4" stop-color="#d5dbde"/><stop offset="1" stop-color="#6a747a"/></linearGradient>
 <linearGradient id="rfAcellh" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffcf5a"/><stop offset=".35" stop-color="#ff7d26"/><stop offset="1" stop-color="#c23a1c"/></linearGradient>
 <pattern id="rfAfin" width="3" height="6" patternUnits="userSpaceOnUse"><rect width="3" height="6" fill="#dfe5e8"/><path d="M.7 0V6" stroke="#8c989f" stroke-width=".9"/></pattern>
 <pattern id="rfAfrost" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="#f4f9fc"/><path d="M0 7L7 0M1.500 1.500l1.500 1.500M5 5l1 1.500" stroke="#bcd3e2" stroke-width="1"/></pattern>
 <pattern id="rfAwood" width="22" height="80" patternUnits="userSpaceOnUse"><rect width="22" height="80" fill="#b8874f"/><path d="M5 0V80M14 0V80" stroke="#9a6d3b" stroke-width="1" opacity=".6"/></pattern>
 <linearGradient id="rfAyel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf3d"/><stop offset="1" stop-color="#dd9e10"/></linearGradient>
 <linearGradient id="rfAhood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2f6fb3"/><stop offset=".45" stop-color="#5c9bdb"/><stop offset="1" stop-color="#27598f"/></linearGradient>
</defs>`;
AFA.t=(x,y,s,o={})=>HA.l(x,y,s,{s:11.5,...o});
AFA.lt=(x,y,s,o={})=>HA.l(x,y,s,{s:11.5,c:"#fbf6ec",h:"#3a2f25",...o});

/* ---------------- arrows that travel along a duct ---------------- */
/* id: [points, distance between arrows, size] */
AFA.LANE={
 ret:[[[293,162],[293,50],[770,50],[770,334],[748,334]],31,1],
 suc:[[[734,336],[688,336]],20,.8],
 blo:[[[684,312],[684,186]],25,.95],
 plm:[[[684,186],[684,112],[404,112]],29,1],
 trk:[[[398,112],[152,112]],29,.85],
 b3:[[[152,112],[122,107],[98,112],[84,126],[76,142],[73,160]],20,.7],
 b2:[[[197,122],[197,160]],19,.7],b0:[[[389,126],[389,160]],19,.7],b1:[[[504,126],[504,160]],19,.7],
 j3a:[[[73,172],[60,196],[40,222]],20,.8],j3b:[[[73,172],[86,196],[106,222]],20,.8],
 j2a:[[[197,172],[184,196],[164,222]],20,.8],j2b:[[[197,172],[210,196],[230,222]],20,.8],
 j0a:[[[389,172],[376,196],[356,222]],20,.8],j0b:[[[389,172],[402,196],[422,222]],20,.8],
 j1a:[[[504,172],[491,196],[473,222]],20,.8],j1b:[[[504,172],[517,196],[535,222]],20,.8],
 g:[[[293,232],[293,176]],19,.8],
 lks:[[[318,100],[312,76]],12,.8],lkt:[[[566,97],[572,76]],12,.8],
 lkr:[[[610,82],[610,58]],12,.7],dis:[[[180,146],[164,150],[142,146]],15,.8],
 u3:[[[118,360],[118,366],[140,366]],14,.6]};
AFA.mk=l=>{const p=l[0];let s=0;l.d=[0];for(let i=1;i<p.length;i++){s+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);l.d.push(s)}l.len=s;l.n=Math.max(1,Math.round(s/l[1]));return l};
Object.values(AFA.LANE).forEach(AFA.mk);
AFA.pt=(l,d)=>{const p=l[0];let i=1;while(i<p.length-1&&d>l.d[i])i++;const a=p[i-1],b=p[i],f=(d-l.d[i-1])/(l.d[i]-l.d[i-1]);return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,Math.atan2(b[1]-a[1],b[0]-a[0])*57.296]};
/* set: another list of lanes, each put through AFA.mk */
AFA.lanes=(p,set=AFA.LANE)=>`<g pointer-events="none">${Object.keys(set).map(id=>{const l=set[id];return `<g id="${p}L_${id}" display="none">${[...Array(l.n)].map((_,i)=>{const q=AFA.pt(l,(i+.5)*l.len/l.n);return `<path transform="translate(${q[0].toFixed(1)} ${q[1].toFixed(1)}) rotate(${q[2].toFixed(0)}) scale(${l[2]})" d="M-9 -2.600H1V-6.500L9.500 0L1 6.500V2.600H-9Z"/>`}).join("")}</g>`}).join("")}</g>`;
/* list: {id:[feet a minute, color] or 0}. off keeps each lane's travel between calls */
AFA.move=(p,list,dt,off,set=AFA.LANE)=>{for(const id in list){const g=document.getElementById(p+"L_"+id);if(!g)continue;const v=list[id],l=set[id],on=v&&v[0]>12;if((g.getAttribute("display")!=="none")!==!!on)g.setAttribute("display",on?"inline":"none");if(!on)continue;
  if(g.getAttribute("fill")!==v[1])g.setAttribute("fill",v[1]);const st=l.len/l.n;off[id]=((off[id]||0)+dt*Math.min(150,10+v[0]/10))%st;if(!dt)continue;
  for(let i=0,e=g.firstElementChild;e;i++,e=e.nextElementSibling){const d=i*st+off[id],q=AFA.pt(l,d),o=Math.min(1,d/9,(l.len-d)/9);e.setAttribute("transform",`translate(${q[0].toFixed(1)} ${q[1].toFixed(1)}) rotate(${q[2].toFixed(0)}) scale(${(l[2]*(.35+.65*Math.max(0,o))).toFixed(2)})`)}}};

/* ---------------- rooms ---------------- */
AFA.bed=(x,y,w,c,d)=>`<ellipse cx="${x+w/2}" cy="${y}" rx="${w*.54}" ry="3" fill="#000" opacity=".2"/><rect x="${x}" y="${y-46}" width="7" height="46" rx="2" fill="url(#rfAwood)" stroke="#6b4a24" stroke-width=".8"/><rect x="${x+w-6}" y="${y-26}" width="6" height="26" rx="2" fill="url(#rfAwood)" stroke="#6b4a24" stroke-width=".8"/><rect x="${x+5}" y="${y-14}" width="${w-9}" height="7" fill="#8d6535"/><rect x="${x+6}" y="${y-27}" width="${w-11}" height="14" rx="4" fill="#fbfaf6" stroke="#b9b3a6" stroke-width=".8"/><path d="M${x+24} ${y-27}H${x+w-9}q4 0 4 4V${y-11}H${x+24}Z" fill="${c}" stroke="${d}" stroke-width=".8"/><rect x="${x+8}" y="${y-33}" width="20" height="9" rx="4" fill="#fff" stroke="#b9b3a6" stroke-width=".8"/>`;
/* a door in the back wall, seen from the room: do = open, dc = shut */
AFA.door=(k,i,x,y)=>`<g class="part" data-p="xfer" tabindex="0"><rect class="hl" x="${x-1}" y="${y-103}" width="36" height="12" rx="1" fill="#fbfbf8" stroke="#6d7579" stroke-width=".9"/><path d="M${x+3} ${y-100}h28M${x+3} ${y-97}h28M${x+3} ${y-94}h28" stroke="#59636a" stroke-width="1.300"/><g ${k.a("xf"+i)}><path d="M${x-2} ${y-104}h38v14h-38z" fill="#c8a06a" stroke="#7b5a30" stroke-width=".8"/><path d="M${x-4} ${y-106}l8 6M${x+38} ${y-106}l-8 6M${x-4} ${y-88}l8 -6M${x+38} ${y-88}l-8 -6" stroke="#e9e4d2" stroke-width="4"/></g></g><g class="part" data-p="door" data-go="door:${i}" data-n="Bedroom ${i+1} door. Tap to shut or open it" tabindex="0"><rect class="hl" x="${x-4}" y="${y-88}" width="42" height="88" fill="#f7f4ec" stroke="#a59b86" stroke-width=".9"/><g ${k.a("do"+i)}><rect x="${x}" y="${y-84}" width="34" height="84" fill="#8d8676"/><rect x="${x}" y="${y-84}" width="34" height="84" fill="url(#rfAwhall)" opacity=".45"/><path d="M${x} ${y-84}l9 7V${y}H${x}Z" fill="#efe9db" stroke="#a59b86" stroke-width=".8"/><circle cx="${x+7}" cy="${y-38}" r="1.300" fill="#c79a2c"/></g><g ${k.a("dc"+i)}><rect x="${x}" y="${y-84}" width="34" height="80" fill="#fdfcf8" stroke="#a59b86" stroke-width=".8"/><path d="M${x+5} ${y-78}h10v28h-10zM${x+19} ${y-78}h10v28h-10zM${x+5} ${y-43}h10v32h-10zM${x+19} ${y-43}h10v32h-10z" fill="#f0ede4" stroke="#c4bba8" stroke-width=".8"/><circle cx="${x+30}" cy="${y-42}" r="2" fill="#d9a92f" stroke="#7d5c10" stroke-width=".5"/><rect x="${x}" y="${y-4}" width="34" height="4" fill="#4b4335"/></g></g>`;
AFA.room=(x0,x1,wall,A)=>`<rect ${A} x="${x0}" y="163" width="${x1-x0}" height="205" fill="url(#${wall})"/><rect x="${x0}" y="361" width="${x1-x0}" height="7" fill="#fbf9f4" stroke="#cfc6b2" stroke-width=".6"/>`;
AFA.reg=(k,i,x)=>`<g class="part" data-p="reg" tabindex="0"><path d="M${x-15} 156L${x-22} 163H${x+22}L${x+15} 156Z" fill="#aeb8be" stroke="#59636a" stroke-width=".8"/><rect class="hl" x="${x-24}" y="161.500" width="48" height="8.500" rx="1.500" fill="#fbfbf8" stroke="#6d7579"/><path d="M${x-20} 168.500l6 -5M${x-13} 168.500l6 -5M${x-6} 168.500l6 -5M${x+1} 168.500l6 -5M${x+8} 168.500l6 -5M${x+15} 168.500l5 -5" stroke="#7b8589" stroke-width="1.200"/><g ${k.a("rc"+i)}><rect x="${x-21}" y="163" width="42" height="5.500" fill="#4b555b"/><path d="M${x+17} 170v7" stroke="#c0392b" stroke-width="2.200" stroke-linecap="round"/></g></g>`;

/* ---------------- the house ---------------- */
AFA.house=(p,L,o={})=>{const k=HA.pen(p,L),X=AFA.X,DK="#39434a";let s="";
 /* roof and attic */
 s+=`<rect width="800" height="8" fill="#cfe2ef"/><g class="part" data-p="attic" tabindex="0"><rect class="hl" x="2" y="6" width="796" height="152" fill="url(#rfAatt)" stroke="#5a4630"/><rect x="0" y="5" width="800" height="8" fill="url(#rfHshin)"/><rect x="0" y="13" width="800" height="4.500" fill="#b98d56" stroke="#7b5a30" stroke-width=".6"/>
  <g stroke="#a98c66" stroke-width="5" opacity=".3">${[40,112,184,256,328,400,472,544,616,688,760].map(x=>`<path d="M${x} 18V142"/>`).join("")}</g>
  <rect x="2" y="140" width="796" height="18" fill="url(#rfHbatt)"/><path d="M2 140Q12 136 24 140T48 140T72 139T96 141T120 139T144 140T168 141T192 139T216 140T240 141T264 139T288 140T312 141T336 139T360 140T384 141T408 139T432 140T456 141T480 139T504 140T528 141T552 139T576 140T600 141T624 139T648 140T672 141T696 139T720 140T744 141T768 139T798 140" fill="none" stroke="#d98d98" stroke-width="1.600"/>${[...Array(20)].map((_,i)=>`<rect x="${20+i*40}" y="142" width="5" height="16" fill="#c79b60" stroke="#7b5a30" stroke-width=".5"/>`).join("")}</g>`;
 /* walls, ceiling, floor */
 s+=`<g class="part" data-p="rooms" tabindex="0">${AFA.room(12,134,"rfAwbed",'class="hl"')}${AFA.room(138,256,"rfAwbeb","")}${AFA.room(260,328,"rfAwhall","")}${AFA.room(328,454,"rfAwliv","")}${AFA.room(454,558,"rfAwkit","")}</g>
  <rect x="562" y="163" width="230" height="205" fill="url(#rfAwclo)"/><path d="M562 214H792M562 265H792M562 316H792M620 163V214M735 163V214M592 214V265M678 214V265M764 214V265M620 265V316M735 265V316M592 316V368M678 316V368M764 316V368" stroke="#a5adb1" stroke-width=".8" opacity=".7"/>
  ${[0,1,2,3].map(i=>{const r=[[328,454],[454,558],[138,256],[12,134]][i];return `<rect ${k.a("rm"+i)} x="${r[0]}" y="163" width="${r[1]-r[0]}" height="205" pointer-events="none"/>`}).join("")}
  <rect x="2" y="158" width="796" height="5.500" fill="#f6f4ee" stroke="#a9a08c" stroke-width=".7"/>
  <rect x="2" y="163" width="10" height="205" fill="#b5714f" stroke="#6b3a22" stroke-width=".8"/><path d="M2 171H12M2 180H12M2 189H12M2 198H12M2 207H12M2 216H12M2 225H12M2 234H12M2 243H12M2 252H12M2 261H12M2 270H12M2 279H12M2 288H12M2 297H12M2 306H12M2 315H12M2 324H12M2 333H12M2 342H12M2 351H12M2 360H12" stroke="#dcb8a2" stroke-width=".9"/>
  <rect x="792" y="163" width="7" height="205" fill="#b5714f" stroke="#6b3a22" stroke-width=".8"/>
  ${[134,256,558].map(x=>`<rect x="${x}" y="163" width="4" height="205" fill="#f6f4ee" stroke="#a9a08c" stroke-width=".7"/>`).join("")}<path d="M326 163.500h5v24q-1 3 -5 3zM451 163.500h6v24q-1 3 -6 3z" fill="#f6f4ee" stroke="#a9a08c" stroke-width=".7"/>
  <rect x="2" y="368" width="556" height="9" fill="url(#rfHoak)"/><rect x="558" y="368" width="240" height="9" fill="#a7a69e"/><rect x="2" y="377" width="796" height="6" fill="url(#rfHslab)"/>`;
 /* furniture */
 s+=AFA.door(k,1,24,368)+AFA.door(k,0,150,368)+`<g pointer-events="none">`+AFA.bed(66,368,64,"#7fa3b4","#4a6b7c")+AFA.bed(190,368,62,"#b58aa5","#7b566c");
 s+=`<g><rect x="404" y="196" width="44" height="46" fill="#fdfcf8" stroke="#a9a08c"/><rect x="408" y="200" width="36" height="38" ${k.a("win")}/><circle ${k.a("sun")} cx="435" cy="209" r="5" fill="#ffd95a"/><path d="M408 238V228Q418 221 428 226T444 223V238Z" ${k.a("gnd")}/><path d="M426 200V238M408 219H444" stroke="#fdfcf8" stroke-width="2.500"/><rect x="401" y="241" width="50" height="4" fill="#fdfcf8" stroke="#a9a08c" stroke-width=".7"/></g>`+AFA.t(426,256,"OUTDOORS",{a:"middle",s:11,c:"#5a5344"})+`<text x="426" y="271" ${k.a("outTxt")} style="font:700 14px var(--display),sans-serif;text-anchor:middle;fill:${HA.DK}">${k.t("outTxt")}</text>`+HA.sofa(334,368,.6);
 s+=`<ellipse cx="506" cy="368" rx="52" ry="3" fill="#000" opacity=".18"/><rect x="458" y="280" width="30" height="88" rx="2" fill="#e9edee" stroke="#8c979d"/><path d="M458 312H488" stroke="#8c979d"/><path d="M484 290v14M484 318v20" stroke="#6f7a80" stroke-width="2"/><rect x="488" y="322" width="68" height="4.500" rx="1" fill="#6b5b4a"/><rect x="490" y="326" width="28" height="42" fill="#dfe3e4" stroke="#7d868b" stroke-width=".8"/><rect x="494" y="338" width="20" height="20" rx="1.500" fill="#2c3438"/><path d="M494 333h2M499 333h2M504 333h2M509 333h2" stroke="#39434a" stroke-width="2.600"/><rect x="518" y="326" width="36" height="42" fill="#b8874f" stroke="#7b5a30" stroke-width=".8"/><path d="M536 327V368M532 344v5M540 344v5" stroke="#7b5a30"/><path d="M528 322v-6q0 -4 4 -4h4" stroke="#8c979d" stroke-width="2.400" fill="none"/></g>`;
 /* thermostat in the hall */
 s+=`<g class="part" data-p="tstat" tabindex="0"><rect x="295" y="242" width="31" height="35" rx="5" fill="#000" opacity=".15"/><rect class="hl" x="294" y="239" width="31" height="35" rx="5" fill="#fdfdfb" stroke="#a9adab"/><rect x="297" y="243" width="25" height="18" rx="2" fill="url(#rfHlcd)" stroke="#15181a"/><text x="309.500" y="257" ${k.a("tsTxt")} style="font:600 13px var(--mono),monospace;text-anchor:middle;fill:#1f2a22">${k.t("tsTxt")}</text><circle cx="309.500" cy="267.500" r="2.800" ${k.a("tsLamp")} stroke="#777" stroke-width=".5"/></g>`;
 /* plastic vent pipe and the refrigerant lines, behind the ducts */
 s+=`<g class="part" data-p="furn" data-n="Furnace: plastic vent pipe" tabindex="-1"><path d="M640 276H626V18" fill="none" stroke="#8b8b82" stroke-width="10"/><path d="M640 276H626V18" fill="none" stroke="#f4f4ee" stroke-width="7.500"/><rect x="620" y="154" width="12" height="12" fill="#d9d9d0" stroke="#8b8b82" stroke-width=".7"/></g><g class="part" data-p="lines" tabindex="0"><path class="hl" d="M592 20H615V232H640" fill="none" stroke="transparent" stroke-width="12"/><path d="M644 236H609V18" fill="none" stroke="#14181a" stroke-width="8"/><path d="M644 236H609V18" fill="none" ${k.a("suc")} stroke-width="5.500"/><path d="M644 226H598V18" fill="none" stroke="#4e2410" stroke-width="4.200"/><path d="M644 226H598V18" fill="none" stroke="#c17a45" stroke-width="2.600"/></g>`;
 /* return grille and return duct */
 const inner=(d,id)=>`<path d="${d}" ${k.a(id)}/>`;
 s+=`<g class="part" data-p="rduct" tabindex="0"><path class="hl" d="M274 158V31H789V366H752V305H751V69H312V158Z" fill="url(#rfAfoilv)" stroke="#4d585f" stroke-width="1.200"/><path d="M274 31H789V69H274Z" fill="url(#rfAfoil)"/><path d="M274 31H789" stroke="#4d585f" stroke-width="1"/>${[352,424,496,568,640,712].map(x=>`<path d="M${x} 31V69" stroke="#8a959c" stroke-width="1.300"/>`).join("")}<path d="M752 118H789M752 196H789M752 262H789" stroke="#8a959c" stroke-width="1.300"/>
  ${inner("M280 158V37H396V63H306V158Z","iR0")}${inner("M395 37H526V63H395Z","iR1")}${inner("M525 37H656V63H525Z","iR2")}${inner("M655 37H783V150H757V63H655Z","iR3")}${inner("M757 149H783V262H757Z","iR4")}${inner("M757 261H783V361H747V309H757Z","iR5")}<path d="M306 37H757V63H306Z" fill="url(#rfAshade)"/><path d="M280 63H306V158H280ZM757 63H783V361H757Z" fill="url(#rfAshadev)"/></g>`;
 s+=`<g ${k.a("lkrG")}><path d="M600 69l3 -7 4 3 5 -5 3 5 5 -3 2 7z" fill="#2a211a"/><path d="M596 72q6 8 12 3q4 6 12 -2" fill="none" stroke="#d7dde0" stroke-width="2.500"/></g>`;
 s+=`<g class="part" data-p="rgrille" tabindex="0"><path d="M276 152H310L317 163H269Z" fill="#aeb8be" stroke="#59636a" stroke-width=".8"/><rect class="hl" x="266" y="161.500" width="54" height="9" rx="1.500" fill="#fbfbf8" stroke="#6d7579"/><path d="${[...Array(9)].map((_,i)=>`M${271+i*5.6} 163.500v5`).join("")}" stroke="#7b8589" stroke-width="1.300"/><g ${k.a("f2")}><rect x="274" y="148" width="38" height="10" fill="#6b5a40" stroke="#3f3322"/><path d="M276 150l4 6 4 -6 4 6 4 -6 4 6 4 -6 4 6 4 -6" stroke="#a5957b" stroke-width="1.300" fill="none"/></g></g>`;
 /* supply trunk and plenum */
 s+=`<g class="part" data-p="trunk" tabindex="0"><path class="hl" d="M650 94H410L394 98H150V126H394L410 130H650Z" fill="url(#rfAfoil)" stroke="#4d585f" stroke-width="1.200"/>${[230,316,460,566].map(x=>`<path d="M${x} ${x>400?94:98}V${x>400?130:126}" stroke="#7d888f" stroke-width="1.300"/>`).join("")}
  ${inner("M651 100H412L396 103.500V120.500L412 124H651Z","iT0")}${inner("M397 103.500H272V120.500H397Z","iT1")}${inner("M273 103.500H155V120.500H273Z","iT2")}<path d="M651 100H412L396 103.500H155V120.500H396L412 124H651Z" fill="url(#rfAshade)"/></g>`;
 s+=`<g ${k.a("lksG")}><path d="M312 98l3 5 4 -3 4 4 3 -6zM560 94l3 5 4 -3 4 4 3 -6z" fill="#2a211a"/><path d="M308 96q8 -8 14 -2M556 92q8 -8 14 -2" fill="none" stroke="#d7dde0" stroke-width="2.500"/></g>`;
 s+=`<g class="part" data-p="plen" tabindex="0"><path class="hl" d="M650 190V94H720V190Z" fill="url(#rfAfoilv)" stroke="#4d585f" stroke-width="1.200"/>${inner("M656 190V124H650V100H714V190Z","iP")}<path d="M656 124H714V190H656Z" fill="url(#rfAshadev)"/><path d="M650 100H714V112H650Z" fill="url(#rfAshade)" opacity=".7"/></g>`;
 /* branches with their dampers */
 [[0,"damp"],[1,"damp"],[2,"damp"]].forEach(([i,c])=>{const x=X[i],y0=i===2?126:130;
  s+=`<g class="part" data-p="${c}" data-go="damp:${i}" data-n="Damper: ${AFM.ROOM[i][0].toLowerCase().replace("bedroom","Bedroom")}. Tap to close it by 10 degrees" tabindex="0"><rect x="${x-14}" y="${y0-3}" width="44" height="34" fill="transparent"/><g ${k.a("bp"+i)}><rect class="hl" x="${x-10}" y="${y0-2}" width="20" height="${160-y0}" fill="url(#rfAfoilv)" stroke="#4d585f"/><rect x="${x-7}" y="${y0-6}" width="14" height="${164-y0}" ${k.a("iB"+i)}/></g><g ${k.a("dm"+i)}><path d="M${x} ${y0+3}V${y0+19}" stroke="#2b3236" stroke-width="3" stroke-linecap="round"/><circle cx="${x}" cy="${y0+11}" r="2" fill="#e3b13c" stroke="#6b4b05" stroke-width=".6"/></g>
   <g><path d="M${x+13} ${y0+20}A10 10 0 0 0 ${x+23} ${y0+10}L${x+13} ${y0+10}Z" fill="#c9d1d5" stroke="#5d686e" stroke-width=".7"/><g ${k.a("dh"+i)}><path d="M${x+13} ${y0+10}V${y0+23}" stroke="#d23b2a" stroke-width="3.200" stroke-linecap="round"/></g><circle cx="${x+13}" cy="${y0+10}" r="2.600" fill="#e3b13c" stroke="#6b4b05" stroke-width=".7"/></g></g>`});
 s+=`<g ${k.a("dcG")}><g transform="rotate(38 197 126)"><rect x="187" y="124" width="20" height="26" fill="url(#rfAfoilv)" stroke="#4d585f"/><rect x="190" y="120" width="14" height="29" fill="#eef2f3"/></g><ellipse cx="197" cy="157" rx="12" ry="3" fill="#20272b"/></g>`;
 /* flex duct to Bedroom 2: a wire coil with a foil jacket */
 const fx="M154 112C132 104 104 102 90 116C78 128 74 142 73 160";
 s+=`<g class="part" data-p="flex" tabindex="0"><g ${k.a("fxOk")}><path class="hl" d="${fx}" fill="none" stroke="#4d585f" stroke-width="22"/><path d="${fx}" fill="none" stroke="#c9d1d6" stroke-width="20"/><path d="${fx}" fill="none" stroke="#8e999f" stroke-width="20" stroke-dasharray="1.500 4.500"/><path d="${fx}" fill="none" stroke-width="11" ${k.a("iF")}/></g>
  <g ${k.a("fxBad")}><path d="M154 112C140 110 132 114 122 118M94 122C80 128 74 142 73 160" fill="none" stroke="#4d585f" stroke-width="22"/><path d="M154 112C140 110 132 114 122 118M94 122C80 128 74 142 73 160" fill="none" stroke="#c9d1d6" stroke-width="20"/><path d="M154 112C140 110 132 114 122 118M94 122C80 128 74 142 73 160" fill="none" stroke="#8e999f" stroke-width="20" stroke-dasharray="1.500 4.500"/><path d="M128 107Q122 124 118 128H98Q94 122 90 112Q96 126 108 126T128 107Z" fill="#a9b4ba" stroke="#4d585f"/><path d="M122 121Q108 126 95 124" stroke="#4d585f" stroke-width="4" fill="none"/></g></g>`;
 [0,1,2,3].forEach(i=>{s+=AFA.reg(k,i,X[i])});
 s+=AFA.unit(k,o);
 s+=AFA.lanes(p);
 s+=`<g class="part" data-p="flex" tabindex="0"><g ${k.a("fxBox")}><g transform="rotate(-4 108 105)"><rect x="86" y="90" width="46" height="32" fill="#c79a63" stroke="#7b5a30"/><path d="M86 100H132M109 90V122" stroke="#a47b45" stroke-width="2"/>${HA.l(109,115,"XMAS",{a:"middle",s:11,c:"#6b3a1a"})}</g></g></g>`;
 /* names */
 s+=`<g ${k.a("labels")} pointer-events="none">${AFA.lt(20,38,"ATTIC",{s:13})}<text x="60" y="38" ${k.a("atTxt")} style="font:700 13px var(--display),sans-serif;fill:#ffd9a8">${k.t("atTxt")}</text>${AFA.lt(450,28.500,"RETURN DUCT",{a:"middle"})}${AFA.lt(470,87,"SUPPLY TRUNK",{a:"middle"})}${AFA.lt(30,92,"FLEX DUCT")}${AFA.lt(420,146,"DAMPER",{a:"start"})}
  ${["LIVING ROOM","KITCHEN","BEDROOM 1","BEDROOM 2"].map((n,i)=>AFA.t(AFA.LX[i],286,n,{a:"middle",c:"#4d5257"})).join("")}${AFA.t(311,313,"HALL",{a:"middle",c:"#5a5344"})}
  ${AFA.t(589,216,"COIL",{a:"end"})}${AFA.t(629,282,"HEAT",{a:"end"})+AFA.t(629,295,"EXCHANGER",{a:"end"})}${AFA.t(629,342,"BLOWER",{a:"end"})}${AFA.t(629,363,"FILTER",{a:"end"})}<path d="M631 360H735" stroke="#fff" stroke-width="1" opacity=".85"/><circle cx="737" cy="360" r="2.200" fill="#fff" stroke="#39434a" stroke-width=".6"/></g>`;
 [0,1,2,3].forEach(i=>{s+=`<text x="${AFA.LX[i]}" y="303" ${k.a("rT"+i)} style="font:700 17px var(--display),sans-serif;text-anchor:middle;fill:${HA.DK}">${k.t("rT"+i)}</text>`});
 return s+AFA.spots(k)};

/* furnace, coil and filter in the closet */
AFA.unit=(k,o={})=>{let s="";const DK="#39434a";
 /* furnace cabinet */
 s+=`<ellipse cx="684" cy="369" rx="56" ry="3.500" fill="#000" opacity=".3"/><g class="part" data-p="furn" tabindex="0"><path d="M734 250l6 -5V361l-6 6z" fill="#7d878d" stroke="${DK}" stroke-width=".8"/><rect class="hl" x="634" y="250" width="100" height="117" rx="2" fill="url(#rfHskin)" stroke="${DK}" stroke-width="1.200"/><rect x="639" y="254" width="90" height="50" fill="url(#rfAbox)"/>
  ${[650,667,684,701,718].map((x,i)=>`<path d="M${x-5} 300V264q0 -6 5 -6t5 6V300z" fill="url(#rfAcell)" stroke="#23292d" stroke-width=".8"/>`).join("")}<g ${k.a("hot")}>${[650,667,684,701,718].map(x=>`<path d="M${x-3.200} 299V265q0 -5 3.200 -5t3.200 5V299z" fill="url(#rfAcellh)"/>`).join("")}</g></g>`;
 /* blower */
 s+=`<g class="part" data-p="furn" tabindex="-1"><rect x="639" y="307" width="90" height="56" fill="url(#rfAbox)"/><path d="M634 305H734" stroke="${DK}" stroke-width="3"/></g>`;
 s+=`<g class="part" data-p="blow" tabindex="0">${HA.blower({a:id=>k.a(id)},680,338,19,"wheel")}<g ${k.a("whD")}><circle cx="680" cy="338" r="17.500" fill="none" stroke="#6b5a3a" stroke-width="7" stroke-dasharray="4 1.800"/><circle cx="680" cy="338" r="13" fill="none" stroke="#a08a62" stroke-width="2" stroke-dasharray="2 3"/></g></g>`;
 /* filter rack */
 s+=`<g class="part" data-p="filt" tabindex="0"><rect class="hl" x="733" y="303" width="${o.deep?20:17}" height="64" rx="1.500" fill="#9aa5ab" stroke="${DK}"/><rect x="736" y="306" width="11" height="58" fill="#f6f3ea" stroke="#8a7a55" stroke-width=".8"/><path d="M737 308${[...Array(11)].map((_,i)=>`L${i%2?737.5:746} ${312+i*4.8}`).join("")}" fill="none" stroke="#a79c84" stroke-width="1.200"/><g ${k.a("fD")}><rect x="740" y="306" width="9" height="58" fill="#66563c"/><path d="M749 308${[...Array(9)].map((_,i)=>`l${i%2?-4:3} 3 ${i%2?3:-4} 3`).join("")}" stroke="#a5957b" stroke-width="2.400" fill="none"/></g></g>`;
 /* coil in its box, with the drain pan and the refrigerant lines */
 s+=`<g class="part" data-p="ecoil" tabindex="0"><path d="M734 188l6 -4V241l-6 6z" fill="#7d878d" stroke="${DK}" stroke-width=".8"/><rect class="hl" x="634" y="188" width="100" height="58" rx="2" fill="url(#rfHskin)" stroke="${DK}" stroke-width="1.200"/><rect x="639" y="192" width="90" height="51" fill="url(#rfAbox)"/>
  <path d="M646 236L679 194H689L722 236H708L684 205L660 236Z" fill="url(#rfAfin)" stroke="#5d686e" stroke-width=".8"/>${[[656,230],[663,221],[670,212],[677,203],[691,203],[698,212],[705,221],[712,230]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.300" fill="#c17a45" stroke="#6b3a1a" stroke-width=".6"/>`).join("")}
  <g ${k.a("cD")}><path d="M660 237L684 206L708 237" fill="none" stroke="#6b5a3e" stroke-width="7" stroke-dasharray="5 1.500"/><path d="M661 238L684 208L707 238" fill="none" stroke="#a5957b" stroke-width="2.500" stroke-dasharray="2 3"/></g><g ${k.a("cI")}><path d="M643 238L678 192H690L725 238H705L684 209L663 238Z" fill="url(#rfAfrost)" stroke="#a9c6d8"/></g>
  <path d="M642 236H662V242H642ZM706 236H726V242H706Z" fill="#cfd6da" stroke="#4d585f" stroke-width=".7"/><g ${k.a("wet")}><path d="M644 239H660M708 239H724" stroke="#3f8fe0" stroke-width="3"/></g></g>`;
 s+=`<path d="M642 240H636V262" fill="none" stroke="#e9e9e2" stroke-width="0"/>`;
 return s};

/* where the hoses, the hood and the probes can go. A group shows only while its tool is picked */
AFA.PORT={p1:[770,290],p2:[727,345],p3:[734,248],p4:[720,176],d1:[167,366],d2:[41,366],out:[12,330]};
AFA.SPOT={grl:[293,150],ret:[770,236],sup:[684,170],r0:[389,166],r1:[504,166],r2:[197,166],r3:[73,166],hall:[309,292],b1:[232,330],b2:[108,330],attic:[232,78]};
AFA.dot=(kind,id,x,y,c,e,part)=>`<g class="part" data-p="${part}" data-go="${kind}:${id}" data-n="${(kind==="m"?AFM.house.PORT:kind==="h"?AFM.house.HOOD:AFM.house.SPOT).find(q=>q[0]===id)[1]}" tabindex="0"><circle cx="${x}" cy="${y}" r="13" fill="transparent"/><circle cx="${x}" cy="${y}" r="8" fill="${c}" opacity=".4"/><circle class="hl" cx="${x}" cy="${y}" r="4.600" fill="${c}" stroke="${e}" stroke-width="1.300"/><circle cx="${x}" cy="${y}" r="1.300" fill="${e}"/></g>`;
AFA.spots=k=>{const P=AFA.PORT,S=AFA.SPOT;
 return `<g pointer-events="none">${["p1","p2","p3","p4"].map(id=>`<circle cx="${P[id][0]}" cy="${P[id][1]}" r="3.400" fill="#2b3236" stroke="#e6ebee" stroke-width="1.300"/>`).join("")}</g><g ${k.a("gM")}>${Object.keys(P).map(id=>AFA.dot("m",id,P[id][0],P[id][1],"#ffd34d","#6b4b05","mano")).join("")}</g><g ${k.a("gH")}>${[0,1,2,3].map(i=>AFA.dot("h","r"+i,AFA.X[i],166,"#ffd34d","#6b4b05","hood")).join("")+AFA.dot("h","ret",293,166,"#ffd34d","#6b4b05","hood")}</g><g ${k.a("gT")}>${Object.keys(S).map(id=>AFA.dot("t",id,S[id][0],S[id][1],"#ffd34d","#6b4b05","thermo")).join("")}</g>
 <g pointer-events="none">${[["p1","P1",-8,4,"end"],["p2","P2",-8,4,"end"],["p3","P3",9,2,"start"],["p4","P4",9,4,"start"]].map(([id,t,dx,dy,a])=>HA.l(P[id][0]+dx,P[id][1]+dy,t,{a,s:12.5,w:700,c:"#fff6d0",h:"#3b2c05"})).join("")}</g>`};

/* the tools where they are now: rubber hoses, flow hood on its pole, two probes */
AFA.tools=k=>`<g pointer-events="none"><path ${k.a("hsB")} fill="none" stroke="#14314f" stroke-width="5.500" stroke-linecap="round"/><path ${k.a("hsBi")} fill="none" stroke="#2f80d8" stroke-width="3.600" stroke-linecap="round"/><path ${k.a("hsR")} fill="none" stroke="#5a150c" stroke-width="5.500" stroke-linecap="round"/><path ${k.a("hsRi")} fill="none" stroke="#e0402c" stroke-width="3.600" stroke-linecap="round"/><circle ${k.a("tpB")} r="4.500" fill="#2f80d8" stroke="#14314f"/><circle ${k.a("tpR")} r="4.500" fill="#e0402c" stroke="#5a150c"/></g>
 <g ${k.a("hdG")}><g class="part" data-p="hood" tabindex="0"><path d="M0 236V200" stroke="#2b3236" stroke-width="0"/><path d="M-3 230V366M3 230V366" stroke="#8c979d" stroke-width="1.600"/><path d="M-14 368L0 352L14 368" stroke="#39434a" stroke-width="2.600" fill="none"/><path class="hl" d="M-33 171H33L15 216H-15Z" fill="url(#rfAhood)" stroke="#173a60" stroke-width="1.200"/><path d="M-20 172L-9 215M0 172V215M20 172L9 215" stroke="#173a60" stroke-width=".8" opacity=".6"/><rect x="-34" y="169" width="68" height="5" rx="2" fill="#2b3236"/><rect x="-18" y="215" width="36" height="17" rx="3" fill="url(#zPlasticDk)" stroke="#0b0d0e"/><rect x="-14" y="218" width="28" height="11" rx="1.500" fill="url(#rfHlcd)"/><text ${k.a("hdTxt")} x="0" y="227" style="font:600 9.5px var(--mono),monospace;text-anchor:middle;fill:#1f2a22">${k.t("hdTxt")}</text></g></g>
 ${["A","B"].map(q=>`<g ${k.a("pr"+q)} pointer-events="none"><path d="M0 0L16 -10" stroke="#dfe5e8" stroke-width="2.600"/><rect x="13" y="-17" width="21" height="8" rx="3.500" transform="rotate(-32 13 -10)" fill="${q==="A"?"#ef8a2c":"#2fa86a"}" stroke="#20272b" stroke-width=".8"/><circle r="3" fill="#fff" stroke="#20272b"/></g>`).join("")}`;

/* ---------------- instruments on the bench below the house ---------------- */
/* only: the instruments that are there, all three without it */
AFA.kit=(p,L,only=["mano","hood","temp"])=>{const k=HA.pen(p,L),box=(x,w,go,part,fill,st)=>`<rect x="${x+2}" y="393" width="${w}" height="74" rx="8" fill="#000" opacity=".22"/><rect class="hl" x="${x}" y="389" width="${w}" height="74" rx="8" fill="${fill}" stroke="${st}"/>`;
 let s=`<rect x="0" y="383" width="800" height="87" fill="#59646b"/><path d="M0 383.500H800" stroke="#39434a"/>`;
 /* flow hood readout */
 if(only.includes("hood"))s+=`<g class="part" data-p="hood" data-go="tool:hood" tabindex="0">${box(6,134,"","","url(#zPlasticDk)","#0b0d0e")}${HA.l(73,403,"FLOW HOOD",{a:"middle",s:12,c:"#eef2f4"})}<rect x="13" y="409" width="120" height="47" rx="3" fill="url(#rfHlcd)"/>${HA.v(20,423,k.a("kH1"),k.t("kH1"),{s:11.5,c:"#24331f"})}<text x="126" y="448" ${k.a("kH2")} style="font:600 18.500px var(--mono),monospace;text-anchor:end;fill:#14210f">${k.t("kH2")}</text></g>`;
 /* two thermo-hygrometers */
 if(only.includes("temp"))s+=`<g class="part" data-p="thermo" data-go="tool:temp" tabindex="0">${box(148,348,"","","url(#zPlasticDk)","#0b0d0e")}${HA.l(161,403,"TWO THERMO-HYGROMETERS",{s:12,c:"#eef2f4"})}<rect x="155" y="409" width="334" height="47" rx="3" fill="url(#rfHlcd)"/><circle cx="165" cy="420" r="4.500" fill="#ef8a2c" stroke="#7a3706"/><circle cx="165" cy="436" r="4.500" fill="#2fa86a" stroke="#0d4b2b"/>${["A","B"].map((q,i)=>HA.v(174,424+i*16,k.a("k"+q+"n"),k.t("k"+q+"n"),{s:12,c:"#24331f"})+HA.v(346,424+i*16,k.a("k"+q+"t"),k.t("k"+q+"t"),{a:"end",s:13,c:"#14210f"})+HA.v(421,424+i*16,k.a("k"+q+"w"),k.t("k"+q+"w"),{a:"end",s:11.5,c:"#24331f"})+HA.v(484,424+i*16,k.a("k"+q+"r"),k.t("k"+q+"r"),{a:"end",s:11.5,c:"#24331f"})).join("")}<path d="M160 441.500H484" stroke="#7d8a66" stroke-width=".7"/>${HA.v(174,453,"","Difference",{s:12,c:"#24331f"})}${HA.v(346,453,k.a("kD"),k.t("kD"),{a:"end",s:13,c:"#14210f"})}</g>`;
 /* dual port manometer */
 s+=`<g class="part" data-p="mano" data-go="tool:mano" tabindex="0">${box(504,290,"","","url(#rfAyel)","#7a5600")}<rect x="511" y="394" width="156" height="64" rx="5" fill="#2c2408"/>${HA.l(589,405,"MANOMETER",{a:"middle",s:11.5,c:"#ffe08a"})}</g>`;
 s+=`<g class="part" data-p="mano" data-go="jack:red" tabindex="0"><rect class="hl" x="514" y="408.500" width="150" height="22" rx="4" ${k.a("jR")}/><circle cx="525" cy="419.500" r="6" fill="#e0402c" stroke="#5a150c" stroke-width="1.500"/><path d="M522 419.500h6M525 416.500v6" stroke="#fff" stroke-width="1.600"/>${HA.v(536,423.5,k.a("jRt"),k.t("jRt"),{s:11.5,c:"#fff"})}</g>`;
 s+=`<g class="part" data-p="mano" data-go="jack:blue" tabindex="0"><rect class="hl" x="514" y="433" width="150" height="22" rx="4" ${k.a("jB")}/><circle cx="525" cy="444" r="6" fill="#2f80d8" stroke="#14314f" stroke-width="1.500"/><path d="M522 444h6" stroke="#fff" stroke-width="1.600"/>${HA.v(536,448,k.a("jBt"),k.t("jBt"),{s:11.5,c:"#fff"})}</g>`;
 s+=`<g pointer-events="none"><rect x="674" y="394" width="113" height="64" rx="4" fill="url(#rfHlcd)" stroke="#6e5a10"/><text x="781" y="422" ${k.a("kM1")} style="font:600 25px var(--mono),monospace;text-anchor:end;fill:#14210f">${k.t("kM1")}</text>${HA.v(781,436,"","in. w.c.",{a:"end",s:11.5,c:"#24331f"})}${HA.v(781,452,k.a("kM2"),k.t("kM2"),{a:"end",s:12.5,c:"#24331f"})}</g>`;
 s+=["Mano","Hood","Temp"].map((n,i)=>`<rect ${k.a("on"+n)} x="${[504,6,148][i]}" y="389" width="${[290,134,348][i]}" height="74" rx="8" fill="none" stroke="#ffe25a" stroke-width="3" pointer-events="none"/>`).join("");
 s+=`<g pointer-events="none"><rect x="541" y="383" width="8" height="8" rx="1.500" fill="url(#zBrass)" stroke="#5e400e" stroke-width=".8"/><rect x="621" y="383" width="8" height="8" rx="1.500" fill="url(#zBrass)" stroke="#5e400e" stroke-width=".8"/></g>`;
 return s+AFA.tools(k)};

/* a hose from a port to its jack on the manometer: down in front of the closet, or along the floor to a bedroom door */
AFA.hose=(id,c)=>{const r=c==="red",ex=r?545:625,A=AFA.PORT[id];if(!A)return `M${ex} 384C${ex} 372 ${ex+10} 371 ${ex+13} 377`;const [x,y]=A,fy=r?375.500:379;
 if(x<300)return `M${x} ${y}Q${x+2} ${fy} ${x+16} ${fy}H${ex-9}Q${ex} ${fy} ${ex} 385`;
 const lx=({p1:758,p2:712,p3:745,p4:745})[id]+(r?3.500:-3.500);return `M${x} ${y}C${x+(x>lx?-12:12)} ${y+6} ${lx} ${y+14} ${lx} ${Math.max(y+34,300)}V${fy-10}Q${lx} ${fy} ${lx-10} ${fy}H${ex+9}Q${ex} ${fy} ${ex} 385`};

/* ---------------- how it looks right now ---------------- */
/* o.F: the faults that may be seen, o.pres: color the ducts by pressure, o.tool: the picked tool, o.bare: no instruments */
AFA.look=(S,F,V,o={})=>{const n=HA.onoff,H=AFM.house,f0=x=>Math.round(x).toLocaleString("en-US"),L={},cold=V.out<=34,pv=!!o.pres,P=S.P,on=S.blow&&S.q>60,Ta=H.attic(V);
 L.win={fill:cold?"#d7e3ec":"#a9d3ef"};L.gnd={fill:cold?"#f6fafc":"#8fae74"};L.sun={display:n(V.out>=45)};L.outTxt={$:`${Math.round(V.out)}\u00b0F`};L.atTxt={$:`${Math.round(Ta)}\u00b0F`};L.labels={display:n(S.labels!==false)};
 L.tsTxt={$:(S.hall??S.T[0]).toFixed(0)};L.tsLamp={fill:S.call?S.mode==="heat"?"#e0662a":"#2f80d8":"#8d979c"};
 /* a room that drifts from the setting takes on some color */
 S.T.forEach((t,i)=>{const d=t-V.set,a=HA.cl((Math.abs(d)-1.5)/9,0,.42);L["rm"+i]={fill:d>0?"#e8562a":"#2f7fe0",opacity:a.toFixed(2)};L["rT"+i]={$:`${t.toFixed(1)}\u00b0F`};L["rc"+i]={display:n(F.closedRegs&&i>1)}});
 [0,1].forEach(i=>{L["do"+i]={display:n(S.door[i])};L["dc"+i]={display:n(!S.door[i])};L["xf"+i]={display:n(!!F.noPath)}});
 /* inside the ducts: a pale metal, or the pressure as a color */
 const m="#f1f4f5",ret=f=>pv?AFA.pr(P[0]*f):m,sup=x=>pv?AFA.pr(x):m,pt=S.pt||0;
 [.25,.4,.55,.7,.85,1].forEach((f,i)=>{L["iR"+i]={fill:ret(f)}});L.iP={fill:sup(P[3])};L.iT0={fill:sup(pt*1.1)};L.iT1={fill:sup(pt)};L.iT2={fill:sup(pt*.96)};[0,1,2].forEach(i=>{L["iB"+i]={fill:sup(pt*.5)}});L.iF={stroke:sup(pt*.45)};
 [0,1,2].forEach(i=>{const a=V["d"+i];L["dm"+i]={transform:`rotate(${a} ${AFA.X[i]} ${i===2?137:141})`};L["dh"+i]={transform:`rotate(${-a} ${AFA.X[i]+13} ${i===2?136:140})`}});
 L.bp2={display:n(!F.disc)};L.dm2.display=n(!F.disc);L.dcG={display:n(!!F.disc)};L.fxOk={display:n(!F.crushed)};L.fxBad={display:n(!!F.crushed)};L.fxBox={display:n(!!F.crushed)};L.lksG={display:n(!!F.supplyLeak)};L.lkrG={display:n(!!F.returnLeak)};L.f2={display:n(!!F.grille2)};
 L.fD={display:n(!!F.filterDirty)};L.whD={display:n(!!F.wheelDirty)};L.cD={display:n(!!F.coilDirty)};L.cI={opacity:HA.cl(S.ice*1.3,0,1).toFixed(2)};L.wet={display:n(!!S.wet)};L.hot={opacity:HA.cl(S.hx||0,0,1).toFixed(2)};L.suc={stroke:S.ice>.12?"#eef6fb":"#2a2f33"};L.wheel={transform:`rotate(${Math.round(o.ang||0)} 680 338)`};
 if(o.bare)return L;
 const T=o.tool||S.tool;L.gM={display:n(T==="mano")};L.gH={display:n(T==="hood")};L.gT={display:n(T==="temp")};L.onMano={display:n(T==="mano")};L.onHood={display:n(T==="hood")};L.onTemp={display:n(T==="temp")};
 const pn={open:"in the room",p1:"P1 before filter",p2:"P2 after filter",p3:"P3 before coil",p4:"P4 after coil",d1:"Bedroom 1 door",d2:"Bedroom 2 door",out:"outdoors"};
 [["R","red"],["B","blue"]].forEach(([q,c])=>{const at=S[c],pick=T==="mano"&&S.hand===c;L["hs"+q]={d:AFA.hose(at,c)};L["hs"+q+"i"]={d:AFA.hose(at,c)};const x=AFA.PORT[at];L["tp"+q]={display:n(!!x),cx:x?x[0]:0,cy:x?x[1]:0};L["j"+q]={fill:pick?c==="red"?"#7a2417":"#1d4a7c":"#4a3d12",stroke:pick?"#fff":"#2c2408","stroke-width":pick?2:1};L["j"+q+"t"]={$:pick&&at==="open"?"now tap a port":pn[at]}});
 const mv=H.mano(S),sg=v=>v>0?"+":v<0?"\u2212":"";L.kM1={$:`${Math.abs(mv)<.005?"":sg(mv)}${Math.abs(mv).toFixed(2)}`};const pa=mv*AFM.PA;L.kM2={$:`${Math.abs(pa)<.5?"":sg(pa)}${Math.abs(pa).toFixed(Math.abs(pa)<20?1:0)} Pa`};
 const hn=H.HOOD.find(h=>h[0]===S.hood),hx=S.hood==="ret"?293:S.hood?AFA.X[+S.hood[1]]:0;L.hdG={display:n(!!S.hood),transform:`translate(${hx} 0)`};L.hdTxt={$:S.hood?f0(H.hood(S)):""};L.kH1={$:S.hood?{r0:"living room",r1:"kitchen",r2:"Bedroom 1",r3:"Bedroom 2",ret:"return grille"}[S.hood]:"not in use"};L.kH2={$:S.hood?`${f0(H.hood(S))} CFM`:"--"};
 const sp={grl:"return grille",ret:"at the furnace",sup:"after the coil",r0:"living room reg",r1:"kitchen reg",r2:"Bed 1 register",r3:"Bed 2 register",hall:"hall",b1:"in Bedroom 1",b2:"in Bedroom 2",attic:"attic"},A=AFM.air;
 [["A","pa"],["B","pb"]].forEach(([q,c])=>{const id=S[c],x=id&&AFA.SPOT[id];L["pr"+q]={display:n(!!x),transform:x?`translate(${x[0]} ${x[1]})`:""};if(!id){L["k"+q+"n"]={$:T==="temp"&&S.hp===c?"tap a spot":"not in use"};L["k"+q+"t"]={$:"--"};L["k"+q+"w"]={$:""};L["k"+q+"r"]={$:""};return}
  const [t,w]=H.spot(S,V,id);L["k"+q+"n"]={$:sp[id]};L["k"+q+"t"]={$:`${t.toFixed(1)}\u00b0F`};L["k"+q+"w"]={$:`WB ${A.wb(t,w).toFixed(1)}`};L["k"+q+"r"]={$:`RH ${Math.round(Math.min(1,A.rh(t,w))*100)}%`}});
 L.kD={$:S.pa&&S.pb?`${Math.abs(H.spot(S,V,S.pa)[0]-H.spot(S,V,S.pb)[0]).toFixed(1)}\u00b0F`:"--"};
 return L};
/* speeds (feet a minute) and colors of the arrows */
AFA.air2=(S,F,V)=>{const c=AFA.air,q=S.q,on=S.blow&&q>40,b=S.brq||S.fl,Tr=c(S.Tret),Ts=c(S.Tsup),x={};
 x.ret=on?[q/1.77,Tr]:0;x.suc=on?[q/2,Tr]:0;x.blo=on?[q/2,S.fire||S.hx>.3?Ts:Tr]:0;x.plm=on?[q/1.33,Ts]:0;x.trk=on?[(b[2]+b[3])/.9,Ts]:0;
 [0,1,2,3].forEach(i=>{const off=i===2&&F.disc;x["b"+i]=on&&!off?[b[i]/(i?.35:.55),c(i===3?(S.Tsup+S.Treg[3])/2:S.Tsup)]:0;const v=on&&S.fl[i]>12?[S.fl[i]/.5,c(S.Treg[i])]:0;x["j"+i+"a"]=v;x["j"+i+"b"]=v});
 x.g=on?[S.qg/2.6,c(S.Tg??S.hall)]:0;const lk=on&&F.supplyLeak?[500,Ts]:0;x.lks=lk;x.lkt=lk;x.lkr=on&&F.returnLeak?[500,c(AFM.house.attic(V))]:0;x.dis=on&&F.disc?[700,Ts]:0;x.u3=0;return x};
