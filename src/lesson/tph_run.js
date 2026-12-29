/* ============ What the lessons of the 3-phase page share ============
 WX (tph_post.js) is the 3-Phase page: its parts, starters, exercises and service calls. WL (wire_run.js, wire_try.js, wire_scene.js) puts them into a lesson.
 TL.t(x,y,text,size,color,anchor)   a word on a drawing
 TL.press(B,"st","start",s)   a finger on a button for s seconds (0.4)
 TL.log(B,o)   writes down what a board does, from the moment o.on(B) turns true: o.q what it notes [key => (B)=>number], T the seconds it keeps. The run before stays, in gray. B.log has it: {run,old}, each {p:[[t,…]],end}
 TL.chart(W,o)  such runs as a chart: h how high, T and unit ("s" | "min") of its time line, Y the most it shows and lo the least (0), yt its marks, yf how they are written, title, lines [[which number, color, name],…], line [value,text] a dashed one across, old the run before too,
               lanes [[name,(place in q)],…] bars under it that show what was in
 TL.bang(x,y), TL.guard(W,B,k,f)  a flash, and one beside part k when the breaker opens     TL.HEAT, TL.heats(W,o)  the heat of the relay and of the windings, as something to log and as its chart
 TL.pair(W,a,b)  two charts, side by side on a wide screen       TL.carry(from,to)  the last run of a board goes along to the next one, as the gray one
 TL.plate(x,y,w,P,o)  the nameplate of a motor, w wide: P {hp v a sf rpm …}, o.lit the lines that are marked
 TL.task(name,o)     rounds with one of the meter exercises of the page (tph_tasks.js), with another answer each time as long as there are any. o.n how many, o.only a filter, o.how a hint of its own
 TL.where(small,desk) one of two values, for a phone and for a desk */
const TL={};
TL.t=(x,y,s,z=14,c="",a="middle",w=700)=>`<text x="${x}" y="${y}" style="font:${w} ${z}px var(--display),sans-serif;text-anchor:${a};letter-spacing:.03em;fill:${c||"var(--ink)"}">${s}</text>`;
TL.where=(small,desk)=>WL.wide()?desk:small;
TL.press=(B,k,b,s=.4)=>{const p=B.key(k);p.st.in=b;B.changed();B.after(s,C=>{C.key(k).st.in="";C.changed()})};
TL.clock=t=>t<59.5?`${t<9.95?t.toFixed(1):Math.round(t)} s`:t<3570?`${Math.floor(Math.round(t)/60)}:${String(Math.round(t)%60).padStart(2,"0")} min`:`${(t/3600).toFixed(1)} h`;
/* a small table that fills in: head, and rows [name, what stands in it, …], now the number of the row that is lit */
TL.tab=(head,rows,now)=>`<table class="tlT"><tbody><tr>${head.map(h=>`<th>${h}</th>`).join("")}</tr>${rows.map((r,i)=>`<tr${i===now?' class="now"':""}><th>${r[0]}</th>${head.slice(1).map((_,j)=>`<td>${r[j+1]||""}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
/* something drawn on top of the board, until it is called again */
TL.over=(W,svg)=>{const s=W.$("board");let g=s.querySelector(":scope>.tlBang");if(!g){if(!svg)return;g=document.createElementNS("http://www.w3.org/2000/svg","g");g.setAttribute("class","tlBang");s.append(g)}g.innerHTML=svg||""};
/* two leads whose insulation is gone touch at x y, 30 apart: bare copper, soot, and a flash in the first moment */
TL.short=(x,y,d=30)=>{WL.defs();return `<ellipse cx="${x}" cy="${y+d/2}" rx="17" ry="${d*.62}" fill="#120d0a" opacity=".6"/><path d="M${x-9} ${y}q9 5 6 ${d*.5}t5 ${d*.5}M${x+7} ${y}q-8 6 -3 ${d*.5}t-4 ${d*.5}" fill="none" stroke="#7a3b12" stroke-width="4" stroke-linecap="round"/><path d="M${x-9} ${y}q9 5 6 ${d*.5}t5 ${d*.5}M${x+7} ${y}q-8 6 -3 ${d*.5}t-4 ${d*.5}" fill="none" stroke="#e79a5a" stroke-width="2" stroke-linecap="round"/><g class="fl"><circle cx="${x}" cy="${y+d/2}" r="46" fill="url(#wsBang)"/><path d="M${x} ${y+d/2-52}l8 36 34 -20 -20 32 40 6 -40 9 21 32 -35 -20 -8 38 -9 -38 -34 20 20 -32 -39 -9 39 -6 -20 -32 34 20Z" fill="#fff3a8" stroke="#ffb12e" stroke-width="2"/></g>`};
/* a flash at x y, and TL.guard: the flash beside part k in the moment the breaker of the panel opens, f(the amps that opened it) */
TL.bang=(x,y)=>{WL.defs();return `<ellipse cx="${x}" cy="${y}" rx="34" ry="20" fill="#120d0a" opacity=".5"/><g class="fl"><circle cx="${x}" cy="${y}" r="58" fill="url(#wsBang)"/><path d="M${x} ${y-60}l9 40 38 -22 -22 36 45 7 -45 10 23 36 -39 -22 -9 43 -10 -43 -38 22 22 -36 -44 -10 44 -7 -22 -36 38 22Z" fill="#fff3a8" stroke="#ffb12e" stroke-width="2"/></g>`};
TL.guard=(W,B,k,f)=>{let shot=false;const e=B.each;B.each=()=>{const r=e?e():false,p=B.key("pa");if(!shot&&!p.st.on){shot=true;const c=B.key(k);TL.over(W,TL.bang(c.x+70,c.y+105));f(p.st.was||0)}return r};return B};
/* ---------- a recorder ---------- */
TL.log=(B,o)=>{const L=B.log=B.log||{run:null,old:null},K=Object.keys(o.q);L.o=o;let was=!!o.on(B);B.each=()=>{const on=!!o.on(B);if(on&&!was){if(L.run&&L.run.p.length>3)L.old=L.run;L.run={t0:B.simT,p:[]}}was=on;const R=L.run;if(!R||R.end)return false;const t=B.simT-R.t0,v=K.map(k=>o.q[k](B)),l=R.p[R.p.length-1];
  if(!l||t-l[0]>=o.T/300||v.some((x,i)=>Math.abs(x-l[i+1])>(o.step||0)&&o.step)){if(l&&v.some((x,i)=>o.jump&&Math.abs(x-l[i+1])>o.jump))R.p.push([t,...l.slice(1)]);R.p.push([t,...v])}if(t>=o.T)R.end=true;return false};return B};
/* the last run of one board goes along to another one, where it stands in the chart as the old one. It is over: the clock of the other board starts anew */
TL.carry=(from,to)=>{const R=from.log&&from.log.run;if(R)R.end=true;to.log.run=R||null;return to};
/* the numbers of a chart may only move, never the chart: its size follows from o alone */
TL.chart=(W,o)=>{const L=W.M.B.log||{},w=Math.max(300,o.half?(W.root.clientWidth-44)/2|0:(W.root.clientWidth||600)-22),min=o.unit==="min",u=min?60:1,lf=o.left||46,rt=o.right||14,tp=26,ln=o.lanes||[],lh=22,h=o.h||140,bt=h-24,H=h+ln.length*lh+(ln.length?6:0),X=t=>Math.round((lf+(w-lf-rt)*Math.min(1,t/o.T))*10)/10,lo=o.lo||0,Y=v=>Math.round((bt-(bt-tp)*Math.min(1.04,(v-lo)/(o.Y-lo)))*10)/10,K=Object.keys((L.o||{q:{}}).q);
 let g="";const step=o.xs||TL.nice(o.T/u,w<520?4:7)*u;for(let t=0;t<=o.T+1e-6;t+=step)g+=`<path d="M${X(t)} ${tp-4}V${bt}" stroke="var(--line)" stroke-width="1" opacity=".55"/>${TL.t(X(t),bt+17,`${Math.round(t/u*10)/10}${t+step>o.T+1e-6?" "+o.unit:""}`,12.5,"var(--muted)",t+step>o.T+1e-6?"end":"middle",600)}`;
 (o.yt||[0,o.Y]).forEach(v=>{g+=`<path d="M${lf} ${Y(v)}H${w-rt}" stroke="var(--line)" stroke-width="1" opacity=".55"/>${TL.t(lf-7,Y(v)+4.5,o.yf?o.yf(v):v,12.5,"var(--muted)","end",600)}`});
 g+=TL.t(lf,14,o.title,13.5,"var(--ink)","start");if(o.line)g+=`<path d="M${lf} ${Y(o.line[0])}H${w-rt}" stroke="var(--ink)" stroke-width="1.4" stroke-dasharray="6 5"/>${TL.t(o.lineAt==="start"?lf+6:w-rt-4,Y(o.line[0])-5,o.line[1],12.5,"var(--ink)",o.lineAt==="start"?"start":"end",600)}`;
 const path=(R,i)=>{let d="";R.p.forEach((p,j)=>{if(p[0]>o.T*1.001)return;d+=`${j?"L":"M"}${X(p[0])} ${Y(p[i+1])}`});return d};
 const runs=[...(o.old&&L.old?[[L.old,true]]:[]),...(L.run?[[L.run,false]]:[])],ends=[];
 runs.forEach(([R,old])=>o.lines.forEach(([k,c,n])=>{const i=K.indexOf(k);if(i<0||!R.p.length)return;g+=`<path d="${path(R,i)}" fill="none" stroke="${old?"var(--muted)":c}" stroke-width="${old?1.8:2.4}"${old?' opacity=".7"':""} stroke-linejoin="round" stroke-linecap="round"/>`;const e=R.p[R.p.length-1];if(!old&&e)ends.push([X(e[0]),Y(e[i+1]),c,n,e[i+1]])}));
 /* the name of a line at its end, and what it stands at. Two that end close together step aside */
 ends.sort((a,b)=>a[1]-b[1]);ends.forEach((e,i)=>{e.y=e[1]-9;if(i&&e.y<ends[i-1].y+16)e.y=ends[i-1].y+16;if(e.y<tp+4)e.y=tp+12});
 ends.forEach(e=>{const s=`${e[3]?e[3]+" ":""}${o.vf?o.vf(e[4]):Math.round(e[4])}`,right=e[0]>w-rt-s.length*7.4-12;g+=`<circle cx="${e[0]}" cy="${e[1]}" r="4.5" fill="${e[2]}" stroke="var(--paper)" stroke-width="2"/><text x="${right?e[0]-7:e[0]+8}" y="${e.y}" style="font:700 13.5px var(--display),sans-serif;text-anchor:${right?"end":"start"};fill:var(--ink);paint-order:stroke;stroke:var(--paper);stroke-width:4px;stroke-linejoin:round">${s}</text>`});
 ln.forEach(([n,k,c],j)=>{const y=h+4+j*lh,i=K.indexOf(k),R=L.run;g+=`<rect x="${lf}" y="${y}" width="${w-lf-rt}" height="${lh-5}" rx="4" fill="var(--panel-edge)" opacity=".45"/>${TL.t(lf-7,y+13,n,13,"var(--ink)","end",600)}`;if(!R)return;let a=null;const bar=(p,q)=>{g+=`<rect x="${X(p)}" y="${y}" width="${Math.max(2,Math.round((X(q)-X(p))*10)/10)}" height="${lh-5}" rx="4" fill="${c||"var(--lsA)"}"/>`};R.p.forEach(p=>{if(p[i+1]&&a===null)a=p[0];else if(!p[i+1]&&a!==null){bar(a,p[0]);a=null}});if(a!==null)bar(a,Math.min(o.T,R.p[R.p.length-1][0]))});
 return `<svg class="tlC" viewBox="0 0 ${w} ${H}" width="${w}" height="${H}" role="img" aria-label="${o.title}">${g}</svg>`};
/* how warm the overload relay ol and the windings of the motor mo are, in % of what trips the one and burns the other: what TL.log notes, and its chart */
TL.HEAT={r:B=>B.key("ol").st.h/1.44*100,m:B=>B.key("mo").st.h/2*100};
TL.heats=(W,o)=>TL.chart(W,{title:o.half||W.root.clientWidth<520?"HEAT IN %: AT 100 IT TRIPS OR BURNS":"HEAT, IN % OF WHAT TRIPS THE RELAY AND OF WHAT BURNS THE WINDINGS",Y:120,yt:[0,50,100],lines:[["r","var(--lsA)","Relay"],["m","var(--lsB)","Windings"]],vf:v=>Math.round(v)+" %",line:[100,""],h:140,left:36,...o});
/* two charts beside each other where there is room for it, else one below the other */
TL.pair=(W,a,b)=>{const half=W.root.clientWidth>=760;return `<div class="tlTwo">${TL.chart(W,{...a,half})}${TL.chart(W,{...b,half})}</div>`};
/* a round step for n marks */
TL.nice=(max,n)=>{const r=max/n,e=10**Math.floor(Math.log10(r));return [1,2,5,10].map(k=>k*e).find(s=>s>=r*.999)};
/* ---------- the nameplate of a motor ---------- */
TL.plate=(x,y,w,P,o={})=>{const R=[["hp","HP",P.hp,"rpm","RPM",P.rpm||1760],["v","VOLTS",P.v,"hz","HZ","60"],["a","FLA",P.a,"ph","PH","3"],["sf","S.F.",P.sf,"amb","AMB","40°C"],...(P.more||[])],s=w/300,rh=31,h=62+R.length*rh,lit=o.lit||[];
 return `<g transform="translate(${x} ${y}) scale(${Math.round(s*1000)/1000})"><ellipse cx="150" cy="${h+3}" rx="148" ry="6" fill="url(#rAO)"/><rect width="300" height="${h}" rx="9" fill="url(#r_alF)" stroke="#4d555a" stroke-width="1.3"/><path d="M9 1.8H291" stroke="#fff" stroke-opacity=".8" stroke-width="1.6"/><rect x="24" y="9" width="252" height="27" rx="3" fill="#1d2327"/>${TL.t(150,28,P.t||"3-PHASE INDUCTION MOTOR",16,"#f3f3ee")}${[[11,12],[289,12],[11,h-12],[289,h-12]].map(([a,b])=>rBolt(a,b,3.6)).join("")}
 ${R.map((r,i)=>{const Y=45+i*rh,c=(k,n,v,X,W)=>`<rect x="${X}" y="${Y}" width="${W}" height="${rh-4}" rx="3.5" fill="${lit.includes(k)?"#fff3c9":"#e9edef"}" stroke="${lit.includes(k)?"#a7741b":"#8d979e"}" stroke-width="${lit.includes(k)?2:.8}"/>${TL.t(X+7,Y+19,n,12.5,"#3b4449","start",600)}${TL.t(X+W-7,Y+20,v,16,"#14181a","end")}`;return c(r[0],r[1],r[2],20,150)+c(r[3],r[4],r[5],178,102)}).join("")}</g>`};
TL.plateH=(w,P)=>(62+(4+((P&&P.more)||[]).length)*31+8)*w/300;
/* ---------- rounds with an exercise of the page ---------- */
TL.task=(name,o={})=>{const D=WX.MTASKS.find(t=>t.n===name);let t=null;return WL.rounds({n:4,h:560,quiet:()=>true,spot:()=>t&&t.spot||null,spots:()=>WL.wide()||!t||!t.spot?null:[["Where it counts",...t.spot]],tell:()=>t&&t.tell?t.tell():"",...o,make(i,used){for(let k=0;k<80;k++){t=D.make();const id=t.kind==="opts"&&k<40?t.opts.find(q=>t.right(q[0])===true)[0]:t.ask+t.why;if(!used.includes(id)&&(!o.only||o.only(t,i))){used.push(id);break}}
  const T=t;return {T,exp:WX.MTASKS.indexOf(D),B:T.B,fn:T.fn,ask:T.ask,kind:T.kind,q:T.q,unit:T.unit,opts:T.opts,hint:o.how||D.how,why:()=>T.why,acts:T.acts,start(W){W.M.t=T},right(v,W){const m=T.need(W.M.reads,{ans:{v}});return m||T.right(v)}}}})};
