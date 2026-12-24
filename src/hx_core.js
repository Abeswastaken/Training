/* ============ HEAT EXCHANGERS: what all rigs on /hx/ share ============
 HXM  physics without a drawing: how much heat gets across, the temperatures along the way, pumps, pipes, steam
 HXA  parts for the drawings (canvas 800 x 560: the machine on top, the graph below)
 HXG  the graph "temperatures along the exchanger"
 HXT  the tools a learner puts on the pipes: one gauge, one clip-on thermometer, one flow meter
 HXS  the test sheet
 Each rig is in its own file (hx_pipe.js, hx_plate.js, ...). °F, gpm, psi, Btu/h. */
const HXM={};
(M=>{const ex=Math.exp;
const cl=M.cl=(v,a,b)=>Math.max(a,Math.min(b,v));
M.to=(x,y,dt,tau)=>x+(y-x)*(1-ex(-dt/tau));
/* share of the largest possible heat that gets across. N = UA over the smaller stream, r = smaller stream over larger.
   cf counterflow, pf parallel, s2 one shell pass with two tube passes, xf crossflow, ph one side boils or condenses */
M.eff=(ty,N,r)=>{if(!(N>0))return 0;if(ty==="ph"||r<.001)return 1-ex(-N);
 if(ty==="pf")return (1-ex(-N*(1+r)))/(1+r);
 if(ty==="s2"){const g=Math.sqrt(1+r*r),e=ex(-N*g);return 2/(1+r+g*(1+e)/(1-e))}
 if(ty==="xf")return 1-ex((ex(-r*Math.pow(N,.78))-1)*Math.pow(N,.22)/r);
 return Math.abs(1-r)<.002?N/(1+N):(1-ex(-N*(1-r)))/(1-r*ex(-N*(1-r)))};
/* two streams meet. Ch and Cc: Btu/h for each degree (500 x gpm for water, 1.08 x CFM for air). A side that stands still takes the other's temperature */
M.meet=(ty,Ch,Cc,Th,Tc,UA)=>{const o={ty,Ch,Cc,Th,Tc,UA},a=Math.min(Ch,Cc),b=Math.max(Ch,Cc);
 if(a<Math.max(1,b*1e-4))return Object.assign(o,{Q:0,ho:Ch<=a?Tc:Th,co:Cc<=a?Th:Tc,e:0,N:0,r:0,still:1});
 if(UA<=0)return Object.assign(o,{Q:0,ho:Th,co:Tc,e:0,N:0,r:0,still:1});
 const e=M.eff(ty,UA/a,a/b),Q=e*a*(Th-Tc);return Object.assign(o,{Q,ho:Th-Q/Ch,co:Tc+Q/Cc,e,N:UA/a,r:a/b})};
/* temperatures at f: 0 = where the hot side comes in, 1 = where it leaves. [hot, cold] and, for two tube passes, [shell, first pass, second pass] */
M.at=(o,f)=>{const {ty,Ch,Cc,Th,Tc,UA}=o;if(o.still)return [o.ho,o.co];
 if(ty==="ph")return [Th,Th-(Th-Tc)*ex(-UA/Cc*(1-f))];
 if(ty==="s2"){const p=M.prof2(o),i=cl(f,0,1)*40,j=Math.min(39,Math.floor(i)),u=i-j;return [0,1,2].map(k=>p[j][k]+(p[j+1][k]-p[j][k])*u)}
 const pf=ty==="pf",k=UA*(pf?1/Ch+1/Cc:1/Ch-1/Cc),D=pf?Th-Tc:Th-o.co,g=Math.abs(k)<1e-7?f:(1-ex(-k*f))/k,h=Th-UA/Ch*D*g;return [h,h-D*ex(-k*f)]};
/* one shell pass, two tube passes, solved step by step from the end where all the pipes connect */
M.prof2=o=>{if(o.p2)return o.p2;const {Ch,Cc,UA}=o,a=UA/2/Ch,b=UA/2/Cc,n=40,sub=6,dx=1/n/sub,d=([s,u,v])=>[-a*(s-u)-a*(s-v),b*(s-u),-b*(s-v)];let y=[o.Th,o.Tc,o.co];const p=[y.slice()];
 for(let i=0;i<n;i++){for(let j=0;j<sub;j++){const k1=d(y),k2=d(y.map((v,q)=>v+dx/2*k1[q])),k3=d(y.map((v,q)=>v+dx/2*k2[q])),k4=d(y.map((v,q)=>v+dx*k3[q]));y=y.map((v,q)=>v+dx/6*(k1[q]+2*k2[q]+2*k3[q]+k4[q]))}p.push(y.slice())}
 /* the two passes meet at the far end: take out the rounding error so the lines close */
 const e=(p[n][1]-p[n][2])/2;p.forEach((q,i)=>{const w=(i/n)**3;q[1]-=e*w;q[2]+=e*w});return o.p2=p};
/* correction for one shell pass and two tube passes, from the four temperatures */
M.F2=(h1,h2,c1,c2)=>{const P=(c2-c1)/(h1-c1),R=(h1-h2)/(c2-c1);if(!(P>0&&P<1&&R>0))return 1;const s=Math.sqrt(R*R+1),L=Math.abs(R-1)<.005?s*P/(1-P):s/(R-1)*Math.log((1-P)/(1-P*R)),g=(2/P-1-R+s)/(2/P-1-R-s);return g>1&&isFinite(L)?cl(L/Math.log(g),.3,1):.5};
M.lmtd=(a,b)=>a<=0||b<=0?0:Math.abs(a-b)<.005*a?(a+b)/2:(a-b)/Math.log(a/b);
/* what the surface does at another flow: each water film gets thinner with speed. R = dirt, as a share of the clean resistance */
M.ua=(d,qh,qc,R=0,m=.75)=>{if(qh<=0||qc<=0)return 0;const a=d.fh??.46,b=d.fc??.46,w=1-a-b;return d.UA/(a*Math.pow(d.qh/qh,m)+b*Math.pow(d.qc/qc,m)+w+R)};
/* a pump pushes water through its strainer, the exchanger, a balancing valve and the rest of the loop.
   o: Hs psi with everything shut, Hd psi at qd gpm, k {s,x,v,r} drops at qd, p0 pressure at the pump inlet. f: how many times harder each part resists */
M.loop=(o,n,f={})=>{const k=o.k,q2=o.qd*o.qd,z=x=>k[x]*(f[x]??1),K=(z("s")+z("x")+z("v")+k.r)/q2,q=n<=0?0:n*Math.sqrt(o.Hs/(K+(o.Hs-o.Hd)/q2)),a=q*q/q2,shut=K>1,p0=o.p0,p1=p0+(q>0?n*n*o.Hs-(o.Hs-o.Hd)*a:0),p2=p1-z("s")*a,p3=p2-z("x")*a;
 return shut&&!o.fine?{q:0,p:[p0,p1,p1,p1],ds:0,dx:0,h:p1-p0}:{q,p:[p0,p1,p2,p3],ds:p1-p2,dx:p2-p3,h:p1-p0}};
/* saturated steam: psi absolute and °F */
M.ST=[[1,101.7],[2,126],[3,141.4],[4,152.9],[5,162.2],[6,170],[8,182.8],[10,193.2],[12,201.9],[14.696,212],[17,219.4],[20,228],[25,240.1],[30,250.3],[35,259.3],[40,267.2],[50,281],[60,292.7],[75,307.6],[100,327.8],[130,347.3]];
const li=(t,x,i,j)=>{let n=1;while(n<t.length-1&&t[n][i]<x)n++;const a=t[n-1],b=t[n];return a[j]+(b[j]-a[j])*(x-a[i])/(b[i]-a[i])};
M.satT=p=>li(M.ST,Math.max(.6,p+14.696),0,1);
M.satP=T=>li(M.ST,Math.max(90,T),1,0)-14.696;
M.hfg=T=>970.3-.62*(T-212);
M.f0=x=>Math.round(x).toLocaleString("en-US");
/* heat in round numbers, as a tech writes it down */
M.btu=q=>{const a=Math.abs(q),r=a>=1e6?1e4:a>=1e5?1e3:a>=1e4?100:10;return (Math.round(q/r)*r).toLocaleString("en-US")};
})(HXM);

/* ---------------------------------------------------------------- drawing parts ---------------------------------------------------------------- */
const HXA={H:"#d8402b",C:"#2f7fd6"};
(A=>{const h=HA,f1=h.f1;
/* water by temperature between the coldest and the hottest that comes in: blue, violet, red */
A.tc=(T,s)=>{const u=h.cl((T-s[0])/(s[1]-s[0]),0,1);return u<.5?h.mix("#2f7fd6","#9a6cc0",u*2):h.mix("#9a6cc0","#d8402b",u*2-1)};
A.br='stroke="#5e400e" stroke-width=".8"';
A.defs=()=>h.defs()+`<defs>
 <linearGradient id="rfXwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eceeed"/><stop offset="1" stop-color="#d9dddc"/></linearGradient>
 <linearGradient id="rfXslab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b7b3a8"/><stop offset="1" stop-color="#8d897e"/></linearGradient>
 <linearGradient id="rfXblue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86b0d3"/><stop offset=".3" stop-color="#4b7fab"/><stop offset=".75" stop-color="#2f587d"/><stop offset="1" stop-color="#1a324a"/></linearGradient>
 <linearGradient id="rfXbluev" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#244665"/><stop offset=".28" stop-color="#7aa6cb"/><stop offset=".65" stop-color="#41719b"/><stop offset="1" stop-color="#1d3850"/></linearGradient>
 <linearGradient id="rfXiron" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93a0a6"/><stop offset=".28" stop-color="#5f6b71"/><stop offset=".72" stop-color="#434d53"/><stop offset="1" stop-color="#23292d"/></linearGradient>
 <linearGradient id="rfXironv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#363e43"/><stop offset=".3" stop-color="#87949a"/><stop offset=".65" stop-color="#4f5a60"/><stop offset="1" stop-color="#23292d"/></linearGradient>
 <linearGradient id="rfXgreen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb893"/><stop offset=".35" stop-color="#3f8158"/><stop offset="1" stop-color="#1b4530"/></linearGradient>
 <linearGradient id="rfXwood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9b380"/><stop offset="1" stop-color="#a87b46"/></linearGradient>
 <pattern id="rfXhat" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#b4bdc2"/><rect width="1.400" height="6" fill="#7d898f"/></pattern>
 <pattern id="rfXcutb" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#d3a848"/><rect width="1.600" height="7" fill="#8a6420"/></pattern>
 <pattern id="rfXfin" width="4" height="8" patternUnits="userSpaceOnUse"><rect width="4" height="8" fill="#e6ecef"/><rect width="1.300" height="8" fill="#9aa8b0"/></pattern>
 <linearGradient id="rfXlayer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8402b"/><stop offset=".55" stop-color="#9a6cc0"/><stop offset="1" stop-color="#2f7fd6"/></linearGradient>
 <pattern id="rfXmesh" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width="4" height="4" fill="#dfe4e6"/><circle cx="2" cy="2" r="1.050" fill="#59656b"/></pattern>
 <pattern id="rfXdirt" width="13" height="9" patternUnits="userSpaceOnUse"><rect width="13" height="9" fill="#8a7450"/><circle cx="3" cy="3" r="2.200" fill="#6d5a3a"/><circle cx="9" cy="6" r="2.600" fill="#a48b60"/><circle cx="11" cy="1.500" r="1.300" fill="#5b4a2e"/></pattern>
</defs>`;
/* a mechanical room: painted block wall and floor. y: where the floor starts */
A.room=(y=338,H=372)=>`<rect width="800" height="${y}" fill="url(#rfXwall)"/><path d="${[1,2,3,4,5,6,7].map(i=>i*46).filter(v=>v<y-6).map((v,i)=>`M0 ${v}H800`+Array.from({length:9},(_,j)=>`M${(j*100+(i%2?50:0))} ${v}v46`).join("")).join("")}" stroke="#cdd2d1" stroke-width="1" fill="none"/><rect y="${y}" width="800" height="${H-y}" fill="url(#rfXslab)"/><path d="M0 ${y+.5}H800" stroke="#e2ded3" stroke-width="1.500"/>`;
A.shade=(cx,cy,rx,ry=4)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#000" opacity=".22"/>`;
A.part=(id,b,o={})=>`<g class="part" data-p="${id}"${o.go?` data-go="${o.go}"`:""}${o.n?` data-n="${o.n}"`:""} tabindex="0">${b}</g>`;
/* steel pipe cut open from end to end. A = id and color of the water */
A.pipe=(d,A1,w=15)=>`<g fill="none" stroke-linejoin="round"><path d="${d}" stroke="transparent" stroke-width="${w+10}"/><path d="${d}" stroke="#161b1e" stroke-width="${w+1.6}"/><path d="${d}" stroke="#616d74" stroke-width="${w}"/><path d="${d}" stroke="#b4bec3" stroke-width="1.100" transform="translate(${f1(-w*.4)} ${f1(-w*.4)})"/><path ${A1} d="${d}" stroke-width="${f1(w*.6)}"/></g>`;
A.cu=(d,A1,w=11)=>`<g fill="none" stroke-linejoin="round"><path d="${d}" stroke="transparent" stroke-width="${w+12}"/><path d="${d}" stroke="#4e2410" stroke-width="${w+1.6}"/><path d="${d}" stroke="#b56f3d" stroke-width="${w}"/><path d="${d}" stroke="#eab88f" stroke-width="1.100" transform="translate(${f1(-w*.36)} ${f1(-w*.36)})"/><path ${A1} d="${d}" stroke-width="${f1(w*.54)}"/></g>`;
/* water on the move */
A.run=(A1,d,w=2)=>`<path ${A1} class="air" d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-dasharray="7 12" stroke-linecap="round" pointer-events="none"/>`;
/* flange pair on a horizontal (v=0) or vertical pipe */
A.fl=(x,y,s=26,v=0)=>v?`<rect x="${x-s/2}" y="${y-5}" width="${s}" height="4.600" rx="1.200" fill="url(#rfXironv)" stroke="#14181b" stroke-width=".8"/><rect x="${x-s/2}" y="${y+.4}" width="${s}" height="4.600" rx="1.200" fill="url(#rfXironv)" stroke="#14181b" stroke-width=".8"/>${[-s/2+3.5,s/2-3.5].map(q=>`<rect x="${f1(x+q-1.9)}" y="${y-7.5}" width="3.800" height="15" rx="1" fill="#c9d1d5" stroke="#2a3136" stroke-width=".6"/>`).join("")}`
 :`<rect x="${x-5}" y="${y-s/2}" width="4.600" height="${s}" rx="1.200" fill="url(#rfXiron)" stroke="#14181b" stroke-width=".8"/><rect x="${x+.4}" y="${y-s/2}" width="4.600" height="${s}" rx="1.200" fill="url(#rfXiron)" stroke="#14181b" stroke-width=".8"/>${[-s/2+3.5,s/2-3.5].map(q=>`<rect x="${x-7.5}" y="${f1(y+q-1.9)}" width="15" height="3.800" rx="1" fill="#c9d1d5" stroke="#2a3136" stroke-width=".6"/>`).join("")}`;
/* inline pump with its motor on top. dir 1 = to the right, -1 = to the left */
A.pump=(k,id,x,y,dir=1,part="pump",n="")=>A.part(part,`${A.fl(x-27,y,28)}${A.fl(x+27,y,28)}<rect x="${x-15}" y="${y-52}" width="30" height="28" rx="4" fill="url(#rfXbluev)" stroke="#14263a"/>${[0,1,2,3,4].map(i=>`<path d="M${x-14} ${y-48+i*5.200}H${x+14}" stroke="#14263a" stroke-width=".9" opacity=".55"/>`).join("")}<rect x="${x-10}" y="${y-57}" width="20" height="6" rx="2" fill="#2a3a48"/><rect x="${x+13}" y="${y-46}" width="10" height="13" rx="1.500" fill="#59666d" stroke="#1d2326" stroke-width=".7"/><path d="M${x-9} ${y-24}L${x-13} ${y-14}H${x+13}L${x+9} ${y-24}Z" fill="#4f5b61" stroke="#1d2326" stroke-width=".8"/><circle class="hl" cx="${x}" cy="${y}" r="20" fill="url(#rfXblue)" stroke="#14263a" stroke-width="1.300"/><circle cx="${x}" cy="${y}" r="13" fill="#e9eff1" stroke="#14263a"/><g ${k.a(id)}>${[0,1,2,3,4,5].map(i=>`<path d="M${x} ${y-3}Q${x+6*dir} ${y-5.500} ${x+5*dir} ${y-11}" stroke="#39434a" stroke-width="2.200" fill="none" transform="rotate(${i*60} ${x} ${y})"/>`).join("")}<circle cx="${x}" cy="${y}" r="3.400" fill="#59636a"/></g><path d="M${x-6*dir} ${y+16.5}h${12*dir}m${-3.5*dir} -2.800l${3.5*dir} 2.800l${-3.5*dir} 2.800" stroke="#e9f1f6" stroke-width="1.500" fill="none"/>`,{n});
/* Y strainer, its leg cut open: the screen, and what collects in it */
A.strn=(k,id,x,y,part="strain",n="")=>A.part(part,`${A.fl(x-24,y,28)}${A.fl(x+24,y,28)}<path class="hl" d="M${x-19} ${y-11}H${x+19}V${y+11}H${x+13}L${x+27} ${y+31}L${x+10} ${y+41}L${x-9} ${y+11}H${x-19}Z" fill="url(#rfXiron)" stroke="#14181b"/><path d="M${x-7} ${y-5}L${x+18} ${y+31}L${x+11} ${y+35}L${x-13} ${y+1}Z" fill="url(#rfXmesh)" stroke="#39434a" stroke-width=".8"/><path ${k.a(id)} d="M${x-4} ${y+1}L${x+16} ${y+30}L${x+11} ${y+33}L${x-9} ${y+5}Z" fill="url(#rfXdirt)"/><path d="M${x+7} ${y+43}L${x+30} ${y+30}L${x+34} ${y+36}L${x+11} ${y+49}Z" fill="#7c8a91" stroke="#14181b" stroke-width=".9"/>`,{n});
/* butterfly valve: the handle lies along the pipe when it is open */
A.bfv=(k,id,x,y,part,go,n)=>A.part(part,`<rect x="${x-14}" y="${y-30}" width="28" height="50" fill="transparent"/>${A.fl(x-9,y,28)}${A.fl(x+9,y,28)}<rect class="hl" x="${x-7}" y="${y-14}" width="14" height="28" rx="2" fill="url(#rfXironv)" stroke="#14181b"/><rect x="${x-3}" y="${y-22}" width="6" height="9" fill="#9aa5ab" stroke="#2a3136" stroke-width=".7"/><g ${k.a(id)}><rect x="${x-3}" y="${y-26}" width="30" height="5.500" rx="2.700" fill="#d9a41c" stroke="#6b4b05" stroke-width=".8"/></g><circle cx="${x}" cy="${y-23}" r="3" fill="#59636a" stroke="#14181b" stroke-width=".7"/>`,{go,n});
/* digital thermometer in a well. The number is on its face. s: 1 above the pipe, -1 below */
A.th=(k,id,x,y,len=30,s=1,part="thermo",o={})=>{const cy=y-s*len,w=o.w||54;return A.part(part,`<rect x="${x-w/2-3}" y="${cy-15}" width="${w+6}" height="30" fill="transparent"/><path d="M${x} ${y}V${cy}" stroke="#2f383d" stroke-width="6"/><path d="M${x-.8} ${y}V${cy}" stroke="#b9c3c8" stroke-width="3"/><rect x="${x-5.500}" y="${y-(s>0?11:-3)}" width="11" height="8" rx="1.500" fill="url(#zBrassH)" ${A.br}/><rect class="hl" x="${x-w/2}" y="${cy-12}" width="${w}" height="24" rx="6" fill="url(#zAlu)" stroke="#39434a"/><rect x="${x-w/2+5}" y="${cy-8}" width="${w-10}" height="16" rx="2" fill="#dfe7d2" stroke="#5f6a55" stroke-width=".8"/><text ${k.a(id)} x="${x}" y="${cy+5}" style="font:600 13px var(--mono),monospace;text-anchor:middle;fill:#1c2a18">${k.t(id)}</text><circle ${k.a(id+"ok")} cx="${x+w/2}" cy="${cy-11}" r="4.500" fill="#1e9a4a" stroke="#fff" stroke-width="1.200"/>`,{go:o.go,n:o.n})};
/* a place to put a tool on: gauge cock (yellow), pipe surface for the clip-on thermometer (orange), straight pipe for the flow meter (green) */
A.port=(k,kind,id,x,y,o={})=>{const t={pt:["#ffd34d","#6b4b05","gauge"],th:["#ff9d4d","#7a3706","clip"],fl:["#63cf8f","#0d4a28","flowm"],ma:["#7db7ff","#0f3a73","mano"]}[kind],g=`${kind}:${id}`;return `<g class="part" data-p="${t[2]}" data-go="${g}"${o.n?` data-n="${o.n}"`:""} tabindex="0"><circle cx="${x}" cy="${y}" r="12" fill="transparent"/>${o.st?`<path d="M${x} ${y}V${y+o.st}" stroke="#8a6420" stroke-width="3.600"/>`:""}<circle ${k.a("on_"+kind+"_"+id)} cx="${x}" cy="${y}" r="10" fill="${t[0]}" opacity="0"/><circle class="hl" cx="${x}" cy="${y}" r="5.200" fill="${t[0]}" stroke="${t[1]}" stroke-width="1.300"/>${kind==="fl"?`<path d="M${x-2.600} ${y-2.400}l2.600 2.400l-2.600 2.400M${x+.4} ${y-2.400}l2.600 2.400l-2.600 2.400" stroke="${t[1]}" stroke-width="1.200" fill="none"/>`:kind==="th"?`<path d="M${x} ${y-3}V${y+.6}" stroke="${t[1]}" stroke-width="1.500"/><circle cx="${x}" cy="${y+1.500}" r="1.600" fill="${t[1]}"/>`:`<circle cx="${x}" cy="${y}" r="1.900" fill="${t[1]}"/>`}</g>`};
/* the three hand tools on a board on the wall: gauge, clip-on thermometer, flow meter */
A.board=(k,x,y,tools=["g","t","f"])=>{const W=tools.length*78+10;let s=`<rect x="${x+3}" y="${y+4}" width="${W}" height="86" rx="7" fill="#000" opacity=".16"/><rect x="${x}" y="${y}" width="${W}" height="86" rx="7" fill="#39444a" stroke="#161b1e"/>`;
 tools.forEach((t,i)=>{const cx=x+44+i*78;s+=t==="g"?A.part("gauge",`<rect x="${cx-36}" y="${y+4}" width="72" height="78" fill="transparent"/><circle class="hl" cx="${cx}" cy="${y+31}" r="25" fill="url(#zBrass)" stroke="#5e400e"/><circle cx="${cx}" cy="${y+31}" r="21.500" fill="#fdfdf9" stroke="#8a8f93" stroke-width=".7"/>${[...Array(11)].map((_,j)=>`<path d="M${cx} ${y+11}v${j%5?3.500:5.500}" stroke="#2a2d30" stroke-width="${j%5?.8:1.500}" transform="rotate(${-135+27*j} ${cx} ${y+31})"/>`).join("")}<text x="${cx}" y="${y+46}" text-anchor="middle" style="font:600 9px var(--display),sans-serif" fill="#4b555b">PSI</text><path ${k.a("gN")} d="M${cx} ${y+35}V${y+13}" stroke="#c0261a" stroke-width="2" stroke-linecap="round"/><circle cx="${cx}" cy="${y+31}" r="2.800" fill="#2a2d30"/>`)
  :t==="t"?A.part("clip",`<rect x="${cx-36}" y="${y+4}" width="72" height="78" fill="transparent"/><path d="M${cx-8} ${y+8}q-10 -2 -14 6t2 14" stroke="#14171a" stroke-width="2.400" fill="none"/><path d="M${cx-24} ${y+25}l9 4l-3 8l-9 -4z" fill="#ff9d4d" stroke="#7a3706" stroke-width=".8"/><rect class="hl" x="${cx-11}" y="${y+5}" width="36" height="52" rx="6" fill="#e8b21e" stroke="#6b4b05"/><rect x="${cx-6}" y="${y+10}" width="26" height="15" rx="2" fill="#dfe7d2" stroke="#5f6a55" stroke-width=".8"/><circle cx="${cx-1}" cy="${y+34}" r="3" fill="#2a2f33"/><circle cx="${cx+7}" cy="${y+34}" r="3" fill="#2a2f33"/><circle cx="${cx+15}" cy="${y+34}" r="3" fill="#2a2f33"/><rect x="${cx-3}" y="${y+42}" width="20" height="8" rx="2" fill="#2a2f33"/>`)
  :t==="m"?A.part("mano",`<rect x="${cx-36}" y="${y+4}" width="72" height="78" fill="transparent"/><path d="M${cx-9} ${y+50}q-3 8 -14 6t-9 -14M${cx+9} ${y+50}q3 8 14 6t9 -14" stroke="#d14336" stroke-width="2.400" fill="none"/><rect class="hl" x="${cx-19}" y="${y+5}" width="38" height="47" rx="5" fill="#2867c4" stroke="#0f2c54"/><rect x="${cx-14}" y="${y+10}" width="28" height="15" rx="2" fill="#dfe7d2" stroke="#5f6a55" stroke-width=".8"/><circle cx="${cx-8}" cy="${y+34}" r="2.600" fill="#dfe8f7"/><circle cx="${cx}" cy="${y+34}" r="2.600" fill="#dfe8f7"/><circle cx="${cx+8}" cy="${y+34}" r="2.600" fill="#dfe8f7"/><path d="M${cx-9} ${y+44}v7M${cx+9} ${y+44}v7" stroke="#c9d1d5" stroke-width="4"/>`)
  :A.more&&A.more[t]?A.more[t](k,cx,y)
  :A.part("flowm",`<rect x="${cx-36}" y="${y+4}" width="72" height="78" fill="transparent"/><rect class="hl" x="${cx-24}" y="${y+6}" width="48" height="32" rx="4" fill="#2f6b45" stroke="#12301f"/><rect x="${cx-19}" y="${y+10}" width="38" height="15" rx="2" fill="#dfe7d2" stroke="#5f6a55" stroke-width=".8"/><circle cx="${cx-13}" cy="${y+31}" r="2.400" fill="#d9e6dd"/><circle cx="${cx-4}" cy="${y+31}" r="2.400" fill="#d9e6dd"/><circle cx="${cx+5}" cy="${y+31}" r="2.400" fill="#d9e6dd"/><path d="M${cx-14} ${y+38}v7M${cx+14} ${y+38}v7" stroke="#14171a" stroke-width="2.200"/><rect x="${cx-22}" y="${y+45}" width="16" height="9" rx="2" fill="#63cf8f" stroke="#0d4a28" stroke-width=".8"/><rect x="${cx+6}" y="${y+45}" width="16" height="9" rx="2" fill="#63cf8f" stroke="#0d4a28" stroke-width=".8"/>`);
  s+=`<rect x="${cx-36}" y="${y+61}" width="72" height="19" rx="3" fill="#11171a" pointer-events="none"/><text ${k.a("b_"+t)} x="${cx}" y="${y+75}" style="font:600 12.5px var(--mono),monospace;text-anchor:middle;fill:#a7f0c0" pointer-events="none">${k.t("b_"+t)}</text>`});
 return s};
A.boardLook=(L,S,sim,max)=>{const g=S.gp?sim.val("pt:"+S.gp):null,t=S.tp?sim.val("th:"+S.tp):null,q=S.fp?sim.val("fl:"+S.fp):null,m=S.mp?sim.val("ma:"+S.mp):null,c=(sim.boardAt||[0,0]);
 L.gN={transform:`rotate(${f1(-135+270*h.cl((g||0)/max,-.02,1.04))} ${c[0]+44} ${c[1]+31})`};L.b_g={$:g==null?"tap \u25cf":`${g.toFixed(1)} psi`};L.b_t={$:t==null?"tap \u25cf":`${t.toFixed(1)}\u00b0F`};L.b_f={$:q==null?"tap \u25cf":HXT.show(sim,"fl:"+S.fp)};L.b_m={$:m==null?"tap \u25cf":`${m.toFixed(2)}\u2033`}};
A.on=(L,S,ports)=>ports.forEach(([kind,id])=>{L[`on_${kind}_${id}`]={opacity:S[HXT.slot[kind]]===id?.75:0}});
/* a leader line with a name */
A.name=(x1,y1,x2,y2,t,o={})=>h.tag(x1,y1,x2,y2,t,o);
A.txt=(x,y,A1,t,o={})=>`<text x="${x}" y="${y}" ${A1} style="font:${o.w||600} ${o.s||12.5}px var(--display),sans-serif;letter-spacing:.04em;text-anchor:${o.a||"middle"};fill:${o.c||h.DK}${o.h?`;paint-order:stroke;stroke:${o.h};stroke-width:4px;stroke-linejoin:round`:""}">${t}</text>`;
/* the clock behind everything that moves in a drawing */
A.spin=(S,dt)=>{const a=S._a||(S._a={now:0,h:0,c:0,ph:0,pc:0});dt=Math.min(dt,.1);a.now+=dt;return a};
})(HXA);

/* ---------------------------------------------------------------- the graph ---------------------------------------------------------------- */
const HXG={
 /* round steps for the temperature scale: at most 6 lines */
 ax(lo,hi){const s=[1,2,5,10,20,50,100,200,500,1000].find(v=>(hi-lo)/v<=5.2)||1000;return {s,lo:Math.floor(lo/s)*s,hi:Math.ceil(hi/s)*s}},
 /* the frame: stays in the page, so a finger can drag across it. B = {x,y,w,h} of the plot. still: a graph without a marker to drag */
 frame:(k,B,o={})=>`<g pointer-events="none"><rect x="8" y="${B.y-30}" width="784" height="${B.h+60}" rx="8" style="fill:var(--paper);stroke:var(--panel-edge)"/><text x="20" y="${B.y-12}" style="font:600 14.5px var(--display),sans-serif;letter-spacing:.04em;text-transform:uppercase;fill:var(--ink)">${o.t||"Temperatures along the exchanger"}</text></g><g ${k.a("gr")} pointer-events="none"></g>${o.still?"":`<rect class="hxDrag" data-x0="${B.x}" data-w="${B.w}" x="${B.x-12}" y="${B.y-6}" width="${B.w+24}" height="${B.h+12}" fill="transparent" style="cursor:ew-resize;touch-action:pan-y"/>`}`,
 /* g: {L:[{c:"h"|"c",n:name,p:[[f,°F]…],d:1|-1,dash}], f: marker, xl:[left, right], rd:[text beside the marker], pts:[[f,°F,c]…], note} */
 draw(g,B){const f1=HA.f1,all=g.L.flatMap(l=>l.p.map(q=>q[1])).concat((g.pts||[]).map(q=>q[1]),g.also||[]);if(!all.length)return `<text x="${B.x+B.w/2}" y="${B.y+B.h/2}" style="font:500 14px var(--body),sans-serif;text-anchor:middle;fill:var(--muted)">${g.note||""}</text>`;
  const m=Math.max(1,(Math.max(...all)-Math.min(...all))*.06),a=this.ax(Math.min(...all)-m,Math.max(...all)+m),X=f=>f1(B.x+f*B.w),Yn=T=>B.y+B.h-(T-a.lo)/(a.hi-a.lo)*B.h,Y=T=>f1(Yn(T)),col={h:"var(--hxh)",c:"var(--hxc)",s:"var(--muted)"},tx=(x,y,t,o={})=>`<text x="${f1(x)}" y="${f1(y)}" style="font:${o.w||500} ${o.s||12.5}px var(${o.m?"--mono":"--body"}),${o.m?"monospace":"sans-serif"};text-anchor:${o.a||"middle"};fill:var(${o.c||"--ink"});paint-order:stroke;stroke:var(--paper);stroke-width:${o.k??4}px;stroke-linejoin:round">${t}</text>`;
  let s="";(g.zones||[]).forEach(([p,q,t,low])=>{s+=`<rect x="${X(p)}" y="${B.y}" width="${f1((q-p)*B.w)}" height="${B.h}" fill="var(--warn)" opacity=".16"/>`;if((q-p)*B.w>t.length*7.4)s+=tx(B.x+q*B.w-6,low?B.y+B.h-7:B.y+13,t,{s:12.5,a:"end",c:"--warn-t",w:600})});for(let T=a.lo;T<=a.hi+.01;T+=a.s)s+=`<path d="M${B.x} ${Y(T)}H${B.x+B.w}" stroke="var(--line)" stroke-width="1" opacity="${T===a.lo?.9:.38}"/>`+(B.ax&&(g.ends||[]).some(q=>!q[0]&&Math.abs(Yn(q[1])-Yn(T))<11)?"":tx(B.x-(B.ax||(g.dec?54:44)),Yn(T)+4,`${Math.round(T)}\u00b0`,{m:1,s:12,c:"--muted",a:"end",k:0}));
  (g.ref||[]).forEach(([T])=>{if(T>=a.lo&&T<=a.hi)s+=`<path d="M${B.x} ${Y(T)}H${B.x+B.w}" stroke="var(--muted)" stroke-width="1.300" stroke-dasharray="2 5"/>`});
  const main=g.L.filter(l=>l.fill);if(main.length===2)s+=`<path d="M${main[0].p.map(q=>X(q[0])+" "+Y(q[1])).join("L")}L${main[1].p.slice().sort((p,q)=>q[0]-p[0]).map(q=>X(q[0])+" "+Y(q[1])).join("L")}Z" fill="var(--brass)" opacity=".13"/>`;
  g.L.forEach(l=>{s+=`<path d="M${l.p.map(q=>X(q[0])+" "+Y(q[1])).join("L")}" fill="none" stroke="${col[l.c]}" stroke-width="${l.w||2.6}" stroke-linejoin="round" stroke-linecap="round"${l.dash?` stroke-dasharray="${l.dash}"`:""}/>`;
   if(l.d)[.18,.5,.82].forEach(u=>{const f=l.p[0][0]+(l.p[l.p.length-1][0]-l.p[0][0])*u,i=l.p.findIndex(q=>q[0]>=f),q=l.p[Math.max(1,i)],r=l.p[Math.max(0,i-1)];if(!q||!r)return;const x=+X(f),y=Yn(r[1]+(q[1]-r[1])*(f-r[0])/((q[0]-r[0])||1)),an=Math.atan2(Yn(q[1])-Yn(r[1]),(q[0]-r[0])*B.w)*180/Math.PI+(l.d<0?180:0);s+=`<path d="M-4.500 -5L5 0L-4.500 5Z" transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(an)})" fill="${col[l.c]}"/>`})});
  (g.ref||[]).forEach(([T,t])=>{const low=g.ref.some(([U])=>U>T&&Yn(T)-Yn(U)<17);if(T>=a.lo&&T<=a.hi)s+=tx(B.x+10,Yn(T)+(low?12.500:-3.500),t,{s:12,c:"--muted",a:"start"})});
  /* the temperatures at both ends, outside the plot, pushed apart where they would touch */
  [0,1].forEach(e=>{const it=(g.ends||[]).filter(q=>q[0]===e).map(q=>({y:Yn(q[1]),T:q[1],c:q[2]})).sort((p,q)=>p.y-q.y);for(let i=1;i<it.length;i++)if(it[i].y-it[i-1].y<14){const d=(14-(it[i].y-it[i-1].y))/2;it[i-1].y-=d;it[i].y+=d}
   it.forEach(q=>{const x=e?B.x+B.w:B.x;s+=`<circle cx="${x}" cy="${Y(q.T)}" r="4.500" fill="${col[q.c]}" stroke="var(--paper)" stroke-width="2"/>`+tx(e?x+9:x-9,q.y+4.500,`${q.T.toFixed(g.dec??0)}\u00b0`,{m:1,s:13,w:600,a:e?"start":"end"})})});
  (g.names||[]).forEach(([f,T,t,dy])=>s+=tx(+X(f),Yn(T)+dy,t,{s:13}));
  if(g.f!=null&&g.rd){const x=+X(g.f),ys=g.rd.p.map(Yn);s+=`<path d="M${f1(x)} ${B.y-2}V${B.y+B.h}" stroke="var(--ink)" stroke-width="1.200" stroke-dasharray="4 4" opacity=".8"/>`;
   g.rd.p.forEach((T,i)=>s+=`<circle cx="${f1(x)}" cy="${f1(ys[i])}" r="5" fill="${col[g.rd.c[i]]}" stroke="var(--paper)" stroke-width="2"/>`);
   /* what the marker reads stands beside the plot, where it covers nothing */
   const H=g.rd.t.length*17+22,top=B.y+(B.h-H)/2;if(g.rd.t.length)s+=`<rect x="${B.rx}" y="${f1(top)}" width="${B.rw||788-B.rx-4}" height="${H}" rx="5" style="fill:none;stroke:var(--panel-edge)"/><text x="${B.rx+9}" y="${f1(top+15)}" style="font:600 12px var(--display),sans-serif;letter-spacing:.05em;text-transform:uppercase;fill:var(--muted)">${g.rd.h||"At the marker"}</text>`+g.rd.t.map((t,i)=>`<text x="${B.rx+9}" y="${f1(top+32+i*17)}" style="font:500 13px var(--mono),monospace;fill:var(--ink)">${t}</text>`).join("")}
  if(g.xl)s+=tx(B.x,B.y+B.h+19,g.xl[0],{a:"start",s:12.5,c:"--muted",k:0})+tx(B.x+B.w,B.y+B.h+19,g.xl[1],{a:"end",s:12.5,c:"--muted",k:0});if(g.note)s+=tx(B.x+B.w/2,B.y+B.h+19,g.note,{s:12.5,c:"--muted",k:0});
  /* two exchangers in a row: where one ends and the next begins */
  if(g.split){const x=X(g.split[0]);s+=`<path d="M${x} ${B.y}V${B.y+B.h+6}" stroke="var(--muted)" stroke-width="1.200"/>`+[[g.split[0]/2,g.split[1]],[(1+g.split[0])/2,g.split[2]]].map(([f,t])=>tx(+X(f),B.y+B.h+19,t,{s:12.5,w:600,k:0})).join("")}
  return s},
 /* the usual two lines of a solved exchanger */
 /* during a service call the graph knows only what has been read. at: {hi:[place, side], ...}, tie: which two points belong to one pipe */
 known(sim,at,xl){const E=[],P={};Object.entries(at).forEach(([id,[f,c]])=>{const x=HXT.get(sim,"dl:"+id)||HXT.get(sim,"th:"+id);if(x){E.push([f,x.v,c]);P[id]=[f,x.v]}});const L=[["hi","ho","h"],["co","ci","c"]].filter(([a,b])=>P[a]&&P[b]).map(([a,b,c])=>({c,p:[P[a],P[b]].sort((x,y)=>x[0]-y[0]),dash:"3 6"}));return {L,ends:E,pts:E.map(e=>[e[0],e[1]]),dec:1,xl,note:E.length?"Only what you have read":"Tap the thermometers: the graph shows what you have read"}},
 lines(o,n=24){const c2=o.ty==="s2",P=[[],[],[]];for(let i=0;i<=n;i++){const f=i/n,q=HXM.at(o,f);P[0].push([f,q[0]]);P[1].push([f,q[1]]);if(c2)P[2].push([f,q[2]])}
  return c2?[{c:"h",p:P[0],d:1},{c:"c",p:P[1],d:1},{c:"c",p:P[2],d:-1}]:[{c:"h",p:P[0],d:1,fill:1},{c:"c",p:P[1],d:o.ty==="pf"?1:-1,fill:1}]}
};
/* which part a press means. A fingertip is wider than a tool dot, so a touch beside one counts for it, unless the finger is on something else that can be read. at: where the finger went down (the browser moves the click to whatever it finds nearby).
   And the strip that moves the marker lets a short press through to the part behind it */
HXA.hit=(e,at)=>{const t=e.target;if(!t.closest)return null;const Q="[data-go],[data-p*=\":\"]",u=at&&document.elementFromPoint(at[0],at[1]),own=u&&u.closest(Q);let v=(u||t).closest("svg")||t.closest("svg"),g=t.closest("[data-go],[data-p]");if(own)return own;
 if(v&&at){while(v.ownerSVGElement)v=v.ownerSVGElement;let b=null,d=17;v.querySelectorAll(`:is(${Q}) > circle.hl`).forEach(c=>{const r=c.getBoundingClientRect(),q=r.width?Math.hypot(at[0]-r.x-r.width/2,at[1]-r.y-r.height/2):99;if(q<d){d=q;b=c}});if(b)return b.parentNode}
 if(!g&&t.closest(".hxDrag")){const u=document.elementsFromPoint(e.clientX,e.clientY).find(x=>x!==t&&x.closest("[data-p]"));if(u)g=u.closest("[data-p]")}
 return g};
{let d=null;document.addEventListener("pointerdown",e=>{d=[e.clientX,e.clientY,e.pointerType==="touch"]},true);
 document.addEventListener("click",e=>{if(!d||!e.isTrusted||!e.target.closest||!d[2]&&Math.hypot(e.clientX-d[0],e.clientY-d[1])>6)return;const b=HXA.hit(e,d[2]&&d);if(b&&b!==e.target.closest("[data-go],[data-p]")){e.stopImmediatePropagation();e.preventDefault();b.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true}))}},true)}
/* a finger or the mouse moves the marker along the exchanger: any .hxDrag rectangle with its left end and width in drawing units */
{let on=null;const mv=e=>{if(!on||!cur.S)return;const m=on.ownerSVGElement.getScreenCTM(),d=on.dataset;if(!m)return;const f=HXM.cl(d.y0?((e.clientY-m.f)/m.d-d.y0)/d.h:((e.clientX-m.e)/m.a-d.x0)/d.w,0,1);cur.drag?cur.drag(f):cur.S.px=f};
 document.addEventListener("pointerdown",e=>{const t=e.target.closest&&e.target.closest(".hxDrag");if(t){on=t;mv(e)}});document.addEventListener("pointermove",mv);["pointerup","pointercancel"].forEach(n=>document.addEventListener(n,()=>{on=null}))}

/* ---------------------------------------------------------------- tools and readings ----------------------------------------------------------------
 A place on the drawing has an id: dl:hi (thermometer in the pipe), th:hi (clip-on thermometer), pt:h1 (gauge cock), fl:h (flow meter).
 sim.val(id) is what the instrument shows there right now. S.m[id] = {v, k} is what the learner has read; k tells which settings it belongs to */
const hxMain=sim=>Object.prototype.hasOwnProperty.call(sim,"faults");
/* a service call is running, and its repair is not done yet */
const hxCall=s=>!!(s.call&&!s.call.done);
const HXT={
 slot:{pt:"gp",th:"tp",fl:"fp",ma:"mp",am:"ap",cd:"cp",wb:"wp"},
 say:{pt:"Gauge on",th:"Clip-on thermometer on",fl:"Flow meter on",ma:"Manometer on"},
 key:sim=>JSON.stringify(sim.V)+Object.keys(sim.F).filter(k=>sim.F[k]).join()+(sim.mkey?sim.mkey(sim.S):""),
 go(sim,id){const S=sim.S,[k,a]=id.split(":"),s=this.slot[k];
  if(k==="dl"){(S.rd||(S.rd={}))[a]=1;log(sim,`${sim.spot(id)}: ${this.show(sim,id)}.`)}
  else if(s){S[s]=S[s]===a?"":a;const w=(sim.say||this.say)[k];log(sim,S[s]?`${w} ${sim.spot(id)}: ${this.show(sim,id)}.`:`${w.replace(/ on$/,"")} put away.`)}
  else return false;
  this.read(sim);syncSwitches();return true},
 show(sim,id){const v=sim.val(id),k=id.slice(0,2);if(v==null)return k==="fl"?"nothing runs":"nothing to read";if(sim.fmt)return sim.fmt(id,v);return k==="pt"?`${v.toFixed(1)} psi`:k==="fl"?/^a/.test(id.slice(3))?`${HXM.f0(v<1000?Math.round(v):Math.round(v/10)*10)} CFM`:`${v<10?v.toFixed(1):Math.round(v)} gpm`:k==="ma"?`${v.toFixed(2)}\u2033`:`${v.toFixed(1)}\u00b0F`},
 read(sim){const S=sim.S,k=this.key(sim),put=id=>{const v=sim.val(id);if(v!=null&&isFinite(v))S.m[id]={v,k}};S.m=S.m||{};
  Object.keys(S.rd||{}).forEach(a=>put("dl:"+a));Object.keys(this.slot).forEach(q=>{const a=S[this.slot[q]];if(a)put(q+":"+a)});
  if(!sim.tests)return;const g=id=>{const x=this.get(sim,id);return x&&!x.old?x.v:null};sim.tests.forEach(([id,f])=>{const n=f(g,S,sim.V,sim.F);if(n)fwDid(sim,id,n)})},
 /* a reading, and whether something has changed since it was taken */
 get(sim,id){const m=(sim.S.m||{})[id];if(!m)return null;const v=sim.val(id),tol=sim.tol?sim.tol(id,v):id.startsWith("pt")?.6:id.startsWith("fl")?Math.max(.15,Math.abs(v)*.03):id.startsWith("ma")?.05:.9;return {v:m.v,old:Math.abs(v-m.v)>tol}},
 opts:(sim,k,none)=>[["",none]].concat(sim.spots.filter(q=>q[0].startsWith(k+":")).map(([id,n])=>[id.slice(3),n])),
 /* pick lists for the same tools, for the keyboard and for small screens */
 switches:(kinds=["pt","th","fl"],thn="Clip-on thermometer")=>kinds.map(k=>({g:"Tools",q:1,label:{pt:"Pressure gauge",th:thn,fl:"Flow meter",ma:"Manometer",am:"Amp clamp",cd:"Conductivity meter",wb:"Psychrometer"}[k],opts:()=>HXT.opts(cur,k,"put away"),get:S=>S[HXT.slot[k]]||"",set(sim,v){const S=sim.S,s=HXT.slot[k];S[s]="";if(v)HXT.go(sim,k+":"+v);else syncSwitches()}})),
 /* tests every water-to-water rig has. sd: names of the two sides */
 water:o=>{const q=o.q||["fl:h","fl:c"],bt=HXM.btu,d1=x=>x.toFixed(1);return [
  ["hb",g=>{const a=["dl:hi","dl:ho","dl:ci","dl:co",...q].map(g);if(a.some(x=>x==null))return "";const h=500*a[4]*(a[0]-a[1]),c=500*a[5]*(a[3]-a[2]);return `${bt(h)} and ${bt(c)} Btu/h`}],
  ["ap",g=>{const a=o.ap.map(id=>g("dl:"+id));return a.some(x=>x==null)?"":`${d1(a[0]-a[1])}\u00b0F`}],
  ["cl",g=>{const p=["hi","ho","ci","co"].map(id=>[g("dl:"+id),g("th:"+id)]).filter(x=>x[0]!=null&&x[1]!=null).map(x=>x[0]-x[1]),b=p.find(x=>Math.abs(x)>4);return b!=null?`${d1(Math.abs(b))}\u00b0F apart`:p.length>3?"all four agree":""}],
  ...["h","c"].flatMap(s=>[["pu"+s,0,1],["ds"+s,1,2],["dx"+s,2,3]].map(([id,a,b])=>[id,g=>{const x=g(`pt:${s}${a}`),y=g(`pt:${s}${b}`);return x==null||y==null?"":`${d1(Math.abs(x-y))} psi`}]))]},
 waterChecks:(h,c,ap)=>[["hb",`Heat on both sides: all four thermometers, and the flow in both pipes`,()=>"",2],["ap",ap,()=>"",2],["cl","Clip-on thermometer against the thermometers in the pipes",()=>"",2],
  ["puh",`${h} pump: gauge before and after it`,()=>"",2],["dsh",`${h} strainer: gauge before and after it`,()=>"",2],["dxh",`Exchanger, ${h.toLowerCase()} side: gauge before and after it`,()=>"",2],
  ["puc",`${c} pump: gauge before and after it`,()=>"",2],["dsc",`${c} strainer: gauge before and after it`,()=>"",2],["dxc",`Exchanger, ${c.toLowerCase()} side: gauge before and after it`,()=>"",2]]
};

/* ---------------------------------------------------------------- the test sheet ---------------------------------------------------------------- */
const HXS={
 html:sim=>`<div class="group"><h3>${sim.sheetName||"Test sheet"}</h3><p>${sim.sheetTip||"Tap the thermometers, and put the gauge and the flow meter on the colored dots. What you read is written down here. Gray means it has changed since."}</p></div><div id="hxSh"></div>${sim.sheetHow?`<details class="afDt"><summary>How to read this sheet</summary><ul class="afU">${sim.sheetHow.map(x=>`<li>${x}</li>`).join("")}</ul></details>`:""}`,
 draw(sim,el){const h=sim.sheetRows(id=>HXT.get(sim,id)),e=$("hxSh");if(e&&e.__h!==h){e.__h=h;e.innerHTML=h}},
 c:(x,d=1,u="")=>x?`<td class="${x.old?"old":""}">${x.v<0&&x.v>-.05?"0.0":x.v.toFixed(d)}${u}</td>`:"<td class=\"no\">\u2014</td>",
 row:(n,h,cells,cls="")=>`<tr class="${cls}"><td>${n}${h?`<small>${h}</small>`:""}</td>${cells.join("")}</tr>`,
 tab:(t,heads,rows,after="")=>`<div class="group"><h3>${t}</h3><table class="afT hxT"><thead><tr><th></th>${heads.map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table>${after?`<p class="hxN">${after}</p>`:""}</div>`,
 val:(t,o,cls="")=>`<td class="${o?"old":cls}">${t}</td>`,none:'<td class="no">\u2014</td>',
 /* water on both sides. d: design values {qh,qc,dxh,dxc,UA}; ty: how the two streams run; F2: correction for two passes */
 water(sim,g,o){const c=this.c,r=this.row,N=this.none,val=this.val,d=o.d,T=id=>g("dl:"+id),K=id=>g("th:"+id),any=(...a)=>a.every(Boolean),od=(...a)=>a.some(x=>x.old),bt=HXM.btu;
  const hi=T("hi"),ho=T("ho"),ci=T("ci"),co=T("co"),qh=g("fl:h"),qc=g("fl:c"),dh=any(hi,ho)?{v:hi.v-ho.v,old:od(hi,ho)}:null,dc=any(ci,co)?{v:co.v-ci.v,old:od(ci,co)}:null,Qh=any(dh,qh)?{v:500*qh.v*dh.v,old:od(dh,qh)}:null,Qc=any(dc,qc)?{v:500*qc.v*dc.v,old:od(dc,qc)}:null;
  const gp=x=>x?val((x.v<10?x.v.toFixed(1):Math.round(x.v))+" gpm",x.old):N,b=x=>x?val(bt(x.v),x.old):N,clip=["hi","ho","ci","co"].some(id=>K(id));
  let s=this.tab("Heat",[o.h,o.c],[r("Water in","tap the thermometer",[c(hi,1,"\u00b0F"),c(ci,1,"\u00b0F")]),clip?r("","clip-on thermometer",[c(K("hi"),1,"\u00b0F"),c(K("ci"),1,"\u00b0F")]):"",r("Water out","",[c(ho,1,"\u00b0F"),c(co,1,"\u00b0F")]),clip?r("","clip-on thermometer",[c(K("ho"),1,"\u00b0F"),c(K("co"),1,"\u00b0F")]):"",r("Flow","green dots",[gp(qh),gp(qc)]),r("Heat, Btu/h","500 \u00d7 gpm \u00d7 \u00b0F change",[b(Qh),b(Qc)],"sum")],
   Qh&&Qc?Qh.old||Qc.old?"Gray numbers are from before something changed. Read them again before you compare the two sides.":(()=>{const m=Math.max(Math.abs(Qh.v),Math.abs(Qc.v)),df=m>1?Math.abs(Qh.v-Qc.v)/m*100:0;return df<=12?`The heat one side loses is the heat the other side gains, within ${Math.max(1,Math.round(df))}%. The readings can be trusted.`:`<b class="hxW">The two sides differ by ${Math.round(df)}%.</b> One loses what the other gains, so one of these six readings has to be wrong.`})():"");
  if(o.p!==0){const P=id=>g("pt:"+id),D=(a,b)=>{const x=P(a),y=P(b);return x&&y?{v:Math.abs(x.v-y.v),old:od(x,y)}:null},cx=(k,x,q)=>q?val(`${(d["dx"+k]*Math.pow(q.v/d["q"+k],2)).toFixed(1)} psi`,q.old):N,hiP=(x,q,k)=>{const w=x&&q&&x.v>d["dx"+k]*Math.pow(q.v/d["q"+k],2)*1.3+.4;return x?val(`${x.v.toFixed(1)} psi${w?' <i aria-label="more than clean">\u25b2</i>':""}`,x.old,w?"hi":""):N},st=x=>x?val(`${x.v.toFixed(1)} psi${x.v>3?' <i aria-label="too much">\u25b2</i>':""}`,x.old,x.v>3?"hi":""):N;
   s+=this.tab("Pressure",[o.h,o.c],[r("Pump adds","before and after the pump",[c(D("h0","h1"),1," psi"),c(D("c0","c1"),1," psi")]),r("Strainer takes","up to 3 psi is fine",[st(D("h1","h2")),st(D("c1","c2"))]),r("Exchanger takes","before and after it",[hiP(D("h2","h3"),qh,"h"),hiP(D("c2","c3"),qc,"c")]),r("Clean, at this flow",`${d.dxh} psi at ${d.qh} gpm`+(d.dxc!==d.dxh||d.qc!==d.qh?`, ${d.dxc} psi at ${d.qc} gpm`:""),[cx("h",0,qh),cx("c",0,qc)])])}
  const e1=any(hi,co)?{v:hi.v-co.v,old:od(hi,co)}:null,e2=any(ho,ci)?{v:ho.v-ci.v,old:od(ho,ci)}:null,p1=any(hi,ci)?{v:hi.v-ci.v,old:od(hi,ci)}:null,p2=any(ho,co)?{v:ho.v-co.v,old:od(ho,co)}:null,a=o.pf?[p1,p2]:[e1,e2],lm=a[0]&&a[1]?{v:HXM.lmtd(a[0].v,a[1].v)*(o.F?o.F(hi.v,ho.v,ci.v,co.v):1),old:od(...a)}:null,Q=Qh&&Qc?{v:(Qh.v+Qc.v)/2,old:od(Qh,Qc)}:Qh||Qc,ua=Q&&lm&&lm.v>.3?{v:Q.v/lm.v,old:od(Q,lm)}:null,ref=ua&&qh&&qc?o.ua(qh.v,qc.v):0;
  s+=this.tab("The exchanger",["now"],[r(o.pf?"Gap where both come in":"Gap at the hot end",o.pf?"hot in \u2212 cold in":"hot in \u2212 cold out",[c(a[0],1,"\u00b0F")]),r(o.pf?"Gap where both leave":"Gap at the cold end",o.pf?"hot out \u2212 cold out":"hot out \u2212 cold in",[c(a[1],1,"\u00b0F")]),r("Mean difference","LMTD of the two gaps"+(o.F?", corrected for two passes":""),[c(lm,1,"\u00b0F")]),r("UA, Btu/h per \u00b0F","heat \u00f7 mean difference",[ua?val(bt(ua.v),ua.old):N]),r("Clean, at these flows","from the maker's data",[ref?val(bt(ref),0):N])],ua&&ref&&!ua.old?`It passes <b>${Math.round(Math.min(1.2,ua.v/ref)*100)}%</b> of the heat a clean one would at these temperatures and flows.${ua.v/ref<.8?" Dirt, scale, air or the wrong piping holds it back.":""}`:"");
  return s}
};
HXT.graph=(sim,B)=>{const e=document.getElementById(sim.p+"gr");if(!e)return;const h=HXG.draw(sim.graph(),B);if(e.__h!==h){e.__h=h;e.innerHTML=h}};
const HXC={};
