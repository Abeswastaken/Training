return {T,WA,WROT,LA,LAS,WCOL}})(),{WCOL}=WP;
/* ============ LADDER: the real part behind a symbol ============
 ladArt(p,B,quiet)     its picture {w,h,s}. A contact shows the part it sits in. quiet: only what you can see without a meter
 ladPic(p,B,w,h)       the same, made to fit into a box, for the column beside the drawing (lad_view.js)
 ladTop(p,B,quiet)     what stands at the top of a card: the symbol, and next to it the part */
/* symbol: [picture, what it is drawn with] */
const PIC=(()=>{const sw=(k,f)=>[k,(p,B)=>({open:!isShut(p,B),...(f?f(p,B):{})})];return {
 coil:["relay",p=>({in:p.st.in||p.st.push})],lock:["relay"],mcoil:["cont",p=>({in:p.st.in&&!p.st.jam})],td:["timer"],tdo:["timer"],ck:["clock"],dmp:["damper"],ign:["spark"],
 comp:["comp"],cfan:["cfan"],blower:["blower"],efan:["efan"],inducer:["inducer"],pump:["basep"],circ:["pump"],exh:["blower"],mtr:["motor"],lamp:["light"],horn:["horn"],
 lls:["sol"],sol:["sol"],gv:["gasv"],rvv:["rv"],strip:["strip"],dheat:["dheat"],cch:["band"],xfmr:["xfmr1"],fu:["fuse"],line:["panel1"],
 pbno:["start"],pbnc:["stop"],sw:["toggle"],hand:["knob"],auto:["knob"],srun:["knob"],sjog:["knob"],tclk:["tclock"],door:["door"],tstat:["tstat"],
 hps:sw("hps"),lps:sw("lps"),lpc:["lpc",p=>({cin:p.st.hi,cout:p.st.lo})],fcc:["lpc",p=>({cin:Math.round(p.st.hi/10),cout:Math.round(p.st.lo/10)})],lim:sw("limit"),roll:sw("roll"),fsw:["fanlim"],hl:["aquas"],op:["aquas"],tsc:["lvstat"],tsh:["lvstat"],
 ods:["boxstat",p=>({sp:p.st.lo})],bts:["boxstat",p=>({sp:p.st.lo})],dft:["dft",(p,B)=>({cold:isShut(p,B)})],dtt:["dtfd",(p,B)=>({warm:isShut(p,B)})],fdt:["dtfd",(p,B)=>({warm:!isShut(p,B)})],fzs:["freeze"],
 aps:["psw",(p,B)=>({on:isShut(p,B)})],fs:["paddle"],fsn:["paddle"],lwco:["lowat"],lwn:["lowat"],fl:["float",p=>({wet:!p.st.in})],sd:["smoke"],ol:["olrel",(p,B)=>{const q=B&&LC(B).olh.get(p.label);return {fla:q?q.st.fla:undefined}}],olh:["olrel",(p,B)=>{const q=B&&byT(B,"ol").find(r=>r.label===p.label);return {trip:!!q&&q.st.trip}}]}})();
/* the part a symbol belongs to: contacts belong to a coil, the thermostat's contacts to the thermostat */
function realOf(p,B){const t=T[p.type];if(t.cat==="Thermostat")return LC(B).th||{type:"tstat",st:T.tstat.init(),label:"TSTAT",id:"th"};if(p.type==="ckr"){const c=LC(B).coil.get(p.label);return c||{type:"ck",st:T.ck.init(),label:p.label,id:p.id}}
 if(/^(no|nc|tno|tnc|es)$/.test(p.type))return LC(B).coil.get(p.label)||{type:p.type==="es"?"dmp":p.type[0]==="t"?"td":"coil",st:T[p.type==="es"?"dmp":p.type[0]==="t"?"td":"coil"].init(),label:p.label,id:p.id};return p}
function ladArt(p0,B,quiet){const p=realOf(p0,B),q=PIC[p.type];if(!q)return null;let k=q[0];if(k==="xfmr1"&&p.st.v!==120)k="xfmr";if(k==="panel1"&&B.doc&&B.doc.v!==120)k="panel";
 const D=WP.T[k],e=B.env||{},r={id:"pic",type:LAS0[k]?p.type:k,label:p.label,x:0,y:0,st:{...(D?D.init():{}),...p.st,...(q[1]?q[1](p,B):{})}},v={hid:quiet,room:e.room,min:e.min,flow:e.flow,low:e.low};
 if(LAS0[k])return {w:WP.LAS[k][0],h:WP.LAS[k][1],s:WP.LA[k](r,v)};
 return {w:D.w,h:D.h,s:WP.WA[k](r,v,v)+(WP.WROT[k]?WP.WROT[k]({...r,st:{...r.st,w:1}}).map(([x,y,f,m,n])=>`<g transform="translate(${x} ${y}) scale(1 ${f})"><g data-spin="${n}">${m}</g></g>`).join(""):"")}}
const LAS0=WP.LAS;
function ladPic(p,B,w,h,quiet){const a=ladArt(p,B,quiet);if(!a)return {svg:""};const s=Math.min(w/a.w,h/a.h,.72),r=v=>Math.round(v*100)/100;return {svg:`<g transform="translate(${r((w-a.w*s)/2)} ${r((h-a.h*s)/2)}) scale(${r(s)})">${a.s}</g>`}}
/* the symbol the way it is drawn, so many times bigger */
const ladSymOf=(p,B,on,o={})=>{const t=T[p.type],s=typeof t.sym==="function"?t.sym(p,B):t.sym;return ladSym(s,on,{t:/^(coil|mo)$/.test(s)?p.label.length<=4?p.label:({mcoil:"M",td:"TD",tdo:"TD",lock:"LR",dmp:"DM"})[p.type]||"CR":s==="box"?"IGN":"",...o})};
function ladTop(p,B,quiet){if(p.type==="line")return "";const t=T[p.type],on=quiet||t.kind!=="in"&&p.type!=="fu"?null:isShut(p,B),a=ladArt(p,B,quiet),q=realOf(p,B),in1=q!==p&&(t.cat==="Thermostat"?"in the thermostat":p.type==="ckr"?"in the clock":q.id===p.id?"":`in ${esc(q.label)}`);
 return `<div class="cTop"><figure><svg viewBox="-36 -34 72 64" aria-hidden="true">${ladSymOf(p,B,on)}</svg><figcaption>on the drawing</figcaption></figure>${a?`<figure class="re"><svg viewBox="-5 -5 ${a.w+10} ${a.h+10}" aria-hidden="true">${a.s}</svg><figcaption>${in1||"the real part"}</figcaption></figure>`:""}</div>`}
