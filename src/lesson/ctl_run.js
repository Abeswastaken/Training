/* ============ Controls lessons: the trainer's air handler inside a lesson ============
 Uses lesson/hx_run.js (HR) with ctl_sim.js (the model), ctl_art.js (the drawings) and ctl.js (tools, checks, parts). So a lesson can't disagree with the trainer.
 pneu, the one on compressed air: p the building, a the air station cut open, t the thermostat cut open, v both valves cut open. ddc, the one on wires: p the building, c the control panel, e the electric actuator, b the building computer. "Look at" switches between them, and so do the "look inside" buttons on the drawing. */
document.body.insertAdjacentHTML("afterbegin",`<svg width="0" height="0" style="position:absolute;width:0;height:0" aria-hidden="true" focusable="false">${CTA.defs()}</svg>`);CTA.defs=()=>"";
/* where the graph sits under each drawing */
CTA.nplantB=CTA.plantB;CTA.dplantB=CTA.dT;CTA.basB=CTA.basA;
const CU=(()=>{const A=CTA,f0=PL.f0,f1=PL.f1,
 /* a box with more room at the left (up to x) and at the right (r) */
 bx=(B,x,r=0)=>({...B,x,w:B.x+B.w-x-r}),
 /* the same graphs as on the trainer, for one-column screens: without the columns beside them */
 op=(m,B,o)=>A.op({sp:m.V.sp,tr:m.V.tr,dir:m.F.rac?-1:1,off:m.F.cal?5:0,T:m.S.Tb,P:m.S.Pb,sprH:CT.spr("h",m.F,m.S),sprC:CT.spr("c",m.F,m.S),...o},B),
 OP={t:"What the thermostat asks for",f:(m,B)=>op(m,bx(B,58))},
 STRIP={t:"Tank and main air, last 40 minutes",f:(m,B)=>A.strip({tr:m.S.st||[],now:m.S.t},bx(B,64,86))},
 STROKE={t:"How far each valve is open to its coil",f:(m,B)=>{const {S,F}=m;return A.stroke({rev:F.mixRev,h:CT.spr("h",F,S),c:CT.spr("c",F,S),now:[[S.Ph,F.mixRev?S.xh:1-S.xh,"--hxh"],[S.Pc,S.xc,"--hxc"]]},bx(B,52,6))}},
 TREND={t:"Room, last hour",f:(m,B)=>A.trend({tr:m.S.tr||[],now:m.S.t},B)},
 SEQ={t:"One loop, three actuators",f:(m,B)=>{const b=m.S.bas||{};return A.seq({plain:1,eco:b.AI3<m.V.hl,out:b.f?b.out:null,now:[[b.d,"--ok"],[b.h,"--hxh"],[b.c,"--hxc"]]},bx(B,52,6))}},
 POINT={t:"What the controller makes of it",f:(m,B)=>A.pgraph(m.S,m.F,m.V,{B:bx(B,62,8)})},
 FOLLOW={t:"Position against the command",f:(m,B)=>A.agraph({pt:[[m.F.aoSwap?m.S.ao[1]:m.S.ao[0],m.S.ah]]},bx(B,52,10))},
 fig=(B,H,GH,nar)=>({H,GH,views:A,nar});
 HR.add(PNEU,(p,L,v)=>A[CTV.pneu[v][1]](p,L),null,null,fig(0,424,176,{p:OP,t:OP,a:STRIP,v:STROKE}));
 HR.add(DDC,(p,L,v)=>A[CTV.ddc[v][1]](p,L),null,null,fig(0,424,176,{p:TREND,b:TREND,c:POINT,e:FOLLOW}));
 /* what the tools say, for pictures without their board. kinds: g gauge, t thermometer, s squeeze bulb, v multimeter, a amp clamp */
 const TL={g:(s,S)=>["Your gauge",S.gp&&s.val("pt:"+S.gp),"psi"],t:(s,S)=>["Thermometer",S.tp&&s.val("th:"+S.tp),"\u00b0F"],s:(s,S)=>["Squeeze bulb",S.bulb?S.bl:null,"psi"],a:(s,S)=>["Amp clamp",S.ap&&s.val("am:"+S.ap),"A"],
   v:(s,S)=>["Multimeter",S.vp?A.fmtV(CT.volt(S,s.F,s.V,S.vp,S.vf||"dc"),S.vf||"dc"):null]},
  tools=k=>({chipsN:m=>{const s=HR.of(m);return [...k].map(q=>{const [n,v,u]=TL[q](s,m.S);return [n,v==null||v===""?"\u2013":typeof v==="string"?v:f1(v),0,v==null||v===""?"":u]})}}),
 /* parts of the pictures for one-column screens: [button, camera, drawing, more] */
 N={pneu:{pl:["Air handler",[0,0,452,424],"p",tools("gts")],pr:["Room",[348,0,452,424],"p"],al:["Compressor, tank",[0,0,452,424],"a"],ar:["Dryer, main air",[348,0,452,424],"a"],t:["Thermostat",[82,0,474,424],"t",tools("gt")],v:["Both valves",[0,0,540,424],"v",tools("gs")]},
  ddc:{pl:["Air handler",[0,0,452,424],"p",tools("ta")],pr:["Room",[348,0,452,424],"p"],c:["Control panel",[0,0,545,424],"c",tools("v")],e:["Actuator",[20,0,545,424],"e",tools("vt")],bl:["Screen, left",[0,0,520,424],"b"],br:["Points",[500,0,300,300],"b"]}},
 MT=[["dc","DC volts"],["ac","AC volts"],["ohm","ohms"]],
 /* the cut-open heating valve on the left, a panel on the right */
 CUT=[4,12,600,398],big=(x,y,t,o={})=>PL.gt(x,y,t,{s:17,k:0,...o}),
 pan=(t,h)=>`<rect x="270" y="25" width="340" height="400" fill="url(#rfXwall)"/><rect x="284" y="32" width="312" height="368" rx="10" style="fill:var(--paper);stroke:var(--panel-edge)" stroke-width="1.500"/><text x="440" y="58" style="font:600 18px var(--display),sans-serif;letter-spacing:.05em;text-transform:uppercase;text-anchor:middle;fill:var(--ink)">${t}</text>${h}`;
 return {...PL,OP,STRIP,STROKE,TREND,SEQ,POINT,FOLLOW,op,bx,tools,N,CUT,big,pan,
 cut:(over,more)=>HR.scene({rig:"pneu",view:"v",bare:true,cam:CUT,camW:CUT,graph:false,...(over?{over}:{}),...more}),
 /* a graph inside the panel, drawn larger so that its small print can be read. y: its top, h: its height */
 pg:(y,h,o)=>`<g transform="translate(290 ${y}) scale(1.32)">${PL.plot({x:46,y:8,w:160,h},o)}</g>`,
 SPD:[["Pause",0],["Real time",1],["10x",10],["60x",60]],
 /* what a lesson shows of a system: "pl pr t" names the parts for one-column screens. Wide ones get the drawings they belong to */
 cams(rig,l){const c=l.split(" ").map(k=>[k,...N[rig][k]]);return {cams:c,camsW:[...new Set(c.map(q=>q[3]))].map(k=>[k,CTV[rig][k][0],null,k])}},
 /* buttons for some of the trainer's "Try it" switches, by their ids */
 btn:(m,ids,title="Do something")=>HR.as(HR.of(m),()=>{const s=cur,S=m.S;return [title,ids.split(" ").map(id=>{const i=s.switches.findIndex(w=>w.id===id),w=s.switches[i];return ["sw_"+i,w.l(S),{on:!!w.on(S)}]}).concat(s.resets(S).map(([t],i)=>["rs_"+i,t]))]}),
 /* the squeeze bulb, and what the multimeter is set to */
 bulb:m=>["Squeeze bulb",[["go_bulb:h","On the heating actuator",{on:m.S.bulb==="h"}],["go_bulb:c","On the cooling actuator",{on:m.S.bulb==="c"}],...(m.S.bulb?[["go_bp:15","Squeeze to 15 psi"],["go_bp:1","1 psi more"],["go_bp:-1","1 psi less"],["go_bp:-20","Let it out"]]:[])]],
 meter:m=>["Meter on",MT.map(([k,l])=>["go_vf:"+k,l,{on:m.S.vf===k}])],
 /* time that has to pass */
 wait:(l=[["w1","Wait a minute",60],["w10","Wait 10 minutes",600]])=>["Skip ahead",l.map(([k,t])=>[k,t])],
 pass:(k,m,l=[["w1","Wait a minute",60],["w10","Wait 10 minutes",600],["w60","Wait an hour",3600]])=>{const w=l.find(q=>q[0]===k);if(!w)return false;HR.settle(m,w[2]);m.said=`${w[1].replace("Wait","You wait")}.`;return true},
 /* See it, and a job in Try it. o as for HR.see and HR.task, and: look, the parts for one-column screens (or cams and camsW of its own). tap(part, m) => true if the lesson has dealt with the press itself */
 cfg(o){const c=o.cams?{cams:o.cams,camsW:o.camsW}:CU.cams(o.rig,o.look),has=k=>c.camsW.some(w=>w[0]===k);return {graphN:false,speeds:CU.SPD,...c,note:m=>HR.of(m).status(m.S),...o,look:o.follow,
  tap:(k,m)=>{if(o.tap&&o.tap(k,m))return;if(k.startsWith("view:")&&!has(k.slice(5))){m.pick=null;m.said=o.shut||"That one stays closed for this job.";return}HR.tap(k,m);(o.sliders||[]).forEach(([q])=>{if(q in m.V)m[q]=m.V[q]})},
  act:(k,m)=>CU.pass(k,m)||o.act&&o.act(k,m)}},
 see:o=>HR.see(CU.cfg(o)),task:o=>HR.task(CU.cfg(o)),
 /* a service call. sw: ids of switches to offer, bulb, meter: true for their buttons, wait: list of waits */
 call(o){const c=CU.cams(o.rig,o.look);return HR.call({graphN:false,speeds:CU.SPD,...c,run:60,...o,plant:1,ctl:m=>[...(o.sw?[CU.btn(m,o.sw,"Do something on the job")]:[]),...(o.bulb?[CU.bulb(m)]:[]),...(o.meter?[CU.meter(m)]:[]),...(o.ctl?o.ctl(m):[]),...(o.wait?[CU.wait(o.wait===true?undefined:o.wait)]:[])],
  act:(k,m)=>{if(k.startsWith("go_"))HR.tap(k.slice(3),m);else CU.pass(k,m)||o.act&&o.act(k,m)}})},
 /* a system in a state of its own, for a Learn step: V settings, F faults, s state, run seconds (h: how long one step of the model is) */
 at(rig,o={}){const m=HR.m(rig,{...o,run:0});if(o.run){CT[rig==="pneu"?"pRun":"dRun"](m.S,m.F,m.V,o.run,undefined,o.h||1)}return m},
 /* a still picture of another drawing of the same system inside this one: view, cam [x, y, w, h] of it, at [x, y, w, h]. Its own names stay out */
 inset(m,view,cam,[x,y,w,h]){const s=HR.of(m),S=m.S,keep=[s.p,s.nar,s.view,S.labels],p="in"+K.uid("")+"_";s.p=p;s.nar=false;s.view=view;S.labels=false;const a=HL.only(HR.still(HR.pic(p,s,HR.R[m.kind],true)[0],()=>HA.set(p,s.look())),[]);[s.p,s.nar,s.view,S.labels]=keep;return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${cam.join(" ")}">${HL.crop(a,cam)}</svg>`},
 /* air on its way through the pipes: a bubble that gets smaller where the pressure is higher, with the water, oil and dust it carries. v: {r, water, oil, dirt} */
 puff:(x,y,v)=>{const q=(n,c,a,k)=>[...Array(Math.round(n))].map((_,i)=>{const t=a+i*2.4,d=v.r*(.25+.5*((i*.618)%1));return `<circle cx="${(x+d*Math.cos(t)).toFixed(1)}" cy="${(y+d*Math.sin(t)).toFixed(1)}" r="${k}" fill="${c}" stroke="#10262c" stroke-width=".5"/>`}).join("");return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(v.r+3.5).toFixed(1)}" fill="none" stroke="#fff" stroke-width="3" opacity=".9"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${v.r.toFixed(1)}" fill="#e9fbff" fill-opacity=".9" stroke="#0a5f78" stroke-width="2"/>`+q(v.water||0,"#2b7fc4",.4,2.6)+q(v.oil||0,"#c98d2f",1.5,2.3)+q(v.dirt||0,"#4b3a22",2.6,1.8)}}})();
/* how the site's own test does the tests a learner does on the drawings */
{const sw=(R,id)=>"sw_"+R.switches.findIndex(w=>w.id===id),fl=sw(DDC,"lift"),cut=sw(DDC,"cut");
HR.MEAS.pneu={tk:["vw_a","dl:tk"],mg:["vw_a","dl:pr"],fl:["vw_a","dl:tk","dl:pf"],mn:["vw_a","dl:pr","vw_t","pt:m"],dw:["vw_a",sw(PNEU,"drain")],br:["vw_t","pt:b","th:rm"],fg:["vw_t","pt:b",sw(PNEU,"finger"),"w1"],bv:["vw_p","pt:b","pt:h","pt:c"],sh:["vw_v","bulb:h","go_bp:15","w1","dl:sh"],sc:["vw_v","bulb:c","go_bp:15","w1","dl:sc"],sr:["vw_v","bulb:h","go_bp:-20",...Array(7).fill("go_bp:1"),"w1","dl:sh","w1",...Array(3).fill(["go_bp:1","go_bp:1","w1"]).flat()],hw:["vw_p","th:h0"],cw:["vw_p","th:c0"],cl:["vw_p","th:h0","th:h1","th:h2"]};
HR.MEAS.ddc={rt:["vw_p","th:rm","vw_b","bp:AI1"],ot:["vw_p","th:oa","vw_b","bp:AI3"],r1:["vw_c","vm:AI1"],hd:["vw_b","bp:h","bp:c","bp:d"],fa:["vw_p","am:fan"],d1:[sw(DDC,"hoa"),"vw_c","vm:DI1"],mx:["vw_p","th:oa","th:mx","th:rm"],pw:["vw_e","go_vf:ac","vm:ACT"],yu:["vw_e","go_vf:dc","vm:Y","vm:U"],st:["vw_e","go_vf:dc","vm:U","dl:sh"],wy:["vw_c","go_vf:dc","vm:AO1","vw_e","vm:Y"],sw:["vw_e","dl:sw"],ho:["vw_e",cut,"w1","dl:sh"],cr:["vw_e",cut,"crank"],hw:["vw_p","th:h0"],cw:["vw_p","th:c0"],ln:["vw_c","vm:AI1",fl,"w1","vw_b","bp:AI1"]}}
