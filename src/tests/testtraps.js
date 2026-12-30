// Steam traps page: every trap with everything that can come down the pipe and every fault, the chooser against the makers' first choices, a test round played with real presses, sizes against Hoffman's table
const {chromium}=require('playwright');const fails=[];const ok=(c,m)=>{if(!c)fails.push(m)};
(async()=>{const b=await chromium.launch();const url='file://'+process.cwd()+'/full-tool-trap-tool.html';
const open=async(w,h,o={})=>{const p=await b.newPage({viewport:{width:w,height:h},...o});p.on('pageerror',e=>fails.push('error '+e.message));await p.addInitScript(()=>{try{localStorage.setItem('ls-disc','1')}catch(e){}});await p.goto(url);await p.waitForTimeout(200);return p};
const p=await open(1280,900);
// how the traps behave: seconds of steam lost in the last minute of two, and where the water went
const R=await p.evaluate(()=>{const TP=LESSON.TP,o=[];for(const k in TP.T){const t=TP.T[k];for(let f=0;f<(t.opt?t.opt[1].length:1);f++)for(let i=t.noair?1:0;i<4;i++){const m=TP.new(k,{in:i,f});let bad="",loss=0,air=1;TP.play(m,60);TP.play(m,60,m=>{for(const q in m.S)if(typeof m.S[q]==="number"&&!isFinite(m.S[q]))bad=q;if(m.S.lost>0)loss+=.05;if(TP.say(m).includes("undefined")||TP.say(m).includes("NaN"))bad="text"});o.push({k,f,i,bad,loss:+loss.toFixed(1),w:+m.S.w.toFixed(2),air:+m.S.air.toFixed(2),out:m.S.fo})}}return o});
const get=(k,f,i)=>R.find(r=>r.k===k&&r.f===f&&r.i===i);
for(const r of R){ok(!r.bad,`${r.k} ${r.f} ${r.i}: ${r.bad}`);if(process.argv[2]==='-v')console.log(JSON.stringify(r))}
for(const k of ['rad','ft','ib','bp','ff','bm','le','ob'])for(let i=k==='ob'?1:0;i<4;i++)ok(get(k,0,i).loss===0,`a good ${k} loses steam with ${i}`);
ok(get('td',0,1).loss===0&&get('td',0,2).loss===0&&get('td',0,3).loss>0,'a good disc trap loses steam only when no water comes');
for(const k of ['imp','or','ven','lab'])ok(get(k,0,3).loss>50,k+' cannot shut');
for(const [k,f] of [['rad',1],['bp',1],['ib',1],['td',1],['td',2],['ft',3]])ok(get(k,f,3).loss>5,`${k} fault ${f} blows steam`);
for(const [k,f] of [['rad',2],['ft',1]])ok(get(k,f,0).air>.6,`${k} fault ${f} keeps the air in`);
ok(get('td',3,0).air>.4,'an air-locked disc keeps the air in');
for(const [k,f] of [['rad',2],['ft',2],['ib',2]])ok(get(k,f,1).w>.9&&get(k,f,1).loss===0,`${k} fault ${f} backs water up`);
for(const k of ['rad','ft','bp','bm','le'])ok(get(k,0,0).air===0,`${k} gets rid of the air`);
// the chooser: what counts as right fits, and no wrong answer fits
const J=await p.evaluate(()=>{const TP=LESSON.TP;return TP.JOBS.map(q=>({n:q[0],good:q[4].map(k=>TP.judge(k,q[1],q[2])[0]),rest:Object.keys(TP.FIT).filter(k=>!q[4].includes(k)&&!q[5][k]).map(k=>[k,TP.judge(k,q[1],q[2])[0],TP.judge(k,q[1],q[2])[1].length])}))});
for(const q of J){ok(q.good.every(v=>v===2),`${q.n}: a right answer that does not fit ${q.good}`);for(const [k,v,n] of q.rest)ok(v<2&&n>0,`${q.n}: ${k} fits (${v}) or has no reason`);ok(q.rest.length>1,q.n+': too few wrong answers')}
// rounds: enough of each fault, the float traps never both the same, and the tests always lead to one tag
const D=await p.evaluate(async()=>{document.querySelector('[data-ltab="round"]').click();await new Promise(r=>setTimeout(r,200));const RD=LESSON.TP.RD,bad=[];for(let i=0;i<400;i++){const tr=RD.make(),n=q=>tr.filter(t=>t.s===q).length;if(n(0)<2||n(1)<2||!n(2)||!n(3))bad.push('mix '+tr.map(t=>t.s));for(const t of tr){if(RD.left(t).length!==4)bad.push('answer known before testing');for(const u of t.k==="rad"?["T","E","G"]:["T","E","V","G"]){t.u[u]=1;if(!RD.left(t).includes(t.s))bad.push('the truth is ruled out')}if(RD.left(t).length!==1)bad.push('all tools and still open: '+t.k+t.s);if(/undefined|NaN/.test(RD.why(t)+RD.fix(t)))bad.push('text '+t.k+t.s);t.u={T:1};if(t.k!=="rad"&&RD.left(t).length<2)bad.push('a thermometer proves a '+t.k)}}return [...new Set(bad)]});fails.push(...D);
// one round with real presses, best tool first: 8 of 8 in the shortest time, and a guess is refused
const press=async s=>{const e=p.locator(s).first();await e.scrollIntoViewIfNeeded();const r=await e.boundingBox();await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down();await p.waitForTimeout(90);await p.mouse.up();await p.waitForTimeout(60)};
const st=()=>p.evaluate(()=>{const S=LESSON.TP.RD.pan.run.api.S,t=S.tr[S.i];return {k:t.k,s:t.s,tag:t.tag,min:S.min,no:t.no}});
await press('[data-run="g0"]');ok((await st()).tag===null&&(await st()).no===1,'a tag without any test counts');
for(let i=0;i<8;i++){const t=await st(),first={rad:'T',ft:'V',ib:'E',td:'E'}[t.k];await press(`[data-run="u${first}"]`);if(t.s>1)await press('[data-run="uG"]');await press(`[data-run="g${t.s}"]`);ok((await st()).tag===t.s,`trap ${i+1} (${t.k} ${t.s}) refused the right tag`);if(i<7)await press('[data-run="next"]')}
const rep=await p.textContent('#rdRep');const [,m,par]=rep.match(/tested for (\d+) minutes\. With the best tool first it takes (\d+)/)||[];ok(/8 of 8 right/.test(rep)&&m===par,'report: '+rep.slice(0,160));
await press('[data-rnew]');ok(await p.evaluate(()=>LESSON.TP.RD.pan.run.api.S.tr.every(t=>t.tag===null))&&(await p.textContent('#rdRep'))==='','new round');
// sizes: Hoffman's own points come back, a control valve and a high return change the answer
await p.evaluate(()=>document.querySelector('[data-ltab="size"]').click());const Z=await p.evaluate(()=>{const f=(w,p,cv,up,sf)=>{const j=LESSON.TP.job({w,p,cv,up,sf});return {d:j.d,need:j.need,best:j.best&&[j.best.q[0],j.best.q[1],Math.round(j.best.cap)],caps:j.r.map(r=>Math.round(r.cap))}};return {a:f(6,2,1,0,1),b:f(6,2,1,1,1),c:f(6,8,0,0,1),d:f(6,5,1,0,1),e:f(18,2,1,0,2)}});
ok(Z.a.d===.5&&Z.a.need===400&&String(Z.a.best)==='¾ or 1 in.,30,470'&&String(Z.a.caps)==='500,770,1700,3150,470,550,800,210,130,80','sizing at half a psi '+JSON.stringify(Z.a));
ok(Z.b.d<0&&!Z.b.best,'a coil under half a psi cannot lift water');ok(Z.c.best[1]>=75&&Z.c.d===75,'75 psi needs a trap made for it '+JSON.stringify(Z.c));ok(Z.d.d===2,'20 psi with a control valve counts 2 psi');ok(!Z.e.best,'12,000 lb/h is too much for one');
// names of parts can be pressed while the trap runs
await p.evaluate(()=>document.querySelector('[data-ltab="cut"]').click());await p.waitForTimeout(200);
for(const k of ['ft','ib','td']){await press(`[data-trap="${k}"]`);const pt=await p.evaluate(()=>{const e=document.querySelector('#tpRun svg text'),all=[...document.querySelectorAll('#tpRun svg [data-p]')].map(g=>{const t=g.querySelector('text'),r=t&&t.getBoundingClientRect();return r&&{id:g.dataset.p,x:r.left+r.width/2,y:r.top+r.height/2}}).filter(Boolean);return all});ok(pt.length>3,k+': names to press');
 for(const q of pt){await p.mouse.move(q.x,q.y);await p.mouse.down();await p.waitForTimeout(100);await p.mouse.up();await p.waitForTimeout(40);const n=await p.textContent('#tpRun .runN'),want=await p.evaluate(([k,id])=>LESSON.TP.T[k].parts.find(x=>x[0]===id)[1],[k,q.id]);ok(n.startsWith(want+'.'),`${k}: pressing ${want} says ${n.slice(0,40)}`)}}
// phones: nothing wider than the screen on any tab
const ph=await open(390,800,{isMobile:true,hasTouch:true});for(const t of ['cut','which','round','size']){await ph.evaluate(t=>document.querySelector(`[data-ltab="${t}"]`).click(),t);await ph.waitForTimeout(200);ok(await ph.evaluate(()=>document.documentElement.scrollWidth<=screen.width+1),'sideways scroll on '+t)}
await b.close();if(fails.length){console.log('FAIL '+fails.length+'\n'+[...new Set(fails)].slice(0,40).join('\n'));process.exit(1)}console.log('traps ok, '+R.length+' states')})();
