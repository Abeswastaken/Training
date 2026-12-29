/* ============ Lesson: Starters and overloads ============ */
(()=>{
const T=TL.t,A=v=>(v<20?v.toFixed(1):Math.round(v).toLocaleString("en-US"))+" A";
/* ---------- the starter of most steps: a 5 hp motor on a 208Y/120 V panel. The coil gets its 120 V straight from L1 and N ----------
 o: hp dr mo the motor, dial cls the relay, amps the breaker, ctl "ss" a START/STOP station, "sw" a switch, run it has been running for so many seconds */
const POWER="pa.L1 cc.L1 bk\npa.L2 cc.L2 rd\npa.L3 cc.L3 bl\ncc.T1 ol.L1 bk\ncc.T2 ol.L2 rd\ncc.T3 ol.L3 bl\nol.T1 mo.T1 bk\nol.T2 mo.T2 rd\nol.T3 mo.T3 bl\n",
 STATION="pa.L1 st.1 or\nst.2 st.3 or\nst.4 cc.A1 or\nst.3 cc.13 or\ncc.14 cc.A1 or\ncc.A2 ol.95 wh\nol.96 pa.N wh",SWITCH="pa.L1 sw.1 or\nsw.2 cc.A1 or\ncc.A2 ol.95 wh\nol.96 pa.N wh";
const unit=(o={})=>{const sw=o.ctl==="sw",B=WL.board(`pa panel3 0 30 Panel
cc cont3 340 20 Contactor M
ol ol3 340 210 Overload relay
mo m3 10 230 ${o.dr==="fan"?"Fan":"Pump"} motor
${sw?"sw toggle 650 60 Fan switch":"st sta2 640 50 Station"}`,POWER+(sw?SWITCH:STATION),{pa:{v:208,amps:o.amps||40},cc:{v:120},ol:{dial:o.dial||15.4,cls:o.cls||10,...o.ol},mo:{hp:5,v:200,dr:o.dr||"pump",...o.mo},...(sw?{sw:{in:!!o.on}}:{})},`pa 0 10,cc 252 10,ol 252 195,${sw?"sw":"st"} 50 185,mo -14 350`,{},.5);
 if(o.run){TL.press(B,"st","start");B.run(o.run);B.msgs=[]}return B};
const inn=B=>!!B.key("cc").st.in,trip=B=>!!B.key("ol").st.trip,leg=(B,n=1)=>B.iOf(B.key("ol"),"h"+n);

/* ---------- 1: three parts, three jobs ---------- */
const CASE={ok:"Everything in order",jam:"Jam the pump",short:"Short two leads"};
const one=W=>W.did||(W.did={});
const three=WL.step({t:"Three parts, three jobs",make:()=>unit(),h:390,low:.5,near:true,
 body:"<p>Between the panel and a 3-phase motor there are three things that can open the circuit. Each one has a job of its own:</p><ul><li><b>Breaker or fuses:</b> they stop a <b>short</b>. That's a thousand amps and more, and it has to be over at once.</li><li><b>Contactor:</b> it switches the motor on and off. It does what its coil tells it and knows nothing about amps.</li><li><b>Overload relay:</b> all three legs go through it. It feels when the motor takes too many amps for too long, and stops it.</li></ul><p>A contactor and an overload relay together are a <b>motor starter</b>.</p>",
 btns:W=>[["jam",CASE.jam,W.how==="jam"],["short",CASE.short,W.how==="short"],["ok",CASE.ok,!W.how]],
 press(k,W){const B=unit({run:300}),d=one(W);TL.over(W);W.how=k==="ok"?"":k;W.S.speed=1;if(k!=="ok"){const t0=B.simT+.6;B.after(.6,C=>{if(k==="jam")C.key("mo").st.stuck=true;else {WX.mWire(C,"ol.T1","mo.T1").sh=WX.mWire(C,"ol.T2","mo.T2").id;const m=C.key("mo");TL.over(W,TL.short(m.x+300,m.y+50))}C.changed()});let top=0;
  B.each=()=>{if(B.simT<t0||d[k]&&d[k].t0===t0)return false;top=Math.max(top,leg(B));const who=trip(B)?"overload relay":!B.key("pa").st.on?"breaker":"";if(who)d[k]={t0,a:top,who,s:B.simT-t0};return false}}W.set(B,{keep:true})},
 up:()=>true,
 under:W=>{const d=one(W),b=s=>`<b>${s}</b>`;return TL.tab(["","Amps in a leg","Who opens","After"],[["It just runs",d.a?b(A(d.a)):"",d.a?"nobody":""],...["jam","short"].map(k=>[k==="jam"?"The pump jams":"Two leads touch",...(d[k]?[b(A(d[k].a)),"the "+d[k].who,d[k].s<.1?"at once":b(TL.clock(d[k].s))]:["","",""])])],W.how==="jam"?1:W.how==="short"?2:0)},
 each(W){const r=WL.amp(W,"ol.T1","mo.T1",q=>q.on)||WL.amp(W,"ol.T2","mo.T2",q=>q.on)||WL.amp(W,"ol.T3","mo.T3",q=>q.on);if(r&&!W.how&&inn(W.M.B)&&WL.amps(r)>3)one(W).a=WL.amps(r)},
 todo:[["Press <b>START</b>. When it runs, clamp one of the legs between the overload relay and the motor.",W=>!!one(W).a,["knob:st.0","a ol.T1 mo.T1"]],
  ["Now something gets stuck in the pump and holds it. Press <b>Jam the pump</b> and watch who stops it.",W=>!!one(W).jam,["btn:jam"]],
  ["The overload relay has opened, and the contactor let go.||Now the insulation of two leads has rubbed through: press <b>Short two leads</b>.",W=>!!one(W).short,["btn:short"]]],
 end:W=>{const d=one(W);return `${A(d.jam.a)} for ${TL.clock(d.jam.s)} do a motor little harm, so the relay may take its time. ${A(d.short.a)} melt wires and contacts, so the breaker trips at once. The relay is far too slow for that, and the breaker is far too big to notice a hot motor. That's why it takes both.`}});

/* ---------- 2: the holding contact. Only the 120 V of the starter ---------- */
const hold=(off,o={})=>{const B=WL.board(`pa panel1 0 40 Panel
st sta2 230 20 Station
cc cont3 430 20 Contactor M`,`pa.H st.1 or
st.2 st.3 or
st.4 cc.A1 or
st.3 cc.13 or
cc.14 cc.A1 or
cc.A2 pa.N wh`,{pa:{amps:15},cc:{v:120}},"pa 0 30,st 210 10,cc 60 215",{},.3);if(off)WX.mUnplug(B,"cc.14 cc.A1 a");return B};
const nf=W=>W.M.B.key("cc").st.nf||0;
const sealed=WL.step({t:"Let go, and it keeps running",stack:true,row:true,h:300,make:()=>hold(false),
 body:"<p>START is a push button: it only closes as long as a finger is on it. So who keeps the motor running?</p><p>The contactor does it itself. Besides its three big contacts it has a small one, <b>13-14</b>. It is wired around START. As soon as the contactor pulls in, 13-14 closes and feeds the coil.</p><p>That's the <b>holding contact</b>. Many say <b>seal-in contact</b>.</p><p>Here you see only the 120 V of the starter. The three big contacts go to the pump, as before.</p>",
 mathT:"Why it's called three-wire control",math:"<p>Three wires lead from the starter to the station: one to STOP, one from the point between STOP and START back to 13, and one from START to the coil.</p><p>A switch or a thermostat needs only two. That's <b>two-wire control</b>, and it comes in the next step.</p>",
 btns:W=>[["-","The wire at 14 is"],["on","on",!W.alt],["off","off",!!W.alt]],up:()=>true,press(k,W){W.alt=k==="off";W.set(hold(W.alt),{fn:"v"})},
 todo:[["Press <b>START</b> and let go. It stays in. Now read the volts across START, from <b>3</b> to <b>4</b>.",W=>inn(W.M.B)&&!W.alt&&!!W.got("v","st.3","st.4",r=>r.x<5&&r.on),["knob:st.0","wait .4","v st.3 st.4"]],
  ["0 V across an open button: something else closes the gap.||Take the wire <b>off</b> 14 (button above). Then press START again and watch the contactor.",W=>!!W.alt&&nf(W)>=2,["btn:off","knob:st.0","wait .5"]],
  ["Now it only stays in as long as your finger does.||Put the wire back <b>on</b>, start it, and press <b>STOP</b>.",W=>!W.alt&&nf(W)>=2&&!inn(W.M.B)&&WX.isOn(W.M.B),["btn:on","knob:st.0","wait .5","knob:st.1"]]],
 end:"STOP opens the line in front of both ways, the button and the contact. The coil lets go, 13-14 opens, and when STOP closes again there is nothing left that feeds the coil. The contact of the overload relay lies in the same line and works just like STOP."});

/* ---------- 3: after a power failure ---------- */
const pair=()=>WL.board(`pa panel3 0 30 Panel
c1 cont3 300 40 1M
c2 cont3 610 40 2M
m1 m3 300 250 Pump
m2 m3 610 250 Fan
st sta2 60 260 Pump station
sw toggle 890 90 Fan switch`,`pa.L1 c1.L1 bk
pa.L2 c1.L2 rd
pa.L3 c1.L3 bl
c1.L1 c2.L1 bk
c1.L2 c2.L2 rd
c1.L3 c2.L3 bl
c1.T1 m1.T1 bk
c1.T2 m1.T2 rd
c1.T3 m1.T3 bl
c2.T1 m2.T1 bk
c2.T2 m2.T2 rd
c2.T3 m2.T3 bl
pa.L1 st.1 or
st.2 st.3 or
st.4 c1.A1 or
st.3 c1.13 or
c1.14 c1.A1 or
c1.A2 pa.N wh
c2.L1 sw.1 or
sw.2 c2.A1 or
c2.A2 c1.A2 wh`,{pa:{v:208,amps:60},c1:{v:120},c2:{v:120},m1:{hp:5,v:200,dr:"pump",top:true},m2:{hp:5,v:200,dr:"fan",top:true},sw:{in:false}},"pa 0 10,st 250 10,sw 420 45,c1 0 225,c2 290 225,m1 0 430,m2 290 430",{},.5);
const in2=(W,k)=>!!W.st(k).in;
const again=WL.step({t:"Who starts again by itself?",h:430,low:.45,meter:false,make:pair,
 body:"<p>Two motors on the same panel, each with a contactor of its own:</p><ul><li>The <b>pump</b> has a START/STOP station with a holding contact: <b>three-wire control</b>.</li><li>The <b>fan</b> has a switch that stays the way you leave it. A thermostat or a float switch works the same way: <b>two-wire control</b>.</li></ul><p>As long as there is power you hardly notice the difference. After a power failure you do. The overload relays are left out here.</p>",
 btns:W=>[["gone","Power gone for 2 seconds","go"]],up:()=>true,press(k,W){const B=W.M.B,p=B.key("pa");if(!p.st.on)return;W.had=[in2(W,"c1"),in2(W,"c2")];p.st.on=false;B.changed();B.after(2,C=>{C.key("pa").st.on=true;C.changed()});W.gone=B.simT+3.2;W.BN.bar()},
 each(W){if(W.gone&&W.M.B.simT>W.gone){W.gone=0;if(W.had[0]&&W.had[1]&&in2(W,"c2")&&!in2(W,"c1"))W.saw=true;W.BN.bar()}},
 todo:[["Start both of them: press <b>START</b> for the pump, and flip the <b>fan switch</b>.",W=>in2(W,"c1")&&in2(W,"c2"),["knob:st.0","knob:sw"]],
  ["Now the lights go out for two seconds. Press <b>Power gone for 2 seconds</b>, and look who runs afterwards.",W=>!!W.saw,["btn:gone"]],
  ["The fan has started by itself. The pump waits until somebody wants it.||Start the pump again.",W=>in2(W,"c1"),["knob:st.0"]]],
 end:"The holding contact forgets as soon as the power is gone. That's called <b>low-voltage protection</b>, and it's what you want on a saw or a conveyor, where a sudden start can hurt somebody. The switch doesn't forget: <b>low-voltage release</b>. That's fine for a fan or a sump pump that has to come back at night. It also means that such a motor can start any second, so lock it out before you reach in."});

/* ---------- 4: inside the overload relay. A class 10 relay: heat goes with the square of the amps, it needs 1.44 to trip, and its time constant is 243 s ---------- */
/* ---------- the relay cut open, 446 x 300 ----------
 o: h its heat (it trips at 1.44), on amps flow, x how many times the amps of its dial, trip, push the reset button is held down, amps what the dial says, dead a leg without amps (0 to 2) */
const mix=(a,b,t)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),B=p(b);return "#"+A.map((v,i)=>Math.round(v+(B[i]-v)*Math.max(0,Math.min(1,t))).toString(16).padStart(2,"0")).join("")};
const r1=v=>Math.round(v*10)/10,POLE=[58,132,206];
const coil3=(x,y1,y2,r,n)=>{const h=(y2-y1)/n;let a="",b="";for(let i=0;i<n;i++){const y=y1+i*h;a+=`M${x-r} ${r1(y+h*.25)}L${x+r} ${r1(y+h*.75)}`;b+=`M${x+r} ${r1(y+h*.75)}L${x-r} ${r1(y+h*1.25)}`}return `<path d="${b}" stroke="#4d555a" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="${a}" stroke="#23282b" stroke-width="4" fill="none" stroke-linecap="round"/><path d="${a}" stroke="#cfd6da" stroke-width="2.2" fill="none" stroke-linecap="round"/>`};
const relay=o=>{const h=o.h||0,d=r1(13*Math.min(1.1,h/1.44)),up=o.trip&&!o.push?-14:0,ed="#2c3338",X=(cx,y,k=1)=>r1(cx+d*k*Math.max(0,(y-72)/138)**2),screw=(x,y)=>`<circle cx="${x}" cy="${y}" r="7" fill="url(#r_chromeV)" stroke="#23282b" stroke-width=".9"/><path d="M${x-4.4} ${y+3.6}L${x+4.4} ${y-3.6}" stroke="#23282b" stroke-width="2.2"/>`,
 word=(x,y,s,z=12.5,c="#dfe4e7",a="middle")=>T(x,y,s,z,c,a),side=(x,y,s)=>`<text transform="translate(${x} ${y}) rotate(-90)" style="font:700 12px var(--display),sans-serif;text-anchor:middle;letter-spacing:.06em;fill:#c4cbcf">${s}</text>`;
 /* the case: what is left of it behind the cut */
 let g=`<defs><radialGradient id="tlHot"><stop offset="0" stop-color="#ff8a2e" stop-opacity=".75"/><stop offset=".55" stop-color="#ff6a1a" stop-opacity=".32"/><stop offset="1" stop-color="#ff5a10" stop-opacity="0"/></radialGradient></defs><ellipse cx="226" cy="284" rx="206" ry="11" fill="url(#rAO)"/><path d="M14 44L34 28H444L424 44Z" fill="url(#r_blackT)" stroke="#000" stroke-width=".6"/><path d="M424 44L444 28V246L424 262Z" fill="url(#r_blackS)" stroke="#000" stroke-width=".6"/><rect x="14" y="44" width="410" height="218" fill="#59636a" stroke="#d9dfe2" stroke-width="1.2"/><rect x="14" y="44" width="410" height="218" fill="url(#r_blackF)" opacity=".28"/><rect x="24" y="54" width="390" height="198" fill="#23292d"/><path d="M24 54L36 64H414V252H36L24 252Z" fill="#30383d"/><path d="M36 64H414V242H36Z" fill="#3a4349"/><path d="M24 252L36 242H414V252Z" fill="#262d31"/>`;
 g+=[95,169,243].map(x=>`<rect x="${x-3}" y="54" width="7" height="${x===243?142:146}" fill="#59636a" stroke="#d9dfe2" stroke-width=".7"/><rect x="${x-3}" y="54" width="7" height="${x===243?142:146}" fill="url(#r_blackF)" opacity=".28"/>`).join("");
 /* the way of the amps through the three poles: pin, clamp, winding around the strip, braid, lug */
 POLE.forEach((cx,i)=>{const live=o.dead!==i,heat=live?Math.max(0,(h-.35)/1.3):0,wire=mix("#a3825c","#ff7a24",heat),lite=mix("#e3caa4","#ffe08a",heat);
  g+=`<rect x="${cx-7}" y="0" width="14" height="58" rx="2" fill="url(#r_cuV)" stroke="#4e200c" stroke-width=".9"/><rect x="${cx-20}" y="54" width="40" height="15" rx="2" fill="url(#r_cuH)" stroke="#4e200c" stroke-width=".9"/>`;
  if(heat>.05)g+=`<ellipse cx="${r1(cx+d*.2)}" cy="128" rx="36" ry="66" fill="url(#tlHot)" opacity="${r1(Math.min(1,heat))}"/>`;
  const turns=Array.from({length:7},(_,k)=>82+k*13.5);
  g+=turns.map(y=>`<path d="M${X(cx,y)+13} ${y+1}L${X(cx,y)-13} ${y-6}" stroke="#4b3a28" stroke-width="5.4" stroke-linecap="round"/>`).join("");
  /* two metals, one of them grows more when it gets warm: the strip bends to the side of the other one */
  g+=[[-2.6,"#c9a34a","#7d5c14"],[2.6,"#c3cbd0","#59636a"]].map(([q,c,e])=>`<path d="M${cx+q} 64V72Q${cx+q} 141 ${cx+q+d} 213" fill="none" stroke="${e}" stroke-width="6.2"/><path d="M${cx+q} 64V72Q${cx+q} 141 ${cx+q+d} 213" fill="none" stroke="${c}" stroke-width="4.6"/>`).join("");
  g+=turns.map(y=>`<path d="M${X(cx,y)-13} ${r1(y+7)}L${X(cx,y)+13} ${y}" stroke="#2b1c0e" stroke-width="7" stroke-linecap="round"/><path d="M${X(cx,y)-13} ${r1(y+7)}L${X(cx,y)+13} ${y}" stroke="${wire}" stroke-width="5.2" stroke-linecap="round"/><path d="M${X(cx,y)-11} ${r1(y+5)}L${X(cx,y)+11} ${r1(y-1)}" stroke="${lite}" stroke-width="1.5" stroke-linecap="round" opacity=".8"/>`).join("");
  const yE=turns[6]+7,xE=X(cx,turns[6])-13;g+=`<path d="M${cx+13} 82Q${cx+20} 74 ${cx+14} 66" fill="none" stroke="#2b1c0e" stroke-width="5"/><path d="M${cx+13} 82Q${cx+20} 74 ${cx+14} 66" fill="none" stroke="${wire}" stroke-width="3.4"/>
   <path d="M${xE} ${yE}Q${xE-10} ${yE+22} ${cx-14} ${yE+40}T${cx-6} 246" fill="none" stroke="#4e200c" stroke-width="7"/><path d="M${xE} ${yE}Q${xE-10} ${yE+22} ${cx-14} ${yE+40}T${cx-6} 246" fill="none" stroke="#d08a4e" stroke-width="5"/><path d="M${xE} ${yE}Q${xE-10} ${yE+22} ${cx-14} ${yE+40}T${cx-6} 246" fill="none" stroke="#5e2c10" stroke-width="5" stroke-dasharray="1.4 2.6" opacity=".55"/>
   <rect x="${cx-18}" y="238" width="36" height="22" rx="2" fill="url(#r_brassF)" stroke="#4c3407" stroke-width="1"/>${screw(cx,249)}<path d="M${cx} 262V300" stroke="#000" stroke-width="13"/><path d="M${cx} 262V300" stroke="${["#2f363b","#c9302c","#2f6fd6"][i]}" stroke-width="10.5"/><path d="M${cx-2.6} 262V300" stroke="#fff" stroke-opacity=".32" stroke-width="2"/>`;
  g+=`<rect x="${cx-9}" y="58" width="18" height="12" rx="1.5" fill="url(#r_chromeV)" stroke="#23282b" stroke-width=".8"/>`;
  if(o.on&&live)g+=`<path class="lsFlow" d="M${cx} 0V60M${xE} ${yE}Q${xE-10} ${yE+22} ${cx-14} ${yE+40}T${cx-6} 246M${cx} 262V300" fill="none" stroke="#ffe07a" stroke-width="2.6" stroke-dasharray="7 9" stroke-linecap="round"/>`});
 /* the slide: every strip pushes it to the right */
 g+=`<g transform="translate(${d} 0)"><path d="M36 ${204}H262Q270 204 270 211T262 218H36Z" fill="url(#r_tanH)" stroke="#5a3f1f" stroke-width="1"/>${POLE.map(cx=>`<path d="M${cx+5.6} 205V196h6V205M${cx-11.6} 205V196h6V205" fill="url(#r_tanV)" stroke="#5a3f1f" stroke-width=".9"/>`).join("")}<path d="M38 206H262" stroke="#fff" stroke-opacity=".5" stroke-width="1.3"/></g>${T(95+d,215.4,"SLIDE",11.5,"#33220c")}`;
 /* the lever hangs from the dial. It is a strip of two metals as well, so that a hot room doesn't count */
 const px=290,py=112,lx=r1(273+d),nx=r1(px+(lx-px)*(188-py)/(211-py));g+=`<path d="M${px} ${py}L${lx} 214" stroke="#23282b" stroke-width="7.6" stroke-linecap="round"/><path d="M${px-1.4} ${py}L${lx-1.4} 214" stroke="#c9a34a" stroke-width="3"/><path d="M${px+1.6} ${py}L${lx+1.6} 214" stroke="#c3cbd0" stroke-width="3"/><path d="M${nx} 184H${nx+25}Q${nx+29} 188 ${nx+25} 192H${nx}Z" fill="url(#r_paintF)" stroke="${ed}" stroke-width=".9"/>`;
 g+=`<circle cx="284" cy="88" r="21" fill="url(#r_galvF)" stroke="#2a3035" stroke-width="1.2"/><circle cx="284" cy="88" r="13" fill="url(#wsKnob)" stroke="#000" stroke-width=".8"/><path d="M284 88L276 78" stroke="#ffd257" stroke-width="3.4" stroke-linecap="round"/>${[-150,-100,-50,0,50,100].map(a=>`<path d="M284 70.5v-3.6" transform="rotate(${a} 284 88)" stroke="#23282b" stroke-width="1.6"/>`).join("")}<circle cx="${px}" cy="${py}" r="4.4" fill="url(#r_chromeV)" stroke="#23282b" stroke-width=".8"/>`;
 /* the latch: a push on its tail takes its nose out of the notch, and the spring throws the carrier up */
 const push=Math.max(0,nx+29-313),tilt=o.trip?-13:-Math.min(9,push*2.6);
 g+=coil3(334,r1(234+up),252,7,o.trip?3:3)+`<g transform="translate(0 ${up})"><path d="M327 14H341V236H327V150H333V134H327Z" fill="url(#r_tanV)" stroke="#5a3f1f" stroke-width="1"/><path d="M341 106H354V112H341ZM341 186H354V192H341Z" fill="url(#r_tanH)" stroke="#5a3f1f" stroke-width=".9"/></g><g transform="rotate(${r1(tilt)} 316 165)"><path d="M311 158L313 138H331V146H321L320 158V172L317 196H311Z" fill="url(#r_paintF)" stroke="${ed}" stroke-width="1"/><circle cx="316" cy="165" r="4" fill="url(#r_chromeV)" stroke="#23282b" stroke-width=".8"/></g>`;
 /* two contacts: 97-98 closes on a trip, 95-96 opens */
 const no=o.trip&&!o.push?92:103,nc=o.trip&&!o.push?171:182,arm=(x,y,x2,y2)=>`<path d="M${x} ${y}H${x-10}Q${x-30} ${y} ${x2} ${y2}" fill="none" stroke="#4e200c" stroke-width="5.4" stroke-linecap="round"/><path d="M${x} ${y}H${x-10}Q${x-30} ${y} ${x2} ${y2}" fill="none" stroke="#d98a4c" stroke-width="3.4" stroke-linecap="round"/>`,pad=(x,y)=>`<rect x="${x-7}" y="${y-2.5}" width="14" height="5" rx="1.6" fill="url(#r_chromeV)" stroke="#23282b" stroke-width=".7"/>`;
 g+=arm(398,82,362,84)+pad(362,87.5)+arm(398,110,346,no+3)+pad(362,no)+arm(398,168,346,nc-2)+pad(362,nc)+arm(398,196,362,191)+pad(362,187.5);
 g+=[["97",82],["98",110],["95",168],["96",196]].map(([n,y])=>`<rect x="392" y="${y-9}" width="22" height="18" rx="2" fill="url(#r_brassF)" stroke="#4c3407" stroke-width=".9"/>${screw(403,y)}`).join("");
 g+=T(379,66,`97-98 ${o.trip&&!o.push?"CLOSED":"OPEN"}`,12,"#dfe4e7")+T(379,150,`95-96 ${o.trip&&!o.push?"OPEN":"CLOSED"}`,12,"#dfe4e7");
 /* the reset button stands out of the case */
 g+=`<g transform="translate(0 ${o.push?5:up})"><rect x="323" y="26" width="22" height="16" fill="#ffd23a" stroke="#7a5b06" stroke-width=".8"/><path d="M320 14Q320 8 326 8H342Q348 8 348 14V27H320Z" fill="url(#r_blueV)" stroke="#0e2036" stroke-width="1"/><path d="M324 12H344" stroke="#fff" stroke-opacity=".6" stroke-width="1.8" stroke-linecap="round"/></g><path d="M316 28H352L347 36H309Z" fill="url(#r_blackT)"/><path d="M309 36H354V44H309Z" fill="#59636a"/>`;
 return g+side(35,128,"HEATER")+side(84,128,"BIMETAL")+side(262,160,"LEVER")+word(284,65.5,o.amps||"","11.5")};
const TAU=243,TRIP=1.44,tripAt=x=>x*x>TRIP?TAU*Math.log(x*x/(x*x-TRIP)):Infinity,DIAL=15.4;
/* seconds as they are read on a chart with powers of ten */
const LX=(v,w)=>w*Math.log(v/.92)/Math.log(8/.92),LY=(t,h)=>h*(1-Math.log(t)/Math.log(3600)),say=t=>t<60?`${t<10?t.toFixed(1):Math.round(t)} s`:t<3600?`${(t/60).toFixed(t<600?1:0)} min`:`${Math.round(t/3600)} h`;
const curve=(S,x,y,w,h)=>{const P=S.pts,done=P.filter(p=>p[1]<Infinity).length>=2;let g=`<rect x="${x-46}" y="${y-30}" width="${w+60}" height="${h+66}" rx="8" fill="var(--paper)" stroke="var(--panel-edge)"/>${T(x-38,y-12,"HOW LONG UNTIL IT TRIPS",13.5,"","start")}`;
 [[1,"1 s"],[10,"10 s"],[60,"1 min"],[600,"10 min"],[3600,"1 h"]].forEach(([t,s])=>{g+=`<path d="M${x} ${r1(y+LY(t,h))}H${x+w}" stroke="var(--line)" stroke-width="1" opacity=".6"/>${T(x-6,r1(y+LY(t,h))+4.5,s,12.5,"var(--muted)","end",600)}`});
 [1,2,3,4,6,8].forEach(v=>{g+=`<path d="M${r1(x+LX(v,w))} ${y}V${y+h}" stroke="var(--line)" stroke-width="1" opacity=".6"/>${T(r1(x+LX(v,w)),y+h+17,v*100,12.5,"var(--muted)","middle",600)}`});g+=T(x+w/2,y+h+32,"amps, in % of the dial",12.5,"var(--muted)","middle",600);
 if(done){let d="";for(let v=1.205;v<=8;v+=v<1.4?.01:.1){const t=tripAt(v);if(t<3600)d+=`${d?"L":"M"}${r1(x+LX(v,w))} ${r1(y+LY(t,h))}`}g+=`<path d="${d}" fill="none" stroke="var(--lsA)" stroke-width="2.4" stroke-linejoin="round"/>`}
 P.forEach(([v,t])=>{const no=t===Infinity,X=r1(x+LX(v,w)),Y=r1(y+LY(no?3600:t,h));g+=no?`<path d="M${X} ${Y+14}V${Y-4}M${X-5} ${Y+3}L${X} ${Y-5}L${X+5} ${Y+3}" fill="none" stroke="var(--ok-t)" stroke-width="2.4"/>`:`<circle cx="${X}" cy="${Y}" r="6" fill="var(--lsA)" stroke="var(--paper)" stroke-width="2"/>`;
  const e=v>4.4;g+=`<text x="${X+(e?-10:10)}" y="${Y+(no?14:e?14:-7)}" style="font:700 13.5px var(--display),sans-serif;text-anchor:${e?"end":"start"};fill:var(--ink);paint-order:stroke;stroke:var(--paper);stroke-width:4px;stroke-linejoin:round">${no?"never":say(t)}</text>`});return g};
const inside=WL.scene({t:"Inside the overload relay",label:"An overload relay cut open",keep:[2,3],
 body:"<p>In each leg there is a <b>heater</b>: a few turns of wire that get warm from the motor's own amps. It is wound around a <b>strip of two metals</b>. One of them grows more when it gets warm, so the strip bends.</p><p>The strips push a <b>slide</b>, the slide pushes a <b>lever</b>, and at some point the lever sets off a spring. Two small contacts flip:</p><ul><li><b>95-96</b> opens. It lies in the line of the coil, so the contactor lets go.</li><li><b>97-98</b> closes. It can switch on a trip light.</li></ul><p>So the relay copies what happens in the motor: a little too much takes minutes, a lot takes seconds.</p>",
 mathT:"Why twice the amps trip it so much faster",math:"<p>The heat goes with the <b>square</b> of the current. Twice the amps make 2 × 2 = 4 times the heat, six times the amps 36 times.</p><p>This relay lets go at 120 % of its dial, sooner or later: 1.2 × 1.2 = 1.44 times the heat of the dial's amps. The 115 or 125 % that the code allows for a motor are already in there. That's why the dial gets the amps of the nameplate as they are, and nothing on top.</p>",
 S:()=>({x:1,h:0,on:false,trip:false,push:0,t:0,sp:1,pts:[],early:false,re:false}),box:w=>w?[760,418]:[452,624],
 draw(S,W,w){const n=`${Math.round(S.x*100)} %`;return `<g transform="translate(4 20)">${WL.hot("reset","Reset button",relay({h:S.h,on:S.on,x:S.x,trip:S.trip,push:S.push>0,amps:"DIAL 15.4 A"}),[306,-10,58,54])}</g>${T(362,38,"RESET",13,"","start")}`+WL.track("x",{x:w?52:40,y:368,w:w?360:372,min:1,max:8,step:.1,v:S.x,name:"Amps, in percent of the dial",text:n,ticks:[1,2,3,4,5,6,7,8].map(v=>[v,v===8?"800 %":v*100])})+T(w?52:40,346,`${n} of the dial: ${A(S.x*DIAL)}`,15,"","start")+(w?curve(S,516,44,226,280):curve(S,60,446,374,128))},
 slide(k,v,S){S.x=v;if(S.on){S.t=0;S.on=false}},
 tap(p,S){S.push=.35;if(!S.trip)return;if(S.h>.95){S.early=true;S.cool=true}else{S.trip=false;S.re=true}},
 btns:W=>[["on",W.S.on?"Switch it off":"Switch it on",W.S.on||"go"],["cool","Let it cool"]],
 press(k,W){const S=W.S;if(k==="cool"){S.on=false;S.cool=true}else if(S.on)S.on=false;else if(!S.trip){S.h=0;S.t=0;S.cool=false;S.on=true;const q=tripAt(S.x);S.sp=q<Infinity?Math.max(1,q/4.5):7200/5}W.draw()},
 frame(S,W,dt){let m=false;if(S.push>0){S.push=Math.max(0,S.push-dt);m=true}
  if(S.on){const s=dt*S.sp,q=tripAt(S.x),l=Math.min(s,(q<Infinity?q:7200)-S.t);S.t+=l;S.h=S.x*S.x*(1-Math.exp(-S.t/TAU));if(S.t>=(q<Infinity?q:7200)-1e-6){S.on=false;S.pts=S.pts.filter(p=>Math.abs(p[0]-S.x)>.05).concat([[S.x,q]]);if(q<Infinity){S.trip=true;S.h=TRIP;S.trips=S.t}else S.sat=true}m=true}
  else if(S.h>.01){S.h*=Math.exp(-dt*(S.cool?40:S.trip?3:0)/TAU);m=S.cool||S.trip}if(m)W.draw()},
 note:S=>S.on?`<b>${TL.clock(S.t)}</b> with ${A(S.x*DIAL)}. The strips get warm and push the slide.`:S.trip?S.early&&S.h>.95?"The button doesn't hold: the strips are still bent and the lever is still in the way. It needs a few minutes to cool down.":S.h>.95?`<b>Tripped after ${TL.clock(S.trips)}.</b> 95-96 is open, so the coil gets no voltage and the contactor has dropped out. 97-98 is closed.`:"It has cooled down. The strips hang nearly straight again, and the reset button would hold now.":S.sat&&S.h>.6?"<b>Two hours at 100 %.</b> The strips have bent two thirds of the way, and that's where they stay. It never trips.":S.re?"The button holds. 95-96 is closed again, and the motor could start.":"Cold. The strips hang straight, and 95-96 is closed.",
 todo:[["The handle stands at 100 %: the amps on the dial. Press <b>Switch it on</b>. Two hours pass in a few seconds.",W=>W.S.pts.some(p=>p[1]===Infinity),["btn:on","wait 5.4"]],
  ["Warm, but it doesn't trip.||Take the handle to <b>200 %</b> and switch it on again.",W=>W.S.pts.some(p=>p[0]>1.9&&p[0]<2.2),["slide:x 2","btn:on","wait 4.8"]],
  ["It took less than two minutes.||Push the blue <b>reset</b> button right away.",W=>W.S.early||W.S.re,["tap:reset"]],
  ["Give it a moment to cool down, and push it once more.",W=>W.S.re,["wait 3","tap:reset"]],
  ["Now <b>600 %</b>. That's about what a motor takes when it can't turn.",W=>W.S.pts.some(p=>p[0]>5.8&&p[0]<6.3),["slide:x 6","btn:on","wait 4.8"]]],
 end:"Ten seconds: that makes it a relay of <b>class 10</b>. The dial moves the lever closer to the slide or farther away. And the button only holds after a few minutes. That's on purpose: the motor is as hot as the strips, and it needs the time as well."});

/* ---------- 5: after a trip ---------- */
const tripped=()=>{const B=unit({ctl:"sw",on:true,dr:"fan"});B.run(200);const m=B.key("mo");m.st.stuck=true;B.changed();for(let i=0;i<200&&!trip(B);i++)B.tick(.1);m.st.stuck=false;B.changed();B.run(240);B.msgs=[];return B};
const small=WL.step({t:"It opens the small circuit, not the big one",h:390,low:.5,make:tripped,
 body:"<p>A fan with a switch in front of its coil. A piece of insulation had wedged its wheel. Somebody has pulled it out, but the fan stands still although its switch is on.</p><p>The relay has <b>tripped</b>: its yellow flag shows. It doesn't open the thick wires of the motor. It opens a small contact in the line of the coil, and the contactor does the rest. Find that out with the meter.</p>",
 mathT:"Why it leaves the work to the contactor",math:"<p>Contacts that break the amps of a motor have to be big and need room for the arc. The contactor has them already. So the relay only needs a contact that can carry the small current of a coil.</p><p>There is a catch. If the contacts of the contactor have welded together, the relay trips and nothing happens. Then only the breaker or the disconnect stops the motor.</p>",
 todo:[["Read the volts at the top of the contactor, from <b>L1</b> to <b>L2</b>.",W=>!!W.got("v","cc.L1","cc.L2",r=>r.on&&r.x>200),["v cc.L1 cc.L2"]],
  ["The power is there.||Does the coil get its 120 V? Read from <b>A1</b> to <b>A2</b>.",W=>!!W.got("v","cc.A1","cc.A2",r=>r.on&&r.x<5),["v cc.A1 cc.A2"]],
  ["0 V. Somewhere in its line a contact is open, and the 120 V stand across it.||Read from <b>95</b> to <b>96</b> at the overload relay.",W=>!!W.got("v","ol.95","ol.96",r=>r.on&&r.x>100),["v ol.95 ol.96"]],
  ["There they are.||Press the <b>overload relay</b>, and in its card <b>Push its reset button</b>. Keep an eye on the fan.",W=>!trip(W.M.B)&&inn(W.M.B),["part:ol","css:.sheet [data-a=\"doP\"][data-i=\"0\"]"]]],
 end:"It starts the moment the button holds. With a switch in front of the coil nobody has to press START. So before you reset such a motor, switch it off or lock it out, and keep hands and tools away from it."});

/* ---------- 6: the dial ---------- */
const HEAT={r:B=>B.key("ol").st.h/TRIP*100,m:B=>B.key("mo").st.h/2*100},heats=(W,o)=>TL.chart(W,{title:"HEAT, IN % OF WHAT TRIPS THE RELAY AND OF WHAT BURNS THE WINDINGS",Y:120,yt:[0,50,100],lines:[["r","var(--lsA)","Relay"],["m","var(--lsB)","Windings"]],vf:v=>Math.round(v)+" %",line:[100,""],h:140,left:36,...o});
const LOAD={ok:["The pump runs well",.82],bad:["The pump is stiff",1.8]},DI={10:10,15:15.4,28:28};
const duty=(W,l,k)=>{const B=unit({dial:DI[k],mo:{f:LOAD[l][1]}});W&&(W.now=[l,k]);TL.log(B,{on:inn,q:HEAT,T:1200});const e=B.each;B.each=()=>{e();if(!W)return false;const R=B.log.run,m=B.key("mo").st,r=W.res||(W.res={}),t=R?B.simT-R.t0:0,a=leg(B);if(R&&!R.a&&t>5)R.a=a;if(R&&!R.said){const s=m.burnt?"burnt":trip(B)?"trip":t>=1200?"runs":"";if(s){R.said=true;r[l+k]=[s,t,R.a];W.S.speed=1}}return false};return B};
const cell=(l,k,r)=>!r?"":r[0]==="burnt"?`<span class="bad">burns after <b>${Math.round(r[1]/60)} min</b></span>`:r[0]==="trip"?`<span class="${l==="ok"?"bad":"ok"}">trips after <b>${(r[1]/60).toFixed(1)} min</b></span>`:`<span class="ok">runs on</span>`;
const dial=WL.step({t:"Set the dial from the nameplate",h:310,low:.5,meter:false,near:true,make:()=>duty(null,"ok",10),start(W){W.set(duty(W,"ok",10));W.S.speed=120},
 body:`<p>The relay can't know what motor hangs on it. The <b>dial</b> tells it. It belongs on the <b>FLA</b> of the nameplate, the full load amps:</p><svg class="tlP" viewBox="0 0 300 ${TL.plateH(300)}" role="img" aria-label="Nameplate: 5 HP, 200 volts, FLA 15.4 amps, service factor 1.15">${TL.plate(0,0,300,{hp:5,v:200,a:"15.4",sf:"1.15",rpm:1755},{lit:["a","sf"]})}</svg><p>Here somebody has set it to 10 A. Every start begins with a cold motor, and 20 minutes pass in 10 seconds.</p>`,
 mathT:"The service factor, and what the code says",math:"<p><b>S.F.</b>, the service factor, says how much more a motor can stand for a while. 1.15 means 15 % more.</p><p>With <b>1.15</b> the dial gets the full amps of the nameplate. With <b>1.0</b> there is no reserve, and many makers want 90 % of them on the dial.</p><p>The code (NEC 430.32) asks that the relay trips at 125 % of the nameplate amps at most, and at 115 % for motors with a service factor below 1.15. The relay lets go at about 120 % of its dial: 15.4 A × 1.2 = 18.5 A, and 15.4 A × 1.25 = 19.3 A. So it fits without any adding.</p>",
 btns:W=>{const [l,k]=W.now||["ok",10];return [["-","Dial"],...[10,15,28].map(d=>["d"+d,DI[d]+" A",+k===d]),["-","Pump"],["ok","runs well",l==="ok"],["bad","is stiff",l==="bad"]]},up:()=>true,
 press(k,W){const [l,d]=W.now,n=k[0]==="d"?[l,+k.slice(1)]:[k,d],B=duty(W,...n);W.set(B,{keep:true});W.S.speed=1;TL.press(B,"st","start");B.after(.8,()=>{W.S.speed=120})},
 under:W=>{const r=W.res||{},[l,k]=W.now||["ok",10],a=x=>{const q=Object.entries(r).find(([n])=>n.startsWith(x));return q&&q[1][2]?`, ${A(q[1][2])}`:""};return heats(W,{T:1200,unit:"min",h:TL.where(128,140)})+TL.tab(["Dial",LOAD.ok[0]+a("ok"),LOAD.bad[0]+a("bad")],[10,15,28].map(d=>[DI[d]+" A",cell("ok",d,r["ok"+d]),cell("bad",d,r["bad"+d])]),[10,15,28].indexOf(+k))},
 todo:[["The dial stands at 10 A. Press <b>START</b> and watch the heat.",W=>!!(W.res||{}).ok10,["knob:st.0","wait 4"]],
  ["The motor only took 13.3 A. The relay stopped it for nothing.||So somebody turns the dial all the way up. Take <b>28 A</b>.",W=>!!W.res.ok28,["btn:d28","wait 11"]],
  ["That runs. Then a bearing in the pump gets stiff.||Press <b>is stiff</b>.",W=>!!W.res.bad28,["btn:bad","wait 10"]],
  ["Smoke, and the relay had only half of its heat. For its dial 24 A are nothing.||Put the dial on the amps of the nameplate.",W=>!!W.res.bad15,["btn:d15","wait 3"]],
  ["It trips long before the windings get too hot.||And the healthy pump, does it run with 15.4 A?",W=>!!W.res.ok15,["btn:ok","wait 11"]]],
 end:"Only the amps of the nameplate do both: they let a healthy motor run and stop a sick one. When a relay trips, clamp all three legs before you touch the dial. Turning it up takes away the only thing that looks after the motor."});

/* ---------- 7: the trip class. A fan with a wheel seven times as heavy as usual ---------- */
const slow=(cls,stuck)=>TL.log(unit({cls,dr:"fan",amps:60,mo:{hv:7,stuck}}),{on:inn,q:{a:B=>leg(B),...HEAT},T:22,jump:15,step:3});
const got30=W=>(W.res||{})["30s"]||["trip",19,87];
const cls=WL.step({t:"How long may a start take?",h:300,low:.5,meter:false,near:true,make:()=>slow(10,false),start(W){W.c=10;W.S.speed=2;W.S.run=true},
 body:"<p>While a motor gets up to speed it takes about six times its amps. A pump is there in less than a second. A fan with a big wheel can take ten seconds and more, and all that time the relay heats up.</p><p>The <b>trip class</b> says how patient it is. At six times the amps of the dial, a relay of class <b>10</b> trips within 10 seconds, class <b>20</b> within 20 and class <b>30</b> within 30.</p>",
 btns:W=>[["-","Class"],...[10,20,30].map(c=>["c"+c,c,W.c===c]),["-","Fan"],["turn","turns",!W.stuck],["stuck","is stuck",!!W.stuck]],up:()=>true,
 press(k,W){if(k[0]==="c")W.c=+k.slice(1);else W.stuck=k==="stuck";const old=W.M.B.log.run,B=slow(W.c,W.stuck);B.log.run=old;W.set(B,{keep:true});TL.press(B,"st","start",.6)},
 under:W=>TL.chart(W,{title:"AMPS IN L1",T:22,unit:"s",Y:125,yt:[0,50,100],lines:[["a","var(--lsC)",""]],vf:A,old:true,line:[DIAL,"dial 15.4 A"],h:TL.where(104,112),left:36})+heats(W,{T:22,unit:"s",h:TL.where(112,120)}),
 each(W){const B=W.M.B,R=B.log.run,d=W.res||(W.res={}),k=W.c+(W.stuck?"s":"");if(R&&B.key("cc")&&!d[k]){const m=B.key("mo").st;if(trip(B))d[k]=["trip",B.simT-R.t0,HEAT.m(B)];else if(m.w>.95)d[k]=["up",B.simT-R.t0]}},
 todo:[["A fan with a heavy wheel, and a relay of class 10. Press <b>START</b>.",W=>!!(W.res||{})[10],["knob:st.0","wait 5"]],
  ["It tripped before the wheel was up to speed. Nothing is wrong with the motor.||Take class <b>20</b>.",W=>!!W.res[20],["btn:c20","wait 8"]],
  ["Now it gets there.||Then why not class 30 for every motor? Try it with a fan that <b>is stuck</b>.",W=>!!W.res["30s"],["btn:c30","btn:stuck","wait 11"]],
  [W=>`${Math.round(got30(W)[1])} seconds, and the windings had ${Math.round(got30(W)[2])} % of the heat that burns them. From a warm motor it would have been too much.||The same with class <b>10</b>.`,W=>!!W.res["10s"],["btn:c10","wait 5"]]],
 end:W=>`Tripped after ${W.res["10s"][1].toFixed(0)} seconds, and the windings only got to ${Math.round(W.res["10s"][2])} %. So take the lowest class that lets the motor start. Class 10 is right for most pumps and fans, 20 is common on American starters, and 30 is for wheels that really take that long. And if a motor suddenly needs longer than it used to, look for the reason: a dragging bearing, low volts, a tight belt.`});

/* ---------- tasks: who opens? ---------- */
const WHO=[["breaker","The breaker"],["relay","The overload relay, and with it the contactor"],["cont","Only the contactor lets go"],["none","Nobody. The motor runs on"]],
 SMALL="The breaker is there for a short. These few amps don't bother it.",DUMB="The contactor knows nothing about amps. It stays in as long as its coil gets voltage.",
 a2=d=>A(d.a),lead=(B,n)=>WX.mWire(B,"ol.T"+n,"mo.T"+n);
const CASES=[
 {k:"short",who:"breaker",ask:"The pump runs. In the conduit the insulation of two leads has rubbed through, and now the bare copper touches.",ev:B=>{lead(B,1).sh=lead(B,2).id},no:{relay:"It feels it too, but it needs seconds to warm up. Somebody else is much faster.",cont:DUMB,none:"Two bare legs that touch? The wires would glow."},why:d=>`${a2(d)} for a moment, and the breaker opened all three legs. The strips in the overload relay didn't even have time to bend.`},
 {k:"ground",who:"breaker",ask:"The pump runs. At the edge of its connection box a lead has rubbed through, and the copper touches the metal.",ev:B=>{lead(B,1).gr=.05},no:{relay:"It would need seconds. With this many amps somebody else is much faster.",cont:DUMB,none:"The metal of the motor is grounded. The current finds an easy way back over the green wire."},why:d=>`The green wire leads the current from the metal back to the panel: ${a2(d)}, nearly a short. So the breaker opens at once, before anybody can touch a live motor.`},
 {k:"jam",who:"relay",ask:"The pump runs. A piece of wood gets into it, and the shaft stops dead.",ev:B=>{B.key("mo").st.stuck=true},no:{breaker:"It would get there too, but a 40 A breaker carries 115 A for about ten seconds. Somebody opens earlier.",cont:DUMB,none:"A motor that can't turn takes about seven times its amps. That can't go on for long."},why:d=>`${a2(d)} in all three legs. After ${TL.clock(d.s)} the relay opens its small contact, and the contactor lets go.`},
 {k:"stiff",who:"relay",slow:true,ask:"The pump runs. Its bearing is dry and turns harder and harder. By now the motor takes 23.7 A, and its nameplate says 15.4 A.",ev:B=>{B.key("mo").st.f=1.8},no:{breaker:SMALL+" It says 40 A.",cont:DUMB,none:"Half as much again as the nameplate allows. That would burn the windings, so somebody has to notice."},why:d=>`It takes ${TL.clock(d.s)}, but then the relay trips. For the breaker 23.7 A are nothing: it would have let the motor burn.`},
 {k:"leg",who:"relay",slow:true,ask:"The pump runs. Out on the pole a fuse of the power company blows, and leg <b>L3</b> is dead.",ev:B=>{B.key("pa").st.l3=0},no:{breaker:SMALL+" The two legs that are left carry 24 A.",cont:"Its coil hangs on L1 and N. There the 120 V are still there, so it stays in.",none:"It does run on for a while, but two legs now carry what three carried before."},why:d=>`The motor doesn't stop. The other two legs take over and carry ${a2(d)} in place of 13.3 A. After ${TL.clock(d.s)} the relay has had enough.`},
 {k:"belt",who:"none",dr:"fan",ask:"The fan runs. Its belt breaks.",ev:B=>{B.key("mo").st.belt="gone"},no:{breaker:"The motor has less to do than before, so it takes fewer amps. No reason to open.",relay:"The motor has less to do than before, so it takes fewer amps. The relay even cools down.",cont:"Its coil still gets 120 V."},why:d=>`Only ${A(d.now)} are left of the 13.1 A. Too few amps bother nobody. The starter thinks all is well, and not a breath of air moves. Only an airflow switch would notice.`},
 {k:"weld",who:"none",ask:"The pump runs, but the three big contacts of the contactor have welded together. Now somebody presses STOP.",ev:B=>{B.key("cc").st.weld=true;B.changed();TL.press(B,"st","stop",.8)},no:{breaker:"The amps are the same as before. The breaker has no reason to open.",relay:"The amps are the same as before. The relay has no reason to trip.",cont:"The coil lets go, that's right. But the big contacts stick together."},why:()=>"The coil has let go, and the pump runs on. The overload relay couldn't stop it either: it only opens the line of the coil too. Switch it off at the disconnect or the breaker, and put in a new contactor."},
 {k:"gone",who:"cont",ask:"The pump runs. The power is gone for two seconds and then comes back.",ev:B=>{B.key("pa").st.on=false;B.changed();B.after(2,C=>{C.key("pa").st.on=true;C.changed()})},no:{breaker:"Without power there are no amps, so nothing trips.",relay:"Without power there are no amps. The relay even cools down.",none:"For two seconds the coil gets nothing. What happens to the holding contact?"},why:()=>"The coil lets go at once, and with it the holding contact opens. When the power comes back the pump waits for START."},
 {k:"coil",who:"cont",ask:"The pump runs. The wire on <b>A1</b> of the contactor slips off and hangs in the air.",ev:B=>{const w=WX.mWire(B,"st.4","cc.A1"),v=WX.mWire(B,"cc.14","cc.A1");[w,v].forEach(q=>{q.off=WX.tkey(q.a.p,q.a.t)===WX.jK(B,"cc.A1")?"a":"b"})},no:{breaker:"The wire touches nothing, so nothing flows through it.",relay:"The motor took no more amps than before. The relay has no reason to trip.",none:"The coil has lost its 120 V. What holds the contacts in now?"},why:()=>"No voltage on the coil, and the spring opens the contacts. No flag shows and no breaker has tripped. When you find a starter like this, follow the 120 V."}];
const outcome=(B,c)=>{const C=B.clone(),t0=C.simT,d={a:0,s:0};c.ev(C);C.changed();C.each=()=>{d.a=Math.max(d.a,leg(C,1),leg(C,2),leg(C,3));if(!d.s&&(trip(C)||!C.key("pa").st.on))d.s=C.simT-t0;return !!d.s};C.tick(c.who==="relay"?600:4);d.now=leg(C);return d};
const which=WL.rounds({n:6,name:"Case",h:400,low:.42,meter:false,end:"All six right. The breaker takes the shorts, the overload relay takes too many amps for too long, and the contactor only does what its coil says.",
 make(i,used,W){if(!i)deal=(()=>{const g=w=>CASES.filter(c=>c.who===w).sort(()=>Math.random()-.5),l=[g("breaker")[0],...g("relay").slice(0,2),g("none")[0],g("cont")[0]],r=CASES.filter(c=>!l.includes(c));return [...l,WX.pick(r)].sort(()=>Math.random()-.5)})();
  const c=deal[i],B=unit({dr:c.dr,run:300}),d=outcome(B,c);return {B,case:c.k,kind:"opts",q:"Who opens?",opts:WHO,ask:c.ask,hold:"Say first who opens. Then it happens here.",right:v=>v===c.who||c.no[v],why:()=>c.why(d),start(W){TL.over(W);W.S.speed=1},
   after(W){const B=W.M.B,m=B.key("mo");B.after(.7,C=>{c.ev(C);if(c.k==="short")TL.over(W,TL.short(m.x+300,m.y+50));if(c.k==="ground")TL.over(W,TL.short(m.x+262,m.y+44,12));C.changed();if(c.slow)W.S.speed=40});B.each=()=>{if(c.slow&&trip(B)&&W.S.speed>1)W.S.speed=1;return false}}}}});
let deal=[];
/* ---------- tasks: wire it ---------- */
const {jOn,jTap,jIn,jHold,jMot,jJam}=WX,WIRE=WX.jobMade({ask:"The three legs to the pump are wired. What is missing is the 120 V for the coil. START has to start the pump and STOP to stop it, it has to run on when you let go of START, and the overload relay has to be able to stop it.",
 parts:`pa panel3 0 30 Panel
cc cont3 340 20 Contactor M
ol ol3 340 210 Overload relay
mo m3 10 230 Pump motor
st sta2 640 50 Station`,st:{pa:{v:208,amps:40},cc:{v:120},ol:{dial:15.4,cls:10},mo:{hp:5,v:200,dr:"pump"}},given:POWER,
 sol:STATION.split("\n"),
 tests:[["Press START and let go",B=>{const m=jHold(B,"start","cc",4)||jMot(B,{n:"The pump"});return m?[false,m]:[true,"The contactor holds itself in, and the pump runs."]}],
  ["Press STOP",B=>{jOn(B);B.run(1);jTap(B,"start",2);if(!jIn(B))return [false,"It doesn't run yet."];jTap(B,"stop",1);return jIn(B)?[false,"It goes on running. STOP has to be in front of both START and the contact 13-14."]:[true,"It stops and stays off."]}],
  ["Jam the pump",B=>jJam(B,{n:"The pump"})],
  ["Lose the power for two seconds",B=>{jOn(B);B.run(1);jTap(B,"start",2);if(!jIn(B))return [false,"It doesn't run yet."];jOn(B,false);B.run(2);jOn(B);B.run(2);return jIn(B)?[false,"The pump starts by itself when the power comes back."]:[true,"It stays off until somebody presses START."]}]],
 hints:["The way of the 120 V: L1, STOP, START, A1. Then from A2 back to N.","STOP is closed until you press it, so it comes first: L1 to 1, 2 to 3, 4 to A1.","The holding contact goes around START: from 3 to 13, and from 14 to A1.","The contact 95-96 opens on a trip. It lies between A2 and N: A2 to 95, 96 to N."],
 done:"That's the circuit of nearly every start and stop station, with a pump, a saw or a compressor on it. On 480 V a small transformer makes the 120 V, and the rest stays the same."});

window.LESSON={id:"tph-starters",sec:"3-Phase Motor Control",secHref:"/threephase/",title:"Starters and overloads",
 lead:"A contactor switches the motor, its own contact keeps it running after you let go of START, and an overload relay stops it before it burns.",
 steps:[three,sealed,again,inside,small,dial,cls],see:WL.see({k:"dol",intro:"The same starter as it hangs on a wall: 480 V for a 10 hp pump, and a small transformer that makes the 120 V for its coil. Light up a circuit, then make something fail, and look who opens."}),
 tryIntro:"Say who stops the motor, set a relay, find out why one keeps tripping, wire a starter, and take a service call.",
 tasks:[{t:"Who opens?",intro:"A motor runs, and something happens. Say who opens the circuit, then watch it.",mount:which},
  {t:"Set the dial",intro:"New motors, new relays. Measure what they get, read the nameplate, and set the dial.",mount:TL.task("Set the dial",{only:t=>!/wye-delta/.test(t.ask),how:"The dial is set in amps of the motor, not of the wire or the breaker. A motor for 230/460 V has two numbers on its nameplate: 24.6/12.3 A means 24.6 A on 240 V and 12.3 A on 480 V. So measure which volts it gets. With a service factor of 1.15 set the full number, with 1.0 set 90 % of it."})},
  {t:"Why does it trip?",intro:"Four fans, four relays that have tripped again and again. Clamp the legs and say why.",mount:TL.task("Why does it trip?",{fn:"a"})},
  {t:"Wire the starter",intro:"Buttons, coil, holding contact and overload contact: wire the small circuit yourself.",mount:WL.job({J:WIRE,h:420,small:"pa 0 10,cc 252 10,ol 252 195,st 50 185,mo -14 350"})},
  {t:"Service call",intro:"A 10 hp pump on 480 V. Measure until you can prove what's wrong with it.",mount:WL.call({from:["dolD seal","dolC dial","dolA olC","dolC brg","dolE weld","dolA trO","dolC over","dolD wireS","dolA coilO","dolE stW"],h:560})}],
 job:`<p>Nearly every 3-phase pump, fan and compressor has a starter in front of it. When it doesn't run, look first at who has opened:</p>
<div class="wbTs"><table class="wbTb"><tr><th>What you find</th><th>What it means</th><th>What comes next</th></tr>
<tr><td>The breaker has tripped, or fuses are blown</td><td>A short, or a winding that touches the frame</td><td>Leave it off. Read the ohms from leg to leg and from each leg to ground first.</td></tr>
<tr><td>The flag of the overload relay shows</td><td>Too many amps for too long</td><td>Look for the reason, then reset it. See below.</td></tr>
<tr><td>Nothing has tripped, and the contactor is out</td><td>Its coil gets no voltage</td><td>Follow the 120 V: control fuse, STOP, safeties, coil, 95-96.</td></tr>
<tr><td>The contactor is in, and the motor hums</td><td>A leg is missing, or something is stuck</td><td>Switch it off at once. Then read the volts from leg to leg, above and below the contactor.</td></tr></table></div>
<h3>When the overload relay has tripped</h3>
<ol><li><b>Lock it out.</b> With a switch or a thermostat in the coil's line, the motor starts the moment you push reset.</li>
<li><b>Turn the shaft by hand.</b> It has to turn freely. Look for a stuck wheel, a dry bearing, a belt that has come off its pulley.</li>
<li><b>Compare the dial with the nameplate.</b> Take the amps that belong to your volts: 24.6/12.3 A at 230/460 V means 12.3 A on 480 V.</li>
<li><b>Let it cool down for a few minutes,</b> reset it once and start it.</li>
<li><b>Clamp all three legs</b> and compare them with the nameplate:</li></ol>
<div class="wbTs"><table class="wbTb"><tr><th>The three legs</th><th>What's behind it</th></tr>
<tr><td>All below the nameplate, and close together</td><td>The dial is set too low, or a loose lug heats the relay</td></tr>
<tr><td>All above it</td><td>The motor has too much to do: too much air or water, the wrong pulley, a bearing</td></tr>
<tr><td>One at 0</td><td>A leg is lost: a fuse, a burnt contact, or the supply</td></tr>
<tr><td>More than about 10 % apart</td><td>Read the volts from leg to leg. A few volts of difference are enough</td></tr>
<tr><td>About six times the nameplate, and it stays there</td><td>The shaft doesn't turn. Switch it off</td></tr></table></div>
<h3>Setting a new one</h3>
<ul><li><b>Dial:</b> the full load amps from the nameplate with a service factor of 1.15 or more. With 1.0 many makers want 90 % of them. Read the sheet that comes with the relay.</li>
<li><b>Class:</b> the lowest one that lets the motor start. 10 or 20 for most, 30 only for heavy wheels.</li>
<li><b>Reset:</b> some relays can reset themselves. Leave it on <b>manual</b> wherever a motor that starts by itself could hurt somebody.</li></ul>
<h3>Stay safe</h3>
<ul><li><b>The top of the contactor stays live</b> when the motor is off. Lock out the disconnect and check all three legs, to each other and to ground.</li>
<li><b>Never bridge 95-96,</b> and don't turn the dial up so that it stops tripping. After that nothing protects the motor.</li>
<li><b>Don't switch a tripped breaker back on just to see.</b> OSHA wants you to find out first that it's safe (1910.334). Onto a short, a breaker has to break all those amps once more.</li>
<li><b>An open starter with the power on</b> can throw an arc. Only do it if you're trained and dressed for it.</li></ul>
<h3>Mistakes that cost time</h3>
<ul><li><b>Setting the dial from a table or from the wire size.</b> The tables of the code are for wires and breakers. The relay goes by the nameplate.</li>
<li><b>Resetting it again and again.</b> Every start heats the windings once more.</li>
<li><b>Class 30 for a motor that drags.</b> It hides a bad bearing until the motor burns.</li>
<li><b>Taking the three legs for good because the pump runs.</b> With one leg dead it goes on running, and burns.</li></ul>`,
 sources:[["The Engineering Mindset: how electric motors work","https://theengineeringmindset.com/how-electric-motors-work/"],
  ["EEP: inside a thermal overload relay, bimetal strips, slide, release and dial","https://electrical-engineering-portal.com/working-principle-of-thermal-motor-protection-relay"],
  ["DigiKey: an overload relay taken apart, 95-96 and 97-98","https://forum.digikey.com/t/how-does-a-motor-starter-s-thermal-overload-block-work/39292"],
  ["Schneider Electric: trip classes 10, 20 and 30 at six times the setting","https://www.se.com/us/en/faqs/FA87530/"],
  ["Control.com: which trip class for which motor","https://control.com/technical-articles/overcurrent-protection-motor-starter-trip-classes-for-industrial-motors/"],
  ["Schneider Electric: the dial, with a service factor of 1.15 and of 1.0","https://www.se.com/ca/en/faqs/FA121687/"],
  ["EEPower: sizing overload protection, NEC 430.32, 125 and 115 %","https://eepower.com/technical-articles/sizing-overload-protection-for-motors-above-1-hp/"],
  ["Rockwell overload relay: trips from 120 % of the dial, warning about automatic reset","https://literature.rockwellautomation.com/idc/groups/literature/documents/in/193-in083_-en-e.pdf"],
  ["BCcampus, Basic Motor Control: overload relays","https://opentextbc.ca/basicmotorcontrol/chapter/overload-relays/"],["BCcampus, Basic Motor Control: low-voltage release and protection","https://opentextbc.ca/basicmotorcontrol/chapter/lvr-lvp/"],
  ["EEPower: starters that put the motor straight on the line","https://eepower.com/technical-articles/motor-starters-part-1-direct-on-line/"],
  ["OSHA 1910.334(b)(2): before a tripped breaker goes back on","https://osha.gov/laws-regs/standardinterpretations/2001-11-19-0"]]};
})();
