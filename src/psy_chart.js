/* ============ The psychrometric chart ============
 PC.map(o) places it: o = {x,y,w,h, T:[from,to] in degrees F, g: grains at the top}. PC.back(M,o) draws the paper with its lines, PC.over(M,o) everything that moves, so only the second part has to be drawn again.
 Colors: red = air temperature, blue = water and dew point, green = wet bulb, brown = total heat, purple = volume. Every line also carries its value. Uses psy_air.js.
 A chart with o.drag can be dragged: "t,g" names two sliders and the finger sets both. "@name" calls PC.fn[name](T, grains, first) instead, first = the finger has just come down. */
const PC={C:{db:"var(--hot)",gr:"var(--cold)",wb:"var(--ok)",h:"var(--warn)",rh:"var(--muted)",v:"#8a5bd0"},fn:{},
 T:{db:"var(--hot-t)",gr:"var(--cold-t)",wb:"var(--ok-t)",h:"var(--warn-t)",rh:"var(--ink)"}};
PC.map=(o={})=>{const x=o.x||0,y=o.y||0,w=o.w||452,h=o.h||322,[a,b]=o.T||[35,110],g=o.g||160,x0=x+16,x1=x+w-40,y0=y+24,y1=y+h-38;
 return {x,y,w,h,x0,x1,y0,y1,a,b,g,X:t=>x0+(t-a)/(b-a)*(x1-x0),Y:W=>y1-W*7000/g*(y1-y0),t:p=>a+(p-x0)/(x1-x0)*(b-a),q:p=>(y1-p)/(y1-y0)*g}};
PC.t=(x,y,s,o={})=>`<text class="lsFix" x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" style="font:${o.w||500} ${o.s||12}px var(--${o.f||"body"});text-anchor:${o.a||"middle"};fill:${o.c||"var(--muted)"}${o.h?`;paint-order:stroke;stroke:${o.h===1?"var(--paper)":o.h};stroke-width:3.500px;stroke-linejoin:round`:""}">${s}</text>`;
PC.ln=(p,c,w=1,d)=>p.length<2?"":`<path d="M${p.map(q=>q[0].toFixed(1)+" "+q[1].toFixed(1)).join("L")}" fill="none" stroke="${c}" stroke-width="${w}"${d?` stroke-dasharray="${d}"`:""} stroke-linejoin="round"/>`;
/* a value in a frame of its line's color */
PC.pill=(x,y,s,k,a="middle",o={})=>{const n=s.length*7.4+9,l=a==="middle"?x-n/2:a==="end"?x-n:x;return `<g transform="translate(${l.toFixed(1)} ${(y-9).toFixed(1)})"><rect width="${n.toFixed(1)}" height="18" rx="4" fill="var(--paper)" stroke="${o.c||PC.C[k]}" stroke-width="1.600"/><text class="lsFix" x="${(n/2).toFixed(1)}" y="13.300" style="font:600 12.500px var(--mono),monospace;text-anchor:middle;fill:var(--ink)">${s}</text></g>`};
/* points of a curve of equal relative humidity, cut off at the top of the chart */
PC.rh=(M,r)=>{const p=[];for(let t=M.a;t<=M.b+.01;t+=1){const W=PA.W(t,r);if(W*7000>M.g){const e=PA.bis(q=>PA.W(q,r)*7000>M.g,t-1,t);p.push([M.X(e),M.y0]);break}p.push([M.X(t),M.Y(W)])}return p};
/* a line of equal wet bulb or equal heat, from the curve down to the right edge or the bottom */
PC.slant=(M,f,t0)=>{const p=[];for(let t=t0;t<=M.b+.01;t=Math.min(t+2,t<M.b?M.b:t+2)){const W=f(t);if(W<0){const e=PA.bis(q=>f(q)<0,t-2,t);p.push([M.X(e),M.y1]);break}p.push([M.X(t),M.Y(W)])}return p};
/* a line of equal volume, cubic feet for a pound of dry air */
PC.vol=(M,v)=>{const p=[];for(let q=0;q<=M.g+.01;q+=2){const W=q/7000,t=v*PA.P/(.370486*(1+1.607858*W))-459.67;if(W>PA.Ws(t))break;if(t>=M.a&&t<=M.b)p.push([M.X(t),M.Y(W)])}return p};
/* o: rh [.2,...] and rl (which of them get a number), wb [40,...], hs [15,...] enthalpy marks, vs [13,...] volumes, ts and gs steps of the grid in °F and grains, zone: comfort area, title, drag, bare: no axis words */
PC.back=(M,o={})=>{const {x0,x1,y0,y1,a,b,g,X,Y}=M,n=PC.t;let s=`<rect x="${M.x+.5}" y="${M.y+.5}" width="${M.w-1}" height="${M.h-1}" rx="4" fill="var(--paper)" stroke="var(--panel-edge)"/>`;
 const top=t=>Math.min(g/7000,PA.Ws(t));
 const ts=o.ts||5;for(let t=Math.ceil(a/ts)*ts;t<=b;t+=ts)s+=PC.ln([[X(t),y1],[X(t),Y(top(t))]],"var(--panel-edge)",t%10?t%5?.3:.5:1)+(t%10?"":n(X(t),y1+15,t));
 for(let q=0;q<=g;q+=o.gs||20){const W=q/7000,l=q?Math.max(a,PA.dew(W)):a;s+=PC.ln([[X(l),Y(W)],[x1,Y(W)]],q?"var(--panel-edge)":"var(--muted)",q%40?q%10?.3:.6:1)+(q%20?"":n(x1+6,Y(W)+4,q,{a:"start"}))}
 (o.vs||[]).forEach(q=>{const p=PC.vol(M,q);if(p.length<4)return;s+=PC.ln(p,PC.C.v,.9);const e=p[p.length>12?2:0];s+=n(e[0]+4,e[1]-1,q,{a:"start",s:11.5,c:PC.C.v,h:1})});
 if(o.zone){const p=[];for(let t=72;t<=78;t+=.5)p.push([X(t),Y(PA.W(t,.6))]);for(let t=78;t>=72;t-=.5)p.push([X(t),Y(PA.W(t,.3))]);s+=`<path d="M${p.map(q=>q[0].toFixed(1)+" "+q[1].toFixed(1)).join("L")}Z" fill="var(--ok)" fill-opacity=".2"/>`}
 (o.wb||[]).forEach(q=>{if(PA.Ws(q)*7000>g)return;s+=PC.ln(PC.slant(M,t=>PA.Wwb(t,q),q),PC.C.wb,q%5?.35:.9)+(q%5||q<a+2?"":n(X(q)-5,Y(PA.Ws(q))-3,q,{a:"end",s:11.5,c:PC.T.wb}))});
 (o.hs||[]).forEach(q=>{const t=PA.Th(q),W=PA.Ws(t);if(t<a||W*7000>g)return;s+=PC.ln([[X(t)-15,Y(W)-12],[X(t)-24,Y(W)-20]],PC.C.h,1.6)+n(X(t)-26,Y(W)-20,q,{a:"end",s:11.5,c:PC.T.h})});
 (o.rh||[.2,.4,.6,.8]).forEach(r=>{const p=PC.rh(M,r),e=p[p.length-1],up=e[1]<=y0+1;s+=PC.ln(p,"var(--muted)",.9,"5 3");const i=Math.max(0,p.length-(up?2:3)),q=p[i];if(!o.rl||o.rl.includes(r))s+=n(q[0]-(up?1:3),q[1]+(up?14:-5),Math.round(r*100)+"%",{a:up?"start":"end",s:11.5,h:1})});
 s+=PC.ln(PC.rh(M,1),"var(--ink)",2.4)+PC.ln([[x1,y0],[x1,y1]],"var(--muted)",1);
 if(!o.bare)s+=n((x0+x1)/2,y1+31,"air temperature, \u00b0F")+n(M.x+M.w-6,M.y+15,"water in the air, grains per pound",{a:"end"});
 if(o.title)s+=n(x0,M.y+15,o.title,{a:"start",c:"var(--ink)",w:600});
 return s+`<g id="${o.id||"pcO"}" pointer-events="none"></g>`+(o.drag?`<rect data-pc="${o.drag}" data-m="${[x0,x1,y0,y1,a,b,g].join()}" x="${x0}" y="${y0-6}" width="${x1-x0}" height="${y1-y0+12}" fill="transparent" style="cursor:crosshair"/>`:"")};
/* everything that moves. p: a condition of air (PA.st) with its lines: show = any of "db gr dp wb h rh"; marks: [{T,W,n|t,c,a,dx,dy}] numbered or named points; segs: [{a,b,c,w,d,arrow}] in T,W; goal: [T,T,grains,grains] an area to land in; surf: [T, words, color] a surface temperature; key: [["dot" or "line", color, words]] a legend in the empty corner on the upper left */
PC.over=(M,o={})=>{const {x0,x1,y0,y1,X,Y}=M,cx=v=>Math.max(x0,Math.min(x1,v)),cy=v=>Math.max(y0,Math.min(y1,v)),f=v=>v.toFixed(1).replace(/\.0$/,"");let s="";
 if(o.goal){const [t0,t1,g0,g1]=o.goal;s+=`<rect x="${cx(X(t0)).toFixed(1)}" y="${cy(Y(g1/7000)).toFixed(1)}" width="${(cx(X(t1))-cx(X(t0))).toFixed(1)}" height="${(cy(Y(g0/7000))-cy(Y(g1/7000))).toFixed(1)}" rx="3" fill="var(--ok)" fill-opacity=".22" stroke="var(--ok)" stroke-width="1.600" stroke-dasharray="5 3"/>`}
 if(o.surf){const [T,w,c]=o.surf,x=cx(X(T)),yt=Y(Math.min(M.g/7000,PA.Ws(T)));s+=PC.ln([[x,y1],[x,yt]],c||"var(--cold)",3)+(w?PC.t(x-6,y1-8,w,{a:"end",c:"var(--ink)",w:600,h:1}):"")}
 (o.segs||[]).forEach(q=>{const A=[cx(X(q.a[0])),cy(Y(q.a[1]))],B=[cx(X(q.b[0])),cy(Y(q.b[1]))],L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L<2)return;const u=[(B[0]-A[0])/L,(B[1]-A[1])/L],e=q.arrow?[B[0]-u[0]*(q.gap??9),B[1]-u[1]*(q.gap??9)]:B;s+=PC.ln([A,e],q.c,q.w||2.6,q.d);
  if(q.arrow&&L>14)s+=`<path d="M0 0L-11 -5.500V5.500Z" fill="${q.c}" transform="translate(${e[0].toFixed(1)} ${e[1].toFixed(1)}) rotate(${(Math.atan2(u[1],u[0])*180/Math.PI).toFixed(1)})"/>`});
 if(o.p&&/ v /.test(` ${o.show} `))s+=PC.ln(PC.vol(M,o.p.v),PC.C.v,2,"6 4");
 (o.key||[]).forEach(([k,c,t],i)=>{const y=y0+12+i*19;s+=(k==="dot"?`<circle cx="${x0+9}" cy="${y-4}" r="5" fill="${c}" stroke="var(--paper)" stroke-width="1.500"/>`:`<path d="M${x0+9} ${y-12}v15" stroke="${c}" stroke-width="3"/>`)+PC.t(x0+21,y,t,{a:"start",c:"var(--ink)",w:600,s:12.5})});
 const p=o.p,sh=" "+(o.show||"")+" ",on=k=>sh.includes(" "+k+" ");
 if(p){const x=X(p.T),y=Y(p.W),xd=cx(X(p.dp)),D="6 4";let a="",b="";
  /* a number of the scale that the value's frame would half cover goes away */const wipe=(X0,Y0,w,h)=>`<rect x="${X0.toFixed(1)}" y="${Y0.toFixed(1)}" width="${w.toFixed(1)}" height="${h}" fill="var(--paper)"/>`,t9=Math.round(p.T/10)*10,g9=Math.round(p.gr/20)*20;
  if(on("db")&&t9>=M.a&&t9<=M.b&&Math.abs(X(t9)-x)<38)b+=wipe(X(t9)-13,y1+3,26,15);if(on("gr")&&g9<=M.g&&Math.abs(Y(g9/7000)-y)<16)b+=wipe(x1+3,Y(g9/7000)-8,M.x+M.w-x1-6,15);
  if(on("db")){a+=PC.ln([[x,y],[x,y1]],PC.C.db,2,D);b+=PC.pill(Math.min(x,x1-14),y1+11,f(p.T)+"\u00b0","db")}
  if(on("gr")){a+=PC.ln([[x,y],[x1,y]],PC.C.gr,2,D);b+=PC.pill(M.x+M.w-3,y,String(Math.round(p.gr)),"gr","end")}
  if(on("dp")){a+=PC.ln([[x,y],[xd,y]],PC.C.gr,2,D)+`<circle cx="${xd.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${PC.C.gr}" stroke="var(--paper)" stroke-width="1.500"/>`;b+=PC.pill(xd-8,y+(on("wb")||on("h")?11:0),f(p.dp)+"\u00b0","gr","end")}
  if(on("wb")){const X1=X(p.wb),Y1=Y(PA.Ws(p.wb));a+=PC.ln([[x,y],[X1,Y1]],PC.C.wb,2,D)+`<circle cx="${X1.toFixed(1)}" cy="${Y1.toFixed(1)}" r="4" fill="${PC.C.wb}" stroke="var(--paper)" stroke-width="1.500"/>`;b+=PC.pill(X1-8,Y1-10,f(p.wb)+"\u00b0","wb","end")}
  if(on("h")){const t=PA.Th(p.h),X1=X(t),Y1=Y(PA.Ws(t)),L=Math.hypot(x-X1,y-Y1)||1,u=x-X1<2?[-.75,-.66]:[(X1-x)/L,(Y1-y)/L];a+=PC.ln([[x,y],[X1+u[0]*42,Y1+u[1]*42]],PC.C.h,2,D);b+=PC.pill(X1+u[0]*42-2,Y1+u[1]*42-9,p.h.toFixed(1),"h","end")}
  s+=a+b+`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="var(--ink)" stroke="var(--paper)" stroke-width="2.500"/>`;
  if(on("rh"))s+=PC.pill(x>x1-60?x-12:x+12,y-13,Math.round(p.rh*100)+"%","rh",x>x1-60?"end":"start")}
 (o.marks||[]).forEach(q=>{const x=cx(X(q.T)),y=Y(q.W);s+=q.n!=null?`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="${q.c||"var(--ink)"}" stroke="var(--paper)" stroke-width="2"/>`+`<text class="lsFix" x="${x.toFixed(1)}" y="${(y+4.3).toFixed(1)}" style="font:700 12px var(--body);text-anchor:middle;fill:${q.k||"#fff"}">${q.n}</text>`:`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6" fill="${q.c||"var(--ink)"}" stroke="var(--paper)" stroke-width="2"/>`;if(q.t)s+=PC.t(x+(q.dx??12),y+(q.dy??4),q.t,{a:q.a||"start",c:"var(--ink)",w:600,s:12.5,h:1})});
 return s};
/* dragging: the finger sets the two sliders the chart names, and the page does the rest */
(()=>{const put=(r,e,first)=>{const v=r.ownerSVGElement;if(!v||!v.isConnected)return;const q=v.createSVGPoint();q.x=e.clientX;q.y=e.clientY;const p=q.matrixTransform(r.getScreenCTM().inverse()),[x0,x1,y0,y1,a,b,g]=r.dataset.m.split(",").map(Number),T=Math.max(a,Math.min(b,a+(p.x-x0)/(x1-x0)*(b-a))),g0=Math.max(2,Math.min(g,(y1-p.y)/(y1-y0)*g));
  if(r.dataset.pc[0]==="@")return PC.fn[r.dataset.pc.slice(1)](T,g0,!!first);
  const G=Math.min(g0,PA.Ws(T)*7000);r.dataset.pc.split(",").forEach((k,i)=>{const s=[...document.querySelectorAll(`[data-se="${k}"]`)].find(z=>z.offsetParent);if(s){s.value=i?G:T;s.dispatchEvent(new Event("input",{bubbles:true}))}})};
 FG.drag("[data-pc]",{dir:"x",near:true,down:()=>({first:true}),move(c,e,r){put(r,e,c.first);c.first=false}})})();
