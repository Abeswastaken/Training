/* ============ LADDER SYMBOLS: one set for every page ============
 ladSym(kind,on,o) gives a symbol around 0,0 with its wire ends at -22 and 22.
  on: the contact is closed, or the load works. null: the way a paper diagram has it, with no power. Limits and pressure switches are closed there, as in a unit that is charged and has cooled down
  o.a o.b colors of the left and the right side, o.t text in it (a coil, a motor), o.fill color of a load that works
 An arm that lies above its contact opens on a rise, an arm below it closes on a rise. So the arm goes up when temperature or pressure go up */
const LSW=2.4;
const lsP=(d,c,w=LSW,x="")=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const lsT=(x,y,s,z=12,c="var(--ink)",a="middle",w=700)=>`<text x="${x}" y="${y}" style="font:${w} ${z}px var(--display),sans-serif;text-anchor:${a};fill:${c}">${s}</text>`;
/* what moves the arm: t temperature, p pressure, f float, h hand, d draft, w a paddle in the flow, k a clock, s smoke */
const LSACT={t:(x,y,c)=>lsP(`M${x} ${y}v3h-5v3.5h10v3.5h-10v3h5`,c,1.6),p:(x,y,c)=>lsP(`M${x} ${y}V${y+8}M${x-9} ${y+16}A9 8 0 0 1 ${x+9} ${y+16}Z`,c,1.6),d:(x,y,c)=>lsP(`M${x} ${y}V${y+8}M${x-9} ${y+16}A9 8 0 0 1 ${x+9} ${y+16}Z`,c,1.6),f:(x,y,c)=>lsP(`M${x} ${y}V${y+8}`,c,1.6)+`<circle cx="${x}" cy="${y+13}" r="5" fill="var(--paper)" stroke="${c}" stroke-width="1.6"/>`,h:()=>"",w:(x,y,c)=>lsP(`M${x} ${y}V${y+17}M${x} ${y+8}H${x+10}L${x+6} ${y+12.5}L${x+10} ${y+17}H${x}`,c,1.6),k:(x,y,c)=>lsP(`M${x} ${y}V${y+6}`,c,1.6)+`<circle cx="${x}" cy="${y+13}" r="7" fill="var(--paper)" stroke="${c}" stroke-width="1.6"/>`+lsP(`M${x} ${y+9}V${y+13}H${x+3.5}`,c,1.4),s:(x,y,c)=>lsP(`M${x} ${y}V${y+6}`,c,1.6)+`<circle cx="${x}" cy="${y+13}" r="7" fill="var(--paper)" stroke="${c}" stroke-width="1.6"/>`+lsT(x,y+16.8,"S",10.5,c)};
const lsSw=(on,o,arm,act)=>{const {a,b}=o,up=arm==="up",y2=on?(up?-3:3):(up?-14:14),ym=y2*.55,c=a;
 return lsP("M-22 0H-14",a)+lsP("M22 0H14",b)+lsP(`M-14 0L${on?16:12} ${y2}`,a,2.8)+(act&&act!=="h"?LSACT[act](0,Math.max(ym+2,2),"var(--muted)"):"")+`<circle cx="-14" cy="0" r="3" fill="${a}"/><circle cx="14" cy="0" r="3" fill="var(--paper)" stroke="${b}" stroke-width="1.8"/>`};
/* a timed contact: the arrow points the way it moves late. Up: after its coil gets its voltage, down: after its coil loses it */
const lsTim=(on,o,arm,up)=>{const y0=arm==="up"?(on?1:-3):(on?4:9);return lsP(`M0 ${y0}V24M-6 ${up?24:17.5}L0 ${up?17.5:24}L6 ${up?24:17.5}`,"var(--muted)",1.8)+lsSw(on,o,arm)};
const lsRound=(on,o,r=15)=>lsP(`M-22 0H${-r}`,o.a)+lsP(`M22 0H${r}`,o.b)+`<circle r="${r}" fill="${on?o.fill||"var(--lsOn)":"var(--paper)"}" stroke="${o.c||"var(--ink)"}" stroke-width="${LSW}"/>`;
const lsHumps=(n,r,flip)=>Array.from({length:n},()=>`a${r} ${r} 0 0 ${flip?0:1} ${2*r} 0`).join("");
const LSYM={
 no:(on,o)=>lsP("M-22 0H-7M-7 -12V12",o.a)+lsP("M22 0H7M7 -12V12",o.b)+(on?lsP("M-7 0H7",o.a,5.5,'stroke-linecap="butt"'):""),
 nc:(on,o)=>lsP("M-22 0H-7M-7 -12V12",o.a)+lsP("M22 0H7M7 -12V12",o.b)+(on===false?lsP("M-12 13L12 -13","var(--muted)",1.4,'stroke-dasharray="3 4"'):lsP("M-12 13L12 -13",o.a,2.6)),
 tc:(on,o)=>lsSw(on,o,"dn","t"),th:(on,o)=>lsSw(on,o,"up","t"),tl:(on,o)=>lsSw(on,o,"up","t"),th2:(on,o)=>lsSw(on,o,"dn","t"),tc2:(on,o)=>lsSw(on,o,"up","t"),
 ph:(on,o)=>lsSw(on,o,"up","p"),pl:(on,o)=>lsSw(on,o,"dn","p"),pd:(on,o)=>lsSw(on,o,"dn","d"),fl:(on,o)=>lsSw(on,o,"up","f"),fan:(on,o)=>lsSw(on,o,"up","h"),tog:(on,o)=>lsSw(on,o,"up","h"),
 pbno:(on,o)=>lsP("M-22 0H-12",o.a)+lsP("M22 0H12",o.b)+lsP(`M-14 ${on?-3:-9}H14M0 ${on?-3:-9}V${on?-15:-21}M-6 ${on?-15:-21}H6`,on?o.a:"var(--ink)",2.2)+`<circle cx="-11" r="3" fill="var(--paper)" stroke="${o.a}" stroke-width="1.8"/><circle cx="11" r="3" fill="var(--paper)" stroke="${o.b}" stroke-width="1.8"/>`,
 pbnc:(on,o)=>lsP("M-22 0H-12",o.a)+lsP("M22 0H12",o.b)+lsP(`M-14 ${on===false?11:4}H14M0 ${on===false?11:4}V${on===false?-8:-15}M-6 ${on===false?-8:-15}H6`,on===false?"var(--ink)":o.a,2.2)+`<circle cx="-11" r="3" fill="var(--paper)" stroke="${o.a}" stroke-width="1.8"/><circle cx="11" r="3" fill="var(--paper)" stroke="${o.b}" stroke-width="1.8"/>`,
 fuse:(on,o)=>lsP("M-22 0H-15",o.a)+lsP("M22 0H15",o.b)+`<rect x="-15" y="-6" width="30" height="12" rx="3" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/>`+(on===false?lsP("M-15 0H-4",o.a,1.8)+lsP("M15 0H4",o.b,1.8):lsP("M-15 0H15",o.a,1.8)),
 ol:(on,o)=>on===false?lsP("M-22 0H-12a6 6 0 0 1 8 -4",o.a)+lsP("M22 0H12a6 6 0 0 1 -8 4",o.b):lsP("M-22 0H-12a6 6 0 0 1 12 0a6 6 0 0 0 12 0H22",o.a),
 gap:(on,o)=>lsP("M-22 0H-9",o.a)+lsP("M22 0H9",o.b)+lsP("M-6 -6L6 6M6 -6L-6 6","var(--bad)",2.4),
 coil:(on,o)=>lsRound(on,o)+lsT(0,4.5,o.t||"",o.t&&o.t.length>2?11:13,o.c),
 mot1:(on,o)=>lsRound(on,o,17)+lsT(0,5,"M",15,o.c),
 tm:(on,o)=>lsRound(on,o)+lsT(0,4.5,"TM",12,o.c),
 zv:(on,o)=>lsRound(on,o)+lsT(0,4.5,"ZV",12,o.c),
 lamp:(on,o)=>lsRound(on,o)+lsP("M-10.6 -10.6L10.6 10.6M10.6 -10.6L-10.6 10.6",o.c||"var(--ink)",1.8),
 sol:(on,o)=>lsP("M-22 0H-17",o.a)+lsP("M22 0H17",o.b)+`<rect x="-17" y="-11" width="34" height="22" fill="${on?o.fill||"var(--lsOn)":"var(--paper)"}" stroke="${o.c||"var(--ink)"}" stroke-width="${LSW}"/>`+lsP("M-12 5L-7 -5L-2 5L3 -5L8 5L12 -5",o.c||"var(--ink)",1.8),
 heat:(on,o)=>lsP("M-22 0H-18",o.a)+lsP("M22 0H18",o.b)+lsP("M-18 0L-15 -9L-9 9L-3 -9L3 9L9 -9L15 9L18 0",on?"#e2541b":"var(--ink)",on?3:LSW),
 cap:(on,o)=>lsP("M-22 0H-4M-4 -12V12",o.a)+lsP("M22 0H5M9 -12Q2 0 9 12",o.b),
 run:(on,o)=>lsP("M-22 0H-20",o.a)+lsP("M22 0H20",o.b)+lsP("M-20 0"+lsHumps(4,5),on?"#e2541b":"var(--ink)",2.6),
 xf:(on,o)=>lsP("M-22 0H-20",o.a)+lsP("M22 0H20",o.b)+lsP("M-20 0"+lsHumps(4,5,1),"var(--ink)",2.6)+lsP("M-20 10H20M-20 14H20","var(--ink)",1.6),
 tnoU:(on,o)=>lsTim(on,o,"dn",1),tncU:(on,o)=>lsTim(on,o,"up",1),tnoD:(on,o)=>lsTim(on,o,"dn",0),tncD:(on,o)=>lsTim(on,o,"up",0),
 fsO:(on,o)=>lsSw(on,o,"dn","w"),fsC:(on,o)=>lsSw(on,o,"up","w"),fl2:(on,o)=>lsSw(on,o,"dn","f"),flA:(on,o)=>lsSw(on,o,"up","f"),plO:(on,o)=>lsSw(on,o,"dn","p"),tcF:(on,o)=>lsSw(on,o,"dn","t"),sd:(on,o)=>lsSw(on,o,"up","s"),tclk:(on,o)=>lsSw(on,o,"up","k"),
 es:(on,o)=>lsSw(on,o,"dn")+(y=>`<path d="M0 ${y}l9 1.5l-5.5 8.5z" fill="${o.a}"/>`)(on?1.6:7),ls:(on,o)=>lsSw(on,o,"dn")+(y=>`<path d="M0 ${y}l9 1.5l-5.5 8.5z" fill="${o.a}"/>`)(on?1.6:7),
 sel:(on,o)=>{const y=on?-3:-9;return lsP("M-22 0H-14",o.a)+lsP("M22 0H14",o.b)+lsP(`M-14 ${y}H14M0 ${y}V${y-9}`,on?o.a:"var(--ink)",2.2)+`<circle cx="0" cy="${y-14}" r="5" fill="var(--paper)" stroke="${on?o.a:"var(--ink)"}" stroke-width="2"/>`+lsP(`M0 ${y-14}L${on?3.4:-3.4} ${y-17.4}`,on?o.a:"var(--ink)",1.8)+`<circle cx="-11" r="3" fill="var(--paper)" stroke="${o.a}" stroke-width="1.8"/><circle cx="11" r="3" fill="var(--paper)" stroke="${o.b}" stroke-width="1.8"/>`},
 mtr:(on,o)=>lsRound(on,o,18)+lsT(0,4,"MTR",11.5,o.c),
 mo:(on,o)=>lsRound(on,o)+lsT(0,4.5,o.t||"",o.t&&o.t.length>2?11:13,o.c),
 horn:(on,o)=>lsP("M-22 0H-12",o.a)+lsP("M22 0H13",o.b)+`<path d="M-12 -7H-2L13 -14V14L-2 7H-12Z" fill="${on?o.fill||"var(--lsOn)":"var(--paper)"}" stroke="${o.c||"var(--ink)"}" stroke-width="${LSW}" stroke-linejoin="round"/>`+(on?lsP("M17 -12q5 -4 5 -8M20 12q5 4 5 8","#e2541b",1.8):""),
 tap:(on,o)=>lsP("M-22 0H-12",o.a)+lsP("M22 0H12",o.b)+lsP("M-12 0"+lsHumps(3,4),"var(--ink)",2.2),
 box:(on,o)=>lsP("M-22 0H-22",o.a)+`<rect x="-22" y="-10" width="44" height="20" rx="3" fill="${on?o.fill||"var(--lsOn)":"var(--paper)"}" stroke="${o.c||"var(--ink)"}" stroke-width="1.8"/>`+lsT(0,4,o.t||"",11,o.c)
};
const LREST={ph:1,pl:1,tl:1,fl:1,th2:1,fl2:1,sd:1,fsC:1,tcF:1,tncU:1,tncD:1,ls:1};
const ladSym=(k,on,o={})=>(LSYM[k]||LSYM.box)(on===null&&LREST[k]?true:on,Object.assign({a:"var(--ink)",b:"var(--ink)"},o));
