/* ============ ECM blower motor page: drawings ============
 EA.motor(o)  the motor in a 3/4 view, the top of the can cut away (stator, windings, magnet rotor, bearings), the control module and both plugs with a drip loop.
 EA.bench(o)  the module pulled off for the winding test, with a meter on the 3-pin motor plug.
 EA.meter(x,y,read,unit,mode)  a digital multimeter.  Canvas 800 x 470 for both drawings. */
const EA={};
EA.uniq=(s,p)=>p?s.replace(/#ea(?=[A-Z])/g,"#"+p).replace(/id="ea(?=[A-Z])/g,'id="'+p):s;
EA.n=v=>Math.round(v*10)/10;
EA.K=.3; /* end-ellipse squash for the 3/4 view */
EA.defs=p=>`<defs>
<linearGradient id="${p}Can" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#5b6369"/><stop offset=".18" stop-color="#9aa3a9"/><stop offset=".36" stop-color="#d6dce0"/><stop offset=".62" stop-color="#6f787e"/><stop offset="1" stop-color="#2c3236"/></linearGradient>
<linearGradient id="${p}Al" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#8c969c"/><stop offset=".2" stop-color="#c9d0d4"/><stop offset=".38" stop-color="#f1f4f5"/><stop offset=".66" stop-color="#9ea7ad"/><stop offset="1" stop-color="#4b5358"/></linearGradient>
<radialGradient id="${p}Face" cx=".42" cy=".38" r=".75"><stop offset="0" stop-color="#b9c1c6"/><stop offset=".7" stop-color="#7b848a"/><stop offset="1" stop-color="#4d555a"/></radialGradient>
<radialGradient id="${p}FaceAl" cx=".42" cy=".38" r=".75"><stop offset="0" stop-color="#e3e8ea"/><stop offset=".7" stop-color="#a8b1b6"/><stop offset="1" stop-color="#6e777c"/></radialGradient>
<linearGradient id="${p}Sh" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#8b959b"/><stop offset=".3" stop-color="#f2f5f6"/><stop offset=".62" stop-color="#b9c2c8"/><stop offset="1" stop-color="#6c767c"/></linearGradient>
<linearGradient id="${p}Cu" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#7a3a12"/><stop offset=".35" stop-color="#e59a5c"/><stop offset=".6" stop-color="#c46a2c"/><stop offset="1" stop-color="#6e3210"/></linearGradient>
<linearGradient id="${p}Pl" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#4a5054"/><stop offset=".3" stop-color="#2a2f32"/><stop offset="1" stop-color="#141719"/></linearGradient>
<linearGradient id="${p}Mtr" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f2c33c"/><stop offset=".5" stop-color="#e2a91c"/><stop offset="1" stop-color="#b27f0c"/></linearGradient>
<pattern id="${p}Lam" width="4" height="8" patternUnits="userSpaceOnUse"><rect width="4" height="8" fill="#8e979d"/><rect width="1" height="8" fill="#59626a"/></pattern>
<pattern id="${p}Cut" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#8e979d"/><rect width="1.6" height="7" fill="#5d666c"/></pattern>
<pattern id="${p}CuX" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#c46a2c"/><circle cx="2.5" cy="2.5" r="1.4" fill="#f0b07a"/></pattern>
<filter id="${p}Bl" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="${p}Glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.5"/></filter>
</defs>`;
/* horizontal cylinder seen from the left: body with its right edge, then the left end face */
EA.cylBody=(x1,x2,cy,r,fill,st="#22282c")=>{const rx=r*EA.K;return `<path d="M${x1} ${cy-r}H${x2}A${rx} ${r} 0 0 1 ${x2} ${cy+r}H${x1}Z" fill="${fill}" stroke="${st}" stroke-width="1.4"/>`};
EA.face=(x,cy,r,fill,st="#22282c")=>`<ellipse cx="${x}" cy="${cy}" rx="${EA.n(r*EA.K)}" ry="${r}" fill="${fill}" stroke="${st}" stroke-width="1.4"/>`;
/* a ring (fin, seam) on a horizontal cylinder: the half that faces the viewer */
EA.ring=(x,cy,r,c,w=1.2)=>`<path d="M${x} ${cy-r}A${EA.n(r*EA.K)} ${r} 0 0 0 ${x} ${cy+r}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
EA.hl=(on,shape)=>on?`<g filter="url(#eaGlow)" opacity=".9">${shape.replace(/fill="[^"]*"/g,'fill="none"').replace(/stroke="[^"]*"/g,"").replace(/^<(\w+)/,'<$1 fill="none" stroke="#f5b400" stroke-width="5"')}</g>`:"";
EA.lab=(x,y,tx,ty,t,a="start")=>`<path d="M${x} ${y}L${tx} ${ty}" stroke="#2a3238" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="2.6" fill="#2a3238"/><text x="${tx+(a==="start"?4:a==="end"?-4:0)}" y="${ty+(ty<y?-3:12)}" class="eaT" style="text-anchor:${a}">${t}</text>`;
/* plug housing seen from the front: n pins in rows */
EA.plug=(x,y,w,h,rows,cols)=>{let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="url(#eaPl)" stroke="#0c0e10" stroke-width="1.4"/><rect x="${x+3}" y="${y+2}" width="${w-6}" height="3" rx="1.5" fill="#6a7277" opacity=".6"/>`;
 const dx=(w-10)/cols,dy=(h-10)/rows;for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)s+=`<rect x="${EA.n(x+5+c*dx+dx/2-2.4)}" y="${EA.n(y+6+r*dy+dy/2-2.4)}" width="4.8" height="4.8" rx="1" fill="#0a0c0d" stroke="#5c646a" stroke-width=".6"/>`;return s};
/* wire with a highlight */
EA.wire=(d,c,w=7)=>`<path d="${d}" fill="none" stroke="#0d1012" stroke-width="${w+2}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#ffffff" stroke-opacity=".28" stroke-width="${w/3}" stroke-linecap="round" transform="translate(-1 -1.5)"/>`;

/* ---------- the motor, 3/4 view with the top of the can cut away ----------
 o: {hl: part key, lab: bool, spin: electrical angle (radians), run: bool, wet: bool} */
EA.motor=(o={})=>{const cy=200,r=100,sp=o.spin||0,H=k=>o.hl===k;let s=EA.defs("ea");
 s+=`<ellipse cx="420" cy="${cy+r+38}" rx="300" ry="16" fill="#10161a" opacity=".24" filter="url(#eaBl)"/>`;
 /* module (behind the can) */
 const m1=470,m2=640;
 let mod=EA.cylBody(m1,m2,cy,r,"url(#eaAl)");
 for(let x=488;x<=628;x+=10)mod+=EA.ring(x,cy,r,"#59626a",1.4)+EA.ring(x+2.2,cy,r,"#ffffff",.8).replace('stroke-width','stroke-opacity=".55" stroke-width');
 mod+=`<path d="M${m2} ${cy-r}A${r*EA.K} ${r} 0 0 1 ${m2} ${cy+r}" fill="none" stroke="#22282c" stroke-width="1.6"/>`;
 s+=`<g class="part" data-p="module">${mod}${EA.hl(H("module"),EA.cylBody(m1,m2,cy,r,"none"))}</g>`;
 /* plugs: on a correct install they hang under the module (between 4 and 8 o'clock) with the harness connector mated and a drip loop below;
  o.wet draws the bad install of call 8: plugs on top pointing up, harness straight down onto them, water and rust tracks */
 const mated=(x,y,w,h,up)=>{const ry=up?y+h-14:y,py=up?y-6:y+12,lat=up?py+4:py+h-14;return `<rect x="${x-2}" y="${ry}" width="${w+4}" height="14" rx="2" fill="#3a4146" stroke="#0c0e10" stroke-width="1.2"/>`+
  `<rect x="${x+3}" y="${up?y-6:y+12}" width="${w-6}" height="${h-6}" rx="3" fill="url(#eaPl)" stroke="#0c0e10" stroke-width="1.3"/><rect x="${x+w/2-7}" y="${lat}" width="14" height="6" rx="2" fill="#5b6268" stroke="#0c0e10" stroke-width=".8"/>`+
  `<rect x="${x+6}" y="${(up?y-4:y+14)}" width="${w-12}" height="2.5" rx="1" fill="#6a7277" opacity=".55"/>`};
 const W=o.wet,pY=W?cy-r-20:cy+r-14,cY=W?cy-r-24:cy+r-14,pH=W?26:30,cH=W?30:34;
 const pwBox=W?[501,cy-r-26,44,26]:[501,cy+r-2,44,24],ctBox=W?[563,cy-r-30,64,30]:[563,cy+r-2,64,28];
 const X=o.x13&&!W;
 const pw=X?`<g class="part" data-p="power">${mated(510,cY,112,cH,false)}${EA.hl(H("power"),`<rect x="513" y="${cy+r-2}" width="106" height="28" rx="3"/>`)}</g>`:`<g class="part" data-p="power">${mated(498,pY,50,pH,W)}${EA.hl(H("power"),`<rect x="${pwBox[0]}" y="${pwBox[1]}" width="${pwBox[2]}" height="${pwBox[3]}" rx="3"/>`)}</g>`;
 const ct=X?"":`<g class="part" data-p="control">${mated(560,cY,70,cH,W)}${EA.hl(H("control"),`<rect x="${ctBox[0]}" y="${ctBox[1]}" width="${ctBox[2]}" height="${ctBox[3]}" rx="3"/>`)}</g>`;
 /* harnesses: right install: down out of the plug, a drip loop, then up to the unit's board. Wet install: straight down onto the top plugs, no loop */
 const dp=W?`M523 ${cy-r-26}V0`:X?`M540 ${cy+r+26}C540 ${cy+r+76} 600 ${cy+r+88} 650 ${cy+r+34}S720 ${cy-30} 790 ${cy-62}`:`M523 ${cy+r+22}C523 ${cy+r+76} 600 ${cy+r+84} 650 ${cy+r+34}S720 ${cy-30} 790 ${cy-62}`;
 const dc=W?`M595 ${cy-r-30}V0`:`M595 ${cy+r+26}C595 ${cy+r+64} 650 ${cy+r+66} 680 ${cy+r+14}S736 ${cy-52} 800 ${cy-86}`;
 s+=`<g class="part" data-p="drip">${EA.wire(dp,"#262a2d",8)}${EA.wire(dc,"#9aa2a8",7)}${EA.hl(H("drip"),`<path d="${W?`M523 ${cy-r-26}V40`:`M523 ${cy+r+30}C523 ${cy+r+76} 600 ${cy+r+84} 650 ${cy+r+34}`}"/>`)}</g>`;
 s+=pw+ct;
 if(W){/* water running down both harnesses into the module, rust streaks below */
  s+=[[523,52],[523,78],[595,40],[595,66]].map(([x,y])=>`<path d="M${x+5} ${y}q5 8 0 13q-5 -5 0 -13z" fill="#5aa0e6" stroke="#1f5f9e" stroke-width=".6"/>`).join("");
  s+=`<path d="M${528} ${cy-r-2}C${526} ${cy-40} ${532} ${cy+10} ${526} ${cy+r-6}M${600} ${cy-r-2}C${604} ${cy-30} ${598} ${cy+20} ${603} ${cy+r-4}" stroke="#7a4a1e" stroke-width="5" fill="none" opacity=".6"/>`;
  s+=`<path d="M${540} ${cy-r+4}C${544} ${cy-50} ${538} ${cy} ${544} ${cy+r-10}" stroke="#5aa0e6" stroke-width="3" fill="none" opacity=".85"/><path d="M${440} ${cy+6}c-4 30 4 60 -2 ${r-12}M${398} ${cy+12}c3 30 -3 50 1 ${r-16}" stroke="#7a4a1e" stroke-width="4" fill="none" opacity=".5"/>`}
 /* shaft */
 const sh=`<rect x="70" y="${cy-9}" width="160" height="18" fill="url(#eaSh)" stroke="#2a3034" stroke-width="1.2"/><rect x="84" y="${cy-9}" width="80" height="5" fill="#dfe5e8" stroke="#6c767c" stroke-width=".8"/><ellipse cx="70" cy="${cy}" rx="3.5" ry="9" fill="#c7ced2" stroke="#2a3034" stroke-width="1.2"/>`;
 s+=`<g class="part" data-p="shaft">${sh}${EA.hl(H("shaft"),`<rect x="70" y="${cy-9}" width="160" height="18"/>`)}</g>`;
 /* motor can */
 const c1=230,c2=470;
 let can=EA.cylBody(c1,c2,cy,r,"url(#eaCan)");
 can+=EA.ring(c2-4,cy,r,"#1d2226",2)+EA.ring(c1+14,cy,r,"#40484d",1.2);
 /* cutaway window: top half from x 252 to 448 */
 const w1=252,w2=448,top=cy-r;
 let win=`<path d="M${w1} ${top}H${w2}V${cy}H${w1}Z" fill="#20262a"/>`;
 /* stator laminations with slot copper, end turns */
 win+=`<rect x="300" y="${top+8}" width="100" height="${r-56}" fill="url(#eaLam)" stroke="#262b2f" stroke-width="1.2"/>`;
 /* slot copper: each conductor runs the full length of the stack (the phases alternate around the bore, see the end view) */
 win+=`<rect x="302" y="${cy-48}" width="96" height="16" fill="url(#eaCu)" stroke="#5a2a0c" stroke-width=".8"/>`+[cy-44,cy-40,cy-36].map(y=>`<path d="M303 ${y}H397" stroke="#f0b07a" stroke-width=".7" opacity=".8"/>`).join("");
 const et=(x,dir)=>`<path d="M${x} ${top+14}c${dir*-18} 4 ${dir*-22} 20 ${dir*-20} 34c0 10 ${dir*4} 18 ${dir*20} 20Z" fill="url(#eaCu)" stroke="#5a2a0c" stroke-width="1"/>`;
 const wnd=et(300,1)+et(400,-1);
 /* rotor: 4 magnet poles around it, each running the whole stack length. The cut shows whichever pole is passing the top right now */
 const phi=sp/2-Math.PI/8,top4=Math.round((((-phi)%(2*Math.PI))+2*Math.PI)%(2*Math.PI)/(Math.PI/2))%4,pn=top4%2===0;
 let rot=`<rect x="304" y="${cy-28}" width="92" height="16" fill="${pn?"#c0392b":"#2f6fd6"}" stroke="#1a1e21" stroke-width="1"/><text x="350" y="${cy-16}" class="eaPh" style="text-anchor:middle;fill:#fff">${pn?"N":"S"} POLE</text><rect x="304" y="${cy-12}" width="92" height="3" fill="#4a5257"/>`;
 const shin=`<rect x="${w1}" y="${cy-9}" width="${w2-w1}" height="9" fill="url(#eaSh)" stroke="#2a3034" stroke-width=".8"/>`;
 /* bearings in the end bells */
 const br=x=>`<rect x="${x}" y="${cy-28}" width="18" height="19" fill="url(#eaCut)" stroke="#262b2f" stroke-width="1.2"/><circle cx="${x+9}" cy="${cy-18.5}" r="6" fill="#e9eef0" stroke="#4d555a" stroke-width="1"/>`;
 const brg=br(258)+br(424);
 /* end bell cut faces and the can shell cut */
 win+=`<rect x="${w1}" y="${top}" width="${w2-w1}" height="7" fill="url(#eaCut)" stroke="#262b2f" stroke-width="1"/>`;
 win+=`<path d="M${w1} ${top}V${cy}" stroke="#14181b" stroke-width="2"/><path d="M${w2} ${top}V${cy}" stroke="#14181b" stroke-width="2"/><path d="M${w1} ${cy}H${w2}" stroke="#14181b" stroke-width="1.6"/>`;
 s+=`<g class="part" data-p="can">${can}${EA.hl(H("can"),EA.cylBody(c1,c2,cy,r,"none"))}</g>`;
 s+=win;
  s+=`<g class="part" data-p="wind">${wnd}${EA.hl(H("wind"),`<rect x="280" y="${top+14}" width="140" height="56"/>`)}</g>`;
 s+=`<g class="part" data-p="rotor">${rot}${EA.hl(H("rotor"),`<rect x="304" y="${cy-28}" width="92" height="19"/>`)}</g>`;
 s+=shin;
 s+=`<g class="part" data-p="bearing">${brg}${EA.hl(H("bearing"),`<rect x="256" y="${cy-30}" width="22" height="23"/>`)}${EA.hl(H("bearing"),`<rect x="422" y="${cy-30}" width="22" height="23"/>`)}</g>`;
 /* stator: drawn after the windings and rotor so its laminations can be tapped */
 s+=`<g class="part" data-p="stator"><rect x="300" y="${top+8}" width="100" height="${r-56}" fill="transparent" stroke="none"/>${EA.hl(H("stator"),`<rect x="300" y="${top+8}" width="100" height="${r-56}"/>`)}</g>`;
 /* left end bell: vents, through-bolts, bearing hub */
 let fc=EA.face(c1,cy,r,"url(#eaFace)");
 [[-62,"#1b2023"],[-30,"#1b2023"],[30,"#1b2023"],[62,"#1b2023"]].forEach(([dy,c])=>{fc+=`<path d="M${c1-14} ${cy+dy-9}q4 -2 8 0v18q-4 2 -8 0z M${c1+6} ${cy+dy-9}q4 -2 8 0v18q-4 2 -8 0z" fill="${c}" opacity=".85"/>`});
 [[-86],[86]].forEach(([dy])=>fc+=`<ellipse cx="${c1+(dy<0?3:-3)}" cy="${cy+dy}" rx="3.4" ry="5" fill="#d9dfe2" stroke="#2a3034"/>`);
 fc+=`<ellipse cx="${c1}" cy="${cy}" rx="11" ry="30" fill="url(#eaFace)" stroke="#2a3034" stroke-width="1.2"/>`;
 s+=`<g class="part" data-p="can">${fc}</g>`;
 /* nameplate on the can, two of the bolts that hold the module on */
 s+=`<rect x="300" y="${cy+30}" width="104" height="40" rx="3" fill="#d9dee1" stroke="#4d555a" stroke-width="1"/><text x="352" y="${cy+44}" class="eaPh" style="text-anchor:middle;fill:#2a3238">ECM BLOWER MOTOR</text><text x="352" y="${cy+57}" class="eaPh" style="text-anchor:middle;fill:#2a3238">${o.x13?"CONSTANT TORQUE":"VARIABLE SPEED"}</text>`+[0,1].map(k=>`<rect x="${312+k*44}" y="${cy+65}" width="36" height="2" fill="#8e979c"/>`).join("");
 [cy-78,cy+78].forEach(y=>s+=`<path d="M474 ${y-6}l5 0 3 6 -3 6 -5 0 -3 -6z" fill="#c7ced2" stroke="#2a3034" stroke-width="1"/>`);
 /* end view inset: 6 slots wound A B C A B C around the bore, a 4-pole magnet rotor. The lit slots show which phase the module is driving; the field turns and the rotor follows it, a little behind */
 {const ex=125,ey=318;let iv=`<circle cx="${ex}" cy="${ey}" r="70" fill="#20262a" stroke="#14181b" stroke-width="1.5"/><circle cx="${ex}" cy="${ey}" r="58" fill="#8e979d" stroke="#262b2f" stroke-width="1.2"/><circle cx="${ex}" cy="${ey}" r="38.5" fill="#20262a"/>`;
  for(let i=0;i<6;i++){const k=i%3,a=i*60,on=o.run?Math.max(0,Math.cos(sp-k*2*Math.PI/3)):0,lx=ex+64*Math.sin(a*Math.PI/180),ly=ey-64*Math.cos(a*Math.PI/180);
   iv+=`<g transform="rotate(${a} ${ex} ${ey})"><rect x="${ex-6}" y="${ey-55}" width="12" height="15" rx="2" fill="url(#eaCuX)" stroke="#5a2a0c" stroke-width=".8"/>${on>.2?`<rect x="${ex-7}" y="${ey-56}" width="14" height="17" rx="2" fill="#ffd36a" opacity="${EA.n(on*.8)}"/>`:""}</g>`;
   iv+=`<text x="${EA.n(lx)}" y="${EA.n(ly+3.5)}" class="eaPh" style="text-anchor:middle;fill:#ffffff">${"ABC"[k]}</text>`}
  const pd=phi*180/Math.PI;iv+=`<g transform="rotate(${EA.n(pd)} ${ex} ${ey})">`+[0,1,2,3].map(k=>{const a0=(k*90-45)*Math.PI/180,a1=(k*90+45)*Math.PI/180,R=35;return `<path d="M${ex} ${ey}L${EA.n(ex+R*Math.sin(a0))} ${EA.n(ey-R*Math.cos(a0))}A${R} ${R} 0 0 1 ${EA.n(ex+R*Math.sin(a1))} ${EA.n(ey-R*Math.cos(a1))}Z" fill="${k%2?"#2f6fd6":"#c0392b"}" stroke="#1a1e21" stroke-width=".8"/><text x="${ex}" y="${ey-22}" class="eaPh" style="text-anchor:middle;fill:#fff" transform="rotate(${k*90} ${ex} ${ey})">${k%2?"S":"N"}</text>`}).join("")+`</g><circle cx="${ex}" cy="${ey}" r="8" fill="url(#eaSh)" stroke="#2a3034"/>`;
  iv+=`<text x="${ex}" y="${ey-78}" class="eaT" style="text-anchor:middle">END VIEW (SECTION)</text>`;s+=`<g class="part" data-p="rotor">${iv}</g>`}
 /* shaft stub in front of the face */
 s+=`<rect x="${c1-24}" y="${cy-9}" width="22" height="18" fill="url(#eaSh)" stroke="#2a3034" stroke-width="1"/>`;
 if(o.lab){s+=EA.lab(130,cy-6,110,cy-70,"SHAFT","middle")+EA.lab(266,cy-22,190,cy-122,"BEARING","end")+EA.lab(330,cy-80,300,cy-140,"STATOR (3-PHASE)","end")
  +EA.lab(408,cy-70,420,cy-140,"WINDINGS","start")+EA.lab(290,cy-10,250,cy+138,"MAGNET ROTOR","start")+EA.lab(600,cy-60,600,cy-140,"CONTROL MODULE","middle")
  +(o.wet?"":X?EA.lab(516,cy+r+12,450,cy+r+80,"ONE 9-PIN PLUG: L, G, N, C, TAPS 1-5","end"):EA.lab(500,cy+r+12,450,cy+r+80,"POWER PLUG","end")+EA.lab(628,cy+r+12,722,cy+r+70,"CONTROL PLUG","middle")+EA.lab(600,cy+r+70,640,cy+r+104,"DRIP LOOP","start"))}
 return EA.uniq(s,o.p)};

/* ---------- bench: module pulled off, meter on the 3-pin motor plug ----------
 o: {a,b: probe points "1","2","3","G"; read: text; unit: text; bad: bool} */
EA.PTS={"1":[392,282],"2":[406,282],"3":[420,282],"G":[612,140]};
EA.bench=(o={})=>{const cy=170,r=90;let s=EA.defs("ea");
 s+=`<ellipse cx="420" cy="${cy+r+30}" rx="330" ry="14" fill="#10161a" opacity=".22" filter="url(#eaBl)"/>`;
 /* module set aside on the left */
 let mod=EA.cylBody(90,230,cy,r,"url(#eaAl)");for(let x=106;x<=220;x+=10)mod+=EA.ring(x,cy,r,"#59626a",1.3);
 mod+=EA.face(90,cy,r,"url(#eaFaceAl)");mod+=`<ellipse cx="90" cy="${cy}" rx="9" ry="26" fill="#9aa3a9" stroke="#3a4247"/>`;
 mod+=EA.plug(120,cy+42,40,22,1,5)+EA.plug(168,cy+38,52,28,2,8);
 s+=mod+`<text x="160" y="${cy-r-14}" class="eaT" style="text-anchor:middle">CONTROL MODULE (OFF)</text>`;
 /* motor on the right, its open end facing left */
 const c1=440,c2=690;
 s+=`<rect x="${c2+20}" y="${cy-8}" width="42" height="16" fill="url(#eaSh)" stroke="#2a3034" stroke-width="1"/>`+EA.cylBody(c1,c2,cy,r,"url(#eaCan)")+EA.ring(c2-6,cy,r,"#1d2226",2);
 s+=EA.face(c1,cy,r,"url(#eaFace)");
 s+=`<ellipse cx="${c1}" cy="${cy}" rx="${r*EA.K-8}" ry="${r-12}" fill="#2a3135" stroke="#151a1d"/>`;
 /* windings visible inside the open end */
 s+=`<ellipse cx="${c1+2}" cy="${cy}" rx="16" ry="58" fill="none" stroke="url(#eaCu)" stroke-width="12"/><ellipse cx="${c1+2}" cy="${cy}" rx="6" ry="22" fill="#59626a" stroke="#22282c"/>`;
 /* bolt holes for the module */
 s+=`<ellipse cx="${c1-2}" cy="${cy-70}" rx="3" ry="5" fill="#0c0f11"/><ellipse cx="${c1+2}" cy="${cy+70}" rx="3" ry="5" fill="#0c0f11"/>`;
 /* 3 motor leads out to the plug */
 s+=EA.wire(`M${c1-2} ${cy+30}C${c1-14} ${cy+80} 470 ${cy+108} 434 ${cy+108}`,"#2a2e31",6);
 s+=`<rect x="380" y="${cy+96}" width="52" height="24" rx="4" fill="url(#eaPl)" stroke="#0c0e10" stroke-width="1.3"/>`;
 [["1",392],["2",406],["3",420]].forEach(([n,x])=>s+=`<rect x="${x-3.5}" y="${cy+104}" width="7" height="9" rx="1.4" fill="#d7b25a" stroke="#6c5212"/><text x="${x}" y="${cy+90}" class="eaT" style="text-anchor:middle">${n}</text>`);
 s+=`<text x="374" y="${cy+76}" class="eaT" style="text-anchor:end">3-PIN MOTOR PLUG</text>`;
 /* bare metal spot on the shell for the ground check */
 s+=`<ellipse cx="612" cy="140" rx="10" ry="7" fill="#e6ebee" stroke="#6c767c"/><text x="612" y="112" class="eaT" style="text-anchor:middle">BARE SHELL</text>`;
 /* meter and leads */
 const mx=150,my=292;s+=EA.meter(mx,my,o.read||"",o.unit||"Ω",o.bad);
 const lead=(p,c,jx)=>{if(!p||!EA.PTS[p])return"";const [x,y]=EA.PTS[p];const yy=p==="G"?y+4:cy+106;return EA.wire(`M${jx} ${my+138}C${jx} ${my+190} ${x-80} ${yy+120} ${x} ${yy+14}`,c,4)+`<path d="M${x-2.5} ${yy+14}L${x} ${yy+2}L${x+2.5} ${yy+14}Z" fill="#c9d0d4" stroke="#333"/><rect x="${x-4}" y="${yy+14}" width="8" height="26" rx="3" fill="${c}"/>`};
 s+=lead(o.a,"#c0392b",mx+66)+lead(o.b,"#1d2226",mx+94);
 return EA.uniq(s,o.p)};
EA.meter=(x,y,read,unit,bad)=>`<g filter="url(#eaBl)" opacity=".25"><rect x="${x+6}" y="${y+10}" width="160" height="150" rx="16" fill="#000"/></g>
<rect x="${x}" y="${y}" width="160" height="150" rx="16" fill="url(#eaMtr)" stroke="#6d4c06" stroke-width="1.5"/><rect x="${x+10}" y="${y+10}" width="140" height="130" rx="10" fill="#2b3034"/>
<rect x="${x+20}" y="${y+18}" width="120" height="46" rx="4" fill="#b9c7a6" stroke="#111"/><text x="${x+130}" y="${y+52}" class="eaLcd" style="text-anchor:end;fill:${bad?"#8a1f12":"#1a2410"}">${read}</text><text x="${x+26}" y="${y+32}" class="eaPh" style="fill:#1a2410">${unit}</text>
<circle cx="${x+80}" cy="${y+96}" r="22" fill="#444b50" stroke="#111"/><path d="M${x+80} ${y+96}L${x+80} ${y+76}" stroke="#e8edf0" stroke-width="4" stroke-linecap="round"/>
<circle cx="${x+66}" cy="${y+132}" r="5" fill="#c0392b"/><circle cx="${x+94}" cy="${y+132}" r="5" fill="#111" stroke="#666"/>
<text x="${x+52}" y="${y+136}" class="eaPh" style="text-anchor:end;fill:#e8edf0;font-size:8px">VΩ</text><text x="${x+108}" y="${y+136}" class="eaPh" style="fill:#e8edf0;font-size:8px">COM</text><text x="${x+80}" y="${y+70}" class="eaPh" style="text-anchor:middle;fill:#e8edf0;font-size:9px">Ω</text><text x="${x+50}" y="${y+100}" class="eaPh" style="text-anchor:middle;fill:#e8edf0;font-size:8px">V~</text><text x="${x+110}" y="${y+100}" class="eaPh" style="text-anchor:middle;fill:#e8edf0;font-size:8px">OFF</text>`;
