/* ============ ECM blower motor page: drawings ============
 EA.scene(o)  the blower section with its door off: return duct and filter, housing and wheel with the motor in its inlet, control board, supply duct and damper.
 EA.motor(o)  the motor and module cut open.  EA.section(o)  the end view: wound teeth and magnet rotor.  EA.chain(o)  AC in, DC inside, three phases out.
 EA.plugs(o)  the plug faces with numbered terminals and a meter.  EA.bench(o)  module off, meter on the three motor leads.
 Moving pieces carry data-u names. The page turns those and leaves the rest of the drawing alone, so a tap always lands on the part it started on. */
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
<linearGradient id="${p}Gv" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#e3e8ea"/><stop offset=".4" stop-color="#b4bdc2"/><stop offset=".7" stop-color="#ccd3d6"/><stop offset="1" stop-color="#858f95"/></linearGradient>
<linearGradient id="${p}In" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#39434a"/><stop offset="1" stop-color="#5a666d"/></linearGradient>
<linearGradient id="${p}Du" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#aeb8bd"/><stop offset=".5" stop-color="#dfe5e8"/><stop offset="1" stop-color="#a3adb3"/></linearGradient>
<linearGradient id="${p}Pcb" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#2f7d57"/><stop offset="1" stop-color="#1c5439"/></linearGradient>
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


/* ---------- the blower section, seen through the door opening ----------
 o: {p: id prefix, m: "psc"|"x13"|"vs", wet: plugs on top and water in, door: panel still on, meter: draw the test meter} */
EA.U={cx:385,cy:240,cab:[212,62,412,346]};
EA.spiral=(cx,cy,r0,r1,a0,a1,n=60)=>Array.from({length:n+1},(_,i)=>{const t=i/n,a=(a0+(a1-a0)*t)*Math.PI/180,r=r0+(r1-r0)*t;return EA.n(cx+r*Math.cos(a))+" "+EA.n(cy+r*Math.sin(a))});
EA.scene=(o={})=>{const {cx,cy}=EA.U,[bx,by,bw,bh]=EA.U.cab,m=o.m||"x13";let s=EA.defs("ea");
 s+=`<ellipse cx="418" cy="418" rx="250" ry="10" fill="#10161a" opacity=".3" filter="url(#eaBl)"/>`;
 /* ducts, cut open along the front */
 const duct=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#eaDu)"/><rect x="${x}" y="${y}" width="${w}" height="16" fill="#000" opacity=".12"/><path d="M${x} ${y}H${x+w}M${x} ${y+h}H${x+w}" stroke="#4d575d" stroke-width="7"/><path d="M${x} ${y-1.5}H${x+w}M${x} ${y+h-1.5}H${x+w}" stroke="#c9d1d5" stroke-width="2"/>`;
 s+=duct(8,130,bx-8,176)+duct(bx+bw,110,792-bx-bw,100);
 [[60,130,306],[186,130,306],[668,110,210]].forEach(([x,y1,y2])=>s+=`<path d="M${x} ${y1-7}V${y1+6}M${x} ${y2-6}V${y2+7}" stroke="#7d878d" stroke-width="6"/>`);
 /* return filter: pleats, and the dust that builds up on it */
 let fl=`<rect x="100" y="134" width="26" height="168" fill="#f4f5f2" stroke="#5c666c" stroke-width="1.5"/>`;for(let y=138;y<300;y+=9)fl+=`<path d="M102 ${y}L124 ${y+4.5}L102 ${y+9}" fill="none" stroke="#b4bcbf" stroke-width="1.4"/>`;
 fl+=`<g data-u="dirt" opacity="0"><rect x="100" y="134" width="26" height="168" fill="#6b5a45"/>`+[140,158,171,190,203,222,238,251,270,284].map((y,i)=>`<ellipse cx="${103+(i*7)%9}" cy="${y}" rx="${5+i%3}" ry="${6+i%4}" fill="#4a3d2e"/>`).join("")+`</g><rect x="96" y="126" width="34" height="9" rx="2" fill="#8c969c" stroke="#4d575d"/><rect x="96" y="301" width="34" height="9" rx="2" fill="#8c969c" stroke="#4d575d"/>`;
 s+=`<g class="part" data-p="filter">${fl}</g>`;
 /* cabinet: folded steel edge, insulated inside */
 s+=`<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="5" fill="url(#eaGv)" stroke="#39434a" stroke-width="2"/><rect x="${bx+11}" y="${by+11}" width="${bw-22}" height="${bh-22}" rx="2" fill="url(#eaIn)" stroke="#262e33" stroke-width="2"/><rect x="${bx+11}" y="${by+11}" width="${bw-22}" height="18" fill="#000" opacity=".22"/>`;
 s+=`<rect x="${bx-2}" y="134" width="16" height="168" fill="url(#eaDu)"/><rect x="${bx+bw-14}" y="114" width="16" height="92" fill="url(#eaDu)"/>`;
 for(const [x,y] of [[bx+5.5,by+30],[bx+5.5,by+bh-22],[bx+bw-5.5,by+28],[bx+bw-5.5,by+bh-22],[bx+130,by+5.5],[bx+290,by+5.5],[bx+130,by+bh-5.5],[bx+290,by+bh-5.5]])s+=`<circle cx="${x}" cy="${y}" r="3" fill="#dfe5e8" stroke="#39434a" stroke-width=".8"/>`;
 /* housing: a scroll that widens clockwise and throws the air out to the right along the top */
 const pts=EA.spiral(cx,cy,98,130,-22,270);
 const cut=[cx+98*Math.cos(-22*Math.PI/180),cy+98*Math.sin(-22*Math.PI/180)],ox=bx+bw-12;
 const sc=`M${pts.join("L")}H${ox}V${EA.n(cut[1])}Z`;
 s+=`<path d="${sc}" fill="#0b0f11" opacity=".45" transform="translate(5 8)" filter="url(#eaBl)"/>`;
 let ho=[14,12,10,8,6,4,2].map((d,i)=>`<path d="${sc}" fill="${["#30393e","#4a555b","#57636a","#647077","#717d84","#7e8a91","#8b979d"][i]}" transform="translate(${EA.n(d*-.35)} ${d})"/>`).join("")+`<path d="${sc}" fill="url(#eaGv)" stroke="#2f383d" stroke-width="2.4"/><path d="M${EA.spiral(cx,cy,97,123,40,270).join("L")}H${ox}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><path d="M${EA.spiral(cx,cy,97,120,40,200).join("L")}" fill="none" stroke="#3c464c" stroke-opacity=".35" stroke-width="3"/>`;
 for(const a of [30,75,120,165,210,250]){const r=98+32*(a+22)/292-7,x=cx+r*Math.cos(a*Math.PI/180),y=cy+r*Math.sin(a*Math.PI/180);ho+=`<circle cx="${EA.n(x)}" cy="${EA.n(y)}" r="2.6" fill="#eef2f3" stroke="#4d575d" stroke-width=".8"/>`}
 s+=`<g class="part" data-p="housing">${ho}</g>`;
 /* inlet ring, then the wheel behind it */
 let wh=`<circle cx="${cx}" cy="${cy}" r="87" fill="url(#eaFaceAl)" stroke="#39434a" stroke-width="1.6"/><circle cx="${cx}" cy="${cy}" r="79" fill="#12181b" stroke="#2f383d" stroke-width="1.4"/><g data-u="wheel">`;
 for(let i=0;i<36;i++)wh+=`<path d="M${cx+60} ${cy-1.6}Q${cx+69} ${cy-5} ${cx+77} ${cy-1}L${cx+77} ${cy+2}Q${cx+69} ${cy-1.5} ${cx+60} ${cy+1.4}Z" fill="${i%2?"#8b959b":"#aab4b9"}" transform="rotate(${i*10} ${cx} ${cy})"/>`;
 wh+=`<circle cx="${cx}" cy="${cy}" r="59.5" fill="none" stroke="#5f6a70" stroke-width="2"/><path d="M${cx+50} ${cy}H${cx+59}" stroke="#c3ccd0" stroke-width="3" transform="rotate(20 ${cx} ${cy})"/></g>`;
 s+=`<g class="part" data-p="wheel">${wh}</g>`;
 /* belly band and three arms to the inlet ring, then the motor seen from its module end */
 for(const a of [30,150,270])s+=`<g transform="rotate(${a} ${cx} ${cy})"><rect x="${cx+42}" y="${cy-5}" width="44" height="10" rx="2" fill="url(#eaSh)" stroke="#2f383d" stroke-width="1.2"/><circle cx="${cx+82}" cy="${cy}" r="3" fill="#f2f5f6" stroke="#2f383d" stroke-width=".8"/></g>`;
 let mo=`<circle cx="${cx}" cy="${cy}" r="46" fill="#1d2428"/><circle cx="${cx}" cy="${cy}" r="44" fill="url(#eaFace${m==="psc"?"":"Al"})" stroke="#22282c" stroke-width="1.8"/>`;
 if(m==="psc"){for(let i=0;i<8;i++)mo+=`<rect x="${cx-3}" y="${cy-36}" width="6" height="14" rx="3" fill="#171c1f" transform="rotate(${i*45+22} ${cx} ${cy})"/>`;mo+=`<circle cx="${cx}" cy="${cy}" r="14" fill="url(#eaFace)" stroke="#22282c"/><circle cx="${cx}" cy="${cy}" r="4.5" fill="#c9d0d4" stroke="#22282c"/>`}
 else{for(let r=40;r>16;r-=6)mo+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#5f686d" stroke-width="1.4"/><circle cx="${cx}" cy="${cy}" r="${r-1.4}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".8"/>`;
  mo+=`<rect x="${cx-24}" y="${cy-13}" width="48" height="20" rx="2" fill="#e9edee" stroke="#5f686d"/><text x="${cx}" y="${cy+1}" class="eaPh" style="text-anchor:middle;fill:#2a3238">${m==="x13"?"X13":"ECM"}</text>`;[90,210,330].forEach(a=>mo+=`<circle cx="${EA.n(cx+34*Math.cos((a+180)*Math.PI/180))}" cy="${EA.n(cy+34*Math.sin((a+180)*Math.PI/180))}" r="3.6" fill="#d9dfe2" stroke="#3a4247"/>`)}
 s+=`<g class="part" data-p="motor">${mo}</g>`;
 /* control board */
 const X=512,Y=262;let bd=`<rect x="${X+3}" y="${Y+5}" width="92" height="122" rx="3" fill="#000" opacity=".35"/><rect x="${X}" y="${Y}" width="92" height="122" rx="3" fill="url(#eaPcb)" stroke="#123523" stroke-width="1.4"/>`;
 [[X+5,Y+5],[X+87,Y+5],[X+5,Y+117],[X+87,Y+117]].forEach(([x,y])=>bd+=`<circle cx="${x}" cy="${y}" r="2.6" fill="#cfd6da" stroke="#123523" stroke-width=".7"/>`);
 bd+=[0,1,2].map(i=>`<rect x="${X+12+i*25}" y="${Y+13}" width="20" height="24" rx="2" fill="#23282b" stroke="#0c0e10"/><rect x="${X+14+i*25}" y="${Y+15}" width="16" height="4" fill="#5c656b"/>`).join("");
 bd+=`<rect x="${X+12}" y="${Y+46}" width="68" height="13" rx="2" fill="#1f6b8f" stroke="#0f3b50"/>`+["R","C","G","Y","W"].map((t,i)=>`<circle cx="${X+19+i*13.5}" cy="${Y+52.5}" r="4" fill="#dfe5e8" stroke="#39434a" stroke-width=".7"/><path d="M${X+16.5+i*13.5} ${Y+52.5}h5" stroke="#39434a"/><text x="${X+19+i*13.5}" y="${Y+70}" class="eaPh" style="text-anchor:middle;fill:#e9f3ee;font-size:9px">${t}</text>`).join("");
 bd+=`<circle data-u="led" cx="${X+76}" cy="${Y+86}" r="4.5" fill="#3a4a3f" stroke="#0c0e10"/><rect x="${X+12}" y="${Y+80}" width="30" height="13" rx="2" fill="#e8e3d0" stroke="#8f8a76"/><rect x="${X+12}" y="${Y+100}" width="46" height="13" rx="2" fill="#e8e3d0" stroke="#8f8a76"/>`;
 s+=`<g class="part" data-p="board">${bd}</g>`;
 /* harnesses from the board to the motor, with a drip loop below the motor. o.wet: plugs turned to the top, no loop, water running in */
 const pl=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5" fill="url(#eaPl)" stroke="#0c0e10" stroke-width="1.3"/><rect x="${x+3}" y="${y+2}" width="${w-6}" height="2" fill="#6a7277" opacity=".7"/>`;
 const wires=(line,lv)=>`<g class="part" data-p="drip"><path data-u="wLine" d="${line}" fill="none" stroke="#ffcf4a" stroke-width="13" stroke-linecap="round" opacity="0"/>${EA.wire(line,"#33393d",6)}<path data-u="wLv" d="${lv}" fill="none" stroke="#58c4ff" stroke-width="12" stroke-linecap="round" opacity="0"/>${EA.wire(lv,m==="psc"?"#7a4a1e":"#d8dde0",5)}</g>`;
 if(o.wet){s+=wires(`M${cx-12} ${cy-46}C${cx-14} ${cy-110} ${cx-10} ${cy-140} ${cx-12} ${by+12}`,`M${cx+14} ${cy-46}C${cx+16} ${cy-110} ${cx+12} ${cy-140} ${cx+14} ${by+12}`)+`<g class="part" data-p="plug">${pl(cx-22,cy-50,19,15)+pl(cx+2,cy-52,26,17)}</g>`;
  s+=[[cx-6,cy-150],[cx-8,cy-96],[cx+20,cy-124],[cx+18,cy-72]].map(([x,y])=>`<path d="M${x} ${y}q6 9 0 15q-6 -6 0 -15z" fill="#5aa0e6" stroke="#1f5f9e" stroke-width=".7"/>`).join("")+`<path d="M${cx-12} ${cy-34}C${cx-16} ${cy-10} ${cx-8} ${cy+14} ${cx-14} ${cy+40}M${cx+15} ${cy-34}C${cx+20} ${cy-6} ${cx+12} ${cy+16} ${cx+16} ${cy+40}" stroke="#8a4f1c" stroke-width="5" fill="none" opacity=".75" stroke-linecap="round"/>`}
 else{const y=cy+44;s+=m==="psc"?wires(`M${cx-6} ${y-4}C${cx-8} ${y+70} ${cx+70} ${y+92} ${X} ${Y+22}`,`M${cx+8} ${y-4}C${cx+10} ${y+40} ${cx+36} ${y+64} 446 366`)
   :m==="x13"?wires(`M${cx-10} ${y+8}C${cx-12} ${y+78} ${cx+66} ${y+100} ${X} ${Y+22}`,`M${cx+12} ${y+8}C${cx+14} ${y+96} ${cx+96} ${y+94} ${X} ${Y+88}`)
   :wires(`M${cx-15} ${y+8}C${cx-18} ${y+80} ${cx+62} ${y+100} ${X} ${Y+22}`,`M${cx+14} ${y+8}C${cx+16} ${y+98} ${cx+96} ${y+94} ${X} ${Y+88}`);
  if(m==="psc")s+=`<g class="part" data-p="cap"><ellipse cx="447" cy="372" rx="13" ry="5" fill="#000" opacity=".4"/>${`<rect x="434" y="340" width="26" height="42" rx="4" fill="url(#eaAl)" stroke="#2f383d" stroke-width="1.3"/><ellipse cx="447" cy="341" rx="13" ry="4.5" fill="#e6ebed" stroke="#2f383d"/><rect x="435" y="354" width="24" height="16" fill="#d9c98a"/><text x="447" y="366" class="eaPh" style="text-anchor:middle;fill:#2a3238;font-size:9px">CAP</text><path d="M430 366H464" stroke="#4d575d" stroke-width="3"/>`}</g>`;
  s+=`<g class="part" data-p="plug">${m==="psc"?`<circle cx="${cx+1}" cy="${y-5}" r="6" fill="#2a2f32" stroke="#0c0e10"/>`:m==="x13"?pl(cx-21,y-6,42,16):pl(cx-26,y-6,21,14)+pl(cx+1,y-6,29,16)}</g>`}
 /* damper in the supply duct */
 s+=`<g class="part" data-p="damper"><g data-u="damper" transform="rotate(8 716 160)"><rect x="670" y="156" width="92" height="8" rx="3" fill="url(#eaSh)" stroke="#2f383d" stroke-width="1.2"/></g><circle cx="716" cy="160" r="6.5" fill="#d9dfe2" stroke="#2f383d" stroke-width="1.4"/></g>`;
 /* air: dashes that move with the airflow */
 const air=(d,k,w=3.4)=>`<path data-u="${k}" d="${d}" fill="none" stroke="#2f7fd6" stroke-width="${w}" stroke-dasharray="13 11" stroke-linecap="round" opacity=".85"/>`;
 s+=[160,200,240,280].map(y=>air(`M20 ${y}H${bx-6}`,"airR")).join("")+air(`M${bx+4} 176C256 170 286 188 312 206`,"airR")+air(`M${bx+4} 268C250 276 284 280 312 272`,"airR")+[134,160,186].map(y=>air(`M${bx+bw+4} ${y}H786`,"airS")).join("");
 /* manometer on the two static ports */
 s+=EA.wire("M172 128C172 60 210 34 292 34","#2f6fd6",4)+EA.wire("M650 108C650 58 610 34 508 34","#c0392b",4)+`<rect x="168" y="118" width="8" height="26" rx="2" fill="#c7ced2" stroke="#39434a"/><rect x="646" y="98" width="8" height="26" rx="2" fill="#c7ced2" stroke="#39434a"/>`;
 s+=`<g class="part" data-p="mano"><rect x="290" y="8" width="220" height="46" rx="8" fill="#2b3034" stroke="#0c0e10" stroke-width="1.6"/><rect x="298" y="14" width="204" height="34" rx="4" fill="#10181a" stroke="#000"/><text data-u="mano" x="490" y="38" class="eaMn" style="text-anchor:end">0.00</text><text x="308" y="36" class="eaMs">STATIC</text></g>`;
 if(o.door)s+=EA.door();
 if(o.lab!==false){const L=(x,y,t,a="middle")=>`<text x="${x}" y="${y}" class="eaT" style="text-anchor:${a}">${t}</text>`;s+=L(66,336,"RETURN")+L(113,120,"FILTER")+L(716,238,"DUCT DAMPER")+L(716,258,"SUPPLY")}
 if(o.meter)s+=`<g data-u="meter"></g>`;
 return EA.uniq(s,o.p)};
EA.door=()=>{const [x,y,w,h]=EA.U.cab;let d=`<g class="part" data-p="door"><rect x="${x+4}" y="${y+4}" width="${w-8}" height="${h-8}" rx="4" fill="url(#eaGv)" stroke="#39434a" stroke-width="2.2"/><rect x="${x+16}" y="${y+16}" width="${w-32}" height="${h-32}" rx="4" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>`;
 for(let i=0;i<7;i++)d+=`<rect x="${x+70}" y="${y+58+i*13}" width="${w-140}" height="6" rx="3" fill="#465056"/><rect x="${x+70}" y="${y+63+i*13}" width="${w-140}" height="2" fill="#fff" opacity=".6"/>`;
 return d+`<rect x="${x+w/2-34}" y="${y+h-58}" width="68" height="16" rx="8" fill="#39434a"/><rect x="${x+w/2-34}" y="${y+h-58}" width="68" height="5" rx="2.5" fill="#1d2326"/><rect x="${x+120}" y="${y+178}" width="${w-240}" height="58" rx="3" fill="#eef1f2" stroke="#6c767c"/><text x="${x+w/2}" y="${y+202}" class="eaT" style="text-anchor:middle">BLOWER DOOR</text><text x="${x+w/2}" y="${y+224}" class="eaT" style="text-anchor:middle">PICK A CHECK</text></g>`};
/* where the test meter's leads go in the scene */
EA.SPOT={line:[EA.U.cx-14,EA.U.cy+50],lv:[EA.U.cx+14,EA.U.cy+50],lineW:[EA.U.cx-12,EA.U.cy-44],lvW:[EA.U.cx+15,EA.U.cy-44]};
EA.probe=(x,y,read,unit,mode)=>{const mx=24,my=300,jy=my+110;return EA.wire(`M${mx+53} ${jy+9}C${mx+56} ${jy+36} ${x-100} ${y+120} ${x-14} ${y+20}`,"#c0392b",4)+EA.wire(`M${mx+75} ${jy+9}C${mx+82} ${jy+34} ${x-60} ${y+130} ${x+4} ${y+24}`,"#1d2226",4)+`<g transform="translate(${mx} ${my}) scale(.8)">${EA.meter(0,0,read,unit,false,mode)}</g>`+EA.wire(`M${mx+53} ${jy-3}V${jy+11}`,"#c0392b",4)+EA.wire(`M${mx+75} ${jy-3}V${jy+11}`,"#1d2226",4)+`<path d="M${x-14} ${y+20}L${x-5} ${y+2}" stroke="#c0392b" stroke-width="7" stroke-linecap="round"/><path d="M${x+4} ${y+24}L${x+5} ${y+3}" stroke="#1d2226" stroke-width="7" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="20" fill="none" stroke="#f5b400" stroke-width="3.5"/>`};

/* ---------- the motor and its module, top half cut away ----------
 o: {p, m: "x13"|"vs"|"v30"|"psc"}. The can is about as long as it is round, and the rotor is half the bore in this view and in the end view */
EA.motor=(o={})=>{const cy=196,r=96,m=o.m||"vs",c1=236,c2=430,m1=430,m2=538;let s=EA.defs("ea");
 const P=(k,g)=>`<g class="part" data-p="${k}">${g}</g>`;
 s+=`<ellipse cx="390" cy="${cy+r+40}" rx="230" ry="13" fill="#10161a" opacity=".26" filter="url(#eaBl)"/>`;
 let mod=EA.cylBody(m1,m2,cy,r,"url(#eaAl)");for(let x=m1+16;x<m2-4;x+=10)mod+=EA.ring(x,cy,r,"#59626a",1.4)+EA.ring(x+2.2,cy,r,"#ffffff",.8).replace("stroke-width",'stroke-opacity=".55" stroke-width');
 s+=P("module",mod);
 /* plugs under the module and the harness with its drip loop */
 const mated=(x,w)=>`<rect x="${x-2}" y="${cy+r-8}" width="${w+4}" height="14" rx="2" fill="#3a4146" stroke="#0c0e10" stroke-width="1.2"/><rect x="${x+2}" y="${cy+r+4}" width="${w-4}" height="22" rx="3" fill="url(#eaPl)" stroke="#0c0e10" stroke-width="1.3"/><rect x="${x+w/2-6}" y="${cy+r+12}" width="12" height="6" rx="2" fill="#5b6268" stroke="#0c0e10" stroke-width=".8"/>`;
 const y0=cy+r+24,loop=(x,dx)=>`M${x} ${y0}C${x} ${y0+52+dx} ${x+90} ${y0+58+dx} ${x+118} ${y0-6}S${x+150} ${cy+10} ${x+210} ${cy-16-dx}`;
 if(m==="x13")s+=P("drip",EA.wire(loop(474,0),"#262a2d",7)+EA.wire(loop(496,10),"#d8dde0",6))+P("power",mated(452,66));
 else s+=P("drip",EA.wire(loop(462,0),"#262a2d",7)+EA.wire(loop(508,12),m==="v30"?"#2f7fd6":"#d8dde0",6))+P("power",mated(442,38))+P("control",m==="v30"?mated(494,28):mated(488,42));
 /* shaft */
 s+=P("shaft",`<rect x="92" y="${cy-9}" width="150" height="18" fill="url(#eaSh)" stroke="#2a3034" stroke-width="1.2"/><rect x="104" y="${cy-9}" width="76" height="5" fill="#dfe5e8" stroke="#6c767c" stroke-width=".8"/><ellipse cx="92" cy="${cy}" rx="3.5" ry="9" fill="#c7ced2" stroke="#2a3034" stroke-width="1.2"/>`);
 s+=P("can",EA.cylBody(c1,c2,cy,r,"url(#eaCan)")+EA.ring(c2-4,cy,r,"#1d2226",2)+EA.ring(c1+14,cy,r,"#40484d",1.2)+`<rect x="292" y="${cy+30}" width="96" height="34" rx="3" fill="#d9dee1" stroke="#4d555a"/><path d="M300 ${cy+40}H380M300 ${cy+47}H366M300 ${cy+54}H374" stroke="#8e979c" stroke-width="2.4"/>`);
 /* window: from the can wall down to the shaft */
 const w1=262,w2=416,top=cy-r,a=300,b=382;
 s+=P("can",`<path d="M${w1} ${top}H${w2}V${cy}H${w1}Z" fill="#20262a"/><rect x="${w1}" y="${top}" width="${w2-w1}" height="7" fill="url(#eaCut)" stroke="#262b2f"/>`);
 s+=P("stator",`<rect x="${a}" y="${top+7}" width="${b-a}" height="38" fill="url(#eaLam)" stroke="#262b2f" stroke-width="1.2"/>`);
 s+=P("wind",[a-1,b+1].map((x,i)=>`<rect x="${i?x:x-22}" y="${top+16}" width="22" height="34" rx="9" fill="url(#eaCu)" stroke="#5a2a0c"/>`+[22,28,34,40].map(d=>`<path d="M${(i?x:x-22)+3} ${top+d}q8 -4 16 0" stroke="#f0b07a" stroke-width="1" fill="none"/>`).join("")).join("")+`<rect x="${a}" y="${top+34}" width="${b-a}" height="13" fill="url(#eaCu)" stroke="#5a2a0c" stroke-width=".8"/>`+[38,42].map(d=>`<path d="M${a+1} ${top+d}H${b-1}" stroke="#f0b07a" stroke-width=".8"/>`).join(""));
 s+=P("rotor",`<rect x="${a}" y="${cy-46}" width="${b-a}" height="14" fill="#c0392b" stroke="#1a1e21"/><rect x="${a}" y="${cy-46}" width="${b-a}" height="4" fill="#fff" opacity=".3"/><rect x="${a}" y="${cy-32}" width="${b-a}" height="23" fill="url(#eaCut)" stroke="#262b2f"/><text x="${(a+b)/2}" y="${cy-34.5}" class="eaPh" style="text-anchor:middle;fill:#fff">MAGNET</text>`);
 s+=P("shaft",`<rect x="${w1}" y="${cy-9}" width="${w2-w1}" height="9" fill="url(#eaSh)" stroke="#2a3034" stroke-width=".8"/>`);
 s+=P("bearing",[w1+2,w2-20].map(x=>`<rect x="${x}" y="${cy-30}" width="18" height="21" fill="url(#eaCut)" stroke="#262b2f" stroke-width="1.2"/><circle cx="${x+9}" cy="${cy-19.5}" r="6.4" fill="#eef2f3" stroke="#3a4247"/><circle cx="${x+7}" cy="${cy-21.5}" r="2" fill="#fff"/>`).join(""));
 s+=`<path d="M${w1} ${top}V${cy}H${w2}V${top}" fill="none" stroke="#14181b" stroke-width="2"/>`;
 let fc=EA.face(c1,cy,r,"url(#eaFace)");[-60,-30,30,60].forEach(d=>fc+=`<ellipse cx="${c1-10}" cy="${cy+d}" rx="3.4" ry="9" fill="#1b2023"/><ellipse cx="${c1+10}" cy="${cy+d}" rx="3.4" ry="9" fill="#1b2023"/>`);[-82,82].forEach(d=>fc+=`<ellipse cx="${c1}" cy="${cy+d}" rx="3" ry="5" fill="#d9dfe2" stroke="#2a3034"/>`);
 s+=P("can",fc+`<ellipse cx="${c1}" cy="${cy}" rx="10" ry="27" fill="url(#eaFace)" stroke="#2a3034" stroke-width="1.2"/>`)+`<rect x="${c1-24}" y="${cy-9}" width="24" height="18" fill="url(#eaSh)" stroke="#2a3034"/>`;
 if(o.lab){const L=EA.lab;s+=L(150,cy,140,cy+60,"SHAFT","middle")+L(273,cy-20,196,cy-118,"BEARING","end")+L(320,top+18,296,top-34,"STATOR","end")+L(392,top+28,404,top-34,"WINDINGS","start")+L(340,cy-20,200,cy+140,"MAGNET ROTOR","middle")+L(516,cy-40,560,top-34,"CONTROL MODULE","start")+L(604,y0+4,622,y0+44,"DRIP LOOP","start")
  +(m==="x13"?L(464,y0-6,400,y0+58,"9-TERMINAL PLUG","end"):L(450,y0-6,390,y0+58,"POWER PLUG","end")+L(512,y0-8,520,y0+90,m==="v30"?"4-PIN PLUG":"CONTROL PLUG","middle"))}
 return EA.uniq(s,o.p)};

/* ---------- end view: six wound teeth (A B C A B C) around a 4-pole magnet rotor. Simplified: real motors have more teeth ----------
 Two phases carry current at a time, one each way, so one pair of teeth is a north pole at the rotor and the other pair a south */
EA.STEPS=[["A","B"],["A","C"],["B","C"],["B","A"],["C","A"],["C","B"]];
EA.section=(o={})=>{const cx=170,cy=158,R=138;let s=EA.defs("ea")+`<ellipse cx="${cx}" cy="${cy+R+6}" rx="116" ry="9" fill="#10161a" opacity=".28" filter="url(#eaBl)"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#eaFace)" stroke="#22282c" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="${R-8}" fill="#9aa3a9" stroke="#3a4247" stroke-width="1.4"/><circle cx="${cx}" cy="${cy}" r="${R-33}" fill="#1d2327" stroke="#3a4247"/>`;
 for(let i=0;i<6;i++){const k="ABC"[i%3];s+=`<g transform="rotate(${i*60} ${cx} ${cy})"><path d="M${cx-13} ${cy-R+30}V${cy-82}H${cx-28}Q${cx-24} ${cy-74} ${cx-20} ${cy-73.5}Q${cx} ${cy-79} ${cx+20} ${cy-73.5}Q${cx+24} ${cy-74} ${cx+28} ${cy-82}H${cx+13}V${cy-R+30}Z" fill="#9aa3a9" stroke="#3a4247" stroke-width="1.2"/><path data-u="pole${k}" d="M${cx-28} ${cy-82}Q${cx-24} ${cy-74} ${cx-20} ${cy-73.5}Q${cx} ${cy-79} ${cx+20} ${cy-73.5}Q${cx+24} ${cy-74} ${cx+28} ${cy-82}Z" fill="#9aa3a9" stroke="#3a4247"/>`+
  [cx-27,cx+13].map(x=>`<rect data-u="glow${k}" x="${x-3}" y="${cy-R+30}" width="20" height="28" rx="5" fill="#ffd36a" opacity="0"/><rect x="${x}" y="${cy-R+33}" width="14" height="22" rx="4" fill="url(#eaCu)" stroke="#5a2a0c"/>`+[38,43,48].map(d=>`<path d="M${x+1} ${cy-R+d}h12" stroke="#f0b07a" stroke-width="1.2"/>`).join("")).join("")+`</g>`;
  const a=i*Math.PI/3,x=cx+(R-20)*Math.sin(a),y=cy-(R-20)*Math.cos(a);s+=`<circle cx="${EA.n(x)}" cy="${EA.n(y)}" r="11" fill="#eef2f3" stroke="#3a4247"/><text x="${EA.n(x)}" y="${EA.n(y+5)}" class="eaPn">${k}</text>`}
 let ro="";for(let k=0;k<4;k++){const a0=(k*90-43)*Math.PI/180,a1=(k*90+43)*Math.PI/180,Q=(r,a)=>EA.n(cx+r*Math.sin(a))+" "+EA.n(cy-r*Math.cos(a));ro+=`<path d="M${Q(70,a0)}A70 70 0 0 1 ${Q(70,a1)}L${Q(50,a1)}A50 50 0 0 0 ${Q(50,a0)}Z" fill="${k%2?"#c0392b":"#2f6fd6"}" stroke="#14181b"/><text x="${cx}" y="${cy-55}" class="eaPn" style="fill:#fff" transform="rotate(${k*90} ${cx} ${cy})">${k%2?"N":"S"}</text>`}
 s+=`<g data-u="rotor"><circle cx="${cx}" cy="${cy}" r="51" fill="url(#eaFace)" stroke="#22282c"/>${ro}<circle cx="${cx}" cy="${cy}" r="14" fill="url(#eaFaceAl)" stroke="#2a3034" stroke-width="1.3"/><path d="M${cx-9} ${cy-11}H${cx+9}" stroke="#2a3034" stroke-width="2.4"/></g>`;
 return EA.uniq(s,o.p)};

/* ---------- the module opened, with the scope trace of what is flowing at each stage ---------- */
EA.board=(o={})=>{const cx=150,cy=158;let s=EA.defs("ea")+`<ellipse cx="${cx}" cy="${cy+142}" rx="116" ry="9" fill="#10161a" opacity=".28" filter="url(#eaBl)"/><circle cx="${cx}" cy="${cy}" r="138" fill="url(#eaFaceAl)" stroke="#22282c" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="126" fill="#1d2327" stroke="#3a4247"/><circle cx="${cx}" cy="${cy}" r="120" fill="url(#eaPcb)" stroke="#123523" stroke-width="1.6"/>`;
 [45,135,225,315].forEach(a=>s+=`<circle cx="${EA.n(cx+108*Math.cos(a*Math.PI/180))}" cy="${EA.n(cy+108*Math.sin(a*Math.PI/180))}" r="5" fill="#d9dfe2" stroke="#123523"/>`);
 const T=(d)=>`<path d="${d}" fill="none" stroke="#c99a3a" stroke-width="5" stroke-linejoin="round" opacity=".75"/>`;
 s+=T(`M76 236V190H92M108 236V200`)+T(`M118 160H150V120M118 176H206V120`)+T(`M206 176V204M150 160V204H226`)+T("M160 226V262M194 226V262M228 226V250H214V262");
 const G=(k,x,y,w,h)=>`<rect data-u="${k}" x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="#ffd36a" opacity="0"/>`;
 s+=G("gAc",56,226,76,42)+`<rect x="64" y="234" width="60" height="24" rx="4" fill="url(#eaPl)" stroke="#0c0e10"/>`+[76,94,112].map(x=>`<rect x="${x-5}" y="240" width="10" height="12" rx="1.5" fill="#d7b25a" stroke="#6c5212"/>`).join("");
 s+=G("gRec",66,140,62,56)+`<rect x="77" y="153" width="46" height="42" rx="4" fill="#000" opacity=".35"/><rect x="74" y="148" width="46" height="40" rx="4" fill="#24292c" stroke="#0c0e10"/><path d="M80 154l8 0" stroke="#e8edf0" stroke-width="2"/><text x="97" y="173" class="eaPn" style="fill:#e8edf0">~ +</text>`;
 s+=G("gCap",116,46,126,82);[148,206].forEach(x=>s+=`<circle cx="${x+3}" cy="90" r="27" fill="#000" opacity=".35"/><circle cx="${x}" cy="86" r="27" fill="#26436b" stroke="#0f2038" stroke-width="1.4"/><circle cx="${x}" cy="86" r="22" fill="url(#eaFaceAl)" stroke="#59626a"/><path d="M${x-11} 86H${x+11}M${x} 75V97" stroke="#59626a" stroke-width="1.6"/>`);
 s+=`<rect data-u="gInv" x="140" y="188" width="108" height="46" rx="9" fill="#ffd36a" opacity="0"/>`;[[160,"A"],[194,"B"],[228,"C"]].forEach(([x,k])=>s+=`<rect x="${x-12}" y="194" width="24" height="34" rx="2" fill="#000" opacity=".35"/><rect x="${x-13}" y="192" width="24" height="14" fill="url(#eaFaceAl)" stroke="#3a4247"/><circle cx="${x-1}" cy="199" r="3" fill="#24292c"/><rect data-u="sw${k}" x="${x-13}" y="206" width="24" height="20" fill="#24292c" stroke="#0c0e10"/><text x="${x-1}" y="221" class="eaPn" style="fill:#fff">${k}</text>`);
 s+=G("gOut",146,246,82,26)+`<rect x="150" y="250" width="74" height="18" rx="3" fill="url(#eaPl)" stroke="#0c0e10"/>`+[164,187,210].map(x=>`<rect x="${x-5}" y="254" width="10" height="10" rx="1.5" fill="#d7b25a" stroke="#6c5212"/>`).join("");
 s+=`<rect x="304" y="34" width="196" height="248" rx="12" fill="#2b3034" stroke="#0c0e10" stroke-width="1.6"/><rect x="314" y="62" width="176" height="208" rx="5" fill="#0f1a16" stroke="#000"/>`;
 for(let i=1;i<6;i++)s+=`<path d="M${314+i*29.3} 62V270" stroke="#1f3a2e"/>`;for(let i=1;i<7;i++)s+=`<path d="M314 ${62+i*29.7}H490" stroke="#1f3a2e"/>`;
 return EA.uniq(s+`<text data-u="scT" x="402" y="54" class="eaMs" style="text-anchor:middle"></text><g data-u="scope"></g>`,o.p)};
/* scope traces. k: 0 AC in, 1 DC, 2 to 7 the six switching steps */
EA.trace=k=>{if(k<2){const y=v=>EA.n(166-v*76),pts=[];for(let i=0;i<=88;i++){const w=Math.sin(i/88*4*Math.PI);pts.push(EA.n(314+i*2)+" "+y(k?0.9:w))}
  return (k?`<path d="M${Array.from({length:89},(_,i)=>EA.n(314+i*2)+" "+y(Math.abs(Math.sin(i/88*4*Math.PI)))).join("L")}" stroke="#7CFFB2" stroke-opacity=".3" stroke-width="2" fill="none"/>`:"")+`<path d="M314 166H490" stroke="#4f7a68"/><path d="M${pts.join("L")}" stroke="#7CFFB2" stroke-width="3.4" fill="none"/>`}
 const W=176/6;return ["A","B","C"].map((p,r)=>{const y0=98+r*68,v=i=>EA.STEPS[i][0]===p?-22:EA.STEPS[i][1]===p?22:0;let d=`M314 ${y0+v(0)}`;for(let i=0;i<6;i++)d+=`V${y0+v(i)}H${EA.n(314+(i+1)*W)}`;return `<path d="M314 ${y0}H490" stroke="#4f7a68"/><path d="${d}" stroke="${["#ffb74d","#7CFFB2","#6ec6ff"][r]}" stroke-width="3" fill="none"/><text x="318" y="${y0-6}" class="eaPn" style="text-anchor:start;fill:#e8edf0">${p}</text>`}).join("")+`<rect x="${EA.n(314+(k-2)*W)}" y="62" width="${EA.n(W)}" height="208" fill="#fff" opacity=".16"/>`};

/* ---------- plug faces with a meter under them. One 460-wide drawing, so the terminals stay big enough to tap on a phone ----------
 o: {p, m, v: 120|240, hot: terminals that carry 24 V on this call, a, b: lead positions, read, unit} */
EA.plugXY=m=>{const P={};if(m==="x13"){["C","L","G","N"].forEach((t,i)=>P[t]=[104+i*84,74]);["1","2","3","4","5"].forEach((t,i)=>P[t]=[62+i*84,158]);return P}
 [1,2,3,4,5].forEach((t,i)=>P["p"+t]=[102+i*64,64]);if(m==="v30"){[1,2,3,4].forEach((t,i)=>P["c"+t]=[112+i*78,170]);return P}
 for(let i=0;i<8;i++){P["c"+(9+i)]=[43+i*53.5,156];P["c"+(1+i)]=[43+i*53.5,214]}return P};
EA.plugs=(o={})=>{const m=o.m,XY=EA.plugXY(m);let s=EA.defs("ea");const lineT=["L","N","G","p1","p2","p3","p4","p5"];
 const shell=(x,y,w,h,t)=>`<rect x="${x+4}" y="${y+7}" width="${w}" height="${h}" rx="12" fill="#000" opacity=".28" filter="url(#eaBl)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="11" fill="url(#eaPl)" stroke="#0c0e10" stroke-width="2"/><rect x="${x+5}" y="${y+4}" width="${w-10}" height="4" rx="2" fill="#8b949a" opacity=".6"/><rect x="${x+w/2-24}" y="${y-8}" width="48" height="10" rx="3" fill="#3a4146" stroke="#0c0e10"/><text x="${x+4}" y="${y-8}" class="eaT">${t}</text>`;
 if(m==="x13")s+=shell(18,30,424,170,"9-TERMINAL PLUG");else{s+=shell(62,30,336,70,"5-PIN POWER");s+=m==="v30"?shell(66,132,328,78,"4-PIN DATA"):shell(10,122,440,126,"16-PIN CONTROL")}
 if(m!=="x13"&&o.v===120){const [a]=[XY.p1],b=XY.p2;s+=`<path d="M${a[0]} ${a[1]+16}V${a[1]+34}H${b[0]}V${b[1]+16}" fill="none" stroke="#0c0e10" stroke-width="8"/><path d="M${a[0]} ${a[1]+16}V${a[1]+34}H${b[0]}V${b[1]+16}" fill="none" stroke="#f2f5f6" stroke-width="5"/>`}
 for(const t in XY){const [x,y]=XY[t],big=m==="x13",w=big?44:m==="vs"&&t[0]==="c"?40:42,h=big?46:36,num=big?t:t.slice(1),line=lineT.includes(t),on=t===o.a?"#e0483a":t===o.b?"#f2f5f6":"";
  s+=`<g class="pin" data-pin="${t}" tabindex="0" role="button" aria-label="Terminal ${num}${big?"":t[0]==="p"?" of the power plug":" of the control plug"}"><rect x="${x-w/2-3}" y="${y-h/2-4}" width="${w+6}" height="${h+8}" rx="7" fill="#0f1214" stroke="${on||(line?"#ffcf4a":"#58c4ff")}" stroke-width="${on?4:1.6}"/>`+
   (big?`<rect x="${x-13}" y="${y+4}" width="26" height="13" rx="2" fill="url(#eaSh)" stroke="#59626a"/><text x="${x}" y="${y-4}" class="eaPin">${num}</text>`:`<circle cx="${x}" cy="${y+9}" r="6.5" fill="#d7b25a" stroke="#6c5212"/><circle cx="${x}" cy="${y+9}" r="2.6" fill="#2a1f07"/><text x="${x}" y="${y-3}" class="eaPin">${num}</text>`)+`</g>`}
 const my=274,left=o.a&&o.b&&XY[o.a][0]>XY[o.b][0]?1:-1;let tips="";
 /* leads: from the meter's own jacks up to the terminals */
 const lead=(t,c,jx,side)=>{if(!t)return;const [x,y]=XY[t],ty=y+(m==="x13"?12:9);s+=EA.wire(`M${jx} ${my+148}C${jx} ${my+176} ${side<0?66:394} ${my+150} ${side<0?70:390} ${my+95}S${EA.n(x+side*10)} ${EA.n(ty+96)} ${EA.n(x+side*5)} ${EA.n(ty+58)}`,c,5);tips+=`<g pointer-events="none">${EA.wire(`M${jx} ${my+134}V${my+149}`,c,5)}<path d="M${EA.n(x+side*5)} ${ty+58}L${EA.n(x+side*2.4)} ${ty+18}" stroke="#0c0e10" stroke-width="13" stroke-linecap="round"/><path d="M${EA.n(x+side*5)} ${ty+58}L${EA.n(x+side*2.4)} ${ty+18}" stroke="${c}" stroke-width="10" stroke-linecap="round"/><path d="M${EA.n(x+side*2.4)} ${ty+14}L${x} ${ty}" stroke="#e6ebee" stroke-width="4" stroke-linecap="round"/></g>`};
 lead(o.b,"#23282c",244,-left);lead(o.a,"#c0392b",216,left);
 s+=EA.meter(150,my,o.read||"--",o.unit||"",false,o.mode)+tips;
 return EA.uniq(s,o.p)};

/* ---------- bench: module pulled off, meter on the 3-lead motor plug ---------- */
EA.PTS={"1":[392,286],"2":[428,286],"3":[464,286],"G":[612,132]};
EA.bench=(o={})=>{const cy=150,r=92;let s=EA.defs("ea")+`<ellipse cx="420" cy="${cy+r+16}" rx="330" ry="13" fill="#10161a" opacity=".24" filter="url(#eaBl)"/>`;
 let mod=EA.cylBody(96,200,cy,r,"url(#eaAl)");for(let x=114;x<=196;x+=10)mod+=EA.ring(x,cy,r,"#59626a",1.3);
 s+=mod+EA.face(96,cy,r,"url(#eaFaceAl)")+`<rect x="150" y="${cy+r-10}" width="26" height="20" rx="3" fill="url(#eaPl)" stroke="#0c0e10"/><rect x="180" y="${cy+r-10}" width="34" height="20" rx="3" fill="url(#eaPl)" stroke="#0c0e10"/><text x="150" y="${cy-r-14}" class="eaT" style="text-anchor:middle">MODULE (OFF)</text>`;
 const c1=470,c2=650;s+=`<rect x="${c2+20}" y="${cy-9}" width="80" height="18" fill="url(#eaSh)" stroke="#2a3034"/>`+EA.cylBody(c1,c2,cy,r,"url(#eaCan)")+EA.ring(c2-6,cy,r,"#1d2226",2)+EA.face(c1,cy,r,"url(#eaFace)")+`<ellipse cx="${c1}" cy="${cy}" rx="${r*EA.K-5}" ry="${r-12}" fill="#20262a" stroke="#151a1d"/>`;
 s+=`<ellipse cx="${c1+3}" cy="${cy}" rx="15" ry="62" fill="none" stroke="url(#eaCu)" stroke-width="13"/>`+[-52,-30,30,52].map(d=>`<path d="M${c1-10} ${cy+d}q12 -5 24 0" stroke="#f0b07a" stroke-width="1.4" fill="none"/>`).join("")+`<ellipse cx="${c1+4}" cy="${cy}" rx="10" ry="40" fill="#8e979d" stroke="#22282c"/><ellipse cx="${c1+3}" cy="${cy}" rx="4" ry="10" fill="url(#eaSh)" stroke="#22282c"/>`;
 [["1","#2a2e31",0],["2","#b8bec2",1],["3","#7a4a1e",2]].forEach(([n,c,i])=>s+=EA.wire(`M${c1-4} ${cy+46+i*8}C${c1-40+i*10} ${cy+66} ${392+i*36} ${cy+74} ${392+i*36} ${cy+106}`,c,5));
 s+=`<rect x="370" y="262" width="116" height="38" rx="5" fill="url(#eaPl)" stroke="#0c0e10" stroke-width="1.4"/>`;
 ["1","2","3"].forEach((n,i)=>{const x=392+i*36;s+=`<g class="pin" data-pin="${n}"><rect x="${x-13}" y="266" width="26" height="30" rx="4" fill="#0f1214" stroke="#58c4ff"/><rect x="${x-5}" y="280" width="10" height="12" rx="1.6" fill="#d7b25a" stroke="#6c5212"/><text x="${x}" y="278" class="eaPn" style="fill:#fff">${n}</text></g>`});
 s+=`<text x="360" y="286" class="eaT" style="text-anchor:end">MOTOR PLUG</text><g class="pin" data-pin="G"><ellipse cx="612" cy="132" rx="15" ry="10" fill="#f2f5f6" stroke="#6c767c"/></g><text x="600" y="${cy-r-14}" class="eaT" style="text-anchor:middle">BARE METAL ON THE SHELL</text>`;
 const mx=130,my=312;s+=EA.meter(mx,my,o.read||"--",o.unit||"Ω",o.bad,"ohm");
 const lead=(t,c,jx,k)=>{if(!t)return "";const [x,y]=EA.PTS[t],g=t==="G",hx=g?x+10:x+k*6,hy=g?y+62:y+54;return `<g pointer-events="none">${EA.wire(`M${jx} ${my+134}C${jx} ${my+186} ${g?690:hx+k*8} ${my+(g?170:140)} ${hx} ${hy}`,c,5)}<path d="M${hx} ${hy}L${EA.n(x+(hx-x)*.35)} ${y+20}" stroke="#0c0e10" stroke-width="12" stroke-linecap="round"/><path d="M${hx} ${hy}L${EA.n(x+(hx-x)*.35)} ${y+20}" stroke="${c}" stroke-width="9" stroke-linecap="round"/><path d="M${EA.n(x+(hx-x)*.3)} ${y+16}L${x} ${y+2}" stroke="#e6ebee" stroke-width="3.6" stroke-linecap="round"/></g>`};
 s+=lead(o.b,"#23282c",mx+94,1)+lead(o.a,"#c0392b",mx+66,-1);
 return EA.uniq(s,o.p)};
/* handheld meter. mode: "vac" | "vdc" | "ohm" turns the dial */
EA.meter=(x,y,read,unit,bad,mode="vac")=>{const a={vac:-45,vdc:0,ohm:45}[mode]??-45;return `<g filter="url(#eaBl)" opacity=".25"><rect x="${x+6}" y="${y+10}" width="160" height="150" rx="16" fill="#000"/></g>
<rect x="${x}" y="${y}" width="160" height="150" rx="16" fill="url(#eaMtr)" stroke="#6d4c06" stroke-width="1.5"/><rect x="${x+10}" y="${y+10}" width="140" height="130" rx="10" fill="#2b3034"/>
<rect x="${x+20}" y="${y+18}" width="120" height="46" rx="4" fill="#b9c7a6" stroke="#111"/><text data-u="mRead" x="${x+132}" y="${y+55}" class="eaLcd" style="text-anchor:end;fill:${bad?"#8a1f12":"#1a2410"}">${read}</text><text x="${x+26}" y="${y+33}" class="eaPn" style="text-anchor:start;fill:#1a2410">${unit}</text>
<circle cx="${x+80}" cy="${y+103}" r="21" fill="#444b50" stroke="#111"/><path d="M${x+80} ${y+103}V${y+85}" stroke="#e8edf0" stroke-width="4" stroke-linecap="round" transform="rotate(${a} ${x+80} ${y+103})"/>
<text x="${x+50}" y="${y+88}" class="eaPn" style="fill:#e8edf0">V~</text><text x="${x+80}" y="${y+78}" class="eaPn" style="fill:#e8edf0">V⎓</text><text x="${x+110}" y="${y+88}" class="eaPn" style="fill:#e8edf0">Ω</text>
<circle cx="${x+66}" cy="${y+134}" r="5.5" fill="#c0392b" stroke="#f0b4ad"/><circle cx="${x+94}" cy="${y+134}" r="5.5" fill="#111" stroke="#9aa3a9"/><text x="${x+38}" y="${y+136}" class="eaPn" style="fill:#e8edf0">VΩ</text><text x="${x+124}" y="${y+136}" class="eaPn" style="fill:#e8edf0">COM</text>`};
