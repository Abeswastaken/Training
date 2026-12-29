/* ============ WIRING BOARD: every part you can put on the board, what it is made of and how it behaves ============
 T[type]: name, short (the label a new one gets), cat, w and h on a 10-unit grid, lab [x,y,anchor] where its name goes
  terms  [id, x, y, letter, "p"] terminals on the edge of the part. "p": a point only the meter can use (bare metal, the end of a fuse)
  inner  points inside it that nothing outside can reach
  init() its state, el(p,c) its loads, contacts and windings (see wire_sim.js), step(p,S,B) what it does in time
  set    settings: [key, name, values or [min,max,step,unit]]
  vis(p) what you can see without a tool, as a few words. A service call uses it: a cause that would look different is out
  do     [name, what happens(p,B)] things you can do to it by hand
 The pictures are in wire_art.js. Winding ohms are typical ones, no maker prints them for these parts. */
const isTxt=v=>typeof v==="string";
const tsVis=p=>{const s=p.st;return s.dis===false||s.dead?"blank display":`${s.mode}${s.mode==="off"?"":`, set to ${s.sp}`}${s.fan==="on"?", fan on":""}`};

/* ---------- the machine around the wiring: room, refrigerant pressures, flames and boxes ---------- */
/* R-410A pressure in psig at a saturation temperature, from the property tables the refrigeration pages use */
const PT410=[[-20,26.9],[0,48.9],[20,78.7],[40,118.4],[60,170.1],[80,235.6],[100,317.2],[120,417.7],[140,541.2],[150,611.5],[160,693]];
const psat410=t=>{const a=PT410;t=clampv(t,-20,160);for(let i=1;i<a.length;i++)if(t<=a[i][0]){const [x,p]=a[i-1],[y,q]=a[i];return p+(q-p)*(t-x)/(y-x)}return a[a.length-1][1]};
const newEnv=o=>Object.assign({Tout:95,room:77,pd:236,ps:236,tx:75,flame:false,duct:75,coil:75,frost:0,box:38,boil:150,min:600,burn:0},o||{},o&&o.zones?{zones:[...o.zones]}:{});
/* the room a thermostat hangs in. In a house with zones every thermostat has its own (st.zone) */
const roomAt=(p,e)=>!e?75:p.st.zone!=null&&e.zones?e.zones[p.st.zone]:e.room;
/* is one of these motors turning */
const turning=(B,t)=>B.parts.some(p=>p.type===t&&Math.abs(p.st.w||0)>.45);

/* what a breaker says when it trips. x: how many times its own amps went through it */
const brkTxt=(w,x)=>x>9?`Bang. ${w} breaker tripped at once: something is shorted.`:x>4?`${w} breaker tripped within seconds: far too much current.`:`${w} breaker tripped. It carried too much current for too long.`;
const LOADK={comp:1,cfan:1,blower:1};
const T={
/* ---------- power ---------- */
panel:{name:"Breaker panel, 240 V",short:"Panel",cat:"Power",w:140,h:150,lab:[70,-8],inner:["_a","_b"],
 terms:[["L1",20,150,"L1"],["L2",50,150,"L2"],["N",90,150,"N"],["G",120,150,"G"]],
 init:()=>({on:true,amps:40,v:240,h:0}),set:[["amps","Breaker",[15,20,25,30,35,40,50,60],"A"],["v","Voltage between L1 and L2",[240,230,208],"V"]],
 /* 208 V comes from two legs of a three-phase service, each 120 V to neutral */
 el(p,c){const s=p.st,leg=s.v===208?120:s.v/2;c.src("_a","gnd",s.low?leg*s.low:leg,0,.028,.018);c.src("_b","gnd",s.low?leg*s.low:leg,s.v===208?120:180,.028,.018);c.sw("_a","L1",s.on&&s.lost!=="L1",{k:"b1",sym:"brk"});c.sw("_b","L2",s.on&&s.lost!=="L2",{k:"b2",sym:"brk"});c.z("N","gnd",{r:.01,x:0});c.z("G","gnd",{r:.005,x:0})},
 step(p,S,B){const s=p.st;if(!s.on)return;const i=Math.max(S.i(p,"b1"),S.i(p,"b2")),x=i/s.amps;s.h=heatUp(s.h||0,x,S.dt,60);if(x>9||s.h>1.35){s.on=false;s.trip=true;s.h=0;S.flip();B.say(brkTxt("The",x),"bad")}},
 vis:p=>p.st.trip?"tripped":p.st.on?"on":"off",flip:p=>{const s=p.st;s.on=!s.on;s.trip=false;s.h=0}},
panel2:{name:"Breaker panel, two breakers",short:"Panel",cat:"Power",w:190,h:150,lab:[95,-8],inner:["_a","_b"],
 terms:[["L1",20,150,"L1"],["L2",50,150,"L2"],["L3",90,150,"L1"],["L4",120,150,"L2"],["N",150,150,"N"],["G",174,150,"G"]],
 init:()=>({on:true,on2:true,amps:40,amps2:15,v:240,h:0,h2:0}),set:[["amps","Left breaker",[15,20,25,30,35,40,50,60],"A"],["amps2","Right breaker",[15,20,25,30],"A"],["v","Voltage between L1 and L2",[240,230,208],"V"]],
 el(p,c){const s=p.st,leg=s.v===208?120:s.v/2;c.src("_a","gnd",s.low?leg*s.low:leg,0,.028,.018);c.src("_b","gnd",s.low?leg*s.low:leg,s.v===208?120:180,.028,.018);[["_a","L1","on"],["_b","L2","on"],["_a","L3","on2"],["_b","L4","on2"]].forEach(([a,b,k],i)=>c.sw(a,b,s[k]&&s.lost!==b,{k:"b"+(i+1),sym:"brk"}));c.z("N","gnd",{r:.01,x:0});c.z("G","gnd",{r:.005,x:0})},
 step(p,S,B){const s=p.st;[["on","amps","h","trip",1],["on2","amps2","h2","trip2",3]].forEach(([on,am,h,tr,n])=>{if(!s[on])return;const x=Math.max(S.i(p,"b"+n),S.i(p,"b"+(n+1)))/s[am];s[h]=heatUp(s[h]||0,x,S.dt,60);if(x>9||s[h]>1.35){s[on]=false;s[tr]=true;s[h]=0;S.flip();B.say(brkTxt(`The ${s[am]} A`,x),"bad")}})},
 vis:p=>[["on","trip","amps"],["on2","trip2","amps2"]].map(([a,b,c])=>`${p.st[c]} A ${p.st[b]?"tripped":p.st[a]?"on":"off"}`).join(", "),
 flips:p=>[["on","trip","h","amps"],["on2","trip2","h2","amps2"]].map(([a,b,h,c])=>[`${p.st[a]?"Switch off":"Switch on"} the ${p.st[c]} A breaker`,q=>{q.st[a]=!q.st[a];q.st[b]=false;q.st[h]=0}])},
panel1:{name:"Breaker, 120 V",short:"Breaker",cat:"Power",w:120,h:130,lab:[60,-8],inner:["_a"],
 terms:[["H",20,130,"L1"],["N",60,130,"N"],["G",100,130,"G"]],
 init:()=>({on:true,amps:15,h:0}),set:[["amps","Breaker",[15,20],"A"]],
 el(p,c){const s=p.st;c.src("_a","gnd",s.low?120*s.low:120,0,.05,.02);c.sw("_a","H",s.on&&!s.lost,{k:"b1",sym:"brk"});c.z("N","gnd",{r:.02,x:0});c.z("G","gnd",{r:.005,x:0})},
 step(p,S,B){const s=p.st;if(!s.on)return;const x=S.i(p,"b1")/s.amps;s.h=heatUp(s.h||0,x,S.dt,60);if(x>9||s.h>1.35){s.on=false;s.trip=true;s.h=0;S.flip();B.say(brkTxt("The",x),"bad")}},
 vis:p=>p.st.trip?"tripped":p.st.on?"on":"off",flip:p=>{const s=p.st;s.on=!s.on;s.trip=false;s.h=0}},
disc:{name:"Disconnect, pull-out",short:"Disconnect",cat:"Power",w:100,h:130,lab:[50,-8,null],
 terms:[["L1",30,0,"L1"],["L2",70,0,"L2"],["T1",30,130,"T1"],["T2",70,130,"T2"]],init:()=>({on:true}),
 el(p,c){const s=p.st;["1","2"].forEach(n=>c.sw("L"+n,"T"+n,(s.on||s["w"+n])&&!s["o"+n],{k:"d"+n,sym:"no",nm:"DISC"}))},
 vis:p=>p.st.on?"pushed in":"pulled out",flip:p=>{p.st.on=!p.st.on}},
fdisc:{name:"Fused disconnect",short:"Fused disconnect",cat:"Power",w:110,h:170,lab:[55,-8,null],
 terms:[["L1",30,0,"L1"],["L2",80,0,"L2"],["T1",30,170,"T1"],["T2",80,170,"T2"],["P1",30,82,"","p"],["P2",80,82,"","p"]],
 init:()=>({on:true,amps:30,h1:0,h2:0}),set:[["amps","Fuses",[15,20,25,30],"A"]],
 el(p,c){const s=p.st;["1","2"].forEach(n=>c.sw("L"+n,"P"+n,(s.on||s["w"+n])&&!s["o"+n],{k:"d"+n,sym:"no",nm:"DISC"}));c.sw("P1","T1",!s.b1,{k:"f1",sym:"fuse",nm:"F1"});c.sw("P2","T2",!s.b2,{k:"f2",sym:"fuse",nm:"F2"})},
 step(p,S,B){const s=p.st;[1,2].forEach(n=>{if(s["b"+n])return;const x=S.i(p,"f"+n)/s.amps;s["h"+n]=heatUp(s["h"+n]||0,x,S.dt,25);if(x>12||s["h"+n]>1.6){s["b"+n]=true;S.flip();B.say("A fuse in the disconnect blew.","bad")}})},
 vis:p=>p.st.on?"on":"off",flip:p=>{p.st.on=!p.st.on},do:[["Put in new fuses",p=>{p.st.b1=p.st.b2=false;p.st.h1=p.st.h2=0},p=>p.st.b1||p.st.b2]]},
pblk:{name:"Power block",short:"Power block",cat:"Power",w:170,h:70,lab:[85,-8],
 terms:[["1",0,20,"L1"],["2",0,50,"L2"],["1a",20,70,"L1"],["1b",40,70,"L1"],["1c",60,70,"L1"],["2a",110,70,"L2"],["2b",130,70,"L2"],["2c",150,70,"L2"]],init:()=>({}),
 el(p,c){["1","2"].forEach(n=>["a","b","c"].forEach(k=>c.sw(n,n+k,true,{r:.0005,k:n+k,sym:"wire"})))},vis:()=>""},
fuse:{name:"Blade fuse, 24 V",short:"Fuse",cat:"Power",w:80,h:40,lab:[40,-8],
 terms:[["1",0,20,"1"],["2",80,20,"2"]],init:()=>({amps:3,h:0}),set:[["amps","Fuse",[3,5],"A"]],
 el(p,c){c.sw("1","2",!p.st.blown,{k:"f",sym:"fuse",nm:"FU"})},
 step(p,S,B){const s=p.st;if(s.blown)return;const x=S.i(p,"f")/s.amps;s.h=heatUp(s.h||0,x,S.dt,4);if(s.h>1.35||x>12){s.blown=true;S.flip();B.say(`The ${s.amps} A fuse blew.`,"bad")}},
 vis:p=>p.st.blown?"blown: the strip inside is burnt through":"the strip inside is whole",do:[["Put in a new fuse",p=>{p.st.blown=false;p.st.h=0},p=>p.st.blown]]},
xfmr:{name:"Transformer 208/240 V to 24 V, 40 VA",short:"Transformer",cat:"Power",w:120,h:120,lab:[60,60,null],
 terms:[["COM",20,0,"COM"],["208",60,0,"208"],["240",100,0,"240"],["R",30,120,"R"],["C",90,120,"C"]],init:()=>({h:0}),
 el(p,c){const s=p.st,pri=s.open==="pri";c.xf("240","COM","R","C",27/240,s.open?1e9:1.45,.7,pri?0:9e-5,{dc:[null,s.open==="sec"?null:.7],k:"t",sym:"xf",nm:"TRANS"});if(!pri){c.dc("COM","208",52);c.dc("208","240",8)}
  c.xf("208","COM","240","COM",240/208,pri?1e9:6,3,0,{dc:null,k:"tap"})},
 step(p,S,B){const s=p.st,e=S.e(p,"t");if(s.open)return;const i=cx.abs(e.I2)/1.67;s.h=heatUp(s.h||0,i,S.dt,40);if(s.h>14){s.open="pri";s.burnt=true;s.h=0;S.flip();B.say("Smoke. The transformer burned out: its 24 V side was shorted and had no fuse.","bad")}
  const v=S.v(p,"240","COM");if(v>330){s.hv=(s.hv||0)+S.dt;if(s.hv>2){s.open="pri";s.burnt=true;S.flip();B.say("Smoke. The transformer got far too many volts.","bad")}}},
 vis:p=>p.st.burnt?"burnt":""},
xfmr1:{name:"Transformer 120 V to 24 V, 40 VA",short:"Transformer",cat:"Power",w:120,h:120,lab:[60,60,null],
 terms:[["H",30,0,"120"],["N",90,0,"COM"],["R",30,120,"R"],["C",90,120,"C"]],init:()=>({h:0}),
 el(p,c){const s=p.st;c.xf("H","N","R","C",27/120,s.open?1e9:1.45,.7,s.open==="pri"?0:3.6e-4,{dc:[s.open==="pri"?null:14,s.open==="sec"?null:.7],k:"t",sym:"xf",nm:"TRANS"})},
 step(p,S,B){const s=p.st,e=S.e(p,"t");if(s.open)return;const i=cx.abs(e.I2)/1.67;s.h=heatUp(s.h||0,i,S.dt,40);if(s.h>14){s.open="pri";s.burnt=true;s.h=0;S.flip();B.say("Smoke. The transformer burned out: its 24 V side was shorted and had no fuse.","bad")}
  if(S.v(p,"H","N")>165){s.hv=(s.hv||0)+S.dt;if(s.hv>1.5){s.open="pri";s.burnt=true;S.flip();B.say("Smoke. That transformer is made for 120 V and got 240 V.","bad")}}},
 vis:p=>p.st.burnt?"burnt":""},

/* ---------- switches ---------- */
tstat:{name:"Thermostat",short:"Thermostat",cat:"Controls",w:150,h:120,lab:[75,-8],
 terms:[["R",15,120,"R"],["C",45,120,"C"],["Y",75,120,"Y"],["G",105,120,"G"],["W",135,120,"W"]],
 init:()=>({mode:"cool",fan:"auto",sp:72,batt:true}),set:[["mode","System",["off","heat","cool"]],["fan","Fan",["auto","on"]],["sp","Set to",[50,90,1,"°F"]],["batt","Batteries",[true,false],v=>v?"in":"none"]],
 el(p,c){const s=p.st;c.sw("R","Y",s.y&&!s.yf||s.ys,{k:"y",sym:"tc",nm:"TSTAT"});c.sw("R","G",s.g&&!s.gf||s.gs,{k:"g",sym:"fan",nm:"FAN"});c.sw("R","W",s.wh&&!s.wf||s.ws,{k:"wh",sym:"th",nm:"TSTAT"});c.z("R","C",{r:1500,x:0,dc:null,k:"pw",sym:"box",nm:"DISPLAY"})},
 step(p,S,B){const s=p.st,t=roomAt(p,S.env);s.live=S.v(p,"R","C")>18;s.dis=s.batt||s.live;const was=(s.y?1:0)+(s.g?2:0)+(s.wh?4:0);
  if(!s.dis||s.dead){s.y=s.g=s.wh=false}else{const c=s.mode==="cool"&&(s.y?t>s.sp-.4:t>=s.sp+.6),h=s.mode==="heat"&&(s.wh?t<s.sp+.4:t<=s.sp-.6);s.y=c;s.wh=h;s.g=s.fan==="on"||c}
  if(((s.y?1:0)+(s.g?2:0)+(s.wh?4:0))!==was)S.flip()},
 vis:p=>tsVis(p)},
tstathp:{name:"Heat pump thermostat",short:"Thermostat",cat:"Controls",w:180,h:120,lab:[90,-8],
 terms:[["R",15,120,"R"],["C",45,120,"C"],["Y",75,120,"Y"],["G",105,120,"G"],["O",135,120,"O"],["W2",165,120,"W2"]],
 init:()=>({mode:"cool",fan:"auto",sp:72,batt:true}),set:[["mode","System",["off","heat","cool","em heat"]],["fan","Fan",["auto","on"]],["sp","Set to",[50,90,1,"°F"]]],
 el(p,c){const s=p.st;c.sw("R","Y",s.y&&!s.yf,{k:"y",sym:"tc",nm:"TSTAT"});c.sw("R","G",s.g,{k:"g",sym:"fan",nm:"FAN"});c.sw("R","O",s.o&&!s.of,{k:"o",sym:"tc",nm:"COOL"});c.sw("R","W2",s.wh,{k:"wh",sym:"th",nm:"AUX"});c.z("R","C",{r:1500,x:0,dc:null,k:"pw",sym:"box",nm:"DISPLAY"})},
 step(p,S,B){const s=p.st,t=S.env?S.env.room:75;s.live=S.v(p,"R","C")>18;s.dis=s.batt||s.live;const k=()=>[s.y,s.g,s.o,s.wh].map(x=>x?1:0).join(""),was=k();
  if(!s.dis||s.dead){s.y=s.g=s.o=s.wh=false}else{const cl=s.mode==="cool",ht=s.mode==="heat",em=s.mode==="em heat",c=cl&&(s.y?t>s.sp-.4:t>=s.sp+.6),h=(ht||em)&&((s.y||s.wh)?t<s.sp+.4:t<=s.sp-.6);s.y=c||(ht&&h);s.o=cl;s.wh=(em&&h)||(ht&&h&&t<s.sp-2.5);s.g=s.fan==="on"||c||h}
  if(k()!==was)S.flip()},
 vis:p=>tsVis(p)},
hps:{name:"High pressure switch",short:"HPS",cat:"Safeties",w:80,h:60,lab:[40,-8],terms:[["1",0,30,"1"],["2",80,30,"2"]],init:()=>({hi:610,re:420}),
 el(p,c){c.sw("1","2",!(p.st.open||p.st.fail),{k:"c",sym:"ph",nm:"HPS"})},
 step(p,S,B){const s=p.st,q=S.env?S.env.pd:200;if(!s.open&&q>=s.hi){s.open=true;S.flip();B.say(`${p.label} opened at ${s.hi} psig.`,"warn")}else if(s.open&&q<=s.re){s.open=false;S.flip();B.say(`${p.label} closed again at ${s.re} psig.`)}},vis:()=>""},
lps:{name:"Low pressure switch",short:"LPS",cat:"Safeties",w:80,h:60,lab:[40,-8],terms:[["1",0,30,"1"],["2",80,30,"2"]],init:()=>({lo:50,hi:95}),
 el(p,c){c.sw("1","2",!(p.st.open||p.st.fail),{k:"c",sym:"pl",nm:"LPS"})},
 step(p,S,B){const s=p.st,q=S.env?S.env.ps:200;if(!s.open&&q<=s.lo){s.open=true;S.flip();B.say(`${p.label} opened at ${s.lo} psig.`,"warn")}else if(s.open&&q>=s.hi){s.open=false;S.flip();B.say(`${p.label} closed again at ${s.hi} psig.`)}},vis:()=>""},
float:{name:"Condensate float switch",short:"Float switch",cat:"Safeties",w:80,h:70,lab:[40,-8],terms:[["1",0,30,"1"],["2",80,30,"2"]],init:()=>({}),
 el(p,c){c.sw("1","2",!(p.st.wet||p.st.fail),{k:"c",sym:"fl",nm:"FLOAT"})},vis:p=>p.st.wet?"the drain pan is full of water":"the drain pan is dry",
 do:[["Lift the float",p=>{p.st.wet=true},p=>!p.st.wet],["Clear the drain",p=>{p.st.wet=false},p=>p.st.wet]]},
limit:{name:"High limit switch",short:"Limit",cat:"Safeties",w:80,h:60,lab:[40,-8],terms:[["1",0,30,"1"],["2",80,30,"2"]],init:()=>({}),
 el(p,c){c.sw("1","2",!(p.st.open||p.st.fail),{k:"c",sym:"tl",nm:"LIMIT"})},
 step(p,S,B){const s=p.st,t=S.env?S.env.tx:75;if(!s.open&&t>=200){s.open=true;S.flip();B.say("The high limit opened at 200°F.","warn")}else if(s.open&&t<=160){s.open=false;S.flip();B.say("The high limit closed again at 160°F.")}},vis:()=>""},
roll:{name:"Rollout switch, manual reset",short:"Rollout switch",cat:"Safeties",w:80,h:60,lab:[40,-8],terms:[["1",0,30,"1"],["2",80,30,"2"]],init:()=>({}),
 el(p,c){c.sw("1","2",!(p.st.open||p.st.fail),{k:"c",sym:"tl",nm:"ROLLOUT"})},vis:p=>p.st.open?"its reset button has popped out":"its reset button is in",
 do:[["Push the reset button",p=>{p.st.open=false},p=>p.st.open]]},
psw:{name:"Draft pressure switch",short:"Pressure switch",cat:"Safeties",w:90,h:90,lab:[45,104],terms:[["1",0,40,"C"],["2",90,40,"NO"]],init:()=>({}),
 el(p,c){c.sw("1","2",p.st.on&&!p.st.fail||p.st.stuck,{k:"c",sym:"pd",nm:"PS"})},
 step(p,S,B){const s=p.st,on=turning(B,"inducer")&&!s.block;if(on!==!!s.on){s.td=(s.td||0)+S.dt;if(s.td>.6){s.on=on;s.td=0;S.flip()}}else s.td=0},vis:()=>""},
door:{name:"Door switch",short:"Door switch",cat:"Safeties",w:80,h:60,lab:[40,-8],terms:[["1",0,30,"1"],["2",80,30,"2"]],init:()=>({in:true}),
 el(p,c){c.sw("1","2",p.st.in&&!p.st.fail,{k:"c",sym:"no",nm:"DOOR"})},vis:p=>p.st.in?"the blower door holds it in":"the blower door is off",flip:p=>{p.st.in=!p.st.in}},
start:{name:"Start button",short:"Start",cat:"Controls",w:80,h:70,lab:[40,-8],terms:[["3",0,40,"3"],["4",80,40,"4"]],init:()=>({}),
 el(p,c){c.sw("3","4",p.st.in&&!p.st.fail,{k:"c",sym:"pbno",nm:"START"})},vis:()=>"",hold:true},
stop:{name:"Stop button",short:"Stop",cat:"Controls",w:80,h:70,lab:[40,-8],terms:[["1",0,40,"1"],["2",80,40,"2"]],init:()=>({}),
 el(p,c){c.sw("1","2",(!p.st.in||p.st.stuck)&&!p.st.fail,{k:"c",sym:"pbnc",nm:"STOP"})},vis:()=>"",hold:true},
toggle:{name:"Switch",short:"Switch",cat:"Controls",w:80,h:70,lab:[40,-8],terms:[["1",0,40,"1"],["2",80,40,"2"]],init:()=>({in:true}),
 el(p,c){c.sw("1","2",p.st.in&&!p.st.fail,{k:"c",sym:"tog",nm:"SW"})},vis:p=>p.st.in?"on":"off",flip:p=>{p.st.in=!p.st.in}},
boxstat:{name:"Box thermostat",short:"Box thermostat",cat:"Controls",w:100,h:110,lab:[50,-8],terms:[["1",30,110,"1"],["2",70,110,"2"]],init:()=>({sp:36,dif:4,in:true}),set:[["sp","Opens at",[-15,60,1,"°F"]],["dif","Closes above that by",[2,10,1,"°F"]]],
 el(p,c){c.sw("1","2",p.st.in&&!p.st.fail||p.st.stuck,{k:"c",sym:"tc",nm:"T'STAT"})},
 step(p,S){const s=p.st,t=S.env?S.env.box:38,on=s.in?t>s.sp:t>=s.sp+s.dif;if(on!==!!s.in){s.in=on;S.flip()}},vis:p=>`set to ${p.st.sp}`},
lpc:{name:"Low pressure control",short:"Low pressure control",cat:"Controls",w:120,h:120,lab:[60,-8],terms:[["1",40,120,"1"],["2",80,120,"2"]],init:()=>({cin:20,cout:3,in:true}),set:[["cin","Cuts in at",[5,60,1,"psig"]],["cout","Cuts out at",[0,30,1,"psig"]]],
 el(p,c){c.sw("1","2",p.st.in&&!p.st.fail||p.st.stuck,{k:"c",sym:"pl",nm:"LPC"})},
 step(p,S,B){const s=p.st,q=S.env?S.env.ps:40,on=s.in?q>s.cout:q>=s.cin;if(on!==!!s.in){s.in=on;S.flip();B.say(on?`${p.label} closed at ${s.cin} psig.`:`${p.label} opened at ${s.cout} psig.`)}},vis:p=>`set to ${p.st.cin} and ${p.st.cout}`},

/* ---------- relays ---------- */
cont:{name:"Contactor, 2-pole",short:"Contactor",cat:"Relays",w:130,h:150,lab:[65,60,null],
 terms:[["L1",35,0,"L1"],["L2",95,0,"L2"],["T1",35,150,"T1"],["T2",95,150,"T2"],["A1",0,100,"C1"],["A2",130,100,"C2"]],init:()=>({v:24,shunt:false}),set:[["v","Coil",[24,120,240],"V"],["shunt","Poles",[false,true],v=>v?"One + bar":"Two"]],
 el(p,c){const s=p.st,on=s.in||s.weld||s.push,q=(s.v/24)**2;c.sw("L1","T1",on&&s.r1!=="open",{r:+s.r1||.002,k:"p1",sym:"no",nm:"CC"});c.sw("L2","T2",(on||s.shunt)&&s.r2!=="open",{r:+s.r2||.002,k:"p2",sym:s.shunt?"wire":"no",nm:"CC"});
  if(s.coil!=="open")c.z("A1","A2",s.coil==="short"?{r:.6*q,x:0,k:"coil",sym:"coil",nm:"CC"}:{r:(s.in?18:11)*q,x:(s.in?126.7:26.6)*q,dc:11*q,k:"coil",sym:"coil",nm:"CC"})},
 step(p,S,B){const s=p.st,v=S.v(p,"A1","A2")*24/s.v;s.vc=v;if(s.jam){if(s.in){s.in=false;S.flip()}}else if(!s.coil)pullIn(p,S,B,v,18,11);else if(s.in){s.in=false;S.flip()}
  if(s.coil!=="open"&&(v>38||s.coil==="short"&&s.v>24&&v>12)){s.hc=(s.hc||0)+S.dt*(v/38)**2*(s.coil==="short"?4:1);if(s.hc>1.2){s.coil="open";s.burnt=true;S.flip();B.say(`Smoke. The contactor's ${s.v} V coil burned out.`,"bad")}}},
 vis:p=>(p.st.in||p.st.weld||p.st.push?"pulled in":"out")+(p.st.burnt?", coil burnt":"")+(p.st.pit||+p.st.r1||+p.st.r2||p.st.r1==="open"||p.st.r2==="open"?", contacts pitted":""),
 do:[["Push it in with an insulated tool",p=>{p.st.push=true},p=>!p.st.in&&!p.st.push],["Let go",p=>{p.st.push=false},p=>p.st.push]]},
relay:{name:"Fan relay, 90-340 type",short:"Fan relay",cat:"Relays",w:120,h:130,lab:[60,-8],
 terms:[["2",0,30,"2"],["1",0,60,"1"],["3",0,90,"3"],["5",120,30,"5"],["4",120,60,"4"],["6",120,90,"6"],["A",40,130,"coil"],["B",80,130,"coil"]],init:()=>({}),
 el(p,c){const s=p.st;c.sw("1","3",(s.in||s.weld)&&!s.nohold,{r:s.r1||.004,k:"no1",sym:"no",nm:"FR"});c.sw("1","2",!s.in&&!s.weld&&!s.nonc,{k:"nc1",sym:"nc",nm:"FR"});c.sw("4","6",s.in||s.weld2,{k:"no2",sym:"no",nm:"FR"});c.sw("4","5",!s.in&&!s.weld2,{k:"nc2",sym:"nc",nm:"FR"});
  if(s.coil!=="open")c.z("A","B",s.coil==="short"?{r:.6,x:0,k:"coil",sym:"coil",nm:"FR"}:{r:s.in?20:17.5,x:s.in?57:19.5,dc:17.5,k:"coil",sym:"coil",nm:"FR"})},
 step(p,S,B){const s=p.st,v=S.v(p,"A","B");s.vc=v;if(s.coil!=="open")pullIn(p,S,B,v,19,9);else if(s.in){s.in=false;S.flip()}
  if(s.coil!=="open"&&v>38){s.hc=(s.hc||0)+S.dt*(v/38)**2;if(s.hc>1.2){s.coil="open";s.burnt=true;S.flip();B.say("Smoke. The relay's 24 V coil burned out.","bad")}}},
 vis:p=>(p.st.in?"pulled in":"out")+(p.st.burnt?", coil burnt":"")},
seq:{name:"Heat sequencer",short:"Sequencer",cat:"Relays",w:110,h:120,lab:[150,64],
 terms:[["H1",0,40,"H1"],["H2",0,80,"H2"],["M1",40,0,"M1"],["M3",80,0,"M3"],["M2",40,120,"M2"],["M4",80,120,"M4"]],init:()=>({t:0}),
 el(p,c){const s=p.st;if(!s.open)c.z("H1","H2",{r:s.short?.6:110,x:0,k:"coil",sym:"heat",nm:"SEQ"});c.sw("M1","M2",s.a||s.weld,{k:"m1",sym:"no",nm:"SEQ"});c.sw("M3","M4",s.b&&!s.bf,{k:"m2",sym:"no",nm:"SEQ"})},
 /* its heater warms a small disk. The first contact closes after about 15 s, the second after about 35 s, and they open in turn */
 step(p,S){const s=p.st,on=!s.open&&S.v(p,"H1","H2")>17;s.t=clampv((s.t||0)+(on?S.dt/40:-S.dt/70),0,1);const a=s.a?s.t>.12:s.t>=.38,b=s.b?s.t>.45:s.t>=.88;if(a!==!!s.a||b!==!!s.b){s.a=a;s.b=b;S.flip()}},vis:()=>""},
potrel:{name:"Potential relay",short:"Potential relay",cat:"Relays",w:90,h:100,lab:[45,-8],terms:[["5",0,50,"5"],["2",45,100,"2"],["1",90,50,"1"]],init:()=>({}),
 el(p,c){const s=p.st;if(s.coil!=="open")c.z("5","2",{r:9000,x:12000,dc:9000,k:"coil",sym:"coil",nm:"PR"});c.sw("1","2",(!s.in||s.weld)&&!s.fail,{r:.02,k:"c",sym:"nc",nm:"PR"})},
 step(p,S,B){if(p.st.coil!=="open")pullIn(p,S,B,S.v(p,"5","2"),295,65);else if(p.st.in){p.st.in=false;S.flip()}},vis:()=>""},
clock:{name:"Defrost clock, 8145 type",short:"Defrost clock",cat:"Controls",w:190,h:190,lab:[95,-8],
 terms:[["1",20,190,"1"],["3",50,190,"3"],["2",80,190,"2"],["4",110,190,"4"],["N",140,190,"N"],["X",170,190,"X"]],init:()=>({d:false,t:0,fs:45}),set:[["fs","Ends at the latest after",[15,30,45,60,75,90,105],"min"]],
 el(p,c){const s=p.st;if(!s.nojump)c.sw("1","2",true,{r:.002,k:"j",sym:"wire"});if(!s.dead)c.z("1","N",{r:9000,x:9000,k:"m",sym:"tm",nm:"CLOCK"});c.sw("2","4",!s.d&&!s.f4,{k:"nc",sym:"nc",nm:"DT"});c.sw("1","3",s.d&&!s.f3,{k:"no",sym:"no",nm:"DT"});if(!s.fx)c.z("1","X",{r:900,x:600,k:"sol",sym:"coil",nm:"END"})},
 step(p,S,B){const s=p.st,e=S.env,run=S.v(p,"1","N")>170&&!s.dead;if(run&&e){e.min=((e.min||0)+S.dt/60)%1440;const q=e.min%360;/* 4 defrosts a day: 4 and 10, AM and PM */
   if(!s.d&&q>=240&&q<240+S.dt/60+1e-6)this.go(p,S,B);}
  if(s.d){s.t+=S.dt/60*(run?1:0);const warm=S.v(p,"1","X")>150&&!s.fx;if(warm||s.t>=s.fs){s.d=false;S.flip();B.say(warm?`Defrost ended by temperature after ${Math.round(s.t)} min.`:`Defrost ended by the clock after ${Math.round(s.t)} min.`)}}},
 go(p,S,B){const s=p.st;s.d=true;s.t=0;if(S)S.flip();B.say("The clock started a defrost.")},vis:p=>p.st.d?"in defrost":"in refrigeration",
 do:[["Turn the dial to start a defrost",(p,B)=>{T.clock.go(p,null,B);B.changed()},p=>!p.st.d],["Turn the dial past the defrost",p=>{p.st.d=false},p=>p.st.d]]},
dtfd:{name:"Defrost termination and fan delay switch",short:"DTFD switch",cat:"Controls",w:120,h:80,lab:[60,-8],terms:[["C",0,40,"C"],["T",120,20,"T"],["F",120,60,"F"]],init:()=>({}),
 el(p,c){const s=p.st;c.sw("C","T",(s.warm||s.wst)&&!s.fail,{k:"t",sym:"th2",nm:"DTFD"});c.sw("C","F",!s.warm&&!s.nofan,{k:"f",sym:"tc2",nm:"DTFD"})},
 step(p,S){const s=p.st,t=S.env?S.env.coil:0,w=s.warm?t>30:t>=55;if(w!==!!s.warm){s.warm=w;S.flip()}},vis:()=>""},
dft:{name:"Defrost thermostat on the coil",short:"Coil thermostat",cat:"Controls",w:80,h:60,lab:[40,-8],terms:[["1",0,30,"1"],["2",80,30,"2"]],init:()=>({}),
 el(p,c){c.sw("1","2",(p.st.cold||p.st.stuck)&&!p.st.fail,{k:"c",sym:"tc2",nm:"DFT"})},
 step(p,S){const s=p.st,t=S.env?S.env.coil:60,w=s.cold?t<60:t<=32;if(w!==!!s.cold){s.cold=w;S.flip()}},vis:()=>""},
dfb:{name:"Heat pump defrost board",short:"Defrost board",cat:"Controls",w:250,h:140,lab:[125,60,null],
 terms:[["R",20,140,"R"],["C",50,140,"C"],["Y",80,140,"Y"],["O",110,140,"O"],["W2",140,140,"W2"],["T1",190,140,"DFT"],["T2",220,140,"DFT"],["CC",60,0,"CC"],["RV",110,0,"RV"],["DF1",170,0,"DF1"],["DF2",210,0,"DF2"]],
 init:()=>({t:0,int:60}),set:[["int","Time between defrosts",[30,60,90],"min"]],
 el(p,c){const s=p.st;c.z("R","C",{r:900,x:0,dc:null,k:"pw",sym:"box",nm:"BOARD"});c.sw("Y","CC",true,{r:.05,k:"y",sym:"wire"});c.sw("O","RV",!s.d&&!s.of,{r:.05,k:"o",sym:"nc",nm:"DF"});c.sw("R","RV",s.d,{r:.05,k:"rv",sym:"no",nm:"DF"});c.sw("R","W2",s.d,{r:.05,k:"w",sym:"no",nm:"DF"});c.sw("DF1","DF2",!s.d&&!s.fan,{r:.004,k:"f",sym:"nc",nm:"DF"});c.sw("R","T1",true,{r:200,k:"s1",sym:"wire"});c.z("T2","C",{r:2000,x:0,dc:null,k:"s2",sym:"box",nm:"DFT INPUT"})},
 step(p,S,B){const s=p.st;if(S.v(p,"R","C")<17||s.dead){if(s.d){s.d=false;S.flip()}return}const cold=S.v(p,"T2","C")>12,y=S.v(p,"Y","C")>17;
  if(!s.d){if(!cold)s.t=0;else if(y)s.t+=S.dt/60;if(s.t>=s.int){s.d=true;s.t=0;S.flip();B.say(`The board started a defrost after ${s.int} min of heating with a frosted coil.`)}}
  else{s.t+=S.dt/60;if(!cold||s.t>=10){s.d=false;S.flip();B.say(cold?"The board ended the defrost after its limit of 10 min.":`Defrost ended by the coil thermostat after ${Math.round(s.t)} min.`);s.t=0}}},vis:p=>p.st.d?"in defrost":"",
 do:[["Short the test pins",(p,B)=>{if(!p.st.d){p.st.d=true;p.st.t=0;B.say("The test pins skip the wait: the board starts a defrost.")}},p=>!p.st.d]]},

/* ---------- loads ---------- */
comp:{name:"Compressor, 3 tons",short:"Compressor",cat:"Loads",w:150,h:180,lab:[84,62,null],inner:["_c","_r","_s"],
 M:{rm:.483,xm:.448,r2:1.228,x2:.822,Xm:27.99,a:1.242,ra:2.105,xa:2.212,J:900,rub:300},
 terms:[["C",0,60,"C"],["S",0,100,"S"],["R",0,140,"R"],["SH",100,0,"","p"]],init:()=>({w:0,h:0,scroll:false}),set:[["scroll","Kind",[false,true],v=>v?"Scroll":"Piston"]],
 el(p,c){const s=p.st,a=s.at||{C:"C",S:"S",R:"R"};c.sw(a.C,"_c",!s.ol&&s.wo!=="com",{k:"ol",sym:"ol",nm:"OL"});c.sw(a.R,"_r",s.wo!=="run",{k:"sr",sym:"wire"});c.sw(a.S,"_s",s.wo!=="start",{k:"ss",sym:"wire"});c.mot("_r","_c","_s",s.M||T.comp.M,s.w||0,{k:"m",sym:"mot",nm:"COMP"});c.z("SH","gnd",{r:.01,x:0});if(s.gr)c.z("_r","gnd",{r:s.gr,x:0,k:"gr"})},
 /* it has to push against the pressure difference from the first turn on */
 /* a scroll lets go of its pressure when it stops, so it starts with little load */
 load:(e,s)=>w=>{const f=(880+9.7*Math.max(0,(e?e.pd-e.ps:150)-25))*(s&&s.scroll?.3+.7*w*w:1);return w<0?-f:f},
 step(p,S,B){const s=p.st,e=S.e(p,"m"),I=cx.abs(cx.add(e.I,e.I2)),w=s.w;s.i=I;if(!s.ol)spinUp(p,S,B,e,T.comp.load(S.env,s));else if(s.w){s.w=0;B.moved=true}
  s.hum=I>3&&Math.abs(s.w)<.2&&!picksUp(w,s.w,S.dt);s.h=s.ol?s.h*Math.exp(-S.dt/600):heatUp(s.h||0,I/27,S.dt,100);
  if(!s.ol&&s.h>1.3){s.ol=true;s.w=0;S.flip();B.say("The compressor's overload opened: it drew too much current and got hot.","warn")}else if(s.ol&&s.h<.4){s.ol=false;S.flip();B.say("The compressor has cooled down and its overload closed again.")}},
 vis:p=>p.st.hum?"hums, but doesn't start":Math.abs(p.st.w)>.5?"running":p.st.ol?"silent, and its shell is hot":"silent"},
cfan:{name:"Condenser fan motor, 1/4 hp",short:"Condenser fan",cat:"Loads",w:150,h:150,lab:[75,60,null],inner:["_c","_r","_s"],
 M:{rm:31.9,xm:24.5,r2:44.8,x2:8,Xm:900,a:1.57,ra:140,xa:8,J:170,rub:7,coast:.5},
 terms:[["BK",30,150,"black"],["WH",60,150,"white"],["BN",90,150,"brown"],["BW",120,150,"brn/wht"],["SH",150,30,"","p"]],init:()=>({w:0,h:0}),
 el(p,c){const s=p.st;c.sw("BK","_c",!s.ol&&s.wo!=="com",{k:"ol",sym:"ol",nm:"OL"});c.sw("WH","_r",s.wo!=="run",{k:"sr",sym:"wire"});c.sw("BN","_s",s.wo!=="start",{k:"ss",sym:"wire"});c.sw("WH","BW",true,{r:.05,k:"sb",sym:"wire"});c.mot("_r","_c","_s",T.cfan.M,s.w||0,{k:"m",sym:"mot",nm:"COND FAN"});c.z("SH","gnd",{r:.01,x:0});if(s.gr)c.z("_r","gnd",{r:s.gr,x:0,k:"gr"})},
 load:w=>260*w*Math.abs(w),
 step(p,S,B){const s=p.st,e=S.e(p,"m"),I=cx.abs(cx.add(e.I,e.I2)),w=s.w;s.i=I;spinUp(p,S,B,e,s.brg?w=>T.cfan.load(w)+Math.sign(w||1)*230:T.cfan.load);s.hum=I>2&&Math.abs(s.w)<.15&&!picksUp(w,s.w,S.dt);s.h=s.ol?s.h*Math.exp(-S.dt/240):heatUp(s.h||0,I/1.9,S.dt,60);
  if(!s.ol&&s.h>1.45){s.ol=true;S.flip();B.say("The fan motor got hot and its overload opened.","warn")}else if(s.ol&&s.h<.4){s.ol=false;S.flip()}},
 vis:p=>(Math.abs(p.st.w)>.5?"turning":p.st.hum?"hums, but doesn't turn":"standing still")+(p.st.felt?`, by hand its blade ${p.st.stuck?"doesn't move":"turns freely"}`:""),
 do:[["Push the blade with a stick",(p,B)=>{p.st.felt=true;if(!p.st.stuck&&Math.abs(p.st.w)<.05){p.st.w=.16;B.changed()}},p=>Math.abs(p.st.w)<.05]]},
cap:{name:"Dual run capacitor 55/5 µF",short:"Run capacitor",cat:"Loads",w:110,h:130,lab:[55,60,null],terms:[["FAN",25,0,"FAN"],["C",55,0,"C"],["HERM",85,0,"HERM"]],init:()=>({uh:55,uf:5,kh:1,kf:1}),
 set:[["uh","HERM side",[25,30,35,40,45,50,55,60],"µF"],["uf","FAN side",[3,4,5,7.5,10],"µF"]],
 el(p,c){const s=p.st;c.cap("C","HERM",s.uh*s.kh,{k:"h",sym:"cap",nm:"CAP"});c.cap("C","FAN",s.uf*s.kf,{k:"f",sym:"cap",nm:"CAP"})},vis:p=>p.st.swell?"its top is swollen":""},
cap1:{name:"Run capacitor",short:"Run capacitor",cat:"Loads",w:80,h:110,lab:[40,60,null],terms:[["1",25,0,"1"],["2",55,0,"2"]],init:()=>({uf:55,k:1}),set:[["uf","Size",[3,4,5,7.5,10,15,25,35,45,55],"µF"]],
 el(p,c){c.cap("1","2",p.st.uf*p.st.k,{k:"h",sym:"cap",nm:"CAP"})},vis:p=>p.st.swell?"its top is swollen":""},
scap:{name:"Start capacitor 88-106 µF",short:"Start capacitor",cat:"Loads",w:80,h:110,lab:[40,60,null],terms:[["1",25,0,"1"],["2",55,0,"2"]],init:()=>({k:1,h:0}),
 el(p,c){const s=p.st;if(s.k)c.cap("1","2",97*s.k,{k:"h",sym:"cap",nm:"START CAP"});c.dc("1","2",15000)},
 /* made for a few seconds at a time */
 step(p,S,B){const s=p.st;if(!s.k)return;s.h=clampv((s.h||0)+(S.i(p,"h")>8?S.dt/14:-S.dt/60),0,2);if(s.h>1){s.k=0;s.burst=true;S.flip();B.say("The start capacitor burst. It stayed in the circuit for too long.","bad")}},vis:p=>p.st.burst?"its vent has blown out":""},
blower:{name:"Blower motor, 3 speeds",short:"Blower",cat:"Loads",w:180,h:170,lab:[90,62,null],inner:["_c","_m"],
 M1:{rm:1.7,xm:1.137,r2:5.062,x2:3.354,Xm:24,a:2.921,ra:26,xa:22.8,J:300,rub:9,coast:.5},M2:{rm:7,xm:13.8,r2:15.4,x2:4.18,Xm:79.3,a:1.213,ra:50,xa:36.5,J:300,rub:9,coast:.5},
 terms:[["WH",30,170,"white"],["BK",70,170,"black"],["BU",110,170,"blue"],["RD",150,170,"red"],["K1",128,24,"","p"],["K2",150,24,"","p"]],init:()=>({w:0,h:0,v:240,k:1}),set:[["v","Made for",[120,240],"V"]],
 /* the slower taps are more turns of the same winding, so a tap that isn't used carries voltage too */
 el(p,c){const s=p.st,q=s.v===120?1:4,M=s.v===120?T.blower.M1:T.blower.M2;c.sw("WH","_c",!s.ol&&s.wo!=="com",{k:"ol",sym:"ol",nm:"OL"});c.sw("BK","_m",s.wo!=="run",{r:.02,k:"hi",sym:"wire",nm:"HIGH"});c.xf("BU","_c","_m","_c",1/1.2,.12*q,.1*q,0,{dc:null,k:"med",sym:"tap",nm:"MED"});c.xf("RD","_c","_m","_c",1/1.42,.12*q,.1*q,0,{dc:null,k:"lo",sym:"tap",nm:"LOW"});c.dc("BU","_m",.5*q);c.dc("RD","_m",1.1*q);
  c.sw("K1","_m",!s.capoff,{r:.02,k:"k",sym:"wire"});c.cap("K1","K2",10*s.k,{k:"cap",sym:"cap",nm:"CAP"});c.mot("_m","_c","K2",M,s.w||0,{k:"m",sym:"mot",nm:"BLOWER"})},
 load:w=>520*w*Math.abs(w),
 step(p,S,B){const s=p.st,e=S.e(p,"m"),I=S.i(p,"ol"),w=s.w;s.i=I;const r=s.v===120?8.2:4.2;spinUp(p,S,B,e,T.blower.load);s.hum=I>r&&Math.abs(s.w)<.15&&!picksUp(w,s.w,S.dt);s.h=s.ol?s.h*Math.exp(-S.dt/240):heatUp(s.h||0,I/r,S.dt,60);
  if(!s.ol&&s.h>1.45){s.ol=true;S.flip();B.say("The blower motor got hot and its overload opened.","warn")}else if(s.ol&&s.h<.4){s.ol=false;S.flip()}
  if(I>r*6){s.hb=(s.hb||0)+S.dt;if(s.hb>1.5){s.wo="com";s.burnt=true;S.flip();B.say(s.v===120?"Smoke. The blower motor burned out.":"Smoke. The blower motor burned out: two speeds had power at the same time.","bad")}}},
 vis:p=>(Math.abs(p.st.w)>.3?"turning":p.st.hum?"hums, but doesn't turn":p.st.burnt?"burnt":"standing still")+(p.st.felt?`, by hand its wheel ${p.st.stuck?"doesn't move":"turns freely"}`:""),
 /* the third value: only with the power off */
 do:[["Turn the wheel by hand",p=>{p.st.felt=true},p=>!p.st.felt&&Math.abs(p.st.w)<.05,1],["Pull a wire off its capacitor",p=>{p.st.capoff=true},p=>!p.st.capoff,1],["Put the capacitor's wire back",p=>{delete p.st.capoff},p=>p.st.capoff,1]]},
strip:{name:"Heat strip, 5 kW",short:"Heat strip",cat:"Loads",w:160,h:70,lab:[80,-8],terms:[["1",0,40,"1"],["2",160,40,"2"]],inner:["_l","_f"],init:()=>({t:75}),
 el(p,c){const s=p.st;c.sw("1","_l",!s.lim,{k:"lim",sym:"tl",nm:"LIMIT"});c.sw("_l","_f",!s.link,{k:"link",sym:"fuse",nm:"LINK"});c.z("_f","2",{r:s.brk?1e9:11.5,x:0,k:"h",sym:"heat",nm:"HEAT"})},
 step(p,S,B){const s=p.st,q=S.i(p,"h")**2*11.5,air=turning(B,"blower"),tg=75+q/5000*(air?35:900);s.t+=(tg-s.t)*(1-Math.exp(-S.dt/(air?6:q>800?400:150)));s.on=q>800;if(!s.lim&&s.t>=170){s.lim=true;S.flip();B.say(`${p.label}: its limit opened at 170°F. There is too little air.`,"warn")}else if(s.lim&&s.t<=125){s.lim=false;S.flip()}},vis:p=>p.st.on?"glowing":"dark"},
inducer:{name:"Inducer motor",short:"Inducer",cat:"Loads",w:120,h:120,lab:[60,60,null],terms:[["1",40,120,"1"],["2",80,120,"2"]],init:()=>({w:0}),
 el(p,c){const s=p.st;if(!s.open)c.z("1","2",s.w>.5?{r:62,x:42,dc:13,k:"m",sym:"mot1",nm:"INDUCER"}:{r:28,x:34,dc:13,k:"m",sym:"mot1",nm:"INDUCER"})},
 step(p,S,B){const s=p.st,on=S.v(p,"1","2")>85&&!s.open&&!s.stuck,w=clampv((s.w||0)+(on?S.dt/1.2:-S.dt/4),0,1);if(w!==s.w){if((w>.5)!==(s.w>.5))S.flip();s.w=w;B.slow=true}},vis:p=>p.st.w>.5?"turning":"standing still"},
hsi:{name:"Hot surface igniter",short:"Igniter",cat:"Loads",w:110,h:60,lab:[55,-8],terms:[["1",30,60,"1"],["2",80,60,"2"]],init:()=>({t:0}),
 el(p,c){if(!p.st.open)c.z("1","2",{r:p.st.t>.4?32:60,x:0,dc:60,k:"h",sym:"heat",nm:"IGNITER"})},
 step(p,S,B){const s=p.st,v=S.v(p,"1","2"),tg=s.open?0:clampv(v/110,0,1.4);s.t+=(tg-s.t)*(1-Math.exp(-S.dt/2.2));if(Math.abs(tg-s.t)>.02)B.slow=true;if(s.t>1.35){s.open=true;S.flip();B.say("The igniter cracked. It got far more than 120 V.","bad")}},vis:p=>p.st.t>.5?"glowing":"dark"},
gasv:{name:"Gas valve, 24 V",short:"Gas valve",cat:"Loads",w:130,h:100,lab:[65,60,null],terms:[["1",40,100,"MV"],["2",90,100,"COM"]],init:()=>({}),
 el(p,c){if(!p.st.open)c.z("1","2",{r:52,x:40,dc:44,k:"coil",sym:"sol",nm:"GAS VALVE"})},step(p,S){const s=p.st,on=S.v(p,"1","2")>17&&!s.open&&!s.stuck;if(on!==!!s.on){s.on=on;S.flip()}},vis:()=>""},
ifc:{name:"Furnace control board",short:"Control board",cat:"Controls",w:320,h:170,lab:[160,60,null],
 terms:[["L1",20,0,"L1"],["XF",50,0,"XFMR"],["N",80,0,"N"],["N2",100,0,"N"],["N3",120,0,"N"],["N4",140,0,"N"],["N5",160,0,"N"],["HEAT",190,0,"HEAT"],["COOL",220,0,"COOL"],["IND",260,0,"IND"],["HSI",290,0,"HSI"],
  ["S1",20,170,"24V"],["S2",50,170,"COM"],["R",80,170,"R"],["C",110,170,"C"],["W",140,170,"W"],["Y",170,170,"Y"],["G",200,170,"G"],["LS",230,170,"LS"],["PS",250,170,"PS"],["MV",280,170,"MV"],["MC",300,170,"MC"]],
 init:()=>({q:"idle",t:0,fh:0}),
 el(p,c){const s=p.st;c.sw("S1","R",!s.blown,{r:.02,k:"fu",sym:"fuse",nm:"3 A"});c.sw("S2","C",true,{r:.002,k:"cc",sym:"wire"});c.sw("MC","C",true,{r:.002,k:"mc",sym:"wire"});c.sw("L1","XF",true,{r:.002,k:"xf",sym:"wire"});["N2","N3","N4","N5"].forEach(k=>c.sw(k,"N",true,{r:.001,k,sym:"wire"}));c.z("R","C",{r:700,x:0,dc:null,k:"pw",sym:"box",nm:"BOARD"});c.z("L1","N",{r:9000,x:0,dc:null});
  [["W",2200],["Y",2200],["G",2200],["PS",3000]].forEach(([k,r])=>c.z(k,"C",{r,x:0,dc:null,k:"in"+k,sym:"box",nm:k+" INPUT"}));c.sw("R","LS",true,{r:.02,k:"ls",sym:"wire"});
  c.sw("L1","IND",s.ind&&!s.indf,{k:"ki",sym:"no",nm:"K-IND"});c.sw("L1","HSI",s.hsi,{k:"kh",sym:"no",nm:"K-HSI"});c.sw("L1","HEAT",s.fan==="heat",{k:"kf",sym:"no",nm:"K-HEAT"});c.sw("L1","COOL",s.fan==="cool",{k:"kc",sym:"no",nm:"K-COOL"});c.sw("PS","MV",s.gv&&!s.gvf,{r:.05,k:"kg",sym:"no",nm:"K-GAS"})},
 step(p,S,B){const s=p.st,C="C",i=S.i(p,"fu")/3;s.fh=heatUp(s.fh||0,i,S.dt,4);if(!s.blown&&(s.fh>1.35||i>12)){s.blown=true;S.flip();B.say("The 3 A fuse on the furnace board blew.","bad")}
  const on=S.v(p,"L1","N")>95&&S.v(p,"R",C)>17&&!s.dead,W=on&&S.v(p,"W",C)>16,Y=on&&S.v(p,"Y",C)>16,G=on&&S.v(p,"G",C)>16,PS=on&&S.v(p,"PS",C)>16,was=[s.ind,s.hsi,s.gv,s.fan].join();
  s.on=on;if(!on){s.q="idle";s.t=0;s.ind=s.hsi=s.gv=false;s.fan=null;s.blow=0;s.tr=0;s.code="";if([s.ind,s.hsi,s.gv,s.fan].join()!==was)S.flip();return}
  s.t+=S.dt;B.slow=B.slow||s.q!=="idle"&&s.q!=="heat"&&s.q!=="lock";const go=q=>{s.q=q;s.t=0},fl=B.env&&B.env.flame;
  if(s.q==="idle"){s.ind=s.hsi=s.gv=false;s.code=s.blow>0?s.code:"";if(W){if(PS){s.code="ps closed";/* a switch that is closed with the inducer off can't be trusted */}else{s.ind=true;go("draft")}}}
  else if(s.q==="draft"){if(!W)go("post");else if(PS){s.code="";go("purge")}else if(s.t>30){if(s.code!=="limit or ps open")s.code="ps open";s.ind=s.t%60<45}}
  else if(s.q==="purge"){if(!W)go("post");else if(!PS)go("draft");else if(s.t>=15){s.hsi=!s.hsif;go("warm")}}
  else if(s.q==="warm"){if(!W||!PS){s.hsi=false;go(W?"draft":"post")}else if(s.t>=17){s.gv=true;go("trial")}}
  else if(s.q==="trial"){if(!PS){s.gv=s.hsi=false;go("draft")}else if(s.t>=4){s.hsi=false;if(fl){s.tr=0;s.code="";go("heat")}else if(s.t>=7){s.gv=false;s.tr=(s.tr||0)+1;if(s.tr>=3){s.code="lockout";go("lock")}else go("retry")}}}
  else if(s.q==="retry"){if(s.t>=60)go(W?"draft":"post")}
  else if(s.q==="lock"){s.ind=s.t<15;s.gv=s.hsi=false;if(s.t>3600||!W){s.tr=0;go("idle")}}
  else if(s.q==="heat"){if(!W){s.gv=false;go("post")}else if(!PS){s.gv=false;s.code="limit or ps open";go("draft")}}
  else if(s.q==="post"){s.gv=s.hsi=false;if(s.t>=15){s.ind=false;go("idle")}}
  s.blow=s.q==="heat"&&s.t>=30?120:s.code==="limit or ps open"?120:Math.max(0,(s.blow||0)-(s.q==="heat"?0:S.dt));
  s.fan=s.fanf?null:s.blow>0?"heat":Y||G?"cool":null;if([s.ind,s.hsi,s.gv,s.fan].join()!==was)S.flip()},
 vis:p=>!p.st.on?"its light is off":p.st.code==="ps open"?"its light flashes 3 times":p.st.code==="ps closed"?"its light flashes 2 times":p.st.code==="limit or ps open"?"its light flashes 4 times":p.st.code==="lockout"?"its light flashes 1 time":"its light is on",
 do:[["Put in a new 3 A fuse",p=>{p.st.blown=false;p.st.fh=0},p=>p.st.blown]]},
sol:{name:"Liquid line solenoid valve",short:"Solenoid valve",cat:"Loads",w:110,h:110,lab:[55,60,null],terms:[["1",40,0,"1"],["2",70,0,"2"]],init:()=>({v:240}),set:[["v","Coil",[24,120,240],"V"]],
 el(p,c){const s=p.st,q=(s.v/240)**2;if(!s.open)c.z("1","2",{r:900*q,x:2600*q,dc:480*q,k:"coil",sym:"sol",nm:"LLS"})},
 step(p,S,B){const s=p.st,v=S.v(p,"1","2"),on=v>s.v*.75&&!s.open&&!s.stuck;if(on!==!!s.on){s.on=on;S.flip()}if(!s.open&&v>s.v*1.6){s.hb=(s.hb||0)+S.dt;if(s.hb>2){s.open=s.burnt=true;S.flip();B.say("Smoke. The solenoid coil burned out: too many volts.","bad")}}},vis:p=>p.st.burnt?"its coil is burnt":""},
rv:{name:"Reversing valve",short:"Reversing valve",cat:"Loads",w:140,h:110,lab:[70,60,null],terms:[["1",50,0,"1"],["2",90,0,"2"]],init:()=>({}),
 el(p,c){if(!p.st.open)c.z("1","2",{r:22,x:62,dc:14,k:"coil",sym:"sol",nm:"RV"})},step(p,S,B){const s=p.st,on=S.v(p,"1","2")>17&&!s.open&&!s.stuck;if(on!==!!s.on){s.on=on;S.flip()}},vis:()=>""},
efan:{name:"Evaporator fan motor",short:"Evaporator fan",cat:"Loads",w:120,h:120,lab:[60,60,null],terms:[["1",40,120,"1"],["2",80,120,"2"]],init:()=>({w:0,v:240}),set:[["v","Made for",[120,240],"V"]],
 el(p,c){const s=p.st,q=(s.v/240)**2;if(!s.open)c.z("1","2",s.w>.4?{r:260*q,x:310*q,dc:70*q,k:"m",sym:"mot1",nm:"EVAP FAN"}:{r:190*q,x:180*q,dc:70*q,k:"m",sym:"mot1",nm:"EVAP FAN"})},
 step(p,S,B){const s=p.st,on=S.v(p,"1","2")>s.v*.7&&!s.open&&!s.stuck,w=clampv((s.w||0)+(on?S.dt/1.5:-S.dt/4),0,1);if(w!==s.w){if((w>.4)!==(s.w>.4))S.flip();s.w=w;B.slow=true}},vis:p=>p.st.w>.5?"turning":"standing still"},
dheat:{name:"Defrost heater, 2 kW",short:"Defrost heater",cat:"Loads",w:160,h:60,lab:[80,-8],terms:[["1",0,30,"1"],["2",160,30,"2"]],init:()=>({}),
 el(p,c){if(!p.st.open)c.z("1","2",{r:28.8,x:0,k:"h",sym:"heat",nm:"DEF HEATER"})},step(p,S){p.st.on=S.i(p,"h")>3},vis:p=>p.st.on?"glowing":"dark"},
pump:{name:"Circulator pump",short:"Circulator",cat:"Loads",w:120,h:110,lab:[60,60,null],terms:[["1",40,0,"1"],["2",80,0,"2"]],init:()=>({w:0}),
 el(p,c){if(!p.st.open)c.z("1","2",{r:145,x:80,dc:28,k:"m",sym:"mot1",nm:"PUMP"})},step(p,S,B){const s=p.st,on=S.v(p,"1","2")>85&&!s.open&&!s.stuck,w=clampv((s.w||0)+(on?S.dt/.8:-S.dt/1.5),0,1);if(w!==s.w){s.w=w;B.slow=true}},vis:()=>""},
zv:{name:"Zone valve with end switch",short:"Zone valve",cat:"Loads",w:130,h:110,lab:[65,60,null],terms:[["Y1",20,0,"yellow"],["Y2",50,0,"yellow"],["R1",80,0,"red"],["R2",110,0,"red"]],init:()=>({pos:0}),
 el(p,c){const s=p.st;if(!s.open)c.z("Y1","Y2",{r:58,x:47,dc:52,k:"m",sym:"zv",nm:"ZV"});c.sw("R1","R2",(s.end||s.endstuck)&&!s.endfail,{k:"e",sym:"no",nm:"ZV END"})},
 step(p,S,B){const s=p.st,on=S.v(p,"Y1","Y2")>17&&!s.open&&!s.stuck,q=clampv(s.pos+(on?S.dt/15:-S.dt/6),0,1);if(q!==s.pos){s.pos=q;B.slow=true}const e=s.end?q>.7:q>=.97;if(e!==!!s.end){s.end=e;S.flip()}},vis:p=>p.st.pos>.5?"its lever is loose: open":"its lever is tight: closed"},
aqua:{name:"Boiler control (aquastat relay)",short:"Boiler control",cat:"Controls",w:230,h:150,lab:[115,60,null],inner:["_t","_c"],
 terms:[["L1",20,0,"L1"],["L2",50,0,"L2"],["C1",110,0,"C1"],["C2",140,0,"C2"],["T1",40,150,"T"],["T2",70,150,"T"],["B1",160,150,"B1"],["B2",190,150,"B2"]],init:()=>({hi:180,dif:10}),set:[["hi","High limit",[160,200,5,"°F"]]],
 el(p,c){const s=p.st;c.xf("L1","L2","_t","_c",27/120,s.dead?1e9:1.45,.7,3.6e-4,{dc:[14,.7],k:"t",sym:"xf",nm:"TRANS"});c.sw("_t","T1",true,{r:.02,k:"w1",sym:"wire"});c.z("T2","_c",{r:60,x:110,dc:55,k:"coil",sym:"coil",nm:"1K"});c.sw("L1","C1",(s.in||s.weld)&&!s.cf,{k:"p1",sym:"no",nm:"1K1"});c.sw("L2","C2",true,{r:.002,k:"p2",sym:"wire"});c.sw("_t","B1",(s.in||s.weld)&&!s.hl,{r:.02,k:"b",sym:"no",nm:"1K2"});c.sw("B2","_c",true,{r:.002,k:"b2",sym:"wire"})},
 step(p,S,B){const s=p.st,t=S.env?S.env.boil:150;pullIn(p,S,B,S.v(p,"T2","_c"),17,9);const hl=s.hl?t>s.hi-s.dif:t>=s.hi;if(hl!==!!s.hl){s.hl=hl;S.flip()}
  const i=cx.abs(S.e(p,"t").I2)/1.67;s.h=heatUp(s.h||0,i,S.dt,40);if(!s.dead&&s.h>14){s.dead=s.burnt=true;S.flip();B.say("Smoke. The transformer inside the boiler control burned out.","bad")}},vis:p=>p.st.burnt?"burnt":""},
lamp:{name:"Pilot light",short:"Light",cat:"Loads",w:80,h:80,lab:[40,-8],terms:[["1",0,50,"1"],["2",80,50,"2"]],init:()=>({v:24,l:0}),set:[["v","Made for",[24,120,240],"V"]],
 el(p,c){const s=p.st;if(!s.open)c.z("1","2",{r:s.v*s.v/(s.v===24?6:15),x:0,dc:s.v*s.v/60,k:"h",sym:"lamp",nm:"LIGHT"})},
 step(p,S,B){const s=p.st,v=S.v(p,"1","2");s.l=s.open?0:clampv(v/s.v,0,1.5);if(!s.open&&v>s.v*1.5){s.hb=(s.hb||0)+S.dt;if(s.hb>1){s.open=true;S.flip();B.say(`The light burned out. It is made for ${s.v} V.`,"bad")}}},vis:p=>p.st.l>.8?"bright":p.st.l>.3?"dim":"dark"},
burner:{name:"Burners",short:"Burners",cat:"Loads",w:160,h:70,lab:[80,-8],terms:[],init:()=>({}),vis:p=>p.st.on?"lit":"dark"},
/* ---------- joints ---------- */
tb:{name:"Terminal strip",short:"Terminal strip",cat:"Joints",w:140,h:60,lab:[70,34,null],terms:[["1",20,0,"1"],["2",55,0,"2"],["3",85,0,"3"],["4",120,0,"4"],["1b",20,60,""],["2b",55,60,""],["3b",85,60,""],["4b",120,60,""]],init:()=>({}),
 el(p,c){["1","2","3","4"].forEach(k=>c.sw(k,k+"b",true,{r:.0005,k:"j"+k,sym:"wire"}))},vis:()=>""},
nut:{name:"Wire nut",short:"",cat:"Joints",w:20,h:20,lab:null,terms:[["1",10,20,""]],init:()=>({}),el(){},vis:()=>""}
};
/* the terminals of a part as it stands: turned around or upside down */
function termsOf(p){const t=T[p.type],s=p.st||{};let q=t.at?t.at(s):t.terms;if(s.flip)q=q.map(r=>[r[0],t.w-r[1],...r.slice(2)]);if(s.up)q=q.map(r=>[r[0],r[1],t.h-r[2],...r.slice(3)]);return q}

/* ---------- the machine: what the running parts do to the room, the refrigerant, the furnace and the boiler ---------- */
function machine(B,dt){const e=B.env;if(!e)return;const go=(k,tg,tau)=>{e[k]+=(tg-e[k])*(1-Math.exp(-dt/tau))},lls=B.ofType("sol")[0],flow=!lls||lls.st.on||lls.st.leak,/* unit: the condensing unit stands somewhere else, on its own circuit, and pumps down by itself */run=e.unit?flow:turning(B,"comp"),cf=turning(B,"cfan"),bl=turning(B,"blower"),ef=turning(B,"efan"),has=t=>B.parts.some(p=>p.type===t),rv=B.ofType("rv")[0],heatMode=!!rv&&!rv.st.on,air=has("efan")?ef:has("blower")?bl:true;
 if(has("comp")&&e.lost){/* the refrigerant has leaked out */go("ps",run?4:12,20);go("pd",run?40:12,20)}
 else if(has("comp")){const out=has("cfan")?cf:true;
  if(e.kind==="box"){/* walk-in: R-448A class pressures at the low pressure control, psig */
   const coilT=e.box-(air?12:45);go("ps",run?(flow?clampv(28+(coilT-20)*1.05,2,75):-3):(flow?clampv(30+(e.box-20)*1.1,5,80):Math.min(e.ps+.4,12)),run?(flow?18:9):(flow?25:400));go("pd",run?(out?235+(e.Tout-90)*2.6:620):180+(e.Tout-90)*1.8,run?25:90)}
  else{const Tc=heatMode?e.room+(air?28:75):e.Tout+(out?18:62),Te=heatMode?e.Tout-(cf?12:40):e.room-(air?36:78)-(e.low||0);go("pd",run?psat410(Tc):psat410((e.Tout+e.room)/2),run?(out||heatMode&&air?14:60):e.txv?9000:32);go("ps",run?psat410(Te):psat410((e.Tout+e.room)/2),run?(air?12:75):e.txv?9000:30)}}
 /* one room. It drifts toward the outdoors and is pushed by what runs */
 const strips=has("strip")?B.ofType("strip").filter(p=>p.st.on).length:B.parts.some(p=>p.type==="seq"&&p.st.a)?2:0,cap=run&&air?(heatMode?1:-1):0,fur=e.flame&&bl?2:0;if(e.kind==="box");else if(e.hold==null)e.room+=dt/3600*(.045*(e.Tout-e.room)*2.2+cap*9+strips*2.4*(air?1:.2)+fur*5);else e.room=e.hold;
 if(has("hsi")||has("gasv")&&has("ifc")){const g=B.ofType("gasv")[0],h=B.ofType("hsi")[0],lit=g&&g.st.on&&!e.nogas&&(e.flame||h&&h.st.t>.72);if(!!lit!==!!e.flame){e.flame=!!lit;B.moved=true}go("tx",e.flame?(bl?128:330):75,e.flame?(bl?40:95):bl?30:220)}
 if(e.kind==="box"){const cl=B.ofType("clock")[0],dh=B.ofType("dheat")[0],heat=dh&&dh.st.on;go("coil",heat?(e.frost>.02?34:75):run&&flow?e.box-12:e.box,heat?(e.frost>.02?200:400):150);if(heat)e.frost=Math.max(0,e.frost-dt/900);else if(run&&flow)e.frost=Math.min(1,e.frost+dt/20000);
  e.box+=dt/3600*(.03*(e.Tout-e.box)*2.4-(run&&flow&&ef?(e.frost>.9?3:16):0)+(heat?6:0))}
 else if(has("dfb")){const hot=run&&rv&&rv.st.on;/* the valve has moved: hot gas goes to the outdoor coil */go("coil",hot?(e.frost>.02?36:e.Tout+(cf?15:55)):heatMode&&run?e.Tout-(cf?12:25):e.Tout,hot?60:120);if(hot)e.frost=Math.max(0,e.frost-dt/240);else if(heatMode&&run&&e.Tout<40)e.frost=Math.min(1,e.frost+dt/(cf?7200:2400))}
 B.ofType("burner").forEach(p=>{p.st.on=!!(e.flame||e.fire)});
 if(has("aqua")){const a=B.ofType("aqua")[0],g=B.ofType("gasv")[0],fire=g&&g.st.on&&!e.nogas,pu=turning(B,"pump"),zs=B.ofType("zv"),op=zs.length?zs.reduce((s,z)=>s+z.st.pos,0)/zs.length:1;e.fire=!!fire;e.boil=clampv(e.boil+dt*((fire?.19:0)-(pu?.16*op*(e.boil-70)/110:0)-.004),60,240);(e.zones||(e.zones=[66,66])).forEach((t,i)=>{const z=zs[i];if(z)e.zones[i]=t+dt/3600*((pu?z.st.pos*(e.boil-t)*.11:0)-.05*(t-e.Tout))})}}
