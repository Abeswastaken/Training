/* ============ MOTORS PAGE: its own parts, added to those of the Wiring Board and the 3-Phase page ============
 wire_parts.js explains how a part is written down, tph_parts.js the power parts and the motors. The drive itself is in mot_drive.js, its keypad in mot_keys.js.
 New here: prog  what somebody programmed into a part. It stays with it when a test puts the wires on new parts
 The machines around them:
  e.air    air through the duct, 1 = all of it        e.sp    pressure in the supply duct, in. w.c.: it rises with the square of the speed, and when boxes close
  e.psi    pressure across the loop where its sensor sits, psi     e.vo  how far the valves out in the building are open, 0 to 1     e.flow  the water that moves
  e.clog  what the filters still let through, 1 = all of it       e.wob  a valve out there that opens and closes all the time: [how far, seconds]
  e.water  water that leaves the cooling tower, °F     e.wet  wet bulb outdoors      e.load  heat that comes in, 1 = all of it
  e.kind   "vav" "loop" "twr" "damp" */
const TXK={dp:{n:"Pressure transmitter",u:"psi",g:e=>e.psi||0},st:{n:"Duct pressure transmitter",u:"in. w.c.",g:e=>e.sp||0},t:{n:"Temperature transmitter",u:"°F",g:e=>e.water||70}};
/* what a transmitter that feels x sends, in amps. jmp: a loose connection inside, for 3 of 8 seconds it sends too little */
const txNow=(s,x,t)=>(4+16*clampv(x*(s.gain||1)*(s.jmp&&t%8<3?s.jmp:1)/s.full+(s.off||0),-.01,1.06))/1e3;
const vfdVis=p=>{const s=p.st;if(s.burnt)return "its display is dark, and it smells burnt";if(!s.pw)return "its display is dark";if(s.tb<3)return "its display says: starting";if(s.flt)return `its display says: fault ${s.flt}, ${VF[s.flt]}`;const m=`in ${MODES[s.mode]}`,r=s.run?"running":"stopped";return s.wn?`${m}, ${r}, warning ${s.wn}, ${VW[s.wn]}`:`${m}, ${r}`},
 /* what somebody sees who looks at its back */
 vfdFins=s=>s.look?`, its cooling fins are ${s.fins?"full of dust":"clean"}, its own fan ${s.pw&&!s.cfan&&!s.burnt?"turns":"stands still"}`:"";
Object.assign(T,{
vfd:{name:"Variable frequency drive",short:"Drive",lag:.2,cat:"Drive",w:360,h:560,lab:[180,-8],inner:[],prog:VPROG,
 terms:[["L1",70,560,"L1"],["L2",110,560,"L2"],["L3",150,560,"L3"],["T1",210,560,"T1/U"],["T2",250,560,"T2/V"],["T3",290,560,"T3/W"],["DP",160,500,"UDC+","p"],["DM",200,500,"UDC-","p"],["PE",332,540,"","p"],
  ...["AI1","AG3","P10","AI2","AG6","AO1","AO2","AG9","P24","DG","DCOM","DI1","DI2","DI3","DI4","DI5","DI6"].map((t,i)=>[t,360,40+30*i,({AG3:"AGND",AG6:"AGND",AG9:"AGND",P10:"+10V",P24:"+24V",DG:"DGND"})[t]||t]),
  ["R1C",0,60,"C"],["R1A",0,90,"A"],["R1B",0,120,"B"],["R2C",0,170,"C"],["R2A",0,200,"A"],["R2B",0,230,"B"],["R3C",0,280,"C"],["R3A",0,310,"A"],["R3B",0,340,"B"]],
 init:vfdNew,setTxt:(s,k)=>VP[k][0]+" "+vpTxt(s,k),set:[["hp","Size",[2,3,5,10,20,40],v=>`${v} hp, ${VAMP[v]} A`]],el:vfdEl,step:vfdStep,vis:p=>vfdVis(p)+vfdFins(p.st),do:[["Look at its cooling fins and its fan",p=>{p.st.look=true},p=>!p.st.look],["Wait 5 minutes, until its DC bus is empty",(p,B)=>{B.run(300)},p=>!p.st.line&&p.st.vdc>.3]],key:kpKey,noOps:true,plan:p=>["hp","ref","a1","a2","d2","d3","d4","r1"].map(k=>p.st[k]).join(),
 flips:p=>["hand","off","auto"].map(k=>[`Press ${MODES[k]}`,(q,B)=>kpKey(q,k,B),k===p.st.mode])},
/* a controller of the building system: a relay that starts something, a signal for its speed, an input that hears whether it runs */
ddc:{name:"Automation controller",short:"Automation controller",cat:"Controls",w:180,h:250,lab:[90,-8],
 terms:[["C1",0,60,"C1"],["NO1",0,90,"NO1"],["AO",0,130,"AO1"],["CM",0,160,"COM"],["UI",0,200,"UI1"],["CU",0,230,"COM"]],init:()=>({in:true,pct:75}),set:[["pct","Speed it asks for",[0,100,1,"%"]]],
 el(p,c){const s=p.st;c.sw("C1","NO1",s.in&&!s.fail||!!s.stuck,{k:"r",sym:"no",nm:"BAS"});c.dcv("AO","CM",s.dead?0:(s.in||s.always)?s.pct/10*(s.weak||1):0,30,{k:"ao"});c.dcv("UI","CU",5,1e4,{k:"ui"});c.sw("CM","CU",true,{r:.01,sym:"wire"});c.dc("CM","gnd",2e3)},
 step(p,S,B){const s=p.st,f=Math.abs(B.dcI(p,"ui"))>2e-4;if(f!==!!s.fb){s.fb=f;S.flip()}const no=s.in&&!f&&!s.nofb;s.ta=no?(s.ta||0)+S.dt:0;const al=s.ta>60;if(al!==!!s.al){s.al=al;S.flip()}},
 vis:p=>`its start light is ${p.st.in?"on":"off"}`+(p.st.nofb?"":`, its status light is ${p.st.fb?"on":"off"}`),flips:p=>[[p.st.in?"Tell the drive to stop":"Tell the drive to start",q=>{q.st.in=!q.st.in}]]},
pot:{name:"Speed knob, 10 kΩ",short:"Speed knob",cat:"Controls",w:120,h:120,lab:[60,-8],terms:[["3",0,30,"3"],["2",0,60,"2"],["1",0,90,"1"]],init:()=>({pct:50}),set:[["pct","Knob",[0,100,1,"%"]]],
 el(p,c){const s=p.st,x=clampv(s.pct/100,.002,.998);if(s.open!=="3")c.z("2","3",{r:1e4*(1-x),x:0,k:"hi",sym:"box",nm:"POT"});if(s.open!=="1")c.z("1","2",{r:1e4*x,x:0,k:"lo",sym:"box",nm:"POT"})},vis:p=>`turned to ${Math.round(p.st.pct/10)*10} %`},
/* two wires only: it lives on the first 4 mA, and what it measures is the rest */
tx:{name:"Transmitter, 4-20 mA",short:"Transmitter",cat:"Controls",w:130,h:150,lab:[65,-8],terms:[["P",0,50,"+"],["M",0,90,"-"]],init:()=>({q:"dp",full:30}),set:[["q","Measures",["dp","st","t"],v=>TXK[v].n.replace(" transmitter","").toLowerCase()],["full","Range from 0 to",[1,250,1,""]]],
 el(p,c,B){const s=p.st;if(s.open)return;c.loop("P","M",s.ma!=null?s.ma/1e3:s.now||(B&&B.env?txNow(s,s.x!=null?s.x:TXK[s.q].g(B.env),B.simT):.004),9,{k:"l"})},
 step(p,S,B){const s=p.st,x=S.env?TXK[s.q].g(S.env):0;/* it smooths what it measures over about a second */if(s.x==null)s.x=x;if(!s.plug)s.x+=(x-s.x)*(1-Math.exp(-S.dt/1.2));const m=txNow(s,s.x,B.simT);if(s.jmp)B.slow=true;if(Math.abs(m-(s.now||0))>1.5e-5)s.now=m},vis:()=>""},
dmp:{name:"Damper actuator, spring return, with end switch",short:"Damper actuator",cat:"Loads",w:200,h:180,lab:[100,196],terms:[["1",40,0,"1"],["2",70,0,"2"],["S1",120,0,"S1"],["S2",150,0,"S2"]],init:()=>({pos:0,tr:20}),set:[["tr","Time to open",[5,10,15,20,30,45,60,75,90],"s"]],
 el(p,c){const s=p.st;if(!s.dead)c.z("1","2",{r:72,x:0,dc:null,k:"m",sym:"box",nm:"DAMPER"});c.sw("S1","S2",s.pos>.88&&!s.sf||!!s.sw,{k:"s",sym:"no",nm:"END SW"})},
 step(p,S,B){const s=p.st,on=!s.dead&&S.v(p,"1","2")>18,was=s.pos,top=s.stuck?.05:1;s.pos=clampv(s.pos+(on?S.dt/s.tr:-S.dt/15),0,top);s.on=on;if(s.pos!==was){B.slow=true;if(was<=.88!==s.pos<=.88)S.flip()}if(S.env)S.env.damper=s.slip?0:s.pos},
 vis:p=>{const s=p.st,o=s.slip?0:s.pos;return `its shaft is ${s.stuck&&s.on&&s.pos>=.05?"stuck at the very start":s.pos>.97?"all the way open":s.pos<.03?"closed":s.on?"turning":"turning back"}, the blades are ${o>.97?"open":o<.1?"closed":"on their way"}`}},
hstat:{name:"High static pressure switch, manual reset",short:"High static switch",cat:"Safeties",w:110,h:90,lab:[55,-8],terms:[["1",0,45,"1"],["2",110,45,"2"]],init:()=>({sp:5}),set:[["sp","Opens at",[1,10,.5,"in. w.c."]]],
 el(p,c){c.sw("1","2",!p.st.open&&!p.st.fail,{k:"c",sym:"ph",nm:"HI STATIC"})},step(p,S,B){const s=p.st;if(!s.open&&S.env&&(S.env.sp||0)>=s.sp){s.open=true;S.flip();B.say(`${p.label} opened: ${S.env.sp.toFixed(1)} in. w.c. in the duct.`,"warn")}},
 vis:p=>p.st.open?"its red button has popped out":"its red button is in",do:[["Push its reset button",(p,B)=>{if(B.env&&(B.env.sp||0)>p.st.sp*.8)B.say("The button doesn't stay in: the pressure is still too high.");else p.st.open=false},p=>p.st.open]]},
dob:{name:"Drive-Off-Bypass switch",short:"Drive-Off-Bypass",cat:"Controls",w:120,h:130,lab:[60,-8],terms:[["1",0,40,"1"],["2",120,40,"2"],["3",0,90,"3"],["4",120,90,"4"]],init:()=>({at:"drive"}),
 el(p,c){const s=p.st;c.sw("1","2",s.at==="drive"&&!s.hf,{k:"h",sym:"sel",nm:"DRIVE"});c.sw("3","4",s.at==="bypass"&&!s.af,{k:"a",sym:"sel",nm:"BYPASS"})},
 flips:p=>["drive","off","bypass"].map(k=>[`Turn it to ${cap1st0(k)}`,q=>{q.st.at=k},k===p.st.at]),vis:p=>`in ${cap1st0(p.st.at)}`}
});
const cap1st0=s=>s[0].toUpperCase()+s.slice(1);
const envM=o=>envT({sp:0,psi:0,vo:.7,flow:0,vav:.8,damper:1,load:.8,wet:72,...(o||{})});
/* one motor's part of its speed at 60 Hz, forward */
const mSpeed=(B,dr)=>{const m=B.parts.find(p=>/^m[369]$/.test(p.type)&&p.st.dr===dr);return m?[Math.max(-1.6,(m.st.w||0)*(m.st.ar||1)/.98),m]:[0,null]};
function motW(B,dt){const e=B.env;if(!e)return;/* e[k] runs after its target with this time constant. It lands on it only when the target stands still: a page that takes sixty small steps a second would have no lag at all otherwise, and a pump could never hunt */
 const G=B.goT||(B.goT={}),go=(k,tg,tau)=>{const d=tg-e[k],u=Math.max(1,Math.abs(tg)),still=Math.abs(tg-G[k])<1e-5*u;G[k]=tg;if(still&&Math.abs(d)<.001*u)e[k]=tg;else e[k]+=d*(1-Math.exp(-dt/tau));return Math.abs(d)},wet=e.wet;mach3(B,dt);
 const d=B.ofType("dmp").length?e.damper:1;
 if(e.kind==="vav"||e.kind==="damp"){const [w,m]=mSpeed(B,"fan"),q=m&&m.st.belt!=="gone"?w>0?w*(m.st.belt==="slip"?.55:1):-w*.35:0,cg=e.clog||1;e.air=q*cg*Math.max(.02,d)*(e.kind==="vav"?.45+.55*e.vav:1);if(m)m.st.f=.8*(m.st.fx||1)*(.45+.55*Math.min(1,cg*d*(e.kind==="vav"?.3+.7*e.vav:1)));/* fx: a pulley that makes the fan too fast */
  if(go("sp",4.4*q*q*cg*cg*(d<.3?1.15:1.25-.62*e.vav),1.2)>.02)B.slow=true}
 if(e.kind==="loop"){const [w,m]=mSpeed(B,"pump"),h=m&&!m.st.dry?w>0?w*w:w*w*.25:0,vo=e.wob?clampv(e.vo+e.wob[0]*Math.sin(6.283*B.simT/e.wob[1]),.05,1):e.vo,t=30*h/(1+1.5*vo*vo);if(go("psi",t,1.4)>.05||e.wob)B.slow=true;e.flow=vo*Math.sqrt(Math.max(0,e.psi)/12);if(m)m.st.f=m.st.dry?.12:.38+.44*Math.min(1.1,e.flow/Math.max(.2,Math.abs(w)))}
 if(e.kind==="twr"){const [w,m]=mSpeed(B,"tower"),q=m&&m.st.belt!=="gone"?(w>0?w:-w*.4)*(m.st.belt==="slip"?.4:1):0;if(go("water",wet+e.load*(6+30/(1+4.2*q)),45)>.2)B.slow=true}}
/* the insulation of a motor. A megohmmeter reads s.meg megohms (new and dry: 600) after one minute at 40°C. Every 10°C more cut that in half, and damp takes it down.
 A dry winding keeps soaking up current for ten minutes, so its reading climbs. One that leaks because it is wet or dirty reads the same all the time.
 s.crk  volts at which a cracked spot flashes over */
const motT=(p,B)=>B&&B.env&&B.env.tw!=null?(B.env.tw-32)/1.8:25+75*Math.min(2,p.st.h||0);
const wetOf=(p,B)=>Math.max(p.st.damp||0,B&&B.env&&B.env.damp||0);
["m3","m6","m9"].forEach(k=>{const el=T[k].el,n=k==="m9"?["T1","T2","T3","T7"]:k==="m6"?["T1","T2","T3"]:["T1"];T[k].el=(p,c,B)=>{el(p,c,B);const s=p.st,d=wetOf(p,B),a=14*(1-d)**3+.15,m=(s.meg||600)*Math.pow(10,-3.2*d)*Math.pow(2,(40-motT(p,B))/10);n.forEach(t=>c.ins(t,"SH",m*(1+a)*n.length,{abs:a,vb:s.crk||0,k:"ins"+t}))}});
/* on a drive a motor also turns slowly for hours. fed: it has volts, so it isn't just running out */
["m3","m9"].forEach(k=>{const {step,vis}=T[k];T[k].step=(p,S,B)=>{const f=Math.max(...S.e(p,"m").Vp.map(v=>cx.abs(v)))>2;if(f!==!!p.st.fed){p.st.fed=f;S.flip()}step(p,S,B)};T[k].vis=p=>{const s=p.st,w=s.w||0;return vis(s.fed&&!s.hum&&Math.abs(w)>.03?{...p,st:{...s,w:w<0?-1:1}}:p)}});
/* 480 V to 24 V, for actuators: a control transformer of its own beside the drive */
T.x24={name:"Transformer 480 V to 24 V, 50 VA",short:"24 V transformer",cat:"Power",w:120,h:120,lab:[60,60,null],terms:[["H1",30,0,"H1"],["H2",90,0,"H2"],["X1",30,120,"X1"],["X2",90,120,"X2"]],init:()=>({h:0}),
 el(p,c){const s=p.st;c.xf("H1","H2","X1","X2",26.5/480,s.open?1e9:1.1,.6,s.open==="pri"?0:3e-5,{dc:[s.open==="pri"?null:160,s.open==="sec"?null:.5],k:"t",sym:"xf",nm:"TRANS"})},
 step(p,S,B){const s=p.st,e=S.e(p,"t");if(s.open)return;s.h=heatUp(s.h||0,cx.abs(e.I2)/2.08,S.dt,40);if(s.h>14){s.open="pri";s.burnt=true;s.h=0;S.flip();B.say("Smoke. The 24 V transformer burned out: its 24 V side was shorted.","bad")}},vis:p=>p.st.burnt?"burnt":""};
