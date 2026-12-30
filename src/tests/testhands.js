// Random hands on every page: presses, picks and pulls whatever can be seen and watches for errors and for NaN or undefined in the words.
//   node tests/testhands.js [part of a page's path ...]     run it in src after python3 build_all.py
// N=300 more presses on each page (80), SEED=2 other hands (1; the same seed presses the same things), W=390 a phone (1280), TOP=1 only trainers and tools, without the lessons. Exits 1 on any find, with the last presses before it.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'../..'),N=+process.env.N||80,SEED=+process.env.SEED||1,W=+process.env.W||1280,only=process.argv.slice(2);
const PAGES=[];(function walk(d,r){for(const f of fs.readdirSync(d,{withFileTypes:true})){if(f.isDirectory()){if(!/^(src|\.git|node_modules|fonts)$/.test(f.name))walk(d+'/'+f.name,r+f.name+'/')}
 else if(f.name==='index.html'&&fs.statSync(d+'/'+f.name).size>30000&&(!process.env.TOP||r.split('/').length<3)&&(!only.length||only.some(q=>r.includes(q))))PAGES.push(r)}})(ROOT,'');
(async()=>{const b=await chromium.launch(),all=PAGES.length;let bad=0;
 const hands=([N,seed])=>new Promise(async done=>{let q=seed*7919+13;const rnd=()=>{q=(q*1103515245+12345)&0x7fffffff;return q/0x7fffffff},trail=[],out=[],seen={},wrong=/\bNaN\b|undefined|\[object |Infinity/;
  const words=()=>{const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())if(wrong.test(n.data)&&!/^(SCRIPT|STYLE)$/.test(n.parentElement.tagName)&&n.parentElement.getClientRects().length)return n.data.trim().slice(0,120);return ''};
  for(let i=0;i<N;i++){
   /* nobody can press what lies behind an open window */
   const box=[...document.querySelectorAll('[aria-modal="true"]')].filter(e=>e.getClientRects().length).pop()||document;
   const l=[...box.querySelectorAll('button,select,input,summary,[data-p],[role="button"],textarea')].filter(e=>!e.disabled&&e.getClientRects().length&&getComputedStyle(e).pointerEvents!=='none'&&!e.closest('footer')&&!/feedback|home/i.test(e.textContent.slice(0,40))&&!(e.dataset&&(e.dataset.sim||e.dataset.ltab)&&rnd()<.6));if(!l.length)break;
   const e=l[Math.floor(rnd()*l.length)],fire=(...t)=>t.forEach(k=>e.dispatchEvent(new Event(k,{bubbles:true})));
   trail.push([e.tagName.toLowerCase(),e.id,Object.entries(e.dataset||{}).slice(0,2).map(x=>x.join('=')).join(','),(e.textContent||'').trim().replace(/\s+/g,' ').slice(0,26)].filter(Boolean).join(' '));if(trail.length>4)trail.shift();
   try{if(e.tagName==='SELECT'){const o=[...e.options].filter(o=>!o.disabled);if(o.length){e.value=o[Math.floor(rnd()*o.length)].value;fire('change','input')}}
    else if(e.type==='range'){const a=+e.min,z=+e.max;e.value=rnd()<.3?a:rnd()<.4?z:a+(z-a)*rnd();fire('input','change')}
    else if(e.tagName==='TEXTAREA'||e.tagName==='INPUT'&&/text|number|search/.test(e.type)){e.value=rnd()<.2?'':rnd()<.3?'abc':String(Math.round(rnd()*200));fire('input','change')}
    else if(e.ownerSVGElement){const r=e.getBoundingClientRect(),o={bubbles:true,cancelable:true,clientX:r.x+r.width/2,clientY:r.y+r.height/2,pointerId:1,isPrimary:true,button:0,pointerType:'mouse'};e.dispatchEvent(new PointerEvent('pointerdown',o));e.dispatchEvent(new PointerEvent('pointerup',o));e.dispatchEvent(new MouseEvent('click',o))}
    else e.click()}catch(x){__E.push('thrown '+x.message)}
   await new Promise(r=>setTimeout(r,rnd()<.15?260:18));const t=i%3?'':words();
   [...__E,...(t?['words: '+t]:[])].forEach(m=>{const k=m.replace(/\d+/g,'#').slice(0,90);if(!seen[k]){seen[k]=1;out.push(m.slice(0,260)+'\n        after: '+trail.join('  >  '))}});__E.length=0}
  done(out)});
 await Promise.all([0,1,2].map(async()=>{let pg;while((pg=PAGES.shift())!==undefined){const c=await b.newContext({viewport:{width:W,height:900},hasTouch:W<500,isMobile:W<500}),p=await c.newPage();let r;
  await p.route(/^https?:/,r=>r.abort());await p.addInitScript(()=>{['rt','ht','at','bt','xt','cg','ch','ct','ls','wb','tb3','mb','ld','pn'].forEach(k=>localStorage.setItem(k+'-disc','1'));window.print=window.alert=()=>0;window.confirm=()=>true;window.prompt=()=>'';window.open=()=>null;window.__E=[];
   const at=e=>String(e&&e.stack||e).split('\n').slice(0,4).map(s=>s.replace(/.*index.html/,'').trim()).join(' < ');addEventListener('error',e=>{if(e.message)__E.push(at(e.error||e.message))});addEventListener('unhandledrejection',e=>__E.push('promise: '+at(e.reason)))});
  try{await p.goto('file://'+ROOT+'/'+pg+'index.html');await p.waitForTimeout(400);r=await p.evaluate(hands,[N,SEED])}catch(e){r=['the page went away: '+e.message.slice(0,160)]}
  if(r.length||only.length)console.log('/'+pg,r.length?r.length+' to look at':'fine');r.slice(0,6).forEach(x=>console.log('     '+x));bad+=r.length;await c.close()}}));
 console.log(`testhands: ${all} pages, ${N} presses each, ${bad?bad+' to look at':'all good'}`);await b.close();process.exit(bad||!all?1:0)})();
