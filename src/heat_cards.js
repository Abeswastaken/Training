/* ============ HEATING PART CARDS (340x250) ============
 Drawings that only the heating trainer needs. Everything else comes from real_cards.js. */
(()=>{
const sans='font-family="IBM Plex Sans,sans-serif"';
/* a riveted data plate with rows of [name, value] */
const plate=(x,y,w,h,head,rows)=>`${rBox(x,y,w,h,8,"galv",{r:4})}${[[9,9],[w-9,9],[9,h-9],[w-9,h-9]].map(([a,b])=>rBolt(x+a,y+b,3)).join("")}<rect x="${x+16}" y="${y+16}" width="${w-32}" height="${h-32}" rx="2" fill="#f7f5ee" stroke="#8a8f93" stroke-width=".8"/><rect x="${x+16}" y="${y+16}" width="${w-32}" height="18" fill="#2f383f"/><text x="${x+w/2}" y="${y+29}" text-anchor="middle" ${sans} font-size="10" font-weight="700" letter-spacing=".6" fill="#f4f6f6">${head}</text>${rows.map(([a,b],i)=>{const t=y+53+i*21;return `<text x="${x+24}" y="${t}" ${sans} font-size="9.5" fill="#4a5257">${a}</text><text x="${x+w-24}" y="${t}" text-anchor="end" ${sans} font-size="10.5" font-weight="700" fill="#1d2124">${b}</text>${i<rows.length-1?`<path d="M${x+22} ${t+6}H${x+w-22}" stroke="#c9c6bb" stroke-width=".7"/>`:""}`}).join("")}`;
/* steel tube that snakes back and forth, seen from the front: dark edge, body, highlight, shade */
const tube=(d,dx,dy)=>`<g transform="translate(${dx} ${dy})" fill="none" stroke-linecap="butt"><path d="${d}" stroke="#2b3236" stroke-width="31"/><path d="${d}" stroke="#9aa4aa" stroke-width="28.600"/><path d="${d}" stroke="#c9d0d4" stroke-width="16" transform="translate(0 -4)"/><path d="${d}" stroke="#f3f6f7" stroke-width="4.500" transform="translate(0 -8)" opacity=".9"/><path d="${d}" stroke="#4d565c" stroke-width="4" transform="translate(0 11.500)" opacity=".55"/></g>`;
const zoom=(vb,x,y,w,h,s)=>`<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}" preserveAspectRatio="xMidYMid meet">${s.replace(/ class="part" data-p="\w+" tabindex="0"/g,"")}</svg>`;

/* ---------- gas furnace ---------- */
RILL["furnace:plate"]={s:()=>`${rSh(120,222,108,7)}${plate(16,46,190,158,"GAS FURNACE",[["Gas","natural"],["Input","80,000 BTU/h"],["Manifold pressure","3.5 in. w.c."],["Temperature rise","35 to 65°F"],["Power","115 V, 1 phase"]])}
 ${rSh(276,222,48,6)}${rBox(240,74,72,132,12,"black",{r:9})}${rLcd(250,86,52,42,["3.5","in. w.c."],13)}${[0,1].map(i=>`<circle cx="${262+i*28}" cy="150" r="8" fill="url(#r_paintV)"/><circle cx="${262+i*28}" cy="150" r="8" fill="url(#rGlass)"/>`).join("")}<rect x="262" y="176" width="28" height="14" rx="3" fill="#3a4147"/>${rHose("M262 74 C262 34 300 46 336 30","#c9a52a",5)}
 ${RT(6,20,"What it should read")}${rL(276,86,250,40,226,24,"What it does read")}${RT(336,244,"Hose from the outlet tap","end")}`};
RILL["furnace:hx"]={s:()=>{const d="M22 196H232A23 23 0 0 0 232 150H92A23 23 0 0 1 92 104H232A23 23 0 0 0 232 58H60";
 return `${rSh(170,236,140,7)}${tube(d,42,-24)}${tube(d,28,-16)}${tube(d,14,-8)}${tube(d,0,0)}
 <path d="M4 196H22" stroke="#b8902e" stroke-width="16"/><path d="M22 186Q74 190 92 196Q74 202 22 206Z" fill="url(#rFlame)" transform="translate(-4 0)"/><path d="M22 191Q50 194 60 196Q50 198 22 201Z" fill="#d8ecff"/>
 ${rArr("M108 196H220","#e0662a")}${rArr("M220 150H108","#e0662a")}${rArr("M108 104H220","#e0662a")}${rArr("M220 58H76","#e0662a")}
 <path d="M150 163l7 -6 -4 -5 8 -7" stroke="#14181b" stroke-width="2.600" fill="none"/><path d="M150 163l7 -6 -4 -5 8 -7" stroke="#ff5a3a" stroke-width=".9" fill="none"/>
 ${rArr("M134 240C136 224 146 214 151 172","#2f6fd6")}${rArr("M300 236V214","#2f6fd6")}${rArr("M322 236V214","#2f6fd6")}
 ${rL(120,58,90,28,6,18,"Flue gas inside")}${rL(311,214,316,190,336,184,"House air","end")}${rL(161,148,184,130,240,130,"Crack")}
 ${RT(336,247,"Air blown in disturbs the flame","end")}`}};
RILL["furnace:blower"]=RILL["oil:blower"]={s:RILL.blower.s.replace("Air out to the coil","Out to the heat exchanger")};
/* in winter the heat goes the other way */
["furnace","oil","ahu"].forEach(k=>{let s=RILL.room.s;[["M30 160 H66","M64 160 H24"],["M160 4 V36","M160 36 V6"],["M330 170 H296","M296 170 H334"]].forEach(([a,b])=>{s=s.replace(rArr(a,"#e0662a"),rArr(b,"#e0662a"))});
 RILL[k+":house"]={s:s.replace("Heat in","Heat out").replace("</text>","</text>").replace(rArr("M64 160 H24","#e0662a"),`<path d="M56 113L160 38 262 113 250 113 160 50 70 113Z" fill="#fff" stroke="#c3ccd1" stroke-width=".6"/>`+rArr("M64 160 H24","#e0662a"))}});

/* ---------- oil furnace ---------- */
RILL["oil:plate"]={s:()=>`${rSh(120,222,108,7)}${plate(16,56,190,138,"OIL FURNACE",[["Nozzle","0.65 GPH, 80° A"],["Pump pressure","140 psi"],["Temperature rise","55 to 85°F"],["Fuel","No. 2 oil"]])}
 ${rCylV(276,150,206,6,"brass",{top:false})}${rHexV(276,196,14,13,"brass")}${rSh(276,222,40,6)}${rGauge(276,112,44,"chrome",54,"psi")}
 ${RT(6,24,"What it should read")}${rL(276,72,250,40,226,28,"Gauge on the pump")}${RT(336,244,"140 on a 0 to 200 gauge","end")}`};
RILL["oil:burner"]={s:()=>`${rSh(140,226,120,8)}${zoom("58 214 214 118",4,38,332,186,HA.burner("cb_",HA.look.oil({mot:1,ign:0,valve:0,band:50,ang:0,spin:0})))}
 ${rL(172,82,204,46,212,36,"Motor")}${rL(84,142,44,206,6,222,"Pump")}${rL(62,112,44,48,6,36,"Fan, with the air band around it")}${rL(270,122,290,160,336,170,"Air tube","end")}${RT(6,246,"One shaft turns the fan and the pump")}`};
RILL["oil:motor"]={s:()=>`${rSh(160,218,130,7)}${rCylH(70,190,126,56,"blue",{rx:16})}${[0,1,2,3,4,5,6].map(i=>`<path d="M84 ${92+i*11}H164" stroke="#0e2338" stroke-width="3" opacity=".55" stroke-linecap="round"/>`).join("")}<ellipse cx="70" cy="126" rx="16" ry="56" fill="url(#r_blueV)"/><ellipse cx="70" cy="126" rx="7" ry="22" fill="#0e2338" opacity=".6"/>
 ${rCylH(190,202,126,70,"iron",{rx:18})}${rBolt(202,66,4)}${rBolt(202,186,4)}${rCylH(204,250,126,8,"chrome",{rx:3})}${rCylH(250,300,126,15,"red",{rx:5})}${rCylH(300,336,126,6,"chrome",{rx:2})}
 ${rBox(104,54,48,20,10,"black",{r:3})}<circle cx="128" cy="64" r="7" fill="url(#r_redV)"/><circle cx="128" cy="64" r="7" fill="url(#rGlass)"/>
 ${rL(128,58,90,28,6,20,"Red button: motor overload")}${rL(226,120,232,70,238,56,"Shaft: fan wheel")}${rL(276,140,290,186,336,198,"Coupling to the pump","end")}${rL(196,190,150,226,6,242,"Bolts to the fan housing")}`};
RILL["oil:ovalve"]={s:()=>`${rSh(170,222,130,7)}${rCylH(0,104,176,7,"cu")}${rCylH(236,340,176,7,"cu")}${rHexH(98,176,18,13,"brass")}${rHexH(224,176,18,13,"brass")}${rBox(116,150,108,52,14,"brass",{r:6})}${rArr("M132 178H204","#4a3205")}
 ${rCylV(170,132,152,13,"chrome",{top:false})}${rBox(128,62,84,74,18,"black",{r:6})}${[0,1,2,3].map(i=>`<path d="M136 ${76+i*14}H204" stroke="#59636a" stroke-width="2"/>`).join("")}${rCylV(170,48,62,7,"chrome")}
 ${rWire("M223 90 C262 84 276 40 336 34","#1d2124")}${rWire("M223 104 C268 100 290 62 336 56","#f2f2ee")}
 ${rL(150,96,90,54,6,44,"120 V coil")}${rL(300,48,290,84,336,96,"From the primary","end")}${rL(40,176,30,214,6,226,"From the pump")}${rL(300,176,306,206,336,222,"To the nozzle","end")}${RT(170,246,"No power: shut","middle")}`};

/* ---------- hydronic air handler ---------- */
RILL["ahu:relief"]={s:()=>`${rSh(170,236,120,6)}${rBox(20,196,190,36,20,"iron",{r:2})}${rCylV(112,168,200,12,"brass",{top:false})}${rHexV(112,160,14,20,"brass")}${rCylV(112,96,162,25,"brass",{ry:7})}${rHexH(134,130,16,15,"brass")}${rCylH(150,214,130,9,"cu")}<path d="M206 130H226A13 13 0 0 1 239 143V160" fill="none" stroke="#5a2a12" stroke-width="19"/><path d="M206 130H226A13 13 0 0 1 239 143V160" fill="none" stroke="#c8803c" stroke-width="16"/><path d="M206 126H228A14 14 0 0 1 243 141V160" fill="none" stroke="#f0bd90" stroke-width="3"/>${rCylV(239,158,232,9,"cu",{top:false})}
 ${rCylV(112,66,98,16,"brass",{ry:5})}<path d="M108 60L176 44" stroke="#2b3236" stroke-width="9" stroke-linecap="round"/><path d="M108 60L176 44" stroke="#dfe4e6" stroke-width="6" stroke-linecap="round"/>${rBolt(110,62,4)}
 <g transform="rotate(5 66 108)"><rect x="40" y="96" width="42" height="28" rx="3" fill="#c0281c" stroke="#6e120a"/><text x="61" y="114" text-anchor="middle" ${sans} font-size="11" font-weight="700" fill="#fff">30 PSI</text></g><path d="M82 104L94 100" stroke="#8a9094" stroke-width="1.400"/>
 ${rL(150,50,196,30,204,24,"Test lever")}${rL(60,212,40,230,6,246,"Boiler")}${rL(248,196,272,186,336,176,"Pipe to the floor","end")}${RT(336,150,"Never cap it","end")}`};
RILL["ahu:strainer"]={s:()=>`${rSh(170,232,130,6)}${rCylH(0,100,92,13,"cu")}${rCylH(240,340,92,13,"cu")}${rHexH(92,92,20,21,"brass")}${rHexH(228,92,20,21,"brass")}
 <g transform="rotate(-42 176 100)">${rCylV(176,92,196,25,"brass",{ry:8,top:false})}<rect x="160" y="96" width="32" height="92" rx="3" fill="#1b2023"/><rect x="163" y="98" width="26" height="86" fill="#b9c2c7"/>${Array.from({length:14},(_,i)=>`<path d="M163 ${101+i*6.200}H189" stroke="#5a656c" stroke-width="1"/>`).join("")}${Array.from({length:5},(_,i)=>`<path d="M${166+i*5} 98V184" stroke="#5a656c" stroke-width="1"/>`).join("")}<path d="M163 168q7 -7 13 -2t13 -3v21h-26z" fill="#2a1f17"/>${rHexV(176,192,18,31,"brass")}${rHexV(176,208,14,13,"brass")}</g>
 <path d="M112 74H228V110H112Z" fill="url(#r_brassH)"/><path d="M112 74H228" stroke="#fff" stroke-opacity=".5"/>${rArr("M130 92H208","#4a3205")}${rArr("M24 60H86","#d0312d")}
 ${rL(196,132,240,146,336,142,"Screen","end")}${rL(212,170,150,196,6,202,"Sludge stops here")}${rL(246,190,250,216,336,224,"Plug: open to clean","end")}${RT(6,40,"Water in")}${rL(170,80,190,40,200,30,"Arrow = flow direction")}`};
RILL["ahu:vent"]={s:()=>`${rSh(150,232,110,6)}${rCylV(120,96,232,17,"cu",{ry:5})}${rCylH(0,104,150,10,"cu")}${rCylH(0,104,200,10,"cu")}${rHexV(120,84,14,13,"brass")}${rCylV(120,46,86,10,"brass",{ry:4})}${rCylH(129,166,66,5,"brass",{end:true})}
 <path d="M108 36H132" stroke="#5e400e" stroke-width="9" stroke-linecap="round"/><path d="M108 36H132" stroke="#e8cd78" stroke-width="6" stroke-linecap="round"/>${rCylV(120,38,48,4,"brass",{top:false})}
 <path d="M168 66Q196 70 206 128" stroke="#5aa0ff" stroke-width="3.500" fill="none" stroke-dasharray="9 5 3 6" stroke-linecap="round"/>${[[180,62,4],[192,74,5],[201,92,4],[186,82,3]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#8fb7dd" stroke-width="1.200"/>`).join("")}
 <path d="M182 132H232L226 184H188Z" fill="#e9eef0" stroke="#7d868c" stroke-width="1.400"/><path d="M185 156H229L226 182H188Z" fill="#5aa0ff" opacity=".6"/><ellipse cx="207" cy="132" rx="25" ry="5" fill="#d3dade" stroke="#7d868c"/>
 ${rL(120,36,150,16,158,14,"Turn it with a key or a screwdriver")}${rL(192,84,240,84,250,78,"Air spits out first")}${rL(214,168,250,176,258,172,"Then solid water")}${rL(32,150,24,120,6,112,"Coil tubes")}${RT(170,248,"Pump off while you bleed","middle")}`};
RILL["ahu:trid"]={s:()=>`${rSh(170,232,70,6)}${rCylV(170,176,226,8,"brass",{top:false})}${rHexV(170,206,14,14,"brass")}${rGauge(170,106,72,"brass",-81,"")}
 <circle cx="170" cy="106" r="72" fill="#fbfaf4"/>${Array.from({length:21},(_,i)=>{const a=(-135+i*13.5)*Math.PI/180;return `<path d="M${(170+58*Math.sin(a)).toFixed(1)} ${(106-58*Math.cos(a)).toFixed(1)}L${(170+(i%5?64:67)*Math.sin(a)).toFixed(1)} ${(106-(i%5?64:67)*Math.cos(a)).toFixed(1)}" stroke="#333" stroke-width="${i%5?.7:1.500}"/>`}).join("")}
 ${[["0",-135],["15",-67.5],["30",0],["45",67.5],["60",135]].map(([t,a])=>{const r=a*Math.PI/180;return `<text x="${(170+47*Math.sin(r)).toFixed(1)}" y="${(110-47*Math.cos(r)).toFixed(1)}" text-anchor="middle" ${sans} font-size="10" font-weight="700" fill="#1d2124">${t}</text>`}).join("")}
 <text x="170" y="148" text-anchor="middle" ${sans} font-size="10" font-weight="700" fill="#1d2124">PSI</text><text x="170" y="161" text-anchor="middle" ${sans} font-size="10" font-weight="700" fill="#b3271c">°F</text>
 <path d="M170 106L${(170+46*Math.sin(.75)).toFixed(1)} ${(106-46*Math.cos(.75)).toFixed(1)}" stroke="#c0281c" stroke-width="3.200" stroke-linecap="round"/><path d="M170 106L${(170+56*Math.sin(-81*Math.PI/180)).toFixed(1)} ${(106-56*Math.cos(-81*Math.PI/180)).toFixed(1)}" stroke="#1d2124" stroke-width="3.200" stroke-linecap="round"/><circle cx="170" cy="106" r="5" fill="#333"/><circle cx="170" cy="106" r="72" fill="url(#rGlass)"/>
 ${rL(122,98,80,46,6,36,"Black: 12 psi cold")}${rL(196,76,262,40,336,30,"Red: water °F","end")}${RT(170,248,"A few psi higher when it is hot","middle")}`};
})();
