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
  ["The table has the average. Which reading is <b>furthest</b> away from it? Press it above the drawing.",W=>!!W.did,["btn:f0"]]],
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
 under(W){const L=W.A||[[],[]],B=W.M.B,row=(i,name)=>{const l=L[i]||[],all=l.length===3&&l.every(x=>x!=null),m=all?Math.max(...l):0;return [name,...[0,1,2].map(n=>l[n]!=null?`${l[n]===m?`<b>${A(l[n])}</b>`:A(l[n])}<small>T${(n+(i?2:0))%3+1}</small>`:"")]};return TL.tab(["Amps","L1","L2","L3"],[row(0,"As it was"),row(1,"Moved by one")],W.moved||0)},
 todo:[["Clamp all three legs, between the overload relay and the motor.",W=>!!W.A&&W.A[0].every(x=>x!=null),["a ol.T1 mo.T1","a ol.T2 mo.T2","a ol.T3 mo.T3"]],
  [W=>`${W.A&&W.A[0].every(x=>x!=null)?`L${W.A[0].indexOf(Math.max(...W.A[0]))+1} is the high one, with motor lead T${W.A[0].indexOf(Math.max(...W.A[0]))+1} on it.`:""}||<b>Move the leads</b> one place, and clamp all three again.`,W=>!!W.A&&W.A[1].every(x=>x!=null),["btn:roll","wait .5","a ol.T1 mo.T3","a ol.T2 mo.T1","a ol.T3 mo.T2"]],
  ["Look at the small letters in the table.||Which side has the fault? Press it.",W=>W.say==="motor",["btn:motor"]]],
 end:"The high reading is still on T2, and T2 sits on another leg now. So it's the motor: shorted turns in one winding. It will burn, so order a new one today. Had it stayed on L2, the motor would be fine, and you'd go on looking towards the panel."});

window.LESSON={id:"tph-imbalance",sec:"3-Phase Motor Control",secHref:"/threephase/",title:"Single phasing and voltage imbalance",lead:"A motor wants the same volts on all three legs. A few percent less on one of them make it hot, and a lost leg burns it.",
 steps:[three,amps2,lose,start,whose],see:WL.see({k:"rtu",intro:"A rooftop unit whose phase monitor watches the three legs."}),tryIntro:"",tasks:[],job:"",sources:[]};
})();
