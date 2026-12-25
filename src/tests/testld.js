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
 p.btn=async(sel,ms=100)=>{let e=null;for(const q of await p.$$(sel))if(!e&&await q.isVisible())e=q;if(!ok(e,`${hs}: no button ${sel}`))return false;await e.scrollIntoViewIfNeeded();await still();const r=await e.boundingBox();if(!ok(r,`${hs}: hidden button ${sel}`))return false;await p.press([r.x+r.width/2,r.y+r.height/2],ms);return true};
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
for(let h=0;h<3;h++)part('build',async()=>{const p=await open('build/'+(h+1));let n=0;for(let i=h;i<NJ;i+=3){if(one&&+one!==i+1)continue;await p.btn(`#nav [data-i="${i}"]`);await p.waitForTimeout(150);await doJob(p,i);n++}await p.context().close();return `${n} jobs drawn by hand`});
for(const l of [[2,5,9],[3,11,13]])part('phone',async()=>{const p=await open('build/'+(l[0]+1),{w:390,h:844,touch:true});for(const i of l){if(one&&+one!==i+1)continue;await p.btn(`#nav [data-i="${i}"]`);await p.waitForTimeout(400);await doJob(p,i)}await p.context().close();return `jobs ${l.map(i=>i+1)} drawn with a finger`});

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
const CL=fs.readFileSync(__dirname+'/ld_calls.txt','utf8').trim().split('\n').map((l,i)=>{const [h,...st]=l.split('|').map(s=>s.trim()),[g,a,v]=h.split(' ');return {g,a,v:v===undefined?undefined:+v,st,i,n:h}});
/* what the names of points mean on the drawing that lies there now. at: the piece of wire that is broken in this version */
const inPage=()=>{const W=__ld,near=(l,d)=>{for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],s=Math.hypot(b.x-a.x,b.y-a.y);if(d<=s)return {x:a.x+(b.x-a.x)*d/s,y:a.y+(b.y-a.y)*d/s};d-=s}return l[l.length-1]};
 const H=window.__H={at:'',sub:q=>q.replace('@',H.at),loose:()=>W.B.wires.filter(w=>w.off).pop(),
  ends(q){const B=W.B,w=W.pieceAt(B,q),a=W.tkey(w.a.p,w.a.t),b=W.tkey(w.b.p,w.b.t);return (q[0]==='|'||W.jK(B,q)===b)?[b,a,'b','a',w]:[a,b,'a','b',w]},
  key(q){const B=W.B,id=k=>B.key(k).id;if(q==='~')return '~'+H.loose().id;if(q==='gnd')return 'ln:G';if(/^(L1|L2|N)$/.test(q))return 'ln:'+q;if(q==='R')return 'fu:R';if(q==='C')return id('xf')+':C';if(q==='@far')return H.ends(H.at)[1];if(q[0]==='>')return H.ends(H.sub(q.slice(1)))[1];q=H.sub(q);if(q[0]==='|')return H.ends(q)[0];return q==='xf.S1'?id('xf')+':S1':W.jK(B,q)},
  /* where to press for a point, for the end of a piece of wire, for its middle */
  pt(q){const key=H.key(q),u=W.VB.at(key);return {key,x:u.x,y:u.y}},end(q){const e=H.ends(H.sub(q)),l=W.VB.res.get(e[4].id),r=e[2]==='b'?[...l].reverse():l,n=r.slice(1).reduce((s,b,i)=>s+Math.hypot(b.x-r[i].x,b.y-r[i].y),0);return {id:e[4].id,e:e[2],...near(r,Math.min(16,n*.3))}},mid(q){const w=H.ends(H.sub(q))[4];return {id:w.id,...W.VB.mid(w.id)}},
  go(s){const B=W.B;for(let t=0;t<s-1e-6;t+=.25)B.tick(.25)},vis(k){const p=k==='fu'?W.B.byId('fu'):W.B.key(k);return W.T[p.type].vis(p)},see:()=>W.GROUPS[W.S.calls.c.g].see(W.B).map(q=>q[1]),
  fits(w,v,op){return w==='OL'?v===Infinity||v>4e6:w[0]==='>'?v>+w.slice(1):w[0]==='<'?v<+w.slice(1):v!==undefined&&Math.abs(v-w)<=Math.max({v:1.5,a:.15,o:.12}[op],{v:.05,a:.07,o:.07}[op]*w)},
  /* waits, as fast as it can count, until something is there. Gives the seconds it took */
  when(q){const mx=+q[q.length-1],t0=W.B.simT,ok=()=>q[1]==='see'?H.vis(q[2]).includes(q[3].replace(/_/g,' ')):q[1]==='gauge'?H.fits(q[3],H.see()[+q[2]],'v'):H.fits(q[4],W.readOn(W.B,q[1],{a:H.key(q[2]),b:H.key(q[3])}).x,q[1]);while(!ok()&&W.B.simT<t0+mx)H.go(.5);return ok()?W.B.simT-t0:-1}}};
/* one step of such a line, with the mouse or a finger */
const hands=(p,n)=>{let hold=0;const part=async k=>p.press(await p.xy(await p.part(await p.evaluate(k=>__ld.B.key(k).id,k)))),fn=async f=>{if(await p.evaluate(()=>__ld.MT.fn)!==f)await p.btn(`#mtr [data-fn="${f}"]`)},st=(k,s)=>p.evaluate(([k,s])=>__ld.B.key(k).st[s],[k,s]),power=on=>p.evaluate(on=>__ld.B.byId('ln').st.on===on,on),shut=async()=>{if(await p.evaluate(()=>!document.getElementById('sheet').hidden))await p.btn('#sheetX')};
 const read=()=>p.evaluate(()=>{const r=__ld.S.calls.reads.slice(-1)[0];return r&&{x:r.x===Infinity?'OL':r.x,s:r.s,n:r.n}}),num=r=>r&&r.x==='OL'?Infinity:r&&r.x,fits=(w,v,op)=>p.evaluate(([w,v,op])=>__H.fits(w,v==='OL'?Infinity:v,op),[w,v===Infinity?'OL':v,op]);
 return async x=>{const q=x.split(/\s+/),op=q[0];
  if(op==='off'||op==='on'){await p.btn('#power');ok(await power(op==='on'),`${n}: the power doesn't go ${op}`);await p.evaluate(()=>__H.go(.6))}
  else if(op==='wait')await p.evaluate(s=>__H.go(s),+q[1]);
  else if(op==='pull'){if(await p.evaluate(()=>!!__H.loose()))await p.btn('#pull');await p.btn('#pull');const e=await p.evaluate(q=>__H.end(q),q[1]);await p.press(await p.xy(e));const o=await p.evaluate(id=>__ld.B.wires.find(w=>w.id===id).off,e.id);ok(o===e.e,`${n}: "${x}" takes off ${o||'nothing'} (${await p.txt('#say')})`)}
  else if(op==='back'){await p.btn('#pull');ok(await p.evaluate(()=>!__H.loose()),`${n}: the wire doesn't go back`)}
  else if(op==='do'){await part(q[1]);await p.btn(`#sheet [data-a="doP"][data-i="${q[2]}"]`);await shut();await p.evaluate(()=>__H.go(.6))}
  else if(op==='flip'){const a=await p.evaluate(k=>__H.vis(k),q[1]);await part(q[1]);ok(await p.evaluate(k=>__H.vis(k),q[1])!==a,`${n}: a press on ${q[1]} doesn't switch it`)}
  else if(op==='set'){for(let i=0;i<30&&await p.evaluate(()=>__ld.LC(__ld.B).th.st.sp)!==+q[3];i++)await p.btn(`#pan [data-a="thStep"][data-v="${await p.evaluate(()=>__ld.LC(__ld.B).th.st.sp)<+q[3]?1:-1}"]`);ok(await p.evaluate(()=>__ld.LC(__ld.B).th.st.sp)===+q[3],`${n}: the thermostat can't be set to ${q[3]}`)}
  else if(op==='hold'){/* in turns: from the offer that comes when it is held for a while, and from its card */if(hold++%2){await p.press(await p.xy(await p.part(await p.evaluate(k=>__ld.B.key(k).id,q[1]))),40);await p.waitForTimeout(500);await p.evaluate(k=>__ld.openCard({p:__ld.B.key(k)}),q[1]);await p.btn('#sheet [data-a="keepP"]');await shut()}
   else{await p.press(await p.xy(await p.part(await p.evaluate(k=>__ld.B.key(k).id,q[1]))),1600);ok(/can stay pressed/.test(await p.txt('#say')),`${n}: nobody offers to keep ${q[1]} pressed: ${await p.txt('#say')}`);await p.btn('#say button')}ok(await st(q[1],'in'),`${n}: ${q[1]} doesn't stay pressed`);await p.evaluate(()=>__H.go(.6))}
  else if(op==='let'){await part(q[1]);await p.waitForTimeout(450);ok(!await st(q[1],'in'),`${n}: ${q[1]} doesn't come out again`)}
  else if(op==='tap'){await part(q[1]);await p.waitForTimeout(450)}
  else if(op==='see'){const v=await p.evaluate(k=>__H.vis(k),q[1]);ok(v.includes(q[2].replace(/_/g,' ')),`${n}: "${x}" looks like "${v}"`)}
  else if(op==='gauge'){const v=(await p.evaluate(()=>__H.see()))[+q[1]],w=q[2];ok(w[0]==='>'?v>+w.slice(1):w[0]==='<'?v<+w.slice(1):Math.abs(v-w)<=.03+.03*w,`${n}: "${x}" shows ${v}`)}
  else if(op==='when'){const t=await p.evaluate(q=>__H.when(q),q);ok(t>=0,`${n}: "${x}" doesn't happen`)}
  else if(op==='a'){await fn('a');const w=await p.evaluate(q=>__H.mid(q),q[1]);await p.press(await p.xy(w));ok(await p.evaluate(id=>__ld.U.clamp&&__ld.U.clamp.w===id,w.id),`${n}: "${x}": the clamp sits on another line`);const r=await read();ok(r&&await fits(q[2],num(r),'a'),`${n}: "${x}" reads ${r&&r.s}`)}
  else{await fn(op);let w=q[3];await p.btn('[data-lead="a"]');for(const [k,s] of [['a',q[1]],['b',q[2]]]){const u=await p.evaluate(q=>__H.pt(q),s);await p.press(await p.xy(u));const g=await p.evaluate(k=>__ld.U.probes[k],k);ok(g===u.key||await p.evaluate(([a,b])=>{const N=__ld.B.nets().net;return N.get(a)===N.get(b)&&N.get(a)!=null},[g,u.key]),`${n}: "${x}": the ${k==='a'?'black':'red'} lead lands on ${g}, not on ${u.key}`)}
   if(w==='full')w=await p.evaluate(q=>{const W=__ld,k=__H.key(q),p=W.B.byId(k.split(':')[0]),f=p&&(p.type==='jn'?p.at:W.dFind(W.B,p.id));return String(p&&p.type==='fu'||f&&W.B.doc.rungs[f.r].s==='lo'?26.5:W.B.doc.v)},q[1]);const r=await read();ok(r&&await fits(w,num(r),op),`${n}: "${x}" reads ${r&&r.s} (${r&&r.n})`)}}};
async function doCall(p,c,o={}){const s=await p.evaluate(g=>__ld.GROUPS[g].s,c.g),nv=await p.evaluate(([s,a])=>__ld.vary(s,a),[s,c.a]),vi=c.v===undefined?c.i%nv:c.v,n=`${c.n}${c.v===undefined&&nv>1?' '+vi:''}${p.fing?' (phone)':''}`;
 await p.evaluate(([g,a,vi])=>{__ld.callOpen(__ld.CALLS.find(c=>c.g===g&&c.a===a),vi);const C=__ld.CAUSES[__ld.GROUPS[g].s][a];__H.at=(C.l||C.wl||[])[vi]||''},[c.g,c.a,vi]);await p.waitForTimeout(500);
 /* the drawing is on paper while one looks for the fault: nothing on it may tell */
 ok(await p.evaluate(()=>__ld.U.hid&&!document.querySelector('#board .brkx')&&!__ld.U.marks.length),`${n}: the drawing gives it away`);
 const sight=await p.evaluate(([s,a])=>!!__ld.CAUSES[s][a].sight,[s,c.a]),ans=async a=>{await p.btn(`[data-a="ans"][data-v="${a}"]`);await p.until(()=>!__ld.S.calls.busy,`${n}: the check doesn't end`,30000)},is=()=>p.evaluate(()=>[__ld.S.calls.done,__ld.S.calls.own]);
 if(!sight){await ans(c.a);ok(!(await is())[0]&&/haven't measured/.test(await p.txt('.ansW')),`${n}: it counts without a reading`)}
 if(o.hint){await p.btn('[data-a="callHint"]');ok((await p.txt('#hintC')).length>40,`${n}: no hint`)}
 const h=hands(p,n);await p.evaluate(()=>__H.go(2.5));for(const x of c.st)await h(x);await p.waitForTimeout(500);if(o.pic)await p.screenshot({path:o.pic+'before.png'});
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

const t0=Date.now(),out=[];let next=0;
await Promise.all([0,1,2].map(async()=>{while(next<PARTS.length){const i=next++,[n,f]=PARTS[i];try{out[i]=n+': '+await f()}catch(e){fails.push(`${n}: ${process.env.STACK?e.stack:e.message.split('\n').slice(0,3).join(' ')}`);out[i]=n+': stopped'}}}));
console.log(out.join('\n'));console.log(`${((Date.now()-t0)/1000).toFixed(0)} s, ${fails.length} failures`);[...new Set(fails)].slice(0,40).forEach(f=>console.log(' -',f));await b.close();process.exit(fails.length?1:0)})();
