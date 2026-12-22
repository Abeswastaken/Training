/* ============ Refrigeration lesson art: cut-open metering devices, small coils, PT tables ============
 Everything is drawn around its own origin and placed with a transform. Gradient ids start with rf so REF.uniq can rename them. */
const RA={};
RA.defs=()=>REF.defs()+TXVA.defs+`<defs>
 <linearGradient id="rfBodyH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a681e"/><stop offset=".25" stop-color="#ecca72"/><stop offset=".6" stop-color="#cda03a"/><stop offset="1" stop-color="#6f5014"/></linearGradient>
 <linearGradient id="rfDark" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#17191b"/><stop offset=".4" stop-color="#596369"/><stop offset="1" stop-color="#131516"/></linearGradient>
 <linearGradient id="rfCyl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8f958b"/><stop offset=".3" stop-color="#dde1d6"/><stop offset=".7" stop-color="#b9beb2"/><stop offset="1" stop-color="#7d8379"/></linearGradient>
 <linearGradient id="rfN2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4b555b"/><stop offset=".28" stop-color="#b4bec4"/><stop offset=".62" stop-color="#77838a"/><stop offset="1" stop-color="#343c41"/></linearGradient>
 <linearGradient id="rfPmp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d4c8c"/><stop offset=".3" stop-color="#5b95dc"/><stop offset=".7" stop-color="#2f6bb8"/><stop offset="1" stop-color="#173c70"/></linearGradient>
 <linearGradient id="rfMicB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0803c"/><stop offset="1" stop-color="#b8480f"/></linearGradient>
</defs>`;
RA.tube=TXVA.tube;RA.bub=TXVA.bub;RA.txv=TXVA.valve;RA.bulb=TXVA.bulb;
RA.at=(x,y,k,g)=>`<g transform="translate(${x} ${y}) scale(${k})">${g}</g>`;
/* piston in a distributor, cut open. o: {rev: true = heat pump flow reversed, so the piston is off its seat and refrigerant goes round it} */
RA.piston=(o={})=>{const C=REF.COL,r=o.rev,L=r?C.liq:C.liq,px=r?-26:14;let s="";
 s+=RA.tube(-250,-120,0,13,C.liq);
 // feeder tubes to the coil
 [-54,-19,19,54].forEach((y,i)=>{const e=[-88,-30,30,88][i],d=`M112 ${y*0.42} C150 ${y*0.6} 170 ${e} 250 ${e}`;s+=`<path d="${d}" stroke="#7d3f1c" stroke-width="13" fill="none"/><path d="${d}" stroke="#d98f58" stroke-width="9.5" fill="none"/><path d="${d}" stroke="${r?C.liq:C.mix}" stroke-width="6" fill="none"/>`;if(!r)s+=`<path d="${d}" stroke="#eaf3ff" stroke-width="2.6" stroke-dasharray="1 9" stroke-linecap="round" fill="none"/>`});
 // body: straight barrel, then the distributor cone
 s+=`<path d="M-96 -40 H52 L118 -56 Q124 -56 124 -48 V48 Q124 56 118 56 L52 40 H-96 Z" fill="url(#rfBodyH)" stroke="#5e400e" stroke-width="1.6"/><path d="M-90 -33 H50 L116 -49 V49 L50 33 H-90 Z" fill="url(#rfCut)"/>`;
 // cavities: piston barrel, expansion cone
 s+=`<path d="M-120 -13 H-90 V-22 H44 V22 H-90 V13 H-120 Z" fill="${C.liq}"/><path d="M${r?44:44} -22 L112 -36 V36 L44 22 Z" fill="${r?C.liq:"#7fb0ee"}"/>`;
 // seat ring at the coil end
 s+=`<path d="M40 -22 H48 V-9 H40 Z M40 9 H48 V22 H40 Z" fill="url(#rfBody)" stroke="#5e400e" stroke-width=".8"/>`;
 // the piston: fluted slug with a cone nose, a drilled hole through the middle
 s+=`<g transform="translate(${px} 0)"><path d="M-44 -14 H14 L26 -8 V8 L14 14 H-44 Z" fill="url(#rfBodyH)" stroke="#5e400e" stroke-width="1.2"/><path d="M-36 -14 V14 M-28 -14 V14" stroke="#8a681e"/><rect x="-44" y="-2.6" width="70" height="5.2" fill="${r?C.liq:"#3a2a10"}"/>${r?"":`<rect x="-44" y="-2" width="40" height="4" fill="${C.liq}"/><rect x="-4" y="-2" width="30" height="4" fill="#9aa8c8"/>`}<text x="-10" y="-5" class="lsGn" style="font-size:8px;fill:#4a3508">59</text></g>`;
 if(!r)s+=`<path d="M41 0 L108 -22 V22 Z" fill="#dcebfd" opacity=".85"/>`+RA.bub([[58,0],[70,-8],[74,7],[88,-15],[90,3],[92,17],[104,-5],[106,14],[104,-24],[106,28]],2.6);
 else s+=[[-17],[17]].map(([y])=>K.arrow(`M36 ${y} H-74`,"#fff",2)).join("");
 // flare nut on the liquid side
 s+=`<path d="M-136 -34 L-96 -42 V42 L-136 34 Z" fill="url(#rfBodyH)" stroke="#5e400e" stroke-width="1.4"/><path d="M-134 -13 L-97 -16 M-134 13 L-97 16" stroke="#7a5a18" stroke-width="1.4"/>`;
 return s};
/* electronic expansion valve cut open. steps 0..480 */
RA.eev=(o={})=>{const C=REF.COL,f=Math.max(0,Math.min(1,(o.steps??214)/(o.max||480))),up=f*17;let s="";
 s+=RA.tube(-(o.tl||170),-44,10,11,C.liq);
 s+=`<rect x="-15" y="78" width="30" height="80" fill="url(#rfTubeL)"/><rect x="-11" y="78" width="22" height="80" fill="${C.mix}"/>`;
 if(f>.01)s+=RA.bub([[-4,92],[5,104],[-3,118],[4,130],[-5,142],[5,150]],2.6);
 // motor can with the coil cut open
 s+=`<path d="M-58 -170 Q-58 -182 0 -182 Q58 -182 58 -170 V-62 H-58 Z" fill="url(#rfDark)" stroke="#0f1112"/><rect x="-50" y="-166" width="100" height="98" fill="#2a2f33"/>`;
 [-150,-118].forEach(y=>[-46,24].forEach(x=>{s+=`<rect x="${x}" y="${y}" width="22" height="26" fill="#3a4247"/>`;for(let i=0;i<4;i++)for(let j=0;j<3;j++)s+=`<circle cx="${x+4+j*7}" cy="${y+4+i*6}" r="2.7" fill="#d98f58" stroke="#7d3f1c" stroke-width=".6"/>`}));
 s+=`<rect x="-20" y="-160" width="40" height="${84}" rx="3" fill="url(#rfHead)" stroke="#5f686d"/>`;for(let i=0;i<5;i++)s+=`<rect x="-20" y="${-154+i*16}" width="40" height="8" fill="${i%2?"#c0392b":"#2f6fd6"}" opacity=".55"/>`;
 // body
 s+=`<rect x="-48" y="-62" width="96" height="146" rx="6" fill="url(#rfBody)" stroke="#5e400e" stroke-width="1.6"/><rect x="-41" y="-56" width="82" height="134" fill="url(#rfCut)"/>`;
 s+=`<path d="M-48 -1 H-24 V-22 H24 V40 H7 V56 H-7 V40 H-24 V21 H-48 Z" fill="${C.liq}"/><path d="M-7 48 H7 V56 L12 84 H-12 L-7 56 Z" fill="${f>.01?"#7fb0ee":"#c3d4e6"}"/>`;
 // threaded needle
 s+=`<rect x="-6" y="${-76}" width="12" height="${74-up}" fill="url(#rfRod)" stroke="#4c555b" stroke-width=".8"/>`;for(let i=0;i<7;i++)s+=`<path d="M-6 ${-56+i*5} l12 2.4" stroke="#6b757b"/>`;
 s+=`<path d="M-8 ${14-up} H8 V${30-up} L1.5 ${52-up} H-1.5 L-8 ${30-up} Z" fill="url(#rfRod)" stroke="#4c555b" stroke-width=".9"/><rect x="-6" y="${-3-up}" width="12" height="18" fill="url(#rfRod)" stroke="#4c555b" stroke-width=".6"/>`;
 return s};
/* a hole in a brass wall, seen from the side: solid liquid gives a full spray, flash gas chokes it */
RA.port=(flash)=>{const C=REF.COL;let s=RA.tube(-300,0,0,20,flash?"#eab07a":C.liq);
 if(flash){const b=[];for(let i=0;i<36;i++)b.push([-292+i*8+((i*29)%7),((i*i*13+i*7)%29)-14]);s+=RA.bub(b,5.4)}
 s+=`<rect x="0" y="-42" width="40" height="84" rx="4" fill="url(#rfBodyH)" stroke="#5e400e" stroke-width="1.5"/><rect x="0" y="-5" width="40" height="10" fill="${flash?"#eab07a":C.liq}"/>`+(flash?RA.bub([[8,0],[20,1],[33,-1]],4):"");
 s+=`<path d="M40 -26 H240 V26 H40 Z" fill="#dfeafa"/><path d="M40 -26 H240 M40 26 H240" stroke="url(#rfBrass)" stroke-width="5"/>`;
 s+=flash?`<path d="M40 -3 L150 -9 V9 L40 3 Z" fill="${C.mix}" opacity=".35"/>`+RA.bub([[60,0],[76,-3],[92,4],[108,-4],[124,2],[140,-3]],3):`<path d="M40 -5 L240 -24 V24 L40 5 Z" fill="${C.mix}" opacity=".85"/>`+RA.bub([[70,2],[96,-6],[118,8],[142,-10],[160,5],[186,-14],[204,10],[224,-4],[228,17]],3);
 return s};
/* condenser and evaporator side by side with the liquid and vapor where the model says they are */
RA.pair=(r,o={})=>{const C=REF.COL,W=o.w||132,H=66;const c=REF.slab({x:0,y:0,w:W,h:H,kind:"cond",f:Math.max(0,Math.min(.8,r.fSC)),rows:5,tw:6.5,air:false}),e=REF.slab({x:W+22,y:0,w:W,h:H,kind:"evap",f:r.SH>.3?Math.max(.05,Math.min(.85,r.fSH)):0,rows:5,tw:6.5,air:false});
 return c+e+(o.air?RA.bub([[16,14],[34,13],[52,15],[72,13],[94,14],[112,15],[26,26],[60,26],[90,27]],3.4):"")+K.txt(W/2,H+17,"condenser")+K.txt(W*1.5+22,H+17,"evaporator")};
/* PT table for a drill: rows of [°F, psig at the dew point, psig at the bubble point] as HTML */
RA.ptRows=(n,T0,cnt=8,st=5)=>{const g=RF.at(n,40,"Pb")-RF.at(n,40,"Pd")>1,rows=[];for(let i=0;i<cnt;i++){const T=T0+i*st;rows.push([T,RF.at(n,T,"Pd")-14.7,RF.at(n,T,"Pb")-14.7])}return {g,rows}};
RA.ptHTML=(n,T0,cnt,st)=>{const {g,rows}=RA.ptRows(n,T0,cnt,st);return `<table class="lsTbl raPT"><caption>${n} PT chart, psig</caption><tr><th>°F</th>${g?"<th>Dew (vapor)</th><th>Bubble (liquid)</th>":"<th>psig</th>"}</tr>${rows.map(([T,d,b])=>`<tr><td>${T}</td><td>${K.f0(d)}</td>${g?`<td>${K.f0(b)}</td>`:""}</tr>`).join("")}</table>`};
/* refrigerant cylinder standing on a scale, valve down so liquid comes out. (0,0) = centre of the scale top. o: {n, lcd} */
/* refrigerant cylinder on a scale. o.n = refrigerant, o.lcd = what the scale shows, o.rec = gray and yellow recovery cylinder */
RA.cyl=(o={})=>`<ellipse cx="0" cy="38" rx="104" ry="7" fill="#000" opacity=".16"/><path d="M-100 6 H100 L108 30 Q108 36 100 36 H-100 Q-108 36 -108 30 Z" fill="#2b3134" stroke="#111"/><rect x="-96" y="0" width="192" height="8" rx="3" fill="#7d868c"/><rect x="-62" y="12" width="124" height="20" rx="3" fill="#0f1315"/><text x="0" y="27" class="lsLcd" style="font-size:14px">${o.lcd||"0 lb 0 oz"}</text>
 <path d="M-46 0 V-22 Q-46 -30 -38 -30 H38 Q46 -30 46 -22 V0" fill="none" stroke="#8a9094" stroke-width="7"/><rect x="-9" y="-26" width="18" height="16" rx="2" fill="url(#rfBrassV)" stroke="#5e400e"/><rect x="7" y="-22" width="16" height="8" rx="2" fill="url(#rfBrass)" stroke="#5e400e"/>
 <path d="M-58 -52 Q-58 -30 -34 -30 H34 Q58 -30 58 -52 V-176 Q58 -206 28 -206 H-28 Q-58 -206 -58 -176 Z" fill="url(#rfCyl)" stroke="#6e7468" stroke-width="1.4"/><rect x="-58" y="-152" width="116" height="62" fill="#fbfbf8" stroke="#8d938a" stroke-width=".7"/><rect x="-58" y="-152" width="116" height="9" fill="#d98aa4"/><text x="0" y="-120" class="lsL" style="font-size:19px;text-anchor:middle;fill:#22282b">${o.n||"R-410A"}</text><text x="0" y="-102" class="lsG" style="font-size:10px;text-anchor:middle;fill:#4a5257">${o.rec?"recovery":"25 lb"}</text>${o.rec?`<path d="M-58 -154 V-176 Q-58 -206 -28 -206 H28 Q58 -206 58 -176 V-154 Z" fill="#e3bd22" stroke="#6e5a08" stroke-width="1.2"/><path d="M-46 -180 Q-44 -196 -28 -198" stroke="#fff" stroke-width="4" opacity=".5" fill="none" stroke-linecap="round"/>`:""}<path d="M-46 ${o.rec?-84:-172} V-60" stroke="#fff" stroke-width="5" opacity=".35" stroke-linecap="round"/>`;
/* pleated filter seen at an angle. dirt 0..1 */
RA.filter=(dirt=0)=>{let s=`<path d="M0 0 L92 -16 V74 L0 90 Z" fill="${dirt>.5?"#8f8b80":"#f2f2ec"}" stroke="#7b5f38" stroke-width="1"/>`;for(let i=1;i<12;i++)s+=`<path d="M${i*7.6} ${-i*1.32} V${90-i*1.32}" stroke="${dirt>.5?"#5c584e":"#c4c8c4"}" stroke-width="2"/>`;
 return s+`<path d="M0 0 L92 -16 V74 L0 90 Z" fill="none" stroke="#b08a55" stroke-width="7" stroke-linejoin="miter"/><path d="M-3 0 L-12 -4 V84 L-3 91 Z" fill="#8f6d3f"/><path d="M-12 -4 L82 -21 L95 -17 L-3 0 Z" fill="#cba873"/>`};
/* ---- service tools: nitrogen, vacuum pump, micron gauge, hoses ---- */
const maPr=v=>Math.round(v*10)/10;
/* small round pressure dial. f = needle position 0 to 1 */
RA.dial=(x,y,r,f,o={})=>{const a=(-135+270*Math.max(0,Math.min(1,f)))*Math.PI/180,p=(b,q)=>`${maPr(x+q*Math.sin(b))} ${maPr(y-q*Math.cos(b))}`;let t="";for(let i=0;i<=8;i++){const b=(-135+i*33.75)*Math.PI/180;t+=`M${p(b,r*.8)} L${p(b,r*.62)} `}
 return `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#zSteel)" stroke="#2b3134" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="${maPr(r*.84)}" fill="#fbfbf8" stroke="#8a9094" stroke-width=".6"/><path d="${t}" stroke="#2b3134" stroke-width="1"/><path d="M${p(a+Math.PI,r*.2)} L${p(a,r*.7)}" stroke="${o.c||"#c0392b"}" stroke-width="2" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="${maPr(r*.12)}" fill="#2b3134"/>`};
/* nitrogen cylinder and regulator. Origin = the floor under the cylinder; the hose leaves the regulator at (96,-206). o.p = outlet psig, o.on = cylinder valve open */
RA.n2=(o={})=>`<ellipse cx="0" cy="3" rx="46" ry="7" fill="#000" opacity=".2"/><path d="M-34 -6 V-168 Q-34 -200 -11 -207 H11 Q34 -200 34 -168 V-6 Q34 2 24 2 H-24 Q-34 2 -34 -6 Z" fill="url(#zSteelH)" stroke="#3a4247" stroke-width="1.4"/><path d="M-34 -6 V-168 Q-34 -200 -11 -207 H11 Q34 -200 34 -168 V-6 Q34 2 24 2 H-24 Q-34 2 -34 -6 Z" fill="url(#rfN2)"/>
 <rect x="-34" y="-136" width="68" height="54" fill="#f6f7f2"/><path d="M-34 -136 H34 M-34 -82 H34" stroke="#59636a" stroke-width=".7"/><rect x="-34" y="-136" width="68" height="14" fill="#2f8f4e"/><text x="0" y="-97" class="lsL" style="font-size:14px;text-anchor:middle;fill:#22282b">NITROGEN</text>
 <path d="M-9 -222 H9 V-206 H-9 Z" fill="url(#zBrassH)" stroke="#5e400e"/><rect x="-5" y="-234" width="10" height="13" fill="url(#zSteelH)" stroke="#59636a" stroke-width=".7"/><path d="M-17 -243 H17 Q21 -238 17 -233 H-17 Q-21 -238 -17 -243 Z" fill="${o.on===false?"#59636a":"#2f8f4e"}" stroke="#15181a"/><path d="M-10 -243 V-233 M0 -243 V-233 M10 -243 V-233" stroke="#15181a" stroke-width=".8" opacity=".6"/>
 <rect x="9" y="-219" width="26" height="11" fill="url(#zBrassH)" stroke="#5e400e"/><path d="M29 -226 h9 v25 h-9 Z" fill="url(#zBrassH)" stroke="#5e400e"/><circle cx="58" cy="-212" r="19" fill="url(#zBrass)" stroke="#5e400e" stroke-width="1.4"/><circle cx="58" cy="-212" r="11" fill="url(#zPlasticDk)" stroke="#0c0e10"/><path d="M50 -212 H66 M58 -220 V-204" stroke="#8a959b" stroke-width="2" stroke-linecap="round"/><rect x="76" y="-212" width="22" height="10" fill="url(#zBrassH)" stroke="#5e400e"/>
 <path d="M44 -226 L36 -240 M72 -226 L82 -240" stroke="#b8902e" stroke-width="6"/>${RA.dial(34,-254,17,o.on===false?0:.62)}${RA.dial(86,-254,17,(o.p||0)/800)}`;
/* two-stage vacuum pump. Origin = the floor under the middle; the intake is at (44,-86) */
RA.vac=(o={})=>`<ellipse cx="0" cy="3" rx="92" ry="7" fill="#000" opacity=".2"/><path d="M-80 -8 H80 V0 H-80 Z" fill="url(#zPlasticDk)" stroke="#0c0e10"/><path d="M-82 -62 Q-88 -36 -82 -10 H8 V-62 Z" fill="url(#rfPmp)" stroke="#12315c" stroke-width="1.300"/>${[-70,-60,-50,-40].map(x=>`<path d="M${x} -58 V-14" stroke="#12315c" stroke-width="2" opacity=".55"/>`).join("")}<rect x="-30" y="-50" width="30" height="24" rx="3" fill="#f6f7f2" stroke="#59636a" stroke-width=".7"/><rect x="-24" y="-44" width="18" height="12" rx="2" fill="${o.on?"#2f8f4e":"#59636a"}" stroke="#15181a" stroke-width=".8"/>
 <path d="M8 -66 H70 Q76 -66 76 -60 V-10 H8 Z" fill="url(#zAlu)" stroke="#59636a" stroke-width="1.300"/><path d="M8 -52 H76 M8 -24 H76" stroke="#8a9499" stroke-width="1"/><circle cx="44" cy="-38" r="11" fill="url(#zSteel)" stroke="#59636a"/><circle cx="44" cy="-38" r="7.500" fill="#f3e3b0"/><path d="M36.700 -36 H51.300 A7.500 7.500 0 0 1 36.700 -36 Z" fill="#c9962e"/>${[[14,-60],[70,-60],[14,-16],[70,-16]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.600" fill="url(#zScrew)"/>`).join("")}
 <rect x="38" y="-82" width="12" height="17" fill="url(#zBrassH)" stroke="#5e400e"/><rect x="58" y="-80" width="12" height="15" rx="3" fill="#23282b" stroke="#0c0e10"/><path d="M-62 -62 V-80 Q-62 -90 -52 -90 H6 Q16 -90 16 -80 V-66" fill="none" stroke="#15181a" stroke-width="9" stroke-linecap="round"/><path d="M-62 -62 V-80 Q-62 -90 -52 -90 H6 Q16 -90 16 -80 V-66" fill="none" stroke="#3d474d" stroke-width="5.600" stroke-linecap="round"/>`;
/* handheld vacuum gauge, 96 x 128. v = microns, or null for "above its range" */
RA.mic=(x,y,v,o={})=>`<rect x="${x+4}" y="${y+7}" width="96" height="128" rx="14" fill="#000" opacity=".25" filter="url(#zSoft)"/><rect x="${x}" y="${y}" width="96" height="128" rx="14" fill="url(#rfMicB)" stroke="#7a2806" stroke-width="1.4"/><rect x="${x+7}" y="${y+7}" width="82" height="114" rx="9" fill="#23282b" stroke="#0c0e10"/><rect x="${x+12}" y="${y+14}" width="72" height="46" rx="4" fill="url(#zLcd)" stroke="#0c0e10" stroke-width="1.4"/><text x="${x+48}" y="${y+40}" class="lsLcd" style="font-size:${v==null?20:v>=99500?15:v>=9950?17:v>=1000?21:24}px;text-anchor:middle;fill:#1f2a22">${v==null?"- - -":K.f0(v>=9950?Math.round(v/100)*100:v>=1000?Math.round(v/10)*10:v).replace(/\B(?=(\d{3})+(?!\d))/g,",")}</text><text x="${x+48}" y="${y+54}" class="lsGn" style="font-size:11px;font-weight:700;text-anchor:middle;fill:#1f2a22">microns</text>${[[28,80,"#2f8f4e"],[68,80,"#59636a"],[28,102,"#59636a"],[68,102,"#59636a"]].map(([a,b,c])=>`<rect x="${x+a-12}" y="${y+b-7}" width="24" height="13" rx="4" fill="${c}" stroke="#0c0e10"/>`).join("")}<rect x="${x+42}" y="${y+126}" width="12" height="14" fill="url(#zBrassH)" stroke="#5e400e"/>`;
/* service hose */
RA.hose=(d,col,w=9)=>`<path d="${d}" stroke="#0c0e10" stroke-width="${w+3}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="#fff" stroke-width="${maPr(w*.22)}" opacity=".45" fill="none" stroke-linecap="round" transform="translate(-1 -1.500)"/>`;
/* recovery machine. Origin = the floor under the middle; inlet at (-44,-62), outlet at (44,-62) */
RA.recm=(o={})=>`<ellipse cx="0" cy="3" rx="78" ry="7" fill="#000" opacity=".2"/><rect x="-68" y="-94" width="136" height="92" rx="9" fill="url(#rfMicB)" stroke="#7a2806" stroke-width="1.500"/><rect x="-60" y="-86" width="120" height="76" rx="5" fill="#23282b" stroke="#0c0e10"/>${RA.dial(-30,-64,17,o.in??.2,{c:"#2f6fd6"})}${RA.dial(30,-64,17,o.out??.4)}<rect x="-52" y="-38" width="44" height="20" rx="3" fill="${o.on?"#2f8f4e":"#59636a"}" stroke="#0c0e10"/><circle cx="-30" cy="-28" r="5" fill="#f2f4f4"/>${[0,1,2,3].map(i=>`<path d="M6 ${-37+i*6} H52" stroke="#59636a" stroke-width="2.600"/>`).join("")}<path d="M-40 -94 V-104 Q-40 -112 -32 -112 H32 Q40 -112 40 -104 V-94" fill="none" stroke="#15181a" stroke-width="9"/><path d="M-40 -94 V-104 Q-40 -112 -32 -112 H32 Q40 -112 40 -104 V-94" fill="none" stroke="#4b555b" stroke-width="5"/><rect x="-80" y="-66" width="14" height="10" fill="url(#zBrassH)" stroke="#5e400e"/><rect x="66" y="-66" width="14" height="10" fill="url(#zBrassH)" stroke="#5e400e"/>`;
