// Runs the heating models (src/heat_sim.js) without a browser, for testf.js, testoil.js and testahu.js.
const fs=require('fs'),path=require('path');
const HA={cl:(v,a,b)=>Math.max(a,Math.min(b,v))};
const HM=new Function('HA',fs.readFileSync(path.join(__dirname,'../heat_sim.js'),'utf8')+';return HM')(HA);
const DEF={furn:{set:70,out:30,cfm:1200,man:3.5,inlet:7,lim:165,boff:120},oil:{set:70,out:30,pump:140,air:50,drs:.04,cfm:1250,lim:200},ahu:{set:70,out:25,bset:180,gpm:4,cfm:1200,fdon:130}};
// go(model, minutes, {f:{fault:true}, v:settings, s:state, type, each:S=>…}) → {S,V,F,log,say}
const go=(m,mins,o={})=>{const V={...DEF[m],...o.v},F=o.f||{},S=o.on||HM[m].init(V,o.type);Object.assign(S,o.s||{});const log=[];
 for(let i=0;i<mins*120&&!S.dead;i++){HM[m].step(S,F,V,.5,(t,a)=>{if(t==='boom')S.dead=a;else log.push(a)});if(o.each)o.each(S)}
 return {S,V,F,log,say:HM[m].say(S,F,V)}};
const fails=[],chk=(c,m)=>{if(!c)fails.push(m)};
const done=n=>{console.log(fails.length?'FAIL\n'+fails.join('\n'):n+': all checks passed');process.exitCode=fails.length?1:0};
module.exports={HM,go,chk,done};
