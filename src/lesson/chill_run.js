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
 /* on one-column screens a drawing may be about as high as it is wide. More would only make it smaller. So the graph comes with a small piece of the picture */
 N:{pl:["Tower, pump",[0,0,452,424],"p"],pr:["Air handler",[348,0,452,424],"p"],pg:["Temperatures",[180,262,452,162],"p",{graphN:true}],cl:["Both shells",[0,0,452,424],"c"],cr:["Motor, panel",[348,0,452,424],"c"],ce:["Evaporator",[0,130,452,152],"c",{graphN:true}],cc:["Condenser",[0,279,452,145],"c",{graphN:true}],tl:["Tower",[52,0,452,424],"t"],tr:["Bleed, fan",[348,0,452,424],"t"]},
 /* what a lesson shows of the plant: "pl cl cr" names the parts for one-column screens. Wide ones get the drawings they belong to */
 cams(l){const c=l.split(" ").map(k=>[k,...CR.N[k]]),v=[...new Set(c.map(q=>q[3]))];return {cams:c,camsW:v.map(k=>CR.W.find(w=>w[0]===k))}},
 /* buttons for the plant. which: c chiller, e chilled water pump, t tower water pump, p purge */
 plant:(m,which="cet",title="Plant")=>HR.as(HR.of(m),()=>{const s=cur,S=m.S,l=s.switches.map((w,i)=>[w,i]).filter(([w])=>w.g==="Plant"&&w.act).filter((_,j)=>which.includes("cetp"[j]||"-")).filter(([w])=>!w.show||w.show(S));
  return [title,l.map(([w,i])=>["sw_"+i,w.l(S),{on:!!w.on(S)}]).concat(s.resets(S).map(([t],i)=>["rs_"+i,t]))]}),
 /* time that has to pass */
 wait:(l=[["w40","Wait 40 minutes",2400]])=>["Skip ahead",l.map(([k,t])=>[k,t])],
 pass:(k,m,l=[["w40","Wait 40 minutes",2400]])=>{const w=l.find(q=>q[0]===k);if(!w)return false;HR.settle(m,w[2]);m.said=`${w[1].replace("Wait","You wait")}.`;return true},
 /* the plant after a weekend: everything off, water and refrigerant as warm as the machine room */
 off:{call:0,chw:0,cdw:0,seq:"off",on:0,stopT:-9e4,Tew:74,Tlw:74,Te:73,Tc:75,Tb:72,Tlc:72,Q:0,Qb:0,Qr:0,kW:0,vane:0,vcm:0,oilP:0,oilT:148,fan:.1,fn:0,Tr:83,lift:9},
 /* See it on the plant. o as for HR.see, and: look, the parts for one-column screens; plant, its buttons (false: none) */
 see:o=>HR.see(CR.cfg(o)),
 cfg:o=>({rig:"chill",graphN:false,speeds:CR.SPD,...CR.cams(o.look||"pl pr cl cr tl tr"),note:m=>HR.of(m).status(m.S),...o,look:o.follow,groups:m=>[...(o.plant===false?[]:[CR.plant(m,o.plant)]),...(o.groups?o.groups(m):[])]}),
 task:o=>HR.task(CR.cfg(o)),
 /* a service call on the plant. wait:true adds the button that lets 40 minutes pass, for the air test */
 call:o=>HR.call({rig:"chill",graphN:false,speeds:CR.SPD,...CR.cams(o.look||"pl pr cl cr tl tr"),run:60,...o,plant:1,ctl:m=>[CR.plant(m,o.plant),...(o.wait?[CR.wait()]:[]),...(o.ctl?o.ctl(m):[])],act:(k,m)=>CR.pass(k,m)||o.act&&o.act(k,m)}),
 /* a point on a line of points [[x,y,...], ...], f from 0 to 1, by length in x and y. All columns are carried along */
 on(P,f){const d=P.slice(1).map((q,i)=>Math.hypot(q[0]-P[i][0],q[1]-P[i][1])||1e-6),n=d.reduce((a,b)=>a+b,0);let s=HA.cl(f,0,1)*n,i=0;while(i<d.length-1&&s>d[i])s-=d[i++];const u=Math.min(1,s/d[i]);return P[i].map((v,k)=>typeof v==="number"?v+(P[i+1][k]-v)*u:u<.5?v:P[i+1][k])},
 /* text in a graph */
 gt:(x,y,t,o={})=>`<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" style="font:${o.w||500} ${o.s||13}px var(${o.m?"--mono":"--body"}),${o.m?"monospace":"sans-serif"};text-anchor:${o.a||"start"};fill:var(${o.c||"--ink"})${o.k===0?"":";paint-order:stroke;stroke:var(--paper);stroke-width:4px;stroke-linejoin:round"}">${t}</text>`,
 /* a graph with one y scale. o: X [from,to], Y [from,to], xt, yt (steps of the marks), xf, yf (how they are written), xn, yn (names of the axes), L [{p:[[x,y]...], c color, w, dash, n:[x,y,text,anchor]}], pts [[x,y,color,text,anchor,dy]], add(X,Y) more */
 plot(B,o){const X=v=>B.x+(v-o.X[0])/(o.X[1]-o.X[0])*B.w,Y=v=>B.y+B.h-(v-o.Y[0])/(o.Y[1]-o.Y[0])*B.h,G=CR.gt;let s="";for(let v=o.Y[0];v<=o.Y[1]+1e-6;v+=o.yt)s+=`<path d="M${B.x} ${Y(v).toFixed(1)}H${B.x+B.w}" stroke="var(--line)" stroke-width="1" opacity="${v===o.Y[0]?.9:.38}"/>`+G(B.x-7,Y(v)+4,(o.yf||String)(v),{a:"end",m:1,s:12,c:"--muted",k:0});
  for(let v=o.X[0];v<=o.X[1]+1e-6;v+=o.xt)if(!o.xn||X(v)<B.x+B.w-o.xn.length*7-14)s+=G(X(v),B.y+B.h+17,(o.xf||String)(v),{a:v===o.X[0]&&B.x<30?"start":"middle",m:1,s:12,c:"--muted",k:0});if(o.xn)s+=G(B.x+B.w,B.y+B.h+17,o.xn,{a:"end",s:12.5,c:"--muted",k:0});if(o.yn)s+=G(B.x+5,B.y+11,o.yn,{s:12.5,c:"--muted"});if(o.under)s+=o.under(X,Y);
  (o.L||[]).forEach(l=>{s+=`<path d="M${l.p.map(q=>X(q[0]).toFixed(1)+" "+Y(q[1]).toFixed(1)).join("L")}" fill="none" stroke="var(${l.c})" stroke-width="${l.w||2.6}" stroke-linejoin="round" stroke-linecap="round"${l.dash?` stroke-dasharray="${l.dash}"`:""}/>`});(o.L||[]).forEach(l=>{if(l.n)s+=G(X(l.n[0]),Y(l.n[1]),l.n[2],{a:l.n[3],w:600})});
  (o.pts||[]).forEach(([x,y,c,t,a="start",dy=-9])=>{s+=`<circle cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="6" fill="var(${c})" stroke="var(--paper)" stroke-width="2.500"/>`+(t?G(X(x)+(a==="end"?-10:a==="middle"?0:10),Y(y)+dy,t,{a,w:600}):"")});return s+(o.add?o.add(X,Y):"")},
 /* degrees that add up, one bar for each case. o: rows [[name, start, [[degrees, color], ...]], ...], key [[color, text], ...]. The numbers over a bar are the temperatures in between */
 stack(B,n,o){const G=CR.gt,one=v=>Math.abs(v-Math.round(v))<.05?CR.f0(v):CR.f1(v),all=o.rows.flatMap(([,a,l])=>[a,l.reduce((s,q)=>s+q[0],a)]),lo=o.X?o.X[0]:10*Math.floor((Math.min(...all)-4)/10),hi=o.X?o.X[1]:Math.max(lo+30,10*Math.ceil((Math.max(...all)+(n?4:2))/10)),X0=B.x+(n?32:86),w=B.w-(n?50:140),X=t=>X0+(t-lo)/(hi-lo)*w,h=n?30:26,y0=B.y+(n?12:4),dy=n?56:49,y9=y0+dy*(o.rows.length>1?1:.5)+h+5;let s="";
  for(let t=lo;t<=hi;t+=10)s+=`<path d="M${X(t).toFixed(1)} ${y0-4}V${y9}" stroke="var(--line)" opacity=".5"/>`+G(X(t),y9+15,t+"\u00b0",{a:"middle",m:1,s:12,c:"--muted",k:0});
  o.rows.forEach(([name,a,l],i)=>{const y=y0+dy*i,m=y+h/2;let t=a;s+=G(X0-12,m+5,name,{a:"end",w:600,s:13.5})+`<path d="M${X0} ${m}H${(X(a)-3).toFixed(1)}" stroke="var(--muted)" stroke-width="1.500" stroke-dasharray="3 4"/>`+(q=>G(X(a)+(q?4:-5),y-4,one(a)+"\u00b0",{a:q?"end":"middle",s:12.5,w:600}))(X(a+l[0][0])-X(a)<44);
   l.forEach(([d,c],j)=>{const x=X(t)+(j?1:0),x1=X(t+=d);s+=`<rect x="${x.toFixed(1)}" y="${y}" width="${Math.max(2.5,x1-x-1).toFixed(1)}" height="${h}" rx="4" fill="var(${c})"/>`;if(j<l.length-1)s+=G(x1,y-4,CR.f1(t)+"\u00b0",{a:X(t+l[j+1][0])-x1<34?"end":x1-x<44?"start":"middle",s:12.5})});s+=G(X(t)+7,m+5,CR.f1(t)+"\u00b0",{w:600,s:14})});
  let x=B.x+B.w;return s+(o.key||[]).slice().reverse().map(([c,t])=>{x-=t.length*6.6+24;return `<rect x="${x.toFixed(1)}" y="${B.y-22}" width="11" height="11" rx="2.500" fill="var(${c})"/>`+G(x+16,B.y-12,t,{s:12.5,k:0})}).join("")},
 /* a shell's temperatures taken apart. s "c": tower water in + what it warms up by + approach = refrigerant. s "e": refrigerant + approach + what the water cools by = water in. l: [[name, {in, range, app} or for "e" {Tr, app, range}], ...] */
 bars:(B,n,s,l)=>CR.stack(B,n,s==="c"?{rows:l.map(([t,k])=>[t,k.in,[[k.range,"--hxh"],[k.app,"--chr"]]]),key:[["--hxh",n?"warms up":"the water warms up"],["--chr","approach"]]}:{rows:l.map(([t,k])=>[t,k.Tr,[[k.app,"--chr"],[k.range,"--hxc"]]]),key:[["--chr","approach"],["--hxc",n?"cools down":"the water cools down"]]}),
 /* the same for the running plant (gr of a scene), and for a service call: only what has been read, next to a clean machine with the same load and setpoints */
 live:s=>({t:s==="c"?"How hot it gets":"How cold it gets",f:(m,B,n)=>{const S=m.S,c=CH.clean(m.V,s==="c"?{Tb:Math.min(m.V.tset,S.Tb)}:{}),p=v=>Math.max(0,v);return CR.bars(B,n,s,s==="c"?[["healthy",{in:c.Tb,range:c.range,app:c.appC}],["now",{in:S.Tb,range:p(S.Tlc-S.Tb),app:p(S.Tcs-S.Tlc)}]]:[["healthy",{Tr:c.Te,app:c.appE,range:c.Tew-c.Tlw}],["now",{Tr:S.Te,app:p(S.Tlw-S.Te),range:p(S.Tew-S.Tlw)}]])}}),
 known:s=>({t:"What you have read",f:(m,B,n)=>{const g=id=>HXT.get(HR.of(m),"dl:"+id),[a,b,r]=s==="c"?[g("c0"),g("c1"),g("pTc")]:[g("e1"),g("e0"),g("pTe")],c=CH.clean(m.V),p=v=>Math.max(0,v),all=a&&b&&r,note=t=>CR.note(B,t);
  if(!all)return note(s==="c"?["Read both thermometers of the tower water,","and the refrigerant on the panel."]:["Read both thermometers of the chilled water,","and the refrigerant on the panel."]);if(a.old||b.old||r.old)return note(["Something has changed since you read them.","Read all three again."]);
  return CR.bars(B,n,s,s==="c"?[["clean",{in:c.Tb,range:c.range,app:c.appC}],["now",{in:a.v,range:p(b.v-a.v),app:p(r.v-b.v)}]]:[["clean",{Tr:c.Te,app:c.appE,range:c.Tew-c.Tlw}],["now",{Tr:r.v,app:p(a.v-r.v),range:p(b.v-a.v)}]])}}),
 /* a line or two in the middle of an empty graph */
 note:(B,t)=>t.map((q,i)=>CR.gt(B.x+B.w/2,B.y+B.h/2-4+i*18,q,{a:"middle",s:13.5,c:"--muted",k:0})).join(""),
 /* the lift in a service call, from what has been read. base: next to a clean machine */
 lift:(base=true)=>({t:"The lift, from what you have read",f:(m,B,n)=>{const g=id=>HXT.get(HR.of(m),id),q=[["chilled water out",g("dl:e1")],["refrigerant on the panel",g("dl:pTe")],["wet bulb outdoors",g("wb:o")||g("dl:wb")],["tower water in",g("dl:c0")],["tower water out",g("dl:c1")]],no=q.filter(x=>!x[1]).map(x=>x[0]);
  if(no.length){const t=no.join(", "),k=n?t.lastIndexOf(",",44)+1:0;return CR.note(B,["Still missing for the whole ladder:",...(n&&t.length>46&&k?[t.slice(0,k),t.slice(k+1)]:[t])])}if(q.some(x=>x[1].old))return CR.note(B,["Something has changed since you read it.","Read them again."]);
  const [e1,te,wb,c0,c1]=q.map(x=>x[1].v),tc=g("dl:pTc").v,p=v=>Math.max(0,v),now={Te:te,Tlw:e1,appE:p(e1-te),Tb:c0,range:p(c1-c0),appC:p(tc-c1),Tc:tc,lift:tc-te};return CR.ladder(B,n,[...(base?[["clean",CH.clean(m.V),m.V.wb]]:[]),[base?"now":"",now,wb]])}}),
 /* the lift, rung by rung. l: [[name, plant as CH.clean gives it, wet bulb], ...], on: the rung to show, the others fade. Rungs from below: evaporator approach, the job itself (from the water setpoint to the wet bulb), tower approach, what the tower water warms up by, condenser approach */
 RUNG:[["approach","--chr"],["the job","--muted"],["tower","--chv"],["warm-up","--hxh"],["approach","--chr"]],
 rungs:(c,wb)=>[c.appE,wb-c.Tlw,c.Tb-wb,c.range,c.appC],
 /* the running plant, written like CH.clean writes it */
 now(S){const p=v=>Math.max(0,v);return {Te:S.Te,Tlw:S.Tlw,appE:p(S.Tlw-S.Te),Tb:S.Tb,range:p(S.Tlc-S.Tb),appC:p(S.Tcs-S.Tlc),Tc:S.Tcs,lift:S.Tcs-S.Te}},
 ladder(B,n,l,on=-1){const G=CR.gt,r=l.map(([,c,wb])=>CR.rungs(c,wb)),many=l.length>1,lo=Math.floor((Math.min(...l.map(q=>q[1].Te))-2)/10)*10,hi=Math.max(lo+60,Math.ceil((Math.max(...l.map(q=>q[1].Tc))+2)/10)*10),X0=B.x+(n?(many?22:-8):many?66:10),w=B.x+B.w-X0-(n?46:80),X=t=>X0+(t-lo)/(hi-lo)*w,h=n?30:24,y0=B.y+(n?(many?8:22):many?0:14),dy=n?52:40,yl=y0+dy*(l.length-1)+h;
  /* the names go under the last bar, on a second line where two would touch */
  const R=r[r.length-1],bot=l[l.length-1][1],nm=n?["evap.","the job","tower","warm-up","cond."]:["evap. approach","the job itself","tower approach","warm-up","cond. approach"],end=[-1e3,-1e3];let names="",lv=0;
  if(R[1]>=0){let t=bot.Te;R.forEach((d,k)=>{const a=X(t),b=X(t+=d),W=nm[k].length*6.5,x=Math.max(B.x-20,Math.min(B.x+B.w+(n?2:40)-W,(a+b)/2-W/2)),v=x>end[0]+7?0:1;end[v]=x+W;lv=Math.max(lv,v);names+=G(x,yl+14+13*v,nm[k],{s:12.5,w:on===k?700:500,c:on>=0&&on!==k?"--muted":"--ink"})})}
  const ya=yl+20+13*lv;let s="";for(let t=lo;t<=hi;t+=n?20:10)s+=`<path d="M${X(t).toFixed(1)} ${y0-4}V${ya}" stroke="var(--line)" opacity=".5"/>`+G(X(t),ya+13,t+"\u00b0",{a:"middle",m:1,s:12,c:"--muted",k:0});
  l.forEach(([name,c],i)=>{const y=y0+dy*i,m=y+h/2,neg=r[i][1]<0;let t=c.Te,last=-1e3;if(many)s+=G(X(lo)-8,m+5,name,{a:"end",w:600,s:13});
   (neg?[[c.lift,"--muted"]]:r[i].map((d,k)=>[d,CR.RUNG[k][1]])).forEach(([d,col],k)=>{const x=X(t)+(k?1:0),x1=X(t+=d),W=Math.max(2,x1-x-1);s+=`<rect x="${x.toFixed(1)}" y="${y}" width="${W.toFixed(1)}" height="${h}" rx="3" fill="var(${col})" opacity="${on<0||on===k?1:.28}"/>`;if(neg)return;const v=CR.f0(d)+"\u00b0";
    if(W>30)s+=`<text x="${(x+W/2).toFixed(1)}" y="${m+5}" style="font:600 13.5px var(--body),sans-serif;text-anchor:middle;fill:var(--paper)">${v}</text>`;else{const q=Math.max(x+W/2,last+17);last=q;s+=G(q,y-4,v,{a:"middle",s:12.5,w:600})}});
   s+=G(X(t)+7,m+5,CR.f0(c.lift)+"\u00b0",{w:700,s:15})});return s+names},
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
/* ---------- the two shells ---------- */
/* the plant with one shell in a state of its own, worked out by hand and not by the clock. s: "e" evaporator or "c" condenser. load (share of 300 tons), foul (added resistance), area (share of the tubes that work), flow (share of the full flow), pa (psi of air in the condenser), Tb (tower water that comes in), E (effectiveness, if it isn't to be worked out), V.
 m.k: {T: water along the tubes, Tr: refrigerant as the panel shows it, T0: as it really is, app, range, E} */
CR.shell=(s,o={})=>{const {load=1,foul=0,area=1,flow=1,pa=0}=o,m=HR.m("chill",{V:{load:Math.round(load*100),wb:78,tset:85,...o.V},run:20}),V=m.V,S=m.S,c=CH.clean(V),Q=CH.Q0*load,g=flow*CH.gE,x=load,rf=CH.R[V.ref||"a"];let Te=c.Te,Tc=c.Tc,T0=Tc,Tb=c.Tb,k;
 if(s==="e"){const r=Q*24/g,E=CH.evapE(flow,foul,area);Te=V.sp+r-r/E;k={in:V.sp+r,out:V.sp,Tr:Te,T0:Te,app:r/E-r,range:r,E}}
 const pw=t=>Q*CH.kwt(t-Te,x,V.vfd);if(s==="c"){Tb=o.Tb??c.Tb;const G=flow*CH.gC,E=o.E||CH.condE(flow,foul,area*(1-.22*HA.cl(pa/rf.nc,0,1.2)));Tc=Tb+10;let r=8;for(let i=0;i<40;i++){r=(Q+pw(Tc)*3412/12e3)*24/G;T0=Tb+r/E;Tc=pa?CH.tsat(rf,CH.psia(rf,T0)+pa):T0}k={in:Tb,out:Tb+r,Tr:Tc,T0,app:Tc-Tb-r,range:r,E}}
 const kW=pw(Tc),Qr=Q+kW*3412/12e3,rC=s==="c"?k.range:Qr*24/CH.gC;Object.assign(S,{Tew:s==="e"?k.in:V.sp+Q*24/CH.gE,Tlw:V.sp,Te,Tc:T0,Tcs:Tc,pa,Tb,Tlc:Tb+rC,Pe:CH.psia(rf,Te),Pc:CH.psia(rf,Tc),lift:Tc-Te,Q,x,Qb:Q,Qr,kW,rg:rC,gE:s==="e"?g:CH.gE,gC:s==="c"?flow*CH.gC:CH.gC,vane:Math.min(1,Q/CH.qMax(Tc-Te)),vcm:Math.min(1,Q/CH.qMax(Tc-Te)),sur:0,trip:""});S.room=CH.surgeL(x)-S.lift;
 const N=Math.log((k.in-k.T0)/((k.out-k.T0)||1e-6));k.T=f=>k.T0+(k.in-k.T0)*Math.exp(-N*f);m.k=k;m.kW0=c.kW;m.c=c;return m};
/* the way of the water through both passes: f from 0 to 1 */
CR.way={e:[[150,225],[582,225],[600,218],[600,205],[582,198],[150,198]],c:[[150,354],[582,354],[600,347],[600,336],[582,329],[150,329]]};
/* the temperatures along the tubes, with a dot at f. names: [water, refrigerant] */
CR.along=(B,n,k,f,o={})=>{const lo=Math.min(k.Tr,k.in,k.out),hi=Math.max(k.Tr,k.in,k.out),up=k.Tr>k.in,a=HXG.ax(lo-(up?1.5:4),hi+(up?4:1.5)),X=[0,1],p=[...Array(31)].map((_,i)=>[i/30,k.T(i/30)]);
 return CR.plot({...B,w:B.w-(n?46:110)},{X,Y:[a.lo,a.hi],xt:9,yt:a.s,yf:v=>v+"\u00b0",xf:()=>"",L:[{p:[[0,k.Tr],[1,k.Tr]],c:"--chr"},{p,c:up?"--hxh":"--hxc"}],
  add:(X,Y)=>{const g=CR.gt,x1=X(1),y0=Y(k.out),y1=Y(k.Tr),t=k.T(f),xf=X(f);let s=g(B.x+8,Y(k.Tr)+(up?-8:16),o.names?.[1]||"refrigerant",{w:600})+g(B.x+16,Y(k.in)+(up?16:-7),o.names?.[0]||"water",{w:600})+g(B.x,B.y+B.h+17,"water comes in",{s:12.5,c:"--muted",k:0})+g(x1,B.y+B.h+17,"water goes out",{a:"end",s:12.5,c:"--muted",k:0});
   if(f!=null)s+=`<path d="M${xf.toFixed(1)} ${Y(t).toFixed(1)}V${y1.toFixed(1)}" stroke="var(--ink)" stroke-width="1.600" stroke-dasharray="4 3"/>`+CHA.heat(xf,Y(t),7);
   return s+`<path d="M${x1+7} ${y0.toFixed(1)}h7V${y1.toFixed(1)}h-7" stroke="var(--ink)" stroke-width="1.800" fill="none"/>`+(n?g(x1+18,(y0+y1)/2+5,CR.f1(k.app)+"\u00b0",{w:600,k:0}):g(x1+20,(y0+y1)/2-3,"approach",{w:600,k:0})+g(x1+20,(y0+y1)/2+13,CR.f1(k.app)+"\u00b0F",{w:600,k:0}))}})};
/* one tube wall, magnified, with refrigerant on top and water below. o as for HR.wall, and kind: "boil" bubbles, "drip" drops */
CR.wall=(o={})=>{const N=14,b=HR.wall({d1:v=>CR.f1(v)+"\u00b0",ta:()=>CHA.G[o.kind==="boil"?"cl":"hv"],tb:T=>CR.w(T),over:p=>[...Array(N)].map((_,i)=>`<circle id="${p}bb${i}" r="3" fill="${o.kind==="boil"?"#d8fff4":CHA.G.hl}" stroke="${o.kind==="boil"?"#1f7f6b":"#4c6a1c"}" stroke-width=".8"/>`).join(""),...o});
 return {...b,draw:(p,m,L,n,q)=>b.draw(p,m,L,n,q),set(p,m,n,q){b.set(p,m,n,q);const L={};for(let i=0;i<5;i++)L["s"+i]={opacity:0};HA.set(p,L);this.go(p,m,0)},
  go(p,m,dt){const s=HR.qa[p+"b"]||(HR.qa[p+"b"]={a:0}),L={};s.a+=HL.calm?0:dt*(.25+.5*Math.min(1.5,m.boil??1));for(let i=0;i<N;i++){const u=(s.a*(.8+.05*(i%6))+i*.381)%1,x=14+(i*67.3)%286,on=m.boil==null||i<m.boil*N*.8;L["bb"+i]=o.kind==="boil"?{cx:(x+3*Math.sin(u*8+i)).toFixed(1),cy:(120-u*112).toFixed(1),r:(2+5*u).toFixed(1),opacity:on?.85:0}:{cx:x.toFixed(1),cy:(20+u*100).toFixed(1),r:(u>.9?4.5:2.2).toFixed(1),opacity:on?.8:0}}HA.set(p,L)},
  frame(p,m,n,q,dt){b.frame(p,m,n,q,dt);this.go(p,m,dt)}}};
