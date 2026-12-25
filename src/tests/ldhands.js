/* The hands of the ladder tests: the steps of ld_calls.txt, done with a mouse or a finger. For testld.js (the Ladder Builder) and testwl.js (its lessons).
   CL      the lines of ld_calls.txt: group, cause, version (undefined when every version is proven the same way), steps
   inPage  run in the page once: what the names of points mean on the drawing that lies there now. It wants window.__ld, the page's own or one that looks like it
   hands   (p,n,ok,$) => a function that does one step. p has press, xy, part, btn and txt, n is what a failure is called, $ turns the name of an element of the page into a selector (a lesson has several benches)
   After an operation comes the reading it has to give. Without one any reading will do */
const fs=require('fs');
const CL=fs.readFileSync(__dirname+'/ld_calls.txt','utf8').trim().split('\n').map((l,i)=>{const [h,...st]=l.split('|').map(s=>s.trim()),[g,a,v]=h.split(' ');return {g,a,v:v===undefined?undefined:+v,st,i,n:h}});
/* what the names of points mean on the drawing that lies there now. at: the piece of wire that is broken in this version */
const inPage=()=>{const W=__ld,near=(l,d)=>{for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],s=Math.hypot(b.x-a.x,b.y-a.y);if(d<=s)return {x:a.x+(b.x-a.x)*d/s,y:a.y+(b.y-a.y)*d/s};d-=s}return l[l.length-1]};
 const H=window.__H={at:'',sub:q=>q.replace('@',H.at),loose:()=>W.B.wires.filter(w=>w.off).pop(),
  ends(q){const B=W.B,w=W.pieceAt(B,q),a=W.tkey(w.a.p,w.a.t),b=W.tkey(w.b.p,w.b.t);return (q[0]==='|'||W.jK(B,q)===b)?[b,a,'b','a',w]:[a,b,'a','b',w]},
  key(q){const B=W.B,id=k=>B.key(k).id;if(q==='~')return '~'+H.loose().id;if(q==='gnd')return 'ln:G';if(/^(L1|L2|N)$/.test(q))return 'ln:'+q;if(q==='R')return 'fu:R';if(q==='C')return id('xf')+':C';if(q==='@far')return H.ends(H.at)[1];if(q[0]==='>')return H.ends(H.sub(q.slice(1)))[1];q=H.sub(q);if(q[0]==='|')return H.ends(q)[0];return q==='xf.S1'?id('xf')+':S1':W.jK(B,q)},
  /* where to press for a point, for the end of a piece of wire, for its middle */
  pt(q){const key=H.key(q),u=W.VB.at(key);return {key,x:u.x,y:u.y}},end(q){const e=H.ends(H.sub(q)),l=W.VB.res.get(e[4].id),r=e[2]==='b'?[...l].reverse():l,n=r.slice(1).reduce((s,b,i)=>s+Math.hypot(b.x-r[i].x,b.y-r[i].y),0);return {id:e[4].id,e:e[2],...near(r,Math.min(16,n*.3))}},mid(q){const w=H.ends(H.sub(q))[4];return {id:w.id,...W.VB.mid(w.id)}},
  go(s){const B=W.B;for(let t=0;t<s-1e-6;t+=.25)B.tick(.25)},vis(k){const p=k==='fu'?W.B.byId('fu'):W.B.key(k);return W.T[p.type].vis(p)},see:()=>W.GROUPS[W.S.calls.c.g].see(W.B).map(q=>q[1]),
  fits(w,v,op){return w===undefined||w===null?v!==undefined:w==='OL'?v===Infinity||v>4e6:w[0]==='>'?v>+w.slice(1):w[0]==='<'?v<+w.slice(1):v!==undefined&&Math.abs(v-w)<=Math.max({v:1.5,a:.15,o:.12}[op],{v:.05,a:.07,o:.07}[op]*w)},
  /* waits, as fast as it can count, until something is there. Gives the seconds it took */
  when(q){const mx=+q[q.length-1],t0=W.B.simT,ok=()=>q[1]==='see'?H.vis(q[2]).includes(q[3].replace(/_/g,' ')):q[1]==='gauge'?H.fits(q[3],H.see()[+q[2]],'v'):H.fits(q[4],W.readOn(W.B,q[1],{a:H.key(q[2]),b:H.key(q[3])}).x,q[1]);while(!ok()&&W.B.simT<t0+mx)H.go(.5);return ok()?W.B.simT-t0:-1}}};
/* one step of such a line, with the mouse or a finger */
const hands=(p,n,ok,$=s=>s)=>{let hold=0;const part=async k=>p.press(await p.xy(await p.part(await p.evaluate(k=>__ld.B.key(k).id,k)))),fn=async f=>{if(await p.evaluate(()=>__ld.MT.fn)!==f)await p.btn($(`#mtr [data-fn="${f}"]`))},st=(k,s)=>p.evaluate(([k,s])=>__ld.B.key(k).st[s],[k,s]),power=on=>p.evaluate(on=>__ld.B.byId('ln').st.on===on,on),shut=async()=>{if(await p.evaluate(s=>!document.querySelector(s).hidden,$('#sheet')))await p.btn($('#sheetX'))};
 const read=()=>p.evaluate(()=>{const r=__ld.S.calls.reads.slice(-1)[0];return r&&{x:r.x===Infinity?'OL':r.x,s:r.s,n:r.n}}),num=r=>r&&r.x==='OL'?Infinity:r&&r.x,fits=(w,v,op)=>p.evaluate(([w,v,op])=>__H.fits(w,v==='OL'?Infinity:v,op),[w,v===Infinity?'OL':v,op]);
 return async x=>{const q=x.split(/\s+/),op=q[0];
  if(op==='off'||op==='on'){await p.btn($('#power'));ok(await power(op==='on'),`${n}: the power doesn't go ${op}`);await p.evaluate(()=>__H.go(.6))}
  else if(op==='wait')await p.evaluate(s=>__H.go(s),+q[1]);
  else if(op==='pull'){if(await p.evaluate(()=>!!__H.loose()))await p.btn($('#pull'));await p.btn($('#pull'));const e=await p.evaluate(q=>__H.end(q),q[1]);await p.press(await p.xy(e));const o=await p.evaluate(id=>__ld.B.wires.find(w=>w.id===id).off,e.id);ok(o===e.e,`${n}: "${x}" takes off ${o||'nothing'} (${await p.txt($('#say'))})`)}
  else if(op==='back'){await p.btn($('#pull'));ok(await p.evaluate(()=>!__H.loose()),`${n}: the wire doesn't go back`)}
  else if(op==='do'){await part(q[1]);await p.btn($(`#sheet [data-a="doP"][data-i="${q[2]}"]`));await shut();await p.evaluate(()=>__H.go(.6))}
  else if(op==='flip'){const a=await p.evaluate(k=>__H.vis(k),q[1]);await part(q[1]);ok(await p.evaluate(k=>__H.vis(k),q[1])!==a,`${n}: a press on ${q[1]} doesn't switch it`)}
  else if(op==='set'){for(let i=0;i<30&&await p.evaluate(()=>__ld.LC(__ld.B).th.st.sp)!==+q[3];i++)await p.btn($(`#pan [data-a="thStep"][data-v="${await p.evaluate(()=>__ld.LC(__ld.B).th.st.sp)<+q[3]?1:-1}"]`));ok(await p.evaluate(()=>__ld.LC(__ld.B).th.st.sp)===+q[3],`${n}: the thermostat can't be set to ${q[3]}`)}
  else if(op==='hold'){/* in turns: from the offer that comes when it is held for a while, and from its card */if(hold++%2){await p.press(await p.xy(await p.part(await p.evaluate(k=>__ld.B.key(k).id,q[1]))),40);await p.waitForTimeout(500);await p.evaluate(k=>__ld.openCard({p:__ld.B.key(k)}),q[1]);await p.btn($('#sheet [data-a="keepP"]'));await shut()}
   else{await p.press(await p.xy(await p.part(await p.evaluate(k=>__ld.B.key(k).id,q[1]))),1600);ok(/can stay pressed/.test(await p.txt($('#say'))),`${n}: nobody offers to keep ${q[1]} pressed: ${await p.txt($('#say'))}`);await p.btn($('#say button'))}ok(await st(q[1],'in'),`${n}: ${q[1]} doesn't stay pressed`);await p.evaluate(()=>__H.go(.6))}
  else if(op==='let'){await part(q[1]);await p.waitForTimeout(450);ok(!await st(q[1],'in'),`${n}: ${q[1]} doesn't come out again`)}
  else if(op==='tap'){await part(q[1]);await p.waitForTimeout(450)}
  else if(op==='see'){const v=await p.evaluate(k=>__H.vis(k),q[1]);ok(v.includes(q[2].replace(/_/g,' ')),`${n}: "${x}" looks like "${v}"`)}
  else if(op==='gauge'){const v=(await p.evaluate(()=>__H.see()))[+q[1]],w=q[2];ok(w[0]==='>'?v>+w.slice(1):w[0]==='<'?v<+w.slice(1):Math.abs(v-w)<=.03+.03*w,`${n}: "${x}" shows ${v}`)}
  else if(op==='when'){const t=await p.evaluate(q=>__H.when(q),q);ok(t>=0,`${n}: "${x}" doesn't happen`)}
  else if(op==='a'){await fn('a');const w=await p.evaluate(q=>__H.mid(q),q[1]);await p.press(await p.xy(w));ok(await p.evaluate(id=>__ld.U.clamp&&__ld.U.clamp.w===id,w.id),`${n}: "${x}": the clamp sits on another line`);const r=await read();ok(r&&await fits(q[2],num(r),'a'),`${n}: "${x}" reads ${r&&r.s}`)}
  else{await fn(op);let w=q[3];await p.btn($('#mtr [data-lead="a"]'));for(const [k,s] of [['a',q[1]],['b',q[2]]]){const u=await p.evaluate(q=>__H.pt(q),s);await p.press(await p.xy(u));const g=await p.evaluate(k=>__ld.U.probes[k],k);ok(g===u.key||await p.evaluate(([a,b])=>{const N=__ld.B.nets().net;return N.get(a)===N.get(b)&&N.get(a)!=null},[g,u.key]),`${n}: "${x}": the ${k==='a'?'black':'red'} lead lands on ${g}, not on ${u.key}`)}
   if(w==='full')w=await p.evaluate(q=>{const W=__ld,k=__H.key(q),p=W.B.byId(k.split(':')[0]),f=p&&(p.type==='jn'?p.at:W.dFind(W.B,p.id));return String(p&&p.type==='fu'||f&&W.B.doc.rungs[f.r].s==='lo'?26.5:W.B.doc.v)},q[1]);const r=await read();ok(r&&await fits(w,num(r),op),`${n}: "${x}" reads ${r&&r.s} (${r&&r.n})`)}}};
module.exports={CL,inPage,hands};
