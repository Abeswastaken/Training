/* Pneumatic Builder: simulation and logic checks. Run from src/dist: node ../tests/testpn.js  (exits 1 on any failure) */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1400,height:1000}});const errs=[];
pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.addInitScript(()=>localStorage.setItem("pn-disc","1"));
await pg.goto('file://'+process.cwd()+'/fullpneu.html');await pg.waitForTimeout(800);
const r=await pg.evaluate(()=>{const P=window.__pn;const fails=[];const ok=(c,m)=>{if(!c)fails.push(m)};
 const by=t=>P.parts.find(x=>x.type===t);const pr=(p,port)=>+(P.portP.get(p.id+":"+port)||0);
 const run=(n,dt)=>{for(let i=0;i<n;i++)P.tick(dt)};
 /* every example settles without errors and the rooms stay in a sane band */
 for(const k of Object.keys(P.EX)){try{P.loadEx(k);run(60,5);const rooms=P.parts.filter(p=>p.type==="room").map(p=>p.st.T);ok(rooms.every(t=>isFinite(t)&&t>55&&t<85),`${k}: room temperature out of range ${rooms.map(t=>t.toFixed(1))}`);
   const prv=by("prv")||by("prv2");if(prv)ok(pr(prv,"OUT")>10&&pr(prv,"OUT")<21,`${k}: main air ${pr(prv,"OUT").toFixed(1)}`)}catch(e){fails.push(`${k}: ${e.message}`)}}
 /* the 20 drill figures fail the way the rule says */
 P.FIGS.forEach((f,i)=>{P.figLoad(i,true);const v=by("v3");const fa=P.failAnalysis(v);const want=P.failsafeOf(f);const got=fa?(fa.toLoad?"L":"B"):"none";ok((want==="Bypass"?"B":"L")===got,`fig ${f.eq}/${f.valve}/${f.act} want ${want} got ${got}`)});
 /* seq example: chilled water leaves the chiller SUPPLY into the pump and comes back to RETURN; coil IN is the cold side */
 P.loadEx("seq");run(80,5);{const ch=by("chiller"),pc=P.parts.find(p=>p.label==="CHW pump");const L=P.links.filter(l=>l.k==="water");const has=(a,ap,b2,bp)=>L.some(l=>l.a.p===a.id&&l.a.t===ap&&l.b.p===b2.id&&l.b.t===bp||l.b.p===a.id&&l.b.t===ap&&l.a.p===b2.id&&l.a.t===bp);
  ok(has(ch,"S",pc,"IN"),"seq: chiller SUPPLY is not piped to the pump inlet");
  const tS=P.portT.get(ch.id+":S"),tR=P.portT.get(ch.id+":R");ok(tS<tR,`seq: chiller supply ${tS&&tS.toFixed(1)} not colder than return ${tR&&tR.toFixed(1)}`);
  const vh=P.parts.find(p=>p.label==="Heating valve"),vc=P.parts.find(p=>p.label==="Cooling valve");ok(vh.st.pos&&vc.st.pos,"seq: valves should have positioners (UFC sequencing)");}
 /* 60x: one frame is up to 15 s; the AHU must settle the same as at 1x */
 const ahu=dt=>{P.loadEx("ahu");const n=Math.round(6000/dt);let lo=1e9,hi=-1e9;for(let i=0;i<n;i++){P.tick(dt);if(i>n/2){const t=by("room").st.T;lo=Math.min(lo,t);hi=Math.max(hi,t)}}return {T:by("room").st.T,lo,hi}};
 const a1=ahu(1),a15=ahu(15);ok(Math.abs(a15.T-a1.T)<1&&a15.hi-a15.lo<1.5,`ahu at 15 s steps: ${a15.T.toFixed(1)} (${a15.lo.toFixed(1)}-${a15.hi.toFixed(1)}) vs ${a1.T.toFixed(1)} at 1 s`);
 /* PE switch call: warm day, the pump keeps running only with the fault */
 const pe=fault=>{P.loadEx("reset");P.setTout(70);const p=by("pe");if(fault)p.st.fault="peSet";run(200,5);return by("pump").st.run};
 ok(pe(false)===false,"reset at 70°F: pump should stop (warm weather shutdown)");ok(pe(true)===true,"reset at 70°F with the PE set 8 psi high: pump should keep running");
 /* service call: the broken part gives no visual or card cue */
 document.getElementById("tsSys").value="heat";P.tsStart("prvLow");P.render();ok(!document.querySelector("#gParts .faulty"),"service call: faulted part is outlined");
 P.tsStart("leak");P.render();ok(!document.querySelector('#gTubes circle[fill="#d23a26"]'),"service call: leak marker shown");
 /* fault symptoms can be seen */
 P.loadEx("heat");run(360,10);const brN=pr(by("tstat"),"B"),rmN=by("room").st.T;document.getElementById("tsSys").value="heat";P.tsStart("leak");run(360,10);const brL=pr(by("tstat"),"B"),rmL=by("room").st.T;ok(rmL>rmN+1.5,`leak: room ${rmL.toFixed(1)} vs ${rmN.toFixed(1)} normal (branch ${brL.toFixed(1)} vs ${brN.toFixed(1)})`);
 P.tsStart("diaphragm");run(60,10);{const v=by("v2");ok(v.st.x===0&&v.st.open===1,`diaphragm: NO valve at stroke ${v.st.x} open ${v.st.open}`)}
 document.getElementById("tsSys").value="ahu";P.loadEx("ahu");run(720,10);const rn=by("comp");const rN=rn.st.on/rn.st.hrs;P.tsStart("weak");run(360,10);const rw=by("comp");const rW=rw.st.on/rw.st.hrs;ok(rW>0.6&&rW>rN*3,`weak compressor run time ${(rW*100).toFixed(0)}% vs ${(rN*100).toFixed(0)}% normal`);
 /* drill: Check still works after Undo, and a stale drill is not graded */
 document.getElementById("drEquip").value="boiler";document.getElementById("drValve").value="mixing";document.getElementById("drGiven").value="load";
 P.drillLoad(true);P.drillCheck();const c1=[...document.querySelectorAll("#checkOut li.bad")].length;P.addPart("gauge",100,900);document.getElementById("undo").click();P.drillCheck();const c2=[...document.querySelectorAll("#checkOut li.bad")].map(l=>l.textContent);
 ok(c1===0&&c2.length===0,`drill after undo: ${c2.join(" | ")}`);P.loadEx("heat");P.drillCheck();ok(!document.querySelector("#checkOut li.bad"),"drill check graded a stale drill after Load example");
 /* positioner needs main air; an open needle valve bleeds */
 P.reset();{const g=P.addPart("gauge",0,0),v=P.addPart("v2",200,0,"",{pos:true});const prv=P.addPart("prv",400,0);P.portP.set(prv.id+":IN",80);
  const c=P.addPart("comp",600,0);c.st.P=80;P.L(c,"OUT",prv,"IN");P.L(prv,"OUT",v,"A");run(40,3);ok(v.st.x<0.05,`positioner with no main air strokes to ${v.st.x}`);}
 P.reset();{const c=P.addPart("comp",0,0);c.st.P=80;const prv=P.addPart("prv",300,0);const rs=P.addPart("restrictor",500,0);const g=P.addPart("gauge",600,0);const nd=P.addPart("needle",700,0,"",{open:1});
  P.L(c,"OUT",prv,"IN");P.L(prv,"OUT",rs,"A");P.L(rs,"B",g,"P");P.L(g,"P",nd,"A");run(60,3);ok(pr(g,"P")<3,`needle valve wide open: gauge still ${pr(g,"P").toFixed(1)} psi`)}
 /* number fields stay inside min and max */
 P.loadEx("heat");{const ts=by("tstat");P.setVal(ts,"sp","500");ok(ts.st.sp===85,`setpoint 500 stored as ${ts.st.sp}`);const before=ts.st.sp;P.setVal(ts,"sp","");ok(ts.st.sp===before,"empty setpoint changed the value")}
 /* corrupted saves are refused */
 ok(P.validSave({parts:[{id:"p1",type:"gauge",x:0,y:0,st:{}}],links:null,nid:2})===null,"save with links:null accepted");
 {const v=P.validSave({parts:[{id:"p1",type:"gauge",x:0,y:0,st:{}}],links:[{id:"l2",k:"air",a:{p:"p1",t:"P"},b:{p:"p9",t:"P"}}],nid:3});ok(v&&v.links.length===0,"link to a missing part kept")}
 ok(P.validSave({parts:[{id:"<x>",type:"gauge",x:0,y:0,st:{}}],links:[],nid:3})===null,"bad part id accepted");
 return fails});
const all=r.concat(errs.map(e=>"page error: "+e));
if(all.length){console.log("FAIL\n"+all.join("\n"));process.exitCode=1}else console.log("testpn: all checks passed");
await b.close()})();
