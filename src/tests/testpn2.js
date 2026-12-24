/* Pneumatic Builder, the page itself, with real presses (100 ms, while everything moves) and real touches:
   every part and line of every ready system answers, tubes are joined by dragging, clicking and tapping, a job, a layout of the drill
   and a service call from start to end, my own board with file, link, undo and start-over questions, diagram, picture and print, a phone.
   Run from src/dist: node ../tests/testpn2.js [part]   parts: press job drill call own phone   (exits 1 on any failure) */
const {chromium}=require('playwright'),fs=require('fs'),os=require('os'),path=require('path');
const only=process.argv[2],url='file://'+process.cwd()+'/fullpneu.html',fails=[],ok=(c,m)=>{if(!c)fails.push(m);return c};
(async()=>{const b=await chromium.launch();
const open=async(hash,o={})=>{const ctx=await b.newContext({viewport:{width:o.w||1440,height:o.h||900},hasTouch:!!o.touch,acceptDownloads:true}),p=await ctx.newPage();
 p.on('pageerror',e=>fails.push('page error: '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))fails.push('page error: '+m.text())});
 await p.addInitScript(s=>{try{if(!localStorage.getItem('pn-disc'))localStorage.setItem('pn-disc','1');if(s)localStorage.setItem(s[0],s[1])}catch(e){}},o.ls);await p.goto(url+'#'+hash);await p.waitForTimeout(400);
 p.xy=u=>p.evaluate(u=>{const P=__pn,r=document.getElementById('board').getBoundingClientRect();return [r.left+(u.x-P.Z.box.x)*P.Z.s,r.top+(u.y-P.Z.box.y)*P.Z.s]},u);
 p.port=async(k,t)=>p.xy(await p.evaluate(([k,t])=>{const B=__pn.B,q=B.key(k)||B.named(k);return B.pos(q,t)},[k,t]));
 p.part=async k=>p.xy(await p.evaluate(([k,px])=>{const P=__pn,q=P.B.key(k)||P.B.named(k),w=P.T[q.type].w,h=P.T[q.type].h;for(const f of [.5,.35,.65,.2,.8])for(const g of [.5,.35,.65,.2,.8]){const u={x:q.x+w*f,y:q.y+h*g},t=P.V.hit(u.x,u.y,px/P.Z.s,P.V.edit);if(t&&t.k==='part'&&t.p===q)return u}return {x:q.x+w/2,y:q.y+h/2}},[k,o.touch?17:9]));
 p.down=async([x,y],ms=100)=>{await p.mouse.move(x,y);await p.mouse.down();await p.waitForTimeout(ms);await p.mouse.up();await p.waitForTimeout(70)};
 p.drag=async(a,z)=>{await p.mouse.move(...a);await p.mouse.down();for(let i=1;i<=6;i++){await p.mouse.move(a[0]+(z[0]-a[0])*i/6,a[1]+(z[1]-a[1])*i/6);await p.waitForTimeout(16)}await p.mouse.up();await p.waitForTimeout(90)};
 p.btn=async(sel,ms=100)=>{const e=await p.$(sel);if(!ok(e,'no button '+sel))return;await e.scrollIntoViewIfNeeded();const r=await e.boundingBox();await p.down([r.x+r.width/2,r.y+r.height/2],ms)};
 p.txt=sel=>p.evaluate(s=>{const e=document.querySelector(s);return e&&!e.hidden?e.innerText:''},sel);
 p.until=async(f,m,ms=9000)=>{try{await p.waitForFunction(f,null,{timeout:ms,polling:100});return true}catch(e){fails.push(m);return false}};return p};
const part=async(name,f)=>{if(only&&only!==name)return;const t=Date.now(),n=fails.length;await f();console.log(name.padEnd(8),((Date.now()-t)/1000).toFixed(1)+' s',fails.length===n?'ok':fails.length-n+' failures')};

/* every part and every line of the ready systems opens its card */
await part('press',async()=>{const p=await open('run/heat');let n=0;for(const k of await p.evaluate(()=>Object.keys(__pn.SYS))){
  await p.btn(`#nav [data-i="${k}"]`);await p.waitForTimeout(250);
  const list=await p.evaluate(()=>{const P=__pn,hits=new Map(),z=P.Z.box;for(let y=z.y;y<z.y+z.h;y+=5)for(let x=z.x;x<z.x+z.w;x+=5){const h=P.V.hit(x,y,4/P.Z.s,false);if(!h)continue;const o=h.p||h.l,in4=[[3,0],[-3,0],[0,3],[0,-3]].every(([i,j])=>{const g=P.V.hit(x+i,y+j,4/P.Z.s,false);return g&&(g.p||g.l)===o});if(!hits.has(o.id))hits.set(o.id,[[],[]]);hits.get(o.id)[in4?0:1].push([x,y,h])}
   const LN={air:'Air tube',water:'Water pipe',duct:'Duct',elec:'Wire'};const out=[...hits].map(([id,q])=>{const l=q[0].length?q[0]:q[1],m=l[l.length>>1],h=m[2];return {x:m[0],y:m[1],want:h.k==='part'?h.p.label||P.T[h.p.type].name:LN[h.l.k],id}});P.B.parts.concat(P.B.links).forEach(o=>{if(o.a){const s=P.B.pos(P.B.byId(o.a.p),o.a.t),e=P.B.pos(P.B.byId(o.b.p),o.b.t);if(Math.hypot(s.x-e.x,s.y-e.y)<12)return}if(!hits.has(o.id))out.push({miss:o.label||o.k+' line '+o.a.p+'-'+o.b.p})});return out});
  for(const o of list){if(o.miss){ok(false,`${k}: ${o.miss} can't be pressed anywhere`);continue}const q=await p.xy(o);await p.down(q,100);const t=await p.txt('#sheetT'),open=await p.evaluate(()=>!document.getElementById('sheet').hidden);ok(open&&t===o.want,`${k}: pressed ${o.want}, card says "${open?t:'nothing'}"`);n++}
  /* the board behind the card has not moved, and a press beside everything closes the card */
  await p.btn('#sheetX');ok(await p.evaluate(()=>document.getElementById('sheet').hidden),k+': the card does not close');
  const before=await p.txt('#tell');await p.btn('[data-a="try"][data-i="0"]');await p.waitForTimeout(1500);ok(await p.evaluate(()=>document.querySelector('[data-a="try"][data-i="0"]').getAttribute('aria-pressed')==='true'),k+': the first try is not lit');ok(await p.txt('#tell')!==before,k+': the sentence stays the same after a try')}
 console.log('        ',n,'parts and lines pressed');await p.context().close()});

await part('job',async()=>{const p=await open('build/1');for(const s of await p.evaluate(()=>__pn.JOBS[0].sol)){const [[a,x],[c,y]]=s.split(' ').map(q=>q.split('.'));await p.drag(await p.port(a,x),await p.port(c,y))}
 ok(await p.evaluate(()=>__pn.JOBS[0].sol.length===__pn.B.links.filter(l=>!l.lock).length),'job 1: dragging does not join');
 await p.btn('#undo');ok(await p.evaluate(()=>__pn.B.links.filter(l=>!l.lock).length===__pn.JOBS[0].sol.length-1),'job 1: undo');
 await p.btn('[data-a="test"]');await p.until(()=>document.querySelector('#out .resB'),'job 1: an unfinished board passes');
 const last=await p.evaluate(()=>__pn.JOBS[0].sol[__pn.JOBS[0].sol.length-1]),[[a,x],[c,y]]=last.split(' ').map(q=>q.split('.'));await p.down(await p.port(a,x));await p.down(await p.port(c,y));
 await p.btn('[data-a="test"]');await p.until(()=>document.querySelector('#out .resG'),'job 1: the finished board does not pass');ok((await p.txt('#nav [aria-pressed="true"]')).includes('✓'),'job 1: no tick');
 /* two tubes that do not fit, and a tube taken off again */
 await p.btn('#nav [data-i="0"]');await p.down(await p.port('ma','OUT'));ok(await p.evaluate(()=>!!__pn.V.from),'a click on a fitting does not start a tube');await p.btn('#say .btn');ok(await p.evaluate(()=>!__pn.V.from),'Cancel does not drop the tube');
 await p.btn('[data-a="showme"]');await p.until(()=>__pn.JOBS[0].sol.length===__pn.B.links.filter(l=>!l.lock).length,'job 1: Show me does not finish',15000);
 const n=await p.evaluate(()=>__pn.B.links.length);await p.waitForTimeout(400);const q=await p.evaluate(()=>{const P=__pn,l=P.B.links.find(l=>!l.lock),z=P.Z.box,a=[];for(let y=z.y;y<z.y+z.h;y+=4)for(let x=z.x;x<z.x+z.w;x+=4){const h=P.V.hit(x,y,9/P.Z.s,true);if(h&&h.l===l)a.push({x,y})}return a[a.length>>1]});await p.down(await p.xy(q));await p.btn('[data-a="cut"]');ok(await p.evaluate(()=>__pn.B.links.length)===n-1,'a tube can not be taken off');
 await p.context().close()});

await part('drill',async()=>{const p=await open('drill/0');await p.btn('[data-a="test"]');ok(/thermostat/i.test(await p.txt('#say')),'drill: Test without a thermostat says nothing');
 await p.btn('[data-a="showme"]');await p.until(()=>!__pn.B.key('ts').st.ask&&['NO','NC','COM'].every(t=>__pn.B.isLinked(__pn.B.key('v'),t)),'drill: Show me does not finish',25000);await p.waitForTimeout(500);
 await p.btn('[data-a="test"]');await p.until(()=>document.querySelector('#out .resG'),'drill: the shown answer does not pass',20000);
 await p.btn('[data-a="again"]');ok(await p.evaluate(()=>__pn.B.key('ts').st.ask===true&&!['NO','NC','COM'].every(t=>__pn.B.isLinked(__pn.B.key('v'),t))),'drill: Start over');await p.context().close()});

await part('call',async()=>{const p=await open('calls');await p.btn('[data-a="call"]');await p.until(()=>__pn.S.calls.c&&!__pn.S.calls.busy,'a call does not open');
 for(const i of [3,16,31]){await p.evaluate(i=>__pn.callOpen(i),i);await p.until(()=>__pn.S.calls.c&&!__pn.S.calls.busy,'call '+i+' does not open',15000);await p.waitForTimeout(200);
  const c=await p.evaluate(()=>{const c=__pn.S.calls.c;return {a:c.a,need:c.need[0],opts:c.opts,s:c.s}});ok(await p.evaluate(()=>!/\d psi|°F/.test([...document.querySelectorAll('#board .ly-tag text')].map(t=>t.textContent).join(' '))),`call ${i}: the board shows readings nobody took`);
  await p.btn(`[data-a="ans"][data-v="${c.a}"]`);ok(/haven't checked/.test(await p.txt('#pan')),`call ${i}: the right cause counts without a check`);
  for(const id of c.need){const m=id.match(/^(look|room):(.*)/);if(m)await p.down(await p.part(m[2]));else{const [k,t]=id.replace(/^hiss:/,'').split('.');await p.down(await p.part(k));await p.btn(`#sheet [data-a="probe"][data-t="${t}"]`)}await p.waitForTimeout(60)}
  ok(await p.evaluate(n=>document.querySelectorAll('.nb li').length>=1,0),`call ${i}: nothing in the notebook`);
  await p.btn(`[data-a="ans"][data-v="${c.a}"]`);ok(await p.evaluate(()=>__pn.S.calls.done&&__pn.S.calls.own),`call ${i}: the proven cause does not count`);
  await p.btn('[data-a="mend"]');await p.waitForTimeout(200);ok(await p.evaluate(()=>__pn.S.calls.fixed&&!__pn.B.parts.some(q=>q.st.fault)),`call ${i}: the repair does nothing`)}
 await p.btn('#modes [data-m="run"]');await p.waitForTimeout(200);ok(await p.evaluate(()=>!__pn.V.hid&&document.querySelectorAll('#board .ly-tag text').length>0),'after a call the ready systems show no readings');await p.context().close()});

await part('own',async()=>{const p=await open('run/one');await p.btn('[data-a="take"]');await p.waitForTimeout(300);ok(await p.evaluate(()=>__pn.S.mode==='own'&&__pn.B.parts.length===8),'Take it to my board');
 await p.btn('[data-a="cat"][data-i="0"]');await p.btn('[data-a="add"][data-v="gauge"]');ok(await p.evaluate(()=>__pn.B.parts.length===9),'a press in the parts list adds nothing');
 const g=await p.part('Gauge'),was=await p.evaluate(()=>{const q=__pn.B.named('Gauge');return [q.x,q.y]});await p.drag(g,[g[0]-60,g[1]-40]);ok(await p.evaluate(w=>{const q=__pn.B.named('Gauge');return q.x<w[0]&&q.y<w[1]},was),'a part can not be dragged');
 await p.drag(await p.port('Gauge','G').catch(async()=>p.port('Gauge',await p.evaluate(()=>__pn.T.gauge.ports[0][0]))),await p.port('Main air','OUT'));ok(await p.evaluate(()=>__pn.B.isLinked(__pn.B.named('Gauge'),__pn.T.gauge.ports[0][0])),'a gauge can not be joined to the main');
 await p.waitForTimeout(1200);ok(await p.evaluate(()=>/1[89]|2[01]/.test(document.querySelector('#tell').innerText+__pn.T.gauge.look(__pn.B.named('Gauge')))),'the gauge does not read the main air');
 await p.down(await p.part('Gauge'));await p.btn('[data-a="drop"]');ok(await p.evaluate(()=>__pn.B.parts.length===8),'Take it off the board');await p.btn('#say .btn');ok(await p.evaluate(()=>__pn.B.parts.length===9),'Undo in the message');
 await p.btn('[data-a="tab"][data-v="check"]');await p.btn('[data-a="lint"]');ok((await p.txt('#out')).length>20,'Check my build says nothing');
 await p.btn('[data-a="tab"][data-v="file"]');const [d]=await Promise.all([p.waitForEvent('download'),p.btn('[data-a="save"]')]),f=path.join(os.tmpdir(),'pn-board-test.json');await d.saveAs(f);ok(JSON.parse(fs.readFileSync(f,'utf8')).parts.length===9,'the saved file does not hold the board');
 await p.btn('[data-a="empty"]');await p.waitForTimeout(150);await p.btn('.bkAsk [data-v="0"]');ok(await p.evaluate(()=>__pn.B.parts.length===9&&!document.querySelector('.bkAsk')),'No in the question empties the board');
 await p.btn('[data-a="empty"]');await p.waitForTimeout(150);await p.btn('.bkAsk [data-v="1"]');ok(await p.evaluate(()=>__pn.B.parts.length===0),'Yes in the question does not empty the board');await p.btn('#undo');ok(await p.evaluate(()=>__pn.B.parts.length===9),'Undo does not bring the board back');
 await p.evaluate(()=>{const q=__pn.S.own.B;q.parts.slice().forEach(x=>q.drop(x))});await p.setInputFiles('#file',f);await p.waitForTimeout(400);ok(await p.evaluate(()=>__pn.B.parts.length===9&&__pn.B.links.length===8),'a saved file can not be opened');
 /* the link holds the whole board: somebody else opens it, and their own board stays */
 await p.context().grantPermissions(['clipboard-read','clipboard-write']);const link=await p.evaluate(async()=>{let s='';navigator.clipboard.writeText=async t=>{s=t};document.querySelector('[data-a="link"]').click();for(let i=0;i<40&&!s;i++)await new Promise(r=>setTimeout(r,50));return s});ok(/#own=/.test(link),'no link: '+link.slice(0,60));
 if(link){const mine=JSON.stringify({parts:[{id:'p1',type:'room',x:100,y:100,label:'My room',st:{T:70}}],links:[],nid:2,Tout:30}),q=await open(link.split('#')[1],{ls:['pn-board',mine]});ok(await q.evaluate(()=>__pn.S.mode==='own'&&__pn.B.parts.length===9),'the link does not open the board');ok(await q.evaluate(()=>/My room/.test(localStorage.getItem('pn-board'))),'a board from a link writes over the saved one');
  await q.btn('[data-a="tab"][data-v="file"]');await q.btn('[data-a="mine"]');ok(await q.evaluate(()=>!!__pn.B.named('My room')),'Back to my own');await q.context().close()}
 /* what the browser keeps is the board. A fresh page gets it handed over: a reload of a file address can lose its storage in a headless browser */
 await p.waitForTimeout(600);{const kept=await p.evaluate(()=>localStorage.getItem('pn-board')),q=await open('run/heat',{ls:['pn-board',kept||'null']});await q.btn('#modes [data-m="own"]');ok(await q.evaluate(()=>__pn.B.parts.length===9&&__pn.B.links.length===8),'the board is not there on the next visit');await q.context().close()}
 await p.btn('#diag');ok(await p.evaluate(()=>document.getElementById('board').classList.contains('diag')),'Diagram view');const [pic]=await Promise.all([p.waitForEvent('download'),p.btn('#png')]),g2=path.join(os.tmpdir(),'pn-board-test.png');await pic.saveAs(g2);ok(fs.statSync(g2).size>15000,'the saved picture is empty');
 await p.emulateMedia({media:'print'});ok(await p.evaluate(()=>getComputedStyle(document.querySelector('.side')).display==='none'&&document.getElementById('board').getBoundingClientRect().width>300),'the printed page');await p.context().close()});

/* a phone, with touches as the browser gets them from a finger */
await part('phone',async()=>{const p=await open('build/1',{w:390,h:844,touch:true}),c=await p.context().newCDPSession(p),T=(type,pts)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],i)=>({x,y,id:i}))});
 const tap=async q=>{await T('touchStart',[q]);await p.waitForTimeout(90);await T('touchEnd',[]);await p.waitForTimeout(160)},slide=async(a,z)=>{await T('touchStart',[a]);await p.waitForTimeout(30);for(let i=1;i<=10;i++){await T('touchMove',[[a[0]+(z[0]-a[0])*i/10,a[1]+(z[1]-a[1])*i/10]]);await p.waitForTimeout(16)}await T('touchEnd',[]);await p.waitForTimeout(300)};
 const see=async get=>{let q=await get();await p.evaluate(([x,y])=>{const w=document.getElementById('wrap'),r=w.getBoundingClientRect();w.scrollLeft+=x-(r.left+r.right)/2;scrollBy(0,y-innerHeight*.4)},q);await p.waitForTimeout(100);return get()};
 ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'phone: the page is wider than the screen');ok((await p.txt('#ask')).length>60,'phone: the task does not stand above the board');
 for(const s of await p.evaluate(()=>__pn.JOBS[0].sol)){const [[a,x],[d,y]]=s.split(' ').map(q=>q.split('.'));await tap(await see(()=>p.port(a,x)));await tap(await see(()=>p.port(d,y)))}
 ok(await p.evaluate(()=>__pn.JOBS[0].sol.length===__pn.B.links.filter(l=>!l.lock).length),'phone: tapping two fittings does not join them');
 const s0=await p.evaluate(()=>__pn.Z.s),r=await p.evaluate(()=>{const r=document.getElementById('wrap').getBoundingClientRect();return [r.left+r.width/2,Math.min(innerHeight-120,Math.max(120,r.top+r.height/2))]});await T('touchStart',[[r[0]-40,r[1]],[r[0]+40,r[1]]]);for(let i=1;i<=8;i++){await T('touchMove',[[r[0]-40-i*8,r[1]],[r[0]+40+i*8,r[1]]]);await p.waitForTimeout(16)}await T('touchEnd',[]);await p.waitForTimeout(200);ok(await p.evaluate(()=>__pn.Z.s)>s0*1.5,'phone: two fingers do not zoom');
 await p.evaluate(()=>__pn.Z.toFit());await tap(await see(()=>p.part('ts')));await p.waitForTimeout(500);ok(await p.txt('#sheetT')==='Thermostat','phone: a tap on the thermostat opens '+await p.txt('#sheetT'));
 ok(await p.evaluate(()=>{const P=__pn,q=P.B.key('ts'),r=document.getElementById('board').getBoundingClientRect(),y=r.top+(q.y+40-P.Z.box.y)*P.Z.s;return y>0&&y<document.getElementById('sheet').getBoundingClientRect().top}),'phone: the card covers its part');
 /* one finger over the board scrolls the page; on my board a part follows the finger, the room only after it was picked */
 await p.evaluate(()=>{document.getElementById('sheetX').click();__pn.setMode('own');__pn.ownAdd('room',{x:260,y:200});__pn.ownAdd('gauge',{x:200,y:180});document.getElementById('drawing').scrollIntoView()});await p.waitForTimeout(400);
 const at=()=>p.evaluate(()=>['Room','Gauge'].map(k=>{const q=__pn.B.named(k);return [q.x,q.y]})),a0=await at();await p.evaluate(()=>{__pn.V.sel=null});const gp=await see(()=>p.part('Gauge'));await slide(gp,[gp[0]+70,gp[1]+50]);const a1=await at();ok(a1[1][0]>a0[1][0]&&a1[1][1]>a0[1][1],'phone: a part does not follow the finger');
 const sc=()=>p.evaluate(()=>scrollY+document.getElementById('wrap').scrollTop),rp=await see(()=>p.part('Room')),y0=await sc();await slide(rp,[rp[0],rp[1]-160]);const a2=await at();ok(a2[0][0]===a1[0][0]&&a2[0][1]===a1[0][1],'phone: a swipe over the room moves the room');ok(await sc()>y0,'phone: a swipe over the room scrolls nothing');
 await p.context().close()});
fails.forEach(f=>console.log('FAIL',f));console.log(fails.length?fails.length+' failures':'all good');await b.close();process.exit(fails.length?1:0)})();
