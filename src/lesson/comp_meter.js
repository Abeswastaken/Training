/* The hand meter of the burnout lesson: a dial, a readout and three jacks. WK.meter(x,y,{mode,txt,unit,s}). WK.defs() once before the first drawing */
const WK={};
WK.DEFS=`<defs><linearGradient id="wkY" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4c838"/><stop offset="1" stop-color="#c38f16"/></linearGradient><linearGradient id="wkLcd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d3dcc4"/><stop offset="1" stop-color="#b4c0a2"/></linearGradient></defs>`;
WK.defs=()=>{try{if(!document.getElementById("wkDefs")){const d=document.createElement("div");d.innerHTML=`<svg id="wkDefs" width="0" height="0" style="position:absolute;left:0;top:0" aria-hidden="true" focusable="false">${WK.DEFS}</svg>`;document.body.appendChild(d.firstChild)}}catch(e){}return ""};
WK.t=(x,y,s,o={})=>`<text x="${x}" y="${y}" style="font-family:${o.mono?"var(--mono)":"var(--display)"};font-weight:${o.w||600};font-size:${o.size||11}px;fill:${o.fill||"#1d2327"};text-anchor:${o.a||"middle"};letter-spacing:.04em">${s}</text>`;
WK.g=(x,y,s,inner)=>`<g transform="translate(${x} ${y})${s&&s!==1?` scale(${s})`:""}">${inner}</g>`;
WK.MODES={off:-120,V:-60,O:-15,B:20,F:60,A:115};
WK.meter=(x,y,o={})=>{const s=o.s||1,m=o.mode||"V",ang=WK.MODES[m]??-60;let g=`<rect x="0" y="0" width="150" height="250" rx="20" fill="url(#wkY)" stroke="#8f6a0e"/><rect x="12" y="12" width="126" height="226" rx="12" fill="#2b3034"/>`;
 g+=`<rect x="22" y="22" width="106" height="50" rx="4" fill="url(#wkLcd)" stroke="#111"/>`+WK.t(122,62,o.txt??"0.0",{mono:1,size:o.tsz||22,a:"end",fill:"#111"})+WK.t(28,34,o.unit||"",{size:9,a:"start",fill:"#111"});
 if(o.beep)g+=`<path d="M34 50 q6 -8 0 -16 M40 54 q10 -12 0 -24" stroke="#111" stroke-width="1.6" fill="none"/>`;
 g+=`<circle cx="75" cy="135" r="34" fill="#1b1f22" stroke="#555"/><g transform="rotate(${ang} 75 135)"><rect x="70" y="100" width="10" height="44" rx="5" fill="#e3e6e8"/><path d="M75 104 V116" stroke="#d0312d" stroke-width="3"/></g>`;
 const lab=[["OFF",-120],["V~",-60],["Ω",-15],["•)))",20],["µF",60],["A",115]];
 lab.forEach(([l,a])=>{const r=a*Math.PI/180,tx=75+50*Math.sin(r),ty=139-50*Math.cos(r);g+=WK.t(tx.toFixed(1),ty.toFixed(1),l,{size:10,fill:l===({off:"OFF",V:"V~",O:"Ω",B:"•)))",F:"µF",A:"A"})[m]?"#ffd54a":"#e9ecee"})});
 g+=`<circle cx="40" cy="206" r="8" fill="#111" stroke="#c8322a" stroke-width="2"/><circle cx="75" cy="206" r="8" fill="#111" stroke="#888" stroke-width="2"/><circle cx="110" cy="206" r="8" fill="#111" stroke="#c8322a" stroke-width="2"/>`+WK.t(40,229,"A",{size:9,fill:"#e9ecee"})+WK.t(75,229,"COM",{size:9,fill:"#e9ecee"})+WK.t(110,229,"VΩ",{size:9,fill:"#e9ecee"});
 if(o.cat)g+=WK.t(75,90,o.cat,{size:8,fill:"#e9ecee",w:500});
 return WK.g(x,y,s,g)};
