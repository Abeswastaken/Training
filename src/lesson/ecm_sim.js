/* ============ ECM blower page: the model ============
 Three motors in the same cabinet. Airflow and watts come from Lennox blower tables for the 036 size of one air handler family:
 CBA25UH-036 (PSC), CBA25UHE-036 (constant torque ECM), CBA25UHV-036 (variable speed ECM), 1 in. filter in place, coil dry where the table says.
 The ducts and the return filter grille outside the cabinet are a simple square-law restriction. Nothing here touches the page, so tests can call it. */
const ES={};
ES.ESP=[.1,.2,.3,.4,.5,.6,.7,.8];
ES.M={
 psc:{n:"PSC",set:{
  low:{n:"Low",q:[1020,970,955,910,805],w:[295,287,280,270,254]},
  med:{n:"Medium",q:[1275,1240,1190,1150,1085],w:[402,388,375,363,346]},
  high:{n:"High",q:[1560,1520,1445,1395,1325],w:[532,518,502,480,460]}},call:{fan:"low",heat:"med",cool:"high"}},
 x13:{n:"X13",set:{
  t1:{n:"Tap 1",q:[865,812,747,674,620,565,484,422],w:[94,104,113,119,125,131,138,144]},
  t2:{n:"Tap 2",q:[1103,1060,1013,970,915,841,790,754],w:[162,172,184,193,205,214,221,229]},
  t3:{n:"Tap 3",q:[1303,1268,1234,1199,1153,1117,1047,1004],w:[250,261,271,283,295,306,323,326]},
  t4:{n:"Tap 4",q:[1415,1381,1352,1316,1285,1238,1202,1134],w:[312,325,336,348,360,377,386,396]},
  t5:{n:"Tap 5",q:[1523,1492,1462,1434,1403,1363,1315,1281],w:[386,399,411,423,434,452,456,467]}},call:{fan:"t1",heat:"t4",cool:"t3"}},
 vs:{n:"Variable speed",hold:.8,set:{
  c590:{n:"590 CFM",q:590,w:[41,69,80,100,115,141,159,176]},
  c830:{n:"830 CFM",q:830,w:[79,102,128,170,189,210,225,254]},
  c1050:{n:"1,050 CFM",q:1050,w:[138,165,191,219,243,300,328,347]},
  c1260:{n:"1,260 CFM",q:1260,w:[225,249,287,315,351,377,407,429]},
  c1450:{n:"1,450 CFM",q:1450,w:[342,384,425,456,510,531,533,525]}},call:{fan:"c590",heat:"c1050",cool:"c1260"}}};
/* straight lines between the table's points; past either end the last slope carries on */
ES.at=(a,e)=>{const n=a.length,i=Math.max(0,Math.min(n-2,Math.floor((e-.1)/.1+1e-9)));const s=i===n-2&&e>.1*n?(a[n-1]-a[Math.max(0,n-4)])/Math.min(3,n-1):a[i+1]-a[i];const b=e>.1*n?a[n-1]+s*(e-.1*n)/.1:a[i]+s*(e-.1*(i+1))/.1;return Math.max(0,b)};
/* how far the maker's table goes for this motor */
ES.end=m=>m==="psc"?.5:.8;
ES.cfm=(m,k,e)=>{const s=ES.M[m].set[k];if(m==="vs")return e<=.8?s.q:Math.max(0,s.q*(1-1.1*(e-.8)));return ES.at(s.q,e)};
ES.watts=(m,k,e)=>{const s=ES.M[m].set[k];return m==="vs"&&e>.8?s.w[7]:ES.at(s.w,e)};
/* restriction in in. w.c. at 1,200 CFM. duct and filter run 0 to 100 */
ES.duct=p=>.22+.9*Math.pow(p/100,1.5);
ES.filt=p=>.1+.9*Math.pow(p/100,1.6);
/* where the motor's curve crosses the ducts' curve */
ES.solve=(m,k,duct,filt)=>{const kd=ES.duct(duct),kf=ES.filt(filt),need=e=>1200*Math.sqrt(e/(kd+kf));let a=0,b=4;for(let i=0;i<50;i++){const c=(a+b)/2;ES.cfm(m,k,c)>need(c)?a=c:b=c}
 const e=(a+b)/2,q=ES.cfm(m,k,e),u=Math.pow(q/1200,2);return {e,q,w:ES.watts(m,k,e),ret:-(kf+.35*kd)*u,sup:.65*kd*u,est:e>ES.end(m)+.005,past:m==="vs"&&e>.8}};
ES.off={e:0,q:0,w:0,ret:0,sup:0,est:false,past:false,off:true};

/* ---------- what a meter reads at the plugs ----------
 S: {m:"x13"|"vs"|"v30", v:120|240, call:"off"|"fan"|"heat"|"cool", dc:bool (X13 with DC taps), fault} */
ES.PIN16={1:["C1","Common"],2:["W/W1","Heat call from the thermostat"],3:["C2","Common"],4:["DELAY","Setup input from the airflow board"],5:["COOL","Setup input from the airflow board"],6:["Y1","First-stage cooling call"],7:["ADJUST","Setup input from the airflow board"],8:["OUT-","Output from the motor"],9:["O","Reversing valve call"],10:["BK/PWM","Airflow command or dehumidify input"],11:["HEAT","Setup input from the airflow board"],12:["R","24 VAC supply to the module"],13:["EM/W2","Second-stage or emergency heat call"],14:["Y/Y2","Cooling call"],15:["G","Fan call"],16:["OUT+","Output from the motor"]};
ES.LV=24.6;
/* X13: the terminal each call lands on. The "tap" fault lands heat on the fan-only tap */
ES.tapFor=S=>S.call==="off"?0:S.fault==="tap"&&S.call==="heat"?1:{fan:1,heat:4,cool:3}[S.call];
ES.lineV=S=>S.fault==="line"?0:S.v===120?119:238;
/* hot terminals of the low-voltage plug on this call */
ES.hot=S=>{if(S.fault==="call")return S.m==="vs"?[12]:[];if(S.m==="x13"){const t=ES.tapFor(S);return t?[t]:[]}if(S.m==="vs")return [12,...({off:[],fan:[15],heat:[2],cool:[15,6,14]}[S.call])];return []};
/* reading between two terminals. Returns {t: text, v: number, k: "line"|"lv"|"none"|"skip", n: note} */
ES.read=(S,a,b)=>{if(!a||!b||a===b)return null;const is=(x,y)=>(a===x&&b===y)||(a===y&&b===x),has=x=>a===x||b===x,other=x=>a===x?b:a;const L=ES.lineV(S),V=(v,k,n)=>({v,k,n,t:v?(v>=100?Math.round(v):v.toFixed(1))+" VAC":"0 V"});
 if(S.m==="x13"){const hi=["L","N","G"],pwr=hi.includes(a),pwr2=hi.includes(b);
  if(pwr&&pwr2){if(is("L","N"))return V(L,"line",L?"Line voltage. It is here whenever the unit has power, call or no call.":"No line voltage at the motor. The fault is upstream.");
   if(is("L","G"))return V(L?(S.v===240?119:119):0,"line",S.v===240?"On 240 V each leg reads about half to ground.":"Hot to ground.");return V(S.v===240&&L?119:0,"line",S.v===240?"On 240 V, N is the second hot leg, so it reads about half to ground.":"Neutral to ground: about zero is right.")}
  if(pwr||pwr2)return {t:"---",v:0,k:"skip",n:"Don't mix the two sides. Line voltage is read L to N. The low-voltage side is read from C."};
  if(has("C")){const t=other("C"),on=ES.hot(S).includes(+t);if(S.dc){return on?{t:"18 VDC",v:18,k:"lv",dc:true,n:`Tap ${t} is energized. This version uses DC taps, so the meter must be on VDC.`}:{t:"0 V",v:0,k:"lv",dc:true,n:`Nothing on tap ${t} during this call.`}}
   return V(on?ES.LV:0,"lv",on?`Tap ${t} is energized: the motor has its call.`:S.call==="off"?"No call at the thermostat, so no tap is energized.":`Nothing on tap ${t} during this call. Check C to every tap before you decide.`)}
  return {t:"---",v:0,k:"skip",n:"Tap to tap tells you nothing. Put one lead on C."}}
 const low=x=>String(x)[0]==="c",lowA=low(a),lowB=low(b),num=x=>+String(x).slice(1);
 if(lowA!==lowB)return {t:"---",v:0,k:"skip",n:"Those are two different plugs. Keep both leads in the same one."};
 if(!lowA){const p=num(a),q=num(b),s=[p,q].sort().join("");
  if(s==="45")return V(L,"line",L?"Line voltage, pins 4 and 5. It is here whenever the unit has power, call or no call.":"No line voltage at the motor. The fault is upstream.");
  if(s==="12")return {t:"0 V",v:0,k:"jump",n:S.v===120?"Pins 1 and 2 are tied together by the jumper. A 120 V system needs it.":"No jumper between 1 and 2, and on 240 V there must not be one."};
  if(s==="35")return V(L?119:0,"line","Hot to ground.");if(s==="34")return V(S.v===240&&L?119:0,"line",S.v===240?"On 240 V each leg reads about half to ground.":"On 120 V pin 4 is the neutral in this example, so about zero is right.");
  return {t:"---",v:0,k:"skip",n:"That pair isn't a test. Line voltage is on 4 and 5; 1 and 2 only hold the 120 V jumper."}}
 const p=num(a),q=num(b);
 if(S.m==="v30"){return {t:"---",v:0,k:"skip",n:"The 4-pin plug carries digital data, so a meter can't tell you what the board is asking for. Use the board's fault codes and the maker's tester."}}
 const com=x=>x===1||x===3;if(com(p)&&com(q))return {t:"0 V",v:0,k:"lv",n:"Pins 1 and 3 are both common."};
 if(!com(p)&&!com(q))return {t:"---",v:0,k:"skip",n:"Put one lead on a common: pin 1 or pin 3."};
 const x=com(p)?q:p,on=ES.hot(S).includes(x),nm=ES.PIN16[x];
 if([4,5,7,11,8,16,10,9,13].includes(x))return {t:"---",v:0,k:"skip",n:`Pin ${x} is ${nm[0]}: ${nm[1].toLowerCase()}. It changes with the unit, so there is no one right reading here.`};
 return V(on?ES.LV:0,"lv",x===12?(on?"R to C: the module has its 24 V supply.":"No 24 V supply at the module."):on?`Pin ${x} (${nm[0]}) is energized: ${nm[1].toLowerCase()}.`:S.call==="off"?"No call at the thermostat, so this pin is dead.":`Nothing on pin ${x} (${nm[0]}) during this call.`)};

/* ---------- service calls: one fault each, readings worked out from it ---------- */
ES.FAULTS={line:"No line voltage at the motor (upstream)",call:"No 24 V call reaching the motor",module:"Failed control module",winding:"Failed motor: winding to ground",seized:"Seized bearing",static:"High static (restriction)",tap:"Wrong speed tap",wet:"Water got into the module"};
/* the readings that prove each fault. A module is only condemned once everything else has been ruled out */
ES.PROOF={line:["line"],call:["lvOn"],module:["spin","line","lvOn","wind"],winding:["wind"],seized:["spin"],static:["spHi"],tap:["lvHeat"],wet:["look"]};
/* what one check proves, taken on this thermostat call */
ES.proves=(act,c)=>act==="lv"?[...(c.call!=="off"?["lvOn"]:[]),...(c.call==="heat"?["lvHeat"]:[])]:act==="sp"?(ES.op(c).e>ES.HIGH||c.fault!=="static"&&ES.runs(c)?["spHi"]:[]):[act];
ES.HIGH=.8;
/* one line for the low-voltage check at the motor */
ES.lvText=c=>{const h=ES.hot(c),v=t=>h.includes(t)?ES.LV.toFixed(1)+" VAC":"0 V";if(c.m==="x13"){const on=h[0];return on?`C to tap ${on}: ${v(on)}. The other taps: 0 V.`:"C to every tap (1 to 5): 0 V."}
 return `R to C: ${v(12)}. To C, G reads ${v(15)}, Y/Y2 ${v(14)}, W/W1 ${v(2)}.`};
/* the meter's dial: an AC signal shows nothing useful on VDC, and the other way round */
ES.dial=(r,mode)=>{if(!r||!r.v)return r;if(r.dc&&mode!=="vdc")return {t:"0 V",v:0,k:"miss",n:"Looks dead, but this motor's taps run on DC and the dial is on VAC. A good call is easy to miss this way."};if(!r.dc&&mode==="vdc")return {t:"0 V",v:0,k:"miss",n:"The dial is on VDC. This signal is AC."};return r};
ES.runs=c=>c.call!=="off"&&!["line","call","module","winding","seized","wet"].includes(c.fault);
ES.op=c=>{if(!ES.runs(c))return ES.off;const m=c.m,k=c.fault==="tap"&&c.call==="heat"?"t1":ES.M[m].call[c.call];return ES.solve(m,k,c.duct??15,c.fault==="static"?95:c.filt??5)};
/* ohms on the motor leads. f: winding (leak to the shell) | open | unequal | anything else reads good */
ES.wind=(f,a,b)=>{const g=b==="G";if(f==="winding"&&g&&a==="2")return "1.8 kΩ";if(f==="open"&&!g&&(a+b).includes("3"))return "OL";if(f==="unequal"&&!g)return a+b==="12"?"6.2 Ω":"4.2 Ω";return g?"OL":a+b==="23"?"6.3 Ω":"6.2 Ω"};
