/* ============ Lesson kit: charts, See it panel, goal tasks and service-call tasks shared by every lesson ============ */
const K={};
K.f0=x=>Math.round(x).toString();K.f1=x=>(+x).toFixed(1);K.f2=x=>(+x).toFixed(2);
K.esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
K.uid=(()=>{let n=0;return p=>(p||"k")+(++n)})();
K.lbl=(x,y,t,o={})=>`<text x="${x}" y="${y}" class="lsL${o.c?" "+o.c:""}${o.halo?" lsHalo":""}" style="text-anchor:${o.a||"middle"}${o.fill?";fill:"+o.fill:""}${o.size?";font-size:"+o.size+"px":""}">${t}</text>`;
K.txt=(x,y,t,o={})=>`<text x="${x}" y="${y}" class="lsG${o.halo?" lsHalo":""}${o.k?" "+o.k:""}" style="text-anchor:${o.a||"middle"}${o.fill?";fill:"+o.fill:""}">${t}</text>`;
K.tag=(x,y,t,o={})=>{const w=o.w||t.length*8.4+16;const ax=o.a==="start"?x:o.a==="end"?x-w:x-w/2;return `<rect class="lsTg" x="${ax}" y="${y-17}" width="${w}" height="24" rx="4" fill="${o.fill&&o.fill[0]==="#"?"#fdfcf8":"var(--paper)"}" opacity=".93" stroke="${o.stroke||"none"}"/>`+K.lbl(ax+w/2,y,t,{c:o.c,fill:o.fill})};
K.arrowDef=(id,col)=>`<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${col}"/></marker></defs>`;
K.arrow=(d,col,w=2.4)=>{const id=K.uid("ar");return K.arrowDef(id,col)+`<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" marker-end="url(#${id})"/>`};
/* Keep drawing text readable in both themes. Theme-colored text (light in dark mode) can land on a shape with a fixed light fill, or the reverse,
   and a fluid color that reads well as a pipe is often too pale as words. For each <text>, find what is behind its centre (topmost filled shape, or the page)
   and, if the contrast is under 4.5 to 1, move the text's own color darker or lighter until it passes. The hue stays, so color still means the same thing.
   Text with a halo brings its own background, so it only needs a halo that contrasts with it. Text with the class lsFix is left alone: its picture has the same colors in both themes. */
K.legible=svg=>{if(!svg||svg._lg)return;svg._lg=requestAnimationFrame(()=>{svg._lg=0;if(window.KGROW)try{KGROW(svg)}catch(_){}try{
 const rgb=c=>{const m=(c||"").match(/[\d.]+/g);if(!m||m.length<3)return null;if(m.length>3&&+m[3]<0.6)return null;return /^color\(srgb/.test(c)?m.slice(0,3).map(v=>v*255):m.slice(0,3).map(Number)};
 const lin=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)},L=a=>.2126*lin(a[0])+.7152*lin(a[1])+.0722*lin(a[2]),lum=c=>{const a=rgb(c);return a&&L(a)};
 const ct=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
 const mv=(a,bl)=>{const to=ct(0,bl)>ct(1,bl)?0:255;for(let k=0;k<=20;k++){const f=k/20,b=a.map(v=>v+(to-v)*f);if(ct(L(b),bl)>=4.6)return `rgb(${b.map(Math.round).join(",")})`}return to?"#fff":"#000"};
 const gl={},grad=id=>{if(id in gl)return gl[id];const g=document.getElementById(id);let v=null;if(g){let h=g,st=[...g.querySelectorAll("stop")];for(let k=0;!st.length&&k<3;k++){const r=(h.getAttribute("href")||h.getAttribute("xlink:href")||"").slice(1);h=r&&document.getElementById(r);if(!h)break;st=[...h.querySelectorAll("stop")]}
   const ls=st.map(x=>{const cs=getComputedStyle(x);return +cs.stopOpacity<0.6?null:lum(cs.stopColor)});if(ls.length&&ls.every(x=>x!=null)){v={av:ls.reduce((a,b)=>a+b,0)/ls.length};
    /* a plain gradient along the shape: its color right behind the word, not its average */const at=k=>{const q=g.getAttribute(k);return q==null?k==="x2"?1:0:/%/.test(q)?parseFloat(q)/100:+q};if(g.tagName==="linearGradient"&&g.getAttribute("gradientUnits")!=="userSpaceOnUse"&&!g.getAttribute("gradientTransform")&&st[0].parentNode===g)Object.assign(v,{ls,of:st.map(x=>x.offset.baseVal),x:at("x1"),y:at("y1"),dx:at("x2")-at("x1"),dy:at("y2")-at("y1")})}}return gl[id]=v},
  gradAt=(g,r,x,y)=>{if(!g)return null;if(!g.ls)return g.av;const n=g.dx*g.dx+g.dy*g.dy;if(!n)return g.av;const t=(((x-r.left)/r.width-g.x)*g.dx+((y-r.top)/r.height-g.y)*g.dy)/n,o=g.of,l=g.ls;if(t<=o[0])return l[0];for(let i=1;i<o.length;i++)if(t<=o[i])return l[i-1]+(l[i]-l[i-1])*(o[i]>o[i-1]?(t-o[i-1])/(o[i]-o[i-1]):1);return l[l.length-1]};
 let page=null;for(let n=svg;n&&page==null;n=n.parentElement){const c=getComputedStyle(n).backgroundColor;if(c&&c!=="transparent")page=lum(c)}
 const all=[...svg.querySelectorAll("*")],geo=[];
 all.forEach((e,i)=>{if(e instanceof SVGGeometryElement&&!e.closest("defs,clipPath,mask,marker,pattern,symbol")){const r=e.getBoundingClientRect();if(r.width>4&&r.height>4)geo.push([i,e,r])}});
 const seeThrough=e=>{for(let n=e;n&&n!==svg;n=n.parentNode){const cs=getComputedStyle(n);if(+cs.opacity<0.6||cs.visibility==="hidden"||cs.display==="none")return true}return false};
 /* a shape that is cut off by a clip path (oil in a round glass) or by the edge of a picture in the picture isn't behind words outside the cut */
 const cutOff=(e,x,y)=>{for(let n=e;n&&n!==svg;n=n.parentNode){
  if(n.tagName==="svg"){const q=new DOMPoint(x,y).matrixTransform(n.parentNode.getScreenCTM().inverse()),[a,b,w,h]=["x","y","width","height"].map(k=>n[k].baseVal.value);if(q.x<a||q.x>a+w||q.y<b||q.y>b+h)return true}
  const u=(getComputedStyle(n).clipPath||"").match(/url\(["']?#([^"')]+)/),c=u&&document.getElementById(u[1]);if(!c)continue;const p=new DOMPoint(x,y).matrixTransform(n.getScreenCTM().inverse());
  if(![...c.children].some(k=>{if(!k.isPointInFill)return true;const m=k.transform.baseVal.consolidate();return k.isPointInFill(m?p.matrixTransform(m.matrix.inverse()):p)}))return true}return false};
 all.forEach((t,i)=>{if(t.tagName!=="text"||t.closest("defs")||t.classList.contains("lsFix"))return;const r=t.getBoundingClientRect();if(!r.width)return;const cx=r.left+r.width/2,cy=r.top+r.height/2;
  if(t.dataset.lg0!==undefined)t.style.fill=t.dataset.lg0;
  if(t.classList.contains("lsHalo")){const h=rgb(getComputedStyle(t).fill);if(h)t.style.stroke=L(h)<.3?"#fdfcf8":"#14181a";return}
  /* words with an outline of their own stand on that */
  const ts=getComputedStyle(t),own=/^stroke/.test(ts.paintOrder)&&parseFloat(ts.strokeWidth)>=3?lum(ts.stroke):null;
  let bl=own??page;for(let k=own==null?geo.length-1:-1;k>=0;k--){const [gi,e,gr]=geo[k];if(gi>i||cx<gr.left||cx>gr.right||cy<gr.top||cy>gr.bottom)continue;
   const cs=getComputedStyle(e);if(cs.fill==="none"||+cs.fillOpacity<0.6)continue;let hit=false;try{hit=e.isPointInFill(new DOMPoint(cx,cy).matrixTransform(e.getScreenCTM().inverse()))}catch(_){}
   if(!hit||seeThrough(e)||cutOff(e,cx,cy))continue;const u=cs.fill.match(/url\(["']?#([^"')]+)/);const l=u?gradAt(grad(u[1]),gr,cx,cy):lum(cs.fill);if(l==null)continue;bl=l;break}
  if(bl==null)return;const tc=rgb(getComputedStyle(t).fill);if(!tc)return;
  if(ct(L(tc),bl)<4.5){if(t.dataset.lg0===undefined)t.dataset.lg0=t.style.fill||"";t.style.fill=mv(tc,bl)}})}catch(_){}})};
window.KLEG=K.legible;
/* redraw an svg without making its moving dashes and fans jump back to the start */
K.paint=window.KPNT=(svg,html)=>{svg.style.setProperty("--ph",`-${(performance.now()/1000).toFixed(2)}s`);svg.innerHTML=html;K.legible(svg)};
K.lcd=(x,y,t,w=92,lab)=>`<rect x="${x-w/2}" y="${y-15}" width="${w}" height="26" rx="4" fill="#15191c" stroke="#3a4247"/><text x="${x}" y="${y+4}" class="lsLcd">${t}</text>`+(lab?K.lbl(x,y+30,lab):"");
K.tcol=T=>T<66?`hsl(212,72%,${Math.round(36+Math.max(0,Math.min(1,(T-36)/28))*30)}%)`:`hsl(${Math.round(30-Math.max(0,Math.min(1,(T-75)/30))*22)},78%,${Math.round(62-Math.max(0,Math.min(1,(T-75)/30))*16)}%)`;
/* line chart. o: {x,y,w,h, X:[min,max], Y:[min,max], xt:[...], yt:[...], xf, yf, xl, yl, title, series:[{f|pts, c, dash, w, lbl, lblAt}], bands:[{y0,y1,c,lbl}], vlines:[{x,lbl}], dots:[{x,y,c,lbl,a}]} */
K.chart=o=>{const x0=o.x??60,y0=o.y??30,w=o.w??600,h=o.h??260;const X=v=>x0+(v-o.X[0])/(o.X[1]-o.X[0])*w,Y=v=>y0+h-(v-o.Y[0])/(o.Y[1]-o.Y[0])*h;
 let s="";(o.bands||[]).forEach(b=>{s+=`<rect x="${x0}" y="${Y(b.y1)}" width="${w}" height="${Y(b.y0)-Y(b.y1)}" fill="${b.c}" opacity=".13"/>`+(b.lbl?K.lbl(x0+8,Y(b.y1)-6,b.lbl,{a:"start",fill:b.c}):"")});
 (o.yt||[]).forEach(v=>{s+=`<path d="M${x0} ${Y(v)} H${x0+w}" stroke="var(--panel-edge)" stroke-width=".7"/>`+K.txt(x0-7,Y(v)+5,(o.yf||(a=>a))(v),{a:"end"})});
 (o.xt||[]).forEach(v=>{s+=`<path d="M${X(v)} ${y0+h} v5" stroke="var(--muted)"/>`+K.txt(X(v),y0+h+21,(o.xf||(a=>a))(v))});
 s+=`<path d="M${x0} ${y0} V${y0+h} H${x0+w}" stroke="var(--muted)" fill="none"/>`;
 (o.vlines||[]).forEach(v=>{s+=`<path d="M${X(v.x)} ${y0} V${y0+h}" stroke="${v.c||"var(--muted)"}" stroke-dasharray="4 4"/>`+(v.lbl?K.txt(X(v.x)+6,y0+14,v.lbl,{a:"start",fill:v.c}):"")});
 (o.series||[]).forEach(sr=>{let pts=sr.pts;if(!pts){pts=[];const n=sr.n||60;for(let i=0;i<=n;i++){const xv=o.X[0]+(o.X[1]-o.X[0])*i/n,yv=sr.f(xv);if(isFinite(yv))pts.push([xv,yv])}}
  const cl=pts.map(([a,b])=>[a,Math.max(o.Y[0],Math.min(o.Y[1],b))]);
  s+=`<path d="${cl.map((p,i)=>(i?"L":"M")+X(p[0]).toFixed(1)+" "+Y(p[1]).toFixed(1)).join("")}" stroke="${sr.c}" stroke-width="${sr.w||3}" fill="none" ${sr.dash?`stroke-dasharray="${sr.dash}"`:""}/>`;
  if(sr.lbl){const at=sr.lblAt??(o.X[1]);const p=cl.reduce((b,q)=>Math.abs(q[0]-at)<Math.abs(b[0]-at)?q:b,cl[0]);s+=K.lbl(X(p[0])+(sr.dx??-6),Y(p[1])+(sr.dy??-10),sr.lbl,{a:sr.a||"end",fill:sr.c})}});
 (o.dots||[]).forEach(d=>{s+=`<circle cx="${X(d.x)}" cy="${Y(d.y)}" r="${d.r||6}" fill="${d.c||"var(--hot)"}" stroke="var(--paper)" stroke-width="2"/>`+(d.lbl?K.lbl(X(d.x)+(d.dx??10),Y(d.y)+(d.dy??-10),d.lbl,{a:d.a||"start",fill:d.c}):"")});
 if(o.xl)s+=K.txt(x0+w/2,y0+h+42,o.xl);if(o.yl)s+=`<text transform="translate(${x0-44} ${y0+h/2}) rotate(-90)" class="lsG">${o.yl}</text>`;if(o.title)s+=K.lbl(x0,y0-12,o.title,{a:"start"});
 return s};
/* buttons and small headings are set in capitals, which would turn µA, mA and kΩ into other units: those keep their own letters */
/* a real minus sign in front of a number */
K.neg=t=>String(t).replace(/^-(?=\d)/,"\u2212");
K.unit=t=>String(t).replace(/µ(?:S\/cm|[A-Z])?|\bm[AV]\b|\bk(?:[WΩ]|Pa)\b|\bPa\b|\bHz\b/g,u=>`<span style="text-transform:none">${u}</span>`).replace(/(\d )in\./g,'$1<span style="text-transform:none">in.</span>');
K.reads=list=>list.map(([a,b,bad])=>`<div><span>${K.unit(a)}</span><b${bad?' class="bad"':''}>${K.neg(b)}</b></div>`).join("");
/* See it panel. cfg: {vb, init, sliders:[[k,label,min,max,step,fmt]], checks:[[k,label,S=>shown?]], model(S), draw(R,S), reads(R,S), note(R,S), log:[[col, (R,S)=>txt]], logHint, play:[k, steps per tick, ms per tick], drag(point,S,key): moves whatever was drawn with K.handle(x,y,key), tap(key,S): a press on a part drawn with data-p="key"}
 A slider with up to 6 positions whose format gives names instead of the number is shown as buttons; up to 12 names, as a list. play adds a Run button that moves that slider by itself. */
/* the readings and the note above the buttons never get lower again, or everything below would go up and down while a system runs */
K.tall=e=>{const w=e.clientWidth;if(e._w!==w){e._w=w;e._h=0;e.style.minHeight="";e.style.boxSizing="border-box"}const h=e.offsetHeight;if(h>e._h){e._h=h;e.style.minHeight=h+"px"}};
K.names=([,,a,b,st,fmt])=>{const n=Math.round((b-a)/st)+1;if(!fmt||n>12||n<2)return null;const t=[];for(let i=0;i<n;i++){const v=+(a+i*st).toFixed(6);t.push([v,String(fmt(v))])}
 return (n<=6?t.some(([v,x])=>parseFloat(x)!==v):t.every(([,x])=>!/^[^A-Za-z]*\d/.test(x)))?t:null};
K.ctlRow=(sl,pre)=>{const p=typeof pre==="string"?pre:"se",[k,l,a,b,st]=sl,t=K.names(sl);if(!t)return `<div class="row"><label for="${p}_${k}">${l}</label><output id="${p}o_${k}"></output><input type="range" id="${p}_${k}" data-se="${k}" min="${a}" max="${b}" step="${st}"></div>`;
 return t.length>6?`<div class="row rowC"><label for="${p}_${k}">${l}</label><select id="${p}_${k}" data-se="${k}">${t.map(([v,x])=>`<option value="${v}">${x}</option>`).join("")}</select></div>`
 :`<div class="row rowC"><span id="${p}l_${k}">${l}</span><div class="segC" role="group" aria-labelledby="${p}l_${k}">${t.map(([v,x])=>`<button type="button" class="btn sm" data-sev="${k}" data-v="${v}">${K.unit(x)}</button>`).join("")}</div></div>`};
/* controls under a Learn drawing. rows use the slider format above; step.init holds the starting values, step.draw(st) reads them */
K.ctl=(...rows)=>({html:rows.map(r=>K.ctlRow(r,"lc")).join(""),rows,input(t,st){if(t.dataset.se)st[t.dataset.se]=+t.value;else if(t.dataset.sev)st[t.dataset.sev]=+t.dataset.v},
 sync(el,st){rows.forEach(([k,,,,,f])=>{const o=el.querySelector("#lco_"+k),i=el.querySelector("#lc_"+k);if(o)o.textContent=K.neg(f?f(st[k]):st[k]);if(i)i.value=st[k]});el.querySelectorAll("[data-sev]").forEach(b=>b.setAttribute("aria-pressed",st[b.dataset.sev]===+b.dataset.v))}});
/* a round grip to drag, with a bigger invisible target for fingers. The svg itself listens, so a redraw while dragging loses nothing. */
K.handle=(x,y,key,o={})=>`<g data-drag="${key}" class="lsGrip"><circle cx="${x}" cy="${y}" r="${o.hit||22}" fill="transparent"/><circle cx="${x}" cy="${y}" r="${o.r||9}" fill="${o.c||"var(--brass)"}" stroke="var(--paper)" stroke-width="2.4"/></g>`;
K.dragger=(svg,fn,down)=>{const at=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())};
 FG.drag("[data-drag]",{press:false,gone:()=>!svg.isConnected,on:h=>svg.contains(h),down(h){const k=h.dataset.drag;if(down)down(k);return k},move(k,e){fn(at(e),k)}})};
K.SEE=null;K.LOG=[];K.R=null;
K.see=cfg=>({cfg,mount(el){const S={...cfg.init,...K.START};K.START=null;K.SEE=S;K.seeSet=o=>{Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,cfg.init,o);upd()};
 el.innerHTML=`<div class="lsSee"><div class="lsView"><div class="drawing"><div class="scroller${cfg.tap?" lsTap":""}"><svg id="seeSvg" viewBox="${cfg.vb||"0 0 720 380"}" role="img" aria-label="Interactive drawing"></svg></div></div><div class="reads lsReads lsStrip" id="seeReads"></div></div>
 <div class="lsSide"><p class="note" id="seeNote"></p>
 <div class="group"><h3>Change it</h3>${(cfg.sliders||[]).map(K.ctlRow).join("")}
 ${(cfg.checks||[]).map(([k,l])=>`<label class="lsChk"><input type="checkbox" data-sec="${k}"> ${l}</label>`).join("")}
 <div class="btns">${cfg.play?`<button class="btn" id="seePlay">▶ Run</button>`:""}${cfg.log?`<button class="btn blue" id="seeLog">Log reading</button>`:""}<button class="btn" id="seeReset">Reset</button></div></div>
 ${cfg.log?`<div class="group"><h3>Your log</h3><div id="seeLogT"><p class="note">${cfg.logHint||"Press Log reading to write down what the gauges say, like a daily log sheet."}</p></div></div>`:""}</div></div>`;
 const q=id=>document.getElementById(id);
 const upd=()=>{const R=cfg.model(S);K.R=R;K.paint(q("seeSvg"),cfg.draw(R,S));
  (cfg.sliders||[]).forEach(([k,,,,,fmt])=>{const o=q("seo_"+k),i=q("se_"+k);if(o)o.textContent=K.neg(fmt?fmt(S[k]):S[k]);if(i)i.value=S[k]});
  el.querySelectorAll("[data-sev]").forEach(b=>b.setAttribute("aria-pressed",S[b.dataset.sev]===+b.dataset.v));
  (cfg.checks||[]).forEach(([k,,show])=>{const c=el.querySelector(`[data-sec="${k}"]`);c.checked=!!S[k];if(show)c.closest("label").hidden=!show(S)});
  q("seeReads").innerHTML=K.reads(cfg.reads(R,S));q("seeNote").innerHTML=cfg.note?cfg.note(R,S):"";K.tall(q("seeReads"));K.tall(q("seeNote"))};
 const renderLog=()=>{const t=q("seeLogT");if(!t||!K.LOG.length)return;t.innerHTML=`<table class="lsTbl"><tr><th>#</th>${cfg.log.map(c=>`<th>${c[0]}</th>`).join("")}</tr>${K.LOG.slice(-8).map((r,i)=>`<tr><td>${K.LOG.length-Math.min(8,K.LOG.length)+i+1}</td>${r.cells.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</table>`};
 let tick=0;const stop=()=>{clearInterval(tick);tick=0;const b=q("seePlay");if(b)b.textContent="▶ Run"};
 const play=()=>{const [k,n,ms]=cfg.play,sl=cfg.sliders.find(s=>s[0]===k);if(tick)return stop();if(S[k]>=sl[3])S[k]=sl[2];q("seePlay").textContent="⏸ Pause";
  tick=setInterval(()=>{if(el.offsetParent===null)return stop();S[k]=Math.min(sl[3],+(S[k]+sl[4]*n).toFixed(6));upd();if(S[k]>=sl[3])stop()},ms)};
 if(cfg.drag)K.dragger(q("seeSvg"),(p,k)=>{cfg.drag(p,S,k);upd()});
 if(cfg.tap)q("seeSvg").addEventListener("click",e=>{const p=e.target.closest("[data-p]");if(p){cfg.tap(p.dataset.p,S);upd()}});
 el.addEventListener("input",e=>{const k=e.target.dataset.se;if(k){if(cfg.play&&k===cfg.play[0])stop();S[k]=+e.target.value;upd()}});
 el.addEventListener("change",e=>{const k=e.target.dataset.sec;if(k){S[k]=e.target.checked;upd()}});
 el.addEventListener("click",e=>{if(e.target.id==="seePlay")play();const v=e.target.closest("[data-sev]");if(v){S[v.dataset.sev]=+v.dataset.v;upd()}
  if(e.target.id==="seeLog"){const R=cfg.model(S);K.LOG.push({S:{...S},R,cells:cfg.log.map(c=>c[1](R,S))});renderLog()}
  if(e.target.id==="seeReset"){Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,cfg.init);upd()}});
 upd();renderLog()}});
/* K.press(event), where a section sets it, says which part of a running drawing a press means. */
/* See it as a job you work on while time passes. run: {vb, init(start)=>S, step(S,dt): dt in the lesson's own time unit, draw(S), reads(S), note(S), groups(S)=>[[heading, [[key,label,{on,off,blue,say: text shown right under the button}], ...]], ...], act(key,S), tap(key,S), sliders:[slider rows, bound to S[key]], set(key,S): after a slider moved, speeds:[[label, time units per real second], ...], every: least ms between two drawings}
 S.spd = index into speeds. The state is kept in K.SEE, so goals can check it. Presses are caught on the drawing itself and a button stays the same element while its words change, so nothing is lost while it redraws. */
/* Puts new HTML in an element but keeps every button and heading that is still there, so a press that has started isn't lost and the keyboard stays on the button. Buttons are matched by their key, groups by their heading. */
K.morph=(el,html)=>{const t=document.createElement("div");t.innerHTML=html;const key=n=>n.nodeType!==1?"":n.dataset.run||n.dataset.act||(n.classList.contains("group")&&n.querySelector("h3")?n.querySelector("h3").textContent:"");
 const go=(a,b)=>{const left=[...a.childNodes],next=[...b.childNodes],keep=next.map(n=>{const j=left.findIndex(o=>o.nodeName===n.nodeName&&key(o)===key(n));return j<0?null:left.splice(j,1)[0]});left.forEach(o=>o.remove());
  next.forEach((n,i)=>{const o=keep[i],at=a.childNodes[i]||null;if(!o){a.insertBefore(n,at);return}if(at!==o)a.insertBefore(o,at);if(n.nodeType!==1){if(o.data!==n.data)o.data=n.data;return}
   [...o.attributes].forEach(x=>{if(!n.hasAttribute(x.name))o.removeAttribute(x.name)});[...n.attributes].forEach(x=>{if(o.getAttribute(x.name)!==x.value)o.setAttribute(x.name,x.value)});go(o,n)})};
 go(el,t)};
/* a task that nobody sees runs on, but isn't drawn: up to five of them stand in one tab */
const runIO=window.IntersectionObserver&&new IntersectionObserver(l=>l.forEach(e=>{e.target._off=!e.isIntersecting}),{rootMargin:"200px"});
K.run=run=>({run,mount(el){let S;if(runIO)runIO.observe(el);const N=run.pre||"",q=id=>document.getElementById(N+id),fresh=o=>{S=run.init(o||{});if(S.spd==null)S.spd=run.speeds.length>1?1:0;if(N)return;K.SEE=S;K.R=S;K.LOG=[]};if(N)fresh();else{fresh(K.START);K.START=null;window.__see=()=>S}
 el.innerHTML=`<div class="lsSee"><div class="lsView"><div class="drawing"><div class="scroller${run.tap?" lsTap":""}"><svg id="${N}seeSvg" role="img" aria-label="Interactive drawing"></svg></div></div><div class="reads lsReads lsStrip" id="${N}seeReads"></div></div>
 <div class="lsSide"><p class="note runN" id="${N}seeNote" aria-live="polite"></p>${run.first==="groups"?`<div class="runG" id="${N}runG"></div>`:""}${run.sliders?`<div class="group runS"><h3>${run.sliderT||"Change it"}</h3>${run.sliders.map(r=>K.ctlRow(r,N+"rn")).join("")}</div>`:""}${run.first==="groups"?"":`<div class="runG" id="${N}runG"></div>`}<div class="group">${run.speeds.length>1?`<h3>Time</h3><div class="segC runT" role="group" aria-label="How fast time passes">${run.speeds.map(([t],i)=>`<button type="button" class="btn sm" data-spd="${i}">${t}</button>`).join("")}</div>`:""}<div class="btns"><button type="button" class="btn" id="${N}seeReset">Start over</button></div></div></div></div>`;
 let last="",lastR="",lastN="",lastK=null,seen=0,grown=0;const sv=q("seeSvg"),vb=()=>(typeof run.vb==="function"?run.vb(S):run.vb)||"0 0 720 420";
 /* with run.key the drawing is built once per key and then only patched, so nothing under a finger is replaced */
 const paint=()=>{const v=vb(),k=run.key?String(run.key(S)):null;if(sv.getAttribute("viewBox")!==v)sv.setAttribute("viewBox",v);if(k===null||k!==lastK)K.paint(sv,run.draw(S));lastK=k;if(k!==null){run.patch(S,sv);/* words that got longer, a few times a second, and new ones at once */const t=performance.now();if(window.KGROW&&(t-grown>400||[...sv.getElementsByTagName("text")].some(e=>!e._go)))try{grown=t;KGROW(sv)}catch(_){}}};
 const upd=()=>{seen=performance.now();paint();(run.sliders||[]).forEach(([k,,,,,f])=>{const o=q("rno_"+k),i=q("rn_"+k);if(o){const t=K.neg(f?f(S[k]):S[k]);if(o.textContent!==t)o.textContent=t}if(i&&+i.value!==S[k])i.value=S[k]});if(run.sliders)el.querySelectorAll(".runS [data-sev]").forEach(b=>b.setAttribute("aria-pressed",S[b.dataset.sev]===+b.dataset.v));/* on a phone the buttons are below: they stay where they are on the screen when something above them gets taller */const G=innerWidth<1000&&q("runG"),gy=G?G.getBoundingClientRect().top:0;const r=K.reads(run.reads(S)),n=run.note(S),g=run.groups(S).map(([h,b])=>`<div class="group"><h3>${h}</h3><div class="btns">${b.map(([k,t,o={}])=>`<button type="button" class="btn${o.blue?" blue":""}" data-run="${k}"${o.on!=null?` aria-pressed="${!!o.on}"`:""}${o.off?" disabled":""}>${K.unit(t)}</button>${o.say?`<p class="btnS">${o.say}</p>`:""}`).join("")}</div></div>`).join("");
  if(r!==lastR){q("seeReads").innerHTML=lastR=r;K.tall(q("seeReads"))}if(n!==lastN){q("seeNote").innerHTML=lastN=n;K.tall(q("seeNote"))}if(G){const d=G.getBoundingClientRect().top-gy;if(Math.abs(d)>1&&gy<innerHeight&&gy>-G.offsetHeight&&scrollY>0)scrollBy({top:d,behavior:"instant"})}if(g!==last)K.morph(q("runG"),last=g);el.querySelectorAll("[data-spd]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.spd===S.spd));if(run.after)run.after(S)};
 run.api={get S(){return S},set:o=>{fresh(o);lastK=null;upd()},upd};if(!N)K.seeSet=run.api.set;
 const slid=(k,v)=>{S[k]=+v;if(run.set)run.set(k,S);upd()};el.addEventListener("input",e=>{if(e.target.dataset.se)slid(e.target.dataset.se,e.target.value)});
 el.addEventListener("click",e=>{const b=e.target.closest("[data-run]"),t=e.target.closest("[data-spd]"),v=e.target.closest(".runS [data-sev]");if(v)return slid(v.dataset.sev,v.dataset.v);if(b)run.act(b.dataset.run,S);else if(t)S.spd=+t.dataset.spd;else if(e.target.id===N+"seeReset"){fresh(S.start);/* a new machine, a new drawing */lastK=null}else return;upd()});
 if(run.tap){let d=null;sv.addEventListener("keydown",e=>{const p=e.target.closest("[data-p]");if(p&&(e.key==="Enter"||e.key===" ")){e.preventDefault();run.tap(p.dataset.p,S);upd()}});sv.addEventListener("pointerdown",e=>{const p=K.press?K.press(e):e.target.closest("[data-p]");d=p?[p.dataset.p,e.clientX,e.clientY]:null});window.addEventListener("pointerup",e=>{if(d&&Math.hypot(e.clientX-d[1],e.clientY-d[2])<12){run.tap(d[0],S);upd()}d=null});window.addEventListener("pointercancel",()=>{d=null})}
 let t0=performance.now();setInterval(()=>{const t=performance.now(),dt=Math.min(.5,(t-t0)/1000);t0=t;const v=run.speeds[S.spd][1];if(!v||el.offsetParent===null)return;run.step(S,v*dt);if(!el._off&&t-seen>=(run.every||0))upd()},120);
 if(run.frame)K.frames(el,dt=>run.frame(S,run.speeds[S.spd][1]?dt:0,sv));
 upd()}});
/* calls fn(seconds since the last call) before every repaint while el is on the page and showing */
K.frames=(el,fn)=>{let a=performance.now();const go=t=>{if(!el.isConnected)return;requestAnimationFrame(go);const dt=Math.min(.1,Math.max(0,(t-a)/1000));a=t;if(!el._off&&el.offsetParent!==null)fn(dt)};requestAnimationFrame(go)};
/* K.run extras: one speed only leaves the time buttons out, for things that don't change with time. pre (a prefix for the panel's ids, for a second panel on one page), after(S) (called after every redraw), api {S, set(start), upd()}.
 vb may be a function of S. key(S) + patch(S,svg): draw(S) runs only when the key changes, patch(S,svg) every time. frame(S,dt,svg) runs before every repaint (dt 0 while paused), for turning fans and moving dashes. */
/* a task done in See it. check(S,R,LOG) returns true, or a string saying what is still wrong.
 sol:[{...}, ...]: settings that meet it (each one logged when there are several), for goals the site's own test can't find by searching.
 way(S), for a goal in a K.run panel: the next button, [slider, value] or "tap:part" on the way to the goal, or null to wait. Only the site's own test uses it.
 "Do it in See it" carries the goal along: a bar over the drawing holds the goal, its Check button and the result.
 start:{...}: how "Do it in See it" sets the controls, for a goal the normal starting state would already meet. */
K.goalRun=(o,p)=>{if(!K.SEE){p.className="kgr lsRes no";p.textContent="Open See it first and set it up there.";return false}
 const R=o.model?o.model(K.SEE):K.R,r=o.check(K.SEE,R,K.LOG),ok=r===true;p.className="kgr lsRes "+(ok?"ok":"no");p.innerHTML=ok?(typeof o.ok==="function"?o.ok(K.SEE,R):o.ok):(r||o.no||"Not yet.");return ok};
K.goalBar=(o,done)=>{const b=document.getElementById("lsGoal");if(!b)return;b.hidden=false;b.innerHTML=`<div class="lsGoalT"><b>Goal: ${o.t}</b><p>${o.intro}</p></div><div class="btns"><button class="btn blue kgc">Check</button><button class="btn" data-ltab="try">Back to Try it</button></div><p class="kgr" aria-live="polite"></p>`;
 b.querySelector(".kgc").addEventListener("click",()=>done(K.goalRun(o,b.querySelector(".kgr"))))};
K.goal=o=>({t:o.t,intro:o.intro,goal:o,mount(el,done){el.innerHTML=`<div class="btns"><button class="btn blue kgs" data-ltab="see">Do it in See it</button><button class="btn kgo">Check</button></div><p class="kgr" aria-live="polite"></p>`;
 const p=el.querySelector(".kgr");let begun=!o.start;el.querySelector(".kgs").addEventListener("click",()=>{if(o.start){begun=true;if(K.SEE)K.seeSet(o.start);else K.START=o.start}K.goalBar(o,ok=>{done(ok);if(ok){const q=document.querySelector("#lsGoal .kgr");p.className=q.className;p.innerHTML=q.innerHTML}})});
 el.querySelector(".kgo").addEventListener("click",()=>{if(!begun){p.className="kgr lsRes no";p.textContent="Press Do it in See it first. It sets up the starting point.";return}done(K.goalRun(o,p))})}});
/* practice with new numbers every time. o: {t, intro, need (right in a row, default 3), make()=>({q, unit, ans, tol, neg | opts:[..], ans:index, reads:[[l,v]], draw, vb, why})} */
K.drill=o=>({t:o.t,intro:o.intro,mount(el,done){const need=o.need||3;let run=0,won=false,Q=null,shut=false;this.now=()=>Q;
 el.innerHTML=`<div class="lsDrill"><div class="drawing" hidden><div class="scroller"><svg role="img" aria-label="Drawing for this question"></svg></div></div><div class="drB"><div class="reads lsReads drR" hidden></div><div class="drQ"></div><form class="drA"></form><p class="drRes" aria-live="polite"></p><p class="note drN"></p></div></div>`;
 const q=c=>el.querySelector(c);const tally=()=>{q(".drN").textContent=won?`Done. Keep going if you want more practice (${run} right in a row).`:`${run} of ${need} right in a row`};
 const next=()=>{Q=o.make();shut=false;const d=q(".drawing");d.hidden=!Q.draw;if(Q.draw){const v=q("svg");v.setAttribute("viewBox",Q.vb||"0 0 720 380");v.innerHTML=Q.draw;K.legible(v)}
  q(".drR").hidden=!Q.reads;if(Q.reads)q(".drR").innerHTML=K.reads(Q.reads);q(".drQ").innerHTML=Q.q;q(".drRes").className="drRes";q(".drRes").textContent="";
  q(".drA").innerHTML=Q.opts?Q.opts.map((t,i)=>`<button type="button" class="btn drO" data-i="${i}">${t}</button>`).join(""):`<label class="phIn drIn"><input type="text" ${Q.neg?"":'inputmode="decimal"'} autocomplete="off" aria-label="Your answer"><em>${Q.unit||""}</em></label><button class="btn blue drC">Check</button>`;tally()};
 const judge=(ok,said)=>{if(shut)return;shut=true;run=ok?run+1:0;const r=q(".drRes");r.className="drRes lsRes "+(ok?"ok":"no");r.innerHTML=(ok?"Right. ":said)+Q.why;
  const c=q(".drC");if(c)c.remove();el.querySelectorAll(".drO").forEach(b=>{b.disabled=true;if(+b.dataset.i===Q.ans)b.classList.add("on")});const n=document.createElement("button");n.type="button";n.className="btn blue drX";n.textContent="Next one";q(".drA").append(n);
  if(run>=need&&!won){won=true;done(true)}tally();n.focus({preventScroll:true})};
 q(".drA").addEventListener("submit",e=>{e.preventDefault();if(shut)return;const v=parseFloat(q("input").value.replace(/[^\d.\-]/g,""));if(!isFinite(v)){q(".drRes").className="drRes";q(".drRes").textContent="Type a number first.";return}judge(Math.abs(v-Q.ans)<=Q.tol+1e-9,"Not quite. ")});
 q(".drA").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.classList.contains("drX")){next();const i=q(".drIn input");if(i&&matchMedia("(pointer:fine)").matches)i.focus({preventScroll:true})}else if(b.classList.contains("drO"))judge(+b.dataset.i===Q.ans,"No. ")});
 next()}});
K.rnd=(a,b,st=1)=>+(a+Math.round(Math.random()*(b-a)/st)*st).toFixed(4);K.pick=a=>a[Math.floor(Math.random()*a.length)];
/* put the steps in order by tapping them. o: {t, intro, items:[text in the right order, ...], why (shown at the end)} */
K.order=o=>({t:o.t,intro:o.intro,items:o.items,mount(el,done){let i,miss;const go=()=>{i=0;miss=0;const mix=o.items.map((x,k)=>k);do{mix.sort(()=>Math.random()-.5)}while(mix.length>2&&mix[0]===0);
  el.innerHTML=`<div class="lsOrd"><div><p class="lsStepNo">In order</p><ol class="ordL"></ol></div><div><p class="lsStepNo ordN">Tap what happens first</p><div class="ordP">${mix.map(k=>`<button type="button" class="btn ordB" data-k="${k}">${o.items[k]}</button>`).join("")}</div><p class="ordR" aria-live="polite"></p></div></div>`};
 el.addEventListener("click",e=>{if(e.target.closest(".ordAgain"))return go();const b=e.target.closest(".ordB");if(!b)return;const k=+b.dataset.k,r=el.querySelector(".ordR");
  if(o.items[k]!==o.items[i]){miss++;r.className="ordR lsRes no";r.textContent="Not yet. Something has to happen before that.";return}
  el.querySelector(".ordL").insertAdjacentHTML("beforeend",`<li>${o.items[k]}</li>`);b.remove();i++;r.className="ordR";r.textContent="";el.querySelector(".ordN").textContent=i<o.items.length?"What happens next?":"Done";
  if(i===o.items.length){r.className="ordR lsRes ok";r.innerHTML=(miss?`${miss} wrong tap${miss>1?"s":""}. `:"No wrong taps. ")+(o.why||"")+` <button type="button" class="btn sm ordAgain">Go again</button>`;done(true)}});go()}});
/* tap the right spot on a drawing. o: {t, intro, vb, draw(), spots:[[key, name, x, y, w, h], ...] (later ones lie on top), asks:[[question, key, why], ...]} */
K.tap=o=>({t:o.t,intro:o.intro,asks:o.asks,mount(el,done){let i=0,first=0,clean=true;
 el.innerHTML=`<div class="lsCase"><div class="drawing"><div class="scroller lsAsk"><svg viewBox="${o.vb||"0 0 720 380"}" role="group" aria-label="Drawing with spots to tap">${o.draw()}${o.spots.map((s,n)=>`<rect class="tapS" data-t="${s[0]}" x="${s[2]}" y="${s[3]}" width="${s[4]}" height="${s[5]}" rx="8" tabindex="0" role="button" aria-label="Spot ${n+1}"/>`).join("")}</svg></div></div><div class="tapB"><p class="lsStepNo tapN"></p><p class="tapQ"></p><p class="tapR" aria-live="polite"></p></div></div>`;
 const q=c=>el.querySelector(c),nm=k=>o.spots.find(s=>s[0]===k)[1];K.legible(q("svg"));
 const ask=()=>{const n=o.asks.length;q(".tapN").textContent=i<n?`${i+1} of ${n}`:"Done";q(".tapQ").innerHTML=i<n?o.asks[i][0]:`${first} of ${n} on the first tap. <button class="btn tapAgain">Go again</button>`};
 const hit=k=>{if(i>=o.asks.length)return;const [,want,why]=o.asks[i],ok=k===want,r=q(".tapR");el.querySelectorAll(".tapS").forEach(s=>{s.classList.toggle("ok",ok&&s.dataset.t===want);s.classList.toggle("no",!ok&&s.dataset.t===k)});
  r.className="tapR lsRes "+(ok?"ok":"no");r.innerHTML=ok?`Right: ${why}`:`That's the ${nm(k)}. Try again.`;if(!ok){clean=false;return}if(clean)first++;clean=true;i++;ask();if(i===o.asks.length)done(true)};
 el.addEventListener("click",e=>{const s=e.target.closest(".tapS");if(s)hit(s.dataset.t);if(e.target.closest(".tapAgain")){i=0;first=0;clean=true;q(".tapR").className="tapR";q(".tapR").textContent="";el.querySelectorAll(".tapS").forEach(s=>s.classList.remove("ok","no"));ask()}});
 el.addEventListener("keydown",e=>{const s=e.target.closest(".tapS");if(s&&(e.key==="Enter"||e.key===" ")){e.preventDefault();hit(s.dataset.t)}});ask()}});
/* a service call: a fixed machine state to diagnose. o: {t,intro,state, model, draw, reads, slider:[k,label,min,max,step,fmt], hist:{vals,lbls,title,max,unit}, actions:[[label,(R,S)=>html]], causes:[[k,label]], ans, why, hint, prove:[action numbers]}
 prove: naming the right cause only counts once one of these checks has been made. why and hint can be functions of (R,S).
 S.did[n] is set once action n has been pressed, so draw and reads can show a reading only after it has been taken. */
K.caseTask=o=>({t:o.t,intro:o.intro,ans:o.ans,prove:o.prove,mount(el,done){const S={...o.state};const id=K.uid("c");
 el.innerHTML=`<div class="lsCase"><div class="drawing"><div class="scroller"><svg class="caseSvg" viewBox="${o.vb||"0 0 720 380"}" role="img" aria-label="The machine on this service call"></svg></div></div>
  <div><div class="reads lsReads caseReads"></div>${o.slider?`<div class="row"><label for="${id}s">${o.slider[1]}</label><output class="caseLo"></output><input type="range" id="${id}s" class="caseLoad" min="${o.slider[2]}" max="${o.slider[3]}" step="${o.slider[4]}"></div>`:""}
  ${o.hist?`<div class="caseHist"></div>`:""}${o.actions?`<div class="btns">${o.actions.map((a,i)=>`<button class="btn caseAct" data-a="${i}">${a[0]}</button>`).join("")}</div><div class="caseActR"></div>`:""}
  <label class="lsPick">What's causing it? <select class="casePick"><option value="">Choose...</option>${o.causes.map(([k,n])=>`<option value="${k}">${n}</option>`).join("")}</select></label>
  <div class="btns"><button class="btn blue caseCheck">Check</button></div><p class="caseRes"></p></div></div>`;
 const q=c=>el.querySelector(c);const done1={};S.did=done1;
 const upd=()=>{const R=o.model(S);q(".caseSvg").innerHTML=o.draw(R,S);K.legible(q(".caseSvg"));q(".caseReads").innerHTML=K.reads(o.reads(R,S).filter(Boolean));
  if(o.slider){q(".caseLo").textContent=o.slider[5]?o.slider[5](S[o.slider[0]]):S[o.slider[0]];q(".caseLoad").value=S[o.slider[0]]}
  if(o.actions)q(".caseActR").innerHTML=Object.keys(done1).map(i=>`<p class="caseA"><b>${o.actions[i][0]}:</b> ${o.actions[i][1](R,S)}</p>`).join("")};
 if(o.hist)q(".caseHist").innerHTML=K.hist(o.hist);
 if(o.slider)q(".caseLoad").addEventListener("input",e=>{S[o.slider[0]]=+e.target.value;upd()});
 el.querySelectorAll(".caseAct").forEach(b=>b.addEventListener("click",()=>{done1[b.dataset.a]=1;b.setAttribute("aria-pressed","true");upd()}));
 q(".caseCheck").addEventListener("click",()=>{const v=q(".casePick").value;const r=q(".caseRes");if(!v){r.className="caseRes";r.textContent="Pick a cause first.";return}const ok=v===o.ans,say=x=>typeof x==="function"?x(o.model(S),S):x;
  if(ok&&o.prove&&!o.prove.some(i=>done1[i])){r.className="caseRes lsRes mid";r.innerHTML="You may be right, but nothing you've checked proves it yet. Make the check that would settle it, then press Check again.";return}
  r.className="caseRes lsRes "+(ok?"ok":"no");r.innerHTML=ok?"Right. "+say(o.why):"Not this one. "+say(o.hint);done(ok)});
 upd()}});
K.hist=h=>{const W=460,H=140,mx=h.max||Math.ceil(Math.max(...h.vals)*1.25),X=i=>44+i*(W-64)/(h.vals.length-1),Y=a=>H-24-a/mx*(H-56);const st=mx/4;
 let s=`<svg viewBox="0 0 ${W} ${H}" class="lsHist" role="img" aria-label="Log history">${K.lbl(8,14,h.title,{a:"start"})}`;
 for(let i=0;i<=4;i++){const a=i*st;s+=`<path d="M44 ${Y(a)} H${W-20}" stroke="var(--panel-edge)" stroke-width=".6"/><text x="38" y="${Y(a)+4}" class="lsG" style="text-anchor:end">${+a.toFixed(1)}${h.unit||""}</text>`}
 s+=`<polyline points="${h.vals.map((a,i)=>`${X(i)},${Y(a)}`).join(" ")}" fill="none" stroke="var(--hot)" stroke-width="2.4"/>`+h.vals.map((a,i)=>`<circle cx="${X(i)}" cy="${Y(a)}" r="3.5" fill="var(--hot)"/><text x="${X(i)}" y="${H-6}" class="lsG">${h.lbls[i]}</text>`).join("");return s+"</svg>"};
/* On the job HTML from parts */
K.job=o=>`<div class="lsJob">${o.read?`<div class="group"><h3>What to read</h3><ul>${o.read.map(x=>`<li>${x}</li>`).join("")}</ul></div>`:""}
${o.table?`<div class="group"><h3>${K.unit(o.tableT||"Normal and action points")}</h3><table class="lsTbl"><tr>${o.table[0].map(c=>`<th>${K.unit(c)}</th>`).join("")}</tr>${o.table.slice(1).map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`:""}
${o.steps?`<div class="group"><h3>${o.stepsT||"How to check it"}</h3><ol>${o.steps.map(x=>`<li>${x}</li>`).join("")}</ol></div>`:""}
${o.log?`<div class="group"><h3>Log it</h3><p>${o.log}</p></div>`:""}
${o.safety?`<div class="group"><h3>Safety</h3><ul>${o.safety.map(x=>`<li>${x}</li>`).join("")}</ul></div>`:""}
${o.mistakes?`<div class="group"><h3>Common mistakes</h3><ul>${o.mistakes.map(x=>`<li>${x}</li>`).join("")}</ul></div>`:""}</div>`;
/* card grid for a Learn step: cards:[{t, inner(svg at 0..330 x 0..160), note}] in 2 columns */
K.cards=(cards,o={})=>{const cw=o.w||330,ch=o.h||160;return cards.map((c,i)=>`<g transform="translate(${20+(i%2)*(cw+20)} ${10+Math.floor(i/2)*(ch+20)})"><rect width="${cw}" height="${ch}" rx="10" fill="var(--paper)" stroke="var(--panel-edge)"/>${K.lbl(14,24,c.t,{a:"start",fill:c.c})}${c.inner}${c.note?K.txt(14,ch-10,c.note,{a:"start"}):""}</g>`).join("")};
