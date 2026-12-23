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
AR.act=(k,m)=>{if(k.startsWith("tool_"))m.S.tool=k.slice(5);else if(k==="away")AR.away(m);else if(k.startsWith("vw_"))m.vw=k.slice(3);else return false;return true};
AR.tap=(k,m)=>{if(k.includes(":"))AR.H.tap(m.S,m.V,k)};
AR.DOTS={mano:["tool:mano","jack:red","jack:blue","m:p1","m:p2","m:p3","m:p4","m:d1","m:d2","m:out"],hood:["tool:hood","h:r0","h:r1","h:r2","h:r3","h:ret"],temp:["tool:temp",...Object.keys(AFA.SPOT).map(k=>"t:"+k)]};
/* how the site's own test takes each measurement, from tools put away */
AR.MEAS={tesp:["m:p3","m:p2"],fd:["m:p1","m:p2"],cd:["m:p3","m:p4"],rd:["m:p1"],sd:["m:p4"],hood:["tool_hood","h:r0","h:r1","h:r2","h:r3"],grt:["tool_temp","t:grl","t:ret"],split:["tool_temp","t:ret","t:sup"]};
/* what the tool in the hand reads now, for the reading strip */
AR.read=m=>{const S=m.S,H=AR.H,at=(l,k)=>l.find(x=>x[0]===k)[1];if(S.tool==="hood")return S.hood?[["Flow hood",`${AR.n(H.hood(S))} <small>CFM</small>`],["It hangs on",at(H.HOOD,S.hood)]]:[["Flow hood","--"],["It hangs on","nothing yet"]];
 if(S.tool==="temp")return [["pa",1],["pb",2]].map(([q,i])=>{if(!S[q])return [`Probe ${i}`,"--"];const [t,w]=H.spot(S,m.V,S[q]);return [`Probe ${i}: ${at(H.SPOT,S[q])}`,`${HL.f1(t)}\u00b0F <small>${Math.round(Math.min(1,AFM.air.rh(t,w))*100)}% RH</small>`]});
 return [["Manometer",AR.wcs(H.mano(S),1)]]};
/* ---------- the house as a scene ----------
 cam: the part shown on a one-column screen, or cams {name: camera} picked by m.vw; camW: the same for wide ones. kit false: no instruments on the bench. foot: strips under the picture, [{h(narrow), draw(p,m,narrow,o), put(p,m,narrow,o)}], each in its own 452 or 800 wide frame.
 over(p,m,L,narrow,o): more svg on top, in the house's coordinates. put(p,m,narrow,o) keeps it up to date. Everything may also come with the drawing settings (o) */
AR.VIEW={unit:[552,140,248,240],bed:[0,64,300,316],day:[300,64,262,316],all:[0,0,800,384]};
AR.house=(o={})=>{const g=(k,q)=>q&&q[k]!==undefined?q[k]:o[k],W=n=>n?452:800,kit=(n,q)=>!n&&g("kit",q)!==false,cam=(n,q)=>(n?q&&q.cam||o.cam:g("camW",q))||[0,0,800,kit(n,q)?470:384],H=(n,q)=>{const c=cam(n,q);return Math.round(W(n)*c[3]/c[2])},foot=(n,q)=>[].concat(g(n?"footN":"foot",q)||g("foot",q)||[]);
 return {vb:(n,q)=>`0 0 ${W(n)} ${H(n,q)+foot(n,q).reduce((a,f)=>a+f.h(n),0)}`,
  draw(p,m,L,n,q){const c=cam(n,q),k=HA.pen(p,L),over=g("over",q);let y=H(n,q);const art=(AFA.house(p,L,{deep:m.S.deep})+(kit(n,q)?AFA.kit(p,L):AFA.tools(k))).replace(/data-p="\w+" data-go="([^"]+)"/g,'data-p="$1"');
   return `<svg x="0" y="0" width="${W(n)}" height="${y}" viewBox="${c.join(" ")}">${c[2]<800?HL.crop(art,c):art}${over?over(p,m,L,n,q):""}</svg>`+foot(n,q).map(f=>{const s=`<g transform="translate(0 ${y})">${f.draw(p,m,n,q)}</g>`;y+=f.h(n);return s}).join("")},
  set(p,m,n,q){foot(n,q).forEach(f=>f.put&&f.put(p,m,n,q));const s=g("put",q);if(s)s(p,m,n,q)},
  frame(p,m,n,q,dt){AR.go(p,AFA.air2(m.S,m.F,m.V),dt)}}};
/* the arrows in the ducts. How far each has come is kept per drawing. set: a drawing's own lanes */
AR.off={};AR.go=(p,list,dt,set)=>AFA.move(p,list,HL.calm?0:dt||0,AR.off[p]||(AR.off[p]={}),set);
/* the manometer as a strip under a picture that leaves the bench out. Its ids are the ones AFA.look fills in */
AR.meter={h:()=>76,draw:(p,m,n)=>{const W=n?452:800,x=(W-452)/2,row=(c,y,q)=>`<g class="part" data-p="jack:${c}" tabindex="0"><rect class="hl" id="${p}j${q}" x="${x+14}" y="${y}" width="246" height="27" rx="5"/><circle cx="${x+29}" cy="${y+13.5}" r="8" fill="${c==="red"?"#e0402c":"#2f80d8"}" stroke="${c==="red"?"#5a150c":"#14314f"}" stroke-width="1.500"/><path d="M${x+25} ${y+13.5}h8${c==="red"?"M"+(x+29)+" "+(y+9.5)+"v8":""}" stroke="#fff" stroke-width="1.800"/><text id="${p}j${q}t" class="lsFix" x="${x+44}" y="${y+18.5}" style="font:500 14.500px var(--mono),monospace;fill:#fff"></text></g>`;
 return `<rect width="${W}" height="76" fill="#59646b"/><rect x="${x+4}" y="4" width="444" height="68" rx="9" fill="url(#rfAyel)" stroke="#7a5600"/><rect x="${x+10}" y="8" width="254" height="60" rx="6" fill="#2c2408"/>${row("red",10.500,"R")}${row("blue",38.500,"B")}<g pointer-events="none"><rect x="${x+272}" y="9" width="168" height="58" rx="5" fill="url(#rfHlcd)" stroke="#6e5a10"/><text id="${p}kM1" class="lsFix" x="${x+376}" y="48" style="font:600 32px var(--mono),monospace;text-anchor:end;fill:#14210f"></text><text class="lsFix" x="${x+382}" y="36" style="font:500 12.500px var(--mono),monospace;fill:#24331f">in. w.c.</text><text id="${p}kM2" class="lsFix" x="${x+382}" y="54" style="font:500 12.500px var(--mono),monospace;fill:#24331f"></text></g>`}};
/* a chart from AFC as a strip: fn(w, m, narrow) gives its inside for a drawing w wide; h its height on a one-column and on a wide screen. Drawn a little larger, so a phone can still show its text */
AR.chart=(fn,h=[250,250],s=[1.26,1.12])=>({h:n=>h[n?0:1],draw:(p,m,n)=>`<rect width="${n?452:800}" height="${h[n?0:1]}" fill="var(--panel)"/><g id="${p}ch" transform="scale(${s[n?0:1]})">${AR.chartIn(fn,m,n,h,s)}</g>`,
 put:(p,m,n)=>HL.fill(p+"ch",AR.chartIn(fn,m,n,h,s))});
AR.chartIn=(fn,m,n,h,s)=>{const i=n?0:1;return fn(Math.floor((n?452:800)/s[i]),Math.floor(h[i]/s[i]),m,n)};
/* ---------- panels ---------- */
/* See it in the house. o as for HL.panel; start(settings) gives the machine */
AR.see=o=>HL.panel({kind:"house",p:"hs_",step:AR.step,speeds:AR.SPD,tap:AR.tap,...o,init:st=>{const m=(o.start||AR.m)(st);if(m.spd==null)m.spd=1;return m},key:m=>`${m.S.deep}|${m.vw||""}|${o.key?o.key(m):""}`,act:(k,m)=>{if(!AR.act(k,m)&&o.act)o.act(k,m)}});
/* a service call in the house: HL.call with the tools in the drawing. h: hours it has run like that; tools: which ones are in the van; prove may name measurements (AFM.house.TEST) as well as checks */
AR.call=o=>HL.call({kind:"house",step:AR.step,speeds:AR.SPD,rec:false,tap:AR.tap,taps:(o.tools||["mano","hood","temp"]).flatMap(t=>AR.DOTS[t]),meas:AR.MEAS,see:AR.read,hide:Object.keys(o.m.F||{}),...o,
 m:{V:{...(o.heat?{set:70,out:25}:{}),...o.m.V},F:o.m.F,s:{mode:o.heat?"heat":"cool",tool:(o.tools||["mano"])[0],m:{},...o.m.s}},ready:m=>{AR.H.live(m.S,m.F,m.V,o.h||3);if(o.vw)m.vw=o.vw},
 key:m=>m.vw||"",ctl:m=>[AR.tools(m,o.tools),...(o.ctl?o.ctl(m):[])],act:(k,m)=>{if(!AR.act(k,m)&&o.act)o.act(k,m)}});
/* one-column screens look at one part of the house at a time */
AR.look=m=>HL.nar()?[["Look at",[["vw_unit","Furnace",{on:(m.vw||"unit")==="unit"}],["vw_day","Living room, kitchen",{on:m.vw==="day"}],["vw_bed","Bedrooms",{on:m.vw==="bed"}]]]]:[];
AR.camOf=m=>({cam:AR.VIEW[m.vw||"unit"]});
/* ---------- the air's way, straightened out: return duct, filter, blower, coil, supply ducts ----------
 It stands over AFC.way's chart, with the ports at the same places. m: P [p1..p4], F (faults that show), pos (0 to 1: a probe on its way through, null for none), old, q (CFM) */
AR.X=f=>45.6+393.6*f;AR.AT={p1:.24,p2:.4,b:.49,p3:.58,p4:.77};
AR.at=(P,f)=>{const A=AR.AT,k=[[0,0],[A.p1,P[0]],[A.p2,P[1]],[A.b,P[1]],[A.b,P[2]],[A.p3,P[2]],[A.p4,P[3]],[1,0]];for(let i=1;i<k.length;i++)if(f<=k[i][0]){const [a,x]=k[i-1],[b,y]=k[i];return b===a?y:x+(y-x)*(f-a)/(b-a)}return 0};
AR.LANE={w:AFA.mk([[[30,80],[446,80]],32,1])};
AR.wayArt=(p,m)=>{const X=AR.X,A=AR.AT,F=m.F||{},P=m.P,k=HA.pen(p,{wheel:{transform:"rotate(0)"}}),st=f=>`<stop offset="${((X(f)-X(0))/(X(1)-X(0))).toFixed(3)}" stop-color="${AFA.pr(AR.at(P,f))}"/>`,E='stroke="#39434a"';
 return `<defs><linearGradient id="${p}pg" gradientUnits="userSpaceOnUse" x1="${X(0)}" y1="0" x2="${X(1)}" y2="0">${[0,.12,A.p1,A.p2,.4899].map(st).join("")}<stop offset="${A.b}" stop-color="${AFA.pr(P[2])}"/>${[A.p3,.68,A.p4,.88,1].map(st).join("")}</linearGradient></defs>
 <rect width="452" height="150" fill="url(#rfHutil)"/><ellipse cx="242" cy="136" rx="196" ry="4" fill="#000" opacity=".16"/>
 <rect x="${X(0)}" y="38" width="${X(1)-X(0)}" height="84" fill="url(#rfAfoil)" ${E}/><rect x="${X(0)}" y="45" width="${X(1)-X(0)}" height="70" fill="url(#${p}pg)"/><rect x="${X(0)}" y="45" width="${X(1)-X(0)}" height="70" fill="url(#rfAshade)"/>
 ${[.08,.16,.84,.92].map(f=>`<path d="M${X(f)} 38V45M${X(f)} 115V122" stroke="#59646a" stroke-width="3"/>`).join("")}
 ${AFA.lanes(p,AR.LANE)}
 <path d="M${X(0)-4} 36H${X(0)+3}V124H${X(0)-4}Z" fill="#fbfbf8" ${E}/><path d="${[...Array(10)].map((_,i)=>`M${X(0)-4} ${44+i*8}l7 5`).join("")}" stroke="#59646a" stroke-width="1.600"/>
 <path d="M${X(1)-3} 36H${X(1)+4}V124H${X(1)-3}Z" fill="#fbfbf8" ${E}/><path d="${[...Array(10)].map((_,i)=>`M${X(1)-3} ${49+i*8}l7 -5`).join("")}" stroke="#59646a" stroke-width="1.600"/>${F.closedRegs?`<rect x="${X(1)-10}" y="46" width="6" height="52" fill="#39434a"/>`:""}
 ${F.smallRet?`<path d="M${X(.03)} 45H${X(.2)}V60H${X(.03)}ZM${X(.03)} 100H${X(.2)}V115H${X(.03)}Z" fill="url(#rfAfoil)" ${E}/>`:""}
 <rect x="${X(.32)-8}" y="42" width="16" height="76" fill="#9aa5ab" ${E}/><rect x="${X(.32)-5}" y="45" width="10" height="70" fill="#f6f3ea" stroke="#8a7a55" stroke-width=".8"/><path d="M${X(.32)-4} 46${[...Array(13)].map((_,i)=>`L${X(.32)+(i%2?-4:4)} ${51+i*5}`).join("")}" fill="none" stroke="#a79c84" stroke-width="1.300"/>${F.filterDirty?`<rect x="${X(.32)-8}" y="45" width="8" height="70" fill="#66563c"/><path d="M${X(.32)-9} 46${[...Array(11)].map((_,i)=>`l${i%2?-3:3} 3 ${i%2?3:-3} 3.300`).join("")}" stroke="#a5957b" stroke-width="2.400" fill="none"/>`:""}
 <rect x="${X(.435)}" y="34" width="${X(.545)-X(.435)}" height="92" rx="2" fill="url(#rfHskin)" ${E} stroke-width="1.200"/><rect x="${X(.435)+3}" y="42" width="${X(.545)-X(.435)-6}" height="76" fill="url(#rfAbox)"/>${HA.blower({a:id=>`id="${p}${id}"`},X(A.b),80,15,"wheel")}
 <path d="M${X(.61)} 46L${X(.61)+7} 46L${X(.74)} 80L${X(.61)+7} 114L${X(.61)} 114L${X(.715)} 80Z" fill="url(#rfAfin)" stroke="#5d686e"/>${[[.63,53],[.655,60],[.68,67.500],[.705,75],[.705,85],[.68,92.500],[.655,100],[.63,107]].map(([f,y])=>`<circle cx="${X(f).toFixed(1)}" cy="${y}" r="3" fill="#c17a45" stroke="#6b3a1a" stroke-width=".7"/>`).join("")}${F.coilDirty?`<path d="M${X(.605)} 48L${X(.705)} 80L${X(.605)} 112" fill="none" stroke="#6b5a3e" stroke-width="8" stroke-dasharray="6 1.500"/><path d="M${X(.6)} 49L${X(.7)} 80L${X(.6)} 111" fill="none" stroke="#a5957b" stroke-width="2.500" stroke-dasharray="2 3"/>`:""}
 ${["p1","p2","p3","p4"].map(q=>`<path d="M${X(A[q])} 122V150" stroke="#8b979d" stroke-dasharray="2 3"/><circle cx="${X(A[q])}" cy="118.500" r="4" fill="#2b3236" stroke="#e6ebee" stroke-width="1.300"/>`).join("")}
 ${HL.txt(X(.12),31,"Return duct",{a:"middle",s:12.500})}${HL.txt(X(.32),31,"Filter",{a:"middle",s:12.500})}${HL.txt(X(A.b),31,"Furnace",{a:"middle",s:12.500})}${HL.txt(X(.67),31,"Coil",{a:"middle",s:12.500})}${HL.txt(X(.89),31,"Supply ducts",{a:"middle",s:12.500})}
 ${m.pos!=null?`<g id="${p}prb" pointer-events="none"><path d="M0 14V74Q0 80 -7 80H-24" fill="none" stroke="#5e400e" stroke-width="5"/><path d="M0 14V74Q0 80 -7 80H-24" fill="none" stroke="#e3b13c" stroke-width="3"/><circle cx="-13" cy="80" r="1.500" fill="#3b2c05"/><rect x="-31" y="-1" width="62" height="21" rx="4" fill="url(#rfHlcd)" stroke="#6e5a10" stroke-width="1.600"/><text id="${p}prT" class="lsFix" x="0" y="15" style="font:600 15px var(--mono),monospace;text-anchor:middle;fill:#14210f"></text></g>`:""}`};
/* scene: that picture over its pressure chart. budget: the dashed line of what each part should take */
AR.way=(o={})=>({vb:()=>`0 0 452 ${o.h||384}`,draw:(p,m)=>`${AR.wayArt(p,m)}<rect y="150" width="452" height="${(o.h||384)-150}" fill="var(--panel)"/><g id="${p}wc" transform="translate(0 152) scale(1.2)">${AR.wayC(m,o)}</g>`,
 set:(p,m)=>{if(m.pos==null)return;const v=AR.at(m.P,m.pos);HA.set(p,{prb:{transform:`translate(${AR.X(m.pos).toFixed(1)} 0)`},prT:{$:AR.w(v,1)}});HL.fill(p+"wc",AR.wayC(m,o))},
 frame:(p,m,n,q,dt)=>AR.go(p,{w:[m.q||1200,"#5d6b75"]},dt,AR.LANE)});
AR.wayC=(m,o)=>AFC.way({w:376,h:Math.floor(((o.h||384)-154)/1.2),P:m.P?Object.fromEntries(m.P.map((v,i)=>["p"+(i+1),[v]])):{},budget:o.budget!==false,mark:m.pos==null?null:[m.pos,AR.at(m.P,m.pos)]});
HL.M.way={look:()=>({}),spin:(S,F,dt)=>{S.ang=((S.ang||0)+dt*600)%360}};
