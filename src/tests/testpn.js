const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1400,height:1000}});const errs=[];
pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.goto('file://'+process.cwd()+'/fullpneu.html');await pg.waitForTimeout(800);
const r=await pg.evaluate(()=>{const o={};const P=window.__pn;
 const pr=(t,port)=>{const p=P.parts.find(x=>x.type===t);return p?+(P.portP.get(p.id+":"+port)||0).toFixed(2):null};
 for(const k of Object.keys(P.EX)){try{P.loadEx(k);for(let i=0;i<60;i++)P.tick(5);o[k]={main:pr("prv","OUT")??pr("prv2","OUT"),tank:pr("comp","T"),br:pr("tstat","B"),rooms:P.parts.filter(p=>p.type==="room").map(p=>+p.st.T.toFixed(1))}}catch(e){o[k]="ERR "+e.message+" "+e.stack.split("\n")[1]}}
 o.figs=P.FIGS.map((f,i)=>{try{P.figLoad(i,true);const v=P.parts.find(p=>p.type==="v3");const fa=P.failAnalysis(v);const want=P.failsafeOf(f);const got=fa?(fa.toLoad?"L":"B"):"none";return (want==="Bypass"?"B":"L")===got?"ok":`${f.eq}/${f.valve}/${f.act} want ${want} got ${got}`}catch(e){return "ERR "+e.message}});
 return o});
console.log(JSON.stringify(r));console.log('ERR',JSON.stringify(errs));await pg.screenshot({path:'/tmp/claude-0/-home-user/e1f8acd3-f551-5ca0-b415-3923235e654c/scratchpad/pn1.png'});await b.close()})();
