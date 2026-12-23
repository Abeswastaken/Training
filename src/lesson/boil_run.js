/* ============ Boiler lessons: the trainer's boilers, running inside a lesson ============
 Uses lesson/run.js. "hw" is the two-story house with the hot water boiler, "steam" the same house on steam; models BLM (boil_sim.js), pictures BLA (boil_art.js, boil_steam.js). "prv" and "trap" are the two steam stations: STM (sta_sim.js) and STA (sta_art.js), for the lessons that list those files.
 A one-column screen can't show a whole house, so there the picture is the part of it that matters: a camera [x,y,w,h] in the drawing's own 800 x 470. */
/* first in the page: the same gradients inside a hidden drawing would win otherwise, and then nothing is filled */
document.body.insertAdjacentHTML("afterbegin",`<svg width="0" height="0" style="position:absolute;width:0;height:0" aria-hidden="true" focusable="false">${HA.defs()}${CBA.defs()}${typeof STA==="undefined"?BLA.defs():STA.defs()}</svg>`);
HL.MV=["_a"];
const BR={
 n:v=>Math.round(v).toLocaleString("en-US"),
 /* a pressure in psi with a real minus sign */
 p1:(v,d=1)=>`${v<=-.5*10**-d?"\u2212":""}${Math.abs(v).toFixed(d)}`,psi:(v,d=1)=>`${BR.p1(v,d)} psi`,
 /* a boiler that is gone stays gone: the model stops there */
 kind:(mod,spin,look,init)=>({init:init||(V=>mod.init(V)),spin,look,step(S,F,V,dt,ev){if(!S.dead)mod.step(S,F,V,dt,(t,a,c)=>{ev(t,a,c);if(t==="boom")S.dead=a})}})};
/* m.pic: what the drawing should leave out (flow, air: false, shutP, shutT, shutG: true) and nolab, no small names on it */
BR.names=(L,o)=>{if(o.m&&o.m.pic&&o.m.pic.nolab)L.labels={display:"none"};return L};
HL.M.hw=BR.kind(BLM.hw,(S,F,dt)=>BLA.spin(S,dt),(S,F,V,ms,o)=>BR.names(BLA.look.hw(S,F,V,(o.m&&o.m.pic)||{}),o));HL.DEF.hw=BLM.hw.V0;
HL.M.steam=BR.kind(BLM.steam,(S,F,dt)=>BLA.spin(S,dt),(S,F,V,ms,o)=>BR.names(BLA.look.steam(S,F,V,(o.m&&o.m.pic)||{}),o));HL.DEF.steam=BLM.steam.V0;
if(typeof STA!=="undefined"){
 HL.M.prv=BR.kind(STM.prv,(S,F,dt)=>STA.spin(S,dt),(S,F,V,ms,o)=>BR.names(STA.look.prv(S,F,V,(o.m&&o.m.pic)||{}),o));HL.DEF.prv=STM.prv.V0;
 HL.M.trap=BR.kind(STM.trap,(S,F,dt)=>STA.tspin(S,dt),(S,F,V,ms,o)=>BR.names(STA.look.trap(S,F,V,(o.m&&o.m.pic)||{}),o),(V,t={})=>STM.trap.init(V,t.app,t.type));HL.DEF.trap=STM.trap.V0}
/* a fault on or off, with what comes with it: a tank that lost its air keeps its pressure for the moment, a system set too low is filled that low */
BR.fault=(m,k,on=!m.F[k])=>{m.F[k]=on;const {S,F,V}=m;if(m.kind==="hw"&&k==="waterlog")BLM.hw.tank(S,F,V);if(m.kind==="hw"&&k==="lowFill"){BLM.hw.refill(S,F,V);S.p=BLM.hw.pres(S,F,V)}return m};
/* a hot water system that starts at a chosen water temperature, with these rooms and this much air in its two loops */
BR.hw=(o={})=>{const {T,rooms,airs,F={},s,warm=0,...r}=o,m=HL.new("hw",{...r,F:{},s:{...s}}),S=m.S;if(rooms)S.z.forEach((z,i)=>z.T=rooms[i]);if(airs)S.z.forEach((z,i)=>z.air=airs[i]);
 if(T!=null){S.Tb=S.Tr=S.Tm=T;S.z.forEach(z=>{z.tr=z.loop=T});S.last=S.Tsys=T}BLM.hw.refill(S,m.F,m.V);S.p=BLM.hw.pres(S,m.F,m.V);for(const k in F)if(F[k])BR.fault(m,k,true);HL.step(m,warm);m.log.forEach(l=>{l[0]-=m.t});m.t=0;return m};
/* leaves out the names that the edge of a camera [x,y,w,h] would cut through */
BR.crop=(s,[x0,y0,w,h])=>s.replace(/<text [^>]*?>[^<]*<\/text>/g,t=>{const g=(k,d)=>(t.match(k)||[0,d])[1],x=+g(/ x="([-\d.]+)"/,NaN),y=+g(/ y="([-\d.]+)"/,NaN),z=+g(/ ([\d.]+)px/,12),a=g(/text-anchor:(\w+)/,"start"),n=g(/>([^<]*)</,"").length*z*(/mono/.test(t)?.6:.5);if(isNaN(x)||isNaN(y)||!n)return t;const l=a==="end"?x-n:a==="middle"?x-n/2:x,r=l+n,cut=l<x0&&r>x0+1||r>x0+w&&l<x0+w-1||y-z*.7<y0&&y>y0||y>y0+h&&y-z*.7<y0+h;return cut?"":t});
/* ---------- the house as a scene ----------
 cam: the part shown on a one-column screen, camW: the same for wide ones. over(p,m,L,narrow,o) => svg on top, in the house's coordinates. big: names for a whole house on a phone, [[x,y,text,anchor], ...].
 foot: a strip under the picture {h(narrow), draw(p,m,narrow,o) => svg in a frame 452 or 800 wide that starts at 0,0}. put(p,m,narrow,o) keeps over and foot up to date (not "set": panels use that name for their sliders). Everything may also come with the drawing settings (o). */
BR.house=(kind,o={})=>{const g=(k,q)=>q&&q[k]!==undefined?q[k]:o[k],cam=(n,q)=>(n?g("cam",q):g("camW",q))||[0,0,800,470],W=n=>n?452:800,H=(n,q)=>{const c=cam(n,q);return Math.round(W(n)*c[3]/c[2])},fh=(n,q)=>{const f=g("foot",q);return f?f.h(n):0},art=kind==="prv"||kind==="trap"?(p,L)=>STA[kind](p,L):(p,L)=>BLA[kind](p,L);
 return {vb:(n,q)=>`0 0 ${W(n)} ${H(n,q)+fh(n,q)}`,
  draw(p,m,L,n,q){const c=cam(n,q),all=n&&c[2]>=700,big=g("big",q),over=g("over",q),f=g("foot",q);m.pic={...m.pic,nolab:all};if(all)L.labels={display:"none"};
   return `<svg x="0" y="0" width="${W(n)}" height="${H(n,q)}" viewBox="${c.join(" ")}">${n&&!all?BR.crop(art(p,L),c):art(p,L)}${all&&big?big.map(([x,y,t,a])=>HL.txt(x,y,t,{a,s:25,h:"#eef1f0"})).join(""):""}${over?over(p,m,L,n,q):""}</svg>${f?`<g transform="translate(0 ${H(n,q)})">${f.draw(p,m,n,q)}</g>`:""}`},
  set(p,m,n,q){const s=g("put",q);if(s)s(p,m,n,q)},frame(p,m,n,q){const f=g("frame",q);if(f)f(p,m,n,q)}}};
/* an orange ring that points something out. HA.set moves it: {ring:{transform:...,display:...}} */
BR.ring=(p,x,y,r=20,id="ring")=>`<g id="${p}${id}" pointer-events="none"${x==null?' display="none"':` transform="translate(${x} ${y}) scale(${r/20})"`}><circle r="20" fill="none" stroke="#12161a" stroke-width="6.500" opacity=".55"/><circle r="20" fill="none" stroke="#ffb020" stroke-width="4"/></g>`;
BR.ringAt=(p,at,id="ring")=>HA.set(p,{[id]:at?{display:"inline",transform:`translate(${at[0]} ${at[1]}) scale(${(at[2]||20)/20})`}:{display:"none"}});
/* boxes with a lamp each, in the order things happen. list: [[key,label], ...]; rows: how many rows on a narrow screen. BR.lamps sets them: st(i) => "on", "now", "bad" or "" */
BR.chain=(list,{rows=2,rh=40,rhN=36,arrows=true}={})=>({h:n=>n?rows*(rhN+6)+8:rh+18,
 draw:(p,m,n)=>{const W=n?452:800,per=n?Math.ceil(list.length/rows):list.length,w=(W-8)/per,h=n?rhN:rh;return `<rect width="${W}" height="${n?rows*(rhN+6)+8:rh+18}" fill="#2a3034"/>`+list.map(([,t],i)=>{const x=4+(i%per)*w,y=(n?6:9)+Math.floor(i/per)*(h+6);return `<rect id="${p}cb${i}" x="${x+3}" y="${y}" width="${w-6-(arrows&&i%per<per-1?5:0)}" height="${h}" rx="5" fill="#f5f6f3" stroke="#12161a" stroke-width="1"/>${arrows&&i<list.length-1&&i%per<per-1?`<path d="M${x+w-7} ${y+h/2-5}l6 5l-6 5" fill="none" stroke="#aab4ba" stroke-width="2.200"/>`:""}<circle id="${p}cl${i}" cx="${x+14}" cy="${y+h/2}" r="5" fill="#aab4ba" stroke="#39434a" stroke-width=".8"/>${BR.two(x+24,y+h/2,t,w-38,{h:0,s:n?12.500:13.500})}`}).join("")}});
BR.lamps=(p,list,st)=>{const L={};list.forEach((_,i)=>{const v=st(i);L["cb"+i]={fill:v==="now"?"#ffe9a8":v==="bad"?"#ffd3ca":v?"#e2f2e5":"#f5f6f3",stroke:v==="now"?"#b8860b":"#12161a","stroke-width":v==="now"||v==="bad"?2.200:1};L["cl"+i]={fill:v==="now"?"#ffb020":v==="bad"?"#e0402e":v?"#2f9e4a":"#aab4ba"}});HA.set(p,L)};
/* a label in one line or two, centered on y. "|" says where it may break */
BR.two=(x,y,t,w,o={})=>{const a=t.split("|"),s=o.s||13;return a.length<2?HL.txt(x,y+s*.36,t,o):HL.txt(x,y-s*.16,a[0],o)+HL.txt(x,y+s*.88,a[1],o)};
/* a dial thermometer or gauge: center, radius, value on it. id: the needle's id; f: 0 to 1 around the scale */
BR.dial=(k,id,x,y,r,o={})=>`<circle cx="${x+1}" cy="${y+3}" r="${r+1}" fill="#000" opacity=".18"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#rfKvent)" stroke="#39434a"/><circle cx="${x}" cy="${y}" r="${r-4}" fill="#fdfdfa" stroke="#8a8f93"/>${o.red?`<path d="${BR.arc(x,y,r-7,o.red[0],o.red[1])}" fill="none" stroke="#e0402e" stroke-width="3.600"/>`:""}${[...Array(11)].map((_,i)=>{const a=-135+27*i;return `<path d="M${x} ${y-r+5}V${y-r+(i%5?9:12)}" stroke="#1f2528" stroke-width="${i%5?1:1.800}" transform="rotate(${a} ${x} ${y})"/>`}).join("")}${o.t?HL.txt(x,y+r*.72,o.t,{a:"middle",h:0,s:o.ts||10,c:"#59636a"}):""}<g ${k.a(id)}><path d="M${x-2} ${y+4}L${x} ${y-r+9}L${x+2} ${y+4}Z" fill="${o.c||"#1f2528"}"/></g><circle cx="${x}" cy="${y}" r="3.600" fill="#39434a"/>`;
BR.arc=(x,y,r,a,b)=>{const q=f=>{const t=(-135+270*f)*Math.PI/180;return [(x+r*Math.sin(t)).toFixed(1),(y-r*Math.cos(t)).toFixed(1)]},A=q(a),B=q(b);return `M${A[0]} ${A[1]}A${r} ${r} 0 ${(b-a)*270>180?1:0} 1 ${B[0]} ${B[1]}`};
BR.turn=(f,x,y)=>`rotate(${(-135+270*HA.cl(f,-.02,1.02)).toFixed(1)} ${x} ${y})`;
/* the wall and floor behind a close-up */
BR.wall=(w,h,fl)=>`<rect width="${w}" height="${h}" fill="url(#rfHutil)"/><path d="${[...Array(Math.ceil(h/56))].map((_,i)=>`M0 ${i*56+20}H${w}${[...Array(Math.ceil(w/112)+1)].map((_,j)=>`M${j*112+(i%2?56:0)} ${i*56+20}V${(i+1)*56+20}`).join("")}`).join("")}" stroke="#c9cfcf" fill="none"/>${fl!=null?`<rect y="${fl}" width="${w}" height="${h-fl}" fill="url(#rfHslab)"/><path d="M0 ${fl+.5}H${w}" stroke="#dcd8cd" stroke-width="1.400"/>`:""}`;
/* gas flames side by side: x of each, the y they stand on, how high */
BR.flames=(xs,y,h=30,id="")=>`<g ${id}>${xs.map(x=>`<path d="M${x-h*.23} ${y}Q${x-h*.27} ${y-h*.55} ${x} ${y-h}Q${x+h*.27} ${y-h*.55} ${x+h*.23} ${y}Z" fill="url(#rfKfla)"/><path d="M${x-h*.12} ${y}Q${x-h*.14} ${y-h*.3} ${x} ${y-h*.58}Q${x+h*.14} ${y-h*.3} ${x+h*.12} ${y}Z" fill="#d6ecff" opacity=".85"/>`).join("")}</g>`;
