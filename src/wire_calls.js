/* ============ WIRING BOARD: service calls ============
 GROUPS[g]  what a customer can call about: s system, say the call, at what you find when you get there, set(B) the weather and settings of all its boards,
            pre seconds it has been like that, sp how fast time runs, cause the causes it can have
 CAUSES[s][key]  t the answer, f(B,i) what it does to a healthy board, n how many versions of it there are (another wire, the other pole), why, fix
            moves the wires of this one sit on other terminals: that can be seen,
            see(B) numbers on the gauges that are connected, mend(B) what gets the repaired system going
 CALLS      every cause of every group is one call: {id,g,s,a,c}
 An answer counts when the learner's own readings and what could be seen leave no other cause. twinTest() finds that out: it takes a board with
 another cause, does the same things to it at the same times, and compares every reading. */

/* ---------- what can be done to a board, and what a meter reads on it ---------- */
const mains=B=>B.parts.filter(p=>/^panel/.test(p.type)),isOn=B=>mains(B).some(p=>p.st.on||p.st.on2);
/* one thing done to a board. Boards with another cause get the same during a service call */
function doTo(B,a){const p=a.p&&B.byId(a.p),w=a.w&&B.wires.find(x=>x.id===a.w);switch(a.k){
 case "power":mains(B).forEach(q=>{const s=q.st;s.on=a.v;if(q.type==="panel2")s.on2=a.v;if(a.v){s.trip=s.trip2=false;s.h=s.h2=0}});break;
 case "flip":if(p){const t=T[p.type];if(t.flips)t.flips(p)[a.i||0][1](p);else t.flip(p)}break;
 case "in":if(p)p.st.in=a.v;break;case "do":if(p)T[p.type].do[a.i][1](p,B);break;case "set":if(p)p.st[a.s]=a.v;break;
 case "off":if(w)w.off=a.e;break;case "on":if(w)delete w.off;break}B.changed();B.busy=.05}
const num=(x,d=1)=>x.toFixed(d);
const ohmTxt=o=>o==null?["---","Ω"]:o===Infinity?["OL","MΩ"]:o<99.95?[num(o),"Ω"]:o<999.5?[num(o,0),"Ω"]:o<99950?[num(o/1e3,o<9995?2:1),"kΩ"]:o<999500?[num(o/1e3,0),"kΩ"]:[num(o/1e6,2),"MΩ"];
/* one reading on a board: {n: digits, u: unit, x: the bare number, bad: what keeps it from reading} */
function readOn(B,fn,o){if(fn==="a"){const w=o.w&&B.wires.find(q=>q.id===o.w);if(!w)return {n:"---",u:"A"};const x=B.amps(w)*(o.wrap||1);return {n:num(x),u:"A",x}}
 const {a,b}=o;if(!a||!b)return {n:"---",u:{v:"V",o:"Ω",c:"µF"}[fn]};
 if(fn==="v"){const x=B.volts(a,b);return x==null?{n:"---",u:"V"}:{n:num(x),u:"V",x}}
 if(B.hot(a,b))return {n:"----",u:fn==="o"?"Ω":"µF",bad:"live"};
 if(fn==="o"){const x=B.ohms(a,b),[n,u]=ohmTxt(x);return {n,u,x}}
 const c=B.uf(a,b);return !c?{n:"---",u:"µF"}:c.uf==null?{n:"----",u:"µF",bad:c.why}:{n:num(c.uf),u:"µF",x:c.uf}}
/* what every part looked like: for each of them the stretches of time {v what it showed, a from, b to} */
const seeAll=(B,m)=>B.parts.forEach(p=>{const v=T[p.type].vis?T[p.type].vis(p):"";let l=m.get(p.id);if(!l)m.set(p.id,l=[]);const o=l[l.length-1];if(o)o.b=B.simT;if(!o||o.v!==v)l.push({v,a:B.simT,b:B.simT})});
/* something x showed for about a second or more while y showed something else. L: what was done and read. Two boards run in different steps,
 so one may be early or late against the other, the more so the longer nothing was done to it */
const oddOne=(x,y,L,now)=>{const slack=t=>{const e=L.filter(q=>q.a&&q.t<=t+.01).pop();return .7+.06*(t-(e?e.t:0))},last=now-slack(now);
 for(const s of x){if(!s.v)continue;const end=Math.min(s.b,last);let t=s.a;for(const q of y){if(q.v!==s.v||q.b+slack(q.b)<t)continue;if(Math.min(q.a-slack(q.a),end)-t>=.8)break;t=q.b+slack(q.b);if(t>=end)break}
  if(end-t>=.8)return {v:s.v,a:t,b:end}}return null};

/* ---------- the boards ---------- */
const WARM=new Map();
/* a board that has had this fault for a while. key null: a healthy one */
function callBoard(c,key,i=0){const id=[c.g,key,i].join();if(!WARM.has(id)){const G=GROUPS[c.g],B=mkBoard();loadSys(B,SYS[G.s]);if(G.set)G.set(B);if(key)CAUSES[G.s][key].f(B,i);B.changed();B.idle=5;B.run(G.pre);B.idle=1;B.simT=0;B.msgs=[];WARM.set(id,B)}
 const C=WARM.get(id).clone();C.simT=0;C.idle=1;return C}
/* the same system in good order, just switched on */
function callMend(c){const G=GROUPS[c.g],B=mkBoard();loadSys(B,SYS[G.s]);if(G.set)G.set(B);if(G.mend)G.mend(B,c);B.changed();return B}
const vary=(s,k)=>CAUSES[s][k].n||1,textOf=(x,i,B,g)=>typeof x==="function"?x(i,B,g):x;
/* what the gauges showed, every few seconds */
const gaugeAt=C=>{const G=GROUPS[C.c.g],t=C.B.simT,l=C.gauge;if(G.see&&(!l.length||t-l[l.length-1].t>=5))l.push({t,v:G.see(C.B).map(q=>q[1])})};

/* ---------- twins ---------- */
/* two readings a learner would call the same: so many units apart, or that part of the bigger one */
const NEAR={v:[2.5,.06],a:[.15,.12],c:[.4,.04],o:[.3,.12]};
const sameR=(r,q)=>{if((r.bad||"")!==(q.bad||""))return false;if(r.bad)return true;const a=r.x,b=q.x,big=v=>v>4e6;if(a===undefined||b===undefined)return a===b;if(big(a)||big(b))return big(a)===big(b);const [u,k]=NEAR[r.fn];return Math.abs(a-b)<=Math.max(u*(r.o.wrap||1),k*Math.max(a,b))};
const showR=q=>q.bad==="live"?"live":q.bad==="par"||q.bad==="short"?"nothing the meter can read":`${q.n} ${q.u}`;
/* one version of a cause, held against everything the learner did, read and saw. Gives null when it all fits, or the sentence that rules it out */
function twinRun(C,key,i){const B=callBoard(C.c,key,i),saw=new Map(),L=C.acts,now=C.B.simT,see=GROUPS[C.c.g].see;let said=null,gi=0,did=0;
 const look=()=>{seeAll(B,saw);if(see&&!said&&gi<C.gauge.length&&B.simT>=C.gauge[gi].t-1e-6){const v=see(B),w=C.gauge[gi++].v,k=v.findIndex((q,n)=>Math.abs(q[1]-w[n])>Math.max(8,.18*Math.max(Math.abs(q[1]),Math.abs(w[n]))));
   if(k>=0)said=`${v[k][0]}: your gauge showed <b>${psg(w[k])}</b>. With that fault it would show <b>${psg(v[k][1])}</b>.`}},
  to=t=>{while(B.simT<t-1e-6){B.tick(Math.min(B.simT-did<6?.4:1,t-B.simT));look()}};
 /* a wire on the wrong terminal is something you see */
 if(CAUSES[C.c.s][key].moves&&B.wires.some(w=>{const o=C.B.wires.find(q=>q.id===w.id);return o&&(o.a.t!==w.a.t||o.b.t!==w.b.t)}))return "You can see on the board that every wire sits on its right terminal.";
 B.tick(.01);look();
 for(let n=0;n<L.length&&!said;n++){const e=L[n];if(e.a){to(e.t);doTo(B,e.a);did=e.t;continue}
  /* a reading: the twin may be a second early or late, but not across something that was done, nor in the moment after it */
  const r=e.r,pa=L.slice(0,n).reverse().find(q=>q.a),prev=Math.min(e.t,pa?pa.t+.4:0),nx=L.slice(n+1).find(q=>q.a),end=nx?nx.t:now;let ok=false,last=null;
  for(const t of [Math.max(prev,e.t-1),e.t,Math.min(end,e.t+1)]){if(t<B.simT-1e-6)continue;to(t);const q=readOn(B,r.fn,r.o);if(t<=e.t+1e-6||!last)last=q;if(sameR(r,q)){ok=true;break}}
  if(!ok){if(!last)last=readOn(B,r.fn,r.o);if(!sameR(r,last))said=`${r.n}: you read <b>${r.s}</b>. With that fault it would read <b>${showR(last)}</b>.`}}
 if(!said)to(now);if(said)return said;
 for(const p of B.parts){const m=C.seen.get(p.id),t=saw.get(p.id);if(!m||!t)continue;const n=p.label||T[p.type].name,x=oddOne(m,t,L,now),y=x?null:oddOne(t,m,L,now);
  if(x){const q=t.find(r=>r.b>=(x.a+x.b)/2)||t[t.length-1];return `${n}: ${x.b<now-1?"you saw":"you see"} “${x.v}”. With that fault ${q.v&&q.v!==x.v?`it would ${x.b<now-1?"have been":"be"} “${q.v}”`:"that wouldn't happen"}.`}
  if(y)return `${n}: with that fault you would ${y.b<now-1?"have seen":"see"} “${y.v}”.`}
 return null}
/* null: this cause fits everything so far. A cause with several versions is out only when all of them are */
async function twinTest(C,key){let out=null;for(let i=0;i<vary(C.c.s,key);i++){const r=twinRun(C,key,i);if(!r)return null;out=out||r;await new Promise(q=>setTimeout(q,0))}return out}
/* the learner's answer o, held against the readings with a board for each cause (C as in twinTest, opts: the causes to choose from). It counts when they fit no other one:
 {ok:true}, or {no: what rules it out}, or {may: what else it could be} */
const orList=l=>l.length<2?l.join(""):l.slice(0,-1).join(", ")+" or "+l[l.length-1],low1st=s=>/^[A-Z][a-z]/.test(s)?s[0].toLowerCase()+s.slice(1):s;
async function callJudge(C,o){const c=C.c,W=CAUSES[c.s];if(!C.reads.length&&!W[o].sight)return {may:"It could be, but you haven't measured anything yet. Which reading would prove it?"};
 /* the cause that is really there always fits. The others have to be ruled out, the chosen one first */
 const out=o===c.a?null:await twinTest(C,o),oth=[];if(out)return {no:`It can't be that. ${out}`};for(const k of C.opts)if(k!==o&&(k===c.a||!await twinTest(C,k)))oth.push(k);if(!oth.length)return {ok:true};
 return {may:`What you have so far fits it, but it also fits this: ${orList(oth.slice(0,3).map(k=>`<b>${low1st(W[k].t)}</b>`))}${oth.length>3?" and more":""}. What reading would tell them apart?`}}

/* ---------- faults ---------- */
const K=(B,k)=>B.key(k).st,has=(k,o)=>B=>{Object.assign(K(B,k),o)},
 rub=(a,b)=>B=>{mWire(B,...a.split(" ")).sh=mWire(B,...b.split(" ")).id},
 wEnd=(B,s)=>{const [k,t]=s.split("."),p=B.key(k),q=termsOf(p).find(r=>r[0]===t);return `${p.label} ${q[3]||t}`},wName2=(B,s)=>s.split(" ").map(q=>wEnd(B,q)).join(" to "),
 /* one of these wires is broken inside: another one each time */
 snap=(t,v,l,fix,more)=>({t,n:l.length,l,f:(B,i)=>{mWire(B,...l[i].split(" ")).open=true},why:(i,B)=>`${v?`The full ${v} stand`:"There's a voltage"} between the two ends of the wire from ${wName2(B,l[i])}, and with one end pulled off the wire itself reads OL. It's broken inside.${more?" "+more(i):""}`,fix:fix||"Put in a new wire. Broken inside with the insulation still whole is common where a wire was bent too often or squeezed under a staple."});
const dead24=(t,v,p)=>({t,f:has("x",{open:"pri"}),why:`${v} go in, and nothing comes out between R and C. With the power off and one of its wires pulled, its primary, ${p}, reads OL: the winding is burnt through.`,fix:"Before you put in a new one, look for what killed it: a short on the 24 V side without a fuse, or the wrong tap."}),
 stuckY=(t,r,k,more)=>({t,f:has("ts",{[k]:true}),why:`${more} The full 24 V stand between its terminals ${r}. The contact inside doesn't close.`,fix:`Pull both wires off and hold them together for a moment. If everything starts now, that's the proof. Then put in a new thermostat.`}),
 deadPole=(why)=>({t:"One pole of the breaker is dead",n:2,f:(B,i)=>{K(B,"pa").lost=["L1","L2"][i]},why,fix:"New breaker. With the panel open, check the bus bar behind the old one for burn marks."});

const GROUPS={
/* ---------- air conditioner ---------- */
condA:{s:"cond",pre:240,say:"It's hot in here, and the unit outside doesn't do a thing.",at:"It's 95°F outside and 77°F in the house. The thermostat is set to 72°F.",cause:["hpsO","lpsO","xfO","coilSh","cabSh","coilO","wire24","jam","tsY"]},
condB:{s:"cond",pre:240,set:B=>{K(B,"cc").pit=true},mend:(B,c)=>{if(c.a==="pole")K(B,"cc").pit=false},say:"I can hear the unit outside click when it should start. Then nothing happens.",at:"The contactor is in, but both motors stand still.",cause:["leg","blade","pole","wireL"]},
condC:{s:"cond",pre:1,say:"The fan outside runs, but it doesn't cool.",at:"The thermostat has just called for cooling again.",cause:["cap","wireK","wStart","wRun","seized"]},
condD:{s:"cond",pre:1,set:B=>{B.env.Tout=72;B.env.room=80},say:"It runs and runs, but it hardly cools.",at:"It's 72°F outside and 80°F in the house. The thermostat has just called for cooling.",cause:["capF","fOpen","fSeized","wireF","fStart"]},
condE:{s:"cond",pre:240,set:B=>{B.env.room=70;K(B,"ts").sp=78},say:"It's freezing in here. I've turned it way up, and it just won't stop.",at:"It's 70°F in the house. The thermostat is set to 78°F.",cause:["weld","cabRY","tsStuck"]},
condF:{s:"cond",pre:20,say:"The breaker trips every time I switch it on.",at:"The 40 A breaker has tripped again.",cause:["cGr","fGr","wSh"]},
/* ---------- air handler ---------- */
ahA:{s:"ah",pre:200,set:B=>{B.env.room=62},say:"The house is getting cold. The thermostat says heat, but nothing comes on.",at:"It's 62°F in the house. The thermostat is set to 70°F.",cause:["seqO","seqS","wireW","xfO","cabWC","flO","tsW","leg"]},
ahB:{s:"ah",pre:200,set:B=>{B.env.Tout=5},say:"The heat is on all day, but on a cold day like this it can't keep up.",at:"It's 5°F outside and 66°F in the house. The thermostat has called for hours.",cause:["el1","el2","seqB","wireS"]},
ahC:{s:"ah",pre:18,say:"It smells hot, and no air comes out of the registers.",at:"The thermostat has just called for heat.",cause:["blO","re12","blCap","blSeized","wireB"]},
ahD:{s:"ah",pre:200,set:B=>{B.env.room=72;K(B,"ts").sp=60},say:"The blower runs day and night, even with the heat turned down.",at:"It's 72°F in the house. The thermostat is set to 60°F.",cause:["seqW","reW","cabRG","tsG","fanOn"]},
/* ---------- furnace ---------- */
furnA:{s:"furn",pre:140,say:"There's no heat, and a light on the furnace keeps blinking.",at:"The light flashes 3 times, then a pause. On this board that means: no 24 V comes back from the pressure switch.",cause:["psF","limF","roT","wireS","indM","indW","indK"]},
furnB:{s:"furn",pre:300,say:"It tries to light a few times, and then it gives up.",at:"The board has locked out after three tries. Switch the power off and on, and it tries again.",cause:["hsO","hsK","gvO","gvK","nogas","wireH","wireG"]},
furnC:{s:"furn",pre:60,say:"The furnace is dead. Not even its little light is on.",at:"The breaker is on, and so is the blower door.",cause:["doF","cabRC","xfO","bdDead","brkL","wireP"]},
furnD:{s:"furn",pre:75,say:"I can see the burners, but no warm air comes out. Then it shuts off again.",at:"The burners have just come on. The board starts the blower 30 s after the flame.",cause:["blO","bdFan","blCap","blSeized","wireB"]},
/* ---------- heat pump ---------- */
hpA:{s:"hp",pre:300,set:B=>{B.env.frost=.95;B.env.coil=20;K(B,"df").cold=true},say:"The unit outside has turned into a block of ice.",at:"It's 34°F outside. The outdoor coil is white from top to bottom.",cause:["dftO","bdDead","rvO","wireD","fanK","fanM"]},
hpB:{s:"hp",pre:300,set:B=>{B.env.frost=0;B.env.room=66},say:"My electric bill has doubled, and the unit outside never seems to run.",at:"It's 34°F outside and 66°F in the house. Only the strips heat.",cause:["locO","hpsF","coilO","wireY","tsY","jam"]},
hpC:{s:"hp",pre:300,set:B=>{Object.assign(B.env,{frost:0,Tout:90,room:80});Object.assign(K(B,"ts"),{mode:"cool",sp:72})},say:"I've set it to cool, and it blows hot air.",at:"It's 90°F outside and 80°F in the house. Compressor and fan run, but the coil indoors is hot.",cause:["rvO","rvStuck","tsO","bdO","wireO"]},
/* ---------- walk-in cooler ---------- */
coolA:{s:"cool",pre:600,set:B=>{B.env.box=52},see:B=>[["Low side",B.env.ps],["High side",B.env.pd]],say:"The walk-in is at 52 degrees and getting warmer.",at:"The box thermostat is set to 36°F. The condensing unit stands still.",cause:["btF","soO","soStuck","lpcF","hpsF","coilO","wireC"]},
coolB:{s:"cool",pre:600,set:B=>{B.env.box=35;K(B,"bt").in=false},see:B=>[["Low side",B.env.ps],["High side",B.env.pd]],say:"The compressor on the roof runs day and night. It never stops.",at:"The box is at 35°F and its thermostat is set to 36°F.",cause:["btStuck","lpcStuck","weld","soLeak"]},
/* ---------- freezer ---------- */
frzA:{s:"frz",pre:120,sp:10,set:B=>{Object.assign(B.env,{frost:.95,box:14,coil:2})},mend:B=>{Object.assign(K(B,"ck"),{d:true,t:0})},say:"The freezer is warming up, and there's a block of ice where the coil should be.",at:"The box is at 14°F. The evaporator is iced over. The clock should start a defrost four times a day.",cause:["ckM","dhO","ckH","wireH","dtOn"]},
frzB:{s:"frz",pre:120,sp:10,set:B=>{Object.assign(B.env,{box:18,coil:6})},say:"It's 18 degrees in the freezer, and I can't hear the fan.",at:"The box is at 18°F and the coil at 6°F, without much ice. The evaporator fan stands still.",cause:["dtF","efO","ckF","wireF","efStuck"]},
frzC:{s:"frz",pre:60,sp:10,set:B=>{Object.assign(B.env,{frost:0,coil:62});Object.assign(K(B,"ck"),{d:true,t:20});K(B,"dt").warm=true},say:"The defrost takes forever, and the boxes near the coil get soft.",at:"The clock has been in defrost for 20 minutes. The ice is gone, and the coil is above 60°F.",cause:["dtT","ckX","wireX"]},
/* ---------- hard start kit ---------- */
hardA:{s:"hard",pre:1,set:B=>{Object.assign(B.env,{txv:true,ps:80,pd:380});K(B,"pa").on=false},mend:B=>{K(B,"pa").on=true},say:"It hums, the lights go dim, and then it clicks off again.",at:"You have switched it off at the breaker. The expansion valve shuts tight, so the pressures don't even out: this compressor has to start against 380 psig.",cause:["scD","prCoil","prO","rcD","stO","wireK","seized"]},
/* ---------- boiler ---------- */
boilA:{s:"boil",pre:240,set:B=>{B.env.zones=[62,71]},say:"It's freezing upstairs. Downstairs is fine.",at:"Upstairs is zone 1: 62°F, and its thermostat is set to 70°F. Zone 2 is warm enough.",cause:["zvO","zvEnd","t1W","wireZ","zvStuck"]},
boilB:{s:"boil",pre:240,set:B=>{B.env.zones=[60,60];B.env.boil=120},say:"There's no heat in the whole house.",at:"Both zones are at 60°F, and both thermostats call.",cause:["xfO","aqDead","swF","puO","gvO","nogas","aqC1"]},
boilC:{s:"boil",pre:240,set:B=>{B.env.zones=[72,72]},say:"The boiler never goes off, day and night.",at:"Both zones are at 72°F. Their thermostats are set to 70°F.",cause:["zvEndS","aqW","t1S","cabRW"]},
/* ---------- start and stop ---------- */
sealA:{s:"seal",pre:1,say:"The fan only runs for as long as I hold the button.",at:"Hold Start and the fan runs. Let go and it stops.",cause:["reH","wireH","wrongT"]},
sealB:{s:"seal",pre:1,say:"I press Start, and nothing happens.",at:"The breaker is on.",cause:["spF","stF","coilO","xfO","wireS","brkL"]},
sealC:{s:"seal",pre:10,set:B=>{press2(B,"st",true)},say:"I press Stop, but the fan keeps going.",at:"The fan has been running since this morning.",cause:["spStuck","reW2","reW","cabSp"]}
};

const CAUSES={
cond:{
 hpsO:{t:"The high pressure switch doesn't close",f:has("hp",{fail:true}),why:"The unit has been off for hours, so the pressure is low, and still the full 24 V stand across its two terminals. A closed switch drops nothing. The coil never gets its voltage.",fix:"New switch with the same settings. Never leave a jumper on it: it stops the compressor when the condenser can't get rid of its heat."},
 lpsO:{t:"The low pressure switch is open",f:B=>{B.env.lost=true;B.env.ps=B.env.pd=12;K(B,"lp").open=true},why:"The full 24 V stand across it. The switch does its job: it opens at 50 psig, and there are only 12 psig left in the system.",fix:"Find the leak and repair it, pull a vacuum and weigh in the charge. A jumper on this switch would run the compressor without refrigerant."},
 xfO:dead24("The transformer is dead","240 V","COM to 240"),
 coilSh:{t:"The contactor's coil is shorted, and that blew the fuse",f:has("cc",{coil:"short"}),why:"The strip in the fuse is burnt through. A new fuse would blow too: with a wire pulled off, the coil reads 0.6 Ω in place of about 11.",fix:"New contactor first, then a new 3 A fuse. The fuse did its job: without it the transformer would be gone."},
 cabSh:{t:"Y and C touch in the thermostat cable, and that blew the fuse",f:rub("x.C ts.C","ts.Y lp.2"),why:"The strip in the fuse is burnt through, but the coil is good at 11 Ω. With the yellow wire pulled off at the low pressure switch, its loose end still reads 0.1 Ω to C: the two touch where the cable is chafed.",fix:"Find the worn spot, or pull a new cable. Then a new 3 A fuse."},
 coilO:{t:"The contactor's coil is burnt open",f:has("cc",{coil:"open"}),why:"The full 24 V arrive at its two terminals, but nothing pulls in. With a wire off, the coil reads OL in place of about 11 Ω.",fix:"New contactor with the same coil voltage and at least the same amps."},
 wire24:snap("A wire in the 24 V circuit is broken","24 V",["x.R fu.1","fu.2 ts.R","ts.Y lp.2","lp.1 hp.2","hp.1 cc.A1","cc.A2 x.C"],"Put in a new wire. Look along the thin cable outdoors first: a string trimmer cuts it easily."),
 jam:{t:"The contactor is jammed",f:has("cc",{jam:true}),why:"The coil gets its 24 V, reads 11 Ω and takes current, so it pulls. But nothing moves: something holds the contacts back.",fix:"Switch off and look inside. Ants and dirt are common. If it doesn't move freely by hand, put in a new one."},
 tsY:stuckY("The thermostat doesn't close R to Y","R and Y","yf","It says it's cooling."),
 leg:deadPole("From L1 to ground and from L2 to ground you read 120 V, but between L1 and L2 you read 0. The dead side gets its 120 V backward through the motors. Two legs that are really there read 240 V to each other."),
 blade:{t:"A blade in the disconnect doesn't make contact",n:2,f:(B,i)=>{K(B,"di")["o"+(i+1)]=true},why:(i)=>`240 V arrive at the top, and the disconnect is pushed in. But the full 240 V stand across one of its blades, from L${i+1} to T${i+1}. A good blade reads 0.`,fix:"New disconnect. A blade that sits loose gets hot, and the heat burns it."},
 pole:{t:"One pole of the contactor doesn't make contact",n:2,f:(B,i)=>{K(B,"cc")["r"+(i+1)]="open"},why:(i)=>`240 V arrive at L1 and L2, and the contactor is in. But the full 240 V stand between L${i+1} and T${i+1}. A closed pole drops next to nothing.`,fix:"New contactor. Its looks alone prove nothing: the other pole is just as pitted, and works."},
 wireL:snap("A wire in the 240 V circuit is broken","240 V",["di.T1 cc.L1","di.T2 cc.L2","cc.T2 ca.C","pa.L1 di.L1","pa.L2 di.L2"],"New wire of the same size, and a clean lug. Most of these burn off at a loose screw."),
 cap:{t:"The compressor's side of the run capacitor is weak",f:has("ca",{kh:.2}),why:"With its wires off, HERM to C reads 11 µF in place of 55. The start winding gets too little current, so the compressor only hums, until its overload opens.",fix:"New 55/5 µF capacitor with at least the same volts. Switch off and discharge the old one before you touch it."},
 wireK:snap("A wire to the compressor is broken","",["ca.HERM co.S","cc.T1 co.C","ca.C co.R"],"New wire and a new push-on terminal. Loose terminals at a compressor get hot and burn the wire off.",i=>i?"Without this wire no current flows at all, so the compressor doesn't even hum.":"Without its start winding the compressor only hums."),
 wStart:{t:"The compressor's start winding is open",f:has("co",{wo:"start"}),why:"With the power off and the shell cool, C to R reads about 0.5 Ω, but S reads OL to both of them. No current gets through the start winding, so it only hums.",fix:"The compressor is lost. Before you order a new one, measure once more with all three wires off."},
 wRun:{t:"The compressor's run winding is open",f:has("co",{wo:"run"}),why:"C to S reads about 2 Ω, but R reads OL to both of them. It isn't the overload: an open overload takes C away, and S to R would still read.",fix:"The compressor is lost. Before you order a new one, measure once more with all three wires off."},
 seized:{t:"The compressor is stuck",f:has("co",{stuck:true}),why:"The capacitor has its 55 µF, the windings read right, and all three terminals get power. It still only hums at over 100 A: the rotor doesn't turn.",fix:"A hard start kit gets some of them going again for a while. Plan for a new compressor."},
 capF:{t:"The fan's side of the run capacitor is dead",f:has("ca",{kf:0}),why:"With its wires off, FAN to C reads 0 µF in place of 5. The motor only hums. Push the blade with a stick and it runs, whichever way you push it.",fix:"New 55/5 µF capacitor. There's nothing wrong with the motor."},
 fOpen:{t:"The fan motor is burnt open",f:has("fa",{wo:"com"}),why:"240 V arrive at its black and white wires, and it never made a sound. With the wires off, black reads OL to white and to brown.",fix:"New motor with the same volts, horsepower, speed and direction, and a new capacitor with it."},
 fSeized:{t:"The fan motor's bearings are stuck",f:has("fa",{stuck:true}),why:"It gets 240 V, the capacitor has its 5 µF and the windings read right. It hums, but a push with a stick doesn't move it. After a minute its overload opens, and then it reads like a burnt motor until it has cooled down.",fix:"New motor with the same volts, horsepower, speed and direction, and a new capacitor with it."},
 wireF:snap("A wire to the fan motor is broken","",["cc.T1 fa.BK","ca.C fa.WH","ca.FAN fa.BN"],"New wire. Tie it down, away from the blade and the hot pipe.",i=>i<2?"Without this wire the motor gets no current at all.":"Without its start winding the motor only hums."),
 fStart:{t:"The fan motor's start winding is open",f:has("fa",{wo:"start"}),why:"With the wires off, black to white reads right, but brown reads OL to both. It hums and runs only when you push it, just as with a dead capacitor. But the capacitor has its 5 µF.",fix:"New motor with the same volts, horsepower, speed and direction, and a new capacitor with it."},
 weld:{t:"The contactor's poles are welded together",f:has("cc",{weld:true}),why:"There's no voltage at its coil, and it's still in. Nothing holds it but its own contacts.",fix:"Switch it off at the disconnect and put in a new contactor. Then look for the reason: hard starts, many starts in a row, or too few volts at the coil."},
 cabRY:{t:"R and Y touch in the thermostat cable",f:rub("fu.2 ts.R","ts.Y lp.2"),why:"The coil has its 24 V although nobody calls. Pull the yellow wire off the thermostat, and the coil still has them. So they don't come through the thermostat.",fix:"Find the worn spot, or pull a new cable."},
 tsStuck:{t:"The thermostat's Y contact is stuck closed",f:has("ts",{ys:true}),why:"The coil has its 24 V, and loses them as soon as you pull the yellow wire off the thermostat. So they come through its contact, although the display doesn't call.",fix:"New thermostat."},
 cGr:{t:"A compressor winding is shorted to ground",f:has("co",{gr:.4}),why:"With its wires off, its terminals read 3 Ω and less to the bare metal of the shell. A good compressor reads many megohms, or OL.",fix:"The compressor is lost. A burnt motor can leave acid in the oil: test it, clean the system and put in new filter driers."},
 fGr:{t:"The fan motor is shorted to ground",f:has("fa",{gr:.4}),why:"With its wires off, white reads less than 1 Ω to the motor's bare metal. The compressor is clean: without the fan it reads OL to ground.",fix:"New motor and a new capacitor. Look for water that runs down the shaft or the wires."},
 wSh:{t:"Two wires to the compressor have rubbed through and touch",f:rub("cc.T1 co.C","ca.C co.R"),why:"With the black and the red wire pulled off the compressor, it reads right and OL to ground. But the loose ends read 0.1 Ω to each other. The fan motor, which still sits between them, would read about 30.",fix:"New wires. Keep them off pipes and sharp edges, and tie them down."}
},
ah:{
 seqO:{t:"The sequencer's heater is burnt open",f:has("se",{open:true}),why:"H1 and H2 have had the full 24 V for minutes, but its contacts never close. With a wire off, the little heater inside reads OL.",fix:"New sequencer with the same contacts and the same delay."},
 seqS:{t:"The sequencer's heater is shorted, and that blew the fuse",f:has("se",{short:true}),why:"The strip in the fuse is burnt through. A new fuse would blow too: with a wire pulled off, H1 to H2 reads 0.6 Ω in place of about 110.",fix:"New sequencer first, then a new 3 A fuse. The fuse did its job: without it the transformer would be gone."},
 wireW:snap("A wire in the 24 V circuit is broken","24 V",["x.R fu.1","fu.2 fl.2","fl.1 ts.R","ts.W se.H1","se.H2 re.B","re.B x.C"]),
 xfO:dead24("The transformer is dead","240 V","COM to 240"),
 cabWC:{t:"W and C touch in the thermostat cable, and that blew the fuse",f:rub("ts.W se.H1","x.C ts.C"),why:"The strip in the fuse is burnt through. The sequencer's heater is good. But with the white wire pulled off at the sequencer, its loose end still reads 0.1 Ω to C.",fix:"Find the worn spot, or pull a new cable. Then a new 3 A fuse."},
 flO:{t:"The float switch doesn't close, although the pan is dry",f:has("fl",{fail:true}),why:"The full 24 V stand across it. With a dry pan it should be closed. Everything on R is dead because of it.",fix:"See if the float moves freely: slime can hold it up. If it does, put in a new switch."},
 tsW:stuckY("The thermostat doesn't close R to W","R and W","wf","It says it's heating."),
 leg:deadPole("From L1 to ground and from L2 to ground you read 120 V, but between L1 and L2 you read 0. So the strips, the blower and the transformer have no voltage, although the breaker is on."),
 el1:{t:"Heat strip 1 is broken inside",f:has("s1",{brk:true}),why:"It gets its 240 V and stays dark. With a wire off it reads OL in place of about 11.5 Ω: the element, its fusible link or its limit is open.",fix:"See which of the three it is. A burnt link means that there was too little air: check the filter and the blower before you put in a new one."},
 el2:{t:"Heat strip 2 is broken inside",f:has("s2",{brk:true}),why:"It gets its 240 V and stays dark. With a wire off it reads OL in place of about 11.5 Ω: the element, its fusible link or its limit is open.",fix:"See which of the three it is. A burnt link means that there was too little air: check the filter and the blower before you put in a new one."},
 seqB:{t:"The sequencer's second contact doesn't close",f:has("se",{bf:true}),why:"The sequencer has had its 24 V for minutes and strip 1 is hot. But the full 240 V still stand between M3 and M4.",fix:"New sequencer with the same contacts and the same delay."},
 wireS:snap("A wire to the heat strips is broken","240 V",["se.M1 se.M3","se.M4 s2.1","se.M2 s1.1"],"New wire, made for the heat in there, and a clean terminal. A 5 kW strip takes about 21 A: loose terminals burn."),
 blO:{t:"The blower motor is burnt open",f:has("bl",{wo:"com"}),why:"240 V arrive at its black and white wires, and it never made a sound. With the wires off, white reads OL to every speed.",fix:"New motor and a new capacitor. Then see that the strips' limits still close."},
 re12:{t:"The fan relay's contact 1 to 2 is burnt",f:has("re",{nonc:true}),why:"The strip is hot, the relay is out, and the full 240 V stand between 1 and 2. Set the fan to On, and the blower runs through 1 and 3: the motor is fine.",fix:"New relay."},
 blCap:{t:"The blower's capacitor is dead",f:has("bl",{k:0}),why:"The motor gets 240 V and hums. By hand the wheel turns freely. With a wire off, the capacitor reads 0 µF in place of 10.",fix:"New 10 µF capacitor with at least the same volts."},
 blSeized:{t:"The blower's bearings are stuck",f:has("bl",{stuck:true}),why:"The motor gets 240 V and hums, and its capacitor has 10 µF. But by hand the wheel doesn't turn.",fix:"New motor and a new capacitor. See that the wheel sits right and turns freely."},
 wireB:snap("A wire to the blower is broken","240 V",["se.M2 re.2","re.1 bl.BK","pb.2b bl.WH"]),
 seqW:{t:"The sequencer's first contact is welded",f:has("se",{weld:true}),why:"H1 and H2 have no voltage, and still M1 to M2 is closed. It keeps strip 1 hot, and the blower runs with it.",fix:"Switch it off at the breaker right away, then a new sequencer. A strip that no thermostat can stop is a fire waiting to happen."},
 reW:{t:"The fan relay's contact is welded to 3",f:has("re",{weld:true}),why:"Its coil has no voltage and the relay is out, but 1 to 3 is still closed. So the blower gets L1 all the time.",fix:"New relay."},
 cabRG:{t:"R and G touch in the thermostat cable",f:rub("fl.1 ts.R","ts.G re.A"),why:"The relay's coil has its 24 V. Pull the green wire off the thermostat, and the coil still has them. So they don't come through the thermostat.",fix:"Find the worn spot, or pull a new cable."},
 tsG:{t:"The thermostat's G contact is stuck closed",f:has("ts",{gs:true}),why:"The relay drops out as soon as you pull the green wire off the thermostat. So its 24 V come through the contact inside, although the fan is on Auto and nothing calls.",fix:"New thermostat."},
 fanOn:{sight:true,t:"Nothing is broken: the thermostat's fan switch is on",f:has("ts",{fan:"on"}),why:"The display says FAN. Somebody has set the fan from Auto to On, so R to G is closed and the relay does what it's told. Set it back to Auto, and the blower stops.",fix:"Set the fan to Auto and show the customer the switch. One look at the thermostat first saves an hour."}
},
furn:{
 psF:{t:"The pressure switch doesn't close",f:has("ps",{fail:true}),why:"The inducer runs, and the full 24 V stand across the pressure switch. The limit and the rollout switch are closed.",fix:"Don't order a switch yet. Put a manometer on its hose: with too little draft the switch is right, and you look for a blocked flue, a cracked hose or water in the drain."},
 limF:{t:"The high limit doesn't close",f:has("li",{fail:true}),why:"The furnace is cold, so the limit should be closed. But the full 24 V stand across it. The board can't tell it from an open pressure switch: both sit in the same string.",fix:"New limit with the same opening temperature. Check the filter and the blower too: a limit wears out when it has to open again and again."},
 roT:{t:"The rollout switch has tripped",f:has("ro",{open:true}),why:"The full 24 V stand across it, and its button has popped out. It felt flames where there should be none.",fix:"Don't just push the button. Find out why first: blocked flue, dirty burners, cracked heat exchanger. Then watch the burners light."},
 wireS:snap("A wire in the safety string is broken","24 V",["bd.LS li.1","li.2 ro.1","ro.2 ps.1","ps.2 bd.PS"]),
 indM:{t:"The inducer motor is burnt open",f:has("in",{open:true}),why:"The board sends 120 V to it, and it doesn't turn. With the power off it reads OL in place of about 13 Ω. Without draft the pressure switch is right to stay open.",fix:"New inducer with a new gasket. Then check that the pressure switch closes."},
 indW:snap("A wire to the inducer is broken","120 V",["bd.IND in.1","in.2 bd.N4"]),
 indK:{t:"The board doesn't switch the inducer on",f:has("bd",{indf:true}),why:"The board has power and a call at W, and flashes. But between IND and N there are never any volts: its relay for the inducer doesn't close.",fix:"New control board. Measure the inducer first: a shorted motor would burn the new relay as well."},
 hsO:{t:"The igniter is cracked",f:has("hs",{open:true}),why:"It gets 120 V while the board warms it up, and stays dark. With the power off it reads OL in place of about 60 Ω.",fix:"New igniter. Hold it by its ceramic base: the element breaks easily. Then measure the voltage it gets: more than 125 V shortens its life."},
 hsK:{t:"The board doesn't send 120 V to the igniter",f:has("bd",{hsif:true}),why:"The inducer runs and the pressure switch has closed. The board says it warms the igniter, but between HSI and N there are no volts. The igniter itself reads about 60 Ω.",fix:"New control board."},
 gvO:{t:"The gas valve's coil is burnt open",f:has("gv",{open:true}),why:"The igniter glows and the valve gets its 24 V. But with a wire off, its coil reads OL in place of about 44 Ω.",fix:"New gas valve. Afterwards look for leaks with soap, and set the manifold pressure."},
 gvK:{t:"The board doesn't open the gas valve",f:has("bd",{gvf:true}),why:"The igniter glows and 24 V come back at PS. But when it's time for gas, MV has no volts to C. The valve's coil is good.",fix:"New control board."},
 nogas:{t:"No gas gets to the valve",f:B=>{B.env.nogas=true},why:"The igniter glows, the valve gets its 24 V and its coil reads about 44 Ω. Everything electrical does its part, and there's still no flame.",fix:"Look at the shutoff valve first, then measure the gas pressure at the inlet of the valve."},
 wireH:snap("A wire to the igniter is broken","120 V",["bd.HSI hs.2","hs.1 bd.N5"]),
 wireG:snap("A wire to the gas valve is broken","24 V",["bd.MV gv.1","gv.2 bd.MC"]),
 doF:{t:"The door switch doesn't close",f:has("dr",{fail:true}),why:"The door is on and holds it in, but the full 120 V stand across it. Nothing behind it has power.",fix:"New switch. Never leave a jumper on it: it stops the blower while the door is off."},
 cabRC:{t:"R and C touch in the thermostat cable, and that blew the board's fuse",f:rub("bd.R ts.R","bd.C ts.C"),why:"The transformer gives its 24 V, but between R and C of the board there are none: the 3 A fuse is burnt through. With the red wire pulled off at the board, its loose end still reads 0.1 Ω to C.",fix:"Find the worn spot, or pull a new cable. Then a new 3 A fuse on the board."},
 xfO:dead24("The transformer is dead","120 V","120 to COM"),
 bdDead:{t:"The control board is dead",f:has("bd",{dead:true}),why:"120 V between L1 and N, 24 V between R and C, and a call at W. The board gets all it needs and does nothing.",fix:"New control board. Take a picture of the wires before you pull them off."},
 brkL:{t:"The breaker is on, but gives no voltage",f:has("pa",{lost:true}),why:"Right at the breaker there are 0 V between its terminal and the neutral, although it's switched on.",fix:"Switch it all the way off and on again. If it stays dead, it needs a new breaker."},
 wireP:snap("A wire that feeds the board is broken","",["pa.H dr.1","dr.2 bd.L1","pa.N bd.N","bd.XF x.H","x.N bd.N2","x.R bd.S1","x.C bd.S2"]),
 blO:{t:"The blower motor is burnt open",f:has("bl",{wo:"com"}),why:"The board sends 120 V to its blue wire, and it never made a sound. With the wires off, white reads OL to every speed.",fix:"New motor and a new capacitor."},
 bdFan:{t:"The board doesn't switch the blower on",f:has("bd",{fanf:true}),why:"The burners have been on for more than 30 s, but between HEAT and N there are no volts, and none at COOL with the fan switch on. The motor itself reads right.",fix:"New control board. Measure the motor first: a shorted one would burn the new relays as well."},
 blCap:{t:"The blower's capacitor is dead",f:has("bl",{k:0}),why:"The motor gets 120 V and hums. By hand the wheel turns freely. With a wire off, the capacitor reads 0 µF in place of 10.",fix:"New 10 µF capacitor with at least the same volts."},
 blSeized:{t:"The blower's bearings are stuck",f:has("bl",{stuck:true}),why:"The motor gets 120 V and hums, and its capacitor has 10 µF. But by hand the wheel doesn't turn.",fix:"New motor and a new capacitor. See that the wheel sits right and turns freely."},
 wireB:snap("A wire to the blower is broken","120 V",["bd.HEAT bl.BU","bl.WH bd.N3"])
},
hp:{
 dftO:{t:"The coil thermostat doesn't close",f:has("df",{fail:true}),why:"The coil is far below freezing, so it should be closed. But the full 24 V stand across it. The board thinks that the coil is warm and never starts a defrost.",fix:"New coil thermostat. It has to sit tight on the pipe, under its insulation. Then short the test pins and melt the ice."},
 bdDead:{t:"The defrost board is dead",f:has("bd",{dead:true}),why:"It has 24 V between R and C. Between its two DFT terminals you read 0 V, so the coil thermostat is closed and its wires are good. But even with the test pins shorted no 24 V come out at RV, and the fan keeps running.",fix:"New defrost board. Set its time to the same minutes as the old one."},
 rvO:{t:"The reversing valve's coil is burnt open",f:has("rv",{open:true}),why:(i,B,g)=>g==="hpA"?"With the test pins shorted, the board sends 24 V to the valve and stops the fan. But the valve doesn't move, so no hot gas gets to the coil. With a wire off, its coil reads OL in place of about 14 Ω.":"It gets its 24 V. But with a wire off, its coil reads OL in place of about 14 Ω. Without the coil this valve stays in heating.",fix:"New coil. It slides on the valve's stem and doesn't open the refrigerant circuit. Never power it off the stem: it burns."},
 wireD:snap("A wire at the defrost board is broken","24 V",["bd.RV rv.1","rv.2 bd.C","bd.T1 df.1","bd.T2 df.2"],"",i=>i<2?"So the valve never gets its 24 V, and no hot gas comes to melt the ice.":"So the board never hears that the coil is cold."),
 fanK:{t:"The board's fan contact is burnt",f:has("bd",{fan:true}),why:"It heats, so the outdoor fan should run. But the full 240 V stand between DF1 and DF2 on the board. Without air the coil can only ice up.",fix:"New defrost board. Then short the test pins and melt the ice."},
 fanM:{t:"The outdoor fan motor is burnt open",f:has("fa",{wo:"com"}),why:"240 V arrive at its black and white wires, and it stands still without a sound. With the wires off, black reads OL to white and to brown. Without air the coil can only ice up.",fix:"New motor and a new capacitor. Then short the test pins and melt the ice."},
 locO:{t:"The loss of charge switch is open",f:B=>{B.env.lost=true;B.env.ps=B.env.pd=12;K(B,"lp").open=true},why:"The full 24 V stand across it. It does its job: it opens at 23 psig, and there are only 12 psig left in the system.",fix:"Find the leak and repair it, pull a vacuum and weigh in the charge."},
 hpsF:{t:"The high pressure switch doesn't close",f:has("hp",{fail:true}),why:"The unit has been off for hours, so the pressure is low, and still the full 24 V stand across it. A closed switch drops nothing.",fix:"New switch with the same settings. Never leave a jumper on it."},
 coilO:{t:"The contactor's coil is burnt open",f:has("cc",{coil:"open"}),why:"The full 24 V arrive at its two terminals, but nothing pulls in. With a wire off, the coil reads OL in place of about 11 Ω.",fix:"New contactor with the same coil voltage and at least the same amps."},
 wireY:snap("A wire in the contactor's 24 V circuit is broken","24 V",["ts.Y bd.Y","bd.CC hp.1","hp.2 lp.2","lp.1 cc.A2","cc.A1 bd.C"],"Put in a new wire. Look along the thin cable outdoors first: a string trimmer cuts it easily."),
 tsY:stuckY("The thermostat doesn't close R to Y","R and Y","yf","It says it's heating, and it turns the strips on."),
 jam:{t:"The contactor is jammed",f:has("cc",{jam:true}),why:"The coil gets its 24 V, reads 11 Ω and takes current, so it pulls. But nothing moves: something holds the contacts back.",fix:"Switch off and look inside. Ants and dirt are common. If it doesn't move freely by hand, put in a new one."},
 rvStuck:{t:"The reversing valve is stuck",f:has("rv",{stuck:true}),why:"Its coil gets 24 V, reads about 14 Ω and takes current. So the coil pulls, but the slide inside the valve doesn't move over.",fix:"Switch it between heating and cooling a few times with the compressor running: sometimes that frees it. If not, it needs a new valve."},
 tsO:stuckY("The thermostat doesn't close R to O","R and O","of","It's set to cool."),
 bdO:{t:"The defrost board doesn't pass O on to the valve",f:has("bd",{of:true}),why:"24 V come in at O, but none go out at RV: the full 24 V stand between the two.",fix:"New defrost board. Set its time to the same minutes as the old one."},
 wireO:snap("A wire to the reversing valve is broken","24 V",["ts.O bd.O","bd.RV rv.1","rv.2 bd.C"],"",()=>"Without 24 V this valve stays in heating.")
},
cool:{
 btF:{t:"The box thermostat doesn't close",f:has("bt",{fail:true}),why:"The box is far above its setting, and the full 240 V stand across it. So the solenoid valve stays shut and the low side is pumped down. The low pressure control is right to be open.",fix:"New thermostat. Its bulb belongs in the air that comes back to the coil."},
 soO:{t:"The solenoid valve's coil is burnt open",f:has("so",{open:true}),why:"It gets its 240 V, but with a wire off it reads OL in place of about 480 Ω. The valve stays shut and the low side stays empty. The low pressure control is right to be open.",fix:"New coil for the same voltage. Never power it off the valve's stem: it burns."},
 soStuck:{t:"The solenoid valve is stuck shut",f:has("so",{stuck:true}),why:"Its coil gets 240 V, reads about 480 Ω and takes current. But your low side gauge stays near zero: no liquid comes through.",fix:"Pump down, take the valve apart and clean it, or put in a new one. A filter drier in front of it catches the dirt."},
 lpcF:{t:"The low pressure control doesn't close",f:has("lc",{fail:true}),why:"The solenoid valve is open and your low side gauge is far above the cut-in of 20 psig. Still the full 240 V stand across the control.",fix:"New control. Set its cut-in and cut-out with the gauge, not by the numbers on its scale."},
 hpsF:{t:"The high pressure switch doesn't close",f:has("hp",{fail:true}),why:"The high side is far below its setting, and the full 240 V stand across it. A closed switch drops nothing.",fix:"New switch with the same settings. Never leave a jumper on it."},
 coilO:{t:"The contactor's coil is burnt open",f:has("cc",{coil:"open"}),why:"The full 240 V arrive at its two terminals, but nothing pulls in. With a wire off, this 240 V coil reads OL in place of about 1,100 Ω.",fix:"New contactor. Look twice at the coil voltage: a 24 V coil burns up here."},
 wireC:snap("A wire in one of the control circuits is broken","240 V",["pb.1a bt.1","bt.2 so.1","so.2 pb.2a","di.T1 lc.1","lc.2 hp.1","hp.2 cc.A2","cc.A1 di.T2"]),
 btStuck:{t:"The box thermostat is stuck closed",f:has("bt",{stuck:true}),why:"The box is colder than its setting, but the thermostat reads 0 V across and the solenoid valve still has its 240 V. So the valve never shuts, and the compressor never pumps down.",fix:"New thermostat. Its bulb belongs in the air that comes back to the coil."},
 lpcStuck:{t:"The low pressure control is stuck closed",f:has("lc",{stuck:true}),why:"The solenoid valve is shut, and your low side gauge is far below the cut-out of 3 psig. The control should have opened long ago, but it reads 0 V across.",fix:"New control. In a vacuum there's no cold gas to cool the compressor's motor."},
 weld:{t:"The contactor's poles are welded together",f:has("cc",{weld:true}),why:"The low pressure control has opened and the coil has no voltage. The contactor is still in: nothing holds it but its own contacts.",fix:"Switch it off at the disconnect and put in a new contactor. Then look for the reason: hard starts, many starts in a row, or too few volts at the coil."},
 soLeak:{t:"The solenoid valve doesn't shut tight",f:has("so",{leak:true}),why:"The thermostat is open and the valve's coil has no voltage, so it should be shut. But your low side gauge stays up near 30 psig: liquid still comes through, and the suction never falls to the cut-out.",fix:"Dirt on the seat. Pump down, clean the valve or put in a new one, and put a new filter drier in front of it."}
},
frz:{
 ckM:{t:"The defrost clock's motor is dead",f:has("ck",{dead:true}),why:"Turn the dial by hand, and the defrost works: the heater takes 8.3 A. But by itself the clock never gets there. It has 240 V between 1 and N, and its dial stands still.",fix:"New clock. Set the time of day and the start times, and start a defrost by hand to melt the ice."},
 dhO:{t:"The defrost heater is burnt open",f:has("dh",{open:true}),why:"In a defrost it gets its 240 V and takes no current. With a wire off it reads OL in place of about 29 Ω.",fix:"New heater. Melt the ice first, and never chip at it: the coil is thin."},
 ckH:{t:"The clock's contact to the heater is burnt",f:has("ck",{f3:true}),why:"The clock is in defrost, but 3 stays dead: the full 240 V stand between 1 and 3.",fix:"New clock. Set the time of day and the start times, and start a defrost by hand to melt the ice."},
 wireH:snap("A wire to the defrost heater is broken","240 V",["ck.3 dh.1","dh.2 dt.C"]),
 dtOn:{t:"The DTFD switch is stuck closed on T",f:has("dt",{wst:true}),why:"The coil is frozen, but C to T is already closed. So terminal X has its 240 V all the time, and every defrost ends in the moment it starts.",fix:"New DTFD switch. It has to sit tight on the coil, where the ice melts last."},
 dtF:{t:"The DTFD switch doesn't close to F",f:has("dt",{nofan:true}),why:"The coil is cold, so C and F should be joined. But the full 240 V stand between them.",fix:"New DTFD switch. It has to sit tight on the coil."},
 efO:{t:"The evaporator fan's motor is burnt open",f:has("ef",{open:true}),why:"240 V arrive at its two wires, and it doesn't turn. With a wire off it reads OL in place of about 70 Ω.",fix:"New motor with the same volts, speed and direction."},
 ckF:{t:"The clock's contact 2 to 4 is burnt",f:has("ck",{f4:true}),why:"The clock is in refrigeration, but 4 is dead: the full 240 V stand between 2 and 4. The solenoid valve gets nothing either, so it doesn't cool at all.",fix:"New clock. Set the time of day and the start times."},
 wireF:snap("A wire to the evaporator fan is broken","240 V",["ck.4 ef.1","ef.2 dt.F"]),
 efStuck:{t:"The evaporator fan is stuck",f:has("ef",{stuck:true}),why:"It gets 240 V, takes current and reads about 70 Ω with a wire off. But it doesn't turn: ice in the blade, or dry bearings.",fix:"Switch off and turn the blade by hand. If the ice holds it, melt it and find out where it came from. If not, new motor."},
 dtT:{t:"The DTFD switch doesn't close to T",f:has("dt",{fail:true}),why:"The coil is above 55°F, so C and T should be joined. But the full 240 V stand between them. X never gets its second leg, and only the clock's own limit of 45 min ends the defrost.",fix:"New DTFD switch. It has to sit tight on the coil, where the ice melts last."},
 ckX:{t:"The clock's release coil is burnt open",f:has("ck",{fx:true}),why:"The DTFD switch has closed, and X has its full 240 V to 1. But the clock stays in defrost. With the brown wire off, 1 to X reads OL.",fix:"New clock. Set the time of day and the start times."},
 wireX:snap("The wire that ends the defrost is broken","240 V",["dt.T ck.X"])
},
hard:{
 scD:{t:"The start capacitor has worn out and burst",f:B=>{Object.assign(K(B,"sc"),{k:0,burst:true})},why:"With a wire off it reads 0 µF in place of about 97. The relay is good: its coil reads about 9 kΩ, and its contact is closed at rest. The run capacitor alone doesn't get this compressor going.",fix:"New start capacitor with the same µF, at least the same volts and a 15,000 Ω resistor across it."},
 prCoil:{t:"The potential relay's coil is open, and that burst the start capacitor",f:B=>{Object.assign(K(B,"sc"),{k:0,burst:true});K(B,"pr").coil="open"},why:"The capacitor reads 0 µF, but that isn't the whole story: 5 to 2 of the relay reads OL in place of about 9 kΩ. The relay never took the capacitor out, until it burst.",fix:"New relay and a new start capacitor. With only a new capacitor you'd be back tomorrow."},
 prO:{t:"The potential relay's contact doesn't close",f:has("pr",{fail:true}),why:"At rest 1 and 2 should be closed. With the power off and a wire off they read OL. So the start capacitor is good, but never gets into the circuit.",fix:"New relay with the same pick-up and drop-out volts."},
 rcD:{t:"The run capacitor is weak",f:has("rc",{k:.1}),why:"The start capacitor has its 97 µF, but with a wire off the run capacitor reads 5.5 µF in place of 55. The compressor needs both to get going, and the run capacitor to keep going.",fix:"New 55 µF capacitor with at least the same volts. Switch off and discharge the old one before you touch it."},
 stO:{t:"The compressor's start winding is open",f:has("co",{wo:"start"}),why:"With the wires off and the shell cool, C to R reads about 0.5 Ω, but S reads OL to both. The best start capacitor can't help here.",fix:"The compressor is lost."},
 wireK:snap("A wire of the start kit is broken","",["pr.1 sc.1","sc.2 co.R","pr.2 co.S"],"New wire and new push-on terminals. The start capacitor carries a lot of current for a moment."),
 seized:{t:"The compressor is stuck",f:has("co",{stuck:true}),why:"Both capacitors have their µF, the relay is closed at rest, and the windings read right. Even with the start kit it only hums at far more than 100 A: the rotor doesn't turn.",fix:"The compressor is lost. The start kit was good all along."}
},
boil:{
 zvO:{t:"The motor of zone valve 1 is burnt open",f:has("z1",{open:true}),why:"24 V arrive at its yellow wires, and its lever stays tight. With a wire off, the motor reads OL in place of about 52 Ω.",fix:"New motor or a new head. On many of these valves the head comes off without draining the system."},
 zvEnd:{t:"The end switch of zone valve 1 doesn't close",f:has("z1",{endfail:true}),why:"The valve is open: its lever is loose. But the full 24 V of the boiler control stand between its two red wires. Nobody tells the boiler that zone 1 needs heat.",fix:"New head: a new end switch comes with it. On many of these valves it goes on without draining the system."},
 t1W:{t:"Thermostat 1 doesn't close R to W",f:has("t1",{wf:true}),why:"It says it's heating, but the full 24 V stand between its terminals R and W. The contact inside doesn't close.",fix:"Pull both wires off and hold them together for a moment. If the valve opens now, that's the proof. Then put in a new thermostat."},
 wireZ:snap("A wire of zone 1 is broken","24 V",["x.R t1.R","t1.W z1.Y1","z1.Y2 x.C","aq.T1 z1.R1","aq.T2 z1.R2"],"",i=>i>2?"The valve is open, but the boiler never hears of it.":"The valve's motor never gets its 24 V."),
 zvStuck:{t:"Zone valve 1 is stuck shut",f:has("z1",{stuck:true}),why:"Its motor gets 24 V, reads about 52 Ω and takes current. But after more than a minute its lever is still tight.",fix:"Take the head off and turn the stem by hand. If it turns freely, a new head does it. If not, the valve is stuck and has to go."},
 xfO:dead24("The transformer of the zone valves is dead","120 V","120 to COM"),
 aqDead:{t:"The boiler control's own transformer is dead",f:has("aq",{dead:true}),why:"It has 120 V between L1 and L2, and both valves have closed their end switches. But it gives no 24 V, neither for its relay nor at B1 and B2.",fix:"New boiler control. Look for a short in the wires to T and T and to the gas valve first."},
 swF:{t:"The emergency switch doesn't close",f:has("sw",{fail:true}),why:"It's switched on, and the full 120 V stand across it. Nothing behind it has power.",fix:"New switch."},
 puO:{t:"The circulator is burnt open",f:has("pu",{open:true}),why:"The burners light, and C1 and C2 give 120 V to the pump. But it takes no current: with a wire off it reads OL in place of about 28 Ω. The hot water stays in the boiler.",fix:"New circulator, or a new motor for it if it can be taken off the housing."},
 gvO:{t:"The gas valve's coil is burnt open",f:has("gv",{open:true}),why:"B1 and B2 give it 24 V. But with a wire off, its coil reads OL in place of about 44 Ω.",fix:"New gas valve. Afterwards look for leaks with soap, and set the manifold pressure."},
 nogas:{t:"No gas gets to the valve",f:B=>{B.env.nogas=true},why:"The pump runs, the gas valve gets its 24 V and its coil reads about 44 Ω. Everything electrical does its part, and there's still no flame.",fix:"Look at the shutoff valve and the pilot first, then measure the gas pressure at the inlet of the valve."},
 aqC1:{t:"The boiler control's pump contact is burnt",f:has("aq",{cf:true}),why:"The burners light, so its relay is in. But the full 120 V stand between L1 and C1, and the pump gets nothing.",fix:"New boiler control. Measure the pump first: a shorted one would burn the new contact as well."},
 zvEndS:{t:"The end switch of zone valve 1 is stuck closed",f:has("z1",{endstuck:true}),why:"Both valves are shut, their levers are tight, and still T to T is closed. Pull a red wire off valve 1, and the boiler stops.",fix:"New head with a new end switch."},
 aqW:{t:"The boiler control's relay is welded",f:has("aq",{weld:true}),why:"The full 24 V stand between T and T: nobody calls. But C1 still gives 120 V to the pump.",fix:"New boiler control."},
 t1S:{t:"Thermostat 1 is stuck closed",f:has("t1",{ws:true}),why:"Valve 1 is open. Pull the white wire off thermostat 1, and the valve shuts. So its 24 V come through the contact inside, although the room is warm enough.",fix:"New thermostat."},
 cabRW:{t:"R and W touch in the cable of thermostat 1",f:rub("x.R t1.R","t1.W z1.Y1"),why:"Valve 1 is open. Pull the white wire off thermostat 1, and the valve still has its 24 V. So they don't come through the thermostat.",fix:"Find the worn spot, or pull a new cable."}
},
seal:{
 reH:{t:"The relay's holding contact is burnt",f:has("re",{nohold:true}),why:"At rest you read the full 24 V between 1 and 3 of the relay: R waits on one side, and C on the other through the coil. So both wires are good, and you can see that they sit on the right terminals. But when the relay is in, 1 doesn't get to 3.",fix:"New relay."},
 wireH:{...snap("A wire of the holding circuit is broken","",["sp.2 re.1","re.3 st.4"]),why:(i,B)=>`At rest there should be 24 V between 1 and 3 of the relay: R waits on one side, and C on the other through the coil. You read 0. The wire from ${wName2(B,["sp.2 re.1","re.3 st.4"][i])} reads OL with one end pulled off: it's broken inside.`},
 wrongT:{t:"A wire sits on the wrong terminal of the relay",moves:true,f:B=>{const w=mWire(B,"sp.2","re.1");w[w.a.t==="1"&&B.byId(w.a.p).k==="re"?"a":"b"].t="2"},why:"The wire from Stop sits on 2 in place of 1. You can see it, and measure it too: with Start held there are 24 V between 2 and C, where nothing should be. 1 to 2 is the resting contact, and it opens when the relay pulls in. The holding circuit needs 1 to 3.",fix:"Move the wire from 2 to 1."},
 spF:{t:"The Stop button's contact is open",f:has("sp",{fail:true}),why:"Nobody presses it, but with Start held the full 24 V stand across it. With the power off it reads OL.",fix:"New contact block for the button."},
 stF:{t:"The Start button's contact doesn't close",f:has("st",{fail:true}),why:"The full 24 V stand across it, and they're still there while you hold it.",fix:"New contact block for the button."},
 coilO:{t:"The relay's coil is burnt open",f:has("re",{coil:"open"}),why:"With Start held, the coil gets the full 24 V and nothing pulls in. With all its wires off it reads OL in place of about 18 Ω. As long as the light is connected, you measure the light.",fix:"New relay with a 24 V coil."},
 xfO:dead24("The transformer is dead","120 V","120 to COM"),
 wireS:snap("A wire in front of the coil is broken","",["pa.H x.H","pa.N x.N","x.R sp.1","sp.2 st.3","st.4 re.A","re.B x.C"],"",i=>i>1?"You only see that voltage while Start is held.":""),
 brkL:{t:"The breaker is on, but gives no voltage",f:has("pa",{lost:true}),why:"Right at the breaker there are 0 V between its terminal and the neutral, although it's switched on.",fix:"Switch it all the way off and on again. If it stays dead, it needs a new breaker."},
 spStuck:{t:"The Stop button's contact doesn't open",f:has("sp",{stuck:true}),why:"Hold Stop, and the relay stays in. With the power off and a wire off the button, it reads closed even while you hold it.",fix:"New contact block for the button. Until then, this machine has no Stop: lock it out."},
 reW2:{t:"The relay's fan contact is welded",f:has("re",{weld2:true}),why:"Stop works: the relay drops out and the light goes off. But 4 to 6 is still closed, and the fan runs on.",fix:"New relay. If it happens again, the fan is too much for this contact: put in a contactor."},
 reW:{t:"The relay's holding contact is welded",f:has("re",{weld:true}),why:"While you hold Stop, the relay is out and the fan stops. Let go, and it starts by itself: 1 to 3 is closed even with the relay out.",fix:"New relay. A machine that starts by itself is dangerous: lock it out until then."},
 cabSp:{t:"The two wires at the Stop button touch",f:rub("x.R sp.1","sp.2 st.3"),why:"Hold Stop, and the relay stays in. But with a wire off, the button itself opens as it should. The current goes around it, where the two wires have rubbed through.",fix:"New wires. Keep them out of the hinge and off sharp edges."}
}};
const CALLS=Object.keys(GROUPS).flatMap(g=>GROUPS[g].cause.map(a=>({id:g+"-"+a,g,s:GROUPS[g].s,a,c:GROUPS[g].say})));
