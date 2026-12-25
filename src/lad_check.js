/* ============ LADDER: a look at a drawing ============
 ladOdd(B)    what is wrong with it on paper, before any power is on: [[kind, sentence, part id, way], …]  kind: "bad" it can't work or isn't safe, "warn" look at it. way: true when current finds a way it shouldn't have
 ladCheck(B)  the same, and then copies of it run: with nothing switched on, with everything switched on, with every call, and with each safety open
 ladRead(d)   a saved ladder: this page's, the short kind out of a link, or one from the page before this one. null: there is none in it. B.note says what could not be taken over
 ladSlim(B)   a ladder as short text, for a link */

/* the way through a whole line, from rail to rail */
const rungWay=(B,r)=>waySpan(B,r,-1,0,B.doc.cols,new Set());
const isLoad=p=>T[p.type].kind==="out";
/* the fewest loads on any way through it. 0: it can be a short circuit */
const fewL=w=>w.reduce((n,q)=>n+(q.par?Math.min(...q.par.map(fewL)):isLoad(q)?1:0),0);
const nmB=p=>`<b>${lNm(p)}</b>`,lnO=(B,p)=>`line ${lineOf(B,p.id)}`,andL=l=>l.length<2?l.join(""):l.slice(0,-1).join(", ")+" and "+l[l.length-1];
function ladOdd(B){const d=B.doc,out=[],L=dLines(d),add=(k,s,p,way)=>{if(!out.some(q=>q[1]===s))out.push([k,s,p&&p.id,!!way])},on=B.parts.filter(p=>dFind(B,p.id)),by=t=>on.filter(p=>p.type===t),xf=by("xfmr");
 d.rungs.forEach((g,r)=>{if(dBlank(d,r,-1))return;const w=rungWay(B,r),all=flatWay(w),ld=all.filter(isLoad),[ra,rb]=g.s==="hi"?railNames(d.v):["R","C"],n=L.of(r,-1);
  if(!ld.length){add("bad",`Line ${n} has no load. ${all.some(p=>T[p.type].kind==="in"&&p.type!=="olh")?"When its contacts are closed, it":"It"} joins ${ra} to ${rb}: a short circuit.`,all[0],true);return}
  /* a way around a part: plain line, or contacts. rest: loads that stay in the way whichever branch the current takes */
  const walk=(l,rest)=>l.forEach((q,i)=>{if(!q.par)return;const other=rest+fewL(l.filter((_,j)=>j!==i)),loads=q.par.filter(v=>flatWay(v).some(isLoad));
   q.par.forEach(v=>{const inn=flatWay(v),rnd=q.par.filter(u=>u!==v).flatMap(flatWay);if(!v.length){const lo=rnd.filter(isLoad);if(lo.length&&!other)add("bad",`A plain line runs around ${nmB(lo[0])} in ${lnO(B,lo[0])}. That is a short circuit as soon as there is power.`,lo[0],true);else if(rnd.length)add("bad",`A plain line runs around ${andL(rnd.slice(0,3).map(nmB))} in ${lnO(B,rnd[0])}. The current takes that way, so ${rnd.length>1?"they switch":"it switches"} nothing.`,rnd[0],true)}
    else if(loads.length&&!fewL(v)&&!other&&!loads.includes(v)&&inn.length){const lo=loads.flatMap(flatWay).find(isLoad);add("bad",`${andL(inn.slice(0,3).map(nmB))} ${inn.length>1?"go":"goes"} around ${nmB(lo)} in ${lnO(B,lo)}. When ${inn.length>1?"they close":"it closes"}, that is a short circuit.`,inn[0],true)}
    walk(v,other)})});walk(w,0)});
 on.filter(isLoad).forEach(p=>{const w=wayOf(B,p),q=dFind(B,p.id),g=d.rungs[q.r],all=flatWay([...w.L,...w.R]),v=g.s==="lo"?24:d.v;
  /* two loads one behind the other share the voltage. With a lockout relay that is the idea of it */
  const o=p.type!=="lock"&&all.find(s=>isLoad(s)&&s.type!=="lock"&&fewL([...w.L,...w.R])>0);
  if(o&&!out.some(q=>q[2]===o.id&&/in series/.test(q[1])))add("bad",`${nmB(p)} and ${nmB(o)} lie in series in ${lnO(B,p)}, so they share the voltage. Each load needs a way of its own to both rails.`,p);
  const right=flatWay(w.R).find(s=>!isLoad(s)&&s.type!=="ol"&&s.type!=="olh");if(right&&!(g.s==="hi"&&d.v>150))add("warn",`${nmB(right)} stands to the right of ${nmB(p)} in ${lnO(B,p)}. It works, but the load stays live when that contact is open. What switches a load belongs on its left.`,right);
  if(p.st.v&&p.type!=="xfmr"&&p.st.v!==v&&!(p.st.v>150&&v>150))add("bad",`${nmB(p)} in ${lnO(B,p)} is made for ${p.st.v} V, but its line has ${v} V.${p.st.v<v?" It burns out.":" That is too little for it."}`,p)});
 /* who belongs to whom */
 const coils=on.filter(p=>T[p.type].coil),names=new Map();coils.forEach(p=>{if(names.has(p.label))add("bad",`Two coils are called ${nmB(p)}, in lines ${lineOf(B,names.get(p.label).id)} and ${lineOf(B,p.id)}. A contact can only follow one of them. Give the other one a name of its own.`,p);else names.set(p.label,p)});
 on.filter(p=>/^(no|nc|tno|tnc|es)$/.test(p.type)).forEach(p=>{const c=names.get(p.label);if(!c)add("bad",`No coil is called ${nmB(p)}, so its contact in ${lnO(B,p)} never moves.`,p);else if(/^t/.test(p.type)&&!T[c.type].timed)add("warn",`${nmB(p)} in ${lnO(B,p)} is a timed contact, but its coil isn't that of a timer. It moves at once.`,p);else if(p.type==="es"&&c.type!=="dmp")add("warn",`${nmB(p)} in ${lnO(B,p)} is an end switch, but nothing of that name opens a damper or a valve.`,p)});
 coils.filter(p=>!/^(dmp|ign)$/.test(p.type)&&!on.some(q=>q.label===p.label&&/^(no|nc|tno|tnc|ckr)$/.test(q.type))).forEach(p=>add("warn",`${nmB(p)} in ${lnO(B,p)} pulls in, but it has no contact on the drawing, so nothing follows it.`,p));
 by("ol").filter(p=>!by("olh").some(q=>q.label===p.label)).forEach(p=>add("warn",`The contact ${nmB(p)} in ${lnO(B,p)} has no heater. Draw an overload heater with the same name in the line of the motor.`,p));
 by("olh").filter(p=>!by("ol").some(q=>q.label===p.label)).forEach(p=>add("bad",`The heater ${nmB(p)} in ${lnO(B,p)} has no contact. When it gets too hot, nothing stops the motor. Its contact belongs in the line of the coil.`,p));
 const lo=on.filter(p=>d.rungs[dFind(B,p.id).r].s==="lo");if(lo.length&&!xf.length)add("bad","There are 24 V lines, but no transformer that feeds them.",lo[0]);if(xf.length>1)add("warn",`Only one transformer can feed the 24 V lines. ${nmB(xf[1])} in ${lnO(B,xf[1])} feeds nothing.`,xf[1]);
 if(xf.length&&!lo.length)add("warn",`Nothing hangs on the 24 V side of ${nmB(xf[0])} yet.`,xf[0]);
 if(d.v!==24)on.filter(p=>T[p.type].cat==="Thermostat"&&d.rungs[dFind(B,p.id).r].s==="hi").forEach(p=>add("bad",`${nmB(p)} is on the ${d.v} V side, in ${lnO(B,p)}. A room thermostat with these terminals is made for 24 V.`,p));
 return out}

/* ---------- copies of it run ---------- */
const freshP=p=>{const h=T[p.type].init();[...(T[p.type].set||[]).map(s=>s[0]),"v","mot","amps"].forEach(k=>{if(p.st[k]!==undefined)h[k]=p.st[k]});return h};
/* a copy with new parts. warm: a hot day and a call for cooling, otherwise a cold one and a call for heat. on: everything a hand can switch on is on. hand: the selectors on HAND and JOG */
function checkCopy(B,warm,on,hand){const C=mkBoard();C.load(B.dump());C.parts.forEach(p=>{p.st=freshP(p);const l=T[p.type].list;if(l)p.st.pos=l.length>2?on?hand?"HAND":"AUTO":"OFF":hand?"JOG":"RUN";if(p.type==="tstat")Object.assign(p.st,{mode:on?warm?"cool":"heat":"off",sp:on?warm?70:75:72,fan:"auto"})});
 const kd=B.env&&B.env.kind;C.env=newEnv({...(kd?{kind:kd}:{}),...(warm?{Tout:92,room:82,box:41,coil:34}:{Tout:28,room:62,box:30,coil:20,frost:.6}),min:90,lift:kd==="vent"?50:0});C.world=ladWorld;docWire(C);C.byId("ln").st.on=true;C.changed();
 /* one after the other, the way a hand does it */
 if(on)C.parts.filter(p=>p.type==="sw").forEach((p,i)=>C.after(.2+i*.3,()=>{p.st.in=true;C.changed()}));
 if(on)C.parts.filter(p=>p.type==="pbno"&&dFind(C,p.id)).forEach((p,i)=>{C.after(1.5+i*1.6,()=>{p.st.in=true;C.changed()});C.after(2.3+i*1.6,()=>{p.st.in=false;C.changed()})});return C}
const getsV=(C,p)=>C.v(p,"1","2")>(C.doc.rungs[dFind(C,p.id).r].s==="lo"?24:C.doc.v)*.72;
/* the ways that lie beside a part, between the same two points */
const beside=(B,p)=>{const out=[],has=v=>flatWay(v).includes(p),go=l=>l.forEach(q=>{if(!q.par)return;const m=q.par.find(has);if(m){out.push(...q.par.filter(v=>v!==m));go(m)}});go(rungWay(B,dFind(B,p.id).r));return out};
/* everything this load needs is closed by force: its switches, and those of the coils whose contacts lie in its way. Does it get its voltage then? */
function canWork(B,p,secs){return [true,false].some(warm=>{const C=checkCopy(B,warm,false,false),seen=new Set(),me=C.byId(p.id),go=q=>{const w=wayOf(C,q);beside(C,q).filter(v=>v.length&&!fewL(v)).forEach(v=>{const s=flatWay(v).find(r=>!/^t?n[oc]$/.test(r.type));if(s)s.st.fail=true});
   flatWay([...w.L,...w.R]).forEach(s=>{if(seen.has(s.id)||isLoad(s))return;seen.add(s.id);if(/^(no|tno|es)$/.test(s.type)){const c=coilFor(s,C);if(c&&c!==q){if(c.type==="ck")T.ck.go(c,null,C);else go(c)}}else if(!/^t?nc$/.test(s.type))s.st.stuck=true})};
  const x=LC(C).by.get("xfmr");if(x&&C.doc.rungs[dFind(C,p.id).r].s==="lo"&&dFind(C,x[0].id))go(x[0]);
  go(me);C.changed();let hit=false;C.each=()=>hit=hit||getsV(C,me)||!!me.st.on;for(let t=0;t<secs&&!hit;t+=5)C.run(5);return hit})}
function ladCheck(B){const on=B.parts.filter(p=>dFind(B,p.id)&&p.type!=="jn");if(!on.length)return [["warn","There is nothing on the paper yet."]];const out=ladOdd(B),add=(k,s,p)=>{if(!out.some(q=>q[1]===s))out.push([k,s,p&&p.id])},loads=on.filter(p=>isLoad(p)&&p.type!=="xfmr"),worked=new Set(),
  longest=Math.max(20,...on.filter(p=>/^tdo?$/.test(p.type)).map(p=>p.st.s+8),...on.filter(p=>p.type==="dmp").map(()=>30),...on.filter(p=>p.type==="ign").map(()=>25)),wait=Math.min(400,longest);
 const short=out.some(q=>/short circuit/.test(q[1])),rest=new Set(),th=on.some(p=>T[p.type].cat==="Thermostat"),man=th||on.some(p=>/^(sw|pbno|hand|auto)$/.test(p.type)),ends=[],
  list=[["With the power on and nothing switched on",false,false,false],[th?"With a call for cooling":man?"With everything switched on":"On a hot day",true,true,false],[th?"With a call for heat":man?"With everything switched on, on a cold day":"On a cold day",false,true,false]];if(on.some(p=>T[p.type].list))list.push(["With the selectors turned the other way",true,true,true]);
 list.forEach(([nm,warm,sw,hand],i)=>{const C=checkCopy(B,warm,sw,hand),flips=new Map(),was=new Map(),coils=C.parts.filter(p=>T[p.type].coil&&T[p.type].pulled&&dFind(C,p.id));
  C.each=()=>{coils.forEach(p=>{const q=T[p.type].pulled(p.st);if(was.has(p.id)&&was.get(p.id)!==q)flips.set(p.id,(flips.get(p.id)||0)+1);was.set(p.id,q)});return false};
  for(let t=0;t<(i?wait:6);t+=.5){C.run(.5);loads.forEach(p=>{if(getsV(C,C.byId(p.id))){worked.add(p.id);if(!i)rest.add(p.id)}})}C.each=null;
  C.msgs.filter(m=>m[1]==="bad").forEach(m=>{if(!short||!/shorted|a short/.test(m[0]))add("bad",`${nm}: ${low1st(m[0]).replace(/\.$/,"")}.`,on.find(p=>m[0].includes(p.label)))});
  flips.forEach((n,id)=>{if(n>14)add("bad",`${nm}, ${nmB(B.byId(id))} in ${lnO(B,B.byId(id))} pulls in and lets go again and again. A contact of its own opens its line.`,B.byId(id))});
  const x=LC(C).by.get("xfmr");if(x&&!x[0].st.open){const a=cx.abs(C.el(x[0],"t").I2);if(a>1.75)add("warn",`${nm}, the 24 V side takes ${a.toFixed(1)} A. A 40 VA transformer gives 1.7 A for good.`,x[0])}ends.push(C)});
 /* what runs without anybody wanting it */
 const alone=man?on.filter(p=>rest.has(p.id)&&(T[p.type].mot||p.type==="strip")):[];if(alone.length)add("warn",`${andL(alone.map(nmB))} ${alone.length>1?"run":"runs"} as soon as there is power, with nothing switched on.`,alone[0]);
 const bad=out.filter(q=>q[0]==="bad").map(q=>q[2]);if(!bad.length)loads.filter(p=>!worked.has(p.id)&&!canWork(B,p,longest)).forEach(p=>add("warn",`${nmB(p)} in ${lnO(B,p)} never gets its voltage, not even with every switch closed that it needs. A contact in its way opens just then.`,p));
 /* each safety opens while everything runs */
 if(!bad.length)on.filter(p=>T[p.type].cat==="Safeties"&&p.type!=="lwn"&&p.type!=="olh").forEach(p=>{let stops=false,ran=false;for(const E of ends.slice(1)){const C=E.clone(),q=C.byId(p.id),run=()=>loads.filter(l=>getsV(C,C.byId(l.id))).map(l=>l.id);C.run(.1);const a=run();if(!a.length||!isShut(q,C))continue;ran=true;q.st[p.type==="ol"?"trip":"fail"]=true;C.changed();C.run(3);const b=run();if(a.some(k=>!b.includes(k))){stops=true;break}}
  if(ran&&!stops)add("bad",`${nmB(p)} in ${lnO(B,p)} opens, and everything runs on. It has to lie in the line of a coil, where nothing leads around it.`,p)});
 if(!out.length)out.push(["ok",`Nothing is shorted, ${loads.length>1?`all ${loads.length} loads get`:"the load gets"} the right voltage when ${loads.length>1?"their":"its"} switches are closed${on.some(p=>T[p.type].cat==="Safeties"&&p.type!=="olh")?", and every safety stops something":""}.`]);
 return out}

/* ---------- a ladder as text, and back ----------
 {l:1, v volts, n slots, p:[[type, name, what differs from a new one], …], r:[[side "h" or "l", [slots: 0 or the number of a part from 1], [[from, to, row it hangs on, [slots]], …]], …], h thermostat, a amps of the breaker, k what is around it (B.env.kind)} */
const SAVEK=p=>[...(T[p.type].set||[]).map(s=>s[0]),"v","mot",...(/^(sw|tclk|door)$/.test(p.type)?["in"]:[]),...(T[p.type].list?["pos"]:[])];
function ladSlim(B){const d=B.doc,no=new Map(),P=[],num1=id=>{if(!id)return 0;if(!no.has(id)){const p=B.byId(id),f=T[p.type].init(),o={};SAVEK(p).forEach(k=>{if(p.st[k]!==undefined&&p.st[k]!==f[k])o[k]=p.st[k]});P.push(Object.keys(o).length?[p.type,p.label,o]:[p.type,p.label]);no.set(id,P.length)}return no.get(id)};
 const R=d.rungs.filter((g,r)=>!dBlank(d,r,-1)).map(g=>[g.s[0],g.c.map(num1),g.b.map(b=>[b.f,b.t,b.p,b.c.map(num1)])]),th=B.byId("th"),ln=B.byId("ln"),o={l:1,v:d.v,n:d.cols,p:P,r:R};
 if(th)o.h={mode:th.st.mode,fan:th.st.fan,sp:th.st.sp};if(ln)o.a=ln.st.amps;if(B.env&&B.env.kind)o.k=B.env.kind;return o}
/* the kinds the page before this one had: [type, settings]. null: it has no place here any more */
const OLDK={tdno:["tno"],tdnc:["tnc"],sel:["srun"],tsw:["fsw"],rollout:["roll"],tyhp:["ty"],tcc:["ty"],thc:["tw"],tfo:["tg"],tsc:null,tsh:null,tfa:null,tterm:null,fuse:null,aq:["op",{hi:180,lo:165}],bts:["bts",{hi:38,lo:34}],lpc:["lpc",{hi:30,lo:10}],dtr:["nc"],dtd:["no"],heat:["strip"],buzz:["horn"]},
 OLDM=[[/^COMP/,"comp"],[/^(OFAN|CFAN|COND)/,"cfan"],[/^BLO?WE?R/,"blower"],[/^(EFAN|EVAP)/,"efan"],[/^IND/,"inducer"],[/^CIRC/,"circ"],[/^PUMP/,"pump"],[/FAN/,"exh"]],OLDV=[[/^(GV|GAS)/,"gv"],[/^RV/,"rvv"],[/^LLS/,"lls"]],
 OLDC={"#ff4a3a":"red","#3fdc6c":"green","#ffd84a":"amber","#e9ecee":"white"};
function ladOld(d){const note=[],P=[],say1=s=>{if(!note.includes(s))note.push(s)},rs=d.rungs.map(r=>r.br?r:{...r,br:r.branch?[r.branch]:[]}),every=rs.flatMap(r=>[...(r.cells||[]),...r.br.flatMap(b=>b.cells||[])]).filter(Boolean),xf=every.some(c=>c.k==="xfmr");let clock=false;
 const one=c=>{if(!c)return 0;let q=OLDK[c.k],type,o={};if(q===null){say1(c.k==="tterm"?"Terminals are plain line here.":c.k==="fuse"?"The 24 V side brings its own fuse along.":"The thermostat has one contact for each letter now.");return 0}
  if(q){type=q[0];Object.assign(o,q[1])}else type=c.k;const tag=String(c.tag||"").slice(0,14);if(c.k==="dtr"||c.k==="dtd")clock=true;
  if(c.k==="motor")type=(OLDM.find(m=>m[0].test(tag.toUpperCase()))||[0,"mtr"])[1];if(c.k==="sol")type=(OLDV.find(m=>m[0].test(tag.toUpperCase()))||[0,"sol"])[1];if(!T[type]){say1("One part has no place here any more.");return 0}
  if(c.secs)o.s=DLYS[2].reduce((a,b)=>Math.abs(b-c.secs)<Math.abs(a-c.secs)?b:a);if(c.k==="lamp"){o.c=OLDC[c.color]||"green";o.v=xf?undefined:120}if(c.k==="ol"&&tag)o.mot=tag;if(c.k==="sw")o.in=!!(c.st&&c.st.on);if(c.k==="sel")o.pos=c.st&&c.st.on===false?"JOG":"RUN";
  P.push([type,c.k==="dtr"||c.k==="dtd"?"DT":T[type].cat==="Thermostat"?"TSTAT":c.k==="ol"||!tag||c.k==="aps"?T[type].short:tag,o]);return P.length};
 /* every line without the empty slots it doesn't need */
 const R=rs.map(r=>{let n=Math.max(r.n||0,(r.cells||[]).length);const m=Array.from({length:n},(_,i)=>one((r.cells||[])[i])),b=r.br.map(q=>({f:q.from,t:q.to+1,c:Array.from({length:q.to+1-q.from},(_,i)=>one((q.cells||[])[q.from+i]))})).filter(q=>q.c.some(Boolean));
  for(let x=n-1;x>=0;x--){const on=b.filter(q=>q.f<=x&&q.t>x);if(m[x]||on.some(q=>q.c[x-q.f]||q.t-q.f<2))continue;m.splice(x,1);b.forEach(q=>{if(q.f<=x&&q.t>x){q.c.splice(x-q.f,1);q.t--}else if(q.f>x){q.f--;q.t--}});n--}
  return {s:xf&&r.sec==="lo"?"l":"h",n,m,b}}).filter(r=>r.m.some(Boolean)||r.b.length);
 if(clock){P.push(["ck","DT",{}]);R.push({s:"h",n:1,m:[P.length],b:[]});say1("The defrost clock has a motor now. It stands on a line of its own.")}
 const N=Math.max(5,...R.map(r=>r.n)),out=i=>i&&T[P[i-1][0]].kind==="out";
 R.sort((a,b)=>(a.s==="l")-(b.s==="l")).forEach(r=>{while(r.n<N){let x=r.m.findIndex(out);if(x<0)x=r.n;r.m.splice(x,0,0);r.b.forEach(q=>{if(q.f>=x&&!(q.f===x&&q.t>x&&!q.c.some(out))){q.f++;q.t++}else if(q.t>x){q.c.splice(x-q.f,0,0);q.t++}});r.n++}});
 const h=d.lts||{};return {l:1,v:120,n:N,p:P,r:R.map(r=>[r.s,r.m,r.b.map(q=>[q.f,q.t,-1,q.c])]),h:{mode:h.sys==="heat"||h.sys==="cool"?h.sys:"off",fan:h.fan==="on"?"on":"auto",sp:h.sys==="heat"?h.hs||68:h.cs||74},note,old:true}}
function ladRead(d){if(!d)return null;if(!d.p&&Array.isArray(d.rungs)&&d.rungs.length)d=ladOld(d);if(d.l!==1||!Array.isArray(d.p)||!Array.isArray(d.r))return null;
 const B=mkBoard(),lost=[],n=Math.max(4,Math.min(14,d.n||6)),ids=d.p.map(q=>{if(!Array.isArray(q)||!T[q[0]]||!T[q[0]].cat||q[0]==="fu"){lost.push(1);return 0}const p=B.add(q[0],0,0,String(q[1]||T[q[0]].short).slice(0,14)),o=q[2]||{};SAVEK(p).forEach(k=>{if(o[k]!==undefined)p.st[k]=o[k]});return p.id}),used=new Set(),
  row=(l,k)=>Array.from({length:k},(_,i)=>{const id=ids[(l||[])[i]-1]||0;if(!id||used.has(id))return 0;used.add(id);return id});
 B.doc={v:[24,120,240].includes(d.v)?d.v:120,cols:n,rungs:d.r.map(q=>({s:q[0]==="l"?"lo":"hi",c:row(q[1],n),b:(q[2]||[]).map(b=>({f:b[0],t:b[1],p:b[2],c:row(b[3],Math.max(1,b[1]-b[0]))}))}))};
 if(B.doc.rungs.some(g=>g.b.some((b,i)=>!(b.f>=0&&b.t<=n&&b.f<b.t&&b.p>=-1&&b.p<g.b.length&&b.p!==i))))return null;
 B.parts=B.parts.filter(p=>used.has(p.id));B.env=newEnv(d.k?{kind:d.k}:{});B.world=ladWorld;B.parts.forEach(p=>{if(d.old||p.st.v===undefined)fitVolts(B,p)});docRoom(B);docWire(B);
 const th=B.byId("th"),ln=B.byId("ln");if(th&&d.h)Object.assign(th.st,{mode:["cool","heat","em heat","off"].includes(d.h.mode)?d.h.mode:"off",fan:d.h.fan==="on"?"on":"auto",sp:clampv(+d.h.sp||72,45,90)});if(d.a)ln.st.amps=d.a;
 B.note=[...(d.note||[]),...(lost.length?["Some parts have no place here any more."]:[])];B.old=!!d.old;ln.st.on=false;B.changed();return B}
