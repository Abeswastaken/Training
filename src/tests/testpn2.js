const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1400,height:1000}});const errs=[];
pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.addInitScript(()=>localStorage.setItem("pn-disc","1"));
await pg.goto('file://'+process.argv[2]);await pg.waitForTimeout(600);
const r=await pg.evaluate(()=>{const o={checks:{},drill:[],ts:[],air:null};const P=window.__pn;const $=id=>document.getElementById(id);
 for(const k of Object.keys(P.EX)){P.loadEx(k);for(let i=0;i<30;i++)P.tick(5);P.runCheck();o.checks[k]=[...document.querySelectorAll("#checkOut li")].filter(l=>!l.classList.contains("ok")).map(l=>l.className+": "+l.textContent.slice(0,140))}
 for(const eq of ["boiler","conv","chiller","hwcoil","cwcoil"])for(const v of ["mixing","diverting"])for(const g of ["load","bypass"]){$("drEquip").value=eq;$("drValve").value=v;$("drGiven").value=g;
  P.drillLoad(true);P.drillCheck();const bad=[...document.querySelectorAll("#checkOut li")].filter(l=>!l.classList.contains("ok")).map(l=>l.textContent.slice(0,120));if(bad.length)o.drill.push(eq+"/"+v+"/"+g+": "+bad.join(" | "));
  P.drillLoad(false);P.drillCheck();if(!document.querySelector("#checkOut li.bad"))o.drill.push(eq+"/"+v+"/"+g+": unsolved passed?")}
 for(const s of ["heat","cool","seq","reset","ahu","dn"]){$("tsSys").value=s;for(let i=0;i<4;i++){$("tsStart").click();o.ts.push(s+":"+($("tsCall").textContent.length>20))}}
 P.loadEx("heat");document.getElementById("airOff").click();for(let i=0;i<60;i++)P.tick(5);const v=P.parts.find(p=>p.type==="v2");o.air={open:v.st.open,P:v.st.P};document.getElementById("airOff").click();
 document.getElementById("diagBtn").click();P.render();o.diag=document.getElementById("board").classList.contains("diagram");document.getElementById("diagBtn").click();
 return o});
console.log(JSON.stringify(r,null,1));console.log('ERR',JSON.stringify(errs));await b.close()})();
