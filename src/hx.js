/* ============ HEAT EXCHANGERS: the page around the rigs ============
 Each rig is a system of its own (hx_pipe.js, hx_plate.js, ...). The row under the title sorts them by type. */
const HXTABS=[["Tube in tube",[["xpipe","Straight"],["xcoax","Coax coil"]]],["Plate",[["xgask","Gasketed"],["xbraz","Brazed"]]],["Shell and tube",[["xshel","Water"],["xstm","Steam"]]],["Coils",[["xcoil","Air"],["xtank","Tank"]]],["Air to air",[["xhrv","HRV core"],["xahr","Wheel",0],["xahr","Heat pipe",1],["xahr","Coil loop",2]]],["Furnace",[["xfurn","Condensing",0],["xfurn","80%",1]]]];
const hxNav=()=>{const n=$("hxNav");if(!n)return;if(!n.firstChild)n.innerHTML=HXTABS.map(([t,l])=>l.length>1?`<div class="hxGr" role="group" aria-label="${t}"><span>${t}</span>${l.map(([id,s,d])=>`<button data-sim="${id}"${d!=null?` data-dev="${d}"`:""}>${s}</button>`).join("")}</div>`:`<div class="hxGr"><button data-sim="${l[0][0]}">${t}</button></div>`).join("");
 const b=[...n.querySelectorAll(`[data-sim="${cur.id}"]`)].find(x=>x.dataset.dev==null||+x.dataset.dev===cur.V.dev);if(b){n.querySelectorAll("[data-sim]").forEach(x=>x.setAttribute("aria-pressed",x===b));if(n.scrollWidth>n.clientWidth)n.scrollLeft=b.offsetLeft-(n.clientWidth-b.offsetWidth)/2}};
/* some tabs share one rig: the same two ducts with another device between them, or the furnace with one or two exchangers */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#hxNav [data-dev]"),s=b&&SIMS[b.dataset.sim];if(!s)return;if(hxCall(s)&&s.V.dev!==+b.dataset.dev)log(s,"Finish the service call first, or give it up.","w");else s.dev(+b.dataset.dev);hxNav()});
/* a link to /hx/#plate opens that rig */
const HXHASH={pipe:["xpipe"],coax:["xcoax"],plate:["xgask"],brazed:["xbraz"],shell:["xshel"],steam:["xstm"],coil:["xcoil"],tank:["xtank"],hrv:["xhrv"],wheel:["xahr",0],heatpipe:["xahr",1],loop:["xahr",2],furnace:["xfurn",0],furnace80:["xfurn",1]};
/* part cards: only pictures drawn for these rigs */
[XPIPE,XGASK,XBRAZ,XSHEL,XSTM,XCOAX,XCOIL,XTANK,XHRV,XAHR,XFURN].forEach(s=>s.ownIll=1);
/* the rig with three devices lists only the parts of the one that is in */
XAHR.hide=k=>{const d={wheel:0,wmot:0,seals:0,hpipe:1,byp:1,coilo:2,coile:2,loop:2,lpump:2,v3:2,ltank:2,lvent:2,gauge:2}[k];return d!=null&&d!==XAHR.V.dev};
