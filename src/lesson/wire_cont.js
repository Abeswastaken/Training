/* ============ Lesson: Contactors and relays ============ */
(()=>{
const r1=v=>Math.round(v*10)/10,T=(x,y,s,z,c,a)=>`<text x="${x}" y="${y}" style="font:700 ${z}px var(--display),sans-serif;text-anchor:${a||"middle"};letter-spacing:.04em;fill:${c||"var(--ink)"}">${s}</text>`;
const art=(k,x,y,s,st)=>`<g transform="translate(${x} ${y}) scale(${s})">${WX.WA[k]({type:k,st,label:""},{})}</g>`;
/* ---------- a contactor cut open, 452 x 330 ----------
 o: p how far it is pulled in (0 to 1), mag how strong the magnet is (0 to 1), run its load takes current, arc a spark (0 to 1), hot the heat at the contacts [left, right] (0 to 1),
    dirt something lies between the irons, bad the contacts [left, right] are burnt, weld they stick together, burnt the coil, ring false without its shading rings */
const GAP=16,cw=(d,c,w)=>`<path d="${d}" fill="none" stroke="${WX.WCOL[c][2]}" stroke-width="${w+1.8}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${WX.WCOL[c][1]}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="${w*.26}" stroke-linejoin="round" transform="translate(-.8 -.8)"/>`;
const flow=(d,w=2.6)=>`<path class="lsFlow" d="${d}" fill="none" stroke="#ffe07a" stroke-width="${w}" stroke-dasharray="7 9" stroke-linecap="round"/>`;
const spring=(x,y1,y2,r=8,n=6)=>{const h=(y2-y1)/n;let a="",b="";for(let i=0;i<n;i++){const y=y1+i*h;a+=`M${x-r} ${r1(y+h*.25)}L${x+r} ${r1(y+h*.75)}`;b+=`M${x+r} ${r1(y+h*.75)}L${x-r} ${r1(y+h*1.25)}`}return `<path d="${b}" stroke="#4d555a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="${a}" stroke="#23282b" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="${a}" stroke="#cfd6da" stroke-width="2.6" fill="none" stroke-linecap="round"/>`};
/* a lug with its screw, its middle at x y */
const lug=(x,y)=>`<rect x="${x-22}" y="${y-17}" width="44" height="36" rx="3" fill="url(#r_brassF)" stroke="#4c3407" stroke-width="1"/><path d="M${x-22} ${y-17}l8 -6H${x+30}l-8 6Z" fill="url(#r_brassT)" stroke="#4c3407" stroke-width=".7"/><path d="M${x+22} ${y-17}l8 -6V${y+13}l-8 6Z" fill="url(#r_brassS)" stroke="#4c3407" stroke-width=".7"/><circle cx="${x}" cy="${y+1}" r="11" fill="url(#r_chromeV)" stroke="#23282b" stroke-width="1"/><path d="M${x-7} ${y+6}L${x+7} ${y-4}" stroke="#23282b" stroke-width="3"/>`;
/* everything that moves is drawn where it is pulled in, d lifts it */
const cut=o=>{const p=o.p||0,d=r1(GAP*p-GAP),m=o.mag||0,hot=o.hot||[0,0],bad=o.bad||[0,0],edge="#2c3338";
 /* one set of contacts: straps to both lugs with their silver pads, the bar that moves with its two pads. back: the second pole, behind */
 const strap=back=>`<path d="M44 160H92Q96 160 96 156V153H116V170H44Z" fill="url(#r_cuH)" stroke="#4e200c" stroke-width=".9"/><path d="M408 160H344Q340 160 340 156V153H320V170H408Z" fill="url(#r_cuH)" stroke="#4e200c" stroke-width=".9"/>${[94,318].map((x,i)=>`<rect x="${x}" y="148.5" width="24" height="7" rx="2" fill="${bad[i]&&!back?"#5a5046":"url(#r_chromeV)"}" stroke="#23282b" stroke-width=".8"/>`).join("")}`;
 const bar=back=>`<rect x="84" y="130" width="268" height="12" rx="2.5" fill="url(#r_cuH)" stroke="#4e200c" stroke-width=".9"/><path d="M87 132.4H349" stroke="#fff" stroke-opacity=".45" stroke-width="1.4"/>${[94,318].map((x,i)=>`<rect x="${x}" y="141.5" width="24" height="7" rx="2" fill="${bad[i]&&!back?"#4a4038":"url(#r_chromeV)"}" stroke="#23282b" stroke-width=".8"/>${bad[i]&&!back?`<path d="M${x+1} 148.6l3 2.4 4 -3 5 3.4 4 -3 5 2.4" fill="none" stroke="#120d0a" stroke-width="2"/>`:""}`).join("")}`;
 let g=`<ellipse cx="232" cy="316" rx="196" ry="13" fill="url(#rAO)"/>${rBox(40,298,360,11,26,"galv",{r:2})}${[56,384].map(x=>`<rect x="${x-9}" y="291.5" width="18" height="6" rx="3" fill="#2a3035"/>`).join("")}`;
 /* the case in its depth, and the second pole behind */
 g+=`<path d="M58 60L82 44H400L376 60Z" fill="url(#r_blackT)"/><path d="M376 60L400 44V282L376 298Z" fill="url(#r_blackS)"/><rect x="58" y="60" width="318" height="238" fill="#23292d"/><path d="M70 72L94 58H364V282H94L70 286Z" fill="#30383d"/><path d="M94 58H364V270H94Z" fill="#3a4349"/><path d="M70 286L94 270H364V286Z" fill="#262d31"/><g transform="translate(20 -15)" opacity=".95">${strap(true)}<g transform="translate(0 ${d})">${bar(true)}</g></g><path d="M94 58H364V270H94Z" fill="#30383d" opacity=".38"/>`;
 /* two springs on their posts, and the frame that lies on them */
 g+=[112,324].map(x=>`<rect x="${x-13}" y="250" width="26" height="38" fill="url(#r_blackF)" stroke="#000" stroke-width=".8"/><path d="M${x-13} 250h26" stroke="#8d979e" stroke-width="1.2"/>${spring(x,186+d,250)}`).join("")+`<path transform="translate(0 ${d})" d="M98 176H338V187H98Z" fill="url(#r_tanH)" stroke="#5a3f1f" stroke-width=".9"/>`;
 /* the iron core: a letter E that lies on its back, with the shading rings on its outer legs */
 const leg=(x,w)=>`<path d="M${x} 206l8 -6h${w}l-8 6Z" fill="#d5dbde" stroke="${edge}" stroke-width=".8"/>${Array.from({length:Math.floor(w/5)},(_,i)=>`<path d="M${x+3+i*5} 206l8 -6" stroke="${edge}" stroke-opacity=".45" stroke-width=".8"/>`).join("")}`;
 g+=leg(138,24)+leg(276,24)+`<path d="M138 206H162V262H276V206H300V286H138Z" fill="url(#r_paintF)" stroke="${edge}" stroke-width="1.2"/><path d="M300 206l8 -6V280l-8 6Z" fill="#5a646b" stroke="${edge}" stroke-width=".8"/><path d="M140 208V284H298" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.2"/>${[[150,274],[288,274]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="url(#r_chromeV)" stroke="${edge}" stroke-width=".8"/>`).join("")}`;
 g+=[138,276].map((x,i)=>`<rect x="${x+9}" y="201" width="${o.ring===false&&!i?7:17}" height="6.5" rx="1.6" fill="url(#r_cuH)" stroke="#4e200c" stroke-width=".8"/>${o.ring===false&&!i?`<path d="M${x+19} 200l-2 4 3 1 -2 5" fill="none" stroke="#ff9c8a" stroke-width="1.8"/>`:""}`).join("");
 /* the coil on the middle leg, and its two ends out to C1 and C2 */
 g+=`<rect x="203" y="202" width="32" height="8" fill="#8b959c" stroke="${edge}" stroke-width=".8"/><path d="M203 202l7 -5h32l-7 5Z" fill="#d5dbde" stroke="${edge}" stroke-width=".7"/><rect x="172" y="213" width="94" height="44" fill="url(#zWinding)" stroke="#4e200c" stroke-width=".9"/>${Array.from({length:10},(_,i)=>`<path d="M172 ${r1(215.4+i*4.4)}H266" stroke="#4e200c" stroke-opacity=".5" stroke-width="1"/><path d="M172 ${r1(217.2+i*4.4)}H266" stroke="#ffd9b8" stroke-opacity=".35" stroke-width=".9"/>`).join("")}<path d="M172 213H266V257H172Z" fill="url(#r_blackV)" opacity=".16"/>${o.burnt?`<path d="M174 216q12 8 24 3t22 6 20 -4 24 5v26q-14 5 -28 1t-26 4 -36 -3Z" fill="#120d0a" opacity=".82"/>`:""}${[208,256].map(y=>`<rect x="165" y="${y}" width="108" height="6" rx="1.6" fill="url(#r_whiteH)" stroke="#5c646a" stroke-width=".8"/>`).join("")}<path d="M166 260Q150 292 122 292T92 250L58 236" fill="none" stroke="#7a3d1a" stroke-width="2.4"/><path d="M272 260Q288 292 316 292T346 250L376 236" fill="none" stroke="#7a3d1a" stroke-width="2.4"/>`;
 /* the armature, and what it carries */
 g+=`<g transform="translate(0 ${d})"><path d="M138 178l8 -6h162l-8 6Z" fill="#d5dbde" stroke="${edge}" stroke-width=".8"/>${Array.from({length:31},(_,i)=>`<path d="M${r1(142+i*5.1)} 178l8 -6" stroke="${edge}" stroke-opacity=".4" stroke-width=".8"/>`).join("")}<path d="M300 178l8 -6V194l-8 6Z" fill="#5a646b" stroke="${edge}" stroke-width=".8"/><rect x="138" y="178" width="162" height="22" fill="url(#r_paintF)" stroke="${edge}" stroke-width="1.2"/><path d="M140 180H298" stroke="#fff" stroke-opacity=".4" stroke-width="1.2"/>
  <path d="M178 108H260V166Q260 172 266 172V177H172V172Q178 172 178 166Z" fill="url(#r_tanV)" stroke="#5a3f1f" stroke-width="1"/><path d="M180 110H258" stroke="#fff" stroke-opacity=".5" stroke-width="1.4"/><rect x="192" y="118" width="54" height="28" rx="2" fill="#1d1408"/>${spring(219,118,130,6,2)}<path d="M178 108l9 -7h82l-9 7Z" fill="url(#r_tanT)" stroke="#5a3f1f" stroke-width=".8"/><path d="M260 108l9 -7V160l-9 8Z" fill="url(#r_tanS)" stroke="#5a3f1f" stroke-width=".8"/>${bar(false)}<path d="M178 126V146M260 126V146" stroke="#5a3f1f" stroke-width="1"/></g>`+strap(false);
 if(o.weld)g+=[106,330].map(x=>`<path d="M${x-13} 151q4 -7 9 -4t9 -1 8 5q-5 6 -11 4t-15 -4Z" fill="#8a8176" stroke="#23282b" stroke-width=".9"/>`).join("");
 if(o.dirt)g+=`<g transform="translate(290 201)"><path d="M-10 -1l-4 5M-8 -1l1 5M-2 0l3 5M-18 -5l-5 -4M-18 -3l-6 0" stroke="#2a1507" stroke-width="1.3"/><ellipse cx="0" cy="-3" rx="8" ry="4.4" fill="#4a240c" stroke="#140802" stroke-width=".8"/><ellipse cx="-9" cy="-3.6" rx="4.6" ry="3.6" fill="#5c2f12" stroke="#140802" stroke-width=".8"/><ellipse cx="-16" cy="-3.8" rx="3.8" ry="3.4" fill="#4a240c" stroke="#140802" stroke-width=".8"/></g>`;
 /* the edge where the case is cut, the straps through it, lugs and wires */
 const ce="M58 60H176V72H70V286H364V72H262V60H376V298H58Z";g+=`<path d="${ce}" fill="#59636a" stroke="#d9dfe2" stroke-width="1.4" stroke-linejoin="round"/><path d="${ce}" fill="url(#r_blackF)" opacity=".28"/>${["M44 160H72V170H44Z","M362 160H408V170H362Z"].map(q=>`<path d="${q}" fill="url(#r_cuH)" stroke="#4e200c" stroke-width=".9"/>`).join("")}${cw("M28 156V-6","bk",10)}${cw("M424 178V336","bk",10)}${lug(30,166)}${lug(420,166)}${cw("M34 236H16Q8 236 8 246V336","ye",4)}${cw("M400 236H396Q392 236 392 244V336","bl",4)}${[["M34 231H58V241H34Z",28,"#ecc531"],["M376 231H400V241H376Z",392,"#2f6fd6"]].map(([q,x,c])=>`<path d="${q}" fill="url(#r_brassH)" stroke="#4c3407" stroke-width=".9"/><rect x="${x}" y="228" width="16" height="16" rx="3" fill="${c}" stroke="#23282b" stroke-width=".8"/>`).join("")}`;
 /* the field: up through the middle leg, over through the armature, back through the outer legs */
 if(m>.02)g+=[1,-1].map(s=>{const X=v=>219+s*v,b=(1-p)*7;return `<path class="lsFlow" d="M${X(5)} 268V${r1(188+d)}Q${X(5)} ${r1(182+d)} ${X(11)} ${r1(182+d)}H${X(63)}Q${X(69)} ${r1(182+d)} ${X(69)} ${r1(188+d)}Q${X(69+b)} ${r1(198+d*.4)} ${X(69)} 208V262Q${X(69)} 268 ${X(63)} 268Z" fill="none" stroke="#7cc0ff" stroke-width="${r1(1.2+2.4*m)}" stroke-dasharray="8 7" opacity="${r1(.4+.6*m)}"/>`}).join("");
 hot.forEach((h,i)=>{if(h>.03)g+=`<ellipse cx="${i?330:106}" cy="149" rx="${r1(16+16*h)}" ry="${r1(9+10*h)}" fill="#ff7a2e" opacity="${r1(.2+.55*h)}"/><ellipse cx="${i?330:106}" cy="149" rx="${r1(8+8*h)}" ry="${r1(4+4*h)}" fill="#ffe08a" opacity="${r1(.2+.6*h)}"/>`});
 if(o.run&&p>.98)g+=flow("M28 0V160H94Q106 160 106 150V136H330V150Q330 160 342 160H424V330",3);
 if(o.arc>0)g+=[106,330].map(x=>`<g opacity="${r1(Math.min(1,o.arc*1.4))}"><ellipse cx="${x}" cy="${r1(148+d/2)}" rx="17" ry="13" fill="#bfe0ff" opacity=".6"/><path d="M${x-7} ${148.5+d}l5 ${r1(-d*.4)} -3 1 6 ${r1(-d*.7)}M${x+4} ${148.5+d}l3 ${r1(-d*.5)} -4 1 5 ${r1(-d*.6)}" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/></g>`).join("");
 if(!o.burnt)g+=`<rect x="186" y="222" width="66" height="25" rx="2" fill="#efe3bd" stroke="#a98c48" stroke-width=".8"/>${T(219,239.5,"COIL 24 V",12.5,"#3a2a08")}`;
 return g+T(219,r1(197+d),"ARMATURE",13.5,"#14181a")+T(219,281,"IRON CORE",12.5,"#14181a")+T(126,92,"CONTACTS",12.5,"#dfe4e7")+[87,352].map(x=>`<text transform="translate(${x} 222) rotate(-90)" style="font:700 12px var(--display),sans-serif;text-anchor:middle;letter-spacing:.06em;fill:#c4cbcf">SPRING</text>`).join("")+T(44,30,"L1",17,"","start")+T(420,136,"T1",17)+T(46,262,"C1",15)+T(408,262,"C2",15)};
/* the coil: a gap in its iron lets it take more current. p how far it is in. 24 V give 0.83 A when it is out and 0.19 A when it is in (20 VA and 4.5 VA) */
const coilA=(v,p)=>v/Math.hypot(11+7*p*p,33.67/(1.2657-p));
/* how it moves: S.to where it goes. True as long as something moves or a spark burns */
const moving=(S,dt)=>{let m=false;if(S.p!==S.to){S.p=S.p<S.to?Math.min(S.to,S.p+dt/.08):Math.max(S.to,S.p-dt/.08);m=true}if(S.arc>0){S.arc=Math.max(0,S.arc-dt/.2);m=true}return m};
/* the same contactor on a ladder diagram: its coil in the 24 V, its two contacts in the 240 V. x y the left end, w wide */
const rungs=(x,y,w,on)=>{const c=x+w/2,ln=(Y,k,a,b,o)=>`<path d="M${x+26} ${Y}H${c-22}M${c+22} ${Y}H${x+w-26}" stroke="var(--ink)" stroke-width="2.4"/><g transform="translate(${c} ${Y})">${WX.ladSym(k,on,o||{})}</g>${T(x+10,Y+6,a,15)}${T(x+w-10,Y+6,b,15)}`;return ln(y,"coil","C1","C2",{t:"CC"})+T(c,y+50,"CC",13)+ln(y+72,"no","L1","T1")+ln(y+118,"no","L2","T2")};
/* ---------- 1: the magnet ---------- */
const PULL=18,DROP=11,hold=(S,v)=>{const was=S.in;if(!S.in&&v>=PULL)S.in=true;else if(S.in&&v<DROP)S.in=false;S.to=S.in?1:0;if(S.in!==was)S.arc=1;return S.in!==was};
const flags=(S,X,y)=>`${S.up?`<path d="M${X(PULL)} ${y-6}V${y-22}" stroke="var(--ok-t)" stroke-width="3"/>${T(X(PULL)+6,y-20,"pulls in at 18 V",15,"var(--ok-t)","start")}`:""}${S.dn?`<path d="M${X(DROP)} ${y-6}V${y-22}" stroke="var(--bad-t)" stroke-width="3"/>${T(X(DROP)-6,y-20,"lets go at 11 V",15,"var(--bad-t)","end")}`:""}`;
const volts=(S,w,y,more="")=>{const x=w?64:40,W=w?430:372,X=v=>x+W*v/30;return more+flags(S,X,y)+WL.track("v",{x,y,w:W,min:0,max:30,step:.5,v:S.v,name:"Volts on the coil",text:S.v+" volts",ticks:[0,5,10,15,20,25,30].map(v=>[v,v===30?"30 V":v])})};
const magnet=WL.scene({t:"A magnet works the switch",label:"A contactor cut open, with a handle for the voltage on its coil",
 body:"<p>A <b>contactor</b> is a switch that a magnet works. With voltage on it, the <b>coil</b> makes a magnet out of the iron core. That pulls the <b>armature</b> down, and the armature takes the <b>contacts</b> along. Without voltage the <b>springs</b> push everything up again.</p><p>A <b>relay</b> does the same, only smaller, for smaller currents.</p>",
 mathT:"Why holding takes less than pulling in",math:"<p>An open magnet has a gap of air in its way, and air carries a magnetic field far worse than iron. So the coil takes a lot of current until the gap is shut. This one needs 20 VA to pull in and 4.5 VA to hold. VA are volts × amps:</p><p>20 VA ÷ 24 V = 0.83 A, and 4.5 VA ÷ 24 V = 0.19 A</p><p>If something keeps the armature from closing, the coil goes on taking far too much. Its wire has 11 Ω, and it makes heat with I² × R: 0.83² × 11 = 7.6 W, where 0.4 W is normal. That burns it.</p>",
 S:()=>({v:0,p:0,to:0,in:false,arc:0,up:false,dn:false}),box:w=>w?[760,462]:[452,426],
 draw(S,W,w){const g=cut({p:S.p,mag:S.v/24*(S.in?1:.5),run:S.in,arc:S.arc});return (w?`<g transform="translate(8 6) scale(1.14)">${g}</g>${art("cont",582,10,1.12,{v:24,in:S.p>.5})}${T(655,206,"SEEN FROM THE FRONT",13,"var(--muted)")}${rungs(560,262,190,S.p>.98)}${T(655,424,"ON THE DIAGRAM",13,"var(--muted)")}`:`<g transform="translate(0 4)">${g}</g>`)+volts(S,w,w?424:386)},
 slide(k,v,S){S.v=v;if(hold(S,v))S[S.in?"up":"dn"]=true},frame(S,W,dt){if(moving(S,dt))W.draw()},tap(){},
 note:S=>`<b>${S.v.toFixed(1)} V</b> on the coil, <b>${coilA(S.v,S.in?1:0).toFixed(2)} A</b>. ${S.in?S.v<PULL?"That's too little to pull it in, but enough to hold it.":"It's pulled in. L1 and T1 are joined.":!S.v?"No voltage, no magnet. The springs hold the contacts open.":S.v>=DROP?"That would be enough to hold it, but not to pull it in.":"Too little. The springs are stronger."}`,
 todo:[["Turn up the voltage slowly, until the contacts close.",W=>W.S.up&&W.S.in,["slide:v 20"]],
  ["Now turn it down, until they open again.",W=>W.S.dn&&!W.S.in,["slide:v 8"]],
  ["A puzzle: can you have them <b>closed at 15 V</b>?",W=>W.S.in&&W.S.v>=14.5&&W.S.v<=15.5,["slide:v 24","slide:v 15"]],
  ["And <b>open at the same 15 V</b>?",W=>!W.S.in&&W.S.v>=14.5&&W.S.v<=15.5,["slide:v 5","slide:v 15"]]],
 end:"Between 11 and 18 V it stays the way it is. So a 24 V circuit that has got weak can hold a contactor for hours. But after the next break it doesn't pull it in any more. That's why you measure the volts at the coil, and don't just look if it's in."});

/* ---------- the unit of steps 2, 6 and 7. cc the state of its contactor ---------- */
const board=(parts,wires,st,small,env,t=1)=>{const B=WX.mk(WX.mkBoard(),parts,wires,st);WL.place(B,small);B.env=WX.newEnv(env||{});B.world=WX.machine;B.idle=5;B.run(t);B.idle=1;B.simT=0;B.msgs=[];return B};
const unit=(cc={},o={})=>board(`pa panel 10 60 Panel
x xfmr 210 20 Transformer
sw toggle 390 40 Cooling call
cc cont 230 200 Contactor
ca cap1 430 210 Run capacitor
co comp 590 130 Compressor`,`pa.L1 cc.L1 bk
pa.L2 cc.L2 rd
cc.L1 x.240 bk
cc.L2 x.COM rd
x.R sw.1 rd
sw.2 cc.A2 ye
cc.A1 x.C bl
cc.T1 co.C bk
cc.T2 co.R rd
co.R ca.1 rd
ca.2 co.S bl`,{pa:{amps:30,...o.pa},sw:{in:o.call!==false},cc},"pa 10 20,x 200 20,sw 20 260,cc 150 250,ca 330 290,co 280 440",{hold:78},200/* its pressures have settled, so the amps are the ones of a unit at work */);
/* every reading remembers if the contactor (or the relay) was in when it was taken */
const mark=(k,e,W)=>{if(k==="note"&&e){const c=W.M.B.parts.find(p=>/^(cont|relay|relx)$/.test(p.type));e.in=!!(c.st.in||c.st.weld)}};
const isIn=W=>{const c=W.M.B.parts.find(p=>/^(cont|relay|relx)$/.test(p.type));return !!(c.st.in||c.st.weld)};
/* the newest reading between two points with the contactor in or out. Leads that still rest there count too */
const seen=(W,fn,a,b,on,f)=>W.got(fn,a,b,r=>r.in===on&&(!f||f(r)))||(W.MT.fn===fn&&isIn(W)===on&&WL.on(a,b)(W)&&(r=>r.x!==undefined&&(!f||f(r))?r:null)(W.BN.readNow()));
const amp=(W,a,b,f)=>{const w=WX.mWire(W.M.B,a,b);return [...W.M.reads].reverse().find(r=>r.fn==="a"&&r.w===w.id&&r.x!==undefined&&(!f||f(r)))},amps=r=>r.x/(r.o.wrap||1);
const two=WL.step({t:"Two circuits that never touch",make:()=>unit(),h:400,on:mark,
 body:"<p>There are two separate circuits in this one part. Only magnetism gets from one to the other:</p><ul><li>Thin wires bring 24 V from the thermostat to the coil, at <b>C1</b> and <b>C2</b>. Many makers call them A1 and A2.</li><li>Thick wires go in at <b>L1</b> and <b>L2</b> (line) and out at <b>T1</b> and <b>T2</b> (load).</li></ul><p>That's why a thin thermostat cable is enough for a big compressor.</p>",
 todo:[["The unit runs. Turn the dial to <b>Amps</b> and put the clamp around the <b>yellow</b> wire to the coil.",W=>!!amp(W,"sw.2","cc.A2",r=>r.in),["a sw.2 cc.A2"]],
  ["Now around the <b>black</b> wire from <b>T1</b> to the compressor.",W=>!!amp(W,"cc.T1","co.C",r=>r.in),["a cc.T1 co.C"]],
  ["Switch the <b>cooling call</b> off. Then read the volts from <b>L1</b> to <b>L2</b> of the contactor.",W=>!!seen(W,"v","cc.L1","cc.L2",false,r=>r.x>200),["knob:sw","v cc.L1 cc.L2"]],
  ["And from <b>T1</b> to <b>T2</b>.",W=>!!seen(W,"v","cc.T1","cc.T2",false),["v cc.T1 cc.T2"]],
  ["Switch the power off. Does any way lead from the coil to the contacts? Read the <b>ohms</b> from <b>C1</b> to <b>L1</b>.",W=>!!W.got("o","cc.A1","cc.L1"),["off","o cc.A1 cc.L1"]]],
 end:W=>{const a=amp(W,"sw.2","cc.A2"),b=amp(W,"cc.T1","co.C");return `OL, no way through. ${a?amps(a).toFixed(1):"0.2"} A in one circuit switch ${b?amps(b).toFixed(1):"15"} A in the other. And keep in mind the 240 V at the top: L1 and L2 stay live, whatever the thermostat says. Only the disconnect or the breaker takes that away.`}});

/* ---------- 3: open or closed at rest ---------- */
const PAIRS=[["1","2","nc"],["1","3","no"],["4","5","nc"],["4","6","no"]];
const rest=WL.step({t:"Open or closed at rest",h:260,on:mark,make:()=>board(`pa panel1 10 30 Breaker
x xfmr1 200 40 Transformer
sw toggle 390 60 Fan switch
re relay 550 50 Fan relay`,`pa.H x.H bk
pa.N x.N wh
x.R sw.1 rd
sw.2 re.A gn
re.B x.C bl`,{sw:{in:false}},"pa 10 20,x 220 30,sw 30 220,re 220 220"),
 body:"<p>A contact gets its name from what it does <b>at rest</b>, while the coil has no voltage:</p><ul><li><b>Normally open (NO):</b> open at rest, closed when the relay pulls in.</li><li><b>Normally closed (NC):</b> closed at rest, open when the relay pulls in.</li></ul><p>In this fan relay an arm swings between two contacts. The arm is the <b>common</b>. So one relay can switch one thing off and another one on in the same moment. Nothing is connected to its contacts here, so you can check them with ohms.</p>",
 mathT:"Poles and throws",math:"<p>A <b>pole</b> is an arm that switches a circuit of its own. A <b>throw</b> is a contact that the arm can go to.</p><p>SPST: single pole, single throw. One arm that only opens and closes.<br>SPDT: single pole, double throw. One arm between two contacts.<br>DPDT: double pole, double throw. That's this relay, with the arms 1 and 4.</p><p>A contactor with two poles only opens and closes, so it is a DPST.</p>",
 under:W=>{const v=(a,b,on)=>{const r=seen(W,"o","re."+a,"re."+b,on);return r?WX.oN(r.x):""},ic=k=>`<svg viewBox="-24 -15 48 30" width="48" height="30" aria-hidden="true">${WX.ladSym(k,null)}</svg>`;const C=PAIRS.map(([a,b,k])=>[`${a} and ${b}`,v(a,b,false),v(a,b,true),k]),row=(h,f)=>`<tr><th>${h}</th>${C.map(c=>`<td>${f(c)}</td>`).join("")}</tr>`;return `<table class="wbRe"><tbody>${row("Terminals",c=>c[0])}${row("At rest",c=>c[1])}${row("Pulled in",c=>c[2])}${row("So it is",c=>c[1]&&c[2]?`${ic(c[3])}<br>${c[3].toUpperCase()}`:"")}</tbody></table>`},
 todo:[["At rest: read the <b>ohms</b> from <b>1</b> to <b>2</b>.",W=>!!seen(W,"o","re.1","re.2",false),["o re.1 re.2"]],
  ["Still at rest: from <b>1</b> to <b>3</b>.",W=>!!seen(W,"o","re.1","re.3",false),["o re.1 re.3"]],
  ["Press the <b>fan switch</b>, so that the relay pulls in. Then read <b>1</b> to <b>3</b> again.",W=>!!seen(W,"o","re.1","re.3",true),["knob:sw","o re.1 re.3"]],
  ["And <b>1</b> to <b>2</b>.",W=>!!seen(W,"o","re.1","re.2",true),["o re.1 re.2"]],
  ["It has a second set: 4, 5 and 6. What is <b>4</b> joined to <b>now</b>? Find it.",W=>!!seen(W,"o","re.4","re.6",true,r=>r.x<1),["o re.4 re.5","o re.4 re.6"]]],
 end:"4 and 6: joined now, so at rest they are open. That makes 4 and 6 a normally open contact, and 4 and 5 a normally closed one. You can sort out any relay like that, also one that has lost its print."});

/* ---------- 4: the new one has to fit. Contactors on a shelf, and the plate of the unit ----------
 a contactor: k its key, p poles, v volts of the coil, f FLA, l LRA, r amps for heaters */
const CT=(k,p,v,f)=>({k,p,v,f,...({20:{l:100,r:30},30:{l:p===1?150:125,r:40},40:{l:p===1?180:150,r:55}})[f]});
/* a plate: rows [key, name, what it says] */
const plateRows=P=>[...(P.kw?[["comp","HEATER, 240 V",`${P.kw} kW, ${P.rla} A`]]:[["comp","COMPRESSOR",`RLA ${P.rla} A, LRA ${P.lra} A`],["fan","FAN MOTOR",`FLA ${P.fan} A`]]),["ctl","CONTROL CIRCUIT",`${P.v} V`],["old","OLD CONTACTOR","2 poles"]];
const plate=(P,x,y,w,o)=>{const R=plateRows(P),h=o.h,rh=(h-34)/R.length,z=o.z;return `<ellipse cx="${x+w/2}" cy="${y+h+4}" rx="${w*.5}" ry="6" fill="url(#rAO)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="url(#r_alF)" stroke="#4d555a" stroke-width="1.2"/><path d="M${x+7} ${y+1.6}H${x+w-7}" stroke="#fff" stroke-opacity=".8" stroke-width="1.6"/><rect x="${x+14}" y="${y+7}" width="${w-28}" height="21" rx="3" fill="#1d2327"/>${T(x+w/2,y+22.5,P.t,14,"#f3f3ee")}${[[7.5,9],[w-7.5,9],[7.5,h-9],[w-7.5,h-9]].map(([a,b])=>rBolt(x+a,y+b,3)).join("")}${R.map(([k,a,b],i)=>{const Y=y+30+i*rh,on=(o.seen||[]).includes(k),g=`<rect x="${x+14}" y="${Y+1.5}" width="${w-28}" height="${rh-3}" rx="4" fill="${on?"#fff3c9":"#e9edef"}" stroke="${on?"#a7741b":"#8d979e"}" stroke-width="${on?1.6:.8}"/>${T(x+21,Y+rh/2+5,a,z-1,"#3b4449","start")}${T(x+w-21,Y+rh/2+5,b,z,"#14181a","end")}`;return o.hot?WL.hot("p:"+k,a,g,[x+14,Y+1.5,w-28,rh-3]):g}).join("")}`};
/* one contactor on the shelf with its label. s the scale of its picture, w how wide its place is */
const onShelf=(c,x,y,w,s,z,o)=>{const ax=x+(w-130*s)/2,L=[`${c.p} POLE${c.p>1?"S":""}`,`COIL ${c.v} V`,`FLA ${c.f} A`,`LRA ${c.l} A`,`RES ${c.r} A`],lh=z+3,ly=y+150*s+10,lx=x+(w-Math.min(w-8,z*8.4))/2,lw=Math.min(w-8,z*8.4),on=o.pick===c.k,ok=o.good===c.k;
 const g=`${on?`<rect x="${x+1}" y="${y-8}" width="${w-2}" height="${150*s+L.length*lh+32}" rx="10" fill="${ok?"var(--ok)":"var(--warn)"}" opacity=".18"/><rect x="${x+1}" y="${y-8}" width="${w-2}" height="${150*s+L.length*lh+32}" rx="10" fill="none" stroke="${ok?"var(--ok)":"var(--warn)"}" stroke-width="2.6"/>`:""}${art("cont",ax,y,s,{v:c.v,shunt:c.p===1,in:on&&o.v===c.v})}${on&&o.hot?`<ellipse cx="${ax+65*s}" cy="${y+47*s}" rx="${46*s}" ry="${20*s}" fill="#ff7a2e" opacity=".5"/>`:""}<rect x="${lx}" y="${ly}" width="${lw}" height="${L.length*lh+9}" rx="4" fill="#fbf7ea" stroke="#a98c48" stroke-width="1"/>${L.map((s,i)=>T(lx+lw/2,ly+(i+1)*lh+1,s,z,"#1d2327")).join("")}`;
 return WL.hot("c:"+c.k,`Contactor with ${c.p} pole${c.p>1?"s":""}, ${c.v} V coil, ${c.f} A`,g,[x+1,y-8,w-2,150*s+L.length*lh+32])};
const shop=(S,w,o={})=>{const n=S.shelf.length,x0=w?16:3,W=(w?728:446)/n,s=w?.98:.72,y=w?172:160,z=w?15:16.5;return plate(S.P,w?16:6,6,w?(o.pics?430:728):440,{h:w?142:140,z:w?16:16.5,hot:o.hot,seen:S.seen})+`${rBox(x0,y+150*s+2,W*n,7,18,"galv",{r:2})}`+S.shelf.map((c,i)=>onShelf(c,x0+i*W,y,W,s,z,{pick:S.pick,good:S.good,v:S.P.v,hot:S.pick===c.k&&S.weak===c.k})).join("")};
const HOME={t:"AIR CONDITIONER, 3 TONS",rla:19.2,lra:112,fan:1.6,v:24};
const FIT={"":"The old contactor is burnt. Press the plate and the ones on the shelf.",
 "p:comp":"<b>RLA 19.2 A</b> is what the compressor takes while it works. <b>LRA 112 A</b> is what it takes in the first moment, while its rotor still stands.",
 "p:fan":"The fan motor hangs on the same contacts: 1.6 A more. Together that makes 20.8 A.",
 "p:ctl":"The transformer gives 24 V, so the coil has to be made for 24 V.","p:old":"The old one broke both legs, L1 and L2. The new one has to do that, too.",
 "c:a":"It pulls in, and both motors run. But 20.8 A flow through contacts for 20 A, and in the first moment it's 112 A, where they are made for 100. They get hot and burn, and one day they weld together.",
 "c:b":"Nothing moves. 24 V are far too little for a 120 V coil. The other way round is worse: 120 V on a 24 V coil burn it in seconds.",
 "c:c":"It works, but it breaks only L1. A solid bar leads from L2 to T2, so one leg stays live all the way to the motors, also when the unit is off. Take one like that only where the old one had one pole.",
 "c:d":"This one fits: two poles, a 24 V coil, 40 A for the 20.8 A, and 150 A for the 112 A. It does no harm that it can carry more than it has to."};
const fits=WL.scene({t:"The new one has to fit",label:"The plate of a unit and four contactors on a shelf",
 body:"<p>Contactors look alike, but four things have to be right:</p><ul><li><b>Coil:</b> exactly the voltage of the control circuit.</li><li><b>Poles:</b> as many as the old one had.</li><li><b>FLA:</b> at least the running amps of everything it switches.</li><li><b>LRA:</b> at least the amps the compressor takes when it starts.</li></ul>",
 mathT:"What the letters mean",math:"<p><b>FLA</b>, full load amps: the running current of a motor, or on a contactor the most it may carry for motors.<br><b>RLA</b>, rated load amps: the same for a compressor.<br><b>LRA</b>, locked rotor amps: the current in the first moment, about 5 times as much.<br><b>RES</b>, resistive: the most it may carry for heaters. That's more than for motors, because a heater takes no extra current at the start.</p>",
 S:()=>({P:HOME,shelf:[CT("a",2,24,20),CT("b",2,120,30),CT("c",1,24,30),CT("d",2,24,40)],good:"d",weak:"a",pick:"",at:"",seen:[]}),box:w=>w?[760,440]:[452,398],
 draw(S,W,w){const run=S.pick&&S.pick!=="b";return shop(S,w,{hot:true,pics:w})+(w?art("comp",470,2,.8,{w:run?1:0})+art("cfan",604,24,.8,{w:run?1:0})+T(606,160,S.pick?run?"BOTH MOTORS RUN":"NOTHING RUNS":"",14,run?"var(--ok-t)":"var(--bad-t)"):"")},
 tap(p,S){S.at=p;const [k,v]=p.split(":");if(k==="p"){if(!S.seen.includes(v))S.seen.push(v)}else S.pick=v},note:S=>FIT[S.at],
 todo:[["Press the four lines on the <b>plate</b>. That's what the contactor has to fit.",W=>W.S.seen.length===4,["tap:p:comp","tap:p:fan","tap:p:ctl","tap:p:old"]],
  ["One on the shelf has the wrong <b>coil</b>. Try it.",W=>W.S.pick==="b",["tap:c:b"]],["One is too <b>weak</b> for this unit. Try it.",W=>W.S.pick==="a",["tap:c:a"]],
  ["One breaks only <b>one leg</b>. Try it.",W=>W.S.pick==="c",["tap:c:c"]],["And now the one that fits.",W=>W.S.pick==="d",["tap:c:d"]]],
 end:"Coil and poles exactly, amps at least. And before you leave, ask why the old one died. A new contactor doesn't cure a compressor that starts every two minutes, or a 24 V circuit that has only 19 V."});

/* ---------- 5: the coil or the call ---------- */
const COILF=(cc,fu)=>board(`pa panel 10 40 Panel
x xfmr 200 60 Transformer
fu fuse 380 170 Fuse
sw toggle 400 60 Cooling call
cc cont 590 90 Contactor`,`pa.L1 x.240 bk
pa.L2 x.COM rd
x.R fu.1 rd
fu.2 sw.1 rd
sw.2 cc.A1 ye
cc.A2 x.C bl`,{pa:{amps:15},cc,fu:fu||{}},"pa 10 20,x 250 30,fu 30 230,sw 20 322,cc 230 250",{hold:78},4);
const alone=(W,k)=>WX.mAlone(W.M.B,k);
const which=WL.step({t:"The coil or the call?",h:320,make:()=>COILF({coil:"open"}),
 body:"<p>There is a call, but the contactor stays out. One reading cuts the search in half: the volts <b>at the coil</b>, from C1 to C2.</p><ul><li><b>About 24 V:</b> the call gets there. So it's the contactor: a broken coil, or something that jams the armature.</li><li><b>0 V:</b> the call doesn't get there. Look on the way: fuse, switches, wires.</li></ul>",
 mathT:"What a shorted coil takes",math:"<p>I = V ÷ R, where I is the current in amps, V the voltage in volts and R the resistance in ohms.</p><p>24 V ÷ 0.6 Ω = 40 A. The small transformer can't deliver that much, but it's far more than the 3 A of the fuse.</p>",
 btns:W=>[["a","Unit 1",!W.alt],["b","Unit 2",!!W.alt]],press(k,W){W.alt=k==="b";W.set(W.alt?COILF({coil:"short"},{b:true}):COILF({coil:"open"}),{fn:"v"})},
 todo:[["It calls, and nothing moves. Read the <b>volts</b> from <b>C1</b> to <b>C2</b>.",W=>!W.alt&&!!W.got("v","cc.A1","cc.A2",r=>r.x>20),["v cc.A1 cc.A2"]],
  ["The call gets there, so it's the contactor.||Power off, pull the <b>yellow</b> wire off the coil, and read its <b>ohms</b>.",W=>!W.alt&&!!W.got("o","cc.A1","cc.A2",r=>alone(W,"cc")(r)&&r.x===Infinity),["off","pull sw.2 cc.A1 cc.A1","o cc.A1 cc.A2"]],
  ["OL: its wire is broken somewhere inside. That one needs a new contactor.||Now <b>Unit 2</b> (button above). Read the volts at its coil.",W=>!!W.alt&&!!W.got("v","cc.A1","cc.A2",r=>r.x<5),["btn:b","v cc.A1 cc.A2"]],
  ["0 V.||Go back along the way: read the volts <b>across the fuse</b>, from <b>1</b> to <b>2</b>.",W=>!!W.alt&&!!W.got("v","fu.1","fu.2",r=>r.x>20),["v fu.1 fu.2"]],
  ["All the volts stand across it, so the fuse is blown. But why?||Power off, <b>yellow</b> wire off the coil, and read its ohms.",W=>!!W.alt&&!!W.got("o","cc.A1","cc.A2",r=>alone(W,"cc")(r)&&r.x<5),["off","pull sw.2 cc.A1 cc.A1","o cc.A1 cc.A2"]]],
 end:"0.6 Ω, where a good one has 11 Ω: the coil is shorted. A new fuse alone would have blown at the next call. So 0 V at the coil doesn't mean that the coil is good. Read its ohms too, before you put in a fuse."});

/* ---------- 6: burnt contacts ---------- */
/* the faces of the two poles, big, each behind a lid until its volts were read. bad: [left, right] burnt */
const faces=(W,bad)=>{const w=WL.wide(),X=w?[190,570]:[113,339],s=W.st("cc"),on=(s.in||s.weld),I=W.M.B.amps(WX.mWire(W.M.B,"cc.T1","co.C")),up=on?0:-20;
 return `<svg viewBox="0 0 ${w?760:452} 136" role="img" aria-label="The contacts of both poles, seen from the side">${X.map((x,i)=>{const p=i?["cc.L2","cc.T2"]:["cc.L1","cc.T1"],r=seen(W,"v",p[0],p[1],true),q=bad[i]&&r,hot=q&&on&&I>3,a=amp(W,i?"cc.T2":"cc.T1",i?"co.R":"co.C",r=>r.in),A=a?amps(a):0;
  const face=(y,f)=>q?`<path d="M${x-28} ${y}H${x+28}V${y+f*9}l-6 ${f*3} -5 ${-f*5} -7 ${f*4} -6 ${-f*3} -8 ${f*4} -6 ${-f*5} -7 ${f*3} -6 ${-f*3} -5 ${f*2}Z" fill="#6b5f52" stroke="#1d1408" stroke-width="1.2"/>`:`<rect x="${x-28}" y="${f>0?y:y-11}" width="56" height="11" rx="2.5" fill="url(#r_chromeV)" stroke="#23282b" stroke-width="1"/>`;
  return `<g transform="translate(0 ${up})"><rect x="${x-66}" y="30" width="132" height="17" rx="3" fill="url(#r_cuH)" stroke="#4e200c" stroke-width="1"/>${face(47,1)}</g><rect x="${x-66}" y="69" width="132" height="17" rx="3" fill="url(#r_cuH)" stroke="#4e200c" stroke-width="1"/>${face(69,-1)}${hot?`<ellipse cx="${x}" cy="58" rx="46" ry="21" fill="#ff7a2e" opacity=".5"/><ellipse cx="${x}" cy="58" rx="24" ry="9" fill="#ffe9a8" opacity=".85"/>`:""}${r?"":`<rect x="${x-46}" y="28" width="92" height="60" rx="6" fill="url(#r_blackV)" stroke="#000" stroke-opacity=".6"/>${rBolt(x-37,37,3)}${rBolt(x+37,37,3)}${rBolt(x-37,79,3)}${rBolt(x+37,79,3)}${T(x,67,"?",26,"#fff")}`}${T(x,106,`${i?"RIGHT":"LEFT"} POLE, ${i?"L2":"L1"} TO ${i?"T2":"T1"}`,14)}${T(x,127,r?`${r.x.toFixed(1)} V${q&&A?` × ${A.toFixed(1)} A = ${Math.round(r.x*A)} W of heat`:" lost here"}`:"not read yet",15,q&&r?"var(--bad-t)":"var(--ink)")}`}).join("")}</svg>`};
const worn=WL.step({t:"Burnt contacts",make:()=>unit({r2:.2}),h:310,on:mark,under:W=>faces(W,[0,1]),
 body:"<p>Each time the contacts open under load there is a small spark. It burns pits into the silver. Burnt faces touch only in a few points, and all the current has to squeeze through there. That costs volts and makes heat.</p><p>So measure each pole from <b>line to load</b> while the unit <b>runs</b>. Both leads are on the same leg then: every volt you read gets lost in the contact.</p>",
 todo:[["The unit runs. Read the volts of the <b>left</b> pole, from <b>L1</b> to <b>T1</b>.",W=>!!seen(W,"v","cc.L1","cc.T1",true),["v cc.L1 cc.T1"]],
  ["Now the <b>right</b> pole, from <b>L2</b> to <b>T2</b>.",W=>!!seen(W,"v","cc.L2","cc.T2",true),["v cc.L2 cc.T2"]],
  ["How much heat is that? Put the clamp around the <b>red</b> wire from <b>T2</b>.",W=>!!amp(W,"cc.T2","co.R",r=>r.in),["a cc.T2 co.R"]],
  ["Switch the <b>cooling call</b> off, and read the right pole once more.",W=>!!seen(W,"v","cc.L2","cc.T2",false),["knob:sw","v cc.L2 cc.T2"]]],
 end:"Now the same burnt pole reads 0 V, because no current flows. So this reading only counts while the unit runs. There is no fixed limit for it: compare the two poles, and change the contactor if one is much worse. Dark faces alone prove nothing. And don't file them, that takes the silver off."});

/* ---------- 7: stuck closed, and the one with one pole ---------- */
const stuck=WL.step({t:"Off, but still live",make:()=>unit({weld:true},{call:false}),h:380,on:mark,
 body:"<p>Two contactors that can fool you:</p><ul><li><b>Welded:</b> the contacts got so hot that they have melted together. The magnet lets go, but they don't. The unit runs day and night, whatever the thermostat says.</li><li><b>One pole:</b> many units break only L1. A solid bar leads from L2 to T2, and that leg stays live up to the compressor.</li></ul>",
 mathT:"Why makers use one pole",math:"<p>One pole is enough to stop a motor, and some units need the bar: while the contactor is open, a small current for the <b>crankcase heater</b> goes through the winding of the compressor and over the bar. That keeps the oil warm. If you put in a two-pole contactor there and change nothing else, the heater never gets warm again.</p>",
 btns:W=>[["a","Unit 1",!W.alt],["b","Unit 2",!!W.alt]],press(k,W){W.alt=k==="b";W.set(unit(W.alt?{shunt:true}:{weld:true},{call:false}),{fn:"v"})},
 todo:[["No call, and yet the compressor runs. Read the volts at the coil, from <b>C1</b> to <b>C2</b>.",W=>!W.alt&&!!W.got("v","cc.A1","cc.A2"),["v cc.A1 cc.A2"]],
  ["0 V, so nobody tells it to be in.||Read from <b>T1</b> to <b>T2</b>.",W=>!W.alt&&!!W.got("v","cc.T1","cc.T2",r=>r.x>200),["v cc.T1 cc.T2"]],
  ["Welded. Only the breaker stops this one.||Now <b>Unit 2</b> (button above): no call, and the compressor stands still. Read from <b>T1</b> to <b>T2</b>.",W=>!!W.alt&&!!W.got("v","cc.T1","cc.T2"),["btn:b","v cc.T1 cc.T2"]],
  ["0 V. Would you touch T2 now?||First read from <b>T2</b> to ground, <b>G</b> in the panel.",W=>!!W.alt&&!!W.got("v","cc.T2","gnd",r=>r.x>100),["v cc.T2 pa.G"]],
  ["Make it safe: switch the <b>power off</b>, and read T2 to ground once more.",W=>!!W.alt&&!WX.isOn(W.M.B)&&(!!W.got("v","cc.T2","gnd",r=>!r.on)||W.MT.fn==="v"&&["pa.G","pa.N"].some(k=>WL.on("cc.T2",k)(W))),["off","v cc.T2 pa.G"]]],
 end:"A contactor never makes anything safe. Only the disconnect or the breaker does, and the meter proves it. And never push a contactor in with a screwdriver to try the unit: that goes around every safety switch, and if it goes in crooked, it sparks and burns."});
/* ---------- See it: the open contactor to play with ---------- */
const WRONG=[["ok","Nothing"],["dirt","An ant in the gap"],["ring","Broken shading ring"],["worn","Burnt contacts"],["weld","Welded contacts"],["open","Coil burnt open"]];
const shut=S=>S.f==="weld"||S.in&&S.f!=="dirt",coilV=S=>S.call?S.v:0,poleR=S=>[S.f==="worn"?.3:.002,.002];
const see=WL.lab({intro:"A contactor cut open, with a call, a load and a few things that can go wrong. Change something and see what moves, what sparks and what gets hot.",label:"A contactor cut open, with a handle for the voltage on its coil",
 S:()=>({call:true,v:24,load:16,f:"ok",in:true,p:1,to:1,arc:0,ph:0}),box:w=>w?[760,520]:[452,470],
 work(S){const was=shut(S),v=coilV(S);S.in=S.f==="open"?false:v>=PULL?true:v<DROP?false:S.in;S.to=S.f==="weld"?1:S.in?S.f==="dirt"?.45:1:0;if(shut(S)!==was&&S.load>0)S.arc=1},
 draw(S,W,w){const sh=shut(S),I=sh?S.load:0,h=Math.min(1,I*I*poleR(S)[0]/80),v=S.f==="open"?0:coilV(S),buzz=S.f==="ring"&&S.in,p=buzz?S.p*(1-.3*S.ph):S.p;
  const g=cut({p,mag:v/24*(S.p>.9?1:.5),run:sh&&I>0&&p>.98,arc:buzz&&I&&S.ph>.4?.7:I||S.arc<1?S.arc*(S.load?1:0):0,hot:[h,h],dirt:S.f==="dirt",bad:[S.f==="worn",S.f==="worn"],weld:S.f==="weld",burnt:S.f==="open",ring:S.f!=="ring"});
  const sw=(x,y)=>WL.hot("call","Thermostat, "+(S.call?"calls":"satisfied"),`<rect x="${x}" y="${y}" width="118" height="40" rx="7" fill="url(#r_whiteF)" stroke="#5c646a" stroke-width="1.2"/><rect x="${x+8}" y="${y+8}" width="${64}" height="24" rx="3" fill="url(#wsLcd)"/>${T(x+40,y+25,S.call?"COOL":"OFF",14,"#1b211c")}<circle cx="${x+95}" cy="${y+20}" r="11" fill="${S.call?"#2f9e57":"#8d979e"}" stroke="#23282b" stroke-width="1.2"/><path d="M${x+95} ${y+13}v7" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`,[x-4,y-4,126,48]);
  return (w?`<g transform="translate(8 8) scale(1.22)">${g}</g>${art("cont",596,14,1.05,{v:24,in:p>.5,weld:S.f==="weld",r1:S.f==="worn"?.3:0,burnt:S.f==="open"})}${T(664,196,"SEEN FROM THE FRONT",13,"var(--muted)")}${T(664,262,"THERMOSTAT",13,"var(--muted)")}${sw(605,274)}`:`${sw(300,0)}<g transform="translate(0 44)">${g}</g>`)+volts(S,w,w?476:432,w?T(518,481,"VOLTS FOR THE COIL",13,"var(--muted)","start"):T(226,405,"VOLTS FOR THE COIL",13,"var(--muted)"))},
 slide(k,v,S){S.v=v},tap(p,S){if(p==="call")S.call=!S.call},
 frame(S,W,dt){let m=moving(S,dt);if(S.f==="ring"&&S.in&&!WL.calm){S.t=(S.t||0)+dt;if(S.t>.045){S.t=0;S.ph=S.ph?0:1;m=true}}else if(S.ph){S.ph=0;m=true}if(m)W.draw()},
 sets:[["call","Thermostat",[[true,"Calls"],[false,"Satisfied"]]],["load","On the contacts",[[0,"Nothing"],[2,"Fan, 2 A"],[16,"Compressor, 16 A"]]],["f","What is wrong",WRONG]],
 reads(S){const sh=shut(S),I=sh?S.load:0,R=poleR(S),a=S.f==="open"?0:coilA(coilV(S),S.in?S.f==="dirt"?.45:1:0),W=R.reduce((q,r)=>q+I*I*r,0),hc=a*a*11,st=S.f==="weld"&&!S.in?"no call, but closed":S.f==="dirt"&&S.in?"stops halfway, hums":S.f==="ring"&&S.in?"buzzes loudly":S.in?"pulled in":"out";
  return [["Contactor",st,!/^(pulled in|out)$/.test(st)],["Volts on the coil",coilV(S).toFixed(1)+" V",S.call&&S.v<20],["Amps in the coil",a.toFixed(2)+" A",S.in&&a>.3||S.f==="open"&&S.call],["Heat in the coil",hc.toFixed(1)+" W",hc>1.5],["Amps on the contacts",I.toFixed(1)+" A",S.f==="weld"&&!S.in&&I>0],["Lost, L1 to T1",(I*R[0]).toFixed(1)+" V",I*R[0]>1],["Heat at the contacts",W.toFixed(W<10?1:0)+" W",W>10]]},
 tries:[["Switch the call off and on",`The spark. It comes when the contacts open and the current doesn't want to stop. Set the load to "Nothing", and there is none.`,S=>{Object.assign(S,{p:1,to:1})}],
  ["The 24 V get weak: 16 V","It stays in, as if nothing was wrong. Now switch the thermostat off and on again. It doesn't come back.",S=>{S.v=16}],
  ["An ant crawls into the gap","The armature can't close, so the contacts don't meet: 24 V at the coil and no compressor. The coil takes more than twice its normal current, hums and gets hot.",S=>{S.f="dirt";S.p=.45}],
  ["The shading ring breaks","AC gets to zero 120 times a second, and with it the magnet. The copper ring keeps a bit of the field alive in those moments. Without it the armature lets go and comes back each time. That buzzes, sparks and hammers the contacts to pieces.",S=>{S.f="ring"}],
  ["The contacts burn","4.8 V get lost on the way from L1 to T1. With 16 A that's 77 W of heat, as much as a light bulb in a plastic case. Then set the load to the fan: the same contacts lose only 0.6 V.",S=>{S.f="worn"}],
  ["The contacts weld, the call ends","The coil is dead, the springs push, and the compressor runs on. Only the disconnect stops it.",S=>{S.f="weld";S.call=false;S.in=false}],
  ["The coil burns through","24 V stand there, but no current can flow: 0 A, no magnet. This is what OL in ohms looks like.",S=>{S.f="open";S.in=false;S.p=0;S.to=0}]]});

/* ---------- Try it ---------- */
/* plates of real units (Carrier 38TXA) and of two others */
const PLATES=[{t:"AIR CONDITIONER 024",rla:13.5,lra:61,fan:.73,v:24},{t:"AIR CONDITIONER 030",rla:14.7,lra:72.5,fan:.73,v:24},{t:"AIR CONDITIONER 036",rla:15.4,lra:83,fan:1.1,v:24},{t:"AIR CONDITIONER 042",rla:18.6,lra:109,fan:1.1,v:24},{t:"AIR CONDITIONER 048",rla:20.5,lra:109,fan:1.4,v:24},{t:"CONDENSING UNIT, WALK-IN COOLER",rla:14.7,lra:72.5,fan:.73,v:240},{t:"UNIT HEATER",kw:9,rla:37.5,v:24}];
const sumA=P=>P.rla+(P.fan||0),okCT=(c,P)=>c.v===P.v&&c.p===2&&(P.kw?c.r>=P.rla:c.f>=sumA(P)&&c.l>=P.lra);
const whyNot=(c,P)=>c.v!==P.v?`Its coil is made for ${c.v} V, and the control circuit has ${P.v} V.`:c.p!==2?"It has only one pole. The old one had two, and with this one T2 would always stay live.":P.kw?`A heater counts with the RES line: ${P.rla} A flow, and these contacts are made for ${c.r} A.`:c.f<sumA(P)?`The motors take ${sumA(P).toFixed(1)} A together, and it is made for ${c.f} A.`:`FLA is fine, but look at the first moment: the compressor takes ${P.lra} A, and these contacts are made for ${c.l} A.`;
const mix=l=>l.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const fitGame=WL.rounds({n:4,name:"Unit",scene:{label:"The plate of a unit and four contactors on a shelf",box:w=>w?[760,440]:[452,398],draw:(S,W,w)=>shop(S,w)},
 make(i,used){if(!i){const l=mix([0,1,2,4,5]);used.push(...mix([3,6,l[0],l[1]]))}const P=PLATES[used[i]],all=[20,30,40].map(f=>CT("",2,P.v,f)),good=WX.pick(all.filter(c=>okCT(c,P)).slice(0,2)),weak=all.filter(c=>!okCT(c,P)).pop(),big=Math.max(good.f,30),wrong=mix([24,120,240].filter(v=>v!==P.v));
  const L=mix([good,CT("",2,wrong[0],good.f),CT("",1,P.v,big),weak||CT("",2,wrong[1],big)]).map((c,k)=>({...c,k:"abcd"[k]})),g=L.find(c=>okCT(c,P));
  return {S:{P,shelf:L,pick:"",good:""},kind:"press",ask:P.kw?"The contactor of this electric heater is burnt. Press the one that fits.":i?"The next one. Press the contactor that fits.":"The contactor of this unit is burnt. Press the one on the shelf that fits.",way:()=>["tap:c:"+g.k],wrong:"c:"+L.find(c=>c!==g).k,
   hint:P.kw?"Coil and poles first. Then the amps: for heaters the line RES counts, for motors FLA and LRA.":"Go through it in order: coil, poles, then add up the running amps, then LRA.",
   right({p},W){const c=L.find(c=>"c:"+c.k===p),ok=c===g;W.S.pick=c.k;W.S.good=ok?c.k:"";W.S.weak=c.v===P.v&&c.p===2&&!ok?c.k:"";W.draw();return ok||whyNot(c,P)},
   why:`${P.v} V coil, 2 poles, `+(P.kw?`RES ${g.r} A for the ${P.rla} A of the heater. FLA only counts for motors.`:`${g.f} A for ${sumA(P).toFixed(1)} A of running motors, and ${g.l} A for the ${P.lra} A of the first moment.`)}},
 end:"Coil and poles have to be the same, the amps at least as high."});

/* a relay without a print: five tabs, and each time something else behind them. st.m says which tab is what, in the order coil, coil, common, NC, NO */
const F5=["A","B","com","nc","no"];
WX.T.relx={name:"Relay without a print",short:"Relay",cat:"Relays",w:170,h:130,lab:[81,-8],terms:[1,2,3,4,5].map(n=>[String(n),n*28-3,130,String(n)]),init:()=>({m:"12345"}),
 el(p,c){const s=p.st,t=k=>s.m[F5.indexOf(k)];c.z(t("A"),t("B"),{r:s.in?20:17.5,x:s.in?57:19.5,dc:17.5,k:"coil",sym:"coil",nm:"R"});c.sw(t("com"),t("nc"),!s.in,{k:"nc",sym:"nc",nm:"R"});c.sw(t("com"),t("no"),!!s.in,{k:"no",sym:"no",nm:"R"})},
 step(p,S,B){WX.pullIn(p,S,B,S.v(p,p.st.m[0],p.st.m[1]),19,9)},vis:p=>p.st.in?"you heard it click":""};
WX.WA.relx=p=>`${rSh(85,124,74,6)}${rBox(10,18,142,94,14,"white",{r:6})}<rect x="20" y="28" width="122" height="52" rx="3" fill="#e4dcc4" stroke="#b9ad8a" stroke-width=".8"/><path d="M26 40q14 -5 28 2t26 -1 24 3 30 -3M28 52q10 4 24 0t30 2 26 -2 24 1M30 66q18 -5 34 1t30 -1 36 2" fill="none" stroke="#8a7a5a" stroke-width="2.2" opacity=".55"/><path d="M24 34Q60 30 80 48T138 44V74Q100 80 78 66T24 72Z" fill="#8a7a5a" opacity=".32"/>${[1,2,3,4,5].map(n=>`<rect x="${n*28-7}" y="110" width="8" height="20" rx="1.6" fill="url(#r_brassV)" stroke="#4c3407" stroke-width=".7"/><circle cx="${n*28-3}" cy="98" r="9.5" fill="#23282b"/>${T(n*28-3,103,n,14,"#fff")}`).join("")}`;
WX.CARD.relx={s:"A small relay whose print has worn off. Two of its five tabs belong to the coil, three to a contact that changes over.",w:"The ohmmeter finds the coil: a few ohms up to a few hundred. Between contacts it shows 0 or OL.",n:"17.5 Ω across the coil.",y:"",f:""};
const RX=(m,fed)=>board("re relx "+(fed?"560 60":"300 60")+" Relay"+(fed?"\npa panel1 10 30 Breaker\nx xfmr1 200 40 Transformer\nsw toggle 390 60 Switch":""),fed?`pa.H x.H bk\npa.N x.N wh\nx.R sw.1 rd\nsw.2 re.${m[0]} gn\nre.${m[1]} x.C bl`:"",{re:{m},...(fed?{sw:{in:false}}:{})},fed?"pa 10 20,x 220 30,sw 30 220,re 190 230":"re 130 60");
const pair=(W,a,b,on,f)=>seen(W,"o","re."+a,"re."+b,on,f);
const printGone=WL.rounds({n:3,name:"Relay",h:300,fn:"o",views:false,on:mark,
 make(i){const m=mix(["1","2","3","4","5"]).join(""),[A,B,c,nc,no]=m;
  if(!i)return {B:RX(m),kind:"multi",ask:"The print on this relay is gone. Two of the five tabs belong to its coil. Which two?",q:"Tick the two tabs of the coil",opts:[1,2,3,4,5].map(n=>[String(n),"Tab "+n]),hint:"A coil is a long wire: it reads some ohms. A closed contact reads 0, and an open one OL.",
   right:(s,W)=>s.size!==2?"Two tabs, please.":!(s.has(A)&&s.has(B))?"Measure between those two. A coil is neither 0 nor OL.":!!pair(W,A,B,false)||"That may be right. Measure between these two first.",way:()=>[`o re.${A} re.${B}`,`css:[data-v="${A}"]`,`css:[data-v="${B}"]`,'css:[data-w="check"]'],why:`17.5 Ω between ${A} and ${B}: that's a winding. The other three belong to the contact.`};
  const T3=[c,nc,no].sort();
  if(i===1)return {B:RX(m,true),kind:"opts",ask:`Another relay. Its coil is on tabs ${[A,B].sort().join(" and ")}, and the switch gives it 24 V. The other three belong to a contact that changes over. Which one is the <b>common</b>?`,q:"The common is",opts:T3.map(n=>[n,"Tab "+n]),hint:"The common is joined to one tab at rest, and to another one when the relay is in. Measure both times.",
   right:(v,W)=>v!==c?"Measure once more, at rest and pulled in. The common is part of the closed pair both times.":!!(pair(W,c,nc,false,r=>r.x<1)&&pair(W,c,no,true,r=>r.x<1))||"That may be right. First find the pair that is joined at rest, and the one that is joined when the relay is in.",way:()=>[`o re.${c} re.${nc}`,"knob:sw",`o re.${c} re.${no}`,`css:[data-w="opt"][data-v="${c}"]`],why:`At rest ${c} is joined to ${nc}, pulled in to ${no}. Only ${c} is there both times.`};
  return {B:RX(m,true),kind:"multi",ask:`The last one. Its coil is on ${[A,B].sort().join(" and ")}. You need a light that comes on <b>only while the relay is in</b>. Between which two tabs do you put its wires?`,q:"Tick the two tabs",opts:T3.map(n=>[n,"Tab "+n]),hint:"You're looking for the normally open pair: OL at rest, 0 when the relay is in.",
   right:(s,W)=>s.size!==2?"Two tabs, please.":!(s.has(c)&&s.has(no))?s.has(c)?"That pair is closed at rest. The light would be on until the relay pulls in.":"Those two are never joined to each other.":!!(pair(W,c,no,false,r=>r.x===Infinity)&&pair(W,c,no,true,r=>r.x<1))||"That may be right. Measure this pair at rest and pulled in.",way:()=>[`o re.${c} re.${no}`,"knob:sw",`o re.${c} re.${no}`,`css:[data-v="${c}"]`,`css:[data-v="${no}"]`,'css:[data-w="check"]'],why:`${c} and ${no}: open at rest, closed when it pulls in. That's the normally open contact.`}},
 end:"Coil by its ohms, contacts by what changes. That works with every relay."});

/* running units: which pole is burnt? */
const SAYS=["Yearly service. The unit runs.","The case of this contactor has turned brown. The unit runs.","The faces of these contacts are black. The unit runs.","The compressor is louder than last year. The unit runs."];
const poles=WL.rounds({n:4,name:"Unit",h:400,on:mark,q:"",
 make(i,used){if(!i){used.push(...mix(["b","n",WX.pick(["l","r"]),WX.pick(["l","r","n"])]),mix(SAYS))}const k=used[i],r=()=>WX.rnd(.09,.2),ok=()=>WX.rnd(.002,.005),L=k==="l"||k==="b",R=k==="r"||k==="b",cc={r1:L?r():ok(),r2:R?r():ok()};if(k==="b"){cc.r1=WX.rnd(.08,.11);cc.r2=cc.r1*WX.rnd(.85,1.15)}/* more than .25 Ω in all, and the compressor doesn't get off the ground */
  /* the board draws pits on both poles as soon as they have any ohms at all, so the picture gives nothing away */
  const B=unit(cc),V=(W,a)=>seen(W,"v","cc.L"+a,"cc.T"+a,true);
  return {B,kind:"opts",ask:used[4][i]+" Which contacts of this contactor are burnt?",q:"What do you say?",opts:[["l","The left pole"],["r","The right pole"],["b","Both poles"],["n","None, they are good"]],hint:"L1 to T1, then L2 to T2, while the unit runs.",
   right(v,W){const a=V(W,1),b=V(W,2);if(!a||!b)return "Measure both poles first, from L to T, while the unit runs.";return v===k||`Left ${a.x.toFixed(1)} V, right ${b.x.toFixed(1)} V. What does that tell you?`},way:()=>["v cc.L1 cc.T1","v cc.L2 cc.T2",`css:[data-w="opt"][data-v="${k}"]`],
   why:W=>{const a=V(W,1),b=V(W,2);return `Left ${a?a.x.toFixed(1):"0.0"} V, right ${b?b.x.toFixed(1):"0.0"} V. ${k==="n"?"Next to nothing gets lost, so it stays in, whatever it looks like.":k==="b"?"Both lose volts, so comparing the two doesn't help here. A good closed contact is close to 0 V.":"One pole is much worse than the other. A new contactor."}`}}},
 end:"The volts across a closed contact tell you more than its looks."});

/* something to wire: one relay, two speeds */
const wired=(B,k,t)=>{const id=B.key(k).id;return B.wires.filter(w=>w.a.p===id&&w.a.t===t||w.b.p===id&&w.b.t===t).reduce((s,w)=>s+B.amps(w),0)};
const speed=B=>{const s=B.key("bl").st;return Math.abs(s.w)>.4},runIt=(B,g,hot)=>{WX.jOn(B);B.key("sw").st.in=g;B.key("fc").st.in=hot;B.changed();B.run(25)};
const SPEEDS=WX.jobMade({ask:"The blower of an old furnace. When the <b>furnace is hot</b>, its fan control closes, and the blower has to run on <b>low</b>, the red lead. When the thermostat calls for the <b>fan</b>, the blower has to run on <b>high</b>, the black lead. Never both at once: two speeds together burn the motor. One changeover contact of the relay takes care of that.",
 parts:`pa panel1 10 60 Breaker
x xfmr1 190 20 Transformer
sw toggle 360 40 Fan call
re relay 500 40 Fan relay
fc toggle 330 260 Fan control
bl blower 500 270 Blower`,st:{bl:{v:120},sw:{in:false},fc:{in:false}},env:{hold:70},
 given:`pa.H x.H bk
pa.N x.N wh`,sol:["x.R sw.1 rd","sw.2 re.A gn","re.B x.C bl","pa.H re.1 bk","re.3 bl.BK bk","re.2 fc.1 rd","fc.2 bl.RD rd","pa.N bl.WH wh"],
 tests:[["Nothing calls",B=>{runIt(B,false,false);const t=WX.jBad(B);return t?[false,t]:speed(B)?[false,"The blower runs, and nobody asked for it."]:[true,"The blower stands still."]}],
  ["The furnace is hot",B=>{runIt(B,false,true);const t=WX.jBad(B),h=wired(B,"bl","BK"),l=wired(B,"bl","RD");return t?[false,t]:!speed(B)?[false,"The blower stands still. The furnace gets too hot."]:h>.1&&h>l?[false,"The blower runs on the black lead. That's high."]:[true,"The blower runs on low, over the contact that is closed at rest."]}],
  ["The thermostat calls for the fan",B=>{runIt(B,true,false);const t=WX.jBad(B),h=wired(B,"bl","BK");return t?[false,t]:!B.key("re").st.in?[false,`The relay stays out. Its coil gets ${WX.jV(B,"re","A","B")}.`]:!speed(B)?[false,"The relay pulls in, but the blower stands still."]:h<.1?[false,"The blower runs, but not on the black lead."]:[true,"The relay pulls in, and the blower runs on high."]}],
  ["Both at once",B=>{runIt(B,true,true);const t=WX.jBad(B),h=wired(B,"bl","BK"),l=wired(B,"bl","RD");return t?[false,t]:h>.05&&l>.05?[false,"Both leads carry current. That burns the motor."]:!speed(B)||h<.1?[false,"The blower should run on high now."]:[true,"Only high. Contact 2 is open as long as 3 is closed, so low can't get any power."]}]],
 hints:["The coil first: R of the transformer, the fan call, A of the relay, B back to C.","The arm of the relay is 1. It gets L1 from the breaker. At rest it's on 2, pulled in on 3.","3 goes straight to the black lead. 2 goes through the fan control to the red one. The white lead goes to N."],
 done:"The arm can only be in one place. So the two speeds can never have power together, however the switches stand. That is called an interlock, and it's done with the wiring alone."});

window.LESSON={id:"wire-contactor",sec:"Wiring board",secHref:"/wiring/",title:"Contactors and relays",lead:"What moves inside, what NO and NC mean, how to find a bad coil and burnt contacts, and how to pick the new one.",
 steps:[magnet,two,rest,fits,which,worn,stuck],see,
 tryIntro:"Pick contactors that fit, sort out relays, find burnt contacts, wire one, and take a call.",
 tasks:[{t:"Which one fits?",intro:"Four units with a burnt contactor. Read the plate, then take the right one from the shelf.",mount:fitGame},
  {t:"The print is gone",intro:"Three relays with five tabs each and nothing to read on them. The ohmmeter tells you what is what.",mount:printGone},
  {t:"Burnt or not?",intro:"Four units that run. An answer only counts with the readings that prove it.",mount:poles},
  {t:"Two speeds, never both",intro:"One relay decides which speed of a blower gets power. Wire it.",mount:WL.job({J:SPEEDS,h:460,small:"pa 10 20,x 220 20,sw 20 240,re 230 240,fc 20 420,bl 200 430"})},
  {t:"Service call",intro:"Every time another one. Measure until you know, then name the cause.",mount:WL.call({from:["condA jam","condA coilO","condA coilSh","condB pole","condE weld","condE cabRY"]})}],
 job:`<h3>What the meter tells you</h3><div class="wbTs"><table class="wbTb"><tbody>
<tr><th>C1 to C2, with a call</th><td>20 to 30 V: the call gets there. 0 V: look at fuse, switches and wires.</td></tr>
<tr><th>Coil in ohms, power off, one wire off</th><td>About 10 to 20 Ω for a 24 V coil. OL: broken. Close to 0 Ω: shorted, and it blows the fuse.</td></tr>
<tr><th>L1 to T1, L2 to T2, while it runs</th><td>Close to 0 V, and both about the same. Volts there are lost in burnt contacts.</td></tr>
<tr><th>T1 to T2, without a call</th><td>0 V. 240 V: the contacts are welded.</td></tr>
<tr><th>T2 to ground, without a call</th><td>0 V with two poles. 120 V: one pole and a bar, or one welded contact.</td></tr></tbody></table></div>
<h3>Changing a contactor</h3><ol><li>Take a picture of the wires before you pull the first one.</li><li>Read the old one: coil volts, poles, FLA, LRA.</li><li>Pull the disconnect. Prove it dead, from leg to leg and from each leg to ground.</li><li>Move the wires over one by one. If the old one had one pole, find out what hangs on the bar.</li><li>Tighten the lugs. A loose one gets as hot as a burnt contact.</li><li>Run it: volts at the coil, volts lost in each pole, amps.</li><li>Ask why it died: short cycling, weak 24 V, ants, or one that was too small from the start.</li></ol>
<h3>Mistakes that happen</h3><ul><li><b>Pushing it in with a screwdriver.</b> That skips the pressure switches and everything else that protects the unit. In 2021 an electrician in Canada tried a fan like that. The starter went in crooked, sparked and melted.</li><li><b>Filing the contacts.</b> It takes off the silver. Rough or dark spots do no harm by themselves.</li><li><b>A new contactor for a coil that gets no voltage.</b> Measure at the coil first.</li><li><b>Trusting T1 and T2 because the unit is off.</b> One pole may be a bar.</li></ul>`,
 sources:[["The Engineering Mindset: how relays work","https://theengineeringmindset.com/how-relays-work/"],
  ["Bluefin contactor CN2P2430: pulls in at 18 V, drops out at 6 to 15 V, 20 VA and 4.5 VA, coil 11 Ω","https://s3.amazonaws.com/s3.supplyhouse.com/product_files/Bluefin_CN2P2430_Specification-Sheet_rev2026.pdf"],
  ["Resideo definite purpose contactors: FLA, LRA and resistive amps by size, one pole with a shunt","https://res.cloudinary.com/dzhpkjoqj/Resideo/69-0881.pdf"],
  ["White-Rodgers 90-340 fan relay: contacts, coil 17.5 Ω","https://climate.emerson.com/documents/90-340-thru-90-342-relays-catalog-en-1594880.pdf"],
  ["HVAC School: understanding the 90-340 relay","https://hvacrschool.com/understanding-relays-90-340/"],
  ["Sprecher + Schuh: causes of contactor noise, 85 to 110% of the coil's voltage","https://www.sprecherschuh.com/TechTips/contactors/causes-of-unexpected-contactor-noise.html"],
  ["Schneider Electric: noise and chattering, broken shading coil","https://www.se.com/ca/en/faqs/FA93442/"],["Wikipedia: shading coil","https://en.wikipedia.org/wiki/Shading_coil"],
  ["Schneider Electric, Model 6 user guide: don't file the silver tips","https://productinfo.se.com/mcc_literature/80459-641-01-model-6-mcc-user-guide/English/80459-641-01%20(bookmap)_0000695773.xml/$/Section11-Troubleshooting-E16FD391"],
  ["EC&M: contact quality on running motor starters, compare the poles","https://www.ecmweb.com/content/testing-contact-quality-live-motor-starters"],
  ["HVAC School: the voltmeter as a voltage drop detector","https://www.hvacrschool.com/using-your-volt-meter-as-a-voltage-drop-detector"],
  ["HVAC School: crankcase heaters and single pole contactors","https://hvacrschool.com/crankcase-heaters-and-single-pole-contactors/"],
  ["AC Service Tech: the five usual contactor problems","https://acservicetech.com/post/top-5-hvac-contactor-troubleshooting-problems"],
  ["Carrier 38TXA: RLA, LRA and fan amps by size, 187 to 253 V","https://www.manualslib.com/manual/752282/Carrier-38txa.html?page=7"],
  ["Technical Safety BC: a starter pushed in with a screwdriver catches fire","https://www.technicalsafetybc.ca/regulatory-resources/incident-investigations/motor-controllers-components-catch-fire-and-melt-during-testing-fan"]]};
})();
