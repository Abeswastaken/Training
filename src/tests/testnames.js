// Tap a part in the drawing of a lesson and it says what it is. A few parts of every step, with the mouse at a desk, or with a finger on a phone (W=390):
//  the right name comes up in the box of its drawing, drawing and text stay where they are, the words are in the window and not on top of the part, and they are gone at the next step
//  LINKS=1  every "More on the trainer" that came up opens the card of that part
// From src: node tests/testnames.js [part of a path] . N=5: parts per step. SHARD=2/3: the second third of the lessons
const {chromium}=require('playwright'),path=require('path'),W=require('./walk.js'),w=+process.env.W||1280,N=+process.env.N||3;process.env.LESSONS='1';
let did=0,bad=0,lessons=0;const say=(...a)=>{bad++;console.log(...a)},links=new Set();
const one=async(pg,_,{p,errs})=>{if(!await p.evaluate(()=>!!(window.KTRAIN||window.KPARTS)))return;lessons++;const n=await p.evaluate(()=>__ls.L.steps.length);
 for(let s=0;s<n;s++){await p.evaluate(s=>{__ls.showTab('learn');__ls.showStep(s);scrollTo(0,0)},s);await p.waitForTimeout(120);const at=pg+' step '+(s+1);
  const ks=await p.evaluate(()=>[...new Set([...document.querySelectorAll('#tab-learn .drawing svg [data-p]')].filter(e=>!e.closest('.lsTap,.lsBox,.lsAsk')&&getComputedStyle(e).cursor==='pointer'&&e.getBoundingClientRect().width>6).map(e=>e.dataset.p))]),st=Math.max(1,ks.length/N);
  for(let i=0;i<N&&Math.floor(i*st)<ks.length;i++){const k=ks[Math.floor(i*st)];
   /* the place on it that has most of it around */
   const a=await p.evaluate(k=>{const e=[...document.querySelectorAll('#tab-learn .drawing svg [data-p]')].find(e=>e.dataset.p===k&&e.getBoundingClientRect().width>6);if(!e)return null;e.scrollIntoView({block:'center',inline:'center',behavior:'instant'});const r=e.getBoundingClientRect(),hit=[];
    for(let i=0;i<121;i++){const x=r.x+r.width*(.05+.09*(i%11)),y=r.y+r.height*(.05+.09*(i/11|0)),t=document.elementFromPoint(x,y),g=t&&t.closest('svg [data-p]');hit[i]=g&&g.dataset.p===k?[x,y,g]:null}
    let best=null,most=-1;for(let i=0;i<121;i++){if(!hit[i])continue;let n=0;for(let a=-2;a<3;a++)for(let b=-2;b<3;b++){const c=i%11+a,d=(i/11|0)+b;if(c>=0&&c<11&&d>=0&&d<11&&hit[d*11+c])n+=3-Math.max(Math.abs(a),Math.abs(b))}if(n>most){most=n;best=hit[i]}}
    if(!best||most<8)return null;const d=best[2].closest('.drawing').getBoundingClientRect(),c=document.querySelector('.lsCol').getBoundingClientRect();return {x:best[0],y:best[1],d:[d.x,d.y+scrollY],c:[c.x,c.y+scrollY],top:getComputedStyle(best[2].closest('.drawing')).position==='sticky'}},k);if(!a)continue;did++;
   if(w<700)await p.touchscreen.tap(a.x,a.y);else{await p.mouse.move(a.x,a.y);await p.mouse.down();await p.waitForTimeout(40);await p.mouse.up()}await p.waitForTimeout(60);
   /* the page may scroll a little to bring part and words side by side */
   await p.evaluate(async()=>{let y=-1;for(let i=0;i<30&&y!==scrollY;i++){y=scrollY;await new Promise(r=>setTimeout(r,70))}});
   const r=await p.evaluate(([k,x,y])=>{const d=[...document.querySelectorAll('#tab-learn .drawing')].find(d=>d.dataset.pn),n=d&&d.querySelector('.lsPn');if(!n)return null;const b=e=>e.getBoundingClientRect(),q=b(d),m=b(n),c=b(document.querySelector('.lsCol')),g=b(d.querySelector(`svg [data-p="${d.dataset.pn}"]`)),s=b(d.querySelector('svg')),said=(n.querySelector('b')||{}).textContent;
     const own=(window.KPARTS||{})[k],all=(window.KTRAIN||[]).map(t=>t[1][k]).concat([own]).filter(Boolean).map(v=>{const e=document.createElement('i');e.innerHTML=v[0]+'.';return e.textContent});
     return {k:d.dataset.pn,said,right:all.includes(said)||!all.length,near:[...d.querySelectorAll(`svg [data-p="${d.dataset.pn}"]`)].map(b).some(g=>x>g.x-9&&x<g.right+9&&y>g.y-9&&y<g.bottom+9),u:(n.querySelector('a')||{}).href,d:[q.x,q.y+scrollY],c:[c.x,c.y+scrollY],on:Math.min(g.bottom,g.top+60,s.bottom)>m.top+1&&g.top<m.bottom-1,low:m.bottom>innerHeight+1&&s.top<innerHeight-m.height,wide:n.scrollWidth>n.clientWidth+1}},[k,a.x,a.y]);
   if(!r){say(at,k,'nothing comes up');continue}
   if(r.k!==k){if(w>=700||!r.near)say(at,k,'tells about',r.k)}else if(!r.right)say(at,k,'says',r.said);
   const far=(u,v)=>Math.hypot(u[0]-v[0],u[1]-v[1])>1.5;if(!a.top&&far(r.d,a.d))say(at,k,'the drawing moved');if(w>=900&&far(r.c,a.c))say(at,k,'the text moved');
   if(r.on&&r.k===k)say(at,k,'the words cover the part');if(r.low)say(at,k,'the words are below the window');if(r.wide)say(at,k,'the words are cut off');if(r.u)links.add(r.u.replace(/^file:\/\/\/?(?=[a-z])/,'/'))}
  if(ks.length&&await p.evaluate(()=>{__ls.showStep(document.getElementById('lsBack').disabled&&__ls.L.steps.length>1?1:0);return !!document.querySelector('#tab-learn .lsPn:not(.hint)')}))say(at,'the words are still there at the next step')}
 errs.forEach(e=>say(pg,'ERROR',e))};
(async()=>{const b=await chromium.launch();await W.run(b,W.pages(process.argv[2]),one,{w,h:w<700?844:900});let L=0;
 if(process.env.LINKS){const names=require('../part_names.json'),q=[...links].sort();const go=async()=>{for(let u;(u=q.shift());){const [pg,h]=u.split('#'),[,s,k]=h.split('/'),o=pg.replace(/^\//,'').split('/')[0],p=await b.newPage({viewport:{width:1280,height:900}});L++;await p.route(/^https?:/,r=>r.abort());await p.addInitScript(k=>k.forEach(k=>localStorage.setItem(k+'-disc','1')),W.NOTICES);
   await p.goto('file://'+path.join(__dirname,'..','..',o,'index.html')+'#'+h);await p.waitForTimeout(450);const want=((names[o]||{})[s]||{})[k],t=await p.evaluate(()=>[...document.querySelectorAll('h2,h3,h4')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&r.bottom>0&&r.top<innerHeight}).map(e=>e.innerHTML.trim().toLowerCase()));
   if(!want||!t.includes(want[0].toLowerCase()))say(u,'does not open the card "'+(want?want[0]:'?')+'"');await p.close()}};await Promise.all([1,2,3,4].map(go))}
 bad+=W.bad;console.log(`${lessons} lessons, ${did} parts tapped${process.env.LINKS?`, ${L} links opened`:''}, ${bad} to look at`);await b.close();process.exit(bad?1:0)})();
