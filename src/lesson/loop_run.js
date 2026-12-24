/* ============ The trainer's hot water loop inside a lesson ============
 HWL (loop.js) with its model and its drawing, as lesson/ctl_run.js does it for the air handlers. Look at: l the boiler room with the controller, r the floors with the outdoor sensor.
 HS.scene: the reset schedule as a line, under it what the floors need, beside it the top floor, below it the last day */
CTA.hwB=CTA.dT;HR.add(HWL,(p,L)=>LPA.hw(p,L),null,null,{H:424,GH:0,views:CTA});
CU.N.hw={l:["Boiler room",[0,0,452,424],"p"],r:["Floors, outdoors",[348,0,452,424],"p"]};
/* how the site's own test does the tests a learner does on the drawing */
HR.MEAS.hw={ts:["th:ts"],ot:["th:oa"],bt:["th:tb"],mx:["th:tb","th:ts","th:tr"],dz:["pt:z"],st:["pt:a","pt:b"],pu:["pt:b","pt:c"],am:["am:p"]};
const HS=(()=>{const {gt,plot,f0}=PL,W=PF.W,H=LPM.hw,r1=v=>v.toFixed(1),cl=PIDM.cl,GPM=35,
 /* the coolest water that still holds a floor at 70 with its valve wide open (35 gpm). V.gain: people and lights, 100% = 70,000 Btu/h */
 need=(o,V)=>70+Math.max(0,H.LOSS*(70-o)-V.gain*700)/(500*GPM*(1-Math.exp(-H.UA/(500*GPM)))),
 key=(x,y)=>`<path d="M${x} ${y-4}h24" stroke="var(--pidP)" stroke-width="3.200"/>`+gt(x+30,y,"the schedule",{s:13,k:0})+`<path d="M${x+124} ${y-4}h26" stroke="var(--hot)" stroke-width="2.600" stroke-dasharray="7 5"/>`+gt(x+156,y,"the floors need",{s:13,k:0}),
 /* read it like this: up from the outdoor temperature to the line, then across to the water. Two marks when the sensor feels something else than the weather */
 line=(m,B)=>{const S=m.S,V=m.V,F=m.F,o=V.oat,oS=cl(S.oS,0,70),sp=S.L1.sp,Y0=100,Y1=200,cy=v=>cl(v,Y0,Y1),two=Math.abs(S.oS-o)>4,nd=need(o,V),cold=S.Ts<nd-1,pt=[];for(let x=0;x<=70&&need(x,V)>=Y0;x++)pt.push([x,cy(need(x,V))]);
  return plot(B,{X:[0,70],Y:[Y0,Y1],xt:10,yt:20,xf:t=>t+"\u00b0",yf:t=>t+"\u00b0",
   under:(X,Y)=>`<path d="M${r1(X(oS))} ${B.y+B.h}V${r1(Y(cy(sp)))}H${B.x}" fill="none" stroke="var(--ink)" stroke-width="1.600" stroke-dasharray="6 5" opacity=".7"/>`,
   L:[{p:pt,c:"--hot",w:2.6,dash:"7 5"},{p:[[0,cy(H.sched(0,F,V))],[65,cy(H.sched(65,F,V))],[70,cy(H.sched(70,F,V))]],c:"--pidP",w:3.2}],
   add:(X,Y)=>{const x=X(oS),y=Y(cy(sp)),xo=X(cl(o,0,70)),yw=Y(cy(S.Ts));
    return (two?`<path d="M${r1(xo)} ${r1(yw)}H${r1(x)}" stroke="var(--ink)" stroke-width="1.600" stroke-dasharray="2 4"/>`:"")+[0,65].map(e=>`<circle cx="${r1(X(e))}" cy="${r1(Y(cy(H.sched(e,F,V))))}" r="4" fill="var(--paper)" stroke="var(--pidP)" stroke-width="2.400"/>`).join("")
     +`<circle cx="${r1(x)}" cy="${r1(y)}" r="6.500" fill="var(--brass)" stroke="var(--paper)" stroke-width="2.500"/>`+(two?gt(Math.min(x+10,B.x+B.w-78),x+88>B.x+B.w?y-30:y-10,"the sensor says",{w:600}):"")
     +(two||cold?`<circle cx="${r1(xo)}" cy="${r1(yw)}" r="6.500" fill="${cold?"var(--bad)":"var(--ok)"}" stroke="var(--paper)" stroke-width="2.500"/>`+gt(xo+(xo-B.x<60?2:0),yw+22,cold?"too cool":"it really is",{a:xo-B.x<60?"start":"middle",w:600}):"")}})},
 /* the last day: rows [hour, top floor, water, its setpoint], every 5 minutes */
 note=m=>{const S=m.S,R=m.day||(m.day=[]),t=S.t/3600;if(!R.length||t<R[R.length-1][0]||t-R[R.length-1][0]>=1/12){R.push([t,S.T[2],S.Ts,S.L1.sp]);if(R.length>300)R.splice(0,R.length-300)}},
 day=(m,w,h,n)=>{const R=[...(m.day||[]),[m.S.t/3600,m.S.T[2],m.S.Ts,m.S.L1.sp]],now=R[R.length-1][0],t1=Math.max(24,now),t0=t1-24,X=[t0,t1],r=R.filter(q=>q[0]>=t0-.1),l=(k,a,b)=>r.map(q=>[Math.max(t0,q[0]),cl(q[k],a,b)]),ticks=[];for(let v=Math.ceil(t0/6)*6;v<=t1+.01;v+=6)ticks.push([v,v?`${v} h`:"0"]);
  return PF.twin(w,h,n,{X,now,ticks,key:[["setpoint","--ink","6 5"]],a:{t:"TOP FLOOR",Y:[58,74],yt:4,L:[{p:[[t0,70],[t1,70]],c:"--ink",w:1.6,dash:"6 5"},{p:l(1,58,74),c:"--ink",w:2.6}],end:[[m.S.T[2],"--ink"]]},b:{t:"SUPPLY WATER",Y:[120,200],yt:40,L:[{p:l(2,120,200),c:"--hot",w:2.4},{p:l(3,120,200),c:"--ink",w:1.6,dash:"6 5"}],end:[[m.S.Ts,"--hot"]]}})},
 /* o: list(m) four displays */
 scene=o=>{const h=n=>n?176:164,pane=(p,m,n)=>{HL.fill(p+"ln",line(m,{x:52,y:56,w:(n?452:356)-70,h:164}));if(!n)HL.fill(p+"sk",PF.pair(o.list(m)))};
  return {vb:n=>`0 0 ${W(n)} ${264+h(n)}`,draw(p,m,L,n){const s=HR.on(p,m,n);s.view="p";s.S.labels=false;
    return PF.pane(0,0,n?452:356,260,"What water, at what weather")+key(n?26:14,42)+gt((n?452:356)/2+18,254,"outdoors",{a:"middle",s:13,c:"--muted",k:0})+`<g id="${p}ln" pointer-events="none"></g>`+(n?"":`<svg x="360" y="0" width="240" height="172" viewBox="578 0 222 159">${HL.only(HL.crop(HR.pic(p,s,HR.R.hw,true)[0],[578,0,222,159]),[])}</svg><g id="${p}sk" transform="translate(360 174)"></g>`)+`<g id="${p}dy" transform="translate(0 264)" pointer-events="none"></g>`},
   set(p,m,n){pane(p,m,n);if(!n)HR.on(p,m,n).draw(0);PF.put(p+"dy",[Math.round(m.S.t/300),m.V.oat,n].join("|"),()=>day(m,W(n),h(n),n))},
   frame(p,m,n,q,dt){if(!n)HR.on(p,m,n).draw(HL.calm?0:dt)}}};
 return {need,line,note,day,scene}})();
