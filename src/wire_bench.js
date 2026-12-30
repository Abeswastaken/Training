/* ============ WIRING BOARD: the bench ============
 BN=mkBench($,S,h) turns a board into something to work on: the picture of the board and its ladder diagram, the meter with two leads and a clamp, wires to run and to pull off,
 the card of a part. The Wiring Board page has one bench, a lesson one in every place where there is something to do.
 $(name)  gives the elements of this bench: board wrap ladder wrapL box say bar power views tools spots undo big mtr lcd knob leads mtrS hint tell reads sheet sheetT sheetB sheetX
 S        its state, which the page may use as well: view "board" | "sheet" the connection diagram | "ladder" | "both", tool "wire" | "meter", paused, speed, card, ctab
 h        what the page decides. at() has to be there, the others have a default:
  at()        what is on the bench: {B the board, reads [] readings written down, acts [] everything that was done, log [] what happened, undo [], room the space a board will need}
  joins() own() breaks()   wires can be joined, parts can be moved and taken away, faults can be put in     power() there is a button for the power
  quiet()     a test: the meter's number stands without an explanation, nothing is lit up that only a tool can tell       notes() readings are written down now
  settable(p) the settings that may be changed: null for all of them, or a list of their keys
  low             how small a phone may draw the whole board (0.6 of its size). Below that it shows a piece of it       hintNow() another text for the line under the board, as long as it gives one
  spot() spots()  the piece of the board a small screen shows first, the pieces to jump to (null: no such buttons)      box() fit() the space of a board of your own, and what to do when it grows
  wide() height() a screen with room for the whole board, the most a board may be high
  tell(B) reads(B) the sentence and the numbers under the board         meter(r) a meter that doesn't read right      meterOn() there is a meter at all
  acted(a) changed() tuned() noted(e) logged() viewed() panel() place() live() paused(on)   told when something was done, wires or parts changed, a setting changed, a reading or news came in, ...
  tap(h,v)    a press on the board that the page takes for itself: true when it has      hit() what a press looks for first: {terms:true} | {wires:true} | null
  mkLad       another drawing in place of the ladder diagram, with the same calls (tph_lad.js)
  mkView      another picture in place of the two: a drawing that lays itself out for the width there is (lad_view.js). With it come
    knob(p,u,V) is there something to switch or to push at this spot: the number of the way to flip it, or -1       grab(h,u,V) something that can be dragged from here: null, or {start() move(u) drop(u) cancel()}
    ptName(key) wName(w) wTitle(w)  what a point and a piece of line are called       mean(r,fn) what a reading says       look(p) what one sees of a part now       hint(two) the line under the meter
    seeCard(el)  brings an open card into sight on a wide screen, when the page has a way of its own to do that
    cardTop(p) cardTab(p) cardOwn(p)  a picture over the text of a card, [key,name,html] in place of the list of its wires, what one may do to a part of one's own       tool(k) the tool has changed       still() nothing can be worked now: it is a drawing on paper       named(p,v,el) a name is typed in
  ref()       another board for the two diagrams: the way it should be wired, like the sheet on the door of a unit that somebody has mixed up. It has the same parts, and a press on a part or a terminal means that of the machine
  id stack    letters before the ids of a bench when a page has several; both pictures stand one under the other
 U holds what both pictures show: the part or wire that is chosen, the two leads and the clamp of the meter, the marks. U.pull: the next wire that is pressed comes off (lad_bench.js). Each picture has its own zoom (board_kit.js).
 A press is worked out from its place on the board, never from what lies under the finger, so it counts however often the picture is redrawn.
 Everything a learner does to a board goes through act() */
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const nfmt=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,","),cap1st=s=>s?s[0].toUpperCase()+s.slice(1):"";
const touch=()=>matchMedia("(pointer:coarse)").matches;
/* a number stays on the line of its unit, and the two numbers of a contact (21-22) stay together: only in the text, never inside a tag */
const nb=h=>h.replace(/(^|>)[^<]+/g,t=>t.replace(/(\d) (?=(?:%|V|A|Ω|kΩ|MΩ|ohms?|µF|mA|µA|W|kW|VA|kVA|psig?|°F|s|min|hp|HP|rpm|Hz|ft|lb|cfm)(?![A-Za-z]))/g,"$1\u00a0").replace(/\b([Ll]ines?) (?=\d)/g,"$1\u00a0").replace(/\b(\d\d)-(?=\d\d\b)/g,"$1-\u2060"));
const put=(el,s)=>{if(el&&el._s!==s){el._s=s;el.innerHTML=nb(s)}};
/* a text that changes while things run keeps the height of its longest version: nothing below it moves away from under a finger */
const keepH=el=>{const h=el.offsetHeight;if(h>(el._h||0)){el._h=h;el.style.boxSizing="border-box";el.style.minHeight=h+"px"}};
const ptKey=(B,s)=>{const [k,t]=s.split(".");return tkey(B.key(k).id,t)};
/* ---------- names ---------- */
/* what a point is called: "Contactor T1", "the loose end of the black wire" */
const PNAME={SH:"bare metal",P1:"top of fuse 1",P2:"top of fuse 2",K1:"capacitor, left tab",K2:"capacitor, right tab"};
const tName=(p,t)=>{const q=termsOf(p).find(r=>r[0]===t),own=T[p.type].tn&&T[p.type].tn[t];if(!q)return "";if(own)return own;if(PNAME[t]&&q[4]==="p")return PNAME[t];const l=q[3];if(p.st.mix)return "terminal "+p.st.mix[t];if(l==="coil")return t==="A"?"coil, left":"coil, right";if(l==="yellow"||l==="red"&&p.type==="zv")return l+" "+t.slice(1);if(!l)return t.replace("b"," below");return ({"brn/wht":"brown/white"})[l]||(p.type==="ifc"&&/^N\d/.test(t)?"N":l)};
const pName=p=>esc(p.label||T[p.type].short||T[p.type].name);
/* ---------- the face of the meter ---------- */
/* digits of a liquid crystal display, the dark ones faintly in the background */
const SEGS={a:"M1.2 0H10.8L8.4 2.6H3.6Z",b:"M12 1V10.2L10.7 11L9.3 9.6V3.6Z",c:"M12 11.8V21L9.3 18.4V12.4L10.7 11Z",d:"M1.2 22H10.8L8.4 19.4H3.6Z",e:"M0 11.8V21L2.7 18.4V12.4L1.3 11Z",f:"M0 1V10.2L1.3 11L2.7 9.6V3.6Z",g:"M2 11L3.5 9.7H8.5L10 11L8.5 12.3H3.5Z"},
 CHAR={0:"abcdef",1:"bc",2:"abged",3:"abgcd",4:"fgbc",5:"afgcd",6:"afgedc",7:"abc",8:"abcdefg",9:"abcdfg","-":"g",O:"abcdef",L:"fed"," ":""};
function lcdDigits(s){let x=0,g="";const cells=[];for(const c of s){if(c==="."){cells[cells.length-1].dot=true;continue}cells.push({c})}while(cells.length<4)cells.unshift({c:" "});
 cells.forEach(k=>{g+=`<g transform="translate(${x} 0)"><path d="${Object.values(SEGS).join("")}" opacity=".06"/><path d="${[...CHAR[k.c]||""].map(q=>SEGS[q]).join("")}"/>${k.dot?`<path d="M13.4 19.4h2.9v2.6h-2.9z"/>`:""}</g>`;x+=17.4});return `<svg viewBox="-3 -1 ${(x+1).toFixed(1)} 24" aria-hidden="true"><g transform="skewX(-6)">${g}</g></svg>`}
const KNOB_A={v:-66,o:-22,a:22,c:66};
/* where the knob points: a meter with more functions has them closer together */
const knobAng=(l,fn)=>l.every(k=>k in KNOB_A)?[Object.values(KNOB_A),KNOB_A[fn]]:(a=>[a,a[l.indexOf(fn)]])(l.map((_,i)=>l.length>1?-112+224/(l.length-1)*i:0));
const readList=(l,how="Choose Volts, Ohms, Amps or µF on the meter and tap two terminals.")=>`<div class="nbB" tabindex="0" role="region" aria-label="What you measured">${l.length?`<ol class="nb">${l.slice(-30).reverse().map(r=>`<li><span>${r.n}</span><b>${r.s}</b></li>`).join("")}</ol>`:`<p class="pnS">Nothing yet. ${touch()?how:how.replace(/\btap\b/g,"click")}</p>`}</div>`;
/* what the label of a capacitor says, and what is left of it */
const capSay=(p,a,b,x)=>{const s=p.st,on=(q,w)=>[a,b].includes(q)&&[a,b].includes(w),n=p.type==="cap"?on("C","HERM")?s.uh:on("C","FAN")?s.uf:0:p.type==="cap1"?s.uf:0,m=v=>num(v);if(p.type==="scap")return `The label says 88-106 µF: this one is <b>${x>=88&&x<=106?"good":"weak"}</b>.`;return n?`The label says ${n} µF ±6%, so ${m(n*.94)} to ${m(n*1.06)} µF. This one is <b>${x>=n*.94&&x<=n*1.06?"good":"weak"}</b>.`:""};
const anyLive=(B,k)=>{if(B.between(k,null)>8)return true;return B.parts.some(p=>["xfmr","xfmr1"].includes(p.type)&&(B.between(k,tkey(p.id,"C"))>8||B.between(k,tkey(p.id,"R"))>8)||T[p.type].ctl&&T[p.type].ctl.some(t=>B.between(k,tkey(p.id,t))>8))};
/* ---------- the line and the numbers under a board nobody described: what its relays, motors and loads do ---------- */
const tellAuto=B=>{const o=[],on=isOn(B);if(!mains(B).length)return B.parts.length?"There is no power on this board yet. Add a breaker panel.":"";if(!on)return "The power is off.";
 B.parts.forEach(p=>{const s=p.st,n=pName(p),f=T[p.type].sum;if(f){const q=f(p,B,n);if(q)o.push(q)}else if(p.type==="cont"||p.type==="relay")o.push([0,`${n} is <b>${s.in||s.weld||s.push?"pulled in":"out"}</b>`]);else if(["comp","cfan","blower"].includes(p.type))o.push([1,`${n} ${s.hum?"<b>hums and doesn't turn</b>":Math.abs(s.w)>.45?"runs":"is off"}`]);else if(["efan","pump","inducer"].includes(p.type))o.push([1,`${n} ${s.w>.5?"runs":"is off"}`]);else if(p.type==="lamp")o.push([1,`${n} is ${T.lamp.vis(p)}`]);else if(p.type==="strip"||p.type==="dheat")o.push([1,`${n} is ${s.on?"hot":"cold"}`])});
 return o.sort((a,b)=>a[0]-b[0]).slice(0,5).map(q=>q[1]+".").join(" ")||"The power is on."};
const readsAuto=B=>{const o=[];const s=mains(B)[0];if(s){const v=s.type==="panel1"?B.v(s,"H","N"):B.v(s,"L1","L2");o.push(["Supply",vlt(v)])}B.ofType("xfmr").concat(B.ofType("xfmr1")).slice(0,1).forEach(p=>o.push(["24 V side",vlt(B.v(p,"R","C"))]));B.parts.forEach(p=>{const f=T[p.type].val;if(f)o.push(...f(p,B,pName(p)))});
 B.parts.filter(p=>p.type==="cont"||p.type==="relay").slice(0,2).forEach(p=>o.push([pName(p)+" coil",vlt(p.type==="cont"?B.v(p,"A1","A2"):B.v(p,"A","B"))]));B.parts.forEach(p=>{const i=p.type==="comp"||p.type==="cfan"?ampsOf(B,p):p.type==="blower"?B.iOf(p,"ol"):["efan","pump","inducer"].includes(p.type)?B.iOf(p,"m"):["strip","dheat","lamp"].includes(p.type)?B.iOf(p,"h"):null;if(i!=null)o.push([pName(p),amp(i)])});return o.slice(0,6)};
const ampsOf=(B,p)=>{const e=B.el(p,"m");return e?cx.abs(cx.add(e.I,e.I2||[0,0])):0};
/* ---------- the parts of a card ---------- */
const segB=(name,opts,cur,data)=>`<div class="opts" role="group" aria-label="${name}">${opts.map(([v,s],i)=>`<button class="btn sm" ${data} data-i="${i}" aria-pressed="${cur===v}">${s}</button>`).join("")}</div>`;
/* a setting: [key, name, a list of values or [from,to,step,unit], unit of the list or how a value is written] */
const isNum=s=>Array.isArray(s[2])&&s[2].length===4&&typeof s[2][0]==="number"&&typeof s[2][3]==="string",valTxt=(s,v)=>typeof s[3]==="function"?s[3](v):isNum(s)?(v<0?"−":"")+Math.abs(v)+(s[2][3]==="°F"?"°F":" "+s[2][3]):s[3]?`${v} ${s[3]}`:String(v);
const setDef=(p,k)=>(T[p.type].set||[]).find(q=>q[0]===k);
/* something the board itself has burnt out: a new one, with the same settings */
const gone=p=>p.st.burnt||p.st.burst||(p.type==="lamp"||p.type==="hsi")&&p.st.open;
function renew(B,p){const h=T[p.type].init();(T[p.type].set||[]).forEach(s=>{if(s[0]in p.st)h[s[0]]=p.st[s[0]]});p.st=h;B.changed()}
const lookTxt=p=>{const v=T[p.type].vis?T[p.type].vis(p):"";return v?`Now: ${v}.`:""};
/* the faults a part can have, and whether it has that one now */
const isF=(p,f)=>Object.keys(f[1]).every(k=>p.st[k]===f[1][k]),everyF=p=>{const f=(CARD[p.type]||{}).faults;return typeof f==="function"?f(p):f||[]};
/* the buttons of a station */
const BTN={start:"START",stop:"STOP",fwd:"FORWARD",rev:"REVERSE"};
/* parts with a knob or a dial: it stays at the top of the card */
const DIAL=/^(tstat|tstathp|boxstat|lpc|aqua)$/;
const FLIPT={panel:["Switch the breaker on","Switch the breaker off"],panel1:["Switch the breaker on","Switch the breaker off"],disc:["Push it in","Pull it out"],fdisc:["Switch it on","Switch it off"],door:["Put the door back on","Take the door off"],toggle:["Switch it on","Switch it off"]};
/* ---------- wires and handles ---------- */
/* its color: the one that is on this point already, otherwise the usual one for the terminal */
const TCOL={L1:"bk",L3:"bk",H:"bk",L2:"rd",L4:"rd",N:"wh",G:"gn",R:"rd",C:"bl",Y:"ye",W:"wh",W2:"wh",O:"or",T1:"bk",T2:"rd",WH:"wh",BK:"bk",BN:"br",S:"bl",HERM:"bl",FAN:"br","240":"bk","208":"rd",COM:"bk"};
const colorFor=(B,a,at,b,bt)=>{const n=B.nets().net,f=(p,t)=>{const k=n.get(tkey(p.id,t)),w=B.wires.find(q=>!q.off&&(n.get(tkey(q.a.p,q.a.t))===k));return w&&w.c},g=(p,t)=>T[p.type].col?T[p.type].col(p,t,B):p.type==="comp"&&t==="C"?"bk":p.type==="cap"&&t==="C"?"rd":p.type==="fan"||p.type==="tstat"&&t==="G"?"gn":/^(panel|panel1|panel2)$/.test(p.type)&&t==="G"?"gn":TCOL[t],r=p=>/^panel/.test(p.type)?0:/^(xfmr|cpt)/.test(p.type)?1:/^tstat/.test(p.type)?2:3;
 const [p,t,q,u]=r(a)<=r(b)?[a,at,b,bt]:[b,bt,a,at];return f(a,at)||f(b,bt)||g(p,t)||g(q,u)||"bk"};
/* the handle of a switch, in units of the part. A press there throws it, anywhere else it opens the card */
const KNOB={panel:[[30,20,72,76]],panel2:[[18,20,66,76],[90,20,66,76]],panel1:[[14,14,58,76]],disc:[[14,22,72,86]],fdisc:[[13,22,80,52]],door:[[14,-6,52,50]],toggle:[[18,10,44,54]],start:[[16,10,48,50]],stop:[[16,10,48,50]]};
const knobAt=(p,u)=>{const l=KNOB[p.type];return l?l.findIndex(([x,y,w,h])=>u.x>=p.x+x&&u.x<=p.x+x+w&&u.y>=p.y+y&&u.y<=p.y+y+h):-1};
const snap10=v=>Math.round(v/10)*10;

/* the benches of this page. The one that was used last gets the keys */
const BENCHES=[];
function mkBench($,S,h){
const H={joins:()=>false,own:()=>false,power:()=>true,breaks:()=>false,quiet:()=>false,notes:()=>!!h.at().reads,settable:()=>null,spot:()=>null,spots:()=>null,box:null,wide:()=>innerWidth>=1000,busy:()=>false,tell:tellAuto,reads:readsAuto,meter:r=>r,meterOn:()=>true,tap:()=>false,hit:()=>null,id:""};
["acted","changed","tuned","noted","logged","viewed","panel","place","live","paused","bar","tool"].forEach(k=>{H[k]=()=>{}});Object.assign(H,h);
const U={sel:null,from:null,ghost:null,marks:[],probes:{},lift:null,clamp:null,lit:null,edit:false,hid:false,live:true},MT={fn:"v",next:"a",wrap:1};
const VB=h.mkView?h.mkView($("board")):mkWView($("board")),VL=h.mkView?null:(h.mkLad||mkLView)($("ladder")),VS=VL?[VB,VL]:[VB],M=()=>H.at(),BD=()=>M().B,wide=()=>H.wide();
const say=(s,kind,act)=>BK.say(s,kind,act,$("say")),hush=()=>{$("say").hidden=true},joins=()=>H.joins(),paper=()=>!!H.ref&&S.view!=="board",tooled=()=>joins()&&S.tool==="wire",wiring=()=>tooled()&&!paper();
const onto=v=>H.ref&&(v===VL||S.view==="sheet")?H.ref():BD();

/* ---------- the two pictures of the board ---------- */
const shown=()=>S.view==="both"?VS:[S.view==="ladder"?VL:VB];
const paint=f=>shown().forEach(v=>{Object.assign(v,U);v.mt=isCl()?"cl":"ld";v.paint(f)});
const sync=all=>{VS.forEach(v=>{Object.assign(v,U);v.sync(all)})};
/* another board. keepLeads: the same system again, so the leads stay where they are */
function use(B,keepLeads){if(!B.V)B.tick(.01);Object.assign(U,{sel:null,from:null,ghost:null,marks:[],lift:null,lit:null,pull:false});if(!keepLeads){U.probes={};U.clamp=null;MT.next="a"}VS.forEach(v=>{v.edit=U.edit;v.hid=U.hid;v.use(H.ref?onto(v):B);Object.assign(v,U)});paint(true)}
const isBig=()=>$("drawing").classList.contains("big");
const boardH=v=>{if(H.height&&!isBig())return H.height(v);const h=id=>$(id).offsetParent?$(id).offsetHeight:0;if(isBig())return innerHeight-h("bar")-(wide()||innerWidth>innerHeight?h("mtr")+h("mtrS"):h("mtr"))-h("hint");const top=$("box").getBoundingClientRect().top+scrollY;return wide()?Math.max(400,innerHeight-Math.min(top,240)-156):Math.max(270,Math.min(innerHeight*.5,460))};
const zo=v=>({min:.3,max:2.6,maxH:()=>boardH(v),pinch:()=>letGo()}),ZB=BK.zoomer($("wrap"),$("board"),zo(VB)),ZL=VL&&BK.zoomer($("wrapL"),$("ladder"),zo(VL));
VB.Z=ZB;VB.wrap=$("wrap");if(VL){VL.Z=ZL;VL.wrap=$("wrapL")}
/* a board that is still to be wired keeps the room its last wire will need */
const roomFor=(B,finish)=>{const C=B.clone();finish(C);VB.use(C);return VB.box(18)};
const around=(a,b)=>{if(!b)return a;const x=Math.min(a.x,b.x),y=Math.min(a.y,b.y);return {x,y,w:Math.max(a.x+a.w,b.x+b.w)-x,h:Math.max(a.y+a.h,b.y+b.h)-y}};
/* all of it on a wide screen as long as it can be read, a readable piece of it on a small one. spot: [x,y,w,h] of the board */
function frame(spot){shown().forEach(v=>{if(v.measure)return fitDoc(v);const mh=boardH(v);const z=v.Z,w=v.wrap,lad=v===VL,b=lad?v.box(16):(H.box&&H.box())||around(v.box(18),M().room);w.style.height="";z.setBox(b);
  const fw=w.clientWidth/b.w,f=z.fitScale(),low=lad?wide()||isBig()?Math.min(fw,1):H.stack?.55:.85:wide()||isBig()?Math.min(fw,.7):H.low||.6,sp=lad?null:spot;
  if(f>=low){w.style.height=Math.round(isBig()?mh:Math.min(mh,b.h*f))+"px";z.toFit()}
  else{const s=lad?wide()||isBig()?low:Math.max(.85,Math.min(1,fw)):wide()?low:sp?Math.min(1.05,Math.max(.62,w.clientWidth/sp[2])):.7,all=b.h*s;
   /* a board that is only a little too high shows whole, so a finger on it scrolls the page */
   w.style.height=Math.round(isBig()?mh:all<mh*1.2?all:wide()||!sp?mh:Math.min(mh,Math.max(330,sp[3]*s)))+"px";
   if(sp)z.show({x:sp[0],y:sp[1],w:sp[2],h:sp[3]},s);else{z.zoom(s);w.scrollLeft=w.scrollTop=0}}
  v.setView(b)})}
/* a drawing that lays itself out: as wide as there is room, and as high as it gets. Over the whole window it scrolls by itself */
function fitDoc(v,keep){const w=v.wrap,Z=v.Z,s=Z.s,big1=isBig();if(!w.clientWidth)return;v.measure(w.clientWidth,H.height?H.height(v):big1?boardH(v):innerHeight-250);const b=v.box();Z.setBox(b);if(keep&&!Z.isFit){Z.zoom(s)}else{const fw=w.clientWidth/b.w;/* on the whole screen it grows until it fills it, but no word gets larger than one and a half times */Z.s=big1?Math.max(Math.min(1,fw),Math.min(1.5,fw,boardH(v)/b.h)):Math.min(1,fw);Z.setBox(b);Z.isFit=true;w.scrollLeft=0}w.style.height=Math.round(big1?boardH(v):Math.min(b.h*Z.s,H.maxHigh?H.maxHigh(v):1e9))+"px";v.setView(b)}
function setView(k){if(!VL)return;if(k==="both"&&!H.stack&&!(isBig()&&innerWidth>=1200))k="board";const was=S.view,flat=v=>v==="board"||v==="sheet";S.view=k;VB.wrap.hidden=k==="ladder";VL.wrap.hidden=flat(k);$("box").classList.toggle("two",k==="both");
 if(H.ref){closeCard();Object.assign(U,{marks:[],from:null,ghost:null,lit:null,edit:wiring()});VS.forEach(v=>{v.use(onto(v));Object.assign(v,U)})}VB.setPaper(k==="sheet"?0:1);
 /* the board and its connection diagram lie on top of each other: the zoom and an open card stay */
 if(!(flat(k)&&flat(was))){closeCard();frame(flat(k)?H.spot():null)}paint(true);bar();hintLine();H.viewed()}
/* the board over the whole window, and back */
function big(on){document.body.classList.toggle("big",on);$("drawing").classList.toggle("big",on);$("big").setAttribute("aria-pressed",on);$("big").textContent=on?"Back to the page":"Enlarge";H.place();if(!on&&S.view==="both")return setView("board");frame(on?null:H.spot());bar()}
/* a wire that was added may run outside of what shows */
function grow(){if(VB.measure)return fitDoc(VB,true);if(H.own())return H.fit();const b=VB.box(18),z=ZB.box,x=Math.min(b.x,z.x),y=Math.min(b.y,z.y),w=Math.max(b.x+b.w,z.x+z.w)-x,h=Math.max(b.y+b.h,z.y+z.h)-y;if(w<=z.w&&h<=z.h)return;
 const fit=ZB.isFit;ZB.setBox({x,y,w,h});VB.setView(ZB.box);if(fit)ZB.toFit();else{VB.wrap.scrollLeft+=(z.x-x)*ZB.s;VB.wrap.scrollTop+=(z.y-y)*ZB.s}}
/* parts or wires have changed */
function redraw(){leadsOff();sync(false);if(S.view!=="ladder")grow();if(VL&&!VL.wrap.hidden){const s=ZL.s;ZL.setBox(VL.box(16));VL.setView(ZL.box);if(ZL.isFit)ZL.toFit();else ZL.zoom(s)}H.changed();live()}
function letGo(){if(dn){clearDrag();dn=null}}

/* ---------- show the board that is on the bench ---------- */
function show(o={}){U.edit=wiring();U.hid=!!H.quiet();use(BD(),o.stay);if(!o.stay)frame(o.spot===undefined?H.spot():o.spot);closeCard();freeH("mtrS");meterShow();hintLine();bar();H.panel();strip(true);live()}
function hintLine(){if(!$("hint"))return;if(H.hint){$("hint").innerHTML=H.hint(!!(U.probes.a&&U.probes.b));return}const own=H.hintNow&&H.hintNow();if(own){$("hint").textContent=own;return}const am=isCl(),tap=touch()?"Tap":"Click",z=wide()?"":" Two fingers zoom.";if(paper()&&tooled()){$("hint").textContent=`This is the sheet on the door, not the machine. ${tap} a line to see where it goes. Wires are moved on the board.${z}`;return}if(!tooled()&&!H.meterOn()){$("hint").textContent=`${tap} a part or a wire to look at it, a handle to switch it.${z}`;return}
 if(wiring()&&S.view==="ladder"&&VL){$("hint").textContent=`This drawing follows your wires by itself. ${tap} a part to look at it. Wires are moved on the board.${z}`;return}
 const two=U.probes.a&&U.probes.b,meas=!H.quiet()&&(am?!U.clamp:!two)?"":am?`${tap} a wire to close the clamp around it, the same wire again to look at it. `:two?`${tap} a terminal to put the ${MT.next==="a"?"black":"red"} lead on it, or drag a lead there. `:`${tap} two terminals to measure between them. `;/* the line under the meter says how to start, unless it has to keep quiet */
 $("hint").textContent=(wiring()?touch()?"Tap a terminal, then the one it goes to. Tap a wire to change it or take it off, a part to look at it."+(H.own()?" Drag a part to move it.":""):"Drag from one terminal to another, or click one and then the other. Click a wire to change it or take it off, a part to look at it."+(H.own()?" Drag a part to move it.":"")
  :`${meas}${tap} ${am?"a part":"a wire or a part"} to look at it${H.breaks()?", change it or break it":""}${S.view==="ladder"&&VL?"":", a handle to switch it"}.`)+z}
function bar(){const B=BD(),k=H.spots(),l=S.view==="ladder"?VL.spots():k||[];$("spots").innerHTML=l.length>1||k?`<button class="btn sm" data-a="spot">Whole ${S.view==="ladder"?"diagram":"board"}</button>`+l.map((z,i)=>`<button class="btn sm" data-a="spot" data-i="${i}">${z[0]}</button>`).join(""):"";
 $("undo").hidden=!joins();$("undo").disabled=!(M().undo||[]).length;$("tools").hidden=!joins();$("tools").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.tool===S.tool));
 if($("views")){$("vBoth").hidden=!(isBig()&&innerWidth>=1200);$("views").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===S.view))}H.bar();$("power").hidden=!mains(B).length||!H.power();powerLabel()}

/* ---------- power ---------- */
let pwWas=null;function powerLabel(){const on=isOn(BD());if(on===pwWas)return;pwWas=on;const b=$("power");b.textContent=on?"Power off":"Power on";b.setAttribute("aria-pressed",!on);b.classList.toggle("red",on)}
/* volts to ground at a point, or at either end of a wire: more than 30 V is nothing to put your fingers on */
const danger=(...keys)=>Math.max(0,...keys.map(k=>BD().between(k,null)));
const wEnds=w=>[w.off==="a"?"~"+w.id:tkey(w.a.p,w.a.t),w.off==="b"?"~"+w.id:tkey(w.b.p,w.b.t),tkey(w.a.p,w.a.t),tkey(w.b.p,w.b.t)];
function dead(...keys){const v=danger(...keys);if(v<30)return true;say(`This is live: <b>${Math.round(v)} V</b> to ground. Switch the power off before you touch it.`,"bad",{t:"Power off",f:()=>act({k:"power",v:false})});return false}

/* ---------- what a learner does to a board ---------- */
function act(a){const B=BD();const m=M();if(m.acts)m.acts.push({t:B.simT,a});doTo(B,a);if(S.paused&&a.k!=="set")pause(false);H.acted(a);if(a.k==="off"||a.k==="on"){leadsOff();sync(false)}paint(true);powerLabel();live()}

/* ---------- the meter ---------- */
const ptName=key=>{const B=BD();if(H.ptName)return H.ptName(key);if(key[0]==="~"){const w=B.wires.find(x=>x.id===key.slice(1));return w?`loose end of the ${WCOL[w.c][0]} wire`:"?"}const [id,t]=key.split(":"),p=B.byId(id);return p?`${pName(p)} ${tName(p,t)}`:"?"};
/* leads and clamp come off when what they sat on is gone */
function leadsOff(){const B=BD(),N=B.nets().net;["a","b"].forEach(k=>{if(U.probes[k]&&!N.has(U.probes[k])){delete U.probes[k];MT.next=k}});if(U.clamp&&!B.wires.some(w=>w.id===U.clamp.w))U.clamp=null}
/* the clamp: it goes around a wire, the other functions have two leads */
const isCl=()=>!!MF[MT.fn].cl,target=()=>isCl()?{w:U.clamp&&U.clamp.w,wrap:MT.fn==="a"?MT.wrap:1}:MF[MT.fn].at?MF[MT.fn].at(MT,U):{a:U.probes.a,b:U.probes.b};
/* what it reads right now */
const readNow=()=>H.meter(readOn(BD(),MT.fn,target()));
/* the face of the meter: called when a lead, the dial or the board has changed */
let lcdWas="";function lcd(){const r=readNow(),s=[r.n,r.u,r.sub,MT.fn,r.bad].join("|");if(s!==lcdWas){lcdWas=s;$("lcd").innerHTML=`<span class="lcdM">${MF[MT.fn].m}${r.bad==="live"?`<b>LIVE</b>`:r.sub?`<i>${r.sub}</i>`:""}</span>${lcdDigits(r.n.replace("−","-"))}<span class="lcdU">${r.u}</span>`;$("lcd").setAttribute("aria-label",r.bad==="live"?"Live circuit":`${r.n} ${r.u}${r.sub?", "+r.sub:""}`)}
 const t=meaning(r);if($("mtrS")._s!==t){$("mtrS")._s=t;$("mtrS").innerHTML=nb(t);$("mtrS").hidden=!t;keepH($("mtrS"))}return r}
function meterShow(){const on=!tooled()&&H.meterOn();if(on)hintLine();$("mtr").hidden=!on;$("mtrS").hidden=!on||!$("mtrS")._s;$("mtr").querySelectorAll("[data-fn]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.fn===MT.fn));
 const [kA,kN]=knobAng([...$("mtr").querySelectorAll("[data-fn]")].map(b=>b.dataset.fn),MT.fn);
 $("knob").innerHTML=`<circle r="31" fill="#14181a"/><circle r="29" fill="url(#r_blackF)"/>${kA.map(a=>`<path d="M0 -27V-23" transform="rotate(${a})" stroke="#e8ecee" stroke-width="2"/>`).join("")}<g transform="rotate(${kN})"><circle r="19" fill="#2b3136" stroke="#0b0d0f" stroke-width="1.5"/><path d="M-7 -17Q0 -21 7 -17V15Q0 20 -7 15Z" fill="#3d454b" stroke="#0b0d0f" stroke-width="1"/><path d="M0 -17V-6" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`;
 const chip=(k,n)=>`<button class="lead ${k==="a"?"bk":"rd"}" data-lead="${k}" aria-pressed="${MT.next===k}"><i></i><span>${U.probes[k]?ptName(U.probes[k]):`${n} lead`}</span></button>`;
 const w=U.clamp&&BD().wires.find(x=>x.id===U.clamp.w);
 $("leads").innerHTML=isCl()?`<div class="lead cl"><i></i><span>${w?wName(w):`Clamp: ${touch()?"tap":"click"} a wire`}</span></div>${MT.fn==="a"?`<span class="bSeg"><button data-wrap="1" aria-pressed="${MT.wrap===1}">1 turn</button><button data-wrap="10" aria-pressed="${MT.wrap===10}">10 turns</button></span>`:""}`:chip("a","Black")+chip("b","Red")+(MF[MT.fn].ui?MF[MT.fn].ui(MT,U):"");lcdWas="";if(on)lcd()}
const wName=w=>{if(H.wName)return H.wName(w);const B=BD(),a=B.byId(w.a.p),b=B.byId(w.b.p);return `${cap1st(WCOL[w.c][0])} wire, ${pName(a)} ${tName(a,w.a.t)} to ${pName(b)} ${tName(b,w.b.t)}`};
function setLead(key,k){k=k||MT.next;U.probes[k]=key;/* what a megger has found holds for the points it was on */MT.mg=null;MT.next=U.probes.a?"b":"a";U.from=null;meterShow();paint();jot()}
function setClamp(w,at){U.clamp={w:w.id,x:at.x,y:at.y};meterShow();paint();jot()}
/* a clamp on the diagram: the wire at that part that carries what the part takes */
function clampPart(p){const B=BD();let best=null,bd=1e9;const e=B.els.filter(q=>q.p===p&&q.t!=="dc"&&q.sym!=="wire").sort((a,b)=>cx.abs(b.I)-cx.abs(a.I))[0],i=e?cx.abs(e.I):0;B.wires.forEach(w=>{if(w.a.p!==p.id&&w.b.p!==p.id)return;const d=Math.abs(B.amps(w)-i);if(d<bd){bd=d;best=w}});if(best)setClamp(best,VB.mid(best.id))}
/* writes a reading down: when a lead moves, and when the number under resting leads has changed and stands still */
let jotWas=null;const rKey=o=>[MT.fn,o.a,o.b,o.w,o.wrap,o.V,o.min].join();
/* was something done since the reading k was last written down? Then the same number counts once more: it says something about the board as it is now */
const doneSince=(m,k)=>{const l=m.acts||[];for(let i=l.length-1;i>=0;i--){if(l[i].a)return true;if(l[i].r.k===k)return false}return false};
/* it still reads the same, n: the numbers as they are now. No new line for that, but a call keeps until when it stood there: 0 V right after the power came on proves little, 0 V ten seconds later a lot */
const stillSo=(m,k,n)=>{const l=m.acts||[];for(let i=l.length-1;i>=0&&!l[i].a;i--)if(l[i].r.k===k){l[i].z={t:BD().simT,r:{...l[i].r,...n}};return}};
function jot(quiet){const m=M();if(!m.reads||!H.notes())return;const o=target(),r=readNow();if(r.x===undefined&&!r.bad||!isCl()&&o.a===o.b)return;/* an exercise that changes its board under way says so beside every reading that follows */const mk=m.t&&m.t.mark?m.t.mark():"",k=rKey(o)+mk,last=[...m.reads].reverse().find(q=>q.k===k),s=r.bad==="live"?"live":r.bad==="par"?"can't read: still connected":r.bad==="short"?"shorted":r.n+" "+r.u+(r.sub?", "+r.sub:"");
 const near=last&&last.bad===r.bad&&(r.bad||Math.abs((last.x===Infinity?1e9:last.x)-(r.x===Infinity?1e9:r.x))<=Math.max(MF[MT.fn].step||(r.u==="A"?.15:.6),Math.abs(last.x===Infinity?0:last.x)*.03));
 const more=quiet&&near&&doneSince(m,k);
 const still=()=>stillSo(m,k,{x:r.x,y:r.y,s});
 if(quiet){if(near&&!more||!last&&!mk){if(near)still();jotWas=null;return}const j=k+Math.round((r.x===Infinity?1e9:r.x||0)*2)+r.bad;if(jotWas!==j){jotWas=j;return}jotWas=null}
 else if(near&&m.reads[m.reads.length-1]===last)return still();
 const n=(isCl()?`${o.wrap>1?"10 turns of ":""}${wName(BD().wires.find(x=>x.id===o.w))}`:`${ptName(o.a)} to ${ptName(o.b)}`)+(mk?", "+mk:""),N=BD().nets(),at=q=>q&&N.members[N.net.get(q)]||[],e={k,fn:MT.fn,o,x:r.x,y:r.y,bad:r.bad,n,s,t:BD().simT,on:isOn(BD()),A:at(o.a),B:at(o.b),w:o.w,mv:m.t&&m.t.moved};if(m.acts)m.acts.push({t:BD().simT,r:e});/* no second line for it in the notes */if(more)return;m.reads.push(e);
 H.noted(e);strip(true)}

/* what the number says about the circuit. Not during a service call: there you work it out yourself */
function meaning(r){const B=BD(),fn=MT.fn;if(r.bad==="live")return MF[fn].live||"<b>There is power here.</b> Ohms and µF need the power off. A real meter blows its fuse here, or worse.";
 if(r.bad==="par")return "Something is still connected across it. Pull its wires off to read the capacitor alone.";if(r.bad==="short")return "Both leads are on the same point.";
 if(H.quiet())return "";if(H.mean){const s=H.mean(r,fn);if(s!==undefined)return s}if(r.x===undefined)return MF[fn].idle&&U.probes.a&&U.probes.b?MF[fn].idle(MT,U):isCl()?`<span class="mut">${touch()?"Tap":"Click"} a wire to close the clamp around it.</span>`:`<span class="mut">${touch()?"Tap":"Click"} two terminals to measure between them.</span>`;
 if(fn==="a"){return MT.wrap>1&&r.x>.05?`10 turns through the jaw read 10 times as much. Divide by 10: <b>${num(r.x/10,2)} A</b>.`:r.x<.05?"No current in this wire.":"This much flows through this one wire."}
 const {a,b}=U.probes,N=B.nets().net;if(N.get(a)===N.get(b))return a===b?"Both leads are on the same point.":"Bare wire joins these two, so there is nothing between them to read.";
 const [ia,ta]=a.split(":"),[ib,tb]=b.split(":"),pa=B.byId(ia),same=pa&&ia===ib,er=/^(SH|G)$/;
 if(same&&T[pa.type].mean){const s=T[pa.type].mean(pa,ta,tb,fn,r.x,B);if(s!==undefined)return s}
 if(MF[fn].mean){const s=MF[fn].mean(r,a,b,B);if(s!==undefined)return s}
 if(same){const p=pa,isL=e=>LOADS[e.sym],E=B.els.filter(e=>e.p===p&&(e.ta===ta&&e.tb===tb||e.ta===tb&&e.tb===ta)&&e.t!=="dc"),e=E.find(q=>q.t==="sw"&&q.sym!=="wire")||E.find(q=>q.sym&&q.sym!=="wire");
  if(e&&e.t==="sw"){if(fn==="v")return e.on?B.between(a,null)>1||anyLive(B,a)?r.x>.5?`The contact is closed, but it drops ${num(r.x)} V. A good one drops next to nothing.`:"0 V: this contact is <b>closed</b>. Both sides are at the same voltage.":"0 V, but there is no power on either side. This says nothing about the contact.":r.x>5?"The full voltage is across it: this contact is <b>open</b>.":"The contact is open, but no voltage reaches it.";return r.x===Infinity?"No way through: this contact is <b>open</b>.":r.x<1?"A way through: this contact is <b>closed</b>.":"The contact is open. The meter finds a way around it, through the other parts of the circuit."}
  if(e&&isL(e)){if(fn==="v"){const nom=voltOf(p,ta)==="l"?24:p.st.v||240;return r.x>nom*.8?"The load gets its voltage. If it doesn't work now, it's the load.":r.x<1?"No voltage here, so it can't work. Look for what is open before it.":"Too little voltage for it to work properly."}
   if(fn==="o"&&r.x===Infinity)return "No way through: it is <b>burnt open</b>.";const own=e.dc!==undefined?e.dc:e.r;if(fn==="o"&&own&&r.x<own*.85)return "Too low for this part: the meter also reads what is connected next to it. Pull one wire off and measure again."}
  if(fn==="o"&&(er.test(ta)||er.test(tb)))return r.x===Infinity||r.x>1e6?"Nothing to ground: the winding's insulation is good.":r.x<1e5?"<b>A way to ground.</b> There should be none at all.":""}
 if(fn==="v"){if(r.x<1&&!anyLive(B,a)&&!anyLive(B,b))return "0 V: no power at either point.";const low=k=>{const [i,t]=k.split(":"),q=B.byId(i);return q?voltOf(q,t):null},g=k=>B.between(k,null)<1;
  if(a[0]!=="~"&&b[0]!=="~"&&low(a)&&low(b)&&low(a)!==low(b)&&!g(a)&&!g(b))return "One point is on the 24 V side, the other one isn't. Nothing joins the two, so this number means nothing.";
  if(r.x<1)return "0 V between them: right now both are at the same voltage.";
  const s=mains(B)[0],l=s&&(s.type==="panel1"?0:B.v(s,"L1","L2")),n=s&&B.v(s,s.type==="panel1"?"H":"L1","N"),x=B.parts.find(p=>p.type==="xfmr"||p.type==="xfmr1"),c=x&&B.v(x,"R","C"),y=B.parts.find(p=>T[p.type].ctl),d=y&&B.v(y,...T[y.type].ctl),is=v=>v>10&&Math.abs(r.x-v)<v*.03+.3;return is(c)?"The full 24 V stands between these two points.":is(d)&&!is(n)?"The full control voltage stands between these two points.":is(l)?"The full line voltage stands between these two points.":is(n)&&(g(a)||g(b))?"One leg to neutral or ground.":"Some of the voltage stands between these two points."}
 if(fn==="o")return r.x===Infinity?"OL: no way through between these two points.":r.x<1?"A way through, with next to no resistance.":"There is a way through. This is its resistance.";
 if(fn==="c"&&same&&capSay(pa,ta,tb,r.x))return capSay(pa,ta,tb,r.x);
 return ""}

/* ---------- undo ---------- */
function undoPut(){const m=M();(m.undo=m.undo||[]).push(BD().dump());if(m.undo.length>40)m.undo.shift();$("undo").disabled=false}
function undo(){const m=M(),u=(m.undo||[]).pop();if(!u){say("There is nothing to undo.");return}BD().load(u);U.from=U.ghost=null;closeCard();redraw();H.panel();bar()}

/* ---------- the line and the numbers under the board ---------- */
let rK="";const freeH=(...ids)=>ids.forEach(id=>{const e=$(id);if(e){e._h=0;e.style.minHeight=""}});
function strip(force){if(force)freeH("tell");put($("tell"),H.tell(BD()));keepH($("tell"));const r=H.reads(BD()),k=r.map(q=>q[0]).join("|"),el=$("reads");el.hidden=!r.length;if(force||k!==rK){rK=k;el.innerHTML=r.map(q=>`<div><span>${q[0]}</span><b></b></div>`).join("");el.style.setProperty("--rc",Math.min(6,Math.max(3,r.length)))}[...el.children].forEach((d,i)=>put(d.lastChild,r[i][1]))}
/* news from the board: a bar over it, and a line in the list of what happened. During a test only what you would hear or smell */
function news(){const B=BD(),L=M().log;let n=0;while(B.msgs.length){const [s,k]=B.msgs.shift();if(H.quiet()&&k!=="bad")continue;if(L){const o=L[L.length-1];if(!o||o.s!==s||B.simT-o.t>1)L.push({s,t:B.simT}),n++;if(L.length>40)L.shift()}say(s,k==="bad"?"bad":"")}
 if(n)H.logged()}
/* what changes by itself: the strip, the meter, the numbers on an open card */
function live(){news();strip();if(!$("mtr").hidden){lcd();jot(true)}cardLive();powerLabel();H.live()}

/* ---------- cards ---------- */
/* t: {p a part} | {w a wire} | {t title, html() a card of the page's own} */
function openCard(t){U.from=U.ghost=null;S.card=t;U.sel=t.html?null:(t.p||t.w).id;paint();const el=$("sheet");el.hidden=false;card();if(wide()){const r=el.getBoundingClientRect();if(H.seeCard)H.seeCard(el);else if(!isBig()&&(r.top<0||r.top>innerHeight-220))scrollBy({top:r.top-10,behavior:"smooth"})}else{el.scrollTop=0;document.body.style.setProperty("--sh",el.offsetHeight+"px");const b=t.p?VB.boxOf?VB.boxOf(t.p):{x:t.p.x,y:t.p.y,w:T[t.p.type].w,h:T[t.p.type].h}:null;if(b&&S.view!=="ladder")peek(b)}}
/* on a phone the card covers the lower half: the board moves so that the part stays in sight */
function peek(b){const W=VB.wrap,Z=ZB,r=$("board").getBoundingClientRect(),y=r.top+(b.y+b.h/2-Z.box.y)*Z.s,x=r.left+(b.x+b.w/2-Z.box.x)*Z.s,w=W.getBoundingClientRect();if(x<w.left+20||x>w.right-20)W.scrollLeft+=x-(w.left+w.right)/2;if(isBig()){if(y<w.top+40||y>w.bottom-40)W.scrollTop+=y-(w.top+w.bottom)/2;return}const top=innerHeight-$("sheet").offsetHeight;if(y+b.h/2*Z.s>top-10||y<40)window.scrollBy({top:y-Math.max(90,top*.45),behavior:"smooth"})}
function closeCard(){if(S.card){S.card=null;U.sel=null;paint()}$("sheet").hidden=true;$("sheetB").innerHTML=""}
function setRow(p,s){const [k,n,a]=s,v=p.st[k],id=`se-${H.id}${p.id}-${k}`,d=`data-set="${k}" data-p="${p.id}"`;
 if(!isNum(s)){const o=a.map(x=>[x,valTxt(s,x)]);return o.length<=4&&o.every(q=>q[1].length<12)?`<div class="setR"><span>${n}</span>${segB(n,o,v,d)}</div>`:`<div class="setR"><label for="${id}">${n}</label><select id="${id}" ${d}>${o.map((q,i)=>`<option value="${i}"${q[0]===v?" selected":""}>${q[1]}</option>`).join("")}</select></div>`}
 return `<div class="setR num"><label for="${id}">${n}</label><output>${valTxt(s,+v||0)}</output><span class="stp"><button class="btn sm" ${d} data-by="-1" aria-label="${n}, less">−</button><input type="range" id="${id}" ${d} min="${a[0]}" max="${a[1]}" step="${a[2]}" value="${v}"><button class="btn sm" ${d} data-by="1" aria-label="${n}, more">+</button></span></div>`}
function setTo(p,k,v,done){if(p.st[k]===v)return;if(done&&joins())undoPut();act({k:"set",p:p.id,s:k,v});H.tuned()}
/* where the wires on a terminal go */
const goesTo=(p,t)=>{const B=BD(),l=B.wiresAt(p,t).filter(w=>!(w.off==="a"&&w.a.p===p.id&&w.a.t===t||w.off==="b"&&w.b.p===p.id&&w.b.t===t));return l.map(w=>{const o=w.a.p===p.id&&w.a.t===t?w.b:w.a,q=B.byId(o.p);/* on a crowded board a wire is easier to find here than under a finger */return `<button class="wGo" data-a="wire" data-v="${w.id}"><i class="wc c-${w.c}"></i>${pName(q)} ${tName(q,o.t)}</button>`}).join(", ")};
/* the faults a part can have: which one it has now, and to give it another one */
const faultsOf=p=>everyF(p).filter(f=>!f[2]||isF(p,f)||f[2].split(" ").some(t=>BD().wiresAt(p,t).length)),faultNow=p=>faultsOf(p).findIndex(f=>isF(p,f));
function setFault(p,i){const h=T[p.type].init(),F=faultsOf(p);everyF(p).forEach(f=>Object.keys(f[1]).forEach(k=>{if(k in h)p.st[k]=h[k];else delete p.st[k]}));["burnt","trip","trip2","swell","burst"].forEach(k=>delete p.st[k]);if(p.st.ol){p.st.ol=false;p.st.h=0}if(i>=0)Object.assign(p.st,F[i][1]);BD().changed()}
function card(){const c=S.card;if(!c)return;if(c.html){$("sheetT").textContent=c.t;$("sheetB").innerHTML=nb(c.html());return}if(c.w)return wireCard(c.w);const p=c.p,t=T[p.type],C=CARD[p.type]||{},my=H.own(),quiet=H.quiet(),can=H.settable(p);$("sheetT").textContent=p.label||t.name;
 const wr=wiring(),ts=termsOf(p).filter(q=>!p.st.mix),rows=ts.map(q=>{const k=tkey(p.id,q[0]),to=goesTo(p,q[0]);
  return `<li><span class="ftL">${esc(tName(p,q[0]))}</span><span class="ftN">${to||(q[4]==="p"?"":"nothing")}</span>${wr?q[4]==="p"?"":`<button class="btn sm" data-a="from" data-t="${q[0]}">Join</button>`:isCl()?"":`<span class="ldB"><button class="btn sm" data-a="lead" data-t="${q[0]}" data-v="a" aria-label="Black lead here"><i class="bk"></i></button><button class="btn sm" data-a="lead" data-t="${q[0]}" data-v="b" aria-label="Red lead here"><i class="rd"></i></button></span>`}</li>`}).join("");
 const set=(t.set||[]).filter(s=>can===null||can.includes(s[0])),F=faultsOf(p),fi=F.length?faultNow(p):-1,say1=k=>typeof C[k]==="function"?C[k](p,BD()):C[k],src=(say1("src")||[]).map(k=>WSRC[k]).filter(Boolean),
  about=[["w","How it works"],["y","On the meter"],["f","What goes wrong"]].map(([k,h])=>C[k]?`<h4>${h}</h4><p>${say1(k)}</p>`:"").join("")+BK.learn(p.type)+`${src.length?`<details class="srcs"><summary>Sources</summary><ul>${src.map(q=>`<li><a href="${q[1]}" target="_blank" rel="noopener">${esc(q[0])}</a></li>`).join("")}</ul></details>`:""}`;
 const ops=H.still&&H.still()?"":(t.flips&&t.noOps?[]:t.flips?t.flips(p).map((q,i)=>/* it stands there already */q[2]?"":`<button class="btn sm" data-a="flipP" data-i="${i}">${q[0]}</button>`):t.flip?[`<button class="btn sm" data-a="flipP" data-i="0">${FLIPT[p.type]?FLIPT[p.type][p.st.on===undefined?p.st.in?1:0:p.st.on?1:0]:"Switch it"}</button>`]:[]).concat(t.btn?t.btn.map(b=>`<button class="btn sm" data-a="pushP" data-v="${b}">Press ${BTN[b]}</button>`).concat(t.btn.map(b=>`<button class="btn sm" data-a="keepP" data-v="${b}">${p.st.keep===b?`Let go of ${BTN[b]}`:`Keep ${BTN[b]} pressed`}</button>`)):t.hold?[p.st.in?"":`<button class="btn sm" data-a="pushP">Press it</button>`,`<button class="btn sm" data-a="keepP">${p.st.in?"Let go":"Keep it pressed"}</button>`]:[]).concat((t.do||[]).map((q,i)=>q[2]&&!q[2](p)?"":`<button class="btn sm" data-a="doP" data-i="${i}">${q[0]}</button>`)).concat(!quiet&&gone(p)?[`<button class="btn sm" data-a="newP">Put in a new one</button>`]:[]).join("");
 const now=set.length&&DIAL.test(p.type)?set.map(s=>setRow(p,s)).join(""):"",own=(set.length&&!now?set.map(s=>setRow(p,s)).join(""):"")+(my&&!H.cardOwn?`<div class="setR"><label for="${H.id}cName">Name</label><input id="${H.id}cName" data-name maxlength="40" value="${esc(p.label)}"></div>`:""),
  brk=H.breaks()&&F.length?`${own?"<h4>Break it</h4>":""}<div class="opts col">${[["Works as it should"],...F].map((f,i)=>`<button class="btn sm" data-a="fault" data-i="${i-1}" aria-pressed="${fi===i-1}">${f[0]}</button>`).join("")}</div>`:"",
  tabs=[["how","How it works",about],H.cardTab?H.cardTab(p)||["","",""]:["wires","Wires",rows?`<ul class="ft">${rows}</ul>`:""],["change",!brk?"Change it":own?"Change or break it":"Break it",own+brk]].filter(q=>q[2]),want=S.ctab||(quiet||wr?"wires":"how"),tab=tabs.find(q=>q[0]===want)||tabs[0];
 $("sheetB").innerHTML=nb(`${H.cardTop?H.cardTop(p):""}<p>${say1("s")||esc(t.name)+"."}</p><p class="cLook"></p>${ops?`<div class="btns">${ops}</div>`:""}${now}
 ${H.cardOwn?H.cardOwn(p):my?`<div class="btns"><button class="btn sm" data-a="copy">One more of these</button><button class="btn sm danger" data-a="drop">Take it off the board</button></div>`:""}
 ${tabs.length>1?`<div class="tabs cTabs" role="tablist">${tabs.map(q=>`<button role="tab" data-a="ctab" data-v="${q[0]}" aria-selected="${q===tab}">${q[1]}</button>`).join("")}</div>`:""}<div class="cTab">${tab?tab[2]:""}</div>`);cardLive()}
/* a wire: where it goes, pull it off at one end, put it back, and on a board of your own its color */
function wireCard(w){const P=paper(),B=P?H.ref():BD(),a=B.byId(w.a.p),b=B.byId(w.b.p);if(!a||!b||!B.wires.includes(w))return closeCard();$("sheetT").textContent=H.wTitle?H.wTitle(w):cap1st(WCOL[w.c][0])+" wire";const ed=wiring()&&!w.lock,end=(k,p,t)=>`<li><span class="ftN">${pName(p)} ${tName(p,t)}</span>${w.off===k?`<b>pulled off</b>`:""}${w.off?w.off===k?`<button class="btn sm" data-a="wOn">Put it back</button>`:"":wiring()||P?"":`<button class="btn sm" data-a="wOff" data-v="${k}">Pull it off</button>`}</li>`;
 $("sheetB").innerHTML=`<ul class="ft two">${end("a",a,w.a.t)}${end("b",b,w.b.t)}</ul><p class="cLook"></p>
 ${ed?`<h4>Color</h4><div class="cols">${Object.keys(WCOL).map(c=>`<button data-a="color" data-v="${c}" class="colB c-${c}" aria-pressed="${w.c===c}" aria-label="${WCOL[c][0]}"></button>`).join("")}</div><div class="btns">${w.via&&w.via.length?`<button class="btn sm" data-a="straight">Lay it by itself again</button>`:""}<button class="btn sm danger" data-a="cut">Take this wire away</button></div>`:P?`<p class="pnS">That is where it has to be.</p>`:w.lock&&joins()?`<p class="pnS">This wire is given. Leave it as it is.</p>`:""}
 ${H.breaks()&&!P?`<h4>Break it</h4>${segB("Break it",[["","Good"],["open","Broken inside"],["bad","Bad splice"]],w.open?"open":w.bad?"bad":"",'data-a="wBad"')}`:""}`;cardLive()}
/* the card is drawn again when its buttons change, but never while a finger is on it: a button that is replaced loses the press */
let onSheet=false;$("sheet").addEventListener("pointerdown",()=>{onSheet=true});["pointerup","pointercancel"].forEach(n=>addEventListener(n,()=>setTimeout(()=>{onSheet=false},350)));
const cardKey=p=>{const t=T[p.type],s=p.st;return JSON.stringify([gone(p)].concat(t.flip||t.flips||t.do||t.hold?[s.on,s.on2,s.in,s.keep,s.at,s.trip,s.blown,s.wet,s.open,s.push,s.d,s.cov]:[],(t.do||[]).map(q=>!q[2]||!!q[2](p))))};
function cardLive(){const c=S.card;if(!c||c.html||$("sheet").hidden)return;const B=BD(),look=$("sheetB").querySelector(".cLook");if(c.p){put(look,H.look?H.look(c.p):lookTxt(c.p));keepH(look);const v=cardKey(c.p);if(c.v===undefined)c.v=v;else if(v!==c.v&&!onSheet&&!$("sheet").contains(document.activeElement)){c.v=v;card()}}
 else{const w=c.w;put(look,H.quiet()||wiring()||paper()?"":w.open?"It is broken inside: no way through.":w.off?"One end hangs loose.":isOn(B)?`It carries <b>${amp(B.amps(w))}</b>.`+(w.bad?" Its splice is bad and gets hot.":""):"")}}

/* ---------- running a wire ---------- */
function setFrom(p,t,quiet){closeCard();U.from={p,t,key:tkey(p.id,t)};U.ghost=null;paint();if(!quiet)say(`<b>${pName(p)} ${tName(p,t)}.</b> Now ${touch()?"tap":"click"} the terminal it goes to.`,"",{t:"Cancel",f:()=>{U.from=U.ghost=null;paint()}})}
function tryJoin(p,t){const B=BD(),f=U.from;U.from=U.ghost=null;hush();if(!f||f.p===p&&f.t===t){paint();return false}const k=tkey(p.id,t);
 if(B.netAt(f.key)===B.netAt(k)){say("These two are joined already.","");paint();return false}if(!dead(f.key,k)){paint();return false}
 undoPut();B.join(f.p,f.t,p,t,colorFor(B,f.p,f.t,p,t));redraw();H.panel();return true}
function cutWire(w){if(!dead(...wEnds(w)))return;undoPut();BD().cut(w);closeCard();redraw();H.panel()}
/* runs the tests one after the other on copies of the board, so the picture stays as it is. box: where the results go, btn: the button that started it. Gives true or false, null if the board has changed meanwhile */
let testRun=0;const stopTests=()=>{testRun++};
async function runTests(list,box,btn){const me=++testRun,base=BD().clone();closeCard();hush();U.marks=[];U.from=null;if(btn)btn.disabled=true;
 box.innerHTML=`<ul class="tst">${list.map(t=>`<li class="wait"><b>${t.t}</b><span></span></li>`).join("")}</ul>`;box.scrollIntoView({block:"nearest",behavior:"smooth"});let all=true;const li=[...box.querySelectorAll("li")];
 for(let i=0;i<list.length;i++){li[i].className="run";li[i].lastChild.textContent="Testing…";await new Promise(r=>setTimeout(r,140));if(me!==testRun)return null;let r;try{r=list[i].run(base.clone())}catch(e){r=[false,"This can't be tested the way it is wired."]}li[i].className=r[0]?"ok":"bad";li[i].lastChild.innerHTML=r[1];all=all&&r[0]}
 if(btn)btn.disabled=false;return all}
/* runs wire after wire while the learner looks on. solve(board) joins the next one, or puts the next part into its place, and returns it */
async function showMe(solve,after){const st=M(),B=BD();st.shown=true;closeCard();U.from=null;for(let i=0;i<40;i++){if(M()!==st||BD()!==B)return;const w=solve(B);if(!w)break;redraw();H.panel();U.marks=[w.a?{w:w.id,c:"ok"}:{p:w.id,c:"ok"}];paint(true);await new Promise(r=>setTimeout(r,520))}if(M()!==st||BD()!==B)return;U.marks=[];paint(true);redraw();say(typeof after==="function"?after():after,"ok")}

/* ---------- pressing and dragging on the board ---------- */
function flipP(p,i){act({k:"flip",p:p.id,i});const t=T[p.type],v=t.vis(p);say(`<b>${pName(p)}</b>: ${v}.`,"",{t:"About it",f:()=>openCard({p})});if(S.card&&S.card.p===p)card()}
/* a button is pressed for as long as a finger is on it. Whoever needs both hands for the meter can leave it pressed: from its card, or from the offer that comes when it is held for a while */
let held=null,heldT=0;/* b: which one, on a station with several */function holdOn(p,b=true){held={p,b,t:BD().simT};act({k:"in",p:p.id,v:b})}
function keepIn(p,v){act({k:T[p.type].btn?"keep":"in",p:p.id,v});if(S.card&&S.card.p===p)card()}
const holdTip=(p,b=true)=>{clearTimeout(heldT);heldT=setTimeout(()=>{if(held&&held.p===p)say(`<b>${BTN[b]||pName(p)}</b> can stay pressed, so that you have both hands free.`,"",{t:"Keep it pressed",f:()=>{if(BD().byId(p.id)===p)keepIn(p,b)}})},1300)};
/* a short press is still long enough for a relay */
function holdOff(){if(!held)return;const {p,t}=held,B=BD(),left=.3-(B.simT-t);held=null;const off=()=>{const m=M();if(m.B===B&&m.acts)m.acts.push({t:B.simT,a:{k:"in",p:p.id,v:false}});const q=B.byId(p.id);if(q){q.st.in=false;B.changed()}};if(left>0&&!S.paused)B.after(left,off);else off();paint(true)}
function press(h,u,v){const lad=v===VL||!VL;if(h&&h.p&&paper())h={...h,p:BD().byId(h.p.id)};if(H.tap(h,v,u))return;
 if(wiring()&&!lad){if(U.from){if(h&&h.k==="term")return void tryJoin(h.p,h.t);U.from=U.ghost=null;hush();paint();if(!h||h.k==="part")return}
  if(!h){closeCard();if(U.marks.length){U.marks=[];paint()}return}if(h.k==="term")return setFrom(h.p,h.t);if(h.k==="wire")return openCard({w:h.w});return part(h.p,u,lad)}
 if(!h){closeCard();if(U.marks.length){U.marks=[];paint()}return}
 if(h.k==="term"||h.k==="loose"){if(!tooled())setLead(h.key);else if(h.p)openCard({p:h.p});return}
 if(h.k==="wire"){if(isCl()&&!tooled()&&!paper()&&!(U.clamp&&U.clamp.w===h.w.id))return setClamp(h.w,lad&&VL?VB.mid(h.w.id):h.at);/* pressed again, a wire with the clamp around it opens its card */return openCard({w:h.w})}
 if(isCl()&&lad&&!tooled())return clampPart(h.p);part(h.p,u,lad)}
const knobOf=(p,u,V)=>H.knob?H.knob(p,u,V):V===VL?-1:knobAt(p,u);
function part(p,u,lad){const i=lad&&VL?-1:knobOf(p,u,VB);if(i>=0&&!T[p.type].hold)return flipP(p,i);openCard({p})}
let dn=null;/* a lead that is being pulled to another terminal, and the terminal it would land on */
/* a wire is about to be pulled off: the leads that lie over it don't get the press */
const leadOn=(V,u,t)=>!tooled()&&!U.pull&&H.meterOn()&&!isCl()?V.leadAt(u.x,u.y,t):null,landing=(V,Z,e)=>U.lift?V.hit(U.lift.x,U.lift.y,tol(e,Z)*1.3,hitOpt()):null,isPt=h=>h&&(h.k==="term"||h.k==="loose");
const tol=(e,Z)=>(e.pointerType==="touch"?17:9)/Z.s,hitOpt=()=>H.hit()||(wiring()?{terms:true,free:true}:isCl()?{wires:true}:{terms:true});
function clearDrag(){if(!dn)return;if(dn.drag==="grab"){const g=dn.gr;dn.gr=null;if(g)g.cancel();return}if(dn.drag==="lead"){U.lift=null;U.marks=[]}if(dn.drag==="line"){U.ghost=null;if(!dn.was)U.from=null}paint()}
VS.forEach(V=>{const svg=V===VB?$("board"):$("ladder"),wrap=V.wrap,Z=V.Z;
svg.addEventListener("pointerdown",e=>{if(e.button||dn||H.busy())return;const u=Z.at(e.clientX,e.clientY),h=V.hit(u.x,u.y,tol(e,Z),hitOpt()),t=e.pointerType==="touch";
 const kb=V===VB&&h&&h.k==="part"&&T[h.p.type].hold&&!(H.knob&&tooled())?knobOf(h.p,u,V):-1;if(kb>=0){const b=T[h.p.type].btn?T[h.p.type].btn[kb]:true;e.preventDefault();try{svg.setPointerCapture(e.pointerId)}catch(_){}dn={id:e.pointerId,hold:true,V};if(b!==true||!h.p.st.in)holdTip(h.p,b);holdOn(h.p,b);return}
 const ld=leadOn(V,u,tol(e,Z)*.8),gr=!ld&&H.grab?H.grab(h,u,V,t):null;dn={id:e.pointerId,x:e.clientX,y:e.clientY,u,h,V,ld,gr,t:e.pointerType,was:!!U.from,can:ld?"lead":gr?"grab":V===VL||H.mkView?t?null:"pan":wiring()&&h&&h.k==="term"?"line":h&&h.k==="part"&&H.own()?"part":wiring()&&h&&h.k==="wire"&&!h.w.lock?"bend":t?null:"pan"}});
svg.addEventListener("pointermove",e=>{if(!dn||e.pointerId!==dn.id){if(!dn&&U.from&&V===VB&&e.pointerType!=="touch"){U.ghost=Z.at(e.clientX,e.clientY);paint()}return}if(dn.hold)return;
 const u=Z.at(e.clientX,e.clientY);if(!dn.drag){if(Math.hypot(e.clientX-dn.x,e.clientY-dn.y)<6||!dn.can)return;dn.drag=dn.can;try{svg.setPointerCapture(e.pointerId)}catch(_){}
  if(dn.drag==="line"){setFrom(dn.h.p,dn.h.t,true);hush()}
  if(dn.drag==="lead"){dn.tip=V.tip(dn.ld);hush()}
  if(dn.drag==="grab"){hush();dn.gr.start(u)}
  if(dn.drag==="part"){undoPut();closeCard();const p=dn.h.p;dn.at=[p.x,p.y];U.sel=p.id}
  if(dn.drag==="bend"){undoPut();closeCard();const w=dn.h.w;dn.old=w.via;w.via=(w.via||[]).slice();let i=w.via.findIndex(q=>Math.hypot(q.x-dn.u.x,q.y-dn.u.y)<26);if(i<0){/* a new corner goes between the ones on either side of it */const f=k=>BK.near(VB.res.get(w.id),k.x,k.y).f,me=f(dn.u);i=w.via.filter(q=>f(q)<me).length;w.via.splice(i,0,{x:dn.u.x,y:dn.u.y})}dn.i=i;U.sel=w.id}
  if(dn.drag==="pan"){dn.sx=wrap.scrollLeft;dn.sy=wrap.scrollTop;wrap.classList.add("pan")}}
 if(dn.drag==="line"){U.ghost=u;paint()}
 else if(dn.drag==="grab")dn.gr.move(u)
 else if(dn.drag==="lead"){U.lift={k:dn.ld,x:dn.tip.x+u.x-dn.u.x,y:dn.tip.y+u.y-dn.u.y,d:dn.tip.d};const h=landing(V,Z,e);U.marks=h&&h.k==="term"&&V===VB?[{p:h.p.id,t:h.t}]:[];paint()}
 else if(dn.drag==="pan"){wrap.scrollLeft=dn.sx-(e.clientX-dn.x);wrap.scrollTop=dn.sy-(e.clientY-dn.y)}
 else if(dn.drag==="part"||dn.drag==="bend"){dn.cur=u;if(!dn.raf)dn.raf=requestAnimationFrame(()=>{if(!dn)return;dn.raf=0;moveIt()})}});
svg.addEventListener("pointerup",e=>{if(!dn||e.pointerId!==dn.id)return;const d=dn,u=Z.at(e.clientX,e.clientY);if(d.hold){dn=null;holdOff();return}
 if(d.drag==="part"||d.drag==="bend"){if(d.raf)cancelAnimationFrame(d.raf);if(d.cur)moveIt();dn=null;if(d.drag==="bend"){const w=d.h.w;if(w.via&&!w.via.length)delete w.via}U.sel=null;redraw();return}
 dn=null;wrap.classList.remove("pan");if(!d.drag){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>=9)return;/* a tap on a lead takes it up next. On a ladder it may lie over a small symbol: then the symbol is meant */if(d.ld&&!isPt(d.h)&&!(H.mkView&&d.h&&d.h.k==="part")){MT.next=d.ld;meterShow()}else press(d.h,d.u,V);return}
 if(d.drag==="grab"){d.gr.drop(u);return}
 if(d.drag==="lead"){const h=landing(V,Z,e);U.lift=null;U.marks=[];if(isPt(h))setLead(h.key,d.ld);else{paint();say("Put the tip of the lead on a terminal.")}return}
 if(d.drag==="line"){const h=V.hit(u.x,u.y,tol(e,Z)*1.5,{terms:true,free:true}),f=U.from;U.ghost=null;if(h&&h.k==="term"&&!(h.p===f.p&&h.t===f.t))tryJoin(h.p,h.t);else{U.from=null;paint();if(h&&h.k==="part"&&h.p!==f.p)say("Drop it on one of the terminals.","")}}});
svg.addEventListener("pointercancel",e=>{if(!dn||e.pointerId!==dn.id)return;const d=dn;if(d.hold){dn=null;holdOff();return}clearDrag();dn=null;if(d.drag==="grab")d.gr.cancel();wrap.classList.remove("pan");if(d.drag==="part"){[d.h.p.x,d.h.p.y]=d.at}if(d.drag==="bend")d.h.w.via=d.old;if(d.drag==="part"||d.drag==="bend"){M().undo.pop();BD().changed();sync(false);bar()}});
/* a finger on a terminal, a button or a part of my board moves that and not the page */
svg.addEventListener("touchstart",e=>{if(e.touches.length!==1)return;const t=e.touches[0],u=Z.at(t.clientX,t.clientY);if(leadOn(V,u,14/Z.s)){e.preventDefault();return}if(V===VL)return;const h=V.hit(u.x,u.y,17/Z.s,hitOpt());if(H.grab&&H.grab(h,u,V,true)){e.preventDefault();return}if(H.knob&&tooled())return;if(h&&(wiring()&&(h.k==="term"||h.k==="wire"&&!h.w.lock&&S.card&&S.card.w===h.w)||h.k==="part"&&(H.own()&&!H.knob||T[h.p.type].hold&&knobOf(h.p,u,V)>=0)))e.preventDefault()},{passive:false});
svg.addEventListener("keydown",e=>{if(e.key!=="Enter"&&e.key!==" ")return;const g=e.target.closest(".part");if(!g)return;e.preventDefault();const p=BD().byId(g.dataset.p);if(p){if(H.knob){const u=V.boxOf(p);if(H.tap({k:"part",p},V,{x:u.x+u.w/2,y:u.y+u.h/2}))return}openCard({p});$("sheetX").focus()}})});
/* the part or the corner of a wire that is being dragged */
function moveIt(){const B=BD(),u=dn.cur;if(dn.drag==="part"){const p=dn.h.p,t=T[p.type],x=clampv(snap10(dn.at[0]+u.x-dn.u.x),0,1600-t.w),y=clampv(snap10(dn.at[1]+u.y-dn.u.y),0,1100-t.h);if(p.x===x&&p.y===y)return;p.x=x;p.y=y}else{const w=dn.h.w,x=clampv(snap10(u.x),10,1590),y=clampv(snap10(u.y),10,1090),q=w.via[dn.i];if(q.x===x&&q.y===y)return;w.via[dn.i]={x,y}}VB.sync(false)}

/* ---------- buttons ---------- */
const pause=on=>{S.paused=on;H.paused(on)};
/* the buttons that every bench has. A page adds its own to them */
const ACT={
 spot(d){const v=S.view==="ladder"?VL:VB,Z=v.Z;if(d.i==null)return Z.toFit();const z=(v===VL?VL.spots():H.spots())[d.i];Z.show({x:z[1],y:z[2],w:z[3],h:z[4]},1.7)},
 lead(d){const k=tkey(S.card.p.id,d.t);setLead(k,d.v)},from(d){const p=S.card.p;setFrom(p,d.t)},flipP(d){flipP(S.card.p,+d.i);card()},pushP(d){const p=S.card.p;holdOn(p,d.v||true);setTimeout(holdOff,500)},keepP(d){const p=S.card.p;keepIn(p,T[p.type].btn?p.st.keep===d.v?false:d.v:!p.st.in)},doP(d){const p=S.card.p,q=T[p.type].do[+d.i];if(q[3]&&!dead(...termsOf(p).map(r=>tkey(p.id,r[0]))))return;act({k:"do",p:p.id,i:+d.i});card()},
 ctab(d){S.ctab=d.v;card();const b=$("sheetB").querySelector('[data-a="ctab"][aria-selected="true"]');if(b)b.focus({preventScroll:true})},
 newP(){const p=S.card.p;if(H.own())undoPut();renew(BD(),p);H.acted({k:"new"});sync(false);paint(true);live();card()},
 fault(d){const p=S.card.p;if(H.own())undoPut();setFault(p,+d.i);H.acted({k:"fault"});sync(false);paint(true);live();card()},
 wire(d){const w=BD().wires.find(w=>String(w.id)===d.v);if(w)openCard({w})},cut(){cutWire(S.card.w)},color(d){undoPut();S.card.w.c=d.v;redraw();card()},straight(){undoPut();delete S.card.w.via;redraw();card()},wOff(d){const w=S.card.w;if(!dead(...wEnds(w)))return;act({k:"off",w:w.id,e:d.v});card()},wOn(){const w=S.card.w;if(!dead(...wEnds(w)))return;act({k:"on",w:w.id});card()},
 wBad(d){const w=S.card.w;if(H.own())undoPut();delete w.open;delete w.bad;if(d.i==="1")w.open=true;if(d.i==="2")w.bad=2.5;BD().changed();H.acted({k:"fault"});sync(false);paint(true);live();card()} };
/* what a button does. Not while an answer is being checked: that would pull the call out from under it */
function run(b){if(!H.busy())ACT[b.dataset.a](b.dataset,b)}
/* a click anywhere on the page: true when it was meant for this bench */
function click(e){const b=e.target.closest("[data-a]");if(b&&!b.disabled&&ACT[b.dataset.a]){run(b);return true}
 const s=e.target.closest("button[data-set]");if(s){const p=BD().byId(s.dataset.p),k=s.dataset.set,d=p&&setDef(p,k);if(!d)return true;if(!isNum(d))setTo(p,k,d[2][s.dataset.i],true);else setTo(p,k,clampv((+p.st[k]||0)+s.dataset.by*d[2][2],d[2][0],d[2][1]),true);redo(s);return true}
 const f=e.target.closest("[data-fn]");if(f){MT.fn=f.dataset.fn;meterShow();hintLine();paint();if(isCl()?U.clamp:U.probes.a&&U.probes.b)jot();return true}
 const l=e.target.closest("[data-lead]");if(l){MT.next=l.dataset.lead;meterShow();return true}const w=e.target.closest("[data-wrap]");if(w){MT.wrap=+w.dataset.wrap;meterShow();if(U.clamp)jot();return true}
 const q=e.target.closest("button");if(!q)return false;if($("views")&&$("views").contains(q)){setView(q.dataset.v);return true}
 if($("tools")&&$("tools").contains(q)){setTool(q.dataset.tool);return true}
 const is=k=>q===$(k),Z=S.view==="ladder"?ZL:ZB,by=k=>{Z.zoom(Z.s*k);if(S.view==="both")ZL.zoom(ZL.s*k);if(VB.measure)$("wrap").style.height=isBig()?$("wrap").style.height:Math.round(Math.min(Z.box.h*Z.s,innerHeight*.8))+"px"};
 if(is("power")){act({k:"power",v:!isOn(BD())});if(S.card)card()}else if(is("zIn"))by(1.25);else if(is("zOut"))by(1/1.25);else if(is("undo"))undo();else if(is("sheetX"))closeCard();else if(is("big"))big(!isBig());else return false;return true}
/* what a press on a terminal does: run a wire, or put a lead there */
function setTool(k){S.tool=k;H.tool(k);U.edit=wiring();U.from=U.ghost=null;hush();closeCard();meterShow();hintLine();bar();paint(true);if(!wide()||isBig())frame(H.spot())}
/* after a setting: the card and the page show it, and the button that was pressed keeps the focus */
function redo(from){const q=from&&from.dataset?`[data-set="${from.dataset.set}"][data-p="${from.dataset.p}"]${from.dataset.by?`[data-by="${from.dataset.by}"]`:from.dataset.i!=null?`[data-i="${from.dataset.i}"]`:""}`:null,inCard=from&&$("sheet").contains(from);if(S.card)card();H.tuned(true);const b=q&&(inCard?$("sheet"):$("pan")||document).querySelector(q);if(b)b.focus({preventScroll:true})}
function input(e){const t=e.target;if(t.type==="range"&&t.dataset.set){const p=BD().byId(t.dataset.p),d=p&&setDef(p,t.dataset.set);if(!d)return true;if(!t._u){t._u=1;if(joins())undoPut()}setTo(p,t.dataset.set,+t.value);t.closest(".setR").querySelector("output").textContent=valTxt(d,+t.value);return true}
 if(t.dataset.name!==undefined&&S.card){const v=t.value.replace(/[<>&"]/g,"");if(H.named)H.named(S.card.p,v,t);else S.card.p.label=v;$("sheetT").textContent=S.card.p.label||T[S.card.p.type].name;redraw();return true}return false}
function change(e){const t=e.target;if(!t.dataset.set)return false;if(t.tagName==="SELECT"){const p=BD().byId(t.dataset.p),d=setDef(p,t.dataset.set);setTo(p,t.dataset.set,d[2][+t.value],true);redo(t)}else if(t.type==="range"){t._u=0;if(S.card)card()}return true}
function keys(e){const typing=/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName);
 if(e.key==="Escape"){if(U.from){U.from=U.ghost=null;hush();paint()}else if(S.card)closeCard();else if(isBig())big(false);return}
 if((e.key==="Delete"||e.key==="Backspace")&&wiring()&&S.card&&!typing){e.preventDefault();if(S.card.w){if(!S.card.w.lock)cutWire(S.card.w)}else if(H.own()&&ACT.drop)ACT.drop()}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"&&joins()&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();undo()}}

/* ---------- time ---------- */
/* one step of the page's clock: dt seconds since the last one, t its milliseconds */
let pt=0,lt=0;function step(dt,t){if(!S.paused&&!H.busy())BD().tick(dt*S.speed*(S.ff||1));shown().forEach(v=>v.spin(S.paused?0:dt));if(t-pt>70){pt=t;paint()}if(t-lt>200){lt=t;live()}}
/* the window has another size */
function resize(){freeH("tell","mtrS");H.place();if(S.view==="both"&&innerWidth<1200&&!H.stack)return setView("board");frame(H.spot());bar()}
const BN={$,S,H,U,MT,VB,VL,ZB,ZL,ACT,get B(){return BD()},shown,paint,sync,use,isBig,roomFor,frame,setView,big,grow,redraw,letGo,show,hintLine,bar,act,dead,wEnds,leadsOff,readNow,lcd,meterShow,setLead,setClamp,jot,meaning,undoPut,undo,strip,news,live,openCard,closeCard,card,setRow,setTo,setFault,setFrom,tryJoin,cutWire,runTests,stopTests,showMe,flipP,press,hitOpt,pause,say,hush,click,input,change,keys,setTool,step,resize,joins,wiring,freeH,doneSince,stillSo,run};
Object.values(MF).forEach(f=>{if(f.bench)f.bench(BN)});BENCHES.push(BN);return BN}
