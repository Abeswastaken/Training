/* ============ Steam traps from outside: what you see before anybody cuts one open ============
 TA.OUT[key]() is drawn in the same place and at the same scale as the cutaway TA.T[key], pipes included, so one can lie on top of the other.
 TA.OV[key] is the part of it that shows the trap itself, for small pictures. */
TA.OUT={};TA.OV={};
(()=>{
const DK="#14181a",BR="#5e400e",O=TA.OUT;
/* a pipe seen from outside: y and h are its bore, as in TA.pipeH */
const pH=(x1,x2,y,h)=>`<rect x="${x1}" y="${y-8}" width="${x2-x1}" height="${h+16}" fill="url(#taIronH)" stroke="${DK}" stroke-width="1.2"/><path d="M${x1+2} ${y-3}H${x2-2}" stroke="#fff" stroke-width="2" opacity=".22"/>`;
const pV=(x,y1,y2,w)=>`<rect x="${x-8}" y="${y1}" width="${w+16}" height="${y2-y1}" fill="url(#taIron)" stroke="${DK}" stroke-width="1.2"/><path d="M${x-2} ${y1+2}V${y2-2}" stroke="#fff" stroke-width="2" opacity=".22"/>`;
/* a six-sided boss: seen from the side of a level pipe (hH) or an upright one (hV) */
const hH=(x,y,w,h,f="taIronH",c=DK)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="url(#${f})" stroke="${c}" stroke-width="1.3"/><path d="M${x} ${y+h*.27}H${x+w}M${x} ${y+h*.73}H${x+w}" stroke="${c}" opacity=".55"/>`;
const hV=(x,y,w,h,f="taIron",c=DK)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="url(#${f})" stroke="${c}" stroke-width="1.3"/><path d="M${x+w*.27} ${y}V${y+h}M${x+w*.73} ${y}V${y+h}" stroke="${c}" opacity=".55"/>`;
/* a bolt's head from the front, with its washer */
const bolt=(x,y,r=8)=>`<circle cx="${x}" cy="${y}" r="${r+2.5}" fill="#8b959b" stroke="${DK}" stroke-width=".8"/><path d="M${[0,1,2,3,4,5].map(i=>`${(x+r*Math.cos(i*1.0472+.26)).toFixed(1)} ${(y+r*Math.sin(i*1.0472+.26)).toFixed(1)}`).join("L")}Z" fill="url(#taSteel)" stroke="${DK}" stroke-width="1.1"/>`;
/* the maker's plate: an arrow for the way through, and lines of small print */
const plate=(x,y,w,h,up)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#d8b04a" stroke="${BR}" stroke-width="1.2"/><circle cx="${x+5}" cy="${y+5}" r="1.6" fill="${BR}"/><circle cx="${x+w-5}" cy="${y+h-5}" r="1.6" fill="${BR}"/>`+(up?`<path d="M${x+w*.2} ${y+h-9}V${y+14}l-5 7M${x+w*.2} ${y+14}l5 7" fill="none" stroke="${BR}" stroke-width="2.4"/>`:`<path d="M${x+10} ${y+h*.3}H${x+w-14}l-8 -5M${x+w-14} ${y+h*.3}l-8 5" fill="none" stroke="${BR}" stroke-width="2.4"/>`)+[.55,.7,.85].map((k,i)=>`<path d="M${x+(up?w*.4:10)} ${(y+h*k).toFixed(1)}H${x+w-10-i*9}" stroke="${BR}" stroke-width="1.7"/>`).join("");
const shine=(d,w=5,o=.2)=>`<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;

O.ib=()=>pH(14,364,410,20)+pH(518,786,58,20)+hH(350,398,26,44)+hH(510,46,24,44)
 +`<path d="M362 396H438V440Q438 448 430 448H370Q362 448 362 440Z" fill="url(#taIron)" stroke="${DK}" stroke-width="1.4"/><path d="M300 118H500V372Q500 398 474 398H326Q300 398 300 372Z" fill="url(#taIron)" stroke="${DK}" stroke-width="1.6"/>`+shine("M322 136V368")
 +`<rect x="284" y="104" width="232" height="18" rx="3" fill="url(#taIronH)" stroke="${DK}" stroke-width="1.4"/><path d="M284 84Q284 80 290 80H510Q516 80 516 84V103H284Z" fill="url(#taIronH)" stroke="${DK}" stroke-width="1.4"/><path d="M330 80Q334 48 372 48H512Q520 48 520 56V80Z" fill="url(#taIronH)" stroke="${DK}" stroke-width="1.4"/>`
 +[300,350,400,450,500].map(x=>`<rect x="${x-9}" y="72" width="18" height="10" rx="2" fill="url(#taSteel)" stroke="${DK}"/><path d="M${x-3} 72V82M${x+3} 72V82" stroke="${DK}" opacity=".5"/><rect x="${x-9}" y="122" width="18" height="9" rx="2" fill="url(#taSteel)" stroke="${DK}"/>`).join("")+plate(352,214,96,62,1);
TA.OV.ib="262 34 288 424";
O.ft=()=>pH(14,262,170,24)+pH(590,786,338,24)+hH(236,154,26,56)+hH(594,322,26,56)
 +`<path d="M548 132L598 118V368L548 392Z" fill="#23282c" stroke="${DK}" stroke-width="1.4"/><path d="M262 132L296 116H598L556 132Z" fill="#788288" stroke="${DK}" stroke-width="1.4"/><rect x="256" y="132" width="300" height="260" rx="16" fill="url(#taIron)" stroke="${DK}" stroke-width="1.8"/><rect x="284" y="160" width="244" height="204" rx="10" fill="url(#taIronH)" stroke="#20262a" stroke-width="1.4"/>`+shine("M300 176H512",5,.16)
 +[[274,150],[342,147],[410,147],[478,147],[538,150],[270,222],[270,300],[542,222],[542,300],[274,374],[342,377],[410,377],[478,377],[538,374]].map(([x,y])=>bolt(x,y,7.5)).join("")+plate(346,220,120,74);
TA.OV.ft="206 100 430 312";
O.ff=()=>pH(14,262,170,24)+pH(552,786,338,24)+hH(236,154,28,56,"taSteelH")+hH(546,322,26,56,"taSteelH")
 +`<path d="M330 128H470Q556 128 556 214V318Q556 396 470 396H336Q256 396 256 318V206Q256 128 330 128Z" fill="url(#taSteel)" stroke="${DK}" stroke-width="1.8"/><path d="M340 156H464Q528 156 528 220V312Q528 368 464 368H342Q284 368 284 312V212Q284 156 340 156Z" fill="url(#taSteelH)" stroke="#4b5459" stroke-width="1.4"/>`+shine("M330 174H470",7,.55)
 +[[322,142],[490,142],[270,262],[542,262],[322,382],[490,382]].map(([x,y])=>bolt(x,y,8.5)).join("")+`<path d="M356 300H456l-13 -9M456 300l-13 9" fill="none" stroke="#4b5459" stroke-width="4.5"/><path d="M356 236H456M356 250H440M356 264H448" stroke="#6b757b" stroke-width="3.2"/>`;
TA.OV.ff="206 104 402 312";
O.td=()=>pH(14,292,316,24)+pH(508,786,316,24)+hV(290,252,220,150,"taSteel")+`<path d="M330 402H470V414H330Z" fill="url(#taSteel)" stroke="${DK}"/><rect x="302" y="238" width="196" height="16" rx="2" fill="url(#taSteel)" stroke="${DK}"/>`
 +`<path d="M318 238V196Q318 170 344 170H456Q482 170 482 196V238Z" fill="url(#taSteel)" stroke="${DK}" stroke-width="1.6"/><path d="M352 170V238M448 170V238" stroke="${DK}" opacity=".45"/><rect x="356" y="152" width="88" height="19" rx="3" fill="url(#taSteel)" stroke="${DK}" stroke-width="1.3"/><path d="M380 152V171M420 152V171" stroke="${DK}" opacity=".45"/>`+shine("M338 192V230",6,.55)
 +`<path d="M366 352H430l-12 -8M430 352l-12 8" fill="none" stroke="#4b5459" stroke-width="4"/><path d="M366 300H434M366 312H420" stroke="#6b757b" stroke-width="3"/>`;
TA.OV.td="246 132 308 304";
O.bp=()=>pH(14,300,236,24)+pH(500,786,324,24)+hH(290,220,34,56,"taBrassH",BR)+hH(476,308,34,56,"taBrassH",BR)
 +`<path d="M320 154H480V352Q480 372 460 372H340Q320 372 320 352Z" fill="url(#taBrass)" stroke="${BR}" stroke-width="1.6"/>`+shine("M344 172V350",7,.4)+hV(314,132,172,26,"taBrass",BR)+hV(358,112,84,21,"taBrass",BR)
 +`<path d="M366 250H438l-12 -8M438 250l-12 8" fill="none" stroke="${BR}" stroke-width="4"/><path d="M366 284H436M366 298H420" stroke="${BR}" stroke-width="3"/>`;
TA.OV.bp="268 96 264 296";
O.rad=()=>pH(14,300,236,24)+pV(388,340,470,24)+hH(258,216,36,64,"taBrassH",BR)+`<rect x="292" y="230" width="46" height="36" fill="url(#taBrassH)" stroke="${BR}"/>`+hV(372,328,56,26,"taBrass",BR)
 +`<path d="M334 152H466V300Q466 330 436 330H364Q334 330 334 300Z" fill="url(#taBrass)" stroke="${BR}" stroke-width="1.6"/>`+shine("M356 170V300",7,.42)+hV(326,126,148,30,"taBrass",BR)+hV(362,106,76,21,"taBrass",BR)
 +`<path d="M376 226V276l-8 -11M376 276l8 -11" fill="none" stroke="${BR}" stroke-width="4"/><path d="M396 236H436M396 250H430M396 264H436" stroke="${BR}" stroke-width="3"/>`;
TA.OV.rad="240 90 250 290";
O.bm=()=>pH(14,302,250,24)+pH(498,786,250,24)+hH(284,232,26,60,"taSteelH")+hH(490,232,26,60,"taSteelH")
 +`<rect x="304" y="196" width="192" height="140" rx="12" fill="url(#taSteelH)" stroke="${DK}" stroke-width="1.6"/><rect x="312" y="176" width="128" height="22" rx="3" fill="url(#taSteelH)" stroke="${DK}" stroke-width="1.4"/>`+[328,376,424].map(x=>`<rect x="${x-9}" y="166" width="18" height="11" rx="2" fill="url(#taSteel)" stroke="${DK}"/>`).join("")+shine("M320 214H480",6,.5)
 +`<path d="M352 292H440l-12 -8M440 292l-12 8" fill="none" stroke="#4b5459" stroke-width="4"/><path d="M352 256H436M352 268H416" stroke="#6b757b" stroke-width="3"/>`;
TA.OV.bm="262 150 276 206";
O.le=()=>pH(14,244,300,24)+pV(548,120,266,24)+pH(560,786,104,24)+`<path d="M540 146V116Q540 96 560 96H586V136H580V146Z" fill="url(#taIron)" stroke="${DK}" stroke-width="1.4"/>`+hV(536,246,48,24)
 +`<rect x="240" y="262" width="340" height="100" rx="14" fill="url(#taIronH)" stroke="${DK}" stroke-width="1.6"/>`+shine("M262 280H560")+hH(222,288,22,48,"taSteelH")+`<rect x="194" y="306" width="30" height="12" fill="url(#taSteelH)" stroke="${DK}"/>`+hH(198,298,14,28,"taSteelH")+plate(352,290,110,48);
TA.OV.le="178 88 424 290";
O.imp=()=>pH(14,302,250,24)+pH(498,786,330,24)+hH(282,232,28,60,"taSteelH")+hH(490,312,28,60,"taSteelH")
 +`<path d="M304 158H496V388Q496 402 482 402H318Q304 402 304 388Z" fill="url(#taSteel)" stroke="${DK}" stroke-width="1.6"/>`+shine("M326 180V380",7,.5)+hV(330,136,140,26,"taSteel")+hV(362,118,76,19,"taSteel")
 +`<path d="M352 300H440l-12 -8M440 300l-12 8" fill="none" stroke="#4b5459" stroke-width="4"/><path d="M352 330H436M352 342H416" stroke="#6b757b" stroke-width="3"/>`;
TA.OV.imp="262 104 280 314";
O.or=()=>pH(14,358,250,24)+pH(442,786,250,24)+[356,418].map(x=>`<rect x="${x}" y="206" width="26" height="112" rx="4" fill="url(#taIron)" stroke="${DK}" stroke-width="1.5"/>`).join("")
 +[222,302].map(y=>`<rect x="344" y="${y-7}" width="12" height="14" rx="2" fill="url(#taSteelH)" stroke="${DK}"/><rect x="444" y="${y-7}" width="12" height="14" rx="2" fill="url(#taSteelH)" stroke="${DK}"/><path d="M382 ${y}H418" stroke="#c6ced2" stroke-width="7"/><path d="M382 ${y}H418" stroke="${DK}" stroke-width="1" opacity=".4"/>`).join("")+`<rect x="391" y="190" width="18" height="122" rx="2" fill="url(#taSteel)" stroke="${DK}" stroke-width="1.3"/><circle cx="400" cy="199" r="3" fill="#39434a"/>`;
TA.OV.or="262 176 276 160";
O.ven=()=>pH(14,302,250,24)+pH(498,786,250,24)+hH(282,232,28,60,"taSteelH")+hH(490,232,28,60,"taSteelH")
 +`<rect x="304" y="212" width="192" height="100" rx="10" fill="url(#taSteelH)" stroke="${DK}" stroke-width="1.6"/>`+shine("M320 228H480",6,.5)+hV(312,310,42,20,"taSteel")+`<path d="M356 274H446l-12 -8M446 274l-12 8" fill="none" stroke="#4b5459" stroke-width="4"/><path d="M356 246H440M356 256H420" stroke="#6b757b" stroke-width="3"/>`;
TA.OV.ven="262 176 276 176";
O.lab=()=>pH(14,302,286,24)+pH(498,786,286,24)+hH(284,268,26,60)+hH(490,268,26,60)
 +`<rect x="302" y="216" width="196" height="118" rx="12" fill="url(#taIron)" stroke="${DK}" stroke-width="1.6"/>`+shine("M322 236V316")+hV(376,196,48,22,"taBrass",BR)+`<rect x="395" y="150" width="10" height="48" fill="url(#taSteel)" stroke="${DK}"/><ellipse cx="400" cy="146" rx="48" ry="12" fill="url(#taIronH)" stroke="${DK}" stroke-width="1.5"/><ellipse cx="400" cy="144" rx="33" ry="6.500" fill="none" stroke="#9aa3a9" stroke-width="2"/>`+plate(350,248,100,52);
TA.OV.lab="262 122 276 226";
O.ob=()=>pH(14,302,120,24)+pH(410,786,70,24)+hH(282,102,24,60)
 +`<path d="M300 128H500V396Q500 420 476 420H324Q300 420 300 396Z" fill="url(#taIron)" stroke="${DK}" stroke-width="1.6"/>`+shine("M322 150V392")+`<rect x="282" y="108" width="236" height="20" rx="3" fill="url(#taIronH)" stroke="${DK}" stroke-width="1.4"/><rect x="282" y="90" width="236" height="18" rx="3" fill="url(#taIronH)" stroke="${DK}" stroke-width="1.4"/><path d="M372 90V66Q372 58 380 58H432V90Z" fill="url(#taIron)" stroke="${DK}" stroke-width="1.4"/>`
 +[300,350,450,500].map(x=>`<rect x="${x-9}" y="81" width="18" height="10" rx="2" fill="url(#taSteel)" stroke="${DK}"/><rect x="${x-9}" y="128" width="18" height="9" rx="2" fill="url(#taSteel)" stroke="${DK}"/>`).join("")+plate(352,236,96,62,1);
TA.OV.ob="262 48 280 386";
})();
/* a small picture of a trap from outside */
TA.pic=(k,o="")=>`<svg viewBox="${TA.OV[k]}" aria-hidden="true" ${o}>${TA.OUT[k]()}</svg>`;
