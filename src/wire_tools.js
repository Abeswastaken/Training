/* ============ CIRCUITS: what can be done to one from outside, and what can be read on it ============
 For the pages, the tests and the service calls of the Wiring Board and of the ladder pages. A page brings its own parts T, and for its service calls SYS, loadSys, GROUPS and CAUSES.
 doTo(B,a)        one thing done to a board          readOn(B,fn,o)  one reading: {n digits, u unit, x the bare number, bad what keeps it from reading}
 mFind(B,reads,fn,P,Q,f)  the readings between two points, newest first. A point is "key.TERMINAL" or "gnd"
 callBoard callMend twinTest callJudge   a service call. An answer counts when the learner's own readings and what could be seen leave no other cause.
   twinTest() finds that out: it takes a board with another cause, does the same things to it at the same times, and compares every reading */
/* ---------- numbers with their units ---------- */
const amp=x=>(x<.05?"0":x<10?x.toFixed(1):Math.round(x*10)/10)+" A",vlt=x=>(x<.5?"0":x<30?x.toFixed(1):Math.round(x))+" V",/* below 0 psig a gauge shows inches of mercury */psg=x=>x<-.5?Math.round(-x*2.036)+" inHg vac":Math.round(Math.max(0,x))+" psig",fdeg=x=>(Math.round(x)<0?"−":"")+Math.abs(Math.round(x))+"°F";
const vN=x=>x.toFixed(1)+" V",oN=x=>x===Infinity?"OL":x.toFixed(1)+" Ω";

/* ---------- what can be done to a board, and what a meter reads on it ---------- */
const mains=B=>B.parts.filter(p=>/^(panel|line)/.test(p.type)),isOn=B=>mains(B).some(p=>p.st.on||p.st.on2);
/* the functions of the meter: u the unit, m what stands on its display, cl it is a clamp around a wire, near when two readings count as the same: so many units apart, or that part of the bigger one.
 A page may add more. Those bring read(B,o), and what they need of: live what it says when there is power, mean(r,o,B) what a reading says, ui(BN,chip) what stands beside its display, bench(BN) buttons, same(r,q) and diff(r,q) for a service call.
 DOK: more things that can be done to a board */
const MF={v:{u:"V",m:"V~",near:[2.5,.06]},o:{u:"Ω",m:"Ω",near:[.3,.12]},a:{u:"A",m:"A~",cl:1,near:[.15,.12]},c:{u:"µF",m:"µF",near:[.4,.04]}},DOK={};
/* one thing done to a board. Boards with another cause get the same during a service call */
function doTo(B,a){const p=a.p&&B.byId(a.p),w=a.w&&B.wires.find(x=>x.id===a.w);switch(a.k){
 case "power":mains(B).forEach(q=>{const s=q.st;s.on=a.v;if(q.type==="panel2")s.on2=a.v;if(a.v){s.trip=s.trip2=false;s.h=s.h2=0}});break;
 case "flip":if(p){const t=T[p.type];if(t.flips)t.flips(p)[a.i||0][1](p,B);else t.flip(p,B)}break;
 case "in":if(p)p.st.in=a.v;break;case "keep":if(p)p.st.keep=a.v;break;case "do":if(p)T[p.type].do[a.i][1](p,B);break;case "set":if(p){if(T[p.type].sets)T[p.type].sets(p,a.s,a.v,B);else p.st[a.s]=a.v}break;
 case "off":if(w)w.off=a.e;break;case "on":if(w)delete w.off;break;default:if(DOK[a.k])DOK[a.k](B,a,p)}B.changed();B.busy=.05}
const num=(x,d=1)=>x.toFixed(d);
const ohmTxt=o=>o==null?["---","Ω"]:o===Infinity?["OL","MΩ"]:o<99.95?[num(o),"Ω"]:o<999.5?[num(o,0),"Ω"]:o<99950?[num(o/1e3,o<9995?2:1),"kΩ"]:o<999500?[num(o/1e3,0),"kΩ"]:[num(o/1e6,2),"MΩ"];
/* one reading on a board: {n: digits, u: unit, x: the bare number, bad: what keeps it from reading} */
function readOn(B,fn,o){if(MF[fn].read)return MF[fn].read(B,o);if(fn==="a"){const w=o.w&&B.wires.find(q=>q.id===o.w);if(!w)return {n:"---",u:"A"};const x=B.amps(w)*(o.wrap||1);return {n:num(x),u:"A",x}}
 const {a,b}=o;if(!a||!b)return {n:"---",u:MF[fn].u};
 if(fn==="v"){const x=B.volts(a,b);return x==null?{n:"---",u:"V"}:{n:num(x),u:"V",x}}
 if(B.hot(a,b))return {n:"----",u:fn==="o"?"Ω":"µF",bad:"live"};
 if(fn==="o"){const x=B.ohms(a,b),[n,u]=ohmTxt(x);return {n,u,x}}
 const c=B.uf(a,b);return !c?{n:"---",u:"µF"}:c.uf==null?{n:"----",u:"µF",bad:c.why}:{n:num(c.uf),u:"µF",x:c.uf}}
/* what every part looked like: for each of them the stretches of time {v what it showed, a from, b to} */
const seeAll=(B,m)=>B.parts.forEach(p=>{const v=T[p.type].vis?T[p.type].vis(p):"";let l=m.get(p.id);if(!l)m.set(p.id,l=[]);const o=l[l.length-1];if(o)o.b=B.simT;if(!o||o.v!==v)l.push({v,a:B.simT,b:B.simT})});
/* something x showed for about a second or more while y showed something else. L: what was done and read. Two boards run in different steps,
 so one may be early or late against the other, the more so the longer nothing was done to it */
const oddOne=(x,y,L,now)=>{const slack=t=>{const e=L.filter(q=>q.a&&q.t<=t+.01).pop();return .7+.06*(t-(e?e.t:0))},last=now-slack(now);
 for(const s of x){if(!s.v)continue;const end=Math.min(s.b,last);let t=s.a;for(const q of y){if(q.v!==s.v||q.b+slack(q.b)<t)continue;if(Math.min(q.a-slack(q.a),end)-t>=.8)break;t=q.b+slack(q.b);if(t>=end)break}
  if(end-t>=.8)return {v:s.v,a:t,b:end}}return null};

/* ---------- for tests and jobs: k is the key of a part, s "key.TERMINAL" ---------- */
const jSet=(B,k,o)=>{Object.assign(B.key(k).st,o);B.changed()},jOn=(B,v=true)=>{mains(B).forEach(p=>{p.st.on=v;if(p.type==="panel2")p.st.on2=v});B.changed()};
const jK=(B,s)=>{const [k,t]=s.split(".");return tkey(B.key(k).id,t)},jG=(B,s)=>B.between(jK(B,s),null),jV=(B,k,a,b)=>vlt(B.v(B.key(k),a,b));
/* what broke or tripped during a test */
const jBad=B=>{const m=B.msgs.find(q=>q[1]==="bad");return m?m[0]:""};
/* somebody holds a button down, or lets go */
const jPush=(B,k,v)=>{B.key(k).st.in=v;B.changed()};

/* ---------- readings, wires and points ---------- */
const mPick=l=>l[Math.floor(Math.random()*l.length)],mRnd=(a,b)=>a+Math.random()*(b-a),/* bare metal and the bars in the panel are ground */
mIs=(B,m,k)=>k==="gnd"?m.some(q=>{const [id,t]=q.split(":"),p=B.byId(id);return p&&(t==="SH"||t==="PE"||/^(panel|line)/.test(p.type)&&/^[GN]$/.test(t))}):m.includes(k);
/* the readings between two points, newest first. A point is "key.TERMINAL" or "gnd" */
const mFind=(B,reads,fn,P,Q,f)=>{const p=P==="gnd"?P:jK(B,P),q=Q==="gnd"?Q:jK(B,Q);return reads.filter(r=>r.fn===fn&&r.x!==undefined&&(mIs(B,r.A,p)&&mIs(B,r.B,q)||mIs(B,r.A,q)&&mIs(B,r.B,p))&&(!f||f(r))).reverse()};
/* nothing else hung on one of the two points, so the ohms are those of the part alone */
const mAlone=(B,k)=>r=>{const id=B.key(k).id+":";return [r.A,r.B].some(m=>m.every(q=>q.startsWith(id)||q[0]==="~"&&m.length===1))};
const mUnplug=(B,l)=>l.split(",").forEach(s=>{const [a,b,e]=s.trim().split(/\s+/),w=mWire(B,a,b);if(w)w.off=e});
const mWire=(B,a,b)=>{const p=jK(B,a),q=jK(B,b);return B.wires.find(w=>{const x=tkey(w.a.p,w.a.t),y=tkey(w.b.p,w.b.t);return x===p&&y===q||x===q&&y===p})};

/* ---------- the boards ---------- */
const WARM=new Map();
/* a board that has had this fault for a while. key null: a healthy one */
function callBoard(c,key,i=0){const id=[c.g,key,i].join();if(!WARM.has(id)){const G=GROUPS[c.g],B=mkBoard();loadSys(B,SYS[G.s]);if(G.set)G.set(B);if(key)CAUSES[G.s][key].f(B,i);B.changed();const W=B.settle(G.pre);if(G.at0)G.at0(W);WARM.set(id,W)}
 const C=WARM.get(id).clone();C.simT=0;C.idle=1;return C}
/* the same system in good order, just switched on */
function callMend(c){const G=GROUPS[c.g],B=mkBoard();loadSys(B,SYS[G.s]);if(G.set)G.set(B);if(G.mend)G.mend(B,c);B.changed();if(G.warm){B.run(G.warm);B.simT=0;B.msgs=[]}return B}
const vary=(s,k)=>CAUSES[s][k].n||1,textOf=(x,i,B,g)=>typeof x==="function"?x(i,B,g):x;
/* what the gauges showed, every few seconds */
const gaugeAt=C=>{const G=GROUPS[C.c.g],t=C.B.simT,l=C.gauge;if(G.see&&(!l.length||t-l[l.length-1].t>=5))l.push({t,v:G.see(C.B).map(q=>q[1])})};

/* ---------- twins ---------- */
/* two readings a learner would call the same */
const sameR=(r,q)=>{if(MF[r.fn].same)return MF[r.fn].same(r,q);if((r.bad||"")!==(q.bad||""))return false;if(r.bad)return true;const a=r.x,b=q.x,big=v=>v>4e6;if(a===undefined||b===undefined)return a===b;if(big(a)||big(b))return big(a)===big(b);const [u,k]=MF[r.fn].near;return Math.abs(a-b)<=Math.max(u*(r.o.wrap||1),k*Math.max(a,b))};
const showR=q=>q.bad==="live"?"live":q.bad==="par"||q.bad==="short"?"nothing the meter can read":`${q.n} ${q.u}`;
/* do all wires lie from terminal to terminal the same way on two boards? */
const sameWires=(X,Y)=>X.wires.length===Y.wires.length&&X.wires.every(w=>{const o=Y.wires.find(q=>q.id===w.id);return o&&["a","b"].every(e=>o[e].p===w[e].p&&o[e].t===w[e].t)});
/* one version of a cause, held against everything the learner did, read and saw. Gives null when it all fits, or the sentence that rules it out */
function twinRun(C,key,i){const B=callBoard(C.c,key,i),saw=new Map(),L=C.acts,now=C.B.simT,see=GROUPS[C.c.g].see,tg=[];let said=null,gi=0,did=0;
 /* the gauges: a pressure may be early or late against the twin's, the more so the longer nothing was done. So it counts as different when it lies outside of everything the twin showed around that time */
 const gauge=end=>{while(!said&&gi<C.gauge.length){const {t,v:w}=C.gauge[gi],a=L.filter(q=>q.a&&q.t<=t+.01).pop(),sl=1.5+.08*(t-(a?a.t:0));if(B.simT<t+sl&&!end)return;gi++;
   const near=tg.filter(q=>Math.abs(q.t-t)<=sl+.5),at=near.reduce((p,q)=>p&&Math.abs(p.t-t)<=Math.abs(q.t-t)?p:q,null);if(!at)continue;
   const k=at.v.findIndex((q,n)=>{const l=near.map(r=>r.v[n][1]),x=Math.min(...l),y=Math.max(...l),d=q[3]||Math.max(8,.18*Math.max(Math.abs(q[1]),Math.abs(w[n])));return w[n]<x-d||w[n]>y+d});
   if(k>=0){const f=at.v[k][2]||psg;said=`${at.v[k][0]}: you saw <b>${f(w[k])}</b>. With that fault it would be <b>${f(at.v[k][1])}</b>.`}}},
  look=()=>{seeAll(B,saw);if(see){tg.push({t:B.simT,v:see(B)});gauge()}},
  to=t=>{while(B.simT<t-1e-6){B.tick(Math.min(B.simT-did<6?.4:1,t-B.simT));look()}};
 /* a wire on the wrong terminal is something you see. Causes with moves put one there, and those with straight can't be it when one sits wrong */
 const Q=CAUSES[C.c.s][key];if((Q.moves||Q.straight)&&!sameWires(B,C.B))return Q.straight?"You can see on the board that two wires have changed places. With that fault every wire would sit on its right terminal.":sameWires(callMend(C.c),C.B)?"You can see on the board that every wire sits on its right terminal.":"You can see on the board which wires sit wrong. With that fault it would be others.";
 B.tick(.01);look();
 /* a reading that stood there for a while has to fit at the end of that time, too (z, see stillSo in wire_bench.js) */
 const R=[];L.forEach(e=>{R.push(e);if(e.z&&e.z.t>e.t+1)R.push(e.z)});R.sort((p,q)=>p.t-q.t);
 for(let n=0;n<R.length&&!said;n++){const e=R[n];if(e.a){to(e.t);doTo(B,e.a);did=e.t;continue}
  /* a reading: the twin may be a second early or late, and more the longer nothing was done. But not across something that was done, nor in the moment after it */
  const r=e.r,pa=R.slice(0,n).reverse().find(q=>q.a),prev=Math.min(e.t,pa?pa.t+.4:0),nx=R.slice(n+1).find(q=>q.a),end=nx?nx.t:now,sl=Math.max(1,.04*(e.t-(pa?pa.t:0)));let ok=false,last=null;
  for(const t of [Math.max(prev,e.t-sl),e.t-sl/2,e.t,Math.min(end,e.t+sl/2),Math.min(end,e.t+sl)]){if(t<B.simT-1e-6)continue;to(t);const q=readOn(B,r.fn,r.o);if(t<=e.t+1e-6||!last)last=q;if(sameR(r,q)){ok=true;break}}
  if(!ok){if(!last)last=readOn(B,r.fn,r.o);if(!sameR(r,last)){const [x,y]=MF[r.fn].diff?MF[r.fn].diff(r,last):[r.s,showR(last)];said=`${r.n}: you read <b>${x}</b>. With that fault it would read <b>${y}</b>.`}}}
 if(!said){to(now);gauge(true)}if(said)return said;
 for(const p of B.parts){const m=C.seen.get(p.id),t=saw.get(p.id);if(!m||!t)continue;const n=p.label||T[p.type].name,x=oddOne(m,t,L,now),y=x?null:oddOne(t,m,L,now);
  if(x){const q=t.find(r=>r.b>=(x.a+x.b)/2)||t[t.length-1];return `${n}: ${x.b<now-1?"you saw":"you see"} “${x.v}”. With that fault ${q.v&&q.v!==x.v?`it would ${x.b<now-1?"have been":"be"} “${q.v}”`:"that wouldn't happen"}.`}
  if(y)return `${n}: with that fault you would ${y.b<now-1?"have seen":"see"} “${y.v}”.`}
 return null}
/* null: this cause fits everything so far. A cause with several versions is out only when all of them are */
async function twinTest(C,key){let out=null;for(let i=0;i<vary(C.c.s,key);i++){const r=twinRun(C,key,i);if(!r)return null;out=out||r;await new Promise(q=>setTimeout(q,0))}return out}
/* the same for the page that shows the call C. It takes a second on a phone: nothing else can be pressed meanwhile (busy), and if the call is another one by then nobody wants the answer any more: null */
async function callAsk(C,o){const J={...C};C.busy=true;try{await new Promise(r=>setTimeout(r,40));const r=await callJudge(J,o);return C.B===J.B&&!C.done?r:null}finally{C.busy=false}}
/* the learner's answer o, held against the readings with a board for each cause (C as in twinTest, opts: the causes to choose from). It counts when they fit no other one:
 {ok:true}, or {no: what rules it out}, or {may: what else it could be} */
const orList=l=>l.length<2?l.join(""):l.slice(0,-1).join(", ")+" or "+l[l.length-1],low1st=s=>/^[A-Z][a-z]/.test(s)?s[0].toLowerCase()+s.slice(1):s;
async function callJudge(C,o){const c=C.c,W=CAUSES[c.s];if(!C.reads.length&&!W[o].sight)return {may:"It could be, but you haven't measured anything yet. Which reading would prove it?"};
 /* the cause that is really there always fits. The others have to be ruled out, the chosen one first */
 const out=o===c.a?null:await twinTest(C,o),oth=[];if(out)return {no:`It can't be that. ${out}`};for(const k of C.opts)if(k!==o&&(k===c.a||!await twinTest(C,k)))oth.push(k);if(!oth.length)return {ok:true};
 return {may:`What you have so far fits it, but it also fits this: ${orList(oth.slice(0,3).map(k=>`<b>${low1st(W[k].t)}</b>`))}${oth.length>3?" and more":""}. What reading would tell them apart?`}}
