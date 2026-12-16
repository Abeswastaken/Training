/* port list of a part. A 3-way valve can be drawn four ways (which port is on the side, which side COM is on); a tee's branch can point up or down */
const V3LAY={std:{NC:[0,96],COM:[110,96],NO:[55,130]},swap:{NO:[0,96],COM:[110,96],NC:[55,130]},mir:{COM:[0,96],NC:[110,96],NO:[55,130]},mirswap:{COM:[0,96],NO:[110,96],NC:[55,130]}};
function portsOf(p){const t=T[p.type];
 if(p.type==="v3"&&p.st&&p.st.lay&&p.st.lay!=="std"){const L=V3LAY[p.st.lay]||V3LAY.std;return t.ports.map(q=>L[q[0]]?[q[0],L[q[0]][0],L[q[0]][1],q[0],"water"]:q)}
 if(p.type==="tee"&&p.st&&p.st.up)return t.ports.map(q=>q[0]==="C"?["C",20,0,"","water"]:q);
 return t.ports}
/* ============ PNEUMATIC BUILDER: part types (ports, behavior, realistic drawings, schematic symbols) ============
 ports: [id, x, y, label, kind]  kind: air | water | duct | eo (electric out) | ei (electric in). x=null: internal node.
 air(p,A)   pneumatic elements: A.g(a,b,g) conductance (scim/psi), A.src(port,T,g,from) pilot-controlled source fed from 'from', A.q(port,scim)
 water(p,W) / duct(p,D): W.g(a,b,g,heat) and W.pump(in,out,H0,g). 'gnd' is the reference node (outdoors for ducts).
 step(p,S,dt) state (temperatures, strokes). eo(p,S) -> {port:true} live electric outputs. */
const NOMAIN=20; // psi: the main air pressure the one-pipe nozzles are calibrated for (UFC 3-410-02A: 20 psig main air)
const G_R5=1.0,G_R7=2.0; // conductance of a 0.005 in. and 0.007 in. restrictor, scim per psi (typical, for the model only)
const dTx=(x,y,s,sz=10,a="middle",f="#1d2327",w=600)=>`<text x="${x}" y="${y}" font-size="${sz}" text-anchor="${a}" fill="${f}" font-family="var(--display)" font-weight="${w}">${s}</text>`;
/* a readout printed on a small light tag, so it stays readable on the dark board in dark mode */
const dTag=(x,y,s,sz=8,a="middle",f="#1d2327")=>{const w=String(s).length*sz*.5+6,x0=a==="start"?x-3:a==="end"?x-w+3:x-w/2;return `<rect x="${x0.toFixed(1)}" y="${(y-sz*.82-1.5).toFixed(1)}" width="${w.toFixed(1)}" height="${(sz*1.05+3).toFixed(1)}" rx="2" fill="#f7f5ee" stroke="#9aa5ab" stroke-width=".6" opacity=".95"/>`+dTx(x,y,s,sz,a,f,700)};
const dBox=(x,y,w,h,f="url(#zSteelH)",r=4,st="#5f686d")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${st}" stroke-width="1.2" filter="url(#zShadow)"/>`;
const dGauge=(cx,cy,r,v,max,lbl="PSIG")=>{let t="";for(let i=0;i<=10;i++){const a=(-135+i*27)*Math.PI/180,l=i%5?3:6;t+=`<line x1="${(cx+(r-2)*Math.sin(a)).toFixed(1)}" y1="${(cy-(r-2)*Math.cos(a)).toFixed(1)}" x2="${(cx+(r-2-l)*Math.sin(a)).toFixed(1)}" y2="${(cy-(r-2-l)*Math.cos(a)).toFixed(1)}" stroke="#222" stroke-width="${i%5?.6:1.1}"/>`}
 const ang=-135+270*Math.max(0,Math.min(1.04,v/max));
 return `<circle cx="${cx}" cy="${cy}" r="${r+2}" fill="url(#zSteel)" stroke="#4d555a"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#f7f5ee" stroke="#2d3439" stroke-width=".8"/>${t}`+
  dTx(cx,cy+r*.55,lbl,Math.max(5,r*.32),"middle","#444",600)+dTx(cx-r*.62,cy+r*.85,"0",Math.max(5,r*.3),"middle","#444",500)+dTx(cx+r*.62,cy+r*.85,max,Math.max(5,r*.3),"middle","#444",500)+
  `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy-r*.82}" stroke="#c0281c" stroke-width="1.6" stroke-linecap="round" transform="rotate(${ang.toFixed(1)} ${cx} ${cy})"/><circle cx="${cx}" cy="${cy}" r="2" fill="#222"/>`};
const dLcd=(x,y,w,h,s,col="#1f2a22",sz=12)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="url(#zLcd)" stroke="#6e7f71"/>`+dTx(x+w/2,y+h/2+sz*.36,s,sz,"middle",col,700);
const dHex=(x,y,r=4)=>zHex(x,y,r);
/* slotted screw head (cover screws, adjust screws); brass=true for terminal screws */
const dScrew=(x,y,r=2.5,brass=false)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${brass?"zBrass":"zSteel"})" stroke="#3a4146" stroke-width=".5"/><path d="M${x-r*.7} ${y+r*.25} L${x+r*.7} ${y-r*.25}" stroke="#2a2f33" stroke-width="${(r*.28).toFixed(2)}" stroke-linecap="round"/>`;
const dBarbs=(p)=>portsOf(p).filter(q=>q[1]!=null&&q[4]==="air").map(q=>`<rect x="${q[1]-3}" y="${q[2]-3}" width="6" height="6" rx="1" fill="url(#zBrass)" stroke="#5e400e" stroke-width=".5"/>`).join("");
const dStub=(p)=>portsOf(p).filter(q=>q[1]!=null&&q[4]==="water").map(q=>{const t=T[p.type];const v=q[2]<=2||q[2]>=t.h-2;return v?`<rect x="${q[1]-5}" y="${q[2]<=2?q[2]:q[2]-8}" width="10" height="8" fill="url(#zCuV)" stroke="#5a2a12" stroke-width=".6"/>`:`<rect x="${q[1]<=2?q[1]:q[1]-8}" y="${q[2]-5}" width="8" height="10" fill="url(#zCuH)" stroke="#5a2a12" stroke-width=".6"/>`}).join("");
/* actuator: diaphragm housing on a yoke, left half cut away (air above the diaphragm, return spring below it), stem down to the packing nut on the bonnet.
 x = stroke (0 = spring position), o.bon = y of the bonnet top, o.tx = text on the dome (NO, NC, MIX, DIV) */
function dActuator(cx,top,w,x,o={}){const h=w*.42,fl=top+h,lc=fl+12,bon=o.bon??lc+20,st=x*7,L=cx-w/2;
 let s=`<path d="M${L} ${fl} Q${L} ${top} ${cx} ${top} Q${cx+w/2} ${top} ${cx+w/2} ${fl} Z" fill="url(#zAlu)" stroke="#5f686d"/>`;
 /* half section: control air above the diaphragm */
 s+=`<path d="M${L+3} ${fl-1} Q${L+3} ${top+3} ${cx} ${top+3} V${fl-1} Z" fill="#8fd6cf" stroke="#4d555a" stroke-width=".6"/>`;
 /* lower casing with the spring */
 s+=`<rect x="${L+5}" y="${fl+2}" width="${w-10}" height="${lc-fl-2}" rx="2" fill="url(#zAlu)" stroke="#5f686d"/><rect x="${L+7}" y="${fl+3}" width="${w/2-8}" height="${lc-fl-4}" fill="#2a3036"/>`;
 const sp0=fl+3+st*.55,sp1=lc-1;let z=`M${L+10} ${sp0}`;for(let k=1;k<=6;k++)z+=` L${k%2?cx-4:L+10} ${(sp0+(sp1-sp0)*k/6).toFixed(1)}`;
 s+=`<path d="${z}" stroke="#c9cfd4" stroke-width="1.2" fill="none"/>`;
 /* diaphragm and plate, pushed down by the stroke */
 s+=`<path d="M${L+3} ${fl} Q${L+w*.25} ${fl+st*.55} ${cx} ${fl+st*.55}" stroke="#111" stroke-width="1.6" fill="none"/><rect x="${cx-9}" y="${(fl+st*.55-1).toFixed(1)}" width="9" height="2.4" fill="#5f686d"/>`;
 s+=`<rect x="${L-3}" y="${fl-3}" width="${w+6}" height="6" rx="2" fill="url(#zSteelH)" stroke="#5f686d"/>${[-.38,.38].map(k=>zScrew(cx+w*k,fl,1.8)).join("")}`;
 /* yoke, stem, packing nut, stroke indicator */
 s+=`<path d="M${cx-9} ${lc} L${cx-12} ${bon} M${cx+9} ${lc} L${cx+12} ${bon}" stroke="#7d868c" stroke-width="3"/>`;
 s+=`<rect x="${cx-2}" y="${(lc-2).toFixed(1)}" width="4" height="${(bon-lc+2).toFixed(1)}" fill="url(#zSteel)"/><rect x="${cx-6}" y="${bon-5}" width="12" height="5" rx="1" fill="url(#zBrass)" stroke="#5e400e" stroke-width=".6"/>`;
 const iy=lc+4;s+=[0,3.5,7].map(d=>`<line x1="${cx+11}" y1="${iy+d}" x2="${cx+15}" y2="${iy+d}" stroke="#3b4449" stroke-width=".8"/>`).join("")+`<rect x="${cx-2}" y="${(iy+st-1).toFixed(1)}" width="13" height="2.2" fill="#c0392b"/>`;
 if(o.tx)s+=dTx(cx+w*.24,fl-5,o.tx,8,"middle","#1d2327",700);
 if(o.pos)s+=`<rect x="${cx+w/2-4}" y="${fl+4}" width="16" height="18" rx="2" fill="url(#zPlasticDk)" stroke="#111"/>`+dTx(cx+w/2+4,fl+16,"POS",6,"middle","#e9ecee",700);
 return s}
/* globe valve body, bronze */
function dGlobe(cx,cy,w,ports3){return `<path d="M${cx-w/2} ${cy-8} H${cx-w*.22} Q${cx-w*.2} ${cy-17} ${cx} ${cy-17} Q${cx+w*.2} ${cy-17} ${cx+w*.22} ${cy-8} H${cx+w/2} V${cy+8} H${cx+w*.22} Q${cx+w*.2} ${cy+17} ${cx} ${cy+17} Q${cx-w*.2} ${cy+17} ${cx-w*.22} ${cy+8} H${cx-w/2} Z" fill="url(#zBrassH)" stroke="#5e400e"/>`+
 (ports3?`<rect x="${cx-8}" y="${cy+14}" width="16" height="14" fill="url(#zBrass)" stroke="#5e400e"/>`:"")+`<rect x="${cx-9}" y="${cy-23}" width="18" height="7" rx="1" fill="url(#zBrass)" stroke="#5e400e"/>`+
 dHex(cx-w/2+5,cy,6)+dHex(cx+w/2-5,cy,6)}
/* opposed-blade damper in a side section of the duct: blades seen edge-on, each turning on its own pivot inside the frame, neighbours turning opposite ways.
 open 0: blades stand across the duct, edge to edge (closed). open 1: blades lie flat along the airflow. n=1: a single-blade (VAV) damper */
function dDamper(x,y,w,h,open,n=4){const bh=h/n,a=open*85;let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#2a2f33" stroke="#4d555a"/>`;
 for(let i=0;i<n;i++){const cy=y+bh*(i+.5),cx=x+w/2,L=bh*.98,sg=n>1&&i%2?-1:1;
  s+=`<g transform="rotate(${(sg*a).toFixed(1)} ${cx} ${cy.toFixed(1)})"><path d="M${cx} ${(cy-L/2).toFixed(1)} Q${cx+2.6} ${cy.toFixed(1)} ${cx} ${(cy+L/2).toFixed(1)} Q${cx-2.6} ${cy.toFixed(1)} ${cx} ${(cy-L/2).toFixed(1)} Z" fill="#c9cfd4" stroke="#5f686d" stroke-width=".7"/></g><circle cx="${cx}" cy="${cy.toFixed(1)}" r="1.8" fill="#333"/>`}
 return s+`<rect x="${x}" y="${y-3}" width="${w}" height="4" fill="#8b949a"/><rect x="${x}" y="${y+h-1}" width="${w}" height="4" fill="#8b949a"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#5f686d" stroke-width="1.2"/>`}
const pct=v=>Math.round(v*100)+"%";
const clampv=(v,a,b)=>Math.max(a,Math.min(b,v));
/* spring ranges (psig) by source: V-3000 valve actuator 3-6, 4-8, 9-13; D-3062 damper 3-7, 5-10, 8-13, 11-15; UFC sequencing 3-7 and 9-13 */
const SPRINGS={"3-6":[3,6],"3-7":[3,7],"4-8":[4,8],"5-10":[5,10],"8-13":[8,13],"9-13":[9,13],"11-15":[11,15]};
const XRANGES={"50-100":[50,100],"40-240":[40,240],"-40-160":[-40,160],"50-150":[50,150],"0-100":[0,100]};
/* actuator stroke from chamber pressure: 0 at or below the spring start, 1 at the end */
function strokeOf(p,P){const r=SPRINGS[p.st.spring]||[3,7];const sh=p.st.shift||0;return clampv((P-r[0]-sh)/(r[1]-r[0]),0,1)}
function actAir(p,A){const pos=p.st.pos;const V=p.type==="damper"?90:30;
 if(p.st.fault==="diaphragm")A.g(pos?"CH":"A","atm",30);
 if(pos){const r=SPRINGS[p.st.spring]||[3,7];const span=p.st.pspan||12,start=p.st.pstart??3;const xt=clampv((A.P("A")-start)/span,0,1);
  A.src("CH",Math.min(r[0]+(p.st.shift||0)+xt*(r[1]-r[0]),Math.max(0,A.P("M")-0.2)),25,"M")}/* the pilot relay can only pass the main air it gets */
 return V}
function actStep(p,S,dt){const P=S.P(p.st.pos?"CH":"A");let x=strokeOf(p,P);if(p.st.fault==="stuck")x=p.st.x??0;if(p.st.fault==="diaphragm")x=0;/* torn diaphragm: air leaks past it, nothing pushes the stem, the spring holds it at its normal position */p.st.x=x;p.st.P=P;
 const no=p.st.normal!=="NC";p.st.open=p.type==="v3"?x:(no?1-x:x);if(p.st.fault==="linkage")p.st.open=p.st.stuckAt??0}

const T={
/* ------------------------------ AIR SUPPLY ------------------------------ */
comp:{name:"Control air compressor (tank mounted)",cat:"Air supply",w:180,h:120,ports:[["OUT",180,40,"OUT","air"],["T",null,null,"","air"]],
 vol:{T:6930,OUT:2},init:()=>({run:false,auto:true,cutIn:70,cutOut:90,hrs:0,on:0,relief:false}),
 settings:[["auto","Compressor","sel",[[true,"Auto (pressure switch)"],[false,"Off"]]],["cutIn","Cut-in (psig)","num",40,100,1],["cutOut","Cut-out (psig)","num",50,120,1]],
 air(p,A){A.g("T","OUT",400);const t=A.P("T");const s=p.st;
  if(s.fault==="welded")s.run=true;else if(!s.auto)s.run=false;else if(t<=s.cutIn)s.run=true;else if(t>=s.cutOut)s.run=false;
  if(s.run)A.q("T",s.fault==="weak"?120:3456);
  const rel=s.cutOut+20;s.relief=t>rel||(s.relief&&t>rel-4);if(s.relief)A.g("T","atm",120);if(p.st.drainOpen)A.g("T","atm",60)},
 step(p,S,dt){p.st.P=S.P("T");if(p.st.run)p.st.on+=dt;p.st.hrs+=dt},
 draw(p){const s=p.st;return zShade(90,116,88,5)+`<rect x="10" y="62" width="160" height="46" rx="23" fill="url(#zSteelH)" stroke="#5f686d"/><ellipse cx="18" cy="85" rx="8" ry="22" fill="url(#zSteel)" stroke="#5f686d"/>`+
  `<rect x="24" y="106" width="10" height="10" fill="#4d555a"/><rect x="146" y="106" width="10" height="10" fill="#4d555a"/>`+
  `<g ${s.run?'class="vib"':""}><rect x="28" y="22" width="56" height="40" rx="5" fill="url(#zMotor)" stroke="#2b3236"/>${[0,1,2,3,4].map(i=>`<line x1="${32+i*11}" y1="26" x2="${32+i*11}" y2="58" stroke="#1d2327" stroke-width="1.5" opacity=".5"/>`).join("")}`+
  `<rect x="90" y="16" width="40" height="46" rx="3" fill="url(#zSteel)" stroke="#4d555a"/>${[0,1,2,3,4,5].map(i=>`<rect x="88" y="${18+i*7}" width="44" height="3" fill="#8b949a"/>`).join("")}</g>`+
  `<rect x="136" y="30" width="22" height="22" rx="3" fill="url(#zPlasticDk)" stroke="#000"/><circle cx="147" cy="41" r="4" fill="${s.run?"#2f9a4a":"#5b666d"}"/>`+
  dGauge(150,84,15,s.P||0,160)+`<path d="M165 50 V40 H180" stroke="url(#zCuV)" stroke-width="4" fill="none"/><rect x="160" y="54" width="8" height="10" fill="url(#zBrass)"/>`+
  (s.relief?`<path d="M164 52 q6 -10 0 -18 M168 50 q8 -12 2 -22" stroke="#9fb7b5" stroke-width="2" fill="none" class="flash"/>`:"")+
  dTx(60,100,s.run?"RUNNING":"STOPPED",9,"middle",s.run?"#1e7a3a":"#3b4449",700)+dTx(106,100,Math.round(s.P||0)+" psig",9,"middle","#1d2327",700)},
 diag(p){return `<rect x="10" y="60" width="160" height="46" rx="23" fill="#fff" stroke="#000" stroke-width="1.5"/><circle cx="56" cy="40" r="20" fill="#fff" stroke="#000" stroke-width="1.5"/><path d="M44 50 L56 26 L68 50" fill="none" stroke="#000"/>`+dTx(90,88,"AIR COMPRESSOR + TANK",10,"middle","#000",700)+dTx(150,40,"PS",9,"middle","#000",700)+`<circle cx="150" cy="36" r="10" fill="none" stroke="#000"/>`}},
dryer:{name:"Refrigerated air dryer",cat:"Air supply",w:80,h:100,ports:[["IN",0,30,"IN","air"],["OUT",80,30,"OUT","air"]],init:()=>({}),
 air(p,A){A.g("IN","OUT",120)},
 draw(p){const f=p.st.fault==="dryer";return zShade(40,98,38,4)+dBox(6,8,68,86,"url(#zCab)",4)+`<rect x="14" y="16" width="52" height="22" fill="url(#zGrille)"/>`+dLcd(20,46,40,16,f?"FAULT":"DRY",f?"#a8461a":"#1f2a22",10)+dTx(40,82,"DRYER",9,"middle","#1d2327",700)},
 diag(){return `<rect x="6" y="8" width="68" height="86" fill="#fff" stroke="#000" stroke-width="1.5"/>`+dTx(40,56,"DRYER",11,"middle","#000",700)}},
filter:{name:"Air filter (particulate / coalescing)",cat:"Air supply",w:50,h:100,ports:[["IN",0,22,"IN","air"],["OUT",50,22,"OUT","air"]],init:()=>({kind:"Particulate",clog:0}),
 settings:[["kind","Type","sel",[["Particulate","Particulate (dirt)"],["Coalescing","Coalescing (oil)"]]]],
 air(p,A){A.g("IN","OUT",p.st.fault==="clog"?4:150)},
 draw(p){const w=(p.st.water||0);return zShade(25,98,22,3)+`<rect x="8" y="12" width="34" height="18" rx="2" fill="url(#zAlu)" stroke="#5f686d"/><path d="M12 30 h26 l-2 54 q-11 8 -22 0 z" fill="rgba(200,220,235,.55)" stroke="#5f686d"/>`+
  `<rect x="18" y="34" width="14" height="40" fill="${p.st.kind==="Coalescing"?"#e8dcc0":"#cfd8de"}" stroke="#8b949a"/>${w>0?`<rect x="15" y="${82-w*14}" width="20" height="${w*14}" fill="#7fb2d9" opacity=".8"/>`:""}<rect x="22" y="88" width="6" height="8" fill="url(#zBrass)"/>`+dTx(25,10,p.st.kind==="Coalescing"?"OIL":"DIRT",7,"middle","#3b4449",700)},
 diag(p){return `<path d="M25 14 L44 50 L25 86 L6 50 Z" fill="#fff" stroke="#000" stroke-width="1.5"/><path d="M25 14 V86" stroke="#000" stroke-dasharray="3 3"/>`}},
prv:{name:"Pressure reducing valve (PRV) station",cat:"Air supply",w:90,h:110,ports:[["IN",0,70,"IN","air"],["OUT",90,70,"OUT","air"]],vol:{OUT:4},init:()=>({set:20}),
 settings:[["set","Outlet set (psig)","num",0,30,0.5]],
 air(p,A){const pin=A.P("IN");let set=p.st.set;if(p.st.fault==="prvLow")set=6;if(p.st.fault==="prvOpen")set=pin;if(window.__airOff)set=0;A.src("OUT",clampv(set,0,Math.max(0,pin-0.5)),300,"IN")},
 step(p,S){p.st.pin=S.P("IN");p.st.pout=S.P("OUT")},
 draw(p){const s=p.st;return zShade(45,108,42,4)+`<rect x="0" y="66" width="90" height="8" fill="url(#zCuH)"/>`+dGauge(18,28,15,s.pin||0,160)+dGauge(72,28,15,s.pout||0,30)+
  `<rect x="30" y="54" width="30" height="32" rx="4" fill="url(#zBrass)" stroke="#5e400e"/><rect x="38" y="30" width="14" height="24" fill="url(#zBrass)" stroke="#5e400e"/><rect x="34" y="18" width="22" height="12" rx="3" fill="url(#zPlasticDk)" stroke="#111"/>`+
  `<path d="M18 44 V66 M72 44 V66" stroke="url(#zCuV)" stroke-width="3"/>`+dTag(45,102,`SET ${s.set} psig`,8)},
 diag(p){return `<rect x="30" y="50" width="30" height="40" fill="#fff" stroke="#000" stroke-width="1.5"/><path d="M45 50 V30 M37 30 H53" stroke="#000" stroke-width="1.5"/><path d="M0 70 H30 M60 70 H90" stroke="#000"/>`+dTx(45,104,"PRV "+p.st.set+" PSIG",9,"middle","#000",700)}},
prv2:{name:"Two-pressure (day/night) PRV",cat:"Air supply",w:100,h:120,ports:[["IN",0,74,"IN","air"],["OUT",100,74,"OUT","air"],["E",50,120,"NIGHT","ei"]],vol:{OUT:4},init:()=>({day:13,night:18}),
 settings:[["day","Day pressure (psig)","num",5,25,0.5],["night","Night pressure (psig)","num",5,25,0.5]],
 air(p,A){const pin=A.P("IN");const set=window.__airOff?0:(p.st.ein?p.st.night:p.st.day);A.src("OUT",clampv(set,0,Math.max(0,pin-0.5)),300,"IN")},
 step(p,S){p.st.ein=S.E("E");p.st.pin=S.P("IN");p.st.pout=S.P("OUT")},
 draw(p){const s=p.st;return zShade(50,116,46,4)+`<rect x="0" y="70" width="100" height="8" fill="url(#zCuH)"/>`+dGauge(20,28,15,s.pin||0,160)+dGauge(80,28,15,s.pout||0,30)+
  `<rect x="22" y="56" width="22" height="30" rx="3" fill="url(#zBrass)" stroke="#5e400e"/><rect x="56" y="56" width="22" height="30" rx="3" fill="url(#zBrass)" stroke="#5e400e"/><rect x="40" y="90" width="20" height="14" rx="2" fill="url(#zPlasticDk)"/>`+
  dTx(50,52,s.ein?"NIGHT":"DAY",10,"middle",s.ein?"#2f6fd6":"#a8461a",700)},
 diag(p){return `<rect x="15" y="50" width="70" height="40" fill="#fff" stroke="#000" stroke-width="1.5"/>`+dTx(50,74,"PRV D/N",11,"middle","#000",700)+dTx(50,104,p.st.day+"/"+p.st.night+" PSIG",9,"middle","#000",700)}},
gauge:{name:"Test gauge (0 to 30 psi)",cat:"Air supply",w:50,h:60,ports:[["P",25,60,"","air"]],init:()=>({}),
 step(p,S){p.st.P=S.P("P")},draw(p){return dGauge(25,26,21,p.st.P||0,30)+`<rect x="21" y="48" width="8" height="10" fill="url(#zBrass)"/>`+dTag(25,8,(p.st.P||0).toFixed(1)+" psig",7)},
 diag(p){return `<circle cx="25" cy="28" r="18" fill="#fff" stroke="#000" stroke-width="1.5"/>`+dTx(25,32,"PI",11,"middle","#000",700)}},
restrictor:{name:"Restrictor (orifice)",cat:"Air supply",w:50,h:24,ports:[["A",0,12,"","air"],["B",50,12,"","air"]],init:()=>({size:"0.005"}),
 settings:[["size","Orifice","sel",[["0.005","0.005 in. (red)"],["0.007","0.007 in. (aqua)"]]]],
 air(p,A){const g=p.st.size==="0.007"?G_R7:G_R5;A.g("A","B",p.st.fault==="plug"?g*0.02:g*(1-0.85*(p.st.wet||0)))},
 draw(p){return `<rect x="4" y="6" width="42" height="12" rx="6" fill="${p.st.size==="0.007"?"#5fc4c0":"#d23a26"}" stroke="#333"/><rect x="0" y="9" width="8" height="6" fill="url(#zBrass)"/><rect x="42" y="9" width="8" height="6" fill="url(#zBrass)"/>`+dTag(25,31,p.st.size+" in.",6)},
 diag(p){return `<path d="M0 12 H18 M32 12 H50 M18 4 V20 M32 4 V20" stroke="#000" stroke-width="1.5"/><path d="M18 12 H32" stroke="#000" stroke-width="1" stroke-dasharray="2 2"/>`+dTx(25,32,"R "+p.st.size+" IN.",8,"middle","#000",700)}},
needle:{name:"Needle valve (adjustable bleed)",cat:"Air supply",w:50,h:40,ports:[["A",0,28,"","air"],["B",50,28,"","air"]],init:()=>({open:0.3}),
 settings:[["open","Opening (0 to 1)","num",0,1,0.05]],air(p,A){A.g("A","B",0.01+p.st.open*20);if(!A.linked("B"))A.g("B","atm",400)},/* B left open bleeds to the room */
 draw(p){return `<rect x="10" y="20" width="30" height="16" rx="3" fill="url(#zBrass)" stroke="#5e400e"/><rect x="21" y="6" width="8" height="14" fill="url(#zSteel)"/><rect x="15" y="0" width="20" height="8" rx="3" fill="#c0392b"/>`+dTag(25,48,pct(p.st.open)+" open",6)},
 diag(){return `<path d="M5 18 L25 28 L5 38 Z M45 18 L25 28 L45 38 Z" fill="#fff" stroke="#000"/><path d="M25 28 V8" stroke="#000"/>`}},
shutoff:{name:"Shutoff valve",cat:"Air supply",w:50,h:36,ports:[["A",0,24,"","air"],["B",50,24,"","air"]],init:()=>({open:true}),
 settings:[["open","Handle","sel",[[true,"Open"],[false,"Closed"]]]],air(p,A){if(p.st.open)A.g("A","B",400)},
 draw(p){return `<rect x="8" y="16" width="34" height="16" rx="3" fill="url(#zBrass)" stroke="#5e400e"/><rect x="${p.st.open?6:22}" y="6" width="${p.st.open?38:6}" height="6" rx="2" fill="#c0392b" stroke="#6b1a12"/>`},
 diag(p){return `<path d="M5 14 L25 24 L5 34 Z M45 14 L25 24 L45 34 Z" fill="${p.st.open?"#fff":"#000"}" stroke="#000"/>`}},
check:{name:"Check valve",cat:"Air supply",w:50,h:30,ports:[["A",0,15,"IN","air"],["B",50,15,"OUT","air"]],init:()=>({}),
 air(p,A){if(A.P("A")>A.P("B")-0.05)A.g("A","B",200)},
 draw(){return `<rect x="6" y="7" width="38" height="16" rx="3" fill="url(#zBrass)" stroke="#5e400e"/><path d="M18 9 L32 15 L18 21 Z" fill="#5e400e"/>`},
 diag(){return `<path d="M0 15 H50" stroke="#000"/><path d="M18 6 L32 15 L18 24 Z" fill="#fff" stroke="#000"/><path d="M32 6 V24" stroke="#000"/>`}},
captank:{name:"Capacity tank (slows a signal)",cat:"Air supply",w:40,h:60,ports:[["P",20,60,"","air"]],vol:{P:200},init:()=>({}),
 draw(){return zShade(20,58,16,3)+`<rect x="6" y="6" width="28" height="46" rx="12" fill="url(#zSteel)" stroke="#5f686d"/>`},
 diag(){return `<rect x="6" y="6" width="28" height="46" rx="12" fill="#fff" stroke="#000" stroke-width="1.5"/>`}},

/* ------------------------------ CONTROLLERS ------------------------------ */
tstat:{name:"Room thermostat (pneumatic)",cat:"Controllers",w:80,h:110,ports:[["M",22,110,"M","air"],["B",58,110,"B","air"]],init:()=>({pipes:2,act:"DA",sp:72,spN:64,sens:2.5,mode:"single",cal:0}),
 settings:[["pipes","Piping","sel",[[2,"Two-pipe (relay, M and B)"],[1,"One-pipe (bleed, B only)"]]],["act","Action","sel",[["DA","Direct acting (DA)"],["RA","Reverse acting (RA)"]]],
  ["mode","Type","sel",[["single","Single temperature"],["dn","Day/night (switches on main air)"],["hc","Heating/cooling changeover (on main air)"]]],["sp","Setpoint (°F)","num",55,85,0.5],["spN","Night setpoint (°F)","num",50,85,0.5],["sens","Sensitivity (psi/°F)","num",1,5,0.5]],
 air(p,A){const s=p.st;const Tr=(A.room(p)??70)+(s.fault==="cal"?4:0)+(s.cal||0);let act=s.act,sp=s.sp;const pm=A.P("M");
  if(s.mode==="dn"&&pm>15.5)sp=s.spN; if(s.mode==="hc")act=pm>15.5?"DA":"RA";
  if(s.fault==="action")act=act==="DA"?"RA":"DA";
  const want=clampv(8+s.sens*(Tr-sp)*(act==="DA"?1:-1),0,30);s._act=act;s._sp=sp;s._tr=Tr;
  if(s.pipes===1){const gn=clampv(G_R5*(NOMAIN/Math.max(0.3,want)-1),0,80);A.g("B","atm",gn)}
  else A.src("B",Math.min(want,Math.max(0,pm-0.2)),20,"M");
  if(s.fault==="rupt"||(pm>25&&s.over>30))A.g(s.pipes===1?"B":"M","atm",25)},
 step(p,S,dt){const s=p.st;s.P=S.P("B");const pm=S.P("M");if(pm>25)s.over=(s.over||0)+dt;},
 draw(p){const s=p.st,on=s.pipes===2;return zShade(40,104,34,4)+dBox(8,6,64,96,"url(#zPlastic)",10,"#8f887a")+`<rect x="14" y="12" width="52" height="34" rx="4" fill="#efece4" stroke="#b9b2a2"/>`+
  `<path d="M20 40 q6 -20 28 -18" stroke="#b5651d" stroke-width="3" fill="none"/><path d="M20 40 q6 -20 28 -18" stroke="#e8b07a" stroke-width=".8" fill="none" transform="translate(-.6 -.8)"/><path d="M48 22 l8 4" stroke="#7d868c" stroke-width="2" stroke-linecap="round"/><rect x="54" y="28" width="6" height="9" rx="1" fill="url(#zBrass)" stroke="#6a4a12" stroke-width=".4"/><circle cx="57" cy="27.5" r="1" fill="#1d2327"/>`+dScrew(24,20,3)+dScrew(12,54,2)+dScrew(68,54,2)+dTx(40,60,(s._tr??72).toFixed(1)+"°F",14,"middle","#1d2327",700)+
  dTx(40,74,`SP ${s._sp??s.sp}°F ${s._act||s.act}`,8,"middle","#5b666d",700)+dTx(40,86,(on?"2-PIPE":"1-PIPE")+(s.mode==="dn"?" D/N":s.mode==="hc"?" H/C":""),7,"middle","#5b666d",700)+dTx(40,98,(s.P||0).toFixed(1)+" psig",8,"middle","#0b6e69",700)+(on?"":`<rect x="12" y="104" width="20" height="6" fill="#cfcfcf"/>`)},
 diag(p){return `<rect x="10" y="20" width="60" height="70" fill="#fff" stroke="#000" stroke-width="1.5"/>`+dTx(40,58,"T",22,"middle","#000",700)+dTx(40,80,p.st.act+(p.st.pipes===1?" 1P":""),9,"middle","#000",700)}},
xroom:{name:"Room temperature transmitter (50 to 100°F)",cat:"Controllers",w:60,h:80,ports:[["B",30,80,"B","air"]],init:()=>({rng:"50-100"}),
 settings:[["rng","Range (°F)","sel",[["50-100","50 to 100°F"],["0-100","0 to 100°F"]]]],
 air(p,A){xmtrAir(p,A,A.room(p)??70)},step(p,S){p.st.P=S.P("B")},
 draw(p){return zShade(30,76,24,3)+dBox(6,6,48,66,"url(#zPlastic)",6,"#8f887a")+`<rect x="12" y="14" width="36" height="20" fill="url(#zGrille)"/>`+dTx(30,48,(p.st.tv??70).toFixed(1)+"°F",11,"middle","#1d2327",700)+dTx(30,62,"3-15 PSIG",7,"middle","#5b666d",700)},
 diag(){return `<circle cx="30" cy="36" r="22" fill="#fff" stroke="#000" stroke-width="1.5"/>`+dTx(30,40,"TT",12,"middle","#000",700)}},
xduct:{name:"Duct temperature transmitter (averaging)",cat:"Controllers",w:90,h:70,ports:[["D1",0,48,"","duct"],["D2",90,48,"","duct"],["B",45,0,"B","air"]],init:()=>({rng:"50-150"}),
 settings:[["rng","Range (°F)","sel",[["50-150","50 to 150°F"],["0-100","0 to 100°F"],["40-240","40 to 240°F"]]]],
 duct(p,D){D.g("D1","D2",6000)},air(p,A){xmtrAir(p,A,A.Ta("D1"))},step(p,S){p.st.P=S.P("B")},
 draw(p){return `<rect x="0" y="32" width="90" height="32" fill="url(#zSteelH)" stroke="#6f787e"/><path d="M8 48 q10 -10 20 0 t20 0 t20 0 t16 0" stroke="url(#zCuH)" stroke-width="3" fill="none"/>`+dBox(28,4,34,24,"url(#zPlastic)",3,"#8f887a")+dTx(45,20,(p.st.tv??0).toFixed(0)+"°F",9,"middle","#1d2327",700)},
 diag(){return `<rect x="0" y="34" width="90" height="28" fill="#fff" stroke="#000"/><circle cx="45" cy="18" r="14" fill="#fff" stroke="#000" stroke-width="1.5"/>`+dTx(45,22,"TT",9,"middle","#000",700)}},
xwell:{name:"Immersion temperature transmitter (water)",cat:"Controllers",w:80,h:70,ports:[["W1",0,52,"","water"],["W2",80,52,"","water"],["B",40,0,"B","air"]],init:()=>({rng:"40-240"}),
 settings:[["rng","Range (°F)","sel",[["40-240","40 to 240°F"],["0-100","0 to 100°F"]]]],
 water(p,W){W.g("W1","W2",8)},air(p,A){xmtrAir(p,A,A.Tw("W1"))},step(p,S){p.st.P=S.P("B")},
 draw(p){return `<rect x="0" y="44" width="80" height="16" fill="url(#zSteelH)" stroke="#6f787e"/>`+dHex(40,40,8)+dBox(24,4,32,26,"url(#zPlastic)",3,"#8f887a")+dTx(40,21,(p.st.tv??0).toFixed(0)+"°F",9,"middle","#1d2327",700)+dStub(p)},
 diag(){return `<path d="M0 52 H80" stroke="#000" stroke-width="3"/><circle cx="40" cy="20" r="14" fill="#fff" stroke="#000" stroke-width="1.5"/>`+dTx(40,24,"TT",9,"middle","#000",700)}},
xout:{name:"Outdoor air temperature transmitter",cat:"Controllers",w:70,h:80,ports:[["B",35,80,"B","air"]],init:()=>({rng:"-40-160"}),
 settings:[["rng","Range (°F)","sel",[["-40-160","-40 to 160°F"]]]],
 air(p,A){xmtrAir(p,A,A.Tout())},step(p,S){p.st.P=S.P("B")},
 draw(p){return zShade(35,76,28,3)+`<path d="M8 20 L35 4 L62 20 Z" fill="url(#zSteel)" stroke="#5f686d"/>`+dBox(12,20,46,50,"url(#zCab)",3)+`<rect x="18" y="26" width="34" height="18" fill="url(#zGrille)"/>`+dTx(35,60,(p.st.tv??0).toFixed(0)+"°F",10,"middle","#1d2327",700)},
 diag(){return `<circle cx="35" cy="40" r="22" fill="#fff" stroke="#000" stroke-width="1.5"/>`+dTx(35,44,"TT OA",10,"middle","#000",700)}},
rc:{name:"Receiver-controller",cat:"Controllers",w:120,h:110,ports:[["M",20,110,"M","air"],["CV",50,110,"CV","air"],["MA",80,110,"MA","air"],["B",110,110,"B","air"]],vol:{B:2},
 init:()=>({rng:"40-240",sp:180,tr:20,act:"DA",pi:false,I:0,maRng:"-40-160",oaLo:0,spLo:180,oaHi:60,spHi:130}),
 settings:[["rng","CV transmitter range (°F)","sel",[["50-100","50 to 100°F"],["50-150","50 to 150°F"],["40-240","40 to 240°F"],["0-100","0 to 100°F"],["-40-160","-40 to 160°F"]]],["sp","Setpoint (°F)","num",-40,240,1],["tr","Throttling range (°F)","num",1,100,1],
  ["act","Action","sel",[["DA","Direct acting (output rises as CV rises)"],["RA","Reverse acting"]]],["pi","Integral (PI)","sel",[[false,"Off (proportional only)"],[true,"On, about 3 min per repeat"]]],
  ["oaLo","Reset: at outdoor (°F)","num",-40,100,1],["spLo","…setpoint is (°F)","num",-40,240,1],["oaHi","Reset: at outdoor (°F)","num",-40,120,1],["spHi","…setpoint is (°F)","num",-40,240,1]],
 air(p,A){const s=p.st;A.g("M","CV",G_R7);const r=XRANGES[s.rng]||[40,240];const cv=r[0]+(A.P("CV")-3)/12*(r[1]-r[0]);let sp=s.sp;s.reset=false;
  if(A.linked("MA")){const m=XRANGES[s.maRng]||[-40,160];const oa=m[0]+(A.P("MA")-3)/12*(m[1]-m[0]);const f=clampv((oa-s.oaLo)/((s.oaHi-s.oaLo)||1),0,1);sp=s.spLo+f*(s.spHi-s.spLo);s.reset=true;s.oa=oa}
  const e=(cv-sp)*(s.act==="DA"?1:-1);const out=clampv(8+12*e/s.tr+(s.pi?s.I:0),0,30);s.cv=cv;s.spE=sp;s.e=e;A.src("B",Math.min(out,Math.max(0,A.P("M")-0.2)),40,"M")},
 step(p,S,dt){const s=p.st;s.P=S.P("B");if(s.pi&&s.e!=null){s.I=clampv(s.I+12*s.e/s.tr*dt/180,-10,10)}else s.I=0},
 draw(p){const s=p.st;return zShade(60,106,56,4)+dBox(4,4,112,96,"url(#zPlastic)",6,"#8f887a")+`<rect x="10" y="10" width="100" height="44" rx="4" fill="rgba(210,225,235,.6)" stroke="#9aa5ab"/>`+dGauge(32,32,16,s.P||0,30)+
  `<circle cx="80" cy="32" r="16" fill="#f7f5ee" stroke="#5f686d"/>`+dTx(80,30,"SP",7,"middle","#5b666d",700)+dTx(80,41,Math.round(s.spE??s.sp)+"°F",9,"middle","#1d2327",700)+
  dTx(60,68,"CV "+(s.cv==null?"--":s.cv.toFixed(0)+"°F"),10,"middle","#1d2327",700)+dTx(60,82,(s.act)+(s.pi?" PI":" P")+(s.reset?" · RESET":""),8,"middle","#5b666d",700)+dTx(60,95,"OUT "+(s.P||0).toFixed(1)+" psig",8,"middle","#0b6e69",700)},
 diag(p){return `<rect x="10" y="20" width="100" height="70" fill="#fff" stroke="#000" stroke-width="1.5"/>`+dTx(60,52,"RC",18,"middle","#000",700)+dTx(60,74,p.st.act+(p.st.pi?" PI":""),9,"middle","#000",700)}},

/* ------------------------------ RELAYS AND SWITCHES ------------------------------ */
rev:{name:"Reversing relay",cat:"Relays and switches",w:70,h:70,ports:[["M",10,70,"1 M","air"],["P",35,70,"3 PILOT","air"],["B",60,70,"2 OUT","air"]],init:()=>({k:16}),
 settings:[["k","Setting (output = K − input)","sel",[[13,"A: 13 psi"],[16,"B: 16 psi (factory)"],[18,"C: 18 psi"]]]],
 air(p,A){relay(p,A,clampv(p.st.k-A.P("P"),0,30))},step:relStep,draw:p=>relDraw(p,"REV","K−P"),diag:p=>relDiag(p,"REV")},
avg:{name:"Averaging relay",cat:"Relays and switches",w:80,h:70,ports:[["M",10,70,"M","air"],["A",30,70,"IN A","air"],["C",50,70,"IN B","air"],["B",70,70,"OUT","air"]],init:()=>({}),
 air(p,A){relay(p,A,(A.P("A")+A.P("C"))/2)},step:relStep,draw:p=>relDraw(p,"AVG","(A+B)/2"),diag:p=>relDiag(p,"AVG")},
hisel:{name:"High selector relay",cat:"Relays and switches",w:80,h:70,ports:[["M",10,70,"M","air"],["A",30,70,"IN A","air"],["C",50,70,"IN B","air"],["B",70,70,"OUT","air"]],init:()=>({}),
 air(p,A){relay(p,A,Math.max(A.P("A"),A.P("C")))},step:relStep,draw:p=>relDraw(p,"HI SEL","higher"),diag:p=>relDiag(p,"HI")},
losel:{name:"Low selector relay",cat:"Relays and switches",w:80,h:70,ports:[["M",10,70,"M","air"],["A",30,70,"IN A","air"],["C",50,70,"IN B","air"],["B",70,70,"OUT","air"]],init:()=>({}),
 air(p,A){relay(p,A,Math.min(A.P("A"),A.P("C")))},step:relStep,draw:p=>relDraw(p,"LO SEL","lower"),diag:p=>relDiag(p,"LO")},
booster:{name:"Capacity (booster) relay 1:1",cat:"Relays and switches",w:70,h:70,ports:[["M",10,70,"M","air"],["P",35,70,"PILOT","air"],["B",60,70,"OUT","air"]],init:()=>({}),
 air(p,A){relay(p,A,A.P("P"))},step:relStep,draw:p=>relDraw(p,"1:1","repeat"),diag:p=>relDiag(p,"1:1")},
ratio:{name:"Ratio relay (sequencing)",cat:"Relays and switches",w:70,h:70,ports:[["M",10,70,"M","air"],["P",35,70,"PILOT","air"],["B",60,70,"OUT","air"]],init:()=>({start:3,span:5}),
 settings:[["start","Start point (psi)","num",0,10,0.5],["span","Pilot span (psi)","sel",[[3,"3 psi"],[5,"5 psi"]]]],
 air(p,A){const s=p.st;relay(p,A,clampv(3+12*(A.P("P")-s.start)/s.span,0,30))/* proportional on both sides of the start point (RP971A: "modulating pressure output proportional to pilot input changes"), so no step from 0 to 3 psi */},step:relStep,draw:p=>relDraw(p,"RATIO",p.st.start+"+"+p.st.span),diag:p=>relDiag(p,"RATIO")},
swr:{name:"Switching (diverting) relay",cat:"Relays and switches",w:90,h:70,ports:[["P",10,70,"PILOT","air"],["X",33,70,"NO","air"],["Y",56,70,"NC","air"],["C",80,70,"COM","air"]],init:()=>({sw:9}),
 settings:[["sw","Switch point (psi)","num",2,18,0.5]],
 air(p,A){const s=p.st;const P=A.P("P");s.on=P>=s.sw+0.5||(s.on&&P>s.sw-0.5);A.g("C",s.on?"X":"Y",60)},
 draw(p){return relBody(90)+dTx(45,26,"SWITCH",10,"middle","#e9ecee",700)+dTx(45,42,p.st.on?"COM→NO":"COM→NC",8,"middle","#9fe0b0",700)+dBarbs(p)},diag:p=>relDiag(p,"SW")},
grad:{name:"Gradual switch (minimum position)",cat:"Relays and switches",w:70,h:80,ports:[["M",15,80,"M","air"],["B",55,80,"B","air"]],init:()=>({set:6}),
 settings:[["set","Output (psig)","num",0,20,0.5]],
 air(p,A){relay(p,A,p.st.set)},step:relStep,
 draw(p){return zShade(35,78,30,3)+dBox(6,6,58,66,"url(#zSteelH)",4)+`<circle cx="35" cy="34" r="20" fill="#f7f5ee" stroke="#5f686d"/><path d="M35 34 L${35+16*Math.sin((-135+270*p.st.set/20)*Math.PI/180)} ${34-16*Math.cos((-135+270*p.st.set/20)*Math.PI/180)}" stroke="#1d2327" stroke-width="4" stroke-linecap="round"/><circle cx="35" cy="34" r="6" fill="url(#zPlasticDk)"/>`+dTx(35,66,p.st.set+" psig",9,"middle","#1d2327",700)+dBarbs(p)},
 diag(p){return `<circle cx="35" cy="38" r="22" fill="#fff" stroke="#000" stroke-width="1.5"/><path d="M20 50 L50 24" stroke="#000" stroke-width="1.5"/>`+dTx(35,74,"MIN POS",8,"middle","#000",700)}},
ip:{name:"I/P transducer (4-20 mA to 3-15 psi)",cat:"Relays and switches",w:80,h:80,ports:[["M",20,80,"M","air"],["B",60,80,"B","air"]],init:()=>({ma:12}),
 settings:[["ma","DDC signal (mA)","num",0,20,0.5]],
 air(p,A){relay(p,A,p.st.ma<3.5?0:clampv(3+12*(p.st.ma-4)/16,0,30))},step:relStep,
 draw(p){return zShade(40,78,34,3)+dBox(6,6,68,66,"url(#zCab)",4)+dLcd(14,14,52,20,p.st.ma.toFixed(1)+" mA","#1f2a22",11)+dTx(40,52,"I/P",12,"middle","#1d2327",700)+dTx(40,66,(p.st.P||0).toFixed(1)+" psig",8,"middle","#0b6e69",700)+dBarbs(p)},
 diag(){return `<rect x="10" y="14" width="60" height="50" fill="#fff" stroke="#000" stroke-width="1.5"/>`+dTx(40,44,"I/P",14,"middle","#000",700)}},
pe:{name:"PE switch (pneumatic-electric)",cat:"Relays and switches",w:80,h:90,ports:[["P",40,90,"AIR","air"],["W",20,0,"NO (R-W)","eo"],["Bk",60,0,"NC (R-B)","eo"]],init:()=>({sp:10,diff:2,on:false}),
 settings:[["sp","Setpoint: breaks R-W on fall to (psi)","num",2,20,0.5],["diff","Differential (psi)","num",1,24,0.5]],
 step(p,S){const s=p.st;const P=S.P("P");let sp=s.sp;if(s.fault==="peSet")sp=s.sp+8;if(P>=sp+s.diff)s.on=true;else if(P<=sp)s.on=false;s.P=P},
 eo(p){return {W:p.st.on,Bk:!p.st.on}},
 draw(p){const s=p.st;return zShade(40,88,34,3)+dBox(8,8,64,72,"url(#zSteel)",3,"#4d555a")+dScrew(20,13,3.2,true)+dScrew(60,13,3.2,true)+`<rect x="14" y="19" width="52" height="22" rx="2" fill="#2a2f33"/>`+dScrew(15,61,2.4)+dScrew(65,61,2.4)+`<ellipse cx="40" cy="80" rx="15" ry="4" fill="url(#zSteel)" stroke="#4d555a" stroke-width=".6"/>`+dTx(40,34,s.on?"R-W MADE":"R-B MADE",9,"middle",s.on?"#9fe0b0":"#f2c84a",700)+
  dTx(40,54,"SET "+s.sp+" +"+s.diff+" psi",8,"middle","#1d2327",700)+dTx(40,68,(s.P||0).toFixed(1)+" psig",8,"middle","#0b6e69",700)+`<rect x="36" y="80" width="8" height="10" fill="url(#zBrass)"/>`},
 diag(p){return `<rect x="10" y="14" width="60" height="62" fill="#fff" stroke="#000" stroke-width="1.5"/>`+dTx(40,48,"PE",16,"middle","#000",700)}},
ep:{name:"EP valve (3-way solenoid air valve)",cat:"Relays and switches",w:80,h:80,ports:[["E",40,0,"COIL","ei"],["NC",12,80,"NC","air"],["C",40,80,"COM","air"],["NO",68,80,"NO/EXH","air"]],init:()=>({}),
 air(p,A){const on=p.st.ein&&p.st.fault!=="epCoil";if(on)A.g("C","NC",60);else{A.g("C","NO",60);if(!A.linked("NO"))A.g("NO","atm",60)}},
 step(p,S){p.st.ein=S.E("E")},
 draw(p){const on=p.st.ein&&p.st.fault!=="epCoil";return zShade(40,78,30,3)+`<rect x="22" y="6" width="36" height="34" rx="4" fill="url(#zPlasticDk)" stroke="#000"/>`+dTx(40,27,on?"ON":"OFF",9,"middle",on?"#9fe0b0":"#c4cacf",700)+
  `<rect x="10" y="44" width="60" height="24" rx="3" fill="url(#zBrass)" stroke="#5e400e"/>`+dTx(40,60,on?"COM↔NC":"COM↔NO",8,"middle","#3a2a08",700)+dBarbs(p)},
 diag(p){return `<rect x="14" y="40" width="52" height="26" fill="#fff" stroke="#000" stroke-width="1.5"/><path d="M40 40 V14" stroke="#000"/><rect x="28" y="6" width="24" height="14" fill="#fff" stroke="#000"/>`+dTx(40,58,"EP",11,"middle","#000",700)}},
clock:{name:"Time clock / occupancy switch",cat:"Relays and switches",w:70,h:70,ports:[["O",35,0,"OUT","eo"]],init:()=>({occ:true}),
 settings:[["occ","Contact","sel",[[true,"Closed (output live)"],[false,"Open"]]]],eo(p){return {O:!!p.st.occ}},
 draw(p){return zShade(35,68,28,3)+dBox(6,6,58,58,"url(#zSteelH)",4)+`<circle cx="35" cy="32" r="18" fill="#f7f5ee" stroke="#5f686d"/><path d="M35 32 L35 18 M35 32 L44 36" stroke="#1d2327" stroke-width="2"/>`+dTx(35,60,p.st.occ?"CLOSED":"OPEN",8,"middle",p.st.occ?"#1e7a3a":"#a8461a",700)},
 diag(){return `<circle cx="35" cy="34" r="22" fill="#fff" stroke="#000" stroke-width="1.5"/><path d="M35 34 V18 M35 34 L46 38" stroke="#000"/>`}},

/* ------------------------------ VALVES AND DAMPERS ------------------------------ */
v2:{name:"2-way valve with pneumatic actuator",cat:"Valves and dampers",w:90,h:110,ports:[["A",45,0,"A","air"],["M",80,22,"M (pos.)","air"],["CH",null,null,"","air"],["W1",0,90,"","water"],["W2",90,90,"","water"]],vol:{A:30,CH:30},
 init:()=>({normal:"NO",spring:"4-8",pos:false,pstart:3,pspan:12,x:0,open:1}),
 settings:[["normal","Normal position (no air)","sel",[["NO","Normally open (NO)"],["NC","Normally closed (NC)"]]],["spring","Spring range (psi)","sel",Object.keys(SPRINGS).map(k=>[k,k.replace("-"," to ")])],["pos","Positioner","sel",[[false,"None"],[true,"Pilot positioner fitted"]]],["pstart","Positioner start (psi)","num",0,12,0.5],["pspan","Positioner span (psi)","sel",[[3,"3 psi"],[4,"4 psi"],[5,"5 psi"],[10,"10 psi"],[12,"12 psi"]]]],
 air(p,A){actAir(p,A)},step:actStep,
 water(p,W){W.g("W1","W2",0.002+1.6*Math.pow(p.st.open??1,1.2))},
 draw(p){const s=p.st;return zShade(45,106,40,4)+dGlobe(45,90,90,false)+dActuator(45,6,62,s.x,{pos:s.pos,bon:67,tx:s.normal})+dTag(61,52,s.spring+" psig",7,"start")+dTag(61,63,pct(s.open??1)+" open",7,"start",(s.open??1)>.02?"#a8461a":"#3b4449")+dStub(p)},
 diag(p){return `<path d="M15 76 L45 90 L15 104 Z M75 76 L45 90 L75 104 Z" fill="#fff" stroke="#000" stroke-width="1.5"/><path d="M45 90 V36" stroke="#000" stroke-width="1.5"/><path d="M20 36 Q45 6 70 36 Z" fill="#fff" stroke="#000" stroke-width="1.5"/>`+dTx(45,30,p.st.normal,9,"middle","#000",700)+dTx(45,60,p.st.spring+" PSIG",8,"middle","#000",700)}},
v3:{name:"3-way valve (mixing or diverting)",cat:"Valves and dampers",w:110,h:130,ports:[["A",55,0,"A","air"],["M",100,22,"M (pos.)","air"],["CH",null,null,"","air"],["NC",0,96,"NC","water"],["COM",110,96,"COM","water"],["NO",55,130,"NO","water"]],vol:{A:30,CH:30},
 init:()=>({body:"mixing",lay:"std",spring:"4-8",pos:false,pstart:3,pspan:12,x:0,open:0}),
 settings:[["body","Body","sel",[["mixing","Mixing (2 in, 1 out at COM)"],["diverting","Diverting (1 in at COM, 2 out)"]]],["spring","Spring range (psi)","sel",Object.keys(SPRINGS).map(k=>[k,k.replace("-"," to ")])],["lay","Port layout","sel",[["std","NC left, COM right, NO bottom"],["swap","NO left, COM right, NC bottom"],["mir","COM left, NC right, NO bottom"],["mirswap","COM left, NO right, NC bottom"]]],["pos","Positioner","sel",[[false,"None"],[true,"Pilot positioner fitted"]]],["pstart","Positioner start (psi)","num",0,12,0.5],["pspan","Positioner span (psi)","sel",[[3,"3 psi"],[4,"4 psi"],[5,"5 psi"],[10,"10 psi"],[12,"12 psi"]]]],
 air(p,A){actAir(p,A)},step:actStep,
 water(p,W){const x=p.st.open??0;W.g("COM","NO",0.002+1.6*(1-x));W.g("COM","NC",0.002+1.6*x)},
 draw(p){const s=p.st,x=s.open??0;return zShade(55,126,46,4)+dGlobe(55,96,110,true)+dActuator(55,6,64,s.x,{pos:s.pos,bon:73,tx:s.body==="mixing"?"MIX":"DIV"})+dTag(71,52,s.spring+" psig",7,"start")+
  dTag(71,62,"NO "+pct(1-x),7,"start")+dTag(71,72,"NC "+pct(x),7,"start")+dStub(p)},
 diag(p){return `<path d="M20 82 L55 96 L20 110 Z M90 82 L55 96 L90 110 Z M41 130 L55 96 L69 130 Z" fill="#fff" stroke="#000" stroke-width="1.5"/><path d="M55 96 V36" stroke="#000" stroke-width="1.5"/><path d="M30 36 Q55 6 80 36 Z" fill="#fff" stroke="#000" stroke-width="1.5"/>`+dTx(55,64,p.st.body==="mixing"?"MIX":"DIV",9,"middle","#000",700)+(()=>{const L=V3LAY[p.st.lay]||V3LAY.std;return Object.entries(L).map(([k,v])=>dTx(v[1]>120?72:v[0]?100:12,v[1]>120?126:80,k==="COM"?"C":k,9,v[1]>120?"start":v[0]?"end":"start","#000",700)).join("")})()}},
damper:{name:"Damper with piston actuator",cat:"Valves and dampers",w:110,h:120,ports:[["D1",0,72,"","duct"],["D2",110,72,"","duct"],["A",20,0,"A","air"],["M",50,0,"M (pos.)","air"],["CH",null,null,"","air"]],vol:{A:90,CH:90},
 init:()=>({normal:"NC",spring:"8-13",pos:false,pstart:3,pspan:12,x:0,open:0,style:"damper",stuckAt:0}),
 settings:[["normal","Normal position (no air)","sel",[["NC","Normally closed (NC)"],["NO","Normally open (NO)"]]],["spring","Spring range (psi)","sel",[["3-7","3 to 7"],["5-10","5 to 10"],["8-13","8 to 13"],["11-15","11 to 15"]]],["style","Style","sel",[["damper","Opposed-blade damper"],["vav","VAV box damper"]]],["pos","Positioner","sel",[[false,"None"],[true,"Pilot positioner fitted"]]],["pstart","Positioner start (psi)","num",0,12,0.5],["pspan","Positioner span (psi)","sel",[[3,"3 psi"],[4,"4 psi"],[5,"5 psi"],[10,"10 psi"],[12,"12 psi"]]]],
 air(p,A){actAir(p,A)},step:actStep,
 duct(p,D){D.g("D1","D2",40+3000*Math.pow(p.st.open??0,1.5))},
 draw(p){const s=p.st,o=s.open??0;const vav=s.style==="vav";return zShade(55,118,52,4)+`<rect x="0" y="44" width="110" height="56" fill="url(#zSteelH)" stroke="#6f787e"/>`+(vav?`<rect x="10" y="40" width="90" height="64" rx="3" fill="url(#zCab)" stroke="#4d555a"/>`:"")+dDamper(30,48,50,48,o,vav?1:4)+
  `<rect x="6" y="6" width="44" height="12" rx="6" fill="url(#zAlu)" stroke="#5f686d"/><rect x="${44+s.x*10}" y="10" width="${10+s.x*0}" height="4" fill="url(#zSteel)"/><path d="M${54+s.x*10} 12 L58 46" stroke="#5f686d" stroke-width="2.5"/>`+(s.pos?`<rect x="54" y="2" width="14" height="14" rx="2" fill="url(#zPlasticDk)"/>`:"")+
  dTag(72,24,s.normal+" "+s.spring+" psig",7,"start")+dTag(72,35,pct(o)+" open",7,"start")+(vav?dTag(55,114,"VAV",8):"")},
 diag(p){return `<path d="M0 50 H110 M0 94 H110" stroke="#000" stroke-width="1.5"/>${[0,1,2,3].map(i=>`<path d="M48 ${57+i*10} L62 ${i%2?51+i*10:63+i*10}" stroke="#000" stroke-width="2"/>`).join("")}<rect x="8" y="6" width="40" height="14" fill="#fff" stroke="#000"/>`+dTx(80,24,p.st.normal,9,"start","#000",700)+dTx(80,36,p.st.spring+" PSIG",8,"start","#000",700)}},

/* ------------------------------ HYDRONIC ------------------------------ */
boiler:{name:"Hot water boiler",cat:"Hydronic",w:120,h:140,ports:[["S",120,30,"SUPPLY","water"],["R",120,112,"RETURN","water"],["E",30,0,"ENABLE","ei"]],init:()=>({hoa:"hand",sp:180,diff:10,cap:150000,Tb:70,fire:false,lock:false}),
 settings:[["hoa","Burner switch","sel",[["hand","Hand (always enabled)"],["auto","Auto (ENABLE input)"],["off","Off"]]],["sp","Aquastat (°F)","num",100,220,1],["cap","Capacity (Btu/h)","num",20000,500000,10000]],
 water(p,W){W.g("S","R",2,{src:p})},
 step(p,S,dt){const s=p.st;const en=s.hoa==="hand"||(s.hoa==="auto"&&S.E("E"));if(s.Tb>=210)s.lock=true;if(s.fault==="boilerLock")s.lock=true;
  if(!en||s.lock)s.fire=false;else if(s.Tb<=s.sp-s.diff/2)s.fire=true;else if(s.Tb>=s.sp+s.diff/2)s.fire=false;
  const Qw=S.Qsrc(p);s.Tb+=((s.fire?s.cap:0)-Qw-40*(s.Tb-70))/400*dt/3600;s.en=en},
 draw(p){const s=p.st;return zShade(60,136,58,5)+dBox(6,10,100,122,"url(#zCab)",4)+`<rect x="16" y="22" width="80" height="40" rx="2" fill="#1d2327"/>`+(s.fire?`<path d="M30 60 q6 -24 12 -6 q4 -18 10 -2 q6 -22 12 0 q4 -16 10 0 q6 -20 8 4 Z" fill="url(#zFlame)"/>`:"")+
  dLcd(26,72,60,18,Math.round(s.Tb)+"°F",s.lock?"#a8461a":"#1f2a22",11)+dTx(56,104,s.lock?"LOCKOUT":s.fire?"FIRING":s.en?"STANDBY":"OFF",9,"middle",s.lock?"#b0281a":s.fire?"#a8461a":"#3b4449",700)+dTx(56,120,"BOILER",9,"middle","#1d2327",700)+dStub(p)},
 diag(p){return `<rect x="10" y="12" width="96" height="118" fill="#fff" stroke="#000" stroke-width="1.5"/>`+dTx(58,70,"HW",14,"middle","#000",700)+dTx(58,88,"BOILER",12,"middle","#000",700)+dTx(116,24,"S",9,"end","#000",700)+dTx(116,106,"R",9,"end","#000",700)}},
conv:{name:"HW converter (steam to water)",cat:"Hydronic",w:150,h:90,ports:[["S",150,24,"SUPPLY","water"],["R",150,70,"RETURN","water"]],init:()=>({sp:180,cap:300000,Tb:70}),
 settings:[["sp","Steam valve holds (°F)","num",100,220,1]],
 water(p,W){W.g("S","R",2,{src:p})},
 step(p,S,dt){const s=p.st;const Q=s.cap*clampv((s.sp-s.Tb)/6,0,1);s.Q=Q;s.Tb+=(Q-S.Qsrc(p)-30*(s.Tb-70))/300*dt/3600},
 draw(p){const s=p.st;return zShade(75,88,72,4)+`<rect x="14" y="16" width="112" height="62" rx="31" fill="url(#zSteelH)" stroke="#5f686d"/><rect x="118" y="10" width="10" height="74" rx="2" fill="url(#zSteel)" stroke="#5f686d"/>`+
  `<rect x="40" y="2" width="12" height="14" fill="url(#zSteel)"/>`+dLcd(44,36,56,18,Math.round(s.Tb)+"°F","#1f2a22",11)+dTx(72,70,"CONVERTER",8,"middle","#1d2327",700)+dStub(p)},
 diag(){return `<rect x="14" y="16" width="112" height="62" rx="31" fill="#fff" stroke="#000" stroke-width="1.5"/>`+dTx(70,44,"HW",11,"middle","#000",700)+dTx(70,60,"CONVERTER",10,"middle","#000",700)}},
chiller:{name:"Chiller (chilled water)",cat:"Hydronic",w:160,h:100,ports:[["S",160,26,"SUPPLY","water"],["R",160,80,"RETURN","water"],["E",30,0,"ENABLE","ei"]],init:()=>({hoa:"hand",sp:44,cap:120000,Tb:70,run:false}),
 settings:[["hoa","Chiller switch","sel",[["hand","Hand (always enabled)"],["auto","Auto (ENABLE input)"],["off","Off"]]],["sp","Leaving water (°F)","num",38,55,1]],
 water(p,W){W.g("S","R",2,{src:p})},
 step(p,S,dt){const s=p.st;const en=s.hoa==="hand"||(s.hoa==="auto"&&S.E("E"));const fl=S.flow(p)>0.5;s.run=en&&fl&&s.Tb>s.sp-1;const Q=s.run?-s.cap*clampv((s.Tb-s.sp)/4,0,1):0;s.Tb+=(Q-S.Qsrc(p)-20*(s.Tb-75))/400*dt/3600;s.en=en;s.fl=fl},
 draw(p){const s=p.st;return zShade(80,98,78,4)+dBox(6,8,148,84,"url(#zCab)",4)+`<rect x="16" y="18" width="70" height="40" fill="url(#zGrille)"/><rect x="96" y="18" width="48" height="28" rx="2" fill="#1d2327"/>`+dTx(120,37,Math.round(s.Tb)+"°F",11,"middle","#8fc3ff",700)+
  dTx(120,70,s.run?"RUNNING":s.en&&!s.fl?"NO FLOW":s.en?"SATISFIED":"OFF",9,"middle",s.run?"#1e7a3a":s.en&&!s.fl?"#a8461a":"#3b4449",700)+dTx(50,80,"CHILLER",9,"middle","#1d2327",700)+dStub(p)},
 diag(){return `<rect x="8" y="10" width="144" height="80" fill="#fff" stroke="#000" stroke-width="1.5"/>`+dTx(80,46,"CW",13,"middle","#000",700)+dTx(80,64,"CHILLER",11,"middle","#000",700)}},
pump:{name:"Circulator pump",cat:"Hydronic",w:80,h:70,ports:[["IN",0,46,"IN","water"],["OUT",80,46,"OUT","water"],["E",40,0,"ENABLE","ei"]],init:()=>({hoa:"hand",run:false,ang:0}),
 settings:[["hoa","Pump switch","sel",[["hand","Hand (always on)"],["auto","Auto (ENABLE input)"],["off","Off"]]]],
 water(p,W){if(p.st.run)W.pump("IN","OUT",20,0.6);else W.g("IN","OUT",0.02)},
 step(p,S){const s=p.st;s.run=(s.hoa==="hand"||(s.hoa==="auto"&&S.E("E")))&&s.fault!=="pump";if(s.run)s.ang=(s.ang+30)%360},
 draw(p){const s=p.st;return zShade(40,68,34,3)+`<rect x="0" y="40" width="80" height="12" fill="url(#zSteelH)"/><circle cx="40" cy="46" r="20" fill="url(#zBlue)" stroke="#1a2c3d"/><g transform="rotate(${s.ang||0} 40 46)"><path d="M40 32 V60 M26 46 H54" stroke="#9fc3e6" stroke-width="3"/></g>`+
  `<rect x="26" y="8" width="28" height="18" rx="3" fill="url(#zMotor)" stroke="#2b3236"/>`+dTag(40,66,s.run?"RUN":"OFF",7,"middle",s.run?"#1e7a3a":"#5b666d")},
 diag(){return `<circle cx="40" cy="46" r="20" fill="#fff" stroke="#000" stroke-width="1.5"/><path d="M30 34 L58 46 L30 58" fill="none" stroke="#000" stroke-width="1.5"/>`}},
fcoil:{name:"Fan coil / coil in the room",cat:"Hydronic",w:120,h:70,ports:[["W1",0,50,"IN","water"],["W2",120,50,"OUT","water"]],init:()=>({ua:500,Q:0}),
 water(p,W){W.g("W1","W2",1.2,{room:p,ua:p.st.ua})},
 draw(p){const Q=p.st.Q||0;return zShade(60,68,56,3)+dBox(6,8,108,52,"url(#zPlastic)",4,"#8f887a")+`<rect x="14" y="14" width="92" height="22" fill="url(#zFins)"/><rect x="14" y="40" width="92" height="12" fill="url(#zGrille)"/>`+
  dTx(60,30,(Q>=0?"+":"")+Math.round(Q/1000)+"k Btu/h",9,"middle",Q>500?"#a8461a":Q<-500?"#1d4f9a":"#3b4449",700)+dStub(p)},
 diag(){return `<rect x="10" y="14" width="100" height="44" fill="#fff" stroke="#000" stroke-width="1.5"/><path d="M14 36 l8 -14 l8 28 l8 -28 l8 28 l8 -28 l8 28 l8 -28 l8 28 l8 -28 l8 28 l8 -14" fill="none" stroke="#000"/>`}},
baseboard:{name:"Baseboard / radiator",cat:"Hydronic",w:140,h:40,ports:[["W1",0,26,"","water"],["W2",140,26,"","water"]],init:()=>({ua:200,Q:0}),
 water(p,W){W.g("W1","W2",1.2,{room:p,ua:p.st.ua})},
 draw(p){return zShade(70,38,66,3)+`<rect x="6" y="10" width="128" height="24" rx="2" fill="url(#zSteelH)" stroke="#6f787e"/>${Array.from({length:14},(_,i)=>`<line x1="${12+i*9}" y1="14" x2="${12+i*9}" y2="30" stroke="#8b949a"/>`).join("")}`+dStub(p)},
 diag(){return `<rect x="6" y="10" width="128" height="24" fill="#fff" stroke="#000" stroke-width="1.5"/>${Array.from({length:8},(_,i)=>`<line x1="${16+i*15}" y1="10" x2="${16+i*15}" y2="34" stroke="#000"/>`).join("")}`}},
coil:{name:"Duct coil (hot or chilled water)",cat:"Hydronic",w:90,h:110,ports:[["D1",0,60,"","duct"],["D2",90,60,"","duct"],["W1",30,110,"IN","water"],["W2",60,110,"OUT","water"]],init:()=>({Q:0}),
 duct(p,D){D.g("D1","D2",3000,{coilA:p})},water(p,W){W.g("W1","W2",1.2,{coilW:p})},
 draw(p){const Q=p.st.Q||0;return `<rect x="0" y="30" width="90" height="60" fill="url(#zSteelH)" stroke="#6f787e"/><rect x="18" y="26" width="54" height="68" fill="url(#zFins)" stroke="#5f686d"/>`+
  `<path d="M30 94 V104 M60 94 V104" stroke="url(#zCuV)" stroke-width="6"/>`+dTag(45,20,(Q>=0?"+":"")+Math.round(Q/1000)+"k Btu/h",7,"middle",Q>500?"#a8461a":Q<-500?"#1d4f9a":"#3b4449",700)+dStub(p)},
 diag(){return `<rect x="0" y="34" width="90" height="52" fill="#fff" stroke="#000"/><path d="M45 30 V90 M30 36 L60 84" stroke="#000" stroke-width="1.5"/>`}},
tee:{name:"Pipe tee",cat:"Hydronic",w:40,h:40,ports:[["A",0,20,"","water"],["B",40,20,"","water"],["C",20,40,"","water"]],init:()=>({up:false}),
 settings:[["up","Branch","sel",[[false,"Down"],[true,"Up"]]]],
 water(p,W){W.g("A","B",50);W.g("A","C",50);W.g("B","C",50)},
 draw(p){return `<rect x="14" y="${p.st.up?0:20}" width="12" height="20" fill="url(#zSteel)" stroke="#6f787e"/><rect x="0" y="14" width="40" height="12" fill="url(#zSteelH)" stroke="#6f787e"/>`+zShade(20,40,18,3)},
 diag(p){return `<path d="M0 20 H40 M20 20 V${p.st.up?0:40}" stroke="#000" stroke-width="3"/><circle cx="20" cy="20" r="3"/>`}},
exptank:{name:"Expansion tank",cat:"Hydronic",w:50,h:80,ports:[["W",25,80,"","water"]],init:()=>({}),
 water(p,W){W.g("W","gnd",0.001)},
 draw(){return zShade(25,62,20,3)+`<rect x="6" y="4" width="38" height="56" rx="16" fill="#c9cfd4" stroke="#5f686d"/><rect x="20" y="60" width="10" height="20" fill="url(#zSteel)"/>`},
 diag(){return `<rect x="6" y="4" width="38" height="56" rx="16" fill="#fff" stroke="#000" stroke-width="1.5"/>`+dTx(25,36,"ET",10,"middle","#000",700)}},
thermo:{name:"Pipe thermometer",cat:"Hydronic",w:40,h:60,ports:[["W",20,60,"","water"]],init:()=>({}),
 step(p,S){p.st.T=S.Tw("W")},draw(p){return dGauge(20,22,16,(p.st.T||0)-0,240,"°F")+`<rect x="17" y="40" width="6" height="20" fill="url(#zSteel)"/>`+dTag(20,4,Math.round(p.st.T||0)+"°F",7)},
 diag(){return `<circle cx="20" cy="24" r="14" fill="#fff" stroke="#000" stroke-width="1.5"/>`+dTx(20,28,"TI",9,"middle","#000",700)}},

/* ------------------------------ AIR SIDE ------------------------------ */
fan:{name:"Supply fan",cat:"Air side",w:110,h:110,ports:[["D1",0,66,"IN","duct"],["D2",110,66,"OUT","duct"],["E",30,0,"START","ei"],["AUX",80,0,"AUX","eo"]],init:()=>({hoa:"hand",run:false,ang:0}),
 settings:[["hoa","Starter","sel",[["hand","Hand (always on)"],["auto","Auto (START input)"],["off","Off"]]]],
 duct(p,D){if(p.st.run)D.pump("D1","D2",1.5,1333);else D.g("D1","D2",30)},
 step(p,S){const s=p.st;s.run=(s.hoa==="hand"||(s.hoa==="auto"&&S.E("E")));if(s.run)s.ang=(s.ang+40)%360},eo(p){return {AUX:p.st.run}},
 draw(p){const s=p.st;return zShade(55,108,50,4)+`<rect x="0" y="36" width="110" height="60" fill="url(#zSteelH)" stroke="#6f787e"/><circle cx="55" cy="66" r="28" fill="url(#zInside)" stroke="#111"/><g transform="rotate(${s.ang||0} 55 66)">${[0,1,2,3,4].map(i=>`<path d="M55 66 C46 56 48 44 56 40 C62 46 60 58 55 66 Z" fill="url(#zAlu)" stroke="#5f686d" stroke-width=".5" transform="rotate(${i*72} 55 66)"/>`).join("")}</g><circle cx="55" cy="66" r="6" fill="url(#zMotor)"/>`+
  `<rect x="18" y="10" width="40" height="22" rx="3" fill="url(#zPlasticDk)" stroke="#000"/>`+dTx(38,25,s.run?"RUN":"OFF",9,"middle",s.run?"#9fe0b0":"#c4cacf",700)},
 diag(){return `<rect x="0" y="40" width="110" height="52" fill="#fff" stroke="#000"/><circle cx="55" cy="66" r="22" fill="#fff" stroke="#000" stroke-width="1.5"/><path d="M45 54 L70 66 L45 78" fill="none" stroke="#000" stroke-width="1.5"/>`}},
louver:{name:"Outdoor louver (intake or exhaust)",cat:"Air side",w:60,h:90,ports:[["D",60,48,"","duct"]],init:()=>({}),
 duct(p,D){D.g("D","gnd",4000)},
 draw(){return zShade(30,88,26,3)+`<rect x="4" y="4" width="44" height="82" fill="url(#zSteel)" stroke="#5f686d"/>${Array.from({length:8},(_,i)=>`<path d="M8 ${12+i*9} L44 ${18+i*9}" stroke="#4d555a" stroke-width="3"/>`).join("")}<rect x="48" y="20" width="12" height="56" fill="url(#zSteelH)"/>`},
 diag(){return `<rect x="4" y="4" width="44" height="82" fill="#fff" stroke="#000" stroke-width="1.5"/>${Array.from({length:6},(_,i)=>`<path d="M8 ${14+i*12} L44 ${20+i*12}" stroke="#000"/>`).join("")}`}},
afilter:{name:"Duct filter",cat:"Air side",w:60,h:90,ports:[["D1",0,48,"","duct"],["D2",60,48,"","duct"]],init:()=>({}),
 duct(p,D){D.g("D1","D2",p.st.fault==="dirty"?500:3000)},
 draw(){return `<rect x="0" y="18" width="60" height="60" fill="url(#zSteelH)" stroke="#6f787e"/><rect x="18" y="12" width="24" height="72" fill="url(#zPleat)" stroke="#7d6b45"/>`},
 diag(){return `<rect x="0" y="22" width="60" height="52" fill="#fff" stroke="#000"/><path d="M20 22 L30 74 L40 22" fill="none" stroke="#000"/>`}},
dthermo:{name:"Duct thermometer",cat:"Air side",w:40,h:60,ports:[["D",20,60,"","duct"]],init:()=>({}),
 step(p,S){p.st.T=S.Ta("D")},draw(p){return dGauge(20,22,16,p.st.T||0,140,"°F")+`<rect x="17" y="40" width="6" height="20" fill="url(#zSteel)"/>`+dTag(20,4,Math.round(p.st.T||0)+"°F",7)},
 diag(){return `<circle cx="20" cy="24" r="14" fill="#fff" stroke="#000" stroke-width="1.5"/>`+dTx(20,28,"TI",9,"middle","#000",700)}},
room:{name:"Room (zone)",cat:"Air side",w:320,h:220,ports:[["SA",0,60,"SUPPLY AIR","duct"],["RA",0,170,"RETURN","duct"],["RM",null,null,"","duct"]],init:()=>({T:66,loss:400,gain:2000}),
 settings:[["loss","Heat loss to outdoors (Btu/h per °F)","num",0,2000,25],["gain","People, lights, sun (Btu/h)","num",0,40000,500],["T","Room temperature now (°F)","num",40,100,0.5]],
 duct(p,D){D.g("SA","RM",4000,{roomIn:p});D.g("RA","RM",4000);D.g("RM","gnd",150)},
 draw(p){const s=p.st;const c=s.T>76?"#d23a26":s.T<66?"#2f6fd6":"#1e9a4a";return `<rect x="0" y="0" width="${T.room.w}" height="${T.room.h}" fill="rgba(168,154,133,.10)" stroke="#a89a85" stroke-width="2" stroke-dasharray="8 4"/><path d="M0 ${T.room.h} H${T.room.w}" stroke="#8a7f70" stroke-width="4"/>`+
  dTx(T.room.w-10,26,s.T.toFixed(1)+"°F",22,"end",c,700)+dTx(T.room.w-10,42,"ROOM",10,"end","#8a7f70",700)+(s.Qair?dTx(T.room.w-10,58,"air "+(s.Qair>0?"+":"")+Math.round(s.Qair/1000)+"k Btu/h",8,"end","#5b666d",600):"")},
 diag(p){return `<rect x="0" y="0" width="${T.room.w}" height="${T.room.h}" fill="none" stroke="#000" stroke-width="1" stroke-dasharray="8 4"/>`+dTx(T.room.w-10,24,"ZONE",11,"end","#000",700)}}
};
/* bleed-type transmitter: 3 to 15 psi over its range, fed through a 0.007 in. restriction (T-5210) */
function xmtrAir(p,A,tv){const r=XRANGES[p.st.rng]||[50,100];p.st.tv=tv;let want=3+12*(tv-r[0])/(r[1]-r[0]);want=clampv(want,0.5,19.5);if(p.st.fault==="xmtr")want=0.2;
 A.g("B","atm",clampv(G_R7*(NOMAIN/want-1),0,120))}
/* nonbleed relay: output follows a target, limited by main air, fed from M (RP972A: 0.039 scfm at 1 psi droop, about 67 scim per psi) */
function relay(p,A,want){p.st.want=want;A.src("B",Math.min(Math.max(0,want),Math.max(0,A.P("M")-0.2)),67,"M")}
function relStep(p,S){p.st.P=S.P("B")}
const relBody=w=>zShade(w/2,62,w/2-6,3)+`<rect x="6" y="6" width="${w-12}" height="52" rx="10" fill="url(#zPlasticDk)" stroke="#000" filter="url(#zShadow)"/><rect x="10" y="10" width="${w-20}" height="8" rx="4" fill="rgba(255,255,255,.12)"/>`;
function relDraw(p,t,s){const w=T[p.type].w;return relBody(w)+dTx(w/2,28,t,11,"middle","#e9ecee",700)+dTx(w/2,41,s,8,"middle","#c4cacf",600)+dTx(w/2,53,(p.st.P||0).toFixed(1)+" psig",8,"middle","#9fe0b0",700)+dBarbs(p)}
function relDiag(p,t){const w=T[p.type].w;return `<circle cx="${w/2}" cy="32" r="24" fill="#fff" stroke="#000" stroke-width="1.5"/>`+dTx(w/2,36,t,10,"middle","#000",700)}
const CATS=["Air supply","Controllers","Relays and switches","Valves and dampers","Hydronic","Air side"];
