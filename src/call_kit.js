/* Helpers to write down service calls with: wire_calls.js and tph_calls.js. Which part breaks, and how it is said */
const K=(B,k)=>B.key(k).st,has=(k,o)=>B=>{Object.assign(K(B,k),o)},
 rub=(a,b)=>B=>{mWire(B,...a.split(" ")).sh=mWire(B,...b.split(" ")).id},
 wEnd=(B,s)=>{const [k,t]=s.split("."),p=B.key(k),q=termsOf(p).find(r=>r[0]===t);return `${p.label} ${q[3]||t}`},wName2=(B,s)=>s.split(" ").map(q=>wEnd(B,q)).join(" to "),
 /* one of these wires is broken inside: another one each time. w: when the volts stand there ("While you hold Start,"), 0 when they never do */
 snap=(t,v,l,fix,more,w)=>({t,n:l.length,l,f:(B,i)=>{mWire(B,...l[i].split(" ")).open=true},why:(i,B)=>`${w===0?`With the power off and one end pulled, the wire from ${wName2(B,l[i])} reads OL`:`${w?w+(v?` the full ${v} stand`:" there's a voltage"):v?`The full ${v} stand`:"There's a voltage"} between the two ends of the wire from ${wName2(B,l[i])}, and with one end pulled off the wire itself reads OL`}. It's broken inside.${more?" "+more(i):""}`,fix:fix||"Put in a new wire. Broken inside with the insulation still whole is common where a wire was bent too often or squeezed under a staple."});
