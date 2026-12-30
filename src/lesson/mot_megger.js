/* ============ Lesson: Megger testing ============ */
(()=>{
const T=TL.t,r1=ML.r1,mo=ML.mo,ua=x=>x>=1000?"over 1 mA":(x>=9.95?String(Math.round(x)):x.toFixed(x>=.995?1:2))+" µA",dc=x=>x.toFixed(x<9.95?1:0)+" V";
/* the newest reading of the megger from any lead of the motor to its frame */
const toG=(W,f)=>{for(const n of ["T1","T2","T3"]){const r=W.got("g","mo."+n,"gnd",f);if(r)return r}return null},enough=r=>r.o.V>=500&&r.x!==undefined,off=B=>!B.key("di").st.on||!B.key("pa").st.on;
/* are the three leads of the motor off, at the end of part k */
const pulled=(B,k)=>{const p=B.key(k).id,l=B.wires.filter(w=>[w.a,w.b].some(e=>e.p===p&&/^T[123]$/.test(e.t)));return l.filter(w=>w.off&&w[w.off].p===p).length===3};

/* ---------- 1: the ohmmeter sees nothing ----------
 The insulation has a crack. At the volts of the line the current jumps to the frame, and once the fuse is gone nothing shows */
const CRK={crk:380};
const cracked=()=>{const B=ML.unit({mo:CRK});B.each=()=>{const m=B.key("mo"),d=B.key("di").st,blown=d.b1||d.b2||d.b3;if(!m.st.gr&&!blown&&["T1","T2","T3"].some(t=>B.v(m,t,"SH")>200)){m.st.gr=2;B.changed()}else if(m.st.gr&&blown){m.st.gr=0;B.boom=true;B.changed()}return false};return B};
const ohms=WL.step({t:"The ohmmeter sees nothing",h:430,low:.5,near:true,fns:"o g",fn:"o",leads:["mo.T1",null],make:cracked,
 body:"<p>In a motor, copper and iron lie less than half a millimeter apart. Only a thin coat of enamel and a sheet of paper keep the volts where they belong. When this insulation gets a crack, the current jumps to the frame.</p><p>An <b>ohmmeter</b> looks for a way with a few volts. A <b>megger</b> pushes with <b>500 volts</b> or more, and shows how well the insulation holds.</p>",
 mathT:"How many volts to take",math:"<p>At least as many as the motor sees at work. For a 460 V motor that's <b>500 V</b>, or 1000 V. Electronics and 24 V parts don't get a megger at all.</p><p>It works with DC. With AC a current would flow into the winding and out again all the time, and hide the little that leaks.</p>",
 btns:W=>[["good",W.good?"Back to the bad motor":"A good motor to compare",W.good]],
 press(k,W){W.good=!W.good;TL.over(W);W.set(W.good?ML.unit():cracked(),{keep:true,leads:["mo.T1","mo.SH"]});W.BN.say(W.good?"The same kind of motor, never used.":"Back to the motor that blows its fuses.")},
 each(W){const m=W.M.B.key("mo"),r=toG(W,enough);if(W.M.B.boom&&!W.boom){W.boom=true;TL.over(W,TL.bang(m.x+44,m.y+24))}if(r&&!W.good&&r.x<1)W.bad=r.x;if(r&&W.good)W.ok=r.x},
 todo:[["This motor blows its fuses, and somebody has put in new ones. Switch it on: press the handle of the disconnect.",W=>!!W.boom,["knob:di","wait 1"]],
  ["Bang, gone again.||Switch it <b>off</b>. Then read the <b>ohms</b> from <b>T1</b> to the bare metal of its <b>shaft</b>.",W=>off(W.M.B)&&!!W.got("o","mo.T1","gnd",r=>r.x===Infinity),["knob:di","wait 1","o mo.T1 mo.SH"]],
  ["<b>OL</b>: no way through, says the ohmmeter. Everything seems fine.||Now turn to <b>Megger</b>, keep <b>500 V</b> and press <b>Test 1 min</b>.",W=>W.bad!==undefined,["g mo.T1 mo.SH 500 1"]],
  ["<b>0 MΩ</b>. The 500 V jump across, just as the line does when the motor starts.||Take <b>a good motor to compare</b>, and test it the same way.",W=>W.ok!==undefined,["btn:good","g mo.T1 mo.SH 500 1"]]],
 end:W=>`<b>${mo(W.ok)}</b>: next to nothing gets through. The ohmmeter shows <b>OL</b> on both motors. It finds a dead short to ground, but it can never tell you that a winding is good.`});

/* ---------- 2: what the megger sees ----------
 S: v the volts of the megger, c what is wrong with the winding, k how far the dots have come, got what has been tried */
const COND=[["dry","Dry and clean",{}],["damp","Damp",{damp:.5}],["dirty","Dirt and oil",{meg:.42}],["crack","A crack",CRK]],read2=S=>ML.meg(COND.find(q=>q[0]===S.c)[2],S.v,1),amps2=S=>S.v/Math.max(.05,read2(S)),arc2=S=>S.c==="crack"&&S.v>CRK.crk;
/* a name beside the drawing and a line to what it means */
const name=(x,y,s,to,right)=>`<path d="M${x+(right?-5:5)} ${y-5}L${to[0]} ${to[1]}" stroke="var(--paper)" stroke-width="4"/><path d="M${x+(right?-5:5)} ${y-5}L${to[0]} ${to[1]}" stroke="var(--ink)" stroke-width="1.500"/><circle cx="${to[0]}" cy="${to[1]}" r="3.200" fill="var(--ink)" stroke="var(--paper)" stroke-width="1.400"/>${T(x,y,s,14.5,"",right?"start":"end",600)}`;
const slot=WL.scene({t:"What the megger sees",label:"A slot of the stator cut open, with the leads of a megger on the copper and on the iron",keep:[2,3],
 body:"<p>Here you see one slot of the stator from its end. The copper wires have a coat of enamel, and a paper liner lies between them and the iron. The megger pushes from the copper to the iron.</p><p>It measures the current that gets through, in millionths of an amp: <b>µA</b>. And it shows <b>volts ÷ current</b>. Volts divided by µA gives <b>MΩ</b>, millions of ohms.</p>",
 mathT:"The number to remember",math:"<p>After one minute, a motor like this must have at least <b>5 MΩ</b>, with its winding at 104°F. At 500 V that's a current of 100 µA, a tenth of a milliamp.</p><p>Older books say 1 MΩ, plus 1 MΩ for each 1000 V of the motor. For 460 V that's about 1.5 MΩ. If the maker of the motor gives a number, that one counts.</p>",
 S:()=>({v:250,c:"dry",k:0,got:{}}),box:w=>w?[860,392]:[452,632],
 draw(S,W,w){const x=read2(S),I=amps2(S),bad=x<5,sx=w?424:16,sy=w?28:30,ss=w?1.02:.9,mx=w?12:8,my=w?14:372,ms=w?.96:.84,P=(a,b)=>[r1(sx+a*ss),r1(sy+b*ss)],[bx,by]=ML.jack(mx,my,ms,"bk"),[rx,ry]=ML.jack(mx,my,ms,"rd"),top=P(150,36),nx=w?752:318,L=[["Iron core",[262,40],44],["Paper liner",[203,118],w?104:108],["Copper wire",[187,163],w?164:172],["Wedge",[204,268],w?250:240],["Rotor",[288,328],w?356:330]],
   num=(X,Y,n,v,c)=>T(X,Y,n,13.5,"var(--muted)","start",600)+T(X,Y+26,v,24,c||"","start"),rule=(X,Y,l)=>`<path d="M${X} ${Y}H${X+l}" stroke="var(--ink)" stroke-width="2"/>`,nums=(X,Y,l)=>num(X,Y,"VOLTS",S.v+" V")+num(X,Y+62,"CURRENT",ua(I))+rule(X,Y+102,l)+num(X,Y+128,"VOLTS ÷ CURRENT",mo(x),bad?"var(--bad-t)":"var(--ok-t)");
  return ML.slot(sx,sy,ss,{c:S.c,fl:ML.flow(S.c,I,S.k,arc2(S))})+L.map(([n,p,y])=>name(nx,sy+y*(w?1:.94),n,P(...p),true)).join("")+
   (w?ML.lead(`M${bx} ${by-20}V${by+44}Q${bx} ${by+66} ${bx+30} ${by+66}H334Q370 ${by+66} 386 ${P(3,264)[1]+40}`,"bk")+ML.lead(`M${rx} ${ry-20}V${ry+16}Q${rx} ${ry+34} ${rx+24} ${ry+34}H326Q346 ${ry+34} 346 ${ry+10}V34Q346 11 370 11H${top[0]-30}Q${top[0]} 11 ${top[0]} 14`,"rd"):"")+
   ML.mega(mx,my,ms,{mo:x,V:S.v,t:"1:00"})+ML.clip(...P(3,264),w?46:-2,"bk")+ML.clip(...top,180,"rd")+(w?nums(232,44,98):nums(214,404,200))},
 slide(){},frame(S,W,dt,svg){S.k=(S.k+dt*(S.c==="crack"?1.6:Math.max(.05,.16+.13*Math.log10(Math.max(.1,amps2(S))))))%1;const e=svg.querySelector(".mlFl");if(e)e.innerHTML=ML.flow(S.c,amps2(S),S.k,arc2(S))},
 note(S){const x=read2(S);return {dry:"Hardly anything gets through the enamel and the paper.",damp:"Water has crept in between the wires, and it carries a little current everywhere.",dirty:"Oil and dust lie over the end of the slot like a bridge, from the copper to the iron.",crack:arc2(S)?"At these volts the current jumps through the crack.":"The crack is there, but these volts are too few to jump across."}[S.c]+(x<5?" Far too low.":"")},
 btns:W=>[["-","Volts"],...[250,500,1000].map(v=>["v"+v,v+" V",W.S.v===v]),["-","Winding"],...COND.map(([k,n])=>["c"+k,n,W.S.c===k])],
 press(k,W){const S=W.S;if(k[0]==="v")S.v=+k.slice(1);else S.c=k.slice(1);S.got[S.c+S.v]=1;W.draw()},
 todo:[["This winding is dry and clean, and the megger pushes with 250 V. Go up to <b>1000 V</b> and watch the current.",W=>!!W.S.got.dry1000,["btn:v1000"]],
  ["Four times the volts, four times the current. The MΩ stay the same.||Go back to <b>500 V</b>, and look at the winding when it's <b>damp</b>.",W=>!!W.S.got.damp500,["btn:v500","btn:cdamp"]],
  ["40 times as much gets through. It's still over 5 MΩ, but this motor needs drying.||Now <b>dirt and oil</b>.",W=>!!W.S.got.dirty500,["btn:cdirty"]],
  ["Under 5 MΩ: this one has to be cleaned before it may run.||The last one has <b>a crack</b>. Find the volts at which the megger does <b>not</b> see it.",W=>!!W.S.got.crack250,["btn:ccrack","btn:v250"]]],
 end:"250 V find nothing wrong, and 500 V find it at once. So take at least the volts that the motor gets at work. A crack gives itself away like this: go up with the volts, and the MΩ break down."});

/* ---------- 3: never through a drive ---------- */
const PULL=["T1","T2","T3"];
const drive=WL.step({t:"Never through a drive",h:520,low:.5,near:true,fns:"d g",fn:"d",make:()=>ML.drive({vf:{mode:"hand",ref0:30,hr:30},mo:{gr:3},run:7}),spots:()=>ML.DSP,
 body:"<p>This drive stops with <b>2330 Earth leakage</b>: some of its current goes to ground, in the motor or in the wires to it. That's a job for the megger.</p><p>But the 500 volts go wherever they find copper, and that includes the drive. Its transistors don't stand that. So first the motor leads come <b>off the drive</b>.</p><p>And a drive isn't dead when you switch it off. Its capacitors, on the <b>DC bus</b>, keep their charge for minutes. So wait, and then <b>measure</b> it.</p>",
 mathT:"What else must not get the 500 V",math:"<p>Soft starters, control boards, thermostats, and sensors in the motor. Take their wires off too, or leave them out.</p><p>The megger isn't for the drive itself. Its power parts are checked with the diode test of a multimeter, and the next lesson but one shows how.</p>",
 btns:W=>W.fresh?[]:[["test","Let your helper megger it",undefined],["new","Put in a new drive",W.boom?"go":undefined]],
 press(k,W){const B=W.M.B;if(k==="test"){if(W.boom){W.BN.say("One dead drive is enough.");return}B.key("di").st.on=false;B.changed();B.run(3);const a=WX.jK(B,"vf.T1"),b=WX.jK(B,"mo.SH");W.BN.MT.fn="g";W.lead(["vf.T1","mo.SH"]);W.BN.act({k:"meg",a,b,V:500});const v=B.key("vf");TL.over(W,TL.bang(v.x+230,v.y+500));W.boom=true;if(!WL.wide())W.BN.ZB.show({x:v.x+40,y:v.y+380,w:300,h:240},1.7);W.redo()}
  else{if(!W.boom){W.BN.say("The old one still works.");return}W.fresh=true;TL.over(W);W.set(ML.drive({vf:{mode:"hand",ref0:30,hr:30},mo:{gr:3},run:7}),{fn:"d",keep:true});W.lead();W.redo();W.BN.say("A new drive, and the same earth fault. Now you do it.")}},
 up:()=>true,
 each(W){if(!W.fresh)return;const r=W.got("d","vf.DP","vf.DM");if(r&&off(W.M.B)&&Math.abs(r.x)>40)W.charged=Math.abs(r.x)},
 todo:[["Your helper has a megger and is in a hurry. They want to switch off and test right here, at the terminals of the drive. <b>Let them</b>, once.",W=>!!W.boom,["btn:test"]],
  ["The transistors broke through, and the drive is dead.||<b>Put in a new drive</b>. This time you do it: open the disconnect, and read the <b>V DC</b> from <b>UDC+</b> to <b>UDC−</b>, on the drive's terminals.",W=>!!W.fresh&&W.charged!==undefined,["btn:new","knob:di","d vf.DP vf.DM"]],
  [W=>`<b>${dc(W.charged||300)}</b>, with the power off. That can kill you.||Press the drive, and let it <b>wait 5 minutes</b>. Then read the bus again.`,W=>!!W.got("d","vf.DP","vf.DM",r=>Math.abs(r.x)<10)&&off(W.M.B),["do vf 1","d vf.DP vf.DM"]],
  ["Empty.||Now pull off the three motor leads at the drive: <b>T1</b>, <b>T2</b> and <b>T3</b>. Press a wire, and choose which end comes off.",W=>pulled(W.M.B,"vf"),[...PULL.flatMap(t=>["keep",`pull vf.${t} mo.${t} vf.${t}`]),"keep"]],
  ["The drive is out of it.||Turn to <b>Megger</b>, and test with 500 V from <b>T1 of the motor</b> to its <b>shaft</b>.",W=>pulled(W.M.B,"vf")&&!!toG(W,enough),["g mo.T1 mo.SH 500 1"]]],
 end:W=>`<b>${mo((toG(W,enough)||{x:0}).x)}</b>: the drive was right, and this one is still alive. The fault sits in the motor or in the three wires. Which of the two, that's step 7.`});

/* ---------- 4: warm or cold ----------
 S: j d where the readings of June and December stand now, °F. ans what the learner says */
const RD={j:[140,60,"JUNE","straight from work"],d:[68,200,"DECEMBER","off for a week"]},at=(k,t)=>RD[k][1]*2**((RD[k][0]-t)/18),flat=v=>(v<9.95?v.toFixed(1):String(Math.round(v)))+" MΩ";
/* a chart in a drawing: X Y [from, to], log true when each line stands for ten times the last. Gives {g, X(v), Y(v)} */
const axes=(x,y,w,h,o)=>{const L=Math.log10,X=v=>r1(x+w*(v-o.X[0])/(o.X[1]-o.X[0])),Y=v=>r1(o.log?y+h-h*(L(Math.max(o.Y[0],v))-L(o.Y[0]))/(L(o.Y[1])-L(o.Y[0])):y+h-h*(v-o.Y[0])/(o.Y[1]-o.Y[0]));
 return {X,Y,g:o.xt.map(([v,s])=>`<path d="M${X(v)} ${y}V${y+h}" stroke="var(--line)" stroke-width="1" opacity=".6"/>${s===""?"":T(X(v),y+h+18,s,13,"var(--muted)","middle",600)}`).join("")+o.yt.map(v=>`<path d="M${x} ${Y(v)}H${x+w}" stroke="var(--line)" stroke-width="1" opacity=".6"/>${T(x-7,Y(v)+4.5,v,13,"var(--muted)","end",600)}`).join("")+T(x,y-10,o.title,13.5,"","start")+(o.xn?T(x+w,y+h+36,o.xn,13,"var(--muted)","end",600):"")}};
const mark=(x,y,c,s,dx,dy,a)=>`<circle cx="${x}" cy="${y}" r="7" fill="${c}" stroke="var(--paper)" stroke-width="2.500"/>${s?`<text x="${x+dx}" y="${y+dy}" style="font:700 16px var(--display),sans-serif;text-anchor:${a||"middle"};fill:var(--ink);paint-order:stroke;stroke:var(--paper);stroke-width:5px;stroke-linejoin:round">${s}</text>`:""}`;
/* the tag that hangs on a motor, 176 x 96. tied: its string is drawn by somebody else */
const tag=(x,y,l,c,tied)=>`<g transform="translate(${x} ${y})"><path d="M20 4H176V98H20L4 74V28Z" fill="#000" opacity=".22" transform="translate(2 4)"/><path d="M18 0H172Q176 0 176 4V90Q176 94 172 94H18L0 70V24Z" fill="#e9d5a1" stroke="#8c713c" stroke-width="1.200"/><circle cx="15" cy="47" r="7" fill="var(--paper)" stroke="#a7632b" stroke-width="3"/>${tied?"":`<path d="M15 47Q-6 40 -2 14" fill="none" stroke="#7b868d" stroke-width="2"/>`}<rect x="30" y="9" width="8" height="18" rx="2" fill="${c}"/>${T(44,25,l[0],17,"#2a2010","start")}${T(30,52,l[1],22,"#2a2010","start")}${T(30,71,l[2],14,"#4a3a1c","start",600)}${T(30,87,l[3],13,"#4a3a1c","start",600)}</g>`;
const warm=WL.scene({t:"Warm or cold?",label:"Two readings of the same motor at two temperatures, as a chart",keep:[2,3],
 body:"<p>Warm insulation lets more current through. The rule: every <b>18°F</b> (10°C) warmer cuts the MΩ <b>in half</b>. Every 18°F cooler doubles them.</p><p>So a number without a temperature says little. Before you compare two readings, bring both to the same one. Everybody uses <b>104°F</b> (40°C).</p>",
 mathT:"The same with numbers",math:"<table class=\"wbTb nar\"><tr><th>Winding</th><th>To get the MΩ at 104°F</th></tr><tr><td>50°F</td><td>÷ 8</td></tr><tr><td>68°F</td><td>÷ 4</td></tr><tr><td>86°F</td><td>÷ 2</td></tr><tr><td>104°F</td><td>as it is</td></tr><tr><td>122°F</td><td>× 2</td></tr><tr><td>140°F</td><td>× 4</td></tr><tr><td>158°F</td><td>× 8</td></tr></table><p>A motor that has been off for a day is as warm as the room. One that comes straight from work has a winding far hotter than its frame feels.</p><p>Don't test a motor that's colder than the dew point of the room. Then water settles in it, and you measure the dew.</p>",
 S:()=>({j:RD.j[0],d:RD.d[0],ans:""}),box:w=>w?[860,420]:[452,600],
 draw(S,W,w){const [x,y,cw,h]=w?[262,34,570,232]:[52,146,372,232],C={j:"var(--lsA)",d:"var(--lsB)"},G=axes(x,y,cw,h,{X:[50,158],Y:[5,2000],log:true,title:"INSULATION IN MΩ",xt:[50,68,86,104,122,140,158].map(v=>[v,v+"°F"]),yt:[10,100,1000]}),done=S.j===104&&S.d===104;
  const line=k=>{const a=G.Y(at(k,50)),b=G.Y(at(k,158)),[t0,m0]=RD[k];return `<path d="M${G.X(50)} ${a}L${G.X(158)} ${b}" stroke="${C[k]}" stroke-width="2" stroke-dasharray="3 6" stroke-linecap="round" opacity=".8"/>`+(S[k]!==t0?`<circle cx="${G.X(t0)}" cy="${G.Y(m0)}" r="6" fill="var(--paper)" stroke="${C[k]}" stroke-width="2"/><path d="M${G.X(t0)} ${G.Y(m0)}L${G.X(S[k])} ${G.Y(at(k,S[k]))}" stroke="${C[k]}" stroke-width="3" stroke-linecap="round"/>`:"")},dot=k=>mark(G.X(S[k]),G.Y(at(k,S[k])),C[k],flat(at(k,S[k])),k==="j"?11:-11,k==="j"?-10:22,k==="j"?"start":"end");
  const tr=(k,Y)=>`<rect x="${w?24:52}" y="${Y-(w?9:39)}" width="8" height="18" rx="2" fill="${C[k]}"/>`+T(w?38:66,Y+(w?6:-24),`${RD[k][2]}: WINDING AT ${S[k]}°F`,14.5,"","start")+WL.track(k,{x:G.X(50),y:Y,w:r1(cw),min:50,max:158,step:1,v:S[k],name:`Temperature for the reading of ${RD[k][2].toLowerCase()}`,text:S[k]+" degrees Fahrenheit"});
  return G.g+`<path d="M${G.X(104)} ${y-6}V${y+h}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="7 5"/>`+line("j")+line("d")+dot("d")+dot("j")+["j","d"].map((k,i)=>tag(w?16:14+i*222,w?36+i*116:12,[RD[k][2],RD[k][1]+" MΩ",`winding ${RD[k][0]}°F`,RD[k][3]],C[k])).join("")+tr("j",w?320:470)+tr("d",w?382:556)},
 slide(k,v,S){S[k]=v},note(S){return S.j===104&&S.d===104?"Both at 104°F now: 240 MΩ in June, 50 MΩ in December.":`The dashed lines show how the MΩ of this motor go down as it gets warmer.`},
 btns:W=>[["-","Since June the insulation got"],["b","better",W.S.ans==="b"],["s","no worse",W.S.ans==="s"],["w","much worse",W.S.ans==="w"]],
 press(k,W){const S=W.S;S.ans=S.j===104&&S.d===104||k!=="w"?k:"";W.draw();W.watch(S.ans===k?k==="w"?"":"Look at the two dots when both stand at 104°F.":"First bring both readings to 104°F.")},
 todo:[["June, right after work: <b>60 MΩ</b>, with the winding at 140°F. How much is that at 104°F? Slide <b>June</b> to <b>104°F</b>.",W=>W.S.j===104,["slide:j 104"]],
  ["240 MΩ. It's 36°F cooler, so the number doubled twice.||In <b>December</b> it read <b>200 MΩ</b>, but at 68°F. Slide that one to 104°F, too.",W=>W.S.j===104&&W.S.d===104,["slide:d 104"]],
  ["Only 50 MΩ.||So what happened to this motor <b>since June</b>?",W=>W.S.ans==="w"&&W.S.j===104&&W.S.d===104,["btn:w"]]],
 end:"200 MΩ looked three times as good as 60. At the same temperature it's a fifth of what it was in June. 50 MΩ is enough to run, but something is getting into this motor. So write the temperature next to every reading."});

/* ---------- 5: ten minutes ----------
 Both motors read 23 MΩ after one minute: A has old and dirty insulation, B is wet. S: A B how many minutes each test has run, run which one runs */
const OLD={meg:8};let WET=null;const wet=()=>{if(WET)return WET;const want=ML.meg(OLD,500,1);let a=.4,b=.8;for(let i=0;i<24;i++){const m=(a+b)/2;if(ML.meg({damp:m},500,1)>want)a=m;else b=m}return WET={damp:(a+b)/2}};
const CV={},curve=k=>CV[k]||(CV[k]=Array.from({length:61},(_,i)=>{const t=.1+i*9.9/60;return [t,ML.meg(k==="A"?OLD:wet(),500,t)]})),val=(k,t)=>ML.meg(k==="A"?OLD:wet(),500,Math.max(.05,t)),mmss=t=>`${Math.floor(t+1e-6)}:${String(Math.floor((t%1)*60+1e-6)).padStart(2,"0")}`;
const ten=WL.scene({t:"Ten minutes tell more",label:"A megger, two motors, and a chart of ten minutes",keep:[2,3],
 body:"<p>Dry insulation is like a sponge. When the megger pushes, it first soaks up some current, and less and less as it fills up. So the MΩ <b>climb for minutes</b>.</p><p>Water and dirt are a leak. A leak passes the same current from the first second to the last, so the number <b>hardly moves</b>.</p><p class=\"lsKey\">Polarization index = MΩ after 10 minutes ÷ MΩ after 1 minute</p><p>The temperature hardly matters here, because it's the same for both readings.</p>",
 mathT:"What the index says",math:"<table class=\"wbTb nar\"><tr><th>Index</th><th>The insulation is</th></tr><tr><td>under 1</td><td>in danger</td></tr><tr><td>1 to 2</td><td>questionable, often damp or dirty</td></tr><tr><td>2 to 4</td><td>good</td></tr><tr><td>over 4</td><td>excellent</td></tr></table><p>Most motors today have class B or F insulation. For them the index should be at least 2.</p><p>A new small motor often reads more than 5000 MΩ. Then the index means nothing, and you don't need it.</p>",
 S:()=>({A:0,B:0,run:"",last:"A",ans:""}),box:w=>w?[860,330]:[452,572],
 draw(S,W,w){const [x,y,cw,h]=w?[446,34,392,248]:[46,306,378,218],G=axes(x,y,cw,h,{X:[0,10],Y:[0,100],title:"INSULATION IN MΩ",xt:[0,2,4,6,8,10].map(v=>[v,v===10?"10 min":v]),yt:[0,25,50,75,100]}),C={A:"var(--lsA)",B:"var(--lsB)"},k=S.run||S.last,t=S[k],ms=w?.84:.76,mx=8,my=8,mw=w?188:238,mh=w?146:122,X0=w?226:206,u=w?8.4:6.9,mY=q=>q==="A"?8:18+mh;
  const motor=q=>{const X=X0,Y=mY(q),on=S.run===q,sel=S.ans===q;return WL.hot("m:"+q,`Motor ${q}`,`<rect x="${X}" y="${Y}" width="${mw}" height="${mh}" rx="10" fill="${sel?"var(--panel-edge)":"var(--panel)"}" stroke="${on||sel?C[q]:"var(--panel-edge)"}" stroke-width="${on||sel?3:1.500}"/>`+ML.side(X+(w?76:92),Y+mh-10,u,"213T")+`<rect x="${X+10}" y="${Y+9}" width="8" height="18" rx="2" fill="${C[q]}"/>`+T(X+24,Y+24,"MOTOR "+q,15.5,"","start")+(S[q]>=10?T(X+mw-10,Y+24,"tested",13,"var(--muted)","end",600):""),[X,Y,mw,mh],sel)};
  const ln=q=>{if(!S[q])return "";const p=curve(q).filter(a=>a[0]<=S[q]),e=[S[q],val(q,S[q])],L=[...p,e];return `<path d="${L.map((a,i)=>`${i?"L":"M"}${G.X(a[0])} ${G.Y(a[1])}`).join("")}" fill="none" stroke="${C[q]}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"/>`+(S[q]>=1?mark(G.X(1),G.Y(val(q,1)),C[q],q==="B"&&S.A>=1?"":mo(val(q,1)),4,24,"start"):"")+(S[q]>=10?mark(G.X(10),G.Y(val(q,10)),C[q],`${q}: ${mo(val(q,10))}`,-12,q==="A"?-6:-14,"end"):mark(G.X(e[0]),G.Y(e[1]),C[q],"",0,0))};
  /* its leads: red to T1 in the box of the motor, black to a foot */const [bx,by]=ML.jack(mx,my,ms,"bk"),[rx,ry]=ML.jack(mx,my,ms,"rd"),fx=X0+(w?76:92),fy=mY(k)+mh-10,box=[fx-1.4*u,fy-6*u],foot=[fx-1*u,fy-.3*u],gx=w?206:188,down=(X,Y,g,[x,y],c)=>ML.lead(`M${X} ${Y-16}V${Y+(c==="rd"?8:20)}Q${X} ${Y+(c==="rd"?20:32)} ${X+12} ${Y+(c==="rd"?20:32)}H${g-12}Q${g} ${Y+(c==="rd"?20:32)} ${g} ${Y+(c==="rd"?8:20)}V${r1(y+12)}Q${g} ${r1(y)} ${g+12} ${r1(y)}H${r1(x-38)}`,c)+ML.clip(x,y,90,c);
  return G.g+ln("A")+ln("B")+motor("A")+motor("B")+(t?down(rx,ry,gx-6,box,"rd")+down(bx,by,gx+6,foot,"bk"):"")+ML.mega(mx,my,ms,{mo:t?val(k,t):null,V:500,t:mmss(t)})},
 tap(p,S,W){const k=p.slice(2);if(S.run)return;if(S.A>=10&&S.B>=10){S.ans=k;W.watch(k==="B"?"":"Motor A climbs to four times its first number. Water would keep it down.")}else if(S[k]<10){S[k]=.05;S.run=S.last=k}},
 frame(S,W,dt){if(!S.run)return;const k=S.run;S[k]=Math.min(10,S[k]+dt*1.8);if(S[k]>=10)S.run="";W.draw();if(!S.run&&W.redo)W.redo()},
 note(S){const one=k=>S[k]>=10?`Motor ${k}: ${mo(val(k,10)).replace(" MΩ","")} ÷ ${mo(val(k,1)).replace(" MΩ","")} = ${(val(k,10)/val(k,1)).toFixed(1)}. `:"";return S.run?`500 V on motor ${S.run}. Ten minutes pass in six seconds here.`:one("A")+one("B")||"Press a motor to test it with 500 V for ten minutes."},
 todo:[["Two motors of the same size, both cold. Press <b>motor A</b>. The megger stays on it for ten minutes.",W=>W.S.A>=10,["tap:m:A","wait 7"]],
  ["23 MΩ after one minute, 90 after ten. It climbs all the way.||Now <b>motor B</b>.",W=>W.S.B>=10&&W.S.A>=10,["tap:m:B","wait 7"]],
  ["The same 23 MΩ after one minute, and then it hardly goes on.||One of the two has stood out in the rain. <b>Press it</b>.",W=>W.S.ans==="B",["tap:m:B"]]],
 end:()=>`Motor A has an index of ${(val("A",10)/val("A",1)).toFixed(1)}: old and dusty, but dry. Motor B has only ${(val("B",10)/val("B",1)).toFixed(1)}. After one minute you couldn't tell them apart. Motor B goes to be dried, and A may run.`});

/* ---------- 6: the logbook ----------
 S: m which motors have been tested this year, sel the one for the shop */
const LOG={s:["Supply fan","215T",[920,870,940,890,910,900]],x:["Exhaust fan","184T",[15,14,15,13,14,14]],p:["Pump","213T",[1500,1350,900,420,150,48],[12,3]]},LC={s:"var(--lsA)",x:"var(--lsB)",p:"var(--lsC)"};
const book=WL.scene({t:"Write it down: the trend",label:"Three motors and a chart of their insulation over six years",keep:[2,3],
 body:"<p>One reading says if a motor may run today. The readings of a few years say how long it will.</p><p>So megger your motors once a year, write down the number <b>and the temperature</b>, bring it to 104°F, and put it in a chart. A line that stays level is fine, even a low one. A line that <b>falls</b> is a motor that's going to fail.</p>",
 mathT:"What pulls it down",math:"<p>A slow, even fall over many years is age. A faster one means damp, oil, dust or heat. Find the cause first: a leaking seal, a plugged drain hole, a motor that runs too hot. Then clean it, dry it, and megger it again.</p>",
 S:()=>({m:{},sel:""}),box:w=>w?[860,408]:[452,580],
 draw(S,W,w){const [x,y,cw,h]=w?[300,34,516,316]:[50,196,350,320],G=axes(x,y,cw,h,{X:[2021,2028],Y:[1,3000],log:true,title:"MΩ AFTER 1 MINUTE, BROUGHT TO 104°F",xt:[2021,2022,2023,2024,2025,2026,2027,2028].map(v=>[v,w?v:"’"+(v-2000)]),yt:[1,10,100,1000]}),keys=["s","x","p"],end=S.sel==="p";
  const unit=(k,i)=>{const X=w?14:8+i*147,Y=w?8+i*132:8,ww=w?230:142,hh=w?122:136,F=LOG[k][1],u=w?7:6,did=S.m[k];return WL.hot("m:"+k,LOG[k][0],`<rect x="${X}" y="${Y}" width="${ww}" height="${hh}" rx="10" fill="${S.sel===k?"var(--panel-edge)":"var(--panel)"}" stroke="${S.sel===k?LC[k]:"var(--panel-edge)"}" stroke-width="${S.sel===k?3:1.500}"/>`+ML.side(X+(w?66:54),Y+(w?113:108),u,F)+`<rect x="${X+10}" y="${Y+9}" width="8" height="18" rx="2" fill="${LC[k]}"/>`+T(X+24,Y+24,LOG[k][0],16,"","start")+(w?T(X+ww-12,Y+52,did?LOG[k][2][5]:"",22,"","end")+T(X+ww-12,Y+70,did?"MΩ, 2026":"",13,"var(--muted)","end",600):T(X+ww/2,Y+127,did?`2026: ${LOG[k][2][5]} MΩ`:"not tested yet",13.5,did?"":"var(--muted)","middle",600)),[X,Y,ww,hh],S.sel===k)};
  const ln=k=>{const n=S.m[k]?6:5,L=LOG[k][2].slice(0,n),pt=(v,i)=>`${G.X(2021+i)} ${G.Y(v)}`,last=[G.X(2020+n),G.Y(L[n-1])];return `<path d="M${L.map(pt).join("L")}" fill="none" stroke="${LC[k]}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"/>${L.map((v,i)=>`<circle cx="${G.X(2021+i)}" cy="${G.Y(v)}" r="${i===5?6.5:4.5}" fill="${LC[k]}" stroke="var(--paper)" stroke-width="2"/>`).join("")}`+(k==="p"&&end?`<path d="M${pt(48,5)}L${pt(12,6)}L${pt(3,7)}" fill="none" stroke="${LC.p}" stroke-width="2.600" stroke-dasharray="2 7" stroke-linecap="round"/><circle cx="${G.X(2028)}" cy="${G.Y(3)}" r="6" fill="var(--paper)" stroke="${LC.p}" stroke-width="2.500"/>`:"")+`<text x="${last[0]+(k==="p"&&end?-2:10)}" y="${last[1]+(k==="p"&&end?-14:k==="s"?-10:k==="x"?20:-12)}" style="font:700 15px var(--display),sans-serif;text-anchor:start;fill:var(--ink);paint-order:stroke;stroke:var(--paper);stroke-width:5px;stroke-linejoin:round">${LOG[k][0]}</text>`};
  return G.g+`<path d="M${x} ${G.Y(5)}H${x+cw}" stroke="var(--bad)" stroke-width="2" stroke-dasharray="8 5"/>${T(x+6,G.Y(5)+17,"5 MΩ, the least",13.5,"var(--bad-t)","start",600)}`+keys.map(ln).join("")+keys.map(unit).join("")},
 tap(p,S,W){const k=p.slice(2);if(!S.m[k]){S.m[k]=1;W.watch("");return}if(Object.keys(S.m).length<3){W.watch("That one is done for this year.");return}S.sel=k;W.watch(k==="p"?"":k==="x"?"It's the lowest, but it has stood there for six years. Nothing is happening to it.":"900 MΩ, and level.")},
 note(S){const n=Object.keys(S.m).length;return S.sel==="p"?"Going on like this, the pump falls under 5 MΩ in 2028, or before that on a damp day.":n<3?"Press a motor to megger it. Its reading goes into the chart.":"All three passed: each has more than 5 MΩ."},
 todo:[["It's time for the yearly round. Press each of the <b>three motors</b> to megger it.",W=>["s","x","p"].every(k=>W.S.m[k]),["tap:m:s","tap:m:x","tap:m:p"]],
  ["All three are over 5 MΩ, so all three may run today.||But one of them should go to the shop, before it stops on its own. <b>Press it</b>.",W=>W.S.sel==="p",["tap:m:p"]]],
 end:"The <b>pump</b>: every year it lost more than half of what it had. The exhaust fan has less, but it stays where it is. Without the logbook you'd have picked the wrong motor."});

/* ---------- 7: motor or wire ---------- */
const legBad=()=>{const B=ML.unit();WX.mWire(B,"di.T2","mo.T2").gr=.4;B.changed();return B.settle(.2)},leg=(W,t)=>pulled(W.M.B,"mo")&&W.got("g","di."+t,"gnd",enough);
const wires=WL.step({t:"The motor or its wires?",h:430,low:.5,near:true,fns:"o g",fn:"g",make:legBad,
 body:"<p>The megger says <b>0</b>. That doesn't mean a new motor. The three wires in the conduit hang on the same leads, and they fail too: at a sharp edge, in a wet pipe, where a fitting pinched them.</p><p>So split it. Take the leads off <b>at the motor</b>, and test each half by itself.</p>",
 mathT:"The same trick everywhere",math:"<p>It works for heater banks, for compressors, for long runs between buildings: open the circuit in the middle, and see on which side the fault stays. Each cut saves you half of the work.</p><p>At a <b>compressor</b>, take all wires off its terminals first. And never megger one that stands under a vacuum. The thin gas in it lets the volts jump, and that can ruin the winding.</p>",
 btns:W=>[["-","What do you replace?"],["m","The motor",W.ans==="m"],["w","The wires",W.ans==="w"],["d","The disconnect",W.ans==="d"]],
 press(k,W){const ok=pulled(W.M.B,"mo")&&toG(W,enough)&&PULL.every(t=>leg(W,t));if(!ok&&k!=="d"){W.BN.say("You can't know that yet. First test both halves.");return}W.ans=k;W.BN.say(k==="w"?"Yes. The motor stays.":k==="m"?"The motor by itself is fine.":"With its handle down it's only three open blades.",k==="w"?"ok":"")},
 todo:[["This motor blew a fuse. Its disconnect is open. Megger it, with 500 V, from <b>T1 of the motor</b> to its <b>shaft</b>.",W=>off(W.M.B)&&!!toG(W,enough),["g mo.T1 mo.SH 500 1"]],
  ["0 MΩ. But the wires still hang on it.||Pull off <b>T1, T2 and T3</b> at the motor, and test the <b>motor</b> again.",W=>pulled(W.M.B,"mo")&&!!toG(W,r=>enough(r)&&r.x>1),[...PULL.flatMap(t=>["keep",`pull di.${t} mo.${t} mo.${t}`]),"keep","g mo.T1 mo.SH 500 1"]],
  ["The motor is fine.||Now each <b>wire</b>, from the other end: from <b>T1</b>, <b>T2</b> and <b>T3</b> of the disconnect to ground.",W=>PULL.every(t=>leg(W,t)),PULL.flatMap(t=>["keep",`g di.${t} mo.SH 500 1`])],
  ["Two are good, and T2 has gone to ground.||So <b>what do you replace</b>?",W=>W.ans==="w",["btn:w"]]],
 end:"New wires, all three, and the motor stays. If you had only tested at the motor terminals, you'd have bought a motor and blown the next fuse."});

/* ---------- See it: a motor in the test room ----------
 S: m how old its insulation is, V the volts of the megger, cr 1 with a crack, d damp in %, t the winding in °F, oven it is being dried: h the hours, H what it read since then */
const AGE={new:{},mid:{meg:60},old:{meg:8}},what=S=>({...AGE[S.m],damp:S.d/100,...(S.cr?CRK:{})}),at104=(x,t)=>x*2**((t-104)/18),small=x=>x<.095?x.toFixed(2):x<.95?x.toFixed(1):x<9.95?x.toFixed(1):x<995?String(Math.round(x)):(x/1000).toFixed(1)+"G";
const DROPS=[[80,58],[250,150],[92,74],[236,66],[74,160],[252,60],[96,146],[232,154],[120,56],[180,150],[150,144],[208,60],[70,72],[258,74],[164,58],[136,154],[84,150],[244,162]];
/* what the megger shows after one and after ten minutes */
const sum=S=>{S.x=ML.meg(what(S),S.V,1,S.t);S.ten=ML.meg(what(S),S.V,10,S.t);return S};
const lab=WL.lab({intro:"A motor in the test room, with a megger on it. Soak it, heat it, give it a crack, and watch the reading.",label:"A megger on a motor that is cut open, and a chart",
 S:()=>sum({m:"new",V:500,cr:0,d:0,t:77,oven:false,h:0,H:[]}),box:w=>w?[860,392]:[452,610],
 sets:[["m","Insulation",[["new","New"],["mid","10 years old"],["old","30 years old"]]],["V","Volts of the megger",[[250,"250 V"],[500,"500 V"],[1000,"1000 V"]]],["cr","Any damage?",[[0,"None"],[1,"A crack"]]]],
 work:sum,pressed(k,S){if(k==="m"||k==="cr")S.oven=false},
 draw(S,W,w){const ms=w?.8:.62,mx=8,my=8,ox=w?226:166,oy=w?40:28,os=w?.85:.82,P=(a,b)=>[r1(ox+a*os),r1(oy+b*os)],arc=S.cr&&S.V>CRK.crk,[bx,by]=ML.jack(mx,my,ms,"bk"),[rx,ry]=ML.jack(mx,my,ms,"rd"),g1=w?190:147,g2=w?201:157,box=P(206,17),foot=P(68,195),k=w?1:.8;
  const run=(X,Y,dy,g,[x,y],c)=>ML.lead(`M${X} ${Y-14}V${r1(Y+dy-12)}Q${X} ${Y+dy} ${X+12} ${Y+dy}H${g-12}Q${g} ${Y+dy} ${g} ${r1(Y+dy-12)}V${r1(y+(Y+dy>y?10:-10))}Q${g} ${y} ${g+10} ${y}H${r1(x-44)}`,c)+ML.clip(x,y,90,c);
  const n=Math.round(S.d/100*DROPS.length),wet=DROPS.slice(0,n).map(([a,b])=>`<path d="M${a} ${b-9}q8 10 0 17q-8 -7 0 -17Z" fill="#57b4f0" stroke="#12507f" stroke-width=".9"/><circle cx="${a-1.500}" cy="${b+1.500}" r="1.600" fill="#fff"/>`).join("");
  const [x,y,cw,h]=w?[586,34,258,216]:[52,262,384,146];let g;
  if(S.oven||S.H.length){const G=axes(x,y,cw,h,{X:[0,14],Y:[.05,5000],log:true,title:w?"MΩ AFTER 1 MINUTE":"MΩ AFTER 1 MINUTE, DURING THE DRYING",xt:[0,2,4,6,8,10,12,14].map(v=>[v,v===14?"14 h":v]),yt:[.1,1,10,100,1000]}),e=S.H[S.H.length-1]||[0,S.x];
   g=G.g+`<path d="M${x} ${G.Y(5)}H${x+cw}" stroke="var(--bad)" stroke-width="1.600" stroke-dasharray="7 5"/><path d="M${G.X(9)} ${y}V${y+h}" stroke="var(--ink)" stroke-width="1.400" stroke-dasharray="3 5"/>${T(G.X(9)-6,y+h-8,"in the oven",13,"var(--muted)","end",600)}${T(G.X(9)+6,y+h-8,"cools",13,"var(--muted)","start",600)}`+(S.H.length?`<path d="${S.H.map((p,i)=>`${i?"L":"M"}${G.X(p[0])} ${G.Y(p[1])}`).join("")}" fill="none" stroke="var(--lsB)" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"/>`:"")+mark(G.X(e[0]),G.Y(e[1]),"var(--lsB)",small(e[1]).replace("G"," GΩ"),e[0]>11?-10:10,e[0]>11?-10:-10,e[0]>11?"end":"start")}
  else{const G=axes(x,y,cw,h,{X:[0,10],Y:[0,5],title:w?"HOW IT CLIMBS (1 MINUTE = 1)":"HOW IT CLIMBS (AFTER 1 MINUTE = 1)",xt:[0,2,4,6,8,10].map(v=>[v,v===10?"10 min":v]),yt:[0,1,2,3,4,5]}),I=S.ten/S.x,pt=Array.from({length:21},(_,i)=>{const t=.1+i*.495;return [t,ML.meg(what(S),S.V,t,S.t)/S.x]});
   g=G.g+`<path d="M${x} ${G.Y(2)}H${x+cw}" stroke="var(--ok)" stroke-width="1.600" stroke-dasharray="7 5"/>${T(x+6,G.Y(2)-6,"good from here on",12.5,"var(--ok-t)","start",600)}<path d="${pt.map((p,i)=>`${i?"L":"M"}${G.X(p[0])} ${G.Y(p[1])}`).join("")}" fill="none" stroke="var(--lsA)" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"/>`+mark(G.X(10),G.Y(I),"var(--lsA)",I.toFixed(1),-10,-10,"end")}
  const tr=(q,X,Y,l,name,text,lab,ticks,max,min,v)=>T(X,Y-22,name,13.5,"","start")+T(X+l,Y-21,lab,16.5,"","end")+WL.track(q,{x:X,y:Y,w:l,min,max,step:1,v,name:text,text:lab,ticks,z:13});
  return `<g transform="translate(${ox} ${oy}) scale(${os})">${TL.cut({h:Math.max(0,(S.t-60)/200)})}${wet}${S.cr?`<path d="M95 60l7 6 -4 5 6 6" fill="none" stroke="#120802" stroke-width="2.600"/>`:""}${arc?`<circle cx="99" cy="67" r="26" fill="url(#wsBang)"/><path d="M99 67l-10 -9 3 -8M99 67l12 5 5 -6M99 67l-3 13" fill="none" stroke="#fff" stroke-width="2.400"/>`:""}</g>`+
   (S.oven&&S.h<9?T(ox+164*os,oy+(w?232:220)*os,"in the oven",15,"var(--hot-t)"):"")+run(rx,ry,w?18:12,g1,box,"rd")+run(bx,by,w?30:24,g2,foot,"bk")+ML.mega(mx,my,ms,{mo:S.x,V:S.V,t:"1:00"})+g+
   tr("d",w?30:36,w?340:474,w?366:380,"DAMP IN THE WINDING","Damp in the winding",Math.round(S.d)+" %",[[0,"dry"],[50,"damp"],[100,"soaked"]],100,0,Math.round(S.d))+
   tr("t",w?462:36,w?340:562,w?366:380,"ITS TEMPERATURE","Temperature of the winding",Math.round(S.t)+"°F",[[50,"50"],[104,"104"],[150,"150"],[200,"200"]],200,40,Math.round(S.t))},
 slide(k,v,S){S[k]=v;S.oven=false;S.H=[]},
 /* an hour in the oven takes a second. After nine hours it cools down */
 frame(S,W,dt){if(!S.oven)return;const d=Math.min(.1,dt);S.h+=d;const T0=S.h<9?194:77;S.t+=(T0-S.t)*d/(S.h<9?.9:1.3);S.d=Math.max(0,S.d-S.d*d*.62*2**((S.t-194)/36));if(S.d<.4)S.d=0;sum(S);const l=S.H[S.H.length-1];if(!l||S.h-l[0]>.08)S.H.push([Math.min(14,S.h),S.x]);if(S.h>=14)S.oven=false;W.draw()},
 reads:S=>{const c=at104(S.x,S.t),over=S.x>5000;return [["After 1 minute",mo(S.x)],["Brought to 104°F",mo(c),c<5],["After 10 minutes",mo(S.ten)],["Index",over?"doesn't count":(S.ten/S.x).toFixed(1),!over&&S.ten/S.x<2]]},
 tries:[["A new motor, dry","1.7 GΩ, that's 1700 MΩ, and it goes on climbing to four times as much.",S=>{Object.assign(S,{m:"new",d:0,t:77,cr:0,V:500})}],
  ["It stood outside all winter","28 MΩ looks like plenty. But the motor is at 50°F. Brought to 104°F only 3.5 MΩ are left, and it hardly climbs. This one has to be dried first.",S=>{Object.assign(S,{m:"new",d:70,t:50,cr:0,V:500})}],
  ["Dry it in the oven","At first the number <b>falls</b>, because the winding gets warm. Then the water leaves, and it climbs. It climbs once more as the motor cools down.",S=>{Object.assign(S,{m:"new",d:70,t:50,cr:0,V:500,oven:true,h:0,H:[]})}],
  ["Straight from work, 176°F","Not even 4 MΩ, and still there's nothing wrong with it. Brought to 104°F it has 60 MΩ, and it climbs to four times its first number.",S=>{Object.assign(S,{m:"mid",d:0,t:176,cr:0,V:500})}],
  ["A crack, tested with 250 V","1.7 GΩ. A perfect motor, so it seems.",S=>{Object.assign(S,{m:"new",d:0,t:77,cr:1,V:250})}],
  ["The same crack with 500 V","0 MΩ. These volts jump through the crack, just as those of the line do.",S=>{Object.assign(S,{m:"new",d:0,t:77,cr:1,V:500})}]]});

/* ---------- tasks ---------- */
const TF=[50,68,86,122,140,158],to104=(r,t)=>r*2**((t-104)/18),sig=v=>v>=100?Math.round(v/5)*5:v>=10?Math.round(v):Math.round(v*10)/10;
const bring=WL.rounds({n:4,name:"Reading",scene:{label:"A motor with a tag on it",box:w=>w?[760,380]:[452,500],keep:[1,2],
  draw(S,W,w){const u=w?14.500:11,X=w?130:98,Y=w?352:206,G=axes(w?420:52,w?40:264,w?316:380,w?288:182,{X:[50,158],Y:[S.lo,S.hi],log:true,title:"INSULATION IN MΩ",xt:[50,68,86,104,122,140,158].map(v=>[v,v+"°"]),yt:[.1,1,10,100,1000].filter(v=>v>=S.lo&&v<=S.hi)}),m=t=>S.c*2**((104-t)/18),[tx,ty,ts]=w?[182,14,1.12]:[256,18,1.04],ring=[X+(7+5.250*.12-3.050)/2*u,Y-10.700*u];
   return ML.side(X,Y,u,"215T")+`<path d="M${ring.map(r1)}Q${w?`${r1(ring[0]-14)} ${ty+70}`:`${tx-30} ${r1(ring[1]+6)}`} ${r1(tx+15*ts)} ${r1(ty+47*ts)}" fill="none" stroke="#7b868d" stroke-width="2.200"/><g transform="translate(${tx} ${ty}) scale(${ts})">${tag(0,0,["MEGGER",S.r+" MΩ",`winding ${S.t}°F`,"500 V, 1 minute"],"var(--lsA)",true)}</g>`+
    G.g+`<path d="M${G.X(104)} ${G.Y(S.hi)}V${G.Y(S.lo)}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="7 5"/>`+(S.done?`<path d="M${G.X(50)} ${G.Y(m(50))}L${G.X(158)} ${G.Y(m(158))}" stroke="var(--lsA)" stroke-width="2" stroke-dasharray="3 6" stroke-linecap="round"/><path d="M${G.X(S.t)} ${G.Y(m(S.t))}L${G.X(104)} ${G.Y(S.c)}" stroke="var(--lsA)" stroke-width="3"/>`:"")+mark(G.X(S.t),G.Y(m(S.t)),"var(--lsA)",S.r+" MΩ",S.t<60?10:S.t>150?-10:0,-14,S.t<60?"start":S.t>150?"end":"middle")+(S.done?mark(G.X(104),G.Y(S.c),"var(--lsB)",sig(S.c)+" MΩ",S.t>104?-12:12,S.t>104?-10:-10,S.t>104?"end":"start"):"")},
  note:S=>S.done?"":"The tag says what the megger showed, and how warm the winding was."},
 make(i,used){const t=mPick2(TF.filter(q=>!used.includes("t"+q))),n=(t-104)/18,c=mPick2((n>0?[3,4,8,12,24,40,60]:[2.5,3.5,4,15,30,45,80]).filter(q=>!used.includes("c"+q)&&q*2**-n>=1)),r=sig(c*2**-n);used.push("t"+t,"c"+c);const x=to104(r,t),lo=Math.min(x,r)<1?.1:Math.min(x,r)<12?1:10,S={t,r,c:x,lo:Math.min(lo,x/12<1?.1:lo),hi:1000,done:false};
  return {S,kind:"num",unit:"MΩ",ask:`A 460 V motor has <b>${r} MΩ</b> after one minute, with its winding at <b>${t}°F</b>.`,q:"How much is that at 104°F?",ans:sig(x),
   hint:`From ${t} to 104°F it's ${Math.abs(n)} step${Math.abs(n)>1?"s":""} of 18°F. Each step ${n>0?"cooler doubles the number":"warmer cuts it in half"}.`,
   right:v=>Math.abs(v-x)<=x*.06||(Math.abs(v-r*2**-n)<=r*2**-n*.06?`The other way round. At 104°F this winding is ${n>0?"cooler, and a cooler winding reads more":"warmer, and a warmer winding reads less"}.`:"Count the steps of 18°F. Each one doubles the number or cuts it in half."),
   after(W){W.set({done:true})},
   why:`${Math.abs(n)} step${Math.abs(n)>1?"s":""} of 18°F: ${r} ${n>0?"×":"÷"} ${2**Math.abs(n)} = <b>${sig(x)} MΩ</b>. ${x<5?"That's under 5 MΩ. It must not run before it's dried and cleaned.":"More than 5 MΩ, so it may run."}`}},
 end:"Now you can compare any two readings. And you know why a cold motor looks better than it is."});
function mPick2(l){return l[Math.floor(Math.random()*l.length)]}

/* three motors, two years. Only one has lost something: the numbers as they were read say otherwise */
const NAMES=["Supply fan","Return fan","Exhaust fan","Pump 1","Pump 2","Tower fan"],FR3=["215T","184T","213T"];
const worse=WL.rounds({n:3,name:"Logbook",scene:{label:"Three motors, each with its readings of two years",box:w=>w?[860,330]:[452,560],keep:[1,2],
  draw(S,W,w){return S.l.map((q,i)=>{const X=w?10+i*283:8,Y=w?8:8+i*184,ww=w?274:436,hh=w?314:176,me=S.done===i,row=(y,n,r,t)=>`<rect x="${w?X+14:X+190}" y="${y}" width="${w?ww-28:234}" height="${w?58:54}" rx="6" fill="#e9d5a1" stroke="#8c713c" stroke-width="1"/>${T((w?X+26:X+202),y+22,n,14,"#4a3a1c","start",600)}${T((w?X+26:X+202),y+(w?46:43),r+" MΩ",21,"#2a2010","start")}${T(w?X+ww-26:X+412,y+(w?46:43),`at ${t}°F`,16,"#2a2010","end",600)}`;
    return WL.hot("m:"+i,q.n,`<rect x="${X}" y="${Y}" width="${ww}" height="${hh}" rx="10" fill="${me?"var(--panel-edge)":"var(--panel)"}" stroke="${me?"var(--ok)":"var(--panel-edge)"}" stroke-width="${me?3:1.500}"/>`+T(X+14,Y+26,q.n,17,"","start")+ML.side(w?X+106:X+72,w?Y+164:Y+152,w?9:7.6,FR3[i])+row(w?Y+178:Y+40,"LAST YEAR",q.a[0],q.a[1])+row(w?Y+244:Y+104,"THIS YEAR",q.b[0],q.b[1]),[X,Y,ww,hh],me)}).join("")},
  note:S=>S.done===undefined?"Press the motor that has lost insulation.":S.l.map(q=>`${q.n}: ${q.c[0]} and ${q.c[1]} MΩ at 104°F.`).join(" ")},
 make(i,used){const nm=NAMES.slice().sort(()=>Math.random()-.5).slice(0,3),C=[60,80,120,160,240,320].sort(()=>Math.random()-.5),rd=(c,t)=>[sig(c*2**((104-t)/18)),t],
   /* one that is hot this time and seems to have fallen, one that is about the same, and the bad one: it is cold this time, so its number looks as good as ever */
   hot=()=>{const c=C.pop(),a=mPick2([68,86]),b=a+mPick2([54,72]);return {a:rd(c,a),b:rd(c*(.94+Math.random()*.12),b)}},same=()=>{const c=C.pop(),a=mPick2([104,122]),b=mPick2([104,122,86]);return {a:rd(c,a),b:rd(c*(.94+Math.random()*.12),b)}},bad=()=>{const c=C.pop(),a=mPick2([122,140]),b=a-mPick2([36,54]),k=(a-b)/18;return {a:rd(c,a),b:rd(c/2**(k-(Math.random()<.5?1:0)),b),bad:true}};
   const l=[hot(),same(),bad()].sort(()=>Math.random()-.5).map((q,j)=>({...q,n:nm[j],c:[sig(to104(...q.a)),sig(to104(...q.b))]})),k=l.findIndex(q=>q.bad),S={l,done:undefined};
  return {S,kind:"press",ask:"Three motors of one building. Each was meggered last year and this year. <b>Which one has got much worse?</b>",way:()=>["tap:m:"+k],wrong:"m:"+(k+1)%3,
   hint:"Bring all six readings to 104°F first. Every 18°F warmer cuts the MΩ in half, so a reading taken hot has to be doubled.",
   right:({p})=>{const j=+p.slice(2);return j===k||`Brought to 104°F it had ${l[j].c[0]} MΩ last year, and has ${l[j].c[1]} now. That's the same.`},after(W){W.set({done:k})},
   why:`${l[k].n}: brought to 104°F it had ${l[k].c[0]} MΩ last year, and now it has ${l[k].c[1]}. It was colder this time, and that hid it.`}},
 end:"Three times the cold winding made the bad motor look good. That's why the temperature belongs in the logbook."});

window.LESSON={id:"mot-megger",sec:"Motors + VFD",secHref:"/motors/",title:"Megger (insulation resistance) testing",lead:"A motor can look fine on the ohmmeter and still blow its fuses. The megger pushes hard enough to find out.",
 steps:[ohms,slot,drive,warm,ten,book,wires],see:lab,
 tryIntro:"Judge motors with the megger, bring readings to one temperature, read a logbook, and find the place where current gets to ground.",
 tasks:[{t:"Is it good?",intro:"Motors that stood still for a long time, behind a drive. Get the leads off, megger them, and say if they may run.",mount:TL.task("Megger",{n:3})},
  {t:"Bring it to 104°F",intro:"Four readings, taken hot and cold. Only at the same temperature can you compare them.",mount:bring},
  {t:"The index",intro:"One minute and ten minutes on the same motor. Divide, and say what it means.",mount:TL.task("Polarization index",{n:2})},
  {t:"Read the logbook",intro:"Three motors, two years. One of them has got much worse, and its number doesn't show it.",mount:worse},
  {t:"Drive, wires or motor?",intro:"Each time it starts, the drive reports earth leakage. Split the circuit until you know where it is.",mount:TL.task("Drive, cable or motor?",{n:3})},
  {t:"Service call",intro:"Motors that trip or blow their fuses the moment they start. Not all of them have gone to ground.",mount:WL.call({from:["fanE gndM","fanE cabG","fanE gf","fanE cabS","fanE outT","fanE pp","nineB gnd","nineB cabG9"],h:560})}],
 job:WX.nb(`<p>You need the megger after a blown fuse or a 2330 on a drive, before you start a motor that stood still for months, and once a year for the logbook.</p>
<h3>The test, step by step</h3>
<ol><li><b>Lock out</b>, and check for 0 V between the three legs and to ground.</li>
<li><b>Is there a drive or a soft starter?</b> Wait as long as its label says, measure the DC bus, and take the motor leads off it.</li>
<li><b>Try the tester</b>: leads apart it shows more than it can count, leads together it shows 0.</li>
<li><b>Black</b> on bare metal of the frame, not on paint. <b>Red</b> on T1. The winding joins all three leads, so one is enough. With nine loose leads test each group by itself.</li>
<li><b>500 V</b> for a 460 V motor, or 1000 V. Push for <b>one minute</b>, then read.</li>
<li><b>Leave the leads on</b> after the test. The winding is charged now, and it needs about four times as long as the test took to empty itself.</li>
<li><b>Write down</b> the MΩ, the volts, the minutes, the temperature of the winding, and the date.</li></ol>
<h3>What the number says</h3>
<div class="wbTs"><table class="wbTb"><tr><th>After 1 minute, brought to 104°F</th><th>What it means</th><th>What you do</th></tr>
<tr><td>0 MΩ</td><td>The copper touches the frame, or the volts jump across</td><td>Take the leads off at the motor: is it the motor or a wire?</td></tr>
<tr><td>under 5 MΩ</td><td>Damp, dirt or old insulation</td><td>Don't start it. Clean it, dry it, test again</td></tr>
<tr><td>over 5 MΩ, less every year</td><td>Something gets into it</td><td>It may run. Find the cause, and plan the repair</td></tr>
<tr><td>over 5 MΩ, the same every year</td><td>Fine</td><td>Write it down</td></tr>
<tr><td>over 5000 MΩ</td><td>Like new</td><td>Forget the index</td></tr></table></div>
<p>The 5 MΩ are for ordinary motors up to 1000 V, with the kind of winding all small motors have. For anything else, ask the maker.</p>
<h3>Compressors</h3>
<ul><li>Take <b>all wires</b> off the terminals first.</li>
<li><b>Never</b> megger a compressor that stands under a vacuum, and never start one like that.</li>
<li>Its winding lies in oil and refrigerant, so it may read lower than an open motor. The number of its maker counts.</li></ul>
<h3>Stay safe</h3>
<ul><li><b>Never on a live circuit.</b></li>
<li><b>Hands off the leads</b> while it pushes. Tell everybody who works on the other end of these wires.</li>
<li><b>Not where gas or solvent is in the air.</b> The test can make a spark.</li></ul>
<h3>Mistakes that cost time</h3>
<ul><li><b>Through the drive.</b> One press on Test, and you buy a new one.</li>
<li><b>From lead to lead.</b> That's 0 MΩ on every good motor: the copper of the winding joins them.</li>
<li><b>Motor and wires together,</b> and then a new motor for a bad wire.</li>
<li><b>250 V on a 460 V motor.</b> A crack stays hidden.</li>
<li><b>No temperature in the logbook.</b> Then next year's number can't be compared.</li></ul>`),
 sources:[["Megger: a stitch in time (what the tester measures, one and ten minutes, half for 10°C, drying, discharging)","https://weh.maritime.edu/EN-3111/references/a-stitch-in-time.pdf"],
  ["Fluke: insulation test data over the years, 40°C, polarization index","https://www.fluke.com/en-us/learn/blog/insulation-testers/use-insulation-resistance-testing-data-to-avert-unexpected-downtime"],
  ["Fluke: insulation tests on compressor motors (500 V DC, all wires off, never under a vacuum)","https://www.fluke.com/en-gb/learn/blog/hvac/insulation-resistance-and-electrical-testing-for-hvac-compressor-motors"],
  ["Megger: how to meg a motor","https://www.megger.com/en/blog/december-2020/how-to-meg-a-motor"],
  ["Schneider Electric: take the drive or soft starter off before a megger test","https://www.se.com/us/en/faqs/FA246402/"],
  ["Baldor-Reliance: manual for motors, at least 5 MΩ, storage and drying","https://library.e.abb.com/public/ac387c216b153a0e85257b420074139f/MN417.pdf"],
  ["ReliaMag: insulation testing after IEEE 43 (5 MΩ, index at least 2, nothing to learn from it above 5000 MΩ)","https://reliamag.com/articles/insulation-testing-ieee-standards-43-and-p97/"],
  ["Control Engineering: wet or flooded motors, 5 MΩ, and how long to dry them","https://www.controleng.com/how-to-deal-with-wet-or-flooded-motors/"]]};
})();
