/* Ladder Builder, the page itself, with real presses (100 ms, while everything moves) and real touches: the ready ladders and what they do when their parts are pressed,
   the reading practice, all drawing jobs drawn by hand, service calls from start to end, my own ladder with file, link and undo, a phone.
   Run from src/dist: node ../tests/testld.js [part [which]]   parts: run read build own call phone   (exits 1 on any failure) */
const {chromium}=require('playwright'),fs=require('fs');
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
 /* the place is looked up last: a button may have been written again since */
 p.btn=async(sel,ms=100)=>{/* the page may still be scrolling by itself, and what was in sight can be gone when it stands still */
  const at=()=>p.evaluate(sel=>{const e=[...document.querySelectorAll(sel)].find(e=>e.offsetParent||e.getClientRects().length);if(!e)return null;const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,h=document.elementFromPoint(x,y),on=!!h&&(h===e||e.contains(h));if(!on)e.scrollIntoView({block:'center'});return {x,y,on}},sel);let r=null;
  for(let i=0;i<6;i++){await still();r=await at();if(!ok(r,`${hs}: no button ${sel}`))return false;if(r.on)break}await p.press([r.x,r.y],ms);return true};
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
   /* where one lies under it already, the new one goes beside that one: the same two points */
   const k=await p.evaluate(([r,k,x])=>{const W=__ld,l=W.VB.slots(),d=W.B.doc;while(!l.some(s=>s.par&&s.r===r&&s.k===k&&s.x===x)){const n=d.rungs[r].b.findIndex(q=>q.p===k&&q.f<=x&&q.t>x&&q.c[x-q.f]);if(n<0)return null;k=n}return k},[r,num.get(w.p),x0]);if(!ok(k!==null,`${name}: no place beside the part at ${x0} of line ${r}`))return;
   await put(id,{r,k,x:x0},true);const q=await p.where(id);if(!q||q.k<0)return;num.set(j,q.k);
   await pullEnd(p,name,id,r,q.k,'f',w.f);await pullEnd(p,name,id,r,q.k,'t',w.t);
   if(first!==x0)await put(id,{r,k:q.k,x:first});for(let x=first+1;x<w.t;x++)if(w.c[x-w.f])await put(w.c[x-w.f],{r,k:q.k,x})}}}
const NJ=15;
async function doJob(p,i){const name=`job ${i+1}`,sol=await p.evaluate(i=>{const W=__ld,C=W.jobLoad(W.mkBoard(),W.JOBS[i],true);return C.doc.rungs.filter(g=>g.c.some(Boolean)||g.b.length)},i),given=await p.evaluate(()=>__ld.B.parts.filter(q=>q.given).map(q=>q.id));
 if(await p.evaluate(i=>!!__ld.JOBS[i].fix,i)){/* one to put right: all that may be moved comes off and is drawn again */
  const ids=await p.evaluate(()=>__ld.B.parts.filter(q=>!q.given&&__ld.T[q.type].cat&&q.type!=='fu'&&__ld.dFind(__ld.B,q.id)).map(q=>q.id));for(const id of ids){await p.press(await p.xy(await p.part(id)));await p.btn('#tray [data-a="penOff"]')}
  ok((await p.$$('.trC')).length===ids.length,`${name}: not all parts came off`)}
 await drawIt(p,name,sol,given);ok(!(await p.$('.trC')),`${name}: parts are left over`);
 await p.btn(p.fing?'#tray [data-a="test"]':'#pan [data-a="test"]');await p.until(()=>document.querySelector('#out .resG,#out .resB'),`${name}: the tests don't end`,30000);const t=await p.txt('#out');ok(/It works/.test(t),`${name}: drawn right, but: ${t.replace(/\n+/g,' | ').slice(0,700)}`);
 ok(await p.evaluate(i=>JSON.parse(localStorage.getItem('ld-done')||'[]').includes(i),i),`${name}: not ticked`);if(process.env.PIC)await p.screenshot({path:`${process.env.PIC}job${i+1}${p.fing?'p':''}.png`})}
for(let h=0;h<3;h++)part('build',async()=>{const p=await open('build/'+(h+1));let n=0;for(let i=h;i<NJ;i+=3){if(one&&!one.split(',').includes(String(i+1)))continue;await p.btn(`#nav [data-i="${i}"]`);await p.waitForTimeout(150);await doJob(p,i);n++}await p.context().close();return `${n} jobs drawn by hand`});
for(const l of [[2,5,9],[3,11,13]])part('phone',async()=>{const p=await open('build/'+(l[0]+1),{w:390,h:844,touch:true});for(const i of l){if(one&&!one.split(',').includes(String(i+1)))continue;await p.btn(`#nav [data-i="${i}"]`);await p.waitForTimeout(400);await doJob(p,i)}await p.context().close();return `jobs ${l.map(i=>i+1)} drawn with a finger`});

/* ---------- my own ladder ---------- */
const OLD='{"v":2,"rungs":[{"n":8,"cells":[{"id":"e3","k":"pbnc","st":{}},{"id":"e4","k":"pbno","st":{}},null,{"id":"e5","k":"ol","st":{},"tag":"MTR1"},null,null,null,{"id":"e1","k":"mcoil","st":{},"tag":"M1"}],"br":[{"from":1,"to":1,"cells":[null,{"id":"e6","k":"no","st":{},"tag":"M1"}]}]},{"n":8,"cells":[{"id":"e7","k":"no","st":{},"tag":"M1"},null,null,null,null,null,null,{"id":"e2","k":"motor","st":{},"tag":"MTR1"}],"br":[]}]}';
const labels=p=>p.evaluate(()=>__ld.B.parts.filter(q=>__ld.T[q.type].cat&&q.type!=='fu').map(q=>q.type+' '+q.label).join(', ')),slim=p=>p.evaluate(()=>JSON.stringify(__ld.ladSlim(__ld.S.own.B)));
/* type, place, [beside], the kind it stands under in the list or a word to look for */
const STARTER=[['pbnc',0,0,0,0],['pbno',0,1,0,'start'],['mcoil',0,4,0,2],['no',0,1,1,3],['ol',0,5,0,7],['no',1,0,0,3],['olh',1,1,0,'overload'],['pump',1,5,0,4]];
async function ownDraw(p,name){const list=p.fing?'#sheet':'#pan';
 for(const [t,r,x,par,where] of STARTER){const place=async()=>p.press(await p.xy(await p.slot({r,k:-1,x},par)));
  if(p.fing){if(par){await p.press(await p.xy(await p.part(await p.evaluate(([r,x])=>__ld.B.doc.rungs[r].c[x],[r,x]))));await p.btn('#tray [data-a="penBeside"]')}else await place();if(!ok(await p.$('#sheet #find'),`${name}: a tap on an empty place doesn't open the list`))return}
  if(typeof where==='number')await p.btn(`${list} #cats [data-i="${where}"]`);else{await p.fill(`${list} #find`,where);await p.waitForTimeout(80)}
  if(!await p.btn(`${list} .palB[data-v="${t}"]`))return;if(!p.fing)await place();if(typeof where!=='number'&&!p.fing)await p.fill(`${list} #find`,'');
  ok(await p.evaluate(([t,r,x])=>{const W=__ld;return W.B.parts.some(q=>{const f=q.type===t&&W.dFind(W.B,q.id);return f&&f.r===r&&f.x===x})},[t,r,x]),`${name}: ${t} is not at line ${r}, place ${x}`)}
 const l=await labels(p);ok(l==='pbnc STOP, pbno START, mcoil M, no M, ol OL, no M, olh OL, pump PUMP',`${name}: the names are ${l}`)}
part('own',async()=>{const p=await open('own'),n='my ladder';ok(/paper is empty/.test(await p.txt('#tell')),`${n}: no word about the empty paper`);
 await p.fill('#find','xyzq');await p.waitForTimeout(60);ok(/No part is called that/.test(await p.txt('#palL')),`${n}: a search for nonsense says nothing`);await p.fill('#find','');await ownDraw(p,n);
 /* the coil gets a name: its contacts go along */
 await p.press(await p.xy(await p.part(await p.evaluate(()=>__ld.B.parts.find(q=>q.type==='mcoil').id))));await p.fill('#tray [data-name]','P1');await p.waitForTimeout(80);ok(/mcoil P1, no P1, ol OL, no P1/.test(await labels(p)),`${n}: the contacts don't follow their coil: ${await labels(p)}`);
 /* it runs */
 await p.btn('#tools [data-tool="meter"]');const on=()=>p.evaluate(()=>__ld.B.parts.find(q=>q.type==='pump').st.w>.5),push=async t=>p.press(await p.xy(await p.part(await p.evaluate(t=>__ld.B.parts.find(q=>q.type===t).id,t))),300);
 await push('pbno');await p.waitForTimeout(1500);ok(await on(),`${n}: the pump doesn't run after START`);await push('pbnc');await p.waitForTimeout(3500);ok(!await on(),`${n}: the pump runs on after STOP`);
 await p.btn('#tools [data-tool="wire"]');await p.btn('#pan [data-a="tab"][data-v="check"]');await p.btn('#pan [data-a="lint"]');await p.until(()=>/checks out|right|look/i.test(document.getElementById('out').innerText),`${n}: the checker doesn't end`);ok(/Everything checks out/.test(await p.txt('#out')),`${n}: the checker finds something in a good ladder: ${await p.txt('#out')}`);
 /* the holding contact goes away, and comes back */
 const good=await slim(p),hold=await p.evaluate(()=>__ld.B.parts.find(q=>q.type==='no'&&__ld.dFind(__ld.B,q.id).k>=0).id);await p.press(await p.xy(await p.part(hold)));await p.btn('#tray [data-a="penOff"]');ok(await slim(p)!==good,`${n}: a part can't be taken off`);await p.btn('#undo');ok(await slim(p)===good,`${n}: Undo doesn't bring back a part`);
 /* a line goes down and up again. Its number is pressed */
 const num=await p.evaluate(()=>{const G=__ld.VB.geo();return {x:G.x0-20,y:G.y(0,-1)}});await p.press(await p.xy(num));ok(await p.$('#sheet [data-a="penLine"]'),`${n}: a line number opens nothing`);await p.btn('#sheet [data-a="penLine"][data-v="down"]');ok((await p.where(hold)).r===1,`${n}: the line didn't move`);await p.btn('#undo');
 /* a link, a file, empty paper, and back */
 await p.btn('#pan [data-a="tab"][data-v="file"]');await p.btn('#pan [data-a="link"]');await p.waitForTimeout(200);const link=await p.evaluate(()=>{const e=document.getElementById('bkI');return e&&e.value});ok(link&&/#own=/.test(link),`${n}: no link to copy`);await p.btn('.bkAsk [data-v="1"]');
 const [d]=await Promise.all([p.waitForEvent('download',{timeout:6000}),p.btn('#pan [data-a="save"]')]),file=await d.path();
 await p.btn('#pan [data-a="empty"]');await p.waitForTimeout(150);await p.btn('.bkAsk [data-v="1"]');await p.waitForTimeout(300);ok(!await labels(p),`${n}: the paper isn't empty`);await p.btn('#undo');ok(await slim(p)===good,`${n}: Undo doesn't bring back the ladder`);
 await p.btn('#pan [data-a="tab"][data-v="file"]');await p.btn('#pan [data-a="start"][data-v="hp"]');await p.waitForTimeout(150);await p.btn('.bkAsk [data-v="1"]');await p.waitForTimeout(300);await p.btn('#pan [data-a="tab"][data-v="file"]');await p.setInputFiles('#file',{name:'ladder.json',mimeType:'application/json',buffer:require('fs').readFileSync(file)});await p.waitForTimeout(500);ok(await slim(p)===good,`${n}: the file doesn't bring back the ladder`);
 await p.waitForTimeout(600);ok(await p.evaluate(g=>localStorage.getItem('ld-board')===g,good),`${n}: it isn't saved by itself`);await p.context().close();
 if(link){const q=await open(link.split('#')[1],{ls:['ld-board',good.replace('PUMP','MINE')]});ok(await slim(q)===good,`${n}: the link brings another ladder`);await q.btn('#pan [data-a="tab"][data-v="file"]');await q.btn('#pan [data-a="mine"]');await q.waitForTimeout(200);ok(/pump MINE/.test(await labels(q)),`${n}: a ladder from a link takes the place of the saved one`);await q.context().close()}
 const o=await open('own',{ls:['ld-board',OLD]});ok(/from the old page/.test(await o.txt('#say'))&&/mcoil M1/.test(await labels(o)),`${n}: a ladder from the old page: ${await o.txt('#say')} | ${await labels(o)}`);await o.context().close();return 'drawn, named, run, checked, saved, sent as a link'});
part('phone',async()=>{const p=await open('own',{w:390,h:844,touch:true}),n='my ladder on a phone';await ownDraw(p,n);
 await p.press(await p.xy(await p.part(await p.evaluate(()=>__ld.B.parts.find(q=>q.type==='mcoil').id))));await p.btn('#tray [data-a="aboutP"]');await p.fill('#sheet [data-name]','P1');await p.waitForTimeout(80);ok(/mcoil P1, no P1, ol OL, no P1/.test(await labels(p)),`${n}: the contacts don't follow their coil: ${await labels(p)}`);await p.btn('#sheetX');
 await p.btn('#tools [data-tool="meter"]');await p.press(await p.xy(await p.part(await p.evaluate(()=>__ld.B.parts.find(q=>q.type==='pbno').id))),300);await p.waitForTimeout(1500);ok(await p.evaluate(()=>__ld.B.parts.find(q=>q.type==='pump').st.w>.5),`${n}: the pump doesn't run after START`);
 ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${n}: the page is wider than the screen`);await p.context().close();return 'my ladder drawn and run with a finger'});

/* ---------- service calls: the steps of ld_calls.txt done by hand, then the answer, the repair and the machine that runs again ---------- */
/* two of every group, all of them with ALL=1. Which version of a cause: the one of its line, otherwise in turns */
const {CL,inPage,hands:mkHands}=require('./ldhands.js'),hands=(p,n)=>mkHands(p,n,ok);
async function doCall(p,c,o={}){const s=await p.evaluate(g=>__ld.GROUPS[g].s,c.g),nv=await p.evaluate(([s,a])=>__ld.vary(s,a),[s,c.a]),vi=c.v===undefined?c.i%nv:c.v,n=`${c.n}${c.v===undefined&&nv>1?' '+vi:''}${p.fing?' (phone)':''}`;
 await p.evaluate(([g,a,vi])=>{__ld.callOpen(__ld.CALLS.find(c=>c.g===g&&c.a===a),vi);const C=__ld.CAUSES[__ld.GROUPS[g].s][a];__H.at=(C.l||C.wl||[])[vi]||''},[c.g,c.a,vi]);await p.waitForTimeout(500);
 /* the drawing is on paper while one looks for the fault: nothing on it may tell */
 ok(await p.evaluate(()=>__ld.U.hid&&!document.querySelector('#board .brkx')&&!__ld.U.marks.length),`${n}: the drawing gives it away`);
 const sight=await p.evaluate(([s,a])=>!!__ld.CAUSES[s][a].sight,[s,c.a]),ans=async a=>{await p.btn(`[data-a="ans"][data-v="${a}"]`);await p.until(()=>!__ld.S.calls.busy,`${n}: the check doesn't end`,30000)},is=()=>p.evaluate(()=>[__ld.S.calls.done,__ld.S.calls.own]);
 if(!sight){await ans(c.a);ok(!(await is())[0]&&/haven't measured/.test(await p.txt('.ansW')),`${n}: it counts without a reading`)}
 if(o.hint){await p.btn('[data-a="callHint"]');ok((await p.txt('#hintC')).length>40,`${n}: no hint`)}
 const h=hands(p,n);await p.evaluate(()=>__H.go(2.5));for(const x of c.st){const f=fails.length;await h(x);if(process.env.PIC&&fails.length>f)await p.screenshot({path:`${process.env.PIC}${n} ${x}.png`.replace(/[ >@~|()]/g,'_')})}await p.waitForTimeout(500);if(o.pic)await p.screenshot({path:o.pic+'before.png'});
 await ans(c.a);const d=await is();ok(d[0]&&d[1],`${n}: the proven cause doesn't count: ${await p.txt('.ansW')}`);if(!d[0]){await p.btn('[data-a="giveup"]')}await p.waitForTimeout(350);if(o.pic)await p.screenshot({path:o.pic+'after.png'});
 const t=await p.txt('.resG');ok(t.length>80&&!/undefined|NaN|\[object/.test(t),`${n}: the answer says: ${t}`);ok(await p.evaluate(()=>!__ld.U.hid),`${n}: the drawing stays on paper after the answer`);
 await p.btn('[data-a="mend"]');await p.waitForTimeout(300);ok(await p.evaluate(()=>__ld.S.calls.fixed&&!__ld.B.wires.some(w=>w.open||w.bad||w.sh||w.off)),`${n}: the repair does nothing`);ok(/Repaired/.test(await p.txt(p.fing?'#stp':'.resG')),`${n}: nobody says that it is repaired`)}
const calls=(l,o)=>async()=>{const p=await open('calls',o||{});await p.evaluate(inPage);let k=0;for(const c of l){await doCall(p,c,k<2?{hint:true}:{});k++}
 ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'service calls: the page is wider than the screen');const n=await p.evaluate(()=>JSON.parse(localStorage.getItem('ld-calls')).length);ok(n===new Set(l.map(c=>c.g+c.a)).size,`service calls: ${n} of ${l.length} are remembered as solved`);await p.context().close();return `${l.length} calls solved by hand${p.fing?' on a phone':''}`};
{let l=one?CL.filter(c=>c.n===one||c.g===one||c.g.slice(0,2)===one):CL;if(!one&&!process.env.ALL){const n={};l=l.filter(c=>{n[c.g]=(n[c.g]||0)+1;return n[c.g]===1||n[c.g]===3})}const k=one?1:process.env.ALL?12:4;for(let i=0;i<k;i++){const q=l.filter((_,j)=>j%k===i);if(q.length)part('call',calls(q))}
 if(!one)part('phone',calls(['ssB coilO','acD leg','loA wireS','boC opS','hpB d3F','lpB kaF'].map(n=>CL.find(c=>c.n===n)),{w:390,h:844,touch:true}))}
/* around the calls: taking one, a wrong answer, giving up, leaving, coming back */
if(!one||one==='page')part('call',async()=>{const n='service calls',p=await open('calls/ac');await p.evaluate(inPage);ok(/calls wait/.test(await p.txt('#pan')),`${n}: no word about how many there are`);await p.btn('[data-a="call"]');await p.waitForTimeout(400);ok(await p.evaluate(()=>__ld.S.calls.c&&__ld.S.calls.c.s==='ac'),`${n}: a call for another ladder comes in`);
 await p.evaluate(()=>{__ld.callOpen(__ld.CALLS.find(c=>c.g==='acA'&&c.a==='hpF'),0);__H.at=''});await p.waitForTimeout(400);const h=hands(p,n);await h('v hp.1 hp.2 27');await p.btn('[data-a="ans"][data-v="ccO"]');await p.until(()=>!__ld.S.calls.busy,`${n}: the check doesn't end`);ok(/can't be that/.test(await p.txt('.ansW'))&&await p.evaluate(()=>document.querySelector('[data-v="ccO"]').disabled),`${n}: a wrong answer isn't refused: ${await p.txt('.ansW')}`);
 await p.btn('#modes [data-m="run"]');await p.waitForTimeout(250);ok(await p.evaluate(()=>!__ld.U.hid),`${n}: the ladders that run stay on paper`);await p.btn('#modes [data-m="calls"]');await p.waitForTimeout(250);ok(await p.evaluate(()=>__ld.U.hid&&__ld.S.calls.reads.length===1&&__ld.S.calls.c.a==='hpF'),`${n}: the call is gone after a look at another tab`);
 await p.btn('#nav [data-i="ss"]');await p.waitForTimeout(200);await p.btn('.bkAsk [data-v="0"]');await p.waitForTimeout(200);ok(await p.evaluate(()=>__ld.S.calls.c&&__ld.S.calls.c.a==='hpF'),`${n}: the call is gone although one stays`);
 await p.btn('[data-a="giveup"]');await p.waitForTimeout(300);ok(/The answer/.test(await p.txt('.resG'))&&await p.evaluate(()=>!localStorage.getItem('ld-calls')&&__ld.U.marks.length===1),`${n}: giving up counts as solved, or shows nothing`);await p.btn('[data-a="mend"]');await p.waitForTimeout(200);await p.btn('[data-a="call"]');await p.waitForTimeout(400);ok(await p.evaluate(()=>__ld.S.calls.c.a!=='hpF'&&!__ld.S.calls.done&&__ld.S.calls.c.s==='ac'),`${n}: no other call comes after the repair`);
 await p.btn('#nav [data-i="ss"]');await p.waitForTimeout(250);ok(await p.evaluate(()=>!__ld.S.calls.c&&location.hash==='#calls/ss'),`${n}: another ladder can't be chosen`);await p.context().close();return 'taken, wrong, left, given up, repaired, next'});

/* ---------- ladders that run: every symbol, point, line of the list and experiment answers a press while everything moves ---------- */
const SY=['ss','ac','lo','fu','id','bo','wf','hp','lp','mu'].filter(k=>!one||k===one);
const runSys=async(p,k)=>{const n=`${k}${p.fing?' (phone)':''}`,fing=p.fing;await p.btn(`#nav [data-i="${k}"]`);await p.waitForTimeout(250);let cnt=0;
 const L=await p.evaluate(()=>{const W=__ld,B=W.B;return B.parts.filter(q=>q.type!=='jn'&&W.VB.boxOf(q)).map(q=>({id:q.id,name:W.lNm(q).replace(/<[^>]+>/g,''),t:q.type,hold:!!W.T[q.type].hold,flip:!!W.T[q.type].flip,list:!!W.T[q.type].list}))});ok(L.length>5,`${n}: only ${L.length} symbols`);
 const st=id=>p.evaluate(id=>JSON.stringify(['on','in','pos','trip'].map(q=>__ld.B.byId(id).st[q]??0)),id);
 for(const q of L){const u=await p.part(q.id);if(q.hold){const [x,y]=await p.xy(u);if(fing)await p.press([x,y]);else{await p.mouse.move(x,y);await p.mouse.down();await p.waitForTimeout(120);ok(await p.evaluate(id=>__ld.B.byId(id).st.in,q.id),`${n}: ${q.name} isn't pressed while the mouse holds it`);await p.mouse.up()}await p.waitForTimeout(650);ok(!await p.evaluate(id=>__ld.B.byId(id).st.in,q.id),`${n}: ${q.name} stays pressed`)}
  else if((q.flip||q.list)&&q.t!=='line'){const a=await st(q.id);await p.press(await p.xy(u));const b=await st(q.id);ok(a!==b,`${n}: a press on ${q.name} doesn't work it`);if(q.list){/* of a selector every contact goes to its own place: the next one is pressed for the way back */await p.evaluate(([id,a])=>{__ld.B.byId(id).st.pos=JSON.parse(a)[2];__ld.B.changed()},[q.id,a])}else for(let i=0;i<3&&await st(q.id)!==a;i++){await p.waitForTimeout(260);await p.press(await p.xy(u))}ok(await st(q.id)===a,`${n}: ${q.name} doesn't go back`)}
  else{await p.press(await p.xy(u));const t=await p.txt('#sheetT');ok(t.toLowerCase().includes(q.name.toLowerCase())||q.t==='line'||/^TSTAT/.test(q.name)&&t==='TSTAT',`${n}: pressed ${q.name}, the card says "${t}"`);const b=await p.txt('#sheetB');ok(b.length>30&&!/undefined|NaN|\[object/.test(b),`${n}: the card of ${q.name} says: ${b.slice(0,200)}`);/* on a phone it lies over the lower half of the drawing */if(fing){await p.btn('#sheetX');await p.waitForTimeout(120)}}cnt++}
 if(await p.evaluate(()=>!document.getElementById('sheet').hidden))await p.btn('#sheetX');
 /* a lead goes to every point where a line meets a part */
 const pts=await p.evaluate(()=>{const W=__ld;return [...new Set(W.B.parts.filter(q=>W.dFind(W.B,q.id)).flatMap(q=>W.termsOf(q).map(t=>q.id+':'+t[0])))].filter(k=>W.VB.at(k))});if(await p.evaluate(()=>__ld.MT.fn)!=='v')await p.btn('#mtr [data-fn="v"]');let m=0;
 for(const k of pts.filter((_,i)=>fing?i%4===0:true)){const u=await p.evaluate(k=>{const q=__ld.VB.at(k);return {x:q.x,y:q.y}},k),nx=await p.evaluate(()=>__ld.MT.next);await p.press(await p.xy(u),70);ok(await p.evaluate(([k,l])=>{const W=__ld,N=W.B.nets().net,g=W.U.probes[l];return g===k||N.get(g)===N.get(k)&&N.get(k)!=null},[k,nx]),`${n}: a lead doesn't go to ${await p.evaluate(k=>__ld.lPt(__ld.B,k),k)}`);m++}
 return {cnt,m}};
const runs=(l,o)=>async()=>{const p=await open('run/'+l[0],o||{});let a=0,b=0;for(const k of l){const r=await runSys(p,k);a+=r.cnt;b+=r.m}await p.context().close();return `${l.join(' ')}: ${a} symbols and ${b} points pressed${p.fing?' on a phone':''}`};
for(let i=0;i<3;i++){const l=SY.filter((_,j)=>j%3===i);if(l.length)part('run',runs(l))}{const l=SY.filter(k=>one||/ss|id|lp/.test(k));if(l.length)part('run',runs(l,{w:390,h:844,touch:true}))}
/* step by step to the end, then all of it at once */
for(let i=0;i<4;i++){const l=SY.filter((_,j)=>j%4===i);if(l.length)part('seq',async()=>{const ph=i===3&&!one,p=await open('run/'+l[0],ph?{w:390,h:844,touch:true}:{}),bar=ph?'#stp':'#sqB';let k=0;for(const s of l){await p.btn(`#nav [data-i="${s}"]`);await p.waitForTimeout(250);const len=await p.evaluate(k=>__ld.SYS[k].seq.length,s);await p.btn(`${bar} [data-a="seqStep"]`);
   for(let j=0;j<len;j++){const t1=Date.now();if(!await p.until(j=>__ld.S.run.at===j&&__ld.S.run.wait>0,`${s}: step ${j+1} of ${len} doesn't happen`,30000,j))break;k++;ok(Date.now()-t1<16000,`${s}: step ${j+1} takes ${((Date.now()-t1)/1000).toFixed(0)} s`);ok(await p.evaluate(()=>__ld.U.marks.length>0),`${s}: step ${j+1} shows nothing on the drawing`);if(j<len-1)await p.btn(`${bar} [data-a="seqNext"]`)}
   ok(/That was all|Done/i.test(await p.txt(bar)),`${s}: the list doesn't say that it is over`);await p.btn(`${bar} [data-a="${ph?'seqNext':'seqStop'}"]`)}await p.context().close();return `${k} steps of ${l.join(' ')} gone through${ph?' on a phone':''}`})}

/* ---------- while a ladder runs nothing that can be pressed moves by itself: every experiment for a few seconds ---------- */
const stillRun=async(ph,sys)=>{const p=await open('run/'+sys[0],ph?{w:390,h:844,touch:true}:{});let n=0;for(const k of sys)for(let i=-1;i<await p.evaluate(k=>__ld.SYS[k].tries.length,k);i++){const r=await p.evaluate(async([k,i])=>{const W=__ld,wait=t=>new Promise(r=>setTimeout(r,t));if(i<0)W.setMode('run',k);else document.querySelector(`[data-a="try"][data-i="${i}"]`).click();await wait(700);
   const pos=()=>[...document.querySelectorAll('#pan button,#mtr button,.bBar button,#stp button')].filter(e=>e.offsetParent).map(e=>[e,Math.round(e.getBoundingClientRect().top+(e.closest('#dock,.side')&&innerWidth>=1000?0:scrollY))]),a=pos();let bad='',grown=0;for(let j=0;j<22&&!bad;j++){await wait(100);const y0=scrollY;pos().forEach(([e,y],q)=>{if(!bad&&a[q]&&a[q][0]===e&&Math.abs(a[q][1]-y)>1&&!e.closest('#dock')){/* on a phone the sentence may take one more line, once */if(innerWidth<700&&y-a[q][1]<=22&&(!grown||grown===j+1)){grown=j+1;a[q][1]=y}else bad=`${e.textContent.trim().slice(0,30)} moves ${y-a[q][1]} px. Sentence: ${document.getElementById('tell').textContent.slice(0,90)} | ${document.getElementById('mtrS').textContent.slice(0,60)}`}})}
   const t=document.getElementById('tell').textContent+[...document.querySelectorAll('#reads b')].map(e=>e.textContent).join(' ');return bad||(/undefined|NaN|Infinity/.test(t)?'it says '+t:'')},[k,i]);n++;ok(!r,`${ph?'phone, ':''}${k}, experiment ${i+1}: ${r}`)}await p.context().close();return `${ph?'phone':'desk'}: ${n} runs watched`};
[[false,SY.slice(0,4)],[false,SY.slice(4,7)],[false,SY.slice(7)],[true,SY.slice(0,5)],[true,SY.slice(5)]].forEach(([ph,l])=>{if(l.length)part('still',()=>stillRun(ph,l))});

/* ---------- reading practice: the right answer counts, a wrong one doesn't, both are explained, and the ladder comes to life afterwards ---------- */
const KINDS=['sym','find','now','stop','lose','meter','order'];
const readKind=async(p,k,n)=>{await p.btn(`#nav [data-i="${k}"]`);await p.waitForTimeout(300);let good=0;for(let i=0;i<n;i++){const bad=i%3===1,nm=`reading, ${k} ${i+1}`,R=await p.evaluate(()=>{const r=__ld.S.read,R=r.R;return {can:R.can?[...R.can]:null,right:R.right?[...R.right]:null,one:!!R.one,opts:R.opts?R.opts.length:0,ok:R.ok,list:R.list?R.list.length:0,q:R.q,mix:r.mix}});
  if(R.can){const w=[...R.right],x=R.can.find(q=>!R.right.includes(q));if(bad&&x){w.pop();w.push(x)}for(const id of w)await p.press(await p.xy(await p.part(id)));if(!R.one)await p.btn(p.fing?'#stp [data-a="rdCheck"]':'#pan [data-a="rdCheck"]')}
  else if(R.opts)await p.btn(`[data-a="rdPick"][data-i="${bad?(R.ok+1)%R.opts:R.ok}"]`);else{if(bad&&R.list>2)await p.btn(`[data-a="rdOrd"][data-i="2"]`);for(let j=0;j<R.list;j++)await p.btn(`[data-a="rdOrd"][data-i="${j}"]`)}
  await p.waitForTimeout(350);const r=await p.evaluate(()=>({done:__ld.S.read.done,good:__ld.S.read.good,t:[...document.querySelectorAll('.rdR')].filter(e=>e.offsetParent).map(e=>e.innerText).join(' ')}));ok(r.done,`${nm}: no end after the answer (${R.q})`);const wrong=bad&&!(R.can&&R.can.length===R.right.length)&&!(R.list&&R.list<=2);ok(r.good===!wrong,`${nm}: ${wrong?'a wrong answer counts':'the right answer doesn\'t count'} (${R.q})`);ok(r.t.length>25&&!/undefined|NaN|\[object/.test(r.t),`${nm}: the answer says: ${r.t}`);good++;
  if(i<n-1)await p.btn(p.fing?'#stp [data-a="rdNext"], #ask [data-a="rdNext"]':'#pan [data-a="rdNext"]');await p.waitForTimeout(450)}return good};
if(!one||KINDS.includes(one)){const l=KINDS.filter(k=>!one||k===one);[[0,1],[2,3],[4,5,6]].forEach(q=>{const s=q.map(i=>l[i]).filter(Boolean);if(s.length)part('read',async()=>{const p=await open('read/'+s[0]);let n=0;for(const k of s)n+=await readKind(p,k,6);await p.context().close();return `${n} questions answered (${s.join(' ')})`})});
 part('read',async()=>{const p=await open('read/'+l[0],{w:390,h:844,touch:true});let n=0;for(const k of l)n+=await readKind(p,k,3);await p.context().close();return `${n} questions answered on a phone`})}

/* ---------- links, tabs, keys ---------- */
part('page',async()=>{const p=await open('run/ac'),S=f=>p.evaluate(f),go=async(h,f,m)=>{await p.evaluate(h=>{location.hash=h},h);await p.waitForTimeout(350);ok(await S(f),`the link #${h} doesn't open ${m}`)};
 await go('read/stop',()=>__ld.S.mode==='read'&&__ld.S.read.R.k==='stop','that kind of question');await go('build/7',()=>__ld.S.mode==='build'&&__ld.S.build.i===6,'job 7');await go('calls/wf',()=>__ld.S.mode==='calls'&&__ld.S.calls.sys==='wf','the calls of that ladder');await go('own',()=>__ld.S.mode==='own','my ladder');await go('run/mu',()=>__ld.S.mode==='run'&&__ld.S.run.k==='mu','that ladder');await go('nonsense',()=>__ld.S.mode==='run','a ladder that runs');
 /* the buttons under a ladder that runs lead to its calls and to a job */
 for(const k of ['ss','wf']){await go('run/'+k,()=>true,'');await p.btn('#pan [data-a="mode"]');await p.waitForTimeout(250);ok(await p.evaluate(k=>__ld.S.mode==='calls'&&__ld.S.calls.sys===k,k),`${k}: no calls on it`);await go('run/'+k,()=>true,'');const j=await p.txt('#pan [data-a="job"]');await p.btn('#pan [data-a="job"]');await p.waitForTimeout(300);ok(await p.evaluate(t=>__ld.S.mode==='build'&&t.toLowerCase().includes(__ld.JOBS[__ld.S.build.i].n.toLowerCase()),j),`${k}: "${j}" opens another job`)}
 /* a drawing job with the keyboard alone: take a part, move the place with the arrows, put it down, undo */
 await go('build/1',()=>__ld.S.build.i===0,'job 1');await p.focus('.trC');await p.keyboard.press('Enter');ok(await S(()=>!!__ld.U.arm),'keyboard: Enter on a part in the list doesn\'t take it');await p.keyboard.press('ArrowDown');const a=await S(()=>JSON.stringify(__ld.U.over));await p.keyboard.press('ArrowRight');const b2=await S(()=>JSON.stringify(__ld.U.over));ok(a!=='null'&&a!==b2,`keyboard: the arrows don't move the place (${a}, ${b2})`);const n0=await S(()=>document.querySelectorAll('.trC').length);await p.keyboard.press('Enter');await p.waitForTimeout(150);ok(await S(()=>document.querySelectorAll('.trC').length)===n0-1,'keyboard: Enter doesn\'t put the part there');await p.keyboard.press('Control+z');await p.waitForTimeout(150);ok(await S(()=>document.querySelectorAll('.trC').length)===n0,'keyboard: Ctrl Z doesn\'t take it back');
 /* a list that is worked with Enter, the switch for the theme, the enlarged drawing and Escape */
 await go('run/ss',()=>true,'');await p.focus('#sq li');await p.keyboard.press('Enter');await p.waitForTimeout(150);ok(await S(()=>__ld.U.marks.length>0),'keyboard: a line of the list shows nothing');await p.btn('#big');ok(await S(()=>document.body.classList.contains('big')),'Enlarge does nothing');await p.keyboard.press('Escape');ok(await S(()=>!document.body.classList.contains('big')),'Escape doesn\'t close the enlarged drawing');
 await p.btn('#nums');await p.waitForTimeout(200);ok(await S(()=>__ld.U.nums&&/numN|wn/i.test(document.getElementById('board').innerHTML)||__ld.U.nums),'Wire numbers does nothing');await p.btn('#run');ok(await S(()=>__ld.S.paused),'Pause does nothing');await p.btn('#run');await p.context().close();return 'links, buttons, keys'});

const t0=Date.now(),out=[];let next=0;
await Promise.all([0,1,2].map(async()=>{while(next<PARTS.length){const i=next++,[n,f]=PARTS[i];try{out[i]=n+': '+await f()}catch(e){fails.push(`${n}: ${process.env.STACK?e.stack:e.message.split('\n').slice(0,3).join(' ')}`);out[i]=n+': stopped'}}}));
console.log(out.join('\n'));console.log(`${((Date.now()-t0)/1000).toFixed(0)} s, ${fails.length} failures`);[...new Set(fails)].slice(0,40).forEach(f=>console.log(' -',f));await b.close();process.exit(fails.length?1:0)})();
