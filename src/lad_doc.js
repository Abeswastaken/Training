/* ============ LADDER: the drawing itself ============
 B.doc={v: volts between the rails, cols: slots in a line, rungs:[rung, …]}
  rung   {s:"hi" between the rails | "lo" on the 24 V side of the transformer, c:[id of a part or 0, for every slot], b:[branch, …]}
  branch {f,t: from this gap between two slots to that one, p: the row it hangs on (-1 the rung itself, otherwise the number of a branch), c:[…]}
 An empty slot is a plain line. A row that has nothing on it isn't connected to anything.
 docWire(B) turns the drawing into wires and points: every piece of line is one wire, every place where lines meet a point (type jn) the meter can touch.
 The line (the breaker), the fuse of the 24 V side and the thermostat come along by themselves: ln, fu, th.
 ladMk(B,{v,cols},parts,rungs,states) writes a drawing from text. Parts: "key type NAME" in one line each. Rungs, one line each: keys with spaces are in series,
  a|b are in parallel, (a b)|(c d) groups. The line "24:" begins the 24 V side. Loads go to the right rail by themselves */
const dRow=(d,r,k)=>k<0?{f:0,t:d.cols,p:null,c:d.rungs[r].c}:d.rungs[r].b[k];
const dRows=(d,r)=>[-1,...d.rungs[r].b.keys()];
const dKids=(d,r,k)=>d.rungs[r].b.map((b,i)=>i).filter(i=>d.rungs[r].b[i].p===k);
/* the part in a slot, 0 when it is empty */
const dAt=(d,r,k,x)=>{const w=dRow(d,r,k);return w&&x>=w.f&&x<w.t?w.c[x-w.f]:0};
const dBlank=(d,r,k)=>dRow(d,r,k).c.every(q=>!q)&&dKids(d,r,k).every(i=>dBlank(d,r,i));
/* where a part stands: {r,k,x} */
const dFind=(B,id)=>{const d=B.doc;if(d)for(let r=0;r<d.rungs.length;r++)for(const k of dRows(d,r)){const w=dRow(d,r,k),i=w.c.indexOf(id);if(i>=0)return {r,k,x:w.f+i}}return null};
/* rows under one another: the shorter branch lies higher, one that hangs on a branch lies under it. Gives the level of each branch and how many levels there are */
const dLevels=(d,r)=>{const b=d.rungs[r].b,lv=b.map(()=>0),fl=Array(d.cols).fill(0);const go=k=>dKids(d,r,k).sort((i,j)=>b[i].t-b[i].f-b[j].t+b[j].f||i-j).forEach(i=>{let m=k<0?0:lv[k];for(let x=b[i].f;x<b[i].t;x++)m=Math.max(m,fl[x]);lv[i]=m+1;fl.fill(m+1,b[i].f,b[i].t);go(i)});go(-1);return {lv,h:Math.max(0,...lv)+1}};
/* line numbers count every row of the drawing from the top down. base[r]: the number of the first row of a rung */
const dLines=d=>{const base=[];let n=1;d.rungs.forEach((_,r)=>{base.push(n);n+=dLevels(d,r).h});return {base,n:n-1,of:(r,k)=>base[r]+(k<0?0:dLevels(d,r).lv[k])}};
const lineOf=(B,id)=>{const q=dFind(B,id);return q?dLines(B.doc).of(q.r,q.k):0};

/* ---------- from the drawing to wires ---------- */
function docWire(B){const d=B.doc,old=new Map(B.wires.map(w=>[w.id,w])),J=[],W=[],L=dLines(d);
 let P=B.parts.filter(p=>p.type!=="jn");const have=t=>P.find(p=>p.type===t);
 /* what comes along with a drawing */
 const bring=(id,type,label,want)=>{const p=P.find(q=>q.id===id);if(want&&!p){const n={id,type,x:0,y:0,st:T[type].init(),label,k:id};P.push(n);return n}if(!want&&p)P=P.filter(q=>q!==p);return want?p:null};
 const ln=bring("ln","line","Breaker",true),xf=P.find(p=>p.type==="xfmr"&&dFind(B,p.id)),lo=d.rungs.some(g=>g.s==="lo"),fu=bring("fu","fu","FU",!!xf&&lo);bring("th","tstat","Thermostat",P.some(p=>T[p.type].cat==="Thermostat"&&dFind(B,p.id)));
 const [la,lb]=railNames(d.v);ln.st.v=d.v;ln.tm=[[la,0,0,la],[lb,0,0,lb]].concat(d.v===24?[]:[["G",0,0,"ground"]]);if(xf)xf.st.v=d.v;
 const byId=new Map(P.map(p=>[p.id,p])),jn=(id,at,nm)=>{const p={id,type:"jn",x:0,y:0,st:{},label:"",at,nm};J.push(p);return p};
 const tie=(a,b,y,rail)=>{const id=`${a.p.id}.${a.t}-${b.p.id}.${b.t}`,w={id,a:{p:a.p.id,t:a.t},b:{p:b.p.id,t:b.t},c:"bk",y,rail},o=old.get(id);if(o)["off","open","bad","sh"].forEach(k=>{if(o[k])w[k]=o[k]});W.push(w);return w};
 ["hi","lo"].forEach(s=>{const rs=d.rungs.map((g,i)=>i).filter(i=>d.rungs[i].s===s&&!dBlank(d,i,-1));let left=s==="hi"?{p:ln,t:la}:fu?{p:fu,t:"R"}:null,right=s==="hi"?{p:ln,t:lb}:xf?{p:xf,t:"C"}:null;const names=s==="hi"?[la,lb]:["R","C"];
  if(s==="lo"&&fu)tie({p:fu,t:"2"},{p:xf,t:"S1"},"head");
  rs.forEach(r=>{const g=d.rungs[r],{lv}=dLevels(d,r),live=dRows(d,r).filter(k=>k<0||!dBlank(d,r,k)),tee=new Map(),nm=k=>L.of(r,k),kids=k=>live.filter(i=>i>=0&&g.b[i].p===k);
   /* the points on the two rails, from the top down */
   const end=(side,k)=>{const j=jn(`${side}${r}_${k}`,{r,k,side},`${names[side==="L"?0:1]}, line ${nm(k)}`),q={p:j,t:"1"};if(side==="L"){if(left)tie(left,q,null,"L");left=q}else{if(right)tie(right,q,null,"R");right=q}tee.set(`${k}:${side}`,q)};
   live.slice().sort((a,b)=>(a<0?0:lv[a])-(b<0?0:lv[b])).forEach(k=>{const w=dRow(d,r,k);if(w.f===0)end("L",k);if(w.t===d.cols)end("R",k)});
   /* the points where branches leave a row */
   const nameOf=id=>byId.get(id).label||T[byId.get(id).type].name;
   live.forEach(k=>{const w=dRow(d,r,k),at=new Set(kids(k).flatMap(i=>[g.b[i].f,g.b[i].t]).filter(x=>x>0&&x<d.cols));at.forEach(x=>{let a=null,b=null;for(let i=w.f;i<w.t;i++){const id=w.c[i-w.f];if(id){if(i<x)a=id;else if(!b)b=id}}
     tee.set(k+":"+x,{p:jn(`t${r}_${k}_${x}`,{r,k,x},`line ${nm(k)}, ${a&&b?`between ${nameOf(a)} and ${nameOf(b)}`:a?`right of ${nameOf(a)}`:b?`left of ${nameOf(b)}`:"where lines meet"}`),t:"1"})})});
   /* row after row from left to right */
   live.forEach(k=>{const w=dRow(d,r,k),y=[r,k];let cur=w.f===0?tee.get(k+":L"):tee.get(w.p+":"+w.f);
    for(let x=w.f;x<w.t;x++){const j=x>0&&tee.get(k+":"+x);if(j){tie(cur,j,y);cur=j}const p=byId.get(w.c[x-w.f]);if(p){tie(cur,{p,t:"1"},y);cur={p,t:"2"}}}
    const j=w.t<d.cols&&tee.get(k+":"+w.t);if(j){tie(cur,j,y);cur=j}tie(cur,w.t===d.cols?tee.get(k+":R"):tee.get(w.p+":"+w.t),y)})})});
 B.parts=P.concat(J);B.wires=W;B.changed();return B}

/* ---------- where everything stands ----------
 o: P width of a slot, L height of a line, x0 the left rail, top. Gives x(gap), y(r,k), the ends of every wire, and the boxes of rungs and parts */
function docGeo(B,o){const d=B.doc,{P,L}=o,x0=o.x0,x1=x0+d.cols*P,G={x0,x1,P,L,x:g=>x0+g*P,rung:[],row:new Map(),sec:{},n:dLines(d)};let y=o.top;
 ["hi","lo"].forEach(s=>{const rs=d.rungs.map((g,i)=>i).filter(i=>d.rungs[i].s===s);if(!rs.length&&s==="lo")return;const S=G.sec[s]={y0:y,head:0};
  if(s==="lo"){y+=o.head;S.head=y;y+=o.L*.36}else{S.head=y+16;y+=26}
  rs.forEach(r=>{const {lv,h}=dLevels(d,r);G.rung[r]={y,h:h*L,s};dRows(d,r).forEach(k=>G.row.set(r+":"+k,y+(k<0?0:lv[k])*L+L*o.mid));y+=h*L+(o.gap||0)});S.y1=y;y+=o.sep});
 G.H=y-o.sep;G.y=(r,k)=>G.row.get(r+":"+k);
 G.cell=new Map();d.rungs.forEach((g,r)=>dRows(d,r).forEach(k=>{const w=dRow(d,r,k);w.c.forEach((id,i)=>{if(id)G.cell.set(id,{x:G.x(w.f+i+.5),y:G.y(r,k),r,k,i:w.f+i})})}));
 const xm=(x0+x1)/2;/* the 24 V side of the transformer: its winding in the middle, the fuse beside it */
 G.at=(p,t)=>{if(p.type==="line")return t==="G"?{x:x0+P*.62,y:G.sec.hi.head-15}:{x:t===railNames(d.v)[0]?x0:x1,y:G.sec.hi.head};if(p.type==="fu")return {x:x0+P*.95+(t==="R"?-o.e:o.e),y:G.sec.lo.head};if(p.type==="xfmr"&&(t==="S1"||t==="C"))return {x:xm+(t==="S1"?-o.e:o.e),y:G.sec.lo?G.sec.lo.head:0};
  if(p.type==="jn"){const a=p.at;return {x:a.side==="L"?x0:a.side==="R"?x1:G.x(a.x),y:G.y(a.r,a.k)}}const c=G.cell.get(p.id);return c?{x:c.x+(t==="1"?-o.e:o.e),y:c.y}:null};
 G.path=w=>{const a=G.at(B.byId(w.a.p),w.a.t),b=G.at(B.byId(w.b.p),w.b.t);if(!a||!b)return null;const y=w.y==="head"?a.y:w.rail?null:G.y(...w.y),q=y==null?[a,{x:w.rail==="L"?x0:x1,y:a.y},{x:w.rail==="L"?x0:x1,y:b.y},b]:[a,{x:a.x,y},{x:b.x,y},b];return q.filter((p,i)=>!i||Math.abs(p.x-q[i-1].x)>.1||Math.abs(p.y-q[i-1].y)>.1)};
 return G}

/* ---------- from text to a drawing ---------- */
const ladTree=s=>{let i=0;const tk=s.match(/[()|]|[^\s()|]+/g)||[],ser=()=>{const l=[];while(i<tk.length&&tk[i]!==")"){let a=[prim()];while(tk[i]==="|"){i++;a.push(prim())}l.push(a.length>1?{par:a}:a[0])}return l.length===1?l[0]:{ser:l}},prim=()=>{if(tk[i]==="("){i++;const t=ser();if(tk[i]!==")")throw new Error("no ) in "+s);i++;return t}if(!tk[i]||tk[i]==="|")throw new Error("bad line "+s);return {leaf:tk[i++]}};const t=ser();if(i<tk.length)throw new Error("bad line "+s);return t};
const ladW=t=>t.leaf?1:t.ser?t.ser.reduce((s,q)=>s+ladW(q),0):Math.max(...t.par.map(ladW));
function ladMk(B,o,parts,rungs,st={}){B.clear();const load=t=>t.leaf?T[B.key(t.leaf).type].kind==="out":(t.ser||t.par).some(load);
 parts.trim().split("\n").forEach(l=>{const m=l.trim().match(/^(\S+) (\S+)(?: (.*))?$/);if(!m||!T[m[2]])throw new Error("bad part line: "+l);const p=B.add(m[2],0,0,m[3]||T[m[2]].short);p.k=m[1]});
 let s="hi";const R=[];rungs.trim().split("\n").forEach(l=>{l=l.trim();if(l==="24:"){s="lo";return}if(l)R.push([s,ladTree(l)])});
 const cols=o.cols||Math.max(5,...R.map(q=>ladW(q[1]))),d=B.doc={v:o.v,cols,rungs:[]};
 R.forEach(([s,t])=>{const g={s,c:Array(cols).fill(0),b:[]};d.rungs.push(g);
  const put=(t,k,f,e)=>{const row=k<0?{f:0,c:g.c}:g.b[k];if(t.leaf){const p=B.key(t.leaf);if(!p)throw new Error("no part "+t.leaf);if(dFind(B,p.id))throw new Error("twice "+t.leaf);row.c[f-row.f]=p.id;return}
   if(t.par){t.par.forEach((q,i)=>{if(!i)return put(q,k,f,e);g.b.push({f,t:e,p:k,c:Array(e-f).fill(0)});put(q,g.b.length-1,f,e)});return}
   /* what is left over goes in front of the first load, or into the group that has it */
   const slack=e-f-ladW(t),li=t.ser.findIndex(load);let x=f;t.ser.forEach((q,i)=>{let w=ladW(q);if(i===li){if(q.par)w+=slack;else x+=slack}put(q,k,x,x+w);x+=w})};
  const slack=cols-ladW(t);if(t.ser||t.par)put(t,-1,0,cols);else put(t,-1,load(t)?slack:0,cols)});
 /* coils, lights and motors are made for the volts of their line, unless a state says otherwise */
 B.parts.forEach(p=>{const q=dFind(B,p.id);if(q&&p.st.v!==undefined&&p.type!=="xfmr")p.st.v=d.rungs[q.r].s==="lo"?24:o.v;if(st[p.k])Object.assign(p.st,st[p.k])});
 docWire(B);["ln","fu","th"].forEach(k=>{const p=B.byId(k);if(p&&st[k])Object.assign(p.st,st[k])});B.changed();return B}

/* the way along row k of a rung from gap x0 to gap x1, in the same form: [part | {par:[way, way, …]}, …]. ex: branches that don't count */
function waySpan(B,r,k,x0,x1,ex){const d=B.doc,b=d.rungs[r].b,w=dRow(d,r,k),out=[];let x=x0;while(x<x1){const c=dKids(d,r,k).filter(i=>!ex.has(i)&&!dBlank(d,r,i)&&b[i].f===x&&b[i].t<=x1).sort((i,j)=>b[j].t-b[i].t);if(c.length){const t=b[c[0]].t,same=c.filter(i=>b[i].t===t);out.push({par:[waySpan(B,r,k,x,t,new Set([...ex,...same])),...same.map(i=>waySpan(B,r,i,b[i].f,b[i].t,ex))]});x=t}else{const id=w.c[x-w.f];if(id)out.push(B.byId(id));x++}}return out}

/* ---------- what stands in the way of a load ----------
 wayOf(B,p) gives everything that lies in series with a part, from the left rail to the right one: [part | {par:[way, way, …]}, …], each part with side "L" or "R" of it */
function wayOf(B,p){const d=B.doc,q=dFind(B,p.id);if(!q)return null;const r=q.r,b=d.rungs[r].b,span=(k,x0,x1,ex)=>waySpan(B,r,k,x0,x1,ex);
 let L=[],R=[],k=q.k,f=q.x,t=q.x+1;for(;;){const w=dRow(d,r,k),ex=new Set(dKids(d,r,k).filter(i=>b[i].f<t&&b[i].t>f));/* a branch around the part doesn't help it, but it begins and ends somewhere on this row */L=span(k,w.f,f,ex).concat(L);R=R.concat(span(k,t,w.t,ex));if(k<0)break;f=w.f;t=w.t;k=w.p;if(f===0&&t===d.cols)break}
 return {L,R}}
/* is this contact closed right now, faults included */
const isShut=(p,B)=>{const e=B.els.find(q=>q.p===p&&q.t==="sw");return e?e.on:T[p.type].kind==="in"?T[p.type].on(p,B):true};
const shutWay=(l,B)=>l.every(q=>q.par?q.par.some(w=>shutWay(w,B)):T[q.type].kind!=="in"||isShut(q,B));
/* all parts of a way, one list */
const flatWay=l=>l.flatMap(q=>q.par?q.par.flatMap(flatWay):[q]);

/* ---------- changes to a drawing ---------- */
const DOC={
 /* an empty line */
 rung(d,s,at){const g={s,c:Array(d.cols).fill(0),b:[]},hi=d.rungs.filter(q=>q.s==="hi").length,i=at!=null?at:s==="hi"?hi:d.rungs.length;d.rungs.splice(i,0,g);return i},
 drop(B,r){const d=B.doc,ids=dRows(d,r).flatMap(k=>dRow(d,r,k).c).filter(Boolean);d.rungs.splice(r,1);B.parts=B.parts.filter(p=>!ids.includes(p.id))},
 swap(d,r,by){const o=r+by;if(!d.rungs[o]||d.rungs[o].s!==d.rungs[r].s)return false;[d.rungs[r],d.rungs[o]]=[d.rungs[o],d.rungs[r]];return true},
 set(d,q,id){const w=dRow(d,q.r,q.k);w.c[q.x-w.f]=id},
 /* a branch that has nothing on it any more goes away, and what hangs on it moves up to its parent */
 tidy(d,r){const b=d.rungs[r].b;for(let i=b.length-1;i>=0;i--)if(b[i].c.every(q=>!q)&&!b[i].keep){const up=b[i].p;b.splice(i,1);b.forEach(q=>{if(q.p===i)q.p=up;if(q.p>i)q.p--})}},
 take(B,id){const d=B.doc,q=dFind(B,id);if(!q)return null;DOC.set(d,q,0);return q},
 /* a branch next to slot x of a row, from gap f to gap t. Gives its number */
 branch(d,r,k,f,t){d.rungs[r].b.push({f,t,p:k,c:Array(t-f).fill(0)});return d.rungs[r].b.length-1},
 /* the row that branch k hangs on when it goes from f to t: the one it hangs on now, or, when it grows past the end of that one and the other two ends lie together, the row above it. null: it can't go there */
 hang(d,r,k,f,t){let p=d.rungs[r].b[k].p;for(;;){const up=dRow(d,r,p);if(f>=up.f&&t<=up.t)return p;if(p<0||(t>up.t?f!==up.f:t!==up.t))return null;p=up.p}},
 /* how far an end of a branch can go: around what hangs on itself, never halfway across a neighbor */
 range(d,r,k,side){const b=d.rungs[r].b,w=b[k],l=[],ok=(f,t)=>{const p=f<t?DOC.hang(d,r,k,f,t):null;if(p===null)return false;for(let x=w.f;x<w.t;x++)if((x<f||x>=t)&&w.c[x-w.f])return false;if(b.some(q=>q.p===k&&(q.f<f||q.t>t)))return false;return !b.some((q,i)=>i!==k&&q.p===p&&(q.f<f&&q.t>f&&q.t<t||q.f>f&&q.f<t&&q.t>t))};
  for(let x=0;x<=d.cols;x++)if(side==="f"?ok(x,w.t):ok(w.f,x))l.push(x);return l},
 end(d,r,k,side,x){const w=d.rungs[r].b[k];if(!DOC.range(d,r,k,side).includes(x))return false;const f=side==="f"?x:w.f,t=side==="t"?x:w.t,c=[];for(let i=f;i<t;i++)c.push(i>=w.f&&i<w.t?w.c[i-w.f]:0);Object.assign(w,{p:DOC.hang(d,r,k,f,t),f,t,c});return true},
 /* one slot more or less in every line. Less only when the slot before the loads is empty everywhere */
 wider(d){d.rungs.forEach(g=>{const x=DOC.gap(d,g);g.c.splice(x,0,0);g.b.forEach(w=>{if(w.f>=x&&w.f>0){w.f++;w.t++}else if(w.t>x||w.t===d.cols){w.c.splice(Math.max(0,x-w.f),0,0);w.t++}})});d.cols++},
 /* the place in a line where a new slot does the least harm: in front of what lies at the right rail */
 gap(d,g){let x=d.cols;while(x>0&&g.c[x-1])x--;return g.c.every(q=>!q)?d.cols:Math.max(0,x)}
};
