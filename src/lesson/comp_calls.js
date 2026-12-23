/* ============ Carlyle 06D service calls on the bench: twelve faults, each one answered only with the reading that proves it ============ */
C6.CAUSE={dreed:"Discharge valves leaking",gasket:"Head gasket blown between suction and discharge",sreed:"Broken suction valve on one head",coil:"Unloader held open by its control",wear:"Worn oil pump or bearings",flood:"Liquid coming back from the evaporator",heater:"Dead crankcase heater",sw:"Bad oil safety switch",oil:"Low on oil",cond:"Condenser can't get rid of its heat",phase:"Contactor pole burned open",ground:"Grounded motor winding"};
/* what you find when you walk over to something that isn't on the compressor */
C6.LOOK={cond:["Condenser",S=>S.f==="cond"?"The coil is matted with cottonwood fluff. You can't see light through it. Both fans run.":"Coil clean, both fans running."],
 evap:["Evaporator",S=>S.f==="flood"?"The TXV bulb is hanging loose, its strap broken. It feels the warm air of the box and holds the valve wide open.":"Coil clear of ice, fans running, TXV bulb strapped tight and insulated."],
 cont:["Contactor",S=>S.f==="phase"?"208 V between all three line terminals. On the load side only T1 to T2 reads 208 V. The third pole is burned black.":S.f==="ground"?"All three poles are good. There is a fresh burn mark from the last time it closed.":"208 V in and 208 V out on all three poles."]};
const c6R=S=>S.pdR||{};
/* say: the complaint. st: how the bench starts. need: [[any one of these checks], what is still missing]. why(S), fix: [[text, right?, why not]] */
C6.CALLS=[
 {f:"dreed",say:"Walk-in freezer, R-404A. It used to hold -10°F. Now it sits at 12°F and the compressor never shuts off.",st:{box:12,amb:88},
  need:[[["pd"],"Low capacity can be the valves, a gasket, or a head that isn't pumping. The pump-down test sorts that out: shut the suction valve, let it pull down, stop it, and watch the discharge gauge."],[["hf"],"Which head? Take a temperature on both."],[["hr"],"Which head? Take a temperature on both."]],
  why:S=>`Stopped, the discharge side lost ${K.f0(c6R(S).first)} psi in the first half minute and then <b>${K.f1(c6R(S).rate)} psi in the next minute</b>. The limit is 3. The far head runs hotter than the near one, so that's the one to open first. A blown gasket would have kept the crankcase from pulling into a vacuum at all.`,
  fix:[["Pull the far head, replace the valve plate assembly and gaskets",1],["Replace the compressor",0,"Valve plates and gaskets are field service on this machine. Open it first."],["Add refrigerant",0,"Suction is up, not down. It isn't short of gas."]]},
 {f:"gasket",say:"Freezer box at 14°F and climbing. The unit hasn't cycled off since yesterday.",st:{box:14,amb:86},
  need:[[["pd"],"Test it: shut the suction valve, see how far it pulls down, stop it, and watch both gauges."],[["hf"],"Take a temperature on both heads before you decide."],[["hr"],"Take a temperature on both heads before you decide."]],
  why:S=>`With the suction valve shut it never got below ${CS.psi(c6R(S).low)}: hot gas was coming back as fast as the pistons moved it. Once it stopped, the two sides ran together at ${K.f0(c6R(S).rate)} psi a minute. The near head is far hotter than the other one, so the leak is under that head.`,
  fix:[["Pull the near head, check it for warping, fit new gaskets",1],["Retighten the head screws",0,"A gasket that has burned through doesn't seal again."],["Replace the expansion valve",0,"The valve isn't the one letting hot gas back."]]},
 {f:"sreed",say:"Freezer has been creeping up for a week, 6°F this morning. No noise and no alarms.",st:{box:6,amb:84},
  need:[[["pd"],"First find out if the discharge valves hold: do the pump-down test."],[["hr"],"The discharge side holds. So is every cylinder working? Take a temperature on both heads."],[["hf"],"Take a temperature on both heads and compare."]],
  why:S=>`The discharge side held: only ${K.f1(c6R(S).rate)} psi in the minute, so the discharge valves and gaskets are good. But the far head is at ${K.f0(S.hr)}°F, hardly warmer than the gas coming in. Those cylinders draw gas in and push it right back out the suction side.`,
  fix:[["Pull the far head and plate and look at the suction valves",1],["Nothing, it passed the valve test",0,"The test only tells you about the discharge valves and gaskets. A head that stays cool isn't pumping."],["Replace the unloader coil",0,"The unloader is on the other head."]]},
 {f:"coil",say:"Box hangs at 2°F and won't go lower. It runs quietly and the pressures hold steady.",st:{box:2,amb:85,coil:1},
  need:[[["hf"],"Compare the two heads."],[["coil"],"That head isn't pumping. Something might be telling it not to: check for voltage at the unloader coil."]],
  why:()=>"The near head is cool, and there are 120 V on its unloader coil with the box 12°F too warm. An energized coil means unloaded, so half the compressor is parked. Pull the coil and that head goes back to work.",
  fix:[["Find out why the control keeps calling for unloading",1],["Replace the unloader valve",0,"The valve is doing what the voltage tells it to."],["Replace the valve plate on that head",0,"Pull the coil and the head comes back. The valves are fine."]]},
 {f:"wear",say:"The oil safety switch has been reset twice this week.",st:{wear:.95,box:-6,amb:80},
  need:[[["tap"],"Work out the net oil pressure: oil pump gauge minus suction gauge."],[["glass"],"Low pressure, yes. Is there oil in it, and is it foaming? Look at the sight glass."]],
  why:S=>`Net oil pressure is only ${K.f0(S.net||5)} psi, with clear oil at half a glass and no foam. The pump has oil to work with and still can't build pressure, because it runs out through worn clearances.`,
  fix:[["Replace the pump end bearing head (pump and bearing in one)",1],["Add a pint of oil",0,"The glass is already half full. More oil won't close a worn clearance."],["Jump out the oil switch until parts come in",0,"Then nothing stops it when the bearings let go."]]},
 {f:"flood",say:"Tripped on oil again. The last tech added oil and left.",st:{sh:1,dil:.42,foam:.5,lvl:.62,box:-7,amb:82},
  need:[[["sucl"],"Measure superheat at the compressor."],[["glass","heat"],"What is it doing to the oil? Look at the sight glass or feel the crankcase."],[["evap"],"So liquid is coming back. Go and see why at the evaporator."]],
  why:S=>`Superheat at the compressor is ${K.f0(S.sh)}°F and the crankcase is cold and sweating. Liquid washes into the oil and boils out of it as foam, and a pump can't build pressure on foam. The TXV bulb was hanging loose, so the valve stayed wide open.`,
  fix:[["Strap and insulate the bulb, then recheck superheat",1],["Replace the oil pump",0,"The pump is fine. It's being fed foam."],["Leave the crankcase heater on all the time",0,"The heater is there for the off cycle. It can't boil off liquid that keeps coming."]]},
 {f:"heater",say:"Trips on oil first thing every Monday. After a few resets it runs fine all week.",st:{on:0,htOk:0,dil:.6,tOff:18e4,box:20,amb:70},
  need:[[["heat"],"It only happens after a long shutdown. What is supposed to look after the oil while it's off?"],[["glass","tap"],"Start it and watch what the oil does."]],
  why:()=>"The heater is cold and draws nothing. Over the weekend refrigerant settles in the oil. At start-up the crankcase pressure drops, it all boils out as foam, and there's no net oil pressure for the first minutes.",
  fix:[["Replace the heater and let it warm the oil before you start it",1],["Set the oil switch to wait longer",0,"Then it runs without oil for longer."],["Add oil",0,"There's plenty of oil. It's full of refrigerant."]]},
 {f:"sw",say:"Trips on oil two minutes after every start, all day long.",st:{box:-4,amb:83,on:0},
  need:[[["tap"],"Start it and work out the net oil pressure."],[["ops"],"Look at the switch while it runs. Is it doing what the oil pressure says?"]],
  why:S=>`Net oil pressure is a healthy ${K.f0(S.run?S.net:22)} psi. The switch should stop counting once it sees 8 to 11 psi, and it counts to 120 seconds anyway.`,
  fix:[["Replace the oil safety switch",1],["Replace the bearing head",0,"22 psi net says pump and bearings are fine."],["Bypass the switch for good",0,"The next time it's real, nothing stops it."]]},
 {f:"oil",say:"New piping went in last month. It tripped on oil yesterday and again today.",st:{lvl:0,box:-5,amb:80},
  need:[[["glass"],"Look at the sight glass."]],
  why:()=>"There's no oil in the glass, so the pump is pulling gas. A compressor doesn't use oil up: it's sitting out in the new piping, or it leaked out. Look for risers sized too big to carry oil back, missing traps, or an oily joint.",
  fix:[["Find where the oil went and fix that, then top up with the same oil",1],["Fill it to the top of the glass",0,"When the rest comes back there's too much, and the pistons start pushing oil."],["Replace the oil pump",0,"It can't pump what isn't there."]]},
 {f:"cond",say:"Freezer alarm this afternoon. Somebody pushed a reset and it has run since.",st:{td:50,box:-2,amb:95},
  need:[[["cond"],"Head pressure is high for the weather. Go and look at the condenser."]],
  why:S=>`${K.f0(CS.g(S.Pd))} psig is ${K.f0(CS.T(S.Pd))}°F condensing on a ${S.amb}°F day. The coil can't breathe, so the heat stays in the refrigerant until the high-pressure switch opens. Nothing is wrong with the compressor.`,
  fix:[["Clean the coil and recheck head pressure",1],["Set the high-pressure switch higher",0,"It's the only thing that stopped it in time."],["Recover some refrigerant",0,"The charge was fine before the coil plugged up."]]},
 {f:"phase",say:"It hums for a few seconds and quits. A few minutes later it tries again.",st:{on:1,box:30,amb:75,cold:1},
  need:[[["tbA"],"Clamp the three motor leads while it tries to start."],[["cont"],"One lead carries nothing. Is that the motor or what feeds it? Check the contactor."]],
  why:()=>"No current on T3 and no voltage leaving the third contactor pole. A 3-phase motor can't start on two legs: it hums and pulls locked rotor amps until the overload opens.",
  fix:[["Replace the contactor and check why it burned",1],["Replace the compressor",0,"The windings test good. The motor never got its third leg."],["Fit a hard start kit",0,"Those are for single-phase motors."]]},
 {f:"ground",say:"The breaker trips the instant you turn it on.",st:{on:0,box:34,amb:78,cold:1},
  need:[[["tbO"],"Leave the breaker off, lock it out, and test the motor at the terminal box."]],
  why:()=>"T2 reads 0.3 Ω to the shell. A good winding reads open: many megohms to the case. The insulation is gone and the winding touches iron.",
  fix:[["Leave it off, test the oil for acid, and plan a burnout changeout",1],["Reset it and try once more",0,"Every try burns more oil and varnish into the system."],["Fit a bigger breaker",0,"The breaker is doing its job."]]}];
C6.callOf=f=>C6.CALLS.find(c=>c.f===f);
/* one call. opts.say replaces the complaint, opts.causes limits the list. Returns a Practice task: {t, intro, mount(el, done)} */
C6.callTask=(f,o={})=>{const c=C6.callOf(f);return {t:o.t||"Service call",intro:o.intro||c.say,call:c,mount(el,done){
 const pre=K.uid("cl")+"_",causes=(o.causes||Object.keys(C6.CAUSE)).map(k=>[k,C6.CAUSE[k]]),fx=K.shuffle?K.shuffle(c.fix.map((x,i)=>i)):c.fix.map((x,i)=>i).sort(()=>Math.random()-.5);let R,solved=0,got="";
 el.innerHTML=`<div class="c6Bn"></div><div class="lsTwo" style="margin-top:12px"><div class="group"><h3>What you've found</h3><div class="c6Fd"><p class="note">Tap parts and gauges on the drawing. What you read lands here.</p></div></div>
  <div class="group"><h3>Your answer</h3><label class="lsPick">What's wrong? <select class="c6Pk"><option value="">Choose...</option>${causes.map(([k,t])=>`<option value="${k}">${t}</option>`).join("")}</select></label><div class="btns"><button type="button" class="btn blue c6Ck">Check</button></div><div class="c6Rs" aria-live="polite"></div></div></div>`;
 const q=s=>el.querySelector(s);
 R=C6.bench({pre,init:()=>{const S=CS.fresh({f,...c.st});S.spd=1;S.quiz=1;S.seen={};S.looked={};return S},
  groups:S=>[...C6.G1(S,{pull:1,heater:false}),["Go and look at",Object.entries(C6.LOOK).map(([k,x])=>["L"+k,x[0],{on:!!S.looked[k]}])]],
  act:(k,S)=>{if(k[0]==="L"&&C6.LOOK[k.slice(1)]){const j=k.slice(1);S.looked[j]=1;S.ev[j]=1;S.seen[j]=C6.LOOK[j][1](S);return}C6.act(k,S)},
  after:S=>{const T=Object.entries(S.seen).reverse(),nm=k=>C6.MEAS[k]?C6.MEAS[k].n:C6.LOOK[k][0],pd=S.pdR,h=(pd?`<p class="c6It"><b>Pump-down test.</b> Pulled down to ${CS.psi(pd.low)}. After the stop: ${K.f0(pd.first)} psi lost in the first 30 seconds, ${K.f1(pd.rate)} psi in the next minute.</p>`:"")+T.map(([k,t])=>`<p class="c6It"><b>${nm(k)}.</b> ${t}</p>`).join("");if(h&&h!==got){got=h;q(".c6Fd").innerHTML=h}}});
 R.mount(q(".c6Bn"));const A=this.api=R.run.api;
 /* the site's own test plays a call: numbers are seconds, "L.." is a look, the rest is a tap or a button */
 this.play=l=>{A.S.spd=0;l.forEach(x=>typeof x==="number"?CS.step(A.S,x):x[0]==="L"?R.run.act(x,A.S):C6.MEAS[x]?C6.tapped(x,A.S):C6.act(x,A.S));A.upd()};
 const Sx=()=>R.run.api.S,miss=()=>c.need.find(([ks])=>!ks.some(k=>Sx().ev[k]));
 q(".c6Ck").addEventListener("click",()=>{const v=q(".c6Pk").value,r=q(".c6Rs"),m=miss();if(!v){r.innerHTML=`<p class="lsRes mid">Pick a cause first.</p>`;return}
  if(v!==f){r.innerHTML=`<p class="lsRes no">Your readings don't show that. ${m?m[1]:"Go through what you've found once more."}</p>`;return}
  if(m){r.innerHTML=`<p class="lsRes mid">You may be right, but you haven't proved it yet. ${m[1]}</p>`;return}
  r.innerHTML=`<p class="lsRes ok"><b>${C6.CAUSE[f]}.</b> ${c.why(Sx())}</p><h3 style="margin:10px 0 6px">What do you do about it?</h3><div class="c6Fx">${fx.map(i=>`<button type="button" class="btn" data-fx="${i}">${c.fix[i][0]}</button>`).join("")}</div><div class="c6Fr"></div>`});
 el.addEventListener("click",e=>{const b=e.target.closest("[data-fx]");if(!b)return;const x=c.fix[+b.dataset.fx];b.setAttribute("aria-pressed","true");q(".c6Fr").innerHTML=`<p class="lsRes ${x[1]?"ok":"no"}">${x[1]?"That's the repair. Then run it and check every reading again.":x[2]}</p>`;if(x[1]&&!solved){solved=1;done(true)}})}}};
if(!document.getElementById("c6cCss")){const st=document.createElement("style");st.id="c6cCss";st.textContent=`.c6It{margin:0;padding:8px 10px;border-left:3px solid var(--brass);background:var(--paper);border-radius:4px;color:var(--ink)!important;font-size:14px!important;line-height:1.4}.c6Fd{display:grid;gap:6px;max-height:300px;overflow:auto}.c6Fx{display:grid;gap:8px}.c6Fx .btn{text-align:left;text-transform:none;letter-spacing:.01em;white-space:normal;height:auto;min-height:44px;line-height:1.3;padding:9px 12px}.c6Rs{display:grid;gap:8px;margin-top:10px}.c6Rs p,.c6Fr p{margin:0}`;document.head.appendChild(st)}
