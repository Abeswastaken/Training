/* 3-Phase Motor Control, content, without a browser: the part cards with the numbers on them read off the board, the experiments on the ready
   starters, every fault on every ready starter, the build jobs as given, solved, with one wire missing and with the usual mistakes, the meter
   exercises, every service call and every wire that a call can break, and boards of your own.
   Run: node src/tests/testtb.js [part of a section's name] [part of an item's name]   LOG=1 prints the readings   (exits 1 on any failure)
   Without a name the sections run side by side. tests/testwp.js with PAGE=tph does the same things on the page, with real presses */
const fs=require("fs"),path=require("path"),vm=require("vm"),S=path.join(__dirname,"..")+"/",LOG=!!process.env.LOG;
const SECT=["part cards","numbers on the cards","experiments","faults on the ready starters","build jobs","mistakes on the build jobs","meter exercises","service calls","broken wires","check of your own board","saved boards"];
const want=process.argv[2]||"",item=process.argv[3]||"";
if(!want){const {spawn}=require("child_process"),todo=[...SECT];let bad=0,run=0;const next=()=>{const s=todo.shift();if(!s){if(!run){console.log(bad?"FAILED":"all good");process.exit(bad?1:0)}return}
  run++;let out="";const c=spawn(process.execPath,[__filename,s]);c.stdout.on("data",d=>out+=d);c.stderr.on("data",d=>out+=d);c.on("close",k=>{if(k)bad++;process.stdout.write(out.replace(/\nall good\n$/,"\n"));run--;next()})};for(let i=0;i<4;i++)next();return}

/* ---------- the model of the page, without its pictures ---------- */
const files=["wire_sim","wire_parts","tph_parts","lad_sym","wire_lad","tph_lad","wire_tools","wire_mk","tph_sys","tph_kit","tph_jobs","tph_tasks","call_kit","tph_calls","wire_src","wire_cards","tph_cards","wire_check","tph_check"];
const benchSrc=(()=>{const s=fs.readFileSync(S+"wire_bench.js","utf8"),l=n=>{const q=s.split("\n").find(x=>x.startsWith("const "+n+"="));if(!q)throw new Error("no line in wire_bench.js begins with const "+n);return q};return ["esc","PNAME","tName","pName","isF"].map(l).join("\n")+"\n"+/const WCOL=.*?\};/s.exec(fs.readFileSync(S+"wire_art.js","utf8"))[0]})();
const nfmtSrc=/const nfmt=.*?(?=,cap1st)/.exec(fs.readFileSync(S+"wire_bench.js","utf8"))[0];
const TYPES=/TPH_TYPES=new Set\("([^"]+)"/.exec(fs.readFileSync(S+"tph_set.js","utf8"))[1].split(" ");
vm.runInThisContext(files.map(f=>fs.readFileSync(S+f+".js","utf8")).join("\n")+"\n;"+nfmtSrc+";const cap1st=s=>s?s[0].toUpperCase()+s.slice(1):'';\n"+benchSrc+`
;globalThis.M={T,CARD,WSRC,SYS,JOBS,MTASKS,CALLS,GROUPS,CAUSES,SL,mkBoard,loadSys,restB,mk,envT,mach3,MOT3,HP3,ampsHp,ohmTxt,termsOf,tkey,jK,mWire,wLine,doTo,readOn,showR,textOf,callBoard,callMend,twinRun,seeAll,gaugeAt,vary,jobLoad,jobSolve,amps2,cx,shut3,boardRead,boardSlim,keepSt,boardCheck:typeof tphCheck==="undefined"?null:tphCheck};`,{filename:"model.js"});
const {T,CARD,WSRC,SYS,JOBS,MTASKS,CALLS,GROUPS,CAUSES,SL,mkBoard,loadSys,termsOf,tkey,jK,mWire,doTo,readOn,showR,textOf,callBoard,callMend,twinRun,seeAll,gaugeAt,vary,jobLoad,jobSolve}=M;
const F=[],ok=(c,m)=>{if(!c)F.push(m);return !!c},strip=s=>String(s).replace(/<[^>]+>/g,""),clean=(s,m)=>ok(!/NaN|undefined|null|\[object|Infinity|—|  /.test(strip(s)),m+": "+strip(s).slice(0,160));
const log=(...a)=>{if(LOG)console.log("  ",...a)},A=(B,k,id)=>B.iOf(B.key(k),id),V=(B,a,b)=>B.volts(jK(B,a),jK(B,b));
/* a ready starter as the page loads it */
const ready=k=>{const B=mkBoard(),Y=SYS[k];loadSys(B,Y);B.settle(Y.pre||1);B.tick(.01);B.msgs=[];return B};
/* seconds until something is true */
const until=(B,f,max=600,h=.05)=>{let t=0;while(t<max&&!f(B)){B.tick(h);t+=h}return t};
const alone=(t,st)=>{const B=mkBoard(),p=B.add(t,0,0,"",st);if("on" in p.st)p.st.on=false;B.tick(.05);return [B,p]},txt=(p,k)=>{const x=CARD[p.type][k];return x===undefined?"":strip(typeof x==="function"?x(p):x)};
/* how the parts of this page come: every setting they have on a ready starter, in a job or in a call */
const variants=()=>{const v=new Map();const add=p=>{const k=p.type+JSON.stringify((T[p.type].set||[]).map(q=>p.st[q[0]])),s={};if(v.has(k))return;(T[p.type].set||[]).forEach(q=>{if(p.st[q[0]]!==undefined)s[q[0]]=p.st[q[0]]});v.set(k,[p.type,s])};TYPES.forEach(t=>add(alone(t)[1]));Object.keys(SYS).forEach(k=>ready(k).parts.forEach(add));JOBS.forEach(J=>jobLoad(mkBoard(),J).parts.forEach(add));return [...v.values()]};

const jK2=(p,t)=>tkey(p.id,t);
const DO={};
DO["part cards"]=()=>{const used=new Set();let n=0;const own=new Set((fs.readFileSync(S+"tph_cards.js","utf8").split("\n});")[0].match(/^ (\w+):\[/gm)||[]).map(s=>s.slice(1,-2)));
 variants().forEach(([t,st])=>{const C=CARD[t];if(!ok(C&&C.s,t+": no card"))return;n++;const [B,p]=alone(t,st);
  ["s","w","y","f"].forEach(k=>{const x=txt(p,k);clean(x,`${t}.${k}`);if(x)ok(/[.!?)]$/.test(x),`${t}.${k}: no full stop`)});
  const src=(typeof C.src==="function"?C.src(p):C.src||[]);if(own.size&&/^(panel3|disc3|fdisc3|fh|cpt|rot3|cont3|ol3|tdr|sta|hoa|sel2|bas|pmon|fstat|smk|vib|afs|m[369]|sc3|cpw|heat3|cch)/.test(t))ok(src.length,t+": no source");src.forEach(k=>{used.add(k);ok(WSRC[k],`${t}: no source ${k}`)});
  const fl=typeof C.faults==="function"?C.faults(p):C.faults||[];fl.forEach(f=>{ok(f.length>=2&&Object.keys(f[1]).length,`${t}: fault ${f[0]}`);(f[2]||"").split(" ").filter(Boolean).forEach(q=>ok(termsOf(p).some(r=>r[0]===q)||/^L\d$/.test(q),`${t}: fault ${f[0]} names no terminal ${q}`))});
  if(LOG)console.log(`== ${t} ${JSON.stringify(st)}\n   ${["s","w","y","f"].map(k=>txt(p,k)).join("\n   ")}`)});
 own.forEach(k=>{ok(used.has(k),"source not used: "+k);ok(/^https:\/\/[^ ]+$/.test(WSRC[k][1]),"bad address: "+k)});return n+" cards, "+used.size+" sources"};

DO["numbers on the cards"]=()=>{let n=0;
 const num=(t,st,k,re,want,tol=.05)=>{const [,p]=alone(t,st),s=txt(p,k),m=re.exec(s),nm=`${t}.${k} ${JSON.stringify(st||{})}`;if(!m)return ok(false,`${nm}: ${re} not in "${s.slice(0,200)}"`);
  m.slice(1).forEach((x,i)=>{n++;const g=parseFloat(x.replace(/,/g,"")),w=[].concat(want)[i],lim=Math.max(.5*10**-((x.split(".")[1]||"").length),tol*Math.abs(w));log(nm,x,"board",w);ok(Math.abs(g-w)<=lim+1e-9,`${nm}: the card says ${x}, the board ${w==null?w:(+w).toFixed(3)}`)})};
 const line=(v,parts,wires,st,s=1,env)=>{const B=mkBoard(),pa=B.add("panel3",0,0,"",{v,on:true});pa.k="pa";parts.forEach(([k,t,o])=>{B.add(t,300,200,"",{...o}).k=k});wires.forEach(w=>M.wLine(B,w));B.env=M.envT(env||{});B.world=M.mach3;B.changed();B.run(s);return B},P=(k,t,st)=>[k,t,st||{}];
 [480,240,208].forEach(v=>{const B=line(v,[],[]);num("panel3",{v},"w",/(\d+) V between two legs/,V(B,"pa.L1","pa.L2"),.01);num("panel3",{v},"y",/L1: (\d+) V each/,V(B,"pa.L3","pa.L1"),.01);
  if(v===240)num("panel3",{v},"w",/L1 and L3 have (\d+) V to N, but L2 has (\d+) V/,[V(B,"pa.L1","pa.N"),V(B,"pa.L2","pa.N")],.01);else num("panel3",{v},"w",/(\d+) V from each leg to N/,V(B,"pa.L3","pa.N"),.01)});
 {const B=line(480,[],[]);num("panel3",{v:480},"w",/but ([\d.]+) times/,V(B,"pa.L1","pa.L2")/V(B,"pa.L1","pa.N"),.003)}
 /* a motor straight on the line, its volts as on its plate: the amps of the first moment */
 const first=(t,st,v,wires)=>{const B=line(v,[P("mo",t,st)],wires||["pa.L1 mo.T1","pa.L2 mo.T2","pa.L3 mo.T3"],{},.01);return Math.max(...["b1","b2","b3"].map(k=>A(B,"pa",k)))};
 [2,3,5,10,20,40].forEach(hp=>{const r=first("m3",{hp,v:460,dr:"pump",stuck:true},480)/M.ampsHp(hp,460);log("m3",hp,"hp: locked amps",r.toFixed(2),"times its amps");ok(r>5.8&&r<8.6,`m3: ${hp} hp takes ${r.toFixed(2)} times its amps when it starts, the card says six to eight`);n++});
 /* the control transformer: with nothing on it, with 100 VA on it, and with the wrong links */
 const xf=(v,links,load)=>line(v,[P("tr","cpt",{}),P("lo","lamp",{v:120})],["pa.L1 tr.H1","pa.L2 tr.H4",...links]);
 {const [,q]=alone("cpt");const e480=xf(480,["tr.H2 tr.H3"]),e240=xf(240,["tr.H1 tr.H3","tr.H2 tr.H4"]),half=xf(240,["tr.H2 tr.H3"]);num("cpt",{},"y",/X1 to X2 about (\d+) V with little/,V(e480,"tr.X1","tr.X2"),.01);ok(Math.abs(V(e240,"tr.X1","tr.X2")-V(e480,"tr.X1","tr.X2"))<1,"cpt: 240 V gives something else than 480 V");
  ok(Math.abs(V(half,"tr.X1","tr.X2")/V(e480,"tr.X1","tr.X2")-.5)<.02,"cpt: not half the volts with the 480 V link on 240 V");
  /* 100 VA on it: a resistor of 144 ohms */
  T.res={w:10,h:10,terms:[["1",0,0,"1"],["2",10,0,"2"]],init:()=>({r:144}),el(p,c){c.z("1","2",{r:p.st.r,x:0,k:"h"})},step(){},vis:()=>""};const full=line(480,[P("tr","cpt",{}),P("r","res")],["pa.L1 tr.H1","pa.L2 tr.H4","tr.H2 tr.H3","tr.X1 r.1","tr.X2 r.2"]);log("cpt",V(full,"tr.X1","tr.X2"),"V at",A(full,"r","h"),"A");num("cpt",{},"y",/little on it, (\d+) V when it's fully loaded/,V(full,"tr.X1","tr.X2"),.01)}
 num("fh2",{},"w",/([\d.]+) VA at (\d+) V are only ([\d.]+) A/,[100,480,100/480]);num("fh2",{},"w",/up to five times that: ([\d.]+) A/,alone("fh2")[1].st.amps??1,.01);ok(1<=5*100/480,"fh2: more than five times the amps");
 num("fh1",{},"w",/(\d+) VA at (\d+) V are ([\d.]+) A/,[100,120,100/120]);num("fh1",{},"w",/so ([\d.]+) A let/,alone("fh1")[1].st.amps??1.25,.01);
 /* the overload relay: how much it carries for good, and how fast it is at six times its dial */
 const trip=(x,cls,max)=>{const [B,p]=alone("ol3",{cls});let t=0;const Q={i:()=>x*p.st.dial,flip(){},dt:.05};while(!p.st.trip&&t<max){T.ol3.step(p,Q,{say(){}});t+=.05}return t};
 {const lo=trip(1.17,20,2e4),hi=trip(1.24,20,2e4);ok(lo>=2e4&&hi<2e4,`ol3: the card says that it starts to count at about 120 %: at 117 % ${lo.toFixed(0)} s, at 124 % ${hi.toFixed(0)} s`);n++;[10,20,30].forEach(c=>{const t=trip(6,c,99);log("class",c,t.toFixed(1),"s at six times");num("ol3",{cls:c},"w",/within (\d+) s, that's class/,c,0);ok(t<=c&&t>c*.5,`ol3: class ${c} needs ${t.toFixed(1)} s`)})}
 {const B=line(480,[P("tr","cpt",{}),P("td","tdr",{sec:6})],["pa.L1 tr.H1","pa.L2 tr.H4","tr.H2 tr.H3","tr.X1 td.A1","tr.X2 td.A2"],{},.05);num("tdr",{sec:6},"w",/After ([\d.]+) s contact/,until(B,b=>b.key("td").st.done,20)+.05,.02)}
 /* the phase monitor: how far a leg has to drop, how high the volts may go, and how long it waits */
 {const st={nv:480,un:4,uv:12,dm:.5,df:2},pm=f=>{const B=line(480,[P("pm","pmon",st)],["pa.L1 pm.L1","pa.L2 pm.L2","pa.L3 pm.L3"],{},.05);const t=until(B,b=>b.key("pm").st.on,200);f(B.key("pa").st);B.changed();B.run(8);return [t,B.key("pm").st.on,B.key("pm").st.f]};
  const un=x=>pm(s=>{s.l3=x}),un3=x=>{const l=[277.1,277.1,277.1*x],v=[l[0]*Math.sqrt(3),Math.hypot(l[1]*.5+l[2],l[1]*.866),Math.hypot(l[0]*.5+l[2],l[0]*.866)],m=(v[0]+v[1]+v[2])/3;return Math.max(...v.map(q=>Math.abs(q-m)))/m*100};
  let g=1,w=0;for(let x=1;x>.8;x-=.005){if(un(x)[1])g=x;else{w=un(x);break}}num("pmon",st,"w",/differ by more than ([\d.]+) %/,un3(g-.0025),.06);ok(w&&w[2]==="unbalance","pmon: opens for "+(w&&w[2]));
  let hi=1;for(let x=1;x<1.3;x+=.005){if(pm(s=>{s.l1=s.l2=s.l3=x})[1])hi=x;else break}let lo=1;for(let x=1;x>.7;x-=.005){if(pm(s=>{s.l1=s.l2=s.l3=x})[1])lo=x;else break}log("pmon","unbalance",un3(g).toFixed(2),"high",hi.toFixed(3),"low",lo.toFixed(3));num("pmon",st,"w",/more than ([\d.]+) % too high/,(hi-1)*100+.25,.06);num("pmon",st,"w",/more than ([\d.]+) % too high/,(1-lo)*100+.25,.06);
  {const B=line(480,[P("pm","pmon",st)],["pa.L1 pm.L1","pa.L2 pm.L2","pa.L3 pm.L3"],{},3);B.key("pa").st.lost="L1";B.changed();B.run(6);ok(!B.key("pm").st.on,"pmon stays closed without L1");B.key("pa").st.lost="";B.changed();num("pmon",st,"w",/waits ([\d.]+) s before/,until(B,b=>b.key("pm").st.on,200),.01)}ok(!pm(s=>{s.rev=true})[1]&&!pm(s=>{s.lost="L2"})[1],"pmon: doesn't notice a lost leg or the wrong order")}
 {const B=ready("hoa");let t=0;B.env.mix=20;until(B,b=>b.key("fz").st.open,900);num("fstat",{sp:B.key("fz").st.sp},"w",/gets down to (\d+)°F/,B.env.cold??B.env.coil??B.key("fz").st.sp,.03);const x=txt(B.key("fz"),"w");log("fstat",B.env.cold,x)}
 /* six leads: wye against delta. Nine leads: 230 V against 460 V. Ohms of the two compressors come from the meter already */
 {const six={hp:40,v:460,dr:"bare",stuck:true},y=line(480,[P("mo","m6",six)],["pa.L1 mo.T1","pa.L2 mo.T2","pa.L3 mo.T3","mo.T4 mo.T5","mo.T5 mo.T6"],{},.01),d=line(480,[P("mo","m6",six)],["pa.L1 mo.T1","pa.L2 mo.T2","pa.L3 mo.T3","mo.T1 mo.T6","mo.T2 mo.T4","mo.T3 mo.T5"],{},.01),iy=A(y,"pa","b1"),id=A(d,"pa","b1");
  log("m6",iy.toFixed(1),id.toFixed(1),V(y,"mo.T1","mo.T4").toFixed(0));num("m6",{hp:40,v:460},"w",/gets (\d+) % of the volts/,V(y,"mo.T1","mo.T4")/V(d,"mo.T1","mo.T4")*100,.03);ok(Math.abs(iy/id-1/3)<.02,`m6: ${(iy/id).toFixed(3)} of the amps in wye`);n++}
 {const B=ready("rtu");num("sc3",{},"s",/(\d+) to (\d+) A while it runs/,[10,14]);const i=A(B,"co","m")||Math.max(...[1,2,3].map(k=>B.wiresAt(B.key("co"),"T"+k).reduce((s,w)=>s+B.amps(w),0)));log("sc3 runs at",i);ok(i>10&&i<14,"sc3 runs at "+i);
  num("sc3",{},"s",/(\d+) A when it's locked/,first("sc3",{stuck:true},240)*230/240,.06)}
 {const one=line(480,[P("mo","cpw",{stuck:true})],["pa.L1 mo.T1","pa.L2 mo.T2","pa.L3 mo.T3"],{},.01),two=line(480,[P("mo","cpw",{stuck:true})],["pa.L1 mo.T1","pa.L2 mo.T2","pa.L3 mo.T3","pa.L1 mo.T7","pa.L2 mo.T8","pa.L3 mo.T9"],{},.01),a=A(one,"pa","b1"),b=A(two,"pa","b1");log("cpw",a,b);num("cpw",{},"w",/takes (\d+) % of its locked amps, (\d+) in place of (\d+) A/,[a/b*100,a,b],.06)}
 /* the heater: its amps, and what one open element does */
 [[15,480],[10,208],[15,240]].forEach(([kw,v])=>{const st={kw,v};if(!alone("heat3",st)[1].st.kw)return;const f=o=>line(v,[P("he","heat3",{...st,...o})],["pa.L1 he.L1","pa.L2 he.L2","pa.L3 he.L3"],{},.3,{air:1}),B=f({}),C=f({wo:1}),i=k=>A(B,"pa",k),j=["b1","b2","b3"].map(k=>A(C,"pa",k)/A(B,"pa",k)).sort();num("heat3",st,"w",/([\d,]+) W ÷ \((\d+) V × 1.73\) = ([\d.]+) A/,[kw*1000,v,i("b1")],.02);num("heat3",st,"f",/drop to (\d+) % of their amps/,j[1]*100,.02);ok(Math.abs(j[2]-1)<.01&&Math.abs(j[0]-j[1])<.01,"heat3 with one open element: "+j)});
 {const [B,p]=alone("cch"),r=B.ohms(jK2(p,"1"),jK2(p,"2"));const v=p.st.v||240;num("cch",{},"s",/(\d+) W/,v*v/r,.08)}
 return n+" numbers"};

/* what each "Try this" says, measured on the board. Every number in its text is one of these */
DO.experiments=()=>{let n=0;const near=(x,w,t,m)=>{n++;log(m,+(+x).toFixed(2),"for",w);return ok(Math.abs(x-w)<=(t??Math.max(.6,w*.06)),`${m}: ${(+x).toFixed(2)} in place of ${w}`)},yes=(c,m)=>{n++;return ok(c,m)};
 const out=(B,k)=>!M.shut3(B.key(k)),mot=(B,i=1)=>A(B,"ol","h"+i),leg=(B,k="pa")=>["b1","b2","b3"].map(q=>A(B,k,q)),mo=B=>B.key("mo").st,tell=B=>strip(SYS[B.sysK].tell(B)),peak=(B,s,f)=>{let m=0;for(let t=0;t<s;t+=.02){B.tick(.02);m=Math.max(m,f(B))}return m};
 const E={dol:[
   [(B,m)=>{B.run(2);yes(!out(B,"cc")&&!B.key("st").st.in,m+": it lets go with the button");near(mot(B),10.2,.3,m)}],
   [(B,m)=>{B.run(.2);near(mot(B)/10.2,1.86,.1,m+", nearly twice the amps");yes(V(B,"mo.T3","mo.T1")>300,m+": no volts on T3");near(until(B,b=>b.key("ol").st.trip,900,.1)/60,7,.6,m+", minutes")}],
   [(B,m)=>{B.run(1);yes(mo(B).hum&&leg(B)[0]>60,m+": doesn't hum");yes(until(B,b=>b.key("ol").st.trip,60,.05)<40,m+": doesn't trip")}],
   [(B,m)=>{B.run(5);yes(!out(B,"cc"),m+": the contactor drops out");B.key("st").st.in="stop";B.changed();B.run(.5);B.key("st").st.in="";B.changed();B.run(4);B.key("st").st.in="start";B.changed();B.run(1);yes(out(B,"cc"),m+": it starts again")}],
   [(B,m)=>{B.run(6);yes(out(B,"cc")&&V(B,"cc.L1","cc.L2")>470,m+": it starts by itself")}],
   [(B,m)=>{B.run(.5);near(mot(B)/12.3,7,.5,m+", times its amps");yes(until(B,b=>b.key("ol").st.trip,60,.05)<=20,m+": slower than 20 s");T.ol3.do[0][1](B.key("ol"),B);yes(B.key("ol").st.trip,m+": the reset holds at once")}],
   [(B,m)=>near(until(B,b=>b.key("ol").st.trip,1500,.1)/60,9,.5,m+", minutes")]],
  hoa:[
   [(B,m)=>{B.run(2);yes(out(B,"cc"),m+": goes on");B.key("ho").st.at="hand";B.changed();B.run(2);yes(!out(B,"cc"),m+": Hand doesn't run")}],
   [(B,m)=>{B.run(2);yes(!out(B,"cc"),m+": Hand doesn't run");B.run(3);yes(out(B,"cc"),m+": smoke doesn't stop it in Hand")}],
   [(B,m)=>{until(B,b=>b.key("fz").st.open,900);near(B.key("fz").st.sp,38,.1,m);yes(out(B,"cc")||(B.run(1),out(B,"cc")),m+": it goes on");yes(B.key("fz").st.open,m)}],
   [(B,m)=>{const a=5.7;near(mot(ready("hoa")),a,.1,m);B.run(10);near(mot(B),3.5,.1,m);yes(!out(B,"cc"),m)}],
   [(B,m)=>{B.run(2);yes(out(B,"cc")&&V(B,"cc.L1","cc.L2")>470,m)}],
   [(B,m)=>{B.run(3);const v=[["cc.L1","cc.L2"],["cc.L2","cc.L3"],["cc.L1","cc.L3"]].map(q=>V(B,...q)),a=(v[0]+v[1]+v[2])/3,x=[1,2,3].map(i=>A(B,"ol","h"+i)),b=(x[0]+x[1]+x[2])/3;yes(Math.max(...v.map(q=>Math.abs(q-a)))/a<.02,m+": more than 2 %");[6.5,5.8,4.9].forEach((w,i)=>near(x[i],w,.12,m));near(Math.max(...x.map(q=>Math.abs(q-b)))/b*100,15,1.5,m+", % away")}]],
  rev:[
   [(B,m)=>{B.run(1);yes(!out(B,"cf")&&out(B,"cr"),m);yes(V(B,"cr.A1","cr.A2")<2,m)}],
   [(B,m)=>{B.run(1.5);yes(out(B,"cr")&&!out(B,"cf")&&V(B,"cr.A1","cr.A2")<2,m)}],
   [(B,m)=>{let t=0;for(let q=0;q<12;q+=.05){B.tick(.05);if(leg(B)[0]>90)t+=.05}yes(t>=3,`${m}: only ${t.toFixed(1)} s over 90 A`)}],
   [(B,m)=>{B.run(30);yes(mo(B).w<0,m+": forward");yes(until(B,b=>b.env.ice<=.001,1800,.5)<1200,m+": the ice needs more than 20 min")}],
   [(B,m)=>{B.run(2);yes(out(B,"cr")&&!out(B,"cf"),m)}],
   [(B,m)=>{B.run(3);yes(!B.key("pa").st.on||B.key("pa").st.trip,m+": the breaker holds");yes(B.key("di").st.b1&&B.key("di").st.b3,m+": the fuses hold")}]],
  seq:[
   [(B,m)=>{const t=until(B,b=>!out(b,"c2"),30,.05);near(t,10,.6,m+", seconds")}],
   [(B,m)=>{B.run(1.5);yes(out(B,"c1")&&out(B,"c2"),m)}],[(B,m)=>{B.run(1.5);yes(!out(B,"c1")&&out(B,"c2"),m)}],
   [(B,m)=>{B.run(13);yes(B.key("m2").st.hum,m+": doesn't hum");until(B,b=>b.key("o2").st.trip,60);yes(B.key("o2").st.trip&&!out(B,"c1"),m)}],
   [(B,m)=>{const w=B.env.water;B.run(300);yes(out(B,"c2")&&!out(B,"c1")&&B.env.water>w+4,m)}]],
  wyd:[
   [(B,m)=>{near(peak(B,3,b=>leg(b)[0]),119,3,m+", wye");let s=0,p=0;for(let t=0;t<12;t+=.02){B.tick(.02);if(!out(B,"c2")){p=Math.max(p,leg(B)[0])}else s=mo(B).w}near(p,170,9,m+", the second jump");yes(s>.75,m+": the speed before");B.run(5);near(leg(B)[0],40,.8,m+", panel");near(A(B,"mo","m")||Math.max(...B.wiresAt(B.key("mo"),"T1").map(w=>B.amps(w))),23,.6,m+", winding")}],
   [(B,m)=>{let w=0,p=0;for(let t=0;t<8;t+=.02){B.tick(.02);if(out(B,"c2"))w=mo(B).w;else p=Math.max(p,leg(B)[0])}near(w,.34,.04,m+", speed");yes(p>300,`${m}: only ${p.toFixed(0)} A`)}],
   [(B,m)=>{B.run(60);near(leg(B)[0],35,.7,m);near(until(B,b=>b.key("ol").st.trip,2400,.2)/60+1,17.6,.7,m+", minutes")}],
   [(B,m)=>{B.run(16);yes(!out(B,"c3")&&out(B,"c2")&&V(B,"c2.A1","c2.A2")<2&&V(B,"c3.A1","c3.A2")<2,m)}],
   [(B,m)=>{B.run(5);yes(mo(B).hum,m);const a=leg(B)[0];const p=peak(B,14,b=>leg(b)[0]);near(p/a,3,.25,m+", times");yes(!B.key("pa").st.on||B.key("pa").st.trip,m+": the breaker holds")}]],
  pws:[
   [(B,m)=>{const p=peak(B,.3,b=>leg(b)[0]);near(p,134,4,m);near(until(B,b=>!out(b,"c2"),5,.02)+.3,1.1,.25,m+", seconds")}],
   [(B,m)=>{B.run(60);near(A(B,"o1","h1")/18.5,2.05,.15,m+", times its share");near(until(B,b=>b.key("o1").st.trip,1500,.2)/60+1,11,.8,m+", minutes")}],
   [(B,m)=>{const a=leg(B)[0];B.run(5);yes(leg(B)[0]<a-2,m+": the amps don't fall");until(B,b=>out(b,"c1"),60);near(B.env.ps,12,1.5,m+", psig");B.run(.5);yes(out(B,"c1")&&out(B,"c2"),m)}],
   [(B,m)=>{until(B,b=>b.key("hp").st.open,400);near(B.env.pd,395,3,m+", psig")}]],
  rtu:[
   [(B,m)=>{B.run(300);yes(!B.key("pm").st.on&&out(B,"cc")&&out(B,"cb")&&V(B,"ts.R","x.C")<1,m)}],
   [(B,m)=>{until(B,b=>!out(b,"cc"),400);B.run(20);yes(B.key("co").st.w<0,m+": it doesn't turn backward");near([1,2,3].map(i=>A(B,"cc","p"+i))[0],5,.4,m);yes(Math.abs(B.env.pd-B.env.ps)<5,m+": it pumps");const t=until(B,b=>b.key("co").st.ol,1200,.1)/60;yes(t>2&&t<12,`${m}: the protector needs ${t.toFixed(1)} min`)}],
   [(B,m)=>{B.run(300);yes(B.key("mb").st.w<0,m+": forward");near(B.env.air,.33,.07,m+", air");yes(B.env.ps<85,`${m}: suction ${B.env.ps}`)}],
   [(B,m)=>{B.run(.4);yes(V(B,"pa.L2","pa.L1")>150||V(B,"co.T2","co.T1")>150,m+": nothing comes back");const t=until(B,b=>!b.key("pm").st.on,30);yes(t<8,`${m}: ${t} s`)}],
   [(B,m)=>{until(B,b=>b.key("hp").st.open,400);near(B.env.pd,610,4,m);until(B,b=>!b.key("hp").st.open,900);near(B.env.pd,420,6,m)}]],
  heat:[
   [(B,m)=>{until(B,b=>out(b,"cc"),60);yes(!B.key("af").st.in&&!B.key("he").st.lim,m+": the limit was first")}],
   [(B,m)=>{until(B,b=>b.key("he").st.lim,400);yes(B.key("he").st.lim&&!B.key("he").st.man,m);near(B.env.duct,150,3,m)}],
   [(B,m)=>{B.run(5);const x=leg(B).sort((a,b)=>a-b);near(x[0]/x[2]*100,58,1.2,m+", %");near(x[1]/x[2]*100,58,1.2,m+", %");near(B.key("he").st.q/15,2/3,.03,m+", heat")}],
   [(B,m)=>{B.run(2);yes(out(B,"cc"),m)}]],
  jog:[
   [(B,m)=>{B.run(3);yes(!out(B,"cc"),m)}],
   [(B,m)=>{let t=0;for(let q=0;q<4;q+=.05){B.tick(.05);if(!out(B,"cc"))t+=.05}yes(t>.2&&t<2&&out(B,"cc"),`${m}: in for ${t.toFixed(2)} s`);yes(mo(B).w>0,m)}],
   [(B,m)=>{B.run(2);yes(mo(B).w<0,m);yes(/backward/.test(SYS.jog.tell(B)),m)}]]};
 for(const k in SYS){if(item&&!k.includes(item))continue;const Y=SYS[k],B0=ready(k);clean(Y.one,k);clean(Y.tell(B0),k);Y.reads(B0).forEach(r=>clean(r.join(" "),k));Y.path.forEach(p=>{clean(p[0]+" "+p[1],k);p[2].split(",").forEach(q=>{const [a,b]=q.trim().split(" ");let w=null;try{w=mWire(B0,a,b)}catch(e){}ok(w,`${k} > ${p[0]}: no wire ${q}`)})});
  (Y.sl||[]).forEach(s=>ok(SL[s]&&isFinite(SL[s][5](B0)),`${k}: slider ${s}`));
  /* left alone for twenty minutes nothing may go wrong */
  {const B=ready(k);for(let t=0;t<1200;t+=.5)B.tick(.5);const m=B.msgs.filter(q=>q[1]);ok(!m.length,`${k}, left alone: ${m.map(q=>strip(q[0])).join(" / ")}`);n++}
  if(!ok(E[k]&&E[k].length===Y.tries.length,`${k}: ${Y.tries.length} experiments, the test knows ${E[k]&&E[k].length}`))continue;
  Y.tries.forEach(([name,watch,f,sp],i)=>{const B=ready(k),m=`${k} > ${name}`;clean(watch,m);ok(sp>0,m+": no speed");f(B);B.msgs=B.msgs.slice(-1);E[k][i][0](B,m);clean(Y.tell(B),m);Y.reads(B).forEach(r=>clean(r.join(" "),m));B.msgs.forEach(q=>clean(q[0],m))})}
 return n+" checks"};

DO["faults on the ready starters"]=()=>{let n=0;for(const k in SYS){if(item&&!k.includes(item))continue;const Y=SYS[k];ready(k).parts.forEach(p0=>{const C=CARD[p0.type],l=typeof C.faults==="function"?C.faults(p0):C.faults||[];l.forEach(f=>{n++;const B=ready(k),p=B.key(p0.k),m=`${k}, ${p0.label||p0.type}: ${f[0]}`;Object.assign(p.st,f[1]);B.changed();
   for(const t of [20,300]){B.run(t);clean(Y.tell(B),m);Y.reads(B).forEach(r=>clean(r.join(" "),m));B.parts.forEach(q=>{if(T[q.type].vis)clean(T[q.type].vis(q)||".",m+", "+q.label)})}B.msgs.forEach(q=>clean(q[0],m));ok(!B.els.some(e=>[...(e.V||[]),...(e.I||[])].some(v=>typeof v==="number"&&!isFinite(v))),m+": the numbers ran away")})})}return n+" faults"};

DO["build jobs"]=()=>{let n=0;const res=(B,J)=>J.tests.map(t=>{let r;try{r=t.run(B)}catch(e){r=[false,"CRASH "+e.message]}clean(r[1],J.n+", "+t.t);return r}),set=(B,J)=>Object.entries(J.solSet||{}).forEach(([k,o])=>Object.assign(B.key(k).st,o)),load=J=>jobLoad(mkBoard(),J);
 JOBS.forEach((J,i)=>{const m=`job ${i+1} ${J.n}`;if(item&&!m.toLowerCase().includes(item))return;n+=2;clean(J.ask+" "+J.done,m);J.hints.forEach(h=>clean(h,m));ok(J.hints.length>=2,m+": fewer than two hints");ok(res(load(J),J).some(r=>!r[0]),m+": passes without a wire");
  const B=load(J);jobSolve(B,J);set(B,J);res(B,J).forEach((r,k)=>ok(r[0],`${m}: solved, but "${J.tests[k].t}" fails: ${strip(r[1])}`));
  if(J.solSet){n++;const C=load(J);jobSolve(C,J);ok(res(C,J).some(r=>!r[0]),m+": passes without its settings")}
  J.sol.forEach((w,k)=>{n++;const C=load(J);set(C,J);J.sol.forEach((q,j)=>{if(j!==k)jobSolve(C,{...J,sol:[q]})});const r=res(C,J);log(m,"without",w,"→",(r.find(q=>!q[0])||["",""])[1]);ok(r.some(q=>!q[0]),`${m}: nobody misses the wire ${w}`)})});return n+" boards"};

/* the usual mistakes: [job, what is wrong, wires of the solution that are missing, wires that are there instead, settings]. Every one has to fail. Those that begin with ok are just another way to do it */
const MIS=[
[1,"T1 and T2 swapped at the motor","ol.T1 mo.T1,ol.T2 mo.T2","ol.T1 mo.T2,ol.T2 mo.T1"],
[1,"T1 goes around the heater","cc.T1 ol.L1,ol.T1 mo.T1","cc.T1 mo.T1"],
[1,"L1 goes around the contactor","di.T1 cc.L1,cc.T1 ol.L1","di.T1 cc.L1,cc.L1 ol.L1"],
[1,"L1 goes around the disconnect","di.T1 cc.L1","pa.L1 cc.L1"],
[1,"two legs on one terminal","di.T2 cc.L2","di.T2 cc.L1"],
[1,"ok: two legs swapped twice","di.T1 cc.L1,di.T2 cc.L2,ol.T1 mo.T1,ol.T2 mo.T2","di.T1 cc.L2,di.T2 cc.L1,ol.T1 mo.T2,ol.T2 mo.T1"],
[2,"side by side","tr.H3 tr.H2","tr.H1 tr.H3,tr.H2 tr.H4"],
[2,"against each other","fu.4 tr.H4,tr.H3 tr.H2","fu.4 tr.H3,tr.H2 tr.H4"],
[2,"ok: the other way round in line","fu.2 tr.H1,fu.4 tr.H4,tr.H3 tr.H2","fu.2 tr.H3,tr.H4 tr.H1,fu.4 tr.H2"],
[2,"one winding only","fu.4 tr.H4,tr.H3 tr.H2","fu.4 tr.H2"],
[2,"no control fuse","tr.X1 fc.1,fc.2 la.1","tr.X1 la.1"],
[2,"control fuse behind the light","tr.X1 fc.1,fc.2 la.1,la.2 tr.X2","tr.X1 la.1,la.2 fc.1,fc.2 tr.X2"],
[2,"L1 past its fuse","fu.2 tr.H1","pa.L1 tr.H1"],
[2,"light on 480 V","fc.2 la.1,la.2 tr.X2","pa.L1 la.1,la.2 pa.L2"],
[3,"in line as for 480 V","tr.H1 tr.H3,tr.H2 tr.H4","tr.H2 tr.H3"],
[3,"one winding the wrong way round","tr.H1 tr.H3,tr.H2 tr.H4","tr.H1 tr.H4,tr.H2 tr.H3"],
[3,"work light on the high leg","pa.L1 f2.1","pa.L2 f2.1"],
[3,"work light between two legs","wl.2 pa.N","wl.2 pa.L3"],
[3,"ok: work light on L3","pa.L1 f2.1","pa.L3 f2.1"],
[3,"work light past its fuse","f2.2 wl.1","pa.L1 wl.1"],
[3,"ok: transformer on L1 and L2","pa.L3 fu.3","pa.L2 fu.3"],
[3,"work light fuse in the neutral","pa.L1 f2.1,f2.2 wl.1,wl.2 pa.N","pa.L1 wl.1,wl.2 f2.1,f2.2 pa.N"],
[4,"without the overload contact","cc.A2 ol.95,ol.96 tr.X2","cc.A2 tr.X2"],
[4,"97-98 instead of 95-96","cc.A2 ol.95,ol.96 tr.X2","cc.A2 ol.97,ol.98 tr.X2"],
[4,"contact bypassed","ba.2 cc.A1","fc.2 cc.A1"],
[4,"ok: overload contact in front","fc.2 ba.1,cc.A2 ol.95,ol.96 tr.X2","fc.2 ol.95,ol.96 ba.1,cc.A2 tr.X2"],
[4,"coil shorted","cc.A2 ol.95","cc.A2 ol.95,ba.2 cc.A2"],
[5,"seal-in around STOP too","st.3 cc.13","fc.2 cc.13"],
[5,"seal-in on 21-22","st.3 cc.13,cc.14 cc.A1","st.3 cc.21,cc.22 cc.A1"],
[5,"START and STOP side by side","fc.2 st.1,st.2 st.3,st.4 cc.A1","fc.2 st.1,fc.2 st.3,st.2 cc.A1,st.4 cc.A1"],
[5,"ok: START in front of STOP","fc.2 st.1,st.2 st.3,st.4 cc.A1,st.3 cc.13,cc.14 cc.A1","fc.2 st.3,st.4 st.1,st.2 cc.A1,fc.2 cc.13,cc.14 st.1"],
[5,"no START in the way","st.2 st.3,st.4 cc.A1","st.2 st.3,st.2 cc.A1"],
[6,"run light in line with the coil","cc.A2 ol.95,st.4 l1.1,l1.2 tr.X2","cc.A2 l1.1,l1.2 ol.95"],
[6,"lights swapped","st.4 l1.1,ol.98 l2.1","st.4 l2.1,ol.98 l1.1"],
[6,"trip light behind 95-96","fc.2 ol.97,ol.98 l2.1","ol.96 l2.1"],
[6,"coil past the relay","cc.A2 ol.95","cc.A2 ol.95,cc.A2 tr.X2"],
[6,"ok: run light on 14, fed only when in","st.4 l1.1","cc.14 l1.1"],
[7,"freezestat only in Auto","sm.2 fz.1,fz.2 ho.1,ho.1 ho.3","sm.2 ho.1,ho.1 fz.1,fz.2 ho.3"],
[7,"smoke only in Auto","fc.2 sm.1,sm.2 fz.1,fz.2 ho.1,ho.1 ho.3","fc.2 fz.1,fz.2 ho.1,ho.1 sm.1,sm.2 ho.3"],
[7,"automation contact around the switch","ho.4 ba.1","fz.2 ba.1"],
[7,"automation contact in front of everything","fz.2 ho.1,ho.4 ba.1,ba.2 cc.A1","fz.2 ba.1,ba.2 ho.1,ho.4 cc.A1"],
[7,"Hand and Auto swapped","fz.2 ho.1,ho.4 ba.1,ho.2 cc.A1","fz.2 ho.1,ho.2 ba.1,ho.4 cc.A1"],
[8,"connected for 230 V","mo.T4 mo.T7,mo.T5 mo.T8,mo.T6 mo.T9","mo.T1 mo.T7,mo.T2 mo.T8,mo.T3 mo.T9,mo.T4 mo.T5,mo.T5 mo.T6"],
[8,"pairs moved over by one","mo.T4 mo.T7,mo.T5 mo.T8,mo.T6 mo.T9","mo.T4 mo.T8,mo.T5 mo.T9,mo.T6 mo.T7"],
[8,"two pairs crossed","mo.T4 mo.T7,mo.T5 mo.T8","mo.T4 mo.T8,mo.T5 mo.T7"],
[8,"4-5-6 together, 7-8-9 free","mo.T4 mo.T7,mo.T5 mo.T8,mo.T6 mo.T9","mo.T4 mo.T5,mo.T5 mo.T6"],
[8,"T1 and T2 swapped","ol.T1 mo.T1,ol.T2 mo.T2","ol.T1 mo.T2,ol.T2 mo.T1"],
[9,"connected for 460 V","mo.T1 mo.T7,mo.T2 mo.T8,mo.T3 mo.T9,mo.T4 mo.T5,mo.T5 mo.T6","mo.T4 mo.T7,mo.T5 mo.T8,mo.T6 mo.T9",{ol:{dial:24.6}}],
[9,"T7 and T8 crossed","mo.T1 mo.T7,mo.T2 mo.T8","mo.T1 mo.T8,mo.T2 mo.T7",{ol:{dial:24.6}}],
[9,"T4 left out of the star","mo.T4 mo.T5","",{ol:{dial:24.6}}],
[9,"dial forgotten","","",{ol:{dial:12.3}}],
[9,"dial at 30","","",{ol:{dial:30}}],
[10,"selector in line with START","st.4 cc.A1,st.3 se.1,se.2 cc.13","st.4 se.1,se.2 cc.A1,st.3 cc.13"],
[10,"no selector","st.3 se.1,se.2 cc.13","st.3 cc.13"],
[10,"seal-in from in front of STOP","st.3 se.1","fc.2 se.1"],
[10,"selector around START","st.3 se.1,se.2 cc.13","st.3 cc.13,st.3 se.1,se.2 cc.A1"],
[11,"not swapped","cr.T1 ol.L3,cr.T3 ol.L1","cr.T1 ol.L1,cr.T3 ol.L3"],
[11,"all three moved over by one","cr.T1 ol.L3,cr.T2 ol.L2,cr.T3 ol.L1","cr.T1 ol.L2,cr.T2 ol.L3,cr.T3 ol.L1"],
[11,"swapped above and below","cf.L1 cr.L1,cf.L3 cr.L3","cf.L1 cr.L3,cf.L3 cr.L1"],
[11,"ok: swapped above, straight below","cf.L1 cr.L1,cf.L3 cr.L3,cr.T1 ol.L3,cr.T3 ol.L1","cf.L1 cr.L3,cf.L3 cr.L1,cr.T1 ol.L1,cr.T3 ol.L3"],
[11,"behind the overload relay","cr.T1 ol.L3,cr.T2 ol.L2,cr.T3 ol.L1","cr.T1 mo.T3,cr.T2 mo.T2,cr.T3 mo.T1"],
[11,"two legs on one terminal","cr.T2 ol.L2","cr.T2 ol.L3"],
[12,"no interlocks","st.F4 cr.21,cr.22 cf.A1,st.R4 cf.21,cf.22 cr.A1","st.F4 cf.A1,st.R4 cr.A1"],
[12,"each through its own 21-22","st.F4 cr.21,cr.22 cf.A1,st.R4 cf.21,cf.22 cr.A1","st.F4 cf.21,cf.22 cf.A1,st.R4 cr.21,cr.22 cr.A1"],
[12,"seal-ins crossed","st.F3 cf.13,cf.14 st.F4,st.R3 cr.13,cr.14 st.R4","st.F3 cr.13,cr.14 st.F4,st.R3 cf.13,cf.14 st.R4"],
[12,"seal-ins around STOP","st.F3 cf.13,st.R3 cr.13","fc.2 cf.13,fc.2 cr.13"],
[12,"ok: buttons interlocked too (3-1 of the other)","st.F4 cr.21,st.R4 cf.21","st.F4 st.R1,st.R2 cr.21,st.R4 st.F1,st.F2 cf.21"],
[13,"15-16 instead of 15-18","td.18 c2.A1","td.16 c2.A1"],
[13,"fan overload in the common line","c1.A2 o1.95,c2.A2 o2.95,o2.96 o1.95","c1.A2 o2.95,c2.A2 o2.95,o2.96 o1.95",{td:{sec:10}}],
[13,"ok: fan coil straight to X2","c2.A2 o2.95,o2.96 o1.95","c2.A2 o2.95,o2.96 tr.X2",{td:{sec:10}}],
[13,"ok: timer contact fed from in front of START","td.A1 td.15","st.3 td.15",{td:{sec:10}}],
[13,"without the timer","td.A1 td.15,td.18 c2.A1","c1.A1 c2.A1",{td:{sec:10}}],
[13,"timer forgotten at 3 s","",""],
[14,"no airflow switch","ba.2 af.1,af.2 he.1","ba.2 he.1"],
[14,"no limits","af.2 he.1,he.2 cc.A1","af.2 cc.A1"],
[14,"light in line","cc.A2 tr.X2,cc.A1 la.1","cc.A2 la.1"],
[14,"call bypassed","fc.2 ba.1,ba.2 af.1","fc.2 af.1"],
[15,"behind contactor C","di.T1 pm.L1,di.T2 pm.L2,di.T3 pm.L3","cc.T1 pm.L1,cc.T2 pm.L2,cc.T3 pm.L3"],
[15,"two of its wires swapped","di.T1 pm.L1,di.T2 pm.L2","di.T1 pm.L2,di.T2 pm.L1"],
[15,"contact only for the compressor","fs.2 pm.1,pm.2 ts.R","fs.2 ts.R,ts.Y pm.1,pm.2 hp.1"],
[15,"contact bridged","","pm.1 pm.2"],
[16,"ok: the other delta","c2.T1 mo.T6,c2.T2 mo.T4,c2.T3 mo.T5","c2.T1 mo.T5,c2.T2 mo.T6,c2.T3 mo.T4"],
[16,"T4 on L1, T5 on L2, T6 on L3","c2.T1 mo.T6,c2.T2 mo.T4,c2.T3 mo.T5","c2.T1 mo.T4,c2.T2 mo.T5,c2.T3 mo.T6"],
[16,"two of D crossed","c2.T1 mo.T6,c2.T2 mo.T4","c2.T1 mo.T4,c2.T2 mo.T6"],
[16,"no star on S","c3.L1 c3.L2,c3.L2 c3.L3",""],
[16,"S fed from the line","c3.L1 c3.L2,c3.L2 c3.L3","c2.L1 c3.L1,c2.L2 c3.L2,c2.L3 c3.L3"],
[16,"ok: D fed from below contactor 1M","c1.L1 c2.L1,c1.L2 c2.L2,c1.L3 c2.L3","c1.T1 c2.L1,c1.T2 c2.L2,c1.T3 c2.L3"],
[17,"no interlocks","td.16 c2.21,c2.22 c3.A1,td.18 c3.21,c3.22 c2.A1","td.16 c3.A1,td.18 c2.A1"],
[17,"timer contacts swapped","td.16 c2.21,td.18 c3.21","td.18 c2.21,td.16 c3.21"],
[17,"interlocks through their own contacts","td.16 c2.21,c2.22 c3.A1,td.18 c3.21,c3.22 c2.A1","td.16 c3.21,c3.22 c3.A1,td.18 c2.21,c2.22 c2.A1"],
[17,"S straight from START, no timer","td.16 c2.21","td.15 c2.21"],
[17,"timer coil forgotten","c1.A1 td.A1,td.A1 td.15","c1.A1 td.15"],
];
DO["mistakes on the build jobs"]=()=>{let n=0;const norm=s=>{const [a,b]=s.trim().split(/\s+/);return [a,b].sort().join(" ")};
 MIS.forEach(([j,name,out,inn,st])=>{const J=JOBS[j-1],m=`job ${j} ${J.n}: ${name}`;if(item&&!m.toLowerCase().includes(item))return;n++;const go=out.split(",").filter(Boolean).map(norm),B=jobLoad(mkBoard(),J),left=J.sol.filter(s=>{const i=go.indexOf(norm(s));if(i>=0){go.splice(i,1);return false}return true});ok(!go.length,m+": not in the solution: "+go);Object.entries(st||{}).forEach(([k,o])=>Object.assign(B.key(k).st,o));
  left.concat(inn.split(",").filter(Boolean)).forEach(s=>{const [a,b,c]=s.trim().split(/\s+/),[k,t]=a.split("."),[q,u]=b.split(".");B.join(B.key(k),t,B.key(q),u,c||"gy")});
  const r=J.tests.map(t=>{let r;try{r=t.run(B)}catch(e){r=[false,"CRASH "+e.message]}clean(r[1],m);ok(!/CRASH/.test(r[1]),m+": "+r[1]);return r}),f=r.find(q=>!q[0]);log(m,"→",f?strip(f[1]):"passes");if(/^ok: /.test(name))ok(!f,`${m}: fails: ${f&&strip(f[1])}`);else ok(f,m+": passes")});return n+" boards"};

/* an expert who looks at nothing but the readings gets every exercise right, and no answer counts without a reading */
DO["meter exercises"]=async()=>{const E=require("./tph_experts.js");let n=0;ok(E.length===MTASKS.length,`${MTASKS.length} exercises, ${E.length} experts`);
 const mk=t=>{const B=t.B,R=[],on=()=>B.parts.some(p=>/^panel/.test(p.type)&&p.st.on),at=k=>{const n=B.nets();return n.members[n.net.get(k)]||[]},K=s=>s[0]==="~"?s:jK(B,s),add=(fn,o,x,bad)=>{R.push({fn,o,x,bad,A:at(o.a),B:at(o.b),w:o.w,on:on(),t:B.simT,mv:t.moved});return x};
  return {B,R,t,ask:strip(t.ask),at:l=>"mo."+termsOf(B.key("mo")).find(q=>q[3]===l)[0],roll:()=>{t.acts[0][1](B,{t,B});B.changed()},v:(a,b)=>{let x=B.volts(K(a),K(b));if(t.deadMeter)x=0;return add("v",{a:K(a),b:K(b)},x)},o:(a,b)=>{const p=K(a),q=K(b);if(B.hot(p,q)){add("o",{a:p,b:q},undefined,"live");return NaN}return add("o",{a:p,b:q},B.ohms(p,q))},
   a:(a,b)=>{const w=mWire(B,a,b);return add("a",{w:w.id},Math.max(0,B.amps(w)+(t.clampErr||0)))},power:v=>{doTo(B,{k:"power",v});B.run(1)}}};
 for(const [i,D] of MTASKS.entries()){if(item&&!`${i+1} ${D.n}`.toLowerCase().includes(item))continue;const c={};for(let r=0;r<24;r++){n++;const t=D.make(),m=`exercise ${i+1} ${D.n}`,guess=t.kind==="num"?1:t.kind==="sels"?Object.fromEntries(t.rows.map(([k],i)=>[k,t.pick[i]])):t.opts[0][0];ok(t.need([],{ans:{v:guess}}),m+": an answer without a reading counts");
   const X=mk(t);let a=await E[i](X),g=t.need(X.R,{ans:{v:a}})||t.right(a);if(a==="meter"){ok(typeof g==="string",m+": the dead meter goes unnoticed");X.R.length=0;a=await E[i](X);g=t.need(X.R,{ans:{v:a}})||t.right(a)}
   c[t.kind==="opts"?a:t.kind]=1;ok(g===true,`${m}: the expert says ${JSON.stringify(a)}, the page: ${strip(g)}`);clean(t.why+" "+t.ask+" "+(t.tell?t.tell():""),m);if(t.kind==="opts")t.opts.forEach(([k])=>ok(k===a||k==="meter"||t.right(k)!==true,`${m}: ${k} counts too`))}log(i+1,D.n,Object.keys(c).join(" "))}return n+" rounds"};

/* tb_calls.txt: for every cause the steps that its explanation names, what the meter shows, and after them no other cause may be left.
   ops: off on wait N, keep, pull WIRE WIRE END (the last wire goes back first, unless "keep" stands before it), back, hold PART BUTTON, let PART, press PART BUTTON,
   do PART n, flip PART n, until PART state, see PART state; readings: v o a c with what they show. ~ is the loose end of the last wire, ~1 ~2 count them */
const CL=fs.readFileSync(__dirname+"/tb_calls.txt","utf8").trim().split("\n");
DO["service calls"]=()=>{let n=0;const known=new Set(CL.map(l=>l.split(" |")[0]));CALLS.forEach(c=>ok(known.has(c.g+" "+c.a)||CAUSES[c.s][c.a].l,`${c.g} ${c.a}: no steps`));
 CALLS.forEach(c=>{const C=CAUSES[c.s][c.a];for(let i=0;i<vary(c.s,c.a);i++){const B=callBoard(c,c.a,i);["why","fix"].forEach(k=>clean(textOf(C[k],i,B,c.g),`${c.g} ${c.a} ${k}`));clean(textOf(C.t,i,B,c.g),`${c.g} ${c.a}`)}});
 CL.forEach(l=>{const [h,...st]=l.split("|").map(s=>s.trim()),[g,k]=h.split(" ");if(item&&!h.startsWith(item))return;n++;if(!ok(GROUPS[g]&&CAUSES[GROUPS[g].s][k],h+": no such call"))return;const s=GROUPS[g].s,B=callBoard({g,s},k,0),C={c:{g,s},B,acts:[],reads:[],seen:new Map(),gauge:[]},look=()=>{seeAll(B,C.seen);gaugeAt(C)},go=t=>{while(B.simT<t-1e-6){B.tick(Math.min(.25,t-B.simT));look()}};look();
  const act=a=>{C.acts.push({t:B.simT,a});doTo(B,a);B.tick(.02);seeAll(B,C.seen);go(B.simT+.7)},loose=[],id=q=>B.key(q).id,pt=q=>q==="~"?"~"+loose[loose.length-1].id:/^~\d$/.test(q)?"~"+loose[+q[1]-1].id:jK(B,q);let keep=false;go(2.5);
  for(const x of st){const q=x.split(/\s+/),op=q[0];try{
   if(op==="off"||op==="on")act({k:"power",v:op==="on"});else if(op==="wait")go(B.simT+ +q[1]);else if(op==="keep")keep=true;
   else if(op==="pull"){if(loose.length&&!keep)act({k:"on",w:loose.pop().id});keep=false;const w=mWire(B,q[1],q[2]);act({k:"off",w:w.id,e:tkey(w.a.p,w.a.t)===jK(B,q[3])?"a":"b"});loose.push(w)}
   else if(op==="until"){const p=B.key(q[1]);let i=0;while(!T[p.type].vis(p).includes(q[2].replace(/_/g," "))&&i++<4000)go(B.simT+.25);ok(i<4000,`${h}: "${x}" never happens`);go(B.simT+1)}
   else if(op==="back")act({k:"on",w:loose.pop().id});else if(op==="do")act({k:"do",p:id(q[1]),i:+q[2]});else if(op==="flip")act({k:"flip",p:id(q[1]),i:+q[2]});
   else if(op==="hold")act({k:"in",p:id(q[1]),v:q[2]||true});else if(op==="let")act({k:"in",p:id(q[1]),v:false});else if(op==="press"){act({k:"in",p:id(q[1]),v:q[2]});act({k:"in",p:id(q[1]),v:false})}
   else if(op==="see"){const v=T[B.key(q[1]).type].vis(B.key(q[1]));ok(v.includes(q[2].replace(/_/g," ")),`${h}: "${x}" looks like "${v}"`)}
   else{const o=op==="a"?{w:mWire(B,q[1],q[2]).id,wrap:1}:{a:pt(q[1]),b:pt(q[2])},r=readOn(B,op,o),v=r.x,w=q[3];log(h,x,"→",showR(r));ok(w==="OL"?v===Infinity||v>4e6:v!==undefined&&Math.abs(v-w)<=Math.max({v:1.3,a:.15,c:.4,o:.12}[op],{v:.03,a:.06,c:.03,o:.07}[op]*w),`${h}: "${x}" reads ${showR(r)}`);
    const e={fn:op,o,x:v,bad:r.bad,s:r.bad||r.n+" "+r.u,n:op,t:B.simT};C.reads.push(e);C.acts.push({t:B.simT,r:e});go(B.simT+1)}}catch(e){ok(false,`${h}: "${x}" ${e.message.slice(0,160)}`)}}
  go(B.simT+3);const me=twinRun(C,k,0);ok(!me,`${h}: the right answer is refused: ${strip(me)}`);const left=GROUPS[g].cause.filter(q=>q!==k&&Array.from({length:vary(s,q)},(_,i)=>i).some(i=>!twinRun(C,q,i)));ok(!left.length,`${h}: these still fit: ${left}`)});return n+" causes proven"};

/* every wire that a call can break: do the volts stand there as its text says, and does it read OL when it is off? Then every complaint once more in good order */
DO["broken wires"]=()=>{let n=0;const ST={dolA:"hold st start",dolB:"do ol 0 | hold st start",revA:"hold st rev",revB:"press st rev",wydA:"press st start | wait 11",wydB:"press st start"};
 for(const g in GROUPS){if(item&&!g.startsWith(item))continue;const s=GROUPS[g].s;for(const k of GROUPS[g].cause){const C=CAUSES[s][k];if(!C.l)continue;C.l.forEach((w,i)=>{n++;const B=callBoard({g,s},k,i),go=t=>{while(B.simT<t-1e-6)B.tick(Math.min(.25,t-B.simT))},id=q=>B.key(q).id,act=a=>{doTo(B,a);B.tick(.02);go(B.simT+.5)};go(1);
   (ST[g]||"").split("|").map(x=>x.trim().split(" ")).forEach(q=>{if(q[0]==="hold")act({k:"in",p:id(q[1]),v:q[2]});else if(q[0]==="press"){act({k:"in",p:id(q[1]),v:q[2]});act({k:"in",p:id(q[1]),v:false})}else if(q[0]==="do")act({k:"do",p:id(q[1]),i:+q[2]});else if(q[0]==="wait")go(B.simT+ +q[1])});
   const [a,b]=w.split(" "),t=strip(textOf(C.why,i,B,g)),v=readOn(B,"v",{a:jK(B,a),b:jK(B,b)}).x,m=/full (\d+) V stand/.exec(t),says=m?+m[1]:/there's a voltage/i.test(t)?100:0;log(g,w,v.toFixed(1),"V |",t);
   ok(says?v>=says*.85&&(!m||v<=says*1.15):v<=5,`${g} ${k} ${w}: ${v.toFixed(1)} V, but: ${t}`);act({k:"power",v:false});const W=mWire(B,a,b);act({k:"off",w:W.id,e:tkey(W.a.p,W.a.t)===jK(B,a)?"a":"b"});const o=readOn(B,"o",{a:"~"+W.id,b:jK(B,b)});ok(o.x===Infinity,`${g} ${k} ${w}: reads ${showR(o)}`)})}
  /* mended: what the customer has now */
  const B=callMend({g,s});B.tick(.02);for(let q=0;q<160;q++)B.tick(.25);const bad=B.msgs.filter(q=>q[1]);ok(!bad.length,`${g}, mended: ${bad.map(q=>strip(q[0])).join(" / ")}`);
  B.parts.filter(p=>/^(m[369]|cpw|sc3)$/.test(p.type)).forEach(p=>ok(!p.st.hum&&!p.st.burnt&&!p.st.belt,`${g}, mended: ${p.label} ${T[p.type].vis(p)}`));B.parts.filter(p=>p.type==="ol3").forEach(p=>ok(!p.st.trip,`${g}, mended: ${p.label} has tripped`))}return n+" wires"};

/* mistakes on a board of your own: [ready starter or number of a solved job, what is wrong, wires that are missing, wires that are there instead, {settings, "-": parts that are gone, "+": parts that are there as well}, what the check has to say, …]
   A text that begins with ! must not come up. "nothing bad" as the only one: it works, however odd it looks */
const OWN=[
["dol","L1 and L2 joined","","pa.L1 pa.L2",{},/L1 and L2 are joined by wire alone/],
["dol","L3 on N","","pa.L3 pa.N",{},/L3 and N are joined/],
["dol","L1 to ground","","pa.L1 pa.G",{},/L1 goes straight to G/],
["dol","N and G joined","","pa.N pa.G",{},/N and G are joined on your board/],
["dol","no contactor in the power circuit","di.T1 cc.L1,di.T2 cc.L2,di.T3 cc.L3,cc.T1 ol.L1,cc.T2 ol.L2,cc.T3 ol.L3","di.T1 ol.L1,di.T2 ol.L2,di.T3 ol.L3,di.T1 cc.L1,di.T2 cc.L2",{},/no contactor sits in front of it/,"!no power in any test"],
["dol","one lead goes around contactor and overload relay","ol.T3 mo.T3","di.T3 mo.T3",{},/T3 goes around the contactor/,/T3 goes around the overload relay/],
["dol","no overload relay in the power circuit","cc.T1 ol.L1,cc.T2 ol.L2,cc.T3 ol.L3,ol.T1 mo.T1,ol.T2 mo.T2,ol.T3 mo.T3","cc.T1 mo.T1,cc.T2 mo.T2,cc.T3 mo.T3",{},/no overload relay/],
["dol","no disconnect","pa.L1 di.L1,pa.L2 di.L2,pa.L3 di.L3,di.T1 cc.L1,di.T2 cc.L2,di.T3 cc.L3","pa.L1 cc.L1,pa.L2 cc.L2,pa.L3 cc.L3",{"-":"di",pa:{amps:35}},/no disconnect/,"!its breaker has"],
["dol","fuses far too big","","",{di:{amps:80}},/fuses have 80 A\. .* the code allows 25 A/],
["dol","only a breaker, far too big","pa.L1 di.L1,pa.L2 di.L2,pa.L3 di.L3,di.T1 cc.L1,di.T2 cc.L2,di.T3 cc.L3","pa.L1 cc.L1,pa.L2 cc.L2,pa.L3 cc.L3",{"-":"di",pa:{amps:80}},/breaker has 80 A\. .* the code allows 35 A/],
["dol","X1 and X2 joined","","tr.X1 tr.X2",{},/X1 and X2 are joined by wire alone/,"!it gives nothing"],
["dol","a leg on X1","","pa.L1 tr.X1",{},/one of the three legs is joined to its 120 V side/,"!in place of 120 V"],
["dol","X2 not grounded","","",{tr:{g:false}},/X2 isn't grounded/],
["dol","no primary fuses","cc.L1 fu.1,cc.L2 fu.3,fu.2 tr.H1,fu.4 tr.H4","cc.L1 tr.H1,cc.L2 tr.H4",{"-":"fu"},/no fuses of its own on the line side/],
["dol","no control fuse","tr.X1 fc.1,fc.2 st.1","tr.X1 st.1",{"-":"fc"},/no fuse between X1 and the control circuit/],
["dol","no link","tr.H3 tr.H2","",{},/it gives nothing\. On 480 V.*joins H2 and H3/,"!no voltage in any test"],
["dol","the transformer has only one leg","cc.L2 fu.3","",{},/it gives nothing, because only one of the legs gets to it/,"!joins H2 and H3"],
["dol","the transformer has no legs","cc.L1 fu.1,cc.L2 fu.3","",{},/none of the legs gets to it/,"!no voltage in any test"],
["dol","links for 240 V on 480 V","tr.H3 tr.H2","tr.H1 tr.H3,tr.H2 tr.H4",{},/On 480 V.*joins H2 and H3/],
["dol","links for 480 V on 240 V","","",{pa:{v:240},ol:{dial:24.6},di:{amps:50},pa2:0},/it gives 6\d V in place of 120 V\. On 240 V/],
["dol","STOP on the X2 side","fc.2 st.1,st.2 st.3,ol.96 tr.X2","fc.2 st.3,ol.96 st.1,st.2 tr.X2",{},/sits on the X2 side/],
["dol","a wire around STOP","","st.1 st.2",{},/a wire goes around STOP, so it can't stop anything/,"!doesn't stop"],
["dol","a loose wire","","",{f:B=>{B.wires.find(w=>w.a.t==="14"||w.b.t==="14").off="a"}},/hangs loose/,/runs only as long as you press START/,"!loses its power"],
["dol","a part broken on purpose","","",{cc:{coil:"open"}},/You broke/,"!no voltage"],
["dol","no holding contact","st.3 cc.13,cc.14 cc.A1","",{},/runs only as long as you press START/,"!loses its power"],
["dol","the holding contact goes around STOP","st.3 cc.13","fc.2 cc.13",{},/STOP doesn't stop <b>Pump motor/],
["dol","no STOP","fc.2 st.1,st.2 st.3","fc.2 st.3",{},/There is a START button but no STOP/],
["dol","holding contact 21-22","st.3 cc.13,cc.14 cc.A1","st.3 cc.21,cc.22 cc.A1",{},/chatters|runs although nothing calls/],
["dol","a lead missing at the motor","ol.T2 mo.T2","",{},/hums and doesn't turn\. A leg is missing/],
["dol","turns backward","ol.T1 mo.T1,ol.T2 mo.T2","ol.T1 mo.T2,ol.T2 mo.T1",{},/turns against its arrow\. Swap any two of its leads\.$/],
["dol","a 230 V motor on 480 V","","",{mo:{v:230}},/it is made for 230 V and gets 480 V\. It takes far too many/],
["dol","a 460 V motor on 240 V","tr.H3 tr.H2","tr.H1 tr.H3,tr.H2 tr.H4",{pa:{v:240}},/it is made for 460 V and gets 240 V\. It has little torque/],
["dol","dial too high","","",{ol:{dial:20}},/its dial says 20 A\. The nameplate of Pump motor says 12\.3 A\. Set like this it can't protect/],
["dol","dial too low","","",{ol:{dial:8}},/its dial says 8 A\. .* it trips although nothing is wrong/],
["dol","the overload contact isn't in the circuit","cc.A2 ol.95,ol.96 tr.X2","cc.A2 tr.X2",{},/95-96 isn't in any circuit/],
["dol","97-98 in place of 95-96","cc.A2 ol.95,ol.96 tr.X2","cc.A2 tr.X2,fc.2 ol.97,ol.98 la.1",{},/97-98 only closes when it trips/],
["dol","a wire around 95-96","","ol.95 ol.96",{},/a wire goes around 95 and 96\. When it trips, the motor runs on/,"!isn't in any circuit"],
["dol","a 24 V coil on 120 V","","",{cc:{v:24}},/it gets 1\d\d V, but it is made for 24 V/],
["dol","a 480 V coil on 120 V","","",{cc:{v:480}},/it gets 1\d\d V at most, but it is made for 480 V\. That is what the control transformer gives/],
["dol","a 120 V coil between two legs","st.4 cc.A1,cc.14 cc.A1,cc.A2 ol.95","pa.L1 cc.A1,cc.A2 pa.L2",{},/it gets 4\d\d V, but it is made for 120 V/],
["dol","the coil has no way back","cc.A2 ol.95","",{},/only its A1 has a wire/],
["dol","the coil hangs behind the light","la.2 tr.X2,cc.A2 ol.95","la.2 cc.A2",{f:B=>{}},/Current needs a way in|no voltage in any test|in series/],
["dol","a lead of the motor through the contact of a light switch","ol.T3 mo.T3","ol.T3 sw.1,sw.2 mo.T3",{"+":"sw bas 300 700 Light switch"},/1\d\.\d A go through it\. That is too much for its contact/],
["dol","nothing on the control side","fc.2 st.1","",{},/no power in any test|no voltage in any test/],
["rev","no contacts 21-22, bars only","st.F4 cr.21,cr.22 cf.A1,st.R4 cf.21,cf.22 cr.A1","st.F4 cf.A1,st.R4 cr.A1",{},/only the mechanical interlock keeps them apart/],
["rev","neither contacts nor bars","st.F4 cr.21,cr.22 cf.A1,st.R4 cf.21,cf.22 cr.A1","st.F4 cf.A1,st.R4 cr.A1",{cf:{mi:false},cr:{mi:false}},/nothing keeps them apart/],
["rev","contacts, but no bars","","",{cf:{mi:false},cr:{mi:false}},"nothing bad"],
["rev","each coil through its own 21-22","st.F4 cr.21,cr.22 cf.A1,st.R4 cf.21,cf.22 cr.A1","st.F4 cf.21,cf.22 cf.A1,st.R4 cr.21,cr.22 cr.A1",{},/chatters/],
["rev","R doesn't swap anything","cr.T1 ol.L3,cr.T3 ol.L1","cr.T1 ol.L1,cr.T3 ol.L3",{},/FORWARD and REVERSE turn it the same way/],
["rev","F and R the wrong way round","ol.T1 mo.T1,ol.T3 mo.T3","ol.T1 mo.T3,ol.T3 mo.T1",{},/FORWARD turns it against its arrow and REVERSE with it/],
["rev","R joins two legs by itself","cf.L1 cr.L1,cr.T1 ol.L3","cf.L3 cr.L1,cr.T1 ol.L3,cr.T3 cr.T2",{},/when it pulls in, L\d and L\d meet through its poles/],
["wyd","D and S: no contacts between them","td.16 c2.21,c2.22 c3.A1,td.18 c3.21,c3.22 c2.A1","td.16 c3.A1,td.18 c2.A1",{c2:{mi:false},c3:{mi:false}},/<b>Contactor D<\/b> and <b>Contactor S<\/b>: nothing keeps them apart/],
["wyd","D has no coil circuit","td.18 c3.21,c3.22 c2.A1","",{},/starts in wye and then loses its power/,/only its A2 has a wire/,"!no power in any test"],
["wyd","it never leaves wye","c1.A1 td.A1,td.A1 td.15","c1.A1 td.15",{},/ends up in wye\. Each of its windings gets 27\d V/,/only its A2 has a wire/,"!its dial"],
["wyd","D on the wrong legs","c2.T1 mo.T6,c2.T2 mo.T4,c2.T3 mo.T5","c2.T1 mo.T4,c2.T2 mo.T5,c2.T3 mo.T6",{},/both ends of each winding sit on the same leg/,"!no power in any test"],
["wyd","the dial set to the full amps","","",{ol:{dial:48}},/in delta only 58 % of that goes through the relay: 27\.\d A/],
["wyd","the timer's contacts swapped","td.16 c2.21,td.18 c3.21","td.18 c2.21,td.16 c3.21",{},/ends up in wye/,"!its dial"],
["pws","one half on the wrong legs","o2.T1 co.T7,o2.T2 co.T8","o2.T1 co.T8,o2.T2 co.T7",{},/hums|pull against|winding/],
["pws","one half never comes in","td.18 c2.A1","",{},/runs on half of its winding/,/only its A2 has a wire/],
["dol","primary fuses far too big","","",{fu:{amps:5}},/they have 5 A\. 100 VA at 480 V are only 0\.21 A, and the code allows up to five times that: 1 A/],
["rtu","phase monitor set for 480 V","","",{pm:{nv:480}},/Phase monitor<\/b>: it is set for 480 V and gets 208 V/],
["rtu","phase monitor with two legs swapped","di.T1 pm.L1,di.T2 pm.L2","di.T1 pm.L2,di.T2 pm.L1",{},/its three legs come in the wrong order/],
["dol","a light from the high leg to N","la.2 tr.X2,st.4 la.1","di.T2 la.1,la.2 pa.N",{pa:{v:240}},/it gets 208 V, but it is made for 120 V\. That is the high leg/],
[8,"halves against each other","mo.T4 mo.T7","",{},/hums|carries|wrong terminal|winding/],
[8,"connected for 240 V on 480 V","mo.T4 mo.T7,mo.T5 mo.T8,mo.T6 mo.T9","mo.T1 mo.T7,mo.T2 mo.T8,mo.T3 mo.T9,mo.T4 mo.T5,mo.T5 mo.T6",{},/connected for the low voltage, 230 V, and gets 480 V/],
[9,"connected for 480 V on 240 V","mo.T1 mo.T7,mo.T2 mo.T8,mo.T3 mo.T9,mo.T4 mo.T5,mo.T5 mo.T6","mo.T4 mo.T7,mo.T5 mo.T8,mo.T6 mo.T9",{},/connected for the high voltage, 460 V, and gets 240 V/],
["pws","high pressure switch only in front of the timer","lc.2 hp.1,hp.2 c1.A1,c1.A1 td.A1","lc.2 c1.A1,c1.A1 hp.1,hp.2 td.A1",{},/High pressure switch<\/b>: when it opens, <b>Compressor<\/b> runs on\. It belongs in front of every coil/],
["hoa","freezestat only in Auto","sm.2 fz.1,fz.2 ho.1,ho.1 ho.3,ho.4 ba.1","sm.2 ho.1,ho.1 ho.3,ho.4 fz.1,fz.2 ba.1",{},/Freezestat<\/b>: in Hand, <b>Fan motor<\/b> runs on when it opens/],
["hoa","smoke detector in the light's circuit","fc.2 sm.1,sm.2 fz.1,cc.14 la.1","fc.2 fz.1,cc.14 sm.1,sm.2 la.1",{},/Smoke detector<\/b>: when it opens, nothing stops/],
["hoa","a wire around the freezestat","","fz.1 fz.2",{},/Freezestat<\/b>: a wire goes around it, so it can't stop anything/,"!nothing stops"],
["hoa","a wire around the hand switch","","ho.1 ho.2",{},/runs although nothing calls/],
["rtu","the scroll turns backward","cc.T1 co.T1,cc.T2 co.T2","cc.T1 co.T2,cc.T2 co.T1",{},/turns the wrong way round\. A scroll/],
["rtu","high pressure switch in the fan's circuit","ts.Y hp.1,hp.2 lp.1,ts.G ol.95","ts.Y lp.1,ts.G hp.1,hp.2 ol.95",{},/High pressure switch<\/b>: when it opens, <b>Compressor<\/b> runs on/],
["rtu","24 V coil without C","cc.A2 cb.A2","",{},/only its A1 has a wire/,/Compressor<\/b>: it got no power in any test\. <b>Contactor C<\/b> never pulled in/],
["rtu","no high pressure switch","ts.Y hp.1,hp.2 lp.1","ts.Y lp.1",{"-":"hp"},/there is no high pressure switch/],
["dol","a missing leg on the line side of the contactor","di.T2 cc.L2","",{},/only one of the legs gets to it/,/Contactor M<\/b> never pulled in/],
["dol","the motor hangs on nothing","ol.T1 mo.T1,ol.T2 mo.T2,ol.T3 mo.T3","mo.T1 mo.T2",{},/None of its wires leads back to the panel/],
["heat","airflow switch left out","","",{f:B=>{const p=B.key("af")||B.parts.find(q=>q.type==="afs");const [a,b]=B.wires.filter(w=>w.a.p===p.id||w.b.p===p.id);const o=w=>w.a.p===p.id?w.b:w.a,x=o(a),y=o(b);B.join(B.byId(x.p),x.t,B.byId(y.p),y.t,"rd");B.cut(a);B.cut(b)}},/it has no wires yet/,/doesn't ask whether air moves/],
["heat","limit left out","","",{f:B=>{const p=B.ofType("heat3")[0];B.join(p,"1",p,"2","rd")}},/a wire goes around its contact, so it can't stop anything/],
["jog","JOG holds","","",{f:B=>{const p=B.key("se");B.join(p,"1",p,"2","rd")}},/a wire goes around it/],
];
DO["check of your own board"]=async()=>{let n=0;const say=(l,nm)=>{if(LOG)console.log(`== ${nm}\n`+l.map(q=>`   ${q[0].padEnd(4)} ${strip(q[1])}`).join("\n"))};
 const solved=i=>{const J=JOBS[i-1];if(!J)return null;const B=jobLoad(mkBoard(),J);jobSolve(B,J);Object.entries(J.solSet||{}).forEach(([k,o])=>Object.assign(B.key(k).st,o));return B};
 /* the ready starters and the solved jobs: nothing on them is wrong */
 for(const k in SYS){if(item&&!k.includes(item))continue;const B=ready(k),l=await M.boardCheck(B);n++;say(l,k);l.forEach(q=>clean(q[1],k));const bad=l.filter(q=>q[0]==="bad");ok(!bad.length,`${k}: ${bad.map(q=>strip(q[1])).join(" | ")}`)}
 for(let i=0;i<JOBS.length;i++){const J=JOBS[i],m="job "+(i+1)+" "+J.n;if(item&&!m.includes(item))continue;const B=solved(i+1),l=await M.boardCheck(B);n++;say(l,m);l.forEach(q=>clean(q[1],m));const bad=l.filter(q=>q[0]==="bad");ok(!bad.length,`${m}: ${bad.map(q=>strip(q[1])).join(" | ")}`)}
 /* the mistakes */
 const norm=s=>s.trim().split(/\s+/).slice(0,2).sort().join(" "),cutting=(B,s)=>{const [a,b]=norm(s).split(" ").map(q=>{const [k,t]=q.split(".");return B.key(k).id+":"+t}),w=B.wires.find(w=>{const x=w.a.p+":"+w.a.t,y=w.b.p+":"+w.b.t;return x===a&&y===b||x===b&&y===a});if(ok(w,"no wire "+s))B.cut(w)};
 for(const [k,name,out,inn,o,...want] of OWN){const m=k+": "+name;if(item&&!m.includes(item))continue;n++;const B=solved(k)||ready(k);out.split(",").filter(Boolean).forEach(s=>cutting(B,s));
  Object.entries(o).forEach(([q,v])=>{if(q==="-")v.split(" ").forEach(x=>B.drop(B.key(x)));else if(q==="+")v.split(",").forEach(x=>{const [key,t,a,b,...l]=x.split(" ");B.add(t,+a,+b,l.join(" "),{}).k=key});else if(v&&typeof v==="object")Object.assign(B.key(q).st,v)});inn.split(",").filter(Boolean).forEach(s=>{const [a,b]=s.trim().split(/\s+/),[p,t]=a.split("."),[q,u]=b.split(".");B.join(B.key(p),t,B.key(q),u,"bk")});if(o.f)o.f(B);B.changed();
  const l=await M.boardCheck(B);say(l,m);l.forEach(q=>clean(q[1],m));const all=l.filter(q=>q[0]!=="ok").map(q=>q[1]);
  want.forEach(w=>{if(w==="nothing bad")ok(!l.some(q=>q[0]==="bad"),`${m}: ${all.map(strip).join(" | ")}`);else if(typeof w==="string")ok(!all.some(t=>t.includes(w.slice(1))),`${m}: says "${w.slice(1)}"`);else ok(all.some(t=>w.test(t)),`${m}: nobody says ${w}. ${all.map(strip).join(" | ")||"It says nothing at all"}`)})}
 return n+" boards"};

/* every ready starter and every solved job, saved as a file and as a link, comes back as it was: parts, settings, wires */
DO["saved boards"]=()=>{let n=0;const key=(B,w)=>{/* nothing on a board of your own lies left of its edge */const f=q=>B.byId(q.p).type+"@"+Math.max(0,B.byId(q.p).x)+","+B.byId(q.p).y+"."+q.t;return [f(w.a),f(w.b)].sort().join(" to ")+" "+w.c};
 const one=(m,B)=>{n++;[["file",()=>M.boardRead(JSON.parse(B.dump()))],["link",()=>M.boardRead(JSON.parse(M.boardSlim(B)))]].forEach(([how,f])=>{let C;try{C=f()}catch(e){return ok(false,`${m}, ${how}: ${e.message}`)}if(!ok(C,`${m}, ${how}: can't be read`))return;
   const have=new Set(C.wires.map(w=>key(C,w))),lost=B.wires.map(w=>key(B,w)).filter(k=>!have.has(k));ok(!lost.length&&B.wires.length===C.wires.length,`${m}, ${how}: ${B.wires.length} wires, ${C.wires.length} come back. Lost: ${lost.join(" | ")}`);
   ok(B.parts.length===C.parts.length,`${m}, ${how}: ${B.parts.length} parts, ${C.parts.length} come back`);B.parts.forEach((p,i)=>{const q=C.parts[i];if(q)ok(q.type===p.type&&JSON.stringify(M.keepSt(p))===JSON.stringify(M.keepSt(q)),`${m}, ${how}: ${p.label} ${JSON.stringify(M.keepSt(p))} comes back as ${q.type} ${JSON.stringify(M.keepSt(q))}`)})})};
 Object.keys(SYS).forEach(k=>{if(!item||k.includes(item))one(k,ready(k))});JOBS.forEach((J,i)=>{const m="job "+(i+1)+" "+J.n;if(item&&!m.includes(item))return;const B=jobLoad(mkBoard(),J);jobSolve(B,J);Object.entries(J.solSet||{}).forEach(([k,o])=>Object.assign(B.key(k).st,o));one(m,B)});return n+" boards"};

(async()=>{for(const s of SECT){if(!s.includes(want))continue;const t=Date.now(),k=F.length;let r;try{r=await DO[s]()}catch(e){F.push(s+": "+e.stack.split("\n").slice(0,4).join(" | "))}
 console.log(s.padEnd(30),((Date.now()-t)/1000).toFixed(1).padStart(6)+" s ",r||"",F.length>k?"\n  "+F.slice(k,k+40).join("\n  ")+(F.length-k>40?`\n  and ${F.length-k-40} more`:""):"")}
 console.log(F.length?"":"\nall good");process.exit(F.length?1:0)})();
