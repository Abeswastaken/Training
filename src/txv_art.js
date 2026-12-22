/* ============ Expansion valve cut open: one drawing shared by the refrigeration lessons and the trainers' part cards ============
 Drawn around its own origin. Its gradients sit in the shared hidden <svg> (rzEnsureDefs). Their ids start with rf so the lessons can also give each drawing its own copy. */
const TXVA=(()=>{
const COL={liq:"#e8892b",mix:"#2f6fd6",suc:"#86bdf0"};
const defs=`<defs>
 <linearGradient id="rfBody" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d5d18"/><stop offset=".22" stop-color="#e6c266"/><stop offset=".55" stop-color="#cfa23a"/><stop offset="1" stop-color="#77571a"/></linearGradient>
 <linearGradient id="rfHead" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7b858b"/><stop offset=".3" stop-color="#eef1f2"/><stop offset=".65" stop-color="#b4bdc2"/><stop offset="1" stop-color="#6d767c"/></linearGradient>
 <linearGradient id="rfRod" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6b757b"/><stop offset=".45" stop-color="#f0f3f4"/><stop offset="1" stop-color="#5d666c"/></linearGradient>
 <linearGradient id="rfTubeL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d3f1c"/><stop offset=".3" stop-color="#e39a63"/><stop offset="1" stop-color="#6b3214"/></linearGradient>
 <pattern id="rfCut" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#e2c57c"/><path d="M0 0V7" stroke="#b8943f" stroke-width="1.3"/></pattern></defs>`;
/* copper tube cut open lengthwise from x1 to x2 at height y: wall, then what's inside */
const tube=(x1,x2,y,r,col)=>`<rect x="${x1}" y="${y-r-4}" width="${x2-x1}" height="${2*r+8}" fill="url(#rfTubeL)"/><rect x="${x1}" y="${y-r}" width="${x2-x1}" height="${2*r}" fill="${col}"/>`;
const bub=(pts,r=2.6)=>pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${r*(0.7+0.5*((i*7)%5)/4)}" fill="#f2f8ff" stroke="#9cc3ee" stroke-width=".8"/>`).join("");
/* TXV cut open. Liquid comes in above the port, the pin sits below it: push the pin down and the port opens.
 o: {p: pin travel 0 (shut) to 14 (wide open), bulb: 0..1 pressure tint, arrows: [bulb pressure 0..1], tl: tube length, ext: external equalizer fitting instead of the inside passage} */
const valve=(o={})=>{const C=o.C||COL,p=o.p??6,d=-3+p*0.9,L=o.arrows;let s="";
 // tubes
 const tl=o.tl||170;s+=tube(-tl,-56,-34,11,C.liq)+tube(56,tl,44,11,C.mix);
 if(p>1&&tl>169)s+=bub([[74,40],[96,48],[118,39],[140,47],[160,41],[84,51],[128,52]],3);
 // body with its cut face
 s+=`<rect x="-62" y="-80" width="124" height="190" rx="7" fill="url(#rfBody)" stroke="#5e400e" stroke-width="1.6"/><rect x="-54" y="-74" width="108" height="178" rx="3" fill="url(#rfCut)"/>`;
 s+=`<path d="M-62 -45 H-34 V-60 H34 V-10 H9 V4 H-9 V-10 H-34 V-23 H-62 Z" fill="${C.liq}"/>`;
 s+=`<path d="M-9 4 H9 V4 H36 V33 H62 V55 H36 V88 H-36 V4 Z" fill="${p>1?"#7fb0ee":"#c3d4e6"}"/><path d="M-9 -10 H9 V5 H-9 Z" fill="${p>1?"#b98f8a":C.liq}"/>`;
 s+=o.ext?`<path d="M-80 -70 H-46 V-94" stroke="#8fbdf2" stroke-width="7" fill="none"/><rect x="-78" y="-78" width="16" height="16" rx="2" fill="url(#rfBodyH)" stroke="#5e400e"/>`:`<path d="M46 34 V-92" stroke="#7fb0ee" stroke-width="6"/>`;
 if(p>1)s+=bub([[-24,16],[26,12],[-28,36],[27,26],[20,60],[-26,62],[29,76],[-22,80],[44,44]],2.4);
 // spring, carrier, pin and push rods
 const cy=16+p,n=6,sp=(84-cy-9)/n;let z="";for(let i=0;i<n;i++)z+=`<path d="M-15 ${cy+9+i*sp} Q0 ${cy+9+i*sp+sp*0.95} 15 ${cy+9+i*sp+sp*0.35}" stroke="#6b757b" stroke-width="3.4" fill="none"/><path d="M-15 ${cy+9+i*sp} Q0 ${cy+9+i*sp+sp*0.95} 15 ${cy+9+i*sp+sp*0.35}" stroke="#dfe5e8" stroke-width="1.4" fill="none"/>`;
 s+=z+`<rect x="-21" y="84" width="42" height="8" rx="2" fill="url(#rfRod)" stroke="#4c555b" stroke-width=".8"/><rect x="-6" y="92" width="12" height="26" fill="url(#rfRod)" stroke="#4c555b" stroke-width=".8"/><path d="M-6 97h12M-6 102h12M-6 107h12M-6 112h12" stroke="#6b757b"/>`;
 s+=`<rect x="-20" y="${cy}" width="5" height="1" fill="none"/>`+[-20,16].map(x=>`<rect x="${x}" y="${-104+p*0.5}" width="4" height="${cy+104-p*0.5}" fill="url(#rfRod)" stroke="#5d666c" stroke-width=".5"/>`).join("");
 s+=`<path d="M-13 ${cy} L-2 ${cy-26} H2 L13 ${cy} Z" fill="url(#rfRod)" stroke="#4c555b"/><rect x="-24" y="${cy}" width="48" height="8" rx="2" fill="url(#rfRod)" stroke="#4c555b" stroke-width=".8"/>`;
 // cap over the adjusting stem
 s+=`<rect x="-20" y="110" width="40" height="22" rx="4" fill="url(#rfBody)" stroke="#5e400e"/><path d="M-10 111v20M0 111v20M10 111v20" stroke="#8a681e" stroke-width="1"/>`;
 // power head: bulb pressure on top of the diaphragm, evaporator pressure under it
 s+=`<rect x="-30" y="-94" width="60" height="16" fill="url(#rfBody)" stroke="#5e400e"/>`;
 s+=`<path d="M-80 -113 Q-72 -156 0 -158 Q72 -156 80 -113 L48 -92 H-48 Z" fill="url(#rfHead)" stroke="#5f686d" stroke-width="1.4"/><path d="M-69 -114 Q-60 -147 0 -148 Q60 -147 69 -114 Q0 ${-114+2*d} -69 -114 Z" fill="#e58fbd" fill-opacity="${(0.45+0.5*(o.bulb??0.5)).toFixed(2)}"/><path d="M-69 -112 Q0 ${-112+2*d} 69 -112 L44 -96 H-44 Z" fill="#8fbdf2"/>`;
 s+=`<rect x="-26" y="${(-112+d*0.98).toFixed(1)}" width="52" height="5" rx="2" fill="url(#rfRod)" stroke="#5d666c" stroke-width=".6"/><path d="M-70 -113 Q0 ${-113+2*d} 70 -113" stroke="#24292c" stroke-width="3" fill="none"/><rect x="-84" y="-117" width="14" height="8" rx="2" fill="#6d767c"/><rect x="70" y="-117" width="14" height="8" rx="2" fill="#6d767c"/>`;
 if(L){const ar=(x,y0,len,col)=>`<path d="M${x} ${y0} V${(y0+len-8).toFixed(1)}" stroke="${col}" stroke-width="3.4"/><path d="M${x-7} ${(y0+len-11).toFixed(1)} h14 l-7 12 Z" fill="${col}"/>`;const b=14+22*L[0];[-34,0,34].forEach(x=>s+=ar(x,-150,b,"#b0216f"));}
 return s};
/* capillary tube and bulb strapped on a suction line. (x,y) = bulb centre in the valve's own units; the tube starts at the top of the power head */
const bulb=(x,y,o={})=>{const d=o.path||`M0 -158 C0 -192 ${x*.3} -190 ${x*.45} -174 C${x*.62} -156 ${x*.6} -60 ${x*.6} 0 C${x*.6} ${y-16} ${x*.7} ${y+1} ${x-32} ${y+1}`;return `<path d="${d}" stroke="#7d3f1c" stroke-width="4" fill="none"/><path d="${d}" stroke="#d98f58" stroke-width="2" fill="none"/>
 <rect x="${x-130}" y="${y+8}" width="260" height="28" rx="3" fill="#1c2022"/><rect x="${x-50}" y="${y+8}" width="100" height="28" fill="url(#rfTubeL)"/><rect x="${x-34}" y="${y-8}" width="68" height="18" rx="8" fill="url(#rfTubeL)" stroke="#5a2a12"/><path d="M${x-20} ${y-10} V${y+38} M${x+20} ${y-10} V${y+38}" stroke="#4c555b" stroke-width="4"/>`};
/* a part card for the trainers (340 x 250). lbl = the card label function */
const card=lbl=>`<ellipse cx="150" cy="238" rx="120" ry="6" fill="#000" opacity=".14"/><g transform="translate(116 146) scale(.6)">${valve({p:8,tl:176,arrows:[.5]})}${bulb(262,60,{path:"M0 -158 C0 -196 80 -204 150 -190 C240 -172 252 -80 262 46"})}</g>
 ${lbl(98,62,60,22,6,16,"Bulb pressure pushes down: opens")}${lbl(24,126,20,96,6,86,"Liquid in")}${lbl(116,146,66,176,6,184,"Pin and port")}${lbl(110,182,60,206,6,212,"Spring closes")}${lbl(196,172,214,150,224,146,"To the coil")}${lbl(116,222,150,236,160,246,"Adjusting stem")}${lbl(292,182,300,204,336,222,"Bulb on suction line","end")}`;
return {defs,tube,bub,valve,bulb,card}})();
