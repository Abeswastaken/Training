/* ---------- boiler trainer (hot water "hyd", steam "steam") ---------- */
const rPtrol=(reset)=>`${rSh(170,232,110,6)}${rBox(100,30,140,120,16,"cab",{r:6})}<rect x="112" y="44" width="116" height="86" rx="4" fill="#f4f2ea"/>
 ${[0,1,2,3,4,5,6,7,8,9].map(k=>`<line x1="${124+k*10}" y1="60" x2="${124+k*10}" y2="${k%5?66:70}" stroke="#333"/>`).join("")}<text x="170" y="80" text-anchor="middle" font-family="IBM Plex Sans,sans-serif" font-size="8" font-weight="700" fill="#333">${reset?"CUT-OUT 5–10 PSI":"MAIN 0.5–9 PSI"}</text><path d="M146 54 v20" stroke="#c0281c" stroke-width="2.5"/>
 ${reset?`<circle cx="170" cy="108" r="11" fill="url(#r_redV)"/><circle cx="170" cy="108" r="11" fill="url(#rGlass)"/>`:`${rDial(170,108,14,90)}<text x="170" y="128" text-anchor="middle" font-family="IBM Plex Sans,sans-serif" font-size="6.5" font-weight="700" fill="#333">DIFF</text>`}
 <rect x="112" y="44" width="116" height="86" rx="4" fill="url(#rGlass)"/>${rCylV(170,150,166,6,"brass",{top:false})}
 <path d="M170 166 V184 a16 16 0 1 0 0.1 0 M170 216 V240" fill="none" stroke="url(#r_brassH)" stroke-width="7"/><path d="M170 166 V184 a16 16 0 1 0 0.1 0 M170 216 V240" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="7" stroke-dasharray="0 0"/>`;
Object.assign(RILL,{
"hyd:boiler":{s:(()=>`${rSh(170,236,140,6)}${rBox(60,40,200,190,24,"blue",{r:2})}${rClip("hb","M80 60 H240 V214 H80 Z",`<rect x="80" y="60" width="160" height="154" fill="#22262a"/>${[0,1,2,3,4].map(k=>`<rect x="${88+k*30}" y="64" width="24" height="96" rx="5" fill="url(#r_ironH)"/><rect x="${92+k*30}" y="70" width="16" height="84" rx="4" fill="#5d9fd6" opacity=".85"/>`).join("")}${[0,1,2,3,4].map(k=>rFlameC(100+k*30,206,30,9)).join("")}`)}
 <rect x="80" y="60" width="160" height="154" fill="none" stroke="#111" stroke-width="2"/>${rCylV(110,10,40,10,"iron",{top:false})}${rCylH(260,320,200,8,"iron",{end:true})}
 ${rL(104,20,60,16,6,13,"Supply:")}${RT(6,28,"160–180°F")}${rL(300,200,300,230,336,240,"Return","end")}${rL(88,96,0,0,6,100,"Cast iron")}${RT(6,115,"sections,")}${RT(6,130,"full of")}${RT(6,145,"water")}${rL(90,206,200,236,6,212,"Burners")}`)()},
"hyd:mrhl":{s:(()=>`${rSh(170,226,110,6)}${rBox(100,50,140,110,16,"cab",{r:6})}${rDial(150,104,30,240,"#c0281c")}<circle cx="212" cy="80" r="12" fill="url(#r_redV)"/><circle cx="212" cy="80" r="12" fill="url(#rGlass)"/>${rCylH(30,100,150,9,"brass")}${rCylH(10,30,150,6,"cu",{end:true})}
 <text x="150" y="150" text-anchor="middle" font-family="IBM Plex Sans,sans-serif" font-size="8" font-weight="700" fill="#333">HIGH LIMIT</text>
 ${rL(212,80,280,40,336,36,"Manual reset button","end")}${rL(150,104,90,40,6,30,"Set above the aquastat")}${rL(40,150,40,200,6,212,"Own sensor in the boiler water")}${RT(336,240,"Tripped: find out why before reset","end")}`)()},
"hyd:lwco":{s:(()=>`${rSh(170,226,110,6)}${rCylH(20,320,190,22,"iron")}${rHexV(170,150,18,22,"brass")}${rCylV(170,168,206,5,"chrome",{top:false})}<rect x="166" y="200" width="8" height="10" fill="#e8ecee"/>${rBox(120,60,100,90,14,"black",{r:6})}<circle cx="146" cy="84" r="5" fill="#2fbf5a"/><circle cx="146" cy="84" r="5" fill="url(#rGlass)"/><circle cx="194" cy="84" r="5" fill="#d0312d"/><rect x="150" y="108" width="40" height="14" rx="3" fill="url(#r_paintV)"/>
 ${rL(170,206,250,226,336,240,"Probe in the boiler water","end")}${rL(146,84,80,50,6,46,"Power light")}${rL(194,84,260,50,336,46,"Low water light","end")}${rL(170,115,90,130,6,130,"Test button")}`)()},
"hyd:relief":{s:(()=>`${rSh(170,232,100,6)}${rCylV(170,140,180,16,"brass",{top:false})}${rHexV(170,176,16,22,"brass")}${rCylV(170,40,140,30,"brass",{ry:10})}<path d="M200 70 L250 46" stroke="url(#r_brassH)" stroke-width="6" stroke-linecap="round"/>
 ${rCylH(200,240,122,14,"brass")}${rCylV(252,122,236,12,"cu",{top:false})}<path d="M240 108 a12 12 0 0 1 12 14 H240 Z" fill="url(#r_cuV)"/>${rCylV(170,192,236,10,"iron",{top:false})}
 ${rL(170,80,100,30,6,26,"Spring set to 30 psi")}${rL(246,48,290,30,336,26,"Test lever","end")}${rL(262,170,0,0,336,150,"Discharge","end")}${RT(336,165,"pipe to 6 in.","end")}${RT(336,180,"off the floor","end")}${rL(170,214,110,226,6,240,"From the boiler")}`)()},
"hyd:airsep":{s:(()=>`${rSh(170,232,140,6)}${rCylH(0,110,170,12,"cu")}${rCylH(230,340,170,12,"cu")}${rCylV(170,110,226,60,"iron",{ry:16})}${rCylV(170,60,110,8,"brass",{top:false})}${rCylV(170,30,64,20,"brass",{ry:6})}${rCylV(170,20,32,4,"chrome")}
 ${[0,1,2].map(k=>`<circle cx="${150+k*16}" cy="${160-k*16}" r="${3+k}" fill="#cfe6f7" stroke="#6aa6d6"/>`).join("")}${rArr("M20 200 H90","#d0312d")}${rArr("M250 200 H320","#d0312d")}
 ${rL(170,46,240,30,336,26,"Automatic vent","end")}${RT(6,106,"Slows the water so")}${rL(128,166,0,0,6,121,"bubbles rise out")}${RT(6,244,"On the hot supply,")}${RT(336,244,"ahead of the pump","end")}`)()},
"hyd:backflow":{s:(()=>`${rSh(170,226,140,6)}${rCylH(0,340,170,12,"cu")}<rect x="100" y="146" width="140" height="48" rx="14" fill="url(#r_brassH)"/>${rHexH(86,170,14,18,"brass")}${rHexH(240,170,14,18,"brass")}${[140,200].map(x=>`${rCylV(x,124,146,7,"brass")}`).join("")}${rCylV(170,194,214,6,"brass",{top:false})}
 ${rArr("M20 210 H320","#3d7de0")}
 ${rL(140,130,90,80,6,76,"Two checks inside (ASSE 1012)")}${rL(200,130,260,80,336,76,"Test ports","end")}${RT(336,240,"Glycol or commercial: RPZ (ASSE 1013)","end")}${RT(6,240,"City water")}`)()},
"hyd:baseboard":{s:(()=>`${rSh(170,214,160,6)}${rBox(10,90,310,110,10,"white",{r:2})}<rect x="20" y="104" width="290" height="20" fill="#eef0ef"/>${Array.from({length:14},(_,k)=>`<line x1="${24+k*20}" y1="104" x2="${24+k*20}" y2="122" stroke="#aab" stroke-width="2"/>`).join("")}
 ${rClip("bb","M20 130 H310 V196 H20 Z",`<rect x="20" y="130" width="290" height="66" fill="#3a3f44"/>${rFins(30,136,270,54,3)}${rCylH(20,310,163,8,"cu")}`)}
 ${rArr("M60 90 V30","#e0662a")}${rArr("M160 90 V30","#e0662a")}${rArr("M260 90 V30","#e0662a")}
 ${rL(160,163,200,226,336,240,"Copper tube with aluminum fins","end")}${rL(118,112,60,60,6,30,"Warm air out the top")}${RT(6,240,"Cool room air in below")}`)()},
"steam:boiler":{s:(()=>`${rSh(170,236,140,6)}${rBox(60,30,200,200,24,"red",{r:2})}${rClip("sb","M80 50 H240 V214 H80 Z",`<rect x="80" y="50" width="160" height="164" fill="#22262a"/><rect x="86" y="54" width="148" height="112" rx="10" fill="url(#r_ironH)"/><rect x="92" y="60" width="136" height="100" rx="8" fill="#e8ecee"/><rect x="92" y="104" width="136" height="56" fill="#5d9fd6"/>${[0,1,2,3,4,5].map(k=>`<circle cx="${102+k*22}" cy="${130-k%2*10}" r="${2+k%3}" fill="#cfe6f7"/>`).join("")}${[0,1,2,3,4].map(k=>rFlameC(100+k*30,206,30,9)).join("")}`)}
 <path d="M80 104 H240" stroke="#2a3135" stroke-dasharray="4 3"/>${rCylV(160,4,34,10,"iron",{top:false})}
 ${rL(160,80,110,20,6,16,"Steam space")}${rL(240,104,290,96,336,92,"Normal water line","end")}${rL(150,140,100,240,6,240,"Water: about half full")}${RT(336,240,"15 psi max","end")}`)()},
"steam:glass":{s:(()=>`${rSh(170,236,70,6)}${rCylH(60,150,40,9,"brass")}${rCylH(60,150,210,9,"brass")}${rBox(140,26,30,28,8,"brass",{r:4})}${rBox(140,196,30,28,8,"brass",{r:4})}${rCylV(155,54,196,9,"white",{top:false})}<rect x="146" y="54" width="18" height="142" fill="#e8f1f8" opacity=".9"/><rect x="146" y="128" width="18" height="68" fill="#5d9fd6"/><rect x="146" y="54" width="18" height="142" fill="url(#rGlass)"/>
 ${rCylH(170,230,40,4,"red")}${rCylH(170,230,210,4,"red")}
 ${rL(155,128,230,128,336,124,"Water level","end")}${rL(100,40,60,20,6,16,"To the steam space")}${rL(100,210,60,236,6,240,"To the water space")}${RT(336,150,"Normal: the maker's mark","end")}${rL(225,210,280,226,336,240,"Blowdown valve","end")}`)()},
"steam:trycocks":{s:(()=>`${rSh(130,236,100,6)}${rBox(30,20,80,214,14,"red",{r:2})}${[70,128,186].map((y,i)=>`${rCylH(110,170,y,6,"brass")}${rHexH(150,y,12,10,"brass")}<path d="M170 ${y-6} L186 ${y+10}" stroke="url(#r_brassH)" stroke-width="5"/><path d="M162 ${y+8} q4 ${i==0?-14:10} ${i==0?16:6} ${i==0?-24:20}" stroke="${i==0?"#c9ced1":"#5d9fd6"}" stroke-width="${i==0?6:3}" fill="none" opacity=".8"/>`).join("")}
 <path d="M30 128 H110" stroke="#5d9fd6" stroke-dasharray="4 3"/>
 ${rL(190,80,250,60,336,56,"Top: steam (water is below it)","end")}${rL(190,138,250,140,336,140,"Middle: water","end")}${rL(190,196,250,220,336,226,"Bottom: always water","end")}`)()},
"steam:gauge":{s:(()=>`${rSh(170,236,70,6)}${rGauge(170,70,52,"chrome",-80,"PSI 0–30")}<path d="M170 128 V140 a18 18 0 1 0 0.1 0 M170 176 V236" fill="none" stroke="url(#r_brassH)" stroke-width="7"/>${rCylV(170,122,130,7,"brass",{top:false})}<path d="M154 154 a18 18 0 0 0 32 0" stroke="#5d9fd6" stroke-width="4" fill="none"/>
 ${rL(152,70,80,40,6,36,"Reads up to 30 psi")}${rL(188,158,260,170,336,166,"Pigtail holds water","end")}${RT(336,182,"so steam never hits","end")}${RT(336,196,"the Bourdon tube","end")}${rL(170,220,100,236,6,240,"From the steam space")}`)()},
"steam:ptrol":{s:(()=>`${rPtrol(false)}${rL(146,58,80,26,6,20,"Main scale = cut-in")}${rL(162,114,90,184,6,196,"Differential adds on")}${RT(6,210,"0.5 + 1 = off")}${RT(6,224,"at 1.5 psi")}${rL(186,200,260,220,336,236,"Pigtail: mount it level","end")}`)()},
"steam:hl":{s:(()=>`${rPtrol(true)}${rL(170,108,260,80,336,76,"Manual reset","end")}${rL(146,58,80,26,6,20,"Set 5–10 psi")}${RT(336,176,"2+ psi above the","end")}${RT(336,190,"operating control","end")}${RT(6,236,"Below the 15 psi safety valve")}`)()},
"steam:lwco":{s:(()=>`${rSh(150,236,100,6)}${rBox(80,80,120,130,16,"iron",{r:16})}${rBox(110,30,90,50,12,"paint",{r:4})}${rClip("lw","M92 96 H188 V196 H92 Z",`<rect x="92" y="96" width="96" height="100" fill="#e8ecee"/><rect x="92" y="140" width="96" height="56" fill="#5d9fd6"/><path d="M140 70 V140" stroke="#888" stroke-width="3"/><ellipse cx="140" cy="146" rx="24" ry="14" fill="url(#r_chromeV)"/>`)}
 ${rCylH(20,80,100,8,"iron")}${rCylH(20,80,200,8,"iron")}${rCockV(160,214)}
 ${rL(140,146,250,140,336,136,"Float drops: burner off","end")}${rL(150,50,250,30,336,26,"Switches (burner + feeder)","end")}${rL(40,100,30,60,6,56,"To the steam space")}${rL(40,200,30,236,6,240,"To the water")}${rL(168,236,250,236,336,240,"Blow down weekly","end")}`)()},
"steam:feeder":{s:(()=>`${rSh(170,226,140,6)}${rCylH(0,120,170,8,"cu")}${rBox(120,120,110,80,14,"brass",{r:8})}${rBox(140,60,70,60,10,"paint",{r:4})}${rCylH(230,340,170,8,"iron")}${rWire("M175 60 C175 30 120 20 60 20","#2a2f33")}<path d="M150 200 L150 214" stroke="#666" stroke-width="3"/>
 <rect x="160" y="74" width="30" height="20" rx="2" fill="#2f383f"/><text x="175" y="88" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="9" fill="#9fe6a8">02</text>
 ${rL(190,76,250,50,336,46,"Feed counter","end")}${rL(70,20,40,40,6,46,"Run by the LWCO")}${rL(60,170,40,210,6,222,"City water in")}${rL(290,170,300,210,336,222,"To the boiler","end")}${RT(6,240,"Tight system: hardly runs")}`)()},
"steam:sv":{s:(()=>`${rSh(170,232,100,6)}${rCylV(170,160,200,18,"brass",{top:false})}${rHexV(170,194,16,24,"brass")}${rCylV(170,50,160,32,"brass",{ry:10})}<path d="M170 46 V28 L222 20" stroke="#b8892c" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="170" cy="28" r="4" fill="url(#r_brassV)"/>
 ${rCylH(202,250,130,15,"brass")}<path d="M250 116 v28 h50" fill="none" stroke="url(#r_ironH)" stroke-width="20"/>${rCylV(170,210,236,12,"iron",{top:false})}
 ${rL(170,100,100,40,6,36,"Pops at 15 psi")}${rL(210,22,240,30,336,36,"Try lever","end")}${rL(280,140,300,200,336,214,"Full-size discharge","end")}${RT(6,240,"ASME V stamp: steam")}`)()},
"steam:hartford":{s:(()=>`${rSh(130,236,120,6)}${rBox(20,40,120,190,14,"red",{r:2})}<path d="M28 120 H132" stroke="#5d9fd6" stroke-dasharray="4 3"/>
 <path d="M200 20 V214 H140" fill="none" stroke="url(#r_ironH)" stroke-width="16"/><path d="M200 136 H260 V236" fill="none" stroke="url(#r_ironH)" stroke-width="14"/><circle cx="200" cy="136" r="10" fill="url(#r_ironV)"/>${rCylH(260,340,236,7,"iron")}
 ${rL(200,40,250,30,336,26,"Equalizer from the header","end")}${rL(206,136,260,110,336,100,"Close nipple: 2 in. below","end")}${RT(336,114,"the lowest water line","end")}${rL(300,236,300,220,336,212,"Wet return","end")}${rL(150,214,140,240,6,240,"Into the boiler bottom")}${RT(80,112,"Water line","middle")}`)()},
"steam:ret":{s:(()=>`${rSh(170,232,160,6)}<path d="M0 214 H340" stroke="#8a7562" stroke-width="2"/><rect x="0" y="214" width="340" height="30" fill="#e2d6c4" opacity=".6"/>
 ${rClip("rt","M0 150 H340 V178 H0 Z",`${rCylH(0,340,164,13,"iron")}<rect x="0" y="154" width="340" height="20" fill="#5d9fd6" opacity=".75"/>`)}<path d="M0 124 H340" stroke="#5d9fd6" stroke-dasharray="4 3"/>
 ${rArr("M320 190 H40","#3d7de0")}
 ${rL(200,164,250,100,336,96,"Always full of water","end")}${RT(6,118,"Boiler water line")}${RT(6,240,"Below the water line, often at the floor")}`)()},
"steam:mainvent":{s:(()=>`${rSh(170,232,120,6)}${rCylH(0,250,200,14,"iron")}${rCylV(250,168,214,14,"iron",{top:false})}${rCylV(250,150,170,8,"iron",{top:false})}${rCylV(250,60,150,34,"chrome",{ry:10})}<path d="M216 80 H284" stroke="#000" stroke-opacity=".2"/>${rCylV(250,46,62,6,"chrome")}
 ${rArr("M260 40 Q290 20 320 20","#9aa3a9")}${rArr("M20 230 H220","#e0662a")}
 ${rL(250,100,160,60,6,56,"Float closes on steam")}${rL(262,40,200,24,6,20,"Air out fast")}${RT(6,180,"End of the steam main")}`)()},
"steam:rad":{s:(()=>`${rSh(160,232,150,6)}${Array.from({length:8},(_,k)=>`<rect x="${40+k*30}" y="50" width="26" height="170" rx="12" fill="url(#r_paintH)"/>`).join("")}<rect x="40" y="70" width="236" height="10" fill="url(#r_paintV)"/><rect x="40" y="196" width="236" height="10" fill="url(#r_paintV)"/>
 ${rCylH(0,40,214,8,"iron")}${rCockV(14,186)}${rCylV(300,110,124,4,"brass",{top:false})}${rCylV(300,70,110,12,"chrome",{ry:4})}${rCylH(276,300,124,4,"brass")}
 ${rL(300,86,320,40,336,36,"Air vent: closes on steam","end")}${rL(14,200,30,236,6,240,"Valve: fully open or shut")}${rL(150,140,150,20,6,16,"Steam condenses inside")}${RT(336,240,"Pitch it back to the pipe","end")}`)()}
});
RILL["hyd:aquastat"]=RILL["ahu:aquastat"];RILL["hyd:gauge"]=RILL["ahu:trid"];RILL["hyd:tank"]=RILL["ahu:expt"];RILL["hyd:pump"]=RILL["ahu:circ"];RILL["hyd:fill"]=RILL["ahu:fill"];
RILL["boiler:burner"]={s:(()=>`${rSh(170,232,150,6)}${rBox(30,40,120,110,14,"black",{r:6})}<rect x="44" y="54" width="92" height="26" rx="3" fill="#2f383f"/><text x="90" y="72" text-anchor="middle" font-family="IBM Plex Sans,sans-serif" font-size="9" font-weight="700" fill="#dfe5e8">FLAME SAFEGUARD</text><circle cx="60" cy="110" r="5" fill="#2fbf5a"/><circle cx="84" cy="110" r="5" fill="#e8c33a"/><circle cx="118" cy="114" r="10" fill="url(#r_redV)"/><circle cx="118" cy="114" r="10" fill="url(#rGlass)"/>
 ${rCylH(150,320,200,7,"al")}${[0,1,2,3].map(k=>rFlameC(190+k*36,194,26,10)).join("")}${rCylH(170,300,166,2.5,"chrome")}<path d="M300 166 L310 180" stroke="#c9ced1" stroke-width="3"/>${rBox(160,160,20,12,4,"white",{r:2})}
 ${rWire("M100 150 C110 190 140 170 170 166","#c0281c")}${rWire("M70 150 C80 210 120 230 160 214","#e8c33a")}
 ${rL(60,110,40,180,6,190,"Status lights")}${rL(118,114,200,90,336,86,"Lockout reset","end")}${rL(306,176,320,130,336,124,"Flame rod: 1.5 µA min.","end")}${rL(230,206,250,236,336,240,"Burners","end")}${RT(6,240,"Purge, trial, prove flame, run")}`)()};
for(const s of ["hyd","steam"]){RILL[s+":burner"]=RILL["boiler:burner"];RILL[s+":gas"]=RILL["furnace:gv"];RILL[s+":tstat"]=RILL.tstat;RILL[s+":room"]=RILL.room}
RILL["steam:lwco2"]={s:(()=>`${rSh(170,226,110,6)}${rCylH(20,320,190,22,"red")}${rHexV(170,150,18,22,"brass")}${rCylV(170,168,206,5,"chrome",{top:false})}<rect x="166" y="200" width="8" height="10" fill="#e8ecee"/>${rBox(120,60,100,90,14,"black",{r:6})}<circle cx="146" cy="84" r="5" fill="#2fbf5a"/><circle cx="146" cy="84" r="5" fill="url(#rGlass)"/><circle cx="194" cy="84" r="5" fill="#d0312d"/><circle cx="170" cy="118" r="10" fill="url(#r_redV)"/><circle cx="170" cy="118" r="10" fill="url(#rGlass)"/>
 ${rL(170,206,250,226,336,240,"Probe below the primary cutoff","end")}${rL(146,84,80,50,6,46,"Power light")}${rL(194,84,260,50,336,46,"Low water light","end")}${rL(170,118,90,140,6,140,"Manual reset")}`)()};
/* two-pipe steam and blowdown parts (cutaways: blue condensate, red steam, grey air, per the trap tool) */
const bzW="#5d9fd6",bzS="#e0453a",bzA="#9aa3a9";
const bzDots=(x1,x2,y,c=bzA)=>{let s="";for(let x=x1;x<=x2;x+=9)s+=`<circle cx="${x}" cy="${y}" r="1.8" fill="${c}"/>`;return s};
const bzBellows=(cx,y1,y2,w)=>{let d=`M${cx-w/2} ${y1}`;const n=6,h=(y2-y1)/n;for(let i=0;i<n;i++)d+=` L${cx-w/2-3} ${y1+h*(i+.5)} L${cx-w/2} ${y1+h*(i+1)}`;d+=` H${cx+w/2}`;for(let i=n-1;i>=0;i--)d+=` L${cx+w/2+3} ${y1+h*(i+.5)} L${cx+w/2} ${y1+h*i}`;return `<path d="${d} Z" fill="url(#r_chromeH)" stroke="#4f5559" stroke-width=".7"/>`};
RILL["steam:bblow"]={s:(()=>{const win="M28 156 H128 V208 H28 Z";
 return `${rSh(170,238,165,6)}${rBox(10,62,140,158,16,"red",{r:2})}<text x="100" y="90" text-anchor="middle" font-family="IBM Plex Sans,sans-serif" font-size="8" font-weight="700" fill="#fbe9e6">STEAM BOILER</text>
 ${rCut(win)}${rClip("bzbb",win,`<rect x="28" y="156" width="100" height="52" fill="${bzW}" opacity=".85"/><path d="M28 194 Q50 188 74 193 T128 191 V208 H28 Z" fill="#6b5236"/>${[40,58,77,96,114].map((x,i)=>`<circle cx="${x}" cy="${172+(i%2)*9}" r="1.6" fill="#6b5236"/>`).join("")}`)}
 ${rCylH(150,340,198,9,"iron")}${rCylH(218,242,198,11.5,"iron")}${rCylV(230,198,208,9,"iron",{top:false})}
 ${rHexV(230,206,6,11,"brass")}${rCylV(230,211,227,12,"brass",{top:false})}${rHexV(230,226,6,11,"brass")}<circle cx="230" cy="219" r="3" fill="url(#r_chromeV)"/>
 <rect x="166" y="215.5" width="62" height="7" rx="3" fill="url(#r_yelV)" stroke="#5a3e00" stroke-width=".6"/>
 ${rCylV(230,231,242,7,"iron",{top:false})}<path d="M212 243 H250" stroke="#8a7562" stroke-width="2"/>
 ${rArr("M332 198 H276","#4a90d9")}
 ${rL(60,198,60,40,6,36,"Sludge settles at the bottom")}${RT(336,184,"Wet return","end")}
 ${RT(336,86,"Blowdown valve, teed into","end")}${rL(242,212,250,110,336,100,"the bottom return tapping","end")}${rL(168,220,150,232,6,248,"Lever across the pipe = shut")}
 ${RT(336,22,"Short blowdown, never left open,","end")}${RT(336,36,"with the water in sight in the glass","end")}${rL(236,238,262,232,336,248,"To a floor drain","end")}`})()};
RILL["steam:trap"]={s:(()=>{const win="M174 128 H206 V198 H174 Z";
 return `${rSh(150,240,150,6)}${Array.from({length:4},(_,k)=>`<rect x="${10+k*28}" y="40" width="24" height="160" rx="11" fill="url(#r_paintH)"/>`).join("")}<rect x="10" y="58" width="108" height="9" fill="url(#r_paintV)"/><rect x="10" y="178" width="108" height="9" fill="url(#r_paintV)"/>
 ${rCylH(118,150,183,6,"brass")}${rHexH(146,183,14,10,"brass")}${rCylH(160,168,183,7,"brass")}
 ${rCylV(190,118,204,22,"brass",{top:false})}${rHexV(190,98,22,24,"brass")}<ellipse cx="190" cy="98" rx="12" ry="4" fill="url(#r_brassT)"/>
 ${rCut(win)}${rClip("bztr",win,`<rect x="174" y="128" width="32" height="70" fill="#d9dde0" opacity=".25"/>${bzBellows(190,130,170,20)}<rect x="187" y="170" width="6" height="8" fill="url(#r_chromeH)"/><path d="M185 178 L195 178 L190 186 Z" fill="url(#r_chromeV)"/><rect x="174" y="187" width="13" height="5" fill="#3b4045"/><rect x="193" y="187" width="13" height="5" fill="#3b4045"/><rect x="174" y="192" width="32" height="6" fill="${bzW}" opacity=".9"/>${bzDots(178,204,184)}`)}
 ${rCylV(190,204,220,8,"brass",{top:false})}${rCylH(120,340,224,9,"iron")}${rCylV(190,216,224,9,"iron",{top:false})}
 ${rArr("M122 183 H142","#4a90d9")}${rArr("M210 224 H330","#4a90d9")}
 ${rL(60,120,60,24,6,20,"Radiator: steam condenses")}${rL(152,183,140,214,6,214,"Union to the radiator outlet")}
 ${RT(208,30,"Cap: unscrew to")}${rL(204,102,250,56,208,45,"change the element")}
 ${RT(336,92,"Bellows: open when","end")}${rL(204,150,262,100,336,107,"cool, shut on steam","end")}${rL(204,189,270,170,336,166,"Valve and seat","end")}
 ${RT(336,210,"Dry return","end")}${RT(336,249,"Air and water out, steam held in","end")}`})()};
RILL["steam:ft"]={s:(()=>{const win="M124 104 H246 V190 H124 Z";
 return `${rSh(190,232,130,6)}${rCylH(0,140,30,10,"iron")}${rCylV(140,30,92,10,"iron",{top:false})}<circle cx="140" cy="30" r="10" fill="url(#r_ironV)"/>
 ${rBox(110,90,150,112,18,"paint",{r:6})}${[[118,98],[252,98],[118,194],[252,194],[185,98],[185,194]].map(([x,y])=>rBolt(x,y,2.6)).join("")}
 ${rCut(win)}${rClip("bzft",win,`<rect x="124" y="104" width="122" height="86" fill="#d9dde0" opacity=".2"/><rect x="124" y="158" width="122" height="32" fill="${bzW}" opacity=".9"/><path d="M124 158 H246" stroke="#fff" stroke-opacity=".6"/>${bzDots(132,200,124)}
  <path d="M166 158 L230 176" stroke="#c9ced1" stroke-width="3"/><circle cx="230" cy="176" r="3" fill="#3b4045"/><circle cx="160" cy="156" r="17" fill="url(#r_chromeV)" stroke="#4f5559" stroke-width=".7"/><circle cx="154" cy="150" r="5" fill="#fff" opacity=".55"/>
  <rect x="234" y="178" width="12" height="12" fill="#3b4045"/><path d="M228 182 L236 184 L228 186 Z" fill="url(#r_chromeV)"/>
  ${bzBellows(226,108,124,12)}<rect x="232" y="104" width="14" height="6" fill="#3b4045"/>`)}
 ${rCylH(260,340,184,8,"iron")}${rCylH(260,268,184,9.5,"iron")}
 ${rArr("M30 30 H110",bzS)}${rArr("M276 184 H332","#4a90d9")}
 ${rL(60,30,60,54,6,58,"End of the steam main")}${rL(140,70,100,92,6,100,"Drip: condensate")}${RT(6,114,"and air in")}
 ${rL(160,156,96,150,6,150,"Ball float")}${RT(6,164,"lifts the valve")}${RT(6,178,"as water rises")}
 ${RT(336,40,"Thermostatic air vent:","end")}${rL(226,116,250,64,336,54,"open cool, shut on steam","end")}
 ${rL(238,186,250,206,336,226,"Valve under water: the water","end")}${RT(336,240,"seal keeps steam in","end")}
 ${RT(336,168,"To return","end")}${rL(118,194,90,214,6,222,"Bolted cover")}${RT(6,236,"(open to service)")}`})()};
RILL["steam:rvent"]={s:(()=>{const win="M243 160 H257 V216 H243 Z",wd="M50 102 H220 V118 H50 Z";
 return `${rSh(170,240,160,6)}<path d="M0 176 H340" stroke="${bzW}" stroke-width="1.5" stroke-dasharray="6 4"/>
 ${rCylH(0,250,110,9,"iron")}${rCylH(238,262,110,11.5,"iron")}${rCylV(250,110,222,9,"iron",{top:false})}${rCylH(20,250,222,9,"iron")}<circle cx="250" cy="222" r="9" fill="url(#r_ironV)"/>
 ${rCut(wd)}${rClip("bzrd",wd,`<rect x="50" y="102" width="170" height="16" fill="#d9dde0" opacity=".2"/><rect x="50" y="113" width="170" height="5" fill="${bzW}" opacity=".9"/>${bzDots(56,214,107)}`)}
 ${rCut(win)}${rClip("bzrw",win,`<rect x="243" y="160" width="14" height="56" fill="#d9dde0" opacity=".2"/><rect x="243" y="176" width="14" height="40" fill="${bzW}" opacity=".9"/>`)}
 ${rCylV(250,84,100,5,"iron",{top:false})}${rHexV(250,78,7,8,"brass")}${rCylV(250,36,78,20,"chrome",{ry:6})}${rCylV(250,26,36,5,"chrome")}
 ${rArr("M262 26 Q286 12 312 12",bzA)}${rArr("M30 110 H46","#4a90d9")}${rArr("M240 222 H36","#4a90d9")}
 ${RT(6,24,"Return vent: all the air")}${rL(230,56,200,44,6,38,"pushed through the traps leaves here")}
 ${rL(130,112,130,80,6,76,"Dry return: air and condensate")}
 ${rL(257,196,268,196,272,196,"Drops below")}${RT(272,210,"the water")}${RT(272,224,"line")}
 ${RT(6,170,"Boiler water line")}${rL(120,222,120,206,6,204,"Wet return (full of water)")}
 ${RT(336,248,"Spitting steam: a trap upstream failed open","end")}`})()};
/* the pilot control of both boilers: one box, one rod that sparks and then senses the flame */
const BLcard=()=>`${rSh(170,236,150,6)}${rBox(16,34,118,70,16,"black",{r:5})}<rect x="26" y="44" width="98" height="26" rx="2" fill="#e9ecee"/><text x="75" y="55" text-anchor="middle" font-family="IBM Plex Sans,sans-serif" font-size="7.500" font-weight="700" fill="#2a3135">INTERMITTENT PILOT</text><text x="75" y="65" text-anchor="middle" font-family="IBM Plex Sans,sans-serif" font-size="6.500" font-weight="600" fill="#59636a">retries after 5 min</text>
 ${[0,1,2,3,4,5,6].map(i=>`<rect x="${27+i*14}" y="80" width="10" height="14" rx="1.500" fill="#3f4950" stroke="#111"/><circle cx="${32+i*14}" cy="87" r="3.400" fill="url(#r_brassV)"/>`).join("")}
 ${rWire("M116 94 C118 150 150 150 176 146","#d8752c")}${rWire("M32 94 C30 190 110 214 156 214","#2d8a4e")}
 ${rCylH(150,330,222,9,"iron",{end:true})}${[0,1,2,3,4,5].map(i=>`<rect x="${176+i*24}" y="211" width="12" height="3" fill="#111"/>`).join("")}
 <path d="M196 210V172H240" fill="none" stroke="url(#r_chromeV)" stroke-width="9"/><path d="M196 172H240" stroke="#c9ced1" stroke-width="9"/><path d="M232 160H262V170H244V184H232Z" fill="#aeb6bb" stroke="#39434a"/>
 <path d="M244 178C262 150 300 150 326 166C300 176 270 186 244 178Z" fill="#3c86f0" opacity=".85"/><path d="M246 176C262 160 284 160 300 167C284 173 262 180 246 176Z" fill="#dff0ff"/>
 <rect x="172" y="139" width="40" height="13" rx="4" fill="#f4f1ea" stroke="#8b8577"/><path d="M212 145.500H262L276 160" fill="none" stroke="#6d777d" stroke-width="3.600"/><path d="M212 145.500H262L276 160" fill="none" stroke="#dfe4e7" stroke-width="1.400"/>
 ${rL(75,40,90,18,6,16,"Control: spark, timing, proof")}${RT(336,92,"One rod: sparks, then senses","end")}${rL(262,146,262,116,336,106,"at least 1.0 \u00b5A in the flame","end")}${rL(300,166,312,140,336,136,"Pilot flame","end")}${rL(200,196,150,184,6,176,"Pilot gas")}${rL(310,222,310,238,336,246,"Main burner","end")}${rL(76,190,0,0,6,206,"Ground: the")}${RT(6,221,"current\u2019s way back")}`;
["hyd","steam"].forEach(s=>{RILL[s+":burner"]={s:BLcard()};RILL[s+":tstat"]={s:rTstat("Two wires carry the call:","R and W")}});
