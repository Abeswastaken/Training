/* ============ Moist air: the ASHRAE equations at any pressure ============
 PA.P is the barometric pressure in psia, so PA.at(PA.alt(5000),()=>...) works everything out at 5,000 ft. T in degrees F, W in lb of water per lb of dry air, rh from 0 to 1.
 Checked against PsychroLib by tests/testpsy.js. No drawing here: the chart is psy_chart.js. */
const PA={P:14.696,
 pws(T){const R=T+459.67;if(T<32)return Math.exp(-1.0214165e4/R-4.8932428-5.3765794e-3*R+1.9202377e-7*R*R+3.5575832e-10*R**3-9.0344688e-14*R**4+4.1635019*Math.log(R));
  return Math.exp(-1.0440397e4/R-11.29465-2.7022355e-2*R+1.289036e-5*R*R-2.4780681e-9*R**3+6.5459673*Math.log(R))},
 Ws(T){const p=PA.pws(T);return .621945*p/(PA.P-p)},
 W(T,rh){const p=rh*PA.pws(T);return .621945*p/(PA.P-p)},
 rh(T,W){return W*PA.P/(.621945+W)/PA.pws(T)},
 h(T,W){return .24*T+W*(1061+.444*T)},
 v(T,W){return .370486*(T+459.67)*(1+1.607858*W)/PA.P},
 bis(f,a,b){for(let i=0;i<40;i++){const m=(a+b)/2;if(f(m))b=m;else a=m}return (a+b)/2},
 dew(W){return PA.bis(m=>PA.Ws(m)>W,-60,140)},
 /* moisture from dry bulb and wet bulb: water on the wick above freezing, ice below */
 Wwb(T,b){return b>=32?((1093-.556*b)*PA.Ws(b)-.24*(T-b))/(1093+.444*T-b):((1220-.04*b)*PA.Ws(b)-.24*(T-b))/(1220+.444*T-.48*b)},
 wb(T,W){return PA.bis(m=>PA.Wwb(T,m)>W,-60,T)},
 /* where a line of equal heat meets the saturation curve */
 Th(h){return PA.bis(m=>PA.h(m,PA.Ws(m))>h,-40,140)},
 at(p,f){const o=PA.P;PA.P=p;try{return f()}finally{PA.P=o}},
 alt:ft=>14.696*Math.pow(1-6.8754e-6*ft,5.2559),
 df:ft=>PA.alt(ft)/14.696};
/* everything about one condition of air: from moisture, relative humidity, wet bulb, dew point or grains */
PA.st=(T,W)=>{W=Math.max(1e-6,Math.min(W,PA.Ws(T)));return {T,W,gr:W*7000,rh:Math.min(1,PA.rh(T,W)),wb:PA.wb(T,W),dp:Math.min(T,PA.dew(W)),h:PA.h(T,W),v:PA.v(T,W)}};
PA.fr=(T,rh)=>PA.st(T,PA.W(T,rh));PA.fb=(T,b)=>PA.st(T,PA.Wwb(T,Math.min(b,T)));PA.fd=(T,d)=>PA.st(T,PA.Ws(Math.min(d,T)));PA.fg=(T,g)=>PA.st(T,g/7000);
/* two airstreams mixed, f = share of b */
PA.mix=(a,b,f)=>PA.st(a.T+(b.T-a.T)*f,a.W+(b.W-a.W)*f);
/* heat and water from a to b, in Btu/h and lb/h. df: density against standard air */
PA.load=(a,b,cfm,df=1)=>{const s=1.08*df*cfm*(b.T-a.T),t=4.5*df*cfm*(b.h-a.h);return {s,l:t-s,t,shr:Math.abs(t)>1?s/t:1,lb:4.5*df*cfm*(b.W-a.W)}};
