/* ============ 3-PHASE PAGE: what this page has of its own ============ (PG is explained in wire_page.js) */
const OLD3=["pbnc pbno ol mcoil no|no lamp|nc lamp","pbnc pbnc pbno nc ol mcoil no|pbnc pbnc pbno nc ol mcoil no|no lamp|no lamp","pbnc pbno ol mcoil no sel|no lamp","pbnc pbno ol mcoil no|no td|tdno ol mcoil","pbnc pbno ol mcoil no|no td|no tdnc nc mcoil|no tdno nc mcoil"];
const PG={k:"tb3",oldLad:"ld3-board",oldOwn:d=>{const l=(Array.isArray(d.rungs)?d.rungs:[]).map(r=>[...(r.cells||[]),...(r.br||(r.branch?[r.branch]:[])).flatMap(b=>b.cells||[])].filter(Boolean).map(c=>c.k).join(" ")).filter(Boolean);return l.length>0&&!OLD3.includes(l.join("|"))},first:"dol",name:"3-Phase Motor Control",tag:"3-phase",file:"starter-board.json",view:"schematic",mkLad:mkSView,slH:"Around it",
 cats:["Power","Controls","Safeties","Relays","Loads","Joints"],types:[...TPH_TYPES],
 /* sliders of a board of your own: what its machines feel */
 ownSl(B){const h=t=>B.parts.some(p=>p.type===t),k=B.env&&B.env.kind,fan=ownFan(B);return [...(k==="rtu"?["out","room"]:k==="cooler"?["out","box"]:[]),...(h("fstat")&&fan?["mix"]:[]),...((h("heat3")||h("afs"))&&!fan?["air"]:[]),...(h("panel3")?["l3"]:[])]},
 check:tphCheck,checkT:"Runs copies of your board: every way to start it, then every STOP, every overload relay and every safety switch, and one contactor stuck while another one is called. Then it lists what is wrong or missing, with the reason.",
 empty:"The board is empty. Put a 3-phase panel and some parts on it, or start from a ready starter.",
 howto:["Look first. What runs, what is pulled in, what has tripped, which lights are lit? Everything that works tells you which wires are fine.",
  "The contactor doesn't pull in: look on the control side. Start at the transformer, then measure across one thing after the other while the circuit should be working. The full volts across a switch, a contact or a wire mean that it is open and the rest is fine. 0 V mean that it is closed, or that the voltage doesn't even get there.",
  "The contactor pulls in and the motor hums: a leg is missing. Measure from leg to leg, not to ground, from the panel on down until one is gone.",
  "The motor runs and trips after a while: clamp all three legs and compare them with each other, with the nameplate and with the dial.",
  "Prove it with the power off: pull one wire off the part, so that nothing else is measured along with it, and read its ohms."],
 world:tphWorld};
