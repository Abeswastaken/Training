/* ============ Combustion lessons: the trainer's two houses, running inside a lesson ============
 Uses lesson/run.js. "gas" is the house with the gas piping, "burn" the basement with the furnace, the water heater and their chimney. Models: CBM (comb_sim.js), pictures: CBA (comb_art.js).
 A one-column screen can't show a whole house, so there the picture is the part of it that matters: a camera [x,y,w,h] in the drawing's own 800 x 470. */
/* first in the page: the same gradients inside a hidden drawing would win otherwise, and then nothing is filled */
document.body.insertAdjacentHTML("afterbegin",`<svg width="0" height="0" style="position:absolute;width:0;height:0" aria-hidden="true" focusable="false">${HA.defs()}${CBA.defs()}</svg>`);
const CSP={spin:(S,F,dt)=>{S.dash=(S.dash||0)+dt*1000}};
HL.M.gas={...CSP,init:()=>CBM.gas.init(),step:(S,F,V,dt,ev)=>CBM.gas.step(S,F,V,dt,ev),look:(S,F,V,ms,o)=>CBA.look.gas(S,F,V,{now:S.dash||0,main:o.m&&o.m.mainPic})};
HL.M.burn={...CSP,init:V=>CBM.burn.init(V),step:(S,F,V,dt,ev)=>CBM.burn.step(S,F,V,dt,ev),look:(S,F,V,ms,o)=>CBA.look.burn(S,F,V,{now:S.dash||0,real:o.lightF,seen:!(o.m&&o.m.unseen),labels:!(o.m&&o.m.plain)})};
HL.DEF.gas=CBM.gas.V0;HL.DEF.burn=CBM.burn.V0;
const CL={
 f0:v=>Math.round(v).toLocaleString("en-US"),
 /* a gas pressure, for reading boxes and for sentences */
 wc:(v,d=1)=>`${v.toFixed(d)} <small>in. w.c.</small>`,wt:(v,d=1)=>`${v.toFixed(d)} in. w.c.`,
 CAM:{gas:{all:[0,0,800,470],meter:[0,170,300,200],furnace:[180,92,290,232],wh:[340,92,220,176],range:[560,226,240,180]},
  burn:{all:[0,0,800,470],furnace:[60,178,330,270],vent:[60,176,460,300],chimney:[270,170,300,240],house:[0,30,520,330]}}};
/* a scene showing one of the two houses. cam: the part shown on a one-column screen (a key of CL.CAM or [x,y,w,h]); camW: the same for wide screens; over(p,m,L,narrow) => svg on top; set(p,m,narrow) keeps it up to date */
CL.house=(kind,o={})=>{const C=c=>Array.isArray(c)?c:CL.CAM[kind][c]||CL.CAM[kind].all;return {vb:(n,q={})=>C(n?q.cam||o.cam:q.camW||o.camW).join(" "),draw:(p,m,L,n,q)=>CBA[kind](p,L)+(o.over?o.over(p,m,L,n,q):""),set:(p,m,n,q)=>{if(o.set)o.set(p,m,n,q)},frame:(p,m,n,q)=>{if(o.frame)o.frame(p,m,n,q)}}};
