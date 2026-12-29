/* The 14 meter exercises of the 3-phase page, solved the way a person does it who sees nothing but the meter. testtb.js lets them
   loose on the model, testwp.js on the page with real presses.
   m: v(a,b) o(a,b) a(from,to) the readings, power(on), roll() the button that moves the motor leads over by one, ask the text of the exercise */
const P3=k=>[[k+1,k+2],[k+2,k+3],[k+3,k+1]],N3=[1,2,3];
const all=async(l,f)=>{const r=[];for(const q of l)r.push(await f(q));return r},pairs=(m,k,fn="v")=>all(P3(k),([a,b])=>m[fn](a,b)),legs=(m,a,b)=>all(N3,n=>m.a(a+n,b+n));
module.exports=[
 /* which service */
 async m=>{const p=(await pairs(m,"pa.L"))[0],g=await all(N3,n=>m.v("pa.L"+n,"pa.N"));return p<215?"208":p>400?"480":"h"+(g.indexOf(Math.max(...g))+1)},
 /* is it off: the live point first and last */
 async m=>{const live=()=>m.v("di.L1","di.L2");if(await live()<50)return "meter";await pairs(m,"cc.L");const g=await all(N3,n=>m.v("cc.L"+n,"pa.G")),c=await m.v("cc.13","pa.G");await live();return Math.max(...g)>50?"leg":c>50?"ctl":"dead"},
 /* volts unbalance, from what the display shows */
 async m=>{const v=(await pairs(m,"di.L")).map(x=>+x.toFixed(x<100?2:1)),q=(v[0]+v[1]+v[2])/3;return Math.round(1000*Math.max(...v.map(x=>Math.abs(x-q)))/q)/10},
 /* which fuse: crosswise */
 async m=>{for(const n of N3)for(const k of N3)if(k!==n&&await m.v("di.P"+k,"di.T"+n)<50)return String(n);return "0"},
 /* along the 120 V */
 async m=>{const X="tr.X2";if(await m.v("tr.X1",X)<60){await m.v("fu.1","fu.2");await m.v("fu.3","fu.4");return "fu"}
  for(const [k,p] of [["fc","fc.2"],["sm","sm.2"],["fz","fz.2"],["ho","ho.4"],["ba","ba.2"]])if(await m.v(p,X)<5)return k;
  if(await m.v("cc.A2",X)>60){await m.v("ol.95","ol.96");return "ol"}return await m.v("cc.A1","cc.A2")>60?"cc":"?"},
 /* the burnt contact */
 async m=>{const v=await all(N3,n=>m.v("cc.L"+n,"cc.T"+n)),x=Math.max(...v);return x>.8?String(v.indexOf(x)+1):"0"},
 /* the lost leg */
 async m=>{const i=(await legs(m,"cc.T","ol.L")).findIndex(x=>x<.5);return i<0?"0":String(i+1)},
 /* the windings */
 async m=>{const v=await pairs(m,"mo.T","o"),g=await all(N3,n=>m.o("mo.T"+n,"mo.SH"));return Math.min(...g)<1e6?"gnd":v.includes(Infinity)?"open":Math.min(...v)<Math.max(...v)*.95?"short":"ok"},
 /* the lost tags. m.at(mark): the terminal that carries it */
 async m=>{const r={};for(const l of "ABCD"){const t=await m.at(l);for(const n of N3)if(await m.o("mo.T"+n,t)<1e3){r[l]="T"+(n+3);break}if(!r[l])r[l]="T9"}return r},
 /* the dial */
 async m=>{const wd=/six leads/.test(m.ask),v=await m.v(wd?"c1.L1":"di.L1",wd?"c1.L2":"di.L2"),q=/, ([\d.]+)\/([\d.]+) A/.exec(m.ask),a=wd?+/460 V, ([\d.]+) A/.exec(m.ask)[1]*.577:v<300?+q[1]:+q[2];return +(a*(/factor 1\.0/.test(m.ask)?.9:1)).toFixed(1)},
 /* why it trips */
 async m=>{const a=await legs(m,"cc.T","ol.L"),x=Math.max(...a),y=Math.min(...a);if(y<.5)return "leg";if(x/y>1.12){await pairs(m,"di.L");return "volt"}return y>12.3?"load":"dial"},
 /* motor or power */
 async m=>{const hi=async()=>{const a=await legs(m,"cc.T","ol.L");return a.indexOf(Math.max(...a))},a=await hi();await m.roll();return await hi()===a?"power":"motor"},
 /* the open element: the leg that still has all of its amps lies opposite to it */
 async m=>{const a=await legs(m,"cc.T","he.L"),x=Math.max(...a);return Math.min(...a)>.9*x?"0":({2:"1",0:"2",1:"3"})[a.indexOf(x)]},
 /* kilowatts */
 async m=>+(1.73*await m.v("he.L1","he.L2")*await m.a("cc.T1","he.L1")/1000).toFixed(1)];
