/* Pneumatic Builder, content: every ready system and everything to try on it, every build job as given and solved, all 20 layouts
   of the 3-way valve drill with right and wrong answers, every service call, the part cards, saved boards.
   Run from src/dist: node ../tests/testpn.js   (exits 1 on any failure) */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:1400,height:900}}),errs=[];
pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errs.push(m.text())});
await pg.addInitScript(()=>localStorage.setItem('pn-disc','1'));
const url='file://'+process.cwd()+'/fullpneu.html';await pg.goto(url);await pg.waitForTimeout(500);
await pg.evaluate(()=>{__pn.S.paused=true;const strip=s=>String(s).replace(/<[^>]+>/g,'');
 window.F=[];window.ok=(c,m)=>{if(!c)F.push(m)};window.strip=strip;
 window.clean=(s,m)=>ok(!/NaN|undefined|null|\[object|Infinity/.test(s),m+': '+strip(s).slice(0,140))});
const run=async(name,f,arg)=>{const t=Date.now(),r=await pg.evaluate(f,arg);console.log(name.padEnd(34),((Date.now()-t)/1000).toFixed(1)+' s',r||'')};

await run('systems and what to try',()=>{const P=__pn;Object.keys(P.SYS).forEach(k=>{const Y=P.SYS[k],B=P.mkBoard(),rooms=C=>C.ofType('room').map(r=>r.st.T),say=(C,m)=>{clean(Y.tell(C),m);Y.reads(C).forEach(r=>clean(r.join(' '),m));rooms(C).forEach(t=>ok(t>35&&t<100,m+': room '+t))};
  P.loadSys(B,Y);B.run(1800);say(B,k);rooms(B).forEach(t=>ok(t>58&&t<80,`${k}: the room settles at ${t.toFixed(1)}`));
  ok(!P.boardCheck(B).some(x=>x[0]==='bad'),`${k}: its own check finds ${P.boardCheck(B).filter(x=>x[0]==='bad').map(x=>strip(x[1])).join(' | ')}`);
  ok(Y.tries.length>=3,k+': fewer than three things to try');const before=Y.tell(B);
  Y.tries.forEach(([n,w,f])=>{const C=B.clone();f(C);C.run(5400);say(C,`${k} > ${n}`);clean(w,`${k} > ${n}`);ok(Y.tell(C)!==before,`${k} > ${n}: nothing changed`)})})});

await run('build jobs',()=>{const P=__pn;P.JOBS.forEach((J,i)=>{const m=`job ${i+1} ${J.n}`,B=P.mkBoard();clean(J.ask,m);J.hints.forEach(h=>clean(h,m));ok(J.hints.length>=2,m+': fewer than two hints');
  const all=()=>J.tests.map(t=>{const r=t.run(B.clone());clean(r[1],`${m}, ${t.t}`);return r});
  P.jobLoad(B,J);ok(all().some(r=>!r[0]),m+': passes as given');
  P.jobSolve(B,J);B.run(300);all().forEach((r,j)=>ok(r[0],`${m}: solved, but "${J.tests[j].t}" fails: ${strip(r[1])}`))})});

await run('3-way valve drill',()=>{const P=__pn;P.FIGS.forEach((f,i)=>{const other=f.act==='DA'?'RA':'DA',m=`layout ${i} ${f.valve} ${f.eq} ${f.act}`;
  const go=(swap,act)=>{const B=P.mkBoard(),r=P.figBuild(B,f,false),t=q=>swap&&(q==='NO'||q==='NC')?(q==='NO'?'NC':'NO'):q;
   r.sol.forEach(s=>{const [x,y]=s.split(' ').map(q=>q.split('.'));B.join(B.key(x[0]),x[0]==='v'?t(x[1]):x[1],B.key(y[0]),y[0]==='v'?t(y[1]):y[1])});B.key('ts').st.act=act;B.run(300);
   return P.drillTests(f).map(t=>{const r=t.run(B.clone());clean(r[1],m);return r[0]})};
  ok(go(false,f.act).every(Boolean),m+': the right answer fails');
  [[false,other,'the other thermostat'],[true,f.act,'ports swapped'],[true,other,'both wrong']].forEach(([s,a,n])=>ok(go(s,a).some(x=>!x),`${m}: passes with ${n}`))})});

await run('service calls',()=>{const P=__pn;P.CALLS.forEach((c,i)=>{const m=`call ${i} ${c.s}/${c.a}`,W=P.WHY[c.s],B=P.mkBoard();
  ok(c.opts.includes(c.a)&&c.opts.length>=4&&new Set(c.opts).size===c.opts.length,m+': its list of causes');
  P.callLoad(B,c);const there=id=>{let q;if(q=id.match(/^(look|room):(.*)/)){const p=B.key(q[2]);if(p&&q[1]==='look')clean(P.T[p.type].look(p),m);return !!p}const [k,t]=id.replace(/^hiss:/,'').split('.'),p=B.key(k);return !!p&&!!B.def(p,t)};
  c.opts.forEach(o=>{ok(W[o],`${m}: no cause called ${o}`);if(W[o]){W[o].see.forEach(id=>ok(there(id),`${m}: ${o} asks for ${id}`));clean(W[o].sign,m)}});
  c.need.forEach(s=>s.forEach(id=>ok(there(id),`${m}: proof ${id}`)));
  ok(!P.callProved(B,c,[]),m+': proved without a check');c.need.forEach(s=>ok(P.callProved(B,c,s),m+': its own proof does not count'));
  /* the customer has something to complain about, and the repair cures it */
  const fine=P.mkBoard();P.loadSys(fine,P.SYS[c.s]);fine.Tout=B.Tout;fine.run(1800);P.callMend(B,c);[B,fine].map(C=>C.key('ck')).filter(Boolean).forEach(k=>{k.st.occ=false});B.run(10800);fine.run(10800);
  B.ofType('room').forEach(r=>{const g=fine.named(r.label);if(g)ok(Math.abs(g.st.T-r.st.T)<3,`${m}: ${r.label} is ${r.st.T.toFixed(1)} three hours after the repair, a healthy one ${g.st.T.toFixed(1)}`)})});
 return P.CALLS.length+' calls'});

await run('part cards',()=>{const P=__pn;Object.keys(P.T).forEach(t=>{const C=P.CARD[t];ok(C&&C.s,t+': no card');if(!C)return;
  (C.src||[]).forEach(k=>ok(P.PSRC[k],`${t}: no source called ${k}`));
  const code=Object.values(P.T[t]).filter(f=>typeof f==='function').join('\n')+P.simText;(C.faults||[]).forEach(([k])=>ok(code.includes(`"${k}"`),`${t}: the model does not know the fault ${k}`));
  const B=P.mkBoard(),p=B.add(t,100,100);[null,...(C.faults||[]).map(f=>f[0])].forEach(f=>{p.st.fault=f;B.run(60);clean(P.T[t].draw(p,P.V),`${t} drawn with ${f}`);if(P.T[t].look)clean(P.T[t].look(p),`${t} looked at with ${f}`)});
  (P.T[t].settings||[]).forEach(s=>{if(s[2]==='sel')s[3].forEach(o=>{const was=p.st[s[0]];p.st[s[0]]=o[0];B.changed();B.run(30);clean(P.T[t].draw(p,P.V),`${t} ${s[0]} ${o[0]}`);p.st[s[0]]=was})})});return Object.keys(P.T).length+' parts'});

await run('saved boards',old=>{const P=__pn,same=(d,m)=>{const n=d.parts.length,l=d.links.length,C=P.boardRead(d);ok(C&&C.parts.length===n&&C.links.length===l,`${m}: ${C?C.parts.length+' of '+n+' parts, '+C.links.length+' of '+l+' lines':'not read'}`);return C};
  Object.keys(P.SYS).forEach(k=>{const B=P.mkBoard();P.loadSys(B,P.SYS[k]);B.run(600);const C=same(JSON.parse(B.dump()),k);C.run(1200);B.run(1200);const a=B.ofType('room')[0].st.T,b=C.ofType('room')[0].st.T;ok(Math.abs(a-b)<1.5,`${k}: the saved board settles at ${b.toFixed(1)}, the real one at ${a.toFixed(1)}`)});
  /* boards that were saved with the page as it was before December 2026 */
  Object.keys(old).forEach(k=>{const C=same(old[k],'old '+k);C.run(1800);ok(!P.boardCheck(C).some(x=>x[0]==='bad'),`old ${k}: the check finds something wrong`)});
  [null,{},[],{parts:1,links:2},{parts:[{type:'nothing',id:'p1'}],links:[{a:{p:'p1',t:'x'},b:{p:'p2',t:'y'}}]}].forEach((d,i)=>{try{const C=P.boardRead(d);ok(!C||!C.parts.length,'rubbish '+i+' was read')}catch(e){ok(false,'rubbish '+i+': '+e.message)}});
  const C=P.boardRead({parts:[{type:'room',id:'p1',x:0,y:0,label:'<img src=x onerror=1>',st:{T:70}},{type:'tstat',id:'p2',x:1e9,y:-50,label:'a',st:{act:'<b>',sp:NaN}}],links:[]});ok(!/[<>]/.test(C.parts.map(p=>p.label+Object.values(p.st).join('')).join('')),'markup in a saved board gets through');ok(C.parts[1].x<=1600&&C.parts[1].y>=0&&C.parts[1].st.act==='DA'&&isFinite(C.parts[1].st.sp),'a damaged part is not put right')},
 JSON.parse(fs.readFileSync(path.join(__dirname,'pn_old_saves.json'),'utf8')));

/* every address of the page opens without an error and draws numbers */
const pages=await pg.evaluate(()=>[...Object.keys(__pn.SYS).map(k=>'run/'+k),...__pn.JOBS.map((_,i)=>'build/'+(i+1)),...[0,5,10,15].map(i=>'drill/'+i),'calls','own']);
for(const h of pages){await pg.evaluate(h=>{location.hash=h},h);await pg.waitForTimeout(90);await pg.evaluate(h=>{const s=document.getElementById('board').innerHTML;ok(!/NaN|undefined/.test(s),h+': NaN in the drawing');ok(document.getElementById('pan').innerText.length>40,h+': empty panel');clean(document.querySelector('.layout').innerText,h)},h)}
const F=await pg.evaluate(()=>F);F.forEach(f=>console.log('FAIL',f));errs.forEach(e=>console.log('PAGE ERROR',e));
console.log(F.length||errs.length?`${F.length} failures, ${errs.length} page errors`:`all good, ${pages.length} addresses`);await b.close();process.exit(F.length||errs.length?1:0)})();
