/* ============ WIRING BOARD: the connection diagram ============
 The sheet inside the door of a unit: the same board, every part as an outline with its short name, every wire as a thin line with the letters of its color.
 It lies over the picture of the board, so a press, a mark and the leads of the meter are in the same place on both.
 S=mkSheet(g)  g: the layer it is drawn in
 S.build(V)    the parts or the wires have changed: V.B the board, V.res the way of every wire
 S.paint(V)    what is chosen and what is lit up
 S.clip(b,f)   b: the piece of the board that shows, f: how much of its width, from the left, shows the board itself: 0 all of it is the sheet, 1 there is no sheet
 Everything on it is drawn at rest: a charged unit without power, nobody presses anything. Wiring that is run on the job is dashed */
const SHN={panel:"PANEL",panel1:"PANEL",panel2:"PANEL",disc:"DISC",fdisc:"DISC",pblk:"TB",fuse:"FU",xfmr:"TRANS",xfmr1:"TRANS",tstat:"TSTAT",tstathp:"TSTAT",hps:"HPS",lps:"LPS",float:"FLOAT",limit:"LIMIT",roll:"ROLLOUT",psw:"PS",door:"DOOR",start:"START",stop:"STOP",toggle:"SW",boxstat:"T'STAT",lpc:"LPC",cont:"CC",relay:"FR",seq:"SEQ",potrel:"PR",clock:"CLOCK",dtfd:"DTFD",dft:"DFT",dfb:"DF BOARD",comp:"COMP",cfan:"COND FAN",cap:"CAP",cap1:"CAP",scap:"START CAP",blower:"BLOWER",strip:"HEAT",inducer:"INDUCER",hsi:"IGNITER",gasv:"GAS VALVE",ifc:"BOARD",sol:"LLS",rv:"RV",efan:"EVAP FAN",dheat:"DEF HEATER",pump:"PUMP",zv:"ZV",aqua:"BOILER CONTROL",lamp:"LIGHT",burner:"BURNERS",tb:"TB",nut:""};
/* the letters of a color: on a wire, and on the leads of a motor */
const SHC={bk:"BLK",rd:"RED",wh:"WHT",gn:"GRN",bl:"BLU",ye:"YEL",or:"ORN",pu:"VIO",br:"BRN",bw:"BRN/WHT",gy:"GRY"},SHL={black:"BLK",white:"WHT",brown:"BRN","brn/wht":"BRN/WHT",blue:"BLU",red:"RED",yellow:"YEL",coil:""};
/* run on the job: from the panel, to the thermostat, and from one cabinet to another. 2: only if it doesn't sit in a panel that came wired from the factory, a zone with fac */
const SHF={panel:1,panel1:1,panel2:1,disc:1,fdisc:1,tstat:1,tstathp:1},shZone=(B,p)=>(B.zones||[]).findIndex(z=>p.x>=z.x-20&&p.y>=z.y-20&&p.x<z.x+z.w&&p.y<z.y+z.h),
 shField=(B,w)=>{const l=[w.a,w.b].map(t=>B.byId(t.p)),z=B.zones||[],i=l.map(p=>shZone(B,p)),fac=i.every(k=>k>=0&&z[k].fac);return l.some(p=>SHF[p.type]===1||SHF[p.type]===2&&!fac)||z.length>1&&i[0]!==i[1]&&!fac};
const shL=(d,w=1.7)=>`<path d="${d}" fill="none" stroke="var(--ink)" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,shB=(x,y,w,h,r=5)=>`<rect class="ot" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`,shO=(x,y,r)=>`<circle class="ot" cx="${x}" cy="${y}" r="${r}"/>`,
 shY=(k,x,y,a=0)=>`<g transform="translate(${x} ${y})${a?` rotate(${a})`:""}">${ladSym(k,null)}</g>`,shD=(x,y)=>`<circle cx="${x}" cy="${y}" r="3" fill="var(--ink)"/>`;
/* a contact or a coil that stands up between two terminals, one that lies between two on the sides, one over two at the bottom and one under two at the top */
const shV=(k,x,y0,y1,y=(y0+y1)/2)=>shL(`M${x} ${y0}V${y-22}M${x} ${y+22}V${y1}`)+shY(k,x,y,90),shH=(k,w,y)=>shL(`M0 ${y}H${w/2-22}M${w/2+22} ${y}H${w}`)+shY(k,w/2,y),
 shU=(k,a,b,h,y)=>{const m=(a+b)/2;return shL(`M${a} ${h}V${y}H${m-22}M${b} ${h}V${y}H${m+22}`)+shY(k,m,y)};
const shSide=k=>(p,t)=>shB(0,0,t.w,t.h)+shH(k,t.w,termsOf(p)[0][2]);
const shTop=(k,y)=>(p,t)=>{const q=termsOf(p);return shB(0,0,t.w,t.h)+shU(k,q[0][1],q[1][1],q[0][2],y)};
/* a name inside: big parts that have nothing else to show */
const shT=(x,y,s,z=13.5)=>`<text class="nm" x="${x}" y="${y}" style="text-anchor:middle;font-size:${z}px">${s}</text>`,SHI={comp:[84,105],cfan:[75,69],blower:[90,83],inducer:[60,61],efan:[60,61],pump:[60,69],ifc:[160,90],dfb:[125,75],aqua:[115,80],clock:[95,90],burner:[80,40]};
/* a round part: its leads run from the terminals to the ring */
const shRing=(x,y,r,s="")=>p=>shO(x,y,r)+termsOf(p).filter(q=>q[4]!=="p").map(q=>{const up=Math.abs(q[2]-y)>r;if(up){const d=Math.sqrt(Math.max(0,r*r-(q[1]-x)**2));return shL(`M${q[1]} ${q[2]}V${q[2]>y?y+d:y-d}`)}const d=Math.sqrt(Math.max(0,r*r-(q[2]-y)**2));return shL(`M${q[1]} ${q[2]}H${q[1]<x?x-d:x+d}`)}).join("")+s;
const shWave=(a,b,y,up)=>{const n=Math.round((b-a)/14),r=(b-a)/n/2;return shL(`M${a} ${y}${Array.from({length:n},()=>`a${r} ${r} 0 0 ${up?1:0} ${2*r} 0`).join("")}`,2)};
/* a breaker between a bus bar and its terminal */
const shBrk=(x,h)=>shL(`M${x} 34V56M${x} 82V${h}`)+shL(`M${x} 56a13 13 0 0 1 0 26`,2)+`<circle cx="${x}" cy="56" r="2.6" fill="var(--ink)"/><circle cx="${x}" cy="82" r="2.6" fill="var(--ink)"/>`;
const shPan=l=>(p,t)=>shB(0,0,t.w,t.h)+l.map(x=>shBrk(x,t.h)).join("");
/* a thermostat: R feeds one contact for each thing it can call for, C only runs the display */
const shStat=(p,t)=>shB(0,0,t.w,t.h)+shL(`M15 120V30H${t.w-15}`)+termsOf(p).filter(q=>!/^[RC]$/.test(q[0])).map(q=>shL(`M${q[1]} 30V46M${q[1]} 90V120`)+`<g transform="translate(${q[1]} 68) rotate(90) scale(1 -1)">${ladSym("tog",null)}</g>`+(q[1]<t.w-20?shD(q[1],30):"")).join("")+shL("M45 120V80M45 56V30")+`<rect class="ot" x="33" y="56" width="24" height="24" rx="3"/>`+shD(45,30)+shL("M38 70q3.5 -8 7 -2t7 -2",1.3);
const SHP={
 panel:shPan([20,50]),panel2:shPan([20,50,90,120]),panel1:shPan([20]),tstat:shStat,tstathp:shStat,
 cont:()=>shB(0,0,130,150)+shV("no",35,0,150,46)+shV("no",95,0,150,46)+shL("M0 100H51M79 100H130")+`<circle cx="65" cy="100" r="14" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/>`,
 relay:()=>shB(0,0,120,130)+shL("M0 60H18L42 33M0 30H42M0 90H42M120 60H102L78 33M120 30H78M120 90H78")+[[18,60],[102,60],[42,30],[78,30],[42,90],[78,90]].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="3" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.6"/>`).join("")+shL("M40 130V112M80 130V112")+shWave(40,80,112,true),
 seq:()=>shB(0,0,110,120)+shV("no",44,0,120)+shV("no",84,0,120)+shL("M0 40H14M0 80H14M40 0H44M40 120H44M80 0H84M80 120H84")+`<g transform="translate(14 60) rotate(90) scale(.91)">${ladSym("heat",null)}</g>`,
 potrel:()=>shB(0,0,90,100)+shL("M0 50H10M38 50H45V100M45 50H48M78 50H90")+shWave(10,38,50,true)+`<g transform="translate(63 50) scale(.7)">${ladSym("nc",null)}</g>`+shD(45,50),
 xfmr:()=>shB(0,0,120,120)+shL("M20 0V42M60 0V42M100 0V42M30 120V78M90 120V78")+shWave(20,100,42,false)+shL("M22 57H98M22 62H98",1.5)+shWave(30,90,78,true),
 xfmr1:()=>shB(0,0,120,120)+shL("M30 0V42M90 0V42M30 120V78M90 120V78")+shWave(30,90,42,false)+shL("M28 57H92M28 62H92",1.5)+shWave(30,90,78,true),
 disc:()=>shB(0,0,100,130)+shV("no",30,0,130)+shV("no",70,0,130),
 fdisc:()=>shB(0,0,110,170)+shV("no",30,0,82,41)+shV("no",80,0,82,41)+shV("fuse",30,82,170,126)+shV("fuse",80,82,170,126),
 pblk:()=>shB(0,0,170,70)+shL("M0 20H60M20 20V70M40 20V70M60 20V70M0 50H150M110 50V70M130 50V70M150 50V70")+[[20,20],[40,20],[60,20],[110,50],[130,50],[150,50]].map(q=>shD(...q)).join(""),
 tb:()=>shB(0,0,140,60)+[20,55,85,120].map(x=>shL(`M${x} 0V60`)+`<circle cx="${x}" cy="30" r="7" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.7"/>`).join(""),
 comp:shRing(84,100,66),cfan:shRing(75,64,58),blower:shRing(90,78,66),inducer:shRing(60,56,48),efan:shRing(60,56,48),pump:shRing(60,64,44),
 cap:shRing(55,78,50),cap1:shRing(40,66,38),scap:shRing(40,66,38),
 hps:shSide("ph"),lps:shSide("pl"),fuse:shSide("fuse"),float:shSide("fl"),limit:shSide("tl"),roll:shSide("tl"),psw:shSide("pd"),door:shSide("no"),start:shSide("pbno"),stop:shSide("pbnc"),toggle:shSide("tog"),dft:shSide("tc"),strip:shSide("heat"),dheat:shSide("heat"),lamp:shSide("lamp"),
 boxstat:shTop("tc",46),lpc:shTop("pl",46),hsi:shTop("heat",26),gasv:shTop("sol",48),sol:shTop("sol",56),rv:shTop("sol",56),
 dtfd:()=>shB(0,0,120,80)+shL("M0 40H34M120 20H82M120 60H82M34 40L80 58")+[[34,40],[82,20],[82,60]].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="3" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.6"/>`).join(""),
 zv:()=>shB(0,0,130,110)+shU("zv",20,50,0,58)+shL("M80 0V36M110 0V36")+shY("no",95,48),
 nut:()=>`<circle cx="10" cy="14" r="5" fill="var(--ink)"/>`};
/* the letter of a terminal, inside the outline and beside its line */
const shLet=(p,q)=>{const s=SHL[q[3]]!==undefined?SHL[q[3]]:q[3]||"";if(!s||q[4]==="p")return "";const d=tdir(p,q),next=Math.min(99,...termsOf(p).filter(r=>r[2]===q[2]&&r[1]>q[1]).map(r=>r[1]-q[1])),long=s.length*6.3+9>next,at=d===1?[q[1]+4,q[2]-9,"start"]:d===3?[q[1]+4,q[2]+15,"start"]:d===2?[q[1]+9,q[2]-5,"start"]:[q[1]-9,q[2]-5,"end"];
 return long&&(d===1||d===3)?`<text class="tl" transform="translate(${q[1]-4} ${d===1?q[2]-9:q[2]+9}) rotate(-90)" style="text-anchor:${d===1?"start":"end"}">${s}</text>`:`<text class="tl" x="${at[0]}" y="${at[1]}" style="text-anchor:${at[2]}">${s}</text>`};
let shN=0;
function mkSheet(g){const id="shClip"+ ++shN,NS="http://www.w3.org/2000/svg";g.setAttribute("class","ly-sheet");g.innerHTML=`<defs><clipPath id="${id}"><rect/></clipPath></defs><g clip-path="url(#${id})"><rect class="sbg"/><g class="sz"></g><g class="sw"></g><g class="sp"></g><g class="sn"></g></g>`;
 const q=s=>g.querySelector(s),cr=q("clipPath rect"),bg=q(".sbg"),S={};let parts=new Map(),wires=new Map();
 /* what is written on the parts can change without a wire being touched: T.vfd.plan is what a drive is set to */
 let sig="";const plan=B=>B.parts.map(p=>T[p.type].plan?T[p.type].plan(p):"").join();S.old=B=>plan(B)!==sig;
 const box=(e,x,y,w,h)=>{e.setAttribute("x",x);e.setAttribute("y",y);e.setAttribute("width",Math.max(0,w));e.setAttribute("height",h)};
 /* where the letters of a wire's color stand: on a long straight piece of it, clear of the other lines and parts */
 const spot=(pts,w,segs,bx,me)=>{let best=null;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],l=Math.abs(b.x-a.x)+Math.abs(b.y-a.y),flat=Math.abs(a.y-b.y)<1;[.5,.3,.7].forEach((k,n)=>{const x=a.x+(b.x-a.x)*k,y=a.y+(b.y-a.y)*k,r=flat?{x:x-w/2-2,y:y-7,w:w+4,h:14}:{x:x-w/2-2,y:y-8,w:w+4,h:16};
   if(flat&&l<w+16||!flat&&l<30)return;const hit=(p,u)=>Math.max(p.x,u.x)>r.x&&Math.min(p.x,u.x)<r.x+r.w&&Math.max(p.y,u.y)>r.y&&Math.min(p.y,u.y)<r.y+r.h;const c=segs.filter(s=>s[2]!==me&&hit(s[0],s[1])).length*8+bx.filter(o=>o.x<r.x+r.w&&o.x+o.w>r.x&&o.y<r.y+r.h&&o.y+o.h>r.y).length*20+n*.3-Math.min(l,160)*.004;if(!best||c<best.c)best={c,x,y,r}})}return best};
 S.build=V=>{const B=V.B,segs=[],bx=[];sig=plan(B);parts=new Map();wires=new Map();
  V.res.forEach((p,k)=>{for(let i=1;i<p.length;i++)segs.push([p[i-1],p[i],k])});(B.zones||[]).forEach(z=>{const a={x:z.x,y:z.y},b={x:z.x+z.w,y:z.y},c={x:z.x+z.w,y:z.y+z.h},d={x:z.x,y:z.y+z.h};segs.push([a,b],[b,c],[d,c],[a,d])});B.parts.forEach(p=>{const t=T[p.type];bx.push({x:p.x,y:p.y,w:t.w,h:t.h});const n=V.nameBox(p);if(n)bx.push(n)});
  q(".sz").innerHTML=(B.zones||[]).map(z=>`<rect class="zo" x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="4"/><text class="zt" x="${z.x+11}" y="${zoneLab(z).y+15}">${z.t}</text>`).join("");
  /* three or more ends on one point outside of a part would need a dot: here wires only meet on terminals, so the lines have none */
  let lb="";q(".sw").innerHTML=B.wires.map(w=>{const pts=V.res.get(w.id);if(!pts)return "";const s=SHC[w.c]||"",n=s.length*7.4,l=spot(pts,n,segs,bx,w.id);if(l){bx.push(l.r);lb+=`<text class="wl" data-w="${w.id}" x="${f1(l.x)}" y="${f1(l.y+4.2)}">${s}</text>`}
   const d=BK.round(pts,3);return `<g class="swi${V.isLow(w)?" lo":""}${shField(B,w)?" fd":""}" data-w="${w.id}"><path class="hl" d="${d}"/><path class="ln" d="${d}"/></g>`}).join("")+lb;
  q(".sw").querySelectorAll("g[data-w]").forEach(e=>wires.set(e.dataset.w,e));
  q(".sp").innerHTML=B.parts.map(p=>{const t=T[p.type],f=SHP[p.type],i=SHI[p.type];return `<g data-p="${p.id}" transform="translate(${p.x} ${p.y})"><rect class="hl" x="-6" y="-6" width="${t.w+12}" height="${t.h+12}" rx="7"/>${f?f(p,t):shB(0,0,t.w,t.h)}${termsOf(p).filter(r=>r[4]!=="p").map(r=>`<circle class="tm" cx="${r[1]}" cy="${r[2]}" r="4"/>${shLet(p,r)}`).join("")}${i?shT(...i,S.name(B,p)):""}</g>`}).join("");
  q(".sp").querySelectorAll("g[data-p]").forEach(e=>parts.set(e.dataset.p,e));
  q(".sn").innerHTML=B.parts.map(p=>{const t=T[p.type],n=V.nameAt(p)||[t.w/2,t.h*.8],s=S.name(B,p);return s&&t.lab&&!SHI[p.type]?`<text class="nm" x="${f1(p.x+n[0])}" y="${f1(p.y+n[1])}" style="text-anchor:${n[2]||"middle"};font-size:${f1(13.5*V.ns)}px">${s}</text>`:""}).join("");S.paint(V)};
 /* two relays are FR1 and FR2 here as on the ladder diagram. p.sy: a part's own short name */
 S.name=(B,p)=>{const nm=o=>{const n=SHN[o.type]||"";return typeof n==="function"?n(o):n},s=nm(p),same=B.parts.filter(o=>nm(o)===s&&!o.sy);if(p.sy)return p.sy;return same.length>1&&LROOT[p.type]?s+(/^[A-Z]{2}$/.test(s)?"":" ")+(same.indexOf(p)+1):s};
 S.paint=V=>{parts.forEach((e,k)=>e.classList.toggle("sel",V.sel===k));wires.forEach((e,k)=>{e.classList.toggle("sel",V.sel===k);e.classList.toggle("lit",!!(V.lit&&V.lit.has(k)))})};
 S.clip=(b,f)=>{if(!b)return;const x=b.x+b.w*f;box(cr,f<=0?b.x-400:x,b.y-400,f<=0?b.w+800:b.w*(1-f)+400,b.h+800);box(bg,b.x-400,b.y-400,b.w+800,b.h+800)};
 return S}
