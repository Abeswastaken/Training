/* ============ The room with a reheat coil, running inside a lesson ============
 The model is the trainer's (pid_sim.js), and so is the drawing of the room (pid_art.js).
 RM: a room that runs. {c settings of the controller, z the room, H its trend: a line of PIDM.row every 20 seconds}
 PF: scenes and graphs around it, for wide (600) and one-column (452) screens */
const RM={
 /* c: settings, o: {T0, sp, q: the plant, pre: minutes it has run before the clock starts, hist: minutes of trend that are already there, more}. ev(m, second) runs before every second and may change the room */
 new(c,o={}){const C={...PIDM.DEF,...c},z=PIDM.zone(C,o.T0??72,o.q);z.sp=o.sp??z.sp;const m={kind:"pid",S:{},F:{},V:{},c:C,z,H:[],acc:0,dash:0,keep:600,...o.more};for(let i=(o.pre||0)*60;i>0;i--)PIDM.step(z,C);z.t=0;z.tr=z.st=0;m.H.push(PIDM.row(z));RM.go(m,(o.hist||0)*60);return m},
 go(m,sec){m.acc+=sec;while(m.acc>=1){m.acc--;if(m.ev)m.ev(m,m.z.t);PIDM.step(m.z,m.c);if(m.z.t%20===0){m.H.push(PIDM.row(m.z));if(m.H.length>m.keep)m.H.splice(0,m.H.length-m.keep)}}return m},
 row:m=>PIDM.row(m.z),
 /* minutes of the last n in which the sensor was within d degrees of setpoint */
 held:(m,n,d=1)=>m.H.filter(r=>r[0]>m.z.t/60-n&&Math.abs(r[1]-r[2])<=d).length/3};
HL.M.pid={init:()=>({}),step(){},look:()=>({})};HL.DEF.pid={};
const PF={};
(P=>{const A=PIDA,M=PIDM,{gt,plot,f1}=PL,cl=M.cl,r1=v=>v.toFixed(1),W=P.W=n=>n?452:600;
/* new content only when the key has changed, so a graph isn't written again with every picture */
P.put=(id,key,fn)=>{const e=document.getElementById(id);if(e&&e._k!==key){e._k=key;e.innerHTML=fn()}};
const box=(x,y,w,h,bad)=>`<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="5" fill="${bad?"#ffd2c8":"#dfe7d2"}" stroke="${bad?"#b3261a":"#39434a"}" stroke-width="${bad?2:1}"/>`,
 name=(x,y,t)=>`<text class="lsFix" x="${r1(x)}" y="${r1(y)}" style="font:600 12.500px var(--display),sans-serif;letter-spacing:.03em;text-anchor:middle;fill:#24331f">${t}</text>`,
 val=(x,y,v,u,bad,s=17)=>`<text class="lsFix" x="${r1(x)}" y="${r1(y)}" style="font:600 ${s}px var(--mono),monospace;text-anchor:middle;fill:${bad?"#a3150c":"#14210f"}">${v}${u?`<tspan style="font-size:12px"> ${u}</tspan>`:""}</text>`;
/* displays: one under the other beside the room, or side by side below it. l: [[name, value, unit, bar from 0 to 1 or null, bad], ...] */
P.stack=(l,n)=>{const k=l.length,w=n?448/k:142,h=n?54:256/k;return `<rect width="${n?452:146}" height="${n?54:256}" fill="#59646b"/>`+l.map(([a,v,u,b,bad],i)=>{const x=n?3+i*w:2,y=n?3:i*h+2.5,bw=n?w-2:w,bh=n?48:h-5,cx=x+bw/2,mid=n?0:(bh-50)/2;
 return box(x,y,bw,bh,bad)+name(cx,y+15+mid,a)+val(cx,y+(b==null?37:33)+mid,v,u,bad)+(b==null?"":`<rect x="${r1(x+9)}" y="${r1(y+40+mid)}" width="${r1(bw-18)}" height="5" rx="2.500" fill="#9aa68c"/><rect x="${r1(x+9)}" y="${r1(y+40+mid)}" width="${r1(Math.max(1,(bw-18)*cl(b,0,1)))}" height="5" rx="2.500" fill="${bad?"#b3261a":"#2f5a33"}"/>`)}).join("")};
/* two rows of two displays, 240 x 86 */
P.pair=l=>`<rect width="240" height="86" fill="#59646b"/>`+l.map(([a,v,u,,bad],i)=>{const x=3+(i%2)*118,y=3+(i>>1)*41;return box(x,y,116,38.5,bad)+name(x+58,y+14,a)+val(x+58,y+32,v,u,bad,16)}).join("");
P.pane=(x,y,w,h,t)=>`<rect x="${x+.5}" y="${y+.5}" width="${w-1}" height="${h-1}" rx="6" fill="var(--paper)" stroke="var(--panel-edge)"/><text x="${x+14}" y="${y+22}" style="font:600 14px var(--display),sans-serif;letter-spacing:.04em;text-transform:uppercase;fill:var(--ink)">${t}</text>`;
/* the drawing of the room. Its materials are already on the page (lesson/ctl_run.js) */
P.pic=p=>A.room(p,{}).replace(/url\(#pr/g,"url(#rf");
/* the room as it is now, for HA.set. m.sky: outdoor temperature of the picture, if the model's isn't one */
P.look=m=>{const z=m.z,L=A.roomLook(M.row(z),{oat:m.sky??m.c.oat,hw:z.cold?75:180,t:m.dash,man:z.man!=null});if(z.cold){L.r0=L.r1=L.r2={opacity:0};L.hT={$:"PUMP OFF"}}return L};
/* the trend of the last o.span minutes (or t0 to t1), w x h. o: more settings for PIDA.graph, add(g, Ya, Yb) more on top. The newest point is marked */
P.trend=(m,w,h,n,o={})=>{const now=m.z.t/60,sp=o.span||60,t1=o.t1??Math.max(now,sp),t0=o.t0??t1-sp,H=m.H[m.H.length-1][0]<now?[...m.H,M.row(m.z)]:m.H,vis=H.filter((r,i)=>r[0]>=t0-.4&&(!o.thin||i===H.length-1||Math.round(r[0]*3)%o.thin===0)),gh=o.ghost&&o.ghost.filter(r=>r[0]>=t0&&r[0]<=t1+.01),q={w,h,n:n?1:0,lo:66,hi:76,...o,t0,t1,ghost:gh&&gh.length?gh:null};
 q.lim=o.lim||A.lim(vis,q.ghost,q.lo,q.hi);const g=A.geo(q),[lo,hi]=q.lim,r=H[H.length-1],x=r1(g.X(r[0])),Ya=v=>g.a1-(cl(v,lo,hi)-lo)/(hi-lo)*(g.a1-g.a0),Yb=v=>g.b1-v/100*(g.b1-g.b0),dot=(y,c)=>`<circle cx="${x}" cy="${r1(y)}" r="5" fill="${c}" stroke="var(--paper)" stroke-width="2"/>`;
 return A.graph(vis,q)+(o.add?o.add(g,Ya,Yb):"")+dot(Ya(r[1]),"var(--ink)")+dot(Yb(r[3]),"var(--hot)")};
P.tkey=(m,x="")=>[m.H.length,m.H[m.H.length-1][0],x].join("|");
/* ---------- the room, its displays and the trend ----------
 o: list(m) the displays, over(p) more drawn on the room, mv(m, L, p) moves it, tr(m, narrow) settings of the trend, h [one-column, wide] its height, key(m) what else changes the trend */
P.room=o=>{const h=n=>(o.h||[140,164])[n?0:1],y=n=>n?312:260,put=(p,m,n)=>{const L=P.look(m);if(o.mv)o.mv(m,L,p);HA.set(p,L);HL.fill(p+"sk",P.stack(o.list(m),n))};
 return {vb:n=>`0 0 ${W(n)} ${y(n)+h(n)}`,
  draw:(p,m,L,n)=>`<svg width="452" height="256" viewBox="0 0 452 256">${P.pic(p)}${o.over?o.over(p):""}</svg><g id="${p}sk" transform="translate(${n?"0 256":"454 0"})"></g><g id="${p}tr" transform="translate(0 ${y(n)})" pointer-events="none"></g>`,
  set(p,m,n){put(p,m,n);P.put(p+"tr",P.tkey(m,(o.key?o.key(m):"")+n),()=>P.trend(m,W(n),h(n),n,o.tr?o.tr(m,n):{}))},
  frame(p,m,n,q,dt){m.dash+=HL.calm?0:dt;put(p,m,n)}}};
/* the way round: sensor, controller, valve, coil, air, and back to the sensor. A light runs along it, and WAY is the part of it that can be seen */
P.RING="M213 157V132H112V118H88Q80 118 80 126V134H62L45 150V206H68Q76 206 76 198V52H284Q298 52 303 64L308 78Q318 98 350 118Q352 176 300 190Q262 198 234 186";
P.WAY="M213 157V132H163M109 118H88Q80 118 80 126V134H76M66 206Q76 206 76 198V60M104 52H284Q298 52 303 64L308 78Q318 98 350 118Q352 176 300 190Q262 198 234 186";
P.disc=(x,y,t)=>`<circle cx="${x}" cy="${y}" r="10.500" fill="#c9982e" stroke="#fff" stroke-width="2"/><text class="lsFix" x="${x}" y="${y+5}" style="font:700 14px var(--display),sans-serif;text-anchor:middle;fill:#1f2528">${t}</text>`;
/* ---------- the controller's line and the room's line ----------
 Across: the temperature of the room. Up: the valve. The controller moves along its own line, and for each temperature the room needs so much valve. Where they cross, it comes to rest. The dot is the loop now, with its last minutes behind it */
const add=m=>m.c.mode==="p"?0:m.z.I;
P.ctl=(m,T)=>cl(50+100/m.c.pb*(m.z.sp-T)+add(m),0,100);P.need=(m,T)=>(T-m.c.oat)/m.z.q.G*100;
P.rest=m=>{let a=30,b=110;for(let i=0;i<40;i++){const T=(a+b)/2;if(P.ctl(m,T)>P.need(m,T))a=T;else b=T}return (a+b)/2};
/* the names of the two lines, for under the title */
P.crossKey=(x,y)=>`<path d="M${x} ${y-4}h24" stroke="var(--pidP)" stroke-width="3.200"/>`+gt(x+30,y,"the controller gives",{s:13,k:0})+`<path d="M${x+164} ${y-4}h26" stroke="var(--hot)" stroke-width="2.600" stroke-dasharray="7 5"/>`+gt(x+196,y,"the room needs",{s:13,k:0});
P.cross=(m,B)=>{const [a,b]=[64,80],K=100/m.c.pb,sp=m.z.sp,I=add(m),TA=sp-(50-I)/K,TB=sp+(50+I)/K,line=[[a,P.ctl(m,a)],...[TA,TB].filter(t=>t>a&&t<b).map(t=>[t,P.ctl(m,t)]),[b,P.ctl(m,b)]],T=P.rest(m),v=P.need(m,T),e=T-sp,off=Math.abs(e)>.12,shown=T>a&&T<b,top=cl(m.c.oat+m.z.q.G,a,b),nv=t=>cl(P.need(m,t),0,100),
  tail=m.H.filter(r=>r[0]>m.z.t/60-14).map(r=>[cl(r[1],a,b),r[9]]).concat([[cl(m.z.m,a,b),m.z.v*100]]),now=tail[tail.length-1];
 return PL.plot(B,{X:[a,b],Y:[0,100],xt:4,yt:50,xf:t=>t+"\u00b0",yf:t=>t+"%",
  under:(X,Y)=>`<path d="M${r1(X(sp))} ${B.y}V${B.y+B.h}" stroke="var(--ink)" stroke-width="1.600" stroke-dasharray="6 5" opacity=".7"/>`+gt(X(sp)+6,B.y+13,"setpoint",{s:12.5,c:"--muted"})
   +`<path d="M${tail.map(t=>r1(X(t[0]))+" "+r1(Y(t[1]))).join("L")}" fill="none" stroke="var(--brass)" stroke-width="8" opacity=".38" stroke-linejoin="round" stroke-linecap="round"/>`,
  L:[{p:[[a,nv(a)],[top,nv(top)],[b,nv(b)]],c:"--hot",w:2.6,dash:"7 5"},{p:line,c:"--pidP",w:3.2}],
  add:(X,Y)=>(shown&&off?`<path d="M${r1(X(T))} ${r1(Y(v))}H${r1(X(sp))}" stroke="var(--bad)" stroke-width="3"/><circle cx="${r1(X(T))}" cy="${r1(Y(v))}" r="7.500" fill="none" stroke="var(--bad)" stroke-width="2.400"/>`+gt(e<0?X(T)-14:X(T)+14,Y(v)+(e<0?36:-28),`${f1(Math.abs(e))}\u00b0 too ${e<0?"cold":"warm"}`,{a:e<0?"end":"start",w:600}):"")
   +`<circle cx="${r1(X(now[0]))}" cy="${r1(Y(now[1]))}" r="6.500" fill="var(--brass)" stroke="var(--paper)" stroke-width="2.500"/>`})};
/* o: t title, list(m) four displays, tr, key as for PF.room */
P.lines=o=>{const h=n=>n?178:158;return {vb:n=>`0 0 ${W(n)} ${264+h(n)}`,
 draw:(p,m,L,n)=>P.pane(0,0,n?452:356,260,o.t)+P.crossKey(n?26:14,42)+`<g id="${p}cr" pointer-events="none"></g>`+(n?"":`<svg x="360" y="0" width="240" height="172" viewBox="0 84 240 172">${P.pic(p)}</svg><g id="${p}sk" transform="translate(360 174)"></g>`)+`<g id="${p}tr" transform="translate(0 264)" pointer-events="none"></g>`,
 set(p,m,n){HL.fill(p+"cr",P.cross(m,{x:52,y:56,w:(n?452:356)-68,h:176}));if(!n){HA.set(p,P.look(m));HL.fill(p+"sk",P.pair(o.list(m)))}P.put(p+"tr",P.tkey(m,(o.key?o.key(m):"")+n),()=>P.trend(m,W(n),h(n),n,o.tr?o.tr(m,n):{}))},
 frame(p,m,n,q,dt){m.dash+=HL.calm?0:dt;if(!n)HA.set(p,P.look(m))}}};
/* ---------- two graphs over the same time ----------
 X: [from, to], now: where the points are, ticks: [[x, text], ...], key: [[text, color, dash], ...] from the right. a above, b below: {t title, Y, yt, yf, L lines as for PL.plot, end: [[y, color], ...] the newest points, under(X, Y)} */
P.twin=(w,h,n,o)=>{const x=n?48:52,bw=w-x-16,H1=Math.round((h-74)*.62),y2=25+H1+27,X=[...o.X],px=v=>x+bw*(v-X[0])/(X[1]-X[0]),lane=(q,y,hh)=>plot({x,y,w:bw,h:hh},{X,Y:q.Y,xt:1e9,yt:q.yt,xf:()=>"",yf:q.yf||(t=>t+"\u00b0"),under:q.under,L:q.L,add:(XX,Y)=>(q.end||[]).map(([v,c])=>`<circle cx="${r1(px(o.now))}" cy="${r1(Y(cl(v,q.Y[0],q.Y[1])))}" r="5" fill="${c.startsWith("--")?`var(${c})`:c}" stroke="var(--paper)" stroke-width="2"/>`).join("")}),name=(y,t)=>`<text x="${x}" y="${y}" style="font:600 13px var(--display),sans-serif;letter-spacing:.05em;fill:var(--ink)">${t}</text>`;let kx=w-16,k="";
 (o.key||[]).forEach(([t,c,d])=>{k+=gt(kx,17,t,{a:"end",s:12.5,k:0});kx-=t.length*6.3+6;k+=`<path d="M${r1(kx-20)} 13H${r1(kx)}" stroke="var(${c})" stroke-width="${d?1.6:2.6}"${d?` stroke-dasharray="${d}"`:""}/>`;kx-=32});
 return `<rect x=".5" y=".5" width="${w-1}" height="${h-1}" rx="6" fill="var(--paper)" stroke="var(--panel-edge)"/>`+name(17,o.a.t)+name(y2-7,o.b.t)+k+lane(o.a,25,H1)+lane(o.b,y2,h-y2-24)+o.ticks.map(([v,t],i)=>gt(px(v),h-7,t,{a:px(v)-x<8?"start":px(v)>x+bw-12?"end":"middle",s:12,c:"--muted",k:0})).join("")};
/* ---------- two rooms under the same weather, each with its own controller ----------
 m: {A, B: rooms that run}. o: name(room) what its controller is told. Colors: --pidR for A, --pidS for B */
P.tower=(l,w,h)=>{const k=l.length,q=h/k;return `<rect width="${w}" height="${h}" fill="#59646b"/>`+l.map(([a,v,u,bad],i)=>{const y=i*q+2;return box(2,y,w-4,q-4,bad)+name(w/2,y+(q-4)/2-6,a)+val(w/2,y+(q-4)/2+13,v,u,bad,16)}).join("")};
P.two=o=>{const pw=n=>n?142:200,ph=n=>n?150:160,cw=n=>n?81:97,gh=n=>n?250:216,cam=n=>n?[300,80,152,160.6]:[252,80,200,160],R=["A","B"],col={A:"--pidR",B:"--pidS"},at=(i,n)=>i*(n?227:302),
 put=(p,m,n)=>R.forEach(k=>{HA.set(p+k,P.look(m[k]));const z=m[k].z,e=z.sp-z.m;HL.fill(p+k+"t",P.tower([["Sensor",f1(z.m),"\u00b0F"],["Error",(e>.05?"+":"")+f1(e),"\u00b0F",Math.abs(e)>1],["Valve",Math.round(z.v*100),"%"]],cw(n),ph(n)));HL.fill(p+k+"n",`<rect width="${n?225:298}" height="24" fill="var(--panel)"/><rect width="7" height="24" fill="var(${col[k]})"/>`+gt(15,17,`<tspan style="font-weight:700">${k}</tspan> ${o.name(m[k],n)}`,{s:n?13:14,k:0}))}),
 graph=(m,n)=>{const now=m.A.z.t/60,sp=60,t1=Math.max(now,sp),t0=t1-sp,v={A:0,B:0},H={};let lo=68,hi=76;R.forEach(k=>{H[k]=[...m[k].H,M.row(m[k].z)].filter(r=>r[0]>=t0-.34);H[k].forEach(r=>{while(r[1]<lo&&lo>30)lo-=4;while(r[1]>hi&&hi<110)hi+=4})});const yt=hi-lo>28?16:hi-lo>16?8:hi-lo>8?4:2,Y=[Math.floor(lo/yt)*yt,Math.ceil(hi/yt)*yt],l=(k,c,q)=>H[k].map(r=>[Math.max(t0,r[0]),q?cl(r[c],q[0],q[1]):r[c]]),ln=(c,q)=>R.map(k=>({p:l(k,c,q),c:col[k],w:2.4})),first=Math.ceil(t0/10)*10,ticks=[];for(let q=first;q<=t1+.01;q+=10)ticks.push([q,q===0?"0 min":q]);
  const door=[];let d=null;H.A.forEach((r,i)=>{if(r[4]&&d==null)d=r[0];if(d!=null&&(!r[4]||i===H.A.length-1)){door.push([d,r[0]]);d=null}});
  return P.twin(W(n),gh(n),n,{X:[t0,t1],now,ticks,key:[["setpoint","--ink","6 5"],["B","--pidS"],["A","--pidR"]],a:{t:n?"THE SENSORS":"THE SENSORS OF BOTH ROOMS",Y,yt,L:[{p:H.A.flatMap((r,i,h)=>i&&h[i-1][2]!==r[2]?[[Math.max(t0,r[0]),h[i-1][2]],[Math.max(t0,r[0]),r[2]]]:[[Math.max(t0,r[0]),r[2]]]),c:"--ink",w:1.6,dash:"6 5"},...ln(1)],end:R.map(k=>[m[k].z.m,col[k]]),
   under:(X,YY)=>door.map(([a,b])=>`<rect x="${r1(X(Math.max(t0,a)))}" y="25" width="${r1(Math.max(1.5,X(b)-X(Math.max(t0,a))))}" height="${r1(YY(Y[0])-25)}" fill="var(--cold)" opacity=".15"/>`+(X(b)-X(Math.max(t0,a))>34?gt((X(Math.max(t0,a))+X(b))/2,38,"door",{a:"middle",s:12,c:"--cold-t"}):"")).join("")},
   b:{t:n?"THE VALVES":"THE VALVES, WHAT THE CONTROLLERS ASK FOR",Y:[0,100],yt:50,yf:t=>t+"%",L:ln(3),end:R.map(k=>[m[k].z.u,col[k]])}})};
 return {vb:n=>`0 0 ${W(n)} ${26+ph(n)+4+gh(n)}`,
  draw:(p,m,L,n)=>R.map((k,i)=>`<g transform="translate(${at(i,n)} 0)"><g id="${p+k}n"></g><svg x="0" y="26" width="${pw(n)}" height="${ph(n)}" viewBox="${cam(n).join(" ")}">${P.pic(p+k)}</svg><g id="${p+k}t" transform="translate(${pw(n)+1} 26)"></g></g>`).join("")+`<g id="${p}tr" transform="translate(0 ${30+ph(n)})" pointer-events="none"></g>`,
  set(p,m,n){put(p,m,n);P.put(p+"tr",[m.A.H.length,m.A.z.t,m.B.H.length,n].join("|"),()=>graph(m,n))},
  frame(p,m,n,q,dt){R.forEach(k=>{m[k].dash+=HL.calm?0:dt});put(p,m,n)}}};
/* ---------- a map of settings ----------
 Every square is one whole test of the trainer (PIDM.run: 68 to 72, later the door), with its own band and reset time. The number kept is how far the room is off at most, from 15 minutes after each of the two */
const BX=P.BX=[1,1.5,2,3,4,5,6,8,10,12,15,20,25,30,40],TY=P.TY=[60,45,30,25,20,15,12,10,8,6,4,3,2,1.5,1],NX=BX.length,NY=TY.length,STEP=[.07,.28,.52,.84],step=v=>v<=1.0001?0:v<=2?1:v<=3?2:3;
/* q: the plant. k tests more. words: [[text, column, row, turned], ...] written on it */
P.map=(q,words)=>({q,words,v:[]});P.fill=(M,k)=>{while(k-->0&&M.v.length<NX*NY){const i=M.v.length,r=M_(M,i%NX,i/NX|0);M.v.push(Math.max(r.hold1,r.hold2))}return M};
const M_=(M,x,y)=>PIDM.run({mode:"pi",pb:BX[x],ti:TY[y]},{q:M.q});P.test=(M,x,y)=>M_(M,x,y);
/* the first good square to the right in the same row, to the left, and above in the same column: true advice for a square that isn't good */
P.way=(M,x,y)=>{const g=(a,b)=>M.v[b*NX+a]<=1.0001,o={};for(let a=x+1;a<NX&&o.right==null;a++)if(g(a,y))o.right=BX[a];for(let a=x-1;a>=0&&o.left==null;a--)if(g(a,y))o.left=BX[a];for(let b=y-1;b>=0&&o.up==null;b--)if(g(x,b))o.up=TY[b];return o};
const swatch=(x,y,k)=>`<rect x="${x}" y="${y}" width="16" height="13" fill="var(--bad)" opacity="${STEP[k]}"/><rect x="${x}" y="${y}" width="16" height="13" fill="none" stroke="${k?"var(--panel-edge)":"var(--ink)"}" stroke-width="${k?1:2}"/>`;
/* B: {x, y, w, h: one square}. The dot sits on the chosen one */
P.gridMap=(M,X,Y,B,n)=>{const at=(a,b)=>`x="${r1(B.x+a*B.w)}" y="${r1(B.y+b*B.h)}"`,ok=(a,b)=>a>=0&&b>=0&&a<NX&&b<NY&&M.v[b*NX+a]<=1.0001;let s="",e="";
 for(let b=0;b<NY;b++)for(let a=0;a<NX;a++){const v=M.v[b*NX+a];s+=`<rect ${at(a,b)} width="${r1(B.w-.8)}" height="${r1(B.h-.8)}" ${v==null?`fill="none" stroke="var(--panel-edge)" stroke-width=".6"`:`fill="var(--bad)" opacity="${STEP[step(v)]}"`}/>`;
  if(ok(a,b)){const l=r1(B.x+a*B.w-.4),r=r1(B.x+(a+1)*B.w-.4),t=r1(B.y+b*B.h-.4),u=r1(B.y+(b+1)*B.h-.4);if(!ok(a-1,b))e+=`M${l} ${t}V${u}`;if(!ok(a+1,b))e+=`M${r} ${t}V${u}`;if(!ok(a,b-1))e+=`M${l} ${t}H${r}`;if(!ok(a,b+1))e+=`M${l} ${u}H${r}`}}
 s+=`<path d="${e}" stroke="var(--ink)" stroke-width="2" stroke-linecap="square" fill="none"/>`;
 [0,2,4,6,8,10,12,14].forEach(a=>{s+=gt(B.x+(a+.5)*B.w,B.y+NY*B.h+13,BX[a],{a:"middle",s:12.5,m:1,k:0})});[0,2,5,8,10,12,14].forEach(b=>{s+=gt(B.x-6,B.y+(b+.5)*B.h+4,TY[b],{a:"end",s:12.5,m:1,k:0})});
 s+=gt(B.x+NX*B.w/2,B.y+NY*B.h+29,"proportional band, \u00b0F",{a:"middle",s:13,k:0,c:"--muted"})+`<g transform="rotate(-90 ${B.x-28} ${r1(B.y+NY*B.h/2)})">${gt(B.x-28,B.y+NY*B.h/2+4,"reset time, min",{a:"middle",s:13,k:0,c:"--muted"})}</g>`;
 if(M.v.length===NX*NY)M.words.forEach(([t,a,b,turn])=>{const x=r1(B.x+(a+.5)*B.w),y=r1(B.y+(b+.5)*B.h+4);s+=turn?`<g transform="rotate(-90 ${x} ${y})">${gt(x,+y+4,t,{a:"middle",s:13,w:700})}</g>`:gt(x,y,t,{a:"middle",s:13,w:700})});
 return s+`<circle cx="${r1(B.x+(X+.5)*B.w)}" cy="${r1(B.y+(Y+.5)*B.h)}" r="7.500" fill="var(--brass)" stroke="var(--paper)" stroke-width="2.500"/>`};
/* m: {x, y: the chosen square, map, res: its test}. kx, ky: the sliders a tap on the map sets, ky counts from the short times up */
P.grid=o=>{const box=n=>n?{x:50,y:52,w:26,h:11.2}:{x:48,y:32,w:20,h:12.6},th=n=>n?176:166,draw=(p,m,n)=>P.put(p+"mp",[m.map.id,m.map.v.length,m.x,m.y,n].join("|"),()=>P.gridMap(m.map,m.x,m.y,box(n),n));
 return {vb:n=>`0 0 ${W(n)} ${264+th(n)}`,
 draw:(p,m,L,n)=>{const B=box(n),names=["within 1\u00b0F","within 2","within 3","farther off"];return P.pane(0,0,n?452:356,260,"Every square is one test")+(n?[14,112,206,300].map((x,i)=>swatch(x,31,i)+gt(x+21,42,names[i],{s:13,k:0})).join(""):P.pane(360,0,240,170,"15 minutes later it is")+names.map((t,i)=>swatch(376,40+i*30,i)+gt(402,51+i*30,t,{s:14.5,k:0})).join("")+`<g id="${p}sk" transform="translate(360 174)"></g>`)
  +`<g id="${p}mp" pointer-events="none"></g><rect class="pfMap" data-x0="${B.x}" data-w="${B.w}" data-y0="${B.y}" data-h="${B.h}" data-nx="${NX}" data-ny="${NY}" data-kx="${o.kx}" data-ky="${o.ky}" x="${B.x}" y="${B.y}" width="${NX*B.w}" height="${NY*B.h}" fill="transparent" style="cursor:pointer;touch-action:manipulation"/><g id="${p}tr" transform="translate(0 264)" pointer-events="none"></g>`},
 set(p,m,n){if(HL.calm)P.fill(m.map,999);draw(p,m,n);if(!n)HL.fill(p+"sk",P.pair(o.list(m)));P.put(p+"tr",[m.map.id,m.x,m.y,n].join("|"),()=>A.graph(m.res.H,{w:W(n),h:th(n),n:n?1:0,lo:66,hi:76,t1:70,band:[[20,35,1],[50,70,1]],title:"THE TEST WITH THESE TWO NUMBERS"}))},
 frame(p,m,n,q,dt){if(m.map.v.length<NX*NY){P.fill(m.map,9);draw(p,m,n);if(m.map.v.length===NX*NY&&o.done)o.done(m)}}}};
/* a tap on the map, or a mouse that pulls the dot over it, moves both sliders */
{let on=null;const go=e=>{const d=on.dataset,m=on.ownerSVGElement.getScreenCTM();if(!m)return;const x=(e.clientX-m.e)/m.a,y=(e.clientY-m.f)/m.d,a=cl(Math.floor((x-d.x0)/d.w),0,d.nx-1),b=cl(Math.floor((y-d.y0)/d.h),0,d.ny-1);[[d.kx,a],[d.ky,d.ny-1-b]].forEach(([k,v])=>{const i=document.getElementById("lc_"+k);if(i&&+i.value!==v){i.value=v;i.dispatchEvent(new Event("input",{bubbles:true}))}})};
 document.addEventListener("pointerdown",e=>{const t=e.target.closest&&e.target.closest(".pfMap");if(t&&e.pointerType==="mouse"){on=t;go(e)}});document.addEventListener("pointermove",e=>{if(on){if(!on.isConnected)on=document.querySelector(".pfMap");if(on)go(e)}});["pointerup","pointercancel"].forEach(n=>document.addEventListener(n,()=>{on=null}));
 document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest(".pfMap");if(t){on=t;go(e);on=null}})}
})(PF);
