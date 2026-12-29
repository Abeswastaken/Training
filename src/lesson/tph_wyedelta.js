/* ============ Lesson: Wye-delta starting ============ */
(()=>{
const T=TL.t,A=v=>(v<20?v.toFixed(1):Math.round(v).toLocaleString("en-US"))+" A",r1=v=>Math.round(v*10)/10,V=v=>Math.round(v)+" V",LC=["bk","rd","bl"];

/* ---------- 1: the open connection box, 404 x 330 ----------
 On the block the ends of the windings stand where makers put them: T6 T4 T5 above T1 T2 T3. Links across the top row make the wye, upright ones the delta.
 k how they lie ("y" | "d"), miss one that somebody forgot (0 to 2), on the legs are live, c the colors of the three legs */
const LEG={208:[["#30373c","#93a0a8"],["#c9302c","#ff9a90"],["#2f6fd6","#a4c9ff"]],480:[["#7d4a22","#d0a274"],["#e2761b","#ffc894"],["#e3bd16","#fff2a6"]]},SX=[140,210,280],SY=[112,194],
 UP=["T6","T4","T5"],DN=["T1","T2","T3"];
const strap=(x1,y1,x2,y2,z=0)=>{const w=9.5,x=Math.min(x1,x2)-w,y=Math.min(y1,y2)-w,a=Math.abs(x2-x1)+2*w,b=Math.abs(y2-y1)+2*w;return `<rect x="${x+3}" y="${y+5}" width="${a}" height="${b}" rx="${w}" fill="#000" opacity=".42"/><rect x="${x}" y="${y-z}" width="${a}" height="${b}" rx="${w}" fill="url(#r_brassF)" stroke="#4c3407" stroke-width="1.1"/><rect x="${x+2.4}" y="${y+2-z}" width="${a-4.8}" height="${b-4.4}" rx="${w-2.4}" fill="none" stroke="#fff6cf" stroke-opacity=".75" stroke-width="1.3"/>`},
 nut=(x,y)=>`<circle cx="${x+1.5}" cy="${y+3}" r="13" fill="#000" opacity=".38"/><circle cx="${x}" cy="${y}" r="12.4" fill="url(#r_chromeV)" stroke="#23282b" stroke-width=".9"/><path d="M${x-9.6} ${y}L${x-4.8} ${y-8.3}H${x+4.8}L${x+9.6} ${y}L${x+4.8} ${y+8.3}H${x-4.8}Z" fill="url(#zBrass)" stroke="#4c3407" stroke-width="1"/><path d="M${x-4.8} ${y-7.3}H${x+4.8}" stroke="#fff6cf" stroke-opacity=".8" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="4.7" fill="url(#r_brassV)" stroke="#4c3407" stroke-width=".9"/><path d="M${x-3} ${y-1.6}h6M${x-3} ${y+1.4}h6" stroke="#4c3407" stroke-width=".8"/>`;
const cord=(d,c,l,z=9)=>`<path d="${d}" fill="none" stroke="#05080a" stroke-width="${z+2.4}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${z}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${l}" stroke-width="1.9" opacity=".85" transform="translate(-.6 -2)"/>`;
const tbox=o=>{const c=o.c,fin=Array.from({length:22},(_,i)=>`<rect x="30" y="${8+i*14.4}" width="372" height="8.6" rx="3" fill="url(#zMotor)" stroke="#0b1a2a" stroke-width=".8"/>`).join("");
 let g=`<defs><linearGradient id="tlBake" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#9a4a35"/><stop offset=".12" stop-color="#7a3021"/><stop offset=".85" stop-color="#5a2014"/><stop offset="1" stop-color="#3b130b"/></linearGradient><linearGradient id="tlWell" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0a1420"/><stop offset=".3" stop-color="#1b3148"/><stop offset="1" stop-color="#27435f"/></linearGradient></defs>
 <rect x="30" y="4" width="372" height="322" rx="8" fill="#0f2033"/>${fin}`;
 /* the conduit with the three legs */
 g+=`<ellipse cx="30" cy="294" rx="36" ry="5" fill="#000" opacity=".25"/>`+rCylH(-2,34,268,17,"galv")+[4,12,20,28].map(x=>`<path d="M${x} 251.400V284.600" stroke="#4b5150" stroke-width="1.6" opacity=".7"/>`).join("");
 /* the cast box, its lid is off */
 g+=`<rect x="40" y="22" width="352" height="296" rx="15" fill="#000" opacity=".4"/><rect x="34" y="16" width="352" height="296" rx="14" fill="url(#zMotor)" stroke="#0b1a2a" stroke-width="1.4"/><path d="M48 18.6H372" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><rect x="61" y="43" width="298" height="242" rx="8" fill="url(#tlWell)" stroke="#07111b" stroke-width="2.400"/><path d="M62 284V52Q62 44 70 44H350" fill="none" stroke="#000" stroke-opacity=".55" stroke-width="5"/>`+[[48,30],[372,30],[48,298],[372,298]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6" fill="#0a131d" stroke="#8fb4d1" stroke-opacity=".7" stroke-width="1.3"/><circle cx="${x}" cy="${y}" r="3.4" fill="#000"/>`).join("");
 g+=`<rect x="56" y="246" width="13" height="44" rx="2.5" fill="url(#r_chromeV)" stroke="#23282b" stroke-width="1"/>${[252,260,268,276,284].map(y=>`<path d="M57 ${y}h11" stroke="#23282b" stroke-opacity=".55" stroke-width="1.2"/>`).join("")}`;
 /* the block with its ribs */
 g+=`<rect x="94" y="66" width="240" height="178" rx="7" fill="#000" opacity=".45"/><rect x="90" y="60" width="240" height="178" rx="7" fill="url(#tlBake)" stroke="#260a05" stroke-width="1.3"/><path d="M96 62.600H324" stroke="#e9a58f" stroke-opacity=".7" stroke-width="1.6"/>`+[175,245].map(x=>`<rect x="${x-3}" y="61" width="7" height="176" fill="#8a3d2b" stroke="#260a05" stroke-width=".9"/><path d="M${x-2.4} 62V236" stroke="#f0b7a4" stroke-opacity=".5" stroke-width="1.4"/>`).join("")+rBolt(100.500,149,4)+rBolt(319.500,149,4);
 /* the green wire, and the legs up to T1, T2 and T3 */
 g+=cord("M66 283C160 292 250 270 336 262","#2f8f3e","#a6e3ae",7.5)+`<circle cx="340" cy="261" r="9.500" fill="url(#zGreen)" stroke="#0c3a16" stroke-width="1.2"/><path d="M335.500 264.600L344.500 257.400" stroke="#0c3a16" stroke-width="2.200"/>`;
 [2,1,0].forEach(i=>{const x=SX[i],y=277-i*9,d=`M66 ${y}C${x-26} ${y+1} ${x} ${y-6} ${x} ${SY[1]+36}`;if(o.on)g+=`<path d="${d}V${SY[1]}" fill="none" stroke="var(--lsOn)" stroke-width="19" opacity=".5" stroke-linecap="round"/>`;g+=cord(d,c[i][0],c[i][1],10)+`<rect x="${x-6.5}" y="${SY[1]+8}" width="13" height="30" rx="4" fill="url(#r_cuV)" stroke="#4e200c" stroke-width=".9"/><path d="M${x-6} ${SY[1]+22}h12M${x-6} ${SY[1]+28}h12" stroke="#4e200c" stroke-opacity=".6" stroke-width="1.4"/><circle cx="${x}" cy="${SY[1]}" r="14.500" fill="url(#r_cuV)" stroke="#4e200c" stroke-width="1"/>`});
 /* which leg a stud is on */
 const at=o.k==="d"?UP.map((_,i)=>o.miss===i?-1:i):[-1,-1,-1];
 if(o.on)[0,1,2].forEach(i=>{[[SX[i],SY[1],i],[SX[i],SY[0],at[i]]].forEach(([x,y,l])=>{if(l>=0)g+=`<circle cx="${x}" cy="${y}" r="19" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="6.500"/><circle cx="${x}" cy="${y}" r="19" fill="none" stroke="${c[l][0]}" stroke-width="4"/>`})});
 /* the links. Across, two of them are enough, and the third lies on top of one */
 const L=o.k==="d"?[0,1,2].filter(i=>i!==o.miss).map(i=>strap(SX[i],SY[0],SX[i],SY[1])):[...(o.miss===0?[]:[strap(SX[0],SY[0],SX[1],SY[0])]),...(o.miss===1?[]:[strap(SX[1],SY[0],SX[2],SY[0])]),...(o.miss==null?[strap(SX[1],SY[0],SX[2],SY[0],3.5)]:[])];
 g+=L.join("")+[0,1,2].map(i=>nut(SX[i],SY[0])+nut(SX[i],SY[1])+T(SX[i],SY[0]-23,UP[i],16,"#fbe9d6")+T(SX[i]+20,SY[1]+30,DN[i],15.5,"#fbe9d6")).join("");
 return g};
/* one winding on its piece of iron, 86 wide */
const COIL=`<rect x="-43" y="-8" width="86" height="16" rx="2.5" fill="#7f8a91" stroke="#23282b" stroke-width="1"/><path d="M-42 -4.500H42M-42 0H42M-42 4.500H42" stroke="#23282b" stroke-opacity=".4" stroke-width="1"/>${Array.from({length:9},(_,j)=>{const X=-35+j*8.3;return `<path d="M${r1(X)} 13Q${r1(X+5)} 0 ${r1(X+3.4)} -13" fill="none" stroke="#4e200c" stroke-width="7.600" stroke-linecap="round"/><path d="M${r1(X)} 13Q${r1(X+5)} 0 ${r1(X+3.4)} -13" fill="none" stroke="#c9743a" stroke-width="5.600" stroke-linecap="round"/><path d="M${r1(X-1)} 9Q${r1(X+3.6)} 0 ${r1(X+2.4)} -9" fill="none" stroke="#ffd0a0" stroke-width="1.500" stroke-linecap="round"/>`}).join("")}`,
 stud=(x,y)=>`<circle cx="${r1(x)}" cy="${r1(y)}" r="6.5" fill="url(#zBrass)" stroke="#4c3407" stroke-width="1"/>`;
/* the three windings, R from the middle to a corner. m: 0 each one ends in the middle, 1 each one ends at the start of the next. v the volts of each, lone the one whose end is tied to nothing, ask the one that is asked for */
const wind=o=>{const {cx,cy,R,m}=o,P=[-90,30,150].map(a=>[cx+R*Math.cos(a*Math.PI/180),cy+R*Math.sin(a*Math.PI/180)]),c=o.c,g=[];
 P.forEach(([x,y],i)=>{const a=[-90,30,150][i]*Math.PI/180,X=r1(x+30*Math.cos(a)),Y=r1(y+30*Math.sin(a));g.push(`${o.on?`<path d="M${r1(x)} ${r1(y)}L${X} ${Y}" stroke="var(--lsOn)" stroke-width="15" opacity=".6" stroke-linecap="round"/>`:""}<path d="M${r1(x)} ${r1(y)}L${X} ${Y}" stroke="var(--paper)" stroke-width="9" stroke-linecap="round"/><path d="M${r1(x)} ${r1(y)}L${X} ${Y}" stroke="${c[i][0]}" stroke-width="6" stroke-linecap="round"/>${T(X+[0,17,-17][i],Y+[-9,9,9][i],"L"+(i+1),17)}`)});
 P.forEach(([x,y],i)=>{const q=P[(i+1)%3],f=o.lone===i?.8:1,ex=x+(cx+(q[0]-cx)*m-x)*f,ey=y+(cy+(q[1]-cy)*m-y)*f,d=Math.hypot(ex-x,ey-y),ux=(ex-x)/d,uy=(ey-y)/d,nx=uy,ny=-ux,mx=(x+ex)/2,my=(y+ey)/2,an=r1(Math.atan2(uy,ux)*180/Math.PI),v=o.v[i],h=Math.min(1,v/o.rate),lx=mx+nx*(33+Math.abs(nx)*-3),ly=my+ny*33+7,an2=nx>.3?"start":nx<-.3?"end":"middle";
  g.push(`<g transform="translate(${r1(mx)} ${r1(my)}) rotate(${an})">${v>2?`<ellipse rx="58" ry="30" fill="url(#tlGlow)" opacity="${r1(h*h*.95)}"/>`:""}<path d="M${r1(-d/2)} 0H${r1(d/2)}" stroke="#4e200c" stroke-width="6"/><path d="M${r1(-d/2)} 0H${r1(d/2)}" stroke="#d98a50" stroke-width="3.4"/>${f<1?`<g transform="scale(${f})">${COIL}</g>`:COIL}</g>${o.lone===i?`<circle cx="${r1(ex)}" cy="${r1(ey)}" r="5" fill="var(--paper)" stroke="#4e200c" stroke-width="2.200"/>`:""}${T(r1(x+ux*11+nx*15),r1(y+uy*11+ny*15+5),DN[i],14.5,"var(--muted)")}${T(r1(ex-ux*11+nx*15),r1(ey-uy*11+ny*15+5),["T4","T5","T6"][i],14.5,"var(--muted)")}${T(r1(lx),r1(ly),o.lone===i?"open":V(v),21,v>o.rate*1.1?"var(--bad-t)":"",an2)}`)});
 P.forEach(([x,y])=>g.push(stud(x,y)));if(m<.02)g.push(stud(cx,cy));
 const y=cy+R/2+66,[a,b]=[P[2][0],P[1][0]].map(r1);g.push(`<path d="M${a} ${y-16}V${y+4}M${b} ${y-16}V${y+4}M${a+2} ${y-6}H${b-2}M${a+10} ${y-10}L${a+2} ${y-6}L${a+10} ${y-2}M${b-10} ${y-10}L${b-2} ${y-6}L${b-10} ${y-2}" fill="none" stroke="var(--muted)" stroke-width="1.5"/>${T(cx,y+13,o.on?`${o.line} V from leg to leg`:"switched off",15,"var(--muted)")}`);
 return `<defs><radialGradient id="tlGlow"><stop offset="0" stop-color="#ffc24a" stop-opacity=".95"/><stop offset=".6" stop-color="#ff8a1e" stop-opacity=".45"/><stop offset="1" stop-color="#ff7a10" stop-opacity="0"/></radialGradient></defs>`+g.join("")};
const each1=S=>S.on?S.k==="y"?S.v/Math.sqrt(3):S.v:0;
const ends=WL.scene({t:"Six ends, three links",label:"The open connection box of a motor with six leads, and its three windings",keep:[2,3],
 body:"<p>A 3-phase motor has three windings, and so six ends. In many motors some of them are joined inside. A motor for wye-delta starting brings all six out into its connection box: <b>T1</b> to <b>T6</b>.</p><p>Three brass <b>links</b> decide how the windings are joined:</p><ul><li><b>Across</b>, they tie T4, T5 and T6 together. The windings make a star: that's <b>wye</b>.</li><li><b>Upright</b>, they join the end of each winding to the start of the next one. The windings make a triangle: that's <b>delta</b>.</li></ul>",
 mathT:"Where the 58 % come from, and other names for the ends",math:"<p>In wye two windings lie one behind the other between two legs. But the volts of the two don't peak at the same moment, so each of them gets more than half. It's the volts of the legs divided by 1.732, the square root of 3:</p><p>208 V ÷ 1.732 = <b>120 V</b>, and 1 ÷ 1.732 = 0.577, so about <b>58 %</b>.</p><p>On many motors the ends are called <b>U V W</b>: U1, V1, W1 are T1, T2, T3, and U2, V2, W2 are T4, T5, T6.</p>",
 S:()=>({k:"y",m:0,on:false,v:208,did:{},warn:""}),box:w=>w?[760,346]:[452,566],
 draw(S,W,w){const c=LEG[S.v],v=each1(S),b=WL.hot("links",S.k==="y"?"The links lie across. Turn them upright":"The links stand upright. Lay them across",tbox({k:S.k,on:S.on,c}),[92,62,236,174]),d=o=>wind({...o,m:S.m*S.m*(3-2*S.m),v:[v,v,v],line:S.v,rate:S.v,on:S.on,c});
  return w?`<g transform="translate(2 8)">${b}</g>`+d({cx:586,cy:176,R:120}):`<g transform="translate(56 0) scale(.82)">${b}</g>`+d({cx:228,cy:428,R:96})},
 tap(p,S,W){W.o.press(S.k==="y"?"d":"y",W)},
 btns:W=>[["-","Links"],["y","across",W.S.k==="y"],["d","upright",W.S.k==="d"],["-","Motor and supply"],["v208","208 V",W.S.v===208],["v480","480 V",W.S.v===480],["sw",W.S.on?"Switch it off":"Switch it on",W.S.on||"go"]],
 press(k,W){const S=W.S;S.warn="";if(k==="sw"){S.on=!S.on;if(S.on)S.did[S.k+S.v]=true}else if(k[0]==="v"){if(+k.slice(1)!==S.v){S.v=+k.slice(1);S.on=false}}else if(k!==S.k){if(S.on)S.warn="These studs are live. Switch it off before you touch the links.";else S.k=k}W.draw()},
 frame(S,W,dt){const to=S.k==="d"?1:0;if(S.m===to)return;S.m=to?Math.min(1,S.m+dt/.6):Math.max(0,S.m-dt/.6);W.draw()},
 note:S=>S.warn?`<b>${S.warn}</b>`:!S.on?`The power is off. The links ${S.k==="y"?"lie across: <b>wye</b>":"stand upright: <b>delta</b>"}. ${S.k==="y"?"Press on them to turn them upright.":"Press on them to lay them across."}`:S.k==="y"?`<b>Wye.</b> Each winding lies between a leg and the point in the middle and gets <b>${V(each1(S))}</b>, 58 % of the ${S.v} V.`:`<b>Delta.</b> Each winding lies between two legs and gets the full <b>${V(each1(S))}</b>.`,
 todo:[["The links lie across. Press <b>Switch it on</b> and read how many volts each winding gets.",W=>!!W.S.did.y208,["btn:sw"]],
  ["120 V in place of 208.||Switch it off again, put the links <b>upright</b>, and switch it on.",W=>!!W.S.did.d208,["btn:sw","btn:d","wait .8","btn:sw"]],
  ["Now each winding gets all 208 V.||How many does it get with the links across on <b>480 V</b>?",W=>!!W.S.did.y480,["btn:v480","btn:y","wait .8","btn:sw"]]],
 end:"480 ÷ 1.732 = 277 V, again 58 %. That's the whole idea: start the motor with its windings in wye, where they only get 58 % of their volts, and join them in delta once it's up to speed."});

/* ---------- the small board of the next step: a motor with six leads on a plain contactor. k how its links lie ---------- */
const legA=B=>Math.max(...[1,2,3].map(n=>B.iOf(B.key("pa"),"b"+n))),turn=B=>Math.abs(B.key("mo").st.w||0),inn=(B,k)=>!!B.key(k).st.in;
const plain=k=>{const B=WL.board(`pa panel3 0 20 Panel
cc cont3 290 20 Contactor M
ol ol3 290 240 Overload relay
mo m6 570 250 Fan motor
st sta2 620 20 Station`,`pa.L1 cc.L1 bk
pa.L2 cc.L2 rd
pa.L3 cc.L3 bl
cc.T1 ol.L1 bk
cc.T2 ol.L2 rd
cc.T3 ol.L3 bl
ol.T1 mo.T1 bk
ol.T2 mo.T2 rd
ol.T3 mo.T3 bl
${k==="y"?"mo.T4 mo.T5 br\nmo.T5 mo.T6 br":"mo.T1 mo.T6 br\nmo.T2 mo.T4 br\nmo.T3 mo.T5 br"}
pa.L1 st.1 or
st.2 st.3 or
st.4 cc.A1 or
st.3 cc.13 or
cc.14 cc.A1 or
cc.A2 ol.95 wh
ol.96 pa.N wh`,{pa:{v:208,amps:125},cc:{v:120},ol:{dial:32},mo:{hp:20,v:200,dr:"fan"}},"pa 0 10,cc 270 10,ol 270 205,st 30 205,mo 100 425",{cfm:12000},.2);
 return TL.log(B,{on:B=>inn(B,"cc"),q:{a:legA,v:B=>B.v(B.key("pa"),"L1","L2")},T:8,jump:30,step:4})};
const RUN={d:"Links upright: delta",y:"Links across: wye"},ran=(W,k)=>(W.res||{})[k]||(k==="d"?[404,188,1.8]:[150,201,6]);
const amps=WL.step({t:"A third of the amps",h:380,low:.42,meter:false,near:true,make:()=>plain("d"),start(W){W.k="d"},
 body:"<p>A fan with a 20 hp motor, on a contactor that simply switches it on. Its nameplate says <b>55.2 A</b>.</p><p>A motor that gets the full volts while it still stands takes six to nine times its amps. On a large one the whole building notices: the volts drop, lights dim, other contactors chatter. That's why many power companies set a limit for the starting amps: a motor that takes more needs a starter that keeps them down.</p><p>On this motor the links are the short brown wires between its leads. Start it both ways.</p>",
 mathT:"Why a third and not 58 %",math:"<p>Two things come together:</p><ul><li>In wye each winding gets 58 % of its volts, so it takes 58 % of its amps.</li><li>In delta two windings hang on every leg, and the leg carries 1.732 times the amps of a winding. In wye there's only one, and the leg carries the same as the winding: once more 58 %.</li></ul><p>0.58 × 0.58 = 0.33: a third of the amps in the leg.</p>",
 btns:W=>[["-","Links"],["d","upright (delta)",W.k==="d"],["y","across (wye)",W.k==="y"]],up:()=>true,
 press(k,W){if(k===W.k&&!inn(W.M.B,"cc"))return;W.k=k;W.set(TL.carry(W.M.B,plain(k)),{keep:true})},
 each(W){const B=W.M.B,R=B.log.run,r=W.res||(W.res={});if(R&&inn(B,"cc")&&!r[W.k]&&turn(B)>.95){const t=B.simT-R.t0;if(t>1&&legA(B)<60)r[W.k]=[Math.max(...R.p.map(p=>p[1])),Math.min(...R.p.map(p=>p[2])),R.p.find(p=>p[1]<Math.max(...R.p.map(q=>q[1]))/2)[0]]}},
 under:W=>{const r=W.res||{},b=s=>`<b>${s}</b>`;return TL.pair(W,{title:"AMPS IN L1",T:8,unit:"s",Y:420,yt:[0,200,400],lines:[["a","var(--lsC)",""]],vf:A,old:true,h:TL.where(108,140),left:36},{title:"VOLTS AT THE PANEL",T:8,unit:"s",Y:212,lo:180,yt:[180,190,200,210],lines:[["v","var(--lsB)",""]],vf:V,old:true,h:TL.where(108,140),left:36})+TL.tab(["","Most amps","Panel dips to","Up to speed"],["d","y"].map(k=>[RUN[k],...(r[k]?[b(A(r[k][0])),b(V(r[k][1])),b(r[k][2].toFixed(1)+" s")]:["","",""])]),W.k==="y"?1:0)},
 todo:[["The links stand upright. Press <b>START</b>.",W=>!!(W.res||{}).d,["knob:st.0","wait 3"]],
  [W=>`${A(ran(W,"d")[0])}, seven times the nameplate, and the panel dips to ${V(ran(W,"d")[1])}.||Lay the links <b>across</b> and press START again.`,W=>!!W.res.y,["btn:y","knob:st.0","wait 7.4"]]],
 end:W=>`${A(W.res.y[0])} in place of ${A(W.res.d[0])}: about a third, and the panel hardly dips. But the fan took ${W.res.y[2].toFixed(0)} seconds to get up to speed and not ${W.res.d[2].toFixed(0)}. Why? That's the next step.`});

/* ---------- 3: and a third of the torque ----------
 what the motor of these steps pulls with at the speed w (0 to 1) and with V volts at each winding, in parts of its full load torque. From the model of the page */
const {cx,MOT3}=WX,TM=WX.motM(20,200,"d","fan"),pull=(w,v)=>{const [[f],[,g]]=[MOT3.g(TM,w)[0],MOT3.g(TM,w)[0]];return 3*(cx.abs(f)*v)**2*g/TM.T},NS=TM.W/TM.T,
 LOAD={fan:["a fan",w=>.02+.8*(w/NS)**2,5,"the fan needs"],full:["a compressor against full pressure",()=>.9,1.6,"the compressor needs"],low:["a compressor, unloaded",()=>.2,1.6,"the compressor needs"]},KV={y:200/Math.sqrt(3),d:200};
/* a semi-hermetic compressor, 210 x 140 */
const comp=o=>`${rSh(104,133,96,7)}<path d="M30 118L24 132H74L68 118ZM132 118L126 132H184L178 118Z" fill="url(#r_ironV)" stroke="#14181a" stroke-width=".9"/>
 <path d="M34 62V16Q34 8 42 8H52" fill="none" stroke="#5e2c10" stroke-width="13"/><path d="M34 62V16Q34 8 42 8H52" fill="none" stroke="#c9743a" stroke-width="10.500"/><path d="M31.500 62V17Q32 6 41 5H52" fill="none" stroke="#ffd0a0" stroke-width="2"/>
 <path d="M188 44H196Q203 44 203 36V4" fill="none" stroke="#5e2c10" stroke-width="10"/><path d="M188 44H196Q203 44 203 36V4" fill="none" stroke="#c9743a" stroke-width="7.600"/><path d="M188 42H195Q201 42 201 35V4" fill="none" stroke="#ffd0a0" stroke-width="1.600"/>
 ${rCylH(16,116,88,33,"paint")}<rect x="8" y="58" width="14" height="60" rx="6" fill="url(#r_paintH)" stroke="#0e2a20" stroke-width="1"/>${[64,76,88,100,112].map(y=>rBolt(13,y,2.4)).join("")}<rect x="24" y="50" width="22" height="13" rx="3" fill="url(#zBrass)" stroke="#4c3407" stroke-width="1"/>
 ${rBox(56,40,42,24,8,"cab",{r:3,grain:true})}${T(77,56,"MOTOR",11,"#1d2327")}
 ${rBox(104,56,88,66,10,"paint",{r:8,grain:true})}<path d="M112 64H184" stroke="#fff" stroke-opacity=".25" stroke-width="2"/>
 ${[108,151].map(x=>rBox(x,30,38,25,8,"paint",{r:4})+[[x+6,36],[x+32,36],[x+6,49],[x+32,49]].map(([a,b])=>rBolt(a,b,2.6)).join("")).join("")}
 <circle cx="148" cy="98" r="11" fill="url(#zBrass)" stroke="#4c3407" stroke-width="1"/><circle cx="148" cy="98" r="7.500" fill="#f4ecd0"/><path d="M140.500 98A7.500 7.500 0 0 0 155.500 98Z" fill="#c9861c"/>${[[114,68],[182,68],[114,112],[182,112]].map(([a,b])=>rBolt(a,b,2.6)).join("")}
 ${o.hum?`<path d="M92 128q4 -4 8 0t8 0M200 74q5 6 0 12t0 12M2 74q-5 6 0 12t0 12" fill="none" stroke="var(--warn)" stroke-width="2.600" stroke-linecap="round"/>`:""}`;
/* the page's fan motor without its connection box. a: how far it has turned, in degrees */
const fanPic=(x,y,s,a)=>{const p={id:"tq",type:"m6",label:"",x:0,y:0,st:{hp:20,v:200,dr:"fan",w:0}};return `<svg x="${x}" y="${y}" width="${270*s}" height="${124*s}" viewBox="0 66 270 124">${WX.WA.m6(p,{})}${WX.WROT.m6(p).map((q,i)=>`<g transform="translate(${q[0]} ${q[1]}) scale(1 ${q[2]})"><g transform="rotate(${r1(a*(i?2:.9))})">${q[3]}</g></g>`).join("")}${WX.WOV.m6(p)}</svg>`};
const pct=v=>Math.round(v*100)+" %",rpm=w=>Math.round(w*1800).toLocaleString("en-US");
const tqChart=(S,x,y,w,h)=>{const X=n=>r1(x+w*n),Y=p=>r1(y+h-h*Math.min(4.05,p)/4),line=f=>{let d="";for(let i=0;i<=100;i++)d+=`${i?"L":"M"}${X(i/100)} ${Y(Math.max(0,f(Math.min(.9999,i/100))))}`;return d},L=LOAD[S.l],p=pull(Math.min(.9999,S.w),KV[S.k]),q=L[1](S.w);let g=T(x-34,y-14,"TORQUE, IN % OF FULL LOAD",13.5,"","start");
 [0,1,2,3,4].forEach(v=>{g+=`<path d="M${x} ${Y(v)}H${x+w}" stroke="var(--line)" stroke-width="1" opacity=".6"/>${T(x-7,Y(v)+4.5,v*100,12.5,"var(--muted)","end",600)}`});[0,600,1200,1800].forEach(v=>{g+=`<path d="M${X(v/1800)} ${y}V${y+h}" stroke="var(--line)" stroke-width="1" opacity=".6"/>${T(X(v/1800),y+h+17,v.toLocaleString("en-US"),12.5,"var(--muted)",v===1800?"end":"middle",600)}`});g+=T(x+w/2,y+h+33,"turns a minute",12.5,"var(--muted)","middle",600);
 [["d","var(--lsA)"],["y","var(--lsB)"]].forEach(([k,c])=>{g+=`<path d="${line(n=>pull(n,KV[k]))}" fill="none" stroke="${c}" stroke-width="${S.k===k?3:2}" opacity="${S.k===k?1:.45}" stroke-linejoin="round"/>`});
 g+=`<path d="${line(L[1])}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-dasharray="7 5"/>`;const tag=(a,b,s)=>`<text x="${a}" y="${b}" style="font:700 14px var(--display),sans-serif;fill:var(--ink);paint-order:stroke;stroke:var(--paper);stroke-width:4px;stroke-linejoin:round">${s}</text>`;
 g+=tag(X(.13),Y(pull(.13,KV.d))+20,"motor in delta")+tag(X(.13),Y(pull(.13,KV.y))+20,"motor in wye")+(S.l==="fan"?tag(X(.4),Y(.26)-8,L[3]):S.l==="full"?tag(X(.55),Y(.9)+17,L[3]):tag(X(.46),Y(.2)-8,L[3]));
 g+=`<path d="M${X(S.w)} ${Y(q)}V${Y(p)}" stroke="var(--brass)" stroke-width="3"/><circle cx="${X(S.w)}" cy="${Y(q)}" r="4.5" fill="var(--ink)" stroke="var(--paper)" stroke-width="1.6"/><circle cx="${X(S.w)}" cy="${Y(p)}" r="8" fill="${S.k==="d"?"var(--lsA)":"var(--lsB)"}" stroke="var(--paper)" stroke-width="2.4"/>`;return g};
const torque=WL.scene({t:"And a third of the torque",label:"How hard the motor pulls at each speed, and what its machine needs",keep:[2,3],
 body:"<p>The <b>torque</b> is the pull with which a motor turns its shaft. It goes with the square of the volts. So in wye it drops to a third as well: 0.58 × 0.58 = 0.33.</p><p>The two curves show how hard the motor pulls at each speed. The dashed line is what its machine needs. As long as the motor pulls harder than that, it gets faster. Where the two lines meet it stays.</p>",
 mathT:"What makes a machine easy to start",math:"<p><b>Fans and centrifugal pumps</b> need next to nothing while they are slow. At half speed a fan only takes a quarter of its torque. In wye they get close to full speed.</p><p><b>Compressors</b> that have to push against their pressure need nearly all of their torque from the first turn. So large ones start <b>unloaded</b>: cylinders held open, a slide valve or the inlet vanes shut.</p>",
 S:()=>({k:"y",l:"fan",w:0,a:0,run:false,hum:0,did:{}}),box:w=>w?[760,352]:[452,512],
 draw(S,W,w){const p=pull(Math.min(.9999,S.w),KV[S.k]),q=LOAD[S.l][1](S.w),hum=S.run&&S.w<.001,pic=(x,y,s)=>S.l==="fan"?fanPic(x,y+14,s*.8,S.a):`<g transform="translate(${x+(hum?r1(Math.sin(S.hum*70)*.8):0)} ${y}) scale(${s})">${comp({hum})}</g>`,
   read=(x,y)=>T(x,y,`${rpm(S.w)} rpm`,24,"","start")+T(x,y+24,S.run||S.w>.01?`motor pulls with ${pct(p)}`:"switched off",15,"var(--muted)","start",600)+T(x,y+44,S.run||S.w>.01?`machine needs ${pct(q)}`:"",15,"var(--muted)","start",600);
  return w?tqChart(S,54,40,452,262)+pic(534,60,1)+read(546,240):tqChart(S,48,38,392,266)+pic(14,366,.98)+read(248,412)},
 btns:W=>[["-","Windings in"],["y","wye",W.S.k==="y"],["d","delta",W.S.k==="d"],["-","It turns"],...["fan","full","low"].map(l=>[l,LOAD[l][0],W.S.l===l]),["go",W.S.run?"Switch it off":"Switch it on",W.S.run||"go"]],
 press(k,W){const S=W.S;if(k==="go"){S.run=!S.run;S.w=0;S.hum=0}else{if(LOAD[k])S.l=k;else S.k=k;S.run=false;S.w=0}W.draw()},
 frame(S,W,dt){if(!S.run)return;const L=LOAD[S.l],K=S.l+S.k;for(let i=0;i<4;i++){const g=pull(S.w,KV[S.k])-L[1](S.w);if(S.w<1e-6&&g<=0){S.hum+=dt/4;continue}const e=1e-3,s=((pull(S.w+e,KV[S.k])-L[1](S.w+e))-g)/e,h=dt/4/L[2];S.w=Math.min(.9995,S.w+h*g/Math.max(1,1-h*s))}
  S.a=(S.a+S.w*360*dt*.7)%36000;if(S.hum>1.6)S.did[K]="stuck";else if(S.w>.9){S.t=(S.t||0)+dt;if(S.t>.5)S.did[K]="up"}else S.t=0;W.draw()},
 note(S){const p=pull(Math.min(.9999,S.w),KV[S.k]),q=LOAD[S.l][1](S.w),m=S.l==="fan"?"the fan":"the compressor";return !S.run?`Switched off. It turns ${LOAD[S.l][0]}.`:S.w<.001?`<b>It hums and doesn't turn.</b> The motor pulls with ${pct(p)}, ${m} needs ${pct(q)}. Its legs carry the starting amps all the time.`:p-q>.03?`It gets faster: the motor pulls with ${pct(p)}, and ${m} only needs ${pct(q)}.`:`<b>${rpm(S.w)} rpm.</b> The motor pulls exactly as hard as ${m} needs, so it stays at this speed.`},
 todo:[["The windings are in wye, and the motor turns a fan. Press <b>Switch it on</b> and follow the dot.",W=>W.S.did.fany==="up",["btn:go","wait 8.5"]],
  ["It gets there: at low speed a fan needs almost nothing.||Take <b>a compressor against full pressure</b> and switch it on.",W=>W.S.did.fully==="stuck",["btn:full","btn:go","wait 2.2"]],
  ["The dot doesn't move. 79 % is less than 90.||The same compressor, <b>unloaded</b>.",W=>W.S.did.lowy==="up",["btn:low","btn:go","wait 5"]]],
 end:"So wye-delta is for machines that start easily: fans, centrifugal pumps, and compressors that start unloaded. If a compressor only hums in wye, look at what should unload it before you blame the motor."});

/* ---------- the starter of the next steps ----------
 o: lock its interlocks, c the contacts 21-22 and m the lever, sec its timer, dial, mo, run how long it has been running. The line of coil S is yellow, that of coil D purple */
const SP=`pa panel3 0 20 Panel
c1 cont3 260 20 Contactor 1M
c2 cont3 510 20 Contactor D
c3 cont3 760 20 Contactor S
ol ol3 260 240 Overload relay
mo m6 510 330 Fan motor
td tdr 840 260 Timer TR
sw toggle 70 290 Switch`,SM=`pa.L1 c1.L1 bk
pa.L2 c1.L2 rd
pa.L3 c1.L3 bl
c1.T1 ol.L1 bk
c1.T2 ol.L2 rd
c1.T3 ol.L3 bl
ol.T1 mo.T1 bk
ol.T2 mo.T2 rd
ol.T3 mo.T3 bl
`,SD=`c1.L1 c2.L1 bk
c1.L2 c2.L2 rd
c1.L3 c2.L3 bl
c2.T1 mo.T6 bk
c2.T2 mo.T4 rd
c2.T3 mo.T5 bl
c3.T1 mo.T4 rd
c3.T2 mo.T5 bl
c3.T3 mo.T6 bk
c3.L1 c3.L2 br
c3.L2 c3.L3 br
`,SC=c=>`pa.L1 sw.1 or
sw.2 c1.A1 or
c1.A1 td.A1 or
td.A1 td.15 or
${c?"td.16 c2.21 ye\nc2.22 c3.A1 ye\ntd.18 c3.21 pu\nc3.22 c2.A1 pu":"td.16 c3.A1 ye\ntd.18 c2.A1 pu"}
c1.A2 c2.A2 wh
c2.A2 c3.A2 wh
c3.A2 td.A2 wh
c1.A2 ol.95 wh
ol.96 pa.N wh`,SS="c1 0 40 -,pa 288 20,ol 0 255 -,c2 288 220 -,mo 0 430,c3 288 420 -,td 330 630,sw 90 690",
 /* on a phone: buttons that bring one of these places up close */ZOOM=()=>WL.wide()?null:[["Contactors",-10,0,540,600],["Motor",-10,390,300,260],["Timer",50,590,470,200]];
const flip=(B,on)=>{B.key("sw").st.in=on;B.changed()};
const star=(o={})=>{const k=o.lock==null?"cm":o.lock,mi=k.includes("m"),B=WL.board(SP,SM+SD+SC(k.includes("c")),{pa:{v:208,amps:125},c1:{v:120},c2:{v:120,mi},c3:{v:120,mi},ol:{dial:o.dial||32},mo:{hp:20,v:200,dr:"fan",...o.mo},td:{sec:o.sec||8},sw:{in:false}},SS,{cfm:12000},.2);
 if(o.run){flip(B,true);B.run(o.run);B.msgs=[]}return B};
const inS=B=>inn(B,"c3"),inD=B=>inn(B,"c2"),LANES=[["S","s","var(--lsB)"],["D","d","var(--lsA)"]],SQ={a:legA,m:B=>+inn(B,"c1"),s:B=>+inS(B),d:B=>+inD(B),n:B=>Math.round(turn(B)*1800)},starts=(B,T=14)=>TL.log(B,{on:B=>inn(B,"c1"),q:SQ,T,jump:30,step:6});

/* ---------- 4: three contactors ---------- */
const three=WL.step({t:"Three contactors move the links",h:390,low:.5,spots:ZOOM,leads:["mo.T1","mo.T4"],make:()=>starts(star()),start(W){W.BN.jot()},
 body:"<p>Nobody can move links on a running motor. So they are taken out, all six leads run to the starter, and contactors do the work:</p><ul><li><b>1M</b> puts the three legs on T1, T2 and T3. It stays in all the time.</li><li><b>S</b> ties T4, T5 and T6 together, like the links across.</li><li><b>D</b> brings the legs to T6, T4 and T5, like the upright links.</li></ul><p>The switch brings in 1M, S and the <b>timer</b>. When its time is up, S lets go and D pulls in. The yellow line feeds S, the purple one D.</p>",
 mathT:"Other names on real diagrams",math:"<p>Many diagrams call contactor D <b>2M</b>. On Trane's chiller starters, for example, the three are S, 1M and 2M. Others write main, star and delta. \"Star\" is just another word for wye.</p><p>If you don't know which is which: S is the one with its three poles tied together on one side, and the one that is in for the first seconds only.</p>",
 under:W=>TL.chart(W,{title:"AMPS IN L1, AND WHICH CONTACTOR IS IN",T:14,unit:"s",Y:200,yt:[0,100,200],lines:[["a","var(--lsC)",""]],vf:A,h:TL.where(104,112),left:36,lanes:[["1M","m","var(--ink)"],...LANES]}),
 todo:[["The leads are on the two ends of the first winding, <b>T1</b> and <b>T4</b>. Flip the <b>switch</b> and read.",W=>!!W.got("v","mo.T1","mo.T4",r=>r.on&&r.x>105&&r.x<140&&inS(W.M.B)),["knob:sw","wait 1.5"]],
  ["About 118 V: wye.||Wait until the timer has changed over, and read again.",W=>!!W.got("v","mo.T1","mo.T4",r=>r.on&&r.x>190&&inD(W.M.B)),["wait 8.4"]],
  ["Now the winding has all its volts.||Which leg does D put on T6? Read from <b>T1</b> to <b>T6</b>.",W=>!!W.got("v","mo.T1","mo.T6",r=>r.on&&r.x<5&&inD(W.M.B)),["v mo.T1 mo.T6"]]],
 end:"0 V: T6 is on the same leg as T1, just as if the first link stood upright. The chart shows how it goes: 1M is in all the time, S comes first, and then D. In between, neither of them is in for a moment, and the motor gets nothing. That's called an <b>open transition</b>."});

/* ---------- 5: when to change over ---------- */
const WAIT=[2,5,8],over=(W,s)=>starts(star({sec:s}));
const when=WL.step({t:"When may it change over?",h:360,low:.5,spots:ZOOM,meter:false,near:true,make:()=>over(null,2),start(W){W.s=2},
 body:"<p>In the moment of the change-over the motor gets its full volts. How many amps it takes then depends on its speed: a motor that is still slow takes nearly as many as one that stands still.</p><p>This timer stands at <b>2 seconds</b>. Watch the speed when D pulls in, and the second jump of the amps.</p>",
 mathT:"The pause between S and D",math:"<p>S has to let go before D pulls in, so for a moment the motor runs without power. If that pause is too long, the motor slows down again. If it's too short, the arc in S hasn't gone out yet, and D closes onto it: a short. The maker of the starter has tuned it, so don't change the parts that decide it.</p><p>The motor also has some magnetism left in that moment. D can catch it at a bad time, and then there is a short, very high spike. Some chillers avoid all that with a <b>closed transition</b>: a fourth contactor leads the current over resistors while S lets go. Some power companies ask for that on large motors.</p>",
 btns:W=>[["-","Timer"],...WAIT.map(s=>["s"+s,s+" s",W.s===s])],up:()=>true,
 press(k,W){W.s=+k.slice(1);const B=TL.carry(W.M.B,over(W,W.s));W.set(B,{keep:true});B.after(.4,C=>flip(C,true))},
 each(W){const B=W.M.B,R=B.log.run,r=W.res||(W.res={});if(!R||r[W.s])return;const i=R.p.findIndex(p=>p[4]);if(i>=0&&B.simT-R.t0-R.p[i][0]>1.5)r[W.s]=[R.p[i][5]/1800,Math.max(...R.p.slice(i).map(p=>p[1]))]},
 under(W){const r=W.res||{},w=W.root.clientWidth>=760;return `<div class="tlTwo">${TL.chart(W,{title:"AMPS IN L1",T:14,unit:"s",Y:420,yt:[0,200,400],lines:[["a","var(--lsC)",""]],vf:A,old:true,h:TL.where(112,132),left:36,half:w,lanes:LANES})}${TL.tab(["Timer","Speed at the change","Second jump"],WAIT.map(s=>[s+" s",...(r[s]?[`<b>${Math.round(r[s][0]*100)} %</b>`,`<b>${A(r[s][1])}</b>`]:["",""])]),WAIT.indexOf(W.s))}</div>`},
 todo:[["Flip the <b>switch</b> and watch the amps.",W=>!!(W.res||{})[2],["knob:sw","wait 5"]],
  ["At 2 seconds the fan had a third of its speed, and the amps jumped almost as high as without any wye.||Give it <b>5 seconds</b>.",W=>!!W.res[5],["btn:s5","wait 7.6"]],
  ["Better, but still 300 A.||Take <b>8 seconds</b>.",W=>!!W.res[8],["btn:s8","wait 10.6"]]],
 end:"That's how it should look: the amps have come down by themselves, and only then does D pull in. So watch the clamp during a start, and set the timer about a <b>second longer</b> than the amps need to come down. Much longer is no good either. In wye the motor only has a third of its torque, and some makers allow no more than 30 seconds."});

/* ---------- 6: S and D never together ---------- */
const HOW={good:"S works",bare:"S has welded, interlocks bridged",lock:"S has welded, interlocks in place"};
const trial=(W,m)=>{const B=starts(star({sec:3,lock:m==="bare"?"":"cm"}),700),e=B.each,r=()=>W.res||(W.res={});W.m=m;W.S.speed=1;B.after(.4,C=>flip(C,true));if(m!=="good")B.after(1.8,C=>{C.key("c3").st.weld=true;C.changed()});
 let t=0;B.each=()=>{e();const R=B.log.run;if(!R)return false;const s=B.simT-R.t0;if(m==="good"&&inD(B)&&!t&&s>4.6){t=s;r().good=true}
  if(m==="lock"&&s>5&&!t){t=s;r().stay=legA(B);W.S.speed=60}if(m==="lock"&&t&&!r().lock&&s>6&&!inn(B,"c1")){r().lock=s;W.S.speed=1}return false};
 return TL.guard(W,B,"c3",a=>{r().bare=a})};
const never=WL.step({t:"S and D never together",h:390,low:.5,spots:ZOOM,meter:false,near:true,make:()=>starts(star({sec:3}),700),start(W){W.set(trial(W,"good"))},
 body:"<p>S ties T4, T5 and T6 together. D puts the three legs on exactly these leads. If both were in at the same time, all three legs would meet in S: a dead short.</p><p>So each of them waits for the other. The line of coil D goes through the contact <b>21-22</b> of S, the line of coil S through 21-22 of D. On top of that comes a lever between the two, as on a reversing starter.</p><p>See what they are good for when the contacts of S have welded together.</p>",
 mathT:"A relay that trips ten minutes after every start",math:"<p>In wye the motor has a third of its torque. To turn the same fan its windings have to carry more: here 39.8 A, where they carry 26.8 A in delta. That's 25 % more than they are made for.</p><p>So a starter that stays in wye runs, and it even sounds normal. Some minutes later its overload relay trips. Resetting it doesn't help. Look whether <b>D</b> ever comes in.</p>",
 btns:W=>[["-","Contactor S"],["good","works",W.m==="good"],["bare","welded, interlocks bridged",W.m==="bare"],["lock","welded, interlocks in place",W.m==="lock"]],up:()=>true,
 press(k,W){TL.over(W);W.set(trial(W,k))},
 under(W){const r=W.res||{},ok=s=>`<span class="ok">${s}</span>`,bad=s=>`<span class="bad">${s}</span>`;return TL.tab(["","At the change-over","And then"],[[HOW.good,...(r.good?[ok("D pulls in"),ok("it runs in delta")]:["",""])],[HOW.bare,...(r.bare?[bad(`<b>${A(r.bare)}</b>`),bad("the breaker trips")]:["",""])],[HOW.lock,...(r.stay?[ok("D stays out"),r.lock?`the relay trips after <b>${Math.round(r.lock/60)} min</b>`:`it runs on in wye, <b>${A(r.stay)}</b>`]:["",""])]],["good","bare","lock"].indexOf(W.m))},
 todo:[["The starter has just been switched on. Watch S and D when its timer changes over.",W=>!!(W.res||{}).good,["wait 6"]],
  ["S is out before D pulls in.||Now S has <b>welded</b>, and somebody has bridged the interlocks.",W=>!!W.res.bare,["btn:bare","wait 4.6"]],
  [W=>`${A((W.res||{}).bare||3490)}, and three legs of molten contacts.||The same weld with the <b>interlocks in place</b>.`,W=>!!W.res.lock,["btn:lock","wait 17"]]],
 end:"The contact 21-22 of S is still open, so D gets no voltage. No short, but no delta either. The fan runs on in wye, and nobody notices anything until the overload relay trips, after ten minutes. Never bridge 21-22 to get such a motor \"running again\"."});

/* ---------- 7: the dial ---------- */
const stiff=(W,d)=>{const B=TL.log(star({dial:d,run:25}),{on:B=>!!B.stiff,q:TL.HEAT,T:1200}),e=B.each;W.d=d;W.S.speed=1;B.each=()=>{e();const R=B.log.run,r=W.res||(W.res={});if(!R||R.said)return false;const b=B.key("mo").st.burnt,t=!inn(B,"c1");if(b||t){R.said=true;r[d]=[b?"burnt":"trip",B.simT-R.t0];W.S.speed=1}return false};return B};
const dial=WL.step({t:"The dial gets 58 %",h:380,low:.5,near:true,spots:ZOOM,make:()=>star({dial:55,run:25}),start(W){W.set(stiff(W,55),{fn:"a"})},fn:"a",
 body:"<p>The nameplate of this motor says <b>55.2 A</b>. That's what each leg brings to the starter when it runs in delta at full load. But inside the starter the current splits up: one part goes through 1M and the overload relay to T1, the other one through D to T6.</p><p>So the relay only sees the amps of one winding. Somebody who didn't know that has put its dial on 55 A.</p>",
 mathT:"Look where the relay sits",math:"<p>In most of these starters it sits behind 1M, in the lines to T1, T2 and T3. Then the dial gets the amps of the nameplate <b>× 0.58</b>. Dividing them by 1.732 gives the same.</p><p>In some it sits ahead of all three contactors. There it sees the whole leg, and the dial gets the full amps of the nameplate. Follow the wires before you turn it.</p>",
 btns:W=>[["-","Dial"],["d55","55 A",W.d===55],["d32","32 A",W.d===32],["go","Let a bearing get stiff",W.M.B.stiff?true:"go"]],up:k=>k==="go",
 press(k,W){const B=W.M.B;if(k==="go"){if(B.stiff)return;if(!inD(B)){W.BN.say("Switch it on first.");return}B.stiff=true;B.key("mo").st.f=1.7;B.changed();W.S.speed=100}else W.set(TL.carry(B,stiff(W,+k.slice(1))),{keep:true})},
 under(W){const r=W.res||{},c=d=>r[d]?r[d][0]==="burnt"?`<span class="bad">the motor burns after <b>${Math.round(r[d][1]/60)} min</b></span>`:`<span class="ok">the relay trips after <b>${(r[d][1]/60).toFixed(1)} min</b></span>`:"";return `<div class="tlTwo">${TL.heats(W,{T:1200,unit:"min",h:TL.where(116,126),old:false,half:W.root.clientWidth>=760})}${TL.tab(["Dial","With a stiff bearing"],[["55 A",c(55)],["32 A",c(32)]],W.d===32?1:0)}</div>`},
 todo:[["The fan runs in delta. Put the clamp around leg <b>L1</b> where it leaves the panel.",W=>!!WL.amp(W,"pa.L1","c1.L1",r=>r.on&&r.x>40),["a pa.L1 c1.L1"]],
  ["47 A.||Now around the lead from the overload relay to <b>T1</b> at the motor.",W=>!!WL.amp(W,"ol.T1","mo.T1",r=>r.on&&r.x>20),["a ol.T1 mo.T1"]],
  ["27 A, 58 % of it. That's all the relay ever sees.||Its dial stands at 55 A. Now press <b>Let a bearing get stiff</b>. 20 minutes pass in a few seconds.",W=>!!(W.res||{})[55],["btn:go","wait 11"]],
  ["The windings carried far too much, and for a dial of 55 A it was still too little to trip.||Take a dial of <b>32 A</b>, 55.2 × 0.58, and let the bearing get stiff again.",W=>!!W.res[32],["btn:d32","wait .5","btn:go","wait 3"]]],
 end:W=>`Tripped after ${(W.res[32][1]/60).toFixed(1)} minutes, and the windings were nowhere near burning. So before you set such a relay, follow the wires. Between 1M and T1 it gets <b>58 %</b> of the nameplate amps, ahead of all contactors 100 %.`});

/* ---------- tasks: read the links ---------- */
const {pick}=WX,shuffle=l=>l.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),EN=["T4","T5","T6"],
 /* the winding that ends on each of the three upper studs, and the leg that an upright link brings to its end */
 ENDS=[2,0,1];
/* the volts of the three windings while the motor still stands. miss: the link that is missing, as in tbox */
const given=(k,v,miss)=>{const lone=miss==null?-1:k==="d"?ENDS[miss]:ENDS[miss?2:0];return {lone,v:[0,1,2].map(n=>n===lone?0:k==="d"?v:lone<0?v/Math.sqrt(3):v/2)}};
/* the windings before anybody has said what the links do with them */
const apart=(x,y,w,h,ask)=>[0,1,2].map(n=>`<g transform="translate(${x} ${y+n*h})">${n===ask?`<rect x="-16" y="-31" width="${w+32}" height="62" rx="9" fill="var(--brass)" fill-opacity=".14" stroke="var(--brass)" stroke-width="2"/>`:""}<path d="M0 0H${w}" stroke="#4e200c" stroke-width="6"/><path d="M0 0H${w}" stroke="#d98a50" stroke-width="3.4"/><g transform="translate(${w/2} 0)">${COIL}</g>${stud(0,0)+stud(w,0)}${T(0,-14,DN[n],16)}${T(w,-14,EN[n],16)}</g>`).join("");
let deal=[];
const read=WL.rounds({n:5,name:"Motor",end:"All five right. A burnt contact in contactor S or D does the same as a missing link: that's how one finds it with the meter.",
 scene:{label:"The open connection box of a motor, and its three windings",box:w=>w?[760,346]:[452,566],draw(S,W,w){const c=LEG[S.v===480?480:208],b=tbox({k:S.k,on:S.show,miss:S.miss,c}),q=given(S.k,S.v,S.miss),d=o=>wind({...o,m:S.k==="d"?1:0,...q,lone:q.lone,line:S.v,rate:S.v,on:true,c});
  return w?`<g transform="translate(2 8)">${b}</g>`+(S.show?d({cx:586,cy:176,R:120}):apart(486,74,200,96,S.n)):`<g transform="translate(56 0) scale(.82)">${b}</g>`+(S.show?d({cx:228,cy:428,R:96}):apart(120,330,212,88,S.n))}},
 make(i){if(!i)deal=shuffle([["y"],["d"],["y",pick([0,1]),pick([0,1])],["d",pick([0,1,2]),pick([0,1])],[pick(["y","d"])]]);
  const [k,miss,hit]=deal[i],v=pick([208,240,480]),q=given(k,v,miss),n=miss==null?pick([0,1,2]):hit?q.lone:pick([0,1,2].filter(x=>x!==q.lone)),a=q.v[n],nm=`${DN[n]}-${EN[n]}`,leg=(n+1)%3+1,near=(x,y)=>Math.abs(x-y)<=Math.max(2,y*.02);
  return {S:{k,miss,v,n,show:false},kind:"num",unit:"V",ans:Math.round(a),q:`Volts on the winding ${nm}`,ask:`This motor gets <b>${v} V</b> from leg to leg, and it's just being switched on. How many volts do the legs put on its winding <b>${nm}</b>?`,
   hint:`Find ${DN[n]} and ${EN[n]} on the block. On ${DN[n]} stands a leg. Where does a link lead from ${EN[n]}? To another leg it's the full voltage. To the ends of the other two it's the voltage ÷ 1.732. And without any link?`,
   right:x=>near(x,a)||(!a?`Follow the other end, ${EN[n]}. Is there any way on from there?`:near(x,0)?"This winding has a way through. Look where its other end is tied to.":k==="d"?near(x,v/Math.sqrt(3))?`Look where ${EN[n]} is tied to. Isn't that a leg?`:"One end stands on a leg, and so does the other one, by its link.":near(x,v)?`That's from leg to leg. But ${EN[n]} isn't on a leg. It is tied to the end of ${miss==null?"both other windings":"another winding"}.`:miss==null?near(x,v/2)?"Two windings lie one behind the other, that's right. But their volts don't peak at the same moment, so each gets more than half.":`${EN[n]} is tied to the ends of the other two: that's wye.`:`Count the ends that are tied together. ${EN[q.lone]} isn't one of them, so only two windings are left between two legs.`),
   why:k==="d"?a?`${DN[n]} stands on L${n+1}, and the link puts ${EN[n]} on L${leg}. That's the full ${v} V${miss==null?"":`. Only the winding ${DN[q.lone]}-${EN[q.lone]} gets nothing from the legs: its link is missing, and the other two have to do its work`}.`:`No link leads from ${EN[n]} to a leg, so the legs put nothing on this winding, and it carries no amps. A meter may still show volts there, because the other two windings induce them. Those two have to do all the work and get too hot.`
    :miss==null?`T4, T5 and T6 are tied together: wye. ${v} ÷ 1.732 = ${V(a)}.`:a?`${EN[q.lone]} isn't tied to the other two. So only two windings are left, one behind the other between two legs: ${v} ÷ 2 = ${V(a)}. The motor hums and doesn't start.`:`${EN[n]} is tied to nothing, so no current can flow through this winding. The other two share the ${v} V, and the motor only hums.`,
   after(W){W.S.show=true;W.draw()}}}});

/* ---------- set the timer ---------- */
const WHEEL=[["a small, light wheel",.45,15],["a wheel of the usual size",1,3],["a big, heavy wheel",1.9,5]],UPS=new Map(),
 /* the seconds the fan needs in wye */
 upAfter=hv=>{if(!UPS.has(hv)){const B=star({sec:120,mo:{hv}});flip(B,true);let t=0;while(t<60&&turn(B)<.93){B.tick(.05);t+=.05}UPS.set(hv,t)}return UPS.get(hv)};
const timer=WL.rounds({n:3,name:"Fan",h:360,low:.5,meter:false,near:true,spots:ZOOM,settable:p=>p.k==="td"?["sec"]:[],end:"All three right. Look at the clamp during the start, never at a rule of thumb: the same motor needs 4 seconds with one wheel and 15 with another.",
 each(W){const B=W.M.B,R=B.log&&B.log.run,on=B.key("sw").st.in;if(R&&R.sec===undefined)R.sec=B.key("td").st.sec;/* the wheel runs out quickly, so that one can start again */W.S.speed=!on&&turn(B)>.01?25:2},
 under:W=>TL.chart(W,{title:"AMPS IN L1",T:22,unit:"s",Y:420,yt:[0,200,400],lines:[["a","var(--lsC)",""]],vf:A,old:true,h:TL.where(112,120),left:36,lanes:LANES}),
 make(i){if(!i)deal2=shuffle(WHEEL);const [n,hv,sec]=deal2[i],up=upAfter(hv);
  const best=[3,4,5,6,8,10,15].find(s=>s>up+.4);
  return {B:starts(star({sec,mo:{hv}}),22),kind:"check",start(W){W.S.ctab="change"},short:()=>["knob:sw","until c2 pulled_in","wait 1"],way:()=>["knob:sw",`set td sec ${best}`,"wait 1.5","knob:sw","until c2 pulled_in","wait 1","btn:check"],q:"Is the timer right?",ask:`This fan has <b>${n}</b>, and its timer stands at <b>${sec} seconds</b>. Set the timer so that D comes in when the amps have come down, but not much later.`,
   hint:"Press the timer: its card has the times. With a long time first, the chart shows when the amps come down by themselves. Then take about a second more. Switch off and on again for another start.",
   right(_,W){const B=W.M.B,R=B.log.run,s=B.key("td").st.sec;if(!R||R.sec!==s)return `Start it with ${s} seconds first, and look at the amps.`;const i=R.p.findIndex(p=>p[4]);if(i<0)return "Wait until D has come in.";if(R.p.length-i<4)return "Wait a moment. Did the amps jump?";
    const j=Math.max(...R.p.slice(i).map(p=>p[1]));return j>165?`Too early. When D came in, the amps jumped to ${A(j)}.`:s>up+4.2?`It works. But the amps had already come down after ${Math.ceil(up)} seconds. In wye the motor only has a third of its torque, so don't leave it there any longer than it needs.`:true},
   why:W=>{const R=W.M.B.log.run,j=Math.max(...R.p.slice(Math.max(0,R.p.findIndex(p=>p[4]))).map(p=>p[1]));return `The amps come down after about ${Math.ceil(up)} seconds. With ${W.M.B.key("td").st.sec} seconds on the timer, D only brings ${A(j)}.`}}}});
let deal2=[];

/* ---------- set the dial ---------- */
const FLA={5:15.4,10:28.3,20:55.2},LINE=`pa.L1 ol.L1 bk
pa.L2 ol.L2 rd
pa.L3 ol.L3 bl
ol.T1 c1.L1 bk
ol.T2 c1.L2 rd
ol.T3 c1.L3 bl
c1.T1 mo.T1 bk
c1.T2 mo.T2 rd
c1.T3 mo.T3 bl
`,SPL=SP.replace("ol ol3 260 240","ol ol3 0 240").replace("sw toggle 70 290","sw toggle 310 300"),SSL="pa 0 20,ol 0 225 -,c1 288 40 -,c2 288 240 -,c3 288 440 -,mo 0 440,td 330 650,sw 90 700";
const relay=(at,hp)=>WL.board(at==="line"?SPL:SP,(at==="line"?LINE:SM)+SD+SC(true),{pa:{v:208,amps:{5:40,10:70,20:125}[hp]},c1:{v:120},c2:{v:120,mi:true},c3:{v:120,mi:true},ol:{dial:60},mo:{hp,v:200,dr:"fan"},td:{sec:8},sw:{in:false}},at==="line"?SSL:SS,{cfm:12000},.2);
let deal3=[];
const setDial=WL.rounds({n:4,name:"Starter",h:360,low:.5,meter:false,near:true,power:false,spots:()=>WL.wide()?null:[["Overload relay",-10,20,520,360]],end:"All four right. First follow the wires, then read the service factor, and only then turn the dial.",
 under(W){const P=W.plate;return P?`<svg class="tlP" viewBox="0 0 300 ${TL.plateH(300)}" role="img" aria-label="Nameplate: ${P.hp} HP, 200 volts, FLA ${P.a} amps, service factor ${P.sf}">${TL.plate(0,0,300,P)}</svg>`:""},
 make(i){if(!i){const h=shuffle([5,10,20]);deal3=shuffle([["in",1.15],["line",1.15],["in",1],["line",1]]).map((q,j)=>[...q,h[j%3]])}
  const [at,sf,hp]=deal3[i],a=FLA[hp],m=sf===1?.9:1,k=at==="in"?.577:1,ans=a*m*k,near=y=>x=>Math.abs(x-y)<=y*.025;
  return {B:relay(at,hp),kind:"num",unit:"A",ans:Math.round(ans*10)/10,q:"What do you set on the dial?",ask:"A new motor with six leads. Its nameplate is under the drawing. Look where the overload relay sits, and say what its dial gets.",
   hint:"Follow the wires. Does the relay sit ahead of contactor 1M, where the whole leg goes through it? Or behind it, in the lines to T1, T2 and T3? Then take the FLA, all of it or × 0.58. With a service factor of 1.0 most makers want 90 % of that.",
   start(W){W.plate={hp,v:"200",a:a.toFixed(1),sf:sf.toFixed(2),rpm:{5:1755,10:1763,20:1772}[hp]}},
   right:x=>near(ans)(x)||(sf===1&&near(a*k)(x)?"Look at the service factor once more. 1.0 means that this motor has no reserve.":sf!==1&&near(a*k*.9)(x)?"90 % is for motors with a service factor of 1.0.":at==="in"&&(near(a)(x)||near(a*.9)(x))?"That's the whole leg. How much of it goes through this relay?":at==="line"&&(near(a*.577)(x)||near(a*.52)(x))?"58 % is only right in the lines to T1, T2 and T3. Where does this one sit?":"Not yet. It starts with the FLA of the nameplate."),
   why:`${at==="in"?`The relay sits behind 1M, in the lines to T1, T2 and T3, and only sees one winding: ${a} × 0.58 = ${(a*.577).toFixed(1)} A`:`The relay sits ahead of all three contactors and sees the whole leg: ${a} A`}. ${sf===1?`With a service factor of 1.0 it gets 90 % of that: ${ans.toFixed(1)} A.`:"The service factor is 1.15, so nothing is taken off."}`,
   after(W){W.M.B.key("ol").st.dial=Math.round(ans*2)/2;W.M.B.changed()}}}});

/* ---------- wire it ---------- */
const {jOn,jMot,jBad,jCoil,jEnds,jIn}=WX,and=l=>`${l.slice(0,-1).join(", ")} and ${l[l.length-1]}`,runs=(B,s)=>{jOn(B);flip(B,true);B.run(s);return jBad(B)},vs=B=>and(jCoil(B).map(x=>V(x)));
const WIRE=WX.jobMade({ask:"All six leads run to the starter. The way through 1M to T1, T2 and T3 is wired, and the timer with its line to both coils too. Now wire contactors S and D. <b>S</b> ties T4, T5 and T6 together. <b>D</b> gives each of them a leg afterwards, so that every winding gets its full 208 V.",
 parts:SP,st:{pa:{v:208,amps:125},c1:{v:120},c2:{v:120,mi:true},c3:{v:120,mi:true},ol:{dial:32},mo:{hp:20,v:200,dr:"fan"},td:{sec:8},sw:{in:false}},env:{cfm:12000},given:SM+SC(true),sol:SD.trim().split("\n"),
 tests:[["The first seconds, in wye",B=>{const t=runs(B,2),v=jCoil(B);return t?[false,t]:v.every(x=>x>105&&x<135)?[true,`1M and S are in, and each winding has ${V(v[0])}.`]:[false,`The windings have ${vs(B)}. In wye each should have about 120 V: T4, T5 and T6 have to be tied together, and to nothing else.`]}],
  ["After the change-over, in delta",B=>{const t=runs(B,14),v=jCoil(B),e=jEnds(B);return t?[false,`${t} ${e}`.trim()]:!jIn(B,"c2")?[false,"Contactor D isn't in."]:e||!v.every(x=>x>195)?[false,`The windings have ${vs(B)}. ${e||"In delta each should have about 205 V."}`]:jMot(B,{n:"The fan",cc:"c1"})?[false,jMot(B,{n:"The fan",cc:"c1"})]:[true,`Each winding has ${V(v[0])}, and the fan runs forward at full speed.`]}],
  ["The clamp in delta",B=>{const t=runs(B,16),a=legA(B),w=B.iOf(B.key("ol"),"h1");return t?[false,t]:turn(B)<.9||!jIn(B,"c2")||w<2?[false,"The fan doesn't run in delta yet."]:Math.abs(w/a-.577)>.05?[false,`${A(a)} at the panel and ${A(w)} through the overload relay. The relay should see 58 % of the leg.`]:[true,`${A(a)} at the panel, ${A(w)} through the overload relay: 58 %.`]}]],
 hints:["Two short wires on one side of S make the middle point: L1 to L2 and L2 to L3. Its other side goes to T4, T5 and T6.","D gets its three legs from the top of 1M: L1 to L1, L2 to L2, L3 to L3.","In delta the end of each winding goes to the start of the next: T6 belongs to T1, T4 to T2, T5 to T3.","So D brings L1 to T6, L2 to T4 and L3 to T5."],
 done:"If one of the three legs of D sits on the wrong lead, the motor still starts in wye, quietly and without a fault. The bang comes at the change-over. So check these six wires before the first start, with ohms."});

window.LESSON={id:"tph-wyedelta",sec:"3-Phase Motor Control",secHref:"/threephase/",title:"Wye-delta starting",lead:"Start a large motor with its windings in wye and it takes a third of the amps. Then switch it to delta, and it runs with full power.",
 steps:[ends,amps,torque,three,when,never,dial],see:WL.see({k:"wyd",intro:"The starter of a 40 hp supply fan, on 480 V. Light up the wye and the delta, and see where the legs run. Then press START, let it change over too early, or weld contactor S."}),
 tryIntro:"Read the links on a motor, set the timer and the dial, wire the two contactors that make wye and delta, and take a service call.",
 tasks:[{t:"Read the links",intro:"Six studs, three links, and sometimes one of them is missing.",mount:read},
  {t:"Set the timer",intro:"The same motor with three different wheels. Each one needs its own time.",mount:timer},
  {t:"Set the dial",intro:"Four new motors. The nameplate alone doesn't tell you what the relay gets.",mount:setDial},
  {t:"Wire S and D",intro:"The two contactors that take the place of the links.",mount:WL.job({J:WIRE,h:460,small:SS})},
  {t:"Service call",intro:"A 40 hp supply fan with a wye-delta starter, on 480 V.",mount:WL.call({from:["wydB poleS","wydA tdC","wydC swapD","wydA ncS","wydB coilS","wydA coilD","wydC gndD","wydB jamS","wydA weldS","wydB ncD","wydA jamD","wydC both"],h:560})}],
 job:WX.nb(`<p>Two things bring you here: a new motor on a wye-delta starter, and a starter that trips or never gets out of wye.</p>
<h3>Before you hook up the motor</h3>
<ol><li><b>Read its nameplate.</b> It has to be made for <b>delta</b> on your supply. A motor that may only run in wye there gets 1.73 times its volts as soon as D pulls in.</li>
<li><b>Take the links out</b> of the connection box. Left upright they are a short when S pulls in, left across they are one when D does.</li>
<li><b>Ring out the three windings,</b> power off and leads off: T1-T4, T2-T5 and T3-T6 show the same few ohms, every other pair shows OL. Tag what has no tag.</li>
<li><b>Compare the diagram in the lid</b> with the one in the starter. Makers number the ends in different ways.</li></ol>
<h3>The first start</h3>
<ol><li><b>Unload the machine:</b> vanes or dampers closed, unloader open.</li>
<li><b>Bump it</b> and look which way it turns. In wye and in delta it has to be the same.</li>
<li><b>Clamp one leg</b> and count the seconds until the amps come down. That time plus about a second goes on the timer.</li>
<li><b>Watch the second jump.</b> It should stay below the first one.</li>
<li><b>Set the dial:</b> 58 % of the nameplate amps if the relay sits behind 1M, all of them if it sits ahead.</li>
<li><b>Write down</b> the amps, the seconds and the second jump. Next year they tell you whether something has got stiff.</li></ol>
<h3>What it does, and where to look</h3>
<div class="wbTs"><table class="wbTb"><tr><th>What it does</th><th>Where to look</th></tr>
<tr><td>Nothing at first, or it only hums. Seconds later it starts with a bang</td><td>There is no wye. Coil S, 21-22 of D, and all three poles of S: the amps in T1, T2 and T3 have to be equal</td></tr>
<tr><td>It runs, and trips after 10 or 20 minutes</td><td>There is no delta. The timer, 21-22 of S, coil D. Read T1 to T4: 58 % of the volts means it is still in wye</td></tr>
<tr><td>The breaker trips at the change-over</td><td>The six wires of S and D, a grounded lead on D, S and D in together</td></tr>
<tr><td>It trips before it changes over</td><td>The machine isn't unloaded, a bearing or a belt is tight, or the volts are low</td></tr>
<tr><td>The second jump has grown</td><td>The timer is set too short, or the machine has got harder to turn</td></tr></table></div>
<h3>Stay safe</h3>
<ul><li><b>All six leads are live</b> as soon as 1M is in, in wye, in delta and in between. Lock out the disconnect and check all six against ground.</li>
<li><b>Never push S or D in by hand,</b> and never bridge their contacts 21-22. Both in together is a short across three legs.</li>
<li><b>After a bang</b> read each pole of both contactors with ohms, power off and the wires pulled.</li></ul>
<h3>Mistakes that cost time</h3>
<ul><li><b>The full nameplate amps on a relay behind 1M.</b> It runs for years, and then doesn't trip when it should.</li>
<li><b>Resetting the relay again and again</b> without looking whether D comes in.</li>
<li><b>A timer setting copied from the unit next door.</b> Its wheel may be heavier.</li>
<li><b>Reading only at the panel.</b> What is missing sits behind the contactors: read T1-T4, T2-T5 and T3-T6 at the motor.</li></ul>`),
 sources:[["The Engineering Mindset: star delta starters explained","https://theengineeringmindset.com/star-delta-startes/"],
  ["Benshaw: how large motors are started, amps and torque","https://www.aucom.com/hubfs/Benshaw%20Website/Downloads/White-Papers/Benshaw-White-Paper-01-Motor-Starting-Solutions.pdf"],
  ["EC&M: how the six leads are joined in wye and in delta","https://www.ecmweb.com/electrical-testing/article/20901170/motor-wiring-part-2"],
  ["Rockwell Automation: inside the wye-delta starter","https://www.rockwellautomation.com/en-pr/company/news/blogs/inside-the-delta-vs--wye-delta.html"],
  ["Schneider Electric digest: wye-delta starters, open and closed transition","https://productinfo.se.com/nadigest/5cc35b7ed6593c0001ba8661/Supplemental%20Digest/SD17716_MAIN%20(bookmap)_0000066217.xml/$/_SD17717018_Heading2_7"],
  ["Schneider Electric: the overload relay of a wye-delta starter gets 58 %","https://www.se.com/ca/en/faqs/FA111375/"],
  ["Trane: the starters of a CenTraVac chiller, with S, 1M and 2M","https://www.manualslib.com/manual/534798/Trane-Starters.html?page=19"],
  ["Con Edison, section VIII: how many starting amps a motor may take, and starters that don't open the circuit","https://www.coned.com/-/media/files/coned/documents/es/specs/electric/section-viii.pdf"],
  ["Bitzer AT-330: when to change over, and how long the pause may be","https://www.bitzer.de/shared_media/html/at-330/en-GB/387365259387367051.html"],
  ["Pumps & Systems: why pumps and fans start in wye","https://www.pumpsandsystems.com/motors/why-wye-why-delta"],
  ["U.S. Motors: connection diagram, not longer than 30 seconds in wye","https://cdn.shopify.com/s/files/1/1673/0599/files/U.S._Motors_E50S1GZ_Connection_Diagram.pdf"]]};
})();
