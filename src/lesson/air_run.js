/* ============ Airflow lessons: the trainer's house, running inside a lesson ============
 Uses lesson/run.js. "house" is the airflow trainer's house: its model AFM (air_sim.js), its picture AFA (air_art.js), its charts AFC (air_chart.js).
 The learner places the tools: a tap on a yellow dot moves a hose, the hood or a probe, and AFM.house.measure writes down what it reads. What was measured before the last change no longer counts.
 A one-column screen shows the part of the house that matters, a camera [x,y,w,h] in the picture's own 800 x 470, with the manometer under it. */
/* first in the page: the same gradients inside a hidden drawing would win otherwise, and then nothing is filled */
document.body.insertAdjacentHTML("afterbegin",`<svg width="0" height="0" style="position:absolute;width:0;height:0" aria-hidden="true" focusable="false">${AFA.defs()}</svg>`);
HL.MV=["ang"];
const AR={H:AFM.house,
 n:v=>Math.round(v).toLocaleString("en-US"),
 /* inches of water with a real minus sign, and with a plus if asked */
 w:(v,plus)=>`${v<=-.005?"\u2212":plus&&v>=.005?"+":""}${Math.abs(v).toFixed(2)}`,wc:(v,plus)=>`${AR.w(v,plus)} in. w.c.`,wcs:(v,plus)=>`${AR.w(v,plus)} <small>in. w.c.</small>`,
 room:i=>AFM.ROOM[i][0].toLowerCase().replace("bedroom","Bedroom")};
HL.M.house={init:V=>AR.H.init(V),spin:(S,F,dt)=>{S.ang=((S.ang||0)+dt*Math.min(900,S.q*.7))%360},step:(S,F,V,dt,ev)=>AR.H.step(S,F,V,dt,t=>ev("ev",t)),
 look:(S,F,V,ms,o)=>AFA.look(S,F,V,{pres:!!(o.m&&o.m.pres),ang:S.ang})};
HL.DEF.house=AFM.V0;
/* a house that has run for h hours with these faults. heat: a winter day. The rest of o lands on the machine */
AR.m=(o={})=>{const {F={},V,s,h=3,heat,...r}=o,m=HL.new("house",{V:{...(heat?{set:70,out:25}:{}),...V},F,s:{mode:heat?"heat":"cool",m:{},...s}});Object.assign(m,r);AR.H.live(m.S,m.F,m.V,h);return m};
/* time passes, and the tools write down what they read */
AR.step=(m,dt)=>{let r=dt;while(r>1e-9){const q=Math.min(1,r);AR.H.step(m.S,m.F,m.V,q);m.t+=q;r-=q;AR.H.measure(m.S,m.F,m.V,(id,t)=>{if(m.tell)m.tell(id,AR.H.TEST[id][0],t)})}};
AR.got=m=>AR.H.tests(m.S,m.F,m.V);
AR.SPD=[["Pause",0],["Real time",1],["10x",10]];
/* ---------- tools ---------- */
AR.TOOL={mano:"Manometer",hood:"Flow hood",temp:"Two probes"};
AR.away=m=>Object.assign(m.S,{red:"open",blue:"open",hand:"red",hood:"",pa:"",pb:"",hp:"pa",mvT:m.S.t});
AR.tools=(m,l=["mano","hood","temp"])=>[l.length>1?"Tool in your hand":"Tool",[...(l.length>1?l.map(k=>["tool_"+k,AR.TOOL[k],{on:m.S.tool===k}]):[]),["away",l.length>1?"Put them away":"Take the hoses off"]]];
/* buttons these lessons share. True when it was one of them */
AR.act=(k,m)=>{if(k.startsWith("tool_")){m.S.tool=k.slice(5);/* a one-column screen turns to where the tool goes */if(HL.nar()){if(k==="tool_mano")m.vw="unit";else if(k==="tool_hood"&&(m.vw||"unit")==="unit")m.vw="day"}}else if(k==="away")AR.away(m);else if(k.startsWith("vw_"))m.vw=k.slice(3);else return false;return true};
AR.tap=(k,m)=>{if(k.includes(":"))AR.H.tap(m.S,m.V,k)};
AR.DOTS={mano:["tool:mano","jack:red","jack:blue","m:p1","m:p2","m:p3","m:p4","m:d1","m:d2","m:out"],hood:["tool:hood","h:r0","h:r1","h:r2","h:r3","h:ret"],temp:["tool:temp",...Object.keys(AFA.SPOT).map(k=>"t:"+k)]};
/* how the site's own test takes each measurement, from tools put away */
AR.MEAS={tesp:["m:p3","m:p2"],fd:["m:p1","m:p2"],cd:["m:p3","m:p4"],rd:["m:p1"],sd:["m:p4"],hood:["tool_hood","h:r0","h:r1","h:r2","h:r3"],grt:["tool_temp","t:grl","t:ret"],split:["tool_temp","t:ret","t:sup"]};
/* what the tool in the hand reads now, for the reading strip */
AR.read=m=>{const S=m.S,H=AR.H,at=(l,k)=>l.find(x=>x[0]===k)[1];if(S.tool==="hood")return S.hood?[["Flow hood",`${AR.n(H.hood(S))} <small>CFM</small>`],["It hangs on",at(H.HOOD,S.hood)]]:[["Flow hood","--"],["It hangs on","nothing yet"]];
 if(S.tool==="temp")return [["pa",1],["pb",2]].map(([q,i])=>{if(!S[q])return [`Probe ${i}`,"--"];const [t,w]=H.spot(S,m.V,S[q]);return [`Probe ${i}: ${at(H.SPOT,S[q])}`,`${HL.f1(t)}\u00b0F <small>${Math.round(Math.min(1,AFM.air.rh(t,w))*100)}% RH</small>`]});
 return [["Manometer",AR.wcs(H.mano(S),1)]]};
/* what has been measured at the present settings, short enough for a pad or the reading strip: [name, value, with unit] */
AR.LIST=[["tesp","TESP"],["fd","Filter"],["cd","Coil"],["rd","Return duct"],["sd","Supply ducts"],["hood","All registers"],["hr","Return grille"],["dr","Under the door"],["split","Split"],["grt","Grille to furnace"]];
AR.val=(k,v)=>/^(hood|hr)$/.test(k)?[AR.n(v),"CFM"]:/^(split|grt)$/.test(k)?[Math.abs(v).toFixed(1)+"\u00b0F",""]:k==="dr"?[Math.abs(v*AFM.PA).toFixed(1),"Pa"]:[AR.w(Math.abs(v)),"in. w.c."];
AR.seen=m=>{const t=AR.got(m);return AR.LIST.filter(([k])=>t[k]!=null).map(([k,l])=>[l,...AR.val(k,t[k])])};
/* registers the hood hasn't been on since the last change */
AR.left=m=>{const h=(m.S.m||{}).H||{},k=AR.H.mkey(m.S,m.F,m.V);return [0,1,2,3].filter(i=>!(h["r"+i]&&h["r"+i].k===k))};
AR.sheet=m=>AR.seen(m).slice(0,6).map(([l,v,u])=>[l,u?`${v} <small>${u}</small>`:v]);
/* a paper pad on the bench. Six lines, filled in as things get measured */
AR.pad=p=>`<g pointer-events="none"><rect x="154" y="394" width="340" height="72" rx="3" fill="#000" opacity=".25"/><rect x="150" y="389" width="340" height="73" rx="3" fill="#fffdf2" stroke="#b9b29a"/><rect x="150" y="389" width="17" height="73" rx="3" fill="#c0392b"/>${[0,1,2,3,4].map(i=>`<circle cx="158.500" cy="${397+i*14}" r="2.600" fill="#fff" stroke="#6e1d14" stroke-width=".8"/>`).join("")}<path d="M172 411.500H484M172 431.500H484M172 451.500H484" stroke="#b7cbe0"/><path d="M329 393V458" stroke="#e3b0a8"/>${[0,1,2,3,4,5].map(i=>{const x=i<3?176:336,y=407+i%3*20;return `<text id="${p}pl${i}" class="lsFix" x="${x}" y="${y}" style="font:italic 500 13px var(--body);fill:#1f3f7a"></text><text id="${p}pv${i}" class="lsFix" x="${x+146}" y="${y}" style="font:italic 700 14px var(--body);text-anchor:end;fill:#1f3f7a"></text>`}).join("")}</g>`;
AR.padSet=(p,m)=>{const a=AR.seen(m),L={};for(let i=0;i<6;i++){L["pl"+i]={$:a[i]?a[i][0]:i===0&&!a.length?"Nothing measured yet":""};L["pv"+i]={$:a[i]?a[i][1]+(a[i][2]==="CFM"?" CFM":a[i][2]==="Pa"?" Pa":""):""}}HA.set(p,L)};
/* ---------- the house as a scene ----------
 cam: the part shown on a one-column screen, or cams {name: camera} picked by m.vw; camW: the same for wide ones. kit false: no instruments on the bench. tools: which ones are there; without the probes a pad with the measured values lies in their place (pad false: nothing). foot: strips under the picture, [{h(narrow), draw(p,m,narrow,o), put(p,m,narrow,o)}], each in its own 452 or 800 wide frame.
 over(p,m,L,narrow,o): more svg on top, in the house's coordinates. put(p,m,narrow,o) keeps it up to date. Everything may also come with the drawing settings (o) */
AR.VIEW={unit:[552,158,248,220],bed:[0,116,285,253],day:[268,124,292,259],all:[0,0,800,384]};
AR.house=(o={})=>{const g=(k,q)=>q&&q[k]!==undefined?q[k]:o[k],W=n=>n?452:800,kit=(n,q)=>!n&&g("kit",q)!==false,cam=(n,q)=>(n?q&&q.cam||o.cam:g("camW",q))||[0,0,800,kit(n,q)?470:384],H=(n,q)=>{const c=cam(n,q);return Math.round(W(n)*c[3]/c[2])},pad=q=>{const t=g("tools",q);return g("pad",q)!==false&&t&&!t.includes("temp")},foot=(n,q)=>[].concat(g(n?"footN":"foot",q)||g("foot",q)||[]);
 return {vb:(n,q)=>`0 0 ${W(n)} ${H(n,q)+foot(n,q).reduce((a,f)=>a+f.h(n),0)}`,
  draw(p,m,L,n,q){const c=cam(n,q),k=HA.pen(p,L),over=g("over",q);let y=H(n,q);const art=(AFA.house(p,L,{deep:m.S.deep})+(kit(n,q)?AFA.kit(p,L,g("tools",q))+(pad(q)?AR.pad(p):""):AFA.tools(k))).replace(/data-p="\w+" data-go="([^"]+)"/g,'data-p="$1"');
   return `<svg x="0" y="0" width="${W(n)}" height="${y}" viewBox="${c.join(" ")}">${c[2]<800?HL.crop(art,c):art}${over?over(p,m,L,n,q):""}</svg>`+foot(n,q).map(f=>{const s=`<g transform="translate(0 ${y})">${f.draw(p,m,n,q)}</g>`;y+=f.h(n);return s}).join("")},
  set(p,m,n,q){if(kit(n,q)&&pad(q))AR.padSet(p,m);foot(n,q).forEach(f=>f.put&&f.put(p,m,n,q));const s=g("put",q);if(s)s(p,m,n,q)},
  frame(p,m,n,q,dt){AR.go(p,AFA.air2(m.S,m.F,m.V),dt)}}};
/* the arrows in the ducts. How far each has come is kept per drawing. set: a drawing's own lanes */
AR.off={};AR.go=(p,list,dt,set)=>AFA.move(p,list,HL.calm?0:dt||0,AR.off[p]||(AR.off[p]={}),set);
/* the tool in the hand as a strip under a picture that leaves the bench out. Its ids are the ones AFA.look fills in. The drawing has to be built again when the tool changes (AR.see and AR.call do that) */
AR.meter={h:()=>76,draw:(p,m,n)=>{const W=n?452:800,x=(W-452)/2,t=m.S.tool,bg=`<rect width="${W}" height="76" fill="#59646b"/>`,mo=(X,y,s,id,o={})=>`<text ${id?`id="${p}${id}"`:""} class="lsFix" x="${x+X}" y="${y}" style="font:${o.w||500} ${s}px var(--mono),monospace;text-anchor:${o.a||"start"};fill:${o.c||"#24331f"}">${o.t||""}</text>`,box=f=>`<rect x="${x+4}" y="4" width="444" height="68" rx="9" fill="${f}" stroke="#0b0d0e"/>`,lcd=(X,w)=>`<rect x="${x+X}" y="9" width="${w}" height="58" rx="5" fill="url(#rfHlcd)" stroke="#6e5a10"/>`;
 if(t==="hood")return bg+box("url(#zPlasticDk)")+`<g pointer-events="none"><path d="M${x+18} 18H${x+66}L${x+54} 50H${x+30}Z" fill="url(#rfAhood)" stroke="#173a60"/><rect x="${x+16}" y="14" width="52" height="5" rx="2" fill="#e6ebee"/><rect x="${x+28}" y="50" width="28" height="11" rx="2" fill="#1f2528"/>${lcd(80,360)}${mo(92,44,15,"kH1")}${mo(428,48,30,"kH2",{w:600,a:"end",c:"#14210f"})}</g>`;
 if(t==="temp")return bg+box("url(#zPlasticDk)")+`<g pointer-events="none">${lcd(10,430)}${["A","B"].map((q,i)=>`<circle cx="${x+22}" cy="${25+i*26}" r="6" fill="${i?"#2fa86a":"#ef8a2c"}" stroke="${i?"#0d4b2b":"#7a3706"}"/>`+mo(34,30+i*26,13,"k"+q+"n")+mo(236,31+i*26,16,"k"+q+"t",{w:600,a:"end",c:"#14210f"})+mo(308,30+i*26,12.500,"k"+q+"r",{a:"end"})).join("")}<path d="M${x+320} 14V62" stroke="#7d8a66"/>${mo(330,26,12.500,"",{t:"Difference"})}${mo(430,54,20,"kD",{w:600,a:"end",c:"#14210f"})}</g>`;
 const row=(c,y,q)=>`<g class="part" data-p="jack:${c}" tabindex="0"><rect class="hl" id="${p}j${q}" x="${x+14}" y="${y}" width="246" height="27" rx="5"/><circle cx="${x+29}" cy="${y+13.5}" r="8" fill="${c==="red"?"#e0402c":"#2f80d8"}" stroke="${c==="red"?"#5a150c":"#14314f"}" stroke-width="1.500"/><path d="M${x+25} ${y+13.5}h8${c==="red"?"M"+(x+29)+" "+(y+9.5)+"v8":""}" stroke="#fff" stroke-width="1.800"/><text id="${p}j${q}t" class="lsFix" x="${x+44}" y="${y+18.5}" style="font:500 14.500px var(--mono),monospace;fill:#fff"></text></g>`;
 return bg+`<rect x="${x+4}" y="4" width="444" height="68" rx="9" fill="url(#rfAyel)" stroke="#7a5600"/><rect x="${x+10}" y="8" width="254" height="60" rx="6" fill="#2c2408"/>${row("red",10.500,"R")}${row("blue",38.500,"B")}<g pointer-events="none">${lcd(272,168)}${mo(367,48,30,"kM1",{w:600,a:"end",c:"#14210f"})}${mo(373,36,12.500,"",{t:"in. w.c."})}${mo(373,54,12.500,"kM2")}</g>`}};
/* a chart from AFC as a strip: fn(w, m, narrow) gives its inside for a drawing w wide; h its height on a one-column and on a wide screen. Drawn a little larger, so a phone can still show its text */
AR.chart=(fn,h=[250,250],s=[1.26,1.12])=>({fn,h:n=>h[n?0:1],draw:(p,m,n)=>`<rect width="${n?452:800}" height="${h[n?0:1]}" fill="var(--panel)"/><g id="${p}ch" transform="scale(${s[n?0:1]})">${AR.chartIn(fn,m,n,h,s)}</g>`,
 put:(p,m,n)=>HL.fill(p+"ch",AR.chartIn(fn,m,n,h,s))});
/* the same chart beside the controls, for one-column screens where it would make the drawing too tall */
AR.sideChart=(f,m,l)=>`<svg viewBox="0 0 340 ${f.sh||220}" role="img" aria-label="${l}" style="display:block;width:100%;height:auto">${f.fn(340,f.sh||220,m,true)}</svg>`;
AR.chartIn=(fn,m,n,h,s)=>{const i=n?0:1;return fn(Math.floor((n?452:800)/s[i]),Math.floor(h[i]/s[i]),m,n)};
/* ---------- panels ---------- */
/* See it in the house. o as for HL.panel; start(settings) gives the machine. A slider named after a setting of the house moves that setting */
AR.see=o=>HL.panel({kind:"house",p:"hs_",step:AR.step,speeds:AR.SPD,tap:AR.tap,prep:m=>["m:p3","m:p2"].forEach(k=>AR.tap(k,m)),...o,set:(k,m)=>{m.V[k]=+m[k];if(o.set)o.set(k,m)},init:st=>{const m=(o.start||AR.m)(st);if(m.spd==null)m.spd=1;(o.sliders||[]).forEach(([k])=>{if(m[k]==null)m[k]=m.V[k]});return m},key:m=>`${m.S.deep}|${m.vw||""}|${m.S.tool}|${o.key?o.key(m):""}`,act:(k,m)=>{if(!AR.act(k,m)&&o.act)o.act(k,m)}});
/* a service call in the house: HL.call with the tools in the drawing. h: hours it has run like that; tools: which ones are in the van; prove may name measurements (AFM.house.TEST) as well as checks */
AR.call=o=>HL.call({kind:"house",step:AR.step,speeds:AR.SPD,rec:false,tap:AR.tap,taps:(o.tools||["mano","hood","temp"]).flatMap(t=>AR.DOTS[t]),meas:AR.MEAS,see:m=>HL.nar()?AR.sheet(m).length?AR.sheet(m):[["Measured so far","nothing"]]:AR.read(m),hide:Object.keys(o.m.F||{}),...o,
 m:{V:{...(o.heat?{set:70,out:25}:{}),...o.m.V},F:o.m.F,s:{mode:o.heat?"heat":"cool",tool:(o.tools||["mano"])[0],m:{},...o.m.s}},ready:m=>{AR.H.live(m.S,m.F,m.V,o.h||3);if(o.vw)m.vw=o.vw},
 key:m=>(m.vw||"")+"|"+m.S.tool,ctl:m=>[AR.tools(m,o.tools),...(o.ctl?o.ctl(m):[])],act:(k,m)=>{if(!AR.act(k,m)&&o.act)o.act(k,m)}});
/* one-column screens look at one part of the house at a time */
AR.look=m=>HL.nar()?[["Look at",[["vw_unit","Furnace",{on:(m.vw||"unit")==="unit"}],["vw_day","Living room, kitchen",{on:m.vw==="day"}],["vw_bed","Bedrooms",{on:m.vw==="bed"}]]]]:[];
AR.camOf=m=>({cam:AR.VIEW[m.vw||"unit"]});
/* ---------- the air's way, straightened out: return duct, filter, blower, coil, supply ducts ----------
 It stands over AFC.way's chart, with the ports at the same places. m: lay ("fur", or "ahu" with the coil before the blower in one cabinet), P {port: pressure}, F (faults that show), pos (0 to 1: a probe on its way through, null for none), q (CFM) */
AR.X=f=>45.6+393.6*f;
AR.LAY={fur:{f:.32,bl:[.435,.545],box:[.435,.545],coil:.67,name:"Furnace"},ahu:{f:.28,bl:[.61,.72],box:[.4,.74],coil:.49,name:"Air handler"}};
AR.at=(m,f)=>{const Q=AFC.LAY[m.lay||"fur"],A=Q.at,P=m.P,k=[];Q.run.forEach(r=>{k.push([A[r],P[r]||0]);if(r===Q.bl[0])k.push([A.b,P[r]],[A.b,P[Q.bl[1]]])});for(let i=1;i<k.length;i++)if(f<=k[i][0]){const [a,x]=k[i-1],[b,y]=k[i];return b===a?y:x+(y-x)*(f-a)/(b-a)}return 0};
AR.LANE={w:AFA.mk([[[30,80],[446,80]],32,1])};
AR.wayArt=(p,m)=>{const X=AR.X,Q=AFC.LAY[m.lay||"fur"],Y=AR.LAY[m.lay||"fur"],A=Q.at,F=m.F||{},x0=X(0),x1=X(1),E='stroke="#39434a"',c=X(Y.coil)-26,st=f=>`<stop offset="${((X(f)-x0)/(x1-x0)).toFixed(3)}" stop-color="${AFA.pr(AR.at(m,f))}"/>`,ks=[0,.12,...Object.keys(Q.at).filter(k=>/^p/.test(k)).map(k=>A[k]),A.b-1e-4,A.b+1e-4,.9,1].sort((a,b)=>a-b);
 return `<defs><linearGradient id="${p}pg" gradientUnits="userSpaceOnUse" x1="${x0}" y1="0" x2="${x1}" y2="0">${ks.map(st).join("")}</linearGradient></defs>
 <rect width="452" height="162" fill="url(#rfHutil)"/><g transform="translate(0 12)"><ellipse cx="242" cy="136" rx="196" ry="4" fill="#000" opacity=".16"/>
 <rect x="${x0}" y="38" width="${x1-x0}" height="84" fill="url(#rfAfoil)" ${E}/>${m.lay==="ahu"?`<rect x="${X(Y.box[0])}" y="33" width="${X(Y.box[1])-X(Y.box[0])}" height="94" rx="3" fill="url(#rfHskin)" ${E} stroke-width="1.300"/>`:""}<rect x="${x0}" y="45" width="${x1-x0}" height="70" fill="url(#${p}pg)"/><rect x="${x0}" y="45" width="${x1-x0}" height="70" fill="url(#rfAshade)"/>
 ${[.08,.16,.84,.92].map(f=>`<path d="M${X(f)} 38V45M${X(f)} 115V122" stroke="#59646a" stroke-width="3"/>`).join("")}
 ${AFA.lanes(p,AR.LANE)}
 <path d="M${x0-4} 36H${x0+3}V124H${x0-4}Z" fill="#fbfbf8" ${E}/><path d="${[...Array(10)].map((_,i)=>`M${x0-4} ${44+i*8}l7 5`).join("")}" stroke="#59646a" stroke-width="1.600"/>
 <path d="M${x1-3} 36H${x1+4}V124H${x1-3}Z" fill="#fbfbf8" ${E}/><path d="${[...Array(10)].map((_,i)=>`M${x1-3} ${49+i*8}l7 -5`).join("")}" stroke="#59646a" stroke-width="1.600"/>${F.closedRegs?`<rect x="${x1-10}" y="46" width="6" height="52" fill="#39434a"/>`:""}
 ${F.smallRet?`<path d="M${X(.03)} 45H${X(.2)}V60H${X(.03)}ZM${X(.03)} 100H${X(.2)}V115H${X(.03)}Z" fill="url(#rfAfoil)" ${E}/>`:""}
 <rect x="${X(Y.f)-8}" y="42" width="16" height="76" fill="#9aa5ab" ${E}/><rect x="${X(Y.f)-5}" y="45" width="10" height="70" fill="#f6f3ea" stroke="#8a7a55" stroke-width=".8"/><path d="M${X(Y.f)-4} 46${[...Array(13)].map((_,i)=>`L${X(Y.f)+(i%2?-4:4)} ${51+i*5}`).join("")}" fill="none" stroke="#a79c84" stroke-width="1.300"/>${F.filterDirty?`<rect x="${X(Y.f)-8}" y="45" width="8" height="70" fill="#66563c"/><path d="M${X(Y.f)-9} 46${[...Array(11)].map((_,i)=>`l${i%2?-3:3} 3 ${i%2?3:-3} 3.300`).join("")}" stroke="#a5957b" stroke-width="2.400" fill="none"/>`:""}
 ${m.lay==="ahu"?"":`<rect x="${X(Y.bl[0])}" y="34" width="${X(Y.bl[1])-X(Y.bl[0])}" height="92" rx="2" fill="url(#rfHskin)" ${E} stroke-width="1.200"/><rect x="${X(Y.bl[0])+3}" y="42" width="${X(Y.bl[1])-X(Y.bl[0])-6}" height="76" fill="url(#rfAbox)"/>`}${HA.blower({a:id=>`id="${p}${id}"`},X((Y.bl[0]+Y.bl[1])/2),80,15,"wheel")}
 <path d="M${c} 46H${c+7}L${c+52} 80L${c+7} 114H${c}L${c+42} 80Z" fill="url(#rfAfin)" stroke="#5d686e"/>${[[9,53],[19,60],[29,67.500],[38,75],[38,85],[29,92.500],[19,100],[9,107]].map(([d,y])=>`<circle cx="${c+d}" cy="${y}" r="3" fill="#c17a45" stroke="#6b3a1a" stroke-width=".7"/>`).join("")}${F.coilDirty?`<path d="M${c-2} 48L${c+38} 80L${c-2} 112" fill="none" stroke="#6b5a3e" stroke-width="8" stroke-dasharray="6 1.500"/><path d="M${c-4} 49L${c+36} 80L${c-4} 111" fill="none" stroke="#a5957b" stroke-width="2.500" stroke-dasharray="2 3"/>`:""}
 ${Object.keys(Q.ports).map(q=>`<path d="M${X(A[q])} 122V150" stroke="#8b979d" stroke-dasharray="2 3"/><circle cx="${X(A[q])}" cy="118.500" r="4" fill="#2b3236" stroke="#e6ebee" stroke-width="1.300"/>`).join("")}
 ${HL.txt(X(m.lay==="ahu"?.1:.12),28,"Return duct",{a:"middle",s:12.500})}${HL.txt(X(Y.f),28,"Filter",{a:"middle",s:12.500})}${HL.txt(X((Y.box[0]+Y.box[1])/2),28,Y.name,{a:"middle",s:12.500})}${m.lay==="ahu"?"":HL.txt(X(.67),28,"Coil",{a:"middle",s:12.500})}${HL.txt(X(.89),28,"Supply ducts",{a:"middle",s:12.500})}
 ${m.pos!=null?`<g id="${p}prb" pointer-events="none"><path d="M0 14V74Q0 80 -7 80H-24" fill="none" stroke="#5e400e" stroke-width="5"/><path d="M0 14V74Q0 80 -7 80H-24" fill="none" stroke="#e3b13c" stroke-width="3"/><path d="M-22 77L-31 80L-22 83Z" fill="#c9952a" stroke="#5e400e" stroke-width=".8"/><circle cx="-13" cy="80" r="1.500" fill="#3b2c05"/><path d="M0 6V32" stroke="#5e400e" stroke-width="5"/><path d="M0 6V32" stroke="#e3b13c" stroke-width="3"/><rect x="-31" y="-11" width="62" height="22" rx="4" fill="url(#rfHlcd)" stroke="#6e5a10" stroke-width="1.600"/><text id="${p}prT" class="lsFix" x="0" y="5.500" style="font:600 15px var(--mono),monospace;text-anchor:middle;fill:#14210f"></text></g>`:""}</g>`};
/* scene: that picture over its pressure chart. budget: the dashed line of what each part should take */
AR.way=(o={})=>({vb:()=>`0 0 452 ${o.h||396}`,draw:(p,m)=>`${AR.wayArt(p,m)}<rect y="162" width="452" height="${(o.h||396)-162}" fill="var(--panel)"/><g id="${p}wc" transform="translate(0 164) scale(1.2)">${AR.wayC(m,o)}</g>`,
 set:(p,m)=>{HA.set(p,{wheel:{transform:`rotate(${(m.S.ang||0).toFixed(0)} 0 0)`}});if(m.pos==null)return;const v=AR.at(m,m.pos);HA.set(p,{prb:{transform:`translate(${AR.X(m.pos).toFixed(1)} 0)`},prT:{$:AR.w(v,1)}});HL.fill(p+"wc",AR.wayC(m,o))},
 frame:(p,m,n,q,dt)=>{const b=AR.LAY[m.lay||"fur"].bl;HA.set(p,{wheel:{transform:`rotate(${(m.S.ang||0).toFixed(0)} ${AR.X((b[0]+b[1])/2)} 80)`}});AR.go(p,{w:[m.q||1200,"#5d6b75"]},dt,AR.LANE)}});
AR.wayC=(m,o)=>AFC.way({w:376,h:Math.floor(((o.h||396)-166)/1.2),lay:m.lay,P:Object.fromEntries(Object.entries(m.P).map(([k,v])=>[k,[v]])),budget:o.budget!==false,box:m.box,mark:m.pos==null?null:[m.pos,AR.at(m,m.pos)]});
/* m from a house: the pressures at its four ports */
AR.wayOf=(h,o={})=>({kind:"way",S:{},V:{},F:h.F,P:{p1:h.S.P[0],p2:h.S.P[1],p3:h.S.P[2],p4:h.S.P[3]},q:h.S.q,...o});
HL.M.way={look:()=>({}),spin:(S,F,dt)=>{S.ang=((S.ang||0)+dt*600)%360}};
/* a small display with a number on it */
/* a strip of instruments under a picture: [[name, value, unit, bad, what it should be], ...], W wide */
AR.CH=70;AR.chips=(l,W,y=0,h=AR.CH)=>{const c=(W-6)/l.length;return `<rect y="${y}" width="${W}" height="${h}" fill="#59646b"/>`+l.map(([a,v,u,bad,w],i)=>`<rect x="${4+i*c}" y="${y+4}" width="${c-2}" height="${h-8}" rx="5" fill="${bad?"#ffd2c8":"url(#rfHlcd)"}" stroke="${bad?"#b3261a":"#39434a"}" stroke-width="${bad?2:1}"/><text class="lsFix" x="${4+i*c+c/2-1}" y="${y+19}" style="font:600 12px var(--display),sans-serif;letter-spacing:.03em;text-anchor:middle;fill:#24331f">${a}</text><text class="lsFix" x="${4+i*c+c/2-1}" y="${y+40}" style="font:600 18px var(--mono),monospace;text-anchor:middle;fill:${bad?"#a3150c":"#14210f"}">${v}<tspan style="font-size:12px"> ${u||""}</tspan></text><text class="lsFix" x="${4+i*c+c/2-1}" y="${y+57}" style="font:500 11.500px var(--body);text-anchor:middle;fill:${bad?"#8c1a10":"#3b4a35"}">${w||""}</text>`).join("")};
/* the furnace blower as smooth lines through the maker's table, one for each speed: [CFM with nothing in the way, bend, bend, shut-off pressure]. All within 4% of the table. i: 0 low to 3 high */
AR.SM=[[750,1.8,.47,1.1],[981,2.4,.68,1.14],[1197,1.9,.62,1.18],[1504,.8,.32,1.25]];
AR.curve=(i,s)=>{const [q,a,b,e]=AR.SM[i];return s>=e?0:q*(1-(Math.max(0,s)/e)**a)**b};
/* where a blower and a duct system agree. k: in. w.c. at 1,200 CFM, fan(pressure) => CFM */
AR.meet=(k,fan)=>{let a=1,b=1800;for(let i=0;i<34;i++){const m=(a+b)/2;if(fan(k*(m/1200)**2)>m)a=m;else b=m}const q=(a+b)/2;return {q,s:k*(q/1200)**2}};
AR.lcd=(x,y,w,h,id,t,o={})=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="url(#rfHlcd)" stroke="${o.e||"#6e5a10"}"/><text ${id?`id="${id}"`:""} class="lsFix" x="${o.u?x+w-8:x+w/2}" y="${y+h*.5+(o.s||24)*.35-(o.u?5:0)}" style="font:600 ${o.s||24}px var(--mono),monospace;text-anchor:${o.u?"end":"middle"};fill:#14210f">${t}</text>${o.u?`<text class="lsFix" x="${x+w-8}" y="${y+h-5}" style="font:500 11.500px var(--mono),monospace;text-anchor:end;fill:#24331f">${o.u}</text>`:""}`;
