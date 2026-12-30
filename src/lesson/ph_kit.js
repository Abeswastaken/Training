/* ============ P-H lesson helpers: faults, the machine drawing that goes with the chart, practice tasks, regions ============ */
RF.BASE=n=>n==="R-404A"?{Te:20,Tc:105,sh:10,sc:8,eff:0.68}:{Te:40,Tc:105,sh:10,sc:10,eff:0.7};
/* what each fault does to a piston system, as shifts from normal */
RF.FAULTS=[["ok","Normal",{}],["low","Low charge",{dTe:-12,dTc:-7,sh:30,sc:2}],["over","Overcharge",{dTe:4,dTc:18,sh:5,sc:22}],["restr","Restriction (liquid line or metering)",{dTe:-15,dTc:-3,sh:32,sc:16}],["cond","Dirty condenser / condenser fan out",{dTe:4,dTc:30,sh:5,sc:8}],["evap","Low indoor airflow / dirty evaporator",{dTe:-12,dTc:-7,sh:2,sc:9}],["comp","Worn compressor (leaking valves)",{dTe:10,dTc:-10,sh:15,sc:12,eff:0.45}]];
RF.FNAME=k=>RF.FAULTS.find(x=>x[0]===k)[1].split(" (")[0].split(" /")[0];
RF.WHY={ok:"A normal cycle: suction and head pressures where they belong, about 10°F superheat and 10°F subcooling.",
 low:"Low charge: both pressures drop, superheat goes way up (the evaporator runs out of liquid early) and subcooling almost disappears. NRE per pound looks fine, but far fewer pounds move, so capacity falls.",
 over:"Overcharge: liquid backs up in the condenser, so subcooling and head pressure climb. Heat of compression grows and COP falls. On a piston, superheat drops.",
 restr:"Restriction: the evaporator is starved (low suction, high superheat) but liquid piles up behind the restriction, so subcooling is high. That pair is the giveaway.",
 cond:"Dirty condenser: the condenser can't reject heat, so condensing temperature and head pressure climb. The compression line gets longer: more HOC, lower COP, hotter discharge.",
 evap:"Low airflow: the evaporator gets too little heat, so suction drops. On a piston, superheat falls toward zero: floodback and a frozen coil.",
 comp:"Worn compressor: hot gas leaks back through it, so suction rises and head falls. The same gas gets squeezed twice, so the discharge line runs hotter than that small lift should make it."};
/* a TXV closes down to hold superheat, so these three don't show in the superheat */
RF.TXVN={over:"With a TXV the superheat stays normal: high subcooling is the clue.",cond:"With a TXV the superheat stays normal too.",evap:"With a TXV the superheat stays normal: the valve closes down to match the light load. The clue is a big temperature drop in the air."};
RF.why=(k,txv)=>RF.WHY[k]+(txv&&RF.TXVN[k]?" "+RF.TXVN[k]:"");
/* sev 0..1: how far the fault has gone. b: another normal to start from */
RF.faultCyc=(n,k,sev=1,b0,txv)=>{const b={...RF.BASE(n),...b0},f=RF.FAULTS.find(x=>x[0]===k)[2],to=key=>key==="sh"&&txv&&RF.TXVN[k]?b.sh:RF.lerp(b[key],f[key]??b[key],sev);return RF.cycle(n,{Te:b.Te+(f.dTe||0)*sev,Tc:Math.min(RF.Tmax(n)-4,b.Tc+(f.dTc||0)*sev),sh:to("sh"),sc:to("sc"),eff:to("eff")})};
/* the same compressor at other conditions: it pumps a fixed volume, less the vapor that re-expands as the compression ratio climbs. Sized for 3 tons at the normal cycle. */
RF.ve=c=>Math.max(0.4,1-0.05*(c.Pd/c.Ps-1));
RF.disp=n=>{const b=RF.cycle(n,RF.BASE(n));return 600/b.NRE*b.v1/RF.ve(b)};
RF.tons=c=>{const lbm=RF.disp(c.n)*RF.ve(c)/c.v1;return {lbm,tons:lbm*c.NRE/200,kw:lbm*c.HOC*60/3412}};
/* where a point (P psia, h) sits: region, temperature, quality, superheat or subcooling */
RF.where=(n,P,h)=>{const Tb=RF.Tsat(n,P,"Pb"),Td=RF.Tsat(n,P,"Pd"),hf=RF.at(n,Tb,"hf"),hg=RF.at(n,Td,"hg");
 if(h<hf){const T=RF.Thf(n,h);return {reg:"liq",T,sc:Tb-T,Tb,Td,hf,hg}}
 if(h>hg){const T=RF.TPh(n,P,h);return {reg:"vap",T,sh:T-Td,Tb,Td,hf,hg}}
 const x=(h-hf)/(hg-hf);return {reg:"mix",T:RF.lerp(Tb,Td,x),x,Tb,Td,hf,hg}};
RF.Thf=(n,h)=>{let a=RF.Tmin(n),b=RF.Tmax(n);for(let i=0;i<40;i++){const m=(a+b)/2;if(RF.at(n,m,"hf")<h)a=m;else b=m}return (a+b)/2};
/* standard frame for lesson drawings (viewBox 720 x 400) */
RF.std=(n,o={})=>RF.chart(n,Object.assign({x:78,y:24,w:600,h:300},o));
/* the temperatures on the chart's own lines (.isoL) make room: one that lies under a point, its name or a tag goes away. Runs after every redraw, before the picture is painted */
RF.tidy=v=>{const L=[...v.querySelectorAll(".isoL")];if(!L.length)return;const box=e=>e.getBoundingClientRect(),O=[...v.querySelectorAll('text:not(.isoL),rect[rx="4"],circle:not([fill="transparent"])')].map(box).filter(r=>r.width>1);
 L.forEach(e=>{const r=box(e),q=r.height*.2;e.style.visibility=O.some(b=>b.left<r.right&&b.right>r.left&&b.top<r.bottom-q&&b.bottom>r.top+q)?"hidden":""})};
new MutationObserver(m=>{const S=new Set();m.forEach(x=>{const e=x.target,v=e.closest&&e.closest("svg");if(v)S.add(v.ownerSVGElement||v);else if(e.querySelectorAll)e.querySelectorAll("svg").forEach(q=>S.add(q))});S.forEach(v=>{if(v.isConnected)RF.tidy(v)})}).observe(document.documentElement,{childList:true,subtree:true});
/* corners you can drag in See it. The state holds Te, Tc, sh, sc and eff (percent): up and down moves a pressure, sideways moves superheat (1), efficiency (2) or subcooling (5) */
RF.corners=(G,c,o={})=>[["1",c.h1,c.Ps,16,20],["2",c.h2,c.Pd,16,-12],["5",c.h5,c.Pd,-16,-12]].map(([k,h,P,dx,dy])=>K.handle(G.X(h),G.Y(P),k)+K.lbl(G.X(h)+dx,G.Y(P)+dy,k,{size:16,halo:1})).join("")+RF.dot(G,c.h6,c.Ps,"",{c:"var(--ink)",r:6})+K.lbl(G.X(c.h6)-16,G.Y(c.Ps)+20,"6",{size:16,halo:1});
RF.dragCyc=(n,sl,frame)=>(p,S,k)=>{const {h,P}=(frame||RF.std(n,{iso:false,labels:false})).inv(p.x,p.y),set=(key,v)=>{const s=sl.find(x=>x[0]===key);if(s&&isFinite(v))S[key]=Math.max(s[2],Math.min(s[3],Math.round(v/s[4])*s[4]))},T=RF.Tsat(n,P,"Pd");
 if(k==="1"){set("Te",T);const Ps=RF.at(n,S.Te,"Pd"),hg=RF.at(n,S.Te,"hg");set("sh",h<=hg?0:RF.TPh(n,Ps,h)-S.Te)}
 else{set("Tc",T);const Pd=RF.at(n,S.Tc,"Pd");if(k==="5")set("sc",RF.Tsat(n,Pd,"Pb")-RF.Thf(n,h));
  else{const h1=RF.vap(n,RF.at(n,S.Te,"Pd"),S.Te+S.sh,"h"),hs=RF.hPS(n,Pd,RF.vap(n,RF.at(n,S.Te,"Pd"),S.Te+S.sh,"s"));set("eff",(hs-h1)/Math.max(.5,h-h1)*100)}}};
RF.pathOf=(G,c)=>`M${G.X(c.h6)} ${G.Y(c.Ps)} H${G.X(c.h1)} L${G.X(c.h2)} ${G.Y(c.Pd)} H${G.X(c.h5)} Z`;
RF.bracket=(G,a,b,y,t,col,up)=>up?`<path d="M${G.X(a)} ${y+9} v-9 H${G.X(b)} v9" stroke="${col}" stroke-width="2.2" fill="none"/>`+K.tag((G.X(a)+G.X(b))/2,y-8,t,{fill:col}):`<path d="M${G.X(a)} ${y-9} v9 H${G.X(b)} v-9" stroke="${col}" stroke-width="2.2" fill="none"/>`+K.tag((G.X(a)+G.X(b))/2,y+22,t,{fill:col});
/* one constant-temperature line drawn heavy. Multiples of 20°F come from the chart data, so they run on above the critical point */
RF.isoT=(n,G,T,col,w,vapOnly)=>{let seg=PHDATA[n].t[T];if(!seg||vapOnly){seg=vapOnly?[[RF.at(n,T,"hg"),RF.at(n,T,"Pd")]]:[[RF.at(n,T,"hf"),1e4],[RF.at(n,T,"hf"),RF.at(n,T,"Pb")],[RF.at(n,T,"hg"),RF.at(n,T,"Pd")]];const P0=RF.at(n,-45,"Pd");
  for(let k=1;k<=24;k++){const P=Math.exp(RF.lerp(Math.log(RF.at(n,T,"Pd")),Math.log(P0*0.9),k/24));seg.push([RF.vap(n,P,T,"h"),P])}}
 return `<path d="${seg.filter(p=>G.X(p[0])<680).map((p,i)=>(i?"L":"M")+G.X(p[0]).toFixed(1)+" "+Math.min(324,Math.max(24,G.Y(p[1]))).toFixed(1)).join("")}" stroke="${col}" stroke-width="${w||3.5}" fill="none" stroke-linejoin="round"/>`};
RF.dot=(G,h,P,t,o={})=>`<circle cx="${G.X(h)}" cy="${G.Y(P)}" r="${o.r||7}" fill="${o.c||"var(--brass)"}" stroke="var(--paper)" stroke-width="2"/>`+(t?K.tag(G.X(h)+(o.dx??12),G.Y(P)+(o.dy??-12),t,{a:o.a||"start",fill:o.c||"var(--brass)"}):"");
/* ---------- the machine, laid out like the chart: high side on top, low side below, metering device on the left, compressor on the right ----------
 viewBox 720 x 270, needs REF and RA. sel: number of the point to ring */
RF.PTS={1:["Entering the compressor","Suction vapor, a little warmer than its boiling point. That extra is the superheat."],2:["Leaving the compressor","Hot gas: the heat from the building plus everything the compressor added."],3:["Starts to condense","The hot gas has cooled down to its saturation temperature. From here on it turns to liquid."],4:["All liquid","The last vapor has condensed. Any cooling after this is subcooling."],5:["Liquid line","Subcooled liquid on its way to the metering device."],6:["Entering the evaporator","Same heat per pound as point 5, much lower pressure. Part of it flashed to vapor to chill the rest."],7:["Last drop boils","All vapor now. Heat picked up after this is superheat."]};
/* a point part way along a coil's serpentine tube (same path as REF.serp) */
RF.serpAt=(xe,xs,y0,y1,rows,f)=>{const W=Math.abs(xs-xe),d=(y1-y0)/(rows-1),q=Math.PI*d/2,L=rows*W+(rows-1)*q;let t=Math.max(0,Math.min(1,f))*L;for(let i=0;i<rows;i++){const y=y0+d*i,from=i%2?xe:xs,to=i%2?xs:xe,sg=to>from?1:-1;if(t<=W||i===rows-1)return [from+sg*Math.min(t,W),y];t-=W;if(t<=q){const a=t/q*Math.PI;return [to+sg*Math.sin(a)*d/2,y+d/2-Math.cos(a)*d/2]}t-=q}};
/* o: {sel: point to ring, txv: true for a TXV, false for a piston, tap: points are buttons} */
RF.machine=(c,o={})=>{const C=REF.COL,f=v=>K.f0(v)+"°F",sel=o.sel,txv=o.txv!==false;let s=RA.defs();
 const fsc=Math.max(.04,Math.min(.5,c.sc/40)),fsh=Math.max(0,Math.min(.6,c.sh/40)),S={x:224,w:274,h:64,rows:3,tw:7,air:false},yc=12,ye=194;
 s+=REF.pipe("M598 104 V44 H498",C.dis,7)+REF.pipe("M224 44 H122 V104",C.liq,6)+REF.pipe(`M${txv?107:122} 160 V226 H224`,C.mix,6)+REF.pipe("M498 226 H598 V190",C.suc,8);
 s+=REF.slab({...S,y:yc,kind:"cond",f:fsc})+REF.slab({...S,y:ye,kind:"evap",f:fsh});
 // compressor: hermetic shell with its weld seam, feet and terminal box
 s+=`<ellipse cx="598" cy="198" rx="38" ry="6" fill="#000" opacity=".2"/><path d="M572 190 h-9 v6 h14 Z M624 190 h9 v6 h-14 Z" fill="#23282b"/><path d="M570 126 Q570 100 598 100 Q626 100 626 126 V176 Q626 196 598 196 Q570 196 570 176 Z" fill="url(#rfShell)" stroke="#0d0f10"/><path d="M570 128 Q598 136 626 128" stroke="#0d0f10" stroke-width="2" fill="none"/><path d="M570 130.5 Q598 138.5 626 130.5" stroke="#8a959b" stroke-width="1" fill="none" opacity=".6"/><path d="M581 112 V182" stroke="#fff" stroke-width="5" opacity=".14" stroke-linecap="round"/><rect x="602" y="148" width="20" height="24" rx="3" fill="#30373b" stroke="#0d0f10"/><circle cx="607" cy="153" r="1.4" fill="#b9c2c7"/><circle cx="617" cy="167" r="1.4" fill="#b9c2c7"/>`;
 // metering device on a vertical line: liquid in at the top
 s+=txv?`<g transform="translate(113.5 132) rotate(90) scale(.3)">${RA.txv({p:7,tl:96})}</g>`:`<g transform="translate(122 132) rotate(90) scale(.22)">${RA.piston()}</g>`;
 const ml=txv?["TXV"]:["PISTON"];
 s+=K.lbl(361,97,"CONDENSER",{size:13})+K.lbl(361,184,"EVAPORATOR",{size:13})+K.lbl(642,152,"COMPRESSOR",{a:"start",size:13})+K.lbl(txv?66:92,137,ml[0],{a:"end",size:13});
 const w=RF.where(c.n,c.Ps,c.h6),b=(n,x,y,t,dx,dy,a)=>`<g data-pt="${n}" class="lsPt"${o.tap?` tabindex="0" role="button" aria-label="Point ${n}: ${RF.PTS[n][0]}"`:""}><circle cx="${x}" cy="${y}" r="20" fill="transparent"/>${sel===n?`<circle cx="${x}" cy="${y}" r="16.5" fill="none" stroke="var(--brass)" stroke-width="3.5"/>`:""}<circle cx="${x}" cy="${y}" r="11" fill="${[1,2,5].includes(n)?"var(--brass)":"var(--ink)"}" stroke="var(--paper)" stroke-width="2"/><text x="${x}" y="${y+4.5}" class="lsGn" style="font-size:13px;font-weight:700;text-anchor:middle;fill:var(--paper)">${n}</text></g>`+(t?K.txt(x+dx,y+dy,t,{a}):"");
 // where each change happens along the tube, as REF.slab colors it
 const e7=RF.serpAt(S.x+S.w-16,S.x+16,ye+14,ye+S.h-14,3,1-fsh),q3=RF.serpAt(S.x+16,S.x+S.w-16,yc+14,yc+S.h-14,3,.14),q4=RF.serpAt(S.x+16,S.x+S.w-16,yc+14,yc+S.h-14,3,1-fsc);
 s+=b(3,q3[0],q3[1],"",0,0,"")+b(4,q4[0],q4[1],"",0,0,"")+b(7,e7[0],e7[1],"",0,0,"");
 s+=b(1,548,226,f(c.T1),0,31,"middle")+b(2,598,58,f(c.T2),18,5,"start")+b(5,170,44,f(c.T5),0,-17,"middle")+b(6,160,226,`${f(w.T)}, ${w.reg==="mix"?K.f0(w.x*100)+"% vapor":"liquid"}`,-10,31,"middle");
 return REF.uniq(s)};
/* ---------- practice ---------- */
RF.rndCyc=(n,o={})=>{const b=RF.BASE(n);return RF.cycle(n,{Te:b.Te+K.rnd(-8,8),Tc:b.Tc+K.rnd(-10,20),sh:K.rnd(6,18),sc:K.rnd(4,18),eff:K.rnd(62,78)/100,...o})};
/* NRE, HOC, heat of rejection or COP from three enthalpies marked on the chart */
RF.drillEnergy=o=>K.drill({t:"Work out the cycle",intro:"Read the three enthalpies off the chart, then do the math. Three right in a row.",...o,make:()=>{const n=K.pick(["R-410A","R-32","R-134a","R-454B"]),c=RF.rndCyc(n),h1=+K.f1(c.h1),h2=+K.f1(c.h2),h5=+K.f1(c.h5),G=RF.std(n,{labels:false,iso:false}),
  mark=(h,P,t,dx,dy,a)=>`<path d="M${G.X(h)} ${G.Y(P)} V324" stroke="var(--muted)" stroke-width="1.2" stroke-dasharray="4 4"/>`+RF.dot(G,h,P,t,{dx,dy,a});
  const draw=G.s+`<path d="${RF.pathOf(G,c)}" fill="rgba(210,162,76,.12)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>`+mark(h5,c.Pd,"5: "+K.f1(h5),-10,-14,"end")+mark(h1,c.Ps,"1: "+K.f1(h1),-12,28,"end")+mark(h2,c.Pd,"2: "+K.f1(h2),12,-14,"start")+RF.dot(G,h5,c.Ps,"",{c:"var(--ink)"});
  const N=h1-h5,H=h2-h1,k=K.pick(["NRE","HOC","HOR","COP"]),q={NRE:["the net refrigeration effect (NRE)","Btu/lb",N,.35,`NRE = entering comp − entering evap = ${K.f1(h1)} − ${K.f1(h5)} = <b>${K.f1(N)} Btu/lb</b>. Point 6 has the same enthalpy as point 5.`],HOC:["the heat of compression (HOC)","Btu/lb",H,.35,`HOC = leaving comp − entering comp = ${K.f1(h2)} − ${K.f1(h1)} = <b>${K.f1(H)} Btu/lb</b>.`],HOR:["the heat of rejection","Btu/lb",h2-h5,.35,`Heat of rejection = ${K.f1(h2)} − ${K.f1(h5)} = <b>${K.f1(h2-h5)} Btu/lb</b>. That's NRE plus HOC.`],COP:["the cycle COP",": 1",N/H,.08,`NRE ${K.f1(N)} ÷ HOC ${K.f1(H)} = <b>${K.f2(N/H)} : 1</b>.`]}[k];
  return {q:`<b>${n}</b>. What is <b>${q[0]}</b>?`,unit:q[1],ans:q[2],tol:q[3],draw,vb:"0 0 720 374",why:q[4]}}});
/* a random fault, drawn over the normal cycle */
RF.drillFault=o=>K.drill({t:"Name the fault",intro:"A new system every time. Dashed is normal, solid is today. Three right in a row.",...o,make:()=>{const n=K.pick(["R-410A","R-454B","R-32","R-22"]),ks=RF.FAULTS.map(f=>f[0]),k=K.pick(ks.slice(1)),sev=K.rnd(70,115)/100,b0={Te:40+K.rnd(-3,4),Tc:105+K.rnd(-8,8)},c0=RF.cycle(n,{...RF.BASE(n),...b0}),c=RF.faultCyc(n,k,sev,b0),G=RF.std(n,{labels:false}),p=v=>K.f0(v-14.696)+" psig";
  const draw=G.s+`<path d="${RF.pathOf(G,c0)}" fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="6 5"/><path d="${RF.pathOf(G,c)}" fill="rgba(192,57,43,.1)" stroke="var(--bad)" stroke-width="3" stroke-linejoin="round"/>`+K.tag(96,50,n,{a:"start",c:"v"});
  return {q:"What's wrong with it?",opts:ks.slice(1).map(RF.FNAME),ans:ks.indexOf(k)-1,draw,vb:"0 0 720 374",reads:[["Suction",p(c.Ps)],["Normal suction",p(c0.Ps)],["Head",p(c.Pd)],["Normal head",p(c0.Pd)],["Superheat",K.f0(c.sh)+"°F"],["Subcooling",K.f0(c.sc)+"°F"]],why:RF.WHY[k]}}});
/* plot a cycle yourself: five readings, four points to drag into place, then the numbers */
RF.plotJob=o=>({t:"Plot one yourself",intro:"New readings every time. Drag each point to where it belongs, then work out the numbers.",...o,mount(el,done){let J;this.job2=()=>J;
 const LAB={1:"Entering compressor",2:"Leaving compressor",5:"Liquid line",6:"Entering evaporator"},I=[1,2,5,6];
 const mk=()=>{const n=K.pick(["R-134a","R-410A","R-32"].filter(x=>!J||x!==J.n)),c=RF.rndCyc(n),v={n,atm:14.696,dp:Math.round(c.Pd-14.696),sp:Math.round(c.Ps-14.696),llt:Math.round(c.T5),slt:Math.round(c.T1),dlt:Math.round(c.T2)},r=RF.sheet(v),D=PHDATA[n],lo=RF.at(n,-20,"Pd"),dh=(D.H[1]-D.H[0])/12;
  J={n,v,r,sel:1,ok:{},msg:"",want:{1:[r.t.enter,r.Ps],2:[r.t.leave,r.Pd],5:[r.t.evap,r.Pd],6:[r.t.evap,r.Ps]},at:{1:[D.H[0]+dh*5,lo],2:[D.H[0]+dh*6,lo],5:[D.H[0]+dh*3,lo],6:[D.H[0]+dh*4,lo]},num:null}};
 const TOL=()=>{const D=PHDATA[J.n];return [(D.H[1]-D.H[0])*.022,.07]};
 const judge=()=>{const [th,tp]=TOL(),bad=[],v=J.v,r=J.r;I.forEach(i=>{if(J.ok[i])return;const [h,P]=J.at[i],[H,Q]=J.want[i],hi=i===2||i===5,g=hi?v.dp:v.sp;
   if(Math.abs(P/Q-1)>tp)bad.push(`<b>Point ${i}</b> is at ${K.f0(P)} psia. The ${hi?"high":"low"} side reads ${g} psig, and ${g} + 14.7 = ${K.f1(g+14.696)} psia.`);
   else if(Math.abs(h-H)>th)bad.push(`<b>Point ${i}</b> has the right pressure. `+(i===6?"The metering device doesn't add or remove heat, so 6 sits straight below 5.":(()=>{const w=RF.where(J.n,Q,h),T={1:v.slt,2:v.dlt,5:v.llt}[i];return `Now slide it sideways to the ${T}°F line. `+(w.reg==="mix"?"Inside the dome it's still part liquid.":w.reg==="liq"&&i!==5?"That's liquid. This one is vapor, right of the dome.":w.reg==="vap"&&i===5?"That's vapor. The liquid line is left of the dome.":`It's at ${K.f0(w.T)}°F.`)})()));
   else{J.ok[i]=1;J.at[i]=[H,Q]}});J.msg=bad.length?`<ul class="plM">${bad.map(b=>`<li>${b}</li>`).join("")}</ul>`:"";const next=I.find(i=>!J.ok[i]);if(next)J.sel=next};
 const all=()=>I.every(i=>J.ok[i]);
 const pic=()=>{const G=J.G=RF.std(J.n,{labels:false}),r=J.r;let s=G.s;
  if(all()){s+=`<path d="M${G.X(r.t.evap)} ${G.Y(r.Ps)} H${G.X(r.t.enter)} L${G.X(r.t.leave)} ${G.Y(r.Pd)} H${G.X(r.t.evap)} Z" fill="rgba(210,162,76,.14)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>`;[[r.t.evap,r.Ps,0],[r.t.enter,r.Ps,-14],[r.t.leave,r.Pd,14]].forEach(([h,P,dx])=>{s+=`<path d="M${G.X(h)} ${G.Y(P)} V324" stroke="var(--muted)" stroke-width="1.2" stroke-dasharray="4 4"/>`+K.tag(G.X(h)+dx,316,K.f1(h),{c:"v"})})}
  else{const [h,P]=J.at[J.sel];s+=`<path d="M78 ${G.Y(P)} H678 M${G.X(h)} 24 V324" stroke="var(--brass)" stroke-width="1" stroke-dasharray="3 4"/>`}
  I.forEach(i=>{const [h,P]=J.at[i],x=G.X(h),y=G.Y(P),c=J.ok[i]?"var(--ok)":i===J.sel?"var(--brass)":"var(--ink)";s+=(J.ok[i]?`<circle cx="${x}" cy="${y}" r="9" fill="${c}" stroke="var(--paper)" stroke-width="2.4"/>`:K.handle(x,y,String(i),{c}))+K.lbl(x+(i===5||i===6?-15:15),y+(i===1||i===6?20:-10),i,{size:16,a:i===5||i===6?"end":"start"})});
  const v=el.querySelector("svg");v.innerHTML=s+K.tag(96,50,J.n,{a:"start",c:"v"});K.legible(v)};
 const live=()=>{const q=el.querySelector(".plL");if(!q||all())return;const [h,P]=J.at[J.sel],w=RF.where(J.n,P,h);q.innerHTML=`Point <b>${J.sel}</b>, ${LAB[J.sel].toLowerCase()}: <b>${K.f0(P)} psia</b>, <b>${K.f0(w.T)}°F</b>, ${w.reg==="liq"?"liquid":w.reg==="vap"?"vapor":K.f0(w.x*100)+"% vapor"}`};
 const draw=()=>{pic();const v=J.v,q=el.querySelector(".plB");
  q.innerHTML=`<div class="reads lsReads">${K.reads([["Suction",v.sp+" psig"],["Discharge",v.dp+" psig"],["Suction line",v.slt+"°F"],["Discharge line",v.dlt+"°F"],["Liquid line",v.llt+"°F"],["Atmosphere","14.7 psia"]])}</div>`+
   (all()?`<p class="lsRes ok">All four are in place${J.num?"":". The dashed lines give the enthalpies: now the numbers"}.</p><form class="plF drA">${[["NRE","Btu/lb"],["HOC","Btu/lb"],["COP",": 1"]].map(([k,u])=>`<label class="phIn drIn">${k}<input type="text" inputmode="decimal" autocomplete="off" data-n="${k}" value="${J.num?.[k]??""}"><em>${u}</em></label>`).join("")}<button class="btn blue">Check the numbers</button></form>`
   :`<div class="plN" role="group" aria-label="Which point to move">${I.map(i=>`<button type="button" class="btn sm${J.ok[i]?" ok":""}" data-i="${i}" aria-pressed="${i===J.sel}"${J.ok[i]?" disabled":""}>${J.ok[i]?"✓ ":""}${i} ${LAB[i]}</button>`).join("")}</div><p class="plL note" aria-live="polite"></p><div class="plF"><span class="note">Fine tune</span>${[["l","◀","less heat"],["r","▶","more heat"],["u","▲","more pressure"],["d","▼","less pressure"]].map(([k,t,a])=>`<button type="button" class="btn sm" data-m="${k}" aria-label="${a}">${t}</button>`).join("")}<button type="button" class="btn blue plC">Check the points</button></div>`)+
   `<div class="plR" aria-live="polite">${J.msg}</div><div class="btns"><button type="button" class="btn sm plX">New readings</button></div>`;live()};
 el.innerHTML=`<div class="lsCase plJ"><div class="drawing"><div class="scroller"><svg viewBox="0 0 720 374" role="img" aria-label="P-H chart with points to drag"></svg></div></div><div class="plB"></div></div>`;
 K.dragger(el.querySelector("svg"),(p,k)=>{const q=J.G.inv(Math.max(78,Math.min(678,p.x)),Math.max(24,Math.min(324,p.y)));J.at[k]=[q.h,q.P];pic();live()},k=>{J.sel=+k;draw()});
 el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.i){J.sel=+b.dataset.i;draw()}else if(b.dataset.m){const [h,P]=J.at[J.sel],D=PHDATA[J.n],st=(D.H[1]-D.H[0])/200,m=b.dataset.m,lim=(x,a,z)=>Math.max(a,Math.min(z,x));J.at[J.sel]=[lim(h+(m==="l"?-st:m==="r"?st:0),D.H[0],D.H[1]),lim(P*(m==="u"?1.015:m==="d"?1/1.015:1),RF.at(J.n,-45,"Pd"),D.c[1]*1.3)];pic();live()}
  else if(b.classList.contains("plC")){judge();draw()}else if(b.classList.contains("plX")){mk();draw()}});
 el.addEventListener("submit",e=>{e.preventDefault();const g=k=>parseFloat(el.querySelector(`[data-n="${k}"]`).value.replace(/[^\d.\-]/g,"")),t=J.r.t,N={NRE:g("NRE"),HOC:g("HOC"),COP:g("COP")};J.num={};for(const k in N)J.num[k]=isFinite(N[k])?N[k]:"";
  if(Object.values(N).some(x=>!isFinite(x))){J.msg="Fill in all three.";draw();return}
  const w=[];if(Math.abs(N.NRE-t.NRE)>.4)w.push(`NRE is entering comp − entering evap: ${K.f1(t.enter)} − ${K.f1(t.evap)}.`);if(Math.abs(N.HOC-t.HOC)>.4)w.push(`HOC is leaving comp − entering comp: ${K.f1(t.leave)} − ${K.f1(t.enter)}.`);if(Math.abs(N.COP-t.COP)>.12)w.push("COP is NRE ÷ HOC.");
  J.msg=w.length?`<p class="lsRes no">${w.join(" ")}</p>`:`<p class="lsRes ok"><b>Right.</b> Superheat ${K.f1(J.r.sh)}°F, subcooling ${K.f1(J.r.sc)}°F, NRE ${K.f1(t.NRE)}, HOC ${K.f1(t.HOC)}, COP ${K.f2(t.COP)} : 1.</p>`;draw();if(!w.length)done(true)});
 mk();draw()}});
