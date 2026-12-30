/* ---- manifold gauge with a printed scale: 240 degree sweep, digital reading in the open bottom of the dial ---- */
const manAng=(v,min,max)=>(-120+(clamp(v,min,max)-min)/(max-min)*240)*Math.PI/180;
function manGauge(cx,cy,col,min,max,step,first=min){const r=44;let t="";
 const mk=(v,l,w)=>{const a=manAng(v,min,max),x=Math.sin(a),y=-Math.cos(a);t+=`<line x1="${(cx+(r-3)*x).toFixed(1)}" y1="${(cy+(r-3)*y).toFixed(1)}" x2="${(cx+(r-3-l)*x).toFixed(1)}" y2="${(cy+(r-3-l)*y).toFixed(1)}" stroke="${v<0?"#c0281c":"#222"}" stroke-width="${w}"/>`};
 const num=(v,s,c="#1d2327")=>{const a=manAng(v,min,max);t+=`<text x="${(cx+(r-17)*Math.sin(a)).toFixed(1)}" y="${(cy-(r-17)*Math.cos(a)+(v<=min||v>=max?0:2.6)).toFixed(1)}" text-anchor="middle" font-family="var(--display)" font-size="8" font-weight="600" fill="${c}">${s}</text>`};
 for(let v=first;v<=max+1e-6;v+=step/4)mk(v,Math.abs((v-first)/step-Math.round((v-first)/step))<1e-6?8:4,Math.abs((v-first)/step-Math.round((v-first)/step))<1e-6?1.3:.7);
 for(let v=first;v<=max+1e-6;v+=step)num(v,String(v));
 if(min<first){mk(min,8,1.3);mk(min/2,4,.7);num(min,"30","#c0281c")}
 return `<g class="hl">${zShade(cx,cy+r+6,r*.8,3)}<circle cx="${cx}" cy="${cy}" r="${r+5}" fill="${col}" stroke="#111"/><circle cx="${cx}" cy="${cy}" r="${r+2}" fill="url(#zSteel)"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#fbfbf8" stroke="#888" stroke-width=".8"/></g>${t}`}
function manNeedle(id,cx,cy,v,min,max){const a=manAng(v,min,max);at(id,"x2",(cx+31*Math.sin(a)).toFixed(1));at(id,"y2",(cy-31*Math.cos(a)).toFixed(1))}
/* ---- gauge manifold: drag it anywhere, the hoses follow ---- */
const MANP=(()=>{try{return JSON.parse(localStorage.getItem("rt-man")||"{}")}catch(e){return {}}})();
const hoseLine=(id,d,c1,c2)=>`<path id="${id}1" data-d0="${d}" d="${d}" fill="none" stroke="${c1}" stroke-width="5" stroke-linecap="round"/><path id="${id}2" data-d0="${d}" d="${d}" fill="none" stroke="${c2}" stroke-width="3" stroke-linecap="round"/>`;
function hoseSvg(p,lo,hi,dLo,dHi){return `<g id="${p}hoses" data-lo="${lo}" data-hi="${hi}">
 ${hoseLine(p+"hY","M540 140 C540 160 548 170 556 176","#9a8a1a","#e8c33a")}
 ${hoseLine(p+"hH",dHi,"#7a1a10","#d23a26")}
 ${hoseLine(p+"hL",dLo,"#1d3f8a","#3d7de0")}
 ${zHex(lo[0],lo[1],4.5)}${zHex(hi[0],hi[1],4.5)}</g>`}
function hoseRoute(s,e){const L=Math.max(40,Math.abs(e[1]-s[1])*.55);return `M${s[0]} ${s[1]} C${s[0]} ${s[1]+L} ${e[0]} ${e[1]-L} ${e[0]} ${e[1]}`}
function placeMan(p,dx,dy){const m=document.getElementById(p+"man"),h=document.getElementById(p+"hoses");if(!m||!h)return;
 MANP[p]=[dx,dy];m.setAttribute("transform",`translate(${dx} ${dy})`);
 const set=(k,d)=>[1,2].forEach(i=>{const e=document.getElementById(p+k+i);if(e)e.setAttribute("d",d===null?e.dataset.d0:d)});
 if(!dx&&!dy){set("hL",null);set("hH",null);set("hY",null);return}
 const lo=h.dataset.lo.split(",").map(Number),hi=h.dataset.hi.split(",").map(Number);
 set("hL",hoseRoute([500+dx,140+dy],lo));set("hH",hoseRoute([580+dx,140+dy],hi));set("hY",`M${540+dx} ${140+dy} c0 20 8 30 16 36`)}
let manMoved=false;
const svgPt=(svg,e)=>{const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;return pt.matrixTransform(svg.getScreenCTM().inverse())};
/* on a phone a finger on the gauges scrolls the page, like everywhere else. Resting on them for a moment picks them up */
FG.drag(".man",{hold:230,press:false,down(m,e){const p=m.id.slice(0,-3),pt=svgPt(m.ownerSVGElement,e),[dx,dy]=MANP[p]||[0,0];manMoved=false;m.style.filter="drop-shadow(0 5px 5px rgba(0,0,0,.45))";return {p,x0:pt.x-dx,y0:pt.y-dy,sx:e.clientX,sy:e.clientY}},
 move(d,e,m){if(!manMoved&&Math.hypot(e.clientX-d.sx,e.clientY-d.sy)<5)return;manMoved=true;const pt=svgPt(m.ownerSVGElement,e);placeMan(d.p,Math.round(Math.max(-440,Math.min(160,pt.x-d.x0))),Math.round(Math.max(0,Math.min(318,pt.y-d.y0))))},
 up(d,e,m){m.style.filter="";setTimeout(()=>{manMoved=false},60);try{localStorage.setItem("rt-man",JSON.stringify(MANP))}catch(_){}}});
document.addEventListener("click",e=>{if(manMoved){manMoved=false;e.stopPropagation();e.preventDefault()}},true);
document.addEventListener("dblclick",e=>{const m=e.target.closest&&e.target.closest(".man");if(m){const p=m.id.slice(0,-3);placeMan(p,0,0);try{localStorage.setItem("rt-man",JSON.stringify(MANP))}catch(_){}}});
