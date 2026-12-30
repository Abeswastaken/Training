/* ============ What the lessons of the Motors page share ============
 WX (mot_post.js) is the Motors page: the drive with its keypad, the motors, the meter with its megger. WL puts it into a lesson, TL (tph_run.js) has the charts, the small tables and the motor cut open.
 ML.plate(hi,st,type)       the nameplate of a motor in a text: hi the fields that are marked, st what motor it is ({hp:10,v:460}), type "m3" or "m9" with nine leads
 ML.plateAt(x,y,w,hi,st,type)   the same one inside a drawing, w wide. ML.plateH(w,type) how high it is then
 ML.FR                      the frames of NEMA in inches: [height of the shaft D, bolt holes along the shaft 2F, thickness of the shaft U, from the first bolt hole to the shoulder of the shaft BA, length of the shaft]
 ML.fr(5.25)                "5¼"
 ML.side(x,y,u,frame,o)     a motor from its side, its shaft on the left, u wide per inch. x y: the floor under the middle of its first bolt. o.plate what stands on it, o.box false without a conduit box, o.cut where a load hides the shaft
 ML.end(x,y,r)              a motor from the end of its shaft, its frame 2 r wide, without the shaft
 ML.sideW(frame)            how wide it is in inches: [left of the first bolt, right of it]
 ML.amps(hp,volts,load)     a motor that carries this load for good, from the equations of the bench: {rpm, a, pf, kw, hp, eff}
 ML.key(W,"down s2")        presses on the keypad of the drive */
const ML={};
ML.r1=v=>Math.round(v*10)/10;
ML.pl=(type,st)=>({type:type||"m3",st:{hp:10,v:460,...st}});
ML.plate=(hi,st,type)=>`<div class="mlPl">${WX.motPlate(ML.pl(type,st),{hi:hi||[]})}</div>`;
ML.plateH=(w,type)=>ML.r1((type==="m9"?270:172)*w/340);
ML.plateAt=(x,y,w,hi,st,type)=>{const h=ML.plateH(w,type);return `<rect x="${x+2}" y="${y+4}" width="${w-2}" height="${h-2}" rx="8" fill="#000" opacity=".25"/>`+WX.motPlate(ML.pl(type,st),{hi:hi||[]}).replace('<svg ',`<svg x="${x}" y="${y}" width="${w}" height="${h}" `).replace('class="mPl" ',"")};
ML.FR={"56":[3.5,3,.625,2.75,1.875],"143T":[3.5,4,.875,2.25,2.25],"145T":[3.5,5,.875,2.25,2.25],"182T":[4.5,4.5,1.125,2.75,2.75],"184T":[4.5,5.5,1.125,2.75,2.75],"213T":[5.25,5.5,1.375,3.5,3.375],"215T":[5.25,7,1.375,3.5,3.375],"254T":[6.25,8.25,1.625,4.25,4],"256T":[6.25,10,1.625,4.25,4]};
ML.fr=v=>{const n=Math.floor(v+1e-6),k=Math.round((v-n)*8);return (n||!k?n:"")+["","⅛","¼","⅜","½","⅝","¾","⅞"][k]};
ML.sideW=F=>{const [D,F2,,BA,N]=ML.FR[F];return [BA+N,F2+D*.78]};
ML.side=(x,y,u,F,o={})=>{const [D,F2,U,BA,N]=ML.FR[F],r1=ML.r1,X=v=>r1(x+v*u),Y=v=>r1(y-v*u),q=v=>r1(v*u),r=D*.93,L=-(BA-.45),E=F2+D*.12,R=F2+D*.78,sw=Math.max(.8,Math.min(1.4,u*.07)),mid=(L+E)/2;
 const foot=b=>`<path d="M${X(b-.62)} ${Y(D*.42)}L${X(b-.98)} ${Y(.42)}H${X(b+.98)}L${X(b+.62)} ${Y(D*.42)}Z" fill="url(#zMotor)" stroke="#0b1a2a" stroke-width="${sw}"/><rect x="${X(b-1.05)}" y="${Y(.46)}" width="${q(2.1)}" height="${q(.46)}" rx="${q(.06)}" fill="url(#zMotor)" stroke="#0b1a2a" stroke-width="${sw}"/><path d="M${X(b-1)} ${Y(.43)}h${q(2)}" stroke="#fff" stroke-opacity=".4" stroke-width="${sw}"/><rect x="${X(b-.4)}" y="${Y(.58)}" width="${q(.8)}" height="${q(.12)}" rx="${q(.04)}" fill="url(#r_chromeV)" stroke="#23282b" stroke-width=".6"/>${rHexV(X(b),Y(.86),q(.28),q(.27),"chrome")}`;
 const fins=Array.from({length:17},(_,i)=>{const c=Math.cos((i+1)*Math.PI/18);return `<path d="M${X(L+.1)} ${Y(D+r*c)}H${X(E)}" stroke="#12263a" stroke-width="${r1(sw*1.3)}"/><path d="M${X(L+.1)} ${r1(+Y(D+r*c)-sw*1.2)}H${X(E)}" stroke="#a9c8e0" stroke-opacity="${r1(.12+.5*Math.max(0,c))}" stroke-width="${sw}"/>`}).join("");
 /* its conduit box, on the side that one looks at */
 const bw=D*.72,bh=D*.6,bx=L+.4,by=D+bh*.62,cbox=o.box===false?"":rBox(X(bx),Y(by),q(bw),q(bh),q(.5),"cab",{r:3,grain:true})+[[.09,.1],[.91,.1],[.09,.9],[.91,.9]].map(([a,b])=>rBolt(r1(X(bx)+q(bw)*a),r1(Y(by)+q(bh)*b),r1(Math.max(1.4,u*.08)))).join("");
 return rSh(X((F2)/2),y+2,q((R-L)/2),r1(Math.max(4,u*.3)))+
  /* the shaft with its keyway, in front of the bearing cap */
  (o.cut?"":rCylH(X(-BA-N),X(L-.7),Y(D),q(U/2),"chrome")+`<rect x="${X(-BA-N+.12)}" y="${Y(D+U*.14)}" width="${q(N*.62)}" height="${q(U*.28)}" rx="${q(U*.13)}" fill="#1a1f22" opacity=".85"/><path d="M${X(-BA-N+.16)} ${Y(D+U*.1)}h${q(N*.56)}" stroke="#fff" stroke-opacity=".3" stroke-width=".8"/>`)+
  foot(0)+foot(F2)+
  `<path d="M${X(L+.1)} ${Y(D+r*.98)}L${X(L-.3)} ${Y(D+r*.86)}Q${X(L-.62)} ${Y(D+r*.7)} ${X(L-.66)} ${Y(D+r*.38)}V${Y(D-r*.38)}Q${X(L-.62)} ${Y(D-r*.7)} ${X(L-.3)} ${Y(D-r*.86)}L${X(L+.1)} ${Y(D-r*.98)}Z" fill="url(#zMotor)" stroke="#0b1a2a" stroke-width="${sw}"/><rect x="${X(L-.92)}" y="${Y(D+r*.34)}" width="${q(.28)}" height="${q(r*.68)}" rx="${q(.07)}" fill="url(#zMotor)" stroke="#0b1a2a" stroke-width="${sw}"/>`+
  `<rect x="${X(L)}" y="${Y(D+r)}" width="${q(E-L)}" height="${q(2*r)}" fill="url(#zMotor)" stroke="#0b1a2a" stroke-width="${sw}"/>${fins}`+
  /* the cover over its fan */
  `<path d="M${X(E-.12)} ${Y(D+r*1.04)}H${X(R-.75)}Q${X(R-.08)} ${Y(D+r)} ${X(R)} ${Y(D+r*.55)}V${Y(D-r*.55)}Q${X(R-.08)} ${Y(D-r)} ${X(R-.75)} ${Y(D-r*1.04)}H${X(E-.12)}Z" fill="url(#zMotor)" stroke="#0b1a2a" stroke-width="${sw}"/><path d="M${X(E+.12)} ${Y(D+r*1.02)}V${Y(D-r*1.02)}" stroke="#0b1a2a" stroke-opacity=".55" stroke-width="${sw}"/><path d="M${X(E)} ${Y(D+r*.97)}H${X(R-.8)}" stroke="#fff" stroke-opacity=".4" stroke-width="${sw}"/>${[-.62,-.42,-.22,0,.22,.42,.62].map(c=>`<path d="M${X(R-.52)} ${Y(D+r*c)}H${X(R-.14)}" stroke="${o.lint?"#8b8672":"#0b1a2a"}" stroke-width="${r1(Math.max(1.6,u*.12))}" stroke-linecap="round"/>`).join("")}`+
  /* the ring to lift it by */
  `<path d="M${X(mid-.16)} ${Y(D+r-.02)}V${Y(D+r+.22)}h${q(.32)}V${Y(D+r-.02)}Z" fill="url(#r_ironV)" stroke="#0b0d0f" stroke-width=".7"/><circle cx="${X(mid)}" cy="${Y(D+r+.52)}" r="${q(.34)}" fill="none" stroke="#14181a" stroke-width="${q(.24)}"/><circle cx="${X(mid)}" cy="${Y(D+r+.52)}" r="${q(.34)}" fill="none" stroke="#6d777d" stroke-width="${q(.13)}"/>`+cbox+(o.plate||"")};
/* the end of its shaft towards us: feet, cooling ribs all around, the end shield with four bolts */
ML.end=(x,y,r)=>{const r1=ML.r1,D=a=>a*Math.PI/180,n=40,dx=r*.16,dy=-r*.1,rib=(cx,cy,q,z,c,w)=>Array.from({length:n},(_,i)=>{const a=D(i*360/n),l=Math.cos(a+D(118));return `<path d="M${r1(cx+q*Math.cos(a))} ${r1(cy+q*Math.sin(a))}L${r1(cx+z*Math.cos(a))} ${r1(cy+z*Math.sin(a))}" stroke="${c(l)}" stroke-width="${r1(w)}" stroke-linecap="round"/>`}).join("");
 const foot=k=>`<path d="M${r1(x+k*r*.42)} ${r1(y+r*.8)}L${r1(x+k*r*.62)} ${r1(y+r*1.02)}H${r1(x+k*r*1.12)}V${r1(y+r*.9)}L${r1(x+k*r*.86)} ${r1(y+r*.5)}Z" fill="url(#zMotor)" stroke="#0b1a2a" stroke-width="1.200"/><rect x="${r1(x+(k>0?r*.56:-r*1.14))}" y="${r1(y+r*.98)}" width="${r1(r*.58)}" height="${r1(r*.09)}" rx="2" fill="url(#zMotor)" stroke="#0b1a2a" stroke-width="1"/>${rHexV(r1(x+k*r*.93),r1(y+r*.89),r1(r*.09),r1(r*.075),"chrome")}`;
 return rSh(x+r*.08,r1(y+r*1.09),r1(r*1.2),7)+foot(-1)+foot(1)+rib(x+dx,y+dy,r*.9,r*1.02,()=>"#14283a",r*.075)+`<circle cx="${r1(x+dx)}" cy="${r1(y+dy)}" r="${r1(r*.95)}" fill="#1b3146"/>`+Array.from({length:n},(_,i)=>{const a=D(i*360/n),c=Math.cos(a),s=Math.sin(a);return c>.45&&s>.2||c<-.75&&s>.3?"":`<path d="M${r1(x+r*.99*c)} ${r1(y+r*.99*s)}l${r1(dx)} ${r1(dy)}" stroke="${s<-.1?"#6f9bc0":"#2c4c68"}" stroke-width="${r1(r*.03)}"/>`}).join("")+
  rib(x,y,r*.88,r*1.0,l=>l>.35?"#7ea8ca":l>-.3?"#4a7399":"#223c55",r*.075)+`<circle cx="${x}" cy="${y}" r="${r1(r*.92)}" fill="url(#zMotor)" stroke="#0b1a2a" stroke-width="1.400"/><circle cx="${x}" cy="${y}" r="${r1(r*.8)}" fill="none" stroke="#0b1a2a" stroke-opacity=".45" stroke-width="1.200"/><path d="M${r1(x-r*.84)} ${r1(y-r*.12)}A${r1(r*.85)} ${r1(r*.85)} 0 0 1 ${r1(x-r*.12)} ${r1(y-r*.84)}" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="3" stroke-linecap="round"/>`+[45,135,225,315].map(a=>rBolt(r1(x+r*.86*Math.cos(D(a))),r1(y+r*.86*Math.sin(D(a))),r1(r*.04))).join("")};
/* where the nameplate of such a motor sits: [x,y,w,h] */
ML.sideP=(x,y,u,F)=>{const [D,F2]=ML.FR[F],E=F2+D*.12,w=D*.62,h=w*.5;return [x+(E-w-.35)*u,y-(D+h*.5)*u,w*u,h*u].map(ML.r1)};
/* the three windings, evenly fed */
ML.amps=(hp,v,load,law)=>{const {MOT3,cx,motM}=WX.EQ,M=motM(hp,460,"y","bare"),n=M.W/M.T,V=v/Math.sqrt(3),P=[0,1,2].map(f=>({f,s:1,t:1})),A=[0,-120,120].map(d=>[V*Math.cos(d*Math.PI/180),V*Math.sin(d*Math.PI/180)]);let a=.8,b=1;
 for(let i=0;i<40;i++){const w=(a+b)/2;if(MOT3.tq(M,w,P,A)>M.T*(load*(law?(w/n)**2:1)+.02))a=w;else b=w}
 const w=(a+b)/2,y=cx.inv(cx.add([M.r1,M.x1],MOT3.rot(M,1-w).z)),I=cx.abs(y)*V,pf=y[0]/cx.abs(y),kw=3*V*I*pf/1000,out=M.T*load*(law?(w/n)**2:1)*w/746;return {rpm:w*1800,a:I,pf,kw,hp:out,eff:out*74.6/kw}};
ML.key=(W,s,k="vf")=>{const B=W.M.B,p=B.key(k);s.split(" ").forEach(x=>WX.kpKey(p,x,B));W.BN.live()};
