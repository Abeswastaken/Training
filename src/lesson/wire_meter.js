/* ============ Lesson: Using a multimeter safely ============ */
(()=>{
/* ---------- the meter itself: its dial, its jacks, and three things to put the leads on ---------- */
/* a cartridge fuse, 120 x 32 */
const cart=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">${rSh(62,35,64,7)}${rCylH(18,102,16,14,"tan")}<rect x="36" y="4" width="48" height="24" fill="#efe6cf"/><path d="M36 4v24M84 4v24" stroke="#8d6a3a" stroke-width=".8"/>${WL.word(60,15,"30 A",{z:12,w:700,c:"#2b1d08"})}${WL.word(60,25.5,"250 V",{z:8.5,c:"#2b1d08"})}${rCylH(0,26,16,16,"brass",{end:false})}${rCylH(94,120,16,16,"brass",{end:false})}<ellipse cx="0" cy="16" rx="4.6" ry="16" fill="#b98f3a" stroke="#4c3407" stroke-width=".7"/></g>`;
const art=(k,x,y,s,st)=>`<g transform="translate(${x} ${y}) scale(${s})">${WX.WA[k]({type:k,st,label:""},{})}</g>`;
const OBJ={disc:"Put the leads on the disconnect. It is switched on",fuse:"Put the leads on the fuse",cap:"Put the leads on the capacitor"};
/* where everything is: [x, y, scale], and for each thing where the two probes touch it and which way they point: [x, y, angle] */
const LAY={w:{box:[760,452],mm:[20,14,1.03],disc:[372,16,1.42],fuse:[590,66,1.12],cap:[610,236,1.36],nm:{disc:[443,234],fuse:[657,140],cap:[665,424]},
  to:{disc:[[414.6,190,14],[471.4,190,14]],fuse:[[606,98,38],[712,98,38]],cap:[[644,241,122],[684.8,241,122]]},cx:270,cy:500},
 p:{box:[452,446],mm:[4,8,.97],disc:[314,2,1],fuse:[312,186,1],cap:[322,284,1.12],nm:{disc:[0,0],fuse:[0,0],cap:[0,0]},
  to:{disc:[[344,124,42],[384,124,42]],fuse:[[322,212,62],[424,212,40]],cap:[[350,289,122],[383.6,289,122]]},cx:214,cy:470}};
/* what the display shows: [digits, unit] */
const show=S=>{const {dial:d,red,obj:o}=S,live=o==="disc";if(d==="off")return ["",""];
 if(d==="a")return ["0.00","A"];if(red==="a")return [d==="o"?"OL":"0.0",{v:"V",dc:"V",o:"Ω",c:"µF"}[d]];
 if(d==="v")return [live?"241.3":"0.0","V"];if(d==="dc")return ["0.0","V"];
 if(live)return ["----",d==="o"?"Ω":"µF"];if(d==="o")return [o==="fuse"?"0.1":"OL","Ω"];return [o==="cap"?"44.7":"OL","µF"]};
const tellM=S=>{const {dial:d,red,obj:o}=S,live=o==="disc";
 if(S.bang||S.boom)return "<b>Bang.</b> With the red lead in A the meter was a piece of wire from L1 to L2. An enormous current flowed, until the fuse in the meter blew.";
 if(red==="a")return S.blown?"The fuse in the meter is blown. From A to COM nothing gets through any more, so it would show 0 A even in a circuit that runs.":`${d==="a"?"":"LEAD: the red lead is in the wrong jack for this setting. A good meter chirps now. "}Look at the window: from A to COM there is only a thick bar and a fuse.`;
 if(d==="off")return "Off. The display is dark.";if(d==="a")return "The dial says amps, but the red lead is in the volts jack. No current goes through the meter that way.";
 if(live)return d==="v"?"241.3 V from leg to leg.":d==="dc"?"0.0 V, although 240 V are there. V⎓ is for DC, like the 9 V of a battery. The line is AC, so the dial has to be on V~.":`LIVE: ${d==="o"?"ohms are":"µF is"} only for parts without power. The meter sends its own small current through them.`;
 if(o==="fuse")return d==="o"?"0.1 Ω: the strip inside is whole. A blown fuse reads OL, no way through.":d==="c"?"That's not a capacitor. A fuse gets checked in ohms.":"0.0 V. A fuse on the bench has no voltage. Check it in ohms.";
 return d==="c"?"44.7 µF. The label says 45 µF, so it's good.":d==="o"?"OL. The meter charges it for a moment, then nothing flows any more. That tells you little. Use µF.":"0.0 V: it is discharged. That is the first thing to check on a capacitor. Now µF."};
const meter=WL.scene({t:"The meter itself",label:"A multimeter, a disconnect that is switched on, a fuse and a capacitor",
 body:`<p>The <b>dial</b> chooses what you measure. The <b>jacks</b> choose the way through the meter. Black always stays in <b>COM</b>. The window in this meter shows what is behind the jacks:</p><ul><li><b>From VΩ to COM</b> it has millions of ohms. Almost no current flows, so you can lay it across 240 V.</li><li><b>From A to COM</b> there is a thick bar and a fuse. All of the current is meant to go through here, so this jack goes <i>into</i> a circuit, never across one.</li></ul>`,
 mathT:"How big is the bang?",math:`<p>I = V ÷ R, where I is the current in amps, V the voltage in volts and R the resistance in ohms.</p><p>Red in VΩ: 240 V ÷ 5,000,000 Ω = 0.00005 A. Nothing notices that.</p><p>Red in A: the way through the meter has about 0.01 Ω. 240 V ÷ 0.01 Ω would be 24,000 A. The wires of the house hold it down to much less, but it's still thousands of amps until a fuse or a breaker opens.</p>`,
 S:()=>({dial:"dc",red:"v",obj:"disc",blown:false,bang:0,boom:false}),box:w=>(w?LAY.w:LAY.p).box,note:tellM,
 draw(S,W,wide){const L=wide?LAY.w:LAY.p,[n,u]=show(S),[mx,my,ms]=L.mm,at=k=>[mx+WL.MM.jack[k]*ms,my+WL.MM.plug*ms],t=L.to[S.obj],hot=(k,b,h)=>WL.hot("o:"+k,OBJ[k],b,h);
  let g=hot("disc",art("disc",...L.disc,{on:true}),[L.disc[0]-6,L.disc[1]-4,100*L.disc[2]+16,132*L.disc[2]])+hot("fuse",cart(...L.fuse),[L.fuse[0]-10,L.fuse[1]-12,120*L.fuse[2]+20,56*L.fuse[2]])+hot("cap",art("cap1",...L.cap,{uf:45,k:1}),[L.cap[0]-6,L.cap[1]-6,80*L.cap[2]+12,112*L.cap[2]]);
  g+=WL.mm(mx,my,ms,{dial:S.dial,n,u,tag:({v:"AC",dc:"DC",a:"AC"})[S.dial]||"",warn:S.red==="a"&&!["a","off"].includes(S.dial)?"LEAD":n==="----"?"LIVE":"",red:S.red,blown:S.blown,hot:true});
  const ld=(c,q,j)=>WL.lead({c,to:[q[0],q[1]],ang:q[2],from:at(j),fx:L.cx-at(j)[0],pull:[L.cy-at(j)[1],60],s:wide?1.05:.92});
  g+=ld("bk",t[0],"com")+ld("rd",t[1],S.red);if(S.bang>0)g+=WL.bang(t[1][0],t[1][1]);return g},
 tap(p,S,W,u){const [k,v]=p.split(":");S.boom=false;if(k==="d")S.dial=v;else if(k==="o")S.obj=v;else if(k==="j")S.red=v;
  /* a press on the knob turns it to the mark next to the finger, or one further without a finger */
  else if(k==="dial"){const D=WL.MM.dial,L=WL.wide()?LAY.w:LAY.p,i=D.findIndex(q=>q[0]===S.dial);if(!u)S.dial=D[(i+1)%D.length][0];else{const a=Math.atan2(u.x-L.mm[0]-WL.MM.c[0]*L.mm[2],-(u.y-L.mm[1]-WL.MM.c[1]*L.mm[2]))*180/Math.PI;S.dial=D.reduce((x,q)=>Math.abs(q[1]-a)<Math.abs(x[1]-a)?q:x)[0]}}
  if(S.red==="a"&&S.obj==="disc"&&!S.blown){S.blown=S.boom=true;S.bang=1.1}},
 frame(S,W,dt){if(S.bang>0){S.bang-=dt;if(S.bang<=0){S.bang=0;W.draw()}}},
 btns:W=>W.S.blown?[["new","Put a new fuse in the meter"]]:[],press(k,W){W.set({blown:false,boom:false,red:"v"})},
 todo:[["The display says 0.0 V, but this disconnect is switched on. Turn the dial until you see its voltage.",W=>W.S.obj==="disc"&&W.S.dial==="v"&&W.S.red==="v",["tap:d:v"]],
  ["Put the leads on the fuse and read its <b>ohms</b>.",W=>W.S.obj==="fuse"&&W.S.dial==="o"&&W.S.red==="v",["tap:o:fuse","tap:d:o"]],
  ["Put the leads on the capacitor and read its <b>µF</b>.",W=>W.S.obj==="cap"&&W.S.dial==="c"&&W.S.red==="v",["tap:o:cap","tap:d:c"]],
  ["Now make the mistake that destroys meters. Move the red lead into the <b>A</b> jack.",W=>W.S.red==="a",["tap:j:a"]],
  ["Forget about it, and go back to the disconnect.",W=>W.S.blown,["tap:o:disc"]]],
 end:"This time a fuse was all it took. Put in the same type again, never another one and never a piece of wire: without the right fuse the meter can burst in your hand. And after every amps reading, the red lead goes straight back into VΩ."});
/* ---------- a house and its way in: where which measurement category counts ---------- */
/* one drawing, 452 x 322. The places: n name, c category, b the middle of the badge, h what to press, m where a meter stands, t what its leads touch, w why */
const CATP={
 pole:{n:"The pole and the wires to the house",c:4,b:[27,186],h:[2,24,56,274],m:[52,214],t:[42,116],w:"Outside, between the pole and the building."},
 em:{n:"The electric meter",c:4,b:[120,221],h:[98,118,46,78],m:[56,226],t:[112,198],w:"Between the pole and the main breaker no breaker can cut off a fault."},
 pan:{n:"The breaker panel",c:3,b:[177,200],h:[154,114,46,78],m:[154,214],t:[172,184],w:"The panel, and what is wired straight to it."},
 ah:{n:"The air handler",c:3,b:[224,134],h:[204,146,44,144],m:[162,206],t:[213,262],w:"Fixed equipment on its own circuit from the panel."},
 out:{n:"The condensing unit and its disconnect",c:3,b:[404,206],h:[340,176,108,126],m:[317,218],t:[350,200],w:"Fixed equipment on its own circuit from the panel. That it stands outdoors changes nothing."},
 rec:{n:"A lamp on a receptacle",c:2,b:[292,186],h:[252,196,66,94],m:[252,146],t:[262,244],w:"A plug-in load at the end of a long branch circuit."}};
const ROM={2:"II",3:"III",4:"IV"},VMAX={2:"4,000 V",3:"6,000 V",4:"8,000 V"};
const houseArt=(S)=>{const w=WL.word;
 let g=`<path d="M0 300H452V318Q226 326 0 318Z" fill="url(#wsGras)"/><path d="M0 300H452" stroke="#4b6438" stroke-width="1"/>`;
 /* the pole with its transformer */
 g+=`<ellipse cx="26" cy="301" rx="18" ry="4" fill="url(#rAO)"/><path d="M20 34L19 300H33L32 34Z" fill="url(#wsWood)"/><path d="M2 48L50 44V50L2 54Z" fill="#7a5732" stroke="#3a2812" stroke-width=".7"/>${[6,46].map(x=>`<rect x="${x-2.4}" y="${x<20?39:35}" width="4.8" height="9" rx="1.6" fill="#8d5a36"/>`).join("")}<path d="M0 34Q4 36 6 39M46 35Q60 26 72 10" fill="none" stroke="#23282b" stroke-width="1.4"/><path d="M46 38Q44 58 40 66" fill="none" stroke="#23282b" stroke-width="1.4"/>${rCylV(42,72,112,13,"galv",{ry:4})}<rect x="38" y="62" width="5" height="9" rx="1.6" fill="#8d5a36"/><rect x="33" y="86" width="18" height="11" rx="1.4" fill="#f2ede0"/>${w(42,95,"kVA",{z:8,c:"#23282b"})}`;
 /* roof, walls, and the front cut away */
 g+=`<path d="M76 94L102 36H332L356 94Z" fill="url(#wsRoof)" stroke="#23272b" stroke-width="1"/>${[48,60,72,84].map((y,i)=>`<path d="M${97-i*5.4} ${y}H${337+i*5}" stroke="#23272b" stroke-opacity=".55" stroke-width=".9"/>`).join("")}<path d="M102 36H332" stroke="#a4a9b0" stroke-width="2"/><path d="M76 94H356V101H76Z" fill="#f4f1e8" stroke="#8b8574" stroke-width=".8"/>
 <path d="M338 101L352 98V297L338 300Z" fill="#a9a08a"/><rect x="92" y="101" width="246" height="199" fill="url(#wsSide)" stroke="#8b8574" stroke-width=".8"/>${Array.from({length:19},(_,i)=>`<path d="M92 ${111+i*10}H338" stroke="#a79f8a" stroke-width=".8"/>`).join("")}
 <path d="M150 108H320V294H150Z" fill="url(#wsRoom)"/><path d="M150 108H320V119Q306 114 292 119T264 119T236 119T208 119T180 119T150 119Z" fill="#f0b9c4"/><path d="M150 119H320" stroke="#c9c0ac" stroke-width="2.4"/><rect x="150" y="288" width="170" height="6" fill="#a27a4c"/><rect x="246" y="119" width="5" height="170" fill="#d9d0bc" stroke="#a79f8a" stroke-width=".7"/>
 ${["M182 122V115H223V121","M178 122V112.5H262V238","M174 122V110H337"].map(d=>`<path d="${d}" fill="none" stroke="#8b8574" stroke-width="3.2" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fffdf4" stroke-width="2" stroke-linejoin="round"/>`).join("")}
 <path d="M150 108H320V294H150Z" fill="none" stroke="#fff" stroke-width="4"/><path d="M147.6 105.6H322.4V296.4H147.6Z" fill="none" stroke="#6f6853" stroke-width="1"/>`;
 /* the drop from the pole hangs in front of the roof */
 return g+`<path d="M50 78Q92 84 130 50" fill="none" stroke="#dfe4e7" stroke-width="1.6"/><path d="M52 82Q94 89 131 54M52 84Q92 86 131 52" fill="none" stroke="#14181a" stroke-width="1.8"/>`};
/* the places themselves, each one a part to press */
const placeArt={
 pole:()=>"",
 em:()=>`<path d="M116 46Q116 36 124 36T131 46V52" fill="none" stroke="#4b5150" stroke-width="7"/><path d="M116 46Q116 36 124 36T131 46V52" fill="none" stroke="#b3bab8" stroke-width="4.6"/><rect x="117" y="46" width="7" height="90" fill="url(#r_galvV)" stroke="#4b5150" stroke-width=".6"/><rect x="115" y="96" width="11" height="4" rx="1" fill="#7f8785"/>${rBox(103,134,34,54,6,"galv",{r:2})}<circle cx="120" cy="155" r="14.5" fill="#cfd6d9" stroke="#4b5150" stroke-width="1.2"/><circle cx="120" cy="155" r="12" fill="#f6f7f4"/><rect x="111" y="147" width="18" height="7" rx="1" fill="#1b211c"/>${WL.word(120,164.5,"kWh",{z:7,c:"#23282b"})}<circle cx="120" cy="155" r="14.5" fill="url(#rGlass)"/><rect x="117" y="188" width="7" height="14" fill="url(#r_galvV)"/><path d="M121 200V206H164V190" fill="none" stroke="#8d9694" stroke-width="4.4" stroke-linejoin="round" stroke-dasharray="26 0"/>`,
 pan:()=>`${rBox(158,122,36,64,5,"cab",{r:2})}<rect x="163" y="128" width="26" height="52" rx="1.4" fill="#2b3034"/>${[0,1,2,3,4,5].map(i=>`<rect x="166" y="${132+i*7.6}" width="9" height="5.4" rx="1" fill="#12161a" stroke="#6d767c" stroke-width=".5"/><rect x="177" y="${132+i*7.6}" width="9" height="5.4" rx="1" fill="#12161a" stroke="#6d767c" stroke-width=".5"/><rect x="172" y="${133.2+i*7.6}" width="2.4" height="3" fill="#e8ecee"/><rect x="177.8" y="${133.2+i*7.6}" width="2.4" height="3" fill="#e8ecee"/>`).join("")}`,
 ah:()=>`${rCylV(223,119,152,8,"galv",{top:false})}${rBox(207,152,32,136,6,"cab",{r:2})}<rect x="211" y="160" width="24" height="42" rx="1.4" fill="none" stroke="#6d767c" stroke-width=".8"/><rect x="211" y="208" width="24" height="70" rx="1.4" fill="none" stroke="#6d767c" stroke-width=".8"/><circle cx="223" cy="243" r="9" fill="#2b3034"/>${[0,60,120,180,240,300].map(a=>`<path d="M223 243l2 -8l3 2z" fill="#9aa2a7" transform="rotate(${a} 223 243)"/>`).join("")}<path d="M214 168h18M214 173h18M214 178h18M214 183h18" stroke="#8d9a63" stroke-width="1.4"/>`,
 rec:()=>`<circle cx="294" cy="212" r="26" fill="url(#wsLamp)"/><rect x="256" y="238" width="11" height="17" rx="2" fill="#fdfdfa" stroke="#8b8574" stroke-width=".8"/>${[242,249].map(y=>`<path d="M259.6 ${y}v3.4M263.4 ${y}v3.4" stroke="#33393d" stroke-width="1"/>`).join("")}<rect x="258" y="247" width="7" height="6" rx="1.4" fill="#23282b"/><path d="M262 253Q264 280 276 279T292 262V252" fill="none" stroke="#23282b" stroke-width="1.8"/><rect x="274" y="250" width="40" height="4" rx="1" fill="#8a6438" stroke="#4a3218" stroke-width=".6"/><path d="M278 254V288M310 254V288" stroke="#6b4c2a" stroke-width="3"/><path d="M290 250Q288 240 292 236V226H296V236Q300 240 298 250Z" fill="url(#r_blueV)"/><path d="M280 226L286 202H302L308 226Z" fill="#ffe9ab" stroke="#b98f3a" stroke-width=".9"/>`,
 out:()=>`<path d="M345 176V158Q345 152 339 152H338" fill="none" stroke="#8d9694" stroke-width="3.6"/>${rBox(342,178,18,30,5,"cab",{r:1.6})}<rect x="346" y="184" width="10" height="14" rx="1.4" fill="#23282b"/><rect x="348" y="188" width="6" height="3" rx="1.4" fill="#c0281c"/><path d="M351 208Q351 262 366 262" fill="none" stroke="#5b6468" stroke-width="5"/><path d="M351 208Q351 262 366 262" fill="none" stroke="#a9b1b5" stroke-width="2.6"/><path d="M358 292H440L447 297L444 303H354Z" fill="#c9c5ba" stroke="#8b8574" stroke-width=".7"/>${rBox(366,224,66,70,12,"cab",{r:2})}${Array.from({length:12},(_,i)=>`<path d="M370 ${231+i*5}H428" stroke="#5f676d" stroke-width="2"/>`).join("")}<path d="M373.5 223.6L379 219.6H440L434 223.6Z" fill="#23282b"/><ellipse cx="406" cy="221.4" rx="24" ry="3.4" fill="#0f1214"/>`};
/* the way of a surge: from the line to the panel, and from there into the branches */
const WAY={main:"M4 34L30 40L42 62V84Q92 87 131 52L120 46V206H166L176 186V150",ah:"M176 150V115H223V170",rec:"M176 150V112H262V246",out:"M176 150V110H336L339 152L351 178V214L372 262"};
/* how far along the first part it passes a place there */
const PASS={pole:.2,em:.68,pan:1};
const badge=(k,S)=>{const {c,b:[x,y]}=CATP[k],on=S.seen.includes(k),w=on?c===3?50:46:26;return `<g pointer-events="none"><rect x="${x-w/2}" y="${y-11}" width="${w}" height="21" rx="10.5" fill="${on?["","","#2f7d46","#a86200","#b3261b"][c]:"#23282b"}" stroke="#fff" stroke-width="1.8"/>${WL.word(x,y+5,on?"CAT "+ROM[c]:"?",{z:14,w:700,c:"#fff"})}</g>`};
/* a pair of leads, rolled up, 200 x 396 like the meter */
const coil=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="100" cy="390" rx="92" ry="13" fill="url(#rAO)"/>${[["#23282b",0],["#c0281c",1],["#23282b",2],["#c0281c",3]].map(([c,i])=>rHose(`M${66-i*3} 158C${10+i*9} 190 ${2+i*10} ${382-i*13} 100 ${382-i*13}S${190-i*9} 190 ${134+i*3} 158`,c,12)).join("")}<rect x="66" y="176" width="68" height="17" rx="8" fill="#5c666d" stroke="#14181a" stroke-width="3"/>${[[68,-9,"black"],[132,9,"red"]].map(([X,a,c])=>`<g transform="translate(${X} 6) rotate(${a}) scale(2)"><path d="M-1.9 14V3L0 -1L1.9 3V14Z" fill="url(#r_chromeV)" stroke="#23282b" stroke-width=".5"/><rect x="-3.4" y="11" width="6.8" height="12" rx="1.6" fill="url(#r_${c}V)"/><path d="M-7 24L-6 74Q-6 79 0 79T6 74L7 24Z" fill="url(#r_${c}V)" stroke="#000" stroke-opacity=".45" stroke-width=".8"/><rect x="-10.5" y="21" width="21" height="6" rx="3" fill="url(#r_${c}V)"/></g>`).join("")}</g>`;
const SETV={m:{2:"1000 V",3:"600 V",4:"600 V"},l:{2:"1000 V",3:"1000 V",4:"600 V"}},setCat=S=>Math.min(S.m,S.l);
/* what is said about the place where the meter is, with the set in hand */
const tellC=S=>{if(S.t>=0)return "A spike comes in from the pole. Every stretch of wire takes something off it, so it gets smaller and smaller.";
 const c=setCat(S),weak=S.m<S.l?"The meter is":S.l<S.m?"The leads are":"This set is";
 if(S.hurt)return `<b>The spike jumps across inside the meter.</b> That starts an arc, and the current of the line feeds it. ${weak} only made for CAT ${ROM[c]}, and here it takes CAT ${ROM[CATP[S.at].c]}.`;
 if(S.ok)return `<b>It holds.</b> Here it takes CAT ${ROM[CATP[S.at].c]}, and your set is good for CAT ${ROM[c]}.`;
 if(S.at){const P=CATP[S.at];return `<b>${P.n}: CAT ${ROM[P.c]}.</b> ${P.w} A 600 V meter for CAT ${ROM[P.c]} is tested with spikes of ${VMAX[P.c]}. ${c>=P.c?"Your set is good enough here.":`${weak} not good enough here.`}`}
 return S.n?"The spike was biggest at the pole and smallest at the lamp. Press a place to measure there.":""};
const cat=WL.scene({t:"Which meter for which place?",label:"A house, its way in from the pole, and three meters and three sets of leads to choose from",
 body:`<p>Lightning, a big motor that switches off, a drive: they all send short spikes down the line, up to many thousands of volts. The wires take something off them on the way in. So the closer you work to the pole, the harder a spike hits your meter.</p><p>The <b>CAT</b> number (measurement category) on a meter and on its leads tells you for which place they were built and tested. The volts behind it tell you how high the voltage there may be all the time.</p>`,
 mathT:"Why 1000 V can be worse than 600 V",math:`<p>I = V ÷ R, with I in amps, V in volts and R in ohms.</p><p>A CAT II 1000 V meter is tested with a spike of 6,000 V that comes through 12 Ω: up to 6,000 ÷ 12 = 500 A stand behind it.</p><p>A CAT III 600 V meter is tested with 6,000 V too, but through 2 Ω: 6,000 ÷ 2 = 3,000 A. It has to hold back six times the current. So look at the category first, then at the volts.</p>`,
 S:()=>({m:2,l:2,at:null,seen:[],t:-1,n:0,hurt:null,ok:false,log:[]}),box:w=>w?[760,452]:[452,466],note:tellC,
 draw(S,W,wide){const s=wide?1.29:1,T=[2,3,4],
   tool=(k,c,x,y,q)=>WL.hot(k+":"+c,(k==="m"?"Meter":"Leads")+" CAT "+ROM[c]+", "+SETV[k][c],`${S[k]===c?`<rect x="${x}" y="${y-5}" width="${q*272}" height="${q*404+(wide?46:39)}" rx="8" fill="#f2b632" fill-opacity=".2" stroke="#c98708" stroke-width="2.4"/>`:""}${k==="m"?WL.mm(x+q*36,y+3,q,{dial:"v",n:"",u:"V"}):coil(x+q*36,y+3,q)}${WL.word(x+q*136,y+q*404+(wide?18:16),"CAT "+ROM[c],{z:wide?16:14,w:700})}${WL.word(x+q*136,y+q*404+(wide?35:30),SETV[k][c],{z:wide?14:13,c:"var(--muted)"})}`,[x,y-5,q*272,q*404+(wide?46:39)]);
  let g=`<g transform="translate(${wide?4:0} ${wide?36:28}) scale(${s})">${houseArt()}`;
  g+=Object.keys(CATP).map(k=>WL.hot("p:"+k,CATP[k].n,placeArt[k](),CATP[k].h)).join("")+Object.keys(CATP).map(k=>badge(k,S)).join("");
  if(S.at){const {m:[mx,my],t:[tx,ty]}=CATP[S.at];g+=`<g pointer-events="none">${[["#23282b",18,-3,80],["#c0281c",28,4,87]].map(([c,o,d,q])=>rHose(`M${mx+o} ${my+68}C${mx+o} ${my+q} ${tx+d} ${my+q-6} ${tx+d} ${ty}`,c,2)).join("")}${WL.mm(mx,my,.18,{dial:"v",n:S.hurt?"":"",u:"V"})}</g>`}
  if(S.hurt)g+=WL.bang(CATP[S.hurt].m[0]+18,CATP[S.hurt].m[1]+32,32);
  g+=`<g class="sg" pointer-events="none" opacity="0">${Object.keys(WAY).map(k=>`<path data-way="${k}" d="${WAY[k]}" fill="none"/>`).join("")}${[0,1,2].map(i=>`<g data-sp="${i}" opacity="0"><circle r="24" fill="url(#wsBang)"/><path d="M-4 -14L6 -4L0 -1L8 14L-6 2L0 0Z" fill="#fff" stroke="#ff9d1f" stroke-width="1.2"/></g>`).join("")}</g></g>`;
  g+=WL.hot("surge","Send a surge",`<g transform="translate(${wide?6:3} ${wide?5:3}) scale(${wide?1.25:1.05})"><path d="M12 30Q0 29 2 19T17 12Q22 0 37 4Q49 -3 60 6Q76 3 78 15Q88 20 82 28Q79 31 72 31Z" fill="url(#wsCloud)" stroke="#343d45" stroke-width="1"/><path d="M20 13Q26 4 38 8" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/><path d="M14 11L6 24H12L8 35L20 20H14L18 11Z" fill="#ffd257" stroke="#7a5208" stroke-width=".8"/>${WL.word(50,24,"SURGE",{z:14,w:700,c:"#fff"})}</g>`,wide?[0,0,118,50]:[0,0,96,42]);
  if(wide){g+=WL.word(645,20,"METER",{z:14,w:700,c:"var(--brass)"})+WL.word(720,20,"LEADS",{z:14,w:700,c:"var(--brass)"});T.forEach((c,i)=>{g+=tool("m",c,611,34+i*142,.235)+tool("l",c,687,34+i*142,.235)})}
  else T.forEach((c,i)=>{g+=tool("m",c,8+i*70,350,.19)+tool("l",c,239+i*70,350,.19)});
  return g},
 tap(p,S){const [k,v]=p.split(":");if(p==="surge"){S.t=0;S.hurt=null;S.ok=false;return}S.t=-1;S.hurt=null;S.ok=false;if(k==="p"){S.at=v;if(!S.seen.includes(v))S.seen.push(v)}else S[k]=+v},
 frame(S,W,dt,svg){if(S.t<0)return;const a=S.t,t=S.t+=dt/1.8,sp=(i,k,f,z)=>{const e=svg.querySelector(`[data-sp="${i}"]`),w=svg.querySelector(`[data-way="${k}"]`);if(f<0||f>1)return e.setAttribute("opacity",0);const q=w.getPointAtLength(w.getTotalLength()*f);e.setAttribute("opacity",1);e.setAttribute("transform",`translate(${q.x} ${q.y}) scale(${z})`)};
  svg.querySelector(".sg").setAttribute("opacity",1);const b=t>1?(t-1)/.7:-1;sp(0,"main",t<=1?t:-1,1.25-.5*t);sp(1,"ah",b,.62);sp(2,"rec",b,.36);if(b>0&&b<=1&&S.at==="out")sp(1,"out",b,.62);
  /* the moment it reaches the meter */
  const at=S.at?PASS[S.at]||1.68:9;if(a<at&&t>=at&&setCat(S)<CATP[S.at].c){S.hurt=S.at;W.draw()}
  if(t>1.72){S.t=-1;S.n++;if(S.at){S.ok=!S.hurt;S.log.push([S.at,S.m,S.l,S.ok])}W.draw();W.hear("surge")}},
 todo:[["Press the <b>cloud</b>. It sends a surge down the line: follow it into the house.",W=>W.S.n>0,["tap:surge","wait 4"]],
  ["Now measure at all six places. What category is each of them?",W=>W.S.seen.length===6,Object.keys(CATP).map(k=>"tap:p:"+k)],
  ["You hold a CAT II meter with CAT II leads. Stand at the condensing unit with them and send a surge.",W=>W.S.log.some(q=>q[0]==="out"&&!q[3]),["tap:p:out","tap:surge","wait 4"]],
  ["Choose a meter and leads that are good enough there, and send it again.",W=>W.S.log.some(q=>q[0]==="out"&&q[3]),["tap:m:3","tap:l:3","tap:p:out","tap:surge","wait 4"]],
  ["Keep that meter, but take the CAT II leads. Send it once more.",W=>W.S.log.some(q=>q[0]==="out"&&!q[3]&&q[1]>2&&q[2]===2),["tap:l:2","tap:p:out","tap:surge","wait 4"]]],
 end:"The lowest number in your hand counts: meter, leads, clips. For our work that means CAT III or CAT IV on all of them, and more volts than the highest you will meet. For a 480 V panel that's at least CAT III 600 V."});
/* ---------- the clamp: what a wire has to look like for it ---------- */
/* the condensing unit of the Wiring Board while it runs, for the currents. This meter reads a tenth of an amp too little, as a real one may */
const RUN=(()=>{let r=null;return ()=>{if(!r){const B=WL.ready("cond");B.tick(.05);r={line:B.amps(WX.mWire(B,"di.T1","cc.L1")),coil:B.amps(WX.mWire(B,"hp.1","cc.A1"))}}return r}})();
/* the places for the clamp: where the middle of the jaws goes, the piece of wire that lies over the one jaw, what is in the jaws, what it reads */
const SPOT={
 bk:{x:238,y:118,n:"Around the black wire",a:()=>RUN().line},rd:{x:238,y:58,n:"Around the red wire",a:()=>RUN().line},both:{x:136,y:88,n:"Around the whole cable",a:()=>0},
 ye:{x:70,y:266,n:"Around the yellow wire",a:()=>RUN().coil},ten:{x:186,y:266,n:"Around the ten turns of the yellow wire",a:()=>10*RUN().coil}};
const ampTxt=k=>k?Math.max(0,SPOT[k].a()-.1).toFixed(1):"---";
/* a stretch of wire: dark edge, color, light on top, and dashes that show which way the current goes at this moment */
const cond=(d,c,w,dir)=>`<path d="${d}" fill="none" stroke="${WX.WCOL[c][2]}" stroke-width="${w+1.8}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${WX.WCOL[c][1]}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="${w*.26}" stroke-linejoin="round" transform="translate(-.8 -.8)"/>${dir?`<path class="lsFlow${dir<0?" lsRev":""}" d="${d}" fill="none" stroke="#ffe08a" stroke-width="${Math.max(1.6,w*.34)}" stroke-dasharray="7 13" stroke-linecap="round"/>`:""}`;
const RED="M176 88Q188 88 192 74T212 58H376Q393 58 393 78V176",BLK="M176 88Q188 88 192 102T212 118H322Q337 118 337 134V176";
const loops=()=>Array.from({length:10},(_,i)=>{const o=(i-4.5)*1.35;return `<ellipse cx="${186+o}" cy="${232+o*.7}" rx="33" ry="${33-Math.abs(o)*.2}" fill="none" stroke="${WX.WCOL.ye[2]}" stroke-width="2.7"/><ellipse cx="${186+o}" cy="${232+o*.7}" rx="33" ry="${33-Math.abs(o)*.2}" fill="none" stroke="${WX.WCOL.ye[1]}" stroke-width="1.7"/>`}).join("");
const whip=(x1,x2)=>`<rect x="${x1}" y="76" width="${x2-x1}" height="24" rx="3" fill="url(#r_galvH)" stroke="#4b5150" stroke-width=".9"/>${Array.from({length:Math.floor((x2-x1)/4.4)},(_,i)=>`<path d="M${x1+3+i*4.4} 76.6V99.4" stroke="#4b5150" stroke-opacity=".5" stroke-width="1.3"/>`).join("")}`;
/* the field around a single wire: a ring with an arrow, its back half behind the wire. None around the cable, where the two cancel */
const ring=(x,y,h,dir,front)=>front?`<path d="M${x} ${y-h}A8 ${h} 0 0 0 ${x} ${y+h}" fill="none" stroke="#2f6fd6" stroke-width="2.6"/><path d="M${x-8} ${y-7*dir}l-6 ${10*dir}h12Z" fill="#2f6fd6"/>`:`<path d="M${x} ${y-h}A8 ${h} 0 0 1 ${x} ${y+h}" fill="none" stroke="#2f6fd6" stroke-width="2.2" opacity=".55"/>`;
const rings=(l,y,dir,body)=>l.map(x=>ring(x,y,18,dir,false)).join("")+body+l.map(x=>ring(x,y,18,dir,true)).join("");
const inJaws=k=>({bk:[[0,0,.2,"#23282b",1]],rd:[[0,0,.2,"#cf3526",-1]],both:[[0,0,.42,"#a2a9a7",0],[-.18,-.05,.17,"#23282b",1],[.18,-.05,.17,"#cf3526",-1],[0,.24,.1,"#2c9147",0]],ye:[[0,0,.09,"#ecc531",1]],ten:Array.from({length:10},(_,i)=>[[-.2,-.2],[0,-.2],[.2,-.2],[-.3,0],[-.1,0],[.1,0],[.3,0],[-.2,.2],[0,.2],[.2,.2]][i].concat([.09,"#ecc531",1]))})[k]||[];
const clamp=WL.scene({t:"Amps: around one wire",label:"A clamp meter and the wires between a disconnect and a contactor",
 body:`<p>Around every wire that carries current there is a magnetic field. The iron ring in the jaws catches it, so nothing has to be taken apart.</p><ul><li>Around <b>one</b> wire you read its amps.</li><li>Around <b>both</b> wires of a load you read nothing: their currents go opposite ways, and the two fields cancel each other out.</li><li>The wire sits in the middle, the jaws are fully closed, and your fingers stay below the barrier.</li></ul>`,
 mathT:"What the 24 V side takes",math:`<p>VA = V × A, where VA is the load on the transformer, V its voltage and A the current.</p><p>26 V × 0.2 A is about 5 VA. This transformer is made for 40 VA, so there is plenty left. A short in the thermostat cable, or a coil that sticks, shows up here long before the transformer burns out.</p>`,
 S:()=>({at:null,seen:[]}),box:w=>w?[760,456]:[452,456],
 note:S=>({bk:`${ampTxt("bk")} A. That's the compressor and the condenser fan together.`,rd:`${ampTxt("rd")} A again. What goes out on the black wire comes back on the red one at the same moment.`,both:"0.0 A, although the unit runs. The two currents go opposite ways, and their fields cancel. It's the same around a whole power cord.",ye:`${ampTxt("ye")} A? Down here the last digit isn't worth much. A clamp for 400 A may be off by half an amp.`,ten:`${ampTxt("ten")} A. The same current goes through the jaws ten times. Divide by ten: ${(ampTxt("ten")/10).toFixed(2)} A. Whatever the meter is off gets divided too.`})[S.at]||"The unit runs. Press a wire to put the clamp around it.",
 draw(S,W,wide){const k=S.at,P=k&&SPOT[k],n=ampTxt(k),net=k?Math.min(1,SPOT[k].a()/16):0;
  let g=art("disc",4,28,.92,{on:true})+`<path d="M92 88H104" stroke="#5c646a" stroke-width="30"/><rect x="92" y="72" width="13" height="32" rx="2" fill="url(#r_galvH)" stroke="#4b5150" stroke-width=".8"/>`;
  g+=art("cont",300,170,1.04,{in:true,v:24});
  /* 24 V: from the thermostat to the coil, wound ten times on the way */
  const Y1="M4 266H186",Y2="M186 266H262Q284 266 290 274L300 274";
  const wr=cond(RED,"rd",7,-1),wb=cond(BLK,"bk",7,1);
  g+=WL.hot("rd",SPOT.rd.n,rings([300,350],58,-1,wr),[196,38,186,40])+WL.hot("bk",SPOT.bk.n,rings([300],118,1,wb),[196,98,134,40]);
  g+=WL.hot("both",SPOT.both.n,whip(105,172)+`<rect x="168" y="73" width="10" height="30" rx="2" fill="#2f7d46" stroke="#14502a" stroke-width=".8"/>`,[103,66,78,44]);
  g+=WL.hot("ye",SPOT.ye.n,cond(Y1,"ye",3.4,1),[8,242,126,48])+WL.hot("ten",SPOT.ten.n,loops()+cond(Y2,"ye",3.4,1),[142,190,92,92]);
  if(P){const s=.62,fr={rd:RED,bk:BLK,ye:Y1}[k],id="cl"+k;g+=WL.cm(P.x,P.y,s,"back");
   g+=`<clipPath id="${id}"><rect x="${P.x-60}" y="${P.y-24}" width="62" height="48"/></clipPath><g clip-path="url(#${id})" pointer-events="none">${k==="both"?whip(105,172):k==="ten"?loops():cond(fr,{rd:"rd",bk:"bk",ye:"ye"}[k],k==="ye"?3.4:7,0)}</g>`;
   g+=WL.cm(P.x,P.y,s,"front",{n,u:"A"})}
  g+=WL.word(50,166,"Disconnect",{z:14})+WL.word(424,160,"Contactor",{z:14})+(wide?WL.word(606,16,"What the jaws catch",{z:15})+WL.word(606,382,"On the display",{z:15}):WL.word(290,341,"In the jaws",{z:14}));
  const [jx,jy,jr,lx,ly,lw]=wide?[606,136,104,520,270,172]:[290,399,50,352,362,94];
  g+=WL.jaws(jx,jy,jr,inJaws(k),net)+`<rect x="${lx}" y="${ly}" width="${lw}" height="${lw*.52}" rx="8" fill="#0b0d0f"/><rect x="${lx+5}" y="${ly+5}" width="${lw-10}" height="${lw*.52-10}" rx="4" fill="url(#wsLcd)"/>${WX.lcdDigits(n).replace("<svg ",`<svg x="${lx+8}" y="${ly+lw*.12}" width="${lw*.66}" height="${lw*.3}" preserveAspectRatio="xMaxYMid meet" style="fill:#1b211c" `)}${WL.word(lx+lw*.87,ly+lw*.4,"A",{z:lw*.17,w:700,c:"#1b211c"})}`;
  return g},
 tap(p,S){S.at=p},
 todo:[["Put the clamp around the <b>black</b> wire.",W=>W.S.at==="bk",["tap:bk"]],["Now around the <b>red</b> one.",W=>W.S.at==="rd",["tap:rd"]],["And around the gray conduit, with both wires in it.",W=>W.S.at==="both",["tap:both"]],
  ["The yellow wire feeds the 24 V coil. How much does it carry?",W=>W.S.at==="ye",["tap:ye"]],["Here someone has wound it up ten times. Put the clamp there.",W=>W.S.at==="ten",["tap:ten"]]],
 end:"One wire at a time. And for a small current ten turns, then divide by ten."});
/* ---------- the steps on the bench ---------- */
/* newest reading between two points that came after the mark W.n0 */
const since=(W,fn,P,Q,f)=>{const n=W.n0||0;return W.M.reads.slice(n).length?WX.mFind(W.M.B,W.M.reads.slice(n),fn,P,Q,f)[0]:null};
const heat=()=>{const B=WX.mk(WX.mkBoard(),`pa panel 10 30 Panel
di disc 250 50 Disconnect
he dheat 450 80 Heater`,`pa.L1 di.L1 bk
pa.L2 di.L2 rd
di.T1 he.1 bk
di.T2 he.2 rd`,{pa:{amps:30}});WL.place(B,"pa 10 30,di 200 40,he 290 230");B.env=WX.newEnv({});B.world=WX.machine;B.run(1);B.simT=0;B.msgs=[];return B};
const diff=WL.step({t:"Two leads, one difference",make:heat,h:270,under:WL.levels,
 body:`<p>A voltmeter can't tell you that a wire is live. All it shows is <b>how far apart two points are</b>, like a tape measure between two shelves. Under the meter you see the shelves of a house:</p><ul><li>the two legs, <b>L1</b> and <b>L2</b>: each one 120 V away from ground, and 240 V away from the other</li><li><b>N</b> and <b>G</b>, both at the level of the earth</li></ul>`,
 todo:[["Put one lead on <b>L1</b> and the other one on <b>L2</b> of the panel.",WL.on("pa.L1","pa.L2"),["v pa.L1 pa.L2"]],
  ["Move the red lead to <b>N</b>.",WL.on("pa.L1","pa.N"),["v pa.L1 pa.N"]],
  ["Now both leads on the same leg: one on <b>L1</b> of the panel, one on <b>T1</b> of the disconnect.",WL.on("pa.L1","di.T1"),["v pa.L1 di.T1"]],
  ["0 V. So is it dead there?||Leave one lead where it is and put the other one on <b>G</b>.",W=>["pa.L1","di.T1"].some(k=>WL.on(k,"pa.G")(W)||WL.on(k,"pa.N")(W)),["v pa.G di.T1"]]],
 end:"120 V. Both leads were on a live wire, and the meter said 0 V, because they stood on the same shelf. So one reading of 0 V never proves that something is dead."});
/* a unit with a disconnect. st: w1, w2 a blade that doesn't open any more */
const UNITB=st=>{const B=WX.mk(WX.mkBoard(),`pa panel 10 40 Panel
di fdisc 230 30 Disconnect
cc cont 430 70 Contactor
co comp 640 60 Compressor`,`pa.L1 di.L1 bk
pa.L2 di.L2 rd
di.T1 cc.L1 bk
di.T2 cc.L2 rd
cc.T1 co.C bk
cc.T2 co.R rd`,{pa:{amps:30},di:{on:true,...st}});WL.place(B,"pa 10 30,di 220 20,cc 40 270,co 270 250");B.env=WX.newEnv({hold:77});B.world=WX.machine;B.run(1);B.simT=0;B.msgs=[];return B};
const dead=WL.step({t:"Live, dead, live",make:()=>UNITB({}),h:340,
 body:`<p>0 V can mean that the power is off. It can also mean a broken lead, an empty battery, or the dial in the wrong place. So prove the meter before and after:</p><ol><li><b>Live:</b> measure at a place that has to be live.</li><li><b>Dead:</b> switch off, then measure where you want to work: from leg to leg, and from <b>each leg to ground</b>.</li><li><b>Live:</b> go back to the live place once more. The meter may have died in between.</li></ol>`,
 btns:W=>[["a","This unit",!W.alt],["b","Another unit",!!W.alt]],press(k,W){W.alt=k==="b";W.set(UNITB(W.alt?{w2:true}:{}));W.n0=0},
 todo:[["First the meter: <b>L1</b> to <b>L2</b> at the top of the disconnect. That has to be live.",W=>!!since(W,"v","di.L1","di.L2",r=>r.x>200),["v di.L1 di.L2"]],
  ["Switch the disconnect off.",W=>{if(W.st("di").on)return false;W.n0=W.M.reads.length;return true},["knob:di"]],
  ["You want to work on the contactor. Measure there from <b>L1</b> to <b>L2</b>.",W=>!W.st("di").on&&!!since(W,"v","cc.L1","cc.L2"),["v cc.L1 cc.L2"]],
  ["From <b>L1</b> of the contactor to ground. <b>G</b> in the panel is ground.",W=>!W.st("di").on&&!!since(W,"v","cc.L1","gnd"),["v cc.L1 pa.G"]],
  ["From <b>L2</b> of the contactor to ground.",W=>!W.st("di").on&&!!since(W,"v","cc.L2","gnd"),["v cc.L2 pa.G"]],
  ["Back to the live place at the top of the disconnect.",W=>{const r=since(W,"v","di.L1","di.L2",q=>q.x>200),g=since(W,"v","cc.L2","gnd");return !!r&&!!g&&W.M.reads.indexOf(r)>W.M.reads.indexOf(g)},["v di.L1 di.L2"]],
  ["Now <b>another unit</b> (button above). Switch its disconnect off and check it the same way.",W=>!!W.alt&&!W.st("di").on&&!!WX.mFind(W.M.B,W.M.reads,"v","cc.L2","gnd",r=>r.x>100)[0],["btn:b","knob:di","v cc.L1 cc.L2","v cc.L1 pa.G","v cc.L2 pa.G"]]],
 end:"From leg to leg 0 V, and yet 120 V from L2 to ground: one blade of this disconnect doesn't open any more. If you had only measured from leg to leg, you would get a shock now. Switch off the breaker, lock it, and start over with the check."});
/* a transformer, a switch and a contactor. cc the state of the contactor, on: the power is on and the switch closed */
const COILB=(cc={},on=true)=>{const B=WX.mk(WX.mkBoard(),`pa panel 10 30 Panel
x xfmr 240 60 Transformer
sw toggle 440 60 Cooling call
cc cont 610 80 Contactor`,`pa.L1 x.240 bk
pa.L2 x.COM rd
x.R sw.1 rd
sw.2 cc.A1 ye
cc.A2 x.C bl`,{pa:{amps:15,on},sw:{in:on},cc});WL.place(B,"pa 10 20,x 250 30,sw 30 260,cc 230 240");B.env=WX.newEnv({});B.world=WX.machine;B.run(2);B.simT=0;B.msgs=[];return B};
const alone=(W,k)=>WX.mAlone(W.M.B,k),coilR=(W,f)=>W.got("o","cc.A1","cc.A2",f);
const ohms=WL.step({t:"Ohms: power off, one wire off",make:()=>COILB(),h:340,
 body:`<p>For ohms the meter sends a small current of its own through a part. From that it knows how hard the way through is. So two things have to be right:</p><ul><li>The <b>power is off</b>. Otherwise you read nonsense, and a cheap meter burns out.</li><li><b>One wire is off the part.</b> Otherwise the current takes every other way around it as well.</li></ul><table class="wbTb"><tbody><tr><th>0 Ω</th><td>straight through: a closed switch, a good fuse</td></tr><tr><th>a number</th><td>a coil, a heater, a winding</td></tr><tr><th>OL</th><td>no way through</td></tr></tbody></table>`,
 mathT:"Two ways side by side",math:`<p>1 ÷ R = 1 ÷ R<sub>1</sub> + 1 ÷ R<sub>2</sub>, where R is what the meter reads and R<sub>1</sub>, R<sub>2</sub> are the two parts in ohms.</p><p>The coil has 11 Ω, the winding of the transformer next to it only about 1 Ω. Together they read less than the smaller one of the two.</p>`,
 todo:[["The contactor is pulled in, the power is on. Turn the dial to <b>Ohms</b> and put the leads on the two ends of its coil, <b>C1</b> and <b>C2</b>.",W=>W.MT.fn==="o"&&WL.on("cc.A1","cc.A2")(W)&&WX.isOn(W.M.B),["o cc.A1 cc.A2"]],
  ["LIVE.||Switch the power off and read it now.",W=>!WX.isOn(W.M.B)&&!!coilR(W),["off","o cc.A1 cc.A2"]],
  ["That looks like a burnt coil.||Press one of the two wires at the coil, pull it off there, and read the coil once more.",W=>!!coilR(W,alone(W,"cc")),["pull sw.2 cc.A1 cc.A1","o cc.A1 cc.A2"]]],
 end:W=>`${WX.oN((coilR(W,alone(W,"cc"))||{x:11}).x)}: the coil is good. Before, the meter also went through the transformer next to it, and that has only about 1 Ω. Many good parts have been thrown away because of that.`});
const SPL=()=>{const B=WX.mk(WX.mkBoard(),`pa panel 10 30 Panel
x xfmr 240 60 Transformer
ts tstat 440 30 Thermostat
cc cont 640 110 Contactor`,`pa.L1 x.240 bk
pa.L2 x.COM rd
x.R ts.R rd
x.C ts.C bl
ts.Y cc.A1 ye
cc.A2 x.C bl`,{pa:{amps:15},ts:{mode:"cool",sp:70}});WL.place(B,"pa 10 20,x 180 40,ts 300 220,cc 60 270");B.env=WX.newEnv({hold:78});B.world=WX.machine;WX.mWire(B,"ts.Y","cc.A1").bad=95;B.changed();B.run(3);B.simT=0;B.msgs=[];return B};
const load=WL.step({t:"Volts count under load",make:SPL,h:340,
 body:`<p>A voltmeter takes almost no current. So a bad joint doesn't bother it: behind the joint it still shows the full 24 V, as long as nothing else is connected there. A coil needs current, and that has to squeeze through the bad joint. That's where the volts stay.</p><p>So leave everything connected and switched on when you measure volts. The part that eats them gives itself away: they stand <b>across it</b>.</p>`,
 mathT:"Where the volts stay",math:`<p>V = I × R, where V is the voltage that a joint uses up, I the current through it in amps and R its resistance in ohms.</p><p>With the coil connected, 0.2 A × 95 Ω is about 19 V. With only the meter there, next to no current flows, so next to nothing gets lost.</p>`,
 todo:[["The thermostat calls, but the contactor doesn't pull in. How many volts does its coil get?",W=>!!W.got("v","cc.A1","cc.A2"),["v cc.A1 cc.A2"]],
  ["Hardly any.||Pull the <b>yellow</b> wire off the coil and measure from its loose end to the other side of the coil.",W=>!!W.M.reads.find(r=>r.x>20&&[r.A,r.B].some(m=>m.length===1&&m[0][0]==="~")),["pull ts.Y cc.A1 cc.A1","v ~ cc.A2"]],
  ["Put it back on. Now measure <b>along</b> the yellow wire: one lead on <b>Y</b> of the thermostat, one on the coil.",W=>!!W.got("v","ts.Y","cc.A1",r=>r.x>5),["back","v ts.Y cc.A1"]]],
 end:W=>`${Math.round((W.got("v","ts.Y","cc.A1",r=>r.x>5)||{x:19}).x)} V along one piece of wire. A good one has next to 0 V. Somewhere in it is a bad splice, so pull a new wire. It happens the other way round too: a wire that is connected to nothing can show 70 V, just because it lies next to a live one. As soon as something takes current from it, that's gone. A meter with a LoZ setting does that by itself.`});
/* ---------- See it: the service sheet of a condensing unit, line by line ---------- */
const UNITS=[
 [B=>{},"Nothing is out of line. Keep this sheet: next year you see at once what has changed."],
 [B=>{B.key("ca").st.kh=.7},"The HERM side has only 38.5 µF left, and a good one has at least 52. Look at the compressor too: 16 A, where unit 1 takes 14.7. A weak capacitor makes it draw more, run hotter and start harder. Put in a new one with the same µF."],
 [B=>{B.key("cc").st.r1=.6},"The left pole eats 10 V, the right one nothing. At 17 A that makes about 170 W of heat, in a contact the size of a pea. Put in a new contactor."],
 [B=>{B.key("fa").st.brg=true},"The fan takes 2.4 A, and its plate says 1.6. It gets its volts and its capacitor is good, so it's the motor itself. Switch it off and turn the blade by hand: these bearings are tight."],
 [B=>{B.key("pa").st.low=.77},"Two lines are out, but there is only one cause: too few volts. The compressor has to do the same work with them, so it draws more amps. Measure at the main breaker too. If it's just as low there, call the power company. If not, a wire or a joint on the way eats it."]];
/* k name, t what, n what is normal, ok when a number is good, fn dial, a b where, off the wire that comes off (its end last), how */
const ROWS=[
 {k:"line",t:"Line voltage",n:"187 to 253 V",ok:x=>x>=187&&x<=253,fn:"v",a:"cc.L1",b:"cc.L2",how:"While it runs, on L1 and L2 of the contactor. How many volts it may be is on the unit's plate."},
 {k:"p1",t:"Lost in the left pole",n:"close to 0 V",ok:x=>x<1,fn:"v",a:"cc.L1",b:"cc.T1",how:"While it runs, from L1 to T1. Both leads are on the same leg, so every volt you read got lost in the contact."},
 {k:"p2",t:"Lost in the right pole",n:"close to 0 V",ok:x=>x<1,fn:"v",a:"cc.L2",b:"cc.T2",how:"The same from L2 to T2. Compare the two poles."},
 {k:"coil",t:"Coil of the contactor",n:"20 to 30 V",ok:x=>x>=20&&x<=30,fn:"v",a:"cc.A1",b:"cc.A2",how:"While it is pulled in, on C1 and C2."},
 {k:"comp",t:"Compressor",n:"19.2 A at most",ok:x=>x>3&&x<=19.2,fn:"a",a:"cc.T1",b:"co.C",how:"Clamp around the wire to C. The plate says RLA 19.2 A, and at normal pressures it takes less."},
 {k:"fan",t:"Condenser fan",n:"1.6 A at most",ok:x=>x>.5&&x<=1.6,fn:"a",a:"cc.T1",b:"fa.BK",how:"Clamp around its black wire. The plate of the motor says 1.6 A."},
 {k:"herm",t:"Capacitor, HERM",n:"52 to 58 µF",ok:x=>x>=51.7&&x<=58.3,fn:"c",a:"ca.C",b:"ca.HERM",off:["ca.HERM","co.S","ca.HERM"],how:"Power off, capacitor discharged, the wire at HERM pulled off. The label says 55 µF, 6 % more or less."},
 {k:"fanc",t:"Capacitor, FAN",n:"4.7 to 5.3 µF",ok:x=>x>=4.7&&x<=5.3,fn:"c",a:"ca.C",b:"ca.FAN",off:["ca.FAN","fa.BN","ca.FAN"],how:"The same with the wire at FAN. The label says 5 µF, 6 % more or less."},
 {k:"gnd",t:"Compressor to ground",n:"OL",ok:x=>x===Infinity,fn:"o",a:"co.C",b:"co.SH",off:["cc.T1","co.C","co.C"],how:"Power off, the wire at C pulled off. One lead on C, the other one on bare metal of the shell. A number here means that a winding touches the shell."}];
const sheet={intro:"Nine readings tell you how a condensing unit is doing. Press a line, and the meter goes there by itself. You can also take the reading by hand, it gets written down just the same. Four of the five units have something wrong.",
 mount(el){el.innerHTML=`<div class="wbS"><div class="wbL"></div><div class="lsSide"><div class="wbD"></div><div class="wbC"></div></div></div>`;const box=el.querySelector(".wbC"),Y=WX.SYS.cond,got=UNITS.map(()=>({}));let u=0,cur=null,tm=0;
 const fresh=()=>{const B=WL.ready("cond");UNITS[u][0](B);B.changed();B.run(4);B.msgs=[];return B},
  W=WL.bench(el.querySelector(".wbL"),{B:fresh(),dock:el.querySelector(".wbD"),h:520,tell:B=>Y.tell(B),spots:()=>WL.wide()?null:Y.spots}),full=()=>ROWS.every(r=>got[u][r.k]);
 /* does this reading belong on this line, and was it taken the right way */
 const fits=(q,r)=>{const B=W.M.B,on=B.key("di").st.on&&B.key("cc").st.in&&WX.isOn(B);if(q.fn!==r.fn||q.bad||q.x===undefined||!r.off&&!on)return false;return r.fn==="a"?q.w===WX.mWire(B,r.a,r.b).id:!!mFindOne(B,q,r)},mFindOne=(B,q,r)=>WX.mFind(B,[q],r.fn,r.a,r.b)[0];
 const val=(r,x)=>x===Infinity?"OL":`${x.toFixed(1)} ${{v:"V",a:"A",c:"µF",o:"Ω"}[r.fn]}`;
 const pan=()=>{const g=got[u],i=ROWS.findIndex(r=>!g[r.k]);box.innerHTML=`<div class="bSeg shU" role="group" aria-label="Which unit">${UNITS.map((_,k)=>`<button type="button" data-u="${k}" aria-pressed="${k===u}">Unit ${k+1}</button>`).join("")}</div>
  <div class="wbSh"><div class="shH" aria-hidden="true"><span>Service sheet</span><span>Normal</span><span>Unit ${u+1}</span></div>${ROWS.map(r=>{const q=g[r.k];return `<button type="button" class="shR${q?q.ok?" ok":" bad":""}" data-row="${r.k}" aria-pressed="${cur===r.k}"><span>${r.t}</span><span>${r.n}</span><b>${q?`${val(r,q.x)}<i aria-label="${q.ok?"good":"out of line"}">${q.ok?"✓":"!"}</i>`:""}</b></button>${cur===r.k?`<p class="wbWhy">${WX.nb(r.how)}</p>`:""}`}).join("")}</div>
  ${full()?WL.res(ROWS.every(r=>g[r.k].ok)?"ok":"bad",UNITS[u][1]):""}<div class="btns">${full()?`<button type="button" class="btn sm" data-clear>Start this sheet again</button>`:`<button type="button" class="btn sm" data-all aria-pressed="${!!tm}">${tm?"Stop":"Read them all"}</button>`}</div>`;
  /* on a phone the next line is right under the meter, so nobody has to scroll up and down */
  const c=cur&&ROWS.find(r=>r.k===cur),q=c&&g[cur];W.watch(full()?`<b>Unit ${u+1}:</b> ${WX.nb(UNITS[u][1])}`:`${q?WX.nb(`<b>${c.t}: ${val(c,q.x)}</b>, ${q.ok?"good":"out of line"}. Normal: ${c.n}.`):""}<button type="button" class="btn sm" data-next="${ROWS[i].k}">${q?"Next":"Start"}: ${ROWS[i].t}</button>`)};
 const take=q=>{ROWS.forEach(r=>{if(fits(q,r)){const x=r.fn==="a"?q.x/(q.o.wrap||1):q.x;got[u][r.k]={x,ok:r.ok(x)};cur=r.k}});pan()};
 /* the reading by itself: the unit runs, or it is off with that one wire pulled */
 const go=k=>{const r=ROWS.find(q=>q.k===k),B=fresh();if(r.off){B.key("di").st.on=false;const w=WX.mWire(B,r.off[0],r.off[1]);w.off=WX.tkey(w.a.p,w.a.t)===WX.jK(B,r.off[2])?"a":"b";B.changed();B.run(6);B.msgs=[]}W.BN.closeCard();W.set(B,{keep:true});cur=k;W.read(r.fn,r.a,r.b);pan()};
 const stop=()=>{clearTimeout(tm);tm=0},run=()=>{const r=ROWS.find(q=>!got[u][q.k]);if(!r||!el.offsetParent){stop();return pan()}tm=setTimeout(run,1100);go(r.k)};
 W.hear=(k,d)=>{if(k==="note")take(d)};
 const press=e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset,was=tm;let f=null;if(d.u!==undefined){stop();u=+d.u;cur=null;W.set(fresh(),{fn:"v"});f=`[data-u="${u}"]`}else if(d.row||d.next){stop();go(d.row||d.next);f=`[data-row="${d.row||d.next}"]`}else if(d.all!==undefined){stop();if(!was)run();f="[data-all]"}else if(d.clear!==undefined){got[u]={};cur=null;f="[data-all]"}else return;
  pan();const n=!d.next&&box.querySelector(f);if(n)n.focus({preventScroll:true});if(!WL.wide()&&!d.next&&(d.row||d.all!==undefined))W.root.scrollIntoView({block:"start",behavior:"smooth"})};
 box.addEventListener("click",press);W.$("watch").addEventListener("click",press);pan();el._w=W}};
/* ---------- Try it ---------- */
const mix=l=>l.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),opt=v=>`css:[data-w="opt"][data-v="${v}"]`,board=(parts,wires,st,small)=>{const B=WX.mk(WX.mkBoard(),parts,wires,st);WL.place(B,small);B.env=WX.newEnv({hold:77});B.world=WX.machine;B.run(2);B.simT=0;B.msgs=[];return B};
/* 1: is it dead? pairs what has to be measured there: [from, to, in words]. ref a place that stays live, off it has been switched off, way what a test does */
const UNIT={ref:["di.L1","di.L2"],refT:"at the top of the disconnect",off:B=>!B.key("di").st.on,offT:"its disconnect",ask:"You want to change the contactor of this unit. Switch off its disconnect. Can you touch <b>L1</b> and <b>L2</b> of the contactor now?",
  pairs:[["cc.L1","cc.L2","from L1 to L2"],["cc.L1","gnd","from L1 to ground"],["cc.L2","gnd","from L2 to ground"]]},LIVEV=["v di.L1 di.L2","knob:di"];
const DEAD={
 ok:{...UNIT,make:()=>UNITB({}),ans:"dead",way:()=>[...LIVEV,"v cc.L1 cc.L2","v cc.L1 pa.G","v cc.L2 pa.G","v di.L1 di.L2"],why:"0 V from leg to leg, 0 V from each leg to ground, and the meter was good before and after. That's the whole proof. Now lock the disconnect, so that nobody switches it on while your hands are in there."},
 blade:{...UNIT,make:()=>UNITB(Math.random()<.5?{w1:true}:{w2:true}),ans:"live",way:B=>["knob:di",`v cc.L${B.key("di").st.w1?1:2} pa.G`],why:W=>`120 V from L${W.st("di").w1?1:2} to ground: one blade of the disconnect doesn't open any more. From leg to leg you read 0 V, so that reading alone would have fooled you. Switch off the breaker and lock it.`},
 both:{...UNIT,make:()=>UNITB({w1:true,w2:true}),ans:"live",way:()=>["knob:di","v cc.L1 cc.L2"],why:"The handle has moved, but the two blades haven't. A switch tells you where its handle is, a meter tells you if it's dead. Switch off the breaker and lock it."},
 meter:{...UNIT,make:()=>UNITB({w2:true}),broken:true,ans:"meter",way:()=>[...LIVEV,"v cc.L2 pa.G","v di.L1 di.L2"],why:"0 V at the top of the disconnect, where it has to be live: this meter doesn't measure anything any more. One of its leads is broken. With a good one you see what was waiting for you: 120 V from L2 to ground."},
 neutral:{ref:["pa.H","pa.N"],refT:"at the breaker, from H to N",off:B=>!B.key("sw").st.in,offT:"its switch",ask:"You want to change this circulator. Switch off its switch, and the pump stops. Can you touch its two terminals now?",pairs:[["pu.1","pu.2","from terminal to terminal"],["pu.1","gnd","from terminal 1 to ground"],["pu.2","gnd","from terminal 2 to ground"]],
  make:()=>board(`pa panel1 10 40 Breaker
sw toggle 250 70 Switch
pu pump 460 60 Circulator`,`pa.H pu.1 bk
pu.2 sw.2 wh
sw.1 pa.N wh`,{sw:{in:true}},"pa 10 30,sw 180 50,pu 330 60"),ans:"live",way:()=>["knob:sw","v pu.1 pu.2","v pu.1 pa.G"],why:"0 V from terminal to terminal, but 120 V from each of them to ground. Somebody has put the switch into the neutral wire. The pump stops, and all of it stays live. Switch off the breaker, and later put the switch into the black wire."},
 two:{ref:["pa.L3","pa.L4"],refT:"at the right breaker",off:B=>!B.key("pa").st.on,offT:"the left breaker",ask:"You want to change the sequencer in this air handler. It isn't calling for heat. The label at the left breaker says AIR HANDLER. Switch that one off. Can you touch <b>M1</b> to <b>M4</b> of the sequencer now?",pairs:["M1","M2","M3","M4"].map(t=>["se."+t,"gnd",`from ${t} to ground`]),
  make:()=>board(`pa panel2 10 40 Panel
se seq 280 60 Sequencer
h1 strip 490 40 Heater 1
h2 strip 490 160 Heater 2`,`pa.L1 se.M1 bk
pa.L3 se.M3 bk
se.M2 h1.1 bk
se.M4 h2.1 bk
pa.L2 h1.2 rd
pa.L4 h2.2 rd`,{pa:{amps:40,amps2:30}},"pa 10 30,se 290 30,h1 20 260,h2 260 260"),ans:"live",way:()=>["knob:pa.0","v se.M3 pa.G"],why:"M3 and M4 are still live. The second heater has a breaker of its own, and the label doesn't say so. Electric heat often comes in over two circuits. Find them all, switch them all off, and then measure again."}};
let cur=null;
const dead1={n:4,name:"Place",h:340,fn:"v",quiet:()=>true,end:"Before you touch anything: live, dead, live. Every wire to ground, and never trust a handle.",
 /* the broken meter dies when the switch goes off */
 meterFn:(r,W)=>{if(!cur||!cur.broken||r.u!=="V"||r.x===undefined)return r;cur.died=cur.died||cur.off(W.M.B);return cur.died?{n:"0.0",u:"V",x:0}:r},on:(k,d,W)=>{if(k==="act"&&cur)cur.n0=W.M.reads.length},
 make(i,used){if(!i)used.push(...mix(["ok","meter",...mix(["blade","both","neutral","two"]).slice(0,2)]));const D=cur={...DEAD[used[i]],n0:0,died:false},B=D.make();
  return {B,ask:D.ask,q:"What do you say?",kind:"opts",opts:[["dead","It's dead, I can start"],["live","Something there is still live"],["meter","I can't trust this meter"]],hint:`Measure first ${D.refT}, then where you want to work: every wire to ground too. Then ${D.refT} once more.`,why:D.why,way:()=>[...D.way(B),opt(D.ans)],
   after(W){if(D.broken){D.broken=false;W.lead(["pa.G","cc.L2"])}},
   right(v,W){const rd=W.M.reads,F=(p,q,l)=>WX.mFind(W.M.B,l||rd,"v",p,q),aft=rd.slice(D.n0),n=q=>rd.indexOf(q),ref=l=>F(...D.ref,l).concat(F(D.ref[0],"gnd",l),F(D.ref[1],"gnd",l)),vol=D.pairs.map(p=>[p,F(p[0],p[1],aft).find(q=>q.x>50)]).find(q=>q[1]);
    if(!D.off(W.M.B))return `First switch off ${D.offT}.`;
    if(v==="live")return !!vol||(D.ans==="meter"?"None of your readings says so. But does this meter tell you anything at all?":"Where? Show it with a reading.");
    if(v==="meter"){const l=ref(aft);return l.some(q=>q.x<50)&&D.ans==="meter"||(l.some(q=>q.x>50)?`It shows ${Math.round(l.find(q=>q.x>50).x)} V ${D.refT}. This meter works.`:`What makes you think so? Measure ${D.refT}. That has to be live.`)}
    if(vol)return `You read ${Math.round(vol[1].x)} V ${vol[0][2]}. That would have been a shock.`;const miss=D.pairs.find(p=>!F(p[0],p[1],aft).length);if(miss)return `How do you know? You haven't measured ${miss[2]} yet.`;
    const at=D.pairs.map(p=>n(F(p[0],p[1],aft)[0])),L=ref();if(!L.some(q=>q.x>50&&n(q)<Math.min(...at)))return `And does this meter work? Measure ${D.refT} first, where it has to be live. Then do the rest once more.`;
    return L.some(q=>q.x>50&&n(q)>Math.max(...at))||(L.some(q=>q.x<50&&n(q)>Math.max(...at))?`0 V ${D.refT}? That can't be.`:`Almost. Go back to the live place once more, ${D.refT}. The meter may have died in between.`)}}}};
/* 2: good or bad? need what proves it: [from, to, ohms], alone the part with a wire off */
const HEATB=st=>board(`pa panel 10 40 Panel
cc cont 230 60 Contactor
h1 strip 460 40 Heater 1
h2 strip 460 180 Heater 2`,`pa.L1 cc.L1 bk
pa.L2 cc.L2 rd
cc.T1 h1.1 bk
cc.T2 h1.2 rd
cc.T1 h2.1 bk
cc.T2 h2.2 rd`,{pa:{amps:50,on:false},h1:st},"pa 10 20,cc 220 30,h1 20 260,h2 260 260"),
 COMPB=st=>board(`cc cont 20 70 Contactor
ca cap1 230 170 Run capacitor
co comp 420 60 Compressor`,`cc.T1 co.C bk
cc.T2 co.R rd
co.R ca.1 rd
ca.2 co.S bl`,{co:st},"cc 80 10,ca 60 220,co 290 130"),
 ONE="Is there another way from one lead to the other, around this part? Pull one of its wires off. Then only the part itself is left.",PULLC=["pull sw.2 cc.A1 cc.A1","o cc.A1 cc.A2"],PULLH=["pull cc.T1 h1.1 h1.1","o h1.1 h1.2"],COMPT="A good one of this kind has about 0.5 Ω from C to R and 2.1 Ω from C to S.",ALL3="Read C to R, C to S, and from one terminal to the bare metal of the shell.";
const PARTS={
 coilG:{make:()=>COILB(),alone:"cc",need:[["cc.A1","cc.A2",11]],ans:"good",ask:"This contactor hums, and somebody says it's the coil. A good coil of this kind has 11 Ω. Is it good?",way:["off",...PULLC],why:"11 Ω, so the coil is good. With both wires on you read less than 1 Ω: that was the transformer next to it. Look for dirt or rust in the contactor instead."},
 coilO:{make:()=>COILB({coil:"open"}),alone:"cc",need:[["cc.A1","cc.A2",Infinity]],ans:"open",ask:"24 V arrive at this contactor, but it doesn't pull in. A good coil of this kind has 11 Ω. Is this one good?",way:["off",...PULLC],why:"OL on its own: the wire in the coil is burnt through. With both wires on the meter showed a number all the same, because it went through the transformer. That number would have called a dead coil good."},
 coilS:{make:()=>COILB({coil:"short"},false),alone:"cc",need:[["cc.A1","cc.A2",.6]],ans:"short",ask:"The transformer burned out, and now there is a new one. Before you switch it on: is the coil of the contactor good? It should have 11 Ω.",way:PULLC,why:"0.6 Ω in place of 11: its turns are melted together. It would have pulled about 20 times too much current and burnt the new transformer too."},
 heatG:{make:()=>HEATB({}),alone:"h1",need:[["h1.1","h1.2",11.5]],ans:"good",ask:"These two heaters are wired side by side. A good one has 11.5 Ω. Somebody read 5.8 Ω at heater 1 and wants to change it. Is it good?",way:PULLH,why:"On its own it has 11.5 Ω, so it's good. The 5.8 Ω were both heaters together: two equal ones side by side read half."},
 heatO:{make:()=>HEATB({brk:true}),alone:"h1",need:[["h1.1","h1.2",Infinity]],ans:"open",ask:"These two heaters are wired side by side. A good one has 11.5 Ω. It doesn't get warm enough in the house. Is heater 1 good?",way:PULLH,why:"OL on its own: it is burnt through. The 11.5 Ω you read with all wires on came from heater 2. That's how a dead part gets called good."},
 compG:{make:()=>COMPB({}),need:[["co.C","co.R",.5],["co.C","co.S",2.1],["co.C","co.SH",Infinity]],ans:"good",ask:`Somebody has already ordered a new compressor for this unit. ${COMPT} The power is off and proven dead. Is it good?`,trap:ALL3,way:["o co.C co.R","o co.C co.S","o co.C co.SH"],why:"Both windings have their ohms, and nothing leads to the shell. As far as an ohmmeter can tell, this compressor is good. Look at the capacitor, the contactor and the voltage before anybody changes it."},
 compS:{make:()=>COMPB({wo:"start"}),need:[["co.C","co.S",Infinity]],ans:"open",ask:`This compressor only hums. ${COMPT} The power is off and proven dead. Is it good?`,trap:ALL3,way:["o co.C co.R","o co.C co.S"],why:"C to R is fine, but from C to S there is no way through. The start winding is burnt open, and that can't be repaired."},
 compX:{make:()=>COMPB({gr:.4}),need:[["co.C","co.SH",.6]],ans:"gnd",ask:`The breaker trips as soon as this compressor should start. ${COMPT} The power is off and proven dead. Is it good?`,trap:ALL3,way:["o co.C co.R","o co.C co.S","o co.C co.SH"],why:W=>`${WX.oN(W.M.B.ohms(WX.jK(W.M.B,"co.C"),WX.jK(W.M.B,"co.SH")))} from C to the bare metal, where OL has to be. The winding touches the shell. Its other readings look perfectly good, so never leave this one out.`}};
const near=(x,own)=>own===Infinity?x===Infinity:Math.abs(x-own)<=own*.12+.35;
const parts2={n:5,name:"Part",h:340,fn:"o",quiet:()=>true,end:"Power off, one wire off, and with motors always one reading to the shell.",
 make(i,used){if(!i)used.push(...mix([WX.pick(["coilG","heatG","compG"]),WX.pick(["coilO","heatO"]),"coilS","compS","compX"]));const D=PARTS[used[i]];
  return {B:D.make(),ask:D.ask,q:"What do you say?",kind:"opts",opts:[["good","It's good"],["open","It's open: burnt through"],["short","It's shorted"],["gnd","It's shorted to ground"]],why:D.why,way:()=>[...D.way,opt(D.ans)],
   right(v,W){const rd=W.M.reads.filter(r=>r.fn==="o"),ok=D.need.every(([a,b,x])=>WX.mFind(W.M.B,rd,"o",a,b,r=>near(r.x,x)&&(!D.alone||alone(W,D.alone)(r))).length);
    if(!rd.length)return "Measure first, with the dial on Ohms.";if(rd.every(r=>r.bad==="live"))return "LIVE. With the power on, ohms tell you nothing. Switch it off.";
    if(!ok)return (v===D.ans?"Maybe. But your readings don't show it yet. ":"Your readings don't show that. ")+(D.trap||ONE);
    return v===D.ans||"That doesn't fit your readings. OL is no way through. Close to 0 Ω where there should be more is a short. Any number from a terminal to the shell is a short to ground."}}}};
/* 3: how many amps? v what is right, wire a way to it for a test */
const wA=(B,a,b)=>B.amps(WX.mWire(B,a,b)),AMP={
 unit:{s:"cond",ask:"How many amps does the whole condensing unit take?",v:B=>wA(B,"pa.L1","di.L1"),way:["a pa.L1 di.L1"],no:x=>x>28?"Don't add up the two wires. What goes out on one comes back on the other.":"",why:"The same in the black wire and in the red one. What goes out on one comes back on the other."},
 comp:{s:"cond",ask:"How many amps does the compressor take, without the fan?",v:B=>wA(B,"cc.T1","co.C"),way:["a cc.T1 co.C"],no:x=>x>15.6&&x<17?"That's the whole unit, with the fan. Go to a wire that feeds only the compressor.":x>7&&x<9?"That's only the start winding. Everything the compressor takes goes through C.":"",why:"Everything it takes goes through C. The wires to R and S each carry only a part of it."},
 fan:{s:"cond",ask:"How many amps does the condenser fan take?",v:B=>wA(B,"cc.T1","fa.BK"),way:["a cc.T1 fa.BK"],why:"Its black wire carries all of it. The plate of the motor says 1.6 A at most."},
 coil:{s:"cond",ask:"How many amps does the coil of the contactor take? Two digits after the point.",two:true,v:B=>wA(B,"hp.1","cc.A1"),way:["a10 hp.1 cc.A1"],no:x=>x>1.4&&x<2.6?"You had ten turns in the jaws. Divide by ten.":x<=.35?"Too rough. Any clamp meter is a little off, and with one turn that spoils a number as small as this. Take ten turns, then divide by ten.":"",why:"With ten turns the meter shows ten times the current, but its own error stays the same. Divided by ten, that error is almost gone."},
 va:{s:"cond",ask:"The transformer can give 40 VA. How many VA does it have to give right now? VA = volts × amps.",u:"VA",tol:.12,v:B=>B.v(B.key("x"),"R","C")*wA(B,"x.R","fu.1"),way:["v x.R x.C","a10 x.R fu.1"],no:x=>x<.4?"Those are the amps. Multiply them by the volts from R to C.":x>40?"You had ten turns in the jaws. Divide by ten.":"",why:"The coil of the contactor is all that hangs on it. The other 34 VA are left for a valve, a relay, a humidifier."},
 strip:{s:"ah",ask:"How many amps does heat strip 1 take?",v:B=>wA(B,"se.M2","s1.1"),way:["a se.M2 s1.1"],no:x=>x>35?"That's more than this one strip. Clamp the wire from the sequencer to the strip.":"",why:"Close to 21 A is right for 5 kW at 240 V. A strip that takes 0 A with the thermostat calling is burnt through, or it gets no volts."},
 all:{s:"ah",ask:"How many amps does the breaker of this air handler carry?",v:B=>wA(B,"pa.L1","pb.1"),way:["a pa.L1 pb.1"],why:"Two strips and the blower. It's a little less than the three numbers added up, because the current of a motor doesn't swing in step with that of a heater."},
 blow:{s:"ah",ask:"How many amps does the blower take?",v:B=>wA(B,"pb.2b","bl.WH"),way:["a pb.2b bl.WH"],why:"Its white wire is the way back for all of it, whichever speed it runs at."},
 kw:{s:"ah",ask:"How many kW does heat strip 1 make? kW = volts × amps ÷ 1,000.",u:"kW",tol:.06,v:B=>B.v(B.key("s1"),"1","2")*wA(B,"se.M2","s1.1")/1000,way:["v s1.1 s1.2","a se.M2 s1.1"],no:x=>x>1000?"Those are watts. Divide by 1,000.":"",why:"The plate says 5 kW, but that's at 240 V. With a little less voltage it makes a little less heat."}};
let sys="cond";
const amps3={n:4,name:"Reading",h:480,fn:"a",quiet:()=>true,end:"One wire at a time, and ten turns for everything below an amp or two.",spots:()=>WL.wide()?null:WX.SYS[sys].spots,spot:()=>{const Y=WX.SYS[sys];return WL.wide()?null:Y.spots[Y.foc||0].slice(1)},
 /* this clamp meter reads a tenth too little, like the one in the lesson */
 meterFn:r=>{if(r.u!=="A"||r.x===undefined)return r;const x=Math.max(0,r.x-.1);return {...r,x,n:x.toFixed(1)}},
 make(i,used,W){if(!i)used.push(...mix([WX.pick(["unit","comp","fan"]),WX.pick(["coil","va"])]),...mix([WX.pick(["strip","kw"]),WX.pick(["all","blow"])]));const D=AMP[used[i]],same=i&&sys===D.s;sys=D.s;const B=same?null:WL.ready(D.s);if(B)B.tick(.05);const v=()=>D.v(B||W.M.B),t=D.two?.016:0;
  return {B,ask:D.ask,kind:"num",unit:D.u||"A",get ans(){return +v().toFixed(D.two?2:1)},way:W=>[...D.way,"num:"+v().toFixed(D.two?2:1)],why:W=>`${v().toFixed(D.two?2:1)} ${D.u||"A"}. ${D.why}`,
   right(x){const g=v();return Math.abs(x-g)<=(D.two?t:Math.max(.16,g*(D.tol||.03)))||D.no&&D.no(x)||(D.u?"That's not it. You need two readings for this one.":"That's not it. Which wire carries only this current, and all of it?")}}}};
window.LESSON={id:"wire-meter",sec:"Wiring board",secHref:"/wiring/",title:"Using a multimeter safely",
 lead:"What the dial and the jacks do, which meter belongs at which place, and how to prove that something is dead before you touch it.",
 steps:[diff,meter,cat,dead,ohms,clamp,load],see:sheet,tryIntro:"Places you have to call safe, parts you have to judge, currents you have to find, and a call from a customer who is cold.",
 tasks:[{t:"Is it dead?",intro:"Four places to work. An answer only counts with the readings that prove it.",mount:WL.rounds(dead1)},
  {t:"Good or bad?",intro:"Five parts and an ohmmeter.",mount:WL.rounds(parts2)},
  {t:"How many amps?",intro:"Four numbers to find with the clamp. This clamp meter is a tenth of an amp off.",mount:WL.rounds(amps3)},
  {t:"Service call: it can't keep up",intro:"Electric heat. Find the cause, and prove it with the meter.",mount:WL.call({from:["ahB el1","ahB el2","ahB seqB","ahB wireS"]})}],
 job:`<h3>Which setting for which question</h3><div class="wbTs"><table class="wbTb"><tbody>
<tr><th>Does the part get its volts?</th><td>V~, across the part</td><td>power on, everything connected</td></tr>
<tr><th>Is this contact closed?</th><td>V~, across the contact</td><td>power on: close to 0 V is closed, the full voltage is open</td></tr>
<tr><th>Is it dead?</th><td>V~, leg to leg and each leg to ground</td><td>the meter proven before and after</td></tr>
<tr><th>Is the coil, heater or winding whole?</th><td>Ω, across the part</td><td>power off, one wire off</td></tr>
<tr><th>Does it leak to ground?</th><td>Ω, from a terminal to bare metal</td><td>power off, wires off</td></tr>
<tr><th>How much does it take?</th><td>A~, clamp around one wire</td><td>while it runs</td></tr>
<tr><th>Is the capacitor good?</th><td>µF, across its terminals</td><td>power off, discharged, wires off</td></tr></tbody></table></div>
<h3>With the meter in your hand</h3><ul>
<li><b>Look at the leads first.</b> A cut or a loose tip: throw them away. Then hold the tips together with the dial on Ω. A good pair reads 0.5 Ω or less.</li>
<li><b>Black on first, red on last.</b> And red comes off first. That way you never hold a free tip that is live through the meter.</li>
<li><b>One hand is enough.</b> Clip the black lead to ground, hang the meter up, and keep the other hand away from the metal.</li>
<li><b>Glasses and gloves on, watch and rings off,</b> as soon as you work on something that may be live.</li>
<li><b>Empty a capacitor before you touch it,</b> through a 15,000 Ω, 2 W resistor. It can hold its charge long after the power is off.</li>
<li><b>Red lead back into VΩ</b> after every amps reading with the leads. The next person who measures volts with it will thank you.</li>
<li><b>Write the numbers down.</b> One reading tells you little. The same reading from last year tells you a lot.</li></ul>`,
 sources:[["The Engineering Mindset: Learn how to use a multimeter","https://theengineeringmindset.com/learn-how-to-use-a-multimeter/"],["The Engineering Mindset: How to use a clamp meter","https://theengineeringmindset.com/how-to-use-a-multimeter-like-a-pro-clamp-meter/"],["Fluke: ABCs of multimeter safety (categories, spikes, the A jack, working on live circuits)","https://www.eit.lth.se/fileadmin/eit/courses/etef15/Fluke/Matsakerhet_10046-eng-02-A.pdf"],["Fluke: Multimeter guide (which category for which place)","https://fluke.com/en-us/learn/blog/safety/multimeter-guide"],["Fluke: Choosing the correct fuse for your tester","https://fluke.com/en-gb/learn/blog/digital-multimeters/choosing-the-correct-fuse-for-your-tester"],["Fluke: Absence of voltage testing (live, dead, live)","https://fluke.com/en/learn/blog/electrical/part-1-electrical-testing-safety-preparing-for-absence-of-voltage-testing"],["Fluke: Testing your test leads","https://www.fluke.com/en-us/learn/blog/digital-multimeters/testing-your-test-leads"],["Fluke: Ghost voltages and LoZ (application note)","https://dam-assets.fluke.com/s3fs-public/2747091_6003_ENG_A_W.PDF"],["HVAC School: Beware ghost voltage (a bad splice under load)","https://hvacrschool.com/beware-ghost-voltage"],["HVAC School: Using your volt meter as a voltage drop detector","https://www.hvacrschool.com/using-your-volt-meter-as-a-voltage-drop-detector"],["Carrier 38TXA: electrical data (187 to 253 V, RLA, LRA)","https://www.manualslib.com/manual/752282/Carrier-38txa.html?page=7"],["Carrier 24/25-1SM service manual (contactor coil 20 to 30 V, discharging a capacitor)","https://www.shareddocs.com/hvac/docs/1009/Public/0C/24-25-1SM.pdf"],["Copeland ZR38K-PFV compressor (RLA, LRA, run capacitor)","https://resource.gemaire.com/is/content/Watscocom/Gemaire/copeland_zr38k-pfv_article_15266021057495219_en_ss.pdf?fmt=pdf"]]};
})();
