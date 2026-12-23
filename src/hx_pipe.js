/* ============ PIPE IN PIPE: the bench where you see what all exchangers do ============
 Hot water runs through a copper tube, cold water around it in a bigger pipe. A four-way valve turns the cold water around. */
const HXP={
 /* films inside and outside the 7/8 in. tube, Btu/h per sq ft and °F; dirt adds a layer */
 ua:(L,qh,qc,F={})=>qh<=0||qc<=0?0:.229*L/(1/(750*Math.pow(qh/2,.8))+1/(600*Math.pow(qc/2,.8))+(F.scale?.0045:0))*(F.air?.6:1),
 run(S,F,V,dt){const M=HXM;S.qh=V.qh*(F.kink?.35:1);S.qc=V.qc;S.way=(S.dir==="pf")!==!!F.swap?"pf":"cf";
  const o=S.o=M.meet(S.way,500*S.qh,500*S.qc,V.Th,V.Tc,HXP.ua(V.L,S.qh,S.qc,F));S.ho=M.to(S.ho??o.ho,o.ho,dt,5);S.co=M.to(S.co??o.co,o.co,dt,5)}
};
(A=>{const h=HA,f1=h.f1,N=25,X0=150,X1=650,Y=196,SC=[40,180];
const tc=T=>A.tc(T,SC);
A.pipeB={x:X0,y:412,w:X1-X0,h:112,rx:692};
const HOSE={a:["M378 84C300 84 186 82 186 140","M422 84C500 84 614 82 614 140"],x:["M378 84C322 84 326 120 400 122S614 96 614 140","M422 84C478 84 474 104 400 106S186 96 186 140"]};
/* what the picture shows */
A.pipeLook=(S,F,V,o={})=>{const L={},a=S._a||{h:0,c:0,ph:0,now:0},r=S.o,cf=S.way==="cf",sw=!!F.swap,hs=sw?HOSE.x:HOSE.a,seen=o.seen||F,st=c=>({stroke:c});
 L.hin=st(tc(V.Th));L.hout=st(tc(S.ho));L.sup=st(tc(V.Tc));
 /* the lever sends the supply to the valve's right port in counterflow, to the left one in parallel */
 const supR=S.dir!=="pf",Ts=tc(V.Tc),To=tc(S.co);L.hl={d:hs[0],stroke:supR?To:Ts};L.hr={d:hs[1],stroke:supR?Ts:To};L.hlo={d:hs[0]};L.hro={d:hs[1]};L.hlb={d:hs[0]};L.hrb={d:hs[1]};L.hlg={d:hs[0]};L.hrg={d:hs[1]};
 const fl=(q,v)=>({opacity:q>.05?.95:0,"stroke-dashoffset":f1(v)});L.fhl=Object.assign({d:hs[0]},fl(S.qc,supR?a.c:-a.c));L.fhr=Object.assign({d:hs[1]},fl(S.qc,supR?-a.c:a.c));
 L.plug={transform:`rotate(${supR?0:90} 400 84)`};L.lever={transform:`rotate(${supR?0:90} 400 84)`};L.dr=st(To);
 L.pA={stroke:To,d:supR?"M378 84Q400 84 400 106":"M400 106Q400 84 422 84"};L.pB={stroke:Ts,d:supR?"M400 62Q400 84 422 84":"M400 62Q400 84 378 84"};
 for(let i=0;i<N;i++){const q=HXM.at(r,(i+.5)/N);L["h"+i]={fill:tc(q[0])};L["c"+i]={fill:tc(q[1])}}
 let mx=1;const D=[...Array(8)].map((_,i)=>{const q=HXM.at(r,(60*i+40)/500),d=Math.max(0,q[0]-q[1]);return d});mx=Math.max(20,...D);D.forEach((d,i)=>L["w"+i]={opacity:r.still?0:f1(h.cl(d/mx,.06,1)*.95),transform:`translate(0 ${f1(-((a.now*7+i*2)%4))})`});D.forEach((d,i)=>L["v"+i]={opacity:r.still?0:f1(h.cl(d/mx,.06,1)*.95),transform:`translate(0 ${f1((a.now*7+i*2)%4)})`});
 const cs=cf?a.c:-a.c;L.fi=fl(S.qh,-a.h);L.fct=fl(S.qc,cs);L.fcb=fl(S.qc,cs);L.fin=fl(S.qh,-a.h);L.fout=fl(S.qh,-a.h);L.fsup=fl(S.qc,-a.c);L.fdr=fl(S.qc,-a.c);
 L.scale={opacity:seen.scale?1:0};L.air={opacity:seen.air?1:0};L.kink={display:h.onoff(seen.kink)};
 L.hi={$:V.Th.toFixed(1)};L.ho={$:S.ho.toFixed(1)};L.cl={$:(cf?S.co+(F.dial?14:0):V.Tc).toFixed(1)};L.cr={$:(cf?V.Tc:S.co+(F.dial?14:0)).toFixed(1)};L.tcl={"data-go":cf?"dl:co":"dl:ci"};L.tcr={"data-go":cf?"dl:ci":"dl:co"};
 const rd=S.rd||{},ok=id=>({opacity:rd[id]?1:0});L.hiok=ok("hi");L.hook=ok("ho");L.clok=ok(cf?"co":"ci");L.crok=ok(cf?"ci":"co");L.mhok={opacity:rd.qh?1:0};L.mcok={opacity:rd.qc?1:0};
 L.mh={$:S.qh.toFixed(1)};L.mc={$:S.qc.toFixed(1)};L.set={$:`${Math.round(V.Th)}\u00b0F`};L.len={$:`${V.L} FT OF PIPE`};L.imp={transform:`rotate(${f1(-(a.ph%360))})`};
 L.lab={display:h.onoff(S.labels!==false)};L.wayT={$:S.dir==="pf"?"SET TO PARALLEL FLOW":"SET TO COUNTERFLOW"};const px=X0+(S.px??.5)*(X1-X0);L.pr={transform:`translate(${f1(px)} 0)`};
 return L};
const meter=(k,id,x,y,go,n)=>A.part("meter",`<rect x="${x-34}" y="${y-19}" width="68" height="38" fill="transparent"/>${A.fl(x-29,y,22)}${A.fl(x+29,y,22)}<rect class="hl" x="${x-24}" y="${y-15}" width="48" height="30" rx="4" fill="url(#rfXgreen)" stroke="#12301f"/><rect x="${x-20}" y="${y-11}" width="40" height="16" rx="2" fill="#dfe7d2" stroke="#5f6a55" stroke-width=".8"/><text ${k.a(id)} x="${x}" y="${y+2}" style="font:600 13px var(--mono),monospace;text-anchor:middle;fill:#1c2a18">${k.t(id)}</text><text x="${x}" y="${y+12.500}" style="font:600 8.500px var(--display),sans-serif;letter-spacing:.06em;text-anchor:middle;fill:#e4f2e9">GPM</text><circle ${k.a(id+"ok")} cx="${x+24}" cy="${y-14}" r="4.500" fill="#1e9a4a" stroke="#fff" stroke-width="1.200"/>`,{go,n});
const th=(k,id,x,y,len,go,n,gid)=>A.th(k,id,x,y,len,1,"thermo",{go,n}).replace("<g ",gid?`<g ${k.a(gid)} `:"<g ");
A.pipeSvg=(p,L)=>{const k=h.pen(p,L),P=A.part,seg=(id,y,H)=>Array.from({length:N},(_,i)=>`<rect ${k.a(id+i)} x="${X0+i*20}" y="${y}" width="20.500" height="${H}"/>`).join("");
 let s=A.defs()+A.room(345,372)+`<rect x="20" y="8" width="96" height="20" rx="3" fill="#fdfcf8" stroke="#b9b09c"/>`+h.l(68,22,"TEST BENCH",{a:"middle",s:13});
 /* hot water return under the bench, with pump and meter */
 s+=P("loop",A.cu("M650 196H730V330H50V285",k.a("hout"),12)+A.run(k.a("fout"),"M650 196H730V330H50V285"));
 s+=`<g fill="url(#rfXwood)" stroke="#6b4a25"><rect x="104" y="295" width="12" height="56"/><rect x="684" y="295" width="12" height="56"/><rect x="8" y="285" width="784" height="10" rx="1.500"/></g>`;
 s+=`<g transform="translate(300 330) scale(.6)">${A.pump(k,"imp",0,0,-1,"pump")}</g>`+meter(k,"mh",560,330,"dl:qh","Hot water flow meter");
 s+=`<g ${k.a("kink")}><path d="M700 188q12 -12 16 8t14 6" stroke="#4e2410" stroke-width="7" fill="none"/>${h.l(716,178,"KINK",{a:"middle",s:12.5,c:"#a3271a",h:"#eceeed"})}</g>`;
 /* the heater on the bench */
 s+=P("heater",`${A.shade(50,286,42,3)}<rect class="hl" x="14" y="126" width="72" height="159" rx="12" fill="url(#zSteel)" stroke="#39434a"/><path d="M14 146H86M14 266H86" stroke="#8d989e"/><rect x="24" y="158" width="52" height="24" rx="3" fill="#2a2f33"/><text ${k.a("set")} x="50" y="175" style="font:600 13px var(--mono),monospace;text-anchor:middle;fill:#ffb27a">${k.t("set")}</text>${h.l(50,212,"HOT",{a:"middle",s:13})}${h.l(50,227,"WATER",{a:"middle",s:13})}`);
 s+=P("tube",A.cu("M86 196H150",k.a("hin"),12)+A.run(k.a("fin"),"M86 196H150"));
 /* cold water: supply, four-way valve, hoses, drain behind the exchanger */
 s+=P("loop",A.cu("M400 106V285",k.a("dr"),11)+A.run(k.a("fdr"),"M400 106V285"));
 s+=P("loop",A.cu("M800 34H400V62",k.a("sup"),12)+A.run(k.a("fsup"),"M800 34H400V62"))+meter(k,"mc",600,34,"dl:qc","Cold water flow meter");
 const hose=(i,f)=>`<path ${k.a(i+"g")} fill="none" stroke="transparent" stroke-width="22"/><path ${k.a(i+"b")} fill="none" stroke="#1b2023" stroke-width="13" stroke-linecap="round"/><path ${k.a(i+"o")} fill="none" stroke="#6b7a83" stroke-width="10.500" stroke-linecap="round"/><path ${k.a(i)} fill="none" stroke-width="7" stroke-linecap="round"/>`+A.run(k.a(f),"");
 s+=P("hose",hose("hl","fhl")+hose("hr","fhr"));
 s+=P("fourway",`<circle class="hl" cx="400" cy="84" r="25" fill="url(#zBrass)" stroke="#5e400e" stroke-width="1.300"/><circle cx="400" cy="84" r="19" fill="#59646b" stroke="#2a3136"/><path ${k.a("pA")} fill="none" stroke-width="9"/><path ${k.a("pB")} fill="none" stroke-width="9"/><g ${k.a("lever")}><path d="M400 84L432 116" stroke="#6b150d" stroke-width="8" stroke-linecap="round"/><path d="M400 84L432 116" stroke="#d14336" stroke-width="5" stroke-linecap="round"/></g><circle cx="400" cy="84" r="4.500" fill="#c9d1d5" stroke="#2a3136"/>`,{go:"flip",n:"Four-way valve: turn the cold water around"});
 /* the exchanger, cut open from end to end */
 s+=[230,570].map(x=>`<path d="M${x-16} 285L${x-10} 236H${x+10}L${x+16} 285Z" fill="url(#rfXironv)" stroke="#14181b"/>`).join("");
 s+=P("shell",`<rect class="hl" x="${X0}" y="160" width="${X1-X0}" height="72" rx="2" fill="#55626a" stroke="#14181b" stroke-width="1.400"/><rect x="${X0}" y="160" width="${X1-X0}" height="8" fill="url(#rfXhat)"/><rect x="${X0}" y="224" width="${X1-X0}" height="8" fill="url(#rfXhat)"/><rect x="${X0}" y="161" width="${X1-X0}" height="2" fill="#fff" opacity=".5"/>${seg("c",168,56)}${[186,614].map(x=>`<path d="M${x-8} 160V136H${x+8}V160" fill="url(#zSteelH)" stroke="#14181b"/><rect x="${x-11}" y="140" width="22" height="7" rx="1.500" fill="url(#zBrassH)" ${A.br}/>`).join("")}`);
 s+=`<g ${k.a("air")} pointer-events="none"><path d="M236 168H606V174Q560 179 520 174T440 175T350 174T270 175T236 172Z" fill="#f2f7fa" opacity=".93"/>${[260,300,352,398,447,500,548,590].map((x,i)=>`<circle cx="${x}" cy="${177+i%3}" r="${1.6+i%2}" fill="#fff" stroke="#9fb7c6" stroke-width=".6"/>`).join("")}</g>`;
 s+=P("tube",`<rect class="hl" x="${X0-3}" y="180" width="${X1-X0+6}" height="32" fill="url(#zCuH)" stroke="#4e2410"/>${seg("h",185,22)}<g ${k.a("scale")}><rect x="${X0}" y="185" width="${X1-X0}" height="5.500" fill="url(#rfXdirt)"/><rect x="${X0}" y="201.500" width="${X1-X0}" height="5.500" fill="url(#rfXdirt)"/></g>`);
 s+=`<g pointer-events="none" stroke="#ffd34d" stroke-width="2.200" fill="none" stroke-linecap="round">${[...Array(8)].map((_,i)=>{const x=190+60*i;return `<g ${k.a("w"+i)}><path d="M${x} 183q-3 -3 0 -6t0 -6m-3.500 3.500l3.500 -4l3.500 4"/></g><g ${k.a("v"+i)}><path d="M${x} 209q-3 3 0 6t0 6m-3.500 -3.500l3.500 4l3.500 -4"/></g>`}).join("")}</g>`;
 s+=A.run(k.a("fi"),`M${X0} 196H${X1}`,2.6)+A.run(k.a("fct"),`M${X0+20} 174H${X1-20}`)+A.run(k.a("fcb"),`M${X0+20} 218H${X1-20}`);
 s+=[X0,X1].map(x=>`<rect x="${x-7}" y="156" width="14" height="80" rx="3" fill="url(#rfXironv)" stroke="#14181b"/><rect x="${x-10}" y="184" width="20" height="24" rx="3" fill="url(#zBrassH)" ${A.br}/>`).join("");
 s+=P("bleed",`<rect x="${488}" y="138" width="24" height="24" fill="transparent"/><rect x="494" y="150" width="12" height="11" rx="1.500" fill="url(#zBrassH)" ${A.br}/><path class="hl" d="M492 150V145H508V150Z" fill="#c9d1d5" stroke="#2a3136" stroke-width=".9"/>`);
 s+=th(k,"hi",116,190,44,"dl:hi","Hot water in")+th(k,"ho",692,190,44,"dl:ho","Hot water out")+th(k,"cl",244,160,40,"dl:co","Cold water, left end","tcl")+th(k,"cr",556,160,40,"dl:ci","Cold water, right end","tcr");
 /* the marker: the same place on the exchanger and on the graph */
 s+=`<g ${k.a("pr")} pointer-events="none"><path d="M0 152V240" stroke="#111" stroke-width="1.600" stroke-dasharray="4 3"/><path d="M-7 240H7L0 248Z" fill="#111"/></g><rect class="hxDrag" data-x0="${X0}" data-w="${X1-X0}" x="${X0}" y="234" width="${X1-X0}" height="20" fill="transparent" style="cursor:ew-resize;touch-action:pan-y"/>`;
 s+=`<path d="M152 266H648M152 261V271M648 261V271" stroke="${h.MU}" stroke-width="1" fill="none"/><rect x="256" y="257" width="116" height="18" fill="#dfe2e1"/>`+A.txt(314,270.500,k.a("len"),k.t("len"),{s:13});
 s+=`<g ${k.a("lab")} pointer-events="none">`+h.l(140,120,"HOT IN",{s:12.5,a:"end"})+h.l(720,120,"HOT OUT",{s:12.5,a:"end"})+h.l(690,22,"COLD WATER",{s:12.5})+A.txt(256,60,k.a("wayT"),k.t("wayT"),{s:13})+h.l(412,281,"TO THE DRAIN",{s:12})+`</g>`;
 return s+HXG.frame(k,A.pipeB)};
})(HXA);

SRC.temhx=["The Engineering Mindset: heat exchangers used in HVAC (what each type looks like and where it is used)","https://theengineeringmindset.com/heat-exchangers-explained/"];
const XPIPE={id:"xpipe",p:"xa_",name:"Pipe in pipe",txvOnly:[],hidden:[],svcS:{},at:0,sheet:HXS,
 legend:[["linear-gradient(90deg,#2f7fd6,#9a6cc0,#d8402b)","Water, cold to hot"],["#ffd34d","Heat going through the tube",1]],
 tip:"Drag the marker along the pipe or the graph. Tap the red lever to turn the cold water around.",
 lamps:[["cf","Counterflow","g"],["x","Cold leaves hotter than hot leaves","a"]],
 sliders:[
  {k:"qh",l:"Hot water",u:" gpm",min:.5,max:6,step:.1,v:2,n:[1,4]},
  {k:"qc",l:"Cold water",u:" gpm",min:.5,max:6,step:.1,v:2,n:[1,4]},
  {k:"L",l:"Length of the exchanger",u:" ft",min:5,max:60,step:1,v:20,n:[10,40],note:"More length is more surface."},
  {k:"Th",l:"Hot water comes in at",u:"\u00b0F",min:90,max:180,step:1,v:140,n:[120,160]},
  {k:"Tc",l:"Cold water comes in at",u:"\u00b0F",min:40,max:85,step:1,v:60,n:[45,75]}],
 faults:[["scale","Scale inside the tube"],["kink","Hot water hose kinked"],["swap","Cold water hoses on the wrong ends"],["air","Air trapped in the outer pipe"],["dial","Cold water outlet thermometer reads wrong"]],
 na:()=>false,
 scenarios:[{l:"Scale in the tube, and the hot water pinched off too",f:["scale","kink"],v:{},speed:10},{l:"Hoses swapped on a long exchanger: twice the pipe, hardly any more heat",f:["swap"],v:{L:40},speed:10}],
 startMsg:()=>"Hot water at 140\u00b0F and 2 gpm runs through the tube. Cold water at 60\u00b0F and 2 gpm runs around it, the other way.",
 init(){const o=hxMain(this)&&this.S||{},S={t:0,dead:null,dir:o.dir||"cf",px:o.px??.7,m:{},rd:{},qh:2,qc:2};HXP.run(S,{},this.V,0);S.m={};return S},
 onFault(){},mkey:S=>S.dir,
 val(id){const S=this.S,V=this.V;return ({"dl:hi":V.Th,"dl:ho":S.ho,"dl:ci":V.Tc,"dl:co":S.co+(this.F.dial?14:0),"dl:qh":S.qh,"dl:qc":S.qc})[id]},
 spot:id=>({"dl:hi":"Hot water in","dl:ho":"Hot water out","dl:ci":"Cold water in","dl:co":"Cold water out","dl:qh":"Hot water flow","dl:qc":"Cold water flow"})[id],spots:[],
 go(id){const S=this.S;if(id==="flip"){S.dir=S.dir==="cf"?"pf":"cf";log(this,S.dir==="cf"?"Four-way valve turned: the lever says counterflow.":"Four-way valve turned: the lever says parallel flow.");syncSwitches();if(this===cur)fwCmpSync();return}
  if(/q[hc]$/.test(id)){const a=id.slice(3);S.rd[a]=1;log(this,`${this.spot(id)}: ${this.val(id).toFixed(1)} gpm.`);HXT.read(this);return}HXT.go(this,id)},
 switches:[{g:"Cold water",q:1,label:"Four-way valve",opts:[["cf","counterflow: against the hot water"],["pf","parallel flow: along with the hot water"]],get:S=>S.dir,set(sim,v){if(sim.S.dir!==v)sim.go("flip")}},
  {g:"Drawing",l:S=>`Names: ${S.labels===false?"off":"on"}`,on:S=>S.labels!==false,act(sim){sim.S.labels=sim.S.labels===false}}],
 actions:[],resets:()=>[],
 reads(S){const V=this.V,r=S.o;if(this.mystery)return [["Hot water set to",`${Math.round(V.Th)}\u00b0F`],["Cold water",`${Math.round(V.Tc)}\u00b0F`],["Pipe",`${V.L}<small>ft</small>`],["Lever",S.dir==="cf"?"counterflow":"parallel"]];
  return [["Heat",`${HXM.btu(500*S.qh*(V.Th-S.ho))}<small>Btu/h</small>`],["Of the most possible",`${Math.round(r.e*100)}%`],["Hot water",`${Math.round(V.Th)} to ${S.ho.toFixed(1)}\u00b0F`],["Cold water",`${Math.round(V.Tc)} to ${S.co.toFixed(1)}\u00b0F`]]},
 status(S){const V=this.V,d=S.co-S.ho;if(this.mystery)return "The bench runs. Tap the thermometers and the flow meters to write the readings down.";
  return S.way==="cf"?d>1?`Counterflow: the cold water leaves ${d.toFixed(0)} degrees hotter than the hot water leaves.`:"Counterflow: the coldest hot water meets the coldest cold water.":`Parallel flow: both ends drift toward ${Math.round((S.qh*V.Th+S.qc*V.Tc)/(S.qh+S.qc))}\u00b0F, and neither can get past it.`},
 lampOn:S=>({cf:S.way==="cf",x:S.co>S.ho+.5}),
 cmp:{t:60,keep:["dir"],pick:()=>.9},
 tests:[["hb",g=>{const a=["dl:hi","dl:ho","dl:ci","dl:co","dl:qh","dl:qc"].map(g);return a.some(x=>x==null)?"":`${HXM.btu(500*a[4]*(a[0]-a[1]))} and ${HXM.btu(500*a[5]*(a[3]-a[2]))} Btu/h`}]],
 checks:[["hb","Heat on both sides: tap all four thermometers and both flow meters",()=>"",2],
  ["hs","Trace the cold water hoses",(S,F)=>F.swap?"The hose from the valve's left port runs to the right end of the pipe, and the other one to the left end. The lever tells the opposite of what happens.":"Each hose goes to its own end of the pipe. What the lever says is true."],
  ["bl","Open the bleed screw on the outer pipe",(S,F)=>F.air?"It hisses for half a minute before water comes. The top of the outer pipe was full of air.":"Water comes at once."],
  ["in","Shut down and look through the tube",(S,F)=>F.scale?"A hard tan crust all around the inside of the tube, as thick as a coin.":"Bare copper."],
  ["cl","Hold a second thermometer against the outlets",(S,F,V)=>F.dial?`Cold water out: the second thermometer says ${S.co.toFixed(1)}\u00b0F, the one in the pipe ${(S.co+14).toFixed(1)}.`:"All four agree within a degree."],
  ["ho","Follow the hot water line",(S,F)=>F.kink?"The hose at the outlet is bent flat.":"No kinks, valves open."]],
 prove:{scale:[["hb","in"]],kink:[["hb","ho"]],swap:["hs"],air:[["hb","bl"]],dial:[["hb","cl"]]},
 sheetTip:"Tap the four thermometers and the two flow meters. What you read is written down here. Gray means it has changed since.",
 sheetHow:["<b>The two heats must agree.</b> What the hot water loses, the cold water gains. If they don't, a reading is wrong.","<b>Heat down, both flows right:</b> look at the surface: scale, air, or water running the wrong way.","<b>One side changes a lot, the other hardly:</b> the side that changes a lot has too little flow."],
 sheetRows(g){return HXS.water(this,id=>g(id==="fl:h"?"dl:qh":id==="fl:c"?"dl:qc":id),{h:"Hot",c:"Cold",d:{qh:2,qc:2},p:0,pf:this.S.way==="pf",ua:(a,b)=>HXP.ua(this.V.L,a,b)}).replace(/green dots/g,"tap the meter")},
 step(dt){const S=this.S;S.t+=dt;HXP.run(S,this.F,this.V,dt);if(hxMain(this))HXT.read(this)},
 seen(){const m=this.mystery,F=this.F;if(!m)return F;const G=Object.assign({},F),d=this.call&&this.call.did||{},w={scale:"in",air:"bl",kink:"ho"}[m[0]];if(w&&!d[w])G[m[0]]=false;return G},
 graph(){const S=this.S,V=this.V,r=S.o,L=V.L,xl=["0 ft",`${L} ft`];
  if(this.mystery){const g=id=>HXT.get(this,"dl:"+id),a=["hi","ho","ci","co"].map(g),cf=S.way==="cf",P=[],E=[];if(a[0]){P.push([0,a[0].v,"h"]);E.push([0,a[0].v,"h"])}if(a[1])E.push([1,a[1].v,"h"]);if(a[2])E.push([cf?1:0,a[2].v,"c"]);if(a[3])E.push([cf?0:1,a[3].v,"c"]);
   const l=[];if(a[0]&&a[1])l.push({c:"h",p:[[0,a[0].v],[1,a[1].v]],dash:"3 6"});if(a[2]&&a[3])l.push({c:"c",p:cf?[[0,a[3].v],[1,a[2].v]]:[[0,a[2].v],[1,a[3].v]],dash:"3 6"});return {L:l,ends:E,pts:E.map(e=>[e[0],e[1]]),xl,note:E.length?"Only what you have read":"Tap the thermometers: the graph shows what you have read"}}
  const f=S.px??.5,q=HXM.at(r,f),cf=S.way==="cf",U=r.UA/L,n=HXG.lines(r);
  return {L:n,ends:[[0,V.Th,"h"],[1,r.ho,"h"],[0,HXM.at(r,0)[1],"c"],[1,HXM.at(r,1)[1],"c"]],f,rd:{p:q,c:["h","c"],t:[`hot  ${q[0].toFixed(0)}\u00b0F`,`cold ${q[1].toFixed(0)}\u00b0F`,`${(q[0]-q[1]).toFixed(0)}\u00b0F apart`,`${HXM.btu(U*(q[0]-q[1]))}`,"Btu/h a ft"]},also:[V.Th,V.Tc],xl}},
 draw(dt){const S=this.S,V=this.V,p=this.p,a=HXA.spin(S,dt);a.h+=Math.min(.1,dt)*(18+S.qh*22);a.c+=Math.min(.1,dt)*(18+S.qc*22);a.ph+=Math.min(.1,dt)*360;HA.set(p,HXA.pipeLook(S,this.F,V,{seen:this.seen()}));HXT.graph(this,HXA.pipeB)},
 boom:()=>({t:"",b:"",wreck:0}),
 parts:{
  shell:{n:"Outer pipe",s:"Cold water runs around the tube.",w:"A steel pipe with a copper tube through the middle. It is the simplest exchanger there is. Rolled up in a spiral, it is the coaxial coil of a water-source heat pump.",y:"The two waters never mix. Heat goes through the tube's wall wherever one side is hotter than the other, and twice the difference pushes twice the heat through.",f:"Air collects at the top and keeps the water off the tube. Bleed it.",src:["temhx"],faults:["air"]},
  tube:{n:"Inner tube",s:"The surface the heat goes through.",w:"A 7/8 in. copper tube. Its wall hardly slows the heat down. What slows it down is the thin film of slow water on both sides.",y:"More flow makes those films thinner. More length gives more surface. Both bring the two waters closer together.",f:"Scale is a third layer, and it passes heat about 200 times worse than copper. The flow stays the same, and the heat drops.",src:["temhx"],faults:["scale"]},
  fourway:{n:"Four-way valve",s:"Turns the cold water around.",w:"One port gets cold water, one goes to the drain, and two go to the ends of the pipe. A quarter turn swaps those two.",y:"Counterflow: the cold water comes in where the hot water leaves. Parallel: both come in at the same end.",f:"Piped the wrong way around, an exchanger still works, just worse. Nobody notices until it has to deliver all it was sold for.",src:["temhx"],faults:["swap"]},
  hose:{n:"Cold water hoses",s:"From the four-way valve to the ends of the pipe.",w:"Two hoses. Follow them with your finger: that is how you find out which way the water really goes.",y:"Labels and levers can be wrong. The pipes can't.",f:"Swapped hoses turn counterflow into parallel flow.",src:[],faults:["swap"]},
  loop:{n:"Water lines",s:"Hot water back to the heater, cold water in and out.",w:"The hot water goes around in a circle: heater, tube, pump, heater. The cold water comes from the tap and goes down the drain.",y:"The color shows the temperature.",f:"A kinked hose or a half-shut valve cuts the flow. The water that does get through changes temperature a lot more.",src:[],faults:["kink"]},
  pump:{n:"Hot water pump",s:"Moves the hot water around.",w:"A small circulator under the bench.",y:"It sets the gpm on the hot side. Read the real flow on the meter.",f:"Less flow than you set: look for a kink, a shut valve or a plugged strainer.",src:[],faults:[]},
  heater:{n:"Water heater",s:"Keeps the hot water at one temperature.",w:"An electric tank heater, set to the temperature you pick below.",y:"It replaces the heat the cold water takes away.",f:"If hot water comes in colder, all other temperatures move with it. Compare the differences, not the numbers alone.",src:[],faults:[]},
  thermo:{n:"Thermometers",s:"One where each water comes in, and one where it leaves.",w:"Digital thermometers in wells. Tap one, and its reading goes on the test sheet.",y:"Four temperatures and two flows tell everything about an exchanger. Heat = 500 \u00d7 gpm \u00d7 temperature change.",f:"One bad thermometer makes a good exchanger look bad. The heat on both sides has to agree: if it doesn't, check the thermometers first.",src:[],faults:["dial"]},
  meter:{n:"Flow meters",s:"Gallons a minute on each side.",w:"A small paddle wheel in the pipe and a display.",y:"Without the flow you can't work out the heat.",f:"On a job there is often no meter. Then you use the pressure drop across the exchanger, or a flow meter you clamp on the pipe.",src:[],faults:[]},
  bleed:{n:"Bleed screw",s:"Lets the air out.",w:"A small screw at the highest point of the outer pipe.",y:"Open it after every fill until only water comes.",f:"Trapped air covers part of the tube. The flow looks right, and the heat is too low.",src:[],faults:["air"]}},
 illL:{}};
XPIPE.svg=(()=>{XPIPE.V={};XPIPE.sliders.forEach(s=>XPIPE.V[s.k]=s.v);const S={t:0,dir:"cf",px:.7,rd:{},qh:2,qc:2};HXP.run(S,{},XPIPE.V,0);return HXA.pipeSvg("xa_",HXA.pipeLook(S,{},XPIPE.V))})();
PHOTOS.xpipe={shell:[gimg("double pipe heat exchanger")],tube:[gimg("limescale inside copper tube")],fourway:[gimg("four way valve water cutaway")],thermo:[gimg("digital thermowell thermometer solar powered pipe")],meter:[gimg("inline digital water flow meter")]};
HXC.xpipe={
 scale:["The bench ran fine all semester. Now the cold water comes out cooler than it did, with the same settings.",{v:{}},"Both flows are right, the heat on both sides agrees, and it is less than half of what this pipe passed when it was clean. That leaves the surface. A look through the tube shows the scale."],
 kink:["Somebody moved the bench. The cold water doesn't get as warm any more, and the hot water comes back nearly cold.",{v:{}},"The hot side changes far more than the cold side: too little hot water. The meter shows a third of the flow, and the hose is bent flat."],
 swap:["We put new hoses on. Since then the cold water never comes out hotter than the hot water leaves, no matter how long we make the pipe.",{v:{L:40}},"The cold water comes in at the same end as the hot water. That is parallel flow, whatever the lever says. The hoses show why."],
 air:["The bench was drained last week and filled again. It gives much less heat now.",{v:{}},"Flows right, heat on both sides agrees, heat too low: the surface. The bleed screw hisses. Air covered the top of the tube."],
 dial:["My numbers don't add up. The cold water picks up more heat than the hot water loses.",{v:{}},"Heat can't come from nowhere. When the two sides don't agree, one reading is wrong. A second thermometer at the four places finds the bad one."]};
