/* Wiring Board, content: the part cards with every number on them read off the board's own meter, every fault on every ready system, the
   experiments, the build jobs as given and solved and with the usual mistakes, the meter exercises, every service call, boards of your own
   and saved boards of the old page.   Run from src/dist: node ../tests/testwb.js [part of a section's name]   (exits 1 on any failure) */
const {chromium}=require('playwright');
(async()=>{
const only=process.argv[2]||'',b=await chromium.launch(),errs=[],PG=[],N=4;
/* four pages: the long sections run side by side, each page takes every fourth item */
for(let i=0;i<N;i++){const pg=await b.newPage({viewport:{width:1400,height:900}});PG.push(pg);
pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errs.push(m.text())});
await pg.addInitScript(()=>localStorage.setItem('wb-disc','1'));
await pg.goto('file://'+process.cwd()+'/fullwire.html');await pg.waitForTimeout(400);
await pg.evaluate(()=>{const W=__wr;W.S.paused=true;const strip=s=>String(s).replace(/<[^>]+>/g,'');
 window.F=[];window.ok=(c,m)=>{if(!c)F.push(m)};window.strip=strip;
 window.clean=(s,m)=>ok(!/NaN|undefined|null|\[object|Infinity|—|  /.test(s),m+': '+strip(s).slice(0,160));
 window.txt=(p,k)=>{const x=W.CARD[p.type][k];return x===undefined?'':strip(typeof x==='function'?x(p):x)};
 /* one part alone on a board, its state as given */
 window.alone=(t,st)=>{const B=W.mkBoard(),p=B.add(t,0,0,'',st);if('on'in p.st)p.st.on=false;if('on2'in p.st)p.st.on2=false;B.tick(.05);return [B,p]};
 window.at=(p,t)=>p.id+':'+t})}
const say=(name,t,r)=>console.log(name.padEnd(34),((Date.now()-t)/1000).toFixed(1)+' s',r||''),
 run=async(name,f,arg)=>{if(!name.includes(only))return;const t=Date.now();say(name,t,await PG[0].evaluate(f,arg))},
 /* f gets (mine, arg): mine(i) says whether item i is this page's. It gives back a number, and the numbers are added up */
 split=async(name,what,f,arg)=>{if(!name.includes(only))return;const t=Date.now(),r=await Promise.all(PG.map((p,i)=>p.evaluate(`(${f})(i=>i%${N}===${i},${JSON.stringify(arg||null)})`)));say(name,t,r.reduce((a,x)=>a+x,0)+' '+what)};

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
 [240,208].forEach(v=>num('panel',{v},'y',/L1 to L2 (\d+) V.*?to ground (\d+) V/,()=>volts('panel',{v},'L1-L2','L1-G')));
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
 const flipAt=(t,key,st,from,to,q)=>{const [,p]=alone(t,st);Object.assign(p.st,st);const S={env:{},dt:.1,flip(){},v:()=>0,i:()=>0,e:()=>({I:[0,0],I2:[0,0],V:[0,0]})},say={say(){},after(){}};let x=from;const d=Math.sign(to-from)*.5;S.env[q]=x;W.T[t].step(p,S,say);const was=!!p.st[key];for(;d>0?x<=to:x>=to;x+=d){S.env[q]=x;W.T[t].step(p,S,say);if(!!p.st[key]!==was)return x}return null};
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
 {const B=W.ready('cond');B.run(.5);const a=B.iOf(B.key('co'),'ol'),f=B.iOf(B.key('fa'),'ol');const m=txt(B.key('co'),'y').match(/takes (\d+) A at the first moment, (\d+) to (\d+)/);n+=3;ok(a>=+m[2]&&a<=+m[3],'compressor runs at '+a);ok(Math.abs(f-1.5)<.1,'condenser fan '+f);
  B.key('co').st.w=0;B.changed();B.tick(.001);const l=B.iOf(B.key('co'),'ol');ok(Math.abs(l-m[1])<8,'locked rotor '+l);
  /* amps in the HERM wire x 2,650 / volts from HERM to C */
  const C=W.ready('cond');C.run(.5);const q=C.key('ca'),u=C.iOf(q,'h')*2650/C.volts(at(q,'HERM'),at(q,'C'));n++;ok(Math.abs(u-55)<1.5,'capacitor from amps and volts: '+u)}
 num('cap',{},'y',/HERM to C (\d+) µF, FAN to C (\d+) µF/,()=>{const [B,p]=alone('cap');return [B.uf(at(p,'HERM'),at(p,'C')).uf,B.uf(at(p,'FAN'),at(p,'C')).uf]},.02);
 num('cap1',{},'y',/reads (\d+) µF/,()=>{const [B,p]=alone('cap1');return B.uf(at(p,'1'),at(p,'2')).uf},.02);{const [B,p]=alone('scap'),u=B.uf(at(p,'1'),at(p,'2')).uf;n++;ok(u>=88&&u<=106,'start capacitor '+u);ok(Math.abs(B.ohms(at(p,'1'),at(p,'2'))-15000)<200,'its resistor')}
 num('blower',{v:240},'y',/to black about (\d+) Ω, to blue about (\d+), to red about (\d+)/,()=>oh('blower',{v:240},'WH-BK','WH-BU','WH-RD'));num('blower',{v:120},'y',/to black ([\d.]+) Ω, to blue ([\d.]+), to red ([\d.]+)/,()=>oh('blower',{v:120},'WH-BK','WH-BU','WH-RD'));
 num('strip',{},'w',/through ([\d.]+) Ω make (\d+) A/,()=>{const [B,p]=hold('strip',{},'1','2',240,2);return [oh('strip',{},'1-2')[0],B.iOf(p,'h')]});
 num('inducer',{},'y',/About (\d+) Ω/,()=>oh('inducer',{},'1-2'));num('hsi',{},'y',/about (\d+) Ω/,()=>oh('hsi',{},'1-2'));num('gasv',{},'y',/about (\d+) Ω/,()=>oh('gasv',{},'1-2'));num('rv',{},'y',/about (\d+) Ω/,()=>oh('rv',{},'1-2'));
 [24,120,240].forEach(v=>num('sol',{v},'y',/coil reads about ([\d.,]+) Ω/,()=>oh('sol',{v},'1-2')));[120,240].forEach(v=>num('efan',{v},'y',/About ([\d.]+) Ω/,()=>oh('efan',{v},'1-2')));
 num('dheat',{},'w',/through (\d+) Ω make ([\d.]+) A/,()=>{const [B,p]=hold('dheat',{},'1','2',240,2);return [oh('dheat',{},'1-2')[0],B.iOf(p,'h')]});
 num('pump',{},'y',/about ([\d.]+) A. About (\d+) Ω/,()=>{const [B,p]=hold('pump',{},'1','2',120,8);return [B.iOf(p,'m'),oh('pump',{},'1-2')[0]]});
 num('zv',{},'y',/about (\d+) Ω with/,()=>oh('zv',{},'Y1-Y2'));{const B=W.ready('boil');B.run(.5);const z=B.key('z1'),a=Math.max(...B.wires.filter(w=>w.a.p===z.id&&/Y/.test(w.a.t)||w.b.p===z.id&&/Y/.test(w.b.t)).map(w=>B.amps(w)));n++;ok(a>=.3&&a<=.4&&/0.3 to 0.4 A/.test(txt(z,'y')),'zone valve amps '+a)}
 return n+' numbers'});

await split('systems and experiments','experiments',(mine)=>{const W=__wr;let n=0,x=0;
 /* what has to be true at the end of each experiment, after so many seconds */
 const E={cond:[[5,/No call.*contactor is out.*compressor is off.*fan stands still/],[3,/compressor hums at 1\d\d/],[120,/contactor is out/,/High pressure switch opened at 610/],[60,/contactor is out/,/opened at 50 psig/],[5,/contactor is out/,/3 A fuse blew/]],
  ah:[[120,/strips are off.*blower stands still/],[20,/strips are off.*through the fan relay/],[60,/limit is open/,/limit opened at 170/],[120,/float switch is open.*strips are off/],[300,/One strip is on.*strip circuit/]],
  furn:[[45,/no 24 V comes back at PS/],[300,/locked out/],[120,/shut the gas valve/,/limit opened at 200/],[2,/no power/],[60,/waits for a call.*blower runs/]],
  hp:[[60,/Defrost/],[1800,/Heating/,/after 60 min.*ended by the coil thermostat/s],[600,/0 of 60 min/],[60,/compressor is off/,/Loss of charge switch opened at 23/],[60,/Cooling/]],
  cool:[[60,/valve is shut.*compressor is off/],[60,/valve is open.*compressor runs/,/closed at 20 psig/],[60,/valve is shut.*waits for 20/],[300,/compressor/,/opened at 3 psig.*closed at 20 psig.*opened at 3 psig/s]],
  frz:[[900,/fan waits for a cold coil/,/ended by temperature/],[1800,/Defrost, \d\d min/],[3000,/Refrigeration/,/ended by the clock after 45 min/],[900,/9:5[67] AM/]],
  hard:[[1,/runs at 1\d.*open: the start capacitor is out/],[1,/runs at 1\d/],[1,/hums at 1\d\d/],[30,/has burst/],[30,/has burst/]],
  boil:[[30,/Zone 2: valve open, end switch closed/],[10,/boiler and the pump are off/],[20,/burners wait/],[20,/Zone 1: valve shut/],[20,/boiler and the pump are off/]],
  seal:[[3,/holds itself in.*fan runs/],[10,/relay is out/],[10,/relay is out/],[10,/relay is out/]]};
 Object.keys(W.SYS).forEach(k=>{const Y=W.SYS[k],mk=()=>{const B=W.ready(k);B.msgs=[];return B},H=mk();if(mine(x)){clean(Y.tell(H),k);Y.reads(H).forEach(r=>clean(r.join(' '),k));clean(Y.one,k);Y.path.forEach(p=>{clean(p[0]+p[1],k);ok(p[2].split(',').every(q=>{const [a,b]=q.split(' ');return !!W.mWire(H,a,b)}),`${k} > ${p[0]}: a wire is missing`)});
   H.run(600);ok(!H.msgs.some(m=>m[1]==='bad'),`${k}: left alone, ${H.msgs.filter(m=>m[1]==='bad').map(m=>m[0])}`)}x++;
  ok(E[k]&&E[k].length===Y.tries.length,`${k}: ${Y.tries.length} experiments, the test knows ${E[k]&&E[k].length}`);
  Y.tries.forEach(([name,watch,f],i)=>{if(!mine(x++))return;n++;const C=mk(),m=`${k} > ${name}`,e=E[k][i];f(C);C.run(e[0]);const t=strip(Y.tell(C)),g=C.msgs.map(q=>q[0]).join(' / ');clean(watch,m);clean(t,m);Y.reads(C).forEach(r=>clean(r.join(' '),m));ok(e[1].test(t),`${m}: "${t}"`);if(e[2])ok(e[2].test(g),`${m}: messages "${g}"`)})});return n});

await split('faults on the ready systems','faults',(mine)=>{const W=__wr;let n=0,x=0;for(const k in W.SYS){const Y=W.SYS[k];W.ready(k).parts.forEach(p0=>(W.CARD[p0.type].faults||[]).forEach(f=>{if(!mine(x++))return;n++;const B=W.ready(k),p=B.key(p0.k),m=`${k}, ${p0.label||p0.type}: ${f[0]}`;Object.assign(p.st,f[1]);B.changed();
  for(const t of [20,300]){B.run(t);clean(Y.tell(B),m);Y.reads(B).forEach(r=>clean(r.join(' '),m));if(W.T[p.type].vis)clean(W.T[p.type].vis(p)||'.',m)}B.msgs.forEach(q=>clean(q[0],m));ok(!B.els.some(e=>[...(e.V||[]),...(e.I||[])].some(v=>!isFinite(v))),m+': the numbers ran away')}))}return n});

/* the usual mistakes: [job, what is wrong, the wires]. All of them have to fail, but for the one that is just another good way */
const MIS=[[1,'switch in the neutral','pa.H la.1|la.2 sw.1|sw.2 pa.N'],[1,'switch beside the light','pa.H la.1|la.2 pa.N|pa.H sw.1|sw.2 la.1'],[1,'short through the switch','pa.H sw.1|sw.2 pa.N|pa.H la.1|la.2 pa.N'],
[2,'lights in series','fu.2 sw.1|sw.2 dr.1|dr.2 l2.2|l2.1 l1.2|l1.1 x.C'],[2,'switches side by side','fu.2 sw.1|fu.2 dr.1|sw.2 l1.2|dr.2 l1.2|l1.2 l2.2|l1.1 x.C|l2.1 x.C'],[2,'short','fu.2 sw.1|sw.2 dr.1|dr.2 x.C'],
[3,'208 lead','pa.L1 x.208|pa.L2 x.COM|x.R fu.1|fu.2 ts.R|x.C ts.C|ts.Y lp.2|lp.1 hp.2|hp.1 cc.A1|cc.A2 x.C'],[3,'fuse left out','pa.L1 x.240|pa.L2 x.COM|x.R ts.R|x.C ts.C|ts.Y lp.2|lp.1 hp.2|hp.1 cc.A1|cc.A2 x.C'],[3,'thermostat bypassed','pa.L1 x.240|pa.L2 x.COM|x.R fu.1|fu.2 ts.R|x.C ts.C|fu.2 lp.2|lp.1 hp.2|hp.1 cc.A1|cc.A2 x.C'],[3,'240 V on the 24 V side','pa.L1 x.R|pa.L2 x.C'],[3,'switches side by side','pa.L1 x.240|pa.L2 x.COM|x.R fu.1|fu.2 ts.R|x.C ts.C|ts.Y lp.2|lp.1 cc.A1|ts.Y hp.2|hp.1 cc.A1|cc.A2 x.C'],
[4,'R and S swapped','di.T1 cc.L1|di.T2 cc.L2|cc.T1 co.C|cc.T2 rc.1|rc.1 co.S|rc.2 co.R'],[4,'S straight to the line','di.T1 cc.L1|di.T2 cc.L2|cc.T1 co.C|cc.T2 rc.1|rc.1 co.R|co.R co.S'],[4,'C and R swapped','di.T1 cc.L1|di.T2 cc.L2|cc.T1 co.R|cc.T2 rc.1|rc.1 co.C|rc.2 co.S'],[4,'one leg around','di.T1 cc.L1|di.T2 cc.L2|di.T1 co.C|cc.T2 rc.1|rc.1 co.R|rc.2 co.S'],
[5,'FAN and HERM swapped','cc.T1 co.C|cc.T1 fa.BK|cc.T2 ca.C|ca.C co.R|ca.C fa.WH|ca.FAN co.S|ca.HERM fa.BN'],[5,'C to C','cc.T1 co.R|cc.T1 fa.BK|cc.T2 ca.C|ca.C co.C|ca.C fa.WH|ca.HERM co.S|ca.FAN fa.BN'],[5,'brown to C, white to FAN','cc.T1 co.C|cc.T1 fa.BK|cc.T2 ca.C|ca.C co.R|ca.C fa.BN|ca.HERM co.S|ca.FAN fa.WH'],[5,'both on HERM','cc.T1 co.C|cc.T1 fa.BK|cc.T2 ca.C|ca.C co.R|ca.C fa.WH|ca.HERM co.S|ca.HERM fa.BN'],
[6,'Y and W swapped','bd.R ts.R|bd.C ts.C|bd.W ts.Y|bd.Y ts.W|bd.G ts.G|bd.Y lp.1|lp.2 cc.A2|bd.C cc.A1'],[6,'R and C swapped','bd.R ts.C|bd.C ts.R|bd.W ts.W|bd.Y ts.Y|bd.G ts.G|bd.Y lp.1|lp.2 cc.A2|bd.C cc.A1'],[6,'contactor on R','bd.R ts.R|bd.C ts.C|bd.W ts.W|bd.Y ts.Y|bd.G ts.G|bd.R lp.1|lp.2 cc.A2|bd.C cc.A1'],[6,'switch in front of the board, also right','bd.R ts.R|bd.C ts.C|bd.W ts.W|ts.Y lp.1|lp.2 bd.Y|bd.G ts.G|bd.Y cc.A2|bd.C cc.A1'],
[7,'2 and 3 swapped','ts.G re.A|re.B se.H2|pb.1b re.2|se.M2 re.3|re.1 bl.BK|pb.2b bl.WH'],[7,'blower on 3, L1 on 1','ts.G re.A|re.B se.H2|pb.1b re.1|re.3 bl.BK|pb.2b bl.WH'],[7,'blower straight on the strip','se.M2 bl.BK|pb.2b bl.WH|ts.G re.A|re.B se.H2|pb.1b re.1|re.3 bl.BK'],[7,'blower always on','pb.1b bl.BK|pb.2b bl.WH'],
[8,'no holding contact','x.R sp.1|sp.2 st.3|st.4 re.A|re.B x.C|pa.H re.4|re.6 fa.1|fa.2 pa.N'],[8,'holding contact around Stop too','x.R sp.1|sp.2 st.3|st.4 re.A|re.B x.C|x.R re.1|re.3 st.4|pa.H re.4|re.6 fa.1|fa.2 pa.N'],[8,'fan on the resting contact','x.R sp.1|sp.2 st.3|st.4 re.A|re.B x.C|sp.2 re.1|re.3 st.4|pa.H re.4|re.5 fa.1|fa.2 pa.N'],[8,'120 V through the buttons','pa.H sp.1|sp.2 st.3|st.4 fa.1|fa.2 pa.N'],
[9,'5 to R','co.R pr.5|pr.2 co.S|pr.1 sc.1|sc.2 co.R'],[9,'capacitor without the relay','sc.1 co.S|sc.2 co.R'],[9,'capacitor on 5','co.C pr.5|pr.2 co.S|pr.1 sc.1|sc.2 co.C'],
[10,'thermostat stops the compressor','pb.1a bt.1|bt.2 so.1|so.2 pb.2a|bt.2 lc.1|lc.2 hp.1|hp.2 cc.A2|cc.A1 di.T2'],[10,'no low pressure control','pb.1a bt.1|bt.2 so.1|so.2 pb.2a|di.T1 hp.1|hp.2 cc.A2|cc.A1 di.T2'],[10,'coil and valve in series','pb.1a bt.1|bt.2 so.1|so.2 cc.A2|cc.A1 di.T2'],
[11,'end switches on the transformer','x.R t1.R|t1.W z1.Y1|z1.Y2 x.C|x.R t2.R|t2.W z2.Y1|z2.Y2 z1.Y2|x.R z1.R1|z1.R2 aq.T2|x.R z2.R1|z2.R2 aq.T2|x.C aq.T1'],[11,'thermostat straight to T T','x.R t1.R|t1.W z1.Y1|z1.Y2 x.C|x.R t2.R|t2.W z2.Y1|z2.Y2 z1.Y2|t1.W aq.T1|x.C aq.T2'],[11,'end switches in series','x.R t1.R|t1.W z1.Y1|z1.Y2 x.C|x.R t2.R|t2.W z2.Y1|z2.Y2 z1.Y2|aq.T1 z1.R1|z1.R2 z2.R1|z2.R2 aq.T2'],
[12,'heater on 4','pa.L1 ck.1|pa.L2 ck.N|ck.4 bt.1|bt.2 so.1|so.2 ck.N|ck.4 ef.1|ef.2 dt.F|dt.C ck.N|ck.4 dh.1|dh.2 dt.C|dt.T ck.X'],[12,'fan straight to N','pa.L1 ck.1|pa.L2 ck.N|ck.4 bt.1|bt.2 so.1|so.2 ck.N|ck.4 ef.1|ef.2 ck.N|dt.C ck.N|ck.3 dh.1|dh.2 dt.C|dt.T ck.X'],[12,'T and F swapped','pa.L1 ck.1|pa.L2 ck.N|ck.4 bt.1|bt.2 so.1|so.2 ck.N|ck.4 ef.1|ef.2 dt.T|dt.C ck.N|ck.3 dh.1|dh.2 dt.C|dt.F ck.X'],[12,'L2 on 2','pa.L1 ck.1|pa.L2 ck.2|ck.4 bt.1|bt.2 so.1|so.2 ck.N']];
await split('build jobs','boards',(mine,MIS)=>{const W=__wr;let n=0,x=0;const res=(B,J)=>J.tests.map(t=>{const r=t.run(B);clean(r[1],J.n+', '+t.t);return r}),load=J=>W.jobLoad(W.mkBoard(),J);
 W.JOBS.forEach((J,i)=>{const m=`job ${i+1} ${J.n}`;if(mine(x++)){n+=2;clean(J.ask+J.done,m);J.hints.forEach(h=>clean(h,m));ok(J.hints.length>=2,m+': fewer than two hints');ok(res(load(J),J).some(r=>!r[0]),m+': passes without a wire');
   const B=load(J);W.jobSolve(B,J);res(B,J).forEach((r,k)=>ok(r[0],`${m}: solved, but "${J.tests[k].t}" fails: ${strip(r[1])}`))}
  J.sol.forEach((w,k)=>{if(!mine(x++))return;n++;const B=load(J);J.sol.forEach((s,j)=>{if(j!==k)W.wLine(B,s)});ok(res(B,J).some(r=>!r[0]),`${m}: nobody misses the wire ${w}`)})});
 MIS.forEach(([j,t,w])=>{if(!mine(x++))return;n++;const J=W.JOBS[j-1],B=load(J);w.split('|').forEach(s=>W.wLine(B,s));const r=res(B,J),good=/also right/.test(t);ok(good?r.every(q=>q[0]):r.some(q=>!q[0]),`job ${j}, ${t}: ${good?'fails':'passes'}`)});return n},MIS);

/* an expert who looks at nothing but the readings gets every exercise right, and no answer counts without a reading */
await split('meter exercises','rounds',(mine)=>{const W=__wr,{jK,mWire,tkey,cx}=W;let n=0,x=0;
 const mk=t=>{const B=t.B,R=[];const isOn=()=>B.parts.some(p=>/^panel/.test(p.type)&&(p.st.on||p.st.on2)),at=k=>{const n=B.nets();return n.members[n.net.get(k)]||[]},K=s=>s[0]==='~'?s:jK(B,s),add=(fn,o,x,bad)=>{R.push({fn,o,x,bad,A:at(o.a),B:at(o.b),w:o.w,on:isOn(),t:B.simT});return x};
  return {B,R,t,v:(a,b)=>{const p=K(a),q=K(b);let x=B.volts(p,q);if(t.deadMeter)x=0;return add('v',{a:p,b:q},x)},o:(a,b)=>{const p=K(a),q=K(b);if(B.hot(p,q)){add('o',{a:p,b:q},undefined,'live');return NaN}return add('o',{a:p,b:q},B.ohms(p,q))},c:(a,b)=>{const p=K(a),q=K(b),u=B.uf(p,q);return add('c',{a:p,b:q},u.uf==null?undefined:u.uf,u.why)},
   a:(a,b,wrap=1)=>{const w=mWire(B,a,b),x=B.amps(w)*wrap+(t.clampErr||0);return add('a',{w:w.id,wrap},Math.max(0,x))},power:v=>{W.doTo(B,{k:'power',v});B.run(1)},off:(a,b,e)=>{const w=mWire(B,a,b);w.off=tkey(w.a.p,w.a.t)===jK(B,e)?'a':'b';B.changed();B.run(.2);return '~'+w.id}}};
 const X=[m=>{const live=()=>m.v('di.L1','di.L2');if(live()<50)return 'meter';const a=m.v('cc.L1','cc.L2'),g1=m.v('cc.L1','pa.G'),g2=m.v('cc.L2','pa.G');live();return g1>50&&g2>50?'12':g1>50?'1':g2>50?'2':a<5?'dead':'?'},
  m=>{for(const [k,p] of [['x','fu.1'],['fu','fu.2'],['ts','ts.Y'],['lp','lp.1'],['hp','hp.1']])if(m.v(p,'x.C')<5)return k;return m.v('cc.A1','cc.A2')>15?'cc':'?'},
  m=>{if(m.v('cc.A1','cc.A2')<15)return 'volt';m.power(false);m.off('hp.1','cc.A1','cc.A1');return m.o('cc.A1','cc.A2')===Infinity?'open':'jam'},
  m=>{const f2=m.v('di.P1','di.T2')<100,f1=m.v('di.P2','di.T1')<100;return f1&&f2?'12':f1?'1':f2?'2':'0'},
  m=>{const cs=m.o('co.C','co.S'),sr=m.o('co.S','co.R'),cr=m.o('co.C','co.R'),mx=Math.max(cs,sr,cr),pos=mx===sr?'C':mx===cr?'S':'R',o=['C','S','R'].filter(k=>k!==pos),r={};r[pos]='C';const val=(a,b)=>({CS:cs,SC:cs,SR:sr,RS:sr,CR:cr,RC:cr})[a+b],x=val(pos,o[0]),y=val(pos,o[1]);r[o[0]]=x<y?'R':'S';r[o[1]]=x<y?'S':'R';return r},
  m=>{const cs=m.o('co.C','co.S'),sr=m.o('co.S','co.R'),cr=m.o('co.C','co.R'),g=Math.min(m.o('co.C','co.SH'),m.o('co.S','co.SH'),m.o('co.R','co.SH'));return g<1e6?'gnd':cs===Infinity&&cr===Infinity&&sr<100?'ol':cs===Infinity?'start':cr===Infinity?'run':'ok'},
  m=>{m.off('ca.HERM','co.S','ca.HERM');m.off('ca.FAN','fa.BN','ca.FAN');const s=m.B.key('ca').st,h=m.c('ca.C','ca.HERM'),f=m.c('ca.C','ca.FAN'),bh=h<s.uh*.94||h>s.uh*1.06,bf=f<s.uf*.94||f>s.uf*1.06;return bh&&bf?'hf':bh?'h':bf?'f':'ok'},
  m=>{const a=m.a('ca.HERM','co.S'),v=m.v('ca.HERM','ca.C');return 2652*Math.round(a*10)/10/(Math.round(v*10)/10)},
  m=>{const w=m.B.wires.find(w=>tkey(w.a.p,w.a.t)===jK(m.B,'x.R')),x=Math.max(0,m.B.amps(w)*10+m.t.clampErr);m.R.push({fn:'a',o:{w:w.id,wrap:10},x,A:[],B:[],w:w.id,on:true});return Math.round(x*10)/10/10*m.v('x.R','x.C')},
  m=>{const a=m.v('cc.L1','cc.T1'),b=m.v('cc.L2','cc.T2');return a>.5&&b>.5?'12':a>.5?'1':b>.5?'2':'0'},
  m=>{const v=[['fu.2','ts.R'],['ts.Y','lp.2'],['lp.1','hp.2'],['hp.1','cc.A1'],['cc.A2','x.C']].map(([a,b])=>m.v(a,b)),i=v.indexOf(Math.max(...v));return v[i]>3?String(i):'?'},
  m=>{m.off('ts.Y','cc.A1','cc.A1');if(m.o('cc.A1','cc.A2')<3)return 'cc';m.off('ts.Y','re.A','re.A');if(m.o('re.A','re.B')<3)return 're';return m.o('ts.Y','x.C')<3?'wire':'?'}];
 ok(X.length===W.MTASKS.length,'exercises: '+W.MTASKS.length);
 W.MTASKS.forEach((D,i)=>{for(let r=0;r<24;r++){if(!mine(x++))continue;n++;const t=D.make(),m=`exercise ${i+1} ${D.n}`,guess=t.kind==='num'?1:t.kind==='sels'?{C:'C',S:'S',R:'R'}:t.opts[0][0];ok(!t.need||t.need([],{ans:{v:guess}}),m+': an answer without a reading counts');
   const M=mk(t);let a=X[i](M),g=t.need(M.R,{ans:{v:a}})||t.right(a);if(a==='meter'){ok(typeof g==='string',m+': the dead meter goes unnoticed');M.R.length=0;a=X[i](M);g=t.need(M.R,{ans:{v:a}})||t.right(a)}ok(g===true,`${m}: the expert says ${JSON.stringify(a)}, the page: ${strip(g)}`);clean(t.why,m);
   if(t.kind==='opts')t.opts.forEach(([k])=>ok(k===a||k==='meter'||t.right(k)!==true,`${m}: ${k} counts too`))}});return n});

/* wb_calls.txt: for every cause the steps that its explanation names. What the meter has to show, and after them no other cause may be left */
const CL=require('fs').readFileSync(__dirname+'/wb_calls.txt','utf8').trim().split('\n');
await split('service calls','causes proven',(mine,CL)=>{const W=__wr,{GROUPS,CAUSES,T,jK,mWire,tkey}=W;let n=0;const known=new Set(CL.map(l=>l.split(' |')[0]));if(mine(0)){W.CALLS.forEach(c=>ok(known.has(`${c.g} ${c.a}`)||CAUSES[c.s][c.a].l,`call ${c.g} ${c.a}: no steps in wb_calls.txt`));
   W.CALLS.forEach(c=>{const G=GROUPS[c.g],C=CAUSES[c.s][c.a],B=W.callBoard(c,c.a,0);clean(G.say+G.at,c.g);[C.t,W.textOf(C.why,0,B,c.g),W.textOf(C.fix,0,B,c.g)].forEach(s=>clean(s,c.g+' '+c.a))});
   for(const g in GROUPS){const B=W.callMend({g});B.run(60);const m=B.msgs.filter(q=>q[1]==='bad');ok(!m.length,`${g}: after the repair ${m.map(q=>q[0])}`)}}
 CL.forEach((l,li)=>{if(!mine(li))return;n++;const [h,...st]=l.split('|').map(s=>s.trim()),[g,k]=h.split(' '),s=GROUPS[g].s,m=`call ${h}`,B=W.callBoard({g},k,0),C={c:{g,s},B,acts:[],reads:[],seen:new Map(),gauge:[]},look=()=>{W.seeAll(B,C.seen);W.gaugeAt(C)},go=t=>{while(B.simT<t-1e-6){B.tick(Math.min(.25,t-B.simT));look()}};look();
  const act=a=>{C.acts.push({t:B.simT,a});W.doTo(B,a);B.tick(.02);W.seeAll(B,C.seen);go(B.simT+.7)},loose=[],id=q=>B.key(q).id,pt=q=>q==='~'?'~'+loose[loose.length-1].id:/^~\d$/.test(q)?'~'+loose[+q[1]-1].id:jK(B,q);let keep=false;go(2.5);
  for(const x of st){const q=x.split(/\s+/),op=q[0];
   if(op==='off'||op==='on')act({k:'power',v:op==='on'});else if(op==='wait')go(B.simT+ +q[1]);else if(op==='keep')keep=true;
   else if(op==='pull'){if(loose.length&&!keep)act({k:'on',w:loose.pop().id});keep=false;const w=mWire(B,q[1],q[2]);act({k:'off',w:w.id,e:tkey(w.a.p,w.a.t)===jK(B,q[3])?'a':'b'});loose.push(w)}
   else if(op==='back')act({k:'on',w:loose.pop().id});else if(op==='do')act({k:'do',p:id(q[1]),i:+q[2]});else if(op==='set')act({k:'set',p:id(q[1]),s:q[2],v:q[3]});else if(op==='hold'||op==='let')act({k:'in',p:id(q[1]),v:op==='hold'});
   else if(op==='see'){const v=T[B.key(q[1]).type].vis(B.key(q[1]));ok(v.includes(q[2].replace(/_/g,' ')),`${m}: "${x}" looks like "${v}"`)}
   else{const o=op==='a'?{w:mWire(B,q[1],q[2]).id,wrap:1}:{a:pt(q[1]),b:pt(q[2])},r=W.readOn(B,op,o),v=r.x,w=q[3];ok(w==='OL'?v===Infinity||v>4e6:w[0]==='>'?v>+w.slice(1):v!==undefined&&Math.abs(v-w)<=Math.max({v:1.3,a:.15,c:.4,o:.12}[op],{v:.03,a:.06,c:.03,o:.07}[op]*w),`${m}: "${x}" reads ${W.showR(r)}`);
    const e={fn:op,o,x:v,bad:r.bad,s:r.bad||r.n+' '+r.u,n:op,t:B.simT};C.reads.push(e);C.acts.push({t:B.simT,r:e});go(B.simT+1)}}
  go(B.simT+9);const me=W.twinRun(C,k,0);ok(!me,`${m}: the right answer is refused: ${strip(me)}`);const left=GROUPS[g].cause.filter(q=>q!==k&&Array.from({length:W.vary(s,q)},(_,i)=>i).some(i=>!W.twinRun(C,q,i)));ok(!left.length,`${m}: after its own readings these still fit: ${left}`)});return n},CL);

/* a wire that is broken inside: the full voltage stands between its ends, and with one end off it reads OL */
await split('broken wires','wires',(mine)=>{const W=__wr,{CAUSES,jK,mWire}=W;let n=0,x=0;
 const first={sealB:(B,i)=>{if(i>1)W.doTo(B,{k:'in',p:B.key('st').id,v:true})},furnB:(B,i,a)=>{W.doTo(B,{k:'power',v:false});B.tick(1);W.doTo(B,{k:'power',v:true});B.run(a==='wireH'?28:36.5)},frzA:B=>W.doTo(B,{k:'do',p:B.key('ck').id,i:0}),hpA:(B,i)=>{if(i<2)W.doTo(B,{k:'do',p:B.key('bd').id,i:0})},hardA:B=>W.doTo(B,{k:'power',v:true}),ahC:B=>B.run(6)};
 W.CALLS.forEach(c=>{const C=CAUSES[c.s][c.a];if(!C.l||c.g==='sealA')return;C.l.forEach((s,i)=>{if(!mine(x++))return;n++;const B=W.callBoard(c,c.a,i),[a,b]=s.split(' '),m=`call ${c.g} ${c.a}, ${s}`;if(first[c.g])first[c.g](B,i,c.a);B.tick(1.5);
  const why=strip(W.textOf(C.why,i,B,c.g)),v=W.readOn(B,'v',{a:jK(B,a),b:jK(B,b)}),f=why.match(/The full (\d+) V/);clean(why,m);ok(f?Math.abs(v.x-(+f[1]===24?26.5:+f[1]))<=+f[1]*.12:v.x>=5,`${m}: ${v.n} V, the text says ${f?f[1]:'some'}`);
  W.doTo(B,{k:'power',v:false});B.tick(1);const w=mWire(B,a,b);W.doTo(B,{k:'off',w:w.id,e:'a'});B.tick(.2);const o=W.readOn(B,'o',{a:'~'+w.id,b:jK(B,b)});ok(o.x===Infinity||o.x>4e6,`${m}: the wire reads ${o.n} ${o.u}`)})});return n});

/* ---------- the printed connection diagram: every part with its name and terminals, every wire with its letters, nothing on top of anything else ---------- */
await split('connection diagram','boards',(mine)=>{const W=__wr,{T,SYS,JOBS,VB}=W;let n=0,x=0;
 const L=[];Object.keys(SYS).forEach(k=>L.push([k,()=>{const B=W.mkBoard();W.loadSys(B,SYS[k]);return B}]));JOBS.forEach((J,i)=>L.push(['job '+(i+1),()=>{const B=W.mkBoard();W.jobLoad(B,J);W.jobSolve(B,J);return B}]));
 Object.keys(T).forEach(t=>L.push(['part '+t,()=>{const B=W.mkBoard();B.add(t,100,100,'');return B}]));
 L.forEach(([m,f])=>{if(!mine(x++))return;n++;const B=f();B.tick(.05);VB.use(B);VB.setPaper(1);VB.setPaper(0);const g=document.querySelector('#board .ly-sheet'),q=s=>[...g.querySelectorAll(s)];ok(!!g,m+': no diagram');if(!g)return;
  ok(!/NaN|undefined|null/.test(g.innerHTML),m+': '+(g.innerHTML.match(/.{40}(NaN|undefined|null).{20}/)||[])[0]);ok(q('g[data-p]').length===B.parts.length,m+': parts missing');
  B.parts.forEach(p=>{const e=g.querySelector(`g[data-p="${p.id}"]`),k=W.termsOf(p).filter(r=>r[4]!=='p').length;ok(e&&e.querySelectorAll('.tm').length===k,`${m}, ${p.type}: ${e?e.querySelectorAll('.tm').length:0} of ${k} terminals`);ok(q('.nm').length>=(p.type==='nut'?0:1),`${m}, ${p.type}: no name`)});
  ok(q('.sw g[data-w]').length===B.wires.length,m+': wires missing');B.wires.forEach(w=>{const e=g.querySelector(`g[data-w="${w.id}"] .ln`),l=e&&e.getTotalLength();ok(!!e&&(l<90||g.querySelector(`.wl[data-w="${w.id}"]`)),`${m}: no letters on a wire of ${Math.round(l||0)}`)});
  const t=q('text').filter(e=>e.textContent.trim()&&!e.classList.contains('zt')).map(e=>[e.textContent,e.getBoundingClientRect(),e.getAttribute('class')]);for(let i=0;i<t.length;i++)for(let j=i+1;j<t.length;j++){const a=t[i][1],b=t[j][1],w=Math.min(a.right,b.right)-Math.max(a.left,b.left),h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top),s=a.height/18;ok(!(w>3*s&&h>6*s),`${m}: "${t[i][0]}" on "${t[j][0]}"`)}});VB.setPaper(1);return n});

/* ---------- boards of your own ---------- */
/* what the check has to say about a board. Parts "key type {state}", wires "a.T b.T", then the kind and a pattern. warn: and nothing worse, note: whatever else it says */
const lamp='la lamp {"v":120}',MIST=[
 ['a switch in the neutral',`pa panel1;sw toggle;${lamp}`,'pa.H la.1;la.2 sw.1;sw.2 pa.N','bad',/switches the neutral/],
 ['a switch from the leg to N',`pa panel1;sw toggle;${lamp}`,'pa.H sw.1;sw.2 pa.N;sw.2 la.1;la.2 pa.N','bad',/tripped at once/],
 ['a wire from the leg to N',`pa panel1;${lamp}`,'pa.H pa.N;pa.H la.1;la.2 pa.N','bad',/leg and N are joined by wire alone/],
 ['L1 to L2','pa panel;st strip','pa.L1 pa.L2;pa.L1 st.1;pa.L2 st.2','bad',/L1 and L2 are joined by wire alone/],
 ['two lights in series',`pa panel1;${lamp};lb lamp {"v":120}`,'pa.H la.1;la.2 lb.1;lb.2 pa.N','bad',/gets 60 V at most, but it is made for 120 V.*in series/],
 ['a 24 V light on 120 V','pa panel1;la lamp {"v":24}','pa.H la.1;la.2 pa.N','bad',/light burned out.*24 V/],
 ['a 120 V pump on 240 V','pa panel;pu pump','pa.L1 pu.1;pa.L2 pu.2','bad',/gets 240 V, but it is made for 120 V/],
 ['a 240 V heater on one leg','pa panel;bl blower;st strip','pa.L1 st.1;st.2 pa.N;pa.L1 bl.BK;pa.L2 bl.WH','bad',/made for 240 V\. That is one leg to N/],
 ['a light with one wire',`pa panel1;${lamp}`,'pa.H la.1','bad',/only its 1 has a wire/],
 ['N on G',`pa panel1;${lamp}`,'pa.H la.1;la.2 pa.N;pa.N pa.G','bad',/only meet in the main panel/],
 ['R to C','pa panel1;x xfmr1;la lamp {"v":24}','pa.H x.H;pa.N x.N;x.R x.C;x.R la.1;x.C la.2','bad',/R and C are joined by wire alone/],
 ['C on N','pa panel1;x xfmr1;fu fuse;la lamp {"v":24}','pa.H x.H;pa.N x.N;x.R fu.1;fu.2 la.1;la.2 x.C;x.C pa.N','bad',/24 V side is joined to N/],
 ['line voltage on R','pa panel1;x xfmr1;fu fuse;la lamp {"v":24}','pa.H x.H;pa.N x.N;x.R fu.1;fu.2 la.1;la.2 x.C;x.R pa.H','bad',/line voltage is joined/],
 ['a 120 V transformer on 240 V','pa panel;x xfmr1;fu fuse;la lamp {"v":24}','pa.L1 x.H;pa.L2 x.N;x.R fu.1;fu.2 la.1;la.2 x.C','bad',/made for 120 V and got 240 V/],
 ['no fuse','pa panel1;x xfmr1;la lamp {"v":24}','pa.H x.H;pa.N x.N;x.R la.1;la.2 x.C','warn',/no fuse on its 24 V side/],
 ['a switch on the C side','pa panel1;x xfmr1;fu fuse;sw toggle;la lamp {"v":24}','pa.H x.H;pa.N x.N;x.R fu.1;fu.2 la.1;la.2 sw.1;sw.2 x.C','warn',/sits on the C side/],
 ['a wire around a switch',`pa panel1;sw toggle;${lamp}`,'pa.H sw.1;sw.2 la.1;la.2 pa.N;sw.1 sw.2','warn',/a wire goes around it/],
 ['a thermostat on 120 V',`pa panel1;ts tstat;${lamp}`,'pa.H ts.R;ts.W la.1;la.2 pa.N','bad',/It is made for 24 V/],
 ['a thermostat without C and batteries','pa panel1;x xfmr1;fu fuse;ts tstat {"batt":false};la lamp {"v":24}','pa.H x.H;pa.N x.N;x.R fu.1;fu.2 ts.R;ts.W la.1;la.2 x.C','note',/display stays blank/],
 ['a heater without air','pa panel;st strip','pa.L1 st.1;pa.L2 st.2','bad',/heats while no blower/],
 ['a relay that breaks its own coil','pa panel1;x xfmr1;fu fuse;re relay','pa.H x.H;pa.N x.N;x.R fu.1;fu.2 re.4;re.5 re.A;re.B x.C','bad',/chatters/],
 ['a compressor through a pressure switch','pa panel;di disc;hp hps;ca cap1;co comp','pa.L1 di.L1;pa.L2 di.L2;di.T1 hp.1;hp.2 co.C;di.T2 co.R;di.T2 ca.1;ca.2 co.S','bad',/goes through it. That is too much for its contact/],
 ['a compressor without its capacitor','pa panel;di disc;hp hps;co comp','pa.L1 di.L1;pa.L2 di.L2;di.T1 co.C;di.T2 co.R','bad',/overload opened.*C needs one leg/],
 ['nothing to disconnect it','pa panel;ca cap1;co comp','pa.L1 co.C;pa.L2 co.R;pa.L2 ca.1;ca.2 co.S','warn',/no disconnect/],
 ['a part without a wire',`pa panel1;${lamp};sw toggle`,'pa.H la.1;la.2 pa.N','warn',/no wires yet/]];
/* the same with a ready system: what to cut, what to join, what to set */
const MIS2=[['cond','cut ca.HERM co.S;cut cc.T1 co.C;join ca.HERM co.C;join cc.T1 co.S','bad',/between C and R, and it needs 240 V/],['cond','cut ca.HERM co.S;cut ca.C co.R;join ca.HERM co.R;join ca.C co.S','bad',/C needs one leg|between C and R/],['cond','cut hp.1 cc.A1;cut cc.A2 x.C;join cc.A1 cc.L1;join cc.A2 cc.L2','bad',/24 V coil burned out/],['cond','join lp.1 cc.A1','bad',/compressor runs on when it opens/],['cond','cut hp.1 cc.A1;join lp.1 cc.A1','warn',/High pressure switch: only its 2 has a wire/],
 ['cond','cut fu.2 ts.R','bad',/got no voltage in any test/],['ah','cut pb.2b bl.WH','bad',/heats while no blower/],['cool','set co scroll','bad',/can't start again after a pump-down/],['furn','cut bd.HEAT bl.BU','warn',/high limit opened/],['cond','loose hp.1 cc.A1','note',/hangs loose/],['boil','cut aq.C1 pu.1;join sw.2 pu.1','warn',/runs although nothing calls/]];
await split('check of your own board','boards',(mine,{MIST,MIS2})=>{const W=__wr;let n=0,x=0;const say=l=>l.map(q=>q[0]+' '+strip(q[1])).join(' | '),re=s=>new RegExp(s,'i'),
  bads=l=>l.filter(q=>q[0]==='bad'),fine=/no fuse on its|no high pressure switch|There is no disconnect/,
  /* what is saved and read again is the same board */
  same=(B,m)=>{const C=W.boardRead(JSON.parse(W.boardSlim(B))),D=W.boardRead(JSON.parse(B.dump()));[C,D].forEach((E,i)=>{ok(E&&E.parts.length===B.parts.length&&E.wires.length===B.wires.length,`${m}: ${i?'a file':'a link'} loses parts or wires`);if(E)ok(say(W.boardCheck(E))===say(W.boardCheck(B)),`${m}: another board after ${i?'a file':'a link'}: ${say(W.boardCheck(E))}`)})};
 Object.keys(W.SYS).forEach(k=>{if(!mine(x++))return;n++;const B=W.ready(k),l=W.boardCheck(B);l.forEach(q=>{clean(q[1],'check of '+k);ok(q[0]==='ok'||q[0]==='warn'&&fine.test(q[1]),`check of ${k}: ${q[0]} ${strip(q[1])}`)});same(B,k)});
 W.JOBS.forEach((J,i)=>{if(!mine(x++))return;n++;const B=W.jobLoad(W.mkBoard(),J);W.jobSolve(B,J);const l=W.boardCheck(B);l.forEach(q=>{clean(q[1],'check of job '+(i+1));ok(q[0]==='ok'||q[0]==='warn'&&fine.test(q[1]),`check of job ${i+1}: ${q[0]} ${strip(q[1])}`)});same(B,'job '+(i+1))});
 MIST.forEach(([m,ps,ws,kind,p])=>{if(!mine(x++))return;n++;const B=W.mkBoard();ps.split(';').forEach((s,i)=>{const q=s.match(/^(\w+) (\w+) ?(.*)$/),a=B.add(q[2],200*(i%6),200*Math.floor(i/6),undefined,q[3]?JSON.parse(q[3]):{});a.k=q[1]});ws.split(';').forEach(s=>W.wLine(B,s));const l=W.boardCheck(B);l.forEach(q=>clean(q[1],m));
  ok(l.some(q=>q[0]===(kind==='note'?'warn':kind)&&re(p).test(strip(q[1]))),`${m}: no "${p}" in ${say(l)}`);if(kind==='warn')ok(!bads(l).length,`${m}: also ${say(bads(l))}`);l.forEach(q=>ok(!q[2]||B.byId(q[2]),m+': marks a part that is not there'))});
 MIS2.forEach(([k,st,kind,p])=>{if(!mine(x++))return;n++;const B=W.ready(k),m=`${k}, ${st}`;st.split(';').forEach(s=>{const [op,a,b]=s.trim().split(' ');if(op==='join')W.wLine(B,a+' '+b);else if(op==='set'){B.key(a).st[b]=!B.key(a).st[b];B.changed()}else{const w=W.mWire(B,a,b);ok(w,`${m}: no wire ${a} ${b}`);if(op==='cut')B.cut(w);else{w.off='a';B.changed()}}});const l=W.boardCheck(B);l.forEach(q=>clean(q[1],m));
  ok(l.some(q=>q[0]===(kind==='note'?'warn':kind)&&re(p).test(strip(q[1]))),`${m}: no "${p}" in ${say(l)}`);if(kind==='warn')ok(!bads(l).length,`${m}: also ${say(bads(l))}`)});
 ok(W.boardCheck(W.mkBoard())[0][0]==='warn','an empty board');return n},{MIST:MIST.map(q=>[...q.slice(0,4),q[4].source]),MIS2:MIS2.map(q=>[...q.slice(0,3),q[3].source])});

/* wb_old.json: the four ready boards of the page before this one, as that page saved them. And files that hold no board, or a damaged one */
const OLD=JSON.parse(require('fs').readFileSync(__dirname+'/wb_old.json','utf8'));
await run('saved boards',OLD=>{const W=__wr;let n=0;const need={cu:['comp','cfan'],furnace:['inducer','blower','gasv'],hp:['comp','cfan','rv','strip','blower'],walkin:['comp','cfan','sol']};
 Object.keys(OLD).forEach(k=>{n++;const d=OLD[k],B=W.boardRead(d),m='old board '+k;if(!B)return ok(false,m+' is not read');ok(B.old,m+': not seen as old');ok(B.parts.length===d.parts.length&&B.wires.length===d.wires.length,`${m}: ${B.parts.length} of ${d.parts.length} parts, ${B.wires.length} of ${d.wires.length} wires`);
  const l=W.boardCheck(B),t=l.map(q=>q[0]+' '+strip(q[1])).join(' | ');ok(!l.some(q=>q[0]==='bad'&&!/Heat strip relay.*too much for its contact/.test(strip(q[1]))),`${m}: ${t}`);
  need[k].forEach(ty=>ok(l.some(q=>q[0]==='ok'&&B.ofType(ty).some(p=>q[1].includes(p.label))),`${m}: ${ty} is not among what works: ${t}`));
  B.parts.forEach((p,i)=>B.parts.slice(i+1).forEach(q=>{const a=W.T[p.type],b=W.T[q.type];ok(p.x>=q.x+b.w||q.x>=p.x+a.w||p.y>=q.y+b.h||q.y>=p.y+a.h,`${m}: ${p.label} lies on ${q.label}`)}))});
 [null,5,'x',[],{},{parts:3},{parts:[],wires:3},{v:1}].forEach(d=>ok(W.boardRead(d)===null,'not a board: '+JSON.stringify(d)));
 const bad=W.boardRead({parts:[{id:'a',type:'panel',x:1e9,y:'q',label:'<img src=x onerror=1>',st:{amps:'<b>',v:7,on:{},zz:1}},{id:'b',type:'nope'},null,7,{id:'c',type:'lamp',x:NaN,st:{v:24.5}}],wires:[{a:{p:'a',t:'L1'},b:{p:'c',t:'1'},c:'"><b>',via:[{x:1,y:NaN},null]},{a:{p:'a',t:'L9'},b:{p:'c',t:'1'}},{a:{p:'a',t:'L1'},b:{p:'a',t:'L1'}},{a:{p:'z',t:'1'},b:{p:'c',t:'1'}},null,3]});
 ok(bad&&bad.parts.length===2&&bad.wires.length===1,'a damaged board: '+(bad&&bad.dump()));if(bad){const p=bad.parts[0];ok(!/[<>"]/.test(p.label)&&p.st.amps===40&&p.st.v===240&&!('zz'in p.st)&&p.x<=1600&&p.y===0&&bad.parts[1].st.v===24&&bad.wires[0].c==='bk'&&!bad.wires[0].via,'a damaged board is not cleaned: '+bad.dump());W.boardCheck(bad)}
 return n+' old boards'},OLD);

const F=[...new Set((await Promise.all(PG.map(p=>p.evaluate(()=>window.F)))).flat())];
await b.close();
console.log(F.length||errs.length?'\nFAILED\n'+F.slice(0,60).join('\n')+(errs.length?'\nerrors: '+[...new Set(errs)].join(' | '):''):'\nall good');
process.exit(F.length||errs.length?1:0);
})();
