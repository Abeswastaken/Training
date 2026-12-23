/* ============ Carlyle 06D kit, part 2: the outside of a 4-cylinder 06D in 3/4 view, its gauges and its sight glass ============
 Everything is placed in inches on the real machine's axes and projected, so the parts line up: X along the shaft (motor end to pump end), Y up, Z toward you. */
C6.V={k:21.5,ox:92,oy:508,a:.30,b:.17};
C6.p3=(X,Y,Z)=>{const v=C6.V;return [+(v.ox+v.k*(X-v.a*Z)).toFixed(1),+(v.oy-v.k*(Y-v.b*Z)).toFixed(1)]};
C6.poly=(pts,fill,o="")=>`<path d="M${pts.map(p=>C6.p3(...p).join(" ")).join("L")}Z" fill="${fill}" ${o}/>`;
/* a circle on a plane: centre c, two unit directions u and v, radius r */
C6.disc=(c,u,v,r,fill,o="")=>{const pts=[];for(let i=0;i<28;i++){const t=i/28*2*Math.PI,A=Math.cos(t)*r,B=Math.sin(t)*r;pts.push([0,1,2].map(j=>c[j]+u[j]*A+v[j]*B))}return C6.poly(pts,fill,o)};
/* a short cylinder standing on a plane: n is the way it sticks out */
C6.stub=(c,u,v,n,r,h,side,face,o="")=>{const e=[0,1,2].map(j=>c[j]+n[j]*h),pts=[];const P=(b,t)=>C6.p3(...[0,1,2].map(j=>b[j]+u[j]*Math.cos(t)*r+v[j]*Math.sin(t)*r));
 const d=[C6.p3(...e)[0]-C6.p3(...c)[0],C6.p3(...e)[1]-C6.p3(...c)[1]],L=Math.hypot(...d)||1,nx=-d[1]/L,ny=d[0]/L;let hi=-1e9,lo=1e9,th=0,tl=0;
 for(let i=0;i<48;i++){const t=i/48*2*Math.PI,q=P(c,t),s=q[0]*nx+q[1]*ny;if(s>hi){hi=s;th=t}if(s<lo){lo=s;tl=t}}
 const arc=(b,a0,a1)=>{const out=[];while(a1<a0)a1+=2*Math.PI;for(let i=0;i<=14;i++)out.push(P(b,a0+(a1-a0)*i/14));return out};
 const cc=C6.p3(...c),m1=arc(c,th,tl),m2=arc(c,tl,th),far=a=>{const m=a[7];return (m[0]-cc[0])*d[0]+(m[1]-cc[1])*d[1]},back=far(m1)<far(m2)?m1:m2;
 return `<path d="M${back.map(p=>p.map(x=>x.toFixed(1)).join(" ")).join("L")}L${P(e,back===m1?tl:th).map(x=>x.toFixed(1)).join(" ")}L${P(e,back===m1?th:tl).map(x=>x.toFixed(1)).join(" ")}Z" fill="${side}"/>`+C6.disc(e,u,v,r,face,o)};
/* hex cap screw on a plane */
C6.cap3=(c,u,v,n,r=.27,h=.3)=>{const e=[0,1,2].map(j=>c[j]+n[j]*h);return C6.disc(c,u,v,r*1.45,"#4d565c")+C6.stub(c,u,v,n,r,h,"#2f373c","#5f696f")+C6.disc(e,u,v,r*.55,"#77828a")};
const c6XH=[1,0,0],c6S2=Math.SQRT1_2;
/* bank frames: n out along the cylinders, s down the slope toward you (front bank) */
C6.BK={f:{n:[0,c6S2,c6S2],s:[0,-c6S2,c6S2]},r:{n:[0,c6S2,-c6S2],s:[0,-c6S2,-c6S2]}};
const c6C6=Math.cos(1.05),c6S6=Math.sin(1.05);C6.BK6={f:{n:[0,c6C6,c6S6],s:[0,-c6S6,c6C6]},c:{n:[0,1,0],s:[0,0,1]},r:{n:[0,c6C6,-c6S6],s:[0,-c6S6,-c6C6]}};
C6.G={yc:7,bar:[0,12.8],R:4.55,box:[11.4,22.9],zf:4.7,top:8.6,head:[12.6,20.2],D:7.4,T:1.9,W:6.2,dv:21.6};
/* the 8 cap screws of one head: three, two, three. (u along the shaft, w across, 0 to 1) */
C6.B8=[[.07,.09],[.5,.09],[.93,.09],[.07,.5],[.93,.5],[.07,.91],[.5,.91],[.93,.91]];
C6.head3=(bank,o={})=>{const G=C6.G,b=(o.six?C6.BK6:C6.BK)[bank],nr=bank!=="r",at=(X,d,w)=>[X,G.yc+b.n[1]*d+b.s[1]*w,b.n[2]*d+b.s[2]*w],[a,z]=G.head,h=G.W/2,D=G.D,T=G.T;let s="";
 const hot=o.hot==null?null:Math.max(0,Math.min(1,(o.hot-195)/95));
 // block under the deck, valve plate, head: end face, lower edge, top face
 const slab=(d0,d1,face,end,low)=>C6.poly([at(z,d0,-h),at(z,d1,-h),at(z,d1,h),at(z,d0,h)],end)+(nr?C6.poly([at(a,d0,h),at(z,d0,h),at(z,d1,h),at(a,d1,h)],low):"")+(face?C6.poly([at(a,d1,-h),at(z,d1,-h),at(z,d1,h),at(a,d1,h)],face):"");
 s+=slab(3,D,null,"url(#c6xEnd)","url(#c6xLow)");
 s+=slab(D,D+.35,nr?"#c3cacf":null,"#9fa8ae","#c9d0d4");
 s+=slab(D+.35,D+T,nr?"url(#c6xHd)":null,"url(#c6xEnd)","url(#c6xLow)");
 if(nr){for(let i=0;i<6;i++){const x=a+1.5+i*.92;s+=`<path d="M${C6.p3(...at(x,D+T,-h*.62)).join(" ")}L${C6.p3(...at(x,D+T,h*.62)).join(" ")}" stroke="#555f66" stroke-width="7" stroke-linecap="round"/><path d="M${C6.p3(...at(x,D+T,-h*.62)).map((v,j)=>v-(j?1.5:1)).join(" ")}L${C6.p3(...at(x,D+T,h*.62)).map((v,j)=>v-(j?1.5:1)).join(" ")}" stroke="#aeb7bd" stroke-width="2.6" stroke-linecap="round"/>`}
  C6.B8.forEach(([u,w])=>{s+=C6.cap3(at(a+(z-a)*u,D+T,-h+2*h*w),c6XH,b.s,b.n)});
  if(hot)s+=C6.poly([at(a,D+T,-h),at(z,D+T,-h),at(z,D+T,h),at(a,D+T,h)],"#ff5a26",`opacity="${(hot*.42).toFixed(2)}" style="mix-blend-mode:multiply"`)}
 else{// only the upper edge of the far head shows: its screws stand on it
  [.07,.5,.93].forEach(u=>{s+=C6.stub(at(a+(z-a)*u,D+T,-h+.55),c6XH,b.s,b.n,.3,.42,"#2f373c","#5f696f")});s+=C6.poly([at(a,3,-h),at(z,3,-h),at(z,D,-h),at(a,D,-h)],"url(#c6xFr)")+C6.poly([at(a,D,-h),at(z,D,-h),at(z,D+.35,-h),at(a,D+.35,-h)],"#c3cacf")+C6.poly([at(a,D+.35,-h),at(z,D+.35,-h),at(z,D+T,-h),at(a,D+T,-h)],"url(#c6xTop)");
  if(hot)s+=C6.poly([at(a,D+.35,-h),at(z,D+.35,-h),at(z,D+T,-h),at(a,D+T,-h)],"#ff5a26",`opacity="${(hot*.42).toFixed(2)}" style="mix-blend-mode:multiply"`)
  +C6.poly([at(z,D+.35,-h),at(z,D+T,-h),at(z,D+T,h),at(z,D+.35,h)],"#ff5a26",`opacity="${(hot*.42).toFixed(2)}" style="mix-blend-mode:multiply"`)}
 return s};
C6.xdefs=()=>`<defs>
<linearGradient id="c6xBar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#59636a"/><stop offset=".17" stop-color="#a9b3b9"/><stop offset=".3" stop-color="#ccd4d9"/><stop offset=".55" stop-color="#87929a"/><stop offset="1" stop-color="#3e474d"/></linearGradient>
<linearGradient id="c6xFr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d888f"/><stop offset=".5" stop-color="#8f9aa1"/><stop offset="1" stop-color="#5a656c"/></linearGradient>
<linearGradient id="c6xEnd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#69747b"/><stop offset="1" stop-color="#434d53"/></linearGradient>
<linearGradient id="c6xLow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d686f"/><stop offset="1" stop-color="#454f55"/></linearGradient>
<linearGradient id="c6xHd" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#a7b1b7"/><stop offset=".5" stop-color="#909ba2"/><stop offset="1" stop-color="#748087"/></linearGradient>
<linearGradient id="c6xTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b4bdc3"/><stop offset="1" stop-color="#87929a"/></linearGradient>
<linearGradient id="c6xAl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef2f4"/><stop offset=".5" stop-color="#bcc5ca"/><stop offset="1" stop-color="#8f9aa0"/></linearGradient>
<linearGradient id="c6xAlS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d5dce0"/><stop offset=".4" stop-color="#f2f5f6"/><stop offset="1" stop-color="#7f8a90"/></linearGradient>
<linearGradient id="c6xBox" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3e8ea"/><stop offset="1" stop-color="#aab4ba"/></linearGradient>
<linearGradient id="c6xCoil" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#15191c"/><stop offset=".35" stop-color="#4c575e"/><stop offset="1" stop-color="#101315"/></linearGradient>
<radialGradient id="c6xSh"><stop offset="0" stop-color="#000" stop-opacity=".34"/><stop offset=".7" stop-color="#000" stop-opacity=".2"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
</defs>`;
/* where things are on the canvas, for hoses, taps and labels */
C6.AT={};
(()=>{const G=C6.G,p=C6.p3,f=C6.BK.f,r=C6.BK.r,at=(b,X,d,w)=>p(X,G.yc+b.n[1]*d+b.s[1]*w,b.n[2]*d+b.s[2]*w);
 const k=C6.V.k,sv=p(2.1,G.yc+G.R+1.75,0),dv=p(G.dv,G.yc+6.1,0);Object.assign(C6.AT,{sv,svp:[sv[0]+1.55*k,sv[1]-.4*k],dv,dvp:[dv[0]-1.55*k,dv[1]-.4*k],hf:at(f,16.4,G.D+G.T,0),hr:at(r,16.4,G.D+1.2,-G.W/2),glass:p(16.6,2.6,G.zf),fill:p(19.9,3,G.zf),tb:p(6.4,G.yc+.5,G.R+1.6),heat:p(15.6,-.1,G.zf),
  ph:p(G.box[1]+1.4,G.yc-.3,-.2),tap:p(G.box[1]+1.25,G.yc+2.55,-.2),name:p(13.2,3.1,G.zf),sucl:p(2.1,G.yc+G.R+4.2,0),disl:p(G.dv,G.yc+10,0),coil:at(f,G.head[0]-1,G.D+1.7,.1)})})();
/* o: {spin (radians, shakes nothing yet), sv 0..1, dv 0..1, lvl, foam, heater, coil (energized), coilOff (pulled off its stem), hf, hr (head temperatures), lock (terminal box cover off)} */
C6.ext=(o={})=>{const G=C6.G,p=C6.p3,q=(...a)=>p(...a).join(" "),f=(o.six?C6.BK6:C6.BK).f,at=(X,d,w)=>[X,G.yc+f.n[1]*d+f.s[1]*w,f.n[2]*d+f.s[2]*w],Y=[0,1,0],Z=[0,0,1],X=[1,0,0];let s=C6.defs()+C6.xdefs();
 const [sx,sy]=p(11,-.9,1);s+=`<ellipse cx="${sx}" cy="${sy}" rx="286" ry="27" fill="url(#c6xSh)"/>`;
 // feet: the far ones first
 [[1.5,3.6],[18.8,20.9]].forEach(([a,b])=>{s+=C6.poly([[a,-.95,-4.6],[b,-.95,-4.6],[b,2.4,-3.6],[a,2.4,-3.6]],"#2f373c")});
 [[1.5,3.6],[18.8,20.9]].forEach(([a,b])=>{s+=C6.poly([[b+.3,-.95,4.9],[b+.3,-.95,2.6],[b,2.6,2.6],[b,2.6,3.6]],"#2f373c")+C6.poly([[a-.3,-.95,4.9],[b+.3,-.95,4.9],[b,2.6,3.6],[a,2.6,3.6]],"url(#c6xLow)")+C6.poly([[a-.8,-1,5.3],[b+.8,-1,5.3],[b+.8,-.6,5.3],[a-.8,-.6,5.3]],"#2a3135")});
 // far head, then the discharge valve on the body between the banks
 s+=C6.head3("r",{hot:o.hr,six:o.six});
 const pipe=(x,z,y0,y1,rr,col)=>{const [ax,ay]=p(x,y0,z),[,by]=p(x,y1,z),w=rr*C6.V.k;return `<rect x="${ax-w}" y="${by}" width="${2*w}" height="${ay-by}" fill="url(#c6cuH)"/><ellipse cx="${ax}" cy="${by}" rx="${w}" ry="${w*.3}" fill="${col}"/><ellipse cx="${ax}" cy="${by}" rx="${w*.62}" ry="${w*.18}" fill="#3b2416"/>`};
 const [b0,b1]=G.box,sad=[[b1-.5,G.top,2.9],[b1-.5,G.top,-2.9],[b1-.5,G.yc+4.6,-1.5],[b1-.5,G.yc+4.6,1.5]];
 s+=C6.poly(sad,"url(#c6xEnd)")+C6.poly([[12.6,G.yc+4.6,1.5],[b1-.5,G.yc+4.6,1.5],[b1-.5,G.yc+4.6,-1.5],[12.6,G.yc+4.6,-1.5]],"#a7b1b7")+C6.poly([[12.6,G.top,2.9],[b1-.5,G.top,2.9],[b1-.5,G.yc+4.6,1.5],[12.6,G.yc+4.6,1.5]],"url(#c6xFr)");
 s+=pipe(G.dv,0,G.yc+7.4,24.5,.44,"#c57a45");
 const valve=(x,z,y,open,flip)=>{const [vx,vy]=p(x,y,z),k=C6.V.k,d=flip?-1:1,stem=(1-open)*.0+open*.38;return `<path d="M${vx-1.25*k} ${vy+1.25*k}h${2.5*k}v${.5*k}h${-2.5*k}z" fill="#59636a"/><rect x="${vx-.95*k}" y="${vy-.75*k}" width="${1.9*k}" height="${2.05*k}" rx="6" fill="url(#c6ironH)"/><rect x="${d>0?vx-2.15*k:vx+.9*k}" y="${vy-.42*k}" width="${1.25*k}" height="${.84*k}" rx="3" fill="url(#c6brz)"/>`
  +`<rect x="${d>0?vx-(2.35+stem)*k:vx+(2.1)*k}" y="${vy-.2*k}" width="${(.25+stem)*k}" height="${.4*k}" fill="url(#c6xAlS)"/><rect x="${d>0?vx-(2.75+stem)*k:vx+(2.3+stem)*k}" y="${vy-.27*k}" width="${.42*k}" height="${.54*k}" rx="1.5" fill="#d9dee1" stroke="#59636a" stroke-width=".8"/>`
  +`<rect x="${d>0?vx+.9*k:vx-1.5*k}" y="${vy-.62*k}" width="${.6*k}" height="${.44*k}" rx="2" fill="url(#c6brz)"/>`+[-.95,.95].map(a=>`<rect x="${vx+a*k-4}" y="${vy+1.02*k}" width="8" height="6" rx="1" fill="#2f373c"/>`).join("")};
 s+=valve(G.dv,0,G.yc+6.1,o.dv??1,true);
 // crankcase: end face, front face, bottom plate
 s+="@BARREL@"+C6.poly([[b1,0,G.zf],[b1,0,-G.zf],[b1,G.top,-G.zf],[b1,G.top,G.zf]],"url(#c6xEnd)")+C6.poly([[b0,G.top,G.zf],[b1,G.top,G.zf],[b1,G.top,2.9],[b0,G.top,2.9]],"#a7b1b7");
 s+=C6.poly([[b0,0,G.zf],[b1,0,G.zf],[b1,G.top,G.zf],[b0,G.top,G.zf]],"url(#c6xFr)");
 s+=C6.poly([[b0+.2,-.55,G.zf+.15],[b1-.1,-.55,G.zf+.15],[b1-.1,.35,G.zf+.15],[b0+.2,.35,G.zf+.15]],"#6b767d")+C6.poly([[b1-.1,-.55,G.zf+.15],[b1-.1,-.55,-G.zf],[b1-.1,.35,-G.zf],[b1-.1,.35,G.zf+.15]],"#434d53");
 for(let i=0;i<7;i++)s+=C6.cap3([b0+.9+i*1.62,-.1,G.zf+.15],X,Y,Z,.2,.16);
 // near bank
 if(o.six)s+=C6.head3("c",{hot:o.hc,six:1});s+=C6.head3("f",{hot:o.hf,six:o.six});
 // motor barrel: it runs in behind the front of the crankcase
 let bar="";
 const [cx0]=p(0,G.yc,0),[cx1]=p(G.bar[1],G.yc,0),[,cyb]=p(0,G.yc,0),R=G.R*C6.V.k,rx=G.R*C6.V.a*C6.V.k;
 bar+=`<path d="M${cx0} ${cyb-R}C${cx0-52} ${cyb-R+6} ${cx0-52} ${cyb+R-6} ${cx0} ${cyb+R}H${cx1}A${rx} ${R} 0 0 0 ${cx1} ${cyb-R}Z" fill="url(#c6xBar)"/>`;
 bar+=`<path d="M${cx0+2} ${cyb-R-6}h16v${2*R+12}h-16q-9 ${-R-6} 0 ${-2*R-12}z" fill="url(#c6xBar)" stroke="#3e474d" stroke-width=".8"/>`;
 [-.82,-.5,-.12,.28,.66,.92].forEach(v=>{bar+=`<rect x="${cx0-6}" y="${cyb+v*R-5}" width="10" height="10" rx="2" fill="#3e474d"/><rect x="${cx0-6}" y="${cyb+v*R-5}" width="10" height="3.4" rx="1.500" fill="#77828a"/>`});
 s=s.replace("@BARREL@",bar);
 // suction valve on the motor end
 s+=pipe(2.1,0,G.yc+G.R+2.2,24.5,.62,"#8fb6e6");s+=valve(2.1,0,G.yc+G.R+1.75,o.sv??1,false);
 // terminal box
 const T0=[3.7,9.1],ty=[G.yc-1.6,G.yc+2.9],tz=G.R+1.1;
 s+=C6.poly([[T0[1],ty[0],tz],[T0[1],ty[0],tz-1.8],[T0[1],ty[1],tz-1.8],[T0[1],ty[1],tz]],"#8b969d")+C6.poly([[T0[0],ty[1],tz],[T0[1],ty[1],tz],[T0[1],ty[1],tz-1.8],[T0[0],ty[1],tz-1.8]],"#eef1f2")+C6.poly([[T0[0],ty[0],tz],[T0[1],ty[0],tz],[T0[1],ty[1],tz],[T0[0],ty[1],tz]],o.lock?"#2b3338":"url(#c6xBox)",`stroke="#7a858c" stroke-width="1"`);
 {const [a,b]=p(T0[0],ty[1],tz),[c,d]=p(T0[1],ty[0],tz),w=c-a,h=d-b;
  if(o.lock){s+=`<rect x="${a+16}" y="${b+14}" width="${w-32}" height="${h-28}" rx="4" fill="#a3653f" stroke="#6f3f22"/>`;for(let i=0;i<6;i++){const px=a+w*(.27+.23*(i%3)),py=b+h*(i<3?.36:.68);s+=`<circle cx="${px}" cy="${py}" r="8" fill="#efe9da" stroke="#8d8575"/><circle cx="${px}" cy="${py}" r="4.2" fill="url(#c6brz)"/>`+(i<3?`<path d="M${px} ${py}q6 -26 ${w*.7-px+a} -34" stroke="${["#20272b","#c0392b","#2f6fd6"][i]}" stroke-width="5" fill="none" stroke-linecap="round"/>`:"")}}
  else s+=[[8,8],[w-8,8],[8,h-8],[w-8,h-8]].map(([u,v])=>`<circle cx="${a+u}" cy="${b+v}" r="3.6" fill="url(#zScrew)"/>`).join("")+`<path d="M${a+w/2} ${b+13}l13 22h-26z" fill="#f2c200" stroke="#2b3338" stroke-width="1.4"/><path d="M${a+w/2+1.5} ${b+19}l-5 8h6l-4 6" stroke="#2b3338" stroke-width="1.700" fill="none"/><path d="M${a+18} ${b+h-26}h${w-36}M${a+18} ${b+h-17}h${w-56}" stroke="#8b969d" stroke-width="3"/>`;
  s+=`<path d="M${c} ${b+h*.62}h16q9 0 9 9v6" stroke="#4d565c" stroke-width="11" fill="none"/>`}
 // front of the crankcase: glass, oil fill plug, nameplate
 if(o.six)[[-2.7,"y"],[3.2,"x"]].forEach(([z,k])=>{const c=[b1,1.75,z];s+=C6.stub(c,[0,0,-1],Y,X,1,.4,"#2f373c","url(#c6xAl)",'stroke="#59636a" stroke-width="1"')+C6.disc([b1+.42,1.75,z],[0,0,-1],Y,.72,"#e6edf0",'stroke="#59636a" stroke-width="1"')+C6.poly([[b1+.43,1.72,z+.7],[b1+.43,1.72,z-.7],[b1+.43,1.36,z-.6],[b1+.43,1.08,z-.25],[b1+.43,1.05,z],[b1+.43,1.08,z+.25],[b1+.43,1.36,z+.6]],"#e2b94a")});
 else{const [gx,gy]=C6.AT.glass;s+=C6.stub([16.6,2.6,G.zf],X,Y,Z,1.12,.35,"#2f373c","url(#c6xAl)");s+=C6.sight(gx-2.6,gy+1.4,16,o.lvl??.5,o.foam||0,"x")}
 {const [fx,fy]=C6.AT.fill;s+=`<circle cx="${fx}" cy="${fy}" r="9" fill="#3e474d"/><rect x="${fx-5}" y="${fy-5}" width="10" height="10" rx="1.500" fill="url(#c6brz)"/>`}
 {const [nx,ny]=C6.AT.name;s+=`<rect x="${nx-24}" y="${ny-22}" width="54" height="36" rx="2" fill="#dfe4e6" stroke="#6b767d"/><path d="M${nx-19} ${ny-15}h44M${nx-19} ${ny-8}h32M${nx-19} ${ny-1}h38M${nx-19} ${ny+6}h26" stroke="#59636a" stroke-width="2.4"/>`}
 // crankcase heater strapped under the bottom plate
 s+=C6.poly([[13,-1.15,G.zf-.4],[18.2,-1.15,G.zf-.4],[18.2,-.62,G.zf-.4],[13,-.62,G.zf-.4]],o.heater?"#e8622a":"#7a4a36","stroke=\"#3a2016\" stroke-width=\".8\"");if(o.heater){const [hx,hy]=p(15.6,-.9,G.zf-.4);s+=`<ellipse cx="${hx}" cy="${hy}" rx="70" ry="15" fill="#ff7a3c" opacity=".25"/>`}
 // pump end bearing head: flange with 8 screws, boss, cover plate with 4 screws, pressure tap
 {const c=[b1,G.yc-.3,-.2],Yv=Y,Zv=[0,0,-1];s+=C6.stub(c,Zv,Yv,X,3.75,.75,"url(#c6xAlS)","url(#c6xAl)",'stroke="#7f8a90" stroke-width="1"');
  const c2=[b1+.75,c[1],c[2]];for(let i=0;i<8;i++){const t=i/8*2*Math.PI+Math.PI/8;s+=C6.cap3([c2[0],c2[1]+Math.sin(t)*3.1,c2[2]+Math.cos(t)*3.1],Zv,Yv,X,.26,.28)}
  s+=C6.stub(c2,Zv,Yv,X,2.2,1,"url(#c6xAlS)","url(#c6xAl)",'stroke="#7f8a90" stroke-width="1"');const c3=[c2[0]+1,c[1],c[2]];
  s+=C6.stub(c3,Zv,Yv,X,1.75,.3,"#59636a","url(#c6xEnd)");for(let i=0;i<4;i++){const t=i/4*2*Math.PI+Math.PI/4;s+=C6.cap3([c3[0]+.3,c3[1]+Math.sin(t)*1.25,c3[2]+Math.cos(t)*1.25],Zv,Yv,X,.2,.22)}
  const [tx,ty2]=p(b1+1.25,G.yc+1.9,-.2);s+=`<rect x="${tx-7}" y="${ty2-13}" width="14" height="15" rx="2" fill="url(#c6brz)"/><rect x="${tx-4}" y="${ty2-20}" width="8" height="9" fill="url(#c6brz)"/>`}
 // unloader valve on the motor end of the near head
 if(o.unl!==false){const c=at(G.head[0],G.D+1.1,-.2),Zq=f.n,Yq=f.s,N=[-1,0,0],e=[c[0]-1,c[1],c[2]];s+=C6.stub(c,Zq,Yq,N,.95,.35,"#7f8a90","#aeb7bd")+C6.stub([c[0]-.35,c[1],c[2]],Zq,Yq,N,.62,.7,"url(#c6brz)","#e3c173");const [ux,uy]=p(...e);
  const lift=o.coilOff?-46:0;s+=`<rect x="${ux-7}" y="${uy-24}" width="14" height="22" rx="3" fill="url(#c6xAlS)"/><g transform="translate(${o.coilOff?-34:0} ${lift})"><rect x="${ux-17}" y="${uy-31}" width="34" height="27" rx="4" fill="url(#c6xCoil)" stroke="#0c0e10"/><rect x="${ux-17}" y="${uy-31}" width="34" height="5" rx="2" fill="#77828a"/><path d="M${ux-17} ${uy-22}c-16 0 -14 -26 -30 -30M${ux-17} ${uy-14}c-22 0 -18 -28 -32 -30" stroke="#20272b" stroke-width="2.600" fill="none"/><circle cx="${ux+9}" cy="${uy-11}" r="4" fill="${o.coil?"#ffb02e":"#39424a"}" stroke="#0c0e10"/></g>`}
 return s};
/* sight glass face: cx, cy, radius of the window, level 0 to 1, foam 0 to 1 */
C6.sight=(x,y,r,lv,foam,key)=>{const id="c6g"+(key||"z");lv=Math.max(0,Math.min(1,lv));let s=`<clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><circle cx="${x}" cy="${y}" r="${r}" fill="#e6edf0"/><g clip-path="url(#${id})"><rect x="${x-r}" y="${y+r-2*r*lv}" width="${2*r}" height="${2*r}" fill="url(#c6oil)"/><path d="M${x-r} ${y+r-2*r*lv}h${2*r}" stroke="#f7e09a" stroke-width="${Math.max(1,r/14)}"/>`;
 if(foam>.12){const n=Math.round(10+foam*34),top=y+r-2*r*Math.min(1,lv+foam*.45);for(let i=0;i<n;i++){const bx=x-r+((i*37+11)%100)/100*2*r,by=top+((i*61+7)%100)/100*Math.max(4,(y+r-top));s+=`<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${(r*(.07+.05*(i%4))).toFixed(1)}" fill="#f8ebbd" fill-opacity=".85" stroke="#c99a2a" stroke-width=".6"/>`}}
 return s+`</g><circle cx="${x}" cy="${y}" r="${r}" fill="url(#c6glass)" stroke="#59636a" stroke-width="${Math.max(1.200,r/12)}"/>`};
