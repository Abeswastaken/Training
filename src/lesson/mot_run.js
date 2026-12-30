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
/* ---------- the machines of these lessons ----------
 ML.unit(o)   a fan motor behind a fused disconnect. ML.drive(o)  the same with a drive in between. o: {pa di vf mo} what is different about a part, env the air side, run how many seconds it has run already */
ML.UNIT={p:`pa panel3 0 30 Panel
di fdisc3 290 60 Fused disconnect
mo m3 290 310 Fan motor`,w:`pa.L3 di.L3 ye
pa.L2 di.L2 or
pa.L1 di.L1 br
di.T1 mo.T1 br
di.T2 mo.T2 or
di.T3 mo.T3 ye`,s:"pa 0 30,di 290 60,mo 160 310"};
ML.DRV={p:`pa panel3 0 30 Panel
di fdisc3 20 260 Fused disconnect
vf vfd 270 20 Drive
mo m3 460 680 Fan motor`,w:`pa.L1 di.L1 br
pa.L2 di.L2 or
pa.L3 di.L3 ye
di.T1 vf.L1 br
di.T2 vf.L2 or
di.T3 vf.L3 ye
vf.T1 mo.T1 br
vf.T2 mo.T2 or
vf.T3 mo.T3 ye`,s:"pa 0 30,di 290 60 -,vf 30 310,mo 140 940"};
/* the same with the motor beside the drive: on a desk the whole machine is in sight at once */
ML.DRVW={...ML.DRV,p:ML.DRV.p.replace("di fdisc3 20 260","di fdisc3 30 260").replace("mo m3 460 680","mo m3 720 420")};
ML.mach=(D,o,st)=>{const B=WL.board(D.p,D.w,st,o.s||D.s,{kind:"vav",vav:.8,...o.env},.2);if(o.run){B.run(o.run);B.msgs=[]}return B};
ML.unit=(o={})=>ML.mach(ML.UNIT,o,{pa:{v:480,amps:40,...o.pa},di:{amps:20,on:false,...o.di},mo:{hp:10,v:460,dr:"fan",top:true,...o.mo}});
ML.drive=(o={})=>ML.mach(o.more?ML.add(o.wide?ML.DRVW:ML.DRV,o.more):o.wide?ML.DRVW:ML.DRV,o,{pa:{v:480,amps:40,...o.pa},di:{amps:25,on:true,...o.di},vf:{hp:10,mA:12.3,mRpm:1763,mHp:10,mode:"off",hr:60,d2:"none",d3:"none",d4:"none",acc:8,dec:8,...o.vf},mo:{hp:10,v:460,dr:"fan",top:true,...o.mo},...(o.more||{}).st});
/* more parts beside the drive: o.more {p, w, s as above, st their states} */
ML.add=(D,m)=>({p:D.p+"\n"+m.p,w:D.w+"\n"+m.w,s:D.s+","+m.s});
/* where a phone looks on the board with the drive */
ML.DSP=[["Drive",20,302,380,300],["Terminals",20,600,380,300],["Motor",70,820,400,330]];ML.dsp=()=>WL.wide()?null:ML.DSP;
/* ---------- the insulation ----------
 ML.meg(st,V,min,tf)  megohms from the winding to the frame, as the bench has them: st what is wrong with the motor ({damp:.5}, {meg:8}, {crk:380}), tf its winding in °F */
ML.meg=(st,V,min,tf)=>{const B=WX.mkBoard();WX.mk(B,"mo m3 0 0 Motor","",{mo:{hp:10,v:460,dr:"fan",...st}});B.env=WX.newEnv({tw:tf==null?77:tf});B.tick(.01);const k=B.key("mo").id;return B.meg(k+":T1",k+":SH",V,min)};
/* "1697 MΩ" */
ML.mo=x=>WX.megTxt(x).join(" ");
/* ---------- a megger, 220 x 296 ----------
 ML.mega(x,y,s,{mo, V, t})  mo what it reads (null: nothing yet), V its test volts, t how long the button has been down ("1:00"). Its leads leave at ML.jack(x,y,s,"bk"|"rd") */
ML.jack=(x,y,s,c)=>[ML.r1(x+(c==="bk"?56:164)*s),ML.r1(y+286*s)];
ML.mega=(x,y,s,o)=>{WL.defs();const T=(...a)=>TL.t(...a).replace("<text ",'<text class="lsFix" '),/* the same colors in both themes */mo=o.mo,P=(a,r)=>[ML.r1(110+r*Math.sin(a*Math.PI/180)),ML.r1(140-r*Math.cos(a*Math.PI/180))],A=v=>-56+112*Math.max(0,Math.min(1,(Math.log10(Math.max(.01,v))+2)/6)),a=mo==null?-56:A(mo),[n,u]=mo==null?["---","MΩ"]:WX.megTxt(mo),ink="#1f2a22",
 tick=[[.01,"0"],[.1,""],[1,"1"],[10,"10"],[100,"100"],[1e3,"1G"],[1e4,"∞"]].map(([v,l])=>{const q=A(v),[x1,y1]=P(q,96),[x2,y2]=P(q,88),[x3,y3]=P(q,78);return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${ink}" stroke-width="1.800"/>`+(l?T(x3,y3+4,l,11,ink):"")}).join(""),arc=(p,q,r)=>{const [x1,y1]=P(p,r),[x2,y2]=P(q,r);return `M${x1} ${y1}A${r} ${r} 0 0 1 ${x2} ${y2}`},[nx,ny]=P(a,92),[mx,my]=P(a,34);
 return `<g transform="translate(${x} ${y}) scale(${s})">${rSh(114,292,104,8)}
  <path d="M26 4H194Q216 4 216 28V252Q216 290 182 290H38Q4 290 4 252V28Q4 4 26 4Z" fill="url(#r_blackF)" stroke="var(--bk-rim)" stroke-width="1.600"/><path d="M34 13H186Q206 13 206 34V250Q206 280 178 280H42Q14 280 14 250V34Q14 13 34 13Z" fill="url(#wsJaw)" stroke="#5d0f06" stroke-width="1.400"/><path d="M22 60V36Q22 21 38 21H150" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="3" stroke-linecap="round"/>
  <rect x="22" y="30" width="176" height="130" rx="10" fill="#14181a" stroke="#000" stroke-width="1"/><rect x="29" y="37" width="162" height="116" rx="5" fill="url(#wsLcd)"/>
  <path d="${arc(-56,56,96)}" fill="none" stroke="${ink}" stroke-width="2"/><path d="${arc(-56,a,92)}" fill="none" stroke="${mo!=null&&mo<5?"#a42a15":ink}" stroke-width="5" opacity=".6"/>${tick}<path d="M${mx} ${my}L${nx} ${ny}" stroke="${mo!=null&&mo<5?"#a42a15":ink}" stroke-width="2.600" stroke-linecap="round"/>
  <text x="122" y="136" style="font:700 27px var(--mono),monospace;text-anchor:end;fill:${ink}">${n}</text>${T(127,136,u,15,ink,"start")}${T(35,149,`${o.V||500} V`,11.5,ink,"start",600)}${T(185,149,o.t||"",11.5,ink,"end",600)}
  <rect x="29" y="37" width="162" height="116" rx="5" fill="url(#rGlass)" opacity=".5"/>
  ${[250,500,1000].map((v,i)=>`<rect x="${24+i*60}" y="172" width="52" height="24" rx="7" fill="${v===(o.V||500)?"#ffd257":"url(#wsFace)"}" stroke="#0b0d0f" stroke-width="1.200"/>${T(50+i*60,189,v+" V",13,v===(o.V||500)?"#1d2327":"#e8ecee")}`).join("")}
  <circle cx="110" cy="238" r="33" fill="#1b1f22" stroke="#000" stroke-width="1"/><circle cx="110" cy="238" r="27" fill="url(#wsYel)" stroke="#6a4a00" stroke-width="1.400"/><circle cx="103" cy="229" r="11" fill="#fff" opacity=".25"/>${T(110,243,"TEST",14,"#2a1d00")}
  ${[["56","#14181a","−"],["164","#c0281c","+"]].map(([X,c,g])=>`<circle cx="${X}" cy="262" r="13" fill="#0c0e10" stroke="#59636a" stroke-width="1.600"/><circle cx="${X}" cy="262" r="8" fill="${c}" stroke="#000" stroke-width="1"/>${T(+X+(g==="+"?22:-22),268,g,18,"#fff")}`).join("")}</g>`};
/* a test lead along a path, and the clip at its end: x y what it bites, a where the lead comes from (degrees, 0 from below) */
ML.lead=(d,c)=>`<path d="${d}" fill="none" stroke="var(--bk-rim)" stroke-width="7" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c==="rd"?"#b3261b":"#171b1e"}" stroke-width="5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity="${c==="rd"?.35:.22}" stroke-width="1.300" stroke-linecap="round" transform="translate(-1 -1)"/>`;
ML.clip=(x,y,a,c)=>`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-6 -3L-9 22L-4 30H4L9 22L6 -3L2.500 1V12H-2.500V1Z" fill="url(#r_chromeV)" stroke="#23282b" stroke-width="1"/><path d="M-8 20L-5.500 54Q0 60 5.500 54L8 20Q0 27 -8 20Z" fill="${c==="rd"?"#c0281c":"#22272b"}" stroke="${c==="rd"?"#5d0f06":"var(--bk-rim)"}" stroke-width="1"/><path d="M-4 27L-2.500 48" stroke="#fff" stroke-opacity=".35" stroke-width="1.600" stroke-linecap="round"/></g>`;
/* ---------- one slot of the stator, cut across, 320 x 350 ----------
 ML.slot(x,y,s,{c,fl})  c: dry, damp, dirty or crack. fl: the group that ML.flow fills with what gets through */
ML.WIRE=[];[54,77,100,123,163,186,209,232].forEach((y,r)=>{for(let i=0;i<(r%2?3:4);i++)ML.WIRE.push([(r%2?125:112)+i*25,y])});
ML.slot=(x,y,s,o)=>{const c=o.c,U="M88 300V262Q88 250 94 244V62Q94 24 128 24H172Q206 24 206 62V244Q212 250 212 262V300Z",L="M97 246V64Q97 31 130 31H170Q203 31 203 64V246",W=([a,b],i)=>{const bad=c==="crack"&&a===112&&b===100;return `<circle cx="${a}" cy="${b}" r="11.600" fill="#4b2410" stroke="#241005" stroke-width=".8"/><circle cx="${a}" cy="${b}" r="8.600" fill="url(#mlCu)"/><path d="M${a-6} ${b-3.500}A7 7 0 0 1 ${a+1.500} ${b-7}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.400" stroke-linecap="round"/>${bad?`<path d="M${a-12.500} ${b-3}L${a-7.500} ${b-1}L${a-8.500} ${b+2.500}L${a-13} ${b+3.500}Z" fill="#e7a56a"/><path d="M${a-9} ${b-9}l3 5 -4 3 3 6" fill="none" stroke="#120802" stroke-width="1.600"/>`:""}`};
 const drops=c==="damp"?[[124,64],[149,66],[174,63],[137,88],[163,90],[112,82],[188,84],[124,111],[150,112],[176,110],[138,142],[165,145],[112,146],[190,143],[124,174],[150,176],[175,173],[137,198],[163,199],[112,222],[124,220],[150,222],[176,221],[189,196],[137,240],[163,241]].map(([a,b],i)=>`<path d="M${a} ${b-5}q4.500 5.500 0 9.500q-4.500 -4 0 -9.500Z" fill="#57b4f0" stroke="#1c5f92" stroke-width=".6" opacity=".95"/><circle cx="${a-1}" cy="${b+1}" r=".9" fill="#fff"/>`).join(""):"";
 return `<defs><radialGradient id="mlCu" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#ffd9a8"/><stop offset=".45" stop-color="#d9813a"/><stop offset="1" stop-color="#8a4313"/></radialGradient></defs><g transform="translate(${x} ${y}) scale(${s})">
  ${rBox(0,0,300,300,16,"iron",{r:2,grain:true})}<path d="${U}" fill="#0f1316" stroke="#0b0d0f" stroke-width="1.600"/><path d="${U}" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="1"/>
  <path d="${L}" fill="none" stroke="#7a6a45" stroke-width="8.600" stroke-linejoin="round"/><path d="${L}" fill="none" stroke="#f0e6c4" stroke-width="6.400" stroke-linejoin="round"/>${c==="crack"?`<path d="M91.500 94L102.500 97.500L102.500 103L91.500 107Z" fill="#0f1316"/>`:""}
  ${c==="damp"?`<path d="M101 244V66Q101 36 131 36H169Q199 36 199 66V244Z" fill="#3b93cf" opacity=".28"/>`:""}<rect x="101" y="139" width="98" height="7" rx="2" fill="#f0e6c4" stroke="#7a6a45" stroke-width="1"/>
  ${ML.WIRE.map(W).join("")}${drops}
  ${c==="dirty"?`<path d="M101 246V196Q112 208 126 200T152 214T178 202T199 214V246Z" fill="#17110a" opacity=".78"/>`:""}
  <path d="M95 248H205L211 262V276H89V262Z" fill="url(#r_tanV)" stroke="#4a3a1c" stroke-width="1.200"/>
  ${c==="dirty"?`<path d="M186 240Q204 238 210 252Q220 270 214 286Q222 300 246 299H88Q84 286 92 278H206Q200 262 196 254Z" fill="#1d150b" opacity=".93"/><path d="M200 246q9 8 10 22M150 288h52M110 292h24" fill="none" stroke="#6b5430" stroke-width="1.600" stroke-linecap="round" opacity=".8"/>`:""}
  <path d="M0 312H300" stroke="none"/><path d="M0 314Q150 308 300 314V342H0Z" fill="url(#r_ironV)" stroke="#0b0d0f" stroke-width="1.400"/>${[36,92,150,208,264].map(q=>`<ellipse cx="${q}" cy="328" rx="13" ry="8" fill="url(#r_alF)" stroke="#23282b" stroke-width="1"/>`).join("")}
  <g class="mlFl">${o.fl||""}</g></g>`};
/* what gets through: dots from the copper to the iron, more and faster the more current. k: 0 to 1 how far they have come */
ML.flow=(c,ua,k,arc)=>{const P=c==="crack"?arc?[[104,100,64,100]]:[]:c==="dirty"?[[188,236,206,248,214,270,218,290,246,300]]:[[104,64,56,64],[104,112,56,112],[104,174,56,174],[104,220,56,220],[196,64,244,64],[196,112,244,112],[196,174,244,174],[196,220,244,220]];
 const n=c==="crack"?6:c==="dirty"?9:Math.max(1,Math.min(5,Math.round(1.6+1.7*Math.log10(Math.max(.1,ua))))),dot=(x,y)=>`<circle cx="${ML.r1(x)}" cy="${ML.r1(y)}" r="4" fill="#ffd257" stroke="#6a4a00" stroke-width="1.100"/>`,at=(p,q)=>{const l=[];let S=0;for(let i=2;i<p.length;i+=2){const d=Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1]);l.push(d);S+=d}let z=q*S;for(let i=0;i<l.length;i++){if(z<=l[i]){const f=z/l[i];return [p[2*i]+(p[2*i+2]-p[2*i])*f,p[2*i+1]+(p[2*i+3]-p[2*i+1])*f]}z-=l[i]}return p.slice(-2)};
 return P.map((p,j)=>Array.from({length:n},(_,i)=>dot(...at(p,(k+i/n+j*.13)%1))).join("")).join("")+(c==="crack"&&arc?`<circle cx="97" cy="100" r="26" fill="url(#wsBang)"/><path d="M106 100l-5 -5 -2 7 -6 -6 -1 6 -6 -3" fill="none" stroke="#fff" stroke-width="2.600" stroke-linejoin="round"/>`:"")};
