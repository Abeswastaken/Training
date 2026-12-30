/* The icons, and the pictures that show when somebody shares a link: src/pics/ (build_site.py copies them to the site).
   favicon.svg is drawn by hand. Run this from src after `python3 build_all.py` when a picture on a card, a name or favicon.svg changed:  node tests/mkpics.js */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const SRC=path.join(__dirname,'..'),OUT=path.join(SRC,'pics');
(async()=>{const b=await chromium.launch(),icon=fs.readFileSync(path.join(OUT,'favicon.svg'),'utf8');fs.mkdirSync(path.join(OUT,'og'),{recursive:true});
 for(const [f,n,bg] of [['apple-touch-icon.png',180,1],['icon-192.png',192,0],['icon-512.png',512,0]]){const p=await b.newPage({viewport:{width:n,height:n}});
  /* the iPhone rounds the corners itself, so its picture fills the square */
  await p.setContent(`<style>*{margin:0}body{background:${bg?'#2b3236':'none'}}svg{display:block;width:${n}px;height:${n}px}</style>${icon}`);await p.screenshot({path:path.join(OUT,f),omitBackground:!bg});await p.close()}
 const h=await b.newPage({viewport:{width:1200,height:630}});await h.goto('file://'+path.join(SRC,'..','index.html'));await h.waitForTimeout(800);
 const cards=await h.evaluate(()=>[...document.querySelectorAll('.card')].map(c=>[c.id.slice(2),c.querySelector('h3').textContent]));
 /* one card's picture with its name on the plate; the home page gets three of them */
 for(const [id,name] of [['home','HVAC Trainers'],...cards]){
  await h.evaluate(([id,name])=>{let d=document.getElementById('og');if(!d){d=document.createElement('div');d.id='og';document.body.append(d)}
   const use=(p,x,y,w,hh)=>`<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${hh}px"><use href="#a-${p}"/></svg>`;
   const pic=id==='home'?use('refrigeration',0,0,800,470)+use('wiring',800,0,400,235)+use('steam',800,235,400,235):use(id,0,-90,1200,675);
   d.style.cssText='position:fixed;inset:0;z-index:99;width:1200px;height:630px;overflow:hidden;background:#2b3236';
   d.innerHTML=pic+`<div style="position:absolute;left:0;right:0;bottom:0;height:160px;background:#2b3236;color:#e9ecee;display:flex;align-items:center;justify-content:space-between;padding:0 48px;box-sizing:border-box"><b style="font:700 84px/1 var(--display);text-transform:uppercase;letter-spacing:.015em;white-space:nowrap">${name}</b><span style="font:500 27px/1.35 var(--body);color:#c3cbcf;text-align:right;white-space:nowrap;flex:none">${id==='home'?'Free simulators for apprentices<br>':''}training.colvinj.com</span></div>`;
   const t=d.querySelector('b'),s=d.querySelector('span');for(let f=84;f>40&&t.offsetWidth+s.offsetWidth>1200-96-36;f-=2)t.style.fontSize=f+'px'},[id,name]);
  await h.waitForTimeout(120);await h.screenshot({path:path.join(OUT,'og',id+'.jpg'),type:'jpeg',quality:80})}
 await b.close();const kb=fs.readdirSync(path.join(OUT,'og')).reduce((s,f)=>s+fs.statSync(path.join(OUT,'og',f)).size,0);console.log(cards.length+1,'pictures for shared links,',Math.round(kb/1024),'KB, and 3 icons')})();
