/* ============ Controls: the buttons for the views, links and what was open last (only on /controls/) ============ */
{const q={pneu:["pneu"],ddc:["ddc"],pneumatic:["pneu"],digital:["ddc"],station:["pneu","a"],thermostat:["pneu","t"],valves:["pneu","v"],panel:["ddc","c"],actuator:["ddc","e"],computer:["ddc","b"]};
 Object.keys(CTV).forEach(id=>{let v;try{v=localStorage.getItem("ct-view-"+id)}catch(e){}if(CTV[id][v])SIMS[id].view=v});
 const go=h=>{const x=q[h];if(!x)return "";if(x[1])SIMS[x[0]].view=x[1];return x[0]};
 const h=go(location.hash.slice(1));if(h)try{localStorage.setItem("ct-sim",h)}catch(e){}
 addEventListener("hashchange",()=>{const k=location.hash.slice(1),id=go(k);if(id){ctSec("");switchSim(id)}else if(CTSEC[k])ctSec(k)});
 addEventListener("DOMContentLoaded",()=>{const k=location.hash.slice(1);if(CTSEC[k])ctSec(k)});
 document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#hxNav [data-view]");if(b)cur.show(b.dataset.view)})}
/* on a phone both rows of buttons can be pushed sideways: the pressed one has to be on the screen */
const ctIn=n=>{const b=n&&n.querySelector('[aria-pressed="true"]');if(!b||n.scrollWidth<=n.clientWidth+2)return;const r=b.getBoundingClientRect(),q=n.getBoundingClientRect();n.scrollLeft+=r.left+r.width/2-q.left-q.width/2};
{const s=document.querySelector("header .seg");s.addEventListener("click",()=>setTimeout(()=>ctIn(s)));setTimeout(()=>ctIn(s),60)}
const hxNav=()=>{const n=$("hxNav"),V=CTV[cur.id];if(!n||!V)return;n.setAttribute("aria-label",`Views: ${cur.name}`);const h=Object.entries(V).map(([k,v])=>`<div class="hxGr"><button data-view="${k}">${v[0]}</button></div>`).join("");if(n.__h!==h){n.__h=h;n.innerHTML=h}n.querySelectorAll("[data-view]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.view===cur.view));ctIn(n)};
/* the other parts of the page (PID tuning, calibration, more loops). Each one puts itself into CTSEC: {btn, box, show(), hide()}. Only one part is on the screen, and the trainer stands still while another one is open */
const CTSEC={};let ctOpen="",ctRan=true;
const ctSec=id=>{if(id===ctOpen)return;if(ctOpen){const o=CTSEC[ctOpen];$(o.box).hidden=true;o.hide()}else{ctRan=running;running=false}
 ctOpen=id;document.querySelector(".layout").hidden=!!id;$("hxNav").hidden=!!id;["run","speed","restart"].forEach(k=>$(k).hidden=!!id);
 Object.entries(CTSEC).forEach(([k,o])=>$(o.btn).setAttribute("aria-pressed",k===id));document.querySelectorAll("[data-sim]").forEach(b=>b.setAttribute("aria-pressed",!id&&b.dataset.sim===cur.id));
 if(id){$(CTSEC[id].box).hidden=false;CTSEC[id].show()}else running=ctRan;
 try{history.replaceState(null,"",id?"#"+id:location.pathname+location.search)}catch(e){}const n=document.querySelector("header .seg");setTimeout(()=>ctIn(n))};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-sim],#simPid,#simCal,#simLoops");if(!b)return;const k=Object.keys(CTSEC).find(k=>CTSEC[k].btn===b.id);ctSec(k||"");if(!k&&!b.closest("header"))scrollTo(0,0)});
