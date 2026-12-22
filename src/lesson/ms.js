/* ============ Mini-split model: inverter compressor, EEV, thermistors, defrost, multi-zone, faults ============
 One outdoor unit (12,000 Btu/h per head nominal), 1 to 4 wall heads. The EEV sits in the outdoor unit, so in cooling the
 small line carries cold mix. The refrigerant side is solved each tick from the compressor speed with the property tables (RF).
 Room temperatures, frost, ice and the drain pan add up over sim time. Drawings: ms_art.js. */
const MS={};
/* faults in menu groups: [group, [[key, name], ...]] */
MS.FG=[["Refrigerant",[["low","Low charge (30% short)"],["leak","Leaking flare (losing charge)"],["over","Overcharged"],["air","Air in the system (no vacuum)"],["valve","Service valve not fully open"],["kink","Kinked small line"]]],
 ["Valves in the outdoor unit",[["eevC","EEV stuck nearly closed"],["eevO","EEV stuck open"],["rv","Reversing valve stuck in cooling"]]],
 ["Airflow",[["dirtyIn","Dirty filter and blower wheel"],["dirtyOut","Dirty outdoor coil"],["ofan","Outdoor fan motor failed"]]],
 ["Sensors and wiring",[["thermRoom","Room sensor reads 6°F low"],["thermCoil","Indoor coil sensor open"],["comm","Interconnect wiring fault"],["cross","Zones A and B cross-wired"]]],
 ["Power and water",[["ipm","Inverter power module failed"],["comp","Compressor winding grounded"],["drain","Clogged drain"]]]];
MS.FAULTS=[["none","No fault"],...MS.FG.flatMap(g=>g[1])];
MS.CODES={E1:"Room sensor open or shorted",E2:"Indoor coil sensor open or shorted",E3:"Outdoor coil sensor open or shorted",E4:"Discharge temperature too high",E5:"Indoor to outdoor communication",E6:"Drain float switch or pump",E7:"Outdoor fan not turning",E8:"Heating called for, but the indoor coil stays cold",P1:"High pressure or compressor overcurrent",P2:"Refrigerant shortage suspected",P3:"Compressor won't start (inverter or compressor)"};
MS.ZN=["A","B","C","D"];
MS.TEST=60;   // Hz the test run locks at
MS.init=(o={})=>{const n=o.heads||1;return {mode:o.mode||"cool",tout:o.tout??95,heads:n,sp:Array(4).fill(o.sp??74),tin:Array(4).fill(o.tin??80),on:Array(4).fill(true),pwr:true,fan:o.fan||"auto",hyper:!!o.hyper,ref:o.ref||"R-410A",
 rh:o.rh??85,ua:o.ua??250,fault:o.fault||"none",charge:o.fault==="low"?0.7:o.fault==="over"?1.25:1,frost:0,ice:0,defrost:0,clr:0,hold:0,cold:0,pan:0,t:0,Hz:0,I:0,code:null,lock:0,shHi:0,run:0,try:0,test:0}};
/* each head has its own remote: S.zp[i]===false = that head is switched off */
MS.zoneOn=(S,i)=>S.pwr!==false&&!(S.zp&&S.zp[i]===false);
/* water a pound of air can hold at T °F (over ice below freezing). Frost grows on the difference between the air and the coil */
MS.wsat=T=>{const c=(T-32)/1.8,e=c<0?6.1115*Math.exp((23.036-c/333.7)*c/(279.82+c)):6.1121*Math.exp((18.678-c/234.5)*c/(257.14+c));return .62198*e/(1013.25-e)};
/* frost added per hour (1 = coil packed solid). Nothing when the coil is above freezing or the air is dry enough */
MS.frostRate=(S,Te)=>Te+1>=32?0:Math.max(0,800*((S.rh??85)/100*MS.wsat(S.tout)-MS.wsat(Te+1)));
MS.DF={at:.7,end:55,max:900,wait:35};   // defrost: frost that starts it, coil sensor °F that ends it, time limit s, compressor pause while the valve shifts s
const msFanF=f=>({low:0.62,med:0.82,high:1,auto:1}[f]||1);
/* is the refrigerant side running as a heater right now? (not in defrost, and not with the reversing valve stuck) */
MS.isHeat=S=>S.mode==="heat"&&!S.defrost&&S.fault!=="rv";
/* solve the refrigerant side for the current compressor speed. S.eevM = EEV steps set by hand (otherwise the board moves it) */
MS.solve=S=>{const n=S.ref,heat=MS.isHeat(S),act=[];for(let i=0;i<S.heads;i++)if(S.on[i])act.push(i);
 const disp=0.0185*(1+(S.heads-1)*0.35),f=S.fault,c=S.charge;
 const fanA=(S.fan==="auto"?Math.min(1,0.6+S.Hz/150):msFanF(S.fan))*(f==="dirtyIn"?0.55:1);
 const UAh=430*Math.pow(fanA,0.6)*(f==="dirtyIn"?0.72:1)*(1-0.6*(S.ice||0));
 /* S.map[i] = the head that gets the refrigerant when zone i calls */const map=S.heads>1?S.map||(f==="cross"?[1,0,2,3]:null):null,crossed=!!map&&map.some((v,i)=>v!==i);
 // indoor coils that actually get refrigerant
 const fed=act.map(i=>map?map[i]:i);const UAin=UAh*Math.max(1,fed.length)*(S.defrost?0.4:1);
 const Tin=fed.length?fed.reduce((a,i)=>a+S.tin[i],0)/fed.length:S.tin[0];
 const UAout=1000*(1+(S.heads-1)*0.35)*(f==="dirtyOut"?0.45:f==="ofan"?0.1:1)*(1-0.55*S.frost)*Math.max(0.55,Math.min(1,0.5+S.Hz/120));
 const R={act,fed,crossed,Hz:S.Hz,UAin,UAout,Tin,fanA,heat};
 if(S.Hz<1||!act.length&&!S.defrost){const Teq=heat?S.tout:Tin;Object.assign(R,{off:true,Te:Teq,Tc:Teq,Q:0,W:0,watts:S.heads*8,sh:0,sc:0,steps:0,req:0,Ps:MS.static(S,(Tin+S.tout)/2),T2:(Tin+S.tout)/2});R.Pd=R.Ps;R.qH=Array(4).fill(0);return R}
 const evAir=heat?S.tout:Tin,cdAir=heat?Tin:S.tout,UAe=heat?UAout:UAin,UAc=(heat?UAin:UAout)*(f==="air"?0.8:1);
 const inj=S.hyper&&heat?1+0.45*Math.max(0,Math.min(1,(47-S.tout)/52)):1,liqF=c<0.95?Math.max(0.12,1-(0.95-c)*3.5):1,kinkF=f==="kink"?0.33:f==="valve"?0.2:1,eff=S.hyper?0.68:0.64;
 let Te=evAir-18,Tc=cdAir+18,cy,mdot=0,Q=0,W=0,sh=8,sc=8,steps=200,fe=1,req=200;
 for(let k=0;k<45;k++){
  cy=RF.cycle(n,{Te,Tc,sh,sc,eff});const ve=Math.max(0.45,1-0.05*(cy.Pd/cy.Ps-1));mdot=disp*S.Hz*ve/cy.v1*inj;
  const mref=disp*60*0.9/0.45,dP=Math.max(30,cy.Pd-cy.Ps);req=200*(mdot/mref)*Math.sqrt(250/dP)/liqF;
  const avail=f==="eevC"?45:f==="eevO"?Math.max(480,req*1.8):S.eevM!=null?S.eevM:Math.min(480,req*(1/kinkF));steps=Math.min(480,avail);const effSteps=avail*kinkF;
  fe=Math.min(1,effSteps/req);const over=effSteps/req;
  const shN=fe<1?8+(1-fe)*55:over>1.02&&S.eevM!=null?Math.max(0,8-(over-1)*22):over>1.25?Math.max(0,8-(over-1)*22):8;sh+=0.3*(shN-sh);
  const scN=Math.max(0,Math.min(25,8+(c-1)*55+(kinkF<1?7:0)+(fe<1&&c>=0.85?(1-fe)*14:0)));sc+=0.3*(scN-sc);
  Q=mdot*60*cy.NRE*(fe<1?0.35+0.65*fe:1);W=mdot*60*cy.HOC;
  const TeN=evAir-Q/(UAe*(fe<1?0.35+0.65*fe:1))-(1-fe)*24,TcN=cdAir+(Q+W)/UAc+(c>1?(c-1)*40:0)+(f==="air"?9:0);
  Te+=0.3*(Math.max(Math.max(RF.Tmin(n)+3,S.defrost?12:-60),Math.min(evAir-1,TeN))-Te);Tc+=0.3*(Math.min(RF.Tmax(n)-3,Math.max(cdAir+2,TcN))-Tc)}
 cy=RF.cycle(n,{Te,Tc,sh,sc,eff});
 Object.assign(R,{Te,Tc,cy,mdot,Q,W,sh,sc,steps:Math.round(steps),req,fe,Ps:cy.Ps,Pd:cy.Pd,T2:n==="R-32"?cy.T2-0.25*(cy.T2-Tc):cy.T2,
  watts:W/3.412/0.88+30*Math.max(1,act.length)*fanA+(S.defrost||f==="ofan"?0:45),liqT:cy.T5});
 // heat moved in each zone (Btu/h); the defrost cycle pulls a little heat from the rooms
 R.qH=Array(4).fill(0);if(!S.defrost){const qq=heat?Q+W:Q;fed.forEach(i=>{R.qH[i]=qq/fed.length})}
 return R};
/* pressure with the unit off and everything at temperature T (psia). Air adds its own pressure on top of the refrigerant's */
MS.static=(S,T)=>RF.at(S.ref,Math.max(RF.Tmin(S.ref)+3,Math.min(RF.Tmax(S.ref)-3,T)),"Pd")+(S.fault==="air"?34:0);
/* the outdoor coil sensor in defrost: melting ice holds it just above 32°F, then it climbs fast */
MS.dfCoil=S=>S.frost>0?33+3*(1-S.frost/MS.DF.at):Math.min(60,36+S.clr*.22);
/* what the board is telling the EEV to do (it can't see a stuck valve) */
MS.eevCmd=(S,R)=>R.off?0:S.fault==="eevC"?480:S.fault==="eevO"?Math.max(20,R.req*0.3):R.steps;
MS.sense=(S,R)=>{const f=S.fault,heat=MS.isHeat(S);// indoor coil sensor on each head: cold (or hot) only on the heads that actually get refrigerant
 const coilH=S.tin.map((t,i)=>f==="thermCoil"&&i===0?null:R.off||!((R.fed||[]).includes(i)||S.defrost&&i<S.heads)?t:heat?R.Tc-6:R.Te+3);
 return {room:S.tin.map(t=>t-(f==="thermRoom"?6:0)),coilH,coilIn:coilH[0],coilOut:S.defrost>MS.DF.wait?MS.dfCoil(S):R.off?S.tout:heat?R.Te+2:R.Tc-6,dis:R.off?S.tout:R.T2,amb:S.tout,
 port:heat?R.Pd:R.Ps,portSide:heat?"head (gas line is the discharge in heating)":"suction"}};
/* one tick of dt sim seconds */
MS.step=(S,dt)=>{const f=S.fault,heat=S.mode==="heat";S.t+=dt;
 if(f==="leak")S.charge=Math.max(0.45,S.charge-dt/3600*0.06);
 if(S.test>0)S.test=Math.max(0,S.test-dt);
 // zone calls with hysteresis, read through the room sensor; the test run ignores the setpoint
 const sens=S.tin.map(t=>t-(f==="thermRoom"?6:0));
 for(let i=0;i<4;i++){if(i>=S.heads||!MS.zoneOn(S,i)){S.on[i]=false;continue}if(S.test>0){S.on[i]=true;continue}const e=heat?S.sp[i]-sens[i]:sens[i]-S.sp[i];if(S.on[i]&&e<-2&&S.Hz<=11)S.on[i]=false;else if(!S.on[i]&&e>0.5)S.on[i]=true}
 const any=S.on.some((o,i)=>o&&i<S.heads);
 // codes that stop the system
 let code=null;if(f==="thermCoil")code="E2";if(f==="comm")code="E5";if(f==="drain"&&S.pan>=1)code="E6";
 if((f==="ipm"||f==="comp")&&any){S.try+=dt;if(S.try>20)code="P3"}
 if(S.lock>0){S.lock-=dt;code=S.code||"E4"}
 // defrost
 if(S.defrost>0){S.defrost+=dt;if(S.defrost>MS.DF.wait+20){if(S.frost>0)S.frost=Math.max(0,S.frost-dt/240);else S.clr+=dt}if(S.clr>0&&MS.dfCoil(S)>=MS.DF.end||S.defrost>=MS.DF.max){S.defrost=0;S.clr=0;S.cold=0;S.hold=MS.DF.wait;S.dfn=(S.dfn||0)+1}}else if(S.hold>0)S.hold=Math.max(0,S.hold-dt);
 let target=0;const mx=S.hyper?130:100,mn=10;
 if(!code&&f!=="ipm"&&f!=="comp"&&(any||S.defrost)){const err=Math.max(...S.on.map((o,i)=>o&&i<S.heads?(heat?S.sp[i]-sens[i]:sens[i]-S.sp[i]):-9));
  const raw=30+30*err+S.I;if(!S.test&&Math.abs(err)<1.5&&!((raw>=mx&&err>0)||(raw<=mn&&err<0)))S.I=Math.max(-25,Math.min(70,S.I+err*dt/60*(S.ki??0.4)));
  target=S.defrost?(S.defrost<MS.DF.wait?0:70):S.hold>0?0:S.test>0?MS.TEST:Math.max(mn,Math.min(mx,30+30*err+S.I));if(S.run<180&&!S.defrost)target=Math.min(target,40);S.run+=dt}else{S.run=0}
 const rate=dt*(target===0?4:1);S.Hz+=Math.max(-rate,Math.min(rate,target-S.Hz));if(target===0&&S.Hz<10)S.Hz=0;
 const R=MS.solve(S);
 if(heat&&!S.defrost&&S.Hz>0&&R.heat){const Tcoil=R.Te;S.frost=Math.min(1,S.frost+dt/3600*MS.frostRate(S,Tcoil));if(Tcoil+2<=26)S.cold+=dt;if(S.frost>MS.DF.at||S.cold>14400){S.defrost=1;S.clr=0}}
 // ice on the indoor coil: grows below freezing in cooling, melts when the coil is warmer
 if(!R.heat&&!S.defrost&&S.Hz>0&&R.Te<31)S.ice=Math.min(1,S.ice+dt/3600*1.6*Math.min(1,(31-R.Te)/10));else S.ice=Math.max(0,S.ice-dt/1500);
 const trip=(c,sec)=>{S.lock=sec;S.code=c};
 if(!code&&S.Hz>0){if(f==="ofan"){if(S.run>18)trip("E7",180)}else if(R.T2>235)trip("E4",180);else if(R.Pd-14.7>590)trip("P1",180);
  else if(f==="rv"&&heat&&S.run>420)trip("E8",600)}
 if(!code&&R.sh>28&&S.Hz>20){S.shHi+=dt;if(S.shHi>900){trip("P2",600);S.shHi=0}}else S.shHi=Math.max(0,S.shHi-dt);
 // condensate: cooling pulls moisture (about 1 pint per hour per 12,000 Btu/h of coil load)
 if(!R.heat&&!S.defrost&&R.Q>0&&R.Te<55){const pints=R.Q/12000*dt/3600*1.2;if(f==="drain")S.pan=Math.min(1.2,S.pan+pints/0.7)}
 S.code=code||(S.lock>0?S.code:null);
 // rooms: envelope load plus what the head moves
 for(let i=0;i<S.heads;i++){const load=(S.ua??250)*(S.tout-S.tin[i])+(heat?600:1200);const q=(R.heat?R.qH[i]:-R.qH[i])*(MS.zoneOn(S,i)?1:.2);S.tin[i]+=(load+q)*dt/3600/1300}
 S.R=R;return R};
