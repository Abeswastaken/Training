/* ============ Lesson: Reversing and interlocks ============ */
(()=>{
const T=TL.t,A=v=>(v<20?v.toFixed(1):Math.round(v).toLocaleString("en-US"))+" A",r1=v=>Math.round(v*10)/10,LC=["bk","rd","bl"],
 way=w=>w>.03?"forward":w<-.03?"backward":"";

/* ---------- 1: three coils, three legs, one field that turns ----------
 the motor from its end with the cover off, 484 x 356, its shaft at 318 180. c the leg on T1, T2 and T3 (0 to 2), a the amps in the three coils now (-1 to 1), f where they pull together and r where the rotor stands (degrees, 0 up, clockwise) */
const LEGC=["#2f363b","#c9302c","#2f6fd6"],LEGL=["#8f9aa1","#ff9a90","#9cc4ff"];
const face=o=>{const cx=318,cy=180,TY=[134,180,226];let g=`<defs><radialGradient id="tlGlow"><stop offset="0" stop-color="#ffc24a" stop-opacity=".95"/><stop offset=".6" stop-color="#ff8a1e" stop-opacity=".45"/><stop offset="1" stop-color="#ff7a10" stop-opacity="0"/></radialGradient></defs><ellipse cx="${cx}" cy="346" rx="150" ry="9" fill="url(#rAO)"/>`;
 /* the housing with its feet and fins */
 g+=`<path d="M${cx-122} 262L${cx-140} 344H${cx-58}L${cx-46} 322ZM${cx+122} 262L${cx+140} 344H${cx+58}L${cx+46} 322Z" fill="url(#zMotor)" stroke="#0e2036" stroke-width="1.2"/><path d="M${cx-138} 338H${cx-60}M${cx+60} 338H${cx+138}" stroke="#fff" stroke-opacity=".25" stroke-width="2"/>`;
 g+=Array.from({length:36},(_,i)=>`<rect x="${cx-3}" y="${cy-167}" width="6" height="16" rx="1.5" fill="url(#zMotor)" stroke="#0e2036" stroke-width=".8" transform="rotate(${i*10} ${cx} ${cy})"/>`).join("");
 g+=`<circle cx="${cx}" cy="${cy}" r="155" fill="url(#zMotor)" stroke="#0e2036" stroke-width="1.4"/><circle cx="${cx}" cy="${cy}" r="150" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="143" fill="#0d1a2a"/>`;
 /* the iron: a ring of thin sheets, and six teeth that carry the coils */
 g+=`<circle cx="${cx}" cy="${cy}" r="140" fill="url(#r_galvF)" stroke="#23282b" stroke-width="1"/><circle cx="${cx}" cy="${cy}" r="122" fill="#191e21" stroke="#0b0d0f" stroke-width="1.6"/>`+[30,90,150,210,270,330].map(d=>`<circle cx="${cx}" cy="${cy-131}" r="3.6" fill="url(#r_chromeV)" stroke="#23282b" stroke-width=".7" transform="rotate(${d} ${cx} ${cy})"/>`).join("");
 const pole=(d,k,s)=>{const i=o.a[k]*s,m=Math.abs(i),leg=o.c[k];
  return `<g transform="rotate(${d} ${cx} ${cy})">${m>.04?`<ellipse cx="${cx}" cy="${cy-101}" rx="52" ry="38" fill="url(#tlGlow)" opacity="${r1(m)}"/>`:""}<rect x="${cx-13}" y="${cy-124}" width="26" height="56" fill="url(#r_galvV)" stroke="#23282b" stroke-width=".8"/><path d="M${cx-27} ${cy-62.8}Q${cx} ${cy-73.4} ${cx+27} ${cy-62.8}L${cx+22} ${cy-76}H${cx-22}Z" fill="url(#r_galvV)" stroke="#23282b" stroke-width=".8"/>${m>.05?`<path d="M${cx-27} ${cy-62.8}Q${cx} ${cy-73.4} ${cx+27} ${cy-62.8}L${cx+22} ${cy-76}H${cx-22}Z" fill="${i>0?"#e23a2c":"#2d6be0"}" opacity="${r1(m)}"/>`:""}
   <rect x="${cx-33}" y="${cy-119}" width="66" height="38" rx="11" fill="url(#r_cuV)" stroke="#4e200c" stroke-width="1.2"/>${Array.from({length:8},(_,j)=>`<path d="M${cx-29+(j===0||j===7?4:0)} ${r1(cy-115.4+j*4.45)}H${cx+29-(j===0||j===7?4:0)}" stroke="#5e2c10" stroke-width="1" opacity=".75"/>`).join("")}<rect x="${cx-33}" y="${cy-119}" width="66" height="38" rx="11" fill="#ffd98a" opacity="${r1(m*5)/10}"/><rect x="${cx-9}" y="${cy-121}" width="18" height="42" rx="2.5" fill="${LEGC[leg]}" stroke="#000" stroke-opacity=".6" stroke-width=".8"/><path d="M${cx-6} ${cy-119}V${cy-81}" stroke="#fff" stroke-opacity=".3" stroke-width="2"/></g>`};
 g+=[[0,0,1],[180,0,-1],[120,1,1],[300,1,-1],[240,2,1],[60,2,-1]].map(q=>pole(...q)).join("");
 [[0,0],[180,0],[120,1],[300,1],[240,2],[60,2]].forEach(([d,k])=>{const t=d*Math.PI/180;g+=T(r1(cx+Math.sin(t)*100),r1(cy-Math.cos(t)*100+4.6),k+1,13,"#fff")});
 /* the rotor: aluminum bars in iron, a painted mark on it */
 g+=`<g transform="rotate(${r1(o.r)} ${cx} ${cy})"><circle cx="${cx}" cy="${cy}" r="61" fill="url(#r_galvF)" stroke="#14181a" stroke-width="1.4"/><circle cx="${cx}" cy="${cy}" r="52" fill="none" stroke="#6a757c" stroke-width="13" opacity=".35"/>${Array.from({length:18},(_,i)=>`<rect x="${cx-2.8}" y="${cy-58}" width="5.6" height="12" rx="2.6" fill="#e9eef1" stroke="#3d464b" stroke-width=".8" transform="rotate(${i*20} ${cx} ${cy})"/>`).join("")}<path d="M${cx} ${cy-20}V${cy-41}" stroke="#ffd23a" stroke-width="5" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="15" fill="url(#r_chromeV)" stroke="#23282b" stroke-width="1"/><rect x="${cx-3}" y="${cy-17}" width="6" height="7" fill="#23282b"/></g>`;
 /* where the three coils pull together */
 g+=`<g transform="rotate(${r1(o.f)} ${cx} ${cy})" opacity=".95"><path d="M${cx-6.5} ${cy}V${cy+44}H${cx+6.5}V${cy}Z" fill="#2d6be0" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><path d="M${cx-6.5} ${cy}V${cy-34}H${cx-15}L${cx} ${cy-59}L${cx+15} ${cy-34}H${cx+6.5}V${cy}Z" fill="#e23a2c" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><circle cx="${cx}" cy="${cy}" r="6" fill="#fff" stroke="#23282b" stroke-width="1"/></g>`;
 /* from the starter to the connection box */
 g+=`<rect x="0" y="108" width="24" height="144" rx="3" fill="url(#r_blackV)" stroke="#000" stroke-width=".8"/>`;
 [0,1,2].map(i=>[i,o.c.indexOf(i)]).forEach(([i,k])=>{const d=`M14 ${TY[i]}C70 ${TY[i]} 66 ${TY[k]} 126 ${TY[k]}`;g+=`<path d="${d}" fill="none" stroke="var(--paper)" stroke-width="15"/><path d="${d}" fill="none" stroke="#000" stroke-width="10.6"/><path d="${d}" fill="none" stroke="${LEGC[i]}" stroke-width="8.6"/><path d="${d}" fill="none" stroke="${LEGL[i]}" stroke-width="1.8" opacity=".8" transform="translate(0 -2)"/>`});
 g+=`<path d="M112 100L122 90H170L160 100Z" fill="url(#zMotor)" stroke="#0e2036" stroke-width=".9"/><rect x="112" y="100" width="54" height="160" rx="4" fill="url(#zMotor)" stroke="#0e2036" stroke-width="1.2"/><rect x="118" y="106" width="42" height="148" rx="3" fill="#0d1a2a"/>`;
 TY.forEach((y,i)=>{g+=`<circle cx="14" cy="${y}" r="7.5" fill="url(#r_brassF)" stroke="#4c3407" stroke-width="1"/><path d="M9.6 ${y+3.4}L18.4 ${y-3.4}" stroke="#4c3407" stroke-width="2"/>${T(12,y-13,"L"+(i+1),12.5,"#fff")}<circle cx="139" cy="${y}" r="9" fill="url(#r_brassF)" stroke="#4c3407" stroke-width="1"/><path d="M135 ${y-2.2}L139 ${y-4.6}L143 ${y-2.2}V${y+2.2}L139 ${y+4.6}L135 ${y+2.2}Z" fill="url(#r_chromeV)" stroke="#23282b" stroke-width=".7"/>${T(139,y-13,"T"+(i+1),12.5,"#fff")}`});
 return g};
const CYC=1000/60,CONN=[[0,1,2],[1,0,2],[2,0,1]],NAME=["straight","two swapped","all three moved over"],
 /* the amps of the three legs at t milliseconds, and where the coils pull */
 legs=t=>[0,1,2].map(i=>Math.cos((t/CYC-i/3)*2*Math.PI)),pull=a=>{const x=a.reduce((s,v,k)=>s+v*Math.sin(k*2*Math.PI/3),0),y=a.reduce((s,v,k)=>s+v*Math.cos(k*2*Math.PI/3),0);return Math.atan2(x,y)*180/Math.PI};
const waves=(x,y,w,h,t)=>{const X=v=>r1(x+w*v/(2*CYC)),Y=v=>r1(y+h/2-v*h/2*.94),C=["var(--ink)","var(--hot-t)","var(--cold-t)"],l=legs(t);let g=T(x,y-10,"AMPS IN THE THREE LEGS",13.5,"","start")+`<path d="M${x} ${Y(0)}H${x+w}" stroke="var(--line)" stroke-width="1.4"/>`+[0,1,2].map(k=>`<path d="M${X(k*CYC)} ${y}V${y+h}" stroke="var(--line)" stroke-width="1" opacity=".6"/>`).join("");
 C.forEach((c,i)=>{let d="";for(let k=0;k<=80;k++){const v=k/80*2*CYC;d+=`${k?"L":"M"}${X(v)} ${Y(legs(v)[i])}`}g+=`<path d="${d}" fill="none" stroke="${c}" stroke-width="2.4" stroke-linejoin="round"/>`});
 g+=`<path d="M${X(t)} ${y-4}V${y+h+4}" stroke="var(--brass)" stroke-width="2"/>`+l.map((v,i)=>`<circle cx="${X(t)}" cy="${Y(v)}" r="5" fill="${C[i]}" stroke="var(--paper)" stroke-width="2"/>`).join("");
 return g+C.map((c,i)=>`<path d="M${x+i*58} ${y+h+20}h16" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/>${T(x+22+i*58,y+h+25,"L"+(i+1),14,"","start")}`).join("")};
const turnDir=S=>S.c===1?-1:1,done1=(S,c)=>(S.did[c]||0)>=CYC*.98;
const field=WL.scene({t:"Three legs make the motor turn",label:"A 3-phase motor from its end, with the cover off",keep:[1,2],
 body:"<p>A 3-phase motor has three windings, one for each leg. The legs don't peak together but one after the other, a third of a wave apart. So the three coils pull one after the other as well, and their common pull runs around in a circle. The rotor runs after it.</p><p>The motor is drawn with only six coils here, two for each leg. The <b>big arrow</b> shows where they pull together.</p>",
 mathT:"How fast it turns",math:"<p>In 1/60 of a second the pull goes around once. That makes 60 × 60 = <b>3,600</b> turns a minute for a motor with two poles, like this one. Most have four poles, and there it goes half as fast: <b>1,800</b>.</p><p>The rotor never quite catches up. That's why the nameplate says 3,500 or 1,755 and not 3,600 or 1,800. The difference is called <b>slip</b>.</p>",
 S:()=>({t:0,c:0,did:[0,0,0],from:0,play:false}),box:w=>w?[760,366]:[452,590],
 draw(S,W,w){const c=CONN[S.c],l=legs(S.t),a=c.map(i=>l[i]),d=turnDir(S),o={c,a,f:pull(a),r:pull(c.map(i=>legs(0)[i]))+d*360*.975*S.t/CYC-30},tr=(x,y,W)=>WL.track("t",{x,y,w:W,min:0,max:33.3,step:.1,v:r1(S.t),name:"Time",text:`${r1(S.t)} milliseconds`,ticks:[[0,"0"],[CYC,"1/60 s"],[33.3,"2/60 s"]]});
  return w?`<g transform="translate(8 6)">${face(o)}</g>`+waves(522,56,212,170,S.t)+tr(522,300,212):`<g transform="translate(4 0) scale(.92)">${face(o)}</g>`+waves(20,362,396,110,S.t)+tr(20,536,396)},
 slide(k,v,S){S.play=false;if(v<=.6||v<S.from-3)S.from=v;S.t=v;if(S.from<2)S.did[S.c]=Math.max(S.did[S.c],v)},
 btns:W=>[["-","Leads"],["c0","straight",W.S.c===0],["c1","swap two",W.S.c===1],["c2","move all three over",W.S.c===2],["play",W.S.play?"Stop":"Let it turn",W.S.play||"go"]],
 press(k,W){const S=W.S;if(k==="play"){S.play=!S.play;if(S.play&&S.t>33)S.t=0;if(S.play)S.from=S.t}else{S.c=+k[1];S.t=0;S.from=0;S.did[S.c]=0;S.play=false}W.draw()},
 frame(S,W,dt){if(!S.play)return;S.t+=dt*33.3/9;if(S.t>=33.3){S.t=0;S.from=0}if(S.from<2)S.did[S.c]=Math.max(S.did[S.c],S.t);W.draw()},
 note:S=>`Leads ${NAME[S.c]}: <b>${CONN[S.c].map((l,k)=>`L${l+1} on T${k+1}`).join(", ")}</b>. ${S.t<1?"Slide the time to the right.":`The pull runs ${turnDir(S)>0?"with":"against"} the clock.`}`,
 todo:[["Take the handle under the waves and slide the time through one whole wave, up to <b>1/60 s</b>. Watch the big arrow.",W=>done1(W.S,0),["slide:t 17.2"]],
  ["Once around, with the clock.||Now <b>swap two</b> of the leads and slide again.",W=>done1(W.S,1),["btn:c1","slide:t 17.2"]],
  ["The same three waves, and it runs the other way.||What if you <b>move all three over</b> by one? Slide once more.",W=>done1(W.S,2),["btn:c2","slide:t 17.2"]]],
 end:"With the clock again. What counts is the order in which the legs come around the motor, not which leg sits where. Swap any two of them and the order is reversed. Move all three over by one, and it stays the same."});

/* ---------- 2: where to swap ---------- */
/* a pump and a fan on one panel. pa fan pu: the terminals that leg 1, 2 and 3 end up on */
const two=(o={})=>{const P=o.pa||[1,2,3],F=o.fan||[1,2,3],Q=o.pu||[1,2,3],c=n=>LC[P.indexOf(n)],l=[];
 [1,2,3].forEach(n=>l.push(`pa.L${n} d1.L${P[n-1]} ${LC[n-1]}`));[1,2,3].forEach(n=>l.push(`d1.L${n} d2.L${n} ${c(n)}`));[1,2,3].forEach(n=>l.push(`d1.T${n} m1.T${Q[n-1]} ${c(n)}`,`d2.T${n} m2.T${F[n-1]} ${c(n)}`));
 const B=WL.board(`pa panel3 0 20 Panel
d1 disc3 300 20 Pump switch
d2 disc3 610 20 Fan switch
m1 m3 290 270 Pump
m2 m3 600 270 Fan`,l.join("\n"),{pa:{v:208,amps:60,on:!o.off},m1:{hp:5,v:200,dr:"pump",top:true},m2:{hp:5,v:200,dr:"fan",top:true}},"pa 150 0,d1 60 200,d2 340 200,m1 0 420,m2 290 420",{},.1);if(o.run)B.run(o.run);return B};
const dirs=B=>["m1","m2"].map(k=>way(B.key(k).st.w||0));
const WHERE={as:["As it was",{fan:[2,1,3]}],panel:["Two swapped at the panel",{fan:[2,1,3],pa:[2,1,3]}],over:["All three of the fan moved over",{fan:[3,2,1]}],fan:["Two swapped at the fan",{fan:[1,2,3]}]};
const where=WL.step({t:"Any two will do, but not anywhere",h:430,low:.45,meter:false,near:true,make:()=>two({fan:[2,1,3],run:4}),start(W){W.w="as";W.saw={as:dirs(W.M.B)}},
 body:"<p>Which way a new motor turns nobody can tell from its numbers. You switch it on for a moment and look: that's called <b>bumping</b> it.</p><p>Here the pump is old and turns the right way. The fan is new, and it turns <b>backward</b>. It still blows some air, but much less than it should.</p><p>The power is switched off while the leads are moved, and then on again.</p>",
 mathT:"What a wrong direction does",math:"<ul><li><b>Fans</b> with curved blades still blow the right way, but only about a third of the air. Some makers say 30 to 40 %, and the motor can be overloaded.</li><li><b>Pumps</b> run at reduced capacity.</li><li><b>Scroll compressors</b> get loud and build up no pressure. For a short time it does no harm.</li><li><b>Screw compressors</b> don't pump their oil. They can be ruined within seconds.</li></ul>",
 btns:W=>[["-","Swap two"],["panel","at the panel",W.w==="panel"],["fan","at the fan",W.w==="fan"],["-","or"],["over","move all three of the fan over",W.w==="over"],["as","as it was",W.w==="as"]],up:()=>true,
 press(k,W){W.w=k;W.set(two(WHERE[k][1]),{keep:true});W.t0=W.M.B.simT},
 each(W){const d=dirs(W.M.B);if(W.M.B.simT-(W.t0||0)>2.5&&d[0]&&d[1])W.saw[W.w]=d},
 under:W=>TL.tab(["","Pump","Fan"],Object.keys(WHERE).map(k=>[WHERE[k][0],...(W.saw&&W.saw[k]?W.saw[k].map(d=>`<span class="${d==="forward"?"ok":"bad"}">${d}</span>`):["",""])]),Object.keys(WHERE).indexOf(W.w)),
 todo:[["Two leads have to change places. At the <b>panel</b> all three legs are together, so try it there.",W=>!!W.saw.panel,["btn:panel","wait 3"]],
  ["The fan is right now, and the pump turns backward. The panel feeds both of them.||Put it back, and <b>move all three of the fan over</b> by one instead.",W=>!!W.saw.over,["btn:over","wait 3"]],
  ["Still backward: the order of the legs is the same as before.||So swap two <b>at the fan</b>.",W=>!!W.saw.fan,["btn:fan","wait 3"]]],
 end:"Both are right. Swap the leads at the motor or on the load side of its own starter, and nothing else in the building notices. If <b>every</b> motor turns backward after somebody has worked on the service, it's the other way round: then two legs have to change places there."});

/* ---------- 3: the rotation tester ---------- */
const comp=(o={})=>WL.board(`pa panel3 0 30 Panel
di disc3 260 40 Disconnect
ro rot3 260 240 Rotation tester
cc cont3 460 40 Contactor C
co sc3 730 30 Compressor
sw toggle 500 280 Switch`,`pa.L1 di.L1 bk
pa.L2 di.L2 rd
pa.L3 di.L3 bl
${o.sw?"di.T1 cc.L2 bk\ndi.T2 cc.L1 rd":"di.T1 cc.L1 bk\ndi.T2 cc.L2 rd"}
di.T3 cc.L3 bl
cc.L1 ro.L1 ${o.sw?"rd":"bk"}
cc.L2 ro.L2 ${o.sw?"bk":"rd"}
cc.L3 ro.L3 bl
cc.T1 co.T1 ${o.sw?"rd":"bk"}
cc.T2 co.T2 ${o.sw?"bk":"rd"}
cc.T3 co.T3 bl
pa.L1 sw.1 or
sw.2 cc.A1 or
cc.A2 pa.N wh`,{pa:{amps:40,v:208,rev:true},cc:{v:120},sw:{in:false}},"pa 0 10,di 260 10,ro 20 250,cc 240 240,co 280 450,sw 50 470",{kind:"rtu",Tout:95,room:77,cfm:1600,air:1,ps:255,pd:255},.3);
const PRES={T:40,unit:"s",Y:420,yt:[0,200,400],yf:v=>v,lines:[["pd","var(--hot-t)","Discharge"],["ps","var(--cold-t)","Suction"]],vf:v=>Math.round(v)+" psig",title:"PRESSURE, PSIG",left:36,old:true},press=B=>TL.log(B,{on:B=>!!B.key("cc").st.in,q:{pd:B=>B.env.pd,ps:B=>B.env.ps},T:40});
const tester=WL.step({t:"Look before you start it",h:390,low:.45,meter:false,near:true,make:()=>press(comp()),
 body:"<p>With a compressor you don't want to find out by trying. A <b>rotation tester</b> on the three legs tells you beforehand in which order they come: <b>1-2-3</b> or <b>3-2-1</b>.</p><p>This scroll compressor is new. Its contactor is still out, but the tester already hangs on the three legs in front of it.</p>",
 mathT:"What the tester can and can't tell",math:"<p>It tells you the order of the legs where it is clipped on. It can't know how the windings inside the motor are connected. With compressors the maker does: T1, T2 and T3 are meant for legs in the order 1-2-3.</p><p>Many large units have a <b>phase monitor</b> built in. It does the same job all the time and keeps the contactor out if the order is wrong or a leg is missing.</p>",
 btns:W=>[["-","Two of the supply wires"],["as","as they are",!W.sw],["swap","swapped",!!W.sw]],up:()=>true,
 press(k,W){const old=W.M.B.log.run;W.sw=k==="swap";const B=press(comp({sw:W.sw}));B.log.run=old;W.set(B,{keep:true})},
 each(W){const B=W.M.B,R=B.log.run,c=B.key("co");if(R&&B.key("cc").st.in&&B.simT-R.t0>14){if(c.st.w<-.4)W.bad=true;if(c.st.w>.4)W.good=true}},
 under:W=>TL.chart(W,{...PRES,h:TL.where(140,150)}),
 todo:[["Press the <b>tester</b> and read which order it shows.",W=>!!W.looked,["part:ro"]],
  ["It lights up 3-2-1: the wrong order.||See what that does. Flip the <b>switch</b> and let the compressor run for a few seconds.",W=>!!W.bad,["knob:sw","wait 6"]],
  ["It rattles, and the two pressures stay together: it pumps nothing.||Switch it off, take the supply wires <b>swapped</b>, and start it again.",W=>!!W.good,["btn:swap","knob:sw","wait 6"]]],
 pick(h,W){if(h&&h.p&&h.p.k==="ro")W.looked=true},
 end:"Discharge goes up, suction goes down: that's how you know that a scroll turns the right way. Next time clip the tester on first. And swap the <b>supply wires</b> where they come in, never the wires inside a unit: the factory has put all of its motors in the same order."});

/* ---------- the reversing starter of the next steps ----------
 lock: which interlocks it has, a string with b the buttons, c the contacts 21-22, m the mechanical one. mo cls dr amps as in the first lesson.
 The line of coil F is yellow, that of coil R purple, so that one can follow them */
const FRW=`pa.L1 cf.L1 bk
pa.L2 cf.L2 rd
pa.L3 cf.L3 bl
cf.L1 cr.L1 bk
cf.L2 cr.L2 rd
cf.L3 cr.L3 bl
cf.T1 ol.L1 bk
cf.T2 ol.L2 rd
cf.T3 ol.L3 bl
cr.T1 ol.L3 bk
cr.T2 ol.L2 rd
cr.T3 ol.L1 bl
ol.T1 mo.T1 bk
ol.T2 mo.T2 rd
ol.T3 mo.T3 bl
`,FRC=(b,c)=>`pa.L1 st.S1 or
${b?"st.S2 st.R1 or\nst.R1 st.F1 or\nst.R2 st.F3 ye\nst.F2 st.R3 pu":"st.S2 st.R3 or\nst.R3 st.F3 or"}
st.F3 cf.13 ye
cf.14 st.F4 ye
st.R3 cr.13 pu
cr.14 st.R4 pu
${c?"st.F4 cr.21 ye\ncr.22 cf.A1 ye\nst.R4 cf.21 pu\ncf.22 cr.A1 pu":"st.F4 cf.A1 ye\nst.R4 cr.A1 pu"}
cf.A2 cr.A2 wh
cr.A2 ol.95 wh
ol.96 pa.N wh`,FRP=`pa panel3 0 20 Panel
cf cont3 270 20 Contactor F
cr cont3 520 20 Contactor R
ol ol3 270 240 Overload relay
mo m3 -20 260 Fan motor
st sta3 620 240 Station`,FRS="pa 0 10,cf 250 10,cr 250 200,ol 262 400,st 50 190,mo -14 450";
const fr=(o={})=>{const k=o.lock==null?"c":o.lock,has=x=>k.includes(x),mi=has("m"),B=WL.board(FRP,FRW+FRC(has("b"),has("c")),{pa:{v:208,amps:o.amps||40},cf:{v:120,mi},cr:{v:120,mi},ol:{dial:15.4,cls:o.cls||10},mo:{hp:5,v:200,dr:o.dr||"fan",...o.mo}},FRS,{},.5);
 if(o.run){TL.press(B,"st","fwd");B.run(o.run);B.msgs=[]}return B};
const inF=B=>!!B.key("cf").st.in,inR=B=>!!B.key("cr").st.in,leg=(B,n=1)=>B.iOf(B.key("ol"),"h"+n),spd=B=>B.key("mo").st.w||0;

/* ---------- 4: two contactors ---------- */
const both=WL.step({t:"Two contactors swap two legs",h:430,low:.45,make:()=>fr({lock:"cm"}),
 body:"<p>Some motors have to turn both ways. The fan of a cooling tower turns backward for a few minutes to melt ice off, a hoist goes up and down.</p><p>Such a motor gets two contactors, <b>F</b> and <b>R</b>, and one overload relay. At the top both get the same three legs. Below, F leads them straight on, and R crosses two of them. Find out which.</p>",
 mathT:"Why one overload relay is enough",math:"<p>Only one of the two contactors is ever in, and the amps of both go through the same three heaters on their way to the motor. The contact of the relay lies behind both coils, so a trip stops either direction.</p>",
 todo:[["Press <b>FORWARD</b>. Then read the volts from <b>L1</b> at the top of contactor F to <b>T1</b> at the motor.",W=>!!W.got("v","cf.L1","mo.T1",r=>r.on&&r.x<5&&inF(W.M.B)),["knob:st.0","wait 1","v cf.L1 mo.T1"]],
  ["0 V: it's one and the same leg.||Press <b>STOP</b>, then <b>REVERSE</b>, and read between the same two points again.",W=>!!W.got("v","cf.L1","mo.T1",r=>r.on&&r.x>180&&inR(W.M.B)),["knob:st.2","wait .6","knob:st.1","wait 1","v cf.L1 mo.T1"]],
  ["208 V: now another leg sits on T1.||Where has L1 gone? Read from L1 to <b>T3</b>.",W=>!!W.got("v","cf.L1","mo.T3",r=>r.on&&r.x<5&&inR(W.M.B)),["v cf.L1 mo.T3"]]],
 end:"Contactor R puts L1 on T3 and L3 on T1. L2 stays where it is. Two legs have changed places, so the fan turns backward."});

/* ---------- 5: both in ---------- */
const BANG=(x,y)=>{WL.defs();return `<ellipse cx="${x}" cy="${y}" rx="34" ry="20" fill="#120d0a" opacity=".5"/><g class="fl"><circle cx="${x}" cy="${y}" r="58" fill="url(#wsBang)"/><path d="M${x} ${y-60}l9 40 38 -22 -22 36 45 7 -45 10 23 36 -39 -22 -9 43 -10 -43 -38 22 22 -36 -44 -10 44 -7 -22 -36 38 22Z" fill="#fff3a8" stroke="#ffb12e" stroke-width="2"/></g>`};
const supply=B=>Math.max(...[1,2,3].map(n=>B.amps(WX.mWire(B,"pa.L"+n,"cf.L"+n))));
/* the flash when the breaker opens, and the amps that opened it */
const guard=(W,B,f)=>{let shot=false;B.each=()=>{const p=B.key("pa");if(!shot&&!p.st.on){shot=true;const c=B.key("cr");TL.over(W,BANG(c.x+70,c.y+105));f(p.st.was||0)}return false};return B};
const crash=WL.step({t:"Never both at once",h:430,low:.45,meter:false,near:true,make:()=>fr({lock:""}),start(W){W.set(guard(W,fr({lock:""}),a=>{W.boom=a}),{keep:true})},
 body:"<p>Follow L1 and L3 through both contactors, and you see the danger. Below them they meet on the same screws of the overload relay. As long as only one contactor is in, that's fine. With both of them in, two legs touch each other.</p><p>On this starter somebody has taken out everything that prevents it. Try here what you must never do on a real one.</p>",
 btns:W=>[["push","Push R in by hand","go"],["new","New starter"]],up:()=>true,
 press(k,W){if(k==="new"){TL.over(W);W.boom=0;W.set(guard(W,fr({lock:""}),a=>{W.boom=a}),{keep:true});return}const c=W.M.B.key("cr");if(!WX.isOn(W.M.B)){W.BN.say("The breaker is off. Take a new starter first.");return}c.st.push=true;W.M.B.changed();if(!inF(W.M.B))W.M.B.after(1.2,C=>{C.key("cr").st.push=false;C.changed()})},
 each(W){if(inF(W.M.B)&&leg(W.M.B)>1&&spd(W.M.B)>.9)W.run=supply(W.M.B)},
 under:W=>TL.tab(["","The most amps in a leg","The breaker"],[["Only F is in",W.run?`<b>${A(W.run)}</b>`:"",W.run?"stays on":""],["F and R are in",W.boom?`<b>${A(W.boom)}</b>`:"",W.boom?`<span class="bad">trips at once</span>`:""]],W.boom?1:0),
 todo:[["Press <b>FORWARD</b> and let the fan come up to speed.",W=>!!W.run,["knob:st.0","wait 3"]],
  ["Now somebody pushes the armature of contactor R in with a screwdriver: press <b>Push R in by hand</b>.",W=>!!W.boom,["btn:push"]]],
 end:W=>`${A(W.boom)}. L1 came down through F, L3 through R, and at the overload relay they met. Contacts can weld or burn off from that, so neither contactor can be trusted any more. That's why a reversing starter has interlocks, and more than one.`});

/* ---------- 6: the interlocks ---------- */
const LOCK={b:["Buttons","Each button opens the line of the other coil"],c:["Contacts 21-22","The other contactor opens the line of the coil"],m:["Mechanical","A lever blocks the other armature"]},
 SLIP={rev:"REVERSE pressed while it runs forward",weld:"F has welded, then REVERSE",push:"Somebody pushes R in by hand"},SHORT={rev:"REVERSE pressed",weld:"F welded",push:"R pushed in"};
const SAY={over:["ok","changes over"],stay:["ok","R stays out"],short:["bad","a short"]};
/* what goes wrong on a starter that runs forward. f(result) once it is clear how it ended */
const slip=(B,k)=>{if(k==="weld"){B.key("cf").st.weld=true;B.changed()}if(k==="push"){const c=B.key("cr"),d=WX.T.cont3.do[0];d[1](c,B);B.changed()}else TL.press(B,"st","rev",.7)};
const ends=B=>!B.key("pa").st.on?"short":inR(B)?"over":"stay";
const lockB=(W,l,m)=>{const B=fr({lock:l,run:4}),t0=B.simT;let told=false;B.after(.8,C=>slip(C,m));guard(W,B,()=>{});const g=B.each;B.each=()=>{g();if(!told&&(B.simT-t0>2.4||!B.key("pa").st.on)){told=true;(W.res||(W.res={}))[l+m]=ends(B)}return false};return B};
const locks=WL.step({t:"Three locks, and what each one can't do",h:430,low:.45,meter:false,near:true,make:()=>fr({lock:"b",run:4}),start(W){W.l="b"},
 body:"<p>There are three ways to keep R out while F is in:</p><ul><li><b>Buttons:</b> each button has a second contact that opens the line of the other coil.</li><li><b>Contacts 21-22:</b> each contactor has a contact that is closed while it is out. The other coil gets its voltage through it.</li><li><b>Mechanical:</b> a lever between the two contactors. If one is in, the other can't move. On a schematic it's the dashed line between the two coils.</li></ul><p>Take one lock at a time and see what it holds.</p>",
 mathT:"If the lever holds everything, why the contacts?",math:"<p>Because of the coil. If R gets voltage while the lever blocks it, its armature can't close. A coil like that draws about eight times its amps and burns out if it goes on. The contacts 21-22 never let it come to that.</p><p>And a lever can wear out, or be left off when somebody replaces a contactor.</p><p>Can 21-22 close although one of the big contacts sticks? On a contactor with <b>mirror contacts</b> it can't, the maker promises that. On an old one don't count on it: after a weld check all three poles with ohms, power off.</p>",
 btns:W=>[["-","Lock"],...["b","c","m"].map(k=>[k,LOCK[k][0],W.l===k]),["-","What goes wrong"],...["rev","weld","push"].map(k=>[k,SHORT[k],W.m===k])],up:()=>true,
 press(k,W){TL.over(W);if(LOCK[k]){W.l=k;W.m="";W.set(fr({lock:k,run:4}),{keep:true})}else{W.m=k;W.set(lockB(W,W.l,k),{keep:true})}},
 under:W=>{const r=W.res||{};return TL.tab(["",...["rev","weld","push"].map(m=>SHORT[m])],["b","c","m"].map(l=>[LOCK[l][0],...["rev","weld","push"].map(m=>r[l+m]?`<span class="${SAY[r[l+m]][0]}">${SAY[r[l+m]][1]}</span>`:"")]),["b","c","m"].indexOf(W.l))},
 todo:[["This starter only has its <b>buttons</b>. The fan runs forward, and somebody presses REVERSE without STOP: press <b>REVERSE pressed</b>.",W=>!!(W.res||{}).brev,["btn:rev","wait 2"]],
  ["The button first lets go of F and then pulls R in. That's handy.||But what if the contacts of F have welded together? Press <b>F welded</b>.",W=>!!W.res.bweld,["btn:weld","wait 2"]],
  ["The button did open the line of F. F just didn't care.||Take the <b>contacts 21-22</b> and try the same.",W=>!!W.res.cweld,["btn:c","btn:weld","wait 2.4"]],
  ["F is stuck in, so its contact 21-22 stays open and R gets no voltage.||Now somebody pushes <b>R in</b> by hand.",W=>!!W.res.cpush,["btn:push","wait 2"]],
  ["A hand needs no voltage. Only the <b>mechanical</b> lock is left.",W=>!!W.res.mpush,["btn:m","btn:push","wait 2.4"]]],
 end:"R doesn't move. So a good reversing starter has the lever <b>and</b> the contacts 21-22. The buttons come on top, so that you can change direction without STOP. Never bridge 21-22 because \"it runs without it\"."});

/* ---------- 7: straight over ---------- */
const PLUG={dr:"tower",cls:20},over=B=>TL.log(B,{on:inR,q:{a:B=>leg(B),h:B=>B.key("ol").st.h/1.44*100,n:B=>Math.round(spd(B)*1800)},T:10,jump:15,step:3});
const plug=WL.step({t:"Give it time to stop",h:430,low:.45,meter:false,near:true,make:()=>over(fr({...PLUG,lock:"bc",run:40})),
 body:"<p>The interlocks allow you to go straight from forward to reverse. But should you?</p><p>The fan still turns forward when the field already runs backward. The motor has to brake the heavy wheel first and then speed it up again, and all that time it takes even more amps than at a normal start. That's called <b>plugging</b>.</p>",
 mathT:"What makers of cooling towers want",math:"<p>One wants <b>two minutes</b> between forward and reverse. Another wants the fan to come to a <b>full stop</b> first. Both also limit how often a motor may start in an hour. So on such starters a timer keeps the second contactor out until the fan stands still.</p>",
 btns:W=>[["again","Run it forward again"],["wait","Wait until it stands still"]],up:()=>true,
 press(k,W){const B=W.M.B;if(k==="again"){const C=TL.carry(B,over(fr({...PLUG,lock:"bc",run:40})));W.again=true;W.set(C,{keep:true})}else{if(inF(B)||inR(B)){W.BN.say("Press STOP first.");return}W.S.speed=20;W.slow=true}},
 each(W){const B=W.M.B,R=B.log.run;if(W.slow&&Math.abs(spd(B))<.02){W.slow=false;W.S.speed=1}if(R&&inR(B)&&spd(B)<-.93){const t=B.simT-R.t0,w=R.p[0][3];if(w>1000&&!W.hard)W.hard=t;if(Math.abs(w)<300&&!W.soft)W.soft=t}},
 under:W=>TL.pair(W,{title:"AMPS IN L1 FROM THE MOMENT R PULLS IN",T:10,unit:"s",Y:130,yt:[0,60,120],lines:[["a","var(--lsC)",""]],vf:A,old:true,h:TL.where(110,136),left:36},{title:"SPEED, TURNS A MINUTE",T:10,unit:"s",Y:1800,lo:-1800,yt:[-1800,0,1800],yf:v=>v.toLocaleString("en-US"),lines:[["n","var(--lsB)",""]],vf:v=>Math.round(v).toLocaleString("en-US"),old:true,h:TL.where(116,136),left:52}),
 todo:[["The fan runs forward at full speed. Press <b>REVERSE</b>, straight away.",W=>!!W.hard,["knob:st.1","wait 9"]],
  [W=>`About 120 A for ${(W.hard||7.5).toFixed(1)} seconds.||Now the other way: <b>Run it forward again</b>, press <b>STOP</b>, and <b>Wait until it stands still</b>.`,W=>!!W.again&&Math.abs(spd(W.M.B))<.02,["btn:again","knob:st.2","btn:wait","wait 5"]],
  ["Now press <b>REVERSE</b>.",W=>!!W.soft,["knob:st.1","wait 5"]]],
 end:W=>`${W.soft.toFixed(1)} seconds in place of ${W.hard.toFixed(1)}. Straight over, the motor and its wiring carry the high amps more than twice as long, the shaft and the belts get a hard jolt, and the overload relay is close to tripping. So let it run out, or let a timer see to it.`});

/* ---------- tasks ---------- */
const shuffle=l=>l.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
/* which way? the legs cross at one or two places on their way to the motor */
const PERMS=[[1,2,3],[2,1,3],[1,3,2],[3,2,1],[2,3,1],[3,1,2]],odd=p=>[[2,1,3],[1,3,2],[3,2,1]].some(q=>q.join()===p.join());
const cross=(p,q)=>{const l=[],at=n=>LC[p.indexOf(n)];[1,2,3].forEach(n=>l.push(`pa.L${n} di.L${p[n-1]} ${LC[n-1]}`));[1,2,3].forEach(n=>l.push(`di.T${n} mo.T${q[n-1]} ${at(n)}`));
 return WL.board("pa panel3 0 20 Panel\ndi disc3 330 20 Disconnect\nmo m3 310 300 Fan motor",l.join("\n"),{pa:{v:208,amps:40,on:false},mo:{hp:5,v:200,dr:"fan",top:true}},"pa 0 10,di 290 20,mo 100 320",{},.1)};
let dealt=[];
const which=WL.rounds({n:5,h:400,low:.45,meter:false,power:false,end:"All five right. Count the swaps: one turns it around, two bring it back. And three leads that have all moved over by one count as none.",
 make(i){if(!i){const o=PERMS.filter(odd),e=PERMS.slice(4),any=()=>WX.pick(PERMS);dealt=shuffle([[PERMS[0],WX.pick(o)],[WX.pick(o),WX.pick(o)],[WX.pick(e),PERMS[0]],[WX.pick(o),WX.pick(e)],[any(),any()]])}
  const [p,q]=dealt[i],back=odd(p)!==odd(q),on=[1,2,3].map(t=>p.indexOf(q.indexOf(t)+1)+1),list=on.map((l,k)=>`L${l} on T${k+1}`).join(", "),moved=on.filter((l,k)=>l!==k+1).length;
  return {B:cross(p,q),kind:"opts",q:"Which way will it turn?",opts:[["forward","Forward"],["backward","Backward"]],ask:"With L1 on T1, L2 on T2 and L3 on T3 this fan turns forward. Follow the three legs from the panel to the motor. Which way will it turn?",hold:"The power is off. Say first which way it will turn.",hint:"Write down which leg arrives at T1, T2 and T3. The orders 1-2-3, 2-3-1 and 3-1-2 all turn it forward.",
   right:v=>v===(back?"backward":"forward")||(back?"Follow the colors once more. Has the order of the legs stayed the same?":"Something does cross here. But is the order at the motor still 1-2-3, 2-3-1 or 3-1-2?"),
   why:`${list}. ${!moved?odd(p)?"Two were swapped at the disconnect and once more at the motor, so everything is back where it belongs.":"Everything is where it belongs.":moved===2?"Two legs have changed places, so it turns backward.":"All three have moved over by one, and the order is the same. It turns forward."}`,
   start(W){W.S.run=true},after(W){const B=W.M.B;B.after(.5,C=>{C.key("pa").st.on=true;C.changed()})}}}});
/* what happens? the learner has to read which interlocks a starter has */
const ASKS={rev:"The fan runs forward. Somebody presses <b>REVERSE</b> without pressing STOP first.",weld:"The fan runs forward, but the contacts of <b>F have welded</b> together. Now somebody presses <b>REVERSE</b>.",push:"The fan runs forward. Somebody pushes the armature of <b>R</b> in with a screwdriver."},
 ENDS=[["stay","R stays out"],["over","F lets go, and R pulls in"],["short","A short, and the breaker trips"]];
const outcome=(l,m)=>{const C=fr({lock:l,run:4});slip(C,m);C.changed();C.tick(.6);return ends(C)};
const REASON=(l,m,r)=>{const b=l.includes("b"),c=l.includes("c"),k=l.includes("m");
 if(r==="over")return `The REVERSE button opens the yellow line of F first. F lets go${c?", its contact 21-22 closes,":""} and then R pulls in.`;
 if(r==="stay")return m==="push"?"The lever between the two contactors holds R out, whoever pushes.":c?`The purple line goes through 21-22 of contactor F. ${m==="weld"?"F is stuck in, so this contact stays open":"As long as F is in, this contact is open"}, and the coil of R gets no voltage.`:"The coil of R does get its voltage and pulls, but the lever between the two contactors blocks it. It buzzes and gets hot.";
 return m==="push"?`${c?"The contact 21-22 only keeps voltage away from the coil. A hand needs none.":b?"The buttons only keep voltage away from the coils. A hand needs none.":"Nothing holds R out."} Only a lever between the two could have stopped it.`:m==="weld"?`${b?"The button did open the line of F, but F was stuck.":"Nothing in the purple line asks whether F is in."} R pulled in, and L1 met L3.`:"No contact of F lies in the purple line, no button opens the yellow one, and there's no lever. So R pulled in while F was still in."};
const what=WL.rounds({n:5,name:"Starter",h:440,low:.4,meter:false,power:false,end:"All five right. Contacts 21-22 and a lever belong on every reversing starter, and buttons with two contacts are handy on top of that.",
 make(i){if(!i){const all=[];["","b","c","m","bc"].forEach(l=>["rev","weld","push"].forEach(m=>all.push([l,m,outcome(l,m)])));const of=r=>shuffle(all.filter(q=>q[2]===r)),s=of("short"),t=of("stay");dealt2=shuffle([of("over")[0],s[0],s.find(q=>q[1]!==s[0][1]),t[0],t.find(q=>q[1]!==t[0][1])])}
  const [l,m,r]=dealt2[i];return {B:fr({lock:l,run:4}),kind:"opts",q:"What happens?",opts:ENDS,ask:ASKS[m]+" Look at this starter: which interlocks does it have?",hold:"Say first what will happen. Then it happens here.",hint:"Follow the purple line from the REVERSE button to the coil of R, and the yellow one to the coil of F. The view <b>Schematic</b> shows it more clearly. A lever between the two contactors is a dashed line from F to R there, and a red zigzag on both of them on the board.",
   right:v=>v===r||(r==="short"?v==="over"?m==="weld"?"F has welded together. Can a button still make it let go?":"What makes F let go here?":"What is there to keep R out? Look at the purple line.":r==="stay"?v==="short"?"Look again. Something keeps R out.":"What would make F let go here?":v==="stay"?"The REVERSE button has a second contact. In which line does it lie?":"Which contact of the REVERSE button moves first, and what does it open?"),
   why:REASON(l,m,r),start(W){TL.over(W);W.S.speed=1},after(W){const B=guard(W,W.M.B,()=>{});B.after(.7,C=>slip(C,m))}}}});
let dealt2=[];
/* where do you swap? */
const SPOT={panel:[{pa:[2,1,3]},"Two leads at the panel"],pump:[{pu:[2,1,3]},"Two leads at the pump"],fan:[{fan:[2,1,3]},"Two leads at the fan"],none:[{fan:[2,3,1]},"Nowhere, both are right"]};
const spot=WL.rounds({n:4,name:"Building",h:430,low:.45,meter:false,end:"All four right. One motor backward: swap at that motor. Everything backward: swap where all of them get their power.",
 make(i,used){if(!i)used.push(...shuffle(["panel","pump","fan","none"]));const k=used[i],B=two({...SPOT[k][0],run:4}),d=dirs(B);
  return {B,kind:"opts",q:"Where do you swap two leads?",opts:["panel","pump","fan","none"].map(q=>[q,SPOT[q][1]]),ask:`${["Somebody has worked in this building, and it has been switched on again.","After the weekend both motors run again.","An electrician has just left, and the power is back."][i%3]} The pump turns <b>${d[0]}</b>, the fan turns <b>${d[1]}</b>.`,
   right:v=>v===k||(k==="none"?"Why swap anything? Look which way the two turn.":v==="none"?"Look which way the two turn.":k==="panel"?"Then one of them is right, and the other one still turns backward.":v==="panel"?"Then the other motor turns backward.":"This one turns the right way already."),
   why:k==="panel"?"Both turn backward, so two legs have changed places before the wires split up. One swap there puts both right, and everything else on this panel too.":k==="none"?"Both turn forward, although the leads of the fan look mixed up. All three have moved over by one, and that changes nothing.":`Only the ${k} is wrong. Behind its own switch a swap touches nothing else.`,
   after(W){if(k!=="none"){W.set(two({}),{keep:true})}}}}});
/* wire it */
const {jOn,jTap,jIn,jHold,jMot,jBad,jSet}=WX,WIRE=WX.jobMade({ask:"The three legs, the line to STOP and the way back to N are wired. Wire the rest: <b>FORWARD</b> and <b>REVERSE</b> each hold their own contactor in, and <b>STOP</b> stops both. These two contactors have no lever between them, so use their contacts <b>21-22</b> to keep one out while the other is in.",
 parts:FRP,st:{pa:{v:208,amps:40},cf:{v:120},cr:{v:120},ol:{dial:15.4,cls:10},mo:{hp:5,v:200,dr:"fan"}},given:FRW+"pa.L1 st.S1 or\ncf.A2 cr.A2 wh\ncr.A2 ol.95 wh\nol.96 pa.N wh",
 sol:FRC(false,true).split("\n").filter(s=>!/^pa\.L1|^c[fr]\.A2|^ol\.96/.test(s)),
 tests:[["Press FORWARD and let go",B=>{const t=jHold(B,"fwd","cf",4,"FORWARD")||jMot(B,{n:"The fan",cc:"cf"});return t?[false,t]:[true,"F holds itself in, and the fan turns forward."]}],
  ["Press REVERSE and let go",B=>{const t=jHold(B,"rev","cr",4,"REVERSE")||jMot(B,{n:"The fan",cc:"cr",back:true});return t?[false,t]:[true,"R holds itself in, and the fan turns backward."]}],
  ["Press REVERSE while it turns forward",B=>{jOn(B);B.run(1);jTap(B,"fwd",3);if(!jIn(B,"cf"))return [false,"F doesn't hold itself in yet."];let two=false;B.key("st").st.in="rev";B.changed();for(let i=0;i<20;i++){B.run(.05);if(jIn(B,"cf")&&jIn(B,"cr"))two=true}B.key("st").st.in=false;B.changed();B.run(.5);const t=jBad(B);return two||t?[false,"Both contactors are in at the same time: L1 meets L3. "+(t||"")]:[true,jIn(B,"cf")?"Nothing happens. F has to drop out first.":"F lets go before R pulls in."]}],
  ["R is stuck in, press FORWARD",B=>{jOn(B,false);jSet(B,"cr",{weld:true});jOn(B);B.run(.3);B.key("st").st.in="fwd";B.changed();B.run(.5);const i=jIn(B,"cf"),t=jBad(B);return i||t?[false,"F pulls in although R is still in. "+(t||"Its coil has to go through the closed contact 21-22 of R.")]:[true,"The open contact 21-22 of R keeps F out."]}],
  ["Press STOP",B=>{for(const [b,c] of [["fwd","cf"],["rev","cr"]]){jOn(B);B.run(1);jTap(B,b,2);if(!jIn(B,c))return [false,`${B.key(c).label} doesn't hold itself in yet.`];jTap(B,"stop",40);if(jIn(B,c))return [false,`STOP doesn't stop ${B.key(c).label}.`]}return [true,"It stops both."]}]],
 hints:["Think of two start and stop circuits that share one STOP: from S2 to the 3 of both buttons.","Behind its button each line goes through 21-22 of the <b>other</b> contactor, and then to A1.","FORWARD 4, 21 of R, 22 of R, A1 of F. REVERSE 4, 21 of F, 22 of F, A1 of R.","The holding contacts go around their own button: from its 3 to 13, and from 14 back to its 4."],
 done:"If a contactor welds shut, its 21-22 stays open and the other one can't pull in. Real reversing starters have a lever between the two on top of that."});

window.LESSON={id:"tph-reversing",sec:"3-Phase Motor Control",secHref:"/threephase/",title:"Reversing and interlocks",lead:"Swap two leads and a 3-phase motor turns the other way. A reversing starter does it with two contactors that must never be in together.",
 steps:[field,where,tester,both,crash,locks,plug],see:WL.see({k:"rev",intro:"The starter of a cooling tower fan, on 480 V. Light up the two power circuits and see where the legs cross. Then try what goes wrong."}),
 tryIntro:"Say which way a motor turns, read what a starter will do, find the right place to swap, wire the interlocks, and take a service call.",
 tasks:[{t:"Which way?",intro:"The legs cross on their way to the motor, once, twice or not at all.",mount:which},
  {t:"What happens?",intro:"Five reversing starters, and each has other interlocks. Read the wires first.",mount:what},
  {t:"Where do you swap?",intro:"A pump and a fan on the same panel. Put them right, and don't spoil what is right already.",mount:spot},
  {t:"Wire the interlocks",intro:"Two contactors, three buttons, and never both in.",mount:WL.job({J:WIRE,h:460,small:FRS})},
  {t:"Service call",intro:"A cooling tower fan on 480 V that has to run both ways.",mount:WL.call({from:["revB poleR","revA ncF","revC weldF","revA rbF","revC spW","revA coilR","revA jamR"],h:560})}],
 job:WX.nb(`<p>Two things bring you here: a new motor that may turn the wrong way, and a reversing starter that doesn't change direction.</p>
<h3>A new motor</h3>
<ol><li><b>Before you take the old one off,</b> mark its leads and look which way it turned. Most fans and pumps have an arrow on the housing.</li>
<li><b>With a compressor, clip a rotation tester on first.</b> A screw compressor can be ruined within seconds. A scroll stands it for a short time, but why find out?</li>
<li><b>Bump the others:</b> switch on and off again within a second, and watch the shaft as it runs out. Hands, tools and loose sleeves stay away from the belt.</li>
<li><b>Wrong way?</b> Lock it out, check that all three legs are dead, and swap any two leads at the motor or below its own starter. On a packaged unit swap the supply wires where they come in, not the factory's wiring.</li>
<li><b>Look again,</b> and clamp the legs while it runs.</li></ol>
<h3>How a backward machine gives itself away</h3>
<div class="wbTs"><table class="wbTb"><tr><th>Machine</th><th>What you notice</th></tr>
<tr><td>Fan with curved blades</td><td>It blows the right way, but only about a third of the air. The motor may be overloaded</td></tr>
<tr><td>Pump</td><td>It runs, but moves much less water</td></tr>
<tr><td>Scroll compressor</td><td>Loud, few amps, and suction and discharge pressure stay together. After some minutes its protector opens</td></tr>
<tr><td>All motors in the building</td><td>They all turn backward at once: two legs have changed places at the service or at the transformer</td></tr></table></div>
<h3>When a reversing starter fails</h3>
<div class="wbTs"><table class="wbTb"><tr><th>What it does</th><th>Where to look</th></tr>
<tr><td>Forward is fine, in reverse nothing moves</td><td>Hold REVERSE and follow its line: the button, 21-22 of F, the coil of R</td></tr>
<tr><td>In reverse it hums and trips</td><td>R only passes two legs. Read the volts across each of its three contacts while it is in</td></tr>
<tr><td>No button does anything</td><td>A contactor has welded, and its interlock keeps the other one out. Switch off at the disconnect</td></tr>
<tr><td>The breaker trips when it changes over</td><td>Both were in for a moment. Look at both contactors, the lever and 21-22 before it goes back on</td></tr></table></div>
<h3>Stay safe</h3>
<ul><li><b>Never bridge 21-22,</b> and never push an armature in by hand. With the other contactor in, that is a dead short in front of your face.</li>
<li><b>After a short between the legs</b> don't trust either contactor. Read each pole with ohms, power off and the wires pulled.</li>
<li><b>Let it stand still first.</b> One maker of cooling towers wants two minutes between forward and reverse, another one a full stop.</li>
<li><b>After work on the service</b> check the order of the legs before the first compressor starts.</li></ul>
<h3>Mistakes that cost time</h3>
<ul><li><b>Swapping at the main panel for one motor.</b> Now all the others turn backward.</li>
<li><b>Moving all three leads over by one.</b> The order stays the same, and so does the direction.</li>
<li><b>Crossing the legs above and below contactor R.</b> Two swaps cancel each other out, and it turns forward again.</li>
<li><b>Leaving it to the program.</b> A controller with one output for F and one for R still needs 21-22 in both lines. A stuck output or a hand switch gets past any program.</li></ul>`),
 sources:[["The Engineering Mindset: induction motor basics","https://theengineeringmindset.com/induction-motor-basics/"],["The Engineering Mindset: how electric motors work","https://theengineeringmindset.com/how-electric-motors-work/"],
  ["BCcampus, Basic Motor Control: forward and reverse starters","https://opentextbc.ca/basicmotorcontrol/chapter/forward-reverse-starters/"],["BCcampus, Basic Motor Control: button interlocks and plugging","https://opentextbc.ca/basicmotorcontrol/chapter/forward-reverse-control-circuits/"],
  ["Control.com: mechanical and electrical interlocks, welded contacts, delays","https://control.com/industry-articles/reversing-motor-contactors-interlocking-methods-that-prevent-short-circuits/"],
  ["Schneider Electric: mirror contacts","https://www.se.com/uk/en/faqs/FA136111"],
  ["Fluke: why you check the rotation before you hook up a motor","https://www.fluke.com/en-us/learn/blog/motors-drives-pumps-compressors/dont-run-it-backwards"],
  ["Bard: a 3-phase scroll that turns backward, and where to swap","https://www.manualslib.com/manual/1102054/Bard-Wa4842.html?page=17"],
  ["Copeland AE4-1303, scroll compressors from 7 to 15 tons","https://emerson.com/documents/commercial-residential/7-to-15-ton-zr-kc-zp-kc-copeland-scroll-compressors-en-us-160782.pdf"],
  ["Fantech: fans that turn the wrong way","https://www.fantech.com.au/images/PDF/Catalogue/Fan%20Trouble%20Shooting.pdf"],
  ["Grundfos CR: reduced capacity from wrong rotation","https://www.manualslib.com/manual/1456791/Grundfos-Cr.html?page=22"],
  ["SPX Marley: two minutes between changes of direction","https://manualsonline.com/manuals/mfg/spx/05116e.html?p=12"],
  ["BAC: full stop before the fan is reversed, six starts an hour","https://baltimoreaircoil.com/download_api_endpoint/338/s5000_om_20200806.pdf"],
  ["Technical Safety BC: a starter pushed in with a screwdriver catches fire","https://www.technicalsafetybc.ca/regulatory-resources/incident-investigations/motor-controllers-components-catch-fire-and-melt-during-testing-fan"]]};
})();
