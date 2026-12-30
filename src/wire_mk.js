/* ============ WIRING BOARD and 3-PHASE PAGE: putting a ready system on a board, and small helpers for what the page says about it ============
 mk(B,parts,wires,state)  puts parts and wires on a board
  parts: "key type x y label" in one line each, wires: "a.T b.T color" (a and b are keys, a third pair of numbers x,y is a point it runs through) */
const wLine=(B,s)=>{const q=s.trim().split(/\s+/),[a,at]=q[0].split("."),[b,bt]=q[1].split("."),pa=B.key(a),pb=B.key(b);if(!pa||!pb)throw new Error("no part for wire "+s);return B.join(pa,at,pb,bt,q[2]||"bk",q.length>3?q.slice(3).map(v=>v.split(",").map(Number)):undefined)};
function mk(B,parts,wires,st={}){parts.trim().split("\n").forEach(l=>{const m=l.trim().match(/^(\S+) (\S+) (-?\d+) (-?\d+)(?: (.*))?$/);if(!m)throw new Error("bad part line: "+l);const o={...st[m[1]]},{sy,lab}=o;delete o.sy;delete o.lab;const p=B.add(m[2],+m[3],+m[4],m[5],o);p.k=m[1];if(sy)p.sy=sy;if(lab)p.lab=lab});wires.trim().split("\n").forEach(l=>{if(l.trim())wLine(B,l)});return B}
/* a fresh board of a system. world: what its running parts do to the air, the water and the refrigerant around them */
function loadSys(B,y){B.clear();y.f(B);B.zones=(y.zones||[]).map(z=>({...z}));B.env=newEnv(y.env);B.world=y.world||machine;return B}
const A1=(B,k,e)=>{const p=B.key(k);return p?B.iOf(p,e):0};
const pw=(B,k)=>{const p=B.key(k);return Math.abs(p.st.w||0)>.45};
/* what a compressor or a motor with an overload draws, both windings together */
const amps2=(B,k)=>{const p=B.key(k),e=p&&B.el(p,"m");return e?cx.abs(cx.add(e.I,e.I2||[0,0])):0};
const compTxt=(B,k="co")=>{const s=B.key(k).st;return s.hum?`The compressor <b>hums at ${amp(amps2(B,k))}</b> and doesn't turn. `:Math.abs(s.w)>.5?amps2(B,k)<.5?"The compressor is stopping. ":`The compressor runs at <b>${amp(amps2(B,k))}</b>. `:s.ol?"The compressor is hot and its <b>overload is open</b>. ":"The compressor is off. "};
const minTxt=m=>{const h=Math.floor(m/60)%24,q=Math.floor(m%60);return `${h%12||12}:${String(q).padStart(2,"0")} ${h<12?"AM":"PM"}`};
const press2=(B,k,on,t=.6)=>{const p=B.key(k);p.st.in=on;B.changed();B.after(t,C=>{C.key(k).st.in=!on;C.changed()})};
/* power off and on again, so that everything has to start from rest */
const restB=(B,f)=>{const p=B.parts.find(q=>/^panel/.test(q.type));p.st.on=false;if(p.type==="panel2")p.st.on2=false;B.tick(.3);B.parts.forEach(q=>{if(q.st.w)q.st.w=0});if(f)f(B);p.st.on=true;if(p.type==="panel2")p.st.on2=true;B.changed()};
/* the wires of a path */
/* the wires of a way through a board. When two of them have changed places at one end ("Swap two motor wires"), each is still the one that starts where it did */
const pathOf=(B,s)=>s.split(",").map(l=>{const [a,b]=l.trim().split(/\s+/).map(q=>q.split(".")),pa=B.key(a[0]).id,pb=B.key(b[0]).id,at=(e,p,t)=>e.p===p&&(!t||e.t===t),
  go=(t,u)=>B.wires.find(w=>at(w.a,pa,t)&&at(w.b,pb,u)||at(w.b,pa,t)&&at(w.a,pb,u)),w=go(a[1],b[1])||go(a[1])||go(null,b[1]);if(!w)throw new Error("no wire "+l);return w.id});

/* ---------- a job on a board: JOBS is explained in wire_jobs.js ---------- */
function jobLoad(B,J){B.clear();mk(B,J.parts,J.given||"",JSON.parse(JSON.stringify(J.st||{})));B.wires.forEach(w=>{w.lock=true});B.zones=(J.zones||[]).map(z=>({...z}));B.env=newEnv(J.env||{});B.world=J.world||machine;jOn(B,false);return B}
/* the learner's wires and settings on new parts */
const jobFresh=(B,J)=>{const C=jobLoad(mkBoard(),J);C.wires=JSON.parse(JSON.stringify(B.wires));C.nid=B.nid;Object.keys(J.set||{}).forEach(k=>J.set[k].forEach(s=>{C.key(k).st[s]=B.key(k).st[s]}));/* and what somebody programmed into a part */C.parts.forEach(q=>{const l=T[q.type].prog,p=l&&B.key(q.k);if(p)l.forEach(s=>{q.st[s]=p.st[s]})});C.changed();return C};
const jobMade=J=>{J.tests=J.tests.map(([t,f])=>({t,run:B=>f(jobFresh(B,J))}));return J};
const jobEnds=(B,s)=>{const [a,b,c]=s.split(" "),[k,at]=a.split("."),[q,bt]=b.split(".");return [B.key(k),at,B.key(q),bt,c]},jobHas=(B,s)=>{const [a,at,b,bt]=jobEnds(B,s);return B.netOf(a,at)===B.netOf(b,bt)};
/* the settings of a job (J.solSet) that aren't right yet: the next one, done */
const jobSet=(B,J)=>{for(const [k,o] of Object.entries(J.solSet||{})){const p=B.key(k),s=Object.keys(o).find(q=>p.st[q]!==o[q]);if(s){p.st[s]=o[s];B.changed();return p}}return null};
/* what "Show me" says when it's done */
const jobTold=(B,J)=>{const l=Object.entries(J.solSet||{}).map(([k,o])=>{const p=B.key(k),t=T[p.type];return `${p.label}: `+Object.keys(o).map(s=>{if(t.setTxt)return t.setTxt(p.st,s);const [,n,,u]=t.set.find(q=>q[0]===s);return `${n} ${typeof u==="function"?u(p.st[s]):p.st[s]+" "+(u||"")}`.trim()}).join(", ")});
 return `That's one way to do it. ${l.length?`These settings belong to it. ${l.join(". ")}. `:""}Press <b>Start over</b> and do it yourself.`};
/* the wires that are still missing, and after them the settings: the next one, or all the wires */
function jobSolve(B,J,one){let w=null;for(const s of J.sol){if(jobHas(B,s))continue;const [a,at,b,bt,c]=jobEnds(B,s);w=B.join(a,at,b,bt,c);if(one)return w}return one?jobSet(B,J):w}
