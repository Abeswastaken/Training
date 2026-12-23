/* ============ The charts of the airflow pages: pressure along the air's way, the maker's blower chart, pressure against airflow for any blower, the psychrometric chart ============
 Each returns the inside of an <svg viewBox="0 0 w h">. Draw them at the width they get on the page, so the text keeps its size on a phone. No page and no trainer in here. */
const AFC={BUD:[["rd","Return duct",.1],["fd","Filter",.1],["cd","Cooling coil",.2],["sd","Supply ducts",.1]],
 t:(x,y,s,o={})=>`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${o.a||"start"}" style="font:${o.w||500} ${o.s||12}px var(--body);fill:${o.c||"var(--muted)"}${o.h?`;paint-order:stroke;stroke:var(--panel);stroke-width:3.500px;stroke-linejoin:round`:""}">${s}</text>`,
 dot:(x,y,c,t="")=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${c}" stroke="var(--panel)" stroke-width="2">${t?`<title>${t}</title>`:""}</circle>`,
 ln:(p,c,o={})=>`<path d="${p.map(([x,y],i)=>`${i?"L":"M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("")}" fill="none" stroke="${c}" stroke-width="${o.w||2}" stroke-linejoin="round" stroke-linecap="round"${o.d?` stroke-dasharray="${o.d}"`:""}/>`,
 n2:v=>`${v<-.004?"\u2212":""}${Math.abs(v).toFixed(2)}`,
 /* the order of the parts. at: how far along the way each port and the blower (b) sit, run: the points in order, bud: what each point would read if every part took its share.
  fur: a furnace that blows through a separate coil. ahu: an air handler that pulls through its own coil (pc, behind it, is inside the box and has no port) */
 LAY:{fur:{at:{r0:0,p1:.24,p2:.4,b:.49,p3:.58,p4:.77,r1:1},ports:{p1:"P1",p2:"P2",p3:"P3",p4:"P4"},names:[["return duct",0,.24],["filter",.24,.4],["blower",.4,.58],["coil",.58,.77],["supply ducts",.77,1]],run:["r0","p1","p2","p3","p4","r1"],bl:["p2","p3"],bud:{p1:-.1,p2:-.2,p3:.3,p4:.1}},
  ahu:{at:{r0:0,p1:.2,p2:.36,pc:.575,b:.665,p3:.785,r1:1},ports:{p1:"P1",p2:"P2",p3:"P3"},names:[["return duct",0,.2],["filter",.2,.36],["coil",.36,.575],["blower",.575,.76],["supply ducts",.785,1]],run:["r0","p1","p2","pc","p3","r1"],bl:["pc","p3"],bud:{p1:-.1,p2:-.2,pc:-.4,p3:.1}}},
 /* pressure along the way of the air. P={p1:[value,old],…} against the room, whatever is known. lay: which order. mark: [how far along, the pressure there]. box: [from, to, words] a shaded stretch */
 way(o){const Q=this.LAY[o.lay||"fur"],at=Q.at,w=o.w,h=o.h||206,x0=38,x1=w-10,y0=22,y1=h-24,P=o.P||{},A="var(--cold)",G="var(--line)",vals=Object.values(P).map(a=>Math.abs(a[0])),legs=Q.run.slice(1).map((k,i)=>[Q.run[i],k]);
  const lim=Math.max(.4,Math.ceil((Math.max(0,...vals)+.04)*5)/5),X=f=>x0+(x1-x0)*f,Y=v=>(y0+y1)/2-v/lim*(y1-y0)/2,n2=this.n2;
  const st=lim>.8?.4:.2;let s=o.box?`<rect x="${X(o.box[0]).toFixed(1)}" y="${y0}" width="${(X(o.box[1])-X(o.box[0])).toFixed(1)}" height="${y1-y0}" fill="var(--brass)" opacity=".16"/>`+this.t(X((o.box[0]+o.box[1])/2),y1-8,o.box[2],{a:"middle",s:11.5,w:600,h:1}):"";for(let v=-lim;v<=lim+1e-6;v+=st)if(Math.abs(v/st-Math.round(v/st))<1e-6)s+=`<path d="M${x0} ${Y(v).toFixed(1)}H${x1}" stroke="${Math.abs(v)<1e-6?"var(--muted)":"var(--panel-edge)"}"/>`+this.t(x0-6,Y(v)+4,Math.abs(v)<1e-6?"0":(v<0?"\u2212":"+")+Math.abs(v).toFixed(1),{a:"end",s:11});
  Object.keys(Q.ports).forEach(k=>{s+=`<path d="M${X(at[k]).toFixed(1)} ${y0}V${y1}" stroke="var(--panel-edge)"/>`+this.t(X(at[k]),y0-7,Q.ports[k],{a:"middle",s:12,w:600,c:"var(--ink)"})});
  Q.names.forEach(([n,a,b])=>{s+=this.t(X((a+b)/2),h-7,n,{a:"middle",s:11.5})});
  const leg=(a,b,va,vb)=>a===Q.bl[0]?[[X(at[a]),Y(va)],[X(at.b),Y(va)],[X(at.b),Y(vb)],[X(at[b]),Y(vb)]]:[[X(at[a]),Y(va)],[X(at[b]),Y(vb)]];
  if(o.budget!==false){const b={r0:0,r1:0,...Q.bud},l=legs.flatMap(([a,c])=>leg(a,c,b[a],b[c]));s+=this.ln(l,"var(--muted)",{w:1.5,d:"6 4"})}
  const v=k=>k==="r0"||k==="r1"?[0,0]:P[k];
  legs.forEach(([a,b])=>{const p=v(a),q=v(b);if(p&&q)s+=this.ln(leg(a,b,p[0],q[0]),p[1]||q[1]?G:A,{w:a===Q.bl[0]?3:2.2})});
  const tp=!o.lay&&P.p2&&P.p3?[P.p3[0]-P.p2[0],P.p2[1]||P.p3[1]]:null;
  Object.keys(P).forEach(k=>{const [a,old]=P[k],up=k==="p3"||k==="p4";s+=this.dot(X(at[k]),Y(a),old?G:A,`${Q.ports[k]?Q.ports[k]+": ":""}${n2(a)} in. w.c. against the room`)+this.t(X(at[k])+(up?7:-7),Y(a)+(up?-7:16),n2(a),{a:up?"start":"end",w:600,c:old?"var(--muted)":"var(--ink)",h:1})});
   if(o.mark){const [f,v]=o.mark,x=X(f).toFixed(1);s+=`<path d="M${x} ${Y(0).toFixed(1)}V${Y(v).toFixed(1)}" stroke="var(--ink)" stroke-width="1.500"/>`+`<circle cx="${x}" cy="${Y(v).toFixed(1)}" r="6" fill="var(--brass)" stroke="var(--panel)" stroke-width="2"/>`}
  if(tp)s+=this.t(X(at.b)+5,Y(0)-5,tp[0].toFixed(2),{w:700,s:13,c:tp[1]?"var(--muted)":"var(--ink)",h:1});
  return s},
 /* the maker's blower chart. speed: the curve to read, s: measured external static, hood: measured CFM, live: {q,s} the point it runs at now */
 fan(o){const w=o.w,h=o.h||236,x0=38,x1=w-18,y0=24,y1=h-38,A="var(--cold)",M="var(--muted)",cf=o.cf||[400,1600],X=q=>x0+(q-cf[0])/(cf[1]-cf[0])*(x1-x0),top=o.top||1,Y=s=>y1-s/top*(y1-y0),f0=x=>Math.round(x).toLocaleString("en-US");
  let s="";for(let v=0;v<=top+1e-6;v+=.2)s+=`<path d="M${x0} ${Y(v).toFixed(1)}H${x1}" stroke="${v<1e-6?M:"var(--panel-edge)"}"/>`+this.t(x0-6,Y(v)+4,v<1e-6?"0":v.toFixed(1),{a:"end",s:11});
  for(let q=cf[0];q<=cf[1];q+=200)s+=`<path d="M${X(q).toFixed(1)} ${y1}v4" stroke="${M}"/>`+this.t(X(q),y1+16,f0(q),{a:"middle",s:11});
  s+=this.t((x0+x1)/2,h-6,"airflow, CFM",{a:"middle",s:11.5})+this.t(2,11,"external static, in. w.c.",{s:11.5});
  const line=(fn,a,b,n=30)=>{const p=[];for(let i=0;i<=n;i++){const v=a+(b-a)*i/n,q=fn(v);if(q>=cf[0]-1&&q<=cf[1]+1)p.push([X(q),Y(v)])}return p},hot=o.speed;
  if(o.ecm){const M1=AFM.ECMAX,g=v=>Math.min(o.target,AFM.fan("hi",v,M1,M1*M1));s+=this.ln(line(g,0,top,60),A,{w:2.5});s+=this.t(X(o.target)-6,Y(.05),`set for ${f0(o.target)}`,{a:"end",w:600,c:"var(--ink)",h:1})}
  else{AFM.SPD.forEach(([k,n])=>{if(k!==hot)s+=this.ln(line(v=>AFM.tab(k,v),.1,top),"var(--line)",{w:1.5})});if(hot)s+=this.ln(line(v=>AFM.tab(hot,v),.1,top),A,{w:2.5})}
  if(o.live&&o.live.q>50){const K=o.live.s/(o.live.q*o.live.q),p=[];for(let q=cf[0];q<=cf[1];q+=20){const v=K*q*q;if(v<=top)p.push([X(q),Y(v)])}s+=this.ln(p,"var(--brass)",{w:1.8});const e=p.filter(a=>a[0]<=x1-4).pop();if(e)s+=this.t(x1,Y(top*.95),"ducts, filter, coil",{a:"end",s:11.5,h:1});
   s+=`<circle cx="${X(o.live.q).toFixed(1)}" cy="${Y(o.live.s).toFixed(1)}" r="7" fill="none" stroke="var(--brass)" stroke-width="2.200"><title>Where it runs now: ${f0(o.live.q)} CFM at ${o.live.s.toFixed(2)} in. w.c.</title></circle>`}
  if(o.hood)s+=`<path d="M${X(o.hood).toFixed(1)} ${y1}V${Y(top*.86).toFixed(1)}" stroke="var(--ink)" stroke-width="1.500" stroke-dasharray="2 4" stroke-linecap="round"/>`+this.t(X(o.hood)+(o.hood>950?-5:5),Y(top*.88),`hood ${f0(o.hood)}`,{a:o.hood>950?"end":"start",w:600,c:"var(--ink)",h:1});
  if(o.s!=null&&o.s>0&&o.s<=top){const q=o.ecm?Math.min(o.target,AFM.fan("hi",o.s,AFM.ECMAX,AFM.ECMAX**2)):AFM.tab(hot,o.s);s+=`<path d="M${x0} ${Y(o.s).toFixed(1)}H${X(q).toFixed(1)}V${y1}" fill="none" stroke="${o.old?"var(--line)":A}" stroke-width="1.500" stroke-dasharray="6 4"/>`+this.dot(X(q),Y(o.s),o.old?"var(--line)":A,`${f0(q)} CFM at ${o.s.toFixed(2)} in. w.c.`)+this.t(X(q)+13,Y(o.s)+5,f0(q),{w:700,s:13,c:o.old?M:"var(--ink)",h:1})}
  if(!o.ecm)AFM.SPD.forEach(([k,n])=>{s+=this.t(X(AFM.tab(k,.1)),Y(.035),n==="medium-low"?"med-low":n,{a:"middle",s:11.5,w:k===hot?700:500,c:k===hot?"var(--ink)":M,h:1})});
  return s},
 /* pressure against airflow, for any blower. X: [from, to, every] CFM, Y: [top, every] in. w.c. fans: [{f(pressure)=>CFM, s0, s1 (pressures it runs from and to), t name, at (0 to 1: where the name sits), below (name left of and under the line), foot (name under the end of the line), on, c}], sys: [{k (in. w.c. per CFM squared), t, at, low (name right of and under the line), on}],
  pts: [{q,s,t,c, soft (an earlier point), left (its words go to the left, up: above its height), under (its words go below)}], box: [from CFM, to CFM, words] a shaded band */
 duty(o){const w=o.w,h=o.h||200,x0=38,x1=w-20,y0=20,y1=h-36,[a,b,xs]=o.X,[top,ys]=o.Y,M="var(--muted)",A="var(--cold)",B="var(--brass)",X=q=>x0+(q-a)/(b-a)*(x1-x0),Y=s=>y1-s/top*(y1-y0),f0=x=>Math.round(x).toLocaleString("en-US");
  let s=o.box?`<rect x="${X(o.box[0]).toFixed(1)}" y="${y0}" width="${(X(o.box[1])-X(o.box[0])).toFixed(1)}" height="${y1-y0}" fill="var(--ok)" opacity=".2"/>`+this.t((X(o.box[0])+X(o.box[1]))/2,y1-6,o.box[2],{a:"middle",s:11.5,h:1}):"";
  for(let v=0;v<=top+1e-6;v+=ys)s+=`<path d="M${x0} ${Y(v).toFixed(1)}H${x1}" stroke="${v<1e-6?M:"var(--panel-edge)"}"/>`+this.t(x0-6,Y(v)+4,v<1e-6?"0":v.toFixed(1),{a:"end",s:11});
  for(let q=a;q<=b;q+=xs)s+=`<path d="M${X(q).toFixed(1)} ${y1}v4" stroke="${M}"/>`+this.t(X(q),y1+16,f0(q),{a:"middle",s:11});
  s+=this.t((x0+x1)/2,h-6,"airflow, CFM",{a:"middle",s:11.5})+this.t(2,11,"pressure, in. w.c.",{s:11.5});let names="";
  const put=(p,t,at,o2)=>{if(!t||!p.length)return;const q=p[Math.min(p.length-1,Math.round(at*(p.length-1)))];names+=this.t(q[0]+o2.dx,q[1]+o2.dy,t,{a:o2.a,s:11.5,w:o2.w||500,c:o2.on?"var(--ink)":M,h:1})};
  (o.sys||[]).forEach(y=>{const p=[];for(let i=0;i<=50;i++){const q=a+(b-a)*i/50,v=y.k*q*q;if(v<=top)p.push([X(q),Y(v)])}s+=this.ln(p,y.on?B:"var(--line)",{w:y.on?2.2:1.5});put(p,y.t,y.at??.9,{...(y.low?{dx:8,dy:13,a:"start"}:{dx:-8,dy:-2,a:"end"}),on:y.on})});
  (o.fans||[]).forEach(y=>{const p=[];for(let i=0;i<=60;i++){const v=y.s1+(y.s0-y.s1)*i/60,q=y.f(v);if(v<=top&&q>=a-1&&q<=b+1)p.push([X(q),Y(v)])}s+=this.ln(p,y.on?y.c||A:"var(--line)",{w:y.on?2.5:1.5});put(p,y.t,y.foot?1:y.at??.3,{...(y.foot?{dx:0,dy:12,a:"middle"}:y.below?{dx:-8,dy:14,a:"end"}:{dx:6,dy:-7,a:"start"}),on:y.on,w:600})});
  s+=names;(o.pts||[]).forEach(p=>{const x=X(Math.min(b,p.q)),y=Y(Math.min(top,p.s));s+=p.soft?`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="var(--panel)" stroke="${M}" stroke-width="1.800"/>`:`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6.500" fill="${p.c||A}" stroke="var(--panel)" stroke-width="2"><title>${f0(p.q)} CFM at ${p.s.toFixed(2)} in. w.c.</title></circle>`+(p.t?this.t(x+(p.left?-11:p.under?7:11),y+(p.left?p.left==="up"?-9:15:p.under?23:5),p.t,{a:p.left?"end":"start",w:700,s:13,c:"var(--ink)",h:1}):"")});
  return s},
 /* psychrometric chart, sea level. pts: [{n:"1",t,w,c,l}], x: [low, high] in degrees F, top: humidity ratio at the top */
 psy(o){const A=AFM.air,w=o.w,h=o.h||240,x0=12,x1=w-40,y0=22,y1=h-36,[a,b]=o.x||[40,110],top=o.top||.024,X=t=>x0+(t-a)/(b-a)*(x1-x0),Y=v=>y1-v/top*(y1-y0),M="var(--muted)";let s="";
  const id="afpc"+(o.id||"");s+=`<clipPath id="${id}"><rect x="${x0}" y="${y0-8}" width="${x1-x0}" height="${y1-y0+8}"/></clipPath>`;
  const st=b-a>80?20:10;for(let t=Math.ceil(a/st)*st;t<=b;t+=st)s+=`<path d="M${X(t).toFixed(1)} ${y1}V${Math.max(y0,Y(A.Ws(t))).toFixed(1)}" stroke="var(--panel-edge)"/>`+this.t(X(t),y1+15,t,{a:"middle",s:11});
  for(let g=0;g<=top*7000+1;g+=40){const v=g/7000,t0=g?A.dew(v):a;s+=`<path d="M${X(Math.max(a,t0)).toFixed(1)} ${Y(v).toFixed(1)}H${x1}" stroke="${g?"var(--panel-edge)":M}"/>`+this.t(x1+5,Y(v)+4,g,{s:11})}
  const cv=rh=>{const p=[];for(let t=a;t<=b+.1;t+=1)p.push([X(t),Y(A.W(t,rh))]);return p};
  s+=`<g clip-path="url(#${id})">${[.2,.4,.6,.8].map(r=>this.ln(cv(r),"var(--line)",{w:1})).join("")}${this.ln(cv(1),"var(--ink)",{w:2})}</g>`;
  [.2,.4,.6,.8].forEach(r=>{let t=b-1;while(A.W(t,r)>top*.97&&t>a)t-=.5;s+=this.t(X(t)-2,Y(A.W(t,r))-3,`${r*100}%`,{a:"end",s:10.5,h:1})});
  s+=this.t((x0+x1)/2,h-6,"air temperature, \u00b0F",{a:"middle",s:11.5})+this.t(w-2,11,"water, grains in a pound of air",{a:"end",s:11.5});
  const P=(o.pts||[]).map(p=>Object.assign({X:X(Math.max(a,Math.min(b,p.t))),Y:Y(Math.min(top,p.w))},p));
  if(P.length===2)s+=this.ln(P.map(p=>[p.X,p.Y]),"var(--ink)",{w:2,d:"6 4"});
  P.forEach((p,i)=>{s+=`<circle cx="${p.X.toFixed(1)}" cy="${p.Y.toFixed(1)}" r="8" fill="${p.c}" stroke="var(--panel)" stroke-width="2"><title>${p.l||""} ${p.t.toFixed(1)}\u00b0F, ${Math.round(A.gr(p.w))} grains</title></circle><text x="${p.X.toFixed(1)}" y="${(p.Y+4).toFixed(1)}" text-anchor="middle" style="font:700 11px var(--body);fill:#fff">${p.n}</text>`});
  return s}};
