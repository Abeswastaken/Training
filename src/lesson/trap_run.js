/* ============ Steam traps that run ============
 A small model and a moving picture for each of the 13 traps. trap_art.js has the cut bodies, trap_out.js the outsides; here are the air, water and steam in them, the parts that move, and what a thermometer and an ear would notice from outside.
 The machine is HL.M.tr. V.k: the trap. V.in: what comes down the pipe, 0 cold start (air and cold water, goes on to 1 once the air is out), 1 a little water with steam behind it, 2 a lot of water, 3 only steam. V.f: 0, or the number of a fault or setting from the trap's opt list.
 S.air share of the air still there, S.w water in front of the valve (over 1 it backs up), S.o how far the valve is open, S.fi and S.fo what is in the pipe before and after it, S.lost live steam lost (0 none, 1 some, 2 a lot), S.T1 and S.T2 the pipe before and after.
 In a pipe: a air, w water, s steam, m steam over a little water, f water with a cloud of flash steam, n nothing moves.
 Everything runs many times faster than in a building. Times are only right against each other. */
const TR={T:{}};
(()=>{
const WA="#3f8fe0",ST="#e2503f",AIR="#c9d2d6",CLD="#f3c3b8",T=TR.T,n1=TA.n,ez=TA.ease;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),to=(S,k,v,s,dt)=>{S[k]+=(v-S[k])*Math.min(1,dt/s)};
TR.C={WA,ST,AIR,CLD};TR.cl=cl;
/* steam temperature, °F, at a gauge pressure in psi (steam tables) */
const SAT=[[0,212],[1,215],[2,219],[5,227],[10,239],[15,250],[30,274],[50,298],[75,320],[100,338],[125,353],[150,366],[175,377]];
TR.ts=P=>{let i=1;while(i<SAT.length-1&&SAT[i][0]<P)i++;const [a,x]=SAT[i-1],[b,y]=SAT[i];return x+(y-x)*(P-a)/(b-a)};
/* ---------- pieces of the picture ---------- */
const R=(x,y,w,h,c)=>w>0&&h>0?`<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${c}"/>`:"",one={a:AIR,n:AIR,w:WA,s:ST};
const bore=(x1,x2,y,h,q)=>q==="m"?R(x1,y,x2-x1,h,ST)+R(x1,y+h-6,x2-x1,6,WA):q==="f"?R(x1,y,x2-x1,h,CLD)+R(x1,y+h*.56,x2-x1,h*.44,WA):R(x1,y,x2-x1,h,one[q]);
const fall=(x,w,y1,y2,q)=>R(x,y1,w,y2-y1,q==="s"?ST:q==="f"?CLD:AIR)+(q==="w"||q==="f"?R(x+w*.16,y1,w*.68,y2-y1,WA):"");
const line="#cfe0fa",surf=(x1,x2,y)=>`<path d="M${x1} ${n1(y)}H${x2}" stroke="${line}" stroke-width="2"/>`,crack=d=>`<path d="${d}" fill="none" stroke="#c0281c" stroke-width="3.400"/>`,dirt=(x,y,k=1)=>`<path transform="translate(${x} ${y}) scale(${k})" d="M0 0l5 -5l6 3l2 8l-6 6l-7 -4z" fill="#8a6a3a" stroke="#3a2a12" stroke-width="1.400"/>`;
/* dots: air gray, steam white, water light blue */
const DG="#6f7d85",DS="#ffffff",DW="#e8f4ff",go=(d,n,c,v=.5,r=3.6,w=5)=>[d,n,c,v,r,w],no=go("M0 0H1",0,DW);
/* ---------- the four that wait until the water is colder than the steam ----------
 d: how many degrees under the steam it opens; slow: seconds the water stands and cools */
const wait=q=>({st0:V=>({k:V.f&&V.f===q.hang?1:0,sh:0,w:.1,d:100}),
 go(S,V,dt){const cold=V.in===0,d0=q.d(V),short=!!V.f&&V.f===q.short,hang=!!V.f&&V.f===q.hang,grit=!!V.f&&V.f===q.grit;
  if(cold&&S.k<.7)S.air=Math.max(0,S.air-dt*.16);
  const open=1-S.k,qi=[.1,.085,.5,0][V.in],qo=Math.min(.62*open,S.w/dt+qi);S.w=cl(S.w+(qi-qo)*dt,0,1.4);if(V.in===2&&open>.6)to(S,"w",.8,.6,dt);const wet=S.w>.1;
  if(cold)to(S,"d",100,2,dt);else if(V.in===2&&!hang)to(S,"d",d0+4,1.5,dt);else if(!wet)to(S,"d",0,.4,dt);else if(S.k>.5){if(S.w>.38)S.d+=dt*d0/q.slow;else to(S,"d",.5,.8,dt)}
  S.sh=hang?1:short?0:S.d>=d0?0:S.d<=2?1:S.sh;to(S,"k",grit?S.sh*.8:S.sh,.16,dt);S.o=1-S.k;
  const run=S.o>.3,flash=TR.ts(this.p)-S.d>216;S.lost=!cold&&V.in!==2&&(short&&!wet||short&&V.in===1)?2:grit&&!cold&&S.k>.6&&!wet?1:0;
  S.fi=cold?(S.air>.02?"a":"w"):S.w>.62?"w":V.in===3||hang?(hang&&S.w>.3?"w":"s"):"m";if(hang&&cold)S.fi="a";
  S.fo=S.lost?"s":!run?"n":cold?(S.air>.02?"a":"w"):wet||V.in===2?(flash?"f":"w"):"n";S.loud=S.lost?.6:run&&(wet||cold)?.45:0}});
/* ---------- the ones with a float ---------- */
const lift=(S,V,dt,q)=>{S.f=cl(S.f+(S.W-S.q)/3600/1.6*dt,0,1.18)};

T.rad={...wait({d:()=>12.5,slow:3.2,short:1,hang:2}),n:"Radiator trap",p:1,box:[418,86,362],nb:[418,90,356],opt:["Break it",["Good bellows","Cracked, too short","Cracked, hangs down"]],
 dyn(S,V){const cold=V.in===0,gas=S.air>.02||V.f===2?AIR:ST,lv=312-150*cl(S.w),y1=254+S.k*22;
  let s=bore(14,352,236,24,S.fi)+R(352,152,96,160,gas)+R(352,lv,96,312-lv,WA)+fall(388,24,312,462,S.fo);if(cold&&S.air>.02)s+=R(14,255,338,5,WA);
  const n=9,len=y1-154;let pl="M374 154";for(let i=0;i<n;i++)pl+=`L368 ${n1(154+len*(i+.5)/n)}L374 ${n1(154+len*(i+1)/n)}`;pl+="H426";for(let i=n-1;i>=0;i--)pl+=`L432 ${n1(154+len*(i+.5)/n)}L426 ${n1(154+len*i/n)}`;
  s+=`<path d="${pl}Z" fill="url(#taSteel)" stroke="#262b2f" stroke-width="1.300"/>`;for(let i=1;i<n;i++)s+=`<path d="M374 ${n1(154+len*i/n)}H426" stroke="#7f898f"/>`;if(V.f)s+=crack("M432 190l-10 9l9 8l-11 9l8 8");
  return s+`<path d="M400 ${n1(y1)}V${n1(y1+38)}" stroke="#4b5459" stroke-width="5"/><path d="M386 ${n1(y1+34)}Q400 ${n1(y1+70)} 414 ${n1(y1+34)}Z" fill="url(#taBall)" stroke="#262b2f" stroke-width="1.300"/>`},
 way(S,V){const d="M14 248H350Q361 250 361 270V292Q364 306 398 312Q400 314 400 320V462",a=V.in===0&&S.air>.02&&V.f!==2;return [go(d,a||S.lost?14:0,a?DG:DS,S.lost?.9:.5),go("M14 257H348Q358 260 360 292Q366 306 396 310Q400 312 400 320V462",S.o>.3&&S.w>.1&&!a?11:0,DW,.9,3.4,3),no]},
 parts:[["bellows","Bellows",()=>[430,200],[560,200],[566,170],"Sealed, with a little liquid inside. Steam makes the liquid boil, and its pressure stretches the bellows."],["cone","Cone",S=>[412,298+S.k*22],[560,282],[566,296],"It hangs on the bellows and plugs the hole."],["seat","Seat",()=>[418,334],[560,346],[566,346],"The edge of the hole. Clean it when you put a new bellows in."],["cap","Cap",()=>[470,142],[560,128],[566,118],"Unscrew it to change the bellows. The body stays in the pipe."],["union","Union",()=>[277,226],[232,190],[270,196],"Take it apart to lift the trap off the radiator."]]};

T.bp={...wait({d:()=>22,slow:3.6,grit:1}),n:"Balanced pressure trap",p:10,box:[418,96,330],nb:[414,96,324],opt:["Break it",["Good","Dirt on the seat"]],
 dyn(S,V){const cold=V.in===0,gas=S.air>.02?AIR:ST,lv=300-144*cl(S.w),k=S.k,h=n1(10+k*14),cy=216+k*12,tip=286+k*14;
  let s=bore(14,336,236,24,S.fi)+(cold&&S.air>.02?R(14,255,322,5,WA):"")+R(336,156,128,144,gas)+R(336,lv,128,300-lv,WA)+R(392,300,16,24,S.fo==="s"?ST:S.o>.3?(S.fo==="a"?AIR:WA):AIR)+bore(392,786,324,24,S.fo);
  s+=`<ellipse cx="400" cy="${n1(cy)}" rx="44" ry="${h}" fill="url(#taSteel)" stroke="#262b2f" stroke-width="1.300"/><ellipse cx="400" cy="${n1(cy)}" rx="34" ry="${n1(h*.6)}" fill="${k>.4?"#e8a59c":"#9fbde8"}" opacity=".8"/><path d="M356 ${n1(cy)}H444" stroke="#5b656b" stroke-width="2"/><path d="M400 ${n1(cy+h)}V${n1(tip-12)}" stroke="#4b5459" stroke-width="4"/><path d="M392 ${n1(tip-14)}L400 ${n1(tip)}L408 ${n1(tip-14)}Z" fill="url(#taBall)" stroke="#262b2f"/>`;
  return s+(V.f?dirt(404,300,.7):"")},
 way(S,V){const a=V.in===0&&S.air>.02;return [go("M14 248H338Q352 250 354 282L400 298V336H786",a||S.lost?14:0,a?DG:DS,S.lost?.8:.4),go("M14 256H340Q352 262 356 288L400 300V340H786",S.o>.3&&!a&&S.w>.1?12:0,DW,.6,3.4,3),no]},
 parts:[["capsule","Capsule",S=>[436,216+S.k*12],[570,206],[512,196],"Two thin steel plates, welded at the rim. The liquid inside boils a little earlier than water does, so it swells just before the steam gets there."],["valve","Valve",S=>[405,282+S.k*14],[570,290],[512,282],"It sits on the capsule and moves only a few hundredths of an inch."],["cap","Cap",()=>[482,146],[570,136],[512,126],"Unscrew it, and capsule and seat come out. The body stays in the pipe."]]};

T.bm={...wait({d:V=>V.f===1?140:50,slow:4.6}),n:"Bimetal trap",p:100,box:[400,112,280],nb:[400,120,270],opt:["The return",["Open","Pushes back with half the pressure"]],
 dyn(S,V){const cold=V.in===0,gas=S.air>.02?AIR:ST,lv=316-108*cl(S.w),q=S.k*10,vx=462-q;
  let s=bore(14,314,250,24,S.fi)+(cold&&S.air>.02?R(14,268,300,6,WA):"")+R(314,208,124,108,gas)+R(314,lv,124,316-lv,WA)+R(438,244,14,12,S.o>.3?(S.fo==="a"?AIR:WA):AIR)+R(452,226,34,72,S.fo==="f"?CLD:AIR)+(S.fo==="f"||S.fo==="w"?R(452,262,34,36,WA):"")+bore(486,786,250,24,S.fo);
  s+=`<path d="M352 250H${n1(vx)}" stroke="#4b5459" stroke-width="4"/>`;for(let i=0;i<6;i++){const x=n1(362+i*12+q*i/6),b=4+S.k*7,c=n1(+x+b);s+=`<path d="M${x} 222Q${c} 250 ${x} 278" stroke="#262b2f" stroke-width="5" fill="none"/><path d="M${x} 222Q${c} 250 ${x} 278" stroke="#d1a13a" stroke-width="2.200" fill="none"/>`}
  return s+TA.hex(350,250,8,20)+`<circle cx="${n1(vx)}" cy="250" r="9" fill="url(#taBall)" stroke="#262b2f"/>`},
 way(S,V){const a=V.in===0&&S.air>.02;return [go("M14 260H320Q340 216 400 214Q430 218 445 250H786",a?14:0,DG,.4),go("M14 268H320Q340 300 400 300Q434 296 445 250H470L486 264H786",S.o>.3&&!a&&S.w>.1?13:0,DW,.6,3.4,3),no]},
 parts:[["discs","Bimetal discs",()=>[392,274],[392,366],[392,368],"Two metals glued back to back. One grows more than the other when it gets hot, so the discs bend.",{a:"middle",n:"middle"}],["valve","Valve",S=>[468-S.k*10,243],[556,176],[500,166],"It sits behind the hole. When the discs bend, they pull it shut."],["cover","Cover",()=>[420,184],[480,142],[430,142],"Four bolts, and everything inside comes out."]]};

T.le={...wait({d:V=>V.f===1?110:50,slow:5}),n:"Liquid expansion trap",p:15,box:[396,72,312],nb:[396,78,318],opt:["The adjuster",["Set to 200°F","Set to 140°F"]],
 dyn(S,V){const cold=V.in===0,air=S.air>.02,ext=S.k*12,rx=410+ext,run=S.o>.3;
  let s=bore(14,264,300,24,S.w>.6?"w":S.fi)+(cold&&air?R(14,319,250,5,WA):"")+R(264,276,252,72,WA)+(cold&&air?R(264,276,252,32,AIR):S.w<.5&&!cold?R(264,276,252,14*(1-S.w),ST):"")+R(516,306,12,12,run&&air?AIR:WA)+R(528,284,52,56,air?AIR:WA)+R(548,120,24,164,air?AIR:WA)+bore(548,786,104,24,S.fo);if(!air&&S.fo==="n")s+=R(548,116,238,12,WA);
  s+=`<rect x="250" y="290" width="150" height="44" rx="6" fill="url(#taBrassH)" stroke="#5a4210"/><rect x="262" y="298" width="126" height="28" rx="4" fill="#e8b83c" opacity=".6"/>`;let p="M400 294";for(let i=0;i<7;i++)p+=`l${n1((10+ext)/14)} -4l${n1((10+ext)/14)} 4`;
  return s+`<path d="${p}V330H400Z" fill="url(#taSteelH)" stroke="#262b2f"/><path d="M${n1(rx)} 312H${n1(rx+86)}" stroke="#4b5459" stroke-width="5"/><path d="M${n1(rx+86)} 300L${n1(rx+104)} 312L${n1(rx+86)} 324Z" fill="url(#taBall)" stroke="#262b2f"/>`},
 way(S,V){const a=V.in===0&&S.air>.02;return [go("M14 308H262Q270 284 300 284H490L520 312H556V116H786",a?15:0,DG,.4),go("M14 318H262Q276 342 310 342H480L520 312H560V118H786",S.o>.3&&!a&&S.w>.1?14:0,DW,.45,3.4,3),no]},
 parts:[["oil","Oil",()=>[320,300],[300,236],[318,240],"A sealed tube full of oil. Oil grows a lot when it warms up, and it pushes the rod."],["valve","Valve",S=>[500+S.k*12,302],[482,228],[446,222],"The rod presses it into the hole."],["adjuster","Adjuster",()=>[206,312],[206,378],[232,384],"Turn it, and the trap opens at another temperature, from 140 to 212°F.",{a:"middle",n:"middle"}],["riser","Outlet points up",()=>[542,190],[516,196],[516,196],"So the oil always lies in water. Steam would be too hot for it."]]};

T.ft={n:"Float trap (F&T)",p:5,box:[420,78,366],nb:[420,86,352],opt:["Break it",["Good","Air vent stuck shut","Hole in the float","Dirt under the valve"]],st0:()=>({f:.1,fl:.1,v:0,W:0,q:0}),
 go(S,V,dt){const cold=V.in===0,stuck=V.f===1,hole=V.f===2,grit=V.f===3;if(stuck)S.air=1;else if(cold)S.air=Math.max(0,S.air-dt*.15);else S.air=0;const air=S.air>0;
  to(S,"W",stuck?6:air?60:[90,90,500,0][V.in],1,dt);to(S,"v",stuck||!cold?1:0,.5,dt);S.fl=hole?0:S.f;S.o=cl((S.fl-.1)/.55,grit?.24:0,1);let q=650*S.o;const f=S.f+(S.W-q)/3600/1.6*dt*1.3;if(f<.004){q=S.W;S.f=.004}else S.f=Math.min(1.18,f);S.q=q;
  S.w=S.f>1?1.2:.3;S.lost=grit&&!air&&S.f<.02?2:0;S.fi=stuck?"a":air?"a":S.f>1.02?"w":V.in===3?"s":"m";S.fo=S.lost?"s":air?(stuck?"n":"a"):S.q>6?"f":"n";S.loud=S.lost?.75:S.q>6?.15+.3*S.o:air&&!stuck?.3:0;S.d=0},
 lvl:(S,V)=>V.f===3&&S.f<.06?366-38*S.f/.06:cl(372-(44+S.f*150),152,372),
 dyn(S,V){const g=TA.ftGeo(cl(S.fl,0,.86)),lv=this.lvl(S,V),full=S.f>1.02,air=S.air>0,gas=air?AIR:ST;
  let s=bore(14,272,170,24,S.fi)+(air&&S.W>12?R(14,189,258,5,WA):"")+R(272,150,268,222,gas)+R(540,176,34,12,AIR)+R(556,184,16,154,AIR)+`<path d="M574 176H596V188H574Z" fill="url(#taCut)" stroke="#262b2f" stroke-width="1.200"/>`;
  s+=R(272,lv,268,372-lv,WA)+surf(272,540,lv);if(!full&&S.W>12)s+=`<path d="M274 191Q290 194 291 ${n1(lv)}" fill="none" stroke="${WA}" stroke-width="${n1(2+S.W/90)}"/>`;
  s+=R(540,344,16,12,S.o>.02?S.lost?ST:WA:AIR)+R(556,338,40,24,S.lost?ST:AIR)+bore(596,786,338,24,S.fo);if(S.q>4&&!S.lost)s+=R(552,344,46,18,WA);
  const ch=n1(14+S.v*12),tip=n1(530+S.v*10);s+=`<ellipse cx="512" cy="182" rx="${ch}" ry="15" fill="url(#taSteel)" stroke="#262b2f"/><path d="M${n1(512-ch*.5)} 172v20M512 168v28M${n1(512+ch*.5)} 172v20" stroke="#7f898f"/><path d="M${n1(512+ch)} 182H${tip-6}" stroke="#4b5459" stroke-width="3"/><path d="M${tip-8} 175L${tip} 182L${tip-8} 189Z" fill="url(#taBall)" stroke="#262b2f"/>`;
  const arm=`M${n1(g.bx)} ${n1(g.by)}L${g.P[0]} ${g.P[1]}L${n1(g.pad[0])} ${n1(g.pad[1])}`;s+=`<path d="${arm}" stroke="#2a3034" stroke-width="7" fill="none" stroke-linejoin="round"/><path d="${arm}" stroke="#d5dde1" stroke-width="4" fill="none" stroke-linejoin="round"/><circle cx="${n1(g.bx)}" cy="${n1(g.by)}" r="${g.r}" fill="url(#taBall)" stroke="#262b2f"/>`;
  if(V.f===2)s+=`<path d="M${n1(g.bx-g.r+3)} ${n1(g.by-8)}Q${n1(g.bx)} ${n1(g.by-13)} ${n1(g.bx+g.r-3)} ${n1(g.by-8)}A${g.r-1} ${g.r-1} 0 0 1 ${n1(g.bx-g.r+3)} ${n1(g.by-8)}Z" fill="${WA}" opacity=".75"/><circle cx="${n1(g.bx+12)}" cy="${n1(g.by-20)}" r="4.500" fill="#12161a"/>`;
  return s+`<circle cx="${g.P[0]}" cy="${g.P[1]}" r="4.500" fill="url(#taBall)" stroke="#262b2f"/><rect x="${n1(g.pad[0]-4)}" y="${n1(g.pad[1]-8)}" width="8" height="16" rx="2" fill="url(#taSteel)" stroke="#262b2f"/>`+(V.f===3?dirt(533,344):"")},
 way(S,V){const air=S.air>0,vent=air&&S.v<.6,g=Math.max(160,this.lvl(S,V));return [vent?go("M14 180H500Q548 178 564 190V349H786",15,DG,.4,4.5,5):S.lost?go("M14 180H330Q480 230 520 340L560 350H786",14,DS,.8,4,6):go("M14 179H400",V.f===1||S.fi!=="m"&&S.fi!=="s"||S.fi==="s"&&S.o<.02?0:6,DS,.2,4,5),go(`M470 ${n1(g+8)}Q500 352 540 350H786`,S.q>6&&!S.lost&&!air?11:0,DW,.3+S.q/650,3.4,3),no]},
 parts:[["float","Float",S=>{const g=TA.ftGeo(cl(S.fl,0,.86));return [g.bx,g.by-24]},[330,112],[312,112],"A hollow steel ball. The water lifts it, and its lever opens the valve.",{a:"end",n:"middle"}],["vent","Air vent",()=>[512,168],[600,106],[512,112],"A small thermostatic valve. Cold, it's open and lets the air out. Steam shuts it.",{n:"middle"}],["valve","Valve",()=>[541,356],[632,414],[560,420],"Under water, so steam can't reach it. The float opens it as wide as needed.",{n:"middle"}],["seal","Water over the valve",()=>[430,364],[404,424],[372,420],"Steam would have to push all of it out before it could leave.",{a:"end",n:"middle"}]]};

T.ff={n:"Free float trap",p:100,box:[420,78,366],nb:[420,86,352],st0:()=>({f:.12,W:0,q:0}),
 go(S,V,dt){if(V.in===0)S.air=Math.max(0,S.air-dt*.15);const air=V.in===0;to(S,"W",[60,90,500,0][V.in],1,dt);S.o=cl((S.f-.12)/.5,0,1);S.q=650*S.o;S.f=cl(S.f+(S.W-S.q)/3600/1.6*dt*1.3,0,1);S.w=.3;S.lost=0;S.d=0;S.fi=air?"a":V.in===3?"s":"m";S.fo=S.q>6?air?"w":"f":"n";S.loud=S.q>6?.15+.3*S.o:0},
 geo(S){const lv=372-(36+S.f*150),cy=Math.min(338,lv+12);return {lv,cy,cx:506-cl((338-cy)/40)*18}},
 dyn(S,V){const g=this.geo(S),gas=S.fi==="a"?AIR:ST;return bore(14,272,170,24,S.fi)+(S.fi==="a"?R(14,189,258,5,WA):"")+R(272,150,268,222,gas)+R(272,g.lv,268,372-g.lv,WA)+surf(272,540,g.lv)+(S.W>12?`<path d="M274 191Q290 194 291 ${n1(g.lv)}" fill="none" stroke="${WA}" stroke-width="${n1(2+S.W/90)}"/>`:"")+R(540,344,8,12,S.o>.02?WA:AIR)+bore(548,786,338,24,S.fo)+`<circle cx="${n1(g.cx)}" cy="${n1(g.cy)}" r="32" fill="url(#taBall)" stroke="#262b2f"/><path d="M${n1(g.cx-32)} ${n1(g.cy)}A32 8 0 0 0 ${n1(g.cx+32)} ${n1(g.cy)}" stroke="#8b959b" fill="none"/>`},
 way(S){const g=this.geo(S);return [go("M14 179H400",S.fi==="m"?6:S.fi==="a"?7:0,S.fi==="a"?DG:DS,.2,4,5),go(`M440 ${n1(Math.min(360,g.cy+30))}Q520 368 540 350H786`,S.q>6?11:0,DW,.3+S.q/650,3.4,3),no]},
 parts:[["ball","Ball",S=>{const g=T.ff.geo(S);return [g.cx,g.cy-22]},[340,112],[330,112],"It floats, and it is the valve. No lever, no hinge: nothing else moves.",{a:"end",n:"middle"}],["seat","Seat",()=>[540,356],[632,414],[560,420],"Three points hold the ball in front of the hole, so it shuts tight.",{n:"middle"}],["seal","Water over the seat",()=>[430,364],[404,424],[372,420],"Steam can't reach the hole.",{a:"end",n:"middle"}]]};

T.ob={n:"Open bucket trap",p:50,box:[404,34,402],nb:[404,34,402],st0:()=>({b:.2,dn:0,sk:0}),noair:1,
 go(S,V,dt){S.air=0;const q=[.1,.13,.5,0][V.in];if(S.b>.75)S.sk=1;if(S.b<.2)S.sk=0;to(S,"dn",S.sk,.35,dt);const run=S.dn>.5;S.b=cl(S.b+(q-(run?.52:0))*dt,0,.95);S.o=S.dn;S.w=.3;S.d=0;S.lost=0;S.fi=V.in===3?"s":"m";S.fo=run?"f":"n";S.loud=run?.6:0},
 dyn(S,V){const by=170+S.dn*40,bot=by+190,wl=bot-6-S.b*176,t=180+S.dn*40,run=S.dn>.5;
  let s=bore(14,314,120,24,S.fi)+R(314,110,172,296,ST)+R(314,t-26,172,406-t+26,WA)+surf(314,486,t-26)+R(394,70,12,40,run?WA:AIR)+bore(394,786,70,24,S.fo);
  s+=R(346,by,108,190,ST)+R(346,wl,108,bot-4-wl,WA);if(V.in!==3)s+=`<path d="M328 ${n1(t-28)}Q344 ${n1(by-9)} 356 ${n1(by+16)}V${n1(wl)}" fill="none" stroke="${WA}" stroke-width="${V.in===2?8:4}"/>`;
  s+=TA.cut(`M342 ${n1(by)}H346V${n1(bot-4)}H454V${n1(by)}H458V${n1(bot)}H342Z`,"url(#taCutS)")+`<rect x="393" y="108" width="14" height="${n1(bot-128)}" fill="url(#taSteel)" stroke="#262b2f"/>`+R(397,110,6,bot-132,run?WA:AIR);
  return s+`<path d="M424 ${n1(by+20)}V${n1(118+S.dn*12)}H412" fill="none" stroke="#4b5459" stroke-width="3"/><path d="M386 ${n1(120+S.dn*14)}L400 ${n1(105+S.dn*14)}L414 ${n1(120+S.dn*14)}Z" fill="url(#taBall)" stroke="#262b2f"/>`},
 way(S){return [go("M14 128H330",S.fi==="m"?6:0,DS,.25,4,4),go(`M400 ${n1(336+S.dn*30)}V82H786`,S.dn>.5?12:0,DW,.6,3.4,2),no]},
 parts:[["bucket","Bucket",S=>[456,270+S.dn*40],[570,270],[590,270],"Open at the top. It floats until enough water has run into it."],["tube","Tube",S=>[404,240],[570,214],[590,214],"The steam pushes the water out of the bucket, up through this tube."],["valve","Valve",()=>[410,112],[570,132],[590,132],"It hangs on the bucket. When the bucket sinks, it opens."]]};

T.ib={n:"Inverted bucket trap",p:100,box:[404,22,446],nb:[404,22,446],opt:["Break it",["Good","Its water is gone","Little hole plugged"]],st0:V=>({g:V.f===2?.9:.15,u:V.f===2?1:0,fl:V.f===2?1:0,gas:V.in===0||V.f===2?"a":"s",dry:V.f===1?1:0,fill:0}),
 go(S,V,dt){if(S.fill){S.dry=Math.max(0,S.dry-dt*.3);if(!S.dry){V.f=0;S.fill=0}}
  const cold=V.in===0,dry=V.f===1,plug=V.f===2;S.d=0;
  if(cold){S.gas="a";if(!plug)S.air=Math.max(0,S.air-dt*(dry?.2:S.u>.5?.05:.09))}else if(!plug)S.gas="s";
  if(dry){S.g=0;S.fl=0}else if(plug){S.g=Math.min(1,S.g+dt*.4);S.fl=1}
  else{const air=cold&&S.air>.02,inn=cold?(air?(S.u<.5?.4:.13):0):V.in===1?(S.u<.5?.3:0):V.in===3?(S.u<.5?.5:.14):S.g<.3?.03:0;S.g=cl(S.g+(inn-(S.g>.04?.14:0))*dt,.03,1);if(S.g>.82)S.fl=1;if(S.g<.16)S.fl=0}
  to(S,"u",S.fl,.22,dt);S.o=S.fill?0:1-S.u;const open=S.o>.4,air=cold&&S.air>.02;S.w=plug?Math.min(1.3,S.w+dt*.2):.3;
  S.lost=dry&&!cold&&!S.fill?2:0;S.fi=air?"a":plug?"w":V.in===3?(dry?"s":S.g<.95?"s":"w"):V.in===2?"w":open?(dry?"m":S.g>.4?"m":"w"):"w";S.fo=S.lost?"s":!open?"n":air?"a":cold?"w":"f";S.loud=S.lost?1:open&&!cold?.75:open?.3:0},
 pk:S=>4+66*S.g,
 dyn(S,V){const u=S.u,by=172-30*u,pk=this.pk(S),lip=by+180,Ey=by-26,Ly=120+(Ey-120)*.5,tip=Ly-12,dry=V.f===1,wl=342-238*(1-S.dry),q=S.fi==="a"?"a":S.fi;
  let s=bore(14,410,410,20,q)+(q==="a"?R(14,424,396,6,WA):"")+R(390,372,20,40,q==="a"?WA:q==="m"?ST:one[q])+R(314,104,172,268,dry?S.air>.02?AIR:ST:WA)+(dry?R(314,wl,172,372-wl,WA)+surf(314,486,wl):"");
  if(!dry)s+=`<path d="M339 ${n1(by+4)}H461V${n1(by+4+pk)}H339Z" fill="${S.gas==="a"?AIR:ST}"/>`+surf(339,461,by+4+pk);
  s+=R(424,58,12,48,S.fo==="s"?ST:S.fo==="n"||S.fo==="a"?AIR:WA)+bore(424,786,58,20,S.fo)+R(339,by+4,122,176,"#dfe6ea").replace("/>",' opacity=".16"/>');
  s+=TA.cut(`M335 ${n1(by)}H368V${n1(by+4)}H339V${n1(lip)}H335Z`,"url(#taCutS)")+TA.cut(`M376 ${n1(by)}H465V${n1(lip)}H461V${n1(by+4)}H376Z`,"url(#taCutS)");if(V.f===2)s+=dirt(366,n1(by-3),.8);
  s+=`<path d="M392 ${n1(by)}Q392 ${n1(by-18)} 398 ${n1(Ey)}M408 ${n1(by)}Q408 ${n1(by-18)} 398 ${n1(Ey)}" stroke="#39434a" stroke-width="2.800" fill="none"/><path d="M398 ${n1(Ey)}L462 120" stroke="#2a3034" stroke-width="7" stroke-linecap="round"/><path d="M398 ${n1(Ey)}L462 120" stroke="#d5dde1" stroke-width="4" stroke-linecap="round"/><circle cx="462" cy="120" r="4" fill="url(#taBall)" stroke="#262b2f"/>`;
  return s+`<path d="M430 ${n1(Ly)}V${n1(tip+6)}" stroke="#4b5459" stroke-width="3"/><path d="M420 ${n1(tip+10)}Q430 ${n1(tip-6)} 440 ${n1(tip+10)}Z" fill="url(#taBall)" stroke="#262b2f"/>`},
 way(S,V){const by=172-30*S.u,lip=by+180,pk=this.pk(S),dry=V.f===1,air=S.fi==="a",gas=air||S.fi==="s"||S.fi==="m",open=S.o>.4;
  return [dry?go("M14 420H400V300Q392 130 430 112V68H786",S.fill?0:16,air?DG:DS,.8,4,6):go(`M14 418H396Q400 418 400 410V${n1(by+pk+16)}`,gas&&V.f!==2?9:0,air?DG:DS,.45,4,3),go(`M400 372V${n1(lip-14)}Q402 ${n1(lip+4)} 450 ${n1(lip-1)}Q474 ${n1(lip+8)} 475 ${n1(lip-30)}V126Q470 112 430 110V68H786`,open&&!dry?14:0,air?DG:DW,.5,3.4,3),go(`M372 ${n1(by-2)}V124Q376 110 410 109`,!dry&&V.f!==2&&S.g>.1?3:0,S.gas==="a"?DG:ST,.5,2.8,1)]},
 parts:[["bucket","Bucket",S=>[463,260-30*S.u],[578,262],[592,262],"Upside down, open at the bottom. Steam or air under it makes it float. Without them it lies low and holds the valve open."],["hole","Little hole",S=>[372,170-30*S.u],[258,152],[262,152],"It lets the air out, and the steam under the bucket too, a little at a time."],["valve","Valve",S=>[438,108],[578,122],[592,120],"At the very top, so dirt doesn't collect on it. A floating bucket pushes it shut."],["seal","Water",()=>[476,350],[578,344],[592,338],"The body is always full of water. Without it the bucket can't float."]]};

T.td={n:"Disc trap",p:100,box:[404,136,292],nb:[400,130,300],opt:["Break it",["Good","Worn seat","Dirt under the disc","Locked with air"]],st0:V=>({l:V.f===3?0:1,c:V.f===3?1:0,up:V.f===3?0:1,on:0,clk:0,n:0}),
 go(S,V,dt){const cold=V.in===0,worn=V.f===1,grit=V.f===2,lock=V.f===3;S.on+=dt;S.clk=Math.max(0,S.clk-dt);S.d=0;
  if(lock){S.up=0;S.c=1;S.air=1}else if(cold){S.up=1;S.c=0;S.air=Math.max(0,S.air-dt*.12)}
  else if(V.in===2){S.up=1;S.c=0}
  else if(S.up){if(S.on>(V.in===3?.22:1.3)&&!grit){S.up=0;S.on=0;S.c=1;S.clk=.8;S.n++}}
  else{S.c-=dt*(worn?.75:.14);if(S.c<=.3){S.up=1;S.on=0}}
  if(grit&&!cold)S.up=1;to(S,"l",grit?.4:S.up,S.up?.08:.05,dt);S.o=S.l;const open=S.l>.2,air=S.air>.02;S.w=lock?1.2:.2;
  S.lost=grit&&!cold&&V.in!==2?2:worn&&!cold&&V.in!==2?1:V.in===3?1:0;S.fi=air?"a":V.in===3?"s":V.in===1?(grit?"m":open||S.on<2?"w":"m"):"w";if(lock)S.fi="a";
  S.fo=!open||lock?(worn&&S.lost?"s":"n"):air?"a":cold?"w":V.in===3||grit&&V.in!==2?"s":"f";S.loud=lock?0:S.clk>.55?1:open?cold?.3:.8:worn?.3:0},
 dyn(S,V){const dy=n1(244-S.l*20),open=S.l>.2,q=S.fi,under=q==="a"?AIR:q==="s"||q==="m"&&V.f===2?ST:WA,up=S.air>.02?AIR:HA.mix(S.up&&S.c<.1?"#e9d9d6":"#f0a79c",ST,cl(S.c));
  let s=bore(14,408,316,24,q)+R(392,252,16,66,under)+`<path d="M334 ${dy}V200Q334 188 346 188H454Q466 188 466 200V${dy}Z" fill="${up}"/>`+(open?R(334,dy+10,132,252-dy-10,under):"")+R(334,dy,4,252-dy,open?under:up)+R(462,dy,4,252-dy,open?under:up);
  s+=R(344,252,18,20,open?under:AIR)+R(438,252,18,66,open?under:S.fo==="s"?ST:AIR)+bore(438,786,316,24,S.fo);
  return s+`<rect x="338" y="${dy}" width="124" height="10" rx="2" fill="url(#taSteelH)" stroke="#262b2f"/>`+(V.f===2?dirt(372,247,.9):"")+(V.f===1?`<path d="M386 252l5 5l-2 6M414 252l-4 6l3 5" fill="none" stroke="#c0281c" stroke-width="2.600"/>`:"")},
 way(S,V){const dy=n1(256-S.l*20),open=S.l>.2,c=S.fi==="a"?DG:S.fi==="s"||S.fo==="s"?DS:DW;return [go(`M14 328H392Q400 328 400 318V${dy}H447V318Q447 328 458 328H786`,open&&V.f!==3?14:0,c,.75,3.8,3),go("M440 200Q470 226 464 246L447 262V320L460 328H786",V.f===1&&!open?6:0,DS,.7,2.8,1),no]},
 parts:[["disc","Disc",S=>[458,248-S.l*20],[562,262],[514,274],"The only part that moves. It lies loose on the seat."],["room","Chamber",()=>[440,204],[562,206],[514,206],"Steam caught in here presses on the whole disc. The hole below is much smaller, so the disc stays down."],["ring","Inlet",()=>[394,262],[262,240],[282,232],"The pressure in the pipe pushes only here, on a small spot."],["cap","Cap",()=>[470,176],[562,158],[514,158],"It loses heat to the air around it. That's the trap's clock: once the steam in it has cooled, the disc lifts."]]};

T.imp={n:"Impulse trap",p:100,box:[400,106,312],nb:[400,106,306],st0:()=>({l:.5}),
 go(S,V,dt){S.d=0;if(V.in===0)S.air=Math.max(0,S.air-dt*.2);to(S,"l",[1,.38+Math.sin(S.t*9)*.09,.85,.12+Math.sin(S.t*14)*.05][V.in],.25,dt);S.o=S.l;S.w=.3;S.lost=V.in===3?1:0;S.fi=V.in===0&&S.air>.02?"a":V.in===3?"s":V.in===1?"m":"w";S.fo=V.in===3?"s":V.in===0?S.air>.02?"a":"w":"f";S.loud=[.3,.45,.5,.4][V.in]},
 dyn(S,V){const u=18*S.l,y=226-u,q=S.fi,f=q==="a"?AIR:q==="s"?ST:WA;
  let s=bore(14,340,250,24,q)+R(340,236,120,64,f)+R(366,160,68,76,V.in===0?AIR:V.in===2?CLD:ST)+R(392,300,16,30,q==="s"?ST:f)+bore(392,786,330,24,S.fo);if(q==="m")s+=R(340,236,120,14,ST);
  return s+`<path d="M366 236L378 172M434 236L422 172" stroke="#5d666c" stroke-width="2"/><rect x="384" y="${n1(y-30)}" width="32" height="30" fill="url(#taSteel)" stroke="#262b2f"/><rect x="368" y="${n1(y)}" width="64" height="9" rx="2" fill="url(#taSteelH)" stroke="#262b2f"/><path d="M400 ${n1(y+9)}V${n1(282-u)}" stroke="#4b5459" stroke-width="6"/><path d="M390 ${n1(280-u)}L400 ${n1(300-u)}L410 ${n1(280-u)}Z" fill="url(#taBall)" stroke="#262b2f"/><path d="M400 ${n1(y-30)}V${n1(y+9)}" stroke="#262b2f" stroke-width="2" stroke-dasharray="3 2"/>`},
 way(S,V){const c=S.fi==="a"?DG:S.fi==="s"?DS:DW;return [go("M14 262H352Q376 292 400 302V342H786",V.in===3?6:14,c,V.in===3?.5:.3+S.l*.4,3.8,3),go("M360 256Q372 246 380 226Q382 180 400 176V230V340H786",V.in===0?0:4,DS,.5,2.6,1),no]},
 parts:[["piston","Piston",S=>[414,206-18*S.l],[536,204],[512,204],"It rides on the pressure below it. A thin hole goes through it from top to bottom."],["room","Chamber",()=>[428,172],[536,164],[512,164],"Hot water flashes to steam in here and pushes the piston down."],["valve","Valve",S=>[407,290-14*S.l],[536,296],[512,292],"The harder the water pushes, the wider it opens. It never shuts all the way."]]};

/* ---------- no moving parts at all ---------- */
const fixed=(q)=>({st0:()=>({}),fix:1,
 go(S,V,dt){if(V.in===0)S.air=Math.max(0,S.air-dt*.09);const k=q(V);S.o=k.o??1;S.d=0;to(S,"w",k.w,1.6,dt);S.lost=k.lost;S.fi=S.air>.02&&V.in===0?(S.w>.7?"w":"a"):S.w>.7?"w":V.in===3?"s":V.in===1?"m":"w";S.fo=V.in===3?"s":V.in===1?(k.lost?"s":"f"):V.in===0?"w":"f";S.loud=V.in===3?.8:k.lost?.7:.35}});
const pass=(S,V,y=262)=>{const g=S.fi==="a"?DG:DS;return [go(`M14 ${y-3}H786`,V.in===3?16:S.lost?13:V.in===0&&S.air>.02?6:0,g,V.in===3?.8:.5,3.8,4),go(`M14 ${y+5}H786`,V.in===3?0:V.in===1?6:12,DW,V.in===1?.7:.45,3.2,3),no]};
T.or={...fixed(V=>[{w:1.2,lost:0},{w:.1,lost:2},{w:.4,lost:0},{w:0,lost:2}][V.in]),n:"Orifice plate",p:100,box:[400,150,232],nb:[400,140,240],
 dyn(S,V){return bore(14,396,250,24,S.fi)+R(382,258,36,8,S.lost&&V.in===3?ST:V.in===1?CLD:WA)+(V.in===1?R(382,262,36,4,WA):"")+bore(418,786,250,24,S.fo==="s"&&V.in===1?"f":S.fo)+`<path d="M382 226V258H418V226Z" fill="url(#taCutS)" stroke="#262b2f"/><path d="M382 298V266H418V298Z" fill="url(#taCutS)" stroke="#262b2f"/>`},
 way:(S,V)=>pass(S,V),parts:[["hole","The hole",()=>[400,262],[500,190],[470,178],"Drilled once, for one load at one pressure. Nothing opens or shuts it."],["plate","Steel plate",()=>[400,290],[500,350],[470,352],"Held between two flanges."]]};
T.ven={...fixed(V=>[{w:1.1,lost:0},{w:.15,lost:1},{w:.4,lost:0},{w:0,lost:1}][V.in]),n:"Venturi trap",p:100,box:[400,146,232],nb:[400,146,232],
 dyn(S,V){const f=V.in===3?ST:WA,c=V.in===1?CLD:f;return bore(14,300,250,24,S.fi)+`<path d="M300 250H360L392 258V266L360 274H300Z" fill="${V.in===1?ST:f}"/><path d="M391.500 258H408L460 250H500V274H460L408 266H391.500Z" fill="${c}"/>`+(V.in===1?`<path d="M300 266H360L392 263H408L460 268H500V274H460L408 266H392L360 274H300Z" fill="${WA}"/>`:"")+bore(500,786,250,24,V.in===3?"s":"f")+`<path d="M320 250V274M330 250V274M340 250V274" stroke="#5d666c" stroke-width="1.500"/>`},
 way:(S,V)=>pass(S,V),parts:[["throat","Throat",()=>[400,262],[500,190],[486,186],"The pipe narrows, then widens slowly. Flash steam in here gets in the water's way when little comes."],["screen","Screen",()=>[330,254],[250,190],[312,186],"Keeps the dirt out. The throat is small, and it would clog."]]};
T.lab={...fixed(V=>V.f===1?{w:.1,lost:V.in===0?0:2}:V.f===2?{w:1.3,lost:0,o:.2}:[{w:1.2,lost:0},{w:.1,lost:1},{w:.4,lost:0},{w:0,lost:2}][V.in]),n:"Labyrinth trap",p:50,box:[400,124,268],nb:[400,118,280],opt:["The handwheel",["Set right","Opened too far","Closed too far"]],
 dyn(S,V){const lo=V.in===3||V.in===1&&V.f!==2,q=V.f===1?7:V.f===2?-5:0;let s=bore(14,320,286,24,S.fi)+R(320,232,160,84,S.air>.02&&V.in===0?AIR:lo?ST:WA)+(lo&&V.in===1?R(320,296,160,20,WA):"")+bore(480,786,286,24,V.f===2?"w":S.fo==="s"&&V.in===1?"f":S.fo);
  for(let i=0;i<5;i++)s+=`<rect x="${336+i*30}" y="${(i%2?260:232)+(i%2?-1:1)*-q*0+(i%2?q:-q)}" width="8" height="56" fill="url(#taSteel)" stroke="#262b2f"/>`;return s},
 way(S,V){const c=V.in===3?DS:DW;return [go("M14 298H330V304H348V240H378V306H408V240H438V306H468V298H786",V.in===3||S.lost?14:0,DS,.6,3.4,2),go("M14 302H328V300H352V242H376V304H410V242H436V304H470V300H786",V.in===3?0:V.f===2?6:13,DW,V.f===2?.15:.4,3.2,2),no]},
 parts:[["wall","Walls",()=>[400,262],[540,226],[520,216],"The water has to go around each one, and loses a little pressure every time."],["wheel","Handwheel",()=>[436,146],[540,156],[496,146],"It moves the walls. Somebody has to turn it whenever the load changes."]]};

/* ---------- the machine ---------- */
HL.DEF.tr={k:"ft",in:0,f:0};
HL.M.tr={init:V=>({t:0,air:V.in===0?1:0,w:0,o:1,d:0,lost:0,loud:0,T1:V.in?TR.ts(T[V.k].p)-2:70,T2:70,fi:"a",fo:"n",stand:0,gone:0,...T[V.k].st0(V)}),
 step(S,F,V,dt){const t=T[V.k];S.t+=dt;t.go(S,V,dt);if(V.in===0&&S.air<=0.001){V.in=1;S.gone=6}S.gone=Math.max(0,S.gone-dt);
  const Ts=TR.ts(t.p),cold=V.in===0||S.air>.02,blk=S.fo==="n"&&(S.w>1||S.air>.9);S.stand=blk?S.stand+dt:0;
  to(S,"T1",cold?blk?72:110:S.stand>4||blk?92:Ts-2,cold?5:blk?9:1.2,dt);const T2={a:95,w:cold?85:Math.min(210,Ts-S.d-3),f:211,s:211,n:Math.max(90,S.T2-30)}[S.fo];to(S,"T2",blk?78:T2,S.fo==="n"?18:cold?4:1.1,dt)},look:()=>({})};
/* the sound, in words */
TR.ear=m=>{const {S,V}=m;if(S.lost===2)return "hiss, never stops";if(V.k==="td"&&V.f!==3&&V.in!==0&&V.in!==2)return V.f===1?"click click click":"click ... click";if(S.loud<.05)return "nothing";if(V.k==="ib"&&V.in===1)return "a rush, then nothing";return S.loud>.55?"a rush":"steady flow"};
TR.leaves=S=>({a:"air",w:"water",f:"water + cloud",s:"steam",n:"nothing"}[S.fo]);
/* ---------- the drawing ----------
 o.cam: "w" the wide picture with every name, or a one-column screen's. box and nb: [middle, top, height] */
const bare=s=>s.replace(/<text[\s\S]*?<\/text>/g,"").replace(/<ellipse[^>]*taBlur[^>]*>/g,"");
TR.box=(k,n)=>{const [x,y,h]=n?T[k].nb:T[k].box,w=h*(n?1.29:1.86);return [x-w/2,y,w,h]};
const fs=(k,n)=>TR.box(k,n)[2]*(n?.0335:.0186);
TR.scene={vb:(n,o)=>TR.box(o.k,n).map(n1).join(" "),
 draw(p,m,L,n,o){const k=m.V.k,t=T[k],[x,y,w,h]=TR.box(k,n),z=fs(k,n),HAL="#dfe4e4";let b="";for(let i=Math.ceil(y/56);i*56<y+h;i++)b+=`M${n1(x)} ${i*56}h${n1(w)}`;
  const lab=t.parts.map(([id,name,at,W,N,,o={}])=>{const [lx,ly]=n?N:W,ax=(n?o.n:o.a)||(lx<at(m.S)[0]-12?"end":"start");return `<g class="part" data-p="${id}" tabindex="0" role="button" aria-label="${name}"><path id="${p}q_${id}" stroke="#fff" stroke-opacity=".75" stroke-width="${n1(z*.24)}" fill="none"/><path id="${p}l_${id}" stroke="#2a3238" stroke-width="${n1(z*.1)}" fill="none"/><circle id="${p}c_${id}" r="${n1(z*.22)}" fill="#1f2528" stroke="#fff"/><rect x="${n1(ax==="end"?lx-name.length*z*.56-6:ax==="middle"?lx-name.length*z*.28-4:lx-5)}" y="${n1(ly-z*1.35)}" width="${n1(name.length*z*.56+10)}" height="${n1(z*2)}" rx="4" fill="#fff" opacity=".001"/>${HL.txt(lx,ly,name,{a:ax,s:n1(z),h:HAL})}</g>`}).join("");
  return `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${HAL}"/><path d="${b}" stroke="#d0d7d7" stroke-width="1"/>${bare(t.stat?t.stat():TA.T[k].stat())}<g id="${p}dy"></g><g pointer-events="none">${HL.dots(p,[["M0 0",16,DS,1,4],["M0 0",14,DW,1,3.4],["M0 0",6,DS,1,2.8]])}</g>
   <g id="${p}out" style="transition:opacity .45s;pointer-events:none">${TA.OUT[k]()}</g><g id="${p}lb">${lab}</g><g id="${p}hd"></g>`},
 set(p,m,n,o){const {S,V}=m,k=V.k,t=T[k],[x,y,w,h]=TR.box(k,n),z=fs(k,n),L={},c=!!m.cov;HL.fill(p+"dy",t.dyn(S,V));
  t.way(S,V).forEach(([d,q,col],i)=>{const e=document.getElementById(p+"w"+i);if(e&&e.getAttribute("d")!==d)e.setAttribute("d",d);for(let j=0;j<16;j++){const g=document.getElementById(`${p}w${i}_${j}`);if(!g)break;const s=j<q?"":"none";if(g.style.display!==s)g.style.display=s;if(g.getAttribute("fill")!==col)g.setAttribute("fill",col)}});
  t.parts.forEach(([id,,at,W,N,,q={}])=>{const [a,b]=at(S),[lx,ly]=n?N:W,an=(n?q.n:q.a)||(lx<a-12?"end":"start"),up=ly<b,ex=an==="middle"?lx:an==="end"?lx+z*.3:lx-z*.3,ey=an==="middle"?ly+(up?z*.35:-z):ly-z*.35,d=`M${n1(a)} ${n1(b)}L${n1(ex)} ${n1(ey)}`;L["q_"+id]={d};L["l_"+id]={d};L["c_"+id]={cx:n1(a),cy:n1(b)}});
  L.out={opacity:c?1:0};L.lb={display:c?"none":""};HA.set(p,L);
  const P=TR.ts(t.p);if(!n)HL.fill(p+"hd",`<rect x="${n1(x+z*.6)}" y="${n1(y+z*.6)}" width="${n1(z*13.6)}" height="${n1(z*2)}" rx="${n1(z*.35)}" fill="#fffef8" stroke="#8b979d"/>`+HL.txt(n1(x+z*7.4),n1(y+z*2),`Steam ${t.p} psi, ${Math.round(P)}°F`,{a:"middle",s:n1(z),h:0}))},
 frame(p,m){HL.flow(p,T[m.V.k].way(m.S,m.V))}};
})();
