/* ============ Lesson: Common drive faults ============ */
(()=>{
const R=Math.round,vA=x=>x.toFixed(x<9.95?2:1)+" A",vf=W=>W.M.B.key("vf").st,wide=()=>WL.wide(),SPOT=()=>wide()?null:[20,302,380,300];
/* another machine on the bench, looked at from the same place */
const swap=(W,B,sp)=>{W.S.speed=sp||W.o.sp||1;W.set(B,{keep:true})};
/* the three leads of the motor: off is the end that hangs loose, "a" at the drive, "b" at the motor, "" none */
const leads=B=>["1","2","3"].map(n=>WX.mWire(B,"vf.T"+n,"mo.T"+n)),loose=(B,e)=>{leads(B).forEach(w=>{if(e)w.off=e;else delete w.off});B.changed()};
/* the power is off and the capacitors are empty */
const safe=B=>!B.key("di").st.on&&!B.key("vf").st.pw&&B.key("vf").st.vdc<50;
const wait5=W=>{const B=W.M.B;if(B.key("di").st.on){W.BN.say("As long as the disconnect is closed, waiting doesn't change anything.");return}for(let i=0;i<300;i++)B.run(1);W.BN.live()};
/* the buttons of these steps depend on the machine: they are written again when it has changed */
const signs=(W,...l)=>{const k=[...l,W.M.B.key("di").st.on,safe(W.M.B)].join();if(W.sig!==k){W.sig=k;W.redo()}};
/* how often a key has been pressed since this machine is there */
const keys=(W,k)=>W.M.acts.filter(q=>q.a&&q.a.k==="key"&&q.a.key===k).length;

/* ---------- 1: three fans ---------- */
const FRZ={p:"fz fstat 770 170 Freezestat",w:"vf.DG vf.DCOM wh\nvf.P24 fz.1 rd\nfz.2 vf.DI4 bl",s:"mo 10 940,fz 310 965"};
const fanNo=n=>{const B=ML.drive({wide:true,more:{...FRZ,st:{fz:{open:n===2}}},vf:{mode:"hand",hr:45,d4:"lock",acc:5},di:n===1?{b1:true,b2:true}:{}});if(n===3)WX.mWire(B,"vf.T2","mo.T2").off="b";B.changed();B.run(n===3?50:8);B.msgs=[];return B};
const three=WL.step({t:"Dark, waiting, or tripped?",h:520,low:.5,near:true,fns:"v",fn:"v",make:()=>fanNo(1),spot:SPOT,spots:ML.dsp,start(W){W.no=1;W.fans={1:W.M.B}},
 body:"<p>A drive that doesn't run its motor shows you one of three pictures. So look at its display before you touch anything.</p><p><b>Dark:</b> it gets no volts, or its electronics have died. <b>It waits:</b> nothing in it is broken. It stands in Off, nobody calls, or a safety switch is open. <b>Tripped:</b> it has stopped to save itself or the motor, and a code says what it felt.</p>",
 mathT:"When it runs, and still something is wrong",math:"<p>There's a fourth picture: the display says 45 Hz and no fault, but no air comes. The belt is off, the fan turns backward, a damper is shut. A drive feels only volts and amps, so it has no code for that.</p><p>Look at its amps. Far fewer than on other days means the motor has nothing to do.</p>",
 btns:W=>[1,2,3].map(n=>["f"+n,"Fan "+n,W.no===n]),press(k,W){const n=+k[1];if(n===W.no)return;W.fans[W.no]=W.M.B;W.no=n;swap(W,W.fans[n]=W.fans[n]||fanNo(n))},
 todo:[["Three fans stand still. This is <b>Fan 1</b>, and its display is dark. Does it get any volts? Read from <b>L1</b> to <b>L2</b> at the drive.",W=>W.no===1&&!!W.got("v","vf.L1","vf.L2",r=>r.x<30),["v vf.L1 vf.L2"]],
  ["0 V, so the drive isn't to blame.||Go one step back toward the panel: <b>L1</b> to <b>L2</b> at the disconnect, above its fuses.",W=>W.no===1&&!!W.got("v","di.L1","di.L2",r=>r.x>400),["v di.L1 di.L2"]],
  ["480 V above, nothing below: fuses have blown, and at least two of them. With only one gone the display would still be lit.||Now <b>Fan 2</b>. Its display is lit and says <b>Start interlock 1</b>: a safety switch has opened, and the drive waits for it. Press that <b>switch</b>.",W=>W.no===2&&WL.card("fz")(W),["btn:f2","part:fz"]],
  ["It's the freezestat, and its red button has popped out. The drive is fine.||Find out why it got so cold before you go on. Here the coil is warm again, so push its <b>reset button</b>.",W=>W.no===2&&!!vf(W).run,["do fz 0"]],
  ["The 24 V are back at DI4, and the fan starts by itself.||Now <b>Fan 3</b>. A red light and a code: it has tripped. Press the drive, then <b>Reset</b> on its keypad, and see if it holds.",W=>W.no===3&&vf(W).log.length>1&&!!vf(W).flt,["btn:f3","key vf s2","wait 4"]]],
 end:"It comes right back: <b>3381 Output phase loss</b>. A lead of the motor has come loose, and no Reset puts it back on. So there are three jobs: <b>dark</b>, follow the 480 V. <b>Waiting</b>, follow the 24 V. <b>Tripped</b>, go where the code points."});

/* ---------- 2: the fault log ---------- */
const found=()=>{const B=ML.drive({wide:true,vf:{mode:"off",hr:60,acc:5,dec:8,ovc:"off"},run:6});WX.vTrip(B,"3210",47,846);WX.vLog(B,[[14,"3210",47,846],[38,"3210",48,844],[62,"3210",47,845]]);B.changed();return B};
const log=WL.step({t:"Read the log before you press Reset",h:520,low:.5,meter:false,make:found,spot:SPOT,spots:ML.dsp,
 body:"<p>Reset wipes the code off the display, and the fan runs again. That feels like a repair. But nothing has changed, and when it trips the next time you know no more than now.</p><p>The drive keeps a <b>fault log</b>: its last codes, and with each of them the <b>Hz</b> and the <b>volts of the DC bus</b> at that moment. They tell you what the drive was doing when it happened.</p>",
 mathT:"What else belongs on your note",math:"<p>The day and the time. Real drives store them with every code. Always in the evening, always on hot days, always when the big compressor starts: that's half of the answer.</p><p>Take a picture of the log. Some people clear it when they're done, and then the next one starts from nothing.</p>",
 todo:[["Every morning this fan is found tripped. Somebody presses Reset, and it runs all day. Not today. Press the <b>drive</b> to get at its keypad. Press <b>Hide</b>, then go to <b>Menu</b>, <b>Diagnostics</b>, <b>Fault log</b>.",W=>WX.kpAt(W.M.B.key("vf"))==="flog",["key vf s1 s2 down down s2 down down down s2"]],
  ["Three times <b>3210 DC link overvoltage</b>, and always near <b>47 Hz</b>. But this fan runs at 60 Hz all day. So when does it trip? Try it out.||Press <b>Back</b>, open <b>Active faults</b>, and press <b>Reset</b>.",W=>!vf(W).flt,["key vf s1 up up up s2 s2"]],
  ["||Now press <b>Hand</b> and let it run up to 60 Hz.",W=>!!vf(W).run&&vf(W).hz>59.5,["key vf hand","hz vf 60"]],
  ["It went past 47 Hz on its way up, and nothing happened. At 60 Hz it runs without trouble, too.||So stop it, as the building does every evening: press <b>Off</b>.",W=>vf(W).flt==="3210"&&vf(W).log.length>3,["key vf off","wait 4"]]],
 end:"There it is, at 47 Hz again: it trips while it <b>slows down</b>. That's why it runs all day, and why nobody has seen it happen. The code alone doesn't tell you that. The Hz next to it do."});

/* ---------- 3: slowing down too fast ---------- */
const STOP={on:B=>B.key("vf").st.mode==="off",T:45,step:6,q:{v:B=>B.key("vf").st.vdc,n:B=>Math.abs(B.key("mo").st.w||0)*1800}};
const stopper=(o,from)=>{const B=TL.log(ML.drive({wide:true,vf:{mode:"hand",hr:60,acc:4,dec:8,ovc:"off",...o},run:25}),STOP);return from?TL.carry(from,B):B};
const stood=W=>{const s=vf(W);return s.mode==="off"&&!s.flt&&!s.run};
/* which way the power goes, as a broad arrow beside the motor leads */
const power=W=>{const s=vf(W),k=s.run?s.kw:0,back=k<-.05,w=wide(),[x,y]=w?[820,190]:[66,1000],s1=(Math.abs(k)<.95?Math.abs(k).toFixed(2):Math.abs(k).toFixed(1))+" kW",c=back?["var(--bad)","#fff"]:["#ffd257","#2a1d00"],t=(X,Y,q,z)=>`<text x="${X}" y="${Y}" style="font:700 ${z}px var(--display),sans-serif;text-anchor:middle;fill:${w?c[1]:"var(--ink)"}">${q}</text>`;
 TL.over(W,Math.abs(k)<=.05?"":`<g pointer-events="none"><path transform="translate(${x} ${y}) rotate(${(w?0:90)+(back?180:0)}) scale(${w?1:.62})" d="M-150 -34H62V-66L150 0L62 66V34H-150Z" fill="${c[0]}" stroke="#14181a" stroke-width="2" stroke-linejoin="round"/>${w?t(x+(back?20:-20),y+8,back?s1+" comes back":s1+" to the motor",24):t(x,y+118,s1,19)+t(x,y+137,back?"comes back":"to the motor",15)}</g>`)};
const decel=WL.step({t:"3210: it slows down too fast",h:396,low:.5,near:true,sp:3,meter:false,make:()=>stopper(),spot:()=>wide()?null:[0,826,430,320],spots:ML.dsp,each:power,
 body:"<p>The wheel of a fan is heavy. When the drive lowers its Hz faster than the wheel wants to slow down, the wheel drives the <b>motor</b>, and the motor makes power. That power flows back through the drive into the <b>DC bus</b>. It can't get out to the line, because the diodes in front let it through only one way.</p><p>So the volts climb. At <b>840 V</b> this drive lets go, to save its capacitors. The code is <b>3210 DC link overvoltage</b>.</p>",
 mathT:"A motor that makes power",math:"<p>A motor takes power as long as its rotor turns a little slower than its field. When the Hz fall and the rotor is suddenly the faster one, it works the other way round: a generator.</p><p>Machines that have to stop fast get a <b>brake resistor</b>, which turns this power into heat. A fan has no hurry and doesn't need one.</p><p>And <b>3210</b> at full speed? Then it isn't the ramp. The volts of the line are too high.</p>",
 btns:W=>{const s=vf(W);return [["go",s.mode==="hand"?"Stop the fan":"Run it again",s.mode==="hand"?"go":undefined],["-","Deceleration time"],["d8","8 s",s.dec===8],["d30","30 s",s.dec===30],["-","Overvoltage control"],["ooff","Off",s.ovc==="off"],["oon","On",s.ovc==="on"]]},
 press(k,W){const s=vf(W),o={dec:s.dec,ovc:s.ovc};if(k==="go"&&s.mode==="hand"){ML.key(W,"off");return}if(k[0]==="d")o.dec=+k.slice(1);if(k[0]==="o")o.ovc=k.slice(1);swap(W,stopper(o,W.M.B));if(k!=="go")W.BN.say("Set. The fan runs at 60 Hz again.")},up:k=>k==="go",
 under:W=>TL.pair(W,{title:"DC BUS IN VOLTS",T:45,unit:"s",lo:600,Y:880,yt:[600,700,800],lines:[["v","var(--lsA)",""]],vf:v=>R(v)+" V",line:[840,"840 V: it trips"],old:true,h:150,left:42},{title:"SPEED OF THE FAN IN rpm",T:45,unit:"s",Y:1900,yt:[0,900,1800],lines:[["n","var(--lsB)",""]],vf:v=>R(v/10)*10+" rpm",old:true,h:150,left:46}),
 todo:[["Your fan from before, still set to slow down in <b>8 s</b>. Time runs three times faster here. Press <b>Stop the fan</b> and watch the DC bus.",W=>vf(W).flt==="3210",["btn:go","wait 3"]],
  ["From 652 to 840 V in two seconds, and it has tripped. Now the fan coasts, and by itself it needs 38 s.||So give it more time: set <b>30 s</b>, and stop it again.",W=>vf(W).dec===30&&stood(W),["btn:d30","btn:go","bwait 32"]],
  ["It stands still after 30 s, and the bus hardly moved.||There's a second cure. Go back to <b>8 s</b>, switch the <b>overvoltage control</b> on, and stop it.",W=>vf(W).dec===8&&vf(W).ovc==="on"&&stood(W),["btn:d8","btn:oon","btn:go","bwait 16"]]],
 end:"14 s in place of 8: each time the bus gets too high, the drive stops slowing down for a moment. Both cures are good. The third is the setting <b>Coast</b>: the drive just lets go of the fan. None of them costs a part."});

/* ---------- 4: too many amps ----------
 W.rows what each case has done: [seconds until it tripped, the most amps, Hz, code], W.no the case that is there */
const CASE=[null,{n:"Wires touch",f:B=>{leads(B)[0].sh=leads(B)[1].id}},{n:"Ramp of 1 s",vf:{acc:1}},{n:"Wheel stuck",mo:{stuck:true},sp:3},{n:"Too much load",mo:{fx:2.15},sp:10}];
const amps4=n=>{const c=CASE[n],B=ML.drive({wide:true,vf:{mode:"off",hr:60,acc:5,...c.vf},mo:c.mo,run:5});if(c.f)c.f(B);B.changed();return B};
const start4=(W,n)=>{const B=amps4(n),r={t:null,a:0};W.no=n;swap(W,B,CASE[n].sp);B.each=()=>{const s=B.key("vf").st;if(s.run&&r.t===null)r.t=B.simT;r.a=Math.max(r.a,s.i||0);if(s.flt&&!r.end){r.end=true;W.rows[n]=[B.simT-r.t,n===4?W.a4||17.7:r.a,s.log[0][2],s.flt]}return false};B.after(1,C=>{C.key("vf").st.mode="hand";C.changed()})};
const many=WL.step({t:"Too many amps: how long does it wait?",h:400,low:.5,near:true,fns:"a",fn:"a",hum:true,make:()=>amps4(4),spot:()=>wide()?null:[0,826,430,320],spots:ML.dsp,start(W){W.no=0;W.rows={}},
 body:"<p>Four codes stand for too many amps. What tells them apart is <b>how many</b> there are, and how long the drive puts up with them. With a dead short it doesn't wait at all. With a little too much it waits for minutes, just like an <b>overload relay</b>.</p><p>So ask two questions: how long after the start did it trip, and at how many Hz?</p>",
 mathT:"How it knows that the motor is hot",math:"<p>It doesn't. Most drives have no feeler in the motor. They measure the amps, count how long they last, and work out how warm the winding must be by now.</p><p>For that they need the <b>amps of the nameplate</b>. Type in too few, and a healthy motor trips the drive. Type in too many, and the drive looks on while the motor burns.</p>",
 btns:W=>[...[1,2,3,4].map(n=>["c"+n,`${n} ${CASE[n].n}`,W.no===n]),...((W.rows||{})[3]&&!W.ok?[["-","Number 4 trips"],["g0","at once",W.g==="g0"],["g1","after 20 s",W.g==="g1"],["g2","after minutes",W.g==="g2"]]:[])],
 press(k,W){if(k[0]==="g"){W.g=k;W.ok=k==="g2";W.BN.say(W.ok?"Yes. It isn't much too much, but it is for good.":k==="g0"?"At once it trips only when the amps shoot up out of all bounds.":"That was a wheel that didn't turn at all. This one turns.",W.ok?"ok":"");return}start4(W,+k[1])},up:k=>k[0]==="c",
 each(W){const r=W.no===4&&WL.amp(W,"vf.T1","mo.T1",q=>q.x>13);if(r)W.a4=r.x},
 under:W=>TL.tab(["","It waits","Amps","At","Code"],[1,2,3,4].map(n=>{const r=(W.rows||{})[n];return [`${n} ${CASE[n].n}`,...(r?[r[0]<.1?"not at all":TL.clock(r[0]),R(r[1])+" A",R(r[2])+" Hz",r[3]]:[])]}),(W.no||0)-1),
 todo:[["The first drive gets a motor whose <b>two wires</b> have rubbed through and touch each other. Press <b>1</b>, and it starts.",W=>!!W.rows[1],["btn:c1","wait 2"]],
  ["<b>2340 Short circuit</b>, before the shaft has moved.||The next motor is fine. But somebody wanted a quick fan and has set the acceleration time to <b>1 s</b>. Press <b>2</b>.",W=>!!W.rows[2],["btn:c2","wait 3"]],
  [W=>`<b>2310 Overcurrent</b> at ${R(((W.rows||{})[2]||[0,0,18])[2])} Hz: the heavy wheel can't follow, and the motor takes three times its amps.||On the third fan something has jammed the <b>wheel</b>. Press <b>3</b>.`,W=>!!W.rows[3],["btn:c3","bwait 23"]],
  ["<b>7121 Motor stall</b>: the drive has pushed with all it may, and after 20 s it gives up.||On the last fan somebody has put on other pulleys. It turns, but too fast. When will it trip? Press your guess.",W=>!!W.ok,["btn:g2"]],
  ["||Find out: press <b>4</b>, and clamp the wire at <b>T1</b> while you wait. Time runs ten times faster.",W=>!!W.rows[4]&&!!WL.amp(W,"vf.T1","mo.T1",q=>q.x>13),["btn:c4","wait 2","a vf.T1 mo.T1","bwait 150","bwait 20"]]],
 end:W=>`${W.a4?vA(W.a4):"17.7 A"}, and the nameplate allows 12.3 A. For 2310 that's not enough, but after three minutes the winding would be too hot: <b>7122 Motor overload</b>. At once, look for a short. While it speeds up, look at the ramp. After minutes, look at the load.`});

/* ---------- 5: a leg is gone ----------
 W.part 1 in front of the drive, 2 behind it. W.leg which one, W.ok its answer, W.t when it happened */
const P3=[["1","2"],["2","3"],["1","3"]],pairs=W=>{const f=W.part===2?"o":"v",q=W.part===2?"T":"L";return P3.map(([a,b])=>W.got(f,"vf."+q+a,"vf."+q+b,r=>r.t>=W.t&&(W.part!==2||safe(W.M.B))))};
/* all three pairs are measured, and the answer is still open */
const asks=W=>!!W.part&&!W.done[W.part]&&pairs(W).every(r=>r);
const legs=WL.step({t:"A leg is gone: in front or behind?",h:420,low:.5,near:true,fns:"v o",fn:"v",make:()=>ML.drive({wide:true,vf:{mode:"hand",hr:60,acc:4},run:25}),spot:()=>wide()?null:[20,600,380,300],spots:ML.dsp,start(W){W.part=0;W.done={};W.tab={}},
 body:"<p>Three legs go into a drive, and three come out. Both sides have a code of their own. <b>Input</b> phase loss is in front: a fuse, a blade, a loose lug. <b>Output</b> phase loss is behind: a wire, the conduit box, the motor.</p><p>The code tells you the side. Which of the three it is, the meter tells you.</p>",
 mathT:"Why a lost fuse can go unnoticed",math:"<p>The drive doesn't look at the legs. It feels the DC bus swing. With little load two legs are enough to keep the bus full: this fan runs on with a blown fuse as long as it stays below about 45 Hz.</p><p>So the fuse may blow at night, and the drive trips on the next hot afternoon, when the fan has to work hard.</p>",
 each:W=>signs(W,asks(W)),
 btns:W=>{const B=W.M.B,p=W.part,ask=asks(W);return [["p1","Blow a fuse",p===1],["p2","Break a motor lead",p===2],...(p===2&&!B.key("di").st.on&&!safe(B)?[["wait","Wait 5 minutes","go"]]:[]),...(ask?[["-",p===1?"The lost leg is":"The broken lead is"],...[1,2,3].map(n=>["n"+n,(p===1?"L":"T")+n,W.g===n])]:[])]},
 press(k,W){if(k==="wait")return wait5(W);if(k[0]==="n"){const n=+k[1],q=W.part===1?"L":"T";W.g=n;if(n===W.leg){W.done[W.part]=true;W.BN.say(`Yes: every pair with ${q}${n} is off, and the one without it is good.`,"ok")}else W.BN.say(`${q}${n} is one of the two in the pair that's good.`);return}
  const p=+k[1];let l;do l=1+Math.floor(Math.random()*3);while(l===W.leg);W.part=p;W.leg=l;W.g=0;swap(W,ML.drive({wide:true,vf:{mode:"hand",hr:60,acc:4},run:25}));const B=W.M.B;W.t=B.simT;if(p===1)B.key("di").st["b"+l]=true;else leads(B)[l-1].open=true;B.changed()},
 under(W){const v=W.tab||{};if(W.part)pairs(W).forEach((r,i)=>{if(r)(v[W.part]=v[W.part]||[])[i]=W.part===1?R(r.x)+" V":r.x===Infinity?"OL":r.x.toFixed(1)+" Ω"});return TL.tab(["Between","1 and 2","2 and 3","1 and 3"],[["L, in front",...(v[1]||[])],["T, behind",...(v[2]||[])]],(W.part||0)-1)},
 todo:[["The fan runs at 60 Hz. Press <b>Blow a fuse</b>, and watch the display.",W=>W.part===1&&vf(W).flt==="3130",["btn:p1","wait 4"]],
  ["<b>3130 Input phase loss</b>, so it's in <b>front</b>.||Which leg? Read the volts at the drive for all three pairs, <b>L1-L2</b>, <b>L2-L3</b> and <b>L1-L3</b>. Then press the leg.",W=>!!W.done[1],W=>[...P3.map(([a,b])=>`v vf.L${a} vf.L${b}`),"btn:n"+W.leg]],
  ["Only the pair without the lost leg has 480 V. The half in the other two comes back through the drive, so that leg isn't dead: careful.||The fuse is new again. Now press <b>Break a motor lead</b>.",W=>W.part===2&&vf(W).flt==="3381",["btn:p2","wait 3"]],
  ["<b>3381 Output phase loss</b>, so it's <b>behind</b>. The drive stands still, and there are no volts to measure.||Open the <b>disconnect</b>, wait until the bus is empty, and read the <b>ohms</b> from T to T. Then press the lead.",W=>!!W.done[2],W=>["knob:di","bwait 2","btn:wait",...P3.map(([a,b])=>`o vf.T${a} vf.T${b}`),"btn:n"+W.leg]]],
 end:"From one good lead through the winding and back out: about 1 Ω. With the broken lead: OL. You did all of it at the drive, without opening the motor. Next you'd lock it out and open the conduit box of the motor: first look at the splices, then at the wire."});

/* ---------- 6: a way to ground ---------- */
const leak=()=>{const B=ML.drive({wide:true,vf:{mode:"off",hr:45,acc:5},run:6});WX.vTrip(B,"2330",3);B.key("vf").st.mode="hand";leads(B)[1].gr=1.5;B.changed();return B};
const LO=[["","On at both ends"],["a","Off at the drive"],["b","Off at the motor"]];
const ground=WL.step({t:"2330: a way to ground",h:480,low:.5,near:true,fns:"v o",fn:"o",make:leak,spot:SPOT,spots:ML.dsp,
 body:"<p>What goes out through one motor lead has to come back through the other two. The drive adds up all three. When something is missing, it has found another way home: over the frame, the conduit, the ground. That's <b>2330 Earth leakage</b>.</p><p>The leak can be in the <b>drive</b>, in the <b>wires</b> or in the <b>motor</b>. You find it by splitting the line and testing what is left.</p>",
 mathT:"Ohmmeter or megger?",math:"<p>An ohmmeter pushes with a few volts. It finds a hard short to ground like this one. When everything reads OL and the drive still says 2330, take the <b>megger</b>: weak insulation only gives way under 500 V.</p><p>For the megger the leads have to be off <b>at the drive</b>, too. Its volts destroy the transistors.</p><p>And don't press Reset again and again to see if it's gone. Each start sends the full current through the drive and into the fault.</p>",
 each:W=>signs(W),
 btns:W=>{const B=W.M.B,on=B.key("di").st.on,e=leads(B)[0].off||"";return [...(!on&&!safe(B)?[["wait","Wait 5 minutes","go"]]:[]),["-","The motor leads are"],...LO.map(([k,t])=>["e"+k,t.toLowerCase(),e===k])]},
 press(k,W){if(k==="wait")return wait5(W);const B=W.M.B;if(!safe(B)){W.BN.say(B.key("di").st.on?"Not while it's live. Open the disconnect first.":`The display may be dark, but there are still ${R(vf(W).vdc)} V on the bus. Wait first.`);return}loose(B,k.slice(1));W.M.reads=[];W.BN.show({stay:true})},
 todo:[["This fan has tripped. Press <b>Reset</b> on its keypad, but only once.",W=>vf(W).log.length>1&&vf(W).flt==="2330",["key vf s2","wait 2"]],
  ["Back in less than a second, before the fan really turns.||Open the <b>disconnect</b>, press <b>Wait 5 minutes</b>, and take the leads <b>off at the drive</b>.",W=>leads(W.M.B).every(w=>w.off==="a"),["knob:di","bwait 2","btn:wait","btn:ea"]],
  ["Now the drive is on its own.||Close the disconnect again. It still stands in Hand, so it starts as soon as it's awake.",W=>vf(W).flt==="3381",["knob:di","bwait 12"]],
  ["<b>3381 Output phase loss</b>: it only misses its motor, and there's no word of a ground. So the <b>drive is good</b>.||Lock it out and wait again. Leads <b>off at the motor</b>. Then read the <b>ohms to the frame</b> of the motor, once from its <b>T1</b> and once from each <b>loose wire</b>.",W=>leads(W.M.B).every(w=>w.off==="b")&&!!W.got("o","mo.T1","gnd",r=>r.x===Infinity)&&W.M.reads.some(r=>r.fn==="o"&&[r.o.a,r.o.b].includes("~"+leads(W.M.B)[1].id)&&r.x<5),["knob:di","bwait 2","btn:wait","btn:eb","o mo.T1 mo.SH","o ~vf.T1,mo.T1 mo.SH","o ~vf.T2,mo.T2 mo.SH"]]],
 end:"The motor is good: OL from its winding to its frame. The wire of <b>T2</b> has only 1.5 Ω to ground. Its insulation is gone somewhere in the conduit. So it needs new wires, not a new drive and not a new motor. Two tests, and only one of three parts was left."});

/* ---------- 7: too hot ---------- */
const HOT={on:B=>!!B.key("vf").st.run&&B.key("vf").st.hz>1,T:1800,q:{t:B=>B.key("vf").st.t*1.8+32}};
const warm=(o={},from)=>{const B=TL.log(ML.drive({wide:true,vf:{mode:"hand",hr:60,acc:4,amb:25,t:33,fins:true,...o},run:0}),HOT);return from?TL.carry(from,B):B};
const hot=WL.step({t:"4310: it can't get rid of its heat",h:392,low:.5,near:true,sp:60,meter:false,make:()=>warm(),spot:SPOT,spots:ML.dsp,
 body:"<p>A drive turns about 3 % of its power into heat. Here that's some 240 W, as much as four old light bulbs in a small box. <b>Cooling fins</b> on its back take the heat up, and a small <b>fan</b> blows air through them.</p><p>Fins full of dust, a dead fan, a hot room: the heat stays inside. At <b>203°F</b> this drive stops: <b>4310 Excess temperature</b>.</p>",
 mathT:"Cleaning the fins",math:"<p>Switch off, wait five minutes, measure. Then blow dry air without oil through the fins from below, and hold a vacuum cleaner at the top, so that the dust doesn't land in the next drive.</p><p>Use one that's made for electronics. An ordinary one can charge up, and the spark kills the boards.</p><p>The small fan wears out. The maker's manual says after how many years it wants a new one.</p>",
 btns:W=>{const s=vf(W);return [["-","Fins"],["f1","Full of dust",!!s.fins],["f0","Clean",!s.fins],["-","Its own fan"],["c0","Runs",!s.cfan],["c1","Dead",!!s.cfan],["-","Speed"],["h60","60 Hz",s.hr===60],["h45","45 Hz",s.hr===45]]},
 press(k,W){const s=vf(W),o={fins:s.fins,cfan:s.cfan,hr:s.hr};if(k[0]==="f")o.fins=k==="f1";if(k[0]==="c")o.cfan=k==="c1";if(k[0]==="h")o.hr=+k.slice(1);swap(W,warm(o,W.M.B))},up:()=>true,
 each(W){const s=vf(W),q=s.flt?1:60;if(W.S.speed!==q&&W.S.speed>=1)W.S.speed=q;if(s.flt&&keys(W,"s2"))W.no=true;const L=W.M.B.log.run;if(!s.fins&&!s.cfan&&s.run&&L&&L.p.length&&L.p[L.p.length-1][0]>1500)W.ok=true},
 under:W=>TL.chart(W,{title:"HEAT OF THE COOLING FINS IN °F",T:1800,unit:"min",lo:70,Y:225,yt:[100,150,200],lines:[["t","var(--lsA)",""]],vf:v=>R(v)+"°F",line:[203,"203°F: it trips"],lineAt:"start",old:true,h:160,left:42}),
 todo:[["The fan has just started, and time runs 60 times faster. The fins of this drive are <b>full of dust</b>. Watch how hot they get.",W=>vf(W).flt==="4310",["bwait 640"]],
  ["Ten minutes, and it has tripped. The clock runs at normal speed now.||Press the drive, and press <b>Reset</b> on its keypad right away.",W=>!!W.no,["key vf s2"]],
  ["It says no: too hot still. That's how you know this fault. It comes after minutes, and it doesn't let itself be reset at once.||Look for the reason: on the card of the drive press <b>Look at its cooling fins</b>.",W=>W.M.acts.some(q=>q.a&&q.a.k!=="key"&&q.a.p===W.M.B.key("vf").id),["do vf 0"]],
  ["The dust lies between them like felt.||Press <b>Clean</b>, and let it run for half an hour.",W=>!!W.ok,["btn:f0","bwait 1560"]]],
 end:"It settles at about 145°F, far below its limit. Now try the dusty fins at <b>45 Hz</b>: it doesn't trip at all. So a dirty drive works through the spring, and gives up on the first hot day, when the fan has the most to do."});

/* ---------- See it: a whole system to break ---------- */
const wire=(B,a,b)=>WX.mWire(B,a,b);
const wreck=WL.see({k:"fan",h:560,spots:[["Drive",288,34,374,310],["Power side",20,30,290,470],["Terminals",330,480,320,260],["Safeties",800,330,190,370],["Fan",460,660,330,250]],begin:B=>{B.key("bc").st.pct=95},paths:[],
 intro:"<p>The supply fan of a building runs at 57 Hz, nearly as fast as it can. Each line breaks something else. Say out loud what the display will show, press the line, and then see if you were right. Three of them never give you a code.</p>",
 tries:[
  ["Blow a fuse at full speed","Two legs can't keep the DC bus full. Its volts swing, and after 3 seconds the drive gives up: 3130 Input phase loss.",B=>{B.key("di").st.b2=true},1],
  ["Blow the same fuse at 40 % speed","Nothing happens: with so little load two legs are enough. After 15 seconds the controller asks for 95 % again, and on its way up the drive trips. By then nobody thinks of a fuse that blew hours ago.",B=>{B.key("bc").st.pct=40;B.changed();B.run(30);B.key("di").st.b2=true;B.after(15,C=>{C.key("bc").st.pct=95;C.changed()})},1],
  ["Take a lead off at the motor","The drive misses the amps of one leg: 3381 Output phase loss, after a second and a half. The fan coasts.",B=>{wire(B,"vf.T2","mo.T2").off="b"},1],
  ["Rub a motor wire through to its conduit","Amps get away to ground, and the three legs don't add up any more: 2330 Earth leakage, at once.",B=>{wire(B,"vf.T2","mo.T2").gr=8},1],
  ["Let the line sag for one second","Next door a big machine starts, and half of the volts are gone for a second. The bus falls under 400 V: 3220 DC link undervoltage. Nothing is broken here, and Reset is the right answer this time.",B=>{const v=(C,x)=>{const s=C.key("pa").st;s.l1=s.l2=s.l3=x;C.changed()};v(B,.5);B.after(1,C=>v(C,1))},1],
  ["Stop it within 3 seconds","The wheel pushes its power back into the drive, and the bus shoots past 840 V: 3210 DC link overvoltage.",B=>{Object.assign(B.key("vf").st,{dec:3,ovc:"off"});B.key("bc").st.in=false},1],
  ["Type 6.7 A in place of 12.3 A","The motor draws 9 A, and that's fine for it. But now the drive thinks it looks after a 5 hp motor. After five minutes: 7122 Motor overload. A healthy fan, and one wrong number.",B=>{B.key("vf").st.mA=6.7},20],
  ["Fill its cooling fins with dust","The heat stays inside. Look at System info on the keypad: it gets hotter and hotter, and after 13 minutes comes 4310 Excess temperature.",B=>{B.key("vf").st.fins=true},60],
  ["Let in air of 20°F","At 38°F the freezestat opens. That's no fault: the drive says Start interlock 1 and waits. Reset doesn't help here. Warm air and the red button do.",B=>{B.env.mix=20},10],
  ["Take off the belt","57 Hz, no fault, and no air. Only the amps tell you: 4.7 in place of 9.0. The motor has nothing to do.",B=>{B.key("mo").st.belt="gone"},1],
  ["Break the wire of the speed signal","0 V mean 0 Hz, so the drive slows down and stops, and it has no idea that something is wrong. With 0-10 V nobody can tell a broken wire from a low speed.",B=>{wire(B,"bc.AO","vf.AI1").open=true},1]]});

/* ---------- the tasks ---------- */
const any=l=>l[Math.floor(Math.random()*l.length)],ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
/* the drive with what starts and stops it: a contact of the controller, and two safeties one after the other */
const CTL={p:"ba bas 800 26 Automation contact\nfz fstat 800 146 Freezestat\nhs hstat 800 270 High static switch",w:"vf.DG vf.DCOM wh\nvf.P24 ba.1 rd\nba.2 vf.DI1 bl\nvf.P24 fz.1 rd\nfz.2 hs.1 rd\nhs.2 vf.DI4 bl",s:"mo 10 940,ba 310 925,fz 310 1035,hs 310 1145"};
let runs=null;const small=(f,t=4)=>{if(!runs)runs=ML.drive({wide:true,more:{...CTL,st:{ba:{in:true}}},vf:{mode:"auto",ref:"const",cf:57,d4:"lock",acc:5,dec:30},run:30});const B=runs.clone();B.tick(.01);f(B);B.changed();if(t)B.run(t);B.msgs=[];return B};
const trips=(code,hz,v,f)=>B=>{if(f)f(B);WX.vTrip(B,code,hz,v)};
/* k the parts that are right, w the wires that are right as well ("L" in front of the drive, "T" behind it), no what a press on something else gets to hear ("" for all the others) */
const GO={
 fuse:{f:B=>{B.key("di").st["b"+ri(1,3)]=true},k:["di"],w:"L",why:"<b>3130 Input phase loss</b>: a leg is missing in front of the drive, and the fuses are the first thing there. One of them has blown.",no:{pa:"In front of the drive is right. But something stands closer to it, and that's made to blow.","":"Read the code again: <b>input</b>. Which side of the drive is that?"}},
 lead:{f:B=>{leads(B)[ri(0,2)].open=true},k:["mo"],w:"T",why:"<b>3381 Output phase loss</b>: a leg is missing behind the drive. It can be a splice in the conduit box of the motor, a wire or a winding. Lock out, wait until the bus is empty, and read the ohms from T to T.",no:{"":"Read the code again: <b>output</b>. What hangs on that side of the drive?"}},
 load:{f:trips("7122",57,652,B=>{B.key("mo").st.fx=1.9}),k:["mo"],w:"T",why:"<b>7122 Motor overload</b>: too many amps, for minutes. See what the motor has to turn: bearings, belt, pulleys. Then compare the settings of the drive with the nameplate.",no:{vf:"Its settings can be wrong, that's true. But they don't change by themselves. Look first at what can have changed.","":"The drive has counted the amps of the motor for minutes. Who makes them so high?"}},
 fz:{f:B=>{B.key("fz").st.open=true},c:"safe",k:["fz"],why:"<b>Start interlock 1</b> is no fault: the drive waits for its 24 V. They get no farther than the freezestat, and its red button has popped out. Find out why the coil got so cold before you push it.",no:{hs:"This one is closed, its button is in. What else is on that wire?",vf:"The drive is fine. It waits. For what?","":"Start interlock 1 is what hangs on <b>DI4</b>. Follow that wire."}},
 hs:{f:B=>{B.key("hs").st.open=true},c:"safe",k:["hs"],why:"<b>Start interlock 1</b> is no fault: the drive waits for its 24 V. They get no farther than the high static switch, and its red button has popped out. The fan blew against something shut. Find that first, then push the button.",no:{fz:"This one is closed, its button is in. What else is on that wire?",vf:"The drive is fine. It waits. For what?","":"Start interlock 1 is what hangs on <b>DI4</b>. Follow that wire."}},
 call:{f:B=>{B.key("ba").st.in=false},t:40,k:["ba"],why:"<b>Auto</b>, 0 Hz, no code and no warning: nobody asks it to run. The contact of the automation system is open. Maybe that's right, and the building is closed. Ask the controller, not the drive.",no:{"":"It stands in Auto, and nothing is wrong with it. Who tells it to start?"}},
 hot:{f:trips("4310",57,652,B=>{Object.assign(B.key("vf").st,{t:94,fins:true})}),k:["vf"],why:"<b>4310 Excess temperature</b> is about the drive itself: dust in its fins, its own small fan, or a hot room.",no:{mo:"For a hot motor there's another code. This one is about the box that shows it.","":"What has become too hot here? Not the motor, for that there's another code."}},
 dark:{f:B=>{const l=[1,2,3];l.splice(ri(0,2),1);l.forEach(n=>{B.key("di").st["b"+n]=true})},t:500,k:["di"],w:"L",why:"A dark display means: no volts. The breaker in the panel is on, so follow the 480 V toward the drive. Two fuses have blown. When two go at once, look for a short behind them before you put in new ones.",no:{pa:"Its breaker is on, you can see that. Go on toward the drive.",vf:"Maybe. But first find out if it gets any volts.","":"Without volts no display. Where do they come from?"}},
 belt:{f:B=>{B.key("mo").st.belt="gone"},k:["mo"],why:"57 Hz and no fault, but only 4.7 A in place of 9. The motor turns, and nothing hangs on it: the belt is off. A drive has no code for that.",no:{"":"The drive says that the motor turns, and it's right. What comes after the motor?"}},
 off:{f:B=>{B.key("vf").st.mode="off"},t:40,k:["vf"],why:"The first word on the display is <b>Off</b>. Somebody has pressed it, and nobody has pressed Auto again. First find out who it was and why. Maybe somebody is working on that fan.",no:{"":"Nothing is broken. What's the first word on the display?"}}};
const point=WL.rounds({n:6,name:"Fan",h:520,low:.5,meter:false,power:false,quiet:()=>true,spot:()=>WL.wide()?null:[20,302,380,300],spots:()=>WL.wide()?null:[["Display",20,302,380,300],["In front",0,20,450,280],["Behind",0,880,450,370]],
 end:"All six right. The first word, the code, the Hz and the amps: each time the display told you where to go, before you had a tool in your hand.",
 make(i,used){const k=any(Object.keys(GO).filter(q=>!used.includes(GO[q].c||q))),G=GO[k];used.push(G.c||k);
  return {B:small(G.f,G.t),kind:"press",ask:"No air comes. What does the display of the drive say? Read it, then press the <b>part you'd look at first</b>.",
   right:({h})=>{const p=h.p&&h.p.k;if(p?G.k.includes(p):[h.w.a,h.w.b].some(e=>runs.byId(e.p).k===({L:"di",T:"mo"})[G.w]))return true;return G.no[p]||G.no[""]},
   why:G.why,way:()=>["part:"+G.k[0]],wrong:k==="call"?"mo":"ba"}}});

/* what the numbers in the log mean. hz and v: from, to */
const WHY={dec:"It slows down too fast",acc:"It speeds up too fast",line:"The volts of the line are too high",sag:"The volts of the line drop for a moment",load:"The motor has too much to do, all the time",jam:"At full speed something catches the wheel",leg:"A leg of the line is missing"};
const LOGS=[
 {c:"3210",hz:[36,49],v:[842,852],a:"dec",o:["line","acc","load"],why:"The fan runs at 60 Hz, and it has never tripped there. Each time it was on its way <b>down</b>, somewhere between 36 and 49 Hz. Give it a longer deceleration time, or let it coast."},
 {c:"3210",hz:[60,60],v:[841,846],a:"line",o:["dec","acc","sag"],why:"Always at 60 Hz: it wasn't slowing down, so no power came back from the wheel. These volts come from outside. Read L1 to L2, and let a meter that keeps the highest value watch the line for some days."},
 {c:"2310",hz:[7,16],v:[628,646],a:"acc",o:["jam","load","leg"],why:"It never got beyond 16 Hz: each time it had only just started. Either the acceleration time is too short, or the wheel is hard to turn. Turn it by hand first, locked out."},
 {c:"2310",hz:[59,60],v:[630,648],a:"jam",o:["acc","dec","load"],why:"At 60 Hz there's no ramp any more. Something makes the amps jump: a wheel that hits its housing, a bearing that seizes, a belt that climbs. Listen, and turn it by hand, locked out."},
 {c:"7122",hz:[60,60],v:[634,646],a:"load",o:["acc","jam","sag"],why:"Overload isn't a jump. The drive has counted too many amps for minutes. Clamp all three legs, compare with the nameplate, and look at pulleys, belt and bearings."},
 {c:"3220",hz:[41,60],v:[386,398],a:"sag",o:["line","leg","load"],why:"The bus fell under 400 V, at any speed, and then the volts were back, or the display would be dark. Something pulls the line down for a moment. Find out what starts at that time of the day. With a leg missing for good, the code would be 3130."}];
const inLog=W=>WX.kpAt(W.M.B.key("vf"))==="flog";
const story=WL.rounds({n:4,name:"Drive",h:520,low:.5,meter:false,power:false,quiet:()=>true,spot:SPOT,spots:ML.dsp,on(k,d,W){if(W&&inLog(W))W.saw=true},
 end:"All four right. The same code can have two reasons, and the Hz tell them apart: on the way up, on the way down, or at full speed.",
 make(i,used){let l=LOGS.filter(q=>!used.includes(q));/* one of the two that share a code comes early */if(i===1&&/^(3210|2310)$/.test(used[0].c))l=l.filter(q=>q.c===used[0].c);const q=any(l);used.push(q);
  const B=ML.drive({wide:true,vf:{mode:"off",hr:60,acc:5},run:6}),e=n=>[n,q.c,ri(...q.hz),ri(...q.v)],L=[e(300),e(190),e(80),e(20)];WX.vTrip(B,q.c,L[0][2],L[0][3]);WX.vLog(B,L);B.msgs=[];B.changed();
  return {B,kind:"opts",q:"What happens?",ask:"This fan runs at <b>60 Hz</b> all day. This week it has tripped four times. Press the drive, look into its <b>fault log</b>, and say what happens.",hint:"On its keypad: <b>Hide</b>, <b>Menu</b>, <b>Diagnostics</b>, <b>Fault log</b>.",
   opts:[q.a,...q.o].map(k=>[k,WHY[k]]).sort(()=>Math.random()-.5),start:W=>{W.saw=false},right:(v,W)=>!W.saw&&!inLog(W)?"Look into the fault log first. The code alone isn't enough.":v===q.a||(q.c+" at "+(L.every(x=>x[2]>58)?"full speed":L.map(x=>x[2]+" Hz").join(", "))+". Does that fit?"),why:q.why,way:()=>["key vf s1 s2 down down s2 down down down s2",`css:[data-w="opt"][data-v="${q.a}"]`]}}});

/* a fan whose ramps are both far too short */
const live=B=>{B.key("pa").st.on=true;B.changed();B.run(6);return B.key("vf").st};
const RAMP={n:"The right ramps",ask:"This fan trips each time it starts, and it trips again each time it stops. Somebody has set both ramps much too short. Switch the power on and find better ones on the keypad: Menu, Primary settings, Ramps. The fan has to be at <b>60 Hz within 30 s</b>, and stand still <b>within 45 s</b> after somebody presses Off. And it may never trip.",
 parts:ML.DRVW.p,given:ML.DRVW.w,env:{kind:"vav",vav:.8},st:{pa:{v:480,amps:40},di:{amps:25,on:true},mo:{hp:10,v:460,dr:"fan",top:true},vf:{hp:10,mA:12.3,mRpm:1763,mHp:10,mode:"off",hr:60,d2:"none",d3:"none",d4:"none",acc:1,dec:5,ovc:"off"}},
 sol:[],solSet:{vf:{acc:15,dec:30}},
 tests:[{t:"Press Hand",run(B){const s=live(B);s.mode="hand";s.hr=60;B.changed();let t=0,a=0;while(t<90&&!s.flt&&s.hz<59.5){B.run(.1);t+=.1;a=Math.max(a,s.i||0)}if(s.flt)return [false,`${s.flt} ${WX.VF[s.flt]} after ${t.toFixed(1)} s, at ${R(s.log[0][2])} Hz. The wheel can't follow such a short ramp.`];return t>30?[false,`It takes ${R(t)} s to get to 60 Hz. The room can't wait that long.`]:[true,`At 60 Hz after ${R(t)} s, and never more than ${vA(a)}.`]}},
  {t:"Press Off at 60 Hz",run(B){const s=live(B);s.mode="hand";s.hr=60;s.flt=0;B.changed();const acc=s.acc;s.acc=15;B.run(30);s.acc=acc;if(s.flt||s.hz<59)return [false,"It didn't get to 60 Hz."];s.mode="off";B.changed();let t=0,v=0;while(t<120&&!s.flt&&(s.run||Math.abs(B.key("mo").st.w||0)>.02)){B.run(.1);t+=.1;v=Math.max(v,s.vdc)}if(s.flt)return [false,`${s.flt} ${WX.VF[s.flt]} after ${t.toFixed(1)} s, at ${R(s.log[0][2])} Hz. The wheel pushed the bus over 840 V.`];return t>45?[false,`It turns for another ${R(t)} s. That's too long.`]:[true,`It stands still after ${R(t)} s, and the bus never went over ${R(v)} V.`]}}],
 hints:["Press the drive to get at its keypad. Then: Menu, Select on Primary settings, two lines down to Ramps.","Edit opens a line. Left and right choose the digit, up and down change it, Save keeps it.","From the steps before: in 8 s the wheel can follow easily. To slow down it needs far more time, here at least 25 s. Or switch the overvoltage control on, and let the drive decide."],
 done:"There's no table for this. A bigger wheel wants longer ramps. So start with long ones, watch the amps on the way up and the volts of the DC bus on the way down, and shorten them only when somebody really can't wait."};

window.LESSON={id:"mot-faults",sec:"Motors + VFD",secHref:"/motors/",title:"Common drive faults",lead:"A code says what the drive felt, not which part is broken. Make a drive trip in seven ways, and learn where each code sends you.",
 steps:[three,log,decel,many,legs,ground,hot],see:wreck,tryIntro:"Find out where a code sends you, read a fault log, choose the ramps of a heavy fan, follow the 24 V, and take two service calls.",
 tasks:[{t:"Where does the display send you?",intro:"Six fans that give no air. Read the display, and press the part you'd look at first.",mount:point},
  {t:"Read the log",intro:"Four drives that trip now and then. The Hz in the fault log say why.",mount:story},
  {t:"The right ramps",intro:"A fan that trips when it starts and when it stops. Its keypad is all you need.",mount:WL.job({J:RAMP,h:520,small:ML.DRV.s,spot:()=>WL.wide()?null:[20,302,380,300],spots:()=>WL.wide()?null:ML.DSP})},
  {t:"Follow the 24 V",intro:"The controller calls, and the drive waits. Follow its 24 V with the meter until you know where they end.",mount:TL.task("Follow the 24 V",{n:2})},
  {t:"Move the leads",intro:"Three legs with three different amps. Is it the drive or the motor? Move the leads over by one, and see if the odd one moves along.",mount:TL.task("Move the leads",{n:2})},
  {t:"Service call: it trips",intro:"Fans with a code on the display. Find what's really behind it.",mount:WL.call({from:["fanD fu","fanD bl","fanD leg","fanD rx","fanI decS","fanI lineH","fanI fins","fanI cfan","fanI room","fanF brg","fanF sht"],h:560})},
  {t:"Service call: no code",intro:"No air, or hardly any, and the drive has no fault to show.",mount:WL.call({from:["fanA fzT","fanA fzF","fanA smT","fanA smF","fanA hsT","fanA hsF","fanA com","fanA p24","fanA cab24","fanB noCall","fanB bcF","fanB d1x","fanB off","fanH back","fanH rot","fanH beltG","fanH beltS","fanH clog"],h:560})}],job:WX.nb(`<p>Every maker has numbers of its own, but they all mean the same ten things. So learn what the drive felt, and look the number up in its manual.</p>
<div class="wbTs"><table class="wbTb cod"><tr><th>What it felt, and where you look first</th><th>ABB</th><th>Danfoss</th><th>Yaskawa</th></tr>
<tr><td><b>Amps far too high</b><br>While it starts: ramp too short, wheel stuck. At speed: a wheel that rubs, a bearing</td><td>2310</td><td>13</td><td>oC</td></tr>
<tr><td><b>A short</b><br>Motor leads and motor, taken off the drive</td><td>2340</td><td>16</td><td>oC</td></tr>
<tr><td><b>Amps to ground</b><br>Split the line: drive, wires, motor</td><td>2330</td><td>14</td><td>GF</td></tr>
<tr><td><b>A leg missing in front</b><br>Fuses, blades, loose lugs</td><td>3130</td><td>4</td><td>PF</td></tr>
<tr><td><b>A leg missing behind</b><br>Splices in the conduit box, wires, winding</td><td>3381</td><td>30 to 32</td><td>LF</td></tr>
<tr><td><b>DC bus too high</b><br>While it slows down: ramp too short. At full speed: volts of the line</td><td>3210</td><td>7</td><td>ov</td></tr>
<tr><td><b>DC bus too low</b><br>Volts of the line, and what starts next door</td><td>3220</td><td>8</td><td>Uv1</td></tr>
<tr><td><b>Drive too hot</b><br>Dust in the fins, its small fan, the room</td><td>4310</td><td>29</td><td>oH</td></tr>
<tr><td><b>Motor overloaded</b><br>Amps against the nameplate: load, bearings, settings</td><td>7122</td><td>10</td><td>oL1</td></tr>
<tr><td><b>Signal gone</b><br>Transmitter, its wires, its 24 V</td><td>80A0</td><td>2</td><td>FbL</td></tr></table></div>
<h3>In front of a drive that has tripped</h3>
<ol><li><b>Read the display</b> before you press anything. Off, Hand or Auto? A code, a warning, or nothing?</li>
<li><b>Take a picture of the fault log</b>: codes, Hz, volts of the DC bus, times.</li>
<li><b>When does it happen?</b> On the way up, at full speed, on the way down. At night, in the heat, when the chiller starts. And what has been changed lately?</li>
<li><b>Reset it once</b>, and watch. If the code comes back, something is wrong, and Reset won't mend it.</li>
<li><b>Lock out, wait, measure.</b> Then split the line: first the drive without its motor leads, then the wires, then the motor.</li>
<li><b>After the repair</b> clamp all three legs at full speed and compare them with the nameplate. Write down the code, the cause and what you did.</li></ol>
<h3>No code, and still no air</h3>
<ul><li><b>0 Hz in Auto:</b> nobody calls, or the speed signal is gone.</li>
<li><b>Hz as always, but few amps:</b> the belt or the coupling is off.</li>
<li><b>Hz as always, but weak air:</b> it turns backward, the belt slips, or something is shut or clogged.</li></ul>
<h3>What makes it worse</h3>
<ul><li><b>Reset, again and again.</b> With a short or a ground each new start sends another blow through the drive.</li>
<li><b>Switching the line off and on</b>, again and again. ABB allows five times in ten minutes at most, or the part that fills the capacitors burns out. Danfoss asks for it after its worst alarms, called trip lock, but only when the cause is mended.</li>
<li><b>Switching a protection off</b>, or typing in more amps than the nameplate has. The code is gone, and next the motor is.</li>
<li><b>A jumper across a safety.</b> The drive runs, and the coil freezes or the duct bursts.</li>
<li><b>A megger on the drive.</b> Its leads have to be off at the drive first.</li></ul>`),
 sources:[["The Engineering Mindset: variable frequency drives explained (diodes that let current through one way, capacitors, switches)","https://theengineeringmindset.com/variable-frequency-drives-explained/"],
  ["ABB ACS580: codes 2310, 2330, 2340, 3130, 3210, 3220, 3381, and what to check","https://www.manualslib.com/manual/1636864/Abb-Acs580.html?page=394"],
  ["ABB ACS580: 4310, cooling, fan and load","https://www.manualslib.com/manual/1636864/Abb-Acs580.html?page=395"],
  ["ABB ACS580: the event log keeps each fault with its time","https://www.manualslib.com/manual/1621417/Abb-Acs580.html?page=362"],
  ["ABB ACH580: cleaning the heatsink","https://www.manualslib.com/manual/2936072/Abb-Ach580-01.html?page=216"],
  ["ABB ACH580: no more than five power-ups in ten minutes","https://library.e.abb.com/public/b039a4daed764f3782cfb7012dac708d/ACH580-01%20HW_revA_screen_A5.pdf"],
  ["Danfoss FC 102: the list of alarms","https://www.manualslib.com/manual/839351/Danfoss-102.html?page=59"],
  ["Danfoss VLT: causes of the alarms","https://www.manualslib.com/manual/1601502/Danfoss-Vlt.html?page=270"],
  ["Danfoss VLT: after a trip lock the power has to go off and on again","https://www.manualslib.com/manual/1601502/Danfoss-Vlt.html?page=265"],
  ["Yaskawa Z1000: the list of faults","https://www.manualslib.com/manual/1243736/Yaskawa-Z1000.html?page=226"],
  ["Yaskawa Z1000: a lost input leg isn't noticed with little load","https://www.manualslib.com/manual/1280666/Yaskawa-Z1000.html?page=183"],
  ["Eaton: the ten most common fault codes (take the motor leads off, ramps, phases, heat)","https://www.eaton.com/content/dam/eaton/products/industrialcontrols-drives-automation-sensors/variable-frequency-drives/vfd-training/services/10-most-common-fault-codes-and-how-to-solve.pdf"],
  ["AutomationDirect: overvoltage on the DC bus, and what the moment of the trip tells you","https://library.automationdirect.com/wp-content/uploads/2024/12/DCBusOvervoltage-white-paper.pdf"],
  ["Inverter Drive Supermarket: drive trips, coasting to a stop, a test without the motor","https://inverterdrive.com/help-and-guidance/vsd-trips"],
  ["Pumps & Systems: note when it trips, split wires and motor, never megger the drive","https://www.pumpsandsystems.com/troubleshooting-vfd-problems"],
  ["Schneider Electric: drive or motor? Run it without the motor, then megger the leads","https://www.se.com/us/en/faqs/FA241414/"]]};
})();
