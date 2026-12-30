/* ============ 3-PHASE and MOTORS PAGE: what the tests of a build job do and say ============ (small helpers for one part are in wire_tools.js) */
/* three legs at once: "a.L b.L" is a.L1 b.L1, a.L2 b.L2, a.L3 b.L3 */
const j3=(s,c="br or ye")=>s.split(",").map(q=>{const [a,b]=q.trim().split(" ");return c.split(" ").map((k,i)=>`${a+(i+1)} ${b+(i+1)} ${k}\n`).join("")}).join(""),j3l=s=>j3(s).trim().split("\n");
/* a finger on a button for half a second, then t seconds */
const jTap=(B,b,t=1,k="st")=>{B.key(k).st.in=b;B.changed();B.run(.5);B.key(k).st.in=false;B.changed();if(t)B.run(t)};
const jIn=(B,k="cc")=>shut3(B.key(k)),jW=(B,k="mo")=>(B.key(k).st.w||0)*(B.key(k).st.ar||1),jAnd=l=>l.length<2?l.join(""):l.slice(0,-1).join(", ")+" and "+l[l.length-1];
/* volts between the three legs at three terminals of a part */
const jLegs=(B,k,l)=>[[0,1],[1,2],[2,0]].map(([a,b])=>B.v(B.key(k),l[a],l[b])),jLegT=(l,v)=>[[0,1],[1,2],[2,0]].map(([a,b],i)=>`${l[a]}-${l[b]} ${vlt(v[i])}`).join(", ");
/* what is wrong with a motor that should be running now, or nothing */
const jMot=(B,{k="mo",ol="ol",n="The motor",back,cc="cc"}={})=>{const p=B.key(k),s=p.st,w=jW(B,k),t=jBad(B),L=T[p.type].pt.slice(0,3),off=L.filter(q=>!B.isWired(p,q)),h=ol?legA(B,ol):[1,1,1];
 if(t)return t;if(cc&&!jIn(B,cc)){const w=B.msgs.filter(q=>q[1]==="warn").pop();return w?w[0]:`${B.key(cc).label} doesn't stay in. Its coil gets ${jV(B,cc,"A1","A2")}.`}if(off.length)return `Nothing is wired to ${jAnd(off)} of the motor yet.`;
 if(s.hum)return `${n} only hums at ${amp(Math.max(...h))} and doesn't turn. Between its leads: ${jLegT(L,jLegs(B,k,L))}.`;if(Math.abs(w)<.45)return `${n} doesn't get going. Between its leads: ${jLegT(L,jLegs(B,k,L))}.`;
 if(w<0!==!!back)return `${n} turns ${w<0?"backward":"forward"}. ${back?"Backward":"Forward"} is what it should do: any two of its three legs have to change places.`;
 return Math.min(...h)<Math.max(...h)*.6?`${n} runs, but the heaters of ${ol==="ol"?"the overload relay":B.key(ol).label} carry ${amps3(h)}. A leg that goes around its heater isn't protected.`:""};
/* how often a contactor changes its mind within t seconds */
const jFlips=(B,cc,t)=>{let n=0,was=jIn(B,cc);for(let i=0;i<t/.03;i++){B.run(.03);const x=jIn(B,cc);if(x!==was)n++;was=x}return n};
const jRun=(B,k="mo",ol="ol")=>`${Math.round(Math.abs(jW(B,k))*1800).toLocaleString("en-US")} rpm and ${amps3(legA(B,ol))} in the three legs`;
/* a rotor that can't turn: the relay has to open the contactor, and nothing may burn */
const jJam=(B,{k="mo",ol="ol",cc="cc",go=B=>jTap(B,"start",0),n="The motor"}={})=>{jOn(B);B.key(k).st.stuck=true;go(B);B.run(1);const a=Math.max(...legA(B,ol)),t=jBad(B);if(t)return [false,t];if(!jIn(B,cc))return [false,`${B.key(cc).label} doesn't pull in, so there is nothing to protect yet.`];if(a<1)return [false,"No current runs through the overload relay."];if(a<4*B.key(ol).st.dial)return [false,`The blocked motor draws only ${amp(a)}. About seven times its nameplate amps would be right, so something is wrong with its connections.`];
 let s=1;while(s<60&&!B.key(ol).st.trip){B.run(1);s++}if(!B.key(ol).st.trip)return [false,jBad(B)||"The overload relay never trips: the motor's current doesn't go through all of its heaters."];B.run(.4);return jIn(B,cc)?[false,`The relay tripped after ${s} seconds, but the contactor stays in. Its contact 95-96 has to be in the coil's circuit.`]:[true,`${amp(a)} through the heaters. After ${s} seconds the relay trips and the contactor lets go.`]};
const jDead=(B,k,l,what)=>{const g=Math.max(...l.map(t=>jG(B,k+"."+t)));return g>30?`${what} still has ${Math.round(g)} V to ground.`:""};
/* the nine leads of a motor on a 480 V or a 240 V service. ok: they are joined as they should be, free: some have no wire yet, w: what is wrong */
const j9Net=(B,v)=>{const p=B.key("mo"),N=t=>B.netOf(p,"T"+t),J=(...l)=>l.every(t=>N(t)===N(l[0])),free=[1,2,3,4,5,6,7,8,9].filter(t=>!B.isWired(p,"T"+t));if(free.length)return {free:`${jAnd(free.map(t=>"T"+t))} of the motor ${free.length>1?"are":"is"} still free. All nine leads have to go somewhere.`};
 const line=[1,2,3].every(t=>N(t)!==N(t%3+1)),hi=line&&J(4,7)&&J(5,8)&&J(6,9)&&!J(4,5)&&!J(5,6)&&!J(4,6),lo=line&&J(1,7)&&J(2,8)&&J(3,9)&&J(4,5,6)&&!J(1,4);if(v>300?hi:lo)return {ok:true};
 return {w:v>300?lo?"These are the connections for 230 V, with the halves side by side. On 480 V each half gets twice the volts it is made for.":([4,5,6].filter(t=>!J(t,t+3)).map(t=>`T${t} belongs with T${t+3}.`)[0]||"Some leads are joined that shouldn't be."):hi?"These are the connections for 460 V, with the halves one behind the other. On 240 V each half gets half its volts, and the motor has a quarter of its torque.":([1,2,3].filter(t=>!J(t,t+6)).map(t=>`T${t+6} belongs on the same leg as T${t}.`)[0]||(J(4,5,6)?"Some leads are joined that shouldn't be.":"T4, T5 and T6 belong together, and nowhere else."))}};
/* ---------- what the meter exercises ask about the readings ---------- */
/* has the pair of points been measured? all: how many of the pairs */
const mGot=(B,r,fn,a,b,f)=>mFind(B,r,fn,a,b,f).length>0,mPairs=(B,r,fn,l,f)=>l.filter(([a,b])=>mGot(B,r,fn,a,b,f)).length;
const LL3=k=>[[k+"1",k+"2"],[k+"2",k+"3"],[k+"3",k+"1"]],mean3=l=>(l[0]+l[1]+l[2])/3,/* the newest amps in leg n, in any wire at the terminals l where nothing but this leg goes through */
mLeg=(B,r,l,n,f)=>{const w=l.flatMap(s=>{const [k,t]=s.split(".");return B.wiresAt(B.key(k),t+n).map(q=>q.id)});return r.filter(q=>q.fn==="a"&&q.x!==undefined&&w.includes(q.w)&&(!f||f(q))).pop()};
