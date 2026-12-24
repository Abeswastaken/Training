/* ============ Heat exchanger lessons: what the rigs expect around them ============
 On /hx/ the trainer's frame (app.js) keeps a log, opens part cards and runs the service calls. A lesson has no such frame. This file stands in for it, and lesson/hx_run.js picks up what the rigs report. It goes in front of hx_core.js. */
const SRC={},PHOTOS={},gimg=()=>null,syncSwitches=()=>{},fwCmpSync=()=>{},renderControls=()=>{},renderAll=()=>{},hxNav=()=>{};
const $=id=>document.getElementById(id);
/* the rig a finger is dragging on */
let cur={};
/* heard: the report on what was just pressed. diary: everything that happens by itself */
const log=(sim,t,c)=>{if(sim.heard)sim.heard(t,c);else if(sim.diary)sim.diary(t,c)},fwDid=(sim,id,note)=>{if(sim.tested)sim.tested(id,note)},
 setFault=(sim,k,on)=>{if(!!sim.F[k]===!!on)return;sim.F[k]=on;if(sim.onFault)sim.onFault(k,on)},
 explode=(sim,kind)=>{const r=sim.boom(kind);sim.S.dead=kind;if(sim.burst)sim.burst(r)};
