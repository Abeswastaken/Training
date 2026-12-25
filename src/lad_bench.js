/* ============ LADDER: a drawing on the bench ============
 ladHooks(h)   what mkBench (wire_bench.js) has to know when a ladder drawing lies on it: how points and pieces of line are called, what a reading says, what a press does, what a card shows, and the pencil.
               h gives the bench's own hooks and, besides those:
  bn()        the bench, once it is there                      draws() lines can be drawn here, own() with any part there is (otherwise with those of the task, which wait beside it)
  given(p)    a part of the task that has to stay where it is   newPart(p,B) names a new part     noList() the list of parts opens only when a place is chosen     placed() something was put, moved or taken away, or the pencil holds something else
  pick(p)     a part was chosen while drawing, null: nothing is chosen any more. Without it, or when it gives false, the card of the part opens
 While U.pull is on, the next line that is pressed comes off, at the end that is nearer (button #pull, action pullW).
 While the tool "wire" (Draw) is on, the drawing is paper: no power, nothing moves. The tool "meter" (Run) switches the power on.
 PEN  what the pencil holds: BN.U.arm {type,label,id} a part in the hand, BN.U.over the place it would go to, BN.U.want a place that was pressed first */
/* what the list of readings says as long as it is empty */const HOWR="Choose Volts or Ohms on the meter and tap two points on the lines. For Amps tap one line.";

/* ---------- names ---------- */
const lNm=p=>esc(p.type==="line"?"the breaker":T[p.type].letter?`${p.label||"thermostat"} ${T[p.type].letter}`:T[p.type].list?`${p.label} ${T[p.type].at}`:p.label||T[p.type].short);
const railOf=(B,s)=>s==="hi"?railNames(B.doc.v):["R","C"];
/* a point: "line 1, between STOP and START", "M, left side" */
function lPt(B,key){if(key[0]==="~"){const w=B.wires.find(q=>q.id===key.slice(1));if(!w)return "?";const e=w.off==="a"?w.a:w.b;return `the end that came off ${lPt(B,tkey(e.p,e.t))}`}
 const i=key.lastIndexOf(":"),p=B.byId(key.slice(0,i)),t=key.slice(i+1);if(!p)return "?";if(p.type==="jn")return p.nm;if(p.type==="line")return t==="G"?"ground":`${t} at the breaker`;if(p.type==="fu")return `the fuse, ${t==="R"?"R side":"transformer side"}`;
 if(p.type==="xfmr")return t==="S1"||t==="C"?`the 24 V winding, ${t==="C"?"C":"fuse"} side`:`the transformer, ${t==="1"?"left":"right"} side`;return `${lNm(p)}, ${t==="1"?"left":"right"} side`}
/* a piece of line */
function lWire(B,w){const a=B.byId(w.a.p),b=B.byId(w.b.p);if(!a||!b)return "line";const L=dLines(B.doc),n=q=>L.of(q.at.r,q.at.k);if(w.y==="head")return "the line from the 24 V winding to its fuse";
 if(w.rail){const s=B.doc.rungs[(b.at||a.at).r].s,nm=railOf(B,s)[w.rail==="L"?0:1];return a.type==="jn"?`the ${nm} rail between line ${n(a)} and line ${n(b)}`:`the top of the ${nm} rail`}
 const A=a.type!=="jn"?lNm(a):"",C=b.type!=="jn"?lNm(b):"",l=`line ${L.of(...w.y)}`;return A&&C?`${l}, between ${A} and ${C}`:A?`${l}, right of ${A}`:C?`${l}, left of ${C}`:`${l}, ${(a.nm||"").replace(/^[^,]*, /,"")}`}

/* ---------- what lies between two points ---------- */
/* the parts whose two ends are these two nets */
const between2=(B,x,y)=>{const N=B.nets().net;return B.parts.filter(p=>{if(p.type==="jn"||p.type==="line")return false;const [a,b]=p.type==="fu"?["R","2"]:["1","2"],i=N.get(tkey(p.id,a)),j=N.get(tkey(p.id,b));return i===x&&j===y||i===y&&j===x})};
/* the volts a side of the drawing has when everything is all right, and whether it has them now */
const sideV=(B,lo)=>{const xf=LC(B).by.get("xfmr");if(lo)return xf?B.v(xf[0],"S1","C"):0;const [a,b]=railNames(B.doc.v);return B.between("ln:"+a,"ln:"+b)};
const isLow=(B,key)=>{const p=B.byId(key.replace("~","").split(/[:.]/)[0]);return !!p&&(p.type==="fu"||p.type==="xfmr"&&/:(S1|C)$/.test(key)||(p.type==="jn"?B.doc.rungs[p.at.r].s==="lo":!!p._lo))};
function lMean(B,r,fn,U,MT){const tap=touch()?"Tap":"Click";
 if(fn==="a"){if(r.x===undefined)return `<span class="mut">${tap} a line to close the clamp around it.</span>`;return MT.wrap>1&&r.x>.05?`10 turns through the jaw read 10 times as much. Divide by 10: <b>${num(r.x/10,2)} A</b>.`:r.x<.05?"No current in this line.":"This much flows through this piece of line."}
 if(r.x===undefined)return `<span class="mut">${tap} two points on the lines to measure between them.</span>`;
 const {a,b}=U.probes,N=B.nets().net,x=N.get(a),y=N.get(b);if(x===y)return a===b?"Both leads are on the same point.":"Only line joins these two, so to the meter they are one point.";
 const l=between2(B,x,y),p=l[0],full=isLow(B,a)&&isLow(B,b)?sideV(B,true):sideV(B,false),anyV=k=>B.between(k,null)>8||isLow(B,k)&&(LC(B).by.get("xfmr")||[]).some(q=>B.between(k,tkey(q.id,"C"))>8||B.between(k,tkey(q.id,"S1"))>8);
 if(isLow(B,a)!==isLow(B,b)&&fn==="v"&&LC(B).by.has("xfmr"))return "One point is on the 24 V side, the other one isn't. Nothing joins the two sides, so this number means nothing.";
 if(p&&(T[p.type].kind==="in"||p.type==="fu")){const n=lNm(p),sh=p.type==="fu"?!p.st.blown&&!p.st.fail:isShut(p,B),more=l.length>1;
  if(fn==="v")return r.x>full*.8?`The full voltage stands across ${more?"these contacts":n}: ${more?"they are":"it is"} <b>open</b>, and the rest of the way is closed.`:r.x>5?`Part of the voltage stands across ${n}.`:!anyV(a)&&!anyV(b)?`0 V, but there is no voltage on either side. This says nothing about ${n}.`:sh?r.x>.5?`${cap1st(n)} is closed, but it drops ${num(r.x)} V. A good contact drops next to nothing.`:`0 V across ${n}: it is <b>closed</b>, or both its sides hang on the same rail.`:`0 V across ${n}, though it is open. Something else on this way is open too, so the voltage never gets here.`;
  return r.x===Infinity?`No way through: ${n} is <b>open</b>.`:r.x<1?`A way through: ${n} is <b>closed</b>.`:sh?"":`${cap1st(n)} is open. The meter finds a way around it, through the loads of other lines.`}
 if(p){const n=lNm(p),v=p.type==="xfmr"?B.doc.v:p.st.v||full;if(fn==="v")return r.x>v*.8?works(p,B)?`${cap1st(n)} gets its voltage, and it works.`:`${cap1st(n)} gets its voltage. If nothing happens now, ${n} itself is bad.`:r.x<1?`${cap1st(n)} gets no voltage, so it can't work. Something on its way is open.`:`Too little voltage for ${n}.`;
  if(fn==="o"){if(r.x===Infinity)return `No way through: ${n} is <b>burnt open</b>.`;const e=B.els.find(q=>q.p===p&&q.t!=="sw"&&(q.dc!==undefined||q.r)),own=e&&(e.dc!==undefined&&e.dc!=null?e.dc:e.r);return own&&r.x<own*.85?`Too low for ${n} alone: the meter also reads what is connected beside it. Take one line off and measure again.`:`These are the ohms of ${n}.`}}
 if(fn==="v"){if(r.x<1)return !anyV(a)&&!anyV(b)?"0 V: there is no voltage at either point.":"0 V: both points are on the same side of the circuit right now.";return Math.abs(r.x-full)<full*.05?"The full voltage stands between these two points. So something between them is open, or a load lies there.":B.doc.v!==120&&Math.abs(r.x-120)<9?"One leg to ground.":"Part of the voltage stands between these two points."}
 if(fn==="o")return r.x===Infinity?"OL: no way through between these two points.":r.x<1?"A way through: everything between these two points is closed.":"There is a way through. This is its resistance.";return ""}

/* ---------- the way to a load, as a list ---------- */
const wayHtml=(l,B,know)=>`<ul class="way">${l.map(q=>q.par?`<li class="wp${know?shutWay([q],B)?" ok":" no":""}"><span>${q.par.length>2?"one of these":"either"}</span>${q.par.map(w=>w.length?wayHtml(w,B,know):`<ul class="way"><li class="ok"><b>nothing, just line</b></li></ul>`).join('<span class="wo">or</span>')}</li>`:(ld=>`<li class="${know&&!ld?isShut(q,B)?"ok":"no":""}"><b>${lNm(q)}</b> <span>${wayNote(q,B,know)}</span></li>`)(T[q.type].kind==="out")).join("")}</ul>`;
/* what has to be so for this contact to be closed */
function wayNote(p,B,know){const t=T[p.type],c=/^(no|nc|tno|tnc|es)$/.test(p.type)&&LC(B).coil.get(p.label),n=c?lineOf(B,c.id):0,on=know&&(isShut(p,B)?"closed":"open"),say=s=>on?`${on}: ${s[0]}`:s[1];
 if(t.kind==="out")return "a load, in series with this one";
 if(/^(no|nc|tno|tnc|es)$/.test(p.type)){if(!c)return "no coil has this name";const nc=/^(nc|tnc)$/.test(p.type),tm=t.timed||/^t/.test(p.type);return `${on?on+". ":""}${nc?"Opens":"Closes"} ${tm?c.type==="tdo"?`with ${esc(c.label)}, and ${nc?"closes":"opens"} again ${secTxt(c.st.s)} after it drops out`:`${secTxt(c.st.s||0)} after ${esc(c.label)} gets its voltage`:p.type==="es"?`when ${esc(c.label)} is all the way open`:`when ${esc(c.label)} pulls in`}${n?`, line ${n}`:""}`}
 return `${on?on+". ":""}${cap1st(p.type==="fu"?"blows on a short":WAYT[p.type]||(t.letter?`closes when the thermostat calls (${t.letter})`:t.list?`closed on ${t.at}`:t.hold?p.type==="pbnc"?"opens while you push it":"closed only while you push it":t.rise!==undefined?`${t.rise?"closes":"opens"} at ${t.u(p.st.hi)}`:t.name.toLowerCase()))}`}
const WAYT={ol:"opens when the motor draws too much for too long",olh:"the motor's current heats it",sw:"a switch",tclk:"closes when the clock says so",door:"closed while the door is shut",aps:"closes when there is enough air",fs:"closes when water flows",fsn:"opens when water flows",lwco:"opens when the water is too low",lwn:"closes when the water is too low",fl:"opens when the drain pan is full",sd:"opens on smoke",fzs:"opens when the air behind the coil is too cold"};
/* the tab of a card: for a load what has to be closed, for a coil also where its contacts are, for a contact what moves it */
function wayTab(B,p,know){const t=T[p.type];if(p.type==="line"||p.type==="tstat")return null;let h="";const L=dLines(B.doc),q=dFind(B,p.id);
 if(t.coil){const l=B.parts.filter(r=>r.label===p.label&&/^(no|nc|tno|tnc|es)$/.test(r.type)&&dFind(B,r.id)).map(r=>[lineOf(B,r.id),r]).sort((a,b)=>a[0]-b[0]);h+=`<h4>Its contacts</h4>${l.length?`<ul class="ft">${l.map(([n,r])=>`<li><span class="ftL">${n}</span><span class="ftN">${T[r.type].name.replace("Contact, ","").replace("Timed contact","timed")}${know?`: <b>${isShut(r,B)?"closed":"open"}</b>`:""}</span></li>`).join("")}</ul>`:"<p>None on this drawing yet.</p>"}`}
 if(t.kind==="out"&&q){const w=wayOf(B,p),n=[...w.L,...w.R].length;h+=`<h4>What has to be closed for it</h4>${n?`<p class="pnS">From the left rail to the right one, line ${L.of(q.r,q.k)}:</p>${wayHtml(w.L,B,know)}${w.R.length?`<p class="pnS">Then ${lNm(p)}, and behind it:</p>${wayHtml(w.R,B,know)}`:""}`:"<p>Nothing: it hangs straight between the two rails and works as long as there is power.</p>"}`}
 if(t.kind==="in"&&q){const s=wayNote(p,B,know);h+=`<p>${cap1st(s)}.</p>`;const o=B.parts.filter(r=>T[r.type].kind==="out"&&(w=>w&&flatWay(w.L.concat(w.R)).includes(p))(dFind(B,r.id)&&wayOf(B,r)));if(o.length)h+=`<h4>What it holds back</h4><p>${o.map(r=>`<b>${lNm(r)}</b>`).join(", ")}</p>`}
 return h?["way",t.kind==="out"?"Its way":"In this circuit",h]:null}
/* what one sees or knows of a part right now. quiet: only what one can see without a meter */
function lLook(B,p,quiet,paper){if(paper)return "";const t=T[p.type],s=p.st,e=B.env||{},v=t.vis?t.vis(p):"";if(quiet)return v?`What you see: ${v}.`:"";
 if(t.kind==="out"){const x=p.type==="xfmr"?B.v(p,"1","2"):B.v(p,"1","2"),el=B.els.find(q=>q.p===p&&q.t!=="sw"&&q.t!=="dc"),i=el?cx.abs(el.t==="xf"&&el.I1?el.I1:el.I||[0,0]):0;return `Now: ${v?v+", ":""}${vlt(x)}${el&&p.type!=="xfmr"?`, ${i<.05&&i>.001?`${(i*1000).toFixed(0)} mA`:amp(i)}`:""}.`}
 if(t.kind==="in"){const x=t.x&&t.u?t.x(e,B,p):null;return `Now: ${isShut(p,B)?"closed":"open"}${v?`, ${v}`:""}.${x!=null&&isFinite(x)&&typeof x==="number"?` It senses ${t.u(x)}.`:""}`}return v?`Now: ${v}.`:""}

/* ---------- the pencil ---------- */
/* a drawing always has an empty line at its end, and lines for 24 V as soon as there is a transformer. doc.only "lo": the side over the transformer is finished, new parts go to the other one */
function docRoom(B,keepLo){const d=B.doc,xf=B.parts.some(p=>p.type==="xfmr"&&dFind(B,p.id)),last=s=>d.rungs.map((g,i)=>i).filter(i=>d.rungs[i].s===s).pop();let i=last("hi");if(d.only!=="lo"&&(i===undefined||!dBlank(d,i,-1)))DOC.rung(d,"hi");
 i=last("lo");if(xf&&(i===undefined||!dBlank(d,i,-1)))DOC.rung(d,"lo");/* without a transformer empty 24 V lines go away again */if(!xf&&!keepLo)for(let r=d.rungs.length-1;r>=0;r--)if(d.rungs[r].s==="lo"&&dBlank(d,r,-1))d.rungs.splice(r,1);return B}
/* a coil or a light gets the volts of the line it is put on */
const fitVolts=(B,p)=>{const q=dFind(B,p.id),t=T[p.type];if(!q||p.st.v===undefined||p.type==="xfmr")return;const v=B.doc.rungs[q.r].s==="lo"?24:B.doc.v,s=(t.set||[]).find(r=>r[0]==="v");if(!s||s[2].includes(v))p.st.v=v};
/* puts a part into a slot: beside another one that makes a new branch. Gives false when it can't go there */
function docPut(B,p,s){const d=B.doc;if(s.par){const i=dFind(B,p.id);if(i&&i.r===s.r&&i.k===s.k&&i.x===s.x)return false;const n=DOC.branch(d,s.r,s.k,s.x,s.x+1);if(i)DOC.set(d,i,0);DOC.set(d,{r:s.r,k:n,x:s.x},p.id);if(i)DOC.tidy(d,i.r)}else{if(dAt(d,s.r,s.k,s.x))return false;const i=dFind(B,p.id);DOC.set(d,s,p.id);if(i){dRow(d,i.r,i.k).c[i.x-dRow(d,i.r,i.k).f]=0;DOC.tidy(d,i.r)}}fitVolts(B,p);return true}

function ladHooks(h){const BN=()=>h.bn(),B=()=>h.at().B,U=()=>BN().U,V=()=>BN().VB,drawing=()=>!!h.draws&&h.draws()&&BN().S.tool==="wire",own=()=>!!(h.own&&h.own()),calm=()=>!!(h.quiet&&h.quiet());
 const done=(p,msg)=>{const b=B();docRoom(b,h.at().lo);docWire(b);BN().redraw();BN().hintLine();if(h.placed)h.placed(p);BN().bar();if(msg)BN().say(msg[0],msg[1]||"",msg[2])};
 /* a part that is chosen while drawing: the page shows what can be done to it, or its card opens */
 const choose=p=>{if(!(h.pick&&h.pick(p)))BN().openCard({p})},cur=()=>{const c=BN().S.card;return c&&c.p||B().byId(U().sel)};
 const PEN={drawing,
  /* a part into the hand: with a place chosen before, it goes there at once */
  take(a){const u=U();if(u.want){const s=u.want;u.want=null;PEN.put(a,s);return}u.arm=u.arm&&u.arm.key===a.key?null:a;u.hand=u.over=null;if(u.sel!==a.id)u.sel=null;BN().closeCard();BN().hush();BN().paint(true);BN().hintLine();if(h.placed)h.placed(null)},
  free(){const u=U();if(!u.arm&&!u.want)return;u.arm=u.hand=u.over=u.want=null;BN().paint(true);BN().hintLine();if(h.placed)h.placed(null)},
  put(a,s){const b=B(),u=U();BN().undoPut();u.sel=null;let p=a.id&&b.byId(a.id);const fresh=!p;if(fresh){p=b.add(a.type,0,0,a.label||T[a.type].short);if(own()&&h.newPart)h.newPart(p,b)}if(!docPut(b,p,s)){if(fresh)b.parts=b.parts.filter(q=>q!==p);h.at().undo.pop();return null}
   /* in the hand stays only what there is more of */
   u.arm=u.hand=u.over=u.want=null;done(p);if(own()&&fresh||s.par)choose(p);return p},
  off(p){const b=B(),n=lNm(p);BN().undoPut();const q=DOC.take(b,p.id);if(q)DOC.tidy(b.doc,q.r);if(own())b.parts=b.parts.filter(r=>r!==p);U().sel=null;BN().closeCard();done(null,[`<b>${n}</b> is off the drawing.`,"",{t:"Undo",f:()=>BN().undo()}])},
  change(f){BN().undoPut();if(f(B().doc)===false){h.at().undo.pop();return false}done(null);return true},
  /* the lines of a drawing: up, down, one more, one less */
  line(r){const b=B(),d=b.doc,n=dLines(d).base[r],one=dRows(d,r).flatMap(k=>dRow(d,r,k).c).filter(Boolean).length;BN().openCard({key:"line"+r,t:`Line ${n}`,html:()=>`<p>${one?`There ${one===1?"is one part":`are ${one} parts`} on it.`:"Nothing on it yet."}</p><div class="opts col">${[["up","Move it up",d.rungs[r-1]&&d.rungs[r-1].s===d.rungs[r].s&&!dBlank(d,r,-1)],["down","Move it down",d.rungs[r+1]&&d.rungs[r+1].s===d.rungs[r].s&&!dBlank(d,r+1,-1)&&!dBlank(d,r,-1)],["above","A new line above it",true],["gone",one?"Take it away with everything on it":"Take it away",own()||!one]].filter(q=>q[2]).map(q=>`<button class="btn sm${q[0]==="gone"?" danger":""}" data-a="penLine" data-r="${r}" data-v="${q[0]}">${q[1]}</button>`).join("")}</div><h4>All lines</h4><div class="opts"><button class="btn sm" data-a="penLine" data-r="${r}" data-v="wider"${d.cols>11?" disabled":""}>One place more</button><button class="btn sm" data-a="penLine" data-r="${r}" data-v="less"${PEN.canLess()?"":" disabled"}>One place less</button></div>`})},
  canLess(){const d=B().doc;return d.cols>4&&d.rungs.every(g=>{const x=DOC.gap(d,g)-1;return x>=0&&!g.c[x]&&g.b.every(w=>w.t<=x||w.f>x||!w.c[Math.max(0,x-w.f)]&&w.t-w.f>1)})}};
 /* ---------- a wire comes off its terminal, so that a part can be measured alone ---------- */
 const loose=()=>B().wires.filter(w=>w.off),lineN=()=>touch()?"Tap":"Click",
  pullBtn=()=>{const e=BN().$&&BN().$("pull");if(!e)return;const n=loose().length;e.hidden=drawing()||!!(h.handsOff&&h.handsOff());e.textContent=U().pull?"Cancel":n?"Put it back":"Pull a wire";e.setAttribute("aria-pressed",!!U().pull)},
  /* what to do now stands in the line under the drawing, which nothing covers, and it stands out while it counts */
  pullOn=on=>{U().pull=on;BN().paint(true);BN().hintLine();const e=BN().$("hint");if(e)e.classList.toggle("now",on);pullBtn()},
  pullTip=()=>`${lineN()} the line that should come off, close to the part that you want to free.`,
  offN=()=>loose().map(w=>`<b>${lPt(B(),tkey(w[w.off].p,w[w.off].t))}</b>`).join(" and "),
  putBack=()=>{for(const w of loose()){if(!BN().dead(...BN().wEnds(w)))return;BN().act({k:"on",w:w.id})}BN().hintLine()},
  pullTap=t=>{if(!t){pullOn(false);return true}if(t.k!=="wire"){BN().say(`${lineN()} a line, close to the part that you want to free.`);return true}
   const w=t.w,e=t.at.f<.5?"a":"b";if(w.off){pullOn(false);putBack();return true}if(!BN().dead(...BN().wEnds(w)))return true;BN().hush();BN().closeCard();BN().act({k:"off",w:w.id,e});pullOn(false);return true};
 const ACTS={pullW(){if(U().pull)pullOn(false);else if(loose().length)putBack();else{BN().hush();BN().closeCard();pullOn(true)}},penLine(d){const r=+d.r,b=B();if(d.v==="up"||d.v==="down"){PEN.change(q=>DOC.swap(q,r,d.v==="up"?-1:1));BN().closeCard()}else if(d.v==="above"){PEN.change(q=>{const i=DOC.rung(q,q.rungs[r].s,r);q.rungs[i].c.fill(0)});BN().closeCard()}else if(d.v==="gone"){PEN.change(()=>{if(own())DOC.drop(b,r);else b.doc.rungs.splice(r,1)});BN().closeCard()}else if(d.v==="wider"){PEN.change(q=>DOC.wider(q));BN().frame()}else if(PEN.canLess()){PEN.change(q=>{q.rungs.forEach(g=>{const x=DOC.gap(q,g)-1;g.c.splice(x,1);g.b.forEach(w=>{if(w.f>x){w.f--;w.t--}else if(w.t>x){w.c.splice(x-w.f,1);w.t--}})});q.cols--});BN().frame()}},
  penOff(){PEN.off(cur())},penEnd(d){const p=cur(),q=dFind(B(),p.id);if(!q||q.k<0)return;const w=dRow(B().doc,q.r,q.k),x=w[d.v]+ +d.i;PEN.change(c=>DOC.end(c,q.r,q.k,d.v,x));BN().card()},
  /* the place is chosen first: right under a part, in parallel with it */
  penBeside(){const q=dFind(B(),cur().id),u=U();Object.assign(u,{arm:null,sel:null,want:{...q,par:1}});BN().closeCard();BN().paint(true);BN().hintLine();if(h.placed)h.placed(null,true)},
  penMove(){const p=cur();PEN.take({key:p.id,id:p.id,type:p.type,label:p.label})},
  penVolts(d){const b=B(),v=+d.v;if(b.doc.v===v)return;PEN.change(q=>{q.v=v});b.parts.forEach(p=>fitVolts(b,p));docWire(b);BN().redraw();BN().card();if(h.placed)h.placed(null)},
  penCopy(){const p=cur();PEN.take({key:"copy",type:p.type,label:p.label});BN().say("Now choose the place for it.","",{t:"Cancel",f:PEN.free})},
  penName(d){const p=cur();BN().undoPut();p.label=d.v;delete p.auto;docWire(B());BN().redraw();BN().card();if(h.placed)h.placed(p)}};
 /* what a press does while the pencil is in the hand. true: that was it */
 const tapDraw=(t,v,u)=>{const b=B(),x=U(),s=v.slotAt(u.x,u.y,!!x.arm);if(x.arm){if(s)PEN.put(x.arm,s);else if(t&&t.k==="part"){BN().say("This place is taken. Choose an empty one, or <b>beside</b> under a part to set it in parallel.")}else PEN.free();return true}
  if(t&&t.k==="part"){x.want=null;if(dFind(b,t.p.id))choose(t.p);else BN().openCard({p:t.p});return true}if(x.sel){x.sel=null;if(h.pick)h.pick(null)}
  const r=v.lineAt(u.x,u.y);if(r!=null){PEN.line(r);return true}
  if(s){x.want=x.want&&x.want.r===s.r&&x.want.k===s.k&&x.want.x===s.x?null:s;BN().closeCard();BN().paint(true);BN().hintLine();if(h.placed)h.placed(null,x.want);return true}
  if(x.want)PEN.free();else BN().closeCard();return true};
 const hooks={...h,mkView:mkDView,
  bar(){if(h.bar)h.bar();pullBtn()},acted(a){if(h.acted)h.acted(a);if(a.k==="off"||a.k==="on")pullBtn()},
  tap(t,v,u){if(h.tap&&h.tap(t,v,u))return true;if(U().pull)return pullTap(t);return drawing()&&v.slotAt?tapDraw(t,v,u):false},
  hit:()=>drawing()?{}:U().pull?{wires:true}:h.hit?h.hit():null,
  ptName:k=>lPt(B(),k),wName:w=>cap1st(lWire(B(),w)),wTitle:w=>cap1st(lWire(B(),w)),
  mean:(r,fn)=>lMean(B(),r,fn,U(),BN().MT),look:p=>lLook(B(),p,calm(),drawing()),
  hint(two){const own1=h.hintNow&&h.hintNow();if(own1)return own1;const tap=touch()?"Tap":"Click",u=U(),am=BN().MT.fn==="a",z=touch()?" Two fingers zoom.":"";if(u.pull)return pullTip();if(drawing())return u.arm?`${tap} an empty place on a line. “Beside” under a part sets it in parallel with that part.`:u.want?"Now choose the part that goes there.":h.noList&&h.noList()?"":`${tap} a part in the list, then the place it goes to. ${tap} a part on the drawing to change it${touch()?". Once it is chosen, you can drag it":", or drag it to move it"}. ${tap} a line number to move the line.`;
   if(loose().length)return `A wire is off now: ${offN()}. ${two?"":`${tap} two points to measure between them, also its loose end.`}`;
   if(h.meterOn&&!h.meterOn())return `${tap} a push button or a switch to work it, any other part to look at it.${z}`;/* what to do with the meter stands in the line under it already, unless that one keeps quiet */const q=calm();return `${two||am||!q?"":`${tap} two points on the lines to measure between them. `}${am&&q?`${tap} a line to put the clamp around it. `:""}${tap} a push button or a switch to work it, any other part to look at it.${z}`},
  /* a press on a button, a switch or a selector works it */
  knob(p,u,v){const t=T[p.type],q=v.boxOf(p);if(h.handsOff&&h.handsOff())return -1;if(!q||drawing()||p.type==="line"||Math.abs(u.x-q.x-q.w/2)>34)return -1;if(t.hold||t.flip)return 0;if(t.list){const l=t.list,i=l.indexOf(t.at);return p.st.pos===t.at?l.length===3?1:1-i:i}return -1},
  grab(t,u,v,fing){if(!drawing())return null;const b=B(),x=U(),q=v.handle(u.x,u.y,fing?17:9);
   if(q){let was=null;return {start(){was=JSON.stringify(b.doc);BN().undoPut()},move(w){const g=v.gapAt(w.x);if(DOC.end(b.doc,q.r,q.k,q.side,g)){docWire(b);BN().sync(false);BN().paint(true)}},drop(){if(JSON.stringify(b.doc)===was)h.at().undo.pop();done(null)},cancel(){b.doc=JSON.parse(was);h.at().undo.pop();done(null)}}}
   if(!t||t.k!=="part"||!dFind(b,t.p.id)||fing&&x.sel!==t.p.id||h.given&&h.given(t.p))return null;const p=t.p;
   return {start(w){BN().closeCard();x.arm={type:p.type,label:p.label,id:p.id};this.move(w)},move(w){x.hand={x:w.x,y:w.y-(fing?34:0)};x.over=v.slotAt(x.hand.x,x.hand.y,true);BN().paint(true)},
    drop(){const s=x.over,at=x.hand;x.arm=x.hand=x.over=null;if(s){BN().undoPut();if(docPut(b,p,s))done(p);else{h.at().undo.pop();BN().paint(true)}}else{const c=v.box();if(at&&(at.x<c.x-6||at.x>c.x+c.w+6||at.y<c.y-6||at.y>c.y+c.h+6))PEN.off(p);else BN().paint(true)}},cancel(){x.arm=x.hand=x.over=null;BN().paint(true)}}},
  tool(k){const on=k!=="wire";U().live=on;Object.assign(U(),{arm:null,hand:null,over:null,want:null,sel:null});BN().act({k:"power",v:on});if(h.tool)h.tool(k)},
  cardTab:p=>wayTab(B(),p,!calm()&&!drawing()),cardTop:p=>typeof ladTop==="function"?ladTop(p,B(),calm()||drawing()):"",
  cardOwn:p=>drawing()?ownBox(p):"",still:()=>drawing()||!!(h.handsOff&&h.handsOff())};
 const voltRow=()=>`<div class="setR"><span>Volts between the rails</span><div class="opts">${[24,120,240].map(v=>`<button class="btn sm" data-a="penVolts" data-v="${v}" aria-pressed="${B().doc.v===v}">${v} V</button>`).join("")}</div></div>`;
 const ownBox=p=>{if(p.type==="line")return own()?voltRow():"";const q=dFind(B(),p.id),b=B(),t=T[p.type],w=q&&q.k>=0?dRow(b.doc,q.r,q.k):null,fixed=h.given&&h.given(p);let o="";
   if(own()&&q&&!t.noname){const who=/^(no|nc|tno|tnc|es)$/.test(p.type)?[...LC(b).coil.values()].filter(c=>p.type!=="es"||c.type==="dmp").map(c=>c.label):p.type==="ol"?[...LC(b).olh.keys()]:[];
    const l=[...new Set(who)];o+=`${l.length>1||l.length&&l[0]!==p.label?`<div class="setR"><span>Belongs to</span><div class="opts">${l.map(n=>`<button class="btn sm" data-a="penName" data-v="${esc(n)}" aria-pressed="${n===p.label}">${esc(n)}</button>`).join("")}</div></div>`:""}<div class="setR"><label for="${BN().H.id}cName">Name</label><input id="${BN().H.id}cName" data-name maxlength="14" value="${esc(p.label)}"></div>`}
   if(w)o+=`<div class="setR"><span>The branch it is on</span><div class="opts brE">${[["f",-1,"◀","Left end farther left"],["f",1,"▶","Left end farther right"],["t",-1,"◀","Right end farther left"],["t",1,"▶","Right end farther right"]].map(([s,i,c,n],j)=>`${j===0?"<span>left end</span>":j===2?"<span>right end</span>":""}<button class="btn sm" data-a="penEnd" data-v="${s}" data-i="${i}" aria-label="${n}"${DOC.range(b.doc,q.r,q.k,s).includes(w[s]+i)?"":" disabled"}>${c}</button>`).join("")}</div></div>`;
   if(q&&!fixed)o+=`<div class="btns"><button class="btn sm" data-a="penMove">Move it</button>${own()?`<button class="btn sm" data-a="penBeside">Put one beside it</button><button class="btn sm" data-a="penCopy">One more of these</button>`:""}<button class="btn sm danger" data-a="penOff">Take it off</button></div>`;return o};
 return {hooks,PEN,ACTS,ownBox,voltRow,cur,
  /* a pointer without a button down over the drawing: the place under it shows */
  hover(e){const b=BN();if(!drawing()||e.pointerType==="touch"||e.buttons)return;const u=b.ZB.at(e.clientX,e.clientY),x=b.U,s=V().slotAt(u.x,u.y,!!x.arm);x.hand=x.arm?u:null;const k=s?JSON.stringify(s):"";if(x._o===k&&!x.arm)return;x._o=k;x.over=s;b.paint(true)},
  leave(){const x=U();if(x.over||x.hand){x.over=x.hand=null;x._o="";BN().paint(true)}},
  /* arrows move the place while a part is in the hand, Enter puts it there */
  keys(e){const b=BN(),x=b.U;if(!drawing()||!x.arm)return false;if(e.key==="Escape"){PEN.free();return true}const l=V().slots().filter(s=>!s.par),i=x.over?l.findIndex(s=>s.r===x.over.r&&s.k===x.over.k&&s.x===x.over.x):-1;
   if(e.key==="Enter"&&x.over){e.preventDefault();PEN.put(x.arm,x.over);return true}const G=V().geo(),at=s=>({x:G.x(s.x+.5),y:G.y(s.r,s.k)}),go={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!go)return false;e.preventDefault();
   if(i<0){x.over=l[0]}else{const o=at(l[i]);let best=null,bd=1e9;l.forEach(s=>{const q=at(s),dx=q.x-o.x,dy=q.y-o.y,m=dx*go[0]+dy*go[1];if(m<4)return;const d=m+3*Math.abs(go[0]?dy:dx);if(d<bd){bd=d;best=s}});if(best)x.over=best}b.paint(true);return true}}}
