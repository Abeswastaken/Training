/* ============ Dragging something in a drawing, with the mouse or a finger ============
 A finger that moves over a drawing normally scrolls the page, and the browser then takes the drag away after a few millimetres (pointercancel). touch-action in CSS doesn't help: Safari and Chrome leave it out for shapes inside a drawing. So this decides by hand.
 FG.drag(selector, {...}): everything that matches can be dragged, also when it is redrawn on the way.
  dir    "xy" (default): any movement drags. "x": only a finger that sets off sideways drags, up and down scrolls the page. "y": the other way round. Or a function of the element
  near   true: a finger that sets off close to a dot in that drawing may go in any direction
  hold   a finger has to rest on it for so many milliseconds first. Before that it scrolls the page
  press  false: the press itself moves nothing yet, and a tap does nothing
  on(el)            false: not this one, or not now
  down(el, e)       when the drag begins; e has clientX, clientY of the place where the press started. What it returns goes to move and up. false: no drag
  move(c, e, el)    while it goes on, and once at the start: the mouse right at the press, a finger when it is clear that it drags, or when it lets go without having moved (a tap)
  up(c, e, el, tap) at the end. e is null if the browser took the drag away
 gone(): true when this entry is not needed any more */
const FG=(()=>{const L=[];let g=null;
 /* the element, or the one that a redraw put in its place */
 const live=()=>{if(!g.el.isConnected)g.el=document.querySelectorAll(g.k.s)[g.i]||g.el;return g.el};
 const begin=()=>{clearTimeout(g.t);g.on=true;const el=live();g.c=g.k.down?g.k.down(el,{clientX:g.x,clientY:g.y}):null;if(g.c===false)g=null;return !!g};
 const move=e=>{if(g.k.move)g.k.move(g.c,e,live())};
 const close=(el,e)=>{let v=el.ownerSVGElement||el;while(v.ownerSVGElement)v=v.ownerSVGElement;return [...v.querySelectorAll("circle")].some(c=>{const r=c.getBoundingClientRect();return r.width>5&&r.width<60&&Math.hypot(e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2)<28})};
 /* a finger has moved: does it drag (true), does it scroll the page (then it is none of our business), or is it too early to tell? */
 const goes=(a,b)=>{if(!g)return false;if(g.on)return true;const x=Math.abs(a-g.x),y=Math.abs(b-g.y);if(Math.hypot(x,y)<(g.k.hold?8:4))return false;
  if(g.k.hold||g.d==="x"&&y>x||g.d==="y"&&x>y){clearTimeout(g.t);g=null;return false}return begin()};
 const end=(e,ok)=>{if(!g||e.pointerId!==g.id)return;clearTimeout(g.t);const tap=!g.on;if(tap&&!(ok&&g.k.press!==false&&!g.k.hold&&begin())){g=null;return}if(tap)move(e);const q=g,el=live();g=null;if(q.k.up)q.k.up(q.c,ok?e:null,el,tap)};
 /* stops the page from scrolling. It also has to sit on what the finger went down on: a redraw takes that out of the page, and its touch events then no longer reach the document */
 const still=e=>{if(g&&g.f&&e.touches.length===1&&goes(e.touches[0].clientX,e.touches[0].clientY)&&e.cancelable)e.preventDefault()};
 document.addEventListener("touchmove",still,{passive:false});
 document.addEventListener("pointerdown",e=>{if(g){if(e.pointerId!==g.id)end({pointerId:g.id},false);/* a second finger: zoom */if(e.pointerType==="touch"&&!e.isPrimary)return}
  if(e.button||!e.target.closest)return;for(const k of L){const el=e.target.closest(k.s);if(!el||k.on&&k.on(el)===false)continue;
   const d=typeof k.dir==="function"?k.dir(el):k.dir||"xy",f=e.pointerType==="touch";g={k,el,i:[...document.querySelectorAll(k.s)].indexOf(el),id:e.pointerId,f,x:e.clientX,y:e.clientY,d:d!=="xy"&&k.near&&f&&close(el,e)?"xy":d,on:false,t:0};
   if(f){e.target.addEventListener("touchmove",still,{passive:false});if(k.hold){const q=g;g.t=setTimeout(()=>{if(g===q&&!g.on)begin()},k.hold)}}else{e.preventDefault();if(begin()&&k.press!==false)move(e)}return}});
 addEventListener("pointermove",e=>{if(!g||e.pointerId!==g.id)return;if(!g.f&&!(e.buttons&1))return end(e,true);if(goes(e.clientX,e.clientY))move(e)});
 addEventListener("pointerup",e=>end(e,true));addEventListener("pointercancel",e=>end(e,false));
 return {drag(s,o){for(let i=L.length;i--;)if(L[i].gone&&L[i].gone())L.splice(i,1);L.push({s,...o})},busy:()=>!!(g&&g.on)}})();
/* The click that follows a tap goes to whatever lies under the finger by then. When a window has opened there in between, its button isn't what the finger meant.
   near: the buttons around the finger when it went down (the browser may well give a click to one beside it). One that a redraw has replaced counts by its words */
{const Q="button,a,input,select,label,summary",word=b=>(b.textContent||"").trim();let near=null;
 addEventListener("pointerdown",e=>{if(e.pointerType!=="touch"){near=null;return}if(!e.isPrimary)return;const x=e.clientX,y=e.clientY;near=[...document.querySelectorAll(Q)].filter(b=>{const r=b.getBoundingClientRect();return r.width&&x>r.left-30&&x<r.right+30&&y>r.top-30&&y<r.bottom+30}).map(b=>[b,word(b)])},true);
 addEventListener("click",e=>{if(!near||!e.isTrusted||!e.detail||!e.target.closest)return;const b=e.target.closest(Q);if(!b||near.some(([n,w])=>n===b||n.contains(b)||b.contains(n)||!n.isConnected&&w===word(b))||[...b.labels||[]].some(l=>near.some(([n])=>n===l)))return;e.stopImmediatePropagation();e.preventDefault()},true)}
