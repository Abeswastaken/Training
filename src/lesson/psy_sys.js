/* ============ The air handler of psy_ahu.js as a running panel, with its path on the chart ============
 SY.scene(o): the drawing over the chart. SY.new(o) a machine m = {t,h outdoors, rt,rh return, f outdoor air %, v0 heat, v1 cooling, v2 reheat, v3 steam, all in %}. SY.run(m) works it out, SY.panel(o) is See it or a tool tab.
 Uses psy_air.js, psy_chart.js, psy_art.js, psy_ahu.js, lesson/run.js, lesson/psy_run.js. */
const SY={KEY:["o","r","m","p","k","y","u"],n:v=>Math.round(v).toLocaleString("en-US"),h2:v=>Math.abs(v)<50?"0":(Math.round(v/100)*100).toLocaleString("en-US"),f1:v=>v.toFixed(1),L:null,
 lanes(){return SY.L||(SY.L=PV.AL())},
 DAY:{hot:["Hot and humid",92,50],mild:["Mild and wet",68,90],dry:["Desert",104,12],cool:["Cool and dry",55,45],cold:["Winter",15,60]},
 new:(o={})=>Object.assign(HL.new("air",{}),{day:"hot",t:92,h:50,rt:75,rh:50,f:25,v0:0,v1:0,v2:0,v3:0},o),
 run:m=>{const k=[m.t,m.h,m.rt,m.rh,m.f,m.v0,m.v1,m.v2,m.v3,m.tw,m.q,m.lk].join();if(m._k!==k){m._k=k;m.r=PU.run({o:PA.fr(m.t,m.h/100),r:PA.fr(m.rt,m.rh/100),f:m.f/100,h:m.v0/100,c:m.v1/100,x:Math.max(m.v2,m.lk||0)/100,s:m.v3/100,tw:m.tw,cfm:m.q})}return m.r},
 /* the path on the chart: a leg for each machine that does something, and a number wherever the point has moved */
 over:(M,r,o={})=>{const C={p:"var(--hot)",k:"var(--cold)",y:"var(--hot)",u:"#5aa9b8"},segs=[{a:[r.r.T,r.r.W],b:[r.o.T,r.o.W],c:"var(--muted)",w:2,d:"5 4"}],marks=[],px=a=>[M.X(a.T),M.Y(a.W)],on=k=>!o.on||o.on[k];
  [["m","p"],["p","k"],["k","y"],["y","u"]].forEach(([a,b])=>{const A=px(r[a]),B=px(r[b]);if(on(a)&&on(b)&&Math.hypot(A[0]-B[0],A[1]-B[1])>3)segs.push({a:[r[a].T,r[a].W],b:[r[b].T,r[b].W],c:C[b],w:4})});
  const put=(k,t,c)=>{if(!on(k))return;const q=px(r[k]),w=marks.find(z=>Math.hypot(z.q[0]-q[0],z.q[1]-q[1])<(k==="u"?17:13));if(w){if(k==="u"){w.n=t;w.c=c}return}marks.push({T:r[k].T,W:r[k].W,n:t,c,q})};
  put("o","O","#c9661a");put("r","R","#6a4fb0");put("m",1,"#1f2528");put("p",2,"#1f2528");put("k",3,"#1f2528");put("y",4,"#1f2528");put("u",5,"#1f8a55");return {segs,marks,goal:o.goal,surf:o.surf}},
 /* what each machine does, as a card */
 card:(m,b)=>{const r=m.r,q=[["Heat, Btu/h",SY.h2(r.heat+r.re),"var(--hot)"],["Cooling, Btu/h",SY.h2(r.cool),"var(--cold)"],["Drain, gal/h",SY.f1(r.gal),"#5aa3e6"],["Steam, lb/h",SY.f1(r.lb),"#7b8790"]];return PV.card(b,"What it does",q)},
 box:q=>q?{s:452/656,A:[0,0,452,135],M:PC.map({y:139,h:300,T:[0,110],g:140})}:{s:1,A:[0,0,656,196],B:[0,202,196,254],M:PC.map({x:204,y:202,h:254,T:[0,110],g:140})},
 /* o: back(m) and card(m,box), tap: the stations can be pressed, on(m): which ones have been measured, goal(m): where the supply air has to land */
 scene:(o={})=>({vb:q=>q?"0 0 452 439":"0 0 656 456",
  draw:(p,m,L,q)=>{const b=SY.box(q);return `<svg x="0" y="0" width="${b.A[2]}" height="${b.A[3]}" viewBox="0 0 656 196">${PV.ahu(p,SY.lanes())}</svg><g id="${p}N"></g>${b.B?`<g id="${p}B"></g>`:""}${PC.back(b.M,{rh:[.2,.4,.6,.8],...(o.back||{}),id:p+"pc"})}`},
  set:(p,m,q)=>{const b=SY.box(q),r=SY.run(m),on=o.on?o.on(m):null;PV.ahuSet(p,{f:r.f,h:m.v0/100,c:m.v1/100,x:m.v2/100,s:m.v3/100,wet:r.wet,rain:r.rain});HL.fill(p+"N",PV.ahuN(b.s,{tap:o.tap,on}));if(b.B)HL.fill(p+"B",(o.card||SY.card)(m,b.B));HL.fill(p+"pc",PC.over(b.M,SY.over(b.M,r,{on,goal:o.goal&&o.goal(m)})))},
  frame:(p,m,q,x,dt)=>PV.ahuGo(p,m,dt,SY.run(m),SY.lanes())}),
 SL:[["v0","Heating valve",0,100,1,v=>v+"%"],["v1","Cooling valve",0,100,1,v=>v+"%"],["v2","Reheat valve",0,100,1,v=>v+"%"],["v3","Steam valve",0,100,1,v=>v+"%"],["f","Outdoor air",0,100,1,v=>v+"%"]],
 /* one sentence about what is going on */
 note:m=>{const r=SY.run(m),w=[];if(r.m.T<32&&m.v0<5)return `<b class="bad">The mixed air is at ${SY.n(r.m.T)}\u00b0F.</b> With no heat in front of it, it would freeze the water in the cooling coil. A real unit shuts down here: its freezestat trips.`;
  if(r.rain>.5)return `<b class="bad">Too much steam.</b> The air is full at ${SY.n(r.u.T)}\u00b0F, and the rest rains out in the duct.`;
  if(m.v0>4&&m.v1>4)w.push("<b class=\"bad\">You're heating and cooling the same air.</b> The two fight each other, and you pay for both.");
  if(m.v1>4)w.push(r.wet?`The cooling coil is at ${SY.n(r.fin)}\u00b0F, colder than the dew point of ${SY.n(r.p.dp)}\u00b0F. It drips.`:r.fin==null?"The air is already as cold as the chilled water. The coil does nothing.":`The cooling coil is at ${SY.n(r.fin)}\u00b0F, warmer than the dew point of ${SY.n(r.p.dp)}\u00b0F. It stays dry.`);
  if(m.v2>4&&m.v1>4)w.push("The reheat warms the dried air back up. No water goes back in.");else if(m.v0>4&&!w.length)w.push("Heating goes straight right. The water stays the same, so the air gets drier in percent.");
  if(m.v3>4)w.push("Steam goes nearly straight up.");return w.length?w.join(" "):"Everything is shut. The unit only mixes and filters. Open a valve."},
 reads:m=>{const r=SY.run(m),g=(v,u)=>`${v} <small>${u}</small>`;return [["Supply air (5)",g(SY.f1(r.u.T),"\u00b0F")],["Its humidity",g(SY.n(r.u.rh*100),"%")],["Its dew point",g(SY.n(r.u.dp),"\u00b0F")],["Water in it",g(SY.n(r.u.gr),"grains")]]},
 days:m=>["Outdoors",Object.entries(SY.DAY).map(([k,[t]])=>["d_"+k,t,{on:m.day===k}])],
 act:(k,m)=>{if(k.startsWith("d_")){const d=SY.DAY[k.slice(2)];Object.assign(m,{day:k.slice(2),t:d[1],h:d[2],rt:k==="d_cold"||k==="d_cool"?70:75,rh:k==="d_cold"?30:k==="d_cool"?40:50})}},
 panel:o=>HL.panel({kind:"air",p:"hs_",speeds:[["",1]],step:()=>{},key:()=>1,init:st=>{const m=SY.new({...o.start,...st});SY.run(m);return m},scene:SY.scene(o),sliderT:"Valves and dampers",sliders:SY.SL,set:(k,m)=>SY.run(m),note:SY.note,reads:SY.reads,groups:m=>[SY.days(m)],act:SY.act,...o})};
