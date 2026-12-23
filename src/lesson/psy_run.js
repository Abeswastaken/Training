/* ============ Psychrometric lessons: two small pictures and the chart in one drawing ============
 PS.page({A,B,back,over}): A(m,box) and B(m,box) return the pictures (psy_art.js), over(m) what the chart shows (PC.over), back the chart's paper (PC.back). On a wide screen the pictures stand left of the chart, on a phone above it.
 A or B can also be {draw(p,box,m), set(p,m), frame(p,m,dt)}: drawn once, then patched, for pictures with moving parts. PS.step makes a Learn step from such a page. */
const PS={box:q=>q?{A:[0,0,222,116],B:[228,0,224,116],M:PC.map({y:122})}:{A:[0,0,196,190],B:[0,196,196,134],M:PC.map({x:204,h:330})}};
HL.M.air={init:()=>({}),look:()=>({}),spin:()=>({})};HL.DEF.air={};
PS.page=o=>{const live=["A","B"].filter(k=>typeof o[k]!=="function");
 return {vb:q=>q?"0 0 452 444":"0 0 656 330",draw:(p,m,L,q)=>{const b=PS.box(q);return ["A","B"].map(k=>live.includes(k)?o[k].draw(p,b[k],m):`<g id="${p}${k}"></g>`).join("")+PC.back(b.M,{...(typeof o.back==="function"?o.back(m):o.back||{}),id:p+"pc"})},
  set:(p,m,q)=>{const b=PS.box(q);["A","B"].forEach(k=>live.includes(k)?o[k].set(p,m):HL.fill(p+k,o[k](m,b[k])));HL.fill(p+"pc",PC.over(b.M,o.over(m)))},
  frame:(p,m,q,x,dt)=>live.forEach(k=>o[k].frame&&o[k].frame(p,m,dt))}};
/* at(st): the state this step shows, from its sliders as numbers. after(st,m) fills in words */
PS.step=(scene,o)=>HL.on({...o,scene,m:st=>({kind:"air",S:{},V:{},F:{},...o.at(Object.fromEntries(Object.entries(st).map(([k,v])=>[k,+v])))})});
/* the coil picture. m.co = {q, gal, wet, ice, x, cold} */
PS.coil=(()=>{let L=null;const l=()=>L||(L=PV.CL());return {draw:(p,b)=>PV.coil(p,b,l()),set:(p,m)=>PV.coilSet(p,m.co),frame:(p,m,dt)=>PV.coilGo(p,m,dt,m.co.q,m.co.gal,m.co.cold!==false,l())}})();
/* ---------- a 3-ton coil: what it does to q CFM of air a (PA.st) ----------
 The coil and compressor of the airflow trainer (AFM.house.coil). target: Proctor Engineering's table of temperature splits, a straight line in dry bulb for each wet bulb */
PS.WB=[23.6,23.5,23.3,23.1,22.9,22.6,22.2,21.9,21.4,21,20.4,19.9,19.3,18.6,17.9,17.2,16.4,15.5,14.7,13.7,12.7,11.7,10.7,9.5,8.4,7.2,5.9];
PS.target=(T,b)=>{const x=Math.max(50,Math.min(75.999,b))-50,i=Math.floor(x);return PS.WB[i]+(PS.WB[i+1]-PS.WB[i])*(x-i)+.543*(T-75)};
/* o: ua (share of the fins that still works), low (short of refrigerant), ice (0 to 1): the air then touches ice, and more of it finds a way around */
PS.work=(q,a,odt=95,o={})=>{const c=AFM.house.coil(q,a.T,a.W,odt,o.ua||1,!!o.low);if(o.ice>.02){const s=Math.max(27,c.adp),x=1-(.1+.25*o.ice),w=PA.Ws(s);Object.assign(c,{te:Math.max(14,c.te),adp:s,T:a.T-x*(a.T-s),W:a.W>w?a.W-x*(a.W-w):a.W})}
 const b=PA.st(c.T,c.W),tot=Math.max(0,4.5*q*(a.h-b.h)),sen=Math.min(tot,1.08*q*(a.T-b.T));
 return {a,b,q,te:c.te,adp:c.adp,wet:c.wet,tot,sen,lat:tot-sen,shr:tot>1?sen/tot:1,gal:Math.max(0,4.5*q*(a.W-b.W)/8.34),dg:a.gr-b.gr,split:a.T-b.T,target:PS.target(a.T,a.wb)}};
/* the process on the chart: down for the water, left for the temperature, and the line straight from 1 to 2 */
PS.C1="#c9661a";PS.C2="#1f8a55";
PS.legs=(r,o={})=>({segs:[...(o.legs===0?[]:[{a:[r.a.T,r.a.W],b:[r.a.T,r.b.W],c:"var(--cold)",w:5},{a:[r.a.T,r.b.W],b:[r.b.T,r.b.W],c:"var(--hot)",w:5}]),{a:[r.a.T,r.a.W],b:[r.b.T,r.b.W],c:"var(--ink)",w:2.4,arrow:1,gap:10},...(o.segs||[])],marks:[{T:r.a.T,W:r.a.W,n:1,c:PS.C1},{T:r.b.T,W:r.b.W,n:2,c:PS.C2},...(o.marks||[])]});
