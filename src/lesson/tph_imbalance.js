/* ============ Lesson: Single phasing and voltage imbalance ============ */
(()=>{
const T=TL.t,A=v=>(v<20?v.toFixed(1):Math.round(v).toLocaleString("en-US"))+" A",V=v=>v.toFixed(1)+" V",P=v=>v.toFixed(1)+" %",r1=v=>Math.round(v*10)/10,R3=Math.sqrt(3);
/* how far the one that is furthest from the average is away from it */
const mean=l=>l.reduce((a,b)=>a+b)/l.length,far=l=>{const m=mean(l);return l.reduce((a,x,i)=>Math.abs(x-m)>Math.abs(l[a]-m)?i:a,0)},off=l=>Math.abs(l[far(l)]-mean(l)),un=l=>100*off(l)/mean(l);
/* ---------- the starter of most steps: a 10 hp pump motor, 200 V, 28.3 A, on a 208Y/120 V panel behind a fused disconnect ----------
 o: l1 l2 l3 how many of its volts a leg still has, b the number of a blown fuse, run it has been running for so many seconds, mo the motor, dial */
const PAIR=[["T1","T2"],["T2","T3"],["T3","T1"]],PARTS=`pa panel3 0 30 Panel
di fdisc3 270 20 Fused disconnect
cc cont3 470 20 Contactor M
ol ol3 470 210 Overload relay
mo m3 130 240 Pump motor
sw toggle 720 60 Switch`,WIRES=`pa.L1 di.L1 bk
pa.L2 di.L2 rd
pa.L3 di.L3 bl
di.T1 cc.L1 bk
di.T2 cc.L2 rd
di.T3 cc.L3 bl
cc.T1 ol.L1 bk
cc.T2 ol.L2 rd
cc.T3 ol.L3 bl
ol.T1 mo.T1 bk
ol.T2 mo.T2 rd
ol.T3 mo.T3 bl
pa.L1 sw.1 or
sw.2 cc.A1 or
cc.A2 ol.95 wh
ol.96 pa.N wh`;
const unit=(o={})=>{const legs={};["l1","l2","l3"].forEach(k=>{if(o[k])legs[k]=o[k]});
 const B=WL.board(PARTS,WIRES,{pa:{v:208,amps:100,...legs},di:{amps:50,...(o.b?{["b"+o.b]:true}:{})},cc:{v:120},ol:{dial:o.dial||28.3,cls:10},mo:{hp:10,v:200,dr:"pump",...o.mo},sw:{in:!!o.run}},"pa 0 10,di 250 10,sw 60 215,cc 250 225,ol 250 415,mo -20 555",{},.2);if(o.run){B.run(o.run);B.msgs=[]}return B};
const turns=B=>Math.abs(B.key("mo").st.w||0)>.5,inn=B=>!!B.key("cc").st.in,trip=B=>!!B.key("ol").st.trip,leg=(B,n)=>B.iOf(B.key("ol"),"h"+n),legs=B=>[1,2,3].map(n=>leg(B,n)),volts=B=>PAIR.map(([a,b])=>B.v(B.key("mo"),a,b));
/* what has been read since the board was as it is now. A leg may be clamped anywhere behind the panel */
const inLeg=(B,w,n)=>[w.a,w.b].some(e=>["di","cc","ol"].includes(B.byId(e.p).k)&&/^[LT]/.test(e.t)&&e.t[1]==n),clamped=(W,n)=>{const B=W.M.B,r=[...W.M.reads].reverse().find(q=>{const w=q.fn==="a"&&B.wires.find(w=>w.id===q.w);return w&&q.on&&q.t>=(W.from||0)&&inLeg(B,w,n)});return r?WL.amps(r):null},read=(W,i)=>{const r=W.got("v","mo."+PAIR[i][0],"mo."+PAIR[i][1],q=>q.on&&q.t>=(W.from||0));return r?r.x:null};

/* ---------- 1: the percent ---------- */
const three=WL.step({t:"Three readings, one percent",h:380,low:.5,near:true,make:()=>unit({run:20,l2:.985,l3:.95}),leads:["mo.T1",null],
 body:"<p>A 3-phase motor wants the same volts between all three legs. In a real building they're never quite the same. How far they are apart is given in percent, as <b>voltage unbalance</b> or imbalance:</p><ol><li>Read all three pairs, at the motor, while it runs.</li><li>Take the average.</li><li>Find the reading that is <b>furthest from the average</b>, up or down.</li><li>Divide that distance by the average, times 100.</li></ol><p>Up to <b>1 %</b> a motor runs as its nameplate says. That's the limit in the NEMA standard for motors.</p>",
 mathT:"Why at the motor, and while it runs",math:"<p>A loose lug or a burnt contact only loses volts while amps go through it. With the motor off all three pairs can look perfect.</p><p>And between the panel and the motor sit a disconnect, fuses, a contactor and a lot of lugs. So the panel can be fine, and the motor still gets three different voltages.</p>",
 under(W){const l=[0,1,2].map(i=>read(W,i)),all=l.every(x=>x!=null),m=all?mean(l):0,b=s=>`<b>${s}</b>`;return TL.tab(["","Volts","From the average"],[...PAIR.map(([a,c],i)=>[`${a} to ${c}`,l[i]!=null?b(V(l[i])):"",W.did&&all?V(Math.abs(l[i]-m)):""]),["Average",all?b(V(m)):"",""]],W.did&&all?far(l):-1)},
 btns(W){const l=[0,1,2].map(i=>read(W,i));return l.every(x=>x!=null)?[["-","Furthest from the average is"],...l.map((x,i)=>["f"+i,V(x),W.pick===i])]:[]},
 press(k,W){const l=[0,1,2].map(i=>read(W,i)),i=+k[1],m=mean(l);W.pick=i;W.did=i===far(l);W.BN.say(W.did?`Yes: ${V(l[i])} is ${V(off(l))} away from it.`:`${V(l[i])} is only ${V(Math.abs(l[i]-m))} away from the average of ${V(m)}. Look the other way too.`,W.did?"ok":"")},
 each(W){const n=[0,1,2].filter(i=>read(W,i)!=null).length;if(n!==W.n){W.n=n;W.redo()}},
 todo:[["The pump runs. Read the volts from <b>T1</b> to <b>T2</b>, at the motor.",W=>read(W,0)!=null,["v mo.T1 mo.T2"]],
  ["Now <b>T2 to T3</b> and <b>T3 to T1</b>.",W=>read(W,1)!=null&&read(W,2)!=null,["v mo.T2 mo.T3","v mo.T3 mo.T1"]],
  ["The table has the average. Which reading is <b>furthest</b> away from it? Press its button.",W=>!!W.did,["btn:f0"]]],
 end(W){const l=volts(W.M.B);return `${V(off(l))} ÷ ${V(mean(l))} × 100 = <b>${P(un(l))}</b>. That's more than 1 %, so this motor gets hotter than it should. And note which reading it was: not the lowest one.`}});

/* ---------- 2: what it does to the amps ---------- */
const weak=(W,k)=>{const B=W.M.B;B.key("pa").st.l3=1-k/100;B.changed();W.k=k;B.after(.3,()=>{});W.from=B.simT+.01};
/* the points that have been found lie between the lines 6 and 10 times as much */
const ratio=(W,h)=>{const w=W.root.clientWidth>=760?(W.root.clientWidth-44)/2|0:Math.max(300,W.root.clientWidth-22),lf=44,rt=16,tp=26,bt=h-38,X=v=>r1(lf+(w-lf-rt)*v/4),Y=v=>r1(bt-(bt-tp)*v/40);let g=TL.t(lf,14,"UNBALANCE OF THE AMPS, IN %",13.5,"","start");
 g+=`<path d="M${X(0)} ${Y(0)}L${X(4)} ${Y(40)}L${X(4)} ${Y(24)}Z" fill="var(--warn)" opacity=".2"/>`;
 [0,10,20,30,40].forEach(v=>{g+=`<path d="M${lf} ${Y(v)}H${w-rt}" stroke="var(--line)" stroke-width="1" opacity=".55"/>${TL.t(lf-7,Y(v)+4.5,v,12.5,"var(--muted)","end",600)}`});[0,1,2,3,4].forEach(v=>{g+=TL.t(X(v),bt+17,v,12.5,"var(--muted)",v===4?"end":"middle",600)});g+=TL.t((lf+w-rt)/2,bt+33,"unbalance of the volts, in %",12.5,"var(--muted)","middle",600);
 [[10,4,"10 times"],[6,4,"6 times"]].forEach(([k,x,s])=>{g+=`<path d="M${X(0)} ${Y(0)}L${X(x)} ${Y(k*x)}" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="6 5" fill="none"/>${TL.t(X(3.35),Y(k*3.35)+(k===10?-9:19),s,13,"var(--muted)",k===10?"end":"start",600)}`});
 (W.pts||[]).forEach((q,i,l)=>{const now=q.k===W.k;g+=`<circle cx="${X(q.v)}" cy="${Y(q.a)}" r="${now?7:5}" fill="${now?"var(--lsA)":"var(--muted)"}" stroke="var(--paper)" stroke-width="2"/>`;if(now)g+=`<text x="${X(q.v)+(q.v>2.4?-12:12)}" y="${Y(q.a)+(q.v>2.4?-10:5)}" style="font:700 14px var(--display),sans-serif;text-anchor:${q.v>2.4?"end":"start"};fill:var(--ink);paint-order:stroke;stroke:var(--paper);stroke-width:4px;stroke-linejoin:round">${P(q.a)}</text>`});
 return `<svg class="tlC" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Unbalance of the amps against unbalance of the volts">${g}</svg>`};
const amps2=WL.step({t:"A small percent, and the amps run wild",h:380,low:.5,near:true,fn:"a",make:()=>unit({run:20}),
 body:"<p>The same pump. Now other loads in the building pull leg L3 down, a little more each time. What do the amps of the motor do?</p><p>The point in the chart shows both unbalances: that of the volts, and that of the amps. Both are worked out in the same way.</p>",
 mathT:"Why so few volts do so much",math:"<p>Three unequal voltages act like three equal ones plus a small set that turns <b>backward</b>. The rotor runs against that one. For the backward field it is as if the motor stood still, or worse.</p><p>And a motor that stands still takes six times its amps and more. So 3 % of the volts, turning backward, can bring in 20 % more amps in one leg.</p>",
 btns:W=>[["-","The other loads pull L3 down by"],...[0,5,10].map(k=>["p"+k,k+" %",(W.k||0)===k])],
 press(k,W){weak(W,+k.slice(1));if(W.pts&&W.pts.length)W.auto=true;W.BN.live()},
 each(W){const l=[1,2,3].map(n=>clamped(W,n)),k=W.k||0,p=W.pts||(W.pts=[]);if(!k&&l[0]!=null)W.one=l[0];if(k&&!p.some(q=>q.k===k)&&(l.every(x=>x!=null)||W.auto&&W.M.B.simT>W.from+.6)){const B=W.M.B;p.push({k,v:un(volts(B)),a:un(legs(B))})}},
 under(W){const l=[1,2,3].map(n=>clamped(W,n)),k=W.k||0,q=(W.pts||[]).find(q=>q.k===k),x=q?legs(W.M.B):l,b=s=>`<b>${s}</b>`,hi=q?x.indexOf(Math.max(...x)):-1;
  return `<div class="tlTwo">${ratio(W,W.root.clientWidth>=760?212:200)}${TL.tab(["","Amps"],[...[0,1,2].map(i=>["L"+(i+1),x[i]!=null?b(A(x[i])):""]),["Unbalance, volts",q?b(P(q.v)):""],["Unbalance, amps",q?b(P(q.a)):""]],hi)}</div>`},
 todo:[["All three legs give the same volts. Clamp <b>L1</b>, between the overload relay and the motor.",W=>!!W.one,["a ol.T1 mo.T1"]],
  [W=>`${A(W.one||0)}, and the other two read the same.||Now let the other loads pull L3 down by <b>5 %</b>. Clamp all three legs again.`,W=>(W.pts||[]).some(q=>q.k===5),["btn:p5","wait .5","a ol.T1 mo.T1","a ol.T2 mo.T2","a ol.T3 mo.T3"]],
  [W=>{const q=(W.pts||[]).find(q=>q.k===5);return `${q?`${P(q.v)} in the volts, ${P(q.a)} in the amps.`:""}||And at <b>10 %</b>? This time the point comes by itself.`},W=>(W.pts||[]).some(q=>q.k===10),["btn:p10","wait 1"]]],
 end(W){const q=(W.pts||[]).find(q=>q.k===10)||{v:1,a:1},x=Math.max(...legs(W.M.B));return `${P(q.v)} in the volts, ${P(q.a)} in the amps: <b>${Math.round(q.a/q.v)} times as much</b>. It is always about 6 to 10 times. One leg carries ${A(x)} now, and the winding behind it gets the heat.`}});

/* ---------- 3: what the amps do to the windings ----------
 The rule and the curve are NEMA's: extra heat 2 x percent squared, and how much load a motor may still take. The windings of this one get 80°C warmer than the room (40°C) at full load, a quarter of that without load.
 S: u percent of unbalance, l load in percent, c the windings now */
const NEMA=[[0,1],[1,1],[1.5,.97],[2,.95],[2.5,.93],[3,.89],[3.5,.85],[4,.82],[4.5,.78],[5,.76]],may=u=>{const i=Math.max(1,NEMA.findIndex(q=>q[0]>=u)),[a,p]=NEMA[i-1],[b,q]=NEMA[i];return p+(q-p)*(u-a)/(b-a)},
 warmTo=(u,l)=>40+80*(.25+.75*l*l/1e4)*(1+2*u*u/100),lasts=c=>2**((120-c)/10),F9=c=>Math.round(Math.round(c)*1.8+32),fits=S=>S.l<=may(S.u)*100+.4;
const glass=(x,y,h,c)=>{const Y=v=>r1(y+h-(v-20)/160*h),bad=c>122.5;return `<rect x="${x-10}" y="${y-10}" width="20" height="${h+24}" rx="10" fill="#eef3f5" stroke="#7d868c" stroke-width="1.5"/><circle cx="${x}" cy="${y+h+19}" r="15" fill="url(#r_redF)" stroke="#5d0f06" stroke-width="1.3"/><rect x="${x-3.6}" y="${Y(c)}" width="7.2" height="${r1(y+h+12-Y(c))}" fill="#d0301c"/><path d="M${x-5.5} ${y-4}V${y+h}" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".9"/>${[40,80,120,160].map(v=>`<path d="M${x+11} ${Y(v)}h7" stroke="var(--ink)" stroke-width="1.6"/>${T(x+22,Y(v)+5,v+"°",14,v===120?"":"var(--muted)","start",v===120?700:600)}`).join("")}<path d="M${x-16} ${Y(120)}H${x+18}" stroke="${bad?"var(--bad)":"var(--ok)"}" stroke-width="3"/>`};
const curve=(x,y,w,h,S)=>{const X=u=>r1(x+w*u/5),Y=l=>r1(y+h-h*(l-60)/45),d=NEMA.map(([u,l])=>`${X(u)} ${Y(l*100)}`).join("L"),ok=fits(S),px=X(S.u),py=Y(S.l),end=S.u>3.4;
 return `<path d="M${d}L${X(5)} ${y}H${x}Z" fill="var(--bad)" opacity=".13"/><path d="M${d}L${X(5)} ${y+h}H${x}Z" fill="var(--ok)" opacity=".13"/>${[60,80,100].map(l=>`<path d="M${x} ${Y(l)}H${x+w}" stroke="var(--line)" stroke-width="1" opacity=".6"/>${T(x-13,Y(l)+5,l,13,"var(--muted)","end",600)}`).join("")}${[0,1,2,3,4,5].map(u=>T(X(u),y+h+18,u,13,"var(--muted)","middle",600)).join("")}${T(x+w/2,y+h+35,"unbalance of the volts, in %",13,"var(--muted)","middle",600)}${T(x-32,y-12,"LOAD IT MAY TAKE, IN %",13.5,"","start")}
 <path d="M${d}" fill="none" stroke="var(--ink)" stroke-width="2.2" stroke-linejoin="round"/>${T(X(4.93),y+56,"too hot",15,"var(--bad-t)","end")}${T(X(.12),y+h-10,"fine",15,"var(--ok-t)","start")}<circle cx="${px}" cy="${py}" r="8" fill="${ok?"var(--ok)":"var(--bad)"}" stroke="var(--paper)" stroke-width="2.4"/><text x="${px+(end?-12:12)}" y="${py+19}" style="font:700 15px var(--display),sans-serif;text-anchor:${end?"end":"start"};fill:var(--ink);paint-order:stroke;stroke:var(--paper);stroke-width:4px;stroke-linejoin:round">${S.l} %</text>`};
const span=(x,y,w,c)=>{const v=lasts(c),f=Math.min(1,v),s=v>.93?"as long as it should":v>.72?"a little shorter":v>.6?"two thirds as long":v>.42?"half as long":v>.29?"a third as long":v>.2?"a quarter as long":v>.14?"a sixth as long":"a tenth and less";return T(x,y,"THE INSULATION LASTS",13.5,"","start")+T(x+w,y,s,15.5,v>.93?"var(--ok-t)":"var(--bad-t)","end")+`<rect x="${x}" y="${y+8}" width="${w}" height="12" rx="6" fill="var(--panel-edge)"/><rect x="${x}" y="${y+8}" width="${r1(Math.max(12,w*f))}" height="12" rx="6" fill="${v>.93?"var(--ok)":"var(--bad)"}"/>`};
const warm=WL.scene({t:"Every percent makes heat",label:"A motor cut open, how hot its windings are, and how much load it may take",keep:[2,3],
 body:"<p>More amps make more heat. The NEMA standard has a rule of thumb for it: take the percent <b>squared, times two</b>. By so many percent the windings warm up more than they should.</p><p>With 3.5 % that is 2 × 3.5 × 3.5 = about <b>25 %</b>. The windings of this motor get 80°C warmer than the room when all is well. A quarter more makes 20°C on top.</p><p>That may not sound like much. But every <b>10°C</b> (18°F) more cut the life of the insulation in half.</p>",
 mathT:"How hot windings may get",math:"<p>The nameplate has the <b>insulation class</b> and the hottest room the motor was made for, mostly 40°C (104°F). Above that, windings of class B may get 80°C warmer and those of class F 105°C.</p><p>The chart is the curve from the NEMA standard. It says how much load a motor may take on bad volts without getting hotter than on good ones. It ends at 5 %: with more than that a motor shouldn't run at all.</p>",
 S:()=>({u:0,l:100,c:120,a:0,did:{}}),box:w=>w?[760,372]:[452,602],
 draw(S,W,w){const h=Math.max(0,(S.c-40)/80),pic=(x,y)=>`<g transform="translate(${x} ${y})">${TL.cut({h:h<1?h:1+(h-1)*1.6})}</g>`,hot=S.c>122.5;
  const num=(x,y)=>T(x,y,`${Math.round(S.c)}°C`,27,hot?"var(--bad-t)":"","middle")+T(x,y+19,`${F9(S.c)}°F`,15,"var(--muted)","middle",600);
  const tr=(k,x,y,tw)=>k==="u"?T(x,y-22,w?"UNBALANCE OF THE VOLTS":"UNBALANCE",13.5,"","start")+T(x+tw,y-21,`${S.u} %`,18,"","end")+WL.track("u",{x,y,w:tw,min:0,max:5,step:.5,v:S.u,name:"Unbalance of the volts",text:S.u+" percent"}):T(x,y-22,"LOAD ON THE MOTOR",13.5,"","start")+T(x+tw,y-21,`${S.l} %`,18,"","end")+WL.track("l",{x,y,w:tw,min:60,max:100,step:1,v:S.l,name:"Load on the motor",text:S.l+" percent"});
  return w?pic(6,24)+glass(384,34,150,S.c)+num(392,250)+span(22,262,322,S.c)+curve(494,38,246,190,S)+tr("u",22,342,322)+tr("l",420,342,320)
   :pic(6,16)+glass(384,30,140,S.c)+num(390,238)+span(20,248,300,S.c)+curve(56,306,376,150,S)+tr("u",24,548,182)+tr("l",246,548,182)},
 slide(k,v,S){S[k]=v;if(k==="u"&&v>=3.5)S.did.u=true},
 frame(S,W,dt,svg){const to=warmTo(S.u,S.l),was=Math.round(S.c);S.c+=(to-S.c)*Math.min(1,dt*1.7);if(Math.abs(to-S.c)<.15)S.c=to;S.a=(S.a+dt*46)%11;if(Math.round(S.c)!==was||S.c===to&&S.z!==to){S.z=to;W.draw()}const b=svg.querySelector(".tlRb");if(b)b.setAttribute("transform",`translate(0 ${r1(S.a)})`)},
 note:S=>fits(S)?S.u<=1?S.l<100?"The volts are good. It could take its full load.":"Good volts, full load: that's how the maker meant it.":`With ${S.u} % of unbalance it may take ${Math.round(may(S.u)*100)} % of its load. It gets ${S.l} %.`:`Too much: with ${S.u} % of unbalance NEMA allows ${Math.round(may(S.u)*100)} % of its load, and it gets ${S.l} %.`,
 todo:[["Full load, and all three volts are equal: 120°C, as the maker meant it. Slide the <b>unbalance</b> up to <b>3.5 %</b> and watch the thermometer.",W=>W.S.u===3.5&&W.S.c>139,["slide:u 3.5","wait 4"]],
  ["20° hotter, and the insulation lasts a quarter as long.||The volts stay bad for now. Take <b>load</b> away until the windings are back at <b>120°C</b>.",W=>W.S.did.u&&W.S.u===3.5&&fits(W.S)&&W.S.c<120.6,["slide:l 85","wait 4"]],
  ["So 3.5 % cost you 15 % of the motor.||The power company has done something: <b>2 %</b> are left. How much load may the motor take now?",W=>W.S.did.u&&W.S.u===2&&W.S.l>=93&&fits(W.S)&&W.S.c<121,["slide:u 2","slide:l 95","wait 4"]]],
 end:"<b>95 %.</b> So a 10 hp motor on 2 % of unbalance is a 9.5 hp motor. If its pump needs all 10 hp, then either the volts get better or the motor gets bigger."});

/* ---------- 4: where it comes from: the loads on the panel ----------
 A panelboard with twelve places. The two breakers of a row hang on the same leg, and the legs change from row to row. The pump has the places of rows 4 to 6 on the left, nine single ones are left, three on each leg.
 S: on what hangs on each of the nine places ([name, amps] or null), sel the place whose wire is in the hand, hide the sums are not shown, msg the last thing that happened
 In this building every 8 A pull the volts of their leg down by 1. The volts between two legs then follow from the two */
const PL=[[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[1,3],[1,4],[1,5]],legOf=i=>PL[i][1]%3,LG=["L1","L2","L3"],sums=S=>[0,1,2].map(n=>S.on.reduce((a,q,i)=>a+(q&&i!==S.sel&&legOf(i)===n?q[1]:0),0)),
 legV=a=>{const e=a.map(x=>120-x/8),b=(p,q)=>Math.sqrt(p*p+q*q+p*q);return [b(e[0],e[1]),b(e[1],e[2]),b(e[2],e[0])]},atPump=S=>legV(sums(S)),pumpUn=S=>un(atPump(S));
const wire=(d,c,z=5)=>{const k=WX.WCOL[c];return `<g fill="none" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"><path d="${d}" stroke="${k[2]}" stroke-width="${z+2}"/><path d="${d}" stroke="${k[1]}" stroke-width="${z}"/><path d="${d}" stroke="#fff" stroke-opacity=".3" stroke-width="1.3" transform="translate(-.8 -1)"/></g>`},LC=["bk","rd","bl"];
/* the panel, 452 x 372 with the names of the circuits on both sides. ho the breaker of the pump, from its terminals the wires are drawn by the one who calls */
const PY=r=>104+r*46,panelPic=S=>{const a=sums(S),lug=[176,226,276],free=S.sel!=null;let g="";
 /* the feeder comes in at the top, with a clamp on each leg */
 g+=lug.map((x,i)=>wire(`M${x} 34V66`,LC[i],9)).join("")+lug.map((x,i)=>{const v=S.hide?null:a[i],hi=!S.hide&&a[i]===Math.max(...a)&&pumpUn(S)>=.5;return `<rect x="${x-23}" y="2" width="46" height="34" rx="6" fill="url(#zLcd)" stroke="#23282b" stroke-width="1.6"/>${T(x,18,v==null?"?":v+" A",16,hi?"#a3190c":"#10181c")}<rect x="${x-17}" y="24" width="34" height="6" rx="3" fill="#0b0d0f" opacity=".28"/>${v?`<rect x="${x-17}" y="24" width="${r1(Math.max(5,34*Math.min(1,v/72)))}" height="6" rx="3" fill="${hi?"#c0281c":"#23343c"}"/>`:""}`}).join("");
 g+=rSh(230,374,132,7)+rBox(104,52,238,318,10,"cab",{r:4,grain:true})+`<rect x="112" y="60" width="222" height="302" rx="3" fill="#aab3b8" stroke="#4b5257" stroke-width="1.4"/><rect x="112" y="60" width="222" height="16" fill="#000" opacity=".16"/>`+[[118,66],[328,66],[118,356],[328,356]].map(([x,y])=>rBolt(x,y,2.6)).join("");
 /* the bars behind the breakers */
 g+=`<rect x="194" y="78" width="58" height="276" fill="#1d2327"/>`+[202,217,232].map(x=>`<rect x="${x}" y="78" width="11" height="272" fill="url(#r_cuV)" stroke="#4e200c" stroke-width=".7"/>`).join("")+lug.map((x,i)=>wire(`M${x} 56V70Q${x} 78 ${[207,222,237][i]} 84`,LC[i],8)).join("")+[207,222,237].map(x=>`<circle cx="${x}" cy="86" r="5.4" fill="url(#r_chromeV)" stroke="#23282b" stroke-width=".8"/>`).join("");
 for(let r=0;r<6;r++){const y=PY(r),n=r%3,c=WX.WCOL[LC[n]][1];g+=`<rect x="186" y="${y+15}" width="74" height="9" fill="url(#r_cuH)" stroke="#4e200c" stroke-width=".7"/><rect x="205" y="${y+9}" width="34" height="21" rx="4" fill="${c}" stroke="#fff" stroke-opacity=".85" stroke-width="1.3"/>${T(222,y+25,LG[n],15,"#fff")}`}
 /* one breaker: m -1 on the left, 1 on the right */
 const brk=(m,y,h,on,t)=>{const x=m<0?120:250,X=v=>m<0?x+v:x+76-v;return `<rect x="${x}" y="${y}" width="76" height="${h}" rx="4" fill="url(#r_blackF)" stroke="#000" stroke-width="1"/><path d="M${x+3} ${y+2}h70" stroke="#fff" stroke-opacity=".28"/>${h<60?`<rect x="${X(m<0?34:68)}" y="${y+10}" width="34" height="${h-20}" rx="3" fill="#0b0d0f"/><rect x="${X(m<0?on?51:35:on?67:51)}" y="${y+11}" width="16" height="${h-22}" rx="2.500" fill="url(#r_whiteV)" stroke="#4b5257" stroke-width=".7"/>${T(X(on?42:59),y+25.500,on?t||"":"",12.5,"#dfe5e8")}`:""}`},scr=(x,y)=>`<circle cx="${x}" cy="${y}" r="6.4" fill="url(#zBrass)" stroke="#2b1d08" stroke-width=".9"/><path d="M${x-3.4} ${y-1.500}l6.800 3" stroke="#2b1d08" stroke-width="1.4"/>`;
 /* the three poles of the pump */
 g+=WL.hot("pump","The breaker of the pump, three poles",brk(-1,PY(3),131,true)+[3,4,5].map(r=>`<rect x="154" y="${PY(r)+10}" width="34" height="19" rx="3" fill="#0b0d0f"/><rect x="171" y="${PY(r)+11}" width="16" height="17" rx="2.500" fill="url(#r_whiteV)" stroke="#4b5257" stroke-width=".7"/>`).join("")+`<rect x="175" y="${PY(3)+19}" width="8" height="93" rx="2" fill="url(#r_whiteH)" stroke="#4b5257" stroke-width=".7"/>`+[3,4,5].map(r=>scr(130,PY(r)+19.5)).join(""),[116,PY(3),80,131]);
 PL.forEach(([s,r],i)=>{const m=s?1:-1,y=PY(r),q=S.on[i],sel=S.sel===i,tx=s?316:130,nx=s?352:94,an=s?"start":"end",cy=y+19.5,amp=q?[15,20,30,40].find(b=>q[1]<=b*.8):0;
  const w=q?sel?wire(`M${s?348:98} ${cy}H${s?338:108}Q${s?330:116} ${cy} ${s?327:119} ${cy-13}`,"bk",4.6)+`<path d="M${s?327:119} ${cy-13}l${s?-3:3} -9" stroke="#d98a55" stroke-width="4" stroke-linecap="round"/>`:wire(`M${s?348:98} ${cy}H${tx}`,"bk",4.6):"";
  const lab=q?T(nx,y+17,q[0],15,sel?"var(--lsA)":"",an)+T(nx,y+34,q[1]+" A",14.5,sel?"var(--lsA)":"var(--muted)",an):T(nx,y+25,free?"free, press here":"free",14,free?"var(--ok-t)":"var(--muted)",an,free?700:600);
  g+=WL.hot("c:"+i,q?`${q[0]}, ${q[1]} A, on ${LG[legOf(i)]}`:`A free breaker on ${LG[legOf(i)]}`,brk(m,y,39,!!q&&!sel,amp?amp+"":"")+(q&&sel?"":scr(tx,cy))+w+(q&&!sel?scr(tx,cy):"")+(sel?scr(tx,cy):"")+lab,s?[250,y-3,200,45]:[2,y-3,194,45],sel)});return g};
/* the volts between its leads, at the pump */
const pumpTab=(x,y,S,ask)=>{const v=atPump(S),p=pumpUn(S),ok=p<.5;return T(x,y,"VOLTS AT THE PUMP",13.5,"","start")+PAIR.map(([a,b],i)=>T(x,y+24+i*22,`${a} to ${b}`,15,"var(--muted)","start",600)+T(x+148,y+24+i*22,ask?"?":V(v[i]),16,"","end")).join("")+(ask?"":T(x,y+102,P(p),27,ok?"var(--ok-t)":p>1?"var(--bad-t)":"var(--warn-t)","start")+T(x+70,y+101,"unbalance",15,"var(--muted)","start",600))};
const PM=top=>({id:"pm",type:"m3",label:"",x:0,y:0,st:{hp:10,v:200,dr:"pump",w:1,top}}),pumpPic=(x,y,s,S,top)=>{const p=PM(top);return `<g transform="translate(${x} ${y}) scale(${s})" pointer-events="none">${WX.WA.m3(p,{})}${WX.WROT.m3(p).map(q=>`<g transform="translate(${q[0]} ${q[1]}) scale(1 ${q[2]})"><g class="pmR">${q[3]}</g></g>`).join("")}${WX.WOV.m3(p)}</g>`};
const service=(S,w)=>{const x0=w?304:0,ys=[3,4,5].map(r=>PY(r)+19.5),px=w?26:4,py=w?214:398,s=w?.88:.7;
 const leads=w?ys.map((y,i)=>wire(`M434 ${y}H${[322,338,354][2-i]}V${r1(py+[50,80,110][i]*s)}H${r1(px+270*s)}`,LC[i])).join(""):ys.map((y,i)=>wire(`M130 ${y}H${[20,48,76][i]+px}V${py+3}`,LC[i])).join("");
 return `<g transform="translate(0 6)">${pumpPic(px,py,s,S,!w)}<g transform="translate(${x0} 0)">${panelPic(S)}</g>${leads}${w?pumpTab(40,40,S,S.hide):pumpTab(262,410,S,S.hide)}</g>`};
/* the wheel of the pump */
const spin=(S,W,dt,svg)=>{S.a=(S.a+dt*330)%360;svg.querySelectorAll(".pmR").forEach(e=>e.setAttribute("transform",`rotate(${r1(S.a)})`))};
/* a press on the panel: take a wire off, then put it on a free breaker */
const move=(p,S)=>{if(p==="pump"){S.msg="The pump takes the same amps from all three legs. It isn't what makes them unequal.";return}const i=+p.slice(2);if(S.on[i]){S.sel=S.sel===i?null:i;S.msg=S.sel===i?`${S.on[i][0]}: its wire is off. Press a free breaker.`:"The wire is back where it was.";return}
 if(S.sel==null){S.msg="This one is free. First press a circuit to take its wire off.";return}const a=legOf(S.sel),b=legOf(i),q=S.on[S.sel];S.on[i]=q;S.on[S.sel]=null;S.sel=null;S.n=(S.n||0)+(a!==b?1:0);S.msg=a===b?`${q[0]} hangs on ${LG[b]} as before. Breakers side by side, and every third row, get the same leg.`:`${q[0]}: from ${LG[a]} to ${LG[b]}.`};
const spread=WL.scene({t:"Spread the loads",label:"An open panel with nine circuits and a pump, and the volts at the pump",keep:[1,2],
 body:"<p>Why do the legs differ at all? Mostly because of the <b>single-phase loads</b> on the same supply. Each of them hangs on one leg only. The more amps a leg has to carry, the more of its volts stay behind in the feeder and the transformer.</p><p>In a 3-phase panel the legs change from row to row: <b>L1, L2, L3, L1, L2, L3</b>. The two breakers side by side share a leg. So a circuit only has to move one row to hang on another one.</p><p>That's an electrician's job, with the panel switched off. But you're the one who finds out, because your motor suffers from it.</p>",
 mathT:"When it isn't the loads",math:"<p>The amps of the legs are nearly equal, and the volts still aren't? Then the reason lies further up:</p><ul><li>a loose or burnt connection in the feeder, the disconnect or the contactor,</li><li>a transformer bank that's too small or made of only two transformers (open delta),</li><li>a blown fuse on the capacitors that correct the power factor,</li><li>the power company's own lines. Measure at the main switch, write down the three volts and the time, and call them.</li></ul>",
 S:()=>({on:[["Space heaters",24],["Copier",10],null,["Window units",22],["Refrigerator",5],["Receptacles",8],["Lights",18],null,null],sel:null,a:0,msg:""}),box:w=>w?[760,388]:[452,540],
 draw:(S,W,w)=>service(S,w),tap:move,note:S=>S.msg||"Press a circuit to take its wire off its breaker. Then press a free breaker.",
 frame:spin,
 todo:[["L1 carries most of it, and the pump gets three different voltages. Press one of the circuits on <b>L1</b>: that takes its wire off.",W=>W.S.sel!=null&&legOf(W.S.sel)===0||!!W.S.n,["tap:c:3"]],
  ["Now press a <b>free</b> breaker on another leg.",W=>!!W.S.n,["tap:c:2"]],
  [W=>`||Go on until the pump gets less than <b>0.5 %</b>.`,W=>!!W.S.n&&W.S.sel==null&&pumpUn(W.S)<.5,["tap:c:6","tap:c:7"]]],
 end:W=>`${LG.map((n,i)=>`${n} ${sums(W.S)[i]} A`).join(", ")}: <b>${P(pumpUn(W.S))}</b>. Nothing was wrong with the pump, and you never touched it. Look at the panel at a busy hour: at night, with everything off, its legs are all equal.`});

/* ---------- 5: a leg gets lost while it runs ---------- */
const lose=WL.step({t:"A leg gets lost while it runs",h:380,low:.5,near:true,fn:"a",make:()=>TL.log(unit({run:20}),{on:B=>!!B.key("di").st.b3,T:300,step:.05,jump:1,q:{a:B=>leg(B,1),c:B=>leg(B,3),...TL.HEAT}}),
 body:"<p>The worst unbalance is a leg that's gone: a blown fuse, a burnt contact, a wire that came off. The motor runs on two legs. That's called <b>single phasing</b>.</p><p>A motor that's already turning goes on turning. It sounds a little rougher, and that's all you notice.</p>",
 mathT:"Where the volts on the dead leg come from",math:"<p>The two legs that are left still make a turning field in the iron, together with the rotor. That field cuts through the third winding as well and makes volts in it, like a generator does. So the dead lead shows 80 to 90 % of the volts and more, as long as the motor turns.</p><p>A relay that only looks at the volts may not notice it either. A good phase monitor looks at how equal they are.</p>",
 btns:W=>[["blow",W.M.B.key("di").st.b3?"Fuse F3 is blown":"Blow fuse F3",W.M.B.key("di").st.b3],["wait","Wait",W.S.speed>1]],
 press(k,W){const B=W.M.B;if(k==="blow"){if(B.key("di").st.b3||!turns(B))return;W.was=leg(B,1);W.from=B.simT+.01;B.key("di").st.b3=true;B.changed()}else W.S.speed=W.S.speed>1?1:25},
 each(W){const B=W.M.B;if(!trip(B))W.two=leg(B,1);else if(!W.gone){W.gone=B.simT-W.from;W.S.speed=1;W.redo()}},
 under:W=>TL.pair(W,{title:"AMPS IN L1 AND L3",T:300,unit:"min",Y:60,yt:[0,20,40,60],lines:[["a","var(--lsA)","L1"],["c","var(--lsB)","L3"]],vf:A,h:140,left:36,...(W.was?{line:[W.was,"before"],lineAt:"end"}:{})},{title:"HEAT IN %: AT 100 IT TRIPS OR BURNS",T:300,unit:"min",Y:120,yt:[0,50,100],lines:[["r","var(--lsA)","Relay"],["m","var(--lsB)","Windings"]],vf:v=>Math.round(v)+" %",line:[100,""],h:140,left:36}),
 todo:[["Clamp <b>L1</b> while everything is fine.",W=>!W.was&&clamped(W,1)!=null,["a ol.T1 mo.T1"]],
  [W=>`${A(W.was||leg(W.M.B,1))}.||Press <b>Blow fuse F3</b>. Then clamp L1 again, and L3.`,W=>!!W.was&&clamped(W,1)!=null&&clamped(W,3)!=null,["btn:blow","wait 1","a ol.T1 mo.T1","a ol.T3 mo.T3"]],
  [W=>`${A(clamped(W,1)||0)} in L1, and nothing in L3.||Now read the <b>volts</b> at the motor, from <b>T2 to T3</b>.`,W=>!!W.was&&read(W,1)!=null,["v mo.T2 mo.T3"]],
  [W=>`${Math.round(read(W,1)||0)} V on a leg that is dead: the turning motor makes them itself.||Press <b>Wait</b> and watch who stops it.`,W=>!!W.gone,["btn:wait","until ol tripped"]]],
 end:W=>`${A(W.two)}, ${r1(W.two/W.was)} times as much as before: the overload relay stopped the pump after ${TL.clock(W.gone)}. But a motor that only has to work half as hard takes less than the dial on two legs, and a plain relay lets it run on. An electronic one notices the missing leg and trips within seconds.`});

/* ---------- 6: it can't start on two legs ---------- */
const X3=[["P2","T1"],["P1","T2"],["P1","T3"]],cross=(W,n)=>{const o=[1,2,3].filter(k=>k!==n).map(k=>W.got("v","di.P"+k,"di.T"+n,q=>q.on&&q.t>=(W.from||0))).filter(Boolean);return o.length?o[0].x:null};
const start=WL.step({t:"Stopped, it can't start again",h:380,low:.5,near:true,make:()=>unit({b:3}),
 body:"<p>On two legs a standing motor has no turning field, only one that goes back and forth. It hums, takes its starting amps and doesn't turn.</p><p>So which fuse is it? With the power on, the quick way is <b>crosswise</b>: one lead on top of one fuse, the other lead on the bottom of <b>another</b> one.</p><ul><li><b>Full volts:</b> the fuse at the bottom lead is good.</li><li><b>0 V:</b> that one is blown.</li></ul>",
 mathT:"Two traps with the meter",math:"<p><b>Straight across</b> a fuse a good one reads 0 V, because both ends are the same leg. A blown one may read the full volts, but only while something behind it is connected.</p><p><b>Volts that come back:</b> if a control transformer hangs between two legs behind the fuses, it can lead volts to the bottom of the blown one. So check each fuse from both of the other legs, or switch off and use ohms: 0 Ω is good, OL is blown.</p>",
 btns:W=>[["new","Put in a new fuse F3",!W.M.B.key("di").st.b3],["reset","Push the reset"]],
 press(k,W){const B=W.M.B;if(k==="new"){if(!B.key("di").st.b3)return;if(!cleared(W)){W.BN.say("Which one is it? Prove it with the meter first.");return}if(B.key("sw").st.in&&inn(B)){W.BN.say("Switch it off first.","bad");return}B.key("di").st.b3=false;W.fresh=true}else{const p=B.key("ol");if(!p.st.trip){W.BN.say("It hasn't tripped.");return}WX.T.ol3.do[0][1](p,B)}B.changed();W.BN.live()},
 each(W){const B=W.M.B;if(!W.hum&&trip(B)){W.hum=W.from=B.simT;B.key("sw").st.in=false;B.changed()}if(!trip(B)&&inn(B)&&!turns(B))W.two=leg(B,1);/* the relay cools down quickly here */if(trip(B)&&B.key("ol").st.h>.9)B.key("ol").st.h=Math.max(.9,B.key("ol").st.h-.06)},
 under(W){const l=[1,2,3].map(n=>cross(W,n));return TL.tab(["Fuse","Crosswise","So it is"],[1,2,3].map(n=>["F"+n,l[n-1]!=null?`<b>${Math.round(l[n-1])} V</b>`:"",l[n-1]!=null?l[n-1]>100?"good":"blown":""]),l.findIndex(x=>x!=null&&x<50))},
 todo:[["One of the three fuses is blown, and nobody knows. <b>Switch the pump on</b> and listen.",W=>!!W.hum,["knob:sw","until ol tripped"]],
  [W=>`It hums at ${A(W.two||0)} on two legs, until the relay trips.||Now check the fuses crosswise: from the metal cap on top of <b>F1</b> to the bottom end of <b>F3</b>. Then the other two.`,W=>[1,2,3].every(n=>cross(W,n)!=null),["v di.P1 di.T3","v di.P1 di.T2","v di.P2 di.T1"]],
  ["0 V at the bottom of F3, 208 V at the other two.||Put in a <b>new fuse</b>, push the <b>reset</b> and start it.",W=>!!W.fresh&&turns(W.M.B)&&inn(W.M.B),["btn:new","btn:reset","knob:sw","wait 3"]]],
 end:"A fuse doesn't blow by itself. Before you leave, look for the reason: a loose lug that gets hot, a stiff bearing, a winding on its way to ground. And look at the other motors on the same supply: they may have run on two legs as well."});
const cleared=W=>{const x=cross(W,3);return x!=null&&x<50};

/* ---------- 7: motor or power ---------- */
/* stop, each motor lead one place further, start */
const roll=B=>{const w=[1,2,3].map(n=>B.wires.find(q=>q.a.p===B.key("ol").id&&q.a.t==="T"+n)),e=w.map(q=>q.b.t);B.key("sw").st.in=false;B.changed();B.run(.5);w.forEach((q,i)=>{q.b.t=e[(i+2)%3]});B.key("mo").st.w=0;B.key("sw").st.in=true;B.changed();B.run(12);B.msgs=[]};
const onLeg=(B,n)=>B.wires.find(q=>q.a.p===B.key("ol").id&&q.a.t==="T"+n).b.t;
const sick={motor:{mo:{sht:2,shk:.035}},power:{l1:.94}};
const whose=WL.step({t:"Is it the motor or the power?",h:380,low:.5,near:true,fn:"a",make:()=>unit({run:20,...sick.motor}),
 body:"<p>The amps of a motor aren't equal. That can come from the supply, and it can come from the motor: a winding with shorted turns takes too much as well.</p><p>There's a simple test. Move all three leads of the motor <b>one place further</b>: T1 to where T2 was, T2 to where T3 was, T3 to where T1 was. It still turns the same way, but each winding gets another leg now. Then look where the high reading went.</p><ul><li>It <b>stays on its leg</b>: the fault is in the supply.</li><li>It <b>moves along with the motor lead</b>: the fault is in the motor.</li></ul>",
 mathT:"Why all three leads, and not two",math:"<p>If you swap only two leads, the motor turns backward. A pump or a fan then takes other amps, and you can't compare them any more. Moving all three keeps the order of the legs, and so the direction.</p>",
 btns:W=>[["-","The motor leads"],["roll",W.moved?"move them back":"move them one place"],["-","Fault in"],["motor","the motor",W.say==="motor"],["power","the supply",W.say==="power"]],
 press(k,W){const B=W.M.B;if(k==="roll"){roll(B);if(W.moved)roll(B);W.moved=W.moved?0:1;W.from=B.simT;W.BN.show({stay:true});W.BN.say(W.moved?"Stopped, all three leads moved, and started again.":"The leads sit where they were.");return}
  if(!(W.A&&W.A[0]&&W.A[1]&&[0,1].every(i=>W.A[i].every(x=>x!=null)))){W.BN.say("You can't know that yet. Clamp all three legs, move the leads, and clamp again.");return}W.say=k;W.BN.say(k==="motor"?"Yes. The high reading moved along with its lead.":"Then it would have stayed on its leg. Look at the table: did it?",k==="motor"?"ok":"")},
 each(W){const i=W.moved||0,L=W.A||(W.A=[[null,null,null],[null,null,null]]);[1,2,3].forEach(n=>{const x=clamped(W,n);if(x!=null)L[i][n-1]=x})},
 under(W){const L=W.A||[[],[]],B=W.M.B,row=(i,name)=>{const l=L[i]||[],all=l.length===3&&l.every(x=>x!=null),m=all?Math.max(...l):0;return [name,...[0,1,2].map(n=>l[n]!=null?`${l[n]===m?`<b>${A(l[n])}</b>`:A(l[n])}<small>on T${(n+(i?2:0))%3+1}</small>`:"")]};return TL.tab(["Amps","L1","L2","L3"],[row(0,"As it was"),row(1,"Moved by one")],W.moved||0)},
 todo:[["Clamp all three legs, between the overload relay and the motor.",W=>!!W.A&&W.A[0].every(x=>x!=null),["a ol.T1 mo.T1","a ol.T2 mo.T2","a ol.T3 mo.T3"]],
  [W=>`${W.A&&W.A[0].every(x=>x!=null)?`L${W.A[0].indexOf(Math.max(...W.A[0]))+1} is the high one, with motor lead T${W.A[0].indexOf(Math.max(...W.A[0]))+1} on it.`:""}||<b>Move the leads</b> one place, and clamp all three again.`,W=>!!W.A&&W.A[1].every(x=>x!=null),["btn:roll","wait .5","a ol.T1 mo.T3","a ol.T2 mo.T1","a ol.T3 mo.T2"]],
  ["Look at the small letters in the table.||Which side has the fault? Press it.",W=>W.say==="motor",["btn:motor"]]],
 end:"The high reading is still on T2, and T2 sits on another leg now. So it's the motor: shorted turns in one winding. It will burn, so order a new one today. Had it stayed on L2, the motor would be fine, and you'd go on looking towards the panel."});

/* ---------- Try it: another panel each time. The three meters are off, so one has to add up what hangs on each leg ---------- */
const STUFF=[["Space heaters",20,24],["Window units",17,22],["Water heater",12,16],["Coffee maker",12,14],["Lights",12,18],["Dishwasher",13,16],["Copier",8,12],["Ice machine",8,12],["Receptacles",6,12],["Vending",7,10],["Refrigerator",5,8],["Exhaust fan",4,7],["Sign",3,6]];
/* the fewest moves that bring the pump well below 0.5 %, as [from,to],… in an order in which there is always a free place */
const plan=on=>{const at=on.map((q,i)=>q?i:-1).filter(i=>i>=0);let best=null;for(let c=0;c<3**at.length;c++){const leg=at.map((_,j)=>Math.floor(c/3**j)%3);if([0,1,2].some(l=>leg.filter(x=>x===l).length>3))continue;const mv=at.filter((i,j)=>legOf(i)!==leg[j]).length;if(best&&mv>=best.mv)continue;const a=[0,0,0];at.forEach((i,j)=>{a[leg[j]]+=on[i][1]});if(un(legV(a))<.42)best={mv,leg}}
 if(!best)return null;const s=[...on],want=new Map(at.map((i,j)=>[on[i][0],best.leg[j]])),out=[],spot=l=>s.findIndex((q,t)=>!q&&legOf(t)===l);
 for(let k=0;k<9;k++){const from=s.findIndex((q,i)=>q&&want.get(q[0])!==legOf(i)&&spot(want.get(q[0]))>=0);if(from<0)break;const to=spot(want.get(s[from][0]));out.push([from,to]);s[to]=s[from];s[from]=null}return s.every((q,i)=>!q||want.get(q[0])===legOf(i))?out:null};
const shuffle=l=>l.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const panels=WL.rounds({n:3,name:"Panel",scene:{label:"An open panel with nine circuits and a pump",box:w=>w?[760,388]:[452,540],draw:(S,W,w)=>service(S,w),note:S=>S.msg||"Press a circuit to take its wire off, then a free breaker.",keep:[1,2],frame:spin},
 make(i,used){let on,p,f;for(let z=0;z<900;z++){f=shuffle([0,1,2])[0];if(used.includes(f))continue;const l=shuffle(STUFF).slice(0,6).map(([n,a,b])=>[n,a+Math.floor(Math.random()*(b-a+1))]).sort((a,b)=>b[1]-a[1]),rest=shuffle([0,1,2].filter(n=>n!==f)),pl=n=>shuffle([n,n+3,n+6]);on=Array(9).fill(null);pl(f).forEach((t,k)=>{on[t]=l[k]});const [a,b]=pl(rest[0]),[c]=pl(rest[1]);on[a]=l[3];on[b]=l[4];on[c]=l[5];if(un(legV(sums({on})))<1.25)continue;p=plan(on);if(p&&p.length>=2)break}used.push(f);
  const all=on.reduce((a,q)=>a+(q?q[1]:0),0);return {S:{on,sel:null,a:0,msg:"",hide:true},kind:"check",ask:i?"Another building, and this time a different leg is overloaded. Bring the pump below <b>0.5 %</b>.":"The meters are switched off. Add up the amps of each leg, and move circuits until the pump gets less than <b>0.5 %</b>.",
   tap:(q,S)=>move(q,S),right(_,W){const S=W.S;if(S.sel!=null)return `The wire of ${S.on[S.sel][0].toLowerCase()} hangs loose. Put it on a breaker first.`;const a=sums(S),p=pumpUn(S),h=a.indexOf(Math.max(...a)),l=a.indexOf(Math.min(...a));return p<.5||`Still ${P(p)}: ${LG[h]} carries ${a[h]} A, and ${LG[l]} only ${a[l]} A.`},
   after:W=>W.set({hide:false,msg:"The meters are on again."}),hint:`Rows 1 and 4 hang on L1, rows 2 and 5 on L2, rows 3 and 6 on L3. All together it's ${all} A, so each leg should get about ${Math.round(all/3)} A.`,
   way:()=>[...p.flatMap(([a,b])=>["tap:c:"+a,"tap:c:"+b]),'css:[data-w="check"]'],why:W=>`${LG.map((n,k)=>`${n} ${sums(W.S)[k]} A`).join(", ")}. That leaves ${P(pumpUn(W.S))} at the pump.`}},
 end:"Clamp the three legs of a panel at a busy hour, and you know in a minute whether somebody should move a few circuits."});

/* ---------- See it: what a phase monitor sees, and what it doesn't ---------- */

const seeIt=WL.see({k:"rtu",paths:[0,2,3],intro:"A rooftop unit, 208 V, 3-phase. Its phase monitor compares the three legs and cuts the 24 V when something is wrong with them. Here it's set to 4 % of unbalance. Find out what it notices, and what it doesn't.",tries:[
 ["Take 10 % off leg L3","That makes 3 % of unbalance, and the monitor keeps quiet. The compressor takes about 16, 13 and 10 A now, where it was 12 A in each leg.",B=>{B.key("pa").st.l3=.9},1],
 ["Take 15 % off leg L3","That's nearly 5 %. The monitor waits five seconds, because a short dip does no harm. Then it cuts the 24 V, and everything stops.",B=>{B.key("pa").st.l3=.85},1],
 3,
 ["Burn a contact of contactor C, on a hot day","The compressor runs on two legs, with twice its amps. The monitor sits ahead of the contactor. It sees three good legs and keeps its green light on. Only the protector inside the compressor helps, and it needs minutes.",B=>{B.key("cc").st.r3="open";B.env.Tout=113},25],
 ["Weld the contact of the monitor, then lose leg L2","Its red light is on, but nothing stops. Compressor and blower go on, with two legs. After about two minutes the overload relay of the blower trips.",B=>{B.key("pm").st.stuck=true;B.key("pa").st.l2=0},10]]});

window.LESSON={id:"tph-imbalance",sec:"3-Phase Motor Control",secHref:"/threephase/",title:"Single phasing and voltage imbalance",lead:"A motor wants the same volts on all three legs. A few percent less on one of them make it hot, and a lost leg burns it.",
 steps:[three,amps2,warm,spread,lose,start,whose],see:seeIt,
 tryIntro:"Work out the percent, spread the loads of a panel, find the blown fuse, tell a bad motor from bad power, and take a service call.",
 tasks:[{t:"How many percent?",intro:"Three readings, one number. Do it by hand once or twice and it sticks.",mount:TL.task("Volts unbalance",{n:4})},
  {t:"Spread the loads",intro:"Three panels in which one leg has to carry far too much.",mount:panels},
  {t:"Which fuse?",intro:"One of the three is blown, or none. And a transformer behind them that leads volts back.",mount:TL.task("Which fuse?",{n:4})},
  {t:"Motor or power?",intro:"The amps aren't equal. Clamp them, move the leads, clamp again.",mount:TL.task("Motor or power?",{n:3})},
  {t:"Service call",intro:"Pumps, a rooftop unit, a compressor and a duct heater. Something is wrong with a leg or with a motor.",mount:WL.call({from:["dolB leg3","dolC unb","rtuA leg","dolB pole","dolC lug","pwsC leg3","dolC sht","dolB blade3","heatB leg3","dolB heater","seqB unb1","dolB wo"],h:560})}],
 job:WX.nb(`<p>You get here when an overload relay trips again and again, when a motor hums and doesn't start, or when one runs hotter than it should.</p>
<h3>Check the three legs</h3>
<ol><li><b>Clamp all three legs</b> while it runs. Up to about 10 % from the average can come from 1 % in the volts. One leg at 0 A is a lost leg, and the other two carry nearly double.</li>
<li><b>Read the three pairs of volts</b> at the motor, still running, and work out the percent.</li>
<li><b>More than 1 %?</b> Read again at the top of the contactor, at the disconnect and in the panel. Where the three get equal, the bad spot lies between this place and the last one.</li>
<li><b>Unequal at the main switch, too?</b> Clamp the legs there. Unequal amps: the loads need to be spread. Equal amps: write down volts and time, and call the power company.</li>
<li><b>Good volts, but unequal amps?</b> Move all three motor leads one place and clamp again. If the high reading moves along, it's the motor.</li></ol>
<h3>What you find, and what it means</h3>
<div class="wbTs"><table class="wbTb"><tr><th>What you find</th><th>What it means</th></tr>
<tr><td>It hums and doesn't turn</td><td>Only two legs get there. Switch it off at once, then look for the fuse, the contact or the lug</td></tr>
<tr><td>It runs, one leg reads 0 A, the other two far too much</td><td>It lost the leg while it was running. It won't start again</td></tr>
<tr><td>One pair of volts is right, the two others are low</td><td>The leg that the two low ones share has the trouble</td></tr>
<tr><td>All volts are fine with the motor off</td><td>Nothing yet. A bad connection only shows while amps go through it</td></tr>
<tr><td>A contact reads volts from top to bottom while it's pulled in</td><td>It's burnt. Read all three, and compare</td></tr>
<tr><td>The red light of the phase monitor</td><td>Most of the time it's right. Read the volts before you blame it</td></tr></table></div>
<h3>What protects the motor</h3>
<ul><li><b>The overload relay,</b> with its dial at the amps of the nameplate. A plain one only sees too many amps, so it needs a minute or so, and a motor with half its load may run on two legs without tripping it.</li>
<li><b>An electronic overload relay</b> compares the three legs. It trips within seconds when one is missing.</li>
<li><b>A phase monitor</b> watches the supply. Whatever goes wrong behind it, a contact or a lug, it can't see.</li></ul>
<h3>Stay safe</h3>
<ul><li><b>Don't try again and again.</b> A motor that hums on two legs takes about six times its amps, and that can ruin its insulation in 15 to 90 seconds.</li>
<li><b>The dead lead isn't dead.</b> As long as the motor turns it makes volts on it. Switch off, lock out, and check all three.</li>
<li><b>Never bridge a phase monitor</b> and never turn up the dial to get a machine going.</li>
<li><b>Power off before you touch a fuse</b> or move a wire, and take a fuse puller.</li></ul>
<h3>Mistakes that cost time</h3>
<ul><li><b>A new motor because the amps aren't equal,</b> without a look at the volts. The new one will be just as hot.</li>
<li><b>Judging a fuse by its looks.</b> It needs a meter.</li>
<li><b>A new fuse and gone.</b> It blew for a reason: a loose lug, a stiff bearing, a winding on its way to ground.</li>
<li><b>Taking the distance from the highest to the lowest</b> for the percent. It's the distance from the average.</li></ul>`),
 sources:[["The Engineering Mindset: three-phase electricity explained","https://theengineeringmindset.com/three-phase-electricity-explained/"],
  ["U.S. Department of Energy: eliminate voltage unbalance (formula, amps 6 to 10 times, extra heat, causes)","https://docs.nlr.gov/docs/fy13osti/56005.pdf"],
  ["Nidec U.S. Motors: unbalanced voltage, after NEMA MG 1","https://acim.nidec.com/motors/usmotors/TechDocs/ProFacts/Unbalanced-Voltage"],
  ["Engineering Toolbox: how much load a motor may take on unbalanced volts (NEMA curve)","https://www.engineeringtoolbox.com/amp/electrical-motor-voltage-imbalance-d_648.html"],
  ["Engineering Toolbox: insulation classes, how hot windings may get, half the life for 10°C","https://www.engineeringtoolbox.com/nema-insulation-classes-d_734.html"],
  ["ABB: three-phase voltage imbalance, not above 5 %, and single-phase loads as the usual cause","https://library.e.abb.com/public/772bbffb5d6f41ffb88fc5d9da927dfd/LVD-EOTKN113U-EN_Three_Phase_Voltage_Imbalance_A.pdf"],
  ["ACHR News: voltage unbalance and motors","https://www.achrnews.com/articles/158597-motors-the-proactive-approach-to-voltage-unbalance"],
  ["EC&M: moving the three leads to find out whether it's the motor","https://www.ecmweb.com/maintenance-repair-operations/motors/article/20899778/unbalanced-current"],
  ["Kele: a 3-phase motor with one lost phase","https://www.kele.com/content/blog/2017/08/28/tech-talk-3-phase-motor-with-one-lost-phase"],
  ["Open textbook, Basic Motor Control: the crosswise check of fuses","https://opentextbc.ca/basicmotorcontrol/chapter/crisscross-voltmeter-method/"],
  ["Schneider Electric: overload relays and phase loss, solid state, bimetal and melting alloy","https://productinfo.se.com/9065ct9701_catalog/9065ct9701-overload-relays-and-thermal-units-catalog/English/9065CT9701%20Overload%20Relays%20and%20Thermal%20Units_0000354340.xml/$/PhaseLoss-46AEF2E1"],
  ["ICM Controls ICM450A: a phase monitor, its settings and what it does","https://s3.amazonaws.com/s3.supplyhouse.com/product_files/ICM%20Controls-ICM450A-PLUS-Install.pdf"]]};
})();
