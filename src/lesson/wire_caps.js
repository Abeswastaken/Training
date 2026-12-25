/* ============ Lesson: Run and start capacitors ============ */
(()=>{
const r1=v=>Math.round(v*10)/10,RAD=Math.PI/180,T=(x,y,s,z,c,a)=>`<text x="${x}" y="${y}" style="font:700 ${z}px var(--display),sans-serif;text-anchor:${a||"middle"};letter-spacing:.04em;fill:${c||"var(--ink)"}">${s}</text>`;
const art=(k,x,y,s,st,rest="")=>`<g transform="translate(${x} ${y})${rest} scale(${s})">${WX.WA[k]({type:k,st,label:""},{})}</g>`;
const cw=(d,c,w)=>`<path d="${d}" fill="none" stroke="${WX.WCOL[c][2]}" stroke-width="${w+1.8}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${WX.WCOL[c][1]}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="${w*.26}" stroke-linejoin="round" transform="translate(-.8 -.8)"/>`;
const flow=(d,w=2.6,on=true)=>on?`<path class="lsFlow" d="${d}" fill="none" stroke="#ffe07a" stroke-width="${w}" stroke-dasharray="7 9" stroke-linecap="round"/>`:"";
/* ---------- a motor with two windings, by the same rules as on the Wiring Board (MOT in wire_sim.js) ----------
 M the motor, w its speed (1: as fast as the field, below 0: the other way round), V the volts, uF its capacitor (0: none, the start winding leads nowhere).
 Gives the amps im ia il of the run winding, the start winding and the line, the volts vc across the capacitor and va across the start winding, the pull t, and the field: em up and down, ea to the sides, ph how far ea is ahead of em */
const cx=WX.cx,motor=(M,w,V,uF)=>{const [y11,y12,y21,y22]=WX.MOT.y(M,w),Vm=[V,0],Zc=uF?[0,-1e6/(2*Math.PI*60*uF)]:null,
  Ia=uF?cx.div(cx.sc(cx.add(y21,y22),V),cx.add([1,0],cx.mul(y22,Zc))):[0,0],Va=uF?cx.sub(Vm,cx.mul(Ia,Zc)):cx.sc(cx.div(cx.mul(y21,Vm),y22),-1),Im=cx.add(cx.mul(y11,Vm),cx.mul(y12,Va)),
  Em=cx.sub(Vm,cx.mul(Im,[M.rm,M.xm])),Ea=cx.sc(cx.sub(Va,cx.mul(Ia,[M.ra,M.xa])),1/M.a),an=q=>Math.atan2(q[1],q[0]);
 return {im:cx.abs(Im),ia:cx.abs(Ia),il:cx.abs(cx.add(Im,Ia)),vc:uF?cx.abs(cx.mul(Ia,Zc)):0,va:cx.abs(Va),t:WX.MOT.tq(M,w,Vm,Va),em:cx.abs(Em),ea:cx.abs(Ea),ph:an(Ea)-an(Em)}};

/* ---------- the motor cut open, seen from the end of its shaft. 0 0 is the middle of the shaft, 120 its radius ---------- */
const arc=(r,a,b)=>{const p=q=>`${r1(r*Math.sin(q*RAD))} ${r1(-r*Math.cos(q*RAD))}`;return `M${p(a)}A${r} ${r} 0 ${Math.abs(b-a)>180?1:0} ${b>a?1:0} ${p(b)}`};
/* the end of a coil: a bundle of wires that runs around the bore from slot to slot. at: its middle in degrees from the top */
const bundle=(r,w,at,half,col,hot)=>{const d=q=>arc(r+q,at-half,at+half),n=Math.round(w/2.6);return `<path d="${d(0)}" fill="none" stroke="${col[2]}" stroke-width="${w+2.4}" stroke-linecap="round"/><path d="${d(0)}" fill="none" stroke="${col[1]}" stroke-width="${w}" stroke-linecap="round"/>${Array.from({length:n},(_,i)=>`<path d="${d(-w/2+1.6+i*(w-3.2)/(n-1))}" fill="none" stroke="${i%2?col[0]:col[2]}" stroke-opacity="${i%2?.75:.5}" stroke-width="1"/>`).join("")}${hot?`<path d="${d(0)}" fill="none" stroke="#ffb84d" stroke-opacity=".35" stroke-width="${w}" stroke-linecap="round"/>`:""}${[-.66,-.22,.22,.66].map(q=>{const a=(at+half*q)*RAD,x=Math.sin(a),y=-Math.cos(a);return `<path d="M${r1((r-w/2-.8)*x)} ${r1((r-w/2-.8)*y)}L${r1((r+w/2+.8)*x)} ${r1((r+w/2+.8)*y)}" stroke="#f1ead6" stroke-width="2.6" stroke-linecap="round"/>`}).join("")}`};
const CU=["#f2b88c","#c06a36","#4e200c"],EN=["#ffe3a1","#d9a032","#5a3a06"];
const stator=(run,st)=>`<ellipse cx="0" cy="123" rx="112" ry="10" fill="url(#rAO)"/><circle r="120" fill="url(#r_blackV)" stroke="#0b0d0f" stroke-width="1.2"/><path d="${arc(117,-62,38)}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2.2" stroke-linecap="round"/><circle r="111" fill="url(#r_galvF)" stroke="#23282b" stroke-width="1"/>${[106,101,96,91].map(r=>`<circle r="${r}" fill="none" stroke="#4b5150" stroke-opacity=".28" stroke-width=".8"/>`).join("")}
 ${Array.from({length:24},(_,i)=>`<g transform="rotate(${i*15+7.5})"><rect x="-1.8" y="-66" width="3.6" height="8" fill="#1b1f22"/><rect x="-4.6" y="-90" width="9.2" height="27" rx="3.4" fill="#1b1f22" stroke="#4b5150" stroke-width=".6"/><rect x="-3.2" y="-88" width="6.4" height="22" rx="2.4" fill="${i%12<4||i%12>7?"#a8612f":"#c9962f"}" opacity=".9"/></g>`).join("")}
 ${bundle(97,17,0,60,CU,run)}${bundle(97,17,180,60,CU,run)}${bundle(78,10,90,62,EN,st)}${bundle(78,10,270,62,EN,st)}<circle r="60.5" fill="#101315" stroke="#4b5150" stroke-width="1"/>`;
const rotor=`<circle r="56.5" fill="url(#r_galvF)" stroke="#23282b" stroke-width="1.2"/>${[52.5,38,31].map(r=>`<circle r="${r}" fill="none" stroke="#4b5150" stroke-opacity=".4" stroke-width=".8"/>`).join("")}${Array.from({length:20},(_,i)=>`<g transform="rotate(${i*18})"><rect x="-1.1" y="-56" width="2.2" height="6" fill="#59605f"/><circle cy="-47" r="4.6" fill="url(#r_chromeV)" stroke="#3a4146" stroke-width=".9"/></g>`).join("")}<path d="M-5 -37a37 37 0 0 1 10 0l-1.6 11a26 26 0 0 0 -6.8 0Z" fill="#ffd257" stroke="#6a4a00" stroke-width=".9"/><circle r="14" fill="url(#r_chromeV)" stroke="#23282b" stroke-width="1.2"/><path d="M-11 -8.6H11" stroke="#23282b" stroke-width="2"/><circle r="3" fill="#59605f"/>`;
/* the field right now: q the moment of the cycle in radians. Clockwise is forward */
const FS=.5,fieldAt=(f,q)=>[-FS*f.ea*Math.cos(q+f.ph),-FS*f.em*Math.cos(q)],ell=f=>Array.from({length:37},(_,i)=>{const [x,y]=fieldAt(f,i*10*RAD);return `${i?"L":"M"}${r1(x)} ${r1(y)}`}).join("");
const arrow=(x,y)=>{const n=Math.hypot(x,y);if(n<9)return "";const u=x/n,v=y/n,p=(a,b)=>`${r1(u*a-v*b)} ${r1(v*a+u*b)}`;return `M${p(-n,3.6)}L${p(n-15,3.6)}L${p(n-15,10)}L${p(n,0)}L${p(n-15,-10)}L${p(n-15,-3.6)}L${p(-n,-3.6)}Z`};
/* o: ang how far the rotor has turned in degrees, q the moment of the cycle, f the field from motor() or null */
const cutMotor=o=>`${stator(!!o.f,!!(o.f&&o.cap))}<g class="mR" transform="rotate(${r1(o.ang)})">${rotor}</g><path class="mE" d="${o.f?ell(o.f):""}" fill="none" stroke="#7cc0ff" stroke-width="2.4" stroke-dasharray="5 5" pointer-events="none"/><path class="mB" d="${o.f?arrow(...fieldAt(o.f,o.q)):""}" fill="#3d9bff" stroke="#fff" stroke-width="1.6" stroke-linejoin="round" pointer-events="none"/>`;
/* keep the moving things moving without drawing the rest again */
const spin=(svg,o)=>{const e=c=>svg.querySelector("."+c);e("mR").setAttribute("transform",`rotate(${r1(o.ang)})`);e("mE").setAttribute("d",o.f?ell(o.f):"");e("mB").setAttribute("d",o.f?arrow(...fieldAt(o.f,o.q)):"")};
const FAN=WX.T.cfan.M,COMP=WX.T.comp.M,CMP=WX.T.comp.load;
/* ---------- 1: why it needs one ---------- */
/* a button to push the rotor with. d 1: clockwise, -1: the other way */
const pushB=(x,y,w,k,d)=>WL.hot(k,"Push the rotor "+(d>0?"clockwise":"counterclockwise"),`<rect x="${x}" y="${y}" width="${w}" height="42" rx="21" fill="url(#r_whiteF)" stroke="#5c646a" stroke-width="1.2"/><g transform="translate(${d>0?x+w-25:x+25} ${y+21}) scale(${d} 1)"><path d="M-10 6A11 11 0 1 1 8 7" fill="none" stroke="#1d2327" stroke-width="3.2" stroke-linecap="round"/><path d="M13 1L8.5 12L1.5 3Z" fill="#1d2327"/></g>${T(d>0?x+(w-30)/2:x+30+(w-30)/2,y+26.5,"PUSH",15,"#14181a")}`,[x-3,y-3,w+6,48]);
/* where everything is: m the motor and its scale, sw the switch, ca the capacitor, out how far it lies below its place, bx the two lines on the right, a b c where the black, brown and white lead leave the motor, d the way of the white one, pu the buttons */
const WHY=w=>w?{m:[206,212,1.6],sw:[490,40,1.1],ca:[570,176,1.3],out:36,bx:[694,726],a:[386,150],b:[398,206],c:[380,330],d:[430,352],pu:[440,370,140]}:{m:[136,170,1.1],sw:[302,34,.92],ca:[318,166,.98],out:36,bx:[406,430],a:[258,118],b:[268,166],c:[224,272],d:[306,312],pu:[14,332,140]};
const whyPic=(S,w)=>{const L=WHY(w),[mx,my,ms]=L.m,f=S.on?motor(FAN,S.w,240,S.cap?5:0):null,[sx,sy,ss]=L.sw,[kx,ky,ks]=L.ca,[l1,l2]=L.bx,yS=sy+35*ss,t1=kx+25*ks,t2=kx+55*ks,out=S.cap?0:L.out,yk=L.b[1]-(w?26:12);
 const blk=`M${l1} 0V${yS}H${sx+80*ss-4}`,bl2=`M${sx+4} ${yS}H${sx-26}V${L.a[1]}H${L.a[0]-14}`,yb=yk-(w?0:0),brn=`M${L.b[0]-14} ${L.b[1]}H${w?460:290}V${yb}H${t1}V${S.cap?ky+4:ky-12}`,wht=`M${l2} 0V${L.d[1]}H${L.d[0]}V${L.c[1]}H${L.c[0]-14}`,cl=`M${t2} ${S.cap?ky+4:ky-12}V${yk}H${l2}`;
 let g=cw(wht,"wh",5)+cw(cl,"wh",5)+cw(blk,"bk",5)+cw(bl2,"bk",5)+cw(brn,"br",5);
 g+=`<circle cx="${l2}" cy="${yk}" r="5" fill="url(#r_brassV)" stroke="#4c3407"/>`;
 if(f)g+=flow(blk)+flow(bl2)+flow(wht)+flow(brn,2.6,S.cap)+flow(cl,2.6,S.cap);
 g+=`<g transform="translate(${mx} ${my}) scale(${ms})">${cutMotor({ang:S.ang,q:S.q,f,cap:S.cap})}</g>`;
 g+=WL.hot("sw","Switch, "+(S.on?"on":"off"),art("toggle",sx,sy,ss,{in:S.on}),[sx-4,sy-4,80*ss+8,70*ss+8]);
 const can=art("cap1",kx,ky+out,ks,{uf:5});g+=`${S.cap?"":[t1,t2].map(x=>`<rect x="${x-4}" y="${ky-16}" width="8" height="14" rx="2" fill="url(#r_brassV)" stroke="#4c3407" stroke-width=".8"/>`).join("")}`+WL.hot("ca","Capacitor, "+(S.cap?"in the circuit":"not connected"),can,[kx-4,ky+out-4,80*ks+8,112*ks]);
 g+=T(l1-8,17,"L1",15,"","end")+T(l2+7,17,"L2",w?15:12.5,"","start");
 const lab=(x,y,s,a,d)=>`<path d="${d}" fill="none" stroke="var(--ink)" stroke-width="1.3"/>${T(x,y,s,w?14:12.5,"",a)}`;
 g+=w?lab(8,20,"RUN WINDING","start","M52 26L112 80")+lab(8,418,"START WINDING","start","M56 404L97 279")+lab(404,418,"ROTOR","end","M372 404L256 262"):lab(4,16,"RUN WINDING","start","M40 21L73 78")+lab(4,320,"START WINDING","start","M34 308L61 216")+lab(272,320,"ROTOR","end","M246 308L172 208");
 const [px,py,pw]=L.pu;return g+pushB(px,py,pw,"pl",-1)+pushB(px+pw+12,py,pw,"pr",1)+(w?T(576,424,"THE FIELD IS SHOWN 100 TIMES SLOWER",12.5,"var(--muted)"):T(446,349,"THE FIELD IS SHOWN",11.5,"var(--muted)","end")+T(446,364,"100 TIMES SLOWER",11.5,"var(--muted)","end"))};
const whyKey=S=>!S.on?Math.abs(S.w)>.02?"coast":"off":Math.abs(S.w)<.02?S.cap?"go":"hum":Math.abs(S.w)>.75?"run":"go";
const WHYT={off:"The power is off. Nothing turns.",coast:"The power is off. It coasts to a stop.",hum:()=>`240 V on the run winding, ${motor(FAN,0,240,0).im.toFixed(1)} A, and it only hums. The field swings up and down. It doesn't pull to the left or to the right, so nothing turns.`,
 go:S=>S.cap?"The field goes round from the first moment on, and it takes the rotor along.":"Now that it turns, the rotor helps: it makes a field of its own across the first one. Together they go round.",
 run:S=>S.cap?"It started by itself, clockwise. The start winding keeps on working as long as the motor runs.":`It runs ${S.w>0?"clockwise":"counterclockwise"}, the way you pushed it.`};
const why=WL.scene({t:"Why the motor needs one",label:"A fan motor cut open, with its two windings, a switch and a capacitor",
 body:"<p>A single-phase motor has two windings. The <b>run winding</b> alone makes a field that only swings up and down. That turns nothing.</p><p>The <b>start winding</b> sits across it. The <b>capacitor</b> in front of it makes its current come earlier. Now the field goes <b>round</b>, and the rotor follows.</p>",
 mathT:"How much earlier",math:"<p>Best would be a quarter of a cycle, 90 degrees. The field would then be round, and equally strong all the way. How close a motor gets to that depends on its µF, so every motor needs its own size.</p><p>A motor that keeps its capacitor while it runs is called PSC: permanent split capacitor.</p>",
 S:()=>({on:false,cap:false,w:0,ang:0,q:.7,k:"off",t:0,did:{}}),box:w=>w?[760,430]:[452,384],draw:(S,W,w)=>whyPic(S,w),note:S=>{if(S.live)return "Not while the power is on: there are more than 200 V on its terminals. Switch it off first.";const t=WHYT[S.k];return typeof t==="function"?t(S):t},
 tap(p,S){S.live=false;if(p==="sw"){S.on=!S.on;S.t=0;S.self=S.on&&S.cap&&Math.abs(S.w)<.02}else if(p==="ca"){if(!S.on){S.cap=!S.cap;S.q=.7}else S.live=true}else{const d=p==="pr"?1:-1;if(Math.abs(S.w)<.05)S.w=.16*d}S.k=whyKey(S)},
 frame(S,W,dt,svg){const V=S.on?240:0,C=S.cap?5:0,h=Math.min(dt,.05),load=w=>(260*w*Math.abs(w))+(Math.abs(w)>.01?7*Math.sign(w):0);
  if(S.on||Math.abs(S.w)>.004){const f=S.on?motor(FAN,S.w,V,C):null,t=(f?f.t:0)-load(S.w);if(S.on){if(Math.abs(S.w)>.004||Math.abs(t)>7)S.w=Math.max(-.98,Math.min(.98,S.w+h*t/170))}else{const n=S.w-Math.sign(S.w)*h*(Math.abs(load(S.w))+24)/170;S.w=n*S.w<=0?0:n}
   if(!WL.calm){const a=h*2*Math.PI*.62;S.q=(S.q+a)%(2*Math.PI);S.ang=(S.ang+a*S.w/RAD)%360}spin(svg,{ang:S.ang,q:S.q,f:S.on?motor(FAN,S.w,V,C):null})}
  S.t+=dt;const k=whyKey(S),D=S.did,was=Object.keys(D).length;if(k!==S.k){S.k=k;W.draw()}
  if(k==="hum"&&S.t>.9)D.hum=1;if(k==="run"&&!S.cap){D[S.w>0?"r":"l"]=1}if(k==="run"&&S.cap&&S.self)D.self=1;if(Object.keys(D).length!==was)W.hear("go",{})},
 todo:[["There is no capacitor in the circuit yet. Switch the power <b>on</b>.",W=>!!W.S.did.hum,["tap:sw","wait 1.4"]],
  ["It hums and stands still.||Give the rotor a <b>push</b>, one way or the other.",W=>!!(W.S.did.r||W.S.did.l),["tap:pr","wait 3"]],
  ["It runs the way you pushed it.||Switch it off, let it stop, and make it run the <b>other way</b>.",W=>!!(W.S.did.r&&W.S.did.l),["tap:sw","wait 3","tap:sw","wait .4","tap:pl","wait 3"]],
  ["Without a capacitor the motor doesn't know which way to go.||Switch it off, press the <b>capacitor</b> to put it in, and switch on again.",W=>!!W.S.did.self,["tap:sw","wait 3","tap:ca","tap:sw","wait 3"]]],
 end:"It starts by itself, and always the same way. So when a fan hums and runs after a push, look at its capacitor first."});
/* ---------- a dual run capacitor, big: 150 wide, 262 high ----------
 o: uh uf its two sides, v the volts, on what has been looked at (uf tol v t), hot its parts can be pressed, swell, no its number, burnt a pitted terminal */
const blade=(x,y,n,c)=>Array.from({length:n},(_,i)=>{const X=x+(i-(n-1)/2)*8;return `<path d="M${X-3} ${y}V${y-22}l1.6 -3h2.8l1.6 3V${y}Z" fill="url(#r_chromeV)" stroke="#3a4146" stroke-width=".8"/><circle cx="${X}" cy="${y-17}" r="1.3" fill="#3a4146"/>${c?`<path d="M${X-3} ${y-20}l3 3 -2 3 4 2" stroke="#120d0a" stroke-width="2" fill="none"/>`:""}`}).join("");
/* where the leads and the wires go: the tips of the blades */
const TIP={HERM:[33,30],C:[75,38],FAN:[117,30]};
const can=(x,y,s,o)=>{const on=k=>(o.on||[]).includes(k),h=(k,n,b,r)=>o.hot?WL.hot("l:"+k,n,b,r):b,hl=(k,r)=>on(k)?`<rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" rx="4" fill="#ffe08a" opacity=".75"/>`:"",ink="#1d2327";
 let g=`<ellipse cx="80" cy="250" rx="78" ry="13" fill="url(#rAO)"/><path d="M10 66V232A65 17 0 0 0 140 232V66Z" fill="url(#r_alV)" stroke="#5f676d" stroke-width=".8"/><path d="M10 74A65 17 0 0 0 140 74V80A65 17 0 0 1 10 80Z" fill="#000" opacity=".14"/>`;
 g+=o.swell?`<path d="M10 66Q14 34 75 30Q136 34 140 66A65 17 0 0 1 10 66Z" fill="url(#r_alF)" stroke="#5f676d" stroke-width="1"/><path d="M24 54Q40 38 74 36" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="3" stroke-linecap="round"/>`:`<ellipse cx="75" cy="66" rx="65" ry="17" fill="url(#r_alF)" stroke="#5f676d" stroke-width="1"/><ellipse cx="75" cy="67.5" rx="58" ry="13.5" fill="none" stroke="#5f676d" stroke-opacity=".5" stroke-width="1.2"/>`;
 const up=o.swell?-14:0,tm=`${hl("t",[8,4,134,72])}<g transform="translate(0 ${up})">${[[33,58,3],[117,58,2],[75,69,4]].map(([X,Y,n])=>`<ellipse cx="${X}" cy="${Y}" rx="${n*4+5}" ry="5.4" fill="#5c2318" stroke="#2a0f08" stroke-width=".8"/>${blade(X,Y,n,o.burnt&&X<100)}`).join("")}${T(33,27,"HERM",13,on("t")?ink:"")}${T(75,37,"C",14,on("t")?ink:"")}${T(117,27,"FAN",13,on("t")?ink:"")}</g>`;
 g+=h("t","Terminals C, HERM and FAN",tm,[6,2,138,84]);
 g+=`<path d="M10 98A65 17 0 0 0 140 98V214A65 17 0 0 1 10 214Z" fill="#f7f5ee"/><path d="M10 98A65 17 0 0 0 140 98V214A65 17 0 0 1 10 214Z" fill="url(#rGlass)" opacity=".3"/>${T(75,132,"DUAL RUN CAPACITOR",10.5,"#3b4449")}`;
 g+=h("uf",`${o.uh} and ${o.uf} microfarads`,hl("uf",[18,137,114,31])+T(75,163,`${o.uh}/${o.uf} µF`,27,ink),[14,136,122,33])+h("tol","Plus or minus 6 percent",hl("tol",[42,169,66,23])+T(75,187,"±6%",18,ink),[38,169,74,23])+h("v",`${o.v} volts AC`,hl("v",[16,193,118,23])+T(75,210,`${o.v} VAC  50/60 Hz`,14.5,ink),[14,193,122,25]);
 return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`};
/* the can beside the meter: where the two stand. up: this much lower, for something above the can */
const CM=(w,up=0)=>w?{can:[490,8+up,1.42],mm:[84,14,.86],bend:[70,120]}:{can:[276,2+up,1.12],mm:[6,4,.72],bend:[46,70]};
/* the two leads from the meter to two terminals of the can */
const leads=(w,a,b,up)=>{const L=CM(w,up),[cxx,cy,cs]=L.can,[mx,my,ms]=L.mm,M=WL.MM,p=k=>[cxx+TIP[k][0]*cs,cy+TIP[k][1]*cs],j=k=>[mx+M.jack[k]*ms,my+(M.jy+48)*ms];return WL.lead({from:j("com"),to:p(a),c:"bk",ang:62,s:w?.72:.56,pull:L.bend,fx:30})+WL.lead({from:j("v"),to:p(b),c:"rd",ang:44,s:w?.72:.56,pull:L.bend,fx:40})};

/* ---------- 2: what is printed on it ---------- */
const LO=51.7,HI=58.3,LABT={"":"Press what is printed on the can.",
 "l:uf":"<b>55/5 µF</b>: two capacitors in one can, 55 microfarads for the compressor and 5 for the fan. The new one has to have the same µF.",
 "l:tol":"<b>±6%</b>: that far off is still good. 6% of 55 µF is 3.3 µF.",
 "l:v":"<b>440 VAC</b>: the most it can stand, not what it makes. A can for 440 V may replace one for 370 V, never the other way round.",
 "l:t":"<b>HERM</b> goes to the compressor (it's short for hermetic), <b>FAN</b> to the fan motor. <b>C</b> is common to both."};
const label=WL.scene({t:"What is printed on it",label:"A dual run capacitor and a meter that reads its microfarads, with a handle for the reading",
 body:"<p>Everything you need for the new one is printed on the old one: <b>microfarads</b>, how far off they may be, <b>volts</b>, and which side is which.</p><p>A capacitor loses µF with age, heat and too many volts. Up to the percentage on its label it's still good.</p>",
 mathT:"The limits in numbers",math:"<p>Low limit = µF × (1 − % ÷ 100), high limit = µF × (1 + % ÷ 100).</p><p>55 × 0.94 = 51.7 µF, 55 × 1.06 = 58.3 µF.<br>5 × 0.94 = 4.7 µF, 5 × 1.06 = 5.3 µF.</p>",
 S:()=>({v:55,seen:[],pick:"",lo:false,hi:false}),box:w=>w?[760,452]:[452,408],
 draw(S,W,w){const L=CM(w),ok=S.v>=LO&&S.v<=HI,x=w?64:40,W0=w?632:372,y=w?404:356,X=v=>x+W0*(v-45)/20;
  const band=S.lo&&S.hi?`<rect x="${X(LO)}" y="${y-9}" width="${X(HI)-X(LO)}" height="18" rx="4" fill="var(--ok)" opacity=".35"/>`:"",fl=(v,s,a)=>`<path d="M${X(v)} ${y-6}V${y-22}" stroke="var(--ink)" stroke-width="2.6"/>${T(X(v)+(a==="end"?-6:6),y-19,s,15,"",a)}`;
  return can(...L.can,{uh:55,uf:5,v:440,on:S.seen,hot:true})+WL.mm(...L.mm,{dial:"c",n:S.v.toFixed(1),u:"µF",tag:"C-HERM"})+leads(w,"C","HERM")+band+(S.lo?fl(LO,"51.7","end"):"")+(S.hi?fl(HI,"58.3","start"):"")
   +WL.track("v",{x,y,w:W0,min:45,max:65,step:.1,v:S.v,name:"Microfarads the meter reads from C to HERM",text:S.v.toFixed(1)+" microfarads, "+(ok?"good":"no longer good"),ticks:[45,50,55,60,65].map(v=>[v,v===65?"65 µF":v])})},
 slide(k,v,S){if(v<LO)S.lo=true;if(v>HI)S.hi=true;S.v=v;S.pick="s"},tap(p,S){const k=p.slice(2);S.pick=p;if(!S.seen.includes(k))S.seen.push(k)},
 note:S=>{const p=(S.v-55)/.55;return S.pick==="s"?S.v<LO?`<b>${S.v.toFixed(1)} µF</b> is ${Math.abs(p).toFixed(0)}% too little. Change the can.`:S.v>HI?`<b>${S.v.toFixed(1)} µF</b> is ${p.toFixed(0)}% too much. That's no can for 55 µF, or something went wrong with the reading.`:`<b>${S.v.toFixed(1)} µF</b>, ${Math.abs(p)<.5?"right on the spot":Math.abs(p).toFixed(0)+"% off"}. That's good.`:LABT[S.pick]},
 todo:[["Press the four things printed on the can: the <b>µF</b>, the <b>%</b>, the <b>volts</b> and the <b>terminals</b>.",W=>W.S.seen.length===4,["tap:l:uf","tap:l:tol","tap:l:v","tap:l:t"]],
  ["The meter reads the HERM side. Slide the reading <b>down</b> until the can is no longer good.",W=>W.S.lo,["slide:v 50"]],
  ["And now <b>up</b>, until it's too much.",W=>W.S.hi,["slide:v 60"]]],
 end:"The HERM side is good from 51.7 to 58.3 µF. The small side has limits of its own: 4.7 to 5.3 µF. Many techs change a can only when it is more than 10% low, but by its label it's out at 6%."});
/* ---------- 3: empty it first ---------- */
/* a resistor in white cement between two clips, and a screwdriver. Lying on the bench they are 200 long */
const clip=(x,y,d,c)=>`<g transform="translate(${x} ${y}) scale(${d} 1)"><path d="M0 -3H12V3H0Z" fill="url(#r_chromeV)" stroke="#23282b" stroke-width=".6"/><path d="M10 -7H34Q40 -7 40 0T34 7H10Z" fill="${c}" stroke="#000" stroke-opacity=".5" stroke-width=".9"/><path d="M14 -4H33" stroke="#fff" stroke-opacity=".4" stroke-width="2" stroke-linecap="round"/></g>`;
const cement=(x,y)=>`<rect x="${x-36}" y="${y-12}" width="72" height="24" rx="3" fill="url(#r_whiteF)" stroke="#5c646a" stroke-width="1"/>${T(x,y+5,"20 kΩ  5 W",12,"#1d2327")}`;
const resOnBench=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="100" cy="15" rx="100" ry="4" fill="url(#rAO)"/><path d="M38 0H66M134 0H162" stroke="#c9ced1" stroke-width="2.4"/>${clip(0,0,1,"#23282b")}${clip(200,0,-1,"#c0281c")}${cement(100,0)}</g>`;
const driver=(x,y,s,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M0 -4L6 -3H104V3H6L0 4Z" fill="url(#r_chromeH)" stroke="#23282b" stroke-width=".8"/><path d="M104 -7Q112 -13 124 -12H184Q200 -12 200 0T184 12H124Q112 13 104 7Z" fill="url(#r_redH)" stroke="#4a0d06" stroke-width="1"/><path d="M126 -5H186M126 1H190M126 7H186" stroke="#000" stroke-opacity=".28" stroke-width="2.4" stroke-linecap="round"/><path d="M124 -9H182" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/></g>`;
const Q0=412,TAU=1.1,DCV=S=>S.dial==="dc"?S.q<10?S.q.toFixed(1):S.q.toFixed(0):S.dial==="v"?"0.0":"---";
const emptyIt=WL.scene({t:"Empty it first",label:"A capacitor with a charge, a meter, a resistor and a screwdriver",
 body:"<p>A capacitor keeps its charge like a tank. When a unit switches off, the windings normally empty it. But if a wire, a winding or the overload is <b>open</b>, there is no way out, and the volts stay for a long time.</p><p>So after the power is off and proven dead, the can comes next: <b>measure, empty, measure again</b>.</p>",
 mathT:"Why it takes a few seconds",math:"<p>t = R × C, where R is the resistance in ohms, C the capacitance in farads and t the time in seconds until about a third (37%) of the volts is left.</p><p>20,000 Ω × 0.000055 F = 1.1 s. After five times that, 5.5 s, less than 1% is left.</p><p>The energy is ½ × C × V²: ½ × 0.000055 × 412² = 4.7 joules, as much as a one-pound hammer that falls 3½ ft.</p>",
 S:()=>({dial:"v",q:Q0,res:false,bang:0,pit:false,say:"",did:{}}),box:w=>w?[760,470]:[452,412],
 draw(S,W,w){const up=w?20:28,L=CM(w,up),[X,Y,s]=L.can,p=k=>[X+TIP[k][0]*s,Y+TIP[k][1]*s],[hx,hy]=p("HERM"),[kx,ky]=p("C"),mx=(hx+kx)/2,y=w?440:376,ry=w?17:15,
   rx=w?96:14,dx=w?432:236,ts=w?1.05:.98;
  let g=can(X,Y,s,{uh:55,uf:5,v:440,burnt:S.pit})+WL.mm(...L.mm,{dial:S.dial,n:DCV(S),u:S.dial==="dc"||S.dial==="v"?"V":"",tag:S.dial==="dc"?"DC":S.dial==="v"?"AC":"",hot:true})+leads(w,"C","HERM",up);
  if(S.res)g+=`<path d="M${hx} ${hy}C${hx-34} ${hy-4} ${mx-74} ${ry+16} ${mx-36} ${ry}M${kx} ${ky}C${kx+34} ${ky-4} ${mx+74} ${ry+20} ${mx+36} ${ry}" fill="none" stroke="#8b9399" stroke-width="3"/>${cement(mx,ry)}<circle cx="${hx}" cy="${hy}" r="5" fill="#c0281c" stroke="#4a0d06"/><circle cx="${kx}" cy="${ky}" r="5" fill="#23282b" stroke="#000"/>`;
  if(S.bang>0)g+=driver(hx-6,hy-3,w?.95:.8,Math.atan2(ky-hy,kx-hx)/RAD-0)+WL.bang(mx,(hy+ky)/2,w?46:36);
  g+=WL.hot("res","Resistor, 20,000 ohms",S.res?`<rect x="${rx}" y="${y-14}" width="${200*ts}" height="28" rx="8" fill="none" stroke="var(--muted)" stroke-width="1.4" stroke-dasharray="5 5"/>`:resOnBench(rx,y,ts),[rx-8,y-26,200*ts+16,52])+WL.hot("sd","Screwdriver",S.bang>0?`<rect x="${dx}" y="${y-14}" width="${200*ts}" height="28" rx="8" fill="none" stroke="var(--muted)" stroke-width="1.4" stroke-dasharray="5 5"/>`:`<ellipse cx="${dx+100*ts}" cy="${y+16}" rx="${100*ts}" ry="4" fill="url(#rAO)"/>`+driver(dx,y,ts),[dx-8,y-26,200*ts+16,52]);return g},
 tap(p,S){if(p==="res"){S.res=!S.res;S.from=S.q;S.say=S.res?S.q>1?"res":"idle":""}else if(p==="sd"){S.res=false;if(S.q>40){S.bang=1.3;S.q=0;S.pit=true;S.did.bang=1;S.say="bang"}else S.say="none"}else if(p.startsWith("d:")){S.dial=p.slice(2);S.say=""}else if(p==="dial"){const D=WL.MM.dial.map(d=>d[0]).filter(k=>k!=="off");S.dial=D[(D.indexOf(S.dial)+1)%D.length];S.say=""}},
 frame(S,W,dt){let m=false;if(S.bang>0){S.bang-=dt;m=S.bang<=0}if(S.res&&S.q>0){S.q*=Math.exp(-dt/TAU);if(S.q<.5){S.q=0;S.say="empty";if(S.from>300){S.did.res=1;setTimeout(()=>W.hear("go",{}))}}m=true}if(m)W.draw()},
 note(S){const v=S.q>40;return S.say==="bang"?"All of it at once, hundreds of amps for a moment. The terminal is burnt, and the can may be hurt inside.":S.say==="res"?"The resistor lets it out slowly, with 0.02 A at the most. Watch the volts.":S.say==="empty"?"<b>0 V.</b> Now it's empty. Do the same from C to FAN, then you can pull the wires.":S.say==="none"?"It's empty already. Nothing happens.":S.say==="idle"?"It's empty already.":
  S.dial==="v"?"<b>0 V</b> on AC volts. But what a capacitor keeps is DC.":S.dial==="dc"?v?`<b>${S.q.toFixed(0)} V DC</b>, with the power off. Whoever touches both terminals now gets all of it.`:"<b>0 V DC.</b> It's empty.":S.dial==="c"||S.dial==="o"?"Not with a charge on it: that can kill the meter. First read the volts.":"No current flows here. Read the volts."},
 btns:()=>[["chg","Charge it again"]],press(k,W){Object.assign(W.S,{q:Q0,res:false,say:"",bang:0});W.draw()},
 todo:[["The meter reads 0 on AC volts. Is the can empty? Turn the dial to <b>DC volts</b>.",W=>W.S.dial==="dc"&&W.S.q>300,["tap:d:dc"]],
  ["412 V, although the power is off.||Some use a <b>screwdriver</b> now. Press it.",W=>!!W.S.did.bang,["tap:sd","wait 1.5"]],
  ["That was loud.||Charge it again with the button above. Then press the <b>resistor</b>, and watch the volts until they are gone.",W=>!!W.S.did.res,["btn:chg","tap:res","wait 9"]]],
 end:"About seven seconds, without a bang. A tool for it is quickly made: a resistor of 15,000 to 20,000 ohms and at least 2 watts, with two insulated clips."});
/* ---------- the unit of steps 4 to 6: a dual can between a compressor and its fan ---------- */
const PARTS=`pa panel 10 40 Panel
ca cap 215 150 Run capacitor
cf cfan 385 20 Condenser fan
co comp 585 90 Compressor`,WIRES=`pa.L1 co.C bk
pa.L1 cf.BK bk
pa.L2 co.R rd
pa.L2 ca.C rd
ca.C cf.WH wh
cf.BN ca.FAN br
ca.HERM co.S bl`,SMALL="pa 10 20,cf 280 10,ca 170 230,co 280 290";
const unit=(st={},t=200)=>WL.board(PARTS,WIRES,{pa:{amps:30},...st},SMALL,{hold:78},t);
/* the same unit after its can has grown weak at work: it still runs, but at 35 µF this compressor wouldn't start */
const weak=k=>{const B=unit();B.key("ca").st.kh=k;B.changed();B.idle=5;B.run(60);B.idle=1;B.simT=0;B.msgs=[];return B};
const lim=u=>[u*.94,u*1.06],fx=v=>v>=9.95?v.toFixed(1):v.toFixed(2).replace(/0$/,"");
/* the slip under the bench: what is printed, how far off it may be, what the meter found */
const slip=(W,uh,uf)=>`<table class="wbSl"><thead><tr><th>Side</th><th>Printed</th><th>Good from – to</th><th>Measured</th></tr></thead><tbody>${[["HERM","ca.HERM",uh],["FAN","ca.FAN",uf]].map(([n,k,u])=>{const r=W.got("c","ca.C",k),[a,b]=lim(u),ok=r&&r.x>=a&&r.x<=b;return `<tr><th>C to ${n}</th><td>${u} µF</td><td>${a.toFixed(1)} – ${b.toFixed(1)} µF</td><td>${r?`<b style="color:var(${ok?"--ok-t":"--bad-t"})">${fx(r.x)} µF ${ok?"✓":"✗"}</b>`:"–"}</td></tr>`}).join("")}</tbody></table>`;
const pulled=B=>{WX.mWire(B,"ca.HERM","co.S").off="a";WX.mWire(B,"cf.BN","ca.FAN").off="b";B.changed();return B};
const cold=WL.step({t:"Measure it, power off",make:()=>unit(),h:340,fn:"c",under:W=>slip(W,55,5),
 body:"<p>This is the sure way:</p><ol><li>Power off, proven dead, can emptied.</li><li>Take a photo of the wires. Then pull the wire off <b>HERM</b> and the one off <b>FAN</b>. If they stay on, the meter reads the windings as well.</li><li>Dial on <b>µF</b>, and read from <b>C</b> to each side.</li></ol>",
 btns:W=>[["a","Unit 1",!W.alt],["b","Unit 2",!!W.alt]],press(k,W){W.alt=k==="b";W.set(W.alt?pulled(unit({pa:{amps:30,on:false},ca:{kh:.87,kf:1.02}},0)):unit(),{fn:"c"})},
 todo:[["Switch the <b>power off</b>. The windings empty this can. Then read µF from <b>C</b> to <b>HERM</b>, with all the wires still on.",W=>!W.alt&&!WX.isOn(W.M.B)&&W.MT.fn==="c"&&WL.on("ca.C","ca.HERM")(W),["off","c ca.C ca.HERM"]],
  ["Nothing the meter can read, because the windings are connected too.||Press the <b>blue</b> wire, pull it off at <b>HERM</b>, and read again.",W=>!W.alt&&!!W.got("c","ca.C","ca.HERM",r=>r.x>1),["pull ca.HERM co.S ca.HERM","c ca.C ca.HERM"]],
  ["55 µF, as printed.||Now the small side: pull the <b>brown</b> wire off at <b>FAN</b>, and read from C to FAN.",W=>!W.alt&&!!W.got("c","ca.C","ca.FAN",r=>r.x>1),["pull cf.BN ca.FAN ca.FAN","c ca.C ca.FAN"]],
  ["Both sides are good.||Now <b>Unit 2</b> (button above). Its wires are off already. Read both sides.",W=>!!W.alt&&!!W.got("c","ca.C","ca.HERM")&&!!W.got("c","ca.C","ca.FAN"),["btn:b","c ca.C ca.HERM","c ca.C ca.FAN"]]],
 end:"The HERM side is 13% too low, so the whole can goes, although its fan side is good and the unit still ran this morning. And measure the new one before you fit it: a new one can be bad too."});

/* ---------- 5: while it runs ---------- */
const QF=2652,form=W=>{const a=WL.amp(W,"ca.HERM","co.S"),v=W.got("v","ca.C","ca.HERM",r=>r.x>50),box=(r,t,u)=>r?t:`<i>${u}</i>`,x=a&&v?QF*WL.amps(a)/v.x:0;return `<p class="wbFm">2,652 × ${box(a,a&&WL.amps(a).toFixed(1)+" A","amps in the blue wire")} ÷ ${box(v,v&&v.x.toFixed(0)+" V","volts C to HERM")} = ${x?`<b style="color:var(${x>=LO&&x<=HI?"--ok-t":"--bad-t"})">${x.toFixed(0)} µF ${x>=LO&&x<=HI?"✓":"✗"}</b>`:"<i>µF</i>"}</p>`};
const running=WL.step({t:"Measure it while it runs",make:()=>unit(),h:340,fn:"a",under:form,
 body:"<p>There is a faster way, without pulling a single wire. While the unit runs, the amps through the can and the volts across it give its µF away:</p><p><b>µF = 2,652 × A ÷ V</b></p><p>A is the current in the wire to <b>HERM</b>, V the voltage from <b>C</b> to <b>HERM</b>. Expect far more than 240 V there: the start winding of the running motor makes them.</p>",
 mathT:"Where 2,652 comes from",math:"<p>A capacitor in an AC circuit lets through I = 2 × π × f × C × V, where I is the current in amps, f the frequency in hertz, C the capacitance in farads and V the voltage across it.</p><p>Turned around, with C in microfarads and 60 Hz: 1,000,000 ÷ (2 × π × 60) = 2,652.</p>",
 btns:W=>[["a","Unit 1",!W.alt],["b","Unit 2",!!W.alt]],press(k,W){W.alt=k==="b";W.set(W.alt?weak(.64):unit(),{fn:"a"})},
 todo:[["The unit runs. Close the clamp around the <b>blue</b> wire from <b>HERM</b>.",W=>!W.alt&&!!WL.amp(W,"ca.HERM","co.S"),["a ca.HERM co.S"]],
  ["Now the volts, from <b>C</b> to <b>HERM</b>.",W=>!W.alt&&!!W.got("v","ca.C","ca.HERM",r=>r.x>50),["v ca.C ca.HERM"]],
  ["55 µF, as printed.||Do the same on <b>Unit 2</b>.",W=>!!W.alt&&!!WL.amp(W,"ca.HERM","co.S")&&!!W.got("v","ca.C","ca.HERM",r=>r.x>50),["btn:b","a ca.HERM co.S","v ca.C ca.HERM"]],
  ["Only 35 µF are left.||And what does the compressor draw? Close the clamp around its <b>black</b> wire.",W=>!!W.alt&&!!WL.amp(W,"pa.L1","co.C"),["a pa.L1 co.C"]]],
 end:"16.4 A. In Unit 1 it takes 14.7 A for the same work. So a weak can makes the compressor draw more and run hotter, long before anything stands still. For the fan side use the µF meter: only 0.7 A flows there, and a small error of the clamp counts for a lot."});

/* ---------- 6: a push ---------- */
const FANP=`pa panel 10 40 Panel
ca cap 235 190 Run capacitor
cf cfan 440 60 Condenser fan`,FANW=`pa.L1 cf.BK bk
pa.L2 ca.C rd
ca.C cf.WH wh
cf.BN ca.FAN br`;
const fan=(kf,on=true)=>WL.board(FANP,FANW,{pa:{amps:30,on},ca:{kf}},"pa 10 20,cf 270 20,ca 170 230",{hold:78},on?20:0);
const push=WL.step({t:"The fan that needs a push",make:()=>fan(.03),h:340,fn:"a",hum:true,
 each(W){const s=W.st("cf");s.h=Math.min(s.h||0,1)/* its overload waits until the learner is through */},
 body:"<p>The compressor runs, but its fan only hums. That's step 1 again: without a capacitor the field swings and doesn't turn. So there is a quick test. Give the blade a push with a <b>stick</b>, never with your hand.</p><ul><li>It <b>keeps running:</b> the start side is dead. That's the capacitor, its wire or the start winding.</li><li>It <b>doesn't move:</b> the bearing is stuck, so it's the motor.</li></ul>",
 btns:()=>[["push","Push the blade with a stick"],["new","Put in a new can"]],
 press(k,W){if(k==="push")WX.T.cfan.do[0][1](W.key("cf"),W.M.B);else{const c=W.key("ca");if(WX.isOn(W.M.B)){W.watch("Not while the power is on.");return}W.fresh=true;W.set(fan(1,false),{fn:"a"})}W.watch("")},
 todo:[["The fan hums and stands still. Close the clamp around its <b>black</b> wire.",W=>!!WL.amp(W,"pa.L1","cf.BK"),["a pa.L1 cf.BK"]],
  ["2.9 A, and its plate says 1.6 A.||Push the blade with the button above.",W=>Math.abs(W.st("cf").w)>.5,["btn:push","wait 6"]],
  ["It keeps running, so the motor isn't stuck.||Measure the can: <b>power off</b>, dial on <b>µF</b>, pull the <b>brown</b> wire off <b>FAN</b>, and read from C to FAN.",W=>!!W.got("c","ca.C","ca.FAN"),["off",'css:[data-fn="c"]',"pull cf.BN ca.FAN ca.FAN","c ca.C ca.FAN"]],
  ["Next to nothing.||Put in a <b>new can</b> (button above), and switch the <b>power on</b>.",W=>!!W.fresh&&WX.isOn(W.M.B)&&Math.abs(W.st("cf").w)>.6,["btn:new","on","wait 8"]]],
 end:"Now it starts by itself. The push was a test, not a repair: at the next start the fan would hum again, and a motor that hums gets hot until it burns out. Read its amps once more, too. With 1.5 A it hasn't been hurt."});
window.LESSON={id:"wire-caps",sec:"Wiring board",secHref:"/wiring/",title:"Run and start capacitors",lead:"x",steps:[why,label,emptyIt,cold,running,push],see:{intro:"",mount(){}},tryIntro:"",tasks:[],job:"",sources:[]};
})();
