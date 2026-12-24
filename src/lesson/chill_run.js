/* ============ Chiller lessons: the trainer's running plant inside a lesson ============
 Uses lesson/hx_run.js (HR) with chill_sim.js (the model), chill_art.js (the drawings) and chill.js (tools, checks, parts). So a lesson can't disagree with the trainer.
 The plant has three drawings: p the whole plant, c the chiller cut open, t the tower cut open. "Look at" switches between them, and so do the "look inside" buttons on the drawing. */
document.body.insertAdjacentHTML("afterbegin",`<svg width="0" height="0" style="position:absolute;width:0;height:0" aria-hidden="true" focusable="false">${CHA.defs()}</svg>`);CHA.defs=()=>"";
/* the graph on a one-column screen has a place of its own */
Object.defineProperties(CHILL,{gB:{get(){return this.nar?CR.GB:null}},gd:{get(){return this.nar?HR.gdraw:null}}});
HR.add(CHILL,(p,L,v)=>CHA[CHV[v][1]](p,L),null,null,{H:424,GH:176,views:1});
const CR={GB:{x:44,y:34,w:392,h:132,nar:1},
 SPD:[["Pause",0],["Real time",1],["10x",10],["60x",60]],
 W:[["p","Whole plant",null,"p"],["c","Chiller",null,"c"],["t","Tower",null,"t"]],
 N:{pl:["Tower, pump",[0,0,452,424],"p"],pr:["Air handler",[348,0,452,424],"p"],cl:["Both shells",[0,0,452,424],"c"],cr:["Motor, panel",[348,0,452,424],"c"],tl:["Tower",[52,0,452,424],"t"],tr:["Bleed, fan",[348,0,452,424],"t"]},
 /* what a lesson shows of the plant: "pl cl cr" names the parts for one-column screens. Wide ones get the drawings they belong to */
 cams(l){const c=l.split(" ").map(k=>[k,CR.N[k][0],CR.N[k][1],CR.N[k][2]]),v=[...new Set(c.map(q=>q[3]))];return {cams:c,camsW:v.map(k=>CR.W.find(w=>w[0]===k))}},
 /* buttons for the plant. which: c chiller, e chilled water pump, t tower water pump, p purge */
 plant:(m,which="cet",title="Plant")=>HR.as(HR.of(m),()=>{const s=cur,S=m.S,l=s.switches.map((w,i)=>[w,i]).filter(([w])=>w.g==="Plant"&&w.act).filter((_,j)=>which.includes("cetp"[j]||"-")).filter(([w])=>!w.show||w.show(S));
  return [title,l.map(([w,i])=>["sw_"+i,w.l(S),{on:!!w.on(S)}]).concat(s.resets(S).map(([t],i)=>["rs_"+i,t]))]}),
 /* time that has to pass */
 wait:(l=[["w40","Wait 40 minutes",2400]])=>["Time",l.map(([k,t])=>[k,t])],
 pass:(k,m,l=[["w40","Wait 40 minutes",2400]])=>{const w=l.find(q=>q[0]===k);if(!w)return false;HR.settle(m,w[2]);m.said=`${w[1].replace("Wait","You wait")}.`;return true},
 /* the plant after a weekend: everything off, water and refrigerant as warm as the machine room */
 off:{call:0,chw:0,cdw:0,seq:"off",on:0,stopT:-9e4,Tew:74,Tlw:74,Te:73,Tc:75,Tb:72,Tlc:72,Q:0,Qb:0,Qr:0,kW:0,vane:0,vcm:0,oilP:0,oilT:148,fan:.1,fn:0,Tr:83,lift:9},
 /* See it on the plant. o as for HR.see, and: look, the parts for one-column screens; plant, its buttons (false: none) */
 see:o=>HR.see(CR.cfg(o)),
 cfg:o=>({rig:"chill",speeds:CR.SPD,...CR.cams(o.look||"pl pr cl cr tl tr"),note:m=>HR.of(m).status(m.S),...o,look:o.follow,groups:m=>[...(o.plant===false?[]:[CR.plant(m,o.plant)]),...(o.groups?o.groups(m):[])]}),
 task:o=>HR.task(CR.cfg(o)),
 /* a service call on the plant. wait:true adds the button that lets 40 minutes pass, for the air test */
 call:o=>HR.call({rig:"chill",graphN:true,speeds:CR.SPD,...CR.cams(o.look||"pl pr cl cr tl tr"),run:60,...o,plant:1,ctl:m=>[CR.plant(m,o.plant),...(o.wait?[CR.wait()]:[]),...(o.ctl?o.ctl(m):[])],act:(k,m)=>CR.pass(k,m)||o.act&&o.act(k,m)}),
 /* a point on a line of points [[x,y,...], ...], f from 0 to 1, by length in x and y. All columns are carried along */
 on(P,f){const d=P.slice(1).map((q,i)=>Math.hypot(q[0]-P[i][0],q[1]-P[i][1])||1e-6),n=d.reduce((a,b)=>a+b,0);let s=HA.cl(f,0,1)*n,i=0;while(i<d.length-1&&s>d[i])s-=d[i++];const u=Math.min(1,s/d[i]);return P[i].map((v,k)=>typeof v==="number"?v+(P[i+1][k]-v)*u:u<.5?v:P[i+1][k])},
 /* text in a graph */
 gt:(x,y,t,o={})=>`<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" style="font:${o.w||500} ${o.s||13}px var(${o.m?"--mono":"--body"}),${o.m?"monospace":"sans-serif"};text-anchor:${o.a||"start"};fill:var(${o.c||"--ink"})${o.k===0?"":";paint-order:stroke;stroke:var(--paper);stroke-width:4px;stroke-linejoin:round"}">${t}</text>`,
 /* a graph with one y scale. o: X [from,to], Y [from,to], xt, yt (steps of the marks), xf, yf (how they are written), xn (name of the x axis), L [{p:[[x,y]...], c color, w, dash, n:[x,y,text,anchor]}], pts [[x,y,color,text,anchor,dy]], add(X,Y) more */
 plot(B,o){const X=v=>B.x+(v-o.X[0])/(o.X[1]-o.X[0])*B.w,Y=v=>B.y+B.h-(v-o.Y[0])/(o.Y[1]-o.Y[0])*B.h,G=CR.gt;let s="";for(let v=o.Y[0];v<=o.Y[1]+1e-6;v+=o.yt)s+=`<path d="M${B.x} ${Y(v).toFixed(1)}H${B.x+B.w}" stroke="var(--line)" stroke-width="1" opacity="${v===o.Y[0]?.9:.38}"/>`+G(B.x-7,Y(v)+4,(o.yf||String)(v),{a:"end",m:1,s:12,c:"--muted",k:0});
  for(let v=o.X[0];v<=o.X[1]+1e-6;v+=o.xt)if(!o.xn||X(v)<B.x+B.w-o.xn.length*7-14)s+=G(X(v),B.y+B.h+17,(o.xf||String)(v),{a:v===o.X[0]&&B.x<30?"start":"middle",m:1,s:12,c:"--muted",k:0});if(o.xn)s+=G(B.x+B.w,B.y+B.h+17,o.xn,{a:"end",s:12.5,c:"--muted",k:0});if(o.under)s+=o.under(X,Y);
  (o.L||[]).forEach(l=>{s+=`<path d="M${l.p.map(q=>X(q[0]).toFixed(1)+" "+Y(q[1]).toFixed(1)).join("L")}" fill="none" stroke="var(${l.c})" stroke-width="${l.w||2.6}" stroke-linejoin="round" stroke-linecap="round"${l.dash?` stroke-dasharray="${l.dash}"`:""}/>`});(o.L||[]).forEach(l=>{if(l.n)s+=G(X(l.n[0]),Y(l.n[1]),l.n[2],{a:l.n[3],w:600})});
  (o.pts||[]).forEach(([x,y,c,t,a="start",dy=-9])=>{s+=`<circle cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="6" fill="var(${c})" stroke="var(--paper)" stroke-width="2.500"/>`+(t?G(X(x)+(a==="end"?-10:a==="middle"?0:10),Y(y)+dy,t,{a,w:600}):"")});return s+(o.add?o.add(X,Y):"")},
 /* bars over time, one lane for each signal. l: [[name, [[from,to]...], color], ...] */
 lanes(B,T,l,now,o={}){const X=t=>B.x+(t-T[0])/(T[1]-T[0])*B.w,h=B.h/l.length,G=CR.gt;let s="";for(let t=T[0];t<=T[1];t+=o.xt||30)s+=`<path d="M${X(t).toFixed(1)} ${B.y}V${B.y+B.h}" stroke="var(--line)" stroke-width="1" opacity=".38"/>`+G(X(t),B.y+B.h+17,(o.xf||(v=>v+" s"))(t),{a:"middle",m:1,s:12,c:"--muted",k:0});
  l.forEach(([n,on,c],i)=>{const y=B.y+h*i;s+=`<rect x="${B.x}" y="${(y+h*.2).toFixed(1)}" width="${B.w}" height="${(h*.6).toFixed(1)}" rx="3" fill="var(--line)" opacity=".28"/>`+on.map(([a,b])=>{const x0=X(Math.max(T[0],a)),x1=X(Math.min(T[1],b??now,now));return x1>x0+.5?`<rect x="${x0.toFixed(1)}" y="${(y+h*.2).toFixed(1)}" width="${(x1-x0).toFixed(1)}" height="${(h*.6).toFixed(1)}" rx="3" fill="${c}"/>`:""}).join("")+G(B.x-8,y+h*.5+4.5,n,{a:"end",s:12.5,k:0})});
  return s+`<path d="M${X(now).toFixed(1)} ${B.y-3}V${B.y+B.h}" stroke="var(--ink)" stroke-width="1.600"/>`},
 /* boiling temperature against pressure: psig on the x axis */
 pt(B,n,o){const r=CH.R[o.ref||"a"],[a,b]=o.X,p=[];for(let i=0;i<=40;i++){const g=a+(b-a)*i/40;p.push([g,CH.tsat(r,g+CH.PB)])}return CR.plot(B,{xn:"psig",...o,L:[{p,c:"--chr"},...(o.L||[])]})},
 f0:x=>String(Math.round(x)),f1:x=>(Math.abs(x)<.05?0:+x).toFixed(1).replace("-","\u2212"),n0:x=>Math.round(x).toLocaleString("en-US")};
/* how the site's own test does the tests a learner does on the drawings */
HR.MEAS.chill={pn:["vw_c","panel"],apE:["vw_c","panel","dl:e1"],apC:["vw_c","panel","dl:c1"],lw:["vw_c","panel","dl:e1"],sg:["vw_c","sight"],dE:["vw_c","pt:e0","pt:e1"],dC:["vw_c","pt:c0","pt:c1"],dS:["vw_p","pt:s0","pt:s1"],dT:["vw_p","pt:s1","pt:p1"],dP:["vw_p","pt:q0","pt:q1"],fa:["vw_t","am:f"],wb:["vw_t","wb:o","wb:i"],cd:["vw_t","cd:b","cd:m"],mt:["vw_t","dl:mk","dl:bd"],idle:["vw_c","sw_"+CHILL.switches.findIndex(w=>w.g==="Plant"),"w40","panel","dl:c0"]};
/* water, refrigerant and lamp colors for a lesson's own pictures */
CR.w=T=>CHA.w(T);
/* a recorded run of the plant. m: a machine that is already set up, ev: [[second, (m) => change], ...]. at(t) gives the machine as it was then */
CR.tape=(m,ev,secs,every=1)=>{const snap=[];ev=ev.slice();for(let t=0;t<=secs;t+=every){while(ev.length&&t>=ev[0][0])ev.shift()[1](m);snap.push([structuredClone(m.S),{...m.V},{...m.F}]);HL.step(m,every)}const got=[];
 return {secs,snap,at(t){const i=Math.max(0,Math.min(snap.length-1,Math.round(t/every)));if(!got[i]){const [S,V,F]=snap[i],s=Object.assign(Object.create(CHILL),{faults:CHILL.faults,F,V,S});HR.w.set(S,s);got[i]={kind:"chill",S,V,F,t:i*every,log:[],trk:{}}}return got[i]},
  /* the times a signal was on: [[from, to or null], ...] */
  on(f){const l=[];snap.forEach(([S,V,F],i)=>{const v=!!f(S,V,F),e=l[l.length-1],o=e&&e[1]===null;if(v&&!o)l.push([i*every,null]);else if(!v&&o)e[1]=i*every});return l}}};
/* the plant as a picture that is only looked at: for a tap task or a question */
CR.still=(m,{view="c",cam=[0,0,800,424],labels}={})=>{const s=HR.of(m),p="st"+K.uid("")+"_",was=m.S.labels;s.p=p;s.nar=false;s.view=view;m.S.labels=labels;const h=HL.only(HR.still(HR.pic(p,s,HR.R.chill,true)[0],()=>HA.set(p,s.look())),[]);m.S.labels=was;return `<svg x="0" y="0" width="${cam[2]}" height="${cam[3]}" viewBox="${cam.join(" ")}">${cam[2]<800?HL.crop(h,cam):h}</svg>`};
