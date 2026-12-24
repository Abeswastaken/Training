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
const PF={};
(P=>{const A=PIDA,M=PIDM,{gt,f1}=PL,cl=M.cl,r1=v=>v.toFixed(1),W=P.W=n=>n?452:600;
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
P.trend=(m,w,h,n,o={})=>{const now=m.z.t/60,sp=o.span||60,t1=o.t1??Math.max(now,sp),t0=o.t0??t1-sp,H=m.H[m.H.length-1][0]<now?[...m.H,M.row(m.z)]:m.H,vis=H.filter(r=>r[0]>=t0-.4),gh=o.ghost&&o.ghost.filter(r=>r[0]>=t0&&r[0]<=t1+.01),q={w,h,n:n?1:0,lo:66,hi:76,...o,t0,t1,ghost:gh&&gh.length?gh:null};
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
})(PF);
