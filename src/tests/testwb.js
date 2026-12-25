/* Wiring Board, content: the part cards with every number on them read off the board's own meter, every fault on every ready system, the
   experiments, the build jobs as given and solved and with the usual mistakes, the meter exercises, every service call, boards of your own
   and saved boards of the old page.   Run from src/dist: node ../tests/testwb.js [part of a section's name]   (exits 1 on any failure) */
const {chromium}=require('playwright');
(async()=>{
const only=process.argv[2]||'',b=await chromium.launch(),pg=await b.newPage({viewport:{width:1400,height:900}}),errs=[];
pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errs.push(m.text())});
await pg.addInitScript(()=>localStorage.setItem('wb-disc','1'));
await pg.goto('file://'+process.cwd()+'/fullwire.html');await pg.waitForTimeout(500);
await pg.evaluate(()=>{const W=__wr;W.S.paused=true;const strip=s=>String(s).replace(/<[^>]+>/g,'');
 window.F=[];window.ok=(c,m)=>{if(!c)F.push(m)};window.strip=strip;
 window.clean=(s,m)=>ok(!/NaN|undefined|null|\[object|Infinity|—|  /.test(s),m+': '+strip(s).slice(0,160));
 window.txt=(p,k)=>{const x=W.CARD[p.type][k];return x===undefined?'':strip(typeof x==='function'?x(p):x)};
 /* one part alone on a board, its state as given */
 window.alone=(t,st)=>{const B=W.mkBoard(),p=B.add(t,0,0,'',st);if('on'in p.st)p.st.on=false;if('on2'in p.st)p.st.on2=false;B.tick(.05);return [B,p]};
 window.at=(p,t)=>p.id+':'+t});
const run=async(name,f,arg)=>{if(!name.includes(only))return;const t=Date.now(),r=await pg.evaluate(f,arg);console.log(name.padEnd(34),((Date.now()-t)/1000).toFixed(1)+' s',r||'')};

await run('part cards',()=>{const W=__wr,used=new Set();let n=0;Object.keys(W.T).forEach(t=>{const C=W.CARD[t];ok(C&&C.s,t+': no card');if(!C)return;n++;const [B,p]=alone(t);
  ['s','w','y','f'].forEach(k=>{const x=txt(p,k);clean(x,`${t}.${k}`);if(x)ok(/[.!?]$/.test(x),`${t}.${k}: no full stop`)});
  const src=typeof C.src==='function'?C.src(p):C.src||[];src.forEach(k=>{used.add(k);ok(W.WSRC[k],`${t}: no source ${k}`)});if(t==='hps')C.src({st:{hi:425}}).forEach(k=>used.add(k));
  (C.faults||[]).forEach(f=>{ok(f.length>=2&&Object.keys(f[1]).length,`${t}: fault ${f[0]}`);(f[2]||'').split(' ').filter(Boolean).forEach(q=>ok((W.T[t].terms||[]).some(r=>r[0]===q),`${t}: fault ${f[0]} names no terminal ${q}`))})});
 Object.keys(W.WSRC).forEach(k=>{ok(used.has(k),'source not used: '+k);ok(/^https:\/\/[^ ]+$/.test(W.WSRC[k][1]),'bad address: '+k)});return n+' cards, '+used.size+' sources'});

/* [part, its state, which text, a pattern whose groups are the numbers, how the board gets the same numbers, how far off they may be] */
await run('numbers on the cards',()=>{const W=__wr;let n=0;
 const oh=(t,st,...prs)=>{const [B,p]=alone(t,st);return prs.map(q=>{const [x,y]=q.split('-');return B.ohms(at(p,x),at(p,y))})};
 const hold=(t,st,x,y,v,s,more)=>{/* the part between two legs of a given voltage */const B=W.mkBoard(),pa=B.add(v>130?'panel':'panel1',0,0,''),p=B.add(t,300,0,'',st);if(v>130)pa.st.v=v;const [a,b]=v>130?['L1','L2']:['H','N'];B.join(pa,a,p,x);B.join(pa,b,p,y);if(more)more(B,pa,p);B.changed();B.run(s);return [B,p,pa]};
 const num=(t,st,k,re,f,tol=.05)=>{const [,p]=alone(t,st),s=txt(p,k),m=s.match(re),nm=`${t}.${k} ${JSON.stringify(st||{})}`;if(!m)return ok(false,`${nm}: ${re} not in "${s.slice(0,140)}"`);const want=f(),got=m.slice(1).map(x=>parseFloat(x.replace(/,/g,'').replace('−','-')));
  got.forEach((g,i)=>{n++;const w=[].concat(want)[i],lim=Math.max(.5*10**-((String(m[i+1]).split('.')[1]||'').length),tol*Math.abs(w));ok(Math.abs(g-w)<=lim+1e-9,`${nm}: the card says ${m[i+1]}, the board ${w==null?w:(+w).toFixed(3)}`)})};
 const volts=(t,st,...prs)=>{const [B,p]=alone(t,st);if('on'in p.st)p.st.on=true;if('on2'in p.st)p.st.on2=true;B.changed();B.run(1);return prs.map(q=>{const [x,y]=q.split('-');return B.volts(at(p,x),at(p,y))})};
 [240,208].forEach(v=>num('panel',{v},'y',/L1 to L2 (\d+) V.*to ground (\d+) V/,()=>volts('panel',{v},'L1-L2','L1-G')));
 num('panel2',{},'y',/L1 to L2, (\d+) V.*or to ground (\d+) V/,()=>volts('panel2',{},'L3-L4','L2-G'));
 num('panel1',{},'y',/L1 to N (\d+) V, L1 to ground (\d+) V/,()=>volts('panel1',{},'H-N','H-G'));
 /* the fuse: seconds until it opens at so many times its amps */
 const blow=x=>{const [B,p]=alone('fuse');let t=0;const S={i:()=>x*p.st.amps,flip(){},dt:.01,v:()=>0};while(!p.st.blown&&t<30){W.T.fuse.step(p,S,{say(){}});t+=.01}return t};
 ok(blow(2)<=5&&blow(2)>.15,'fuse at twice its amps: '+blow(2));ok(blow(3.5)<=.5&&blow(3.5)>.08,'fuse at 3.5 times its amps: '+blow(3.5));ok(blow(1.1)>=30,'fuse opens at 1.1 times its amps');
 const xl=(t,x,y,v,r)=>{const [B,p]=hold(t,{},x,y,v,2,(B,pa,p)=>{if(r){for(let i=0;i<r;i++){const q=B.add('cont',600,200*i,'',{v:24});B.join(p,'R',q,'A1');B.join(p,'C',q,'A2')}}});return [B.volts(at(p,'R'),at(p,'C')),B.iOf(p,'s')||0]};
 num('xfmr',{},'y',/R to C about (\d+) V/,()=>xl('xfmr','240','COM',240)[0],.02);num('xfmr',{},'y',/COM to 240 about (\d+) Ω, COM to 208 about (\d+) Ω/,()=>oh('xfmr',{},'COM-240','COM-208'));num('xfmr',{},'f',/lead give (\d+) V/,()=>xl('xfmr','208','COM',240)[0]);
 num('xfmr1',{},'y',/R to C about (\d+) V/,()=>xl('xfmr1','H','N',120)[0],.02);num('xfmr1',{},'y',/120 to COM about (\d+) Ω/,()=>oh('xfmr1',{},'H-N'));ok(oh('xfmr',{},'R-C')[0]<1&&oh('xfmr1',{},'R-C')[0]<1,'transformers: R to C');
 [24,120,240].forEach(v=>{num('cont',{v},'y',/The coil reads about ([\d,]+) Ω/,()=>oh('cont',{v},'A1-A2'));
  /* the coil's voltage goes up until it pulls in, and down until it lets go */
  const p={id:'x',st:{v}},s={dt:.05,flip(){},v:()=>U,u:0};let U=0,up=0,dn=0;for(U=0;U<v*1.1;U+=v/200){for(let i=0;i<9;i++)W.T.cont.step(p,s,{say(){},after(){}});if(p.st.in){up=U;break}}for(;U>0;U-=v/200){for(let i=0;i<9;i++)W.T.cont.step(p,s,{say(){},after(){}});if(!p.st.in){dn=U;break}}
  num('cont',{v},'w',/pulls in at about ([\d.]+) V and lets go at about (\d+)/,()=>[up,dn],.03)});
 num('relay',{},'y',/coil reads ([\d.]+) Ω/,()=>oh('relay',{},'A-B'));num('seq',{},'y',/about (\d+) Ω/,()=>oh('seq',{},'H1-H2'));
 {const [,p]=alone('seq'),S={dt:.1,flip(){},v:()=>24};let t=0,a=0,b=0,c=0,d=0;for(;t<60;t+=.1){W.T.seq.step(p,S);if(p.st.a&&!a)a=t;if(p.st.b&&!b)b=t}S.v=()=>0;for(t=0;t<100;t+=.1){W.T.seq.step(p,S);if(!p.st.b&&!c)c=t;if(!p.st.a&&!d)d=t}num('seq',{},'w',/after about (\d+) s, the second after about (\d+) s/,()=>[a,b]);ok(c<d&&d<66&&d>50,`sequencer opens after ${c.toFixed(0)} and ${d.toFixed(0)} s`)}
 num('potrel',{},'y',/about (\d+) kΩ/,()=>oh('potrel',{},'5-2')[0]/1e3);{const p={id:'x',st:{}};let U=250;const S={dt:.05,flip(){},v:()=>U};for(;U<340&&!p.st.in;U++)for(let i=0;i<9;i++)W.T.potrel.step(p,S,{say(){},after(){}});num('potrel',{},'w',/At about (\d+) V/,()=>U,.02)}
 /* controls */
 const flipAt=(t,key,st,from,to,q)=>{const [,p]=alone(t,st),S={env:{},dt:.1,flip(){},v:()=>0,i:()=>0,e:()=>({I:[0,0],V:[0,0]})},say={say(){},after(){}};let x=from;const d=Math.sign(to-from)*.5;S.env[q]=x;W.T[t].step(p,S,say);const was=!!p.st[key];for(;d>0?x<=to:x>=to;x+=d){S.env[q]=x;W.T[t].step(p,S,say);if(!!p.st[key]!==was)return x}return null};
 [{},{hi:425,re:325}].forEach(st=>num('hps',st,'w',/opens at (\d+) psig and closes again at (\d+)/,()=>[flipAt('hps','open',st,200,700,'pd'),flipAt('hps','open',{...st,open:true},(st.hi||610)-1,200,'pd')],.01));
 [{},{lo:23,hi:55}].forEach(st=>num('lps',st,'w',/opens at (\d+) psig and closes again at (\d+)/,()=>[flipAt('lps','open',st,150,0,'ps'),flipAt('lps','open',{...st,open:true},(st.lo||50)+1,150,'ps')],.02));
 num('limit',{},'w',/opens at (\d+)°F and closes again at (\d+)°F/,()=>[flipAt('limit','open',{},100,260,'tx'),flipAt('limit','open',{open:true},199,75,'tx')],.01);
 [{sp:36,dif:4},{sp:-10,dif:4}].forEach(st=>num('boxstat',st,'w',/opens at (−?\d+)°F and closes again (\d+)°F above/,()=>[flipAt('boxstat','in',{...st,in:true},60,-20,'box'),flipAt('boxstat','in',{...st,in:false},st.sp,70,'box')-st.sp],.02));
 num('lpc',{},'w',/cut-in, (\d+) psig, and opens at its cut-out, (\d+)/,()=>[flipAt('lpc','in',{in:false},0,60,'ps'),flipAt('lpc','in',{in:true},60,0,'ps')],.02);
 num('dtfd',{},'w',/Above about (\d+)°F.*below about (\d+)°F/,()=>[flipAt('dtfd','warm',{},0,90,'coil'),flipAt('dtfd','warm',{warm:true},54,0,'coil')],.02);num('dft',{},'w',/opens again at (\d+)°F/,()=>flipAt('dft','cold',{cold:true},33,90,'coil'),.02);ok(Math.abs(flipAt('dft','cold',{},60,0,'coil')-32)<1,'coil thermostat closes at freezing');
 num('aqua',{},'w',/At (\d+)°F the burner/,()=>flipAt('aqua','hl',{},150,220,'boil'),.01);
 num('clock',{},'w',/ends after (\d+) min/,()=>{const [B,p]=hold('clock',{},'1','N',240,1);W.T.clock.go(p,null,B);let t=0;while(p.st.d&&t<200){B.run(60);t++}return t},.03);
 {const [B]=hold('clock',{},'1','N',240,1);B.env=B.env||{};let d=0,was=false;const q=B.parts[1];B.env.min=0;for(let i=0;i<1440;i++){B.run(60);if(q.st.d&&!was)d++;was=q.st.d;if(q.st.d)q.st.t=99}ok(d===4,'clock: '+d+' defrosts a day')}
 num('dfb',{},'w',/After (\d+) min/,()=>60);num('dfb',{int:90},'w',/After (\d+) min/,()=>90);
 /* loads */
 num('comp',{},'y',/C to R about ([\d.]+) Ω, C to S about ([\d.]+), R to S about ([\d.]+)/,()=>oh('comp',{},'C-R','C-S','R-S'));num('cfan',{},'y',/black to white about (\d+) Ω, black to brown about (\d+) Ω/,()=>oh('cfan',{},'BK-WH','BK-BN'));
 {const B=W.ready('cond'),a=B.iOf(B.key('co'),'ol'),f=B.iOf(B.key('fa'),'ol');const m=txt(B.key('co'),'y').match(/takes (\d+) A at the first moment, (\d+) to (\d+)/);n+=3;ok(a>=+m[2]&&a<=+m[3],'compressor runs at '+a);ok(Math.abs(f-1.5)<.1,'condenser fan '+f);
  B.key('co').st.w=0;B.changed();B.tick(.001);const l=B.iOf(B.key('co'),'ol');ok(Math.abs(l-m[1])<8,'locked rotor '+l);
  /* amps in the HERM wire x 2,650 / volts from HERM to C */
  const C=W.ready('cond'),q=C.key('ca'),u=C.iOf(q,'h')*2650/C.volts(at(q,'HERM'),at(q,'C'));n++;ok(Math.abs(u-55)<1.5,'capacitor from amps and volts: '+u)}
 num('cap',{},'y',/HERM to C (\d+) µF, FAN to C (\d+) µF/,()=>{const [B,p]=alone('cap');return [B.uf(at(p,'HERM'),at(p,'C')).uf,B.uf(at(p,'FAN'),at(p,'C')).uf]},.02);
 num('cap1',{},'y',/reads (\d+) µF/,()=>{const [B,p]=alone('cap1');return B.uf(at(p,'1'),at(p,'2')).uf},.02);{const [B,p]=alone('scap'),u=B.uf(at(p,'1'),at(p,'2')).uf;n++;ok(u>=88&&u<=106,'start capacitor '+u);ok(Math.abs(B.ohms(at(p,'1'),at(p,'2'))-15000)<200,'its resistor')}
 num('blower',{v:240},'y',/to black about (\d+) Ω, to blue about (\d+), to red about (\d+)/,()=>oh('blower',{v:240},'WH-BK','WH-BU','WH-RD'));num('blower',{v:120},'y',/to black ([\d.]+) Ω, to blue ([\d.]+), to red ([\d.]+)/,()=>oh('blower',{v:120},'WH-BK','WH-BU','WH-RD'));
 num('strip',{},'w',/through ([\d.]+) Ω make (\d+) A/,()=>{const [B,p]=hold('strip',{},'1','2',240,2);return [oh('strip',{},'1-2')[0],B.iOf(p,'h')]});
 num('inducer',{},'y',/About (\d+) Ω/,()=>oh('inducer',{},'1-2'));num('hsi',{},'y',/about (\d+) Ω/,()=>oh('hsi',{},'1-2'));num('gasv',{},'y',/about (\d+) Ω/,()=>oh('gasv',{},'1-2'));num('rv',{},'y',/about (\d+) Ω/,()=>oh('rv',{},'1-2'));
 [24,120,240].forEach(v=>num('sol',{v},'y',/coil reads about ([\d.,]+) Ω/,()=>oh('sol',{v},'1-2')));[120,240].forEach(v=>num('efan',{v},'y',/About ([\d.]+) Ω/,()=>oh('efan',{v},'1-2')));
 num('dheat',{},'w',/through (\d+) Ω make ([\d.]+) A/,()=>{const [B,p]=hold('dheat',{},'1','2',240,2);return [oh('dheat',{},'1-2')[0],B.iOf(p,'h')]});
 num('pump',{},'y',/about ([\d.]+) A. About (\d+) Ω/,()=>{const [B,p]=hold('pump',{},'1','2',120,8);return [B.iOf(p,'m'),oh('pump',{},'1-2')[0]]});
 num('zv',{},'y',/about (\d+) Ω with a wire off \(typical\), ([\d.]+) A/,()=>{const B=W.ready('boil');return [oh('zv',{},'Y1-Y2')[0],Math.max(...B.wires.filter(w=>w.a.p===B.key('z1').id&&/Y/.test(w.a.t)||w.b.p===B.key('z1').id&&/Y/.test(w.b.t)).map(w=>B.amps(w)))]},.1);
 return n+' numbers'});

const F=await pg.evaluate(()=>window.F);
await b.close();
console.log(F.length||errs.length?'\nFAILED\n'+F.slice(0,60).join('\n')+(errs.length?'\nerrors: '+[...new Set(errs)].join(' | '):''):'\nall good');
process.exit(F.length||errs.length?1:0);
})();
