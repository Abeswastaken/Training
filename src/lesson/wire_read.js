/* ============ Lesson: Reading a wiring diagram ============ */
(()=>{
const MINI=`pa panel 10 34 Panel
x xfmr 210 34 Transformer
ts tstat 410 24 Thermostat
hp hps 610 60 High pressure switch
cc cont 205 236 Contactor
rc cap1 420 270 Run capacitor
co comp 560 220 Compressor`,MW=`pa.L1 cc.L1 bk
pa.L2 cc.L2 rd
cc.L1 x.240 bk
cc.L2 x.COM rd
x.R ts.R rd
x.C ts.C bl
ts.Y hp.1 ye
hp.2 cc.A2 ye
cc.A1 x.C bl
cc.T1 co.C bk
cc.T2 rc.1 rd
rc.1 co.R rd
rc.2 co.S bl`;
const mini=(st={},o={})=>()=>WL.place(WX.mBoard(MINI,MW,{ts:{mode:"cool",sp:60},...st},{env:{hold:77},...o}),"pa 10 34,x 190 34,ts 360 24,hp 420 210,cc 20 260,rc 210 330,co 350 330");
const sel=k=>W=>W.seenP&&W.seenP.has(k);
window.LESSON={id:"wire-read",sec:"Wiring board",secHref:"/wiring/",title:"Reading a wiring diagram",lead:"Two drawings of the same machine, two circuits in it, and one way to follow either of them with your finger or a meter.",
steps:[
 WL.step({t:"Two drawings of one machine",body:`<p>x</p>`,make:mini(),stack:true,meter:false,
  todo:[["Press the contactor in the upper picture",W=>W.S.card&&W.S.card.p&&W.S.card.p.k==="cc"],["b",()=>false]]}),
 WL.step({t:"Two circuits",body:`<p>y</p>`,make:mini(),leads:["cc.A1","cc.A2"]}),
 WL.step({t:"3",body:`<p>y</p>`,make:mini(),view:"ladder"}),
 WL.step({t:"4",body:`<p>y</p>`,make:mini()})
],
see:{mount(el){el.textContent="see"}},tasks:[{t:"a",intro:"b",mount(){}},{t:"a",intro:"b",mount(){}}],job:"",sources:[["a","https://a"],["b","https://b"]]};
})();
