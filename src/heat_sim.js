/* ============ Heating models: numbers only, no drawing ============
 The Heating trainer and the heating lessons run the same code, so a lesson can't disagree with the trainer.
 HM.<machine>.init(V,type) gives a state S; step(S,F,V,dt,ev) moves it on. V = settings, F = faults (true/false),
 ev("log",text,class) and ev("boom",kind) report what happened. say() is the status line, look() is what the drawing shows (heat_art.js). */
const HM={};
HM.cl=(v,a,b)=>Math.max(a,Math.min(b,v));
HM.r=v=>String(Math.round(v));
/* ---------- gas furnace, single stage, induced draft, 80% or 96%. 80,000 BTU/h input ----------
 Timing and fault codes: Bryant 912S and 310AAV manuals (15 s prepurge, 17 s igniter, flame proved 5 to 7 s after the gas valve opens,
 four tries, blower 25 s after the gas valve, 15 s post-purge, lockouts reset after 3 hours or a power cycle). */
HM.INPUT=80000;
HM.PLATE=[35,65];
HM.CODES={12:["Power came back during a call","The board runs the blower for 90 seconds, then answers the thermostat."],
 13:["Limit circuit lockout","The high limit or the rollout switch stayed open for more than 3 minutes, or the limit tripped 10 times in a row. Resets after 3 hours or a power cycle."],
 14:["Ignition lockout","Four tries without proving a flame. Resets after 3 hours or a power cycle."],
 23:["Pressure switch did not open","It is closed with the inducer off. The board won't start."],
 24:["24 V fuse open","Look for a short in the thermostat wiring."],
 31:["Pressure switch did not close, or opened again","After 5 minutes the inducer rests for 15 minutes, then tries again."],
 33:["Limit circuit open","The high limit or the rollout switch is open. The blower runs at least 4 minutes."],
 34:["Flame not proved","The gas valve closed. The board tries again, up to four tries."]};
/* a code as light: short flashes for the first digit, long ones for the second, then a pause. 0 = steady on, -1 = dark */
HM.led=(code,ms)=>{if(code<0)return false;if(!code)return true;const a=Math.floor(code/10),b=code%10,T=a*500+700+b*1300+2200;let t=ms%T;if(t<a*500)return t%500<220;t-=a*500+700;if(t<0)return false;return t<b*1300&&t%1300<850};
HM.flashes=c=>`${Math.floor(c/10)} short, ${c%10} long`;
HM.furn={
 init(V,type=80){return {t:0,dead:null,Troom:V.set-2,mode:"heat",fan:"auto",door:true,calling:false,st:"idle",tm:0,trials:0,recycles:0,lock:0,up:0,
  ind:false,ign:false,gvOn:false,flame:false,blowerOn:false,bOnT:0,bOffT:0,limB:0,limT:0,draft:0,psC:false,Thx:V.set-2,Tsup:V.set-2,Tlim:V.set-2,Troll:80,Tflue:V.set-2,fg:0,limOpen:false,rollOpen:false,
  uA:0,man:0,inlet:V.inlet,input:0,co:0,coHouse:0,trapLvl:0,limTrips:0,vh:0,cfm:0,eff:type===96?.96:.8,type,igGlow:0,said:{}}},
 code(S,F){if(!S.door)return -1;if(F.fuse)return 24;if(S.lock)return S.lock;if(S.rollOpen||S.limOpen||S.limB>0)return 33;if(S.up>0)return 12;if(S.st==="psErr")return 23;if(S.st==="psRest"||S.st==="waitPS"&&(S.psF||S.tm>30))return 31;return (S.trials||S.recycles)&&["interpurge","igwarm","trial","prepurge","waitPS"].includes(S.st)?34:0},
 step(S,F,V,dt,ev){const say=(m,c)=>ev("log",m,c),cl=HM.cl,r=HM.r;S.t+=dt;S.tm+=dt;
  const c96=S.type===96;S.eff=c96?.96:.8;const power=S.door,v24=power&&!F.fuse;
  // thermostat: calls 0.75 degrees under the setting, stops 0.75 over
  if(S.mode==="heat"&&v24){if(!S.calling&&S.Troom<V.set-.75){S.calling=true;say("Thermostat calls for heat (R to W).")}else if(S.calling&&S.Troom>V.set+.75){S.calling=false;S.limTrips=0;S.recycles=0;say("Thermostat satisfied.")}}else S.calling=false;
  if(S.up>0)S.up=S.calling?S.up-dt:0;
  // draft and pressure switch
  S.vh+=((S.flame?1:0)-S.vh)*Math.min(1,dt/(S.flame?150:90));let dr=S.ind&&!F.inducer?(c96?1.2:1)*HM.furn.suck(V.block||0,S.vh)*(V.ispd??1)**2:0;
  if(F.vent)dr*=.74-.24*S.vh;if(F.ventFull)dr*=.2;if(c96&&S.trapLvl>1)dr*=.3;
  S.draft+=(dr-S.draft)*Math.min(1,dt/3);
  S.psC=F.psStuck?true:F.psHose||F.psOpen?false:S.psC?S.draft>=.55:S.draft>=.65;
  // gas
  S.inlet=F.gasLow?(S.flame?2.4:4):Math.max(0,V.inlet-(S.flame?.2:0));
  S.man=S.gvOn&&!F.gv?Math.max(0,Math.min(V.man,S.inlet-1)):0;const gas=S.man>.3;
  // safeties
  S.Tlim=S.Troom+(S.blowerOn?1.15*(S.Tsup-S.Troom):.8*(S.Thx-S.Troom));
  if(!S.limOpen&&!F.limitFail&&S.Tlim>=V.lim){S.limOpen=true;S.limTrips++;S.limT=0;S.limB=240;say(`High limit opened at ${r(S.Tlim)}°F. Gas off, blower on for at least 4 minutes. Code 33.`,"b")}
  else if(S.limOpen&&S.Tlim<=V.lim-25){S.limOpen=false;say("High limit closed again.")}
  if(!S.rollOpen&&!F.rollFail&&S.Troll>=300){S.rollOpen=true;S.limT=0;S.limB=240;say("Rollout switch opened: flame left the burner box. It stays open until someone presses its button. Code 33.","b")}
  S.limT=S.limOpen||S.rollOpen?S.limT+dt:0;if(S.limB>0)S.limB-=dt;
  // sequence
  const go=(st,msg,c)=>{S.st=st;S.tm=0;if(msg)say(msg,c)},gasOff=()=>{S.gvOn=false;S.flame=false},
   retry=why=>{gasOff();S.ign=false;S.trials++;say(why,"b");if(S.trials>=4){S.lock=14;go("lock","Four tries without a proved flame. Ignition lockout, code 14: no more tries for 3 hours.","b")}else go("interpurge",`Purging again before try ${S.trials+1} of 4. Code 34.`,"w")};
  if(S.hand)HM.furn.byHand(S,F,dt,gas,ev);
  else if(!power){S.ind=S.ign=false;gasOff();S.bOnT=S.bOffT=S.limB=S.up=0;S.lock=S.trials=S.recycles=0;if(S.st!=="idle")go("idle");S.pw=false}
  else{
   if(S.pw===false){S.pw=true;if(v24&&S.mode==="heat"&&S.Troom<V.set-.75){S.calling=true;S.up=92;say("Power is back during a call. The board runs the blower for 90 seconds first. Code 12.","w")}}
   if(S.limT>180&&!S.lock||S.limTrips>=10&&!S.lock){gasOff();S.ign=false;S.lock=13;go("lock",S.limTrips>=10?"Ten limit trips in a row. Limit circuit lockout, code 13.":"The limit circuit stayed open for 3 minutes. Lockout, code 13.","b")}
   switch(S.st){
    case "idle":S.ind=S.ign=false;gasOff();
     if(S.calling&&S.up<=0&&!S.limOpen&&!S.rollOpen&&S.limB<=0){if(S.psC)go("psErr","The pressure switch is closed with the inducer off. The board won't start. Code 23.","b");else{S.ind=true;go("waitPS","Pressure switch is open, as it should be. Inducer on.")}}break;
    case "psErr":if(!S.psC||!S.calling)go("idle");break;
    case "waitPS":S.ind=true;
     if(S.psC){S.said.ps=0;S.psF=0;go("prepurge","Pressure switch closed: the draft is proved. Prepurge, 15 seconds.")}
     else if(S.tm>30&&!S.said.ps){S.said.ps=1;say(`The pressure switch won't close (draft ${S.draft.toFixed(2)} in. w.c., it needs 0.65). Code 31.`,"b")}
     else if(S.tm>300){go("psRest","5 minutes without the pressure switch. The inducer rests for 15 minutes, then the board tries again.","b");break}
     if(!S.calling){S.said.ps=0;S.psF=0;go("post")}break;
    case "psRest":S.ind=false;if(!S.calling||S.tm>=900){S.said.ps=0;S.psF=0;go("idle")}break;
    case "prepurge":if(!S.psC){S.psF=1;go("waitPS","Pressure switch opened. Code 31.","w");break}if(!S.calling){go("post");break}if(S.tm>=15){S.ign=true;go("igwarm","Igniter on. It warms up for 17 seconds.")}break;
    case "igwarm":if(!S.psC){S.ign=false;S.psF=1;go("waitPS","Pressure switch opened. Code 31.","w");break}if(S.tm>=17){S.gvOn=true;go("trial",`Gas valve open: try ${S.trials+1} of 4.`)}break;
    case "trial":if(gas&&!F.ign&&S.igGlow>.7&&S.tm>1&&!S.flame){S.flame=true;say("Burners lit.")}
     if(!S.psC){S.ign=false;gasOff();S.psF=1;go("waitPS","Pressure switch opened. Gas off. Code 31.","b");break}
     if(S.tm>=5){S.ign=false;
      if(S.flame&&S.uA>=.5){S.trials=0;S.bOnT=Math.max(1,25-S.tm);go("run",`Flame proved: ${S.uA.toFixed(1)} µA at the sensor. Blower on in ${r(S.bOnT)} seconds.`)}
      else if(S.tm>=7)retry(S.flame?`The burners lit but the board reads only ${S.uA.toFixed(1)} µA (it needs 0.5). Gas valve closed.`:"No flame proved. Gas valve closed.")}break;
    case "interpurge":S.ind=true;if(S.tm>=15){if(!S.calling){go("post");break}if(S.psC){S.ign=true;go("igwarm","Igniter on again.")}else go("waitPS")}break;
    case "run":
     if(!S.calling){gasOff();S.bOffT=V.boff;go("post",`Gas off. The inducer purges for 15 seconds; the blower runs ${V.boff} more seconds.`);break}
     if(S.limOpen||S.rollOpen){gasOff();go("limit");break}
     if(!S.psC){gasOff();S.bOffT=V.boff;S.psF=1;go("waitPS","Pressure switch opened during the run. Gas off. Code 31.","b");break}
     if(!gas||S.uA<.5){gasOff();S.bOffT=V.boff;S.recycles++;say(`Flame lost (${S.uA.toFixed(1)} µA). Gas off.`,"b");if(S.recycles>=5){S.lock=14;go("lock","Flame lost again and again. Ignition lockout, code 14.","b")}else go("interpurge")}break;
    case "post":S.ind=true;gasOff();if(S.tm>=15){S.ind=false;go("idle")}break;
    case "limit":gasOff();S.ign=false;S.ind=S.tm<15;if(!S.limOpen&&!S.rollOpen&&S.limB<=0)go("idle","The limit has closed and the blower has run its 4 minutes. The board starts over.");break;
    case "lock":S.ign=false;gasOff();S.ind=S.tm<15;if(S.tm>=10800){S.lock=S.trials=S.recycles=S.limTrips=0;go("idle","3 hours are up. The lockout resets itself.")}break}}
  // igniter glow, flame current in the sensor
  S.igGlow=cl(S.igGlow+(S.ign&&!F.ign?dt/10:-dt/4),0,1);
  S.uA=S.flame?4.8*(F.fsDirty?.07:1)*(F.ground?.04:1)*(S.man<1.5?.4:1)*(F.crack&&S.blowerOn?.8:1)*(V.sig??1):0;
  // blower
  if(S.bOnT>0){S.bOnT-=dt;if(S.bOnT<=0&&S.st==="run")say(F.blower?"The board sends power to the blower. Nothing turns.":"Blower on, heating speed.")}
  if(S.bOffT>0)S.bOffT-=dt;
  const want=S.hand?S.hand.bl:power&&(S.fan==="on"&&v24||S.st==="run"&&S.bOnT<=0||S.bOffT>0||S.limB>0||S.limOpen||S.up>0&&S.up<=90);
  S.want=want;S.blowerOn=!!want&&!F.blower;
  const cfm=S.cfm=S.blowerOn?V.cfm*(F.filter?.5:1-.5*(V.load||0)**1.4)*(F.bcap?.45:1):0;
  // heat: flame into the metal, metal into the air, air into the house, house to the outdoors
  S.input=S.flame?HM.INPUT*Math.sqrt(S.man/3.5):0;const out=S.input*(S.eff-(F.hxBlock?.08:0)),Tr=S.Troom,ep=.9,toAir=1.08*cfm*ep*(S.Thx-Tr);
  S.Thx+=(out-toAir-30*(S.Thx-Tr))/3600/25*dt;S.Tsup=cfm>0?Tr+ep*(S.Thx-Tr):Tr+(S.Thx-Tr)*.15;
  S.Troom+=((cfm>0?toAir:15*(S.Thx-Tr))-857*(Tr-V.out))/3600/3000*dt;
  // flue gas: how far the heat has got along the passages (fg), and its temperature in the vent
  S.fg+=((S.flame?1:0)-S.fg)*Math.min(1,dt/(S.flame?6:S.ind?8:40));
  const Tf=S.flame?(c96?105+10*(S.man-3.5)+.35*(S.Thx-134):330+40*(S.man-3.5)+.5*(S.Thx-123))+(F.hxBlock?50:0):S.ind&&!F.inducer?Tr+.35*(S.Thx-Tr):Tr;
  S.Tflue+=(Tf-S.Tflue)*Math.min(1,dt/(S.flame?40:S.ind?30:200));
  // flame rolling out of the burner box
  const rt=S.flame?150+(F.hxBlock?360:0)+(F.vent?40:0)+(F.crack&&S.blowerOn?70:0)+Math.max(0,S.man-4)*25:80;S.Troll+=(rt-S.Troll)*Math.min(1,dt/40);
  // carbon monoxide: in the flue (air-free), and what gets into the house
  S.co=S.flame?30+Math.max(0,S.man-3.8)*260+(F.hxBlock?350:0)+(F.vent?60:0)+Math.max(0,1.6-S.man)*80+(F.crack&&S.blowerOn?240:0):0;
  const spill=S.flame?S.co*((F.crack&&S.blowerOn?.08+.5*Math.max(0,S.man-4.2):0)+(F.vent?.15:0)):0;
  S.coHouse=Math.max(0,S.coHouse+(spill-S.coHouse*.5)/3600*dt);
  if(S.coHouse>=70&&!S.said.co&&!F.coDead){S.said.co=1;say(`CO alarm: ${r(S.coHouse)} ppm in the house. Everyone out, then call the gas utility or 911.`,"b")}if(S.coHouse<35)S.said.co=0;
  // condensate, 96% only
  if(c96){if(F.trap){if(S.flame)S.trapLvl=Math.min(1.3,S.trapLvl+dt/300)}else S.trapLvl=Math.max(0,S.trapLvl-dt/60);if(S.trapLvl>1&&!S.said.trap){S.said.trap=1;say("Water is backing up into the collector box.","w")}}else S.trapLvl=0;
  if(S.Thx>=450&&!S.said.hx){S.said.hx=1;say(`Heat exchanger area at ${r(S.Thx)}°F and climbing. The steel is losing strength.`,"b")}if(S.Thx<350)S.said.hx=0;
  if(S.coHouse>=400)ev("boom","co");else if(S.Thx>=650)ev("boom","melt");else if(S.Troll>=480)ev("boom","fire")},
 rise:S=>S.blowerOn?S.Tsup-S.Troom:null,
 /* lessons only: share of the normal suction left at the inducer inlet with part of the vent opening blocked (0..1). The inlet suction goes with the square of the flow, and hot flue gas needs more room in the vent (vh: 0 cold, 1 hot) */
 suck(b,vh){const R=v=>1.55/(1.3+.25*(1+2*vh)/(1-v)**2);return b?R(Math.min(.97,b))/R(0):1},
 /* the four outputs switched by a person instead of the board (S.hand = {ind,ign,gv,bl}). S.pool: seconds' worth of unburned gas in the burner box and heat exchanger; the draft carries it off */
 byHand(S,F,dt,gas,ev){const h=S.hand;S.ind=h.ind;S.ign=h.ign;if(S.gvOn!==h.gv)S.tm=0;S.gvOn=h.gv&&!S.limOpen&&!S.rollOpen;if(!gas||!S.gvOn)S.flame=false;
  S.pool=Math.max(0,(S.pool||0)+(gas&&S.gvOn&&!S.flame?dt:0));S.pool*=Math.exp(-dt*(S.draft/4+.01));
  if(!S.flame&&!F.ign&&S.igGlow>.7&&(gas&&S.gvOn&&S.tm>1||S.pool>1.5)){const q=S.pool;S.pool=0;S.flame=gas&&S.gvOn;ev(q>=9?"boom":"lit",q>=9?"gas":q)}},
 /* one line: what it is doing and why */
 say(S,F,V){const s=n=>`${Math.max(1,Math.ceil(n))} s`,C=c=>` The LED flashes ${HM.flashes(c)}: code ${c}.`;
  if(!S.door)return "The blower door is off, so the door switch has cut the power. Nothing runs.";
  if(F.fuse)return "No heat and a dead thermostat: the board has lost its 24 volts."+C(24);
  if(S.mode!=="heat"&&S.st==="idle"&&!S.blowerOn)return "The thermostat is off.";
  if(S.lock)return (S.lock===14?"Locked out: four tries without proving a flame.":"Locked out: the limit circuit stayed open or tripped too often.")+C(S.lock);
  if(S.rollOpen)return "The rollout switch is open: flame left the burner box. Gas off until someone finds out why and resets it."+C(33);
  if(S.limOpen)return "The high limit is open: gas off, blower on to cool the heat exchanger."+(S.want&&!S.blowerOn?" But the blower isn't turning.":"")+C(33);
  if(S.st==="limit"||S.st==="idle"&&S.limB>0)return `The limit has closed. The blower finishes its 4 minutes: ${s(S.limB)} to go.`;
  if(S.up>0)return `Power just came back during a call: the blower runs alone for ${s(S.up)}.`+C(12);
  if(S.st==="run"){if(S.bOnT>0)return `Burners lit and proved. The blower waits ${s(S.bOnT)} so it doesn't blow cold air.`;
   if(!S.blowerOn)return "Burners on, but no air crosses the heat exchanger. It is getting hotter fast.";const q=S.Tsup-S.Troom;
   return S.tm<90?"Heating. The heat exchanger is still warming up.":`Heating: the air gains ${HM.r(q)}°F crossing the heat exchanger${q>HM.PLATE[1]+.5?", more than the 65°F on the data plate":q<HM.PLATE[0]-.5?", less than the 35°F on the data plate":""}.`}
  switch(S.st){case "psErr":return "A call for heat, but the pressure switch is closed with the inducer off, so the board won't start."+C(23);
   case "waitPS":return S.psF||S.tm>30?"Inducer called, but the pressure switch is open: no proved draft, no fire."+C(31):"Inducer on. The board waits for the pressure switch to prove the draft.";
   case "psRest":return `No draft proved in 5 minutes. The inducer rests; next try in ${Math.ceil((900-S.tm)/60)} min.`+C(31);
   case "prepurge":return `Prepurge: the inducer clears out leftover gas before anything lights. ${s(15-S.tm)} to go.`;
   case "igwarm":return `The igniter is warming up. The gas valve opens in ${s(17-S.tm)}.`+(S.trials?C(34):"");
   case "trial":return `Gas valve open: the flame must prove within ${s(7-S.tm)}.`+(S.trials?C(34):"");
   case "interpurge":return `Flame not proved. Purging before the next try: ${s(15-S.tm)}.`+C(34);
   case "post":return "Gas off. The inducer clears the last flue gas"+(S.bOffT>0?" and the blower takes the leftover heat into the house.":".")}
  if(S.bOffT>0)return `Gas off. The blower takes the leftover heat into the house for ${s(S.bOffT)} more.`;
  return S.fan==="on"&&S.blowerOn?"Fan set to on: the blower runs without heat.":"The house is warm enough. The furnace waits for a call."},
 state(S,F){return S.dead?"failed":!S.door?"no power":F&&F.fuse?"no 24 V":S.up>0?"power-up, blower only":({idle:S.limB>0?"limit cool-down":S.bOffT>0?"blower off delay":"standby",psErr:"won't start",waitPS:"wait for draft",psRest:"inducer resting",prepurge:"prepurge",igwarm:"igniter warm-up",trial:"trial for ignition",interpurge:"purge, retry",run:"heating",post:"post-purge",limit:"limit open",lock:"lockout"})[S.st]||S.st},
 /* what the drawing shows. ms = clock for lights and flicker; o.labels=false hides the names */
 look(S,F,V,ms,o={}){const c96=S.type===96,rise=HM.furn.rise(S),co=S.coHouse>=70&&!F.coDead,wob=S.flame&&(o.lightF||F).crack&&S.blowerOn?4.5*Math.sin(ms/130)+2*Math.sin(ms/57):0,
   h=HA.look.house({out:V.out,room:S.Troom,set:V.set,call:S.calling,sup:S.Tsup,ret:S.Troom,air:S.blowerOn,dash:S.aoff||0,co:F.coDead?null:S.coHouse,coOn:co&&ms%500<250,labels:o.labels});
  if(co&&ms%500>=250)h.coLamp.fill="#7a1a12";if((o.lightF||F).fuse||!S.door){h.tstatTxt.$="--";h.tstatLamp.fill="#8d979c"}
  return Object.assign(h,HA.look.furn({type:S.type,ind:S.ind&&!(o.lightF||F).inducer,spin:S.iang||0,ang:S.ang||0,draft:S.draft,ps:S.psC,ign:S.igGlow,gv:S.gvOn,gas:S.man>.3,flame:S.flame,lazy:S.man>4.2||(o.lightF||F).hxBlock||S.man<1.8,wob,hot:S.fg,ledOn:HM.led(HM.furn.code(S,o.lightF||F),ms),
   limOpen:S.limOpen,rollOpen:S.rollOpen,roll:S.flame&&S.Troll>240?(ms%400<200?1:.7):0,door:S.door,dirt:F.filter||V.load||0,cap:F.bcap,soot:F.hxBlock,crack:F.crack,nest:F.ventFull,twigs:F.vent,trap:c96?S.trapLvl:0,slime:F.trap,hose:F.psHose,rod:F.fsDirty,gnd:F.ground,man:S.man,inlet:S.inlet,uA:S.uA,Tflue:S.Tflue,co:S.co,
   rise:rise!==null&&(S.flame||S.fg>.3)?rise:null,riseBad:S.flame&&S.tm>90&&rise!==null&&(rise>HM.PLATE[1]+.5||rise<HM.PLATE[0]-.5),Tlim:S.Tlim,Thx:S.Thx,air:S.blowerOn,ret:S.Troom,dash:S.aoff||0,dripOn:ms%900<500}))},
 spin(S,F,dt){if(S.blowerOn)S.ang=((S.ang||0)+dt*(F.bcap?300:800))%360;if(S.ind&&!F.inducer)S.iang=((S.iang||0)+dt*1400)%360;S.aoff=((S.aoff||0)-dt*30)%4800}};
/* ---------- oil furnace: flame-retention gun burner, electronic primary, fan and limit control ----------
 0.65 GPH 80° A nozzle at 140 psi, No. 2 oil. Timing and lights of the primary: Honeywell R7184 guide 69-1384 (15 s valve-on delay, 15 s lockout time,
 10 s carryover, 60 s recycle, lockout after three flame losses in a row, restricted after three lockouts in a row, cad cell under 1600 ohms).
 Fan on at 125°F, off at 100°F, limit 200°F: L4064B. Combustion targets: NORA chart. */
HM.OIL={noz:.65,btu:140000,gph:.65*Math.sqrt(1.4),plate:[55,85],cad:1600,fan:[125,100]};
HM.oil={
 init(V){const T=V.set-2;return {t:0,dead:null,Troom:T,mode:"heat",fan:"auto",calling:false,st:"idle",tm:0,lockCount:0,lock:false,rlock:false,recycles:0,
  mot:false,run:false,ign:false,valve:false,flame:false,gph:0,psi:0,vac:0,cadR:50000,pool:0,soot:0,tank:120,air:false,emptied:false,ignDelay:0,dripT:0,fg:0,
  Thx:T,Tsup:T,Tpl:T,fanSw:false,blowerOn:false,limOpen:false,smoke:0,co2:0,o2:20.9,co:0,net:0,eff:0,breech:-.025,over:-.025,lam:0,coHouse:0,stackHot:0,cfm:0,said:{}}},
 /* small steps, so a burst of speed can't jump over a delay */
 step(S,F,V,dt,ev){let r=dt;while(r>1e-9&&!S.dead){const h=Math.min(.25,r);HM.oil.sub(S,F,V,h,ev);r-=h}},
 sub(S,F,V,dt,ev){const say=(m,c)=>ev("log",m,c),cl=HM.cl,r=HM.r,O=HM.OIL;S.t+=dt;S.tm+=dt;
  if(S.mode==="heat"){if(!S.calling&&S.Troom<V.set-.75){S.calling=true;S.recycles=0;say("Thermostat calls for heat (T to T on the primary).")}else if(S.calling&&S.Troom>V.set+.75){S.calling=false;say("Thermostat satisfied.")}}else S.calling=false;
  // oil: tank, line, pump, valve
  if(F.empty&&!S.emptied){S.emptied=true;S.tank=0}if(!F.empty)S.emptied=false;
  if(S.tank<=.5&&!S.air&&S.mot){S.air=true;say("The pump gauge drops to zero.","b")}
  const motor=S.run=S.mot&&!F.motorOL,pump=motor&&!F.coupling,oil=pump&&!S.air&&S.tank>.5;
  S.vac=pump?(S.air?.2:F.leak?.4:1.5+(F.ofilter?10.5:0)):0;
  let P=oil?V.pump:0;if(oil&&F.ofilter)P*=.72+.16*Math.sin(S.t*.35);if(oil&&F.leak)P*=.84+.16*Math.sin(S.t*5.3);S.psi=P;
  let gph=S.valve&&!F.ovalve&&P>=85?(V.noz||O.noz)*Math.sqrt(P/100)*(F.nozzle?.6:1):0;
  if(gph&&F.water&&Math.sin(S.t*.09+1)>.98)gph=0;   // a slug of water reaches the nozzle
  if(gph&&F.leak&&Math.sin(S.t*.06)>.985)gph=0;     // a pocket of air reaches the nozzle
  S.gph=gph;S.tank=Math.max(0,S.tank-gph*dt/3600);
  // draft: a warm chimney pulls harder, the regulator holds it down
  S.stackHot+=((S.flame?1:0)-S.stackHot)*Math.min(1,dt/180);
  S.pull=.025+.06*S.stackHot;S.breech=F.chimney?(S.run?.03:0):F.baro?-.01:-Math.min(S.pull,V.drs);
  S.over=S.breech+(S.run?.022*(gph?gph/O.gph:.6):0)+S.soot*.025;
  const lam=S.lam=gph&&S.run?V.air/50*1.28*O.gph/gph*cl(1+(-S.over-.02)*3,.55,1.15)*(1-.08*S.soot):0;
  // lighting: spark plus spray. Badly set electrodes light it late
  const spark=S.ign&&!F.igniter;
  if(gph&&!S.flame){if(spark){if(F.gap)S.ignDelay+=dt;if(!F.gap||S.ignDelay>=6.5){S.ignDelay=0;
     if(S.pool>=.012){S.flame=true;ev("boom","puff");return}
     if(S.pool>=.0015){say(`Puffback: about ${(S.pool*128).toFixed(1)} oz of oil in the chamber lit with a thump and blew soot out.`,"b");S.soot=Math.min(1,S.soot+S.pool*20);S.puffT=S.t}
     else if(F.gap)say("It lit with a rumble, several seconds after the oil came on.","w");
     S.flame=true;S.pool=0}}
   S.pool+=gph*dt/3600*(spark&&!F.gap?.02:1)}
  if(!gph)S.ignDelay=0;
  if(S.flame&&(!gph||lam<.75)){if(S.valve&&(S.st==="run"||S.st==="carry"))say(gph?"The flame went out: not enough air.":"The flame went out.","b");S.flame=false}
  // what the analyzer reads
  if(S.flame){const o2=S.o2=lam>=1?20.9*(lam-1)/lam:0;S.co2=lam>=1?15.4*(1-o2/20.9):15.4*lam;
   S.smoke=cl(Math.max(0,(1.14-lam)*24)+(P<120?(120-P)/9:0)+(F.nozzle?2.4:0)+Math.max(0,S.over)*100+(F.water?1:0)+(F.gap?1.2:0),0,9);
   S.co=6+Math.max(0,1.08-lam)*3800+S.smoke*18+(S.over>.004?260:0)+Math.max(0,lam-1.9)*120;
   S.net=360+(gph/O.gph-1)*260+S.soot*260+Math.max(0,lam-1.32)*300;
   S.eff=cl((100-S.net/1.8*(.68/Math.max(1,21-S.o2)+.007))*.938-(S.co>200?1.5:0),40,92);   // Testo's flue loss for light oil (A2 0.68, B 0.007), put on the oil's higher heating value as US analyzers do
   if(S.smoke>2)S.soot=Math.min(1,S.soot+(S.smoke-2)*dt/30000)}
  else{S.o2=20.9;S.co2=S.co=S.smoke=S.eff=0;S.net=Math.max(0,S.net-dt*3)}
  if(F.soot)S.soot=Math.max(S.soot,.75);
  S.fg+=((S.flame?1:0)-S.fg)*Math.min(1,dt/(S.flame?6:25));
  // cad cell: dark over 20,000 ohms, about 520 in a clean flame
  S.cadR=S.flame?520*(F.nozzle?1.9:1)*(F.cad?6:1+6.5*(V.cad||0)**2)*(S.smoke>4?1.4:1):F.cadLight?700:F.cad?60000:50000;const seen=S.cadR<O.cad;
  // fan and limit control: a dial in the plenum
  S.Tpl=S.blowerOn?S.Tsup:S.Troom+(S.Thx-S.Troom)*.75;
  if(!S.limOpen&&!F.limitFail&&S.Tpl>=V.lim){S.limOpen=true;say(`The limit opened at ${r(S.Tpl)}°F. Burner off, blower on.`,"b")}
  else if(S.limOpen&&S.Tpl<=V.lim-25){S.limOpen=false;say("The limit closed again.")}
  // the primary's sequence
  const go=(st,m,c)=>{S.st=st;S.tm=0;if(m)say(m,c)},want=S.calling&&!S.limOpen,
   off=()=>{if(S.valve&&F.drip){S.pool+=.0004;S.soot=Math.min(1,S.soot+.01);S.dripT=S.t;say("Smoke and an oil smell after the burner stops.","w")}S.valve=S.ign=S.flame=S.mot=false},
   lost=()=>{off();S.recycles++;if(S.recycles>=3){S.lock=true;S.lockCount++;S.lw=1;go("lock","The flame was lost three times in a row. Lockout.","b")}else go("recycle",`Flame lost, ${S.recycles===1?"first":"second"} time. The primary waits 60 seconds, then tries again.`,"b")};
  switch(S.st){
   case "idle":off();if(want&&!S.lock){if(seen){if(!S.said.light){S.said.light=1;say(`The primary won't start: the cad cell already sees light (${r(S.cadR)} Ω) and the burner isn't even on.`,"b")}}else{S.said.light=0;go("safe")}}break;
   case "safe":if(!want||seen){go("idle");break}if(S.tm>=3){S.mot=S.ign=true;go("vod","Burner motor and spark on. The oil waits 15 seconds (valve-on delay).")}break;
   case "vod":S.mot=S.ign=true;if(!want){off();go("idle");break}if(S.tm>=15){S.valve=true;go("tfi","Oil valve on. The cad cell has 15 seconds to see a flame.")}break;
   case "tfi":if(!want){off();go("idle");break}
    if(S.flame&&seen&&S.tm>.5)go("carry",`Flame proved: cad cell ${r(S.cadR)} Ω. The spark stays on 10 more seconds.`);
    else if(S.tm>=15){const why=S.flame?`There was a flame, but the cad cell read ${r(S.cadR)} Ω and the primary needs less than 1600.`:"The cad cell saw no flame in 15 seconds.";off();S.lockCount++;S.lock=true;S.lw=0;
     if(S.lockCount>=3){S.rlock=true;go("lock",`${why} Third lockout in a row: restricted lockout.`,"b")}else go("lock",`${why} Lockout.`,"b")}break;
   case "carry":if(!want){off();go("idle");break}if(!seen){lost();break}if(S.tm>=10){S.ign=false;S.lockCount=0;go("run","Spark off. The burner is firing.")}break;
   case "run":if(!want){off();go("idle",S.limOpen?"":"Heat call over. Oil valve closed, burner off.");break}if(!seen)lost();break;
   case "recycle":off();if(S.tm>=60)go(want?"safe":"idle",want?"The 60 seconds are up. Trying again.":"");break;
   case "lock":off();if(!S.lock)go("idle");break}
  // blower, run by the fan switch in the plenum
  const fs=S.fanSw?S.Tpl>O.fan[1]:S.Tpl>=O.fan[0];if(fs!==S.fanSw){S.fanSw=fs;if(S.fan==="auto")say(fs?(F.blower?"Fan switch closed at 125°F. Nothing turns.":"Fan switch closed at 125°F. Blower on."):"Fan switch opened at 100°F. Blower off.")}
  S.want=S.fan==="on"||S.limOpen||S.fanSw;S.blowerOn=S.want&&!F.blower;const cfm=S.cfm=S.blowerOn?V.cfm*(F.afilter?.42:1)*(F.bcap?.4:1):0;
  // heat: flame into the drum, drum into the air, air into the house, house to the outdoors
  S.input=S.flame?gph*O.btu:0;const Tr=S.Troom,ep=.88,toAir=1.08*cfm*ep*(S.Thx-Tr);
  S.Thx+=(S.input*S.eff/100-toAir-35*(S.Thx-Tr))/3600/40*dt;S.Tsup=cfm?Tr+ep*(S.Thx-Tr):Tr+(S.Thx-Tr)*.2;
  S.Troom+=((cfm?toAir:17.5*(S.Thx-Tr))-857*(Tr-V.out))/3600/3000*dt;
  // carbon monoxide: with no draft the flue gas comes out at the regulator and the burner
  S.spill=S.flame&&S.over>.01;S.coHouse=Math.max(0,S.coHouse+((S.spill?S.co*(F.chimney?.4:.05):0)-S.coHouse*.5)/3600*dt);
  if(S.coHouse>=70&&!S.said.co&&!F.coDead){S.said.co=1;say(`CO alarm: ${r(S.coHouse)} ppm in the house. Everyone out, then call 911.`,"b")}if(S.coHouse<35)S.said.co=0;
  if(S.Thx>=480&&!S.said.hx){S.said.hx=1;say(`Heat exchanger at ${r(S.Thx)}°F and climbing.`,"b")}if(S.Thx<350)S.said.hx=0;
  if(S.coHouse>=400)ev("boom","co");else if(S.Thx>=700)ev("boom","melt")},
 rise:S=>S.blowerOn?S.Tsup-S.Troom:null,
 /* the primary's light: steady = it sees a flame, half a second on and off = lockout, two seconds on and off = recycle */
 led:(S,ms)=>S.st==="lock"?ms%1000<500:S.st==="recycle"?ms%4000<2000:S.cadR<HM.OIL.cad,
 ledSay:S=>S.st==="lock"?"half a second on, half a second off: lockout":S.st==="recycle"?"2 seconds on, 2 seconds off: recycle, waiting to try again":S.cadR<HM.OIL.cad?"steady on: the cad cell sees light":"off: the cad cell sees no light",
 /* tapping the reset button while the burner fires makes the light flash the cad cell's range */
 tap:R=>R<400?[1,"under 400 Ω"]:R<800?[2,"400 to 800 Ω"]:R<1600?[3,"800 to 1600 Ω"]:[4,"1600 Ω or more: too high"],
 say(S,F,V){const s=n=>`${Math.max(1,Math.ceil(n))} s`,O=HM.OIL,R=HM.r;
  if(S.rlock)return "Restricted lockout: three lockouts in a row. The primary stays off until someone holds its button for 30 seconds.";
  if(S.lock)return `Lockout: ${S.lw?"the flame went out three times in a row":"no flame seen in time"}. The primary's light blinks fast and it waits for someone to press the red button.`;
  if(S.limOpen)return `The limit is open: burner off, blower on until the plenum is down to ${V.lim-25}°F.`+(S.want&&!S.blowerOn?" But the blower isn't turning.":"");
  const sm=S.flame&&S.smoke>=1.5?` The flame smokes: #${R(S.smoke)} on the smoke scale.`:"",b=S.blowerOn&&S.fan!=="on"?" The blower takes the leftover heat into the house.":"";
  switch(S.st){
   case "safe":return "Safe start check: the cad cell has to see dark before anything runs.";
   case "vod":return `${S.run||S.tm<1?"Motor and spark on, oil valve still off: the fan clears the chamber first.":"The primary has called for the motor and the spark, but the motor isn't turning."} Oil in ${s(15-S.tm)}.`;
   case "tfi":return S.flame&&S.cadR>=O.cad?`There is a flame, but the cad cell reads ${R(S.cadR)} Ω, so the primary doesn't see it. Lockout in ${s(15-S.tm)}.`:`The oil valve is called on. The cad cell must see a flame within ${s(15-S.tm)}.`;
   case "carry":return `Flame proved. The spark stays on for ${s(10-S.tm)} more.`+sm;
   case "recycle":return `The flame went out. The primary waits ${s(60-S.tm)} before it tries again (loss ${S.recycles} of 3).`+b;
   case "run":{if(!S.want)return `Firing. The blower waits until the plenum reaches ${O.fan[0]}°F; it is at ${R(S.Tpl)}°F.`+sm;if(!S.blowerOn)return "Firing, but no air crosses the heat exchanger. It is getting hotter fast.";
    const q=S.Tsup-S.Troom;return S.tm<240?"Heating. The heat exchanger is still warming up."+sm:`Heating: the air gains ${R(q)}°F crossing the heat exchanger${q>O.plate[1]+.5?`, more than the ${O.plate[1]}°F on the data plate`:q<O.plate[0]-.5?`, less than the ${O.plate[0]}°F on the data plate`:""}.`+sm}}
  if(S.calling)return S.cadR<O.cad?`A call for heat, but the primary won't start: the cad cell already reads ${R(S.cadR)} Ω with no fire.`:"A call for heat.";
  if(b)return `Burner off. The blower takes the leftover heat into the house until the plenum is down to ${O.fan[1]}°F.`;
  return S.mode!=="heat"?"The thermostat is off.":S.fan==="on"&&S.blowerOn?"Fan set to on: the blower runs without heat.":"The house is warm enough. The burner waits for a call."},
 state:S=>S.dead?"failed":S.rlock?"restricted lockout":S.lock?"lockout":S.limOpen?"limit open":({idle:S.calling?"won't start":"standby",safe:"safe start check",vod:"valve-on delay",tfi:"trial for ignition",carry:"spark carryover",run:"firing",recycle:"recycle wait"})[S.st]||S.st,
 /* what the drawing shows. F = what may be drawn, o.lightF = the real faults, o.hide = {tank,soot} not looked at yet */
 look(S,F,V,ms,o={}){const G=o.lightF||F,H=o.hide||{},q=HM.oil.rise(S),co=S.coHouse>=70&&!F.coDead,on=S.flame,
   h=HA.look.house({out:V.out,room:S.Troom,set:V.set,call:S.calling,sup:S.Tsup,ret:S.Troom,air:S.blowerOn,dash:S.aoff||0,co:F.coDead?null:S.coHouse,coOn:co&&ms%500<250,labels:o.labels});
  if(co&&ms%500>=250)h.coLamp.fill="#7a1a12";
  return Object.assign(h,HA.look.oil({mot:S.run,spin:S.bang||0,ang:S.ang||0,ign:S.ign,spark:S.ign&&!G.igniter&&ms%240<120,valve:S.valve,flame:on,spray:S.gph>0,lazy:S.smoke>=1.5,
   len:on?(G.leak||G.ofilter||G.water?.86+.14*Math.sin(ms/170):1)*(.6+.4*Math.min(1.2,S.gph/HM.OIL.gph)):1,hot:S.fg,net:S.net,Thx:S.Thx,smoke:S.smoke,pool:S.pool,soot:H.soot?0:S.soot,puff:S.puffT&&S.t-S.puffT<4,
   spill:S.spill,block:F.chimney,stuck:F.baro,gate:G.baro?66:G.chimney?0:HM.cl((S.pull-V.drs)*1300,0,60),band:V.air,psi:S.psi,vac:S.vac,cadR:S.cadR,cadDirty:F.cad,gal:S.tank,tankHid:H.tank,water:F.water,bub:F.leak&&S.run&&ms%600<420,
   ofDirt:F.ofilter,dirt:F.afilter,cap:F.bcap,nozBad:F.nozzle,gapBad:F.gap,drip:F.drip&&!S.valve&&S.dripT&&S.t-S.dripT<20,trip:F.motorOL,led:HM.oil.led(S,ms),word:HM.oil.state(S).toUpperCase(),limOpen:S.limOpen,Tpl:S.Tpl,
   co2:S.co2,o2:S.o2,co:S.co,eff:S.eff,over:S.over,breech:S.breech,ofBad:on&&S.tm>60&&S.over>-.005,brBad:on&&S.tm>60&&S.breech>-.015,rise:q!==null&&(on||S.fg>.1)?q:null,riseBad:S.st==="run"&&S.tm>240&&q!==null&&(q>HM.OIL.plate[1]+.5||q<HM.OIL.plate[0]-.5),air:S.blowerOn,ret:S.Troom,dash:S.aoff||0}))},
 spin(S,F,dt){if(S.blowerOn)S.ang=((S.ang||0)+dt*(F.bcap?300:800))%360;if(S.run)S.bang=((S.bang||0)+dt*1400)%360;S.aoff=((S.aoff||0)-dt*30)%4800}};
/* ---------- hydronic air handler: boiler, zone valve, circulator, hot water coil ----------
 The coil follows First Co's table for the HWC1520 (66.3 MBH at 3 GPM, 180°F water, 1200 CFM of 70°F air; 74.3 at 5 GPM; 42.2 at 140°F).
 Blower on when the coil water reaches 130°F, off 30 s after the call: ADP B Series manual. */
HM.AHU={input:100000,eff:.84,relief:30,zv:30,off:30,top:4};
/* counterflow coil: heat from gpm, cfm, water in, air in. ua 1 = clean */
HM.coilQ=(gpm,cfm,ewt,eat,ua=1)=>{if(gpm<=.01||cfm<=1)return 0;const Ca=1.08*cfm,Cw=500*gpm,mn=Math.min(Ca,Cw),r=mn/Math.max(Ca,Cw),n=.82*1296/mn*Math.pow(gpm/3,.1)*Math.pow(cfm/1200,.5)*ua,x=Math.exp(-n*(1-r));return (Math.abs(1-r)<1e-6?n/(1+n):(1-x)/(1-r*x))*mn*(ewt-eat)};
HM.ahu={
 init(V){const T=V.set-2;return {t:0,tm:0,dead:null,Troom:T,mode:"heat",fan:"auto",fctl:"board",manual:false,calling:false,zv:0,es:false,fire:false,pump:false,Tb:V.bset-10,Twc:T,ewt:0,lwt:T,gpm:0,Q:0,Tsup:T,blowerOn:false,want:false,cfm:0,off:0,air:0,airDone:false,psi:12+(V.bset-80)*.03,relief:false,puddle:0,vh:0,said:{}}},
 step(S,F,V,dt,ev){let r=dt;while(r>1e-9){const h=Math.min(.25,r);HM.ahu.sub(S,F,V,h,ev);r-=h}},
 sub(S,F,V,dt,ev){const say=(m,c)=>ev("log",m,c),cl=HM.cl,r=HM.r,O=HM.AHU;S.t+=dt;
  if(S.mode==="heat"){if(!S.calling&&S.Troom<V.set-.75){S.calling=true;S.tm=0;S.said.zv=S.said.es=S.said.hot=0;say("Thermostat calls for heat. The control sends 24 volts to the zone valve.")}else if(S.calling&&S.Troom>V.set+.75){S.calling=false;S.off=O.off;say("Thermostat satisfied. The zone valve loses its 24 volts and springs shut.")}}else{if(S.calling)S.off=O.off;S.calling=false}
  S.tm+=dt;
  // zone valve: the motor takes 30 s to open it, a spring shuts it
  const was=S.zv>=.95;S.zv=F.zvStuck?1:S.calling&&!F.zvMotor?Math.min(1,S.zv+dt/O.zv):Math.max(0,S.zv-dt/8);const open=Math.max(S.zv,S.manual?1:0);
  if(S.manual&&S.calling&&!F.zvMotor&&S.zv>.3){S.manual=false;say("The motor has taken over, and the lever drops back to auto.")}
  S.es=S.zv>=.95&&!F.endSw;if(S.zv>=.95&&!was&&S.calling)say(S.es?"Zone valve all the way open. Its end switch closes: circulator and boiler get the call.":"Zone valve all the way open.");
  S.pump=S.es&&!F.circ&&!F.freeze&&!S.svc;
  // boiler: the aquastat fires it 15 degrees under its setting and stops it at the setting
  const call=S.es&&!F.boiler;S.fire=call&&(S.fire?S.Tb<V.bset:S.Tb<=V.bset-15);S.vh+=((S.fire?1:0)-S.vh)*Math.min(1,dt/(S.fire?20:60));
  // air that collects at the coil, the high point
  if(F.air&&!S.airDone){S.airDone=true;S.air=1}if(!F.air)S.airDone=false;
  // what is left of the pressure at the coil: 0.433 psi less for every foot it is above the boiler's gauge (lessons set lift, fill, vent and svc)
  const hi=S.hi=S.psi-.433*(V.lift||0);if((F.lowP||V.lift&&hi<HM.AHU.top)&&S.pump)S.air=Math.min(1,S.air+dt/240);
  S.spray=false;if(S.vent){if(hi<=0)S.air=Math.min(1,S.air+dt/20);else if(S.air>.02)S.air=S.pump?Math.max(Math.min(S.air,.5),S.air-dt/60):Math.max(0,S.air-dt/30);else S.spray=true}
  // pressure: 12 psi cold. Water grows as it heats; with a dead expansion tank there is nowhere to put it
  let P=(F.freeze?2:F.lowP?1.5:V.fill??12)+Math.max(0,S.Tb-80)*(F.wlog?.22:.03)+(S.pump?1.5:0);if(P>=O.relief){if(!S.relief&&!S.said.rel){S.said.rel=1;say(`Boiler pressure at ${O.relief} psi. The relief valve opens and dumps hot water on the floor.`,"b")}S.relief=true;P=O.relief}else if(P<26){S.relief=false;S.said.rel=0}
  S.psi+=(P-S.psi)*Math.min(1,dt/4);S.puddle=S.relief||F.freeze&&S.calling?1:Math.max(0,S.puddle-dt/1800);
  // water through the coil
  const gpm=S.gpm=S.pump?V.gpm*Math.min(1,open*1.1)*(1-.95*S.air)*(F.strainer?.35:1):0,cfm=S.cfm=S.blowerOn?V.cfm*(F.afilter?.5:1)*(F.bcap?.45:1)*(F.coilDirty?.65:1):0;
  if(gpm>.01){S.Twc+=(S.Tb-S.Twc)*Math.min(1,dt*gpm/120);S.Q=cfm?HM.coilQ(gpm,cfm,S.Twc,S.Troom,(F.coilDirty?.7:1)*(1-.6*S.air)):0;S.ewt=S.Twc;S.lwt=S.Twc-S.Q/(500*gpm)}
  // no flow: the blower empties the heat left in the coil and its pipes (16 BTU/°F), or they cool slowly on their own
  else{const d=S.Twc-S.Troom;S.Q=cfm?.54*cfm*(F.coilDirty?.7:1)*d:0;S.Twc-=(S.Q/3600/16+(cfm?0:.0012*d))*dt;S.ewt=S.lwt=S.Twc}
  S.Tsup=cfm?S.Troom+S.Q/(1.08*cfm):S.Troom;
  S.Tb+=((S.fire?O.input*O.eff:0)-(gpm>.01?500*gpm*(S.Tb-S.lwt):0)-90*(S.Tb-65))/3600/220*dt;
  if(S.pump&&S.air>.5&&!S.said.air){S.said.air=1;say("Gurgling at the coil. Hardly any water moves.","w")}if(S.air<.2)S.said.air=0;
  if(S.calling&&S.es&&!S.pump&&S.Tb>=V.bset-1&&!S.said.hot){S.said.hot=1;say(`The boiler is up to ${r(S.Tb)}°F and shuts off on its aquastat, but the pipe at the coil is still cool.`,"w")}
  if(F.freeze&&S.calling&&!S.said.fz){S.said.fz=1;say("Water drips from the air handler: the coil froze and split.","b")}
  // blower: the control waits for hot water, or a strap-on pipe aquastat decides on its own
  const hot=(F.fdelay?50:S.Twc)>=(S.blowerOn?V.fdon-10:V.fdon),pipe=S.fctl==="pipe";S.sens=hot;S.sensHot=S.Twc>=V.fdon;if(!S.calling&&S.off>0)S.off-=dt;
  S.want=S.fan==="on"||(pipe?hot:S.calling?hot:S.blowerOn&&S.off>0);const on=S.want&&!F.blower;if(on&&!S.blowerOn&&S.fan==="auto")say(`Coil water at ${r(S.Twc)}°F. Blower on.`);if(!on&&S.blowerOn&&S.fan==="auto")say(S.calling?"The coil water has cooled off. Blower off.":pipe?`The pipe has cooled to ${r(S.Twc)}°F. Blower off.`:"30 seconds after the call: blower off.");S.blowerOn=on;S.run=on&&S.calling?(S.run||0)+dt:0;
  S.Troom+=((cfm?S.Q:0)-857*(S.Troom-V.out))/3600/3000*dt},
 rise:S=>S.blowerOn?S.Tsup-S.Troom:null,
 say(S,F,V){const R=HM.r,s=n=>`${Math.max(1,Math.ceil(n))} s`,pr=S.relief?` The relief valve is open at ${HM.AHU.relief} psi.`:S.psi<8?` Boiler pressure is only ${R(S.psi)} psi.`:"";
  if(F.freeze&&S.calling)return "Water is dripping out of the air handler.";
  if(S.calling){const open=S.zv>=.95;
   if(!open)return S.tm>4&&S.zv<.02?"A call for heat, but the zone valve doesn't move. Everything after it waits.":`The zone valve is opening: ${s((.95-S.zv)*HM.AHU.zv)} to go. The boiler and the circulator wait for its end switch.`;
   if(!S.es)return "The zone valve is open, but the circulator and the boiler haven't got the call.";
   if(S.blowerOn){if(S.air>.5)return `The blower runs, but hardly any water moves through the coil: ${S.gpm.toFixed(1)} GPM. It gurgles.`+pr;
    if(S.gpm<.05)return "The blower runs, but no water moves through the coil."+pr;
    return S.run<60?"Heating. The coil is still warming up."+pr:`Heating: the water loses ${R(S.ewt-S.lwt)}°F in the coil and the air gains ${R(S.Tsup-S.Troom)}°F.`+pr}
   if(S.gpm<.05)return "The boiler has the call, but the pipe at the coil stays cool: no water moves."+pr;
   if(S.Twc>=V.fdon)return `The coil water is hot (${R(S.Twc)}°F), but the blower hasn't started.`+pr;
   return (S.air>.5?`Hardly any water moves through the coil: ${S.gpm.toFixed(1)} GPM. It gurgles.`:`Hot water is on its way. The blower waits until the coil water reaches ${V.fdon}°F, so it doesn't blow cold air; it is at ${R(S.Twc)}°F.`)+pr}
  if(S.zv>.5&&S.tm>12)return "No call for heat, but the zone valve is still open, so the circulator and the boiler keep running."+pr;
  if(S.blowerOn&&S.fan!=="on")return S.fctl==="pipe"?`Call over. The pipe aquastat keeps the blower running until the coil water is down to ${V.fdon-10}°F.`:`Call over. The blower takes the last heat out of the coil for ${s(S.off)} more.`;
  return S.mode!=="heat"?"The thermostat is off.":S.fan==="on"&&S.blowerOn?"Fan set to on: the blower runs without heat.":"The house is warm enough. The system waits for a call."+pr},
 state:S=>S.dead?"failed":!S.calling?(S.blowerOn?"blower off delay":S.pump?"pump runs, no call":"standby"):S.zv<.95?(S.tm>4&&S.zv<.02?"valve not moving":"valve opening"):!S.es?"valve open, no end switch":!S.blowerOn?(S.gpm<.05?"no water flow":S.sensHot?"coil hot, no blower":"waiting for hot water"):"heating",
 look(S,F,V,ms,o={}){const wq=500*S.gpm*(S.ewt-S.lwt);return Object.assign(HA.look.house({out:V.out,room:S.Troom,set:V.set,call:S.calling,sup:S.Tsup,ret:S.Troom,air:S.blowerOn,dash:S.aoff||0,co:0,labels:o.labels}),
  HA.look.ahu({fire:S.fire,dhot:S.vh,Tb:S.Tb,Twc:S.Twc,ewt:S.ewt,lwt:S.lwt,gpm:S.gpm,wdash:S.woff||0,pump:S.pump,ispin:S.iang||0,zv:Math.max(S.zv,S.manual?1:0),lever:S.manual,es:S.es,psi:S.psi,relief:S.relief&&ms%700<450,puddle:S.puddle>0,tankBad:F.wlog,slime:F.strainer,fillShut:F.lowP,
   colds:S.air>.3,bub:S.air>.3&&(!S.pump||ms%900<650),fins:F.coilDirty,split:F.freeze,dirt:F.afilter,cap:F.bcap,ang:S.ang||0,air:S.blowerOn,dash:S.aoff||0,Tsup:S.Tsup,ret:S.Troom,led:S.calling&&ms%1000<600,sensOn:S.sens,cfm:S.cfm,btw:wq,bta:1.08*S.cfm*(S.Tsup-S.Troom)}))},
 spin(S,F,dt){if(S.blowerOn)S.ang=((S.ang||0)+dt*(F.bcap?300:800))%360;if(S.pump)S.iang=((S.iang||0)+dt*900)%360;S.woff=((S.woff||0)-dt*(S.gpm>0?6+S.gpm*6:0))%4800;S.aoff=((S.aoff||0)-dt*30)%4800}};
