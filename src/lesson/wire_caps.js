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
 o: uh uf its two sides, v the volts, tol how many percent it may be off, on what has been looked at (uf tol v t), hot its parts can be pressed, swell, burnt a pitted terminal, big: only µF and volts, in large print for a small can */
const blade=(x,y,n,c)=>Array.from({length:n},(_,i)=>{const X=x+(i-(n-1)/2)*8;return `<path d="M${X-3} ${y}V${y-22}l1.6 -3h2.8l1.6 3V${y}Z" fill="url(#r_chromeV)" stroke="#3a4146" stroke-width=".8"/><circle cx="${X}" cy="${y-17}" r="1.3" fill="#3a4146"/>${c?`<path d="M${X-3} ${y-20}l3 3 -2 3 4 2" stroke="#120d0a" stroke-width="2" fill="none"/>`:""}`}).join("");
/* where the leads and the wires go: the tips of the blades */
const TIP={HERM:[33,30],C:[75,38],FAN:[117,30]};
const can=(x,y,s,o)=>{const on=k=>(o.on||[]).includes(k),h=(k,n,b,r)=>o.hot?WL.hot("l:"+k,n,b,r):b,hl=(k,r)=>on(k)?`<rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" rx="4" fill="#ffe08a" opacity=".75"/>`:"",ink="#1d2327";
 let g=`<ellipse cx="80" cy="250" rx="78" ry="13" fill="url(#rAO)"/><path d="M10 66V232A65 17 0 0 0 140 232V66Z" fill="url(#r_alV)" stroke="#5f676d" stroke-width=".8"/><path d="M10 74A65 17 0 0 0 140 74V80A65 17 0 0 1 10 80Z" fill="#000" opacity=".14"/>`;
 g+=o.swell?`<path d="M10 66Q14 34 75 30Q136 34 140 66A65 17 0 0 1 10 66Z" fill="url(#r_alF)" stroke="#5f676d" stroke-width="1"/><path d="M24 54Q40 38 74 36" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="3" stroke-linecap="round"/>`:`<ellipse cx="75" cy="66" rx="65" ry="17" fill="url(#r_alF)" stroke="#5f676d" stroke-width="1"/><ellipse cx="75" cy="67.5" rx="58" ry="13.5" fill="none" stroke="#5f676d" stroke-opacity=".5" stroke-width="1.2"/>`;
 const up=o.swell?-14:0,tm=`${hl("t",[8,4,134,72])}<g transform="translate(0 ${up})">${[[33,58,3],[117,58,2],[75,69,4]].map(([X,Y,n])=>`<ellipse cx="${X}" cy="${Y}" rx="${n*4+5}" ry="5.4" fill="#5c2318" stroke="#2a0f08" stroke-width=".8"/>${blade(X,Y,n,o.burnt&&X<100)}`).join("")}${T(33,27,"HERM",13,on("t")?ink:"")}${T(75,37,"C",14,on("t")?ink:"")}${T(117,27,"FAN",13,on("t")?ink:"")}</g>`;
 g+=h("t","Terminals C, HERM and FAN",tm,[6,2,138,84]);
 g+=`<path d="M10 98A65 17 0 0 0 140 98V214A65 17 0 0 1 10 214Z" fill="#f7f5ee"/><path d="M10 98A65 17 0 0 0 140 98V214A65 17 0 0 1 10 214Z" fill="url(#rGlass)" opacity=".3"/>${T(75,132,"DUAL RUN CAPACITOR",10.5,"#3b4449")}`;
 g+=h("uf",`${o.uh} and ${o.uf} microfarads`,hl("uf",[18,137,114,31])+T(75,163,`${o.uh}/${o.uf} µF`,o.big?29:27,ink),[14,136,122,33])+(o.big?T(75,196,`${o.v} VAC`,27,ink):h("tol",`Plus or minus ${o.tol||6} percent`,hl("tol",[42,169,66,23])+T(75,187,`±${o.tol||6}%`,18,ink),[38,169,74,23])+h("v",`${o.v} volts AC`,hl("v",[16,193,118,23])+T(75,210,`${o.v} VAC  50/60 Hz`,14.5,ink),[14,193,122,25]));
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
/* the resistor clipped on two terminals: p the red clip, q the black one, y how high its body hangs */
const resOn=(p,q,y)=>{const [a,b]=p,[c,d]=q,m=(a+c)/2,s=a<c?1:-1;return `<path d="M${a} ${b}C${a-34*s} ${b-4} ${m-74*s} ${y+16} ${m-36*s} ${y}M${c} ${d}C${c+34*s} ${d-4} ${m+74*s} ${y+20} ${m+36*s} ${y}" fill="none" stroke="#8b9399" stroke-width="3"/>${cement(m,y)}<circle cx="${a}" cy="${b}" r="5" fill="#c0281c" stroke="#4a0d06"/><circle cx="${c}" cy="${d}" r="5" fill="#23282b" stroke="#000"/>`};
const driver=(x,y,s,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M0 -4L6 -3H104V3H6L0 4Z" fill="url(#r_chromeH)" stroke="#23282b" stroke-width=".8"/><path d="M104 -7Q112 -13 124 -12H184Q200 -12 200 0T184 12H124Q112 13 104 7Z" fill="url(#r_redH)" stroke="#4a0d06" stroke-width="1"/><path d="M126 -5H186M126 1H190M126 7H186" stroke="#000" stroke-opacity=".28" stroke-width="2.4" stroke-linecap="round"/><path d="M124 -9H182" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/></g>`;
const Q0=412,TAU=1.1,DCV=S=>S.dial==="dc"?S.q<10?S.q.toFixed(1):S.q.toFixed(0):S.dial==="v"?"0.0":"---";
const emptyIt=WL.scene({t:"Empty it first",label:"A capacitor with a charge, a meter, a resistor and a screwdriver",
 body:"<p>A capacitor keeps its charge like a tank. When a unit switches off, the windings normally empty it. But if a wire, a winding or the overload is <b>open</b>, there is no way out, and the volts stay for a long time.</p><p>So after the power is off and proven dead, the can comes next: <b>measure, empty, measure again</b>.</p>",
 mathT:"Why it takes a few seconds",math:"<p>t = R × C, where R is the resistance in ohms, C the capacitance in farads and t the time in seconds until about a third (37%) of the volts is left.</p><p>20,000 Ω × 0.000055 F = 1.1 s. After five times that, 5.5 s, less than 1% is left.</p><p>The energy is ½ × C × V²: ½ × 0.000055 × 412² = 4.7 joules, as much as a one-pound hammer that falls 3½ ft.</p>",
 S:()=>({dial:"v",q:Q0,res:false,bang:0,pit:false,say:"",did:{}}),box:w=>w?[760,470]:[452,412],
 draw(S,W,w){const up=w?20:28,L=CM(w,up),[X,Y,s]=L.can,p=k=>[X+TIP[k][0]*s,Y+TIP[k][1]*s],[hx,hy]=p("HERM"),[kx,ky]=p("C"),mx=(hx+kx)/2,y=w?440:376,ry=w?17:15,
   rx=w?96:14,dx=w?432:236,ts=w?1.05:.98;
  let g=can(X,Y,s,{uh:55,uf:5,v:440,burnt:S.pit})+WL.mm(...L.mm,{dial:S.dial,n:DCV(S),u:S.dial==="dc"||S.dial==="v"?"V":"",tag:S.dial==="dc"?"DC":S.dial==="v"?"AC":"",hot:true})+leads(w,"C","HERM",up);
  if(S.res)g+=resOn([hx,hy],[kx,ky],ry);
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
 end:"More than 16 A. In Unit 1 it takes 14.6 A for the same work. So a weak can makes the compressor draw more and run hotter, long before anything stands still. For the fan side use the µF meter: only 0.7 A flows there, and a small error of the clamp counts for a lot."});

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
/* ---------- a compressor start, worked out in steps of 0.002 s by the rules of the Wiring Board ----------
 o: uF the run capacitor (0: open), kit "no" | "ok" | "weld", dp how much more pressure on one side than on the other in psi, V the volts.
 Gives lists over the time: w the speed, il the line, ia the start winding in amps, va the volts across the start winding, vc across the run capacitor, open: when the relay opens (null: never), runs, and end, what it takes once it has been running for a while */
const WORK=CMP({pd:259,ps:0})(1),TM=.4,DT=.002,KITU=97,OPENS=295,NS=Math.round(TM/DT),MEM={};
const runAt=(uF,V)=>{let a=.8,b=.999;for(let i=0;i<22;i++){const w=(a+b)/2;if(motor(COMP,w,V,uF).t>=WORK)a=w;else b=w}return {w:a,...motor(COMP,a,V,uF)}};
const start=o=>{const key=[o.uF,o.kit,o.dp,o.V].join();if(MEM[key])return MEM[key];const L=CMP({pd:o.dp,ps:0})(1),r={w:[],il:[],ia:[],va:[],vc:[],open:null};let w=0,out=false;
 for(let i=0;i<=NS;i++){const m=motor(COMP,w,o.V,o.uF+(o.kit==="no"||out&&o.kit!=="weld"?0:KITU));if(!out&&o.kit!=="no"&&m.va>=OPENS){out=true;r.open=i*DT}
  r.w.push(w);r.il.push(m.il);r.ia.push(m.ia);r.va.push(m.va);r.vc.push(m.vc);/* to get off the ground it has to overcome a bit more than to go on turning */if(w>0||m.t>L+COMP.rub)w=Math.max(0,w+(m.t-L)/COMP.J*DT)}
 r.runs=w>.85;r.end=r.runs?runAt(o.uF+(o.kit==="weld"?KITU:0),o.V):null;return MEM[key]=r};
/* a potential relay with its side cut open, 150 x 112. pull: how strong its coil is, 0 to 1. open: its contacts are apart, weld: they have melted together, arc: a spark */
const potRelay=(x,y,s,o)=>{const a=o.open?0:9,scr=(X,Y,n,d)=>`<rect x="${d>0?X-3:X-13}" y="${Y-6}" width="16" height="12" rx="2.5" fill="url(#r_brassV)" stroke="#4c3407" stroke-width=".8"/><circle cx="${X+d*3}" cy="${Y}" r="3.6" fill="url(#r_chromeV)" stroke="#3a4146" stroke-width=".7"/>${T(X-d*13,Y+5.5,n,15,"#fff")}`,win="M30 10H120Q126 10 126 16V96Q126 102 120 102H30Q24 102 24 96V16Q24 10 30 10Z";
 let g=`<ellipse cx="78" cy="114" rx="74" ry="7" fill="url(#rAO)"/><path d="M0 0L8 -8H158L150 0Z" fill="url(#r_blackH)" stroke="#000" stroke-width=".8"/><path d="M150 0L158 -8V104L150 112Z" fill="#14181b" stroke="#000" stroke-width=".8"/><rect width="150" height="112" rx="5" fill="url(#r_blackF)" stroke="#000" stroke-width="1"/><path d="${win}" fill="#15191c"/><path d="${win}" fill="none" stroke="#dfe4e7" stroke-width="2.2"/>`;
 /* the coil lies on its side, its iron core looks at the leaning plate */
 g+=`<path d="M24 28H40V34" fill="none" stroke="#d98a55" stroke-width="2.4"/><path d="M24 86H44V80" fill="none" stroke="#d98a55" stroke-width="2.4"/><rect x="33" y="53" width="44" height="9" fill="url(#r_galvH)" stroke="#2b3034" stroke-width=".7"/><rect x="35" y="32" width="32" height="50" fill="url(#r_cuV)" stroke="#4e200c" stroke-width=".8"/>${Array.from({length:9},(_,i)=>`<path d="M${38+i*3.2} 32V82" stroke="#4e200c" stroke-opacity=".5" stroke-width="1"/>`).join("")}<rect x="31" y="28" width="5" height="58" rx="1.5" fill="#efe6cf" stroke="#4c3407" stroke-width=".6"/><rect x="66" y="28" width="5" height="58" rx="1.5" fill="#efe6cf" stroke="#4c3407" stroke-width=".6"/>`;
 if(o.pull>.04)g+=[17,25,33].map((q,i)=>`<path class="lsFlow" d="M71 ${57.5-q*.5}C${80+i*4} ${50-q} ${40-i*4} ${50-q} 31 ${57.5-q*.5}" fill="none" stroke="#6cb2ff" stroke-width="${r1(.8+1.7*o.pull)}" stroke-dasharray="5 5" opacity="${r1(.25+.7*o.pull)}"/>`).join("");
 g+=`<path d="M85 64l4 -5 4 9 4 -9 4 9 4 -9 4 9 3 -4h12" fill="none" stroke="#c9ced1" stroke-width="1.6"/><path d="M80 90C70 97 54 98 24 87" fill="none" stroke="#c98a4a" stroke-width="3"/>`;
 g+=`<path d="M126 28H112" stroke="#d9a032" stroke-width="4.4"/><rect x="104" y="18" width="7" height="20" rx="1.5" fill="url(#r_chromeV)" stroke="#3a4146" stroke-width=".7"/>`;
 g+=`<g transform="rotate(${a} 81 90)"><rect x="77" y="17" width="8" height="75" rx="2" fill="url(#r_galvV)" stroke="#23282b" stroke-width=".9"/><circle cx="89" cy="30" r="5.4" fill="url(#r_chromeV)" stroke="#3a4146" stroke-width=".8"/></g><circle cx="81" cy="90" r="4" fill="url(#r_brassV)" stroke="#4c3407" stroke-width=".8"/>`;
 if(o.weld)g+=`<path d="M97 22Q103 26 105 21L106 36Q101 32 96 36Q93 28 97 22Z" fill="#c9752a" stroke="#4e200c" stroke-width=".9"/>`;if(o.arc)g+=`<g transform="translate(98 28)"><circle r="13" fill="url(#wsBang)"/><path d="M-6 -4L0 2L-2 -7L3 -1L6 -8L5 3L9 6L2 6L-1 11L-3 5L-9 5Z" fill="#fff6bf"/></g>`;
 return `<g transform="translate(${x} ${y}) scale(${s})">${g}${scr(0,28,"5",-1)}${scr(0,86,"2",-1)}${scr(150,28,"1",1)}</g>`};
/* a small display with a word above it */
const lcd=(x,y,w,name,v,u,bad,z=17)=>`${T(x+w/2,y-6,name,z>16?12.5:11,"var(--muted)")}<rect x="${x}" y="${y}" width="${w}" height="${z+13}" rx="6" fill="#0b0d0f"/><rect x="${x+3}" y="${y+3}" width="${w-6}" height="${z+7}" rx="3.5" fill="${bad?"#ffd0c4":"url(#wsLcd)"}"/><text x="${x+w/2}" y="${y+z+4}" style="font:700 ${z}px var(--mono),monospace;text-anchor:middle;fill:${bad?"#8c1c0c":"#1b211c"}">${v}<tspan style="font:700 ${z-3}px var(--display),sans-serif" dx="4">${u}</tspan></text>`;
/* where everything stands: m the motor and its scale, re the relay, sc and ru the two cans, l1 l2 the lines, ys the way of the start wire, ch the chart, tr the handle for the time, go the start button */
const RIG=w=>w?{m:[146,152,1.08],re:[370,72,1],sc:[538,56,1.06],ru:[640,56,1.06],l1:330,l2:738,ys:206,yb:246,top:30,lc:[[330,276,104],[444,276,128],[582,276,159]],ch:[60,352,678,84],tr:462,z:17,go:[90,290,112,30]}
 :{m:[74,82,.6],re:[200,46,.74],sc:[328,34,.72],ru:[388,34,.72],l1:178,l2:443,ys:142,yb:168,top:16,lc:[[6,212,120],[136,212,136],[282,212,164]],ch:[36,264,396,84],tr:374,z:15,go:[14,160,120,30]};
const rigNow=S=>start({uF:S.uF,kit:S.kit,dp:S.dp,V:S.V}),rigAt=S=>{const r=rigNow(S),i=Math.min(NS,Math.round((S.t||0)/DT));return {i,w:r.w[i],il:r.il[i],ia:r.ia[i],va:r.va[i],vc:r.vc[i],kitIn:S.kit==="weld"||S.kit==="ok"&&(r.open===null||i*DT<=r.open),drawn:r.open!==null&&i*DT>r.open}};
/* its field, drawn small enough that the strongest one stays inside the motor */
const fld=f=>({...f,em:f.em*.72,ea:f.ea*.72});
const ZERO={i:0,w:0,il:0,ia:0,va:0,vc:0,kitIn:true,drawn:false};
const rig=(S,w)=>{const L=RIG(w),[mx,my,ms]=L.m,R=120*ms,on=S.on,q=on?rigAt(S):ZERO,r=rigNow(S),kit=S.kit!=="no",[ex,ey,es]=L.re,[sx,sy,ss]=L.sc,[ux,uy,us]=L.ru,W5=w?5:3.6,
  pin=a=>[mx+R*Math.sin(a*RAD),my-R*Math.cos(a*RAD)],C=pin(52),Sp=pin(90),P=pin(128),y5=ey+28*es,y2=ey+86*es,re1=[ex+153*es,y5],s1=sx+25*ss,s2=sx+55*ss,u1=ux+25*us,u2=ux+55*us,xn=L.l1+(w?14:8),up=(sx+80*ss+ux)/2-(w?0:1),hot=on&&q.kitIn&&kit;
 const f=on?fld(motor(COMP,q.w,S.V,S.uF+(hot?KITU:0))):null,wS=on&&(S.uF||hot);
 const L1=`M${L.l1} 0V${C[1]}H${C[0]+6}`,L15=`M${L.l1} ${C[1]}V${y5}H${ex-6}`,SS=`M${Sp[0]+6} ${Sp[1]}H${xn}V${y2}H${ex-6}`,SR=`M${xn} ${y2}V${L.ys}H${up}V${L.top}H${u1}V${uy+4}`,RC=`M${re1[0]+6} ${y5}H${(re1[0]+sx)/2+(w?8:6)}V${L.top}H${s1}V${sy+4}`,CC=`M${s2} ${sy+4}V${L.top-(w?14:9)}H${L.l2}`,UC=`M${u2} ${uy+4}V${L.top}H${L.l2}`,L2=`M${L.l2} 0V${L.yb}H${P[0]+34*(w?1:.7)}V${P[1]}H${P[0]+6}`;
 let g=cw(L2,"rd",W5)+cw(UC,"rd",W5)+(kit?cw(CC,"rd",W5)+cw(RC,"or",W5)+cw(L15,"bk",W5):"")+cw(L1,"bk",W5)+cw(SR,"bl",W5)+cw(kit?SS:`M${Sp[0]+6} ${Sp[1]}H${xn}V${y2}`,"bl",W5);
 if(on)g+=flow(L1)+flow(L2)+(S.uF||hot?flow(`M${Sp[0]+6} ${Sp[1]}H${xn}V${y2}`):"")+(S.uF?flow(SR)+flow(UC):"")+(hot?flow(`M${xn} ${y2}H${ex-6}`)+flow(RC)+flow(CC):"");
 const node=(x,y)=>`<circle cx="${x}" cy="${y}" r="${w?5:3.8}" fill="url(#r_brassV)" stroke="#4c3407" stroke-width=".9"/>`;g+=node(L.l2,L.top)+(kit?node(L.l2,L.top-(w?14:9))+node(L.l1,C[1])+node(xn,y2):"");
 g+=`<g transform="translate(${mx} ${my}) scale(${ms})">${cutMotor({ang:S.ang||0,q:S.q||.7,f,cap:wS})}</g>`;
 g+=[[C,"C"],[Sp,"S"],[P,"R"]].map(([[X,Y],n])=>`<rect x="${X-3}" y="${Y-(w?5:4)}" width="${w?12:9}" height="${w?10:8}" rx="2" fill="url(#r_brassV)" stroke="#4c3407" stroke-width=".8"/>${T(X+(w?3:2),n==="R"?Y+(w?20:16):Y-(w?10:8),n,w?15:12.5)}`).join("");
 const pull=on?Math.min(1,q.va/OPENS):0,[gx,gy,gw,gh]=L.go;
 g+=WL.hot("go",on?"Start it again":"Start it",`<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="7" fill="url(#r_whiteF)" stroke="#5c646a" stroke-width="1.2"/><circle cx="${gx+18}" cy="${gy+gh/2}" r="10" fill="#14181a"/><circle cx="${gx+18}" cy="${gy+gh/2}" r="8" fill="${on?"#46c574":"#2a7d49"}" stroke="#0d3a20" stroke-width="1"/><path d="M${gx+13} ${gy+gh/2-3}a6 6 0 0 1 9 -1" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/>${T(gx+(gw+26)/2,gy+gh/2+6,"START",16,"#14181a")}`,[gx-6,gy-7,gw+12,gh+14]);
 g+=kit?potRelay(ex,ey,es,{pull,open:on&&q.drawn&&S.kit==="ok",weld:S.kit==="weld",arc:on&&S.kit==="ok"&&r.open!==null&&q.i*DT>r.open&&q.i*DT<r.open+.012})+art("scap",sx,sy,ss,{})+(S.kit==="weld"&&S.done&&r.runs?burst(sx+40*ss,sy+26*ss,ss):"")
  :`<rect x="${ex}" y="${ey}" width="${150*es}" height="${112*es}" rx="8" fill="none" stroke="var(--muted)" stroke-width="1.4" stroke-dasharray="6 6"/><rect x="${sx+8*ss}" y="${sy+14*ss}" width="${64*ss}" height="${94*ss}" rx="8" fill="none" stroke="var(--muted)" stroke-width="1.4" stroke-dasharray="6 6"/>${T(ex+75*es,ey+52*es,"NO",w?15:12.5,"var(--muted)")}${T(ex+75*es,ey+52*es+(w?18:15),"START KIT",w?15:12.5,"var(--muted)")}`;
 g+=art("cap1",ux,uy,us,{uf:S.uF||55,swell:!S.uF});
 if(w)g+=T(ex+75,ey-17,"POTENTIAL RELAY",12.5,kit?"var(--muted)":"transparent")+T(sx+40*ss,sy+126*ss,"START CAPACITOR",12.5,kit?"var(--muted)":"transparent")+T(ux+40*us,uy+126*us,"RUN CAPACITOR",12.5,"var(--muted)");
 g+=T(L.l1+(w?-9:-6),w?15:12,"L1",w?15:12.5,"","end")+(w?T(L.l2+6,14,"L2",15,"","start"):T(L.l2-7,L.yb-7,"L2",12.5,"","end"));
 const [a,b,c]=L.lc,z=L.z;g+=lcd(...a,"SPEED",(q.w*100).toFixed(0),"%",false,z)+lcd(...b,"LINE",on?q.il.toFixed(q.il<99.5?1:0):"0","A",on&&!r.runs,z)+lcd(...c,"START WINDING",on?q.ia.toFixed(1):"0","A",q.ia>20&&q.w>.85,z);
 /* the chart: volts across the start winding, where the relay's coil sits, over the time */
 const [hx,hy,hw,hh]=L.ch,top=460,X=t=>r1(hx+hw*t/TM),Y=v=>r1(hy+hh-hh*Math.min(v,top)/top),n=on?Math.round((S.far||0)/DT):0,pts=r.va.slice(0,n+1).map((v,i)=>`${i?"L":"M"}${X(i*DT)} ${Y(v)}`).join("");
 g+=`<rect x="${hx}" y="${hy}" width="${hw}" height="${hh}" fill="var(--paper)" stroke="var(--panel-edge)"/>${[0,200,400].map(v=>`${v&&v<400?`<path d="M${hx} ${Y(v)}h${hw}" stroke="var(--panel-edge)"/>`:""}${T(hx-6,Y(v)+4,v,w?12.5:11.5,"var(--muted)","end")}`).join("")}${T(hx,hy-7,w?"VOLTS ACROSS THE START WINDING"+(kit?" AND THE RELAY'S COIL":""):"VOLTS ACROSS THE START WINDING",w?12.5:11.5,"var(--muted)","start")}`;
 if(kit)g+=`<path d="M${hx} ${Y(OPENS)}h${hw}" stroke="var(--brass)" stroke-width="1.6" stroke-dasharray="7 5"/>${T(hx+hw-6,Y(OPENS)+(w?15:14),"295 V: IT OPENS",w?12.5:11.5,"var(--muted)","end")}`;
 if(on)g+=`<path d="${pts}" fill="none" stroke="var(--cold)" stroke-width="2.4" stroke-linejoin="round"/><path d="M${X(S.t)} ${hy}V${hy+hh}" stroke="var(--ink)" stroke-width="1.2"/><circle cx="${X(S.t)}" cy="${Y(q.va)}" r="5" fill="var(--cold)" stroke="var(--paper)" stroke-width="2"/><g>${(()=>{const x=X(S.t),e=x>hx+hw-70,y=Y(q.va);return `<g style="paint-order:stroke;stroke:var(--paper);stroke-width:4px;stroke-linejoin:round">${T(x+(e?-10:10),y<hy+24?y+19:y-8,q.va.toFixed(0)+" V",w?14:13,"",e?"end":"start")}</g>`})()}</g>`;
 g+=WL.track("t",{x:hx,y:L.tr,w:hw,min:0,max:TM,step:DT,v:Math.round((S.t||0)*1000)/1000,name:"Time since the start, in seconds",text:(S.t||0).toFixed(3)+" seconds",ticks:[0,.1,.2,.3,.4].map(v=>[v,v===.4?"0.4 s":v?v.toFixed(1):"0"]),z:13});return g};
/* what is left of a start capacitor that stayed in */
const burst=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="0" rx="26" ry="8" fill="#0b0d0f"/><path d="M-24 -2Q-30 -16 -18 -22Q-16 -10 -8 -8Q-4 -24 6 -26Q4 -12 14 -10Q22 -22 26 -14Q22 -6 25 0Q10 10 -6 8Q-20 8 -24 -2Z" fill="#c9a26a" stroke="#4c3407" stroke-width="1"/><path d="M-26 4Q-32 30 -27 46Q-24 52 -21 44Q-20 24 -18 8ZM20 6Q22 24 24 34Q28 38 29 30Q30 14 26 2Z" fill="#7a4a22" stroke="#3b2208" stroke-width=".8"/><path d="M-10 -22q-8 -12 0 -22q8 -10 0 -20M8 -26q8 -10 0 -20q-8 -10 2 -20" fill="none" stroke="var(--muted)" stroke-width="4" stroke-linecap="round" opacity=".45"/></g>`;
/* it runs 25 times slower than it is: the time goes on, the rotor turns, the field goes round. A hand on the handle stops the clock */
const SLOW=25,rigFrame=(S,W,dt,svg)=>{if(!S.on)return;const h=Math.min(dt,.05);if(S.play){S.t=Math.min(TM,S.t+h/SLOW);S.far=Math.max(S.far||0,S.t);if(S.t>=TM){S.play=false;S.done=true}}
 const q=rigAt(S),run=S.play||S.t>=TM;if(run&&!WL.calm){S.q=((S.q||0)+2*Math.PI*60*h/SLOW)%(2*Math.PI);S.ang=((S.ang||0)+q.w*21600*h/SLOW)%360}
 S.z=(S.z||0)+dt;if(S.play&&S.z>.07||S.done&&!S.shown){S.z=0;S.shown=S.done;W.draw();W.hear("go",{})}
 if(run)spin(svg,{ang:S.ang||0,q:S.q||.7,f:fld(motor(COMP,q.w,S.V,S.uF+(q.kitIn&&S.kit!=="no"?KITU:0)))})};
const RBOX=w=>w?[760,496]:[452,410],rigGo=S=>Object.assign(S,{on:true,play:!0,t:0,far:0,done:false,shown:false,ang:S.ang||0,q:S.q||.7}),rigOff=S=>Object.assign(S,{on:false,play:false,t:0,far:0,done:false,shown:false});
const rigSay=S=>{const r=rigNow(S),q=S.on?rigAt(S):null,s=S.on?`<b>${S.t.toFixed(2)} s.</b> `:"",A=v=>v.toFixed(0)+" A";if(!S.on)return S.dp>100?`The power is off. ${S.dp} psi more on one side still push against the piston.`:"The power is off, and the pressures are equal.";
 if(!r.runs)return `${s}It hums. ${A(q.il)} flow, and nothing turns: the pull is too weak. After some seconds its overload opens.`;
 if(S.kit==="no")return s+(q.w<.85?"It comes up to speed.":"It runs.");
 if(r.open!==null&&S.t>=r.open-.001&&S.t<=r.open+.02){const p=(r.w[Math.round(r.open/DT)]*100).toFixed(0);return S.kit==="weld"?`${s}At 295 V the coil pulls, but the contacts have melted together and stay closed.`:`${s}At 295 V the coil has pulled the iron over, and the contacts are open. The rotor was at ${p}% of its speed.`}
 if(q.kitIn&&q.w<.85&&!q.drawn)return `${s}The start capacitor is in: ${S.uF+KITU} µF instead of ${S.uF} give a strong pull.`;
 return S.kit==="weld"?`${s}It runs, but the start capacitor is still in. ${A(q.ia)} flow through the start winding, more than three times what it's made for.`:q.w<.85?`${s}The start capacitor is out. The run capacitor does the rest.`:`${s}It runs, ${A(q.ia)} in the start winding. The coil gets ${q.va.toFixed(0)} V now and holds the contacts open.`};
const kitStep=WL.scene({t:"Start capacitor and its relay",label:"A compressor motor cut open with its run capacitor, a start capacitor and a relay, and the first 0.4 seconds of a start",
 body:"<p>A compressor that was off for only a minute has to start against pressure. A <b>start capacitor</b> gives it a strong push, but only for a moment. Then the <b>potential relay</b> takes it out: the faster the motor turns, the more volts its start winding makes, and the relay's coil sits across it.</p>",
 mathT:"What the relay needs",math:"<p>Each potential relay has three numbers of its own: the volts at which it opens (pickup), the volts at which it falls back (dropout), and the most its coil can stand for good. This one opens at 295 V and falls back at 65 V. So take the relay the compressor's maker names, not just one that fits the holes.</p>",
 S:()=>({uF:55,kit:"no",dp:259,V:240,t:0,did:{}}),keep:[2,3],box:RBOX,draw:(S,W,w)=>rig(S,w),note:rigSay,frame(S,W,dt,svg){rigFrame(S,W,dt,svg);if(S.on&&S.t>.1)S.did[S.kit]=1},
 slide(k,v,S){if(!S.on)rigGo(S);S.play=false;S.t=v;S.far=Math.max(S.far||0,v);if(v>=TM)S.done=true;const r=rigNow(S);if(S.did.ok&&S.kit==="ok"&&r.open!==null&&v>=r.open-.001&&v<=r.open+.02)S.did.saw=1},tap(p,S){if(p==="go")rigGo(S)},
 btns:W=>[["no","No kit",W.S.kit==="no"],["ok","Start kit",W.S.kit==="ok"],["weld","Kit with a stuck relay",W.S.kit==="weld"]],
 press(k,W){rigOff(W.S);W.S.kit=k;W.draw()},
 todo:[["The unit was off for only a minute, and there is no start kit. Press <b>START</b> under the motor. You see it 25 times slower.",W=>!!W.S.did.no,["tap:go","wait 3.4"]],
  ["It hums, and nothing turns.||Now with the <b>start kit</b> (button above). Then <b>START</b> again.",W=>!!W.S.did.ok&&W.S.done,["btn:ok","tap:go","wait 11"]],
  ["Up to speed in a fifth of a second.||Slide the time back to the moment when the relay <b>opens</b>.",W=>!!W.S.did.saw,["slide:t .144"]],
  ["Now a relay whose contacts have <b>melted together</b> (button above). <b>START</b>.",W=>!!W.S.did.weld&&W.S.done,["btn:weld","tap:go","wait 11"]]],
 end:"27 A in a start winding that takes 8 A. The start capacitor can't stand that either: within seconds it gets hot and bursts. So when you find a burst start capacitor, never change it alone. Look at the relay that should have taken it out."});
/* ---------- See it: the same start, with everything that can be wrong ---------- */
const upAt=r=>r.w.findIndex(w=>w>.95*r.w[NS])*DT,need=S=>CMP({pd:S.dp,ps:0})(1)+COMP.rub;
const see=WL.lab({intro:"The first moment of a compressor, 25 times slower than it is. Give it another capacitor, a start kit, pressure to push against or a weak supply, and see if it gets off the ground, and what that costs once it runs.",label:"A compressor motor cut open with its run capacitor, a start kit, and the first 0.4 seconds of a start",
 S:()=>({uF:55,kit:"no",dp:0,V:240,t:0}),keep:[2,3],box:RBOX,draw:(S,W,w)=>rig(S,w),note:rigSay,frame:rigFrame,slide(k,v,S){if(!S.on)rigGo(S);S.play=false;S.t=v;S.far=Math.max(S.far||0,v);if(v>=TM)S.done=true},tap(p,S){if(p==="go")rigGo(S)},pressed(k,S){rigGo(S)},
 sets:[["uF","Run capacitor",[[55,"55 µF, right"],[35,"35 µF, weak"],[0,"Dead"],[80,"80 µF, too big"]]],["kit","Start kit",[["no","None"],["ok","Start kit"],["weld","Its relay is stuck"]]],["dp","The gas",[[0,"Pressures equal"],[259,"259 psi apart"]]],["V","At the unit",[[240,"240 V"],[190,"190 V"]]]],
 reads(S){const no="–",N=["Pull, in % of the load","Up to speed in","First moment, line","The relay","Later at work: line","Start winding","Volts on the run capacitor"];if(!S.on)return N.map(n=>[n,no]);
  const r=rigNow(S),e=r.end,T0=motor(COMP,0,S.V,S.uF+(S.kit==="no"?0:KITU)).t/need(S)*100;
  return [[N[0],T0.toFixed(0)+"%",T0<100],[N[1],r.runs?upAt(r).toFixed(2)+" s":"it only hums",!r.runs],[N[2],r.il[0].toFixed(0)+" A"],[N[3],S.kit==="no"?no:S.kit==="weld"?"stays closed":r.open===null?"stays closed":`opens at ${r.open.toFixed(2)} s`,S.kit==="weld"||S.kit==="ok"&&r.open===null],
   [N[4],e?e.il.toFixed(1)+" A":no,!!e&&e.il>15.8],[N[5],e?e.ia.toFixed(1)+" A":no,!!e&&(e.ia>10||e.ia<1)],[N[6],e?S.uF?e.vc.toFixed(0)+" V":"none":no,!!e&&e.vc>440]]},
 tries:[["Off for only a minute","259 psi still push against the piston. The pull is less than half of what it takes, so it stands there and hums. After some minutes the pressures are equal, and it starts. That's why a thermostat or a control board makes it wait.",S=>{S.dp=259;rigGo(S)}],
  ["The same, with a start kit","152 µF instead of 55 make more than three times the pull. At about 80% of the speed the relay opens. From then on it runs as if the kit wasn't there: 8 A in the start winding.",S=>{S.dp=259;S.kit="ok";rigGo(S)}],
  ["The relay sticks","The compressor starts, so nobody notices at first. But 27 A stay in the start winding, and the start capacitor bursts. If it goes on like that, the winding burns.",S=>{S.dp=259;S.kit="weld";rigGo(S)}],
  ["A weak run capacitor","35 µF don't even start it with equal pressures. It would still run if it was running already.",S=>{S.uF=35;rigGo(S)}],
  ["A kit hides the weak capacitor","It starts again, and everybody is happy. But look at the line later at work: 16.4 A instead of 14.5. So always measure the run capacitor before you put in a kit.",S=>{S.uF=35;S.kit="ok";rigGo(S)}],
  ["The run capacitor is dead","The kit gets it going. But as soon as the relay opens, the start winding has no way left: 0 A. The run winding does it all alone, with 22 A on the line.",S=>{S.uF=0;S.kit="ok";rigGo(S)}],
  ["One size bigger can't hurt?","80 µF start it better, and then 12.5 A flow in a start winding that is made for 8 A. All day long. It gets hot and fails early.",S=>{S.uF=80;rigGo(S)}],
  ["The supply is weak","190 V are a fifth less. But the pull falls with the square of the volts, so more than a third of it is gone. It hums.",S=>{S.V=190;rigGo(S)}]]});
/* ---------- Try it ---------- */
const mix=l=>l.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),pct=(x,u)=>Math.round((x/u-1)*100);
/* a can that was just pulled out of a unit. S: uh uf tol v its label, kh kf how much is left of each side, q the charge on each side, red where the red lead is, dial, res, got what the meter has read */
const LAB=[[45,5,6,440],[35,5,6,370],[55,5,5,440],[40,7.5,5,370],[60,10,6,440],[50,5,5,440]],side=k=>k==="HERM"?"h":"f",capOf=(S,k)=>k==="HERM"?S.uh*S.kh:S.uf*S.kf,range=(S,k)=>{const u=k==="HERM"?S.uh:S.uf;return [u*(1-S.tol/100),u*(1+S.tol/100)]};
const loose=(S,w)=>{const up=w?20:28,L=CM(w,up),[X,Y,s]=L.can,p=k=>[X+TIP[k][0]*s,Y+TIP[k][1]*s],y=w?440:376,ts=w?1.05:.98,rx=w?300:128,q=S.q[side(S.red)],n=S.dial==="dc"?q<10?q.toFixed(1):q.toFixed(0):S.dial==="v"?"0.0":S.dial==="c"?q>=10||S.res?"---":fx(capOf(S,S.red)):"---";
 return can(X,Y,s,{...S})+WL.mm(...L.mm,{dial:S.dial,n,u:S.dial==="c"?"µF":/^(dc|v)$/.test(S.dial)?"V":"",tag:S.dial==="dc"?"DC":S.dial==="v"?"AC":"C-"+S.red,hot:true})+leads(w,"C",S.red,up)+(S.res?resOn(p(S.res),p("C"),w?17:15):"")
  +["HERM","FAN"].map(k=>WL.hot("t:"+k,"Red lead to "+k,"",[X+(TIP[k][0]-24)*s,Y+4*s,48*s,60*s])).join("")
  +WL.hot("res","Resistor, 20,000 ohms",S.res?`<rect x="${rx}" y="${y-14}" width="${200*ts}" height="28" rx="8" fill="none" stroke="var(--muted)" stroke-width="1.4" stroke-dasharray="5 5"/>`:resOnBench(rx,y,ts),[rx-8,y-26,200*ts+16,52])};
const looseSay=S=>{const k=S.red,q=S.q[side(k)],at=`From C to ${k}`;return S.dial==="c"?S.res?"The resistor is still on. Take it off, or the meter reads that as well.":q>=10?`There are still <b>${q.toFixed(0)} V</b> on this side. That can kill a meter. Go back to DC volts and empty it first.`:`${at}: <b>${fx(capOf(S,k))} µF</b>.`:S.dial==="dc"?q>=10?`${at}: <b>${q.toFixed(0)} V DC</b>.`:`${at}: <b>0 V DC</b>. Empty.`:S.dial==="v"?`${at}: 0 V on AC. A charge is DC.`:"That says nothing about a capacitor."};
const judge=WL.rounds({n:4,name:"Can",q:"",scene:{label:"A dual run capacitor on the bench, a meter and a resistor",box:w=>w?[760,470]:[452,412],draw:(S,W,w)=>loose(S,w),note:looseSay,keep:[1,3],
  frame(S,W,dt){const k=S.res;if(!k)return;const i=side(k);if(S.q[i]>0){S.q[i]*=Math.exp(-dt/(.02*capOf(S,k)));if(S.q[i]<.5)S.q[i]=0;W.draw()}}},
 make(i,used){if(!i)used.push(mix(["h","f","ok",WX.pick(["ok","hf"])]),mix(LAB),mix([1,1,1,0]));const k=used[0][i],[uh,uf,tol,v]=used[1][i],t=tol/100,bad=()=>1-t-WX.rnd(.04,.2),good=()=>1+WX.rnd(-.8,.5)*t,dead=()=>Math.random()<.5?WX.rnd(.01,.06):bad(),
   S={uh,uf,tol,v,kh:/h/.test(k)?bad():good(),kf:/f/.test(k)?dead():good(),q:{h:used[2][i]?WX.rnd(v*.55,v*1.1):0,f:0},red:"HERM",dial:"v",res:"",got:{}};
  const say=(S,n)=>{const [a,b]=range(S,n);return `C to ${n} reads ${fx(capOf(S,n))} µF, and ${a.toFixed(1)} to ${b.toFixed(1)} µF are allowed`};
  return {S,kind:"opts",ask:"This can comes out of a unit that was switched off a minute ago. Is it still good? Read its label and measure both sides.",q:"What do you say?",opts:[["ok","Both sides are good"],["h","HERM is too weak"],["f","FAN is too weak"],["hf","Both are too weak"]],hint:"DC volts first. If there are any, press the resistor. Then µF from C to HERM, and from C to FAN. The label says how far off they may be.",
   tap(p,S){if(p.startsWith("d:"))S.dial=p.slice(2);else if(p.startsWith("t:")){S.red=p.slice(2);if(S.res)S.res=S.red}else if(p==="res")S.res=S.res?"":S.red;else if(p==="dial"){const D=["v","dc","o","c","a"];S.dial=D[(D.indexOf(S.dial)+1)%D.length]}if(S.dial==="c"&&!S.res&&S.q[side(S.red)]<10)S.got[S.red]=1},
   right:(v,W)=>{const g=W.S.got;return !g.HERM||!g.FAN?`Measure ${!g.HERM&&!g.FAN?"both sides":g.HERM?"the FAN side":"the HERM side"} in µF first.`:v===k||`${say(W.S,"HERM")}. ${say(W.S,"FAN")}.`},
   way:()=>["tap:d:dc",...(S.q.h?["tap:res","wait 9","tap:res"]:[]),"tap:d:c","tap:t:FAN","tap:t:HERM",`css:[data-w="opt"][data-v="${k}"]`],why:W=>`${say(W.S,"HERM")}. ${say(W.S,"FAN")}. ${k==="ok"?"This one goes back in.":k==="hf"?"The whole can gets changed.":"One bad side is enough: the whole can gets changed."}`}},
 end:"Volts, empty, µF, label. Always in this order."});

/* what is left of the big side, worked out from amps and volts */
const work=WL.rounds({n:3,name:"Unit",h:360,fn:"a",
 make(i,used){if(!i)used.push(...mix([WX.rnd(.6,.76),WX.rnd(.95,1.03),WX.rnd(.8,.91)]));const x=55*used[i],A=W=>WL.amp(W,"ca.HERM","co.S"),V=W=>W.got("v","ca.C","ca.HERM",r=>r.x>50);
  return {B:weak(used[i]),kind:"num",unit:"µF",ask:"This unit runs, and it has to go on running. How many µF does the <b>HERM</b> side of its can have left?",q:"From C to HERM",hint:"µF = 2,652 × A ÷ V. The amps in the blue wire, the volts from C to HERM.",
   right(v,W){const a=A(W),q=V(W);if(!a||!q)return `Measure ${!a&&!q?"the amps in the blue wire and the volts from C to HERM":a?"the volts from C to HERM":"the amps in the blue wire"} first.`;const y=QF*WL.amps(a)/q.x;return Math.abs(v-y)<=1.5||(Math.abs(v-QF*q.x/WL.amps(a))<900?"Turn it around: divide by the volts.":`2,652 times the amps, divided by the volts: with ${WL.amps(a).toFixed(1)} A and ${q.x.toFixed(0)} V.`)},
   way:()=>["a ca.HERM co.S","v ca.C ca.HERM","num:"+x.toFixed(1)],why:W=>{const a=A(W),q=V(W),y=QF*WL.amps(a)/q.x;return `2,652 × ${WL.amps(a).toFixed(1)} A ÷ ${q.x.toFixed(0)} V = ${y.toFixed(0)} µF. The label says 55 ±6%, so ${y>=LO&&y<=HI?"it's good.":`${Math.abs(pct(y,55))}% are gone. Change it.`}`}}},
 end:"Two readings, one line of math, and no wire was pulled."});

/* a burst can, the plate of its unit, and four new ones on the shelf */
const SHELF=[
 {o:[45,5,440],ask:"This can is swollen. Press the one on the shelf that may take its place.",ok:[45,5,440],no:[[45,5,370,"Same µF, but it stands only 370 V. The old one was made for 440."],[40,5,440,"40 µF are not 45. The compressor would run on a weak can from the first day."],[45,7.5,440,"The big side fits. But the fan needs 5 µF, not 7.5."]]},
 {o:[35,5,370],ask:"The next one. It was made for 370 V. What may go in?",ok:[35,5,440],no:[[30,5,370,"The volts fit, the big side doesn't: 30 µF instead of 35."],[35,7.5,370,"The fan side doesn't fit: 7.5 µF instead of 5."],[40,5,440,"Bigger isn't better: more µF push more amps through the start winding."]]},
 {o:[45,5,440],plate:[40,5,370],ask:"Swollen as well, and it looks much newer than the unit. Somebody has changed it before. Look at the <b>plate of the unit</b> too.",ok:[40,5,440],no:[[45,5,440,"That's what somebody put in. The plate of the unit asks for 40 and 5 µF."],[45,5,370,"That's the size somebody put in. The plate of the unit asks for 40 and 5 µF."],[40,7.5,440,"40 is right, but the fan needs 5 µF, not 7.5."]]},
 {o:[60,10,440],ask:"The last one. Press the can that fits.",ok:[60,10,440],no:[[60,5,440,"The fan side has only half of what it needs."],[60,10,370,"Same µF, but it stands only 370 V."],[50,10,440,"50 µF are not 60."]]}];
const plate=(x,y,w,l,sw)=>`<rect x="${x}" y="${y}" width="${w}" height="66" rx="5" fill="url(#r_whiteF)" stroke="#5c646a" stroke-width="1.2"/>${[[7,7],[w-7,7],[7,59],[w-7,59]].map(([a,b])=>`<circle cx="${x+a}" cy="${y+b}" r="2.4" fill="#8b9399" stroke="#3a4146" stroke-width=".6"/>`).join("")}${T(x+w/2,y+19,"PLATE OF THE UNIT",sw?10:10.5,"#3b4449")}${T(x+w/2,y+38,`RUN CAP ${l[0]}/${l[1]} µF`,sw?13.5:15,"#1d2327")}${T(x+w/2,y+56,`${l[2]} V`,sw?13.5:15,"#1d2327")}`;
const shelf=(S,w)=>{const s=w?.94:.72,x0=w?202:5,dx=w?139:112,y=w?126:210,os=w?1.12:.72;let g=can(w?8:36,w?20:8,os,{uh:S.o[0],uf:S.o[1],v:S.o[2],swell:true,big:!w})+T(w?92:92,w?322:214,"THE OLD ONE",w?14:12.5,"var(--muted)")+(S.plate?plate(w?16:216,w?336:70,w?152:180,S.plate,false):"");
 const Y=y+262*s-6;g+=`<rect x="${x0-6}" y="${Y}" width="${w?560:446}" height="14" rx="3" fill="url(#wsWood)" stroke="#3b2a14" stroke-width="1"/>`;
 return g+S.l.map((c,i)=>WL.hot("c:"+c.k,`${c.d[0]} and ${c.d[1]} microfarads, ${c.d[2]} volts`,`${S.good===c.k?`<rect x="${x0+i*dx+4}" y="${y+6}" width="${150*s-8}" height="${262*s-12}" rx="14" fill="var(--ok)" opacity=".28"/>`:""}${can(x0+i*dx,y,s,{uh:c.d[0],uf:c.d[1],v:c.d[2],big:true})}`,[x0+i*dx+2,y+4,150*s-4,262*s-8])).join("")};
const fitCan=WL.rounds({n:4,name:"Can",scene:{label:"An old capacitor and four new ones on a shelf",box:w=>w?[760,414]:[452,412],draw:(S,W,w)=>shelf(S,w)},
 make(i,used){if(!i)used.push(...SHELF.slice(0,2),SHELF[2],SHELF[3]);const Q=used[i],l=mix([{d:Q.ok,ok:1},...Q.no.map(d=>({d,why:d[3]}))]).map((c,k)=>({...c,k:"abcd"[k]})),g=l.find(c=>c.ok);
  return {S:{o:Q.o,plate:Q.plate,l,good:""},kind:"press",ask:Q.ask,way:()=>["tap:c:"+g.k],wrong:"c:"+l.find(c=>!c.ok).k,hint:"The µF of both sides the same, the volts the same or higher.",
   right({p},W){const c=l.find(c=>"c:"+c.k===p);if(!c)return "Press a can on the shelf.";if(!c.ok)return c.why;W.S.good=c.k;W.draw();return true},
   why:Q.plate?"The plate counts, not what somebody has put in. 440 V instead of 370 is fine: a can that stands more volts isn't stressed as much.":Q.ok[2]>Q.o[2]?"Same µF on both sides. The higher volts don't matter: 440 V says what it can stand, not what it gives.":"Same µF on both sides, and the same volts."}},
 end:"µF the same, volts the same or higher. And it has to fit into its strap."});

/* something to wire: a new fan motor with four leads and a small can of its own */
const has=(B,k,t)=>{const id=B.key(k).id;return B.wires.some(w=>!w.off&&(w.a.p===id&&w.a.t===t||w.b.p===id&&w.b.t===t))},A1=v=>v.toFixed(1)+" A",onRun=(B,s)=>{WX.jOn(B);B.run(s);return WX.jBad(B)};
const NEWFAN=WX.jobMade({ask:"The old fan motor is burnt, and with it the <b>FAN</b> side of the dual can. Its <b>HERM</b> side is still good and stays with the compressor. The new motor has four leads, and there is a single 5 µF can for it. Wire the motor with its own can: <b>black</b> and <b>white</b> get the power, <b>brown</b> and <b>brown/white</b> go to the can.",
 parts:`pa panel 10 60 Panel
co comp 190 170 Compressor
ca cap 390 230 Old can
cf cfan 390 10 New fan motor
c5 cap1 590 200 New can`,st:{pa:{amps:30},ca:{kf:.02},c5:{uf:5}},env:{hold:78},
 given:`pa.L1 co.C bk
pa.L2 co.R rd
co.R ca.C rd
ca.HERM co.S bl`,sol:["pa.L1 cf.BK bk","ca.C cf.WH wh","cf.BN c5.1 br","cf.BW c5.2 bw"],
 tests:[["Power on: the fan",B=>{const t=onRun(B,10),p=B.key("cf"),s=p.st,e=B.el(p,"m"),q=e?WX.cx.abs(e.I2):0,i=s.i||0,n=B.iOf(B.key("c5"),"h");return t?[false,t]:Math.abs(s.w)<.3?[false,i>.2?`The fan hums at ${A1(i)} and doesn't turn. Its brown lead needs a capacitor, and that needs a way back to white.`:"The fan stands still. It gets no voltage."]:s.w<0?[false,"The fan turns the wrong way round. White and brown are swapped."]:q>1.1?[false,`Brown carries ${A1(q)}, far more than it should. It hangs on the big side of the old can.`]:n<.1?[false,"The fan turns, but nothing flows through the new can."]:i>1.8?[false,`The fan turns, but takes ${A1(i)} instead of 1.5 A.`]:[true,`It starts by itself and takes ${A1(i)}.`]}],
  ["The compressor",B=>{const t=onRun(B,10),s=B.key("co").st,i=s.i||0,n=B.iOf(B.key("ca"),"h");return t?[false,t]:s.ol||s.hum||Math.abs(s.w)<.5?[false,"The compressor doesn't run any more."]:n<4?[false,`Only ${A1(n)} flow through the HERM side.`]:[true,`It runs as before, with ${A1(n)} through the HERM side.`]}],
  ["No loose ends",B=>{const l=[["BK","black"],["WH","white"],["BN","brown"],["BW","brown/white"]].filter(([t])=>!has(B,"cf",t)).map(q=>q[1]);return l.length?[false,l[0]==="brown/white"?"The brown/white lead hangs loose. It's joined to white inside the motor, so it's live as long as there is power. Put it on the new can. Where it isn't needed, it gets a wire nut.":`The ${l[0]} lead hangs loose.`]:[true,"All four leads are on a terminal."]}],
  ["Ten minutes at 95°F",B=>{const t=onRun(B,600),c=B.key("co").st,f=B.key("cf").st;return t?[false,t]:c.ol||f.ol?[false,`The ${c.ol?"compressor":"fan motor"} got too hot, and its overload opened.`]:Math.abs(c.w)>.5&&Math.abs(f.w)>.3?[true,"Both still run, and neither gets too warm."]:[false,"Not everything is running."]}]],
 hints:["Black goes to one leg, white to the other one.","L2 is already on the C terminal of the old can. That's a handy place for white.","Brown goes to one side of the new can, brown/white to the other side. It doesn't matter which."],
 done:"Brown/white is only there to make this easy: inside the motor it's joined to white. With a dual can you wouldn't need it. Then brown goes to FAN, white to C, and brown/white gets a wire nut."});
window.LESSON={id:"wire-caps",sec:"Wiring board",secHref:"/wiring/",title:"Run and start capacitors",lead:"Why a motor hums without one, how to empty and measure it, which one may take its place, and what a start kit does in a fifth of a second.",
 steps:[why,label,emptyIt,cold,running,push,kitStep],see,
 tryIntro:"Judge loose cans, work out the µF of units that run, pick the right new one, wire a new fan motor, and take a call.",
 tasks:[{t:"Good or bad?",intro:"Four cans out of four units. Don't trust any of them to be empty.",mount:judge},
  {t:"What is left of it?",intro:"Three units that have to stay on. The clamp and the volts are enough.",mount:work},
  {t:"Which can fits?",intro:"Four old cans, and each time four new ones on the shelf. Only one of them fits.",mount:fitCan},
  {t:"New motor, new can",intro:"A condenser fan motor with four leads gets a capacitor of its own. Wire it.",mount:WL.job({J:NEWFAN,h:440,small:"pa 10 20,cf 280 10,c5 340 230,co 10 270,ca 190 260"})},
  {t:"Service call",intro:"A fan or a compressor that doesn't start, every time another one. Measure until you know, then name the cause.",mount:WL.call({from:["condC cap","condC wireK","condC seized","condD capF","condD wireF","condD fSeized"]})}],
 job:`<h3>What the meter tells you</h3><div class="wbTs"><table class="wbTb"><tbody>
<tr><th>C to HERM and C to FAN, DC volts, power off</th><td>0 V before you touch it. Anything else: empty it through a resistor first.</td></tr>
<tr><th>C to HERM and C to FAN, µF, wires off</th><td>Within the % on the label: good. Below that: change the whole can.</td></tr>
<tr><th>Amps to HERM and volts C to HERM, while it runs</th><td>2,652 × A ÷ V are the µF it still has.</td></tr>
<tr><th>Start relay 1 to 2, Ω, power and wires off</th><td>Close to 0 Ω. OL: the contacts are burnt, and the start capacitor never gets in.</td></tr>
<tr><th>Start relay 2 to 5, Ω, power and wires off</th><td>Many thousand ohms. OL: the coil is broken, and the start capacitor never gets out.</td></tr>
<tr><th>Start relay 1 to 2, volts, while it runs</th><td>Volts between them: open, as it should be. 0 V: still closed. Switch it off.</td></tr></tbody></table></div>
<h3>Changing a run capacitor</h3><ol><li>Power off. Prove it dead, from leg to leg and from each leg to ground.</li><li>Take a photo of the wires.</li><li>Read DC volts on both sides, and empty them through a resistor.</li><li>Pull the wires off and measure both sides in µF. Now you know if it was the capacitor.</li><li>The new one has the same µF on both sides, and the same volts or more.</li><li>Measure the new one too, before it goes in.</li><li>Strap it down, and push the wires on the way your photo shows.</li><li>Run it: amps of the compressor, amps of the fan, and µF from amps and volts.</li></ol>
<h3>Mistakes that happen</h3><ul><li><b>Going by the looks.</b> Swollen or oily: it's bad. But a can that looks like new may be weak too.</li><li><b>A bigger one for more power.</b> It pushes more amps through the start winding, all day long. The winding gets hot and fails early.</li><li><b>A start kit to get it going again.</b> Measure the run capacitor first: a kit hides a weak one. It doesn't lower the starting amps either, it only makes the start shorter.</li><li><b>Any start kit will do.</b> The volts of the start winding differ by hundreds from one compressor to the next. With the wrong relay the start capacitor gets out too late, or never. Take the kit that the compressor's maker names.</li><li><b>A new fan motor on the old can.</b> A new motor gets a new capacitor.</li><li><b>A bare brown/white lead.</b> It's joined to white inside the motor, and live. If nothing hangs on it, it gets a wire nut.</li></ul>`,
 sources:[["The Engineering Mindset: capacitors explained","https://theengineeringmindset.com/capacitors-explained/"],
  ["HVAC School: 5 capacitor facts you should know","https://hvacrschool.com/5-capacitor-facts-know"],
  ["ACHR News: capacitor facts (volts are a limit, the µF have to match)","https://www.achrnews.com/articles/141390-capacitor-facts-you-should-know"],
  ["ACHR News: capacitors and single-phase compressors","https://www.achrnews.com/articles/91641-capacitors-and-single-phase-compressors"],
  ["ACHR News: testing the run capacitor while the system runs (2,652 × A ÷ V)","https://www.achrnews.com/articles/135163-testing-the-run-capacitor-while-the-system-is-running"],
  ["HVAC School: capacitor testing and replacement","https://www.hvacrschool.com/capacitor-testing-and-replacement-procedure"],
  ["HVAC School: how do you discharge a capacitor? (20,000 Ω, 5 W)","https://hvacrschool.com/videos/how-do-you-discharge-a-capacitor/"],
  ["Carrier 38TN service manual, page 6: 15,000 Ω, 2 W, ±10%, never power a swollen one","https://www.manualslib.com/manual/1131432/Carrier-38tn.html?page=6"],
  ["Alabama Extension: start and run capacitors for electric motors","https://www.aces.edu/blog/topics/poultry/start-and-run-capacitors-for-electric-motors/"],
  ["SUNY Maritime: single-phase motors, why one winding doesn't start","https://weh.maritime.edu/EN-3111/images/SinglePhaseMotorReview.pdf"],
  ["HVAC School: start capacitors and inrush, facts and myths","https://hvacrschool.com/start-capacitor-and-inrush-facts-myths-part-3/"],
  ["HVAC School: hard start kits and the potential relay","https://hvacrschool.com/potential-good-evil-hard-start-potential-relay/"],
  ["ACHR News: troubleshooting potential relays","https://achrnews.com/articles/152630-troubleshooting-potential-relays"],
  ["ACHR News: operating and troubleshooting potential relays","https://achrnews.com/articles/136685-operating-and-troubleshooting-potential-or-voltage-relays"],
  ["ACHR News: mismatched start kits cause failures","https://www.achrnews.com/articles/120282-mismatched-kits-cause-failures"],
  ["Patent US 7,804,270: hundreds of amperes from a charged start capacitor can weld the relay","https://patents.google.com/patent/US7804270B2/en"],
  ["ACHR News: motor fundamentals (the pull falls with the square of the volts)","https://www.achrnews.com/articles/158881-terms-of-service-motor-fundamentals"],
  ["HVAC School: 3-wire and 4-wire condenser fan motors","https://hvacrschool.com/3-wire-4-wire-condensing-fan-motor-connection/"],
  ["ACHR News: replacing a condenser fan motor","https://www.achrnews.com/articles/153418-how-to-safely-and-accurately-replace-a-condenser-fan-motor"]]};
})();
