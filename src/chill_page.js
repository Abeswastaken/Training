/* ============ Chiller plant: the buttons for the three views, links and the last view (only on /chiller/) ============ */
{const h=location.hash.slice(1),q={plant:"p",chiller:"c",tower:"t"};let v=q[h];if(!v)try{v=localStorage.getItem("ch-view")}catch(e){}if(CHV[v])CHILL.view=v;
 addEventListener("hashchange",()=>{const v=q[location.hash.slice(1)];if(v)CHILL.show(v)});
 document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-view]");if(b)CHILL.show(b.dataset.view)})}
const hxNav=()=>{document.querySelectorAll("#hxNav [data-view]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.view===CHILL.view));rowIn($("hxNav"))};
