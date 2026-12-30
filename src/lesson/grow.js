/* ============ The words of a drawing on a phone ============
 A drawing made for a desk is half as wide on a phone, and so are its words. KGROW(svg) lets the small ones grow back towards 9.6 px on the screen, as far as there is room:
 not into another word, a line or the edge of the drawing, and not out of the box they stand in. Lines of one label grow together and move apart. A row or a column of numbers and the numbers on a dial keep one size.
 What fits is kept for each word (svg._gr), so a running drawing neither jumps nor is worked out again for every frame. A label that moves, or gets longer, then only looks at the other words.
 class="noG" on a word or a group leaves it alone. K.legible calls this after every redraw. */
const KGROW=(()=>{
 const TO=9.6,UP=1.55,num=(e,a)=>+e.getAttribute(a)||0,cls=t=>t.getAttribute("class")||"",key=t=>cls(t)+"|"+t.getAttribute("x")+"|"+t.getAttribute("y")+"|"+(t.getAttribute("transform")||""),len=t=>t.textContent.length;
 const hit=(a,b,gx,gy)=>a[0]<b[2]+gx&&a[2]>b[0]-gx&&a[1]<b[3]+gy&&a[3]>b[1]-gy;
 /* a word f times its size and d lower, together with the plate it stands on (class lsTg) */
 const put=(t,f,d)=>{const o=t._go,p=o.pl;o.f=f;t.style.fontSize=f>1?o.fs*f+"px":o.st;if(!o.dy){if(d)t.setAttribute("dy",d.toFixed(2));else t.removeAttribute("dy")}
  if(p){const w=p.w*f,h=p.h*f;p.e.setAttribute("x",p.x+(p.w-w)/2);p.e.setAttribute("width",w);p.e.setAttribute("y",p.y+(p.h-h)/2);p.e.setAttribute("height",h)}};
 /* measured: where it is, its height, and how much it wants to grow */
 const word=(t,V)=>{const o=t._go;if(!t.textContent.trim()||!t.getClientRects().length)return null;const cs=getComputedStyle(t),m=t.getScreenCTM();if(cs.visibility==="hidden"||!m)return null;
  o.fs=parseFloat(cs.fontSize);const s=o.fs*Math.hypot(m.a,m.b),b=t.getBBox(),x=num(t,"x"),still=t.hasAttribute("textLength")||t.closest(".noG")||[...t.querySelectorAll("tspan")].some(q=>q.hasAttribute("x")||q.hasAttribute("dy"));
  return {t,o,m,x,y:num(t,"y"),x0:b.x-x,x1:b.x+b.width-x,fs:o.fs,dn:/[gjpqy,;()|]/.test(t.textContent)?.2:.03,at:cs.textAnchor,kind:cls(t).replace(/ ?lsHalo/,"")+"|"+s.toFixed(1)+"|"+cs.textAnchor,want:still?1:Math.max(1,Math.min(TO,s*UP)/s),turned:t.hasAttribute("transform")}};
 /* lines that follow each other in one place are one label. Up to three of them move apart; the rows of a table stay where they are */
 const labels=A=>{const B=[],end=b=>b.l[b.l.length-1];A.forEach((a,i)=>{const p=A[i-1],b=p&&p.b,st=b&&a.y-p.y,s=b&&Math.max(a.fs,p.fs);if(b&&a.t.parentNode===p.t.parentNode&&a.at===p.at&&!a.o.pl&&!p.o.pl&&!a.turned&&!p.turned&&Math.abs(a.x-p.x)<.6&&st>s*.9&&st<s*1.8&&(b.l.length<2||a.kind===p.kind&&Math.abs(st-b.p)<1.5||a.kind!==p.kind)){b.l.push(a);b.p=st;a.b=b}else B.push(a.b={l:[a],p:0})});
  B.forEach(b=>{b.want=b.w0=Math.max(...b.l.map(a=>a.want));b.f=1;b.v=0;b.c=(b.l[0].y+end(b).y)/2;b.still=b.l.length>3||b.l.length>1&&B.some(c=>c!==b&&c.l.filter(q=>b.l.some(a=>Math.abs(a.y-q.y)<1)).length>1);
   if(b.still)while(b.want>1&&b.l.some((a,i)=>i&&need(b,i,b.want)>a.y-b.l[i-1].y))b.want=Math.max(1,b.want-.04)});return B};
 /* the size of one line when its label is f times as large: the smaller ones grow more. need: the distance it then needs from the line above */
 const of=(b,a,f)=>b.w0>1?1+(f-1)*(a.want-1)/(b.w0-1):1,need=(b,i,f)=>{const a=b.l[i],p=b.l[i-1];return .8*a.fs*of(b,a,f)+.24*p.fs*of(b,p,f)};
 /* how far a line moves. b.v: 0 the label grows in all directions, -1 only up, 1 only down */
 const shift=(b,a,f)=>{const n=b.l.length,k=of(b,a,f);let g=0;if(!b.still)for(let i=1;i<n;i++)g=Math.max(g,need(b,i,f)/(b.l[i].y-b.l[i-1].y)-1);const e=n>1?(b.l[n-1].y-b.c)*g:0;return (a.y-b.c)*g+(b.v<0?-e:b.v>0?e+.74*a.fs*(k-1):.33*a.fs*(k-1))};
 const box=(b,F,V)=>{const q=[1e9,1e9,-1e9,-1e9];b.l.forEach(a=>{const f=of(b,a,F),m=a.m,y=a.y+shift(b,a,F),p=a.o.pl,c=p?[p.x+p.w/2-p.w*f/2,p.y+p.h/2-p.h*f/2,p.x+p.w/2+p.w*f/2,p.y+p.h/2+p.h*f/2]:[a.x+a.x0*f,y-.74*a.fs*f,a.x+a.x1*f,y+a.dn*a.fs*f];
   [[0,1],[2,1],[0,3],[2,3]].forEach(([i,j])=>{const [u,v]=V.at(m.a*c[i]+m.c*c[j]+m.e,m.b*c[i]+m.d*c[j]+m.f);q[0]=Math.min(q[0],u);q[1]=Math.min(q[1],v);q[2]=Math.max(q[2],u);q[3]=Math.max(q[3],v)})});return q};
 /* the shapes near labels that could grow. A line as points along it, a surface as a question to the browser. seen: the window through which a shape shows (a clip path, a picture in the picture) */
 const both=(a,b)=>[Math.max(a[0],b[0]),Math.max(a[1],b[1]),Math.min(a[2],b[2]),Math.min(a[3],b[3])];
 const shapes=(svg,B,V)=>{const wins=new Map([[svg,[-1e6,-1e6,1e6,1e6]]]),rect=e=>{const r=e.getBoundingClientRect(),[x,y]=V.at(r.left,r.top);return [x,y,x+r.width/V.k,y+r.height/V.k]},
   seen=e=>{if(wins.has(e))return wins.get(e);let w=seen(e.parentNode);const m=e.getScreenCTM&&e.getScreenCTM(),c=/url\("?#([^")]+)/.exec(getComputedStyle(e).clipPath),p=c&&document.getElementById(c[1]);
    const cut=(m,x,y,a,b)=>{const q=[[x,y],[x+a,y],[x,y+b],[x+a,y+b]].map(([i,j])=>V.at(m.a*i+m.c*j+m.e,m.b*i+m.d*j+m.f)),X=q.map(u=>u[0]),Y=q.map(u=>u[1]);w=both(w,[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)])};
    if(m&&p&&p.firstElementChild&&p.firstElementChild.getBBox){const b=p.firstElementChild.getBBox();if(b.width)cut(m,b.x,b.y,b.width,b.height)}
    if(e.tagName==="svg"&&getComputedStyle(e).overflow!=="visible"){const M=e.parentNode.getScreenCTM();if(M)cut(M,e.x.baseVal.value,e.y.baseVal.value,e.width.baseVal.value,e.height.baseVal.value)}wins.set(e,w);return w};
  B.forEach(b=>{b.near=[];const g=(b.want-1)*b.l[0].fs*b.l.length*1.2+2,q=b.max=box(b,b.want,V);q[1]-=g;q[3]+=g});
  svg.querySelectorAll("path,rect,circle,ellipse,line,polyline,polygon").forEach(e=>{if(e.classList.contains("lsTg")||e.closest("defs,clipPath,mask,marker,pattern,symbol"))return;let q=rect(e);if(q[2]-q[0]+q[3]-q[1]<.01||!B.some(b=>hit(b.max,q,2,2)))return;const win=seen(e);q=both(q,win);const near=B.filter(b=>hit(b.max,q,2,2));if(q[2]<q[0]||q[3]<q[1]||!near.length)return;
   const cs=getComputedStyle(e);if(cs.visibility==="hidden"||+cs.opacity<.12)return;let o=1;for(let p=e.parentNode;p&&p!==svg;p=p.parentNode)o*=+getComputedStyle(p).opacity;if(o<.12)return;
   const w=parseFloat(cs.strokeWidth)||0,line=cs.stroke!=="none"&&+cs.strokeOpacity>.08&&w>0,full=cs.fill!=="none"&&+cs.fillOpacity>.08&&!/, 0\)$/.test(cs.fill);if(!line&&!full)return;
   const m=e.getScreenCTM(),s={e,q,win,full,line,m,plain:e.tagName==="rect"&&!m.b&&!m.c&&!num(e,"rx"),P:null,I:null,r:w*Math.hypot(m.a,m.b)/V.k/2,V};near.forEach(b=>b.near.push(s))})};
 const points=s=>{if(s.P)return s.P;const m=s.m,L=s.e.getTotalLength(),n=Math.min(400,Math.max(1,Math.ceil(L*Math.hypot(m.a,m.b)/s.V.k/4)));s.P=[];for(let i=0;i<=n;i++){const p=s.e.getPointAtLength(L*i/n);const u=s.V.at(m.a*p.x+m.c*p.y+m.e,m.b*p.x+m.d*p.y+m.f);if(u[0]>=s.win[0]&&u[0]<=s.win[2]&&u[1]>=s.win[1]&&u[1]<=s.win[3])s.P.push(u)}return s.P};
 const inside=(s,V,[u,v])=>u<s.q[0]||u>s.q[2]||v<s.q[1]||v>s.q[3]?false:s.plain?u>s.q[0]&&u<s.q[2]&&v>s.q[1]&&v<s.q[3]:s.e.isPointInFill(new DOMPoint(u*V.k+V.x,v*V.k+V.y).matrixTransform(s.I=s.I||s.m.inverse()));
 const across=(s,q)=>{const r=s.r+.8;return hit(q,s.q,r,r)&&points(s).some(([u,v])=>u>q[0]-r&&u<q[2]+r&&v>q[1]-r&&v<q[3]+r)};
 const rim=(q,p)=>{const o=[],x=q[0]-p,y=q[1]-p,w=q[2]-q[0]+2*p,h=q[3]-q[1]+2*p,c=Math.max(2,Math.min(8,Math.ceil(w/14)));for(let i=0;i<=c;i++)o.push([x+w*i/c,y],[x+w*i/c,y+h]);o.push([x,y+h/2],[x+w,y+h/2]);return o};
 /* the largest size at which a label doesn't run into a shape, or into another word at its old size. b.can: when it grows in all directions, only up, only down */
 const clear=(b,V,B)=>{const one=b.one,P=rim(one,0).concat([[(one[0]+one[2])/2,(one[1]+one[3])/2]]),over=/lsHalo/.test(cls(b.l[0].t))&&b.near.some(s=>s.line&&across(s,one)),lines=over?[]:b.near.filter(s=>s.line&&!across(s,one)),g=b.l[0].fs*.45,words=B.filter(c=>c!==b&&hit(b.max,c.one,g,g)&&!hit(one,c.one,g,g*.4)),
   /* a surface it stands on: stay in it. One beside it: keep off. One that it lies partly on already: not much more than that */
   full=b.near.filter(s=>s.full).map(s=>{if(!hit(one,s.q,0,0))return [s,2];const n=P.filter(p=>inside(s,V,p)).length;return [s,n===P.length?1:n?0:2,n/P.length+.08]});
  const ok=f=>{const q=box(b,f,V);if(words.some(c=>hit(q,c.one,g,g*.4))||lines.some(s=>across(s,q)))return false;const R=rim(q,1.2);return full.every(([s,k,n])=>k===1?R.every(p=>inside(s,V,p)):k===0?R.filter(p=>inside(s,V,p)).length<=n*R.length:!hit(q,s.q,1.2,1.2)||!R.some(p=>inside(s,V,p))&&!(s.q[0]>q[0]&&s.q[2]<q[2]&&s.q[1]>q[1]&&s.q[3]<q[3]))};
  b.can={};[0,-1,1].forEach(v=>{let f=b.want;if(v&&(b.l[0].o.pl||b.can[0]>=b.want))f=b.can[0];else{b.v=v;while(f>1.02&&!ok(f))f-=.06}b.can[v]=Math.max(1,f)});b.v=0};
 /* which way: a row of numbers goes one way together, a column in all directions */
 const pick=(B,S)=>{const col=new Set(S.filter(s=>s.d==="c").flatMap(s=>s.l)),best=l=>{let o=[1,0];for(const v of l.some(b=>col.has(b))?[0]:[0,-1,1]){const f=Math.min(...l.map(b=>b.can?b.can[v]:1));if(f>o[0]+(v?.04:0))o=[f,v]}l.forEach(b=>{b.want=Math.min(b.want,o[0]);b.v=o[1]})},row=new Set();
  S.forEach(s=>{if(s.d!=="r")return;best(s.l);s.l.forEach(b=>row.add(b))});B.forEach(b=>{if(!row.has(b))best([b])})};
 /* all grow step by step until something is in the way. fixed: boxes of words that stay as they are */
 const grow=(B,fixed,V)=>{B.forEach(b=>{b.one=b.bx=box(b,1,V)});let go=B.filter(b=>b.want>1.03);
  while(go.length)go=go.filter(b=>{const f=Math.min(b.want,b.f+.05),q=box(b,f,V),o=b.one,g=b.l[0].fs*.45;if(q[0]<1&&q[0]<o[0]||q[1]<1&&q[1]<o[1]||q[2]>V.w-1&&q[2]>o[2]||q[3]>V.h-1&&q[3]>o[3])return false;
   if(B.some(c=>c!==b&&hit(q,c.bx,g,g*.4))||fixed.some(c=>hit(q,c,g,g*.4)))return false;b.f=f;b.bx=q;return f<b.want-.001})};
 /* rows and columns of numbers, and dials */
 const sets=B=>{const m={},add=(k,b)=>(m[k]=m[k]||[]).push(b),ids=new Map(),id=e=>{if(!ids.has(e))ids.set(e,ids.size);return ids.get(e)};
  B.forEach(b=>{if(b.l.length>1)return;const a=b.l[0],k="|"+a.kind+"|"+a.t.parentNode.getAttribute("transform")+"|";if(/^[\u2212+-]?[\d.,]|^-+$/.test(a.t.textContent.trim())){add("r"+k+Math.round(a.y),b);add("c"+k+Math.round(a.x),b)}if(cls(a.t).startsWith("lsGn"))add("d"+a.kind+id(a.t.parentNode),b)});
  return Object.entries(m).map(([k,l])=>({d:k[0],l})).filter(s=>s.l.length>(s.d==="d"?1:2))};
 /* they keep one size */
 const even=(S,w)=>{for(let i=0,ch=true;ch&&i<6;i++){ch=false;S.forEach(({l})=>{const f=Math.min(...l.map(b=>b[w]));l.forEach(b=>{if(b[w]>f+.001){b[w]=f;ch=true}})})}};
 /* labels of one kind don't differ much */
 const kin=B=>{const m={};B.forEach(b=>{const k=b.l[0].kind;(m[k]=m[k]||[]).push(b)});Object.values(m).forEach(l=>{const f=Math.max(1,l.map(b=>b.f).sort((a,b)=>a-b)[l.length>>1]*1.08);l.forEach(b=>{b.f=Math.min(b.f,f)})})};
 return svg=>{const M=svg.getScreenCTM&&svg.getScreenCTM(),R=svg.getBoundingClientRect();if(!M||!R.width)return;const k=Math.hypot(M.a,M.b),T=[...svg.querySelectorAll("text")].filter(t=>!t.closest("defs,symbol,marker,pattern"));let G=svg._gr;
  if(k>.8){if(G){T.forEach(t=>{if(t._go&&t._go.f>1)put(t,1,0)});svg._gr=null}return}
  const w=Math.round(R.width),V={k,x:R.left,y:R.top,w:R.width/k,h:R.height/k,at:(x,y)=>[(x-R.left)/k,(y-R.top)/k]};if(G&&G.w!==w)G=null;
  T.forEach(t=>{if(t._go)return;const p=t.previousElementSibling;t._go={f:1,st:t.style.fontSize,dy:t.hasAttribute("dy"),pl:p&&p.classList.contains("lsTg")?{e:p,x:num(p,"x"),y:num(p,"y"),w:num(p,"width"),h:num(p,"height")}:null}});
  /* those that are where they were get the size they had */
  const N=[],old=[],seen={};T.forEach(t=>{const g=G&&G.m.get(key(t)),c=cls(t),i=seen[c]=(seen[c]||0)+1;t._go.was=G&&G.o[c]&&G.o[c][i-1];if(g&&len(t)<=g.n)old.push([t,g]);else N.push(t)});
  const woke=G&&N.some(t=>{const g=G.m.get(key(t));return g&&!g.n&&t.textContent.trim()&&t.getClientRects().length&&getComputedStyle(t).visibility!=="hidden"}),all=!G||woke||N.length>T.length/2,todo=all?T:N,keep=()=>{const o={};T.forEach(t=>{const c=cls(t);(o[c]=o[c]||[]).push(t._go.f)});svg._gr.o=o};
  if(!all){old.forEach(([t,g])=>{t._go.fs=g.fs;if(t._go.f!==g.f||g.f>1&&t.style.fontSize!==g.fs*g.f+"px")put(t,g.f,g.d)});if(!N.length)return}
  todo.forEach(t=>{if(t._go.f>1)put(t,1,0)});const A=todo.map(t=>word(t,V)).filter(Boolean),B=labels(A);
  if(all){const S=sets(B),near=B.filter(b=>b.want>1.03);B.forEach(b=>{b.one=box(b,1,V)});if(near.length){shapes(svg,near,V);near.forEach(b=>clear(b,V,B));pick(B,S)}even(S,"want");grow(B,[],V);even(S,"f");kin(B);svg._gr=G={w,m:new Map(),o:{}}}
  /* on the move: at most a little larger than a moment ago */
  else{B.forEach(b=>{b.want=Math.min(b.want,...b.l.map(a=>a.o.was?a.o.was+.04:1.2))});grow(B,[...new Set(old.map(([,g])=>g.b).filter(Boolean))],V);if(G.m.size>600)G.m.clear()}
  B.forEach(b=>{if(b.f<=1.03)b.f=1;b.bx=box(b,b.f,V)});A.forEach(a=>{const b=a.b,f=of(b,a,b.f),d=b.f>1&&!a.o.dy?shift(b,a,b.f):0;if(b.f>1)put(a.t,f,d);G.m.set(key(a.t),{f,d,fs:a.fs,n:len(a.t),b:b.bx})});todo.forEach(t=>{const q=key(t);if(!G.m.has(q))G.m.set(q,{f:1,d:0,fs:0,n:0,b:null})});keep()}})();
window.KGROW=KGROW;
