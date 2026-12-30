/* ============ MOTORS PAGE: what its meter can do besides volts, ohms and amps ============ MF and DOK are explained in wire_tools.js
 v  volts AC. Without a filter it counts every pulse of a drive's output, so there it reads too much       f  volts AC with a low-pass filter, and their Hz
 d  volts DC, + when the red lead is on the higher point       t  diode test, from the red lead to the black one       m  a clamp for signals, milliamps DC
 g  megohmmeter: 250, 500 or 1000 V DC for one or ten minutes. What is connected gets those volts too       k  what the keypad of a drive showed (mot_keys.js) */
const two=o=>o.a&&o.b,noR=u=>({n:"---",u}),neg=s=>s.replace("-","−");
const LIVE1="<b>There are volts here.</b> This test needs a dead circuit. On a drive that means DC too: its bus stays charged for minutes. With the power off, the card of the drive has a button for the wait.";
MF.v.read=(B,o)=>{const x=two(o)?B.volts(o.a,o.b):null;if(x==null)return noR("V");const z=B.hzAt(o.a,o.b),/* against ground every phase only knows two states: half the bus up, half the bus down */y=!z||!z.pk?x:[o.a,o.b].some(k=>B.between(k,null)<3)?x<3?x:z.vd/2:x*z.pk;return {n:num(y),u:"V",x:y}};
/* on this page there is much that V AC doesn't see right */
MF.v.mean=(r,a,b,B)=>{const d=B.dcV(b,a),z=B.hzAt(a,b);if(z&&z.pk&&r.x>3)return `The output of a drive is made of pulses. Without a filter the meter counts every one of them and shows too much. Set it to <b>V filter</b>.`;if(r.x<1&&d!=null&&Math.abs(d)>1)return "0 V AC, but there is <b>direct current</b> here. Set the meter to <b>V DC</b>."};
MF.f={u:"V",m:"V~ filter",near:[2.5,.03],read(B,o){const x=two(o)?B.volts(o.a,o.b):null;if(x==null)return noR("V");const z=B.hzAt(o.a,o.b),y=x>3?z?z.f:60:0;return {n:num(x),u:"V",x,y,sub:y?y.toFixed(1)+" Hz":""}},same:(r,q)=>Math.abs(r.x-q.x)<=Math.max(2.5,.03*Math.max(r.x,q.x))&&Math.abs((r.y||0)-(q.y||0))<=1.2,
 mean:(r,a,b,B)=>r.x<3?"0 V: right now nothing pushes here.":`${Math.round(r.x)} V at ${(r.y||60).toFixed(1)} Hz.`};
MF.d={u:"V",m:"V DC",near:[.6,.03],step:.3,read(B,o){const x=two(o)?B.dcV(o.b,o.a):null;if(x==null)return noR("V");const y=Math.abs(x)<.03?0:x;return {n:neg(num(y)),u:"V",x:y}},
 mean(r,a,b,B){const x=Math.abs(r.x),turn=r.x<-.2?" Red is on the lower point, that's what the minus says.":"",[ia,ta]=a.split(":"),[ib,tb]=b.split(":"),e=ia===ib&&B.els.find(q=>q.p&&q.p.id===ia&&q.t==="sw"&&q.sym!=="wire"&&(q.ta===ta&&q.tb===tb||q.ta===tb&&q.tb===ta));
  if(e)return e.on?x<.5?Math.abs(B.dcV(a,null)||0)>5?"0 V: this contact is <b>closed</b>. Both sides are at the same voltage.":"0 V, but there is no power on either side. This says nothing about the contact.":`It is closed, but ${x.toFixed(1)} V are lost in it.`:x>5?"The volts stand across it: this contact is <b>open</b>."+turn:"The contact is open, but no volts reach it.";
  return x<.2?B.between(a,b)>5?"No DC here, but there is AC between these points.":"0 V DC between these two points.":(Math.abs(x-24)<1.5?"The full 24 V DC stand between these two points.":"DC volts between these two points.")+turn}};
MF.t={u:"V",m:"Diode",near:[.05,.12],step:.03,live:LIVE1,read(B,o){if(!two(o))return noR("V");if(B.hot(o.a,o.b))return {n:"----",u:"V",bad:"live"};const x=B.diode(o.b,o.a);return x==null?noR("V"):x===Infinity?{n:"OL",u:"V",x}:{n:x.toFixed(3),u:"V",x}},same:(r,q)=>(r.bad||"")===(q.bad||"")&&(!!r.bad||(r.x===Infinity||q.x===Infinity?r.x===q.x:Math.abs(r.x-q.x)<=.06)),
 mean:r=>r.x===Infinity?"OL: no way through in this direction.":r.x<.05?"Next to nothing: copper, a closed contact, or a diode that is shorted.":"One good diode lies between these two points: it lets the meter's current through and drops this much."};
MF.o.live=LIVE1;
MF.m={u:"mA",m:"mA DC",cl:1,near:[.35,.03],step:.25,read(B,o){const w=o.w&&B.wires.find(q=>q.id===o.w);if(!w)return noR("mA");const x=Math.abs(B.dcA(w))*1e3;return {n:num(x<.02?0:x),u:"mA",x}},
 mean:r=>r.x<.05?"No current in this wire.":r.x<3.6?"Less than 4 mA. If this is a 4-20 mA signal, it is not a low value, it is trouble.":r.x>21?"More than a 4-20 mA signal ever is.":`If this is a 4-20 mA signal, it stands at (${r.x.toFixed(1)} − 4) ÷ 16 = <b>${Math.round((r.x-4)/16*100)} %</b> of its range.`};
const megTxt=x=>x==null?["---","MΩ"]:x<.005?["0.00","MΩ"]:x<10?[x.toFixed(2),"MΩ"]:x<100?[x.toFixed(1),"MΩ"]:x<1000?[String(Math.round(x)),"MΩ"]:x<1e5?[(x/1e3).toFixed(x<1e4?2:1),"GΩ"]:["OL","GΩ"];
MF.g={u:"MΩ",m:"Megger",near:[.03,.12],step:.05,live:"<b>There are volts here.</b> A megger is only for dead circuits. On a drive wait until its DC bus is empty.",
 at(MT,U){const {a,b}=U.probes,V=MT.V||500,q=MT.mg,is=q&&q.a===a&&q.b===b&&q.V===V;return {a,b,V,min:is&&q.done?q.min:undefined,run:is&&!q.done?q.min*Math.max(.02,q.t):undefined}},
 read(B,o){if(!two(o))return noR("MΩ");if(B.hot(o.a,o.b))return {n:"----",u:"MΩ",bad:"live"};const m=o.min||o.run;if(!m)return noR("MΩ");const x=B.meg(o.a,o.b,o.V,m),[n,u]=megTxt(x);return o.min?{n,u,x:x===Infinity?1e6:x,sub:`${o.V} V, ${o.min} min`}:{n,u,sub:m<1?`${Math.round(m*60)} s`:`${m.toFixed(1)} min`}},
 same:(r,q)=>(r.bad||"")===(q.bad||"")&&(!!r.bad||r.x>1e5&&q.x>1e5||Math.abs(r.x-q.x)<=Math.max(.03,.12*Math.max(r.x,q.x))),
 idle:(MT)=>MT.mg&&!MT.mg.done?"It pushes and waits. A good winding soaks up current at first, so the number climbs.":"Press one of the two test buttons.",
 mean:(r,a,b,B)=>r.x<1?"Less than 1 MΩ: this may not run. There is damp, dirt or damage between the copper and the frame.":r.x<5?"Low. For a motor like this IEEE 43 asks for at least 5 MΩ after one minute, with the winding at 104°F.":"That is over 5 MΩ, the least that IEEE 43 asks of a motor like this at 104°F. A warm winding reads less, a cool one more.",
 ui:(MT,U)=>`<span class="bSeg">${[250,500,1000].map(v=>`<button data-a="megV" data-v="${v}" aria-pressed="${(MT.V||500)===v}">${v} V</button>`).join("")}</span><span class="megT"><button class="btn sm go" data-a="megT" data-v="1">Test 1 min</button><button class="btn sm" data-a="megT" data-v="10">10 min</button></span>`,
 bench(BN){const {ACT,MT,U,H}=BN,{acted}=H;let tm=0;/* a result counts for the leads and the wires as they were */H.acted=a=>{if(a.k!=="meg")MT.mg=null;acted(a)};ACT.megV=d=>{clearInterval(tm);MT.V=+d.v;MT.mg=null;BN.meterShow()};
  ACT.megT=d=>{const {a,b}=U.probes,B=BN.B,V=MT.V||500;clearInterval(tm);if(!a||!b)return BN.say("Put both leads on first.");if(a===b)return BN.say("Both leads are on the same point.");if(B.hot(a,b)){BN.jot();return BN.lcd()}
   BN.act({k:"meg",a,b,V});const q=MT.mg={a,b,V,min:+d.v,t:0,done:false},T=q.min>1?4200:2000,t0=performance.now();BN.meterShow();
   tm=setInterval(()=>{if(MT.mg!==q||BN.B!==B||U.probes.a!==a||U.probes.b!==b||MT.fn!=="g"){clearInterval(tm);return}q.t=Math.min(1,(performance.now()-t0)/T);if(q.t>=1){q.done=true;clearInterval(tm);BN.meterShow();BN.jot()}else BN.lcd()},60)}}};
/* the volts of a megger go everywhere they find copper. A drive on the same wires doesn't stand them */
DOK.meg=(B,a)=>{const N=B.nets(),hot=[a.a,a.b].filter(k=>!mIs(B,N.members[N.net.get(k)]||[],"gnd"));B.ofType("vfd").forEach(p=>{if(p.st.burnt==="all")return;const hit=hot.some(k=>["L1","L2","L3","T1","T2","T3","DP","DM"].some(t=>{const r=B.ohms(k,tkey(p.id,t));return r!=null&&r<1e4}));if(!hit||a.V<250)return;Object.assign(p.st,{burnt:"all",run:false,pw:false,hz:0,flt:0,mode:"off"});B.say(`Snap. ${p.label} was still connected and got the megger's ${a.V} V. Its transistors are dead. Take the motor leads off the drive first.`,"bad")})};
DOK.key=(B,a,p)=>{if(p)kpKey(p,a.key,B)};
/* ---------- the keypad: pages that were looked at are readings too ---------- */
const kpSame=(x,y)=>x.length===y.length&&x.every((q,i)=>{const w=y[i];return q[0]===w[0]&&(q[2]!==undefined&&w[2]!==undefined?Math.abs(q[2]-w[2])<=(q[3]||.5):q[1]===w[1])}),kpLine=l=>l.map(q=>q[0]&&q[1]?`${q[0]} ${q[1]}`:q[0]||q[1]).join(", ");
MF.k={u:"",m:"",read(B,o){const p=B.byId(o.p),q=kpRead(p,B,o.pg);return {n:"",u:"",x:0,l:q.l}},same:(r,q)=>kpSame(r.l,q.l),
 diff(r,q){const i=r.l.findIndex((x,n)=>!q.l[n]||!kpSame([x],[q.l[n]])),f=x=>x?x[0]&&x[1]?`${x[0]} ${x[1]}`:x[0]||x[1]:"nothing";return i<0?["fewer lines",f(q.l[r.l.length])]:[f(r.l[i]),f(q.l[i])]},
 bench(BN){const {H,S,ACT}=BN,{acted,live,cardTop}=H;let was=null;
  const note=(p,force)=>{const m=H.at();if(!m.reads||!H.notes())return;const B=BN.B,pg=kpAt(p);if(!pg)return;/* a number that runs away under the eyes is no reading yet */if(!kpCalm(p))force=false;const q=kpRead(p,B,pg),k="k"+p.id+pg,last=[...m.reads].reverse().find(r=>r.k===k);const near=last&&kpSame(last.l,q.l),more=near&&!force&&BN.doneSince(m,k);if(near&&!more&&(!force||m.reads[m.reads.length-1]===last)){BN.stillSo(m,k,{l:q.l,s:kpLine(q.l)});was=null;return}
   if(!force){const j=k+JSON.stringify(q.l.map(x=>x[2]===undefined?x[1]:Math.round(x[2]*2)));if(was!==j){was=j;return}was=null}
   const e={k,fn:"k",o:{p:p.id,pg},x:0,l:q.l,n:`${p.label||"Drive"}, ${low1st(q.t)}`,s:kpLine(q.l),t:B.simT,on:isOn(B),A:[],B:[],mv:m.t&&m.t.moved};if(m.acts)m.acts.push({t:B.simT,r:e});if(more)return;m.reads.push(e);H.noted(e)},
   open=()=>S.card&&S.card.p&&S.card.p.type==="vfd"?S.card.p:null;
  H.acted=a=>{acted(a);const p=open();if(p){kpLive(BN,p);if(a.k==="key"||a.k==="flip")note(p,true)}};
  H.live=()=>{live();const p=open();if(p){kpLive(BN,p);note(p)}};
  H.cardTop=p=>p.type==="vfd"?kpCard(p,BN.B):p.type==="m3"||p.type==="m9"?motPlate(p):cardTop?cardTop(p):"";
  ACT.key=d=>{const p=open();if(p)BN.act({k:"key",p:p.id,key:d.v})}}};
