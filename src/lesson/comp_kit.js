/* ============ Carlyle 06D kit: compressor model and drawings shared by the 06D page and its lessons ============ */
const C6={};
C6.BORE=2;C6.RPM=1750;
/* [model, hp, cfm at 1750 rpm, cylinders, stroke in., oil pints, weight lb] from the Carlyle service guide, section 3.1 */
C6.MODELS=[["06DM808",3,8.0,2,"1-1/4",3,160],["06DR109",2,8.7,2,"1-3/8",3,null],["06DR013",3,13.0,4,"1",4.5,230],["06DM316 / 06DR316",5,15.9,4,"1-1/4",4.5,235],["06DR718",5,18.3,4,"1-7/16",5.5,250],["06DR820",6.5,20.0,4,"1-9/16",5.5,260]];
C6.cfm=(n,stroke,rpm)=>n*Math.PI/4*C6.BORE*C6.BORE*stroke*(rpm||C6.RPM)/1728;
/* clearance volume (typical for a reed-valve recip, not a Carlyle figure) and the re-expansion exponent */
C6.CL=0.045;C6.NX=1.12;
C6.ve=CR=>Math.max(0.15,(1-C6.CL*(Math.pow(CR,1/C6.NX)-1))*0.97);
/* one cylinder at crank angle th (0 = top dead center). Pressure in units of suction pressure. */
C6.pv=(th,CR)=>{const t=((th%(2*Math.PI))+2*Math.PI)%(2*Math.PI),x=(1-Math.cos(t))/2,V=C6.CL+x;let p,ph;
 if(t<Math.PI){p=CR*Math.pow(C6.CL/V,C6.NX);if(p>1)ph="reexp";else{p=1;ph="suction"}}
 else{p=Math.pow((1+C6.CL)/V,C6.NX);if(p<CR)ph="comp";else{p=CR;ph="disch"}}
 return {x,V,p,ph,f:CR>1?(p-1)/(CR-1):0}};
C6.PHASE={reexp:"Re-expansion: trapped gas expands, both valves shut",suction:"Suction: the suction reed is open, the cylinder fills",comp:"Compression: both valves shut, pressure climbs",disch:"Discharge: the discharge reed is open, gas leaves"};
/* published suction cut-off steps: [capacity, power] as a fraction of full load */
C6.STEP={"4-2":[0.49,0.57],"6-4":[0.67,0.71],"6-2":[0.32,0.46]};
/* running compressor. o: {n, Te (SST °F), Tc (SCT °F), sh (superheat at the compressor), cyl, stroke, loaded (cylinders), flow (0..1 valve health)} */
C6.run=o=>{const n=o.n||"R-404A",cyl=o.cyl||4,stroke=o.stroke||1.25,ld=o.loaded||cyl;
 const c=RF.cycle(n,{Te:o.Te,Tc:o.Tc,sh:o.sh??40,sc:5,eff:0.7});
 const CR=c.Pd/c.Ps,ve=C6.ve(CR),disp=C6.cfm(cyl,stroke),st=ld<cyl?C6.STEP[cyl+"-"+ld]:[1,1];
 const m0=disp*ve*(o.flow??1)/c.v1,m=m0*st[0];           // lb/min
 const cap=m*60*c.NRE,W=m0*60*c.HOC/3.412/0.86*st[1];
 const dTm=0.14*W*3.412/Math.max(1,m*60*0.2);   // motor heat picked up by the suction gas
 return {c,n,CR,ve,disp,act:disp*ve*(o.flow??1)*st[0],m,cap,tons:cap/12000,W,dTm,T2:c.T2+dTm+(1-(o.flow??1))*160,Ps:c.Ps,Pd:c.Pd,psig:c.Ps-14.7,pdig:c.Pd-14.7,ld,cyl}};
/* ---------- shared paint ---------- */
C6.defs=()=>`<defs>
<pattern id="c6h" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#9aa3a9"/><path d="M0 0V7" stroke="#7c868c" stroke-width="1.6"/></pattern>
<pattern id="c6h2" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="6" height="6" fill="#7d878d"/><path d="M0 0V6" stroke="#636d73" stroke-width="1.4"/></pattern>
<pattern id="c6lam" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#5d666c"/><path d="M0 0V4" stroke="#3f474c" stroke-width="1.2"/></pattern>
<pattern id="c6mesh" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#c9cfd3"/><path d="M0 0H4M0 0V4" stroke="#6c757b" stroke-width=".9"/></pattern>
<linearGradient id="c6shaft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d767c"/><stop offset=".3" stop-color="#eef1f3"/><stop offset=".55" stop-color="#b9c1c6"/><stop offset="1" stop-color="#565f65"/></linearGradient>
<linearGradient id="c6pis" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d969c"/><stop offset=".28" stop-color="#f1f3f4"/><stop offset=".6" stop-color="#c3cacf"/><stop offset="1" stop-color="#737c82"/></linearGradient>
<linearGradient id="c6rod" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9b9486"/><stop offset=".35" stop-color="#e6e0d2"/><stop offset="1" stop-color="#8a8375"/></linearGradient>
<linearGradient id="c6cu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e09a5c"/><stop offset=".5" stop-color="#b8693a"/><stop offset="1" stop-color="#7d4423"/></linearGradient>
<linearGradient id="c6cuH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a4d28"/><stop offset=".35" stop-color="#eaa66a"/><stop offset="1" stop-color="#8a4d28"/></linearGradient>
<linearGradient id="c6rot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#565f65"/><stop offset=".3" stop-color="#c9cfd3"/><stop offset=".6" stop-color="#8e979d"/><stop offset="1" stop-color="#4a5257"/></linearGradient>
<linearGradient id="c6brz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a6a2a"/><stop offset=".4" stop-color="#e3c173"/><stop offset="1" stop-color="#7b5c20"/></linearGradient>
<linearGradient id="c6oil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e5b53a" stop-opacity=".85"/><stop offset="1" stop-color="#9a6a10" stop-opacity=".95"/></linearGradient>
<linearGradient id="c6iron" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b949a"/><stop offset="1" stop-color="#555e64"/></linearGradient>
<linearGradient id="c6ironH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6a7379"/><stop offset=".3" stop-color="#aab2b7"/><stop offset="1" stop-color="#555e64"/></linearGradient>
<linearGradient id="c6box" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6dbde"/><stop offset="1" stop-color="#9ea7ad"/></linearGradient>
<radialGradient id="c6glass" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#8fa3ad" stop-opacity=".3"/></radialGradient>
</defs>`;
C6.uniq=s=>{const u=K.uid("q");return s.replace(/(id="|url\(#)c6/g,"$1"+u)};
C6.wrap=s=>C6.uniq(C6.defs()+s);
C6.SUC="#2f6fd6";C6.DIS="#d23a26";
C6.mix=f=>{f=Math.max(0,Math.min(1,f));const a=[47,111,214],b=[210,58,38];return `rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*f)).join(",")})`};
C6.hex=(x,y,w,h)=>`<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="1.2" fill="#3f474c"/><rect x="${x-w/2+w*0.3}" y="${y-h/2}" width="${w*0.4}" height="${h}" fill="#7d868c"/>`;
C6.lead=(t,x,y,tx,ty,a)=>`<path d="M${x} ${y} L${tx} ${ty}" stroke="var(--ink)" stroke-width="1"/><circle cx="${x}" cy="${y}" r="2.4" fill="var(--ink)"/>`+K.tag(tx+(a==="end"?-3:a==="start"?3:0),ty+(a==="end"||a==="start"?5:ty<y?-6:17),t,{a:a||"middle"});
/* a piece of a drawing, enlarged, with a thin frame. box: the part of the drawing to show, "x y w h" */
C6.zoom=(x,y,w,h,box,inner)=>`<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${box}">${inner}</svg><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="var(--panel-edge)" stroke-width="2"/>`;
/* ---------- the long cutaway: motor end on the left, pump end on the right. 720 x 380 ----------
 One bank of a 4-cylinder machine, cut through the middle of its two cylinders. Simplified, not to scale.
 o: {th crank angle, CR, gas (color the gas), oil (sight glass fraction 0..1), foam, oilpath, heater, hl (part key), labels:[keys], unl (this head has an unloader: 0 loaded, 1 unloaded), flow (animate dashes)} */
C6.CYL=[{x:400,ph:0,sx:381,dx:419},{x:510,ph:Math.PI,sx:529,dx:491}];
C6.PARTS=[
 ["sucv","Suction service valve",122,122,"Gas comes back from the evaporator here, at the motor end. Front-seat it to cut the compressor off from the low side. Its gauge port reads suction pressure."],
 ["strainer","Suction strainer",122,164,"A screen sock just inside the suction valve. It catches scale and braze flakes before they reach the motor and cylinders."],
 ["tbox","Terminal box and terminal plate",230,120,"Power comes in through sealed pins in the terminal plate. A burned or leaking plate can be changed in the field."],
 ["stator","Motor stator",210,176,"The fixed windings. Cool suction gas flows over them on its way to the cylinders, which is why low gas flow or high superheat cooks the motor."],
 ["rotor","Motor rotor",210,236,"Keyed to the end of the crankshaft, so motor and compressor share one shaft inside the sealed case. No shaft seal to leak."],
 ["main","Main bearing",338,236,"Carries the crankshaft where it passes from the motor compartment into the crankcase. Fed with oil through the drilled shaft."],
 ["crank","Crankshaft and eccentrics",455,236,"Each offset throw moves a connecting rod up and down. The shaft is drilled so the pump can push oil to every bearing."],
 ["rod","Connecting rod",400,186,"The big end rides on the crank throw, the small end on the piston pin. A slug of liquid bends or breaks it."],
 ["piston","Piston and ring",400,140,"2 in. across on current 06D models. One compression ring seals the gas. Some older ones have an oil ring too."],
 ["sreed","Suction valve (reed)",381,100,"A thin steel reed under the valve plate, located on dowel pins. It opens when cylinder pressure drops below suction pressure."],
 ["dreed","Discharge valve and stop",419,80,"A reed on top of the valve plate with a curved stop over it. It opens when cylinder pressure rises above head pressure."],
 ["plate","Valve plate",491,91,"A steel plate between the cylinders and the head. It carries the ports and the discharge valves. Replaced as an assembly."],
 ["gask","Gaskets",566,91,"One under the valve plate, one under the head. Where the head gasket crosses between suction and discharge, a burned-through spot lets hot gas straight back to suction."],
 ["head","Cylinder head",455,38,"Divided inside into a suction side and a discharge side. Eight screws hold it down. Two heads on a 4-cylinder machine, three on a 6-cylinder."],
 ["disv","Discharge service valve",590,108,"Hot gas leaves here for the condenser. Its gauge port reads head pressure. Never start the compressor with this valve front-seated."],
 ["sump","Oil sump",470,322,"The crankcase holds the oil charge: 3 to 5.5 pints on the two and four cylinder models."],
 ["glass","Oil sight glass",455,304,"Running level should sit between 1/4 and 3/4 of the glass."],
 ["pickup","Oil pickup tube and screen",548,322,"The pump draws oil through this screen. A plugged screen starves the pump."],
 ["pump","Oil pump and pump end bearing head",622,236,"A reversible pump on the end of the crankshaft, built into the pump end bearing head. Pump and bearing are serviced as one assembly."],
 ["heater","Crankcase heater",420,342,"Keeps the oil warmer than the coldest part of the system (about 18°F over saturated suction) while the compressor is off, so refrigerant doesn't settle in the oil."]];
C6.part=k=>C6.PARTS.find(p=>p[0]===k);
C6.cut=(o={})=>{const th=o.th??0.9,CR=o.CR||4,r=17.5,Lr=96,cy=235,gas=o.gas!==false;
 const sT=gas?"#cfe0f5":"#e2e7ea",dT=gas?"#f3cbc4":"#e2e7ea",cT="#dde4e9";
 const off=-(th*14)%14;
 let s=C6.defs();
 s+=`<ellipse cx="360" cy="366" rx="312" ry="8" fill="#000" opacity=".13"/>`;
 // mounting feet
 s+=`<path d="M100 330h56v22h-66z M560 346h56l10 6h-76z" fill="url(#c6iron)"/><rect x="86" y="350" width="74" height="6" rx="2" fill="#4a5257"/><rect x="546" y="350" width="84" height="6" rx="2" fill="#4a5257"/>`;
 // suction line + valve
 s+=`<rect x="111" y="56" width="22" height="54" fill="url(#c6cuH)"/><ellipse cx="122" cy="56" rx="11" ry="3.6" fill="${gas?C6.SUC:"#7d4423"}"/><rect x="100" y="106" width="44" height="34" rx="4" fill="url(#c6ironH)"/><rect x="74" y="117" width="28" height="11" rx="2" fill="url(#c6brz)"/><rect x="66" y="114" width="12" height="17" rx="3" fill="#3f474c"/><circle cx="150" cy="122" r="5" fill="url(#c6brz)"/><rect x="112" y="108" width="20" height="44" fill="${sT}"/>`;
 // casting: motor end cover, motor housing, crankcase, cylinder block
 s+=`<path d="M92 138 Q56 140 56 235 Q56 330 92 332 Z" fill="url(#c6h)"/><rect x="88" y="138" width="252" height="194" rx="9" fill="url(#c6h)"/><rect x="338" y="176" width="262" height="172" rx="8" fill="url(#c6h)"/><rect x="326" y="97" width="250" height="86" fill="url(#c6h)"/><path d="M572 138h36v46h-36z" fill="url(#c6h)"/>`;
 // cavities
 s+=`<path d="M100 150 Q69 152 69 235 Q69 318 100 320 Z" fill="${sT}"/><rect x="98" y="150" width="228" height="170" rx="5" fill="${sT}"/><rect x="112" y="136" width="20" height="18" fill="${sT}"/>`;
 s+=`<rect x="350" y="188" width="238" height="146" rx="4" fill="${cT}"/>`;
 s+=`<rect x="324" y="154" width="38" height="12" fill="${sT}"/><rect x="350" y="97" width="12" height="69" fill="${sT}"/>`;
 // discharge gas goes back down through the plate, behind cylinder 2, and out the valve on the body
 s+=`<rect x="581" y="16" width="18" height="76" fill="url(#c6cuH)"/><ellipse cx="590" cy="16" rx="9" ry="3" fill="${gas?C6.DIS:"#7d4423"}"/><rect x="571" y="88" width="38" height="52" rx="4" fill="url(#c6ironH)"/><rect x="607" y="102" width="24" height="11" rx="2" fill="url(#c6brz)"/><rect x="629" y="99" width="12" height="17" rx="3" fill="#3f474c"/><circle cx="566" cy="98" r="4.500" fill="url(#c6brz)"/><path d="M449 97h12v25H584V88h12v46H449z" fill="${dT}"/>`;
 // strainer
 s+=`<path d="M110 152h24v22q0 8-12 8t-12-8z" fill="url(#c6mesh)" opacity=".9" stroke="#6c757b" stroke-width=".8"/>`;
 // end cover joint bolts
 s+=C6.hex(92,133,13,7)+C6.hex(92,337,13,7);
 // terminal box
 s+=`<rect x="186" y="100" width="88" height="38" rx="3" fill="url(#c6box)" stroke="#7a848a" stroke-width=".8"/><rect x="196" y="134" width="68" height="8" fill="#3b3024"/>`;
 [212,230,248].forEach(x=>{s+=`<rect x="${x-2.5}" y="116" width="5" height="40" fill="url(#c6brz)"/>`+C6.hex(x,122,10,5)+`<path d="M${x} 156 q0 8 ${x<230?-10:x>230?10:0} 12" stroke="#b8693a" stroke-width="2" fill="none"/>`});
 s+=`<path d="M274 112h22" stroke="#5f686d" stroke-width="7" stroke-linecap="round"/>`;
 // stator: laminations and copper end turns
 [[156,40],[274,40]].forEach(([y,h])=>{s+=`<rect x="110" y="${y+3}" width="28" height="${h-6}" rx="9" fill="url(#c6cu)"/><rect x="282" y="${y+3}" width="28" height="${h-6}" rx="9" fill="url(#c6cu)"/>`;
  for(let i=0;i<5;i++)s+=`<path d="M112 ${y+8+i*6.2}h24M284 ${y+8+i*6.2}h24" stroke="#7d4423" stroke-width=".8" opacity=".7"/>`;
  s+=`<rect x="135" y="${y}" width="150" height="${h}" fill="url(#c6lam)"/><rect x="135" y="${y}" width="150" height="5" fill="#fff" opacity=".12"/>`});
 // shaft, rotor
 s+=`<rect x="118" y="223" width="532" height="24" fill="url(#c6shaft)"/><rect x="138" y="203" width="144" height="64" rx="2" fill="url(#c6rot)"/>`;
 for(let i=0;i<11;i++)s+=`<path d="M${146+i*13} 203v64" stroke="#3f474c" stroke-width=".8" opacity=".5"/>`;
 s+=`<rect x="110" y="225" width="10" height="20" rx="2" fill="#3f474c"/><rect x="104" y="230" width="8" height="10" rx="1" fill="#7d868c"/>`;
 // main bearing in the partition
 s+=`<rect x="326" y="216" width="24" height="7" fill="url(#c6brz)"/><rect x="326" y="247" width="24" height="7" fill="url(#c6brz)"/>`;
 // cylinders, rods, pistons
 C6.CYL.forEach((c,i)=>{const a=th+c.ph,pinY=cy-r*Math.cos(a),wY=pinY-Math.sqrt(Lr*Lr-Math.pow(r*Math.sin(a),2)),top=wY-22,cut=o.unl===1;
  const P=C6.pv(a,CR),f=cut?0:P.f;
  s+=`<rect x="${c.x-28}" y="97" width="56" height="91" fill="${cT}"/><rect x="${c.x-28}" y="97" width="56" height="${Math.max(0,top-97)}" fill="${gas?C6.mix(f):"#e2e7ea"}" opacity="${gas?0.28+0.5*f:1}"/>`;
  // rod then eccentric
  s+=`<rect x="${c.x-6}" y="${wY}" width="12" height="${pinY-wY-20}" fill="url(#c6rod)"/><rect x="${c.x-14}" y="${pinY-28}" width="28" height="56" rx="6" fill="url(#c6rod)"/><path d="M${c.x-14} ${pinY}h28" stroke="#6f695c" stroke-width="1"/>`+C6.hex(c.x-14,pinY,5,9)+C6.hex(c.x+14,pinY,5,9);
  s+=`<rect x="${c.x-17}" y="${pinY-21}" width="34" height="42" rx="3" fill="url(#c6shaft)"/>`;
  // piston
  s+=`<rect x="${c.x-27}" y="${top}" width="54" height="42" rx="2.5" fill="url(#c6pis)"/><path d="M${c.x-27} ${top+8}h54" stroke="#40484d" stroke-width="2.600"/><circle cx="${c.x}" cy="${wY}" r="6.5" fill="#596268"/><circle cx="${c.x}" cy="${wY}" r="3.5" fill="#c3cacf"/>`;
  c._P=P;c._cut=cut});
 // crank web between throws
 s+=`<rect x="430" y="219" width="50" height="32" rx="3" fill="url(#c6shaft)"/>`;
 // oil sump
 const lv=Math.max(0,Math.min(1.25,o.oil??0.5)),oy=319-lv*26;
 s+=`<rect x="350" y="${oy}" width="238" height="${334-oy}" fill="url(#c6oil)"/><path d="M350 ${oy}h238" stroke="#f6dc8a" stroke-width="1.2"/>`;
 if(o.foam){for(let i=0;i<34;i++){const bx=356+((i*97)%226),by=oy-3-((i*i*7+i*3)%Math.max(8,Math.round(o.foam*46)));s+=`<circle cx="${bx}" cy="${by}" r="${2+(i%3)}" fill="#f6e4a8" opacity=".75" stroke="#c99a2a" stroke-width=".5"/>`}}
 // pickup tube + screen
 s+=`<path d="M544 326H570Q578 326 578 318V266H598" stroke="#8d969c" stroke-width="6" fill="none"/><path d="M544 326H570Q578 326 578 318V266H598" stroke="#e3e7e9" stroke-width="1.6" fill="none" transform="translate(-1 -1)"/><rect x="524" y="320" width="26" height="11" rx="2" fill="url(#c6mesh)" stroke="#6c757b" stroke-width=".8"/>`;
 // sight glass on the far wall
 s+=`<circle cx="455" cy="306" r="16" fill="url(#c6ironH)"/><circle cx="455" cy="306" r="12.5" fill="#e9eef1"/><clipPath id="c6sg"><circle cx="455" cy="306" r="12.5"/></clipPath><rect x="440" y="${oy}" width="30" height="40" fill="#d9a520" opacity=".9" clip-path="url(#c6sg)"/><circle cx="455" cy="306" r="12.5" fill="url(#c6glass)"/>`;
 // bottom cover, heater, drain
 s+=`<rect x="346" y="334" width="246" height="13" rx="2" fill="url(#c6iron)"/>`+[362,420,490,576].map(x=>C6.hex(x,349,11,6)).join("")+`<rect x="384" y="337" width="74" height="6" rx="3" fill="${o.heater?"#ff7a3c":"#7a3c2a"}"/>`+(o.heater?`<rect x="380" y="333" width="82" height="14" rx="7" fill="#ff7a3c" opacity=".3"/>`:"");
 // pump end bearing head, pump, cover plate
 s+=`<rect x="588" y="200" width="14" height="76" fill="${cT}"/><rect x="592" y="188" width="50" height="100" rx="5" fill="url(#c6h2)"/><rect x="596" y="216" width="42" height="7" fill="url(#c6brz)"/><rect x="596" y="247" width="42" height="7" fill="url(#c6brz)"/><rect x="596" y="262" width="12" height="8" fill="#b88a1a"/>`;
 s+=C6.hex(646,196,9,10)+C6.hex(646,280,9,10);
 s+=`<rect x="630" y="215" width="20" height="40" rx="2" fill="url(#c6brz)"/><path d="M636 215v40M643 215v40" stroke="#7b5c20" stroke-width="1"/><rect x="650" y="208" width="11" height="54" rx="3" fill="url(#c6iron)"/>`+C6.hex(664,216,7,9)+C6.hex(664,254,7,9);
 // valve plate
 s+=`<rect x="326" y="85" width="250" height="12" fill="#596268"/><rect x="326" y="86" width="250" height="3" fill="#aeb6bb" opacity=".6"/><rect x="350" y="85" width="12" height="12" fill="${sT}"/><rect x="449" y="85" width="12" height="12" fill="${dT}"/>`;
 // cylinder head
 s+=`<rect x="326" y="26" width="250" height="59" rx="7" fill="url(#c6h2)"/><path d="M341 85V42q0-6 6-6H556q6 0 6 6V85z" fill="${sT}"/><path d="M397 85V53q0-6 6-6H507q6 0 6 6V85z" fill="url(#c6h2)" stroke="#59636a" stroke-width=".8"/><path d="M404 85V58q0-4 4-4h94q4 0 4 4V85z" fill="${dT}"/>`;
 for(let i=0;i<8;i++)s+=`<rect x="${356+i*25}" y="20" width="14" height="7" rx="2" fill="#6a7379"/>`;
 s+=`<path d="M326 84.800H350M362 84.800H375M387 84.800H404M506 84.800H523M535 84.800H576M326 97.200H350M362 97.200H372M428 97.200H449M461 97.200H482M538 97.200H576" stroke="#1d1712" stroke-width="2"/><path d="M333.500 27V116M569 27V116" stroke="#c3cacf" stroke-width="5"/><path d="M333.500 98V116M569 98V116" stroke="#59636a" stroke-width="5" stroke-dasharray="1.500 1.500"/>`+C6.hex(333.5,21,15,10)+C6.hex(569,21,15,10);
 // suction cut-off unloader on this head: a plug that slides over the riser
 if(o.unl!=null){const u=o.unl===1;s+=`<rect x="${u?338:326}" y="70" width="${u?28:14}" height="12" rx="2" fill="url(#c6brz)" stroke="#5c4416" stroke-width=".8"/><rect x="306" y="62" width="21" height="26" rx="2" fill="url(#c6brz)"/><rect x="298" y="34" width="26" height="28" rx="3" fill="#20272b"/><rect x="298" y="34" width="26" height="5" rx="2" fill="#6a7379"/><circle cx="311" cy="51" r="4" fill="${u?"#ffb02e":"#4d565c"}"/>`}
 // ports and reeds
 C6.CYL.forEach((c,i)=>{const P=c._P,so=!c._cut&&P.ph==="suction"?1:0,dop=!c._cut&&P.ph==="disch"?1:0,d=i?-1:1;
  s+=`<rect x="${c.sx-6}" y="85" width="12" height="12" fill="${sT}"/><rect x="${c.dx-6}" y="85" width="12" height="12" fill="${dT}"/>`;
  s+=`<path d="M${c.sx-13*d} 98.2 L${c.sx+12*d} ${98.2+so*8}" stroke="#20272b" stroke-width="2.4" stroke-linecap="round"/><circle cx="${c.sx-13*d}" cy="98.2" r="2.2" fill="#20272b"/>`;
  s+=`<path d="M${c.dx+13*d} 74 Q${c.dx} 70 ${c.dx-12*d} 73" stroke="#40484d" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M${c.dx+13*d} 83.8 L${c.dx-12*d} ${83.8-dop*8}" stroke="#20272b" stroke-width="2.4" stroke-linecap="round"/><circle cx="${c.dx+13*d}" cy="83.8" r="2.2" fill="#20272b"/>`;
  if(gas&&o.flow!==false){if(so)s+=`<path d="M${c.sx} 72V112" stroke="#fff" stroke-width="2.4" stroke-dasharray="5 5" stroke-dashoffset="${off}" opacity=".9"/>`;if(dop)s+=`<path d="M${c.dx} 106V62" stroke="#fff" stroke-width="2.4" stroke-dasharray="5 5" stroke-dashoffset="${off}" opacity=".9"/>`}});
 // gas flow path over the motor
 if(gas&&o.flow!==false){const cut=o.unl===1,w='stroke="#fff" stroke-width="2.600" fill="none" stroke-dasharray="7 7" opacity=".9"';s+=`<path d="M122 62V186Q122 200 150 200H300Q318 200 318 180V160H356V${cut?"92":"68H374"}" ${w} stroke-dashoffset="${off}"/>`+(cut?"":`<path d="M356 66V42H529V70" ${w} stroke-dashoffset="${off}"/><path d="M455 66V128H480" ${w} stroke-dashoffset="${off}"/><path d="M541 128H590V22" ${w} stroke-dashoffset="${off}"/>`)}
 // oil path
 if(o.oilpath){const oo=-(th*10)%10;s+=`<path d="M536 326H570Q578 326 578 318V266H622V235H338M510 235V${cy-r*Math.cos(th+Math.PI)}M400 235V${cy-r*Math.cos(th)}" stroke="#ffd54a" stroke-width="3" fill="none" stroke-dasharray="6 4" stroke-dashoffset="${oo}"/><path d="M400 ${cy-r*Math.cos(th)-24}V${cy-r*Math.cos(th)-70}" stroke="#ffd54a" stroke-width="2" stroke-dasharray="3 4" stroke-dashoffset="${oo}"/>`}
 // highlight + labels
 if(o.hl){const p=C6.part(o.hl);if(p)s+=`<circle cx="${p[2]}" cy="${p[3]}" r="24" fill="#ffd54a" opacity=".28"/><circle cx="${p[2]}" cy="${p[3]}" r="24" fill="none" stroke="#e0a800" stroke-width="3"/>`}
 (o.labels||[]).forEach(l=>{s+=C6.lead(l[0],l[1],l[2],l[3],l[4],l[5])});
 return C6.uniq(s)};
/* hot spots for the tool page */
C6.spots=(at="part")=>C6.PARTS.map(p=>`<circle cx="${p[2]}" cy="${p[3]}" r="17" fill="transparent" data-${at}="${p[0]}" style="cursor:pointer"><title>${p[1]}</title></circle>`).join("");
/* ---------- end view: how the banks sit. n = 2, 4 or 6 cylinders ---------- */
C6.end=(n,cx,cy,k=1,o={})=>{const ang=n===2?[0]:n===4?[-38,38]:[-58,0,58];let s="";
 ang.forEach((a,i)=>{const un=o.unl&&o.unl.includes(i);s+=`<g transform="translate(${cx} ${cy}) rotate(${a}) scale(${k})"><rect x="-26" y="-118" width="52" height="74" fill="url(#c6ironH)"/><rect x="-20" y="-104" width="40" height="${46+(o.t?10*Math.cos(o.t+i*2.1):0)}" fill="#dde4e9"/><rect x="-19" y="${-98+(o.t?10*Math.cos(o.t+i*2.1):0)+10}" width="38" height="26" rx="2" fill="url(#c6pis)"/><path d="M0 ${-80+(o.t?10*Math.cos(o.t+i*2.1):0)+10}L0 -10" stroke="#a59e90" stroke-width="7"/><rect x="-32" y="-128" width="64" height="9" fill="#596268"/><rect x="-34" y="-152" width="68" height="25" rx="5" fill="${un?"#b9c0c5":"url(#c6iron)"}"/>${[-22,0,22].map(x=>`<rect x="${x-5}" y="-157" width="10" height="6" rx="1" fill="#3f474c"/>`).join("")}${un?`<rect x="34" y="-148" width="16" height="16" rx="2" fill="#20272b"/>`:""}</g>`});
 s+=`<circle cx="${cx}" cy="${cy}" r="${58*k}" fill="url(#c6ironH)"/><circle cx="${cx}" cy="${cy}" r="${44*k}" fill="#dde4e9"/><circle cx="${cx}" cy="${cy}" r="${15*k}" fill="url(#c6shaft)"/><circle cx="${cx+10*k}" cy="${cy-8*k}" r="${17*k}" fill="none" stroke="#a59e90" stroke-width="${6*k}"/>`;
 s+=`<path d="M${cx-52*k} ${cy+50*k}h${104*k}l${10*k} ${16*k}h${-124*k}z" fill="url(#c6iron)"/>`;
 return s};
/* ---------- P-V card for one cylinder ---------- */
C6.card=(x,y,w,h,CR,th,o={})=>{const X=v=>x+v/(1+C6.CL+0.03)*w,Y=p=>y+h-(p-0.4)/(Math.max(CR,o.max||CR)+0.3-0.4)*h;let d="";
 for(let i=0;i<=120;i++){const t=i/120*2*Math.PI,P=C6.pv(t,CR);d+=(i?"L":"M")+X(P.V).toFixed(1)+" "+Y(P.p).toFixed(1)}
 let s=`<path d="M${x} ${y-6}V${y+h}H${x+w+4}" stroke="var(--muted)" fill="none"/><path d="M${x} ${Y(1)}H${x+w}" stroke="${C6.SUC}" stroke-dasharray="4 4"/><path d="M${x} ${Y(CR)}H${x+w}" stroke="${C6.DIS}" stroke-dasharray="4 4"/>`;
 s+=`<path d="${d}Z" fill="rgba(210,162,76,.22)" stroke="var(--ink)" stroke-width="2.4" stroke-linejoin="round"/>`;
 s+=K.txt(x+w+8,Y(1)+4,"suction",{a:"start",fill:"var(--cold-t)"})+K.txt(x+w+8,Y(CR)+4,"head",{a:"start",fill:"var(--hot-t)"})+K.txt(x+w/2,y+h+22,"piston going down →")+`<text transform="translate(${x-12} ${y+h/2}) rotate(-90)" class="lsG" style="text-anchor:middle">pressure</text>`;
 if(th!=null){const P=C6.pv(th,CR);s+=`<circle cx="${X(P.V)}" cy="${Y(P.p)}" r="6" fill="${C6.mix(P.f)}" stroke="var(--paper)" stroke-width="2"/>`}
 return s};
/* ---------- suction cut-off unloader bolted to the side of its head, cut open. Drawn in a 470 x 346 box.
 o: {u: 0 loaded .. 1 unloaded (or loaded:true/false), type: "e" electric | "p" pressure, on: coil powered or pilot open (default follows u), anim: slide in from the other state, lab: names on the parts, sp/df: turns on the two screws} */
C6.unl=(o={})=>{const u=Math.max(0,Math.min(1,o.u??(o.loaded===false?1:0))),el=o.type!=="p",on=o.on??u>.5,SU="#cfe0f5",DI="#f3cbc4",EM="#e4e8ea",mv=50*u,ch=u>.5?SU:DI,from=o.anim?(u>.5?-50:50):0;
 const sl=(n,s)=>o.anim?`<g class="c6sl" style="--from:${n}px">${s}</g>`:s,hexH=(x,y,h=20)=>`<rect x="${x-7}" y="${y-h/2}" width="8" height="${h}" rx="1.5" fill="#3f474c"/><rect x="${x-7}" y="${y-h/2+h*.32}" width="8" height="${h*.36}" fill="#8b949a"/>`;
 let s=C6.defs();
 // deck, gasket, valve plate
 s+=`<rect x="196" y="300" width="262" height="40" fill="url(#c6h)"/><rect x="196" y="286" width="262" height="14" fill="#565f65"/><rect x="196" y="283" width="262" height="3" fill="#15191c"/><rect x="196" y="300" width="262" height="3" fill="#15191c"/>`;
 // head casting with a rounded top and a machined flange for the unloader
 s+=`<path d="M200 283V74Q200 52 222 52H430Q452 52 452 74V283Z" fill="url(#c6h)" stroke="#565f65" stroke-width="1.5"/><path d="M204 74Q204 56 222 56H430Q448 56 448 74" stroke="#dfe4e7" stroke-width="2.5" fill="none" opacity=".7"/>`;
 // discharge chamber (top) and suction side: riser, port, suction chamber, way down to the cylinders
 s+=`<rect x="300" y="72" width="136" height="34" rx="8" fill="${DI}" stroke="#565f65"/>`;
 s+=`<path d="M212 340V128Q212 120 220 120H262V340Z" fill="${SU}"/><path d="M262 146H280V128Q280 120 288 120H424Q432 120 432 128V232Q432 240 424 240H408V340H364V240H288Q280 240 280 232V214H262Z" fill="${u>.9?EM:SU}"/>`;
 s+=`<path d="M262 120V146M262 214V340M280 120V146M280 214V240" stroke="#565f65" stroke-width="1.5"/><path d="M262 140h18v7h-18zM262 213h18v7h-18z" fill="url(#c6shaft)" stroke="#59636a" stroke-width=".7"/>`;
 s+=`<path d="M212 283h50M364 283h44M212 300h50M364 300h44" stroke="#59636a" stroke-width="1"/>`;
 // unloader body
 s+=`<rect x="26" y="98" width="174" height="166" rx="7" fill="url(#c6h2)" stroke="#565f65" stroke-width="1.5"/><path d="M30 103h166" stroke="#dfe4e7" stroke-width="2.5" opacity=".6"/><rect x="198" y="92" width="4" height="178" fill="#15191c"/>`;
 // bore: spring side and the open side are at suction pressure, the chamber between piston and seal is not
 s+=`<rect x="44" y="142" width="168" height="76" fill="${SU}"/>`+`<rect x="${100+mv}" y="142" width="${74-mv}" height="76" fill="${ch}"/>`;
 // spring side drains to suction through the bottom of the body
 s+=`<path d="M56 216V240H214" stroke="${SU}" stroke-width="9" fill="none"/>`;
 // spring, drawn as turns of wire
 const n=6,w0=44,w1=66+mv,st=(w1-w0-6)/n;let sp="";for(let i=0;i<n;i++){const x=w0+3+i*st;sp+=`<path d="M${x} 150L${x+st*.5} 210" stroke="#59636a" stroke-width="4" stroke-linecap="round"/>`}
 for(let i=0;i<n;i++){const x=w0+3+i*st;sp+=`<path d="M${x+st*.5} 210L${x+st} 150" stroke="#2b3338" stroke-width="5.500" stroke-linecap="round"/><path d="M${x+st*.5+.6} 209L${x+st+.6} 151" stroke="#cfd6da" stroke-width="1.600" stroke-linecap="round"/>`}
 s+=o.anim?`<g class="c6sp" style="--k:${u>.5?.31:3.27}">${sp}</g>`:sp;
 // piston, stem, plug
 s+=sl(from,`<rect x="${100+mv}" y="172" width="104" height="16" fill="url(#c6shaft)"/><rect x="${66+mv}" y="143" width="34" height="74" rx="3" fill="url(#c6shaft)" stroke="#3f474c" stroke-width=".8"/><path d="M${75+mv} 143v74M${88+mv} 143v74" stroke="#2b3338" stroke-width="2.500"/><rect x="${196+mv}" y="140" width="10" height="80" rx="2" fill="url(#c6brz)" stroke="#5c4417" stroke-width=".8"/><rect x="${206+mv}" y="143" width="6" height="74" rx="2" fill="#f3f1ea" stroke="#8a8375" stroke-width=".8"/>`);
 // seal the stem slides through
 s+=`<rect x="174" y="140" width="20" height="32" fill="url(#c6h2)" stroke="#565f65"/><rect x="174" y="188" width="20" height="32" fill="url(#c6h2)" stroke="#565f65"/><rect x="180" y="168" width="8" height="5" fill="#15191c"/><rect x="180" y="187" width="8" height="5" fill="#15191c"/>`;
 // bleed from the discharge chamber through a small orifice
 s+=`<path d="M312 88H168V122" stroke="#15191c" stroke-width="8" fill="none"/><path d="M314 88H168V122" stroke="${C6.DIS}" stroke-width="5" fill="none"/><path d="M168 126V142" stroke="${ch}" stroke-width="8"/><rect x="160" y="119" width="16" height="9" fill="url(#c6brz)" stroke="#5c4417" stroke-width=".7"/><rect x="167" y="119" width="2.200" height="9" fill="${C6.DIS}"/>`;
 // pilot: up from the chamber to the seat, then over to the spring side
 s+=`<path d="M152 142V116H112V108" stroke="${ch}" stroke-width="8" fill="none"/><path d="M104 100H56V142" stroke="${SU}" stroke-width="8" fill="none"/><path d="M108 108l-8 -8h24l-8 8z" fill="#3f474c"/>`;
 if(on)s+=`<path d="M112 106V99H100" stroke="${SU}" stroke-width="6" fill="none"/><path class="lsFlow" d="M152 140V116H112V100H56V134" stroke="#fff" stroke-width="2.200" stroke-dasharray="6 6" fill="none"/>`;
 const lift=on?12:0;
 if(el){s+=`<rect x="94" y="84" width="36" height="16" rx="2" fill="url(#c6ironH)" stroke="#3f474c" stroke-width=".8"/><rect x="101" y="8" width="22" height="78" rx="3" fill="url(#c6pis)" stroke="#3f474c" stroke-width=".8"/>`+`<rect x="82" y="18" width="60" height="54" rx="6" fill="#20272b" stroke="#0c0e10"/><rect x="88" y="26" width="13" height="38" fill="url(#c6cuH)"/><rect x="123" y="26" width="13" height="38" fill="url(#c6cuH)"/><rect x="101" y="20" width="22" height="50" fill="${on?"#f7dfa2":"#dfe4e7"}"/><rect x="105" y="${34-lift}" width="14" height="58" fill="url(#c6pis)" stroke="#3f474c" stroke-width=".7"/><path d="M105 ${92-lift}h14l-7 12z" fill="#8a8375" stroke="#3f474c" stroke-width=".7"/><rect x="103" y="0" width="18" height="10" rx="2" fill="url(#c6brz)"/>`
  +`<path d="M142 36h18q8 0 8 -8v-26M142 52h30q8 0 8 -8v-42" stroke="${on?"#e0a800":"#59636a"}" stroke-width="3.500" fill="none"/>`}
 else{const ta=(o.sp||0)*360;s+=`<path d="M78 40h68v44q0 8 -8 8h-52q-8 0 -8 -8z" fill="url(#c6ironH)" stroke="#3f474c"/><path d="M90 48h44v38h-44z" fill="#e9edef"/><path d="M96 ${50}l32 6l-32 6l32 6l-32 6" stroke="#2b3338" stroke-width="3" fill="none"/><rect x="92" y="${78-lift*.5}" width="40" height="5" fill="#59636a"/><rect x="107" y="${80-lift*.5}" width="10" height="${18+(on?-4:4)}" fill="url(#c6pis)" stroke="#3f474c" stroke-width=".7"/>`
  +`<rect x="100" y="14" width="24" height="28" fill="url(#c6brz)" stroke="#5c4417" stroke-width=".8"/><path d="M100 20h24M100 26h24M100 32h24M100 38h24" stroke="#5c4417" stroke-width="1"/><rect x="104" y="4" width="16" height="11" rx="1.500" fill="#3f474c"/><path d="M${112-6*Math.cos(ta*Math.PI/180)} 9h${12*Math.cos(ta*Math.PI/180)}" stroke="#dfe4e7" stroke-width="2.500"/><rect x="60" y="56" width="20" height="16" fill="url(#c6brz)" stroke="#5c4417" stroke-width=".8"/><rect x="52" y="59" width="9" height="10" rx="1.500" fill="#3f474c"/>`}
 // screws that hold it to the head
 s+=`<rect x="26" y="112" width="180" height="10" fill="url(#c6shaft)" opacity="0"/>`+hexH(26,122)+hexH(26,244);
 // gas
 if(u<.5)s+=`<path class="lsFlow" d="M236 338V190Q236 180 246 180H300Q386 180 386 214V336" stroke="#fff" stroke-width="3.500" stroke-dasharray="10 9" fill="none"/>`+K.arrow("M236 334V262",C6.SUC,3)+K.arrow("M386 262V332",C6.SUC,3);
 else s+=K.arrow("M230 334V238",C6.SUC,3);
 if(o.lab){const L=(t,x,y,tx,ty,a)=>C6.lead(t,x,y,tx,ty,a);s+=L("SPRING",56,206,40,292)+L("PISTON",83+mv,212,112,292)+L("PLUG",206+mv,224,o.lab===2?300:304,264,"start")+L("BLEED FROM DISCHARGE",244,88,250,34,"start")+L(el?"COIL":"SET POINT SCREW",el?84:102,el?44:9,el?62:82,el?36:4,"end")+L("PILOT VALVE",104,94,20,72)}
 return C6.uniq(s)};
if(!document.getElementById("c6uCss")){const st=document.createElement("style");st.id="c6uCss";st.textContent=`@keyframes c6slide{from{transform:translateX(var(--from))}}@keyframes c6spr{from{transform:scaleX(var(--k))}}.c6sl{animation:c6slide .7s ease-in-out}.c6sp{transform-origin:44px 180px;animation:c6spr .7s ease-in-out}@media (prefers-reduced-motion:reduce){.c6sl,.c6sp{animation:none}}`;document.head.appendChild(st)}
window.C6=C6;
