/* ============ BOARD KIT: what a board with parts and lines on it needs, whatever the parts are ============
 BK.router(w,h)      lines on a 10-unit grid: straight out of a port, around the parts, few bends, no two nets on top of each other
 BK.round(pts,r)     a line of corner points as a path with round corners
 BK.zoomer(wrap,svg) fit, zoom, pinch and scroll to a spot. The wrap scrolls by itself
 BK.ask, BK.say      questions and short messages inside the page (no browser dialogs)
 BK.pack, BK.unpack  text small enough to go into a link
 BK.learn(type)      the lessons that go with a type of part, for its card. build_site.py writes them into the page (window.LNAV.types) from part_lessons.py */
const BK={};

/* ---------- router ----------
 R.box({x,y,w,h},cost)      nothing may pass (cost missing), or it may at that cost per step
 R.route(lines)             lines: [{id,net,k,a:{x,y,d},b:{x,y,d},via,pts}] d: 0 right, 1 down, 2 left, 3 up, the way out of the port.
                            A line that has pts keeps them. Gives a Map from id to its corner points */
BK.router=(W,H)=>{const G=10,nx=Math.round(W/G)+1,ny=Math.round(H/G)+1,N=nx*ny,DX=[1,0,-1,0],DY=[0,1,0,-1],DN=[1,nx,-1,-nx];
 const hard=new Uint8Array(N),soft=new Float32Array(N),wide=new Float32Array(N);
 /* the net that runs along the edge to the right of a point, along the edge below it, and that bends or ends on it */
 const eh=new Int32Array(N),ev=new Int32Array(N),cn=new Int32Array(N),used=new Set();
 const gs=new Float32Array(N*4),seen=new Int32Array(N*4),shut=new Int32Array(N*4),from=new Int32Array(N*4);let stamp=0,x0=0,y0=0,x1=nx-1,y1=ny-1;
 const BEND={air:6,elec:6,water:8,duct:14};
 const R={},at=(x,y)=>Math.round(y/G)*nx+Math.round(x/G);
 R.clear=()=>{hard.fill(0);soft.fill(0);wide.fill(0);x0=0;y0=0;x1=nx-1;y1=ny-1};
 R.limit=b=>{x0=Math.max(0,Math.floor(b.x/G));y0=Math.max(0,Math.floor(b.y/G));x1=Math.min(nx-1,Math.ceil((b.x+b.w)/G));y1=Math.min(ny-1,Math.ceil((b.y+b.h)/G))};
 const each=(b,m,f)=>{for(let j=Math.max(0,Math.ceil((b.y-m)/G));j<=Math.min(ny-1,Math.floor((b.y+b.h+m)/G));j++)for(let i=Math.max(0,Math.ceil((b.x-m)/G));i<=Math.min(nx-1,Math.floor((b.x+b.w+m)/G));i++)f(j*nx+i)};
 /* pipes and ducts are wider than a tube, so they keep farther off */
 R.box=(b,cost)=>{if(cost!=null)return each(b,0,n=>{soft[n]+=cost});each(b,0,n=>{hard[n]=1});each(b,10,n=>{soft[n]+=.6;wide[n]+=5});each(b,20,n=>{wide[n]+=1})};
 /* a heap of [cost, state] */
 let hk=[],hv=[];const push=(k,v)=>{let i=hk.length;hk.push(k);hv.push(v);while(i){const p=i-1>>1;if(hk[p]<=k)break;hk[i]=hk[p];hv[i]=hv[p];i=p}hk[i]=k;hv[i]=v};
 const pop=()=>{const v=hv[0],k=hk.pop(),w=hv.pop(),n=hk.length;if(n){let i=0;for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&hk[c+1]<hk[c])c++;if(hk[c]>=k)break;hk[i]=hk[c];hv[i]=hv[c];i=c}hk[i]=k;hv[i]=w}return v};
 /* the cheapest way from a to b. through: parts in the way cost a lot instead of being walls */
 const search=(a,b,net,k,through)=>{const S=at(a.x,a.y),E=at(b.x,b.y),ex=E%nx,ey=E/nx|0,own=used.has(net),bend=BEND[k]||6,big=k==="water"||k==="duct",near=big?4:.25;
  if(S===E)return [S];stamp++;hk=[];hv=[];
  const h=n=>(Math.abs(n%nx-ex)+Math.abs((n/nx|0)-ey))*(own?.3:1);
  const put=(n,d,g,f)=>{const s=n*4+d;if(seen[s]===stamp&&gs[s]<=g)return;seen[s]=stamp;gs[s]=g;from[s]=f;push(g+h(n),s)};
  if(a.d>=0)put(S,a.d,0,-1);else for(let d=0;d<4;d++)put(S,d,0,-1);
  while(hk.length){const s=pop(),n=s>>2,d=s&3,g=gs[s];if(shut[s]===stamp)continue;shut[s]=stamp;
   if(n===E&&(b.d<0||d===(b.d+2)%4)){const out=[];for(let q=s;q>=0;q=from[q])out.push(q>>2);return out.reverse()}
   const cx=n%nx,cy=n/nx|0;
   for(let e=0;e<4;e++){if(e===(d+2)%4)continue;if(n===S&&a.d>=0&&e!==a.d)continue;
    const mx=cx+DX[e],my=cy+DY[e];if(mx<x0||my<y0||mx>x1||my>y1)continue;const m=n+DN[e];
    let c=1;if(hard[m]&&m!==E){if(!through)continue;c+=25}if(m===E&&b.d>=0&&e!==(b.d+2)%4)continue;
    const flat=!(e&1),L=flat?eh:ev,edge=L[e===0||e===1?n:m];
    if(edge===net)c=.3;else if(edge)c+=60;
    const X=flat?ev:eh,o1=X[m],o2=X[m-(flat?nx:1)];if(edge!==net&&(o1&&o1!==net||o2&&o2!==net))c+=4;if(cn[m]&&cn[m]!==net&&m!==E)c+=20;
    const off=flat?nx:1,k1=L[(e===0||e===1?n:m)+off],k2=L[(e===0||e===1?n:m)-off];if(k1&&k1!==net||k2&&k2!==net)c+=near;
    c+=big?wide[m]+soft[m]:soft[m];if(e!==d)c+=bend;
    if(shut[m*4+e]!==stamp)put(m,e,g+c,s)}}
  return null};
 const corners=ns=>{const p=ns.map(n=>({x:n%nx*G,y:(n/nx|0)*G})),o=[];p.forEach((q,i)=>{const a=p[i-1],b=p[i+1];if(!a||!b||(a.x===q.x)!==(q.x===b.x)||(a.y===q.y)!==(q.y===b.y))o.push(q)});return o};
 const walk=(pts,f)=>{for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],flat=a.y===b.y,n=Math.round(Math.abs(flat?b.x-a.x:b.y-a.y)/G),s=at(Math.min(a.x,b.x),Math.min(a.y,b.y));for(let j=0;j<n;j++)f(flat,s+j*(flat?1:nx))}};
 const mark=(pts,net)=>{walk(pts,(flat,n)=>{(flat?eh:ev)[n]=net});pts.forEach(p=>{cn[at(p.x,p.y)]=net});used.add(net)};
 const wipe=()=>{eh.fill(0);ev.fill(0);cn.fill(0);used.clear()};
 const one=l=>{const st=[l.a,...(l.via||[]).map(v=>({x:Math.round(v.x/G)*G,y:Math.round(v.y/G)*G,d:-1})),l.b];let out=[];
  for(let i=1;i<st.length;i++){const a=st[i-1],b=st[i],s=search(a,b,l.net,l.k,false)||search(a,b,l.net,l.k,true)||[at(a.x,a.y),at(b.x,b.y)];out=out.concat(i>1?s.slice(1):s)}
  return corners(out)};
 /* does a line keep clear of every part (its own two ends touch theirs) */
 R.free=pts=>{const e=new Set([at(pts[0].x,pts[0].y),at(pts[pts.length-1].x,pts[pts.length-1].y)]);let ok=true;walk(pts,(flat,n)=>{[n,n+(flat?1:nx)].forEach(m=>{if(hard[m]&&!e.has(m))ok=false})});return ok};
 const len=l=>Math.abs(l.a.x-l.b.x)+Math.abs(l.a.y-l.b.y),RANK={duct:0,water:1,air:2,elec:3};
 R.route=(lines,passes=1)=>{const res=new Map(),todo=[];wipe();lines.forEach(l=>{if(l.pts){res.set(l.id,l.pts);mark(l.pts,l.net)}else todo.push(l)});
  todo.sort((a,b)=>(RANK[a.k]-RANK[b.k])||len(a)-len(b));
  todo.forEach(l=>{const p=one(l);res.set(l.id,p);mark(p,l.net)});
  /* again with every other line in place: the first ones had not known about the last ones */
  for(let q=1;q<passes;q++)todo.forEach(l=>{wipe();lines.forEach(o=>{if(o!==l)mark(res.get(o.id),o.net)});res.set(l.id,one(l))});
  return res};
 /* where a net branches, and where a line passes over one of another net that was drawn before it (a duct is wide enough to see without a gap) */
 R.joints=(lines,res)=>{const tees=[],over=new Map(),nets=new Map();lines.forEach(l=>{if(!nets.has(l.net))nets.set(l.net,{k:l.k,e:new Set()});walk(res.get(l.id),(flat,n)=>nets.get(l.net).e.add((flat?"h":"v")+n))});
  const who=new Map();/* point: the nets that run through it, by direction */
  nets.forEach((o,net)=>{const deg=new Map(),add=n=>deg.set(n,(deg.get(n)||0)+1);o.e.forEach(s=>{const n=+s.slice(1);add(n);add(n+(s[0]==="h"?1:nx))});deg.forEach((d,n)=>{if(d>=3)tees.push({x:n%nx*G,y:(n/nx|0)*G,net,k:o.k})})});
  const order=[...nets.keys()];const seenP=new Map();
  order.forEach(net=>lines.filter(l=>l.net===net).forEach(l=>{const pts=res.get(l.id),hits=[];walk(pts,(flat,n)=>{[n,n+(flat?1:nx)].forEach(m=>{const w=who.get(m);if(!w)return;for(const [q,f] of w)if(q!==net&&f!==flat&&(nets.get(q).k!=="duct"||l.k==="duct")&&!hits.some(h=>h.n===m)){hits.push({n:m,x:m%nx*G,y:(m/nx|0)*G,flat});break}})});
   if(hits.length)over.set(l.id,hits);const mine=[];walk(pts,(flat,n)=>{mine.push([n,flat],[n+(flat?1:nx),flat])});seenP.set(l.id,mine);mine.forEach(([n,f])=>{if(!who.has(n))who.set(n,[]);const w=who.get(n);if(!w.some(q=>q[0]===net&&q[1]===f))w.push([net,f])})}));
  return {tees,over}};
 return R};

/* corner points to a path. ends: units to go on past the first and last point (a tube slips over its barb) */
BK.round=(pts,r=8,ends=[0,0])=>{if(!pts||pts.length<2)return "";const p=pts.map(q=>({x:q.x,y:q.y})),go=(a,b,u)=>{const l=Math.hypot(b.x-a.x,b.y-a.y)||1;a.x+=(a.x-b.x)/l*u;a.y+=(a.y-b.y)/l*u};
 if(ends[0])go(p[0],p[1],ends[0]);if(ends[1])go(p[p.length-1],p[p.length-2],ends[1]);
 let d=`M${p[0].x} ${p[0].y}`;for(let i=1;i<p.length-1;i++){const a=p[i-1],b=p[i],c=p[i+1],la=Math.hypot(b.x-a.x,b.y-a.y),lc=Math.hypot(c.x-b.x,c.y-b.y),q=Math.min(r,la/2,lc/2);
  if(q<.5){d+=`L${b.x} ${b.y}`;continue}d+=`L${+(b.x-(b.x-a.x)/la*q).toFixed(1)} ${+(b.y-(b.y-a.y)/la*q).toFixed(1)}Q${b.x} ${b.y} ${+(b.x+(c.x-b.x)/lc*q).toFixed(1)} ${+(b.y+(c.y-b.y)/lc*q).toFixed(1)}`}
 return d+`L${p[p.length-1].x} ${p[p.length-1].y}`};
/* how far a spot is from a line of points, and where on the line it is nearest */
BK.near=(pts,x,y)=>{let best={d:1e9,x:0,y:0,f:0};if(!pts)return best;let run=0,tot=0;for(let i=1;i<pts.length;i++)tot+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);
 for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],l=Math.hypot(b.x-a.x,b.y-a.y)||1,t=Math.max(0,Math.min(1,((x-a.x)*(b.x-a.x)+(y-a.y)*(b.y-a.y))/l/l)),px=a.x+t*(b.x-a.x),py=a.y+t*(b.y-a.y),d=Math.hypot(x-px,y-py);if(d<best.d)best={d,x:px,y:py,f:(run+t*l)/(tot||1)};run+=l}return best};
/* the middle of the longest piece of a line, a flat piece first: a spot for a tag */
BK.mid=pts=>{let b=null,bl=-1;for(let i=1;i<pts.length;i++){const p=pts[i-1],q=pts[i],flat=p.y===q.y,l=Math.hypot(q.x-p.x,q.y-p.y)*(flat?1.6:1);if(l>bl){bl=l;b={x:(p.x+q.x)/2,y:(p.y+q.y)/2,flat,a:p,b:q}}}return b||pts[0]};

/* ---------- zoom ---------- */
BK.zoomer=(wrap,svg,o={})=>{const Z={s:1,box:{x:0,y:0,w:100,h:100},fit:1};const min=o.min||.3,max=o.max||2.6;
 const size=()=>{svg.setAttribute("viewBox",`${Z.box.x} ${Z.box.y} ${Z.box.w} ${Z.box.h}`);svg.style.width=Math.round(Z.box.w*Z.s)+"px";svg.style.height=Math.round(Z.box.h*Z.s)+"px";if(o.on)o.on(Z)};
 /* the scale at which everything shows */
 Z.fitScale=()=>Math.min(wrap.clientWidth/Z.box.w,(o.maxH?o.maxH():1e9)/Z.box.h);
 Z.setBox=b=>{Z.box=b;size()};
 /* zoom around a spot of the window (default: the middle of what shows) */
 Z.zoom=(s,cx,cy)=>{s=Math.max(Math.min(min,Z.fitScale()),Math.min(max,s));const r=wrap.getBoundingClientRect(),x=cx==null?r.left+wrap.clientWidth/2:cx,y=cy==null?r.top+wrap.clientHeight/2:cy,u=Z.at(x,y);
  Z.s=s;size();const q=Z.at(x,y);wrap.scrollLeft+=(u.x-q.x)*s;wrap.scrollTop+=(u.y-q.y)*s;Z.isFit=Math.abs(s-Z.fitScale())<.004};
 Z.toFit=()=>{Z.s=Z.fitScale();size();wrap.scrollLeft=wrap.scrollTop=0;Z.isFit=true};
 /* show one part of the board: a box in board units */
 Z.show=(b,smax=1.5)=>{/* a part that almost reaches the edge of the board is shown up to that edge, with the titles that stand there */const to=(a,n,A,N)=>{const m=n*.16,p=a-A<m?Math.min(a,A):a,q=A+N-a-n<m?Math.max(a+n,A+N):a+n;return [p,q-p]},[x,w]=to(b.x,b.w,Z.box.x,Z.box.w),[y,h]=to(b.y,b.h,Z.box.y,Z.box.h);b={x,y,w,h};const s=Math.max(Z.fitScale(),Math.min(smax,wrap.clientWidth/b.w,wrap.clientHeight/b.h));Z.s=s;size();/* in the middle, or right at the edge of the board if there is room for that: a title there would be cut in half */const at=(v,all,win,part)=>{const m=all*s-win,free=Math.max(0,win-part*s)/2+8;return v<=free?0:v>=m-free?m:v};wrap.scrollLeft=at((b.x+b.w/2-Z.box.x)*s-wrap.clientWidth/2,Z.box.w,wrap.clientWidth,b.w);wrap.scrollTop=at((b.y+b.h/2-Z.box.y)*s-wrap.clientHeight/2,Z.box.h,wrap.clientHeight,b.h);Z.isFit=Math.abs(s-Z.fitScale())<.004};
 /* a spot of the window in board units */
 Z.at=(cx,cy)=>{const r=svg.getBoundingClientRect();return {x:Z.box.x+(cx-r.left)/Z.s,y:Z.box.y+(cy-r.top)/Z.s}};
 wrap.addEventListener("wheel",e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();Z.zoom(Z.s*Math.exp(-e.deltaY*.0022),e.clientX,e.clientY)},{passive:false});
 let pin=null;const two=e=>{const [a,b]=e.touches;return {d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2}};
 wrap.addEventListener("touchstart",e=>{if(e.touches.length===2){e.preventDefault();pin={...two(e),s:Z.s};if(o.pinch)o.pinch()}},{passive:false});
 wrap.addEventListener("touchmove",e=>{if(pin&&e.touches.length===2){e.preventDefault();const t=two(e);wrap.scrollLeft-=t.x-pin.x;wrap.scrollTop-=t.y-pin.y;Z.zoom(pin.s*t.d/pin.d,t.x,t.y);pin.x=t.x;pin.y=t.y}},{passive:false});
 const end=e=>{if(e.touches.length<2)pin=null};wrap.addEventListener("touchend",end);wrap.addEventListener("touchcancel",end);
 /* a tap on the drawing can open a card, and the browser sends its click only after that: it would press whatever the card has put under the finger */
 svg.addEventListener("touchend",e=>{if(!e.cancelable||e.touches.length)return;e.preventDefault();const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))a.blur()},{passive:false});
 return Z};

/* ---------- messages and questions ---------- */
/* BK.say(text, "ok"|"bad"|"", {t: button, f: do}, element): a bar at the bottom of the board that goes away by itself. BK.sayAt: where it goes when a page has one board */
BK.sayAt=null;
BK.say=(s,kind="",act,el=BK.sayAt)=>{if(!el)return;clearTimeout(el._t);el.className="bkSay "+kind;el.innerHTML=`<span></span>`+(act?`<button class="btn sm" type="button"></button>`:"")+`<button class="x" type="button" aria-label="Close this message">✕</button>`;
 el.firstChild.innerHTML=s;if(act){const b=el.children[1];b.textContent=act.t;b.onclick=()=>{el.hidden=true;act.f()}}el.lastChild.onclick=()=>{el.hidden=true};el.hidden=false;el._t=setTimeout(()=>{el.hidden=true},Math.max(5000,s.length*85))};
BK.hush=()=>{if(BK.sayAt)BK.sayAt.hidden=true};
/* await BK.ask({t: heading, p: text, yes: "Start empty", no: "Keep it", text: "value" for a line to type in}) gives true or false, or the text or null */
BK.ask=o=>new Promise(res=>{const back=document.activeElement,m=document.createElement("div");m.className="modal bkAsk";m.innerHTML=`<div class="modalCard" role="dialog" aria-modal="true" aria-labelledby="bkT"><h2 id="bkT"></h2><p></p>${o.text!=null?`<input id="bkI" type="text" maxlength="40" aria-labelledby="bkT">`:""}<div class="modalRow"><button class="btn" type="button" data-v="0"></button><button class="btn" type="button" data-v="1" aria-pressed="true"></button></div></div>`;
 m.querySelector("h2").textContent=o.t;m.querySelector("p").innerHTML=o.p||"";const [n,y]=m.querySelectorAll("button"),inp=m.querySelector("input");n.textContent=o.no||"Cancel";y.textContent=o.yes||"OK";if(!o.p)m.querySelector("p").remove();
 const end=v=>{document.removeEventListener("keydown",key,true);m.remove();if(back&&back.focus)back.focus();res(inp?(v?inp.value.trim():null):v)};
 const key=e=>{if(e.key==="Escape"){e.stopPropagation();end(false)}else if(e.key==="Enter"&&inp&&document.activeElement===inp){e.preventDefault();end(true)}else if(e.key==="Tab"){const f=[...m.querySelectorAll("button,input")],i=f.indexOf(document.activeElement),j=(i+(e.shiftKey?-1:1)+f.length)%f.length;e.preventDefault();f[j].focus()}};
 n.onclick=()=>end(false);y.onclick=()=>end(true);m.onclick=e=>{if(e.target===m)end(false)};document.addEventListener("keydown",key,true);document.body.appendChild(m);if(inp){inp.value=o.text;inp.focus();inp.select()}else y.focus()});

BK.learn=t=>{const l=window.LNAV&&LNAV.types&&LNAV.types[t];return l?`<h4>Learn it</h4><ul>${l.map(([n,p])=>`<li><a href="${p}">Lesson: ${n}</a></li>`).join("")}</ul>`:""};
/* ---------- text in a link ---------- */
const bk64=u=>{let s="";u.forEach(c=>s+=String.fromCharCode(c));return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")},bkUn64=t=>Uint8Array.from(atob(t.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
const bkPipe=async(u,st)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(st)).arrayBuffer());
BK.pack=async s=>{const u=new TextEncoder().encode(s);try{return "z"+bk64(await bkPipe(u,new CompressionStream("deflate-raw")))}catch(e){return "r"+bk64(u)}};
BK.unpack=async t=>{const u=bkUn64(t.slice(1));return new TextDecoder().decode(t[0]==="z"?await bkPipe(u,new DecompressionStream("deflate-raw")):u)};
