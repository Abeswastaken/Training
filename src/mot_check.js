/* ============ MOTORS PAGE: a board of your own ============
 motCheck(B)  [[kind, text, part id, wire id], …], like boardCheck in wire_check.js, which also reads and writes saved boards. A board without a drive goes to tphCheck.
  First the wires and the settings: what gets to the two sides of a drive, what hangs on its terminals, and whether its motor data are those of the nameplate.
  Then copies of the board run: with nothing calling, in Auto, in Hand and in Bypass, at another speed, to a stop, with every safety switch open, and with one contactor welded
 motWorld(B)  the machine around it: it follows from what the motor drives */
Object.assign(FEED,{dmp:[["1","2"]]});
Object.assign(POLES,{hstat:[[["1","2"]],10],dob:[[["1","2"],["3","4"]],10]});
const SAFE_M=/^(fstat|smk|hstat|vib)$/;

function motWorld(B){const h=t=>B.parts.some(p=>p.type===t),dr=k=>B.parts.some(p=>/^m[39]$/.test(p.type)&&p.st.dr===k),m=["pump","tower","fan"].find(dr),k=m==="fan"&&h("dmp")?"damp":m;
 B.world=motW;if(k&&(!B.env||B.env.kind!==SYS[k].env.kind))B.env=JSON.parse(JSON.stringify(SYS[k].env));/* without a motor there is no building, loop or tower around it */if(!B.env||!k&&B.env.kind)B.env=envM({});return B}

async function motCheck(B){
 const D=B.ofType("vfd");if(!D.length)return tphCheck(B);
 const {out,N,add,wired,breathe}=checkPad(B),and=andList,W=p=>wired(p).length>1;
 if(!B.wires.length)return [["warn","No wire joins anything yet."]];
 const {net,at,all,panels,legs,volt,E,dist,from,feed,kind}=powerWays(B,add,N),MOTS=B.parts.filter(p=>/^m[39]$/.test(p.type));

 /* ---------- behind a drive: everything that its output reaches through closed contacts, as far as the first motor ---------- */
 const nb=new Map(),motAt=new Map();E.forEach(e=>[[e.a,e.b],[e.b,e.a]].forEach(([x,y])=>{if(!nb.has(x))nb.set(x,[]);nb.get(x).push([y,e.p])}));MOTS.forEach(m=>V3.forEach(n=>{if(!B.isWired(m,"T"+n))return;const x=at(m,"T"+n);if(!motAt.has(x))motAt.set(x,[]);motAt.get(x).push(m)}));
 const reach=x=>{const s=new Map([[x,new Set()]]),q=[x];while(q.length){const i=q.shift();if(motAt.has(i))continue;(nb.get(i)||[]).forEach(([y,p])=>{if(s.has(y))return;s.set(y,new Set([...s.get(i),p]));q.push(y)})}return s};
 /* known: what is wrong with these drives has been said already, so a run that ends the same way adds nothing */
 const JOB=new Map(),known=new Set(),wrongIn=new Set();
 D.forEach(d=>{const s=d.st,L=V3.map(n=>at(d,"L"+n)),O=V3.map(n=>at(d,"T"+n)),on=V3.filter(n=>B.isWired(d,"L"+n)),n=V3.filter((_,i)=>dist.has(L[i])),k=new Set(n.map(q=>from.get(at(d,"L"+q)))).size,hot=V3.filter((_,i)=>dist.has(O[i])&&!kind(feed(O[i]),"cont3").length);
  if(hot.length)add("bad",N(d)+`the line gets to ${and(hot.map(n=>"T"+n))}, its output. That destroys it the moment the power comes on. The line belongs on L1, L2 and L3, the motor on T1, T2 and T3.`,d);
  if(!on.length)add("bad",N(d)+"nothing is on L1, L2 and L3, so it gets no power.",d);else if(!n.length)add("bad",N(d)+"none of the wires on L1, L2 and L3 leads back to the panel.",d);
  if(k<3)known.add(d);if(n.length&&k<3)add("bad",N(d)+(n.length<3?`only ${and(n.map(q=>"L"+q))} ${n.length>1?"get":"gets"} power. `:"two of its line terminals hang on the same leg. ")+"It needs all three legs. With one missing it trips on fault 3130, Input phase loss, as soon as the motor has work to do.",d);
  /* what hangs on the output */
  const R=O.map(reach),mots=[...new Set(R.flatMap(r=>[...r.keys()].flatMap(x=>motAt.get(x)||[])))],way=new Map(mots.map(m=>[m,new Set(R.flatMap(r=>[...r].filter(([x])=>(motAt.get(x)||[]).includes(m)).flatMap(([,q])=>[...q])))]));JOB.set(d,{mots,way});
  if(!mots.length)add("bad",N(d)+"no motor hangs on T1, T2 and T3.",d);
  mots.forEach(m=>{const no=V3.filter(n=>!R.some(r=>r.has(at(m,"T"+n))));if(no.length){known.add(d);add("bad",N(m)+`${and(no.map(n=>"T"+n))} ${no.length>1?"have":"has"} no way to the drive. It trips on fault 3381, Output phase loss.`,m)}
   if(mots.length>1&&!kind(way.get(m),"ol3").length)add("bad",N(m)+`it shares ${pName(d)} with another motor, and the drive sees only the amps of all of them together. Each of these motors needs an overload relay of its own.`,m)});
  const odd=new Set(R.flatMap(r=>[...r].filter(([,q])=>!kind(q,"cont3").length).flatMap(([x])=>(net.members[x]||[]).map(k=>B.byId(k.split(":")[0])))).filter(p=>p&&/^(lamp|cpt|fh1|fh2|relay|x24|dmp|start|stop|toggle)$/.test(p.type)));
  odd.forEach(p=>add("bad",N(p)+`it hangs on the output of ${pName(d)}. That output is for the motor alone: its volts and its Hz change all the time, and they come in steep pulses. Take the power for it from the line.`,p));
  if(B.isWired(d,"DP")||B.isWired(d,"DM"))add("bad",N(d)+"something is wired to UDC+ or UDC-. These two carry about 650 V DC. On this board they are only there for the meter.",d);
  /* the control terminals, by wire alone */
  const same=(a,b)=>at(d,a)===at(d,b);
  if(same("P24","DG")){known.add(d);add("bad",N(d)+"+24V and DGND are joined by wire alone. That shorts the supply of its control side, so none of its digital inputs works.",d)}if(same("P10","AG3"))add("bad",N(d)+"+10V and AGND are joined by wire alone. That shorts the supply of the speed knob.",d);
  ["AI1","AI2"].forEach((t,i)=>{if(same("P24",t))add("bad",N(d)+`+24V goes straight to ${t}. ${s[i?"a2":"a1"]==="ma"?"Without a transmitter in between far more than 20 mA flow, and that burns the input.":"A 0-10 V input isn't made for that, and it means full speed all the time."}`,d);if(same("P10",t))add("warn",N(d)+`+10V goes straight to ${t}. That means full speed all the time.`,d);
   /* what an input is set to, and what sends to it */
   const mA=s[i?"a2":"a1"]==="ma",who=!B.isWired(d,t)?null:B.parts.find(p=>({tx:["P","M"],ddc:["AO"],pot:["W"]})[p.type]?.some(q=>B.isWired(p,q)&&at(p,q)===at(d,t)));
   if(who&&mA!==(who.type==="tx")){wrongIn.add(d);add("bad",N(d)+`on its keypad ${t} is set to ${mA?"milliamps":"volts"}, but ${pName(who)} sends ${who.type==="tx"?"4 to 20 mA":"0 to 10 V"}.`,d)}});
  if(["P24","DG","DCOM","P10","AG3","AG6","AG9","AI1","AI2","AO1","AO2","DI1","DI2","DI3","DI4","DI5","DI6"].some(t=>B.isWired(d,t)&&dist.has(at(d,t))))add("bad",N(d)+"a leg of the line is on one of its control terminals. That destroys the control board.",d);
  /* the line has a way of its own to the motor: then something has to cut the drive off */
  mots.forEach(m=>{if(!kind(way.get(m),"cont3").length&&kind(new Set(V3.flatMap(n=>[...feed(at(m,"T"+n))])),"cont3").length)add("bad",N(d)+`no contactor sits between it and ${pName(m)}. In Bypass the line volts get to its output and destroy it.`,d)});
  /* disconnect and fuses */
  const f=feed(L.find(x=>dist.has(x)));if(n.length&&!kind(f,"disc3","fdisc3").length)add("warn",N(d)+"there is no disconnect between the panel and the drive. The code wants one within sight of the drive and the motor that you can lock.",d);
  const m0=mots[0],nec=m0&&NECA[m0.st.hp]&&(NECA[m0.st.hp][m0.type==="m9"?(volt===480?460:230):m0.st.v]||NECA[m0.st.hp][460]);if(nec&&mots.length===1){const q=kind(f,"fdisc3")[0]||panels[0],br=q&&q.type==="panel3",mx=stdUp(nec*(br?2.5:1.75));if(q&&n.length&&q.st.amps>mx)add("warn",N(q)+`${br?"its breaker has":"its fuses have"} ${q.st.amps} A. For a motor of ${m0.st.hp} hp the code allows ${mx} A${br?"":" with slow fuses"}, also behind a drive, and the manual of the drive may ask for less.`,q);else if(q&&n.length&&q.st.amps<nec)add("warn",N(q)+`${br?"its breaker has":"its fuses have"} only ${q.st.amps} A. At full load the drive needs about ${amp(nec)}.`,q)}
  /* the settings next to the nameplate */
  if(mots.length===1){const v9=m0.type==="m9"?(at(m0,"T4")===at(m0,"T7")?460:230):m0.st.v,fla=ampsHp(m0.st.hp,v9),M=HP3[m0.st.hp],nm=pName(m0),bad=[];
   if(VAMP[s.hp]<fla*.97)add("bad",N(d)+`a drive for ${s.hp} hp gives ${amp(VAMP[s.hp])}, and ${nm} takes ${amp(fla)} at full load. It's too small.`,d);
   if(s.mA>fla*1.05)add("bad",N(d)+`its motor nominal current is set to ${s.mA} A, but the nameplate of ${nm} says ${amp(fla)}. Like this it lets the motor get too hot before it trips.`,d);else if(s.mA<fla*.94)add("warn",N(d)+`its motor nominal current is set to ${s.mA} A, but the nameplate of ${nm} says ${amp(fla)}. It trips on Motor overload although nothing is wrong.`,d);
   if(Math.abs(s.mV-v9)>v9*.03)add("bad",N(d)+`its motor nominal voltage is set to ${s.mV} V, but ${nm} needs ${v9} V at 60 Hz.${s.mV<v9?" With too few volts it takes too many amps for the same work.":" Too many volts make it hot even without a load."}`,d);
   if(s.mHz!==60)add("bad",N(d)+`its motor nominal frequency is set to ${s.mHz} Hz. The nameplate of ${nm} says 60 Hz.`,d);
   if(Math.abs(s.mRpm-M.w)>M.w*.012)bad.push(`its speed to ${s.mRpm} rpm in place of ${M.w} rpm`);if(Math.abs(s.mHp-m0.st.hp)>.6)bad.push(`its power to ${s.mHp} hp in place of ${m0.st.hp} hp`);if(bad.length)add("warn",N(d)+`it takes ${nm} for another motor. On its keypad somebody has set ${and(bad)}.`,d);else if(Math.abs(s.mA-fla)<=fla*.06&&Math.abs(s.mV-v9)<=v9*.03&&s.mHz===60)add("ok",N(d)+`its motor data are those on the nameplate of ${nm}.`,d)}
  if(s.ref==="pid"){const t=all("tx").find(W),q=m0&&m0.st.dr;if(t&&t.st.full!==s.full)add("bad",N(d)+`under PID control its sensor range is ${vpTxt(s,"full")}, but the label of ${pName(t)} says 0 to ${t.st.full}. It takes every reading for another one.`,d);
   if(q&&(s.inv==="above")!==(q==="tower"))add("bad",N(d)+(q==="tower"?"its PID works the wrong way round. The warmer the water, the faster the fan has to turn: Output rises when Feedback above setpoint.":"its PID works the wrong way round. When the pressure is too low, the motor has to turn faster: Output rises when Feedback below setpoint."),d)}
 });
 MOTS.filter(m=>W(m)&&![...JOB.values()].some(j=>j.mots.includes(m))&&!V3.some(n=>dist.has(at(m,"T"+n)))).forEach(m=>add("bad",N(m)+"none of its wires leads to a drive or to the panel.",m));

 if(!panels.length)add("warn","There is no panel on the board, so nothing gets any power.");
 const broken=B.parts.filter(p=>everyF(p).some(f=>isF(p,f)&&!("rev" in f[1])));if(broken.length)add("warn",`You broke ${broken.map(p=>`<b>${pName(p)}</b>`).join(", ")} on purpose. This check looks at the wiring as if everything were new.`,broken[0]);
 if(!panels.length||out.some(q=>q[0]==="bad"&&/dead short|destroys? it|destroys the control/.test(q[1])))return tphRank(out);

 /* ---------- switches that are bypassed, or stand alone ---------- */
 const around=new Set();B.parts.forEach(p=>{const l=POLES[p.type];if(!l||p.type==="ol3"&&!B.isWired(p,"95"))return;if(SAFE_M.test(p.type)&&wired(p).length===1)add("warn",N(p)+`only its ${tName(p,wired(p)[0])} has a wire, so it can't switch anything.`,p);
  for(const [a,b] of l[0])if(B.isWired(p,a)&&B.isWired(p,b)&&at(p,a)===at(p,b)){around.add(p.id+a);add(SAFE_M.test(p.type)||p.type==="stop"||p.type==="ol3"&&a==="95"?"bad":"warn",N(p)+`a wire goes around ${l[0].length>1?`${tName(p,a)} and ${tName(p,b)}`:"it"}, so ${l[0].length>1?"this contact":"it"} can't ${SAFE_M.test(p.type)||p.type==="stop"?"stop":"switch"} anything.`,p)}});

 /* ---------- copies of the board, with new parts, run ---------- */
 const has=t=>B.parts.some(p=>p.type===t&&W(p)),sels=["hoa","dob"].filter(has),btn=all("start").filter(W),caller=["ddc","bas","toggle","hoa","dob","start"].some(has),bypass=all("dob").some(p=>B.isWired(p,"3")&&B.isWired(p,"4"));
 const fresh=()=>{const C=mkBoard();C.load(B.dump());C.env=null;C.wires.forEach(w=>["open","bad","sh","gr"].forEach(k=>{delete w[k]}));C.parts.forEach(p=>{const ar=p.st.ar;p.st=freshSt(p);/* which way a motor turns can't be told from the numbers of its leads */if(ar)p.st.ar=ar;if(/^(panel3|f?disc3)$/.test(p.type))p.st.on=true;/* a supply with its phases turned around is no fault, it is what the job starts from */if(p.type==="panel3"&&B.byId(p.id).st.rev)p.st.rev=true;/* nobody waits for a slow ramp here */if(p.type==="vfd")Object.assign(p.st,{acc:Math.min(p.st.acc,12)});p.k=p.k==="vf"||p.k==="mo"?"":p.k});return motWorld(C)};
 const ask=(C,call,o={})=>{C.parts.forEach(p=>{const s=p.st;if(p.type==="ddc")Object.assign(s,{in:call,pct:o.pct||75});else if(p.type==="bas"||p.type==="toggle")s.in=call;else if(p.type==="pot")s.pct=(o.pct||75)-25;else if(p.type==="hoa")s.at=call?o.hoa||"auto":"off";else if(p.type==="dob")s.at=call?o.dob||"drive":"off";else if(p.type==="vfd")Object.assign(s,{mode:o.mode||"auto",hr:30})});C.changed()};
 const got=new Map(),early=new Set(),acOn=new Map();
 const watch=C=>C.parts.forEach(p=>{const F=FEED[p.type];if(F)F.forEach(q=>{if(F.length>1&&!B.isWired(p,q[0]))return;const v=C.v(p,q[0],q[1])||0,m=madeFor(p,q[0]),g=got.get(p.id)||{v:0,m,t:F[0]};if(v/m>=g.v/g.m)Object.assign(g,{v,m,t:q});if(p.type==="dmp")g.dc=Math.max(g.dc||0,Math.abs(C.dcV(tkey(p.id,"1"),tkey(p.id,"2"))));got.set(p.id,g)});
  if(p.type==="vfd")["DI1","DI2","DI3","DI4","DI5","DI6","AI1","AI2","P24"].forEach(t=>{const v=C.v(p,t,"DG")||0;if(v>30)acOn.set(p.id+t,[p.id,t,v])});
  if(p.type==="dmp"&&B.isWired(p,"1")&&p.st.pos<.6&&C.parts.some(q=>/^m[39]$/.test(q.type)&&q.st.dr==="fan"&&Math.abs(q.st.w||0)>.25))early.add(p.id)});
 const settle=(C,max)=>{let still=0,was="";for(let t=0;t<max&&still<4;t+=.5){C.tick(.5);watch(C);const k=C.parts.map(p=>p.type==="vfd"?[Math.round(p.st.hz||0),p.st.flt,p.st.wn,p.st.tb>3,p.st.run]:/^m[39]$/.test(p.type)?Math.round((p.st.w||0)*40):p.type==="dmp"?Math.round(p.st.pos*20):/^(cont3|relay)$/.test(p.type)?!!p.st.in:0).join();still=k===was?still+.5:0;was=k;if(C.msgs.some(m=>m[1]==="bad"))break}return C};
 let trip=false;const words=(name,C)=>C.msgs.forEach(([s,k])=>{if(k!=="bad")return;trip=true;const p=C.parts.find(q=>q.st.burnt)||C.parts.find(q=>q.st.trip&&/^(panel3|ol3)$/.test(q.type));if(!out.some(q=>q[1].endsWith(s)))add("bad",`${name}: ${s}`,p&&B.byId(p.id))});
 const turns=(C,m)=>Math.abs(C.byId(m.id).st.w||0)>.12,fed=(C,m)=>{const e=C.el(C.byId(m.id),"m");return !!e&&Math.max(...e.Vp.map(cx.abs))>8},/* the same questions for every drive on the board */as=(C,d,m)=>{C.parts.forEach(p=>{if(p.k==="vf"||p.k==="mo")p.k=""});C.byId(d.id).k="vf";C.byId(m.id).k="mo";return C};
 const pairs=[...JOB].filter(([,j])=>j.mots.length).map(([d,j])=>({d,m:j.mots[0],way:j.way.get(j.mots[0])}));

 if(caller){const C=fresh();ask(C,false);settle(C,9);words("With nothing calling",C);const l=[...MOTS.filter(m=>turns(C,m)&&!pairs.some(q=>q.m===m)),...D.filter(d=>{const s=C.byId(d.id).st;return s.run||s.cmd})];if(l.length)add("warn",`${and(l.map(m=>`<b>${pName(m)}</b>`))}: with nothing calling ${l.length>1?"they run":"it runs"}. Something goes around the switch that should start ${l.length>1?"them":"it"}.`,l[0]);await breathe()}
 else if(D.some(d=>at(d,"DI1")===at(d,"P24")))add("warn","DI1 hangs straight on +24V, without a switch. The motor starts by itself as soon as the power comes on.",D[0]);
 const ways=[{n:"In Auto",o:{}},...(has("hoa")?[{n:"With the selector switch in Hand",o:{hoa:"hand"}}]:[]),{n:"In Hand on the keypad",o:{mode:"hand"},hand:true},...(bypass?[{n:"In Bypass",o:{dob:"bypass"},by:true}]:[])];
 for(const w of ways){if(trip)break;const C=fresh();ask(C,true,w.o);if(btn.length&&!w.hand){C.run(5);btn.forEach(p=>{C.byId(p.id).st.in=true});C.changed();C.run(.75);btn.forEach(p=>{C.byId(p.id).st.in=false});C.changed()}settle(C,w.by?20:75);words(w.n,C);w.C=C;await breathe()}
 const [auto]=ways,hand=ways.find(w=>w.hand),byp=ways.find(w=>w.by),cut=s=>s.replace(/^The drive (?=[a-z])/,"it ").replace(/^The motor (?=[a-z])/,"the motor "),good=[],backs=new Set();
 /* ---------- in Auto and in Hand: does the motor run, and if not, what is missing ---------- */
 if(!trip)for(const {d,m,way} of pairs){const run=w=>w.C&&!jDrv(as(w.C,d,m),{n:"The motor"});let r=jDrv(as(auto.C,d,m),{n:"The motor"}),h=jDrv(as(hand.C,d,m),{n:"The motor"});
  if((r||h)&&known.has(d))continue;
  const back=/turns backward/.test(r||h),wn=auto.C.byId(d.id).st.wn,late=wn==="AFED"?1:0;if(back){backs.add(m);if(/turns backward/.test(r))r="";if(/turns backward/.test(h))h=""}
  if([r,h].some(q=>/DCOM isn't joined/.test(q||""))&&[1,2,3,4,5,6].some(n=>B.isWired(d,"DI"+n))){r=h="";add("bad",N(d)+"DCOM isn't joined to DGND, so the current of its digital inputs has no way home. None of them works.",d);continue}
  const same2=()=>{/* in Hand it waits for the same thing */if(h&&hand.C.byId(d.id).st.wn===wn)h=""};if(r&&wn==="AFEE"&&!B.isWired(d,"DI4")){r="It says Start interlock 1, and nothing is on DI4. Lead 24 V through the safety switches to DI4, or set DI4 to Not used.";same2()}else if(r&&wn==="AFED"&&!B.isWired(d,"DI2")){r="It says Run permissive, and nothing is on DI2. Lead 24 V through the switch that has to allow the start, or set DI2 to Not used.";same2()}
  else if(r&&!h&&!B.isWired(d,"DI1")){r="";good.push(m);add("warn",N(d)+"it runs only in Hand, because nothing is on DI1. For Auto, lead 24 V from +24V through a switch or a relay contact to DI1, and join DCOM to DGND.",d)}
  if(r)add("bad",N(d)+`in Auto: ${cut(low1st(r))}`,d,null,late);else if(!back)good.push(m);if(h&&h!==r&&!(r&&h.slice(0,24)===r.slice(0,24)))add("bad",N(d)+`in Hand: ${cut(low1st(h))}`,d,null,late);
  /* a contactor behind the drive: may it start while that one is open? */
  const c2=kind(way,"cont3")[0];if(c2&&run(auto)){const C=fresh();C.byId(c2.id).st.coil="open";ask(C,true);settle(C,16);const s=C.byId(d.id).st;if(s.run||s.flt)add("warn",N(d)+`it starts even when <b>${pName(c2)}</b> is open, and trips. Lead its start command through contact 13-14 of ${pName(c2)}.`,d);await breathe()}
  const c1=kind(feed(at(d,"L1")),"cont3")[0];if(c1&&!byp&&at(d,"DI1")===at(d,"P24"))add("warn",N(c1)+"it starts and stops the drive by switching its power. Each time the capacitors have to be charged again, and a drive stands that about five times in ten minutes. Let the power stay on and start it at DI1.",c1);
  if(!run(auto))continue;
  /* another speed */
  const s0=auto.C.byId(d.id).st,sig=s0.ref==="ai1"||s0.ref==="ai2";if(sig&&!wrongIn.has(d)&&["ddc","pot"].some(has)){const C=auto.C.clone(),a=s0.ref0;ask(C,true,{pct:45});C.run(4);const b=C.byId(d.id).st.ref0;if(b-a>3)add("bad",N(d)+`its speed signal works the wrong way round: at ${jHz(a)} the ${has("ddc")?"controller asked for more":"knob stood higher"} than at ${jHz(b)}. ${has("ddc")?"":"The two outer wires of the knob have to change places."}`,d);else if(a-b<3)add("bad",N(d)+`it doesn't follow its speed signal: it stays at ${jHz(b)}, whatever the ${has("ddc")?"controller asks for":"knob says"}. Look at what goes to ${s0.ref==="ai1"?"AI1":"AI2"} and AGND.`,d);else good.push("speed")}
  if(s0.ref==="pid"&&s0.s2!=null){const C=auto.C.clone();for(let t=0;t<150&&Math.abs(C.byId(d.id).st.err||0)>1.5;t+=5)C.run(5);const s=C.byId(d.id).st;if(Math.abs(s.err)>3&&!s.nap&&!wrongIn.has(d)&&!out.some(q=>/its PID works|its sensor range|goes straight to AI/.test(q[1])))add("warn",N(d)+`it doesn't get to its setpoint. It is set to ${vpTxt(s,"sp")}, and at ${jHz(s.hz)} it reads ${(s.s2/100*s.full).toFixed(1)}.`,d);else if(Math.abs(s.err)<=3)good.push("pid")}
  /* and to a stop */
  if(caller&&!btn.length){const C=auto.C.clone();ask(C,false);C.run(s0.dec+14);const s=C.byId(d.id).st;if(s.flt)add("bad",N(d)+`when it has to stop, it trips: ${s.flt} ${VF[s.flt]}. ${s.flt==="3210"?"The turning load feeds the DC bus. Set a longer deceleration time, or the overvoltage control to On.":""}`,d);else if(!s.run&&!fed(C,m))good.push("stop")}
  await breathe()}
 /* ---------- on the line ---------- */
 const drvBack=m=>add("bad",N(m)+"it turns against its arrow. Change any two of the three wires between the drive and the motor, or the phase order on the keypad. On the line side it wouldn't help.",m);if(!byp)backs.forEach(drvBack);
 if(byp&&!trip)for(const {m} of pairs){const C=byp.C,w=C.byId(m.id).st.w*(C.byId(m.id).st.ar||1),l=kind(new Set(V3.flatMap(n=>[...feed(at(m,"T"+n))])),"cont3","ol3"),c3=l.find(p=>p.type==="cont3"),ol=l.find(p=>p.type==="ol3"),fla=ampsHp(m.st.hp,m.type==="m9"?460:m.st.v);
  if(!c3){add("bad",N(m)+"in Bypass nothing leads from the line to the motor.",m);continue}
  if(!ol)add("bad",N(m)+"in Bypass it has no overload relay. The drive protects the motor only as long as it feeds it.",m);else if(ol.st.dial>fla*1.16)add("bad",N(ol)+`its dial says ${ol.st.dial} A, and the nameplate of ${pName(m)} says ${amp(fla)}. Set like this it can't protect the motor.`,ol);
  if(w<-.3&&backs.has(m))add("bad",N(m)+"it turns against its arrow, with the drive and in Bypass. Change two of the three leads right at the motor: that turns it both ways.",m);
  else if(w<-.3)add("bad",N(m)+"in Bypass it turns against its arrow, and with the drive it doesn't. Change two of the wires on the way of the line, not at the motor.",m);
  else if(backs.has(m)&&w>.3)add("bad",N(m)+"with the drive it turns against its arrow, and in Bypass it doesn't. Change two of the wires between the drive and its contactor, or the phase order on the keypad, not the leads at the motor.",m);
  else if(Math.abs(w)<.5)add("bad",N(m)+`in Bypass it doesn't run. ${C.byId(c3.id).st.in?"":`<b>${pName(c3)}</b> doesn't pull in: its coil gets ${vlt(C.v(C.byId(c3.id),"A1","A2"))}.`}`,m);
  else{good.push("byp");if(ol&&!around.has(ol.id+"95")){const C=byp.C.clone();Object.assign(C.byId(ol.id).st,{trip:true,h:3});C.changed();C.run(2);if(fed(C,m))add("bad",N(ol)+"when it trips, the motor runs on in Bypass. Its contact 95-96 belongs in the circuit of the coil.",ol)}}
  if(auto.C.byId(c3.id).st.in)add("bad",N(c3)+"it is pulled in while the drive runs. Line volts on the output destroy the drive.",c3)}
 /* ---------- every safety switch, however the motor runs ---------- */
 const said=[];if(!trip)for(const p of B.parts.filter(p=>SAFE_M.test(p.type)&&W(p)&&!around.has(p.id+"1"))){const no=[],yes=[];for(const w of ways){for(const {d,m} of pairs){if(!w.C||!fed(w.C,m))continue;const C=w.C.clone();C.byId(p.id).st.fail=true;C.changed();C.run(4);watch(C);const s=C.byId(d.id).st;(fed(C,m)&&(w.by||s.cmd||s.hz>40)?no:yes).push(w)}}
  await breathe();if(!no.length){if(yes.length)said.push(p);continue}const l=and(no.map(w=>w.n[0].toLowerCase()+w.n.slice(1))),d=pairs[0].d,di=t=>net.members[at(d,t)]||[];
  add("bad",N(p)+(!yes.length?`when it opens, the motor runs on. ${B.isWired(d,"DI4")&&d.st.d4==="none"?"On the keypad DI4 is set to Not used, so the drive doesn't look at it. Set it to Start interlock 1.":"Lead 24 V through it to DI4, Start interlock 1. Then it stops the drive in Auto and in Hand."}`:`when it opens, the motor runs on ${l}. ${no.every(w=>w.hand)?"In the wire to DI1 it counts only in Auto. It belongs in the circuit of DI4, Start interlock 1.":no.every(w=>w.by)?"It has to sit in front of the switch, so that it stops both ways.":"It has to count however the motor runs."}`),p)}
 /* ---------- a damper, and the status that goes back ---------- */
 if(!trip){all("dmp").filter(p=>B.isWired(p,"1")).forEach(p=>{const g=got.get(p.id)||{v:0};if(g.dc>10&&g.v<5)add("bad",N(p)+"it hangs on the 24 V DC of the drive. That supply is made for small signals, and this actuator takes 24 V AC and far more current. Give it a transformer.",p);
   else if(early.has(p.id))add("bad",N(p)+(g.v<5?"the fan runs, and the damper never opens.":"the fan starts while the damper is still shut. Lead 24 V through its end switch S1-S2 to DI2, and set DI2 to Run permissive."),p);else if(g.v>18&&pairs.some(q=>good.includes(q.m)))good.push("damp")});
  if(all("ddc").some(p=>B.isWired(p,"UI"))&&good.some(q=>typeof q==="object")){const C=auto.C.clone();C.run(64);all("ddc").filter(p=>B.isWired(p,"UI")).forEach(p=>{if(C.byId(p.id).st.fb)good.push("status");else add("bad",N(p)+"the motor runs, but UI1 doesn't hear of it. After a minute the controller raises an alarm. UI1 and COM belong on C and B of a relay in the drive that closes while the motor runs.",p)})}}
 /* ---------- one contactor welded, the other one called ---------- */
 if(byp&&!trip)for(const {d,m,way} of pairs){const a=kind(way,"cont3")[0],b=kind(new Set(V3.flatMap(n=>[...feed(at(m,"T"+n))])),"cont3").find(p=>p!==a);if(!a||!b)continue;
  let bang=false;for(const [x,w] of [[a,byp],[b,auto]]){const C=fresh();C.byId(x.id).st.weld=true;ask(C,true,w.o);for(let t=0;t<14&&!bang;t+=.5){C.tick(.5);if(C.byId(d.id).st.burnt||C.msgs.some(q=>q[1]==="bad"))bang=true}await breathe()}
  if(bang)add("bad",`<b>${pName(a)}</b> and <b>${pName(b)}</b>: nothing keeps them apart. When one of them hangs and the other one pulls in, line volts destroy the drive. Lead the coil of each through 21-22 of the other one.`,a);else good.push([a,b])}

 /* ---------- did everything get the volts it is made for ---------- */
 /* a light for trouble comes on when the drive has tripped */
 if(!trip&&[...got].some(([,g])=>g.v<3)){const C=auto.C.clone();D.forEach(d=>Object.assign(C.byId(d.id).st,{flt:"2310",run:false,cmd:false,hz:0}));C.changed();C.run(1.5);watch(C)}
 acOn.forEach(([id,t,v])=>add("bad",N(B.byId(id))+`${Math.round(v)} V AC get to ${tName(B.byId(id),t)}. Its control terminals are made for 24 V DC. Put a relay in between.`,B.byId(id)));
 const v0=x=>`${Math.round(x)} V`;B.parts.forEach(p=>{const w=wired(p),g=got.get(p.id);if(!w.length){add("warn",N(p)+"it has no wires yet.",p);return}if(!g||trip||p.type==="dmp"&&g.dc>10)return;const r=g.v/g.m,e2=g.t.filter(t=>B.isWired(p,t));
  if(r>1.2)add("bad",N(p)+`it gets ${v0(g.v)}, but it is made for ${g.m} V.`,p);
  else if(g.v<3)add("bad",N(p)+(e2.length<2?`${e2.length?`only its ${tName(p,e2[0])} has a wire`:`nothing is on ${g.t.map(t=>tName(p,t)).join(" and ")}`}. Current needs a way in and a way back.`:"it got no voltage in any test. Its circuit is open somewhere, on the way in or on the way back."),p,null,1);
  else if(r<.78)add("bad",N(p)+`it gets ${v0(g.v)} at most, but it is made for ${g.m} V.`,p)});

 /* ---------- what is right ---------- */
 const ok=x=>good.includes(x),ms=[...new Set(good.filter(q=>q&&q.type))];if(ms.length)add("ok",`${and(ms.map(p=>`<b>${pName(p)}</b>`))}: ${ms.length>1?"they run":"it runs"} the way ${ms.length>1?"their arrows point":"its arrow points"}${out.some(q=>/runs only in Hand/.test(q[1]))?"":", in Auto and in Hand"}.`);
 if(ok("speed"))add("ok","The speed follows the signal.");if(ok("pid"))add("ok","The drive gets to its setpoint and holds it.");if(ok("stop"))add("ok","Without a call it slows down and stops, and nothing trips.");
 if(said.length)add("ok",`${and(said.map(p=>`<b>${pName(p)}</b>`))}: ${said.length>1?"each of them stops":"it stops"} the motor, ${byp?"in Auto, in Hand and in Bypass":"in Auto and in Hand"}.`);
 if(ok("damp"))add("ok","The damper is open before the fan starts.");if(ok("status"))add("ok","The automation controller hears that the motor runs.");if(ok("byp"))add("ok","In Bypass the motor runs on the line, and it turns the same way.");
 good.filter(Array.isArray).forEach(([a,b])=>add("ok",`<b>${pName(a)}</b> and <b>${pName(b)}</b> can't come in together, even when one of them hangs.`));
 return tphRank(out)}
