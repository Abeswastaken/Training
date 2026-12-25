/* Ladder Builder, the page itself, with real presses (100 ms, while everything moves) and real touches: the ready ladders and what they do when their parts are pressed,
   the reading practice, all drawing jobs drawn by hand, service calls from start to end, my own ladder with file, link and undo, a phone.
   Run from src/dist: node ../tests/testld.js [part [which]]   parts: run read build own call phone   (exits 1 on any failure) */
const {chromium}=require('playwright');
const only=process.argv[2],one=process.argv[3],url='file://'+process.cwd()+'/fullladder.html',fails=[],ok=(c,m)=>{if(!c)fails.push(m);return c};
(async()=>{const b=await chromium.launch();
const open=async(hash,o={})=>{const hs=hash.slice(0,16),ctx=await b.newContext({viewport:{width:o.w||1440,height:o.h||900},hasTouch:!!o.touch,acceptDownloads:true}),p=await ctx.newPage();
 p.on('pageerror',e=>fails.push(`${hs}: page error: ${e.message}`));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))fails.push(`${hs}: page error: ${m.text()}`)});
 await p.addInitScript(s=>{try{localStorage.setItem('ld-disc','1');if(s&&!localStorage.getItem(s[0]))localStorage.setItem(s[0],s[1])}catch(e){}},o.ls);await p.goto(url+'#'+hash);await p.waitForFunction(()=>window.__ld&&__ld.B.doc,null,{timeout:15000});await p.waitForTimeout(400);
 const cdp=o.touch?await ctx.newCDPSession(p):null,T=(type,l)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:l.map(([x,y])=>({x,y}))});
 /* a point of the drawing on the screen, with the page scrolled so that nothing lies over it */
 const at=u=>p.evaluate(u=>{const Z=__ld.ZB,r=document.getElementById('board').getBoundingClientRect();return [r.left+(u.x-Z.box.x)*Z.s,r.top+(u.y-Z.box.y)*Z.s]},u);
 const low=()=>p.evaluate(()=>{const k=document.getElementById('dock'),r=k.getBoundingClientRect(),c=getComputedStyle(k);return c.position==='sticky'&&r.height?innerHeight-r.height:innerHeight-(innerWidth>=1000?70:0)});
 const still=async()=>{let y=-1;for(let i=0;i<40;i++){const n=await p.evaluate(()=>scrollY);if(n===y)return;y=n;await p.waitForTimeout(50)}};
 p.xy=async u=>{await still();let q=await at(u);const l=await low();if(q[1]<50||q[1]>l-24){await p.evaluate(([y,l])=>scrollBy(0,y-l*.5),[q[1],l]);await p.waitForTimeout(60);q=await at(u)}return q};
 p.press=async([x,y],ms=100)=>{if(cdp){await T('touchStart',[[x,y]]);await p.waitForTimeout(ms);await T('touchEnd',[])}else{await p.mouse.move(x,y);await p.mouse.down();await p.waitForTimeout(ms);await p.mouse.up()}await p.waitForTimeout(90)};
 p.drag=async(a,z)=>{const n=8,q=i=>[a[0]+(z[0]-a[0])*i/n,a[1]+(z[1]-a[1])*i/n];if(cdp){await T('touchStart',[a]);for(let i=1;i<=n;i++){await T('touchMove',[q(i)]);await p.waitForTimeout(16)}await T('touchEnd',[])}else{await p.mouse.move(...a);await p.mouse.down();for(let i=1;i<=n;i++){await p.mouse.move(...q(i));await p.waitForTimeout(16)}await p.mouse.up()}await p.waitForTimeout(380)};
 p.btn=async(sel,ms=100)=>{const e=await p.$(sel);if(!ok(e,`${hs}: no button ${sel}`))return false;await e.scrollIntoViewIfNeeded();await still();const r=await e.boundingBox();if(!ok(r,`${hs}: hidden button ${sel}`))return false;await p.press([r.x+r.width/2,r.y+r.height/2],ms);return true};
 p.txt=sel=>p.evaluate(s=>{const e=document.querySelector(s);return e&&!e.hidden?e.innerText.replace(/\u00a0/g,' '):''},sel);
 p.until=async(f,m,ms=9000,arg=null)=>{try{await p.waitForFunction(f,arg,{timeout:ms,polling:100});return true}catch(e){fails.push(m);return false}};
 /* the middle of a part, and of an empty place */
 p.part=id=>p.evaluate(id=>{const W=__ld,q=W.B.byId(id),b=q&&W.VB.boxOf(q);return b&&{x:b.x+b.w/2,y:b.y+b.h/2}},id);
 p.slot=(s,par)=>p.evaluate(([s,par])=>{const b=__ld.VB.slotBox({...s,par});return {x:b.x+b.w/2,y:b.y+b.h/2}},[s,par?1:0]);
 p.where=id=>p.evaluate(id=>__ld.dFind(__ld.B,id),id);p.fing=!!cdp;return p};
const PARTS=[],part=(name,f)=>{if(!only||only===name)PARTS.push([name,f])};

/* ---------- drawing jobs: every one is drawn by hand, line by line, with the branches pulled to their length ---------- */
/* the n-th line of a side of the drawing. An empty one always stands at the end */
const lineNo=(p,s,n)=>p.evaluate(([s,n])=>__ld.B.doc.rungs.map((g,i)=>i).filter(i=>__ld.B.doc.rungs[i].s===s)[n],[s,n]);
const rowOf=(p,r,k,s)=>p.evaluate(([r,k,s])=>__ld.dRow(__ld.B.doc,r,k)[s],[r,k,s]);
/* puts one part into an empty place or beside another part: chosen first, dragged, or the place first, in turns. One that is on the paper already is dragged, or on a phone moved with its button */
const mkPut=(p,name)=>{let n=0;return async(id,s,par)=>{const w=par?n++%2:n++%3,here=await p.where(id);if(here&&!par&&here.r===s.r&&here.k===s.k&&here.x===s.x)return;const place=async()=>p.xy(await p.slot(s,par));
 if(here&&!p.fing)await p.drag(await p.xy(await p.part(id)),await place());
 else if(here){await p.press(await p.xy(await p.part(id)));await p.btn('#tray [data-a="penMove"]');await p.press(await place())}
 else if(w===1&&!p.fing){await (await p.$(`.trC[data-p="${id}"]`)).scrollIntoViewIfNeeded();const z=await place(),r=await (await p.$(`.trC[data-p="${id}"]`)).boundingBox();await p.drag([r.x+r.width/2,r.y+r.height/2],z)}
 else if(w===2){await p.press(await place());ok(/Which one/.test(await p.txt(p.fing?'#tray':'#trayP')),`${name}: an empty place doesn't ask for its part`);await p.btn(`.trC[data-p="${id}"]`)}
 else{await p.btn(`.trC[data-p="${id}"]`);await p.press(await place())}
 const q=await p.where(id);ok(q&&q.r===s.r&&q.x===s.x,`${name}: ${id} should be at ${JSON.stringify(s)}${par?' beside':''}, but is at ${JSON.stringify(q)}`)}};
/* pulls one end of a branch to another place. The part on it is chosen first, so that the ends show */
async function pullEnd(p,name,id,r,k,side,want){const now=await rowOf(p,r,k,side);if(now===want)return;if(await p.evaluate(()=>__ld.U.sel)!==id)await p.press(await p.xy(await p.part(id)));
 const [a,z]=await p.evaluate(([r,k,a,z])=>{const G=__ld.VB.geo(),y=G.y(r,k);return [{x:G.x(a),y},{x:G.x(z),y}]},[r,k,now,want]),A=await p.xy(a);await p.drag(A,await p.xy(z));ok(await rowOf(p,r,k,side)===want,`${name}: the end of a branch doesn't go from ${now} to ${want}`)}
/* draws what C.doc.rungs says */
async function drawIt(p,name,sol,given){const put=mkPut(p,name),cnt={hi:0,lo:0};
 for(const g of sol){const r=await lineNo(p,g.s,cnt[g.s]++),all=[...g.c,...g.b.flatMap(q=>q.c)].filter(Boolean);if(all.every(id=>given.includes(id)))continue;
  for(let x=0;x<g.c.length;x++)if(g.c[x])await put(g.c[x],{r,k:-1,x});
  const num=new Map([[-1,-1]]);for(let j=0;j<g.b.length;j++){const w=g.b[j],up=w.p<0?{f:0,c:g.c}:g.b[w.p];
   /* beside a part of the row it hangs on, then its ends, then the rest */
   const x0=[...Array(w.t-w.f)].map((_,n)=>w.f+n).find(x=>up.c[x-up.f]),first=w.c.findIndex(Boolean)+w.f,id=w.c[first-w.f];if(!ok(x0!==undefined,`${name}: a branch around nothing`))continue;
   await put(id,{r,k:num.get(w.p),x:x0},true);const q=await p.where(id);if(!q||q.k<0)return;num.set(j,q.k);
   await pullEnd(p,name,id,r,q.k,'f',w.f);await pullEnd(p,name,id,r,q.k,'t',w.t);
   if(first!==x0)await put(id,{r,k:q.k,x:first});for(let x=first+1;x<w.t;x++)if(w.c[x-w.f])await put(w.c[x-w.f],{r,k:q.k,x})}}}
const NJ=15;
async function doJob(p,i){const name=`job ${i+1}`,sol=await p.evaluate(i=>{const W=__ld,C=W.jobLoad(W.mkBoard(),W.JOBS[i],true);return C.doc.rungs.filter(g=>g.c.some(Boolean)||g.b.length)},i),given=await p.evaluate(()=>__ld.B.parts.filter(q=>q.given).map(q=>q.id));
 if(await p.evaluate(i=>!!__ld.JOBS[i].fix,i)){/* one to put right: all that may be moved comes off and is drawn again */
  const ids=await p.evaluate(()=>__ld.B.parts.filter(q=>!q.given&&__ld.T[q.type].cat&&q.type!=='fu'&&__ld.dFind(__ld.B,q.id)).map(q=>q.id));for(const id of ids){await p.press(await p.xy(await p.part(id)));await p.btn((p.fing?'#tray':'#trayP')+' [data-a="penOff"]')}
  ok((await p.$$('.trC')).length===ids.length,`${name}: not all parts came off`)}
 await drawIt(p,name,sol,given);ok(!(await p.$('.trC')),`${name}: parts are left over`);
 await p.btn(p.fing?'#tray [data-a="test"]':'#pan [data-a="test"]');await p.until(()=>document.querySelector('#out .resG,#out .resB'),`${name}: the tests don't end`,30000);const t=await p.txt('#out');ok(/It works/.test(t),`${name}: drawn right, but: ${t.replace(/\n+/g,' | ').slice(0,700)}`);
 ok(await p.evaluate(i=>JSON.parse(localStorage.getItem('ld-done')||'[]').includes(i),i),`${name}: not ticked`);if(process.env.PIC)await p.screenshot({path:`${process.env.PIC}job${i+1}${p.fing?'p':''}.png`})}
for(let h=0;h<3;h++)part('build',async()=>{const p=await open('build/'+(h+1));let n=0;for(let i=h;i<NJ;i+=3){if(one&&+one!==i+1)continue;await p.btn(`#nav [data-i="${i}"]`);await p.waitForTimeout(150);await doJob(p,i);n++}await p.context().close();return `${n} jobs drawn by hand`});

const t0=Date.now(),out=[];let next=0;
await Promise.all([0,1,2].map(async()=>{while(next<PARTS.length){const i=next++,[n,f]=PARTS[i];try{out[i]=n+': '+await f()}catch(e){fails.push(`${n}: ${process.env.STACK?e.stack:e.message.split('\n').slice(0,3).join(' ')}`);out[i]=n+': stopped'}}}));
console.log(out.join('\n'));console.log(`${((Date.now()-t0)/1000).toFixed(0)} s, ${fails.length} failures`);[...new Set(fails)].slice(0,40).forEach(f=>console.log(' -',f));await b.close();process.exit(fails.length?1:0)})();
