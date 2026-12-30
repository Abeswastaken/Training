/* The content of a bench page (3-phase, motors) without a browser. What both pages need is here: the part cards, every fault on every ready system,
   the build jobs as given, solved, with one wire missing and with the usual mistakes, the meter exercises, every service call and every wire that a
   call can break, boards of your own, saved boards. testtb.js and testmt.js bring the lists of their page and their own sections.
   Run: node src/tests/testtb.js [part of a section's name] [part of an item's name]   LOG=1 prints the readings   (exits 1 on any failure)
   FINE=1 takes sixty steps a second, as the page does: what the learner tries has to come out the same way (slow, name a section)
   Without a name the sections run side by side. tests/testwp.js does the same things on the page, with real presses */
const fs=require("fs"),path=require("path"),vm=require("vm"),S=path.join(__dirname,"..")+"/",LOG=!!process.env.LOG,want=process.argv[2]||"",item=process.argv[3]||"";
/* without a name: every section in its own process, four at a time. true: this is the parent, it has nothing else to do */
exports.sideBySide=(file,SECT)=>{if(want)return false;const {spawn}=require("child_process"),todo=[...SECT];let bad=0,run=0;const next=()=>{const s=todo.shift();if(!s){if(!run){console.log(bad?"FAILED":"all good");process.exit(bad?1:0)}return}
  run++;let out="";const c=spawn(process.execPath,[file,s]);c.stdout.on("data",d=>out+=d);c.stderr.on("data",d=>out+=d);c.on("close",k=>{if(k)bad++;process.stdout.write(out.replace(/\nall good\n$/,"\n"));run--;next()})};for(let i=0;i<4;i++)next();return true};

/* PG  files: of the model, in order, without .js. names: what else the sections of the page need from them. cards: the file with its cards, types: the part types they are for,
       sourced: those whose card needs a source. experts: solves the meter exercises, calls: solves the service calls, start: brings a call to the state where its broken wire
       shows, moving: the part types that turn
   gives back what a page needs for its own sections. X.MIS (mistakes on the build jobs) and X.OWN (on a board of your own) have to be filled in before X.run */
exports.load=PG=>{
const benchSrc=(()=>{const s=fs.readFileSync(S+"wire_bench.js","utf8"),l=n=>{const q=s.split("\n").find(x=>x.startsWith("const "+n+"="));if(!q)throw new Error("no line in wire_bench.js begins with const "+n);return q};return ["esc","PNAME","tName","pName","isF"].map(l).join("\n")+"\n"+/const WCOL=.*?\};/s.exec(fs.readFileSync(S+"wire_art.js","utf8"))[0]})();
const nfmtSrc=/const nfmt=.*?(?=,cap1st)/.exec(fs.readFileSync(S+"wire_bench.js","utf8"))[0];
const small=s=>{if(!process.env.FINE)return s;const a="let h=Math.min(left,";if(s.split(a).length!==2)throw new Error("FINE: the step of the board has changed");return s.replace(a,a+"B.idle===1?1/60:9,")};
vm.runInThisContext(small(PG.files.map(f=>fs.readFileSync(S+f+".js","utf8")).join("\n"))+"\n;"+nfmtSrc+";const cap1st=s=>s?s[0].toUpperCase()+s.slice(1):'';\n"+benchSrc+`
;globalThis.M={T,CARD,WSRC,SYS,JOBS,MTASKS,CALLS,GROUPS,CAUSES,SL,mkBoard,loadSys,restB,mk,MOT3,HP3,ampsHp,ohmTxt,termsOf,tkey,jK,mWire,wLine,doTo,readOn,showR,textOf,callBoard,callMend,twinRun,seeAll,gaugeAt,vary,jobLoad,jobSolve,amps2,cx,shut3,boardRead,boardSlim,keepSt,${PG.names}};`,{filename:"model.js"});
const M=globalThis.M,TYPES=PG.types,X={M,item,MIS:[],OWN:[]};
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
/* the ready systems: their texts, circuits and sliders, twenty minutes left alone, and whether each thing to try does what its text says.
   E: for each system a list in the order of its tries, each entry [(board,name)=>its checks] */
X.trials=E=>{let n=0;
 for(const k in SYS){if(item&&!k.includes(item))continue;const Y=SYS[k],B0=ready(k);clean(Y.one,k);clean(Y.tell(B0),k);Y.reads(B0).forEach(r=>clean(r.join(" "),k));Y.path.forEach(p=>{clean(p[0]+" "+p[1],k);p[2].split(",").forEach(q=>{const [a,b]=q.trim().split(" ");let w=null;try{w=mWire(B0,a,b)}catch(e){}ok(w,`${k} > ${p[0]}: no wire ${q}`)})});
  (Y.sl||[]).forEach(s=>ok(SL[s]&&isFinite(SL[s][5](B0)),`${k}: slider ${s}`));
  /* left alone for twenty minutes nothing may go wrong */
  {const B=ready(k);for(let t=0;t<1200;t+=.5)B.tick(.5);const m=B.msgs.filter(q=>q[1]);ok(!m.length,`${k}, left alone: ${m.map(q=>strip(q[0])).join(" / ")}`);n++}
  if(!ok(E[k]&&E[k].length===Y.tries.length,`${k}: ${Y.tries.length} experiments, the test knows ${E[k]&&E[k].length}`))continue;
  Y.tries.forEach(([name,watch,f,sp],i)=>{const B=ready(k),m=`${k} > ${name}`;clean(watch,m);ok(sp>0,m+": no speed");f(B);B.changed();B.msgs=B.msgs.slice(-1);E[k][i][0](B,m);clean(Y.tell(B),m);Y.reads(B).forEach(r=>clean(r.join(" "),m));B.msgs.forEach(q=>clean(q[0],m))})}
 return n+" checks"};
DO["part cards"]=()=>{const used=new Set();let n=0;const own=new Set((fs.readFileSync(S+PG.cards,"utf8").split("\n});")[0].match(/^ (\w+):\[/gm)||[]).map(s=>s.slice(1,-2)));
 variants().forEach(([t,st])=>{const C=CARD[t];if(!ok(C&&C.s,t+": no card"))return;n++;const [B,p]=alone(t,st);
  ["s","w","y","f"].forEach(k=>{const x=txt(p,k);clean(x,`${t}.${k}`);if(x)ok(/[.!?)]$/.test(x),`${t}.${k}: no full stop`)});
  const src=(typeof C.src==="function"?C.src(p):C.src||[]);if(own.size&&PG.sourced.test(t))ok(src.length,t+": no source");src.forEach(k=>{used.add(k);ok(WSRC[k],`${t}: no source ${k}`)});
  const fl=typeof C.faults==="function"?C.faults(p):C.faults||[];fl.forEach(f=>{ok(f.length>=2&&Object.keys(f[1]).length,`${t}: fault ${f[0]}`);(f[2]||"").split(" ").filter(Boolean).forEach(q=>ok(termsOf(p).some(r=>r[0]===q)||/^L\d$/.test(q),`${t}: fault ${f[0]} names no terminal ${q}`))});
  if(LOG)console.log(`== ${t} ${JSON.stringify(st)}\n   ${["s","w","y","f"].map(k=>txt(p,k)).join("\n   ")}`)});
 own.forEach(k=>{ok(used.has(k),"source not used: "+k);ok(/^https:\/\/[^ ]+$/.test(WSRC[k][1]),"bad address: "+k)});return n+" cards, "+used.size+" sources"};

DO["faults on the ready starters"]=()=>{let n=0;for(const k in SYS){if(item&&!k.includes(item))continue;const Y=SYS[k];ready(k).parts.forEach(p0=>{const C=CARD[p0.type],l=typeof C.faults==="function"?C.faults(p0):C.faults||[];l.forEach(f=>{n++;const B=ready(k),p=B.key(p0.k),m=`${k}, ${p0.label||p0.type}: ${f[0]}`;Object.assign(p.st,f[1]);B.changed();
   for(const t of [20,300]){B.run(t);clean(Y.tell(B),m);Y.reads(B).forEach(r=>clean(r.join(" "),m));B.parts.forEach(q=>{if(T[q.type].vis)clean(T[q.type].vis(q)||".",m+", "+q.label)})}B.msgs.forEach(q=>clean(q[0],m));ok(!B.els.some(e=>[...(e.V||[]),...(e.I||[])].some(v=>typeof v==="number"&&!isFinite(v))),m+": the numbers ran away")})})}return n+" faults"};
DO["build jobs"]=()=>{let n=0;const res=(B,J)=>J.tests.map(t=>{let r;try{r=t.run(B)}catch(e){r=[false,"CRASH "+e.message]}clean(r[1],J.n+", "+t.t);return r}),set=(B,J)=>Object.entries(J.solSet||{}).forEach(([k,o])=>Object.assign(B.key(k).st,o)),load=J=>jobLoad(mkBoard(),J);
 JOBS.forEach((J,i)=>{const m=`job ${i+1} ${J.n}`;if(item&&!m.toLowerCase().includes(item))return;n+=2;clean(J.ask+" "+J.done,m);J.hints.forEach(h=>clean(h,m));ok(J.hints.length>=2,m+": fewer than two hints");ok(res(load(J),J).some(r=>!r[0]),m+": passes without a wire");
  const B=load(J);jobSolve(B,J);set(B,J);res(B,J).forEach((r,k)=>ok(r[0],`${m}: solved, but "${J.tests[k].t}" fails: ${strip(r[1])}`));
  if(J.solSet){const less=(o,t)=>{n++;const C=load(J);jobSolve(C,J);Object.entries(o).forEach(([k,q])=>Object.assign(C.key(k).st,q));const r=res(C,J);log(m,t,"→",(r.find(q=>!q[0])||["",""])[1]);ok(r.some(q=>!q[0]),`${m}: passes ${t}`)};less({},"without its settings");
   Object.entries(J.solSet).forEach(([k,o])=>Object.keys(o).forEach(s=>{const q={...o};delete q[s];less({...J.solSet,[k]:q},`without ${k}.${s}`)}))}
  J.sol.forEach((w,k)=>{n++;const C=load(J);set(C,J);J.sol.forEach((q,j)=>{if(j!==k)jobSolve(C,{...J,sol:[q]})});const r=res(C,J);log(m,"without",w,"→",(r.find(q=>!q[0])||["",""])[1]);ok(r.some(q=>!q[0]),`${m}: nobody misses the wire ${w}`)})});return n+" boards"};

/* X.MIS: [job, what is wrong, wires of the solution (or given ones) that are missing, wires that are there instead, settings]. Every one has to fail. Those that begin with ok are just another way to do it */
DO["mistakes on the build jobs"]=()=>{let n=0;const norm=s=>{const [a,b]=s.trim().split(/\s+/);return [a,b].sort().join(" ")};
 X.MIS.forEach(([j,name,out,inn,st])=>{const J=JOBS[j-1],m=`job ${j} ${J.n}: ${name}`;if(item&&!m.toLowerCase().includes(item))return;n++;const go=out.split(",").filter(Boolean).map(norm),B=jobLoad(mkBoard(),J),left=J.sol.filter(s=>{const i=go.indexOf(norm(s));if(i>=0){go.splice(i,1);return false}return true});go.forEach(s=>{const [a,b]=s.split(" ");let w;try{w=mWire(B,a,b)}catch(e){}if(ok(w,m+": neither in the solution nor given: "+s))B.cut(w)});Object.entries(st||{}).forEach(([k,o])=>Object.assign(B.key(k).st,o));
  left.concat(inn.split(",").filter(Boolean)).forEach(s=>{const [a,b,c]=s.trim().split(/\s+/),[k,t]=a.split("."),[q,u]=b.split(".");B.join(B.key(k),t,B.key(q),u,c||"gy")});
  const r=J.tests.map(t=>{let r;try{r=t.run(B)}catch(e){r=[false,"CRASH "+e.message]}clean(r[1],m);ok(!/CRASH/.test(r[1]),m+": "+r[1]);return r}),f=r.find(q=>!q[0]);log(m,"→",f?strip(f[1]):"passes");if(/^ok: /.test(name))ok(!f,`${m}: fails: ${f&&strip(f[1])}`);else ok(f,m+": passes")});return n+" boards"};

/* an expert who looks at nothing but the readings gets every exercise right, and no answer counts without a reading */
DO["meter exercises"]=async()=>{const E=require(PG.experts);let n=0;ok(E.length===MTASKS.length,`${MTASKS.length} exercises, ${E.length} experts`);
 const mk=t=>{const B=t.B,R=[],on=()=>B.parts.some(p=>/^panel/.test(p.type)&&p.st.on),at=k=>{const n=B.nets();return n.members[n.net.get(k)]||[]},K=s=>s[0]==="~"?s:jK(B,s),W=(a,b)=>{const w=mWire(B,a,b);if(!w)throw new Error("no wire "+a+" "+b);return w};
  const rd=(fn,o)=>{let r=readOn(B,fn,o);if(r.x!==undefined&&t.deadMeter)r={...r,x:0};if(r.x!==undefined&&t.clampErr&&fn==="a")r={...r,x:Math.max(0,r.x+t.clampErr)};R.push({fn,o,x:r.x,y:r.y,bad:r.bad,l:r.l,A:at(o.a),B:at(o.b),w:o.w,on:on(),t:B.simT,mv:t.moved});m.hz=r.y;return r.x===undefined?NaN:r.x},
   two=fn=>(a,b)=>rd(fn,{a:K(a),b:K(b)}),red=fn=>(a,b)=>rd(fn,{a:K(b),b:K(a)}),clamp=fn=>(a,b)=>rd(fn,{w:W(a,b).id}),
  m={B,R,t,ask:strip(t.ask),at:l=>"mo."+termsOf(B.key("mo")).find(q=>q[3]===l)[0],act:i=>{t.acts[i][1](B,{t,B});B.changed()},roll:()=>m.act(0),v:two("v"),f:two("f"),o:two("o"),d:red("d"),di:red("t"),a:clamp("a"),ma:clamp("m"),
   g:(a,b,V,min)=>{doTo(B,{k:"meg",a:K(a),b:K(b),V});return rd("g",{a:K(a),b:K(b),V,min})},fla:()=>M.ampsHp(B.key("mo").st.hp,460),pull:(a,b,e)=>{const w=W(a,b);doTo(B,{k:"off",w:w.id,e:jK(B,e)===tkey(w.a.p,w.a.t)?"a":"b"})},power:v=>{doTo(B,{k:"power",v});B.run(1)}};return m};
 for(const [i,D] of MTASKS.entries()){if(item&&!`${i+1} ${D.n}`.toLowerCase().includes(item))continue;const c={};for(let r=0;r<24;r++){n++;const t=D.make(),m=`exercise ${i+1} ${D.n}`,guess=t.kind==="num"?1:t.kind==="sels"?Object.fromEntries(t.rows.map(([k],i)=>[k,t.pick[i]])):t.opts[0][0];ok(t.need([],{ans:{v:guess}}),m+": an answer without a reading counts");
   const X=mk(t);let a=await E[i](X),g=t.need(X.R,{ans:{v:a}})||t.right(a);if(a==="meter"){ok(typeof g==="string",m+": the dead meter goes unnoticed");X.R.length=0;a=await E[i](X);g=t.need(X.R,{ans:{v:a}})||t.right(a)}
   c[t.kind==="opts"?a:t.kind]=1;ok(g===true,`${m}: the expert says ${JSON.stringify(a)}, the page: ${strip(g)}`);clean(t.why+" "+t.ask+" "+(t.tell?t.tell():""),m);if(t.kind==="opts")t.opts.forEach(([k])=>ok(k===a||k==="meter"||t.right(k)!==true,`${m}: ${k} counts too`))}log(i+1,D.n,Object.keys(c).join(" "))}return n+" rounds"};

/* the file with the calls: for every cause the steps that its explanation names, what the meter shows, and after them no other cause may be left.
   ops: off on wait N, keep, pull WIRE WIRE END (the last wire goes back first, unless "keep" stands before it), back, hold PART BUTTON, let PART, press PART BUTTON,
   do PART n, flip PART n, until PART state, see PART state; readings: v o a c with what they show. ~ is the loose end of the last wire, ~1 ~2 count them.
   A page with drives also: f volts with the filter (and Hz), d RED BLACK volts DC, t RED BLACK diode test, m WIRE WIRE milliamps, g A B volts minutes MEGOHMS,
   * any value, key PART key key … on a keypad, pad PART text … what its screen shows then */
DO["service calls"]=()=>{const CL=fs.readFileSync(PG.calls,"utf8").trim().split("\n");let n=0;const known=new Set(CL.map(l=>l.split(" |")[0]));CALLS.forEach(c=>ok(known.has(c.g+" "+c.a)||CAUSES[c.s][c.a].l,`${c.g} ${c.a}: no steps`));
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
   else if(op==="key"||op==="pad"){const p=B.key(q[1]);if(op==="key")q.slice(2).forEach(k=>act({k:"key",p:p.id,key:k}));const pg=M.kpAt(p),z=pg&&M.kpRead(p,B,pg),s=z?z.l.map(l=>l.slice(0,2).join(" ").trim()).join(", "):"";log(h,x,"→",pg,s);if(op==="pad")q.slice(2).forEach(y=>ok(s.includes(y.replace(/_/g," ")),`${h}: "${x}": the keypad shows "${s}"`));
    if(z&&M.kpCalm(p)){const e={fn:"k",o:{p:p.id,pg},x:0,l:z.l,s,n:"Keypad "+pg,t:B.simT};C.reads.push(e);C.acts.push({t:B.simT,r:e});go(B.simT+1)}}
   else{const mg=op==="g",o=/^[am]$/.test(op)?{w:mWire(B,q[1],q[2]).id,wrap:1}:/^[dt]$/.test(op)?{a:pt(q[2]),b:pt(q[1])}:{a:pt(q[1]),b:pt(q[2])};if(mg){Object.assign(o,{V:+q[3],min:+q[4]});act({k:"meg",a:o.a,b:o.b,V:o.V})}
    const r=readOn(B,op,o),v=r.x,w=q[mg?5:3];log(h,x,"→",showR(r),r.sub||"");ok(w==="*"?v!==undefined:w==="OL"?v===Infinity||v>(mg?9e5:4e6):v!==undefined&&Math.abs(v-w)<=Math.max({v:1.3,a:.15,c:.4,o:.12,f:1.3,d:.3,t:.02,m:.2,g:.02}[op],{v:.03,a:.06,c:.03,o:.07,f:.03,d:.03,t:.05,m:.03,g:.08}[op]*Math.abs(w))&&(op!=="f"||!q[4]||Math.abs(r.y-q[4])<1),`${h}: "${x}" reads ${showR(r)} ${r.sub||""}`);
    const e={fn:op,o,x:v,bad:r.bad,s:r.bad||r.n+" "+r.u,n:op,t:B.simT};C.reads.push(e);C.acts.push({t:B.simT,r:e});go(B.simT+1)}}catch(e){ok(false,`${h}: "${x}" ${e.message.slice(0,160)}`)}}
  go(B.simT+3);const me=twinRun(C,k,0);ok(!me,`${h}: the right answer is refused: ${strip(me)}`);const left=GROUPS[g].cause.filter(q=>q!==k&&Array.from({length:vary(s,q)},(_,i)=>i).some(i=>!twinRun(C,q,i)));ok(!left.length,`${h}: these still fit: ${left}`)});return n+" causes proven"};

/* every wire that a call can break: do the volts stand there as its text says (AC, or DC when it says so), and does it read OL when it is off? Then every complaint once more in good order */
DO["broken wires"]=()=>{let n=0;const ST=PG.start;
 for(const g in GROUPS){if(item&&!g.startsWith(item))continue;const s=GROUPS[g].s;for(const k of GROUPS[g].cause){const C=CAUSES[s][k];if(!C.l)continue;C.l.forEach((w,i)=>{n++;const B=callBoard({g,s},k,i),go=t=>{while(B.simT<t-1e-6)B.tick(Math.min(.25,t-B.simT))},id=q=>B.key(q).id,act=a=>{doTo(B,a);B.tick(.02);go(B.simT+.5)};go(1);
   (ST[g]||"").split("|").map(x=>x.trim().split(" ")).forEach(q=>{if(q[0]==="hold")act({k:"in",p:id(q[1]),v:q[2]});else if(q[0]==="press"){act({k:"in",p:id(q[1]),v:q[2]});act({k:"in",p:id(q[1]),v:false})}else if(q[0]==="do")act({k:"do",p:id(q[1]),i:+q[2]});else if(q[0]==="wait")go(B.simT+ +q[1])});
   const [a,b]=w.split(" "),t=strip(textOf(C.why,i,B,g)),dc=/V DC stand|a DC voltage/.test(t),v=Math.abs(readOn(B,dc?"d":"v",{a:jK(B,a),b:jK(B,b)}).x),m=/full (\d+) V (?:DC )?stand/.exec(t),says=m?+m[1]:dc?1:/there's a voltage/i.test(t)?100:0;log(g,w,v.toFixed(1),"V |",t);
   ok(says?v>=says*.85&&(!m||v<=says*1.15):v<=5,`${g} ${k} ${w}: ${v.toFixed(1)} V, but: ${t}`);act({k:"power",v:false});const W=mWire(B,a,b);act({k:"off",w:W.id,e:tkey(W.a.p,W.a.t)===jK(B,a)?"a":"b"});const o=readOn(B,"o",{a:"~"+W.id,b:jK(B,b)});ok(o.x===Infinity,`${g} ${k} ${w}: reads ${showR(o)}`)})}
  /* mended: what the customer has now */
  const B=callMend({g,s});B.tick(.02);for(let q=0;q<160;q++)B.tick(.25);const bad=B.msgs.filter(q=>q[1]);ok(!bad.length,`${g}, mended: ${bad.map(q=>strip(q[0])).join(" / ")}`);
  B.parts.filter(p=>PG.moving.test(p.type)).forEach(p=>ok(!p.st.hum&&!p.st.burnt&&!p.st.belt,`${g}, mended: ${p.label} ${T[p.type].vis(p)}`));B.parts.filter(p=>p.type==="ol3").forEach(p=>ok(!p.st.trip,`${g}, mended: ${p.label} has tripped`));if(X.mended)X.mended(B,g)}return n+" wires"};

/* X.OWN: mistakes on a board of your own: [ready system or number of a solved job, what is wrong, wires that are missing, wires that are there instead,
   {settings, "-": parts that are gone, "+": parts that are there as well, f: anything else}, what the check has to say, …]
   A text that begins with ! must not come up. "nothing bad" as the only one: it works, however odd it looks */
DO["check of your own board"]=async()=>{let n=0;const say=(l,nm)=>{if(LOG)console.log(`== ${nm}\n`+l.map(q=>`   ${q[0].padEnd(4)} ${strip(q[1])}`).join("\n"))};
 const solved=i=>{const J=JOBS[i-1];if(!J)return null;const B=jobLoad(mkBoard(),J);jobSolve(B,J);Object.entries(J.solSet||{}).forEach(([k,o])=>Object.assign(B.key(k).st,o));return B};
 /* the ready starters and the solved jobs: nothing on them is wrong */
 for(const k in SYS){if(item&&!k.includes(item))continue;const B=ready(k),l=await M.boardCheck(B);n++;say(l,k);l.forEach(q=>clean(q[1],k));const bad=l.filter(q=>q[0]==="bad");ok(!bad.length,`${k}: ${bad.map(q=>strip(q[1])).join(" | ")}`)}
 for(let i=0;i<JOBS.length;i++){const J=JOBS[i],m="job "+(i+1)+" "+J.n;if(item&&!m.includes(item))continue;const B=solved(i+1),l=await M.boardCheck(B);n++;say(l,m);l.forEach(q=>clean(q[1],m));const bad=l.filter(q=>q[0]==="bad");ok(!bad.length,`${m}: ${bad.map(q=>strip(q[1])).join(" | ")}`)}
 /* the mistakes */
 const norm=s=>s.trim().split(/\s+/).slice(0,2).sort().join(" "),cutting=(B,s)=>{const [a,b]=norm(s).split(" ").map(q=>{const [k,t]=q.split(".");return B.key(k).id+":"+t}),w=B.wires.find(w=>{const x=w.a.p+":"+w.a.t,y=w.b.p+":"+w.b.t;return x===a&&y===b||x===b&&y===a});if(ok(w,"no wire "+s))B.cut(w)};
 for(const [k,name,out,inn,o,...want] of X.OWN){const m=k+": "+name;if(item&&!m.includes(item))continue;n++;const B=solved(k)||ready(k);out.split(",").filter(Boolean).forEach(s=>cutting(B,s));
  Object.entries(o).forEach(([q,v])=>{if(q==="-")v.split(" ").forEach(x=>B.drop(B.key(x)));else if(q==="+")v.split(",").forEach(x=>{const [key,t,a,b,...l]=x.split(" ");B.add(t,+a,+b,l.join(" "),{}).k=key});else if(v&&typeof v==="object")Object.assign(B.key(q).st,v)});inn.split(",").filter(Boolean).forEach(s=>{const [a,b]=s.trim().split(/\s+/),[p,t]=a.split("."),[q,u]=b.split(".");B.join(B.key(p),t,B.key(q),u,"bk")});if(o.f)o.f(B);B.changed();
  const l=await M.boardCheck(B);say(l,m);l.forEach(q=>clean(q[1],m));const all=l.filter(q=>q[0]!=="ok").map(q=>q[1]);
  want.forEach(w=>{if(w==="nothing bad")ok(!l.some(q=>q[0]==="bad"),`${m}: ${all.map(strip).join(" | ")}`);else if(typeof w==="string")ok(!all.some(t=>strip(t).includes(w.slice(1))),`${m}: says "${w.slice(1)}"`);else ok(all.some(t=>w.test(t)||w.test(strip(t))),`${m}: nobody says ${w}. ${all.map(strip).join(" | ")||"It says nothing at all"}`)})}
 return n+" boards"};

/* every ready starter and every solved job, saved as a file and as a link, comes back as it was: parts, settings, wires */
DO["saved boards"]=()=>{let n=0;const key=(B,w)=>{/* nothing on a board of your own lies left of its edge */const f=q=>B.byId(q.p).type+"@"+Math.max(0,B.byId(q.p).x)+","+B.byId(q.p).y+"."+q.t;return [f(w.a),f(w.b)].sort().join(" to ")+" "+w.c};
 const one=(m,B)=>{n++;[["file",()=>M.boardRead(JSON.parse(B.dump()))],["link",()=>M.boardRead(JSON.parse(M.boardSlim(B)))]].forEach(([how,f])=>{let C;try{C=f()}catch(e){return ok(false,`${m}, ${how}: ${e.message}`)}if(!ok(C,`${m}, ${how}: can't be read`))return;
   const have=new Set(C.wires.map(w=>key(C,w))),lost=B.wires.map(w=>key(B,w)).filter(k=>!have.has(k));ok(!lost.length&&B.wires.length===C.wires.length,`${m}, ${how}: ${B.wires.length} wires, ${C.wires.length} come back. Lost: ${lost.join(" | ")}`);
   ok(B.parts.length===C.parts.length,`${m}, ${how}: ${B.parts.length} parts, ${C.parts.length} come back`);B.parts.forEach((p,i)=>{const q=C.parts[i];if(q)ok(q.type===p.type&&JSON.stringify(M.keepSt(p))===JSON.stringify(M.keepSt(q)),`${m}, ${how}: ${p.label} ${JSON.stringify(M.keepSt(p))} comes back as ${q.type} ${JSON.stringify(M.keepSt(q))}`)})})};
 Object.keys(SYS).forEach(k=>{if(!item||k.includes(item))one(k,ready(k))});JOBS.forEach((J,i)=>{const m="job "+(i+1)+" "+J.n;if(item&&!m.includes(item))return;const B=jobLoad(mkBoard(),J);jobSolve(B,J);Object.entries(J.solSet||{}).forEach(([k,o])=>Object.assign(B.key(k).st,o));one(m,B)});return n+" boards"};

X.run=async SECT=>{for(const s of SECT){if(SECT.includes(want)?s!==want:!s.includes(want))continue;const t=Date.now(),k=F.length;let r;try{r=await DO[s]()}catch(e){F.push(s+": "+e.stack.split("\n").slice(0,4).join(" | "))}
 console.log(s.padEnd(30),((Date.now()-t)/1000).toFixed(1).padStart(6)+" s ",r||"",F.length>k?"\n  "+F.slice(k,k+40).join("\n  ")+(F.length-k>40?`\n  and ${F.length-k-40} more`:""):"")}
 console.log(F.length?"":"\nall good");process.exit(F.length?1:0)};
return Object.assign(X,{DO,F,ok,strip,clean,log,A,V,ready,until,alone,txt,variants,jK2})};
