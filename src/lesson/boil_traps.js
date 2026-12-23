/* ============ Lesson: Steam traps ============
 The radiator trap and the float trap cut open and running, the bucket and the disc for high pressure, what thermometer, ear and eye can tell, and a two-pipe house where one bad trap spoils another radiator.
 The cutaways are the steam trap page's (trap_art.js). Needs also run.js, boil_run.js and boil_rad.js. */
(()=>{
const M=BLM.steam,H=HL,T=H.txt,N=H.num,f0=H.f0,f1=H.f1,cl=HA.cl,say=H.fill,C=BLA.SC,WA=C.wa,ST=C.st,AIR=C.air,RED="#b3261a",BLUE="#1b5fa8",OCH="#7a5200",GRN="#1f6d2b",WALL="#dfe4e4",{box}=BR;
const kept=f=>{let a={};return st=>{const q=JSON.stringify(st);return a[q]||(a={[q]:f(st)},a[q])}};
/* the page's cutaways without their words, and their steam as strong as in the other steam drawings */
const bare=s=>s.replace(/<text[\s\S]*?<\/text>/g,"").replace(/<ellipse[^>]*taBlur[^>]*>/g,""),hot=s=>s.replace(/(url\(#taSteam\)"[^>]*?opacity=")[\d.]+/g,"$1.92"),R=(x,y,w,h,c)=>`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0,w))}" height="${f1(Math.max(0,h))}" fill="${c}"/>`;
const wall=(w,h)=>`<rect width="${w}" height="${h}" fill="${WALL}"/><path d="M0 56H${w}M0 112H${w}M0 168H${w}M0 224H${w}M0 280H${w}" stroke="#d0d7d7"/>`;
/* a line from a part to its name */
const tag=(x1,y1,x2,y2,t,o={})=>H.tag(x1,y1,x2,y2,t,{s:13,h:WALL,...o});
/* ---------- the radiator trap cut open ----------
 V.p steam pressure, V.c its bellows: 0 good, 1 cracked and short, 2 cracked and hanging down.
 S.a seconds of air left, S.T what the bellows feels, S.shut, S.k its stretch, S.w water in the body (0 to 1), S.Ti and S.To thermometers on the pipes. It opens 12.5°F under the steam (10 to 15 in the sources). The air is much quicker than in a house */
HL.DEF.rt={p:1,c:0};
HL.M.rt={init:V=>({t:0,a:7,T:70,shut:V.c===2,k:V.c===2?1:0,w:0,Ti:75,To:72,h:[],n:0,Ts:BLM.tsat(V.p),op:BLM.tsat(V.p)-12.500}),
 step(S,F,V,dt){const Ts=BLM.tsat(V.p),lag=(k,x,s)=>{S[k]+=(x-S[k])*Math.min(1,dt/s)};S.t+=dt;
  if(V.c===2){S.shut=true;lag("T",84,60);S.w=Math.min(1,S.w+dt/90);lag("Ti",92,40);lag("To",72,30)}
  else if(S.a>0){S.a-=dt;lag("T",S.a>2.500?96:150,3);lag("Ti",S.a>2.500?100:170,3);lag("To",110,6)}
  else if(V.c===1){lag("T",Ts,1);S.w=0;lag("Ti",Ts-1.500,3);lag("To",Math.min(212,Ts)-1,5)}
  else{const full=S.w>.07;if(S.shut){S.w=Math.min(1,S.w+dt/20);if(S.w>.34)S.T-=dt*.95;else lag("T",Ts-.5,1.200);if(S.T<=S.op){S.shut=false;S.n++}}else{if(full){S.w=Math.max(0,S.w-dt/2.600);lag("To",Math.min(212,S.T)-3,4)}else{lag("T",Ts,.8);if(S.T>Ts-3)S.shut=true}}lag("Ti",Ts-2,4);if(S.shut)lag("To",150,200)}
  S.k+=((V.c===1?0:S.shut?1:0)-S.k)*Math.min(1,dt/.35);
  const l=S.h[S.h.length-1];if(!l||S.t-l[0]>=.4)S.h.push([S.t,S.T]);while(S.h.length&&S.h[0][0]<S.t-60)S.h.shift()},
 look:()=>({})};
const RTX=x=>x*.74-140,RTY=y=>y*.74-72,GY=(S,v)=>262-cl((v-S.op+7)/22,0,1)*92;
/* what stands or runs in the trap, in the cutaway's own coordinates */
const rtDyn=m=>{const {S,V}=m,air=S.a>0||V.c===2,open=S.k<.5,lv=312-160*S.w*.6,run=open&&S.w>.07,blow=V.c===1&&S.a<=0,back=S.w>.55,y1=154+100+S.k*22;let s="";
 s+=R(200,236,152,24,air?AIR:back?WA:ST)+R(352,152,96,160,air?AIR:ST)+R(388,312,24,150,blow?ST:AIR);if(!air&&!back)s+=R(200,254,152,6,WA);
 s+=R(352,lv,96,312-lv,WA);if(run)s+=R(391,312,18,150,WA);
 const n=9,len=y1-154;let pl="M374 154";for(let i=0;i<n;i++)pl+=`L368 ${f1(154+len*(i+.5)/n)}L374 ${f1(154+len*(i+1)/n)}`;pl+="H426";for(let i=n-1;i>=0;i--)pl+=`L432 ${f1(154+len*(i+.5)/n)}L426 ${f1(154+len*i/n)}`;
 s+=`<path d="${pl}Z" fill="url(#taSteel)" stroke="#262b2f" stroke-width="1.300"/>`;for(let i=1;i<n;i++)s+=`<path d="M374 ${f1(154+len*i/n)}H426" stroke="#7f898f"/>`;if(V.c)s+=`<path d="M432 190l-10 9l9 8l-11 9l8 8" fill="none" stroke="#c0281c" stroke-width="3.400"/>`;
 return s+`<path d="M400 ${f1(y1)}V${f1(y1+38)}" stroke="#4b5459" stroke-width="5"/><path d="M386 ${f1(y1+34)}Q400 ${f1(y1+70)} 414 ${f1(y1+34)}Z" fill="url(#taBall)" stroke="#262b2f" stroke-width="1.300"/>`};
const rtW=m=>{const {S,V}=m,air=S.a>0,open=S.k<.5,run=open&&S.w>.07,blow=V.c===1&&!air,on=V.c!==2;return [["M200 248H362V312Q362 332 400 332V470",air&&on||blow?12:0,air?"#6f7d85":"#fff",blow?1:.55,3.400,6],["M200 257H356V300Q372 326 400 326V470",run?9:0,"#e8f4ff",1,3,3]]};
const rtS={vb:()=>"0 0 452 300",draw(p,m,L){const S=m.S;return TA.defs()+wall(452,300)+`<g transform="translate(-140 -72) scale(.74)">${bare(TA.T.rad.stat())}<rect x="380" y="440" width="40" height="70" fill="url(#taIron)" stroke="#20262a"/><g id="${p}dy"></g><g pointer-events="none">${H.dots(p,[["M0 0",12,"#6f7d85",1,3.600],["M0 0",9,"#e8f4ff",1,3]])}</g></g>
 ${tag(RTX(371),RTY(190),66,34,"Bellows",{a:"end"})}${tag(RTX(390),RTY(296+16),74,166,"Cone",{a:"end"})}${T(8,88,"From the",{s:12.500,h:WALL,c:BLUE})}${T(8,146,"radiator",{s:12.500,h:WALL,c:BLUE})}${T(128,292,"To the return",{a:"end",s:12.500,h:WALL,c:BLUE})}
 <g id="${p}b1"></g><rect x="226" y="66" width="220" height="226" rx="6" fill="#fffef8" stroke="#8b979d"/>${T(236,85,"What the bellows feels",{s:13,h:0})}<path id="${p}l1" stroke="${ST}" stroke-width="1.600" stroke-dasharray="6 4"/><path id="${p}l2" stroke="${BLUE}" stroke-width="1.600" stroke-dasharray="6 4"/><g id="${p}lt"></g><path id="${p}tr" fill="none" stroke="#2a3136" stroke-width="2.600" stroke-linejoin="round"/><circle id="${p}td" r="4.500" fill="#ffb020" stroke="#12161a"/>${T(236,284,"The last minute",{s:12,h:0,c:"#59636a"})}${T(438,284,"Now",{a:"end",s:12,h:0,c:"#59636a"})}`},
 set(p,m){const S=m.S,V=m.V,open=S.k<.5;H.fill(p+"dy",rtDyn(m));const W=rtW(m);W.forEach(([d,n],i)=>{const e=document.getElementById(p+"w"+i);if(e&&e.getAttribute("d")!==d)e.setAttribute("d",d);for(let j=0;j<(i?9:12);j++){const c=document.getElementById(`${p}w${i}_${j}`);if(c)c.style.display=n?"":"none"}});
  H.fill(p+"b1",box(226,8,106,"Pipe before it",`${f0(S.Ti)}°F`)+box(340,8,106,"Pipe after it",`${f0(S.To)}°F`,V.c===1&&S.a<=0?RED:0));
  const X=t=>438-(S.t-t)*3.300,y1=GY(S,S.Ts),y2=GY(S,S.op);HA.set(p,{l1:{d:`M236 ${f1(y1)}H438`},l2:{d:`M236 ${f1(y2)}H438`},tr:{d:S.h.length?S.h.map(([t,v],i)=>`${i?"L":"M"}${f1(X(t))} ${f1(GY(S,v))}`).join(""):"M0 0"},td:{cx:438,cy:f1(GY(S,S.T))}});
  H.fill(p+"lt",T(236,y1-6,`Steam ${f0(S.Ts)}°F`,{s:12.500,h:"#fffef8",c:RED})+T(236,y2+15,`It opens at ${f0(S.op)}°F`,{s:12.500,h:"#fffef8",c:BLUE}));say("sB",RTT(m))},
 frame(p,m){const W=rtW(m);H.flow(p,W.map(([d,n,c,v,r,w],i)=>[d,i?9:12,c,n?v:0,r,w]))}};
const RTT=m=>{const {S,V}=m,t=f0(S.T);if(V.c===2)return "The bellows has cracked and hangs down. The hole stays shut, so air and water can't leave, and <b>the radiator stays cold</b>. Somebody will call about this one.";
 if(S.a>0)return "Cold, the bellows is short and the hole is wide open. The air rushes out ahead of the steam.";
 if(V.c===1)return "The bellows has a crack, and its liquid is gone. Nothing stretches it any more, and steam blows straight into the return. <b>The radiator is still hot, so nobody notices.</b>";
 if(!S.shut)return S.w>.07?`At ${f0(S.op)}°F the bellows has cooled enough. It shrinks, the hole opens, and the steam pushes the water out.`:"The water is gone, and steam reaches the bellows. The liquid in it starts to boil.";
 return S.w<=.34?`<b>Shut.</b> The liquid in the bellows boils and stretches it, until the cone sits in the hole. The steam stays in the radiator.`:`Water from the radiator stands around the bellows and cools down: <b>${t}°F</b>. The trap waits until it is about 12 degrees colder than the steam.`};
/* ---------- Learn ---------- */
const RAD=m=>{const {S,V}=m;return V.e===2?"With a plug in the hole, a little steam squeezes in and stops against the air. The rest of the radiator stays cold.":V.e===1?S.blow?"Now it's hot, and <b>steam runs straight through into the return</b>. It heats nothing there, and it holds back the air of every other radiator.":"An open pipe lets the air out. So far, so good.":S.f>=.985?"The trap felt the steam and shut. From now on it opens only for the water.":"The trap is open. The air leaves, and the steam moves in behind it."};
const steps=[
 H.on({scene:BR.rad("sA",RAD),live:1,t:"Air and water out, steam stays in",body:`<p>Steam gives its heat to the radiator and turns to water. The water has to leave, and before that, the air. The steam has to stay.</p><p>What does it take at the end of the radiator? Try all three.</p><p id="sA"></p>`,init:{e:1},ctl:K.ctl(["e","At the end",0,2,1,i=>["A trap","Just a pipe","A plug"][i]]),m:kept(st=>H.new("rad",{V:{k:1,v:0,l:0,e:+st.e}}))}),
 H.on({scene:rtS,live:1,t:"The radiator trap feels the heat",body:`<p>A <b>bellows</b> with a few drops of liquid inside hangs over a hole. That's the whole trap.</p><p id="sB"></p>`,init:{p:0,c:0},ctl:K.ctl(["p","Steam",0,2,1,i=>["1 psi","5 psi","10 psi"][i]],["c","The bellows",0,2,1,i=>["Good","Cracked and short","Cracked, hangs down"][i]]),m:kept(st=>H.new("rt",{V:{p:[1,5,10][st.p],c:+st.c}})),
  math:"<b>Why it wears out:</b> The Engineering Mindset counts three openings a minute. 3 × 60 × 1,000 hours of heat = 180,000 a season.<br>They give a bellows three to five years. HeatingHelp says makers count on about ten."})];
const see=null,tasks=[];window.LESSON={id:"boil-traps",sec:"Steam",secHref:"/steam/",title:"Steam traps",lead:"x",steps,see,tryIntro:"x",tasks,job:K.job({read:["x"],table:[["a","b"],["c","d"]],steps:["x"],safety:["x"],mistakes:["x"]}),sources:[["x","https://theengineeringmindset.com/"]]};
})();
