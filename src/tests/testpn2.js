/* Pneumatic Builder: UI checks (Check my build, drill, service calls, Air off, Diagram). Run from src/dist: node ../tests/testpn2.js [page]  (exits 1 on any failure) */
const {chromium}=require('playwright');
const page=process.argv[2]||process.cwd()+'/fullpneu.html';
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1400,height:1000}});const errs=[];
pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.addInitScript(()=>localStorage.setItem("pn-disc","1"));
await pg.goto('file://'+page);await pg.waitForTimeout(600);
const fails=await pg.evaluate(()=>{const fails=[];const ok=(c,m)=>{if(!c)fails.push(m)};const P=window.__pn;const $=id=>document.getElementById(id);
 const notOk=()=>[...document.querySelectorAll("#checkOut li")].filter(l=>!l.classList.contains("ok")).map(l=>l.className+": "+l.textContent.slice(0,400));
 for(const k of Object.keys(P.EX)){P.loadEx(k);for(let i=0;i<30;i++)P.tick(5);P.runCheck();const bad=notOk();ok(!bad.length,`Check on example ${k}: ${bad.join(" | ")}`)}
 for(const eq of ["boiler","conv","chiller","hwcoil","cwcoil"])for(const v of ["mixing","diverting"])for(const g of ["load","bypass"]){$("drEquip").value=eq;$("drValve").value=v;$("drGiven").value=g;
  P.drillLoad(true);P.drillCheck();const bad=[...document.querySelectorAll("#checkOut li")].filter(l=>!l.classList.contains("ok")).map(l=>l.textContent.slice(0,120));ok(!bad.length,`drill ${eq}/${v}/${g} answer: ${bad.join(" | ")}`);
  P.drillLoad(false);P.drillCheck();ok(!!document.querySelector("#checkOut li.bad"),`drill ${eq}/${v}/${g}: unsolved board passed`)}
 /* every fault on every system it is offered on starts a call */
 for(const f of P.FAULTS)for(const s of f.x){$("tsSys").value=s;try{P.tsStart(f.id);ok($("tsCall").textContent.length>20&&!$("tsBox").hidden&&P.ts&&P.ts.f.id===f.id,`service call ${s}/${f.id} did not start`)}catch(e){fails.push(`service call ${s}/${f.id}: ${e.message}`)}}
 /* Load example ends the call */
 P.loadEx("heat");ok(!P.ts&&$("tsBox").hidden,"Load example left the service call open");
 /* a bare-spring sequence is flagged; heat example with an 11-15 spring is flagged */
 P.loadEx("seq");P.parts.filter(p=>p.type==="v2").forEach(p=>p.st.pos=false);P.runCheck();ok(notOk().some(t=>/positive positioners/.test(t)),"seq without positioners not flagged");
 P.loadEx("heat");P.parts.find(p=>p.type==="v2").st.spring="11-15";P.runCheck();ok(notOk().some(t=>/brackets 8 psi/.test(t)),"11-15 spring on a single heating valve not flagged");
 /* thermostat that drives nothing */
 P.loadEx("heat");{const ts=P.parts.find(p=>p.type==="tstat"),v=P.parts.find(p=>p.type==="v2");const L=P.links;for(let i=L.length-1;i>=0;i--){const l=L[i];if(l.k==="air"&&(l.a.p===ts.id&&l.a.t==="B"||l.b.p===ts.id&&l.b.t==="B"))L.splice(i,1)}P.runCheck();ok(notOk().some(t=>/drives nothing/.test(t)),"thermostat with nothing on B not flagged")}
 P.loadEx("heat");$("airOff").click();for(let i=0;i<60;i++)P.tick(5);const v=P.parts.find(p=>p.type==="v2");ok(v.st.open>0.98,`Air off: NO valve open ${v.st.open}`);$("airOff").click();
 $("diagBtn").click();P.render();ok($("board").classList.contains("diagram"),"diagram view did not switch");$("diagBtn").click();
 return fails});
const all=fails.concat(errs.map(e=>"page error: "+e));
if(all.length){console.log("FAIL\n"+all.join("\n"));process.exitCode=1}else console.log("testpn2: all checks passed");
await b.close()})();
