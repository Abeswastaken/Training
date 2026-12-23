/* ============ Heating lessons: the trainer's own equipment, running inside a lesson ============
 The numbers come from HM (heat_sim.js) and the pictures from HA (heat_art.js), so a lesson can't disagree with the Heating trainer.
 A machine is {kind, V settings, F faults, S state, t seconds, log, trk}. trk holds, for every row of the recorder, when it was on: {ind:[[2,80],[95,null]], ...}.
 Drawings have two layouts: 760 wide (equipment left, control board's record right) and, for one-column screens, 452 wide with the record below or beside the controls. */
const HL={};
document.body.insertAdjacentHTML("beforeend",`<svg width="0" height="0" style="position:absolute;width:0;height:0" aria-hidden="true" focusable="false">${HA.defs()}</svg>`);
HL.nar=()=>!matchMedia("(min-width:900px)").matches;
HL.calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
HL.f0=x=>String(Math.round(x));HL.f1=x=>(+x).toFixed(1);
/* a pressure below the room's is shown with a real minus sign */
HL.neg=(x,d=2)=>(x>=.5*10**-d?"\u2212":"")+Math.abs(x).toFixed(d);
HL.DEF={furn:{set:70,out:30,cfm:1200,man:3.5,inlet:7,lim:165,boff:120},oil:{set:70,out:30,pump:140,air:50,drs:.04,cfm:1250,lim:200},ahu:{set:70,out:25,bset:180,gpm:4,cfm:1200,fdon:130}};
/* what the board sees (in) and what it switches on (out), in the order of a normal start */
HL.ROW={furn:[["call","Call for heat","in"],["ind","Inducer","out"],["ps","Pressure switch","in"],["ign","Igniter","out"],["gv","Gas valve","out"],["fl","Flame signal","in"],["bl","Blower","out"],["lim","Limit switches","in"]],
 oil:[["call","Call for heat","in"],["mot","Motor: fan and pump","out"],["ign","Spark","out"],["ov","Oil valve","out"],["fl","Cad cell sees light","in"]],
 ahu:[["call","Call for heat","in"],["zv","Zone valve motor","out"],["es","End switch","in"],["circ","Circulator","out"],["burn","Boiler burner","out"],["hot","Coil water hot","in"],["bl","Blower","out"]]};
/* the equipment a lesson is about, for drawings that are laid out before there is a machine */
HL.kind="furn";
HL.sig={furn:S=>({call:S.calling,ind:S.ind,ps:S.psC,ign:S.ign,gv:S.gvOn,fl:S.uA>=.5,bl:!!S.want,lim:!S.limOpen&&!S.rollOpen}),oil:S=>({call:S.calling,mot:S.mot,ign:S.ign,ov:S.valve,fl:S.cadR<HM.OIL.cad}),
 ahu:S=>({call:S.calling,zv:S.calling,es:S.es,circ:S.es&&!S.svc,burn:S.fire,hot:!!S.sens,bl:!!S.want})};
HL.new=(kind,o={})=>{const m={kind,V:{...HL.DEF[kind],...o.V},F:{...o.F},t:0,log:[],trk:{},boom:null};m.S=HM[kind].init(m.V,o.type);Object.assign(m.S,o.s);HL.mark(m);if(o.warm){HL.step(m,o.warm);const z=m.t;m.t=0;for(const k in m.trk)m.trk[k]=m.trk[k].map(([a,b])=>[a-z,b===null?null:b-z]);m.log.forEach(l=>{l[0]-=z})}return m};
HL.mark=m=>{const g=HL.sig[m.kind](m.S,m.F);for(const k in g){const a=m.trk[k]||(m.trk[k]=[]),last=a[a.length-1],on=last&&last[1]===null;if(g[k]&&!on)a.push([m.t,null]);else if(!g[k]&&on)last[1]=m.t}};
HL.step=(m,dt)=>{const ev=(t,a,c)=>{if(t==="boom"){if(!m.boom)m.boom=a}else m.log.push([m.t,a,c])};let r=dt;while(r>1e-9){const h=Math.min(.25,r);HM[m.kind].step(m.S,m.F,m.V,h,ev);m.t+=h;r-=h;HL.mark(m)}return m};
/* run on until fn(S) is true, at most max seconds */
HL.until=(m,fn,max=1200)=>{let n=0;while(!fn(m.S)&&n<max){HL.step(m,.25);n+=.25}return n<max};
/* warm: seconds it has already run when the clock starts at 0 */
/* a run recorded once and looked at by the second. ev:[[second,(m)=>change], ...] */
HL.tape=(kind,o)=>{const m=HL.new(kind,o),snap=[],ev=(o.ev||[]).slice();for(let i=0;i<=o.secs*2;i++){while(ev.length&&m.t>=ev[0][0]-1e-6)ev.shift()[1](m);HL.mark(m);snap.push([structuredClone(m.S),{...m.V},{...m.F}]);HL.step(m,.5)}
 return {kind,secs:o.secs,trk:m.trk,log:m.log,at(t){const i=Math.max(0,Math.min(snap.length-1,Math.round(t*2))),[S,V,F]=snap[i];return {kind,S,V,F,t:i/2,trk:m.trk,log:m.log}}}};
/* fans and dashes: kept per drawing, so a redraw doesn't throw them back to the start */
HL.mv={};HL.spin=(p,m,dt)=>{const q=HL.mv[p]||(HL.mv[p]={ang:0,iang:0,bang:0,aoff:0,woff:0,spin:0,dash:0});Object.assign(m.S,q);if(dt&&!HL.calm&&HM[m.kind].spin)HM[m.kind].spin(m.S,m.F,dt);for(const k in q)q[k]=m.S[k]??q[k]};
/* hide: faults the picture must not give away yet */
HL.look=(m,ms=performance.now(),o={})=>HM[m.kind].look(m.S,o.hide?{...m.F,...o.hide}:m.F,m.V,ms,{lightF:m.F});
/* one word for what the board is doing, and the seconds left in it */
HL.word=m=>{const S=m.S,F=m.F;if(m.clock)return m.clock();
 if(m.kind==="oil")return {idle:[S.calling?S.limOpen?"Limit: cooling down":"Won't start: sees light":"Waiting for a call"],safe:["Safe start check",3-S.tm],vod:["Fan and spark first",15-S.tm],tfi:["Oil on: prove flame",15-S.tm],carry:["Flame proved",10-S.tm],run:["Firing"],recycle:["Flame lost: waiting",60-S.tm],lock:[S.rlock?"Restricted lockout":"Lockout"]}[S.st]||[""];
 if(m.kind==="ahu")return S.mode!=="heat"?["Thermostat off"]:S.calling?S.zv<.95?S.tm>4&&S.zv<.02?["Zone valve doesn't move"]:["Zone valve opening",(.95-S.zv)*HM.AHU.zv]:!S.es?["Valve open, no signal"]:S.blowerOn?["Heating"]:S.sensHot?["Coil hot, no blower"]:["Waiting for hot water"]:S.blowerOn?S.off>0?["Blower off delay",S.off]:["Blower running"]:["Waiting for a call"];
 if(m.kind==="furn"){if(!S.door)return ["No power"];if(F.fuse)return ["No 24 volts"];if(S.lock)return ["Lockout"];
  switch(S.st){case "idle":return S.limB>0?["Limit: cooling down",S.limB]:S.up>0?["Power is back",S.up]:S.bOffT>0?["Blower off delay",S.bOffT]:["Waiting for a call"];case "psErr":return ["Won't start"];case "waitPS":return [S.psF||S.tm>30?"No draft proved":"Proving the draft"];case "psRest":return ["Inducer resting",900-S.tm];
   case "prepurge":return ["Prepurge",15-S.tm];case "igwarm":return ["Igniter warming up",17-S.tm];case "trial":return [S.trials?`Try ${S.trials+1} of 4`:"Gas on: prove flame",7-S.tm];case "interpurge":return ["Purge, then retry",15-S.tm];case "run":return S.bOnT>0?["Flame proved, blower waits",S.bOnT]:["Heating"];
   case "post":return S.bOffT>0?["Shutting down",Math.max(15-S.tm,S.bOffT)]:["Post-purge",15-S.tm];case "limit":return ["Limit open",S.limB]}}return [""]};
/* ---------- the equipment ---------- */
/* where a pointer line lands on each furnace part (furnace drawing coordinates) and its name. Text placed on the dark parts has its own spot: at */
HL.AN={80:{vent:[38,-44,"Vent"],ind:[23,33,"Inducer"],ps:[10,87,"Pressure switch"],roll:[54,121,"Rollout switch"],gv:[8,142,"Gas valve"],burn:[44,160,"Burner"],ig:[72,138,"Igniter",146],fs:[67,171,"Flame sensor"],lim:[90,93,"High limit"],board:[14,238,"Control board"],door:[8,312,"Door switch"]},
 96:{vent:[-15,-44,"PVC vent"],ind:[22,162,"Inducer"],ps:[10,120,"Pressure switch"],roll:[26,17,"Rollout switch"],gv:[8,86,"Gas valve"],burn:[44,36,"Burner"],ig:[74,13,"Igniter"],fs:[67,49,"Flame sensor"],lim:[90,84,"High limit"],board:[14,238,"Control board"],door:[8,312,"Door switch"]}};
HL.ON={hx:[182,20,"Heat exchanger"],blower:[190,219,"Blower"],filter:[290,262,"Filter"]};
/* a view: k scale, x and y of the furnace's top left corner */
HL.CAM={all:{k:1,x:150,y:100},fire:{k:2.25,x:62,y:-112},draft:{k:1.9,x:96,y:34}};
/* the same views when the record sits under them on a phone: together they must leave room for the text and the slider */
HL.CAMN={all:{k:.63,x:258,y:62},fire:{k:1.75,x:72,y:-98},draft:{k:1.45,x:112,y:24}};
/* capitals would turn µA into MA and mA into MA, so units like these keep their own letters */
HL.cap=t=>String(t).replace(/µ[A-Z]?|\bm[AV]\b/g,u=>`<tspan style="text-transform:none">${u}</tspan>`);
HL.txt=(x,y,t,o={})=>`<text class="lsFix" x="${x}" y="${y}" ${o.id||""} style="font:${o.w||600} ${o.s||14.5}px var(--display),sans-serif;letter-spacing:.045em;text-transform:uppercase;text-anchor:${o.a||"start"}${o.id&&/fill=/.test(o.id)?"":`;fill:${o.c||HA.DK}`}${o.h===0?"":`;paint-order:stroke;stroke:${o.h||"#e2e6e5"};stroke-width:4px;stroke-linejoin:round`}">${HL.cap(t)}</text>`;
HL.num=(x,y,t,o={})=>`<text class="lsFix" x="${x}" y="${y}" ${o.id||""} style="font:500 ${o.s||14}px var(--mono),monospace;text-anchor:${o.a||"start"}${o.id&&/fill=/.test(o.id)?"":`;fill:${o.c||HA.DK}`}${o.h?`;paint-order:stroke;stroke:${o.h};stroke-width:4px;stroke-linejoin:round`:""}">${t}</text>`;
/* a draft reading for the reading boxes, with a small unit */
HL.wc=x=>`${HL.neg(x)} <small>in. w.c.</small>`;
HL.tag=(x1,y1,x2,y2,t,o={})=>{const a=o.a||(x2<x1?"end":"start"),ex=a==="end"?x2+5:a==="start"?x2-5:x2,d=`M${x1} ${y1}L${ex} ${y2-5}`;return `<path d="${d}" stroke="#fff" stroke-opacity=".7" stroke-width="3.4" fill="none"/><path d="${d}" stroke="#39434a" stroke-width="1.3" fill="none"/><circle cx="${x1}" cy="${y1}" r="3" fill="#1f2528" stroke="#fff" stroke-width="1"/>`+HL.txt(x2,y2,t,{a,...o})};
/* names down the left side: they keep clear of each other and of the gas pipe */
HL.side=(cam,type,keys,x,h)=>{const A=HL.AN[type],py=cam.k<.9?-999:cam.y+cam.k*(type===96?78:134),it=keys.filter(k=>A[k]).map(k=>({k,ax:cam.x+cam.k*A[k][0],ay:cam.y+cam.k*A[k][1],o:A[k][3]||A[k][1],n:A[k][2]})).sort((a,b)=>a.o-b.o);let y=-99;
 it.forEach(q=>{q.y=Math.max(q.ay+5,y+20);if(q.y>py-11&&q.y<py+20)q.y=q.ay<py-2&&py-11-y>=20?py-11:py+20;y=q.y});
 for(let i=it.length-1,m=h-8;i>=0;i--){it[i].y=Math.min(it[i].y,m);m=it[i].y-20}return it.map(q=>HL.tag(q.ax,q.ay,x,q.y,q.n)).join("")};
HL.wall=(w,h,fl)=>{let s=`<rect width="${w}" height="${h}" fill="url(#rfHutil)"/><path d="`;for(let y=20,r=0;y<h;y+=76,r++){s+=`M0 ${y}H${w}`;for(let x=r%2?48:120;x<w;x+=144)s+=`M${x} ${y}V${Math.min(h,y+76)}`}return s+`" stroke="#c6cccc" stroke-width="1" fill="none"/>`+(fl<h?`<rect y="${fl}" width="${w}" height="${h-fl}" fill="url(#rfHslab)"/><path d="M0 ${fl+.5}H${w}" stroke="#dcd8cd" stroke-width="1.4"/>`:"")};
/* the furnace standing in the equipment room, w x h, with short stubs of its ducts, or trunk:true for ducts that run on to the right. o: cam, names (left side), on (names on the parts), tap */
HL.furn=(p,m,L,o)=>{const k=HA.pen(p,L),cam=o.camOf?o.small&&o.camOf.n||o.camOf:(o.small?HL.CAMN:HL.CAM)[o.cam||"all"],w=o.w||466,h=o.h||456,type=m.S.type,X=v=>cam.x+cam.k*v,Y=v=>cam.y+cam.k*v,fire=cam.k>1.5;
 let s=`<clipPath id="${p}cl"><rect width="${w}" height="${h}" rx="6"/></clipPath><g clip-path="url(#${p}cl)">`+HL.wall(w,h,Y(344))+`<g transform="translate(${cam.x} ${cam.y}) scale(${cam.k})">`;
 if(o.trunk){const R=Math.ceil((w-cam.x)/cam.k)+4;s+=`<path d="M106 2V-88Q106 -98 116 -98H${R}V-46H277V2Z" fill="url(#rfHduct)" stroke="#66717a" stroke-width="1.4"/><path d="M106 -44H277M340 -98V-46M480 -98V-46M620 -98V-46" stroke="#7f8a90" stroke-width="2"/>`+HA.dash(k.a("aSup"),`M192 -10V-56Q192 -72 208 -72H${R-24}`)+`<path ${k.a("aSupH")} d="M${R-34} -80l12 8 -12 8" fill="none" stroke-width="3" stroke-linecap="round"/>`
  +`<path d="M296 262H${R}V344H296Z" fill="url(#rfHduct)" stroke="#66717a" stroke-width="1.4"/><path d="M400 262V344M540 262V344" stroke="#7f8a90" stroke-width="2"/>`+HA.dash(k.a("aRet"),`M${R} 303H318`)+HA.furnace(p,L)+`</g>`}
 else s+=`<path d="M106 -100V2H277V-100Z" fill="url(#rfHduct)" stroke="#66717a" stroke-width="1.4"/><path d="M106 -47H277" stroke="#7f8a90" stroke-width="2"/>`+HA.dash(k.a("aSup"),"M192 -14V-84")+`<path ${k.a("aSupH")} d="M184 -76l8 -12 8 12" fill="none" stroke-width="3" stroke-linecap="round"/>`
  +`<path d="M296 262H340V344H296Z" fill="url(#rfHduct)" stroke="#66717a" stroke-width="1.4"/>`+HA.furnace(p,L)+`</g>`;
 const on=o.on||(fire?[]:["hx","blower","filter"]);s+=on.map(q=>{const [x,y,n]=HL.ON[q];return HL.txt(q==="filter"&&w<460?w-4:X(x),Y(y),n,{a:q==="filter"&&w<460?"end":"middle",c:q==="filter"?HA.DK:HA.LT,h:q==="filter"?undefined:"#39434a",s:13.5})}).join("");
 if(!fire&&o.duct!==0)s+=HL.txt(X(242),Y(-72),"Supply",{a:"middle",s:13,h:"#ccd4d8"})+HL.num(X(242),Y(-72)+17,k.t("supTxt"),{id:k.a("supTxt"),a:"middle",s:14});
 if(o.names)s+=HL.side(cam,type,o.names,cam.k<.9?X(-152):X(0)-14,h);
 (o.tags||[]).forEach(([t,ax,ay,lx,ly,a])=>{s+=HL.tag(X(ax),Y(ay),X(lx),Y(ly),t,{a})});
 return s+(o.over?o.over(X,Y,k):"")+`</g><rect x=".7" y=".7" width="${w-1.4}" height="${h-1.4}" rx="6" fill="none" stroke="#8b979d" stroke-width="1.4"/>`};
/* ---------- the board's record: what it sees and what it switches on, over time ---------- */
HL.CIN="#58aeea";HL.COUT="#f0a336";HL.COFF="#465259";HL.CBAD="#ff6f55";
/* o: x,y,w,h, rows (keys), one (names and bars on one line), t0 and t1 (a fixed window) or win (the last so many seconds), vals (false hides the readings), head (false leaves the top line out), code (show the code in words) */
HL.NW={oil:176,ahu:160};
HL.recG=(m,o)=>{const all=HL.ROW[m.kind],rows=o.rows?all.filter(r=>o.rows.includes(r[0])):all,hd=o.head===false?8:50,ax=20,rh=(o.h-hd-ax)/rows.length,bx=o.one?o.x+(o.nameW||HL.NW[m.kind]||148):o.x+30,bw=o.x+o.w-14-bx;return {rows,hd,ax,rh,bx,bw}};
/* the bar sits under its name; with room to spare it is thicker and stays close to it */
HL.barH=(o,rh)=>o.one?10:rh>60?15:rh>50?12:8;HL.barY=(o,ry,rh)=>o.one?ry+rh/2-5:rh>50?ry+28:ry+rh-13;
HL.rec=(p,m,o)=>{const {rows,hd,rh,bx,bw}=HL.recG(m,o),{x,y,w,h}=o,yb=y+h-20,T="#eef2f4",D="#a9b5bb";
 let s=`<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#20282d" stroke="#0e1316"/>`;
 if(o.head!==false)s+=`<circle cx="${x+20}" cy="${y+20}" r="13" fill="url(#rfHglow)" id="${p}rLg" opacity="0"/><circle cx="${x+20}" cy="${y+20}" r="6.5" id="${p}rL" fill="#5a4a22" stroke="#0b0d0e"/>`+HL.txt(x+36,y+26,"",{id:`id="${p}rW"`,c:T,h:0,s:19,w:700})+HL.num(x+w-12,y+26,"",{id:`id="${p}rC"`,a:"end",c:"#ffd98a",s:17})+HL.txt(x+36,y+42,"",{id:`id="${p}rK"`,c:D,h:0,s:12.5});
 s+=`<g id="${p}rA"></g>`;rows.forEach(([k,n,d],i)=>{const ry=y+hd+i*rh,ly=o.one?ry+rh/2+5:ry+16,c=d==="in"?HL.CIN:HL.COUT;
  s+=(i?`<path d="M${x+10} ${ry}H${x+w-10}" stroke="#36424a" stroke-width="1"/>`:"")+(d==="in"?`<circle cx="${x+18}" cy="${ly-5}" r="6" id="${p}rl_${k}" stroke="${c}" stroke-width="1.6"/>`:`<rect x="${x+12.5}" y="${ly-10.5}" width="11" height="11" rx="1.5" id="${p}rl_${k}" stroke="${c}" stroke-width="1.6"/>`)
   +HL.txt(x+31,ly,n,{c:T,h:0,s:14.5})+(o.one||o.vals===false?"":HL.num(x+w-12,ly,"",{id:`id="${p}rv_${k}"`,a:"end",c:T,s:13.5}))+`<rect x="${bx}" y="${HL.barY(o,ry,rh)}" width="${bw}" height="${HL.barH(o,rh)}" rx="2" fill="#2d383e"/><g id="${p}rb_${k}"></g>`});
 return s+`<g id="${p}rN"></g></g>`};
HL.stamp=t=>t<100?`${Math.round(t)} s`:`${Math.floor(t/60)}:${String(Math.round(t%60)).padStart(2,"0")}`;
HL.val={furn:(m,k)=>{const S=m.S;return {call:S.calling?"24 V on W":"no call",ind:S.ind?"on":"off",ps:`${HL.neg(S.draft)} in. w.c.`,ign:S.ign?"on":"off",gv:S.gvOn?`${HL.f1(S.man)} in. w.c.`:"closed",fl:`${HL.f1(S.uA)} µA`,bl:S.want?"on":S.st==="run"&&S.bOnT>0?`in ${Math.ceil(S.bOnT)} s`:"off",lim:S.rollOpen?"rollout open":S.limOpen?"limit open":`${HL.f0(S.Tlim)}°F`}[k]}};
 HL.val.oil=(m,k)=>{const S=m.S;return {call:S.calling?"T to T closed":"no call",mot:S.mot?m.F.motorOL?"called, not turning":"on":"off",ign:S.ign?"on":"off",ov:S.valve?S.gph?`${S.gph.toFixed(2)} GPH`:"open":"closed",fl:S.cadR>=20000?"dark":`${Math.round(S.cadR/10)*10} \u03a9`}[k]};
 HL.val.ahu=(m,k)=>{const S=m.S;return {call:S.calling?"24 V on W":"no call",zv:S.calling?S.zv>=.95?"open":`${Math.round(S.zv*100)}% open`:S.zv>.02?"springs shut":"closed",es:S.es?"closed":"open",circ:S.pump?S.gpm>=.05?`${HL.f1(S.gpm)} GPM`:"on":S.es&&!S.svc?"power, not turning":"off",burn:`${HL.f0(S.Tb)}°F`,hot:`${HL.f0(S.Twc)}°F`,bl:S.blowerOn?S.calling?"on":`off in ${Math.ceil(Math.max(0,S.off))} s`:"off"}[k]};
HL.code=m=>m.kind==="furn"?HM.furn.code(m.S,m.F):0;
/* what the one light on the board or the primary is doing */
HL.light=m=>{if(m.kind==="ahu")return `House ${HL.f1(m.S.Troom)}°F, thermostat ${m.S.mode==="heat"?HL.f0(m.V.set)+"°F":"off"}`;if(m.kind==="oil")return m.S.st==="lock"?"Light: \u00bd s on, \u00bd s off: lockout":m.S.st==="recycle"?"Light: 2 s on, 2 s off: waiting":m.S.cadR<HM.OIL.cad?"Light: on, the cell sees light":"Light: off, the cell sees dark";const c=HL.code(m);return c<0?"Light: dark":c?`Light flashes code ${c}: ${HM.flashes(c)}`:"Light: steady, no fault"};
HL.recSet=(p,m,o)=>{const G=id=>document.getElementById(p+id),{rows,hd,rh,bx,bw}=HL.recG(m,o),fix=o.t1!=null,t1=fix?o.t1:m.t,t0=fix?o.t0||0:t1-(o.win||180),X=t=>bx+(t-t0)/(t1-t0)*bw,g=HL.sig[m.kind](m.S,m.F),cut=fix?m.t:1e9,off=m.kind==="furn"&&(!m.S.door||m.F.fuse);
 const put=(e,v)=>{if(e&&e.textContent!==v)e.textContent=v},at=(e,a,v)=>{if(e&&e.getAttribute(a)!==String(v))e.setAttribute(a,v)};
 if(o.head!==false){const [a,b]=o.word?[o.word]:HL.word(m);put(G("rW"),a);put(G("rC"),b!=null&&b>0?(b<100?`${Math.ceil(b-.01)} s`:`${Math.floor(b/60)}:${String(Math.floor(b%60)).padStart(2,"0")}`):"");put(G("rK"),o.code===false?"":HL.light(m))}
 rows.forEach(([k,,d],i)=>{const ry=o.y+hd+i*rh,by=HL.barY(o,ry,rh),bh=HL.barH(o,rh),c=d==="in"?HL.CIN:HL.COUT,bad=k==="lim";at(G("rl_"+k),"fill",off&&k!=="call"?"#20282d":g[k]?c:bad?HL.CBAD:"#20282d");put(G("rv_"+k),HL.val[m.kind](m,k));
  let b="";(m.trk[k]||[]).forEach(([a,z])=>{const e=z===null?(fix?t1:m.t):z;if(e<=t0||a>=t1)return;const xa=X(Math.max(a,t0)),xm=X(Math.min(e,cut,t1)),xe=X(Math.min(e,t1));if(xm>xa)b+=`<rect x="${xa.toFixed(1)}" y="${by}" width="${Math.max(1,xm-xa).toFixed(1)}" height="${bh}" fill="${c}"/>`;if(xe>Math.max(xm,xa))b+=`<rect x="${Math.max(xm,xa).toFixed(1)}" y="${by}" width="${(xe-Math.max(xm,xa)).toFixed(1)}" height="${bh}" fill="${c}" opacity=".26"/>`});
  if(bad){let z=Math.max(t0,0);const end=Math.min(cut,t1);(m.trk.lim||[]).concat([[end,null]]).forEach(([a,e])=>{const q=Math.min(a,end);if(q>z)b+=`<rect x="${X(z).toFixed(1)}" y="${by}" width="${Math.max(1,X(q)-X(z)).toFixed(1)}" height="${bh}" fill="${HL.CBAD}"/>`;z=Math.max(z,e===null?end:e)})}
  const e=G("rb_"+k);if(e&&e._h!==b){e._h=b;e.innerHTML=b}});
 const yb=o.y+o.h-20,span=t1-t0,st=[1,2,5,10,15,30,60,120,300].find(v=>span/v<=(o.w<300?5:6))||600;let ax="";
 const wd=t=>HL.stamp(t).length*7.3;if(fix){let rt=-1;for(let t=Math.ceil(t0/st)*st;t<=t1+1e-6;t+=st){const end=t>t1-1e-6,le=X(t)-(t<=t0?0:end?wd(t):wd(t)/2);if(!end&&X(t)+wd(t)/2+8>X(t1)-((t1/st)%1<1e-6?wd(t1):0)||le<rt+8)continue;rt=le+wd(t);ax+=`<path d="M${X(t).toFixed(1)} ${o.y+hd}V${yb+3}" stroke="#55626a" stroke-width=".8" stroke-dasharray="2 4"/>`+HL.num(X(t).toFixed(1),yb+16,HL.stamp(t),{a:t<=t0?"start":end?"end":"middle",c:"#a9b5bb",s:12})}}
 else [[300,"5 min ago"],[180,span>180?"3 min":"3 min ago"],[120,"2 min"],[60,"1 min"],[0,"now"]].filter(([v])=>v<=span).forEach(([v,n])=>{ax+=`<path d="M${X(t1-v).toFixed(1)} ${o.y+hd}V${yb+3}" stroke="#55626a" stroke-width=".8" stroke-dasharray="2 4"/>`+HL.txt(X(t1-v).toFixed(1),yb+16,n,{a:v===span?"start":v?"middle":"end",c:"#a9b5bb",h:0,s:12.5})});
 if(fix)ax+=`<path d="M${X(m.t).toFixed(1)} ${o.y+hd}V${yb}" stroke="#fff" stroke-width="1" opacity=".22"/>`;
 const A=G("rA");if(A&&A._h!==ax){A._h=ax;A.innerHTML=ax}
 const cx=X(m.t).toFixed(1),N=G("rN"),n=fix?`<path d="${rows.map((_,i)=>{const ry=o.y+hd+i*rh;return o.one?`M${cx} ${ry+3}V${ry+rh-3}`:`M${cx} ${HL.barY(o,ry,rh)-4}V${HL.barY(o,ry,rh)+HL.barH(o,rh)+4}`}).join("")}" stroke="#fff" stroke-width="2.4"/>`:"";if(N&&N._h!==n){N._h=n;N.innerHTML=n}};
HL.led=(p,m,ms)=>{const e=document.getElementById(p+"rL");if(!e)return;const on=m.kind==="oil"?HM.oil.led(m.S,ms):m.kind==="ahu"?m.S.calling:HM.led(HL.code(m),ms);e.setAttribute("fill",on?"#ffb52e":"#5a4a22");document.getElementById(p+"rLg").setAttribute("opacity",on?".95":"0")};
/* ---------- a whole picture: equipment and record ----------
 o: cam, names, on, tags, over (equipment); rec {rows,t0,t1,win,vals,code} or false; side(m) => svg drawn in place of the record; nh: height of the equipment part on one-column screens */
HL.geo=o=>{const n=HL.nar(),ew=n?452:466,eh=!n?456:o.pic?o.nh||330:o.rec!==false&&!o.recOut?o.nh||282:456,rn=o.rec===false?0:(o.rec&&o.rec.rows||HL.ROW[HL.kind]).length;
 const rec=o.rec===false?null:{...o.rec,...(n?{x:0,y:eh+8,w:452,h:rn*22+(o.rec&&o.rec.head===false?28:70),one:true}:{x:478,y:0,w:282,h:456})};return {n,ew,eh,rec,small:n&&eh<456,vb:n?`0 0 452 ${rec&&!o.recOut?eh+8+rec.h:eh}`:"0 0 760 456"}};
/* o.pic = {draw(p,m,L,{w,h}), set(p,m,o), frame(p,m,dt,o)}: a lesson's own picture in the place of the furnace, with the board's record beside it as usual */
/* a lesson can bring its own picture: o.scene = {vb(narrow), draw(p,m,L,narrow,o), set(p,m,narrow,o), frame(p,m,narrow,o)} */
HL.vb=o=>o.scene?o.scene.vb(HL.nar()):HL.geo(o).vb;
HL.draw=(p,m,o)=>{HL.spin(p,m,0);const g=o.scene?null:HL.geo(o),L=HL.look(m,performance.now(),{hide:o.hide&&o.hide(m)});let s=o.scene?o.scene.draw(p,m,L,HL.nar(),o):o.pic?o.pic.draw(p,m,L,{w:g.ew,h:g.eh}):HL.furn(p,m,L,{...o,w:g.ew,h:g.eh,small:g.small});if(g&&g.rec&&!(g.n&&o.recOut))s+=HL.rec(p,m,g.rec);if(!o.tap)s=s.replace(/ tabindex="0"/g,"").replace(/class="part"/g,'class="part" pointer-events="none"');return s};
HL.set=(p,m,o)=>{HA.set(p,HL.look(m,performance.now(),{hide:o.hide&&o.hide(m)}));if(o.scene)return o.scene.set&&o.scene.set(p,m,HL.nar(),o);if(o.pic)o.pic.set(p,m,o);const g=HL.geo(o);if(g.rec&&document.getElementById(p+"rA"))HL.recSet(p,m,g.n&&o.recOut?{...g.rec,...o.recOut}:g.rec)};
HL.frame=(p,m,dt,o={})=>{const ms=performance.now();HL.spin(p,m,dt);HA.set(p,HL.look(m,ms,{hide:o.hide&&o.hide(m)}));HL.led(p,m,ms);if(o.scene&&o.scene.frame)o.scene.frame(p,m,HL.nar(),o);if(o.pic&&o.pic.frame)o.pic.frame(p,m,dt,o)};
/* replaces the inside of a group that nobody taps, only when it has changed */
HL.fill=(id,h)=>{const e=document.getElementById(id);if(e&&e._h!==h){e._h=h;e.innerHTML=h}};
/* a Learn step on a lesson's own scene. o: scene, m(st) => machine (kept until the settings change), after(st,m) */
HL.on=o=>{let k=null,v=null;const m=st=>{const q=JSON.stringify(st);if(q!==k){k=q;v=o.m(st)}return v};return {...o,vb:()=>HL.vb(o),draw(st){const a=m(st);queueMicrotask(()=>{HL.set("hl_",a,o);if(o.after)o.after(st,a)});return HL.draw("hl_",a,o)},frame(st,svg,dt){HL.frame("hl_",m(st),dt,o)}}};
/* a Learn step that moves along a recorded run. o adds: tape, from, to, step, label, start, cam and the rest of HL.draw's settings */
HL.scrub=(t,body,o)=>{const p="hl_",at=st=>(typeof o.tape==="function"?o.tape(st):o.tape).at(st.t),R=o.rec===false?false:{t0:o.from,t1:o.to,...o.rec},q=st=>({...o,...(o.by?o.by(st):{}),rec:R});
 return {t,body,math:o.math,vb:st=>HL.vb(q(st)),init:{t:o.start??o.from,...o.init},ctl:K.ctl(...(o.ctl||[]),["t",o.label||"Seconds since the call",o.from,o.to,o.step||1,v=>`${v} s`]),play:["t",o.by1||o.step||1,o.ms||200],
  draw(st){const m=at(st),c=q(st);clearTimeout(HL.tmr);const s=HL.draw(p,m,c);queueMicrotask(()=>HL.set(p,m,c));return s},frame(st,svg,dt){if(document.getElementById(p+"rL")||document.getElementById(p+"led"))HL.frame(p,at(st),dt,q(st))}}};
/* ---------- running panels (K.run) ----------
 o: kind, p (id prefix), the drawing settings of HL.draw, note(m), reads(m), groups(m), act(key,m), tap(key,m). On one-column screens the record moves out of the drawing to the top of the controls. */
HL.SPD=[["Pause",0],["Real time",1],["5x",5],["20x",20]];
HL.OUT=()=>({x:0,y:0,w:452,h:HL.ROW[HL.kind].length*22+86});
HL.panel=o=>{const p=o.p,q=m=>o.at?{...o,...o.at(m)}:o;let el=null;
 const cfg={pre:o.pre,vb:m=>HL.vb({...q(m),recOut:HL.OUT()}),init:o.init,step:o.step||HL.step,key:m=>HL.nar()+"|"+m.S.type+"|"+(m.view||""),draw:m=>HL.draw(p,m,{...q(m),recOut:HL.OUT(),tap:!!o.tap}),
 patch:(m,svg)=>{const c=q(m);HL.set(p,m,{...c,recOut:HL.OUT()});svg.querySelectorAll(".part").forEach(e=>e.classList.toggle("on",!!m.pick&&e.dataset.p===m.pick))},frame:(m,dt)=>HL.frame(p,m,dt,q(m)),
 after:m=>{const side=document.getElementById((o.pre||"")+"seeSvg").closest(".lsSee").querySelector(".lsSide");let b=side.querySelector(".hlRec");const out=HL.nar()&&q(m).rec!==false&&!o.scene;if(out&&!b){side.querySelector(".runN").insertAdjacentHTML("afterend",`<div class="hlRec"><svg viewBox="0 0 452 ${HL.OUT().h}" role="img" aria-label="What the control board sees and switches on, over the last minutes">${HL.rec(p,m,{...q(m).rec,...HL.OUT(),one:true})}</svg></div>`);HL.recSet(p,m,{...q(m).rec,...HL.OUT(),one:true})}else if(!out&&b)b.remove()},
 reads:o.reads,note:o.note,groups:o.groups,act:o.act,speeds:o.speeds||HL.SPD,sliders:o.sliders,sliderT:o.sliderT,set:o.set};if(o.tap)cfg.tap=o.tap;return K.run(cfg)};
/* See it. m: settings for HL.new, ready(m,start) runs once the machine is there, faults [[key,label]], parts {key:[name,what it does,(m)=>what it does now]}, same {drawing key: parts key} */
HL.see=o=>HL.panel({...o,p:"hs_",init:st=>{const m=HL.new(o.kind,{...o.m,...st,V:{...(o.m||{}).V,...st.V},F:{...(o.m||{}).F,...st.F}});if(o.ready)o.ready(m,st);return m},
 tap:(k,m)=>{const q=(o.same||{})[k]||k;m.pick=m.pick===q||!o.parts[q]?null:q},note:m=>m.pick?HL.partNote(o.parts[m.pick],m):o.note(m),
 groups:m=>o.groups(m).concat(o.faults?[["Break something",o.faults.map(([k,l])=>["f_"+k,l,{on:!!m.F[k]}])]]:[]),act:(k,m)=>{if(k.startsWith("f_")){const f=k.slice(2);m.F[f]=!m.F[f]}else o.act(k,m)}});
HL.partNote=([n,what,now],m)=>`<b>${n}.</b> ${what}${now?` <b>Now:</b> ${now(m)}`:""}`;
/* ---------- a service call on running equipment ----------
 o: t, intro, kind, m (faults and settings), warm (seconds it has run before you get there), arrive (first note), see(m) => what anyone can see [[label,text]], checks [{k,l (button),run(m) time passes until the moment to look,say(m) => what you find,read:[label,(m)=>live reading]}],
 prove [check keys; an inner list means all of those], hide [faults the drawing leaves out until one of the proving checks is made], causes [[key,label]], ans, why, hint, fix [[label, true if right, what happens], ...], ctl(m) more buttons, act(key,m) */
HL.call=o=>({t:o.t,intro:o.intro,live:{ans:o.ans,prove:o.prove.flat(),fix:o.fix?o.fix.findIndex(f=>f[1]):-1},mount(el,done){const pre=K.uid("hc")+"_",p=pre+"d_";let M=null;
 const proved=m=>o.prove.some(k=>Array.isArray(k)?k.every(x=>m.did[x]):m.did[k]),hid=m=>!proved(m)&&o.hide?Object.fromEntries(o.hide.map(k=>[k,false])):null,say=(x,m)=>typeof x==="function"?x(m):x;
 const rec={word:"The board's record",...o.rec,vals:false},pan=HL.panel({...o,p,pre,rec:o.rec===false?false:rec,at:m=>({rec:o.rec===false?false:{...rec,code:!!m.did.code}}),hide:hid,init:()=>{const m=M=HL.new(o.kind,o.m||{});if(o.warm)HL.step(m,o.warm);if(o.ready)o.ready(m);m.did={};m.found=[];return m},
  reads:m=>o.see(m).concat(o.checks.filter(c=>c.read&&m.did[c.k]).map(c=>[c.read[0],say(c.read[1],m),c.read[2]&&c.read[2](m)])),
  note:m=>m.last||o.arrive,groups:m=>[["Check something",o.checks.map(c=>["k_"+c.k,c.l,{on:!!m.did[c.k]}])]].concat(o.ctl?o.ctl(m):[["Thermostat",[["t_on",`Call for heat`,{on:m.V.set>=70}],["t_off","Turn it down",{on:m.V.set<70}]]]]),
  act:(k,m)=>{if(k==="t_on")m.V.set=o.m&&o.m.V&&o.m.V.set||72;else if(k==="t_off")m.V.set=55;else if(k.startsWith("k_")){const c=o.checks.find(c=>c.k===k.slice(2));if(c.run)c.run(m);const t=say(c.say,m);m.did[c.k]=1;m.last=`<b>${c.l}.</b> ${t}`;m.found=m.found.filter(f=>f[0]!==c.k).concat([[c.k,m.last]]);notes()}else if(o.act)o.act(k,m)}});
 pan.mount(el);const q=c=>el.querySelector(c);q(".lsSee").classList.add("hlSee");
 q(".lsSee").insertAdjacentHTML("beforeend",`<div class="hlW"><div class="group hlF" hidden><h3>What you've found</h3><ul class="cjL hlFl"></ul></div><div class="group hlP"><h3>What's wrong?</h3><select class="casePick" aria-label="What's wrong?"><option value="">Choose...</option>${o.causes.map(([k,n])=>`<option value="${k}">${n}</option>`).join("")}</select><div class="btns"><button type="button" class="btn blue caseCheck">Check</button></div><p class="caseRes" aria-live="polite"></p><div class="hlFx" hidden></div></div></div>`);
 const notes=()=>{q(".hlF").hidden=!M.found.length;q(".hlFl").innerHTML=M.found.map(f=>`<li>${f[1]}</li>`).join("")};
 const res=(c,h)=>{const r=q(".caseRes");r.className="caseRes"+(c?" lsRes "+c:"");r.innerHTML=h};
 el.addEventListener("click",e=>{if(e.target.id===pre+"seeReset"){notes();res("","");q(".hlFx").hidden=true}
  if(e.target.closest(".caseCheck")){const v=q(".casePick").value;if(!v)return res("","Pick a cause first.");
   if(v!==o.ans){q(".hlFx").hidden=true;return res("no","That isn't it. "+say(o.hint,M))}
   if(!proved(M))return res("mid","You may be right, but nothing you've checked proves it yet. Make the check that would settle it, then press Check again.");
   if(!o.fix){res("ok","Right. "+say(o.why,M));return done(true)}
   res("ok","Right. "+say(o.why,M)+" <b>What do you do about it?</b>");const f=q(".hlFx");f.hidden=false;f.innerHTML=`<div class="btns">${o.fix.map((x,i)=>`<button type="button" class="btn ordB" data-fx="${i}">${x[0]}</button>`).join("")}</div><p class="fxR" aria-live="polite"></p>`}
  const b=e.target.closest("[data-fx]");if(b){const x=o.fix[+b.dataset.fx],r=q(".fxR");r.className="fxR lsRes "+(x[1]?"ok":"no");r.innerHTML=x[2];if(x[1])done(true)}})}});
/* ---------- the four outputs in your hands ----------
 Three rounds: a normal start and stop, one start that goes wrong, one run that goes wrong. m.h keeps the score. */
HL.HT={ind:"Inducer",ign:"Igniter",gv:"Gas valve",bl:"Blower"};
HL.hand=o=>{const p="hh_",R2=["ventFull","ign","fsDirty","psStuck"],R3=["ventLate","fsLate"];
 const fresh=(round,fault)=>{const f=fault!=null?fault:round===1?"":K.pick(round===2?R2:R3),m=HL.new("furn",{V:{set:72},F:f==="ventFull"||f==="ign"||f==="fsDirty"||f==="psStuck"?{[f]:true}:{},s:{hand:{ind:false,ign:false,gv:false,bl:false},pool:0,calling:true}});
  m.spd=2;m.h={round,fault:f,bad:[],hint:"",t:{},purge:0,trial:0,lost:0,open:0,proved:false,fail:false};m.clock=()=>HL.clock(m);HM.furn.step(m.S,m.F,m.V,.01,()=>{});HL.mark(m);return m};
 const bad=(m,k,t)=>{const h=m.h;if(h.bad.some(b=>b[0]===k))return;h.bad.push([k,t]);h.hint=""};
 const since=(m,k)=>m.h.t[k]==null?0:m.t-m.h.t[k];
 const end=(m,text)=>{const h=m.h;h.over=true;h.pass=!h.bad.length;h.end=text;Object.assign(m.S.hand,{ign:false,gv:false})};
 const one=(m,d)=>{const S=m.S,h=m.h,a={gv:S.gvOn,fl:S.flame};let lit=0;const ev=(t,x)=>{if(t==="lit")lit=x;if(t==="boom"){m.boom="gas";lit=99}};
  HM.furn.step(S,m.F,m.V,d,ev);m.t+=d;HL.mark(m);
  h.purge=S.psC&&S.ind&&!S.gvOn?h.purge+d:S.psC&&S.gvOn?h.purge:0;
  if(lit>=2)bad(m,"bang",lit>=9?"The burner box had filled with gas when it lit. That is an explosion.":`${Math.round(lit)} seconds' worth of gas lit at once: a bang and a flash out of the burner box. The igniter has to be hot before the gas comes on.`);
  if(S.gvOn&&S.uA>=.5&&!h.proved){h.proved=true;h.t.proof=m.t}
  if(S.gvOn&&!h.proved){h.trial+=d;if(h.trial>8)bad(m,"trial","The gas ran more than 7 seconds with no flame signal. A board would have closed the valve.")}else if(!S.gvOn)h.trial=0;
  if(S.gvOn&&h.proved&&S.uA<.5){h.lost+=d;if(h.lost>5)bad(m,"lost","The flame signal was gone and the gas stayed on. A board closes the valve at once.")}else h.lost=0;
  if(S.gvOn&&!S.psC){h.open+=d;if(h.open>5)bad(m,"open","The pressure switch was open and the gas stayed on. Flue gas had no proved way out.")}else h.open=0;
  if(h.proved&&S.hand.ign&&since(m,"proof")>15)bad(m,"ignon","The igniter stayed on long after the flame was proved. That wears it out.");
  if(h.proved&&!S.hand.bl&&S.calling&&since(m,"gas")>75)bad(m,"late","The burners ran more than a minute with no air over the heat exchanger. The high limit would be next.");
  if(!S.calling&&S.gvOn&&since(m,"end")>5)bad(m,"satisfied","The call had ended and the gas stayed on.");
  /* what happens on the way: the call ends, or something fails while it runs */
  if(h.proved&&S.hand.bl&&since(m,"bl")>25){if(h.fault===""&&S.calling){m.V.set=60;h.t.end=m.t}if(h.fault==="ventLate")m.F.ventFull=true;if(h.fault==="fsLate")m.F.fsDirty=true}
  if(h.t.end!=null&&!S.hand.ind&&!S.hand.gv&&!S.hand.bl&&!S.hand.ign)end(m,"")};
 const step=(m,dt)=>{const h=m.h;if(h.over)return;const v=run.speeds[m.spd][1]||1,S=m.S,slow=S.gvOn&&(S.uA<.5||!S.psC);let r=slow?dt/v:dt;h.slow=slow&&v>1;while(r>1e-9&&!h.over){const d=Math.min(.25,r);one(m,d);r-=d}};
 const act=(k,m)=>{const h=m.h,S=m.S,H=S.hand;h.hint="";
  if(k==="next"){h.goto=[h.round+1];return}if(k==="again"){h.goto=[h.round,h.fault];return}if(k==="hint"){const i=HL.ideal(m);h.hint=i?HL.WHY(m,i):HL.WAIT(m);return}
  if(h.over)return;
  if(k==="code"){const f=h.fault,c=H.gv,dark=H.ign&&since(m,"ign")>12&&S.igGlow<.1,low=S.uA<.5;Object.assign(H,{gv:false,ign:false});h.t.off=h.t.off??m.t;
   if(c&&f)bad(m,"codeGas","You reported the fault with the gas valve still open.");
   if(!f)bad(m,"nofault","Nothing was wrong. You left a cold house with a furnace that works.");
   else if(f==="ventFull"&&since(m,"ind")<8)bad(m,"early","Too early. The draft takes a few seconds to build, so give the switch 10 seconds or so before you call it a fault.");
   else if(f==="ign"&&!h.fail&&!dark||f==="fsDirty"&&!h.fail)bad(m,"early","You stopped before anything had failed.");
   else if(f==="ventLate"&&S.psC||f==="fsLate"&&!low)bad(m,"early","You stopped a furnace that was running well.");
   return end(m,HL.HF[f]||"")}
  H[k]=!H[k];const on=H[k];
  if(k==="ind"){if(on){h.t.ind=m.t;if(S.psC&&S.draft<.3)bad(m,"stuck","The pressure switch was already closed with the inducer off. It is stuck or jumpered, so it can't prove a draft. A board won't start with it like that.")}
   else if(S.gvOn)bad(m,"indgas","You stopped the inducer with the gas on.");else if(h.t.off!=null&&m.t-h.t.off<12&&h.proved)bad(m,"post",`The inducer stopped ${Math.round(m.t-h.t.off)} s after the gas. Flue gas was still in the heat exchanger. The post-purge is 15 s.`)}
  if(k==="ign"&&on){h.t.ign=m.t}
  if(k==="gv"){if(on){h.t.gas=m.t;h.proved=false;if(!S.psC)bad(m,"nodraft","You opened the gas valve with the pressure switch open. Nothing proved that the flue gas has a way out.");else if(h.purge+(h.t.ign!=null&&H.ign?0:0)<14)bad(m,"purge",`You opened the gas after ${Math.round(h.purge)} s of proved draft. The prepurge is 15 s, to clear out gas left from before.`)}
   else{h.t.off=m.t;if(!h.proved)h.fail=true;if(S.calling&&h.proved&&!h.fault)bad(m,"stopped","You closed the gas valve while the thermostat was still calling and nothing was wrong.")}}
  if(k==="bl"){if(on){h.t.bl=m.t;if(!h.t.gas||!h.proved||m.t-h.t.gas<18)bad(m,"cold",h.proved?`The blower came on ${Math.round(m.t-h.t.gas)} s after the gas. The heat exchanger is still cold, so the house gets a cold draft.`:"The blower came on with no flame proved. The house gets cold air.")}
   else if(S.calling&&S.gvOn)bad(m,"bloff","You stopped the blower with the burners lit. The heat exchanger will overheat.");else if(h.t.end!=null&&m.t-(h.t.off??m.t)<75)bad(m,"heat",`The blower stopped ${Math.round(m.t-(h.t.off??m.t))} s after the gas, with the heat exchanger still at ${HL.f0(S.Thx)}°F. That heat belongs in the house.`)}};
 let won={},DONE=null;
 const run={kind:"furn",p,pre:"hh",rec:{win:180},names:["ind","ps","gv","ig","fs"],init:st=>fresh(st.round||1,st.fault),step,act:(k,m)=>{act(k,m);if(m.h.over&&m.h.pass){won[m.h.round]=1;if(won[1]&&won[2]&&won[3])DONE(true)}if(m.h.goto){const [r,f]=m.h.goto;pan.run.api.set({round:r>3?1:r,fault:f,spd:m.spd});pan.run.api.S.spd=m.spd}},
  reads:m=>[["Room",`${HL.f1(m.S.Troom)}°F`],["Supply air",m.S.blowerOn?`${HL.f0(m.S.Tsup)}°F`:"no airflow"],["Draft",`${HL.neg(m.S.draft)} in. w.c.`],["Flame signal",`${HL.f1(m.S.uA)} µA`]],
  note:m=>{const h=m.h,b=h.bad[h.bad.length-1],top=`<b>Round ${h.round} of 3.</b> `;
   if(h.over)return top+(h.pass?`<span class="hlOk">Done right.</span> ${h.end||"Every step in order and in time."}`:`<span class="hlNo">Not like the board.</span>`)+(h.bad.length?`<ul class="hlB">${h.bad.map(x=>`<li>${x[1]}</li>`).join("")}</ul>`:"")+(!h.pass&&h.end?h.end:"");
   return top+(b?`<span class="hlNo">${b[1]}</span> `:"")+(h.hint?h.hint:h.t.end!=null?"<b>The thermostat is satisfied.</b> Shut it down.":h.round===1&&!h.t.ind?"The thermostat is calling for heat. Start the furnace.":h.round>1&&!h.t.ind?"A new call for heat. This time something may be wrong.":"")+(h.slow?" (Real time while the gas is on without a flame signal.)":"")},
  groups:m=>{const h=m.h,H=m.S.hand;return h.over?[[h.pass?(h.round<3?"Next":"All three rounds"):"Again",[h.pass?["next",h.round<3?`Round ${h.round+1}`:"Play again from round 1",{blue:true}]:["again","Try this round again",{blue:true}]]]]:[["You switch",Object.entries(HL.HT).map(([k,n])=>[k,`${n}: ${H[k]?"on":"off"}`,{on:H[k]}])],["If something is wrong",[["code","Shut down and flash a code"]]],["Stuck?",[["hint","What would the board do now?"]]]]},speeds:[["Pause",0],["Real time",1],["3x",3],["10x",10]]};
 const pan=HL.panel(run);return {t:o.t,intro:o.intro,byHand:skip=>{const m=pan.run.api.S;if(skip){for(let n=0;n<800&&!HL.ideal(m);n++)one(m,.25);pan.run.api.upd()}return {k:HL.ideal(m),r:m.h.round,over:!!m.h.over}},mount(el,done){DONE=done;pan.mount(el)}}};
/* what the board would do next (null: wait), used for hints and by the site's own test */
HL.ideal=m=>{const S=m.S,H=S.hand,h=m.h,s=k=>h.t[k]==null?0:m.t-h.t[k];if(h.over)return h.pass?"next":"again";
 if(!S.calling){if(H.gv)return "gv";if(H.ign)return "ign";if(H.ind&&s("off")>=15)return "ind";return H.bl&&s("off")>=90?"bl":null}
 if(h.fail||h.t.off!=null&&h.fault)return H.gv?"gv":"code";
 if(!H.ind)return S.psC?"code":"ind";
 if(!S.psC)return H.gv?"gv":s("ind")>12?"code":null;
 if(!H.gv)return h.purge<15?null:!H.ign?"ign":s("ign")>=17?"gv":null;
 if(S.uA<.5)return h.proved?(h.lost>.5?"gv":null):h.trial>=6?"gv":null;
 return H.ign&&s("gas")>=5?"ign":!H.bl&&s("gas")>=25?"bl":null};
HL.WHY=(m,k)=>({ind:m.S.calling?"<b>Inducer on.</b> The pressure switch is open, as it should be with no draft, so the board may start.":"<b>Inducer off.</b> The 15 s post-purge is over.",ign:m.S.hand.ign?"<b>Igniter off.</b> The flame is proved.":"<b>Igniter on.</b> The 15 s prepurge is over. It needs 17 s to get hot.",gv:m.S.hand.gv?(m.S.calling?"<b>Gas valve off.</b> Without a flame signal and a closed pressure switch, the gas may not stay on.":"<b>Gas valve off.</b> The call has ended."):"<b>Gas valve on.</b> The draft is proved, the purge is done and the igniter is hot.",
 bl:m.S.hand.bl?"<b>Blower off.</b> The heat exchanger has cooled down.":"<b>Blower on.</b> It is 25 s since the gas came on and the heat exchanger is warm.",code:"<b>Shut down and flash a code.</b> One of the signals isn't what it should be."})[k]||"";
HL.WAIT=m=>{const S=m.S,H=S.hand,h=m.h;return "<b>Wait.</b> "+(!S.calling?(H.ind?"The inducer clears the last flue gas for 15 s.":"The blower takes the leftover heat out of the steel, about 2 minutes on this board."):!S.psC?"The draft is building. The pressure switch closes at \u22120.65 in. w.c.":!H.gv?(H.ign?"The igniter needs 17 s to get hot.":"The prepurge takes 15 s from when the pressure switch closes."):S.uA<.5?"The burners have 7 s to light and prove.":!H.bl?"The heat exchanger is still cold. The blower waits 25 s from when the gas came on.":"All four signals are right. Keep it running until something changes.")};
HL.clock=m=>{const S=m.S,H=S.hand,h=m.h,s=k=>h.t[k]==null?0:m.t-h.t[k];if(h.over)return [h.pass?"Round done":"Round over"];
 if(!S.calling)return S.gvOn?["Call ended, gas on",s("end")]:["Since the gas went off",s("off")];if(!H.ind)return ["Call for heat",m.t];if(!S.psC)return ["Inducer on, no draft yet",s("ind")];
 if(!H.gv)return H.ign?["Igniter on",s("ign")]:["Draft proved",h.purge];if(S.uA<.5)return ["Gas on, no signal",h.proved?h.lost:h.trial];return ["Since the gas came on",s("gas")]};
/* what was wrong in a round that ends with a code */
HL.HF={ventFull:"The vent was blocked, so the pressure switch never closed. This board would show code 31.",ign:"The igniter was cracked and never got hot. A real board can't see that. It finds out when no flame signal comes, tries four times, then locks out with code 14.",fsDirty:"The burners lit, but the flame sensor was coated and gave only 0.3 µA. The board can't see fire. It only has the signal, so it closes the gas: code 34.",psStuck:"The pressure switch was stuck closed. Code 23.",
 ventLate:"The vent blocked while it ran and the pressure switch opened. Gas off at once: code 31.",fsLate:"The flame signal dropped out while the burners were lit. No signal means no gas: code 34."};
