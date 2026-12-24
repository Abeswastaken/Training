/* ============ PNEUMATIC BUILDER: what is wrong or risky on somebody's own board ============
 boardCheck(B)  [[kind, text, part id], …]  kind: "bad" it can't work, "warn" it works but look at it, "ok" right as it is */
const MAINED=["tstat","rc","rev","avg","hisel","losel","booster","ratio","grad","ip"],MOVED=["v2","v3","damper"];
function boardCheck(B){const out=[],L=(p,t)=>B.isLinked(p,t),has=t=>B.parts.some(p=>p.type===t),fed=(p,t,f)=>B.mates(p,t).some(([q,s])=>q!==p&&f(q,s)),add=(k,s,p)=>out.push([k,s,p&&p.id]);
 if(!B.parts.length)return [["warn","There is nothing on the board yet.",null]];
 const N=p=>`<b>${p.label||T[p.type].name}</b>: `;
 if(has("comp")&&!has("dryer"))add("warn","There is no air dryer. Water from the compressor gets into the tubes and plugs restrictors and nozzles.",B.ofType("comp")[0]);
 B.parts.forEach(p=>{const t=p.type,s=p.st;
  if(MAINED.includes(t)&&!portIdle(p,"M")){if(!L(p,"M"))add("bad",N(p)+"nothing feeds its M fitting. It needs main air.",p);else if(B.p(p,"M")<10&&!B.off)add("bad",N(p)+`only ${psi(B.p(p,"M"))} of main air on M. It needs about 20 psi, day/night kinds 13 and 18 psi.`,p)}
  if(MAINED.includes(t)||MOVED.includes(t)||t==="pe"){const hi=Math.max(0,...portsOf(p).filter(q=>q[4]==="air"&&q[1]!=null).map(q=>B.p(p,q[0])));if(hi>25.5)add("bad",N(p)+`${psi(hi)} on its fittings. That is tank pressure: thermostats are made for 25 psi, actuators for 30. Feed it from the PRV.`,p)}
  if(t==="tstat"&&s.pipes===1)add(...(fed(p,"B",q=>q.type==="restrictor")?["ok",N(p)+"one-pipe, and fed through a restrictor.",p]:["bad",N(p)+"a one-pipe thermostat only lets air out. Feed its tube with main air through a 0.005 in. restrictor.",p]));
  if(/^x(room|duct|well|out)$/.test(t)&&!fed(p,"B",(q,u)=>q.type==="restrictor"||q.type==="rc"&&u==="CV"))add("bad",N(p)+"a transmitter only lets air out. Feed it through a 0.007 in. restrictor, or from the CV fitting of a receiver-controller.",p);
  if(MOVED.includes(t)){if(!L(p,"A"))add("warn",N(p)+"no signal reaches its actuator.",p);
   else if(fed(p,"A",(q,u)=>["prv","prv2","main"].includes(q.type)&&u==="OUT"))add("warn",N(p)+"its actuator is on main air, so it always stands at one end. Put a thermostat or a controller in between.",p);
   if(s.pos&&!L(p,"M"))add("bad",N(p)+"its positioner has no main air on M.",p)}
  if((t==="tstat"||t==="rc")&&!B.targets(p,"B").length)add("warn",N(p)+"its signal goes nowhere. Run a tube from B to a valve, a damper or a relay.",p);
  if(t==="pe"&&!L(p,"W")&&!L(p,"Bk"))add("warn",N(p)+"no wire on either of its contacts.",p);
  if(["pump","fan","boiler","chiller"].includes(t)&&s.hoa==="auto"&&!L(p,"E"))add("warn",N(p)+"it is on Auto, but nothing is wired to it, so it never runs.",p);
  if(t==="v3"){const ok=B.bodyOk(p);if(ok===false)add("bad",N(p)+`the water runs the wrong way through this ${s.body} body. The flow grabs the plug and slams it onto its seat.`,p);else if(ok&&["NO","NC","COM"].some(q=>!L(p,q)))add("warn",N(p)+"one of its three ports has no pipe.",p)}
  if(t==="damper"){const D=B.nets("duct"),out=["D1","D2"].some(d=>D.members[D.net.get(pkey(p.id,d))].some(k=>B.byId(k.split(":")[0]).type==="louver"));if(out)add(...(s.normal==="NO"?["warn",N(p)+"without air it stands open, and freezing outdoor air falls in. Outdoor and exhaust dampers are normally closed (NC).",p]:["ok",N(p)+"without air it shuts and keeps the cold out.",p]))}});
 /* does each controller move its valves the right way */
 B.parts.filter(p=>p.type==="tstat"||p.type==="rc").forEach(c=>{const act=c.type==="tstat"?c.st._act||c.st.act:c.st.act,cs=act==="DA"?1:-1,tg=B.targets(c,"B").filter(x=>x.dev.type==="v2"||x.dev.type==="v3");
  tg.forEach(({dev,sign})=>{const f=B.failsafe(dev);if(!f)return add("warn",N(dev)+"no water runs through it, so there is nothing to check. Pipe it into a loop with a running pump.",dev);
   if(f.heating==null)return add("warn",N(dev)+"it is in a loop without a boiler or a chiller.",dev);
   const h=f.heating,lost=f.toLoad?`full ${h?"heat":"cooling"}`:dev.type==="v3"?`${h?"no heat":"no cooling"}, the water goes around`:`no ${h?"heat":"cooling"}`,good=(f.toLoad?-1:1)*cs*sign*(h?1:-1)<0;
   add(good?"ok":"bad",N(dev)+`lost air means ${lost}. ${c.label} is ${act==="DA"?"direct":"reverse"} acting${sign<0?", turned over by a relay":""}: ${good?`a warmer room gets ${h?"less heat":"more cooling"}, as it should.`:`a warmer room gets ${h?"more heat":"less cooling"} and runs away. Use a ${act==="DA"?"reverse":"direct"} acting one, change the valve, or add a reversing relay.`}`,dev)});
  if(c.type==="tstat"&&tg.length===1){const r=moveRange(tg[0].dev);if(r[0]>9.5||r[1]<6.5)add("warn",N(tg[0].dev)+`it moves from ${r[0]} to ${r[1]} psi, but ${c.label} sends about 8 psi at its setting. The room will settle a few degrees off.`,tg[0].dev)}
  for(let i=0;i<tg.length;i++)for(let j=i+1;j<tg.length;j++){const a=tg[i].dev,b=tg[j].dev,fa=B.failsafe(a),fb=B.failsafe(b);if(!fa||!fb||fa.heating==null||fb.heating==null||fa.heating===fb.heating||tg[i].sign!==tg[j].sign)continue;
   const x=moveRange(a),y=moveRange(b),gap=Math.max(x[0],y[0])-Math.min(x[1],y[1]);if(gap<0)add("bad",N(a)+`it moves from ${x[0]} to ${x[1]} psi and ${b.label} from ${y[0]} to ${y[1]} psi. They overlap, so heating and cooling run at the same time. Use 3 to 7 and 9 to 13 psi.`,a);else add("ok",N(a)+`it takes turns with ${b.label}, with a gap of ${f1(gap)} psi.`,a)}});
 const rank={bad:0,warn:1,ok:2};return out.sort((a,b)=>rank[a[0]]-rank[b[0]])}
/* a saved board: keeps the parts and lines this page knows, so an old or damaged file can't break it */
function boardRead(d){if(!d||!Array.isArray(d.parts)||!Array.isArray(d.links))return null;
 const num=(v,a,b,z)=>typeof v==="number"&&isFinite(v)?clampv(Math.round(v/10)*10,a,b):z,parts=d.parts.filter(p=>p&&typeof p.id==="string"&&T[p.type]).map(p=>{const t=T[p.type],st=t.init(),s=p.st&&typeof p.st==="object"?p.st:{};Object.keys(s).forEach(k=>{const v=s[k];if(["string","number","boolean"].includes(typeof v)&&(typeof v!=="number"||isFinite(v)))st[k]=typeof v==="string"?v.replace(/[^\w. -]/g,"").slice(0,24):v});
  (t.settings||[]).forEach(([k,,kind,o])=>{if(kind==="sel"&&!o.some(q=>q[0]===st[k]))st[k]=t.init()[k]??o[0][0]});
  const q={id:p.id.replace(/[^\w]/g,"").slice(0,12),type:p.type,x:num(p.x,0,1600-t.w,0),y:num(p.y,0,1000-t.h,0),label:String(p.label||"").replace(/[<>&"]/g,"").slice(0,40),st};if(typeof p.k==="string")q.k=p.k.slice(0,12);return q});
 const C=mkBoard();C.load({parts,links:[],nid:1,Tout:typeof d.Tout==="number"?clampv(d.Tout,-20,105):30});let n=0;parts.forEach(p=>{n=Math.max(n,+(p.id.match(/\d+/)||[0])[0])});C.nid=n+1;
 d.links.forEach(l=>{if(!l||!l.a||!l.b)return;const a=C.byId(l.a.p),b=C.byId(l.b.p);if(!a||!b||!C.def(a,l.a.t)||!C.def(b,l.b.t))return;try{const x=C.join(a,l.a.t,b,l.b.t);if(l.leak==="small"||l.leak==="big")x.leak=l.leak;if(l.kink===true)x.kink=true}catch(e){}});
 C.changed();return C}
