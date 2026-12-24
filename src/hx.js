/* ============ HEAT EXCHANGERS: the page around the rigs ============
 Each rig is a system of its own (hx_pipe.js, hx_plate.js, ...). The row under the title sorts them by type. */
const HXTABS=[["Tube in tube",[["xpipe","Straight"],["xcoax","Coax coil"]]],["Plate",[["xgask","Gasketed"],["xbraz","Brazed"]]],["Shell and tube",[["xshel","Water"],["xstm","Steam"]]],["Coils",[["xcoil","Air"],["xtank","Tank"]]],["Air to air",[["xhrv","HRV core"]]]];
const hxNav=()=>{const n=$("hxNav");if(!n)return;if(!n.firstChild)n.innerHTML=HXTABS.map(([t,l])=>l.length>1?`<div class="hxGr" role="group" aria-label="${t}"><span>${t}</span>${l.map(([id,s])=>`<button data-sim="${id}">${s}</button>`).join("")}</div>`:`<div class="hxGr"><button data-sim="${l[0][0]}">${t}</button></div>`).join("");
 const b=n.querySelector(`[data-sim="${cur.id}"]`);if(b){n.querySelectorAll("[data-sim]").forEach(x=>x.setAttribute("aria-pressed",x===b));if(n.scrollWidth>n.clientWidth)n.scrollLeft=b.offsetLeft-(n.clientWidth-b.offsetWidth)/2}};
/* a link to /hx/#plate opens that rig */
const HXHASH={};
