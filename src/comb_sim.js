/* ============ Combustion and gas: the two machines, no drawing and no page in here ============
 CBM.gas  : a house's gas piping: service regulator, meter, main, four branches, four appliances.
 CBM.burn : a basement with a draft-hood furnace and a tank water heater on one chimney, the house around them and its exhaust fans.
 init(V) gives a state S; step(S,F,V,dt,ev) moves it dt seconds and reports events through ev(text, "b" bad | "w" warning | "" plain); look(...) is in comb_art.js.
 Used by the Combustion trainer (comb.js) and by the combustion lessons, and tested by tests/testcomb.js.
 Where the numbers come from (links in comb.js SRC):
 - pipe drop: IFGC 402.4 low-pressure equation; orifice flow: BC Plumbing textbook table (factor 0.90)
 - flue gas: CO2 = CO2max x (20.9 - O2)/20.9, excess air = O2/(20.9 - O2), CO air-free = CO x 20.9/(20.9 - O2); flue loss after Testo's formula
 - stack effect (Pa) = 3465 x height (m) x (1/T outdoor - 1/T gas), kelvin; three tenths of it shows at the test hole (this model's allowance for the draft hood and friction)
 - house leakage: flow = C x P^0.65, C from the blower door number (CFM50)
 - CO alarm times: UL 2034 */
const CBM={};
CBM.cl=(v,a,b)=>Math.max(a,Math.min(b,v));
CBM.FUEL={ng:{n:"Natural gas",sg:.6,cr:.6094,air:9.53,co2:11.7,a2:.66,b:.009,hhv:.903,mp:3.5},lp:{n:"Propane",sg:1.52,cr:1.2462,air:23.8,co2:13.7,a2:.63,b:.008,hhv:.92,mp:10,hv:2516}};
/* CFH through a drilled orifice: d in inches, h in in. w.c. */
CBM.orQ=(d,h,sg)=>1658.5*.9*Math.PI*d*d/4*Math.sqrt(Math.max(0,h)/sg);
CBM.ID={.5:.622,.75:.824,1:1.049,1.25:1.38,1.5:1.61,2:2.067};
/* IFGC 402.4: pressure lost in L feet of Schedule 40 pipe, in. w.c. */
CBM.drop=(q,id,L,cr)=>q<=0?0:cr*L*Math.pow(q/(2313*Math.pow(id,2.623)),1/.541);
/* "the furnace, the dryer and the range" */
CBM.list=(a,the="the ")=>a.map((x,i)=>(i?i===a.length-1?" and ":", ":"")+the+x.toLowerCase()).join("");
CBM.nps=d=>({.5:"\u00bd",.75:"\u00be",1:"1",1.25:"1\u00bc",1.5:"1\u00bd",2:"2"}[d]||d)+" in.";

/* ---------------- gas piping ---------------- */
/* key, name, Btu/h, branch size, branch length, manifold NG, manifold LP, least inlet NG, least inlet LP */
CBM.APP=[["furn","Furnace",80000,.75,10,3.5,10,4.5,11],["wh","Water heater",40000,.5,10,4,10,4.5,11],["dryer","Dryer",22000,.5,15,3.5,10,4.5,11],["range","Range",65000,.5,20,4,10,5,11]];
CBM.gas={
 KEYS:["furn","wh","dryer","range"],
 /* where the manometer hose goes */
 TAPS:[["sup","meter outlet"],["fin","furnace inlet"],["man","furnace manifold"],["wh","water heater inlet"],["range","range inlet"]],
 V0:{msize:1,mlen:40,hv:1030,sreg:7,mset:3.5},
 /* what the regulators are set to for each fuel: house pressure, furnace manifold */
 SET:{ng:{sreg:7,mset:3.5},lp:{sreg:11,mset:10}},
 init(){return {t:0,fuel:"ng",tl:false,on:{furn:true,wh:true,dryer:false,range:false},tap:"fin",creep:0,ang:0,ang2:0,a1:0,sw:null,swLast:null,soap:0,said:{},idle:0}},
 main:(F,V)=>F.small?.75:V.msize,
 apps(S){const a=CBM.APP.map(x=>x.slice());if(S.tl){a[1][1]="Tankless heater";a[1][2]=199000;a[1][3]=.75;a[1][7]=5;a[1][8]=8}return a},
 /* steady flows and pressures with this set of appliances firing. The orifices are drilled for gas with HO Btu in a cubic foot; V.ori: the furnace's drilled out by this factor (area) */
 HO:1030,
 solve(S,F,V,on){const ng=S.fuel==="ng",fu=CBM.FUEL[S.fuel],hv=ng?V.hv:fu.hv,ho=ng?this.HO:fu.hv,ori=V.ori||1,apps=this.apps(S),pin={},q={},pm={},any=apps.some(a=>on[a[0]]);
  const reg=ng?V.sreg:V.sreg+.6;apps.forEach(a=>{pin[a[0]]=reg;q[a[0]]=0});let sup=reg,qt=0,dMain=0;
  for(let it=0;it<14;it++){
   apps.forEach(a=>{const k=a[0];pm[k]=0;if(!on[k]){q[k]=0;return}const nom=ng?a[5]:a[6],set=k==="furn"?(F.manHigh?(ng?4.7:13):V.mset):nom;let pi=pin[k];if(k==="furn"&&F.screen)pi-=4.4*Math.pow((q[k]||1)/(80000/ho),2);
    const m=Math.max(0,Math.min(set,pi-.7));pm[k]=m;const nq=a[2]/ho*(k==="furn"?ori:1)*Math.sqrt(m/nom)*(m<1.2?0:1);q[k]=it?(q[k]+nq)/2:nq});
   qt=Object.values(q).reduce((s,x)=>s+x,0)+(F.leak?6:0);
   const lock=.4*Math.exp(-qt/15);
   if(ng)sup=V.sreg+lock+(F.lockup?11*S.creep:0)-.25*qt/250-(F.svcDroop?3.6*Math.pow(qt/250,1.3):0)-.5*Math.pow(qt/250,2);
   else sup=reg+lock-.25*qt/100-(F.lpLow?9*Math.pow(qt/90,1.2):0);
   sup=Math.max(0,sup);dMain=CBM.drop(qt,CBM.ID[this.main(F,V)],V.mlen,fu.cr);
   apps.forEach(a=>{const k=a[0];let id=CBM.ID[a[3]];if(k==="range"&&F.csst)id*=.5;let d=CBM.drop(q[k],id,a[4],fu.cr);if(k==="furn"&&F.cock)d+=4.1*Math.pow(q[k]/(80000/ho),2);pin[k]=Math.max(0,sup-dMain-d)})}
  const inp={};apps.forEach(a=>inp[a[0]]=q[a[0]]*hv);return {apps,pin,q,pm,qt,sup,dMain,hv,inp,any}},
 /* the same with only some of them on: {furn:1} */
 only(S,F,V,on){return this.solve(S,F,V,{furn:false,wh:false,dryer:false,range:false,...on})},
 least:(S,a)=>S.fuel==="ng"?a[7]:a[8],
 read(S,k=S.tap){const r=S.r;return k==="sup"?r.sup:k==="fin"?r.pin.furn:k==="man"?r.pm.furn:r.pin[k]},
 step(S,F,V,dt,ev=()=>{}){let r=dt;while(r>1e-9){const h=Math.min(.5,r);this.sub(S,F,V,h,ev);r-=h}},
 sub(S,F,V,dt,ev){S.t+=dt;const ng=S.fuel==="ng",any=Object.values(S.on).some(Boolean),said=S.said;
  /* a regulator that won't close lets street pressure in slowly once nothing burns */
  S.creep=!any&&ng&&F.lockup?Math.min(1,S.creep+dt/240):Math.max(0,S.creep-dt/6);S.idle=any?0:S.idle+dt;
  const r=S.r=this.solve(S,F,V,S.on);S.qt=r.qt;
  if(ng){S.ang=(S.ang+dt*360*r.qt/7200)%360;S.ang2=(S.ang2+dt*360*r.qt/1800)%360;S.a1=(S.a1+dt*r.qt/3600/1000)%1}
  S.soap=Math.max(0,S.soap-dt);S.flow=(S.flow||0)+dt*(r.qt>.5?1:0);
  /* the stopwatch stops itself after one full turn of the 2 cubic foot dial */
  if(S.sw){S.sw.t+=dt;S.sw.v+=dt*r.qt/3600;if(!ng)S.sw=null;else if(S.sw.v>=2){const over=(S.sw.v-2)/(r.qt/3600);S.swLast=S.sw.t-over;S.sw=null;ev(`Stopwatch: one turn of the 2 ft\u00b3 dial took ${S.swLast.toFixed(1)} s. CFH = 3600 \u00d7 2 \u00f7 ${S.swLast.toFixed(1)} = ${Math.round(7200/S.swLast)}. Times ${V.hv} Btu/ft\u00b3 = ${(Math.round(7200/S.swLast*V.hv/1000)*1000).toLocaleString("en-US")} Btu/h.`,"b",1)}
   else if(S.sw.t>=600){ev(`Ten minutes and the 2 ft\u00b3 dial hasn't made a full turn. ${r.qt>.5?"Something small is using gas.":"Nothing is flowing."}`,r.qt>.5?"w":"",1);S.sw=null}}
  if(S.creep>.5&&!said.lock){said.lock=1;ev(`Nothing is burning and the pressure has crept up to ${r.sup.toFixed(1)} in. w.c. The service regulator isn't closing.`,"b")}if(S.creep<.2)said.lock=0;
  if(!any&&F.leak&&ng&&S.idle>120&&!said.leak){said.leak=1;ev("Everything is off and the \u00bd ft\u00b3 dial is still creeping. Gas is going somewhere.","w")}if(any)said.leak=0;
  const lows=[];r.apps.forEach(a=>{const k=a[0],key="low"+k;if(!S.on[k]){said[key]=0;return}const least=this.least(S,a),low=r.pin[k]<least-.05;
   if(low&&!said[key]){said[key]=1;lows.push(`${a[1].toLowerCase()} ${r.pin[k].toFixed(1)} (needs ${least}${r.inp[k]<1?", can't stay lit":r.inp[k]<a[2]*.97?`, burns ${Math.round(100*r.inp[k]/a[2])}% of its rating`:""})`)}if(!low)said[key]=0});
  if(lows.length)ev(`Low gas pressure at the inlet while firing, in. w.c.: ${lows.join(", ")}.`,"w");
  const f=r.inp.furn;if(S.on.furn&&f>86000&&!said.over){said.over=1;ev(`The furnace burns ${Math.round(f/1000)},000 Btu/h. Its plate says 80,000.`,"w")}if(f<84000)said.over=0},
 say(S,F,V){const r=S.r,ng=S.fuel==="ng";if(!r)return "";const n=r.apps.filter(a=>S.on[a[0]]),low=n.filter(a=>r.pin[a[0]]<this.least(S,a)-.05);
  if(S.sw)return `Timing the 2 ft\u00b3 dial: ${S.sw.t.toFixed(0)} s, ${Math.round(S.sw.v/2*100)}% of a turn.`;
  if(!n.length)return S.creep>.3?"Nothing is burning, and the pressure keeps climbing.":r.qt>1&&ng?"Nothing is burning, but the meter still moves.":"Nothing is burning. The regulator holds the pressure and the meter stands still.";
  if(low.length)return `Not enough gas pressure at ${CBM.list(low.map(a=>a[1]))} while ${n.length>1?low.length>1?"they run together":"everything runs":"it runs"}.`;
  if(S.on.furn&&r.inp.furn>86000)return "The furnace burns more gas than its plate allows.";
  if(S.on.furn&&r.pm.furn<(ng?3.2:9.3))return "The furnace gets less gas than it should.";
  const l=CBM.list(n.map(a=>a[1]));return `${l[0].toUpperCase()+l.slice(1)} ${n.length>1?"are":"is"} firing. ${Math.round(r.qt)} cubic feet an hour.`}
};

/* ---------------- burner, chimney and house ---------------- */
CBM.ORF={ng:.082,lp:.052};CBM.DRILL={ng:"#45",lp:"#55"};CBM.BNOM=80000;CBM.WH=40000;
CBM.FAN={k:350,b:80,d:150,r:500,big:900};
CBM.PA=249.1;
/* two zones, upstairs and the basement: pressure against outdoors in pascals from the fans alone. up, down: CFM taken out of each; win: basement window open */
CBM.zones=o=>{const n=.65,C=o.cfm50/Math.pow(50,n),cu=C*.65,cb=C*.35+(o.win?300:0),cd=39,f=(c,p)=>c*Math.sign(p)*Math.pow(Math.abs(p),n);
 const solve=(g,lo,hi)=>{for(let i=0;i<44;i++){const m=(lo+hi)/2;if(g(m)>0)lo=m;else hi=m}return (lo+hi)/2};
 if(o.open){const p=solve(p=>f(cu+cb,-p)-o.up-o.down+(o.mua||0),-160,80);return {pb:p,pu:p}}
 const pbOf=pu=>solve(pb=>f(cb,-pb)-f(cd,pb-pu)-o.down+(o.mua||0),-160,80),pu=solve(pu=>f(cu,-pu)+f(cd,pbOf(pu)-pu)-o.up,-160,80);return {pb:pbOf(pu),pu}};
CBM.burn={
 V0:{mp:3.5,sh:50,out:30,tight:3500,mua:0,chim:22,hv:1030},
 PROBE:[["c1","furnace flue, cell 1"],["c2","furnace flue, cell 2"],["c3","furnace flue, cell 3"],["c4","furnace flue, cell 4"],["vent","vent, past the draft hood"],["wh","water heater flue"],["room","basement air"]],
 init(V){return {t:0,fuel:"ng",orif:"ng",fire:true,wh:false,fan:"auto",win:false,fans:{k:false,b:false,d:false},door:"closed",probe:"c2",
  tf:0,tw:0,bl:false,blT:0,ts:70,tsw:70,Tc:Math.min(75,(V.out+70)/2),roll:false,rollT:0,bv:false,bvT:0,sootT:0,hoodSp:0,whSp:0,gapSp:0,vit:0,room:0,dose:0,alarm:false,spT:0,D:1,said:{},mpNow:3.5,cells:[],caz:0,dr:0,fl:"off",look:"off",o2:20.9,co:0,coaf:0,o2w:20.9,cow:0,cfh:0,cfhw:0,input:0,r:1,lam:1.67}},
 hood:F=>F.bigHood?CBM.FAN.big:CBM.FAN.k,
 cfm50:(F,V)=>F.tight?Math.min(V.tight,900):V.tight,
 /* what a set of fans blows out, and the make-up air that starts with them: never more than they need, and none when they rest */
 exh(F,k){return (k.k?this.hood(F):0)+(k.b?CBM.FAN.b:0)+(k.d?CBM.FAN.d:0)},mk(F,V,k){return Math.min(V.mua,this.exh(F,k))},
 /* fan pressure in the basement for a set of fans; the last answer is kept because every step asks for it */
 fans(S,F,V,o={}){const k=o.fans||S.fans,bl=o.bl??S.bl,door=o.door||S.door,win=o.win??S.win,key=[k.k,k.b,k.d,F.bigHood,bl&&F.ret,door,win,this.cfm50(F,V),V.mua].join();if(S._z&&S._z.key===key)return S._z.v;
  const ret=bl&&F.ret?CBM.FAN.r:0,v=CBM.zones({cfm50:this.cfm50(F,V),up:(k.k?this.hood(F):0)+(k.b?CBM.FAN.b:0)-ret,down:(k.d?CBM.FAN.d:0)+ret,mua:this.mk(F,V,k),win,open:door==="open"});S._z={key,v};return v},
 /* warm air rising through the house pulls the basement a little below outdoors in winter */
 base:V=>-.02*Math.max(0,70-V.out),
 /* basement against outdoors, Pa. o: ask "what if" with other fans, door or blower */
 cazOf(S,F,V,o){return this.base(V)+this.fans(S,F,V,o).pb},
 /* stack effect of the gas in the chimney, Pa */
 stack:(V,Tc)=>3465*V.chim*.3048*(1/((V.out-32)/1.8+273.15)-1/((Tc-32)/1.8+273.15)),
 /* flue gas of one burner cell: lam is air over the air it needs, pr primary air (1 = all of it), r input over rating */
 gas(fu,lam,pr,r,imp){const o2=Math.max(0,20.9*(lam-1)/lam);let co=11;if(lam<1.3)co+=lam>=1?2100*Math.pow((1.3-lam)/.3,2):2100+38000*(1-lam);if(pr<.32)co+=520*Math.pow((.32-pr)/.32,1.4);if(r>1.12)co+=240*(r-1.12)/.2;if(imp)co+=330;return {o2,co:Math.min(co,9999),lam}},
 af:(co,o2)=>co*20.9/Math.max(.5,20.9-o2),
 eff(fu,ts,o2,air=70){return CBM.cl((100-(ts-air)/1.8*(fu.a2/Math.max(.5,20.9-o2)+fu.b))*fu.hhv,0,99)},
 step(S,F,V,dt,ev=()=>{}){let r=dt;while(r>1e-9){const h=Math.min(.5,r);this.sub(S,F,V,h,ev);r-=h}},
 sub(S,F,V,dt,ev){S.t+=dt;const cl=CBM.cl,fu=CBM.FUEL[S.fuel],hv=S.fuel==="ng"?V.hv:fu.hv,said=S.said,on=S.fire&&!S.roll&&!S.bv,orif=F.orif?(S.fuel==="ng"?"lp":"ng"):S.orif,wh=S.wh,fired=on||wh;
  S.on=on;S.tf=on?S.tf+dt:0;S.tw=wh?S.tw+dt:0;
  /* the blower starts 45 s after the burners and runs on for 90 s; with the fan switch on it never stops */
  if(S.fan==="on")S.bl=true;else if(on&&S.tf>45){S.bl=true;S.blT=90}else if(S.bl){S.blT-=dt;if(S.blT<=0)S.bl=false}
  /* gas: four orifices on the manifold */
  const mp=S.mpNow=F.regHigh?Math.max(V.mp,S.fuel==="ng"?5.4:14):V.mp,d=CBM.ORF[orif],q=[0,1,2,3].map(i=>CBM.orQ(i===1&&F.bigOrif?.107:d,mp,fu.sg)),cfh=q.reduce((a,b)=>a+b,0),r=cfh*hv/CBM.BNOM;S.cfh=on?cfh:0;S.input=on?cfh*hv:0;S.r=r;
  /* primary air: the shutter, and how hard the gas jet pulls air along */
  const pr=S.pr=V.sh/100*.95*(S.fuel===orif?1:S.fuel==="lp"?.39:1.7)*(F.lint?.42:1);
  /* the rest of the air is pulled in by the hot gas rising through the heat exchanger; soot is in its way */
  S.sootT=cl(S.sootT+(on&&S.co>900?dt/2400:0),0,1);const air=1225*Math.sqrt(Math.max(r,.05))*(F.soot?.6:1-.35*S.sootT)*(1-.22*S.vit),crack=F.crack&&S.bl;
  S.cells=q.map((g,i)=>{const c=crack&&i===2,lam=air/4/(g*fu.air)*(c?1.45:1),x=this.gas(fu,lam,pr,g*4*hv/CBM.BNOM,(F.imp&&i===1)||c);return {...x,g,w:g*(fu.air*lam+1)}});
  const W=S.cells.reduce((a,c)=>a+c.w,0),lam=S.lam=air/(cfh*fu.air),mean=k=>S.cells.reduce((a,c)=>a+c[k]*c.w,0)/W,lift=pr>.85||(r>1.3&&pr>.45);S.light=on?70*Math.exp(-S.tf/45):0;S.lift=lift;
  S.o2=on?mean("o2"):20.9;S.co=on?mean("co")+(lift?90:0)+S.light:0;S.coaf=on?this.af(S.co,S.o2):0;S.co2=on?fu.co2*(20.9-S.o2)/20.9:0;S.ea=on?S.o2/Math.max(.5,20.9-S.o2)*100:0;
  const Tst=70+345*Math.pow(Math.max(r,.05),.3)*Math.pow(cl(lam,.6,4)/1.65,.15)+(F.soot?80:0);S.ts+=((on?Tst:70)-S.ts)*Math.min(1,dt/(on?65:150));S.eff=on?this.eff(fu,S.ts,S.o2):0;
  S.o2w=wh?7.6:20.9;S.cow=wh?14+45*Math.exp(-S.tw/40)+160*S.vit*S.vit:0;S.tsw+=((wh?430:75)-S.tsw)*Math.min(1,dt/70);S.cfhw=wh?CBM.WH/(S.fuel==="ng"?V.hv:fu.hv):0;
  /* the chimney: warm gas in it against cold air outdoors, plus the short hot rise above the hood, less what the fans pull */
  const caz=S.caz=this.cazOf(S,F,V),drive=S.drive=this.stack(V,S.Tc)+(fired?1.5:0)+caz,capK=F.ventBlock?0:F.ventPartial?.3:F.coldChim?(on?.75:.3):1,cap=drive>0?520*Math.sqrt(drive)*capK:0;
  const nf=on?W:0,nw=wh?S.cfhw*(fu.air*1.57+1):0,need=nf+nw,want=need?cl(1-cap/need,0,1):0,move=Math.max(cap,1),back=drive<0;S.back=back;S.D=need?cl(cap/need-1,0,1.6):0;
  /* the gas in the chimney warms up with a delay; cold air coming down keeps it cold */
  const mix=need?70+(nf*(S.ts-70)+nw*(S.tsw-70))/Math.max(need,move):66,tgt=back?Math.max(V.out,(V.out+70)/2-10):F.coldChim?V.out+(mix-V.out)*(on?.5:.22):70+(mix-70)*.94,sp=Math.max(S.hoodSp,S.whSp),tau=back?60:!fired?240:F.coldChim?330:45;S.Tc+=(tgt-S.Tc)*Math.min(1,dt/tau*(fired&&!back?1-.75*sp:1));
  /* spillage: the share of its flue gas each hood can't get rid of */
  /* only what fades away ends at nothing. A page takes sixty small steps a second: the first one of a spill that begins must not be lost */
    const lk=(a,b)=>{const v=a+(b-a)*Math.min(1,dt/5);return b<a&&v<.004?0:v};S.hoodSp=lk(S.hoodSp,on&&!F.connLoose?want:0);S.whSp=lk(S.whSp,wh?want:0);S.gapSp=lk(S.gapSp,F.connLoose&&on?.7:0);
  S.spill=Math.max(S.hoodSp,S.whSp,S.gapSp);S.spT=S.spill>.08?S.spT+dt:0;
  /* draft at the test hole in the furnace vent, a foot past the hood, Pa against the basement. Negative means it pulls */
  S.dr=F.connLoose?(on?-.5:-.2):drive>0?-.3*drive*capK*capK:-.3*drive;
  /* burners that breathe spilled flue gas slowly run short of oxygen */
  S.vit=cl(S.vit+(S.spill>.35?dt/1500:-dt/300),0,1);
  const fl=!on?"off":r<.55&&pr>.55?"flashback":pr<.18||lam<1?"lazy yellow":pr<.32||lam<1.18?"yellow tips":lift?"lifting":"blue";S.fl=fl;
  /* the same, as somebody looking in would say it: one odd burner shows too */
  S.look=!on?"off":fl!=="blue"?fl:F.bigOrif?"no. 2 tall and yellow":F.imp?"no. 2 leans over":crack?"no. 3 dances":r>1.12?"blue, big and loud":r<.8?"blue, small":"blue";
  if(fl!==said.fl){if(on&&fl!=="blue")ev(`Flames: ${fl}.`,"w",1);said.fl=fl}
  /* rollout: the heat exchanger can't carry the flue gas away, or there is far too much flame */
  S.rollT=on&&(F.soot?S.tf>100:r>1.6||lam<.6)?S.rollT+dt:0;
  if(S.rollT>20&&!S.roll){S.roll=true;ev("Flame rolled out of the burner opening. The rollout switch shut the gas off. It has to be reset by hand.","b",1)}
  /* the spill switch on the furnace's draft hood opens after flue gas has washed over it for a few minutes */
  if(on&&S.hoodSp>.4){S.bvT+=dt;if(S.bvT>150){if(!F.bvssJump){S.bv=true;ev("Hot flue gas has been spilling on the switch at the draft hood. It opened and shut the furnace burners off. It has to be reset by hand.","b",1)}else if(!said.bvj){said.bvj=1;ev("Flue gas has washed over the spill switch for minutes and the burners keep firing. The switch is jumpered.","b")}}}else S.bvT=Math.max(0,S.bvT-dt);
  /* CO in the basement air: about 6,400 cubic feet */
  const exh=this.exh(F,S.fans),src=Math.max(S.hoodSp,S.gapSp)*nf*S.co+S.whSp*nw*S.cow+(crack?.11*cfh*fu.air*S.cells[2].co:0),ach=.45*6400+20*exh+60*this.mk(F,V,S.fans)+(S.win?6400:0);
  S.room=Math.max(0,S.room+(src-S.room*ach)/6400*dt/3600);S.pk=Math.max(S.pk||0,S.room);
  S.dose=Math.max(0,S.dose+dt/60*(S.room>=400?1/9.5:S.room>=150?1/30:S.room>=70?1/150:-1/30));
  if(!S.alarm&&S.dose>=1){S.alarm=true;ev(`The CO alarm sounds: ${Math.round(S.room)} ppm. Everybody out, then shut the gas off from outside.`,"b",1)}if(S.alarm&&S.room<30){S.alarm=false;S.dose=0}
  /* what an attentive person would notice */
  if(S.spT>120&&!said.sp){said.sp=1;ev(S.gapSp>.08?"Flue gas is leaking out of the furnace vent at an elbow. The draft hood itself looks fine.":`Flue gas is still coming out of the ${S.hoodSp>.08?"furnace":"water heater"}'s draft hood after 2 minutes.`,"w")}if(S.spill<.03)said.sp=0;
  if(on&&S.tf>150){const c=S.coaf;if(c>400&&!said.c4){said.c4=said.c1=1;ev(`${Math.round(c).toLocaleString("en-US")} ppm CO air-free in the furnace flue. The limit is 400. Shut it off.`,"b")}else if(c>100&&!said.c1){said.c1=1;ev(`${Math.round(c)} ppm CO air-free in the furnace flue. A good burner makes well under 100.`,"w")}if(c<80)said.c1=said.c4=0}
  if(on&&Math.abs(r-1)>.08&&!said.r){said.r=1;ev(`The furnace burns ${Math.round(S.input/1000)},000 Btu/h: ${Math.round(r*100)}% of its plate.`,"w")}if(Math.abs(r-1)<.05)said.r=0},
 /* what the analyzer shows with its probe where it is. room: the probe isn't in flue gas */
 an(S,V){const fu=CBM.FUEL[S.fuel],p=S.probe,out=(o2,co,ts,x)=>({o2,co,coaf:this.af(co,o2),co2:fu.co2*(20.9-o2)/20.9,ea:o2/Math.max(.5,20.9-o2)*100,ts,eff:this.eff(fu,ts,o2),...x});
  if(p==="room"||(p==="wh"?!S.wh:!S.on))return {o2:20.9,co:S.room,coaf:null,co2:0,ea:null,ts:p==="wh"?S.tsw:p==="room"?70:S.ts,eff:null,room:true};
  if(p==="wh")return out(S.o2w,S.cow,S.tsw);
  if(p==="vent"){const D=S.D;return out((S.o2+20.9*D)/(1+D),S.co/(1+D),(S.ts+70*D)/(1+D),{dil:D>.15})}
  const c=S.cells[+p[1]-1];if(!c)return out(20.9,0,S.ts);return out(c.o2,c.co+(S.lift?90:0)+S.light,S.ts)},
 say(S,F,V){if(S.alarm)return "The CO alarm is sounding. Everybody out.";if(S.roll)return "Off: the rollout switch tripped.";if(S.bv)return "Off: the spill switch on the draft hood tripped.";
  const on=S.on,n=on&&S.wh?"Both appliances fire":on?"The furnace fires":S.wh?"The water heater fires":"";if(!n)return S.back?"Nothing fires, and cold air is coming down the chimney.":"Nothing is burning.";
  if(S.gapSp>.08)return `${n}, and flue gas leaks out of the furnace vent.`;if(S.spill>.08)return S.back?`${n}, but the fans pull air down the chimney. Flue gas comes out of the draft hood.`:S.spT<120?`${n}. The chimney is still cold, so some flue gas spills at the draft hood.`:`${n}, and the draft hood has been spilling for ${Math.floor(S.spT/60)} min.`;
  if(on&&S.coaf>400)return `${n}, with far too much CO in the flue gas.`;if(on&&S.look!=="blue")return `${n}. Flames: ${S.look}.`;return `${n}. The chimney pulls.`}
};
