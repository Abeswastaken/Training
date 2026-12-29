/* ============ 3-PHASE PAGE: what this page has of its own ============ (PG is explained in wire_page.js) */
const PG={k:"tb3",first:"dol",name:"3-Phase Motor Control",tag:"3-phase",file:"starter-board.json",view:"schematic",mkLad:mkSView,slH:"Around it",
 cats:["Power","Controls","Safeties","Relays","Loads","Joints"],has:t=>TPH_TYPES.has(t),ownSl:B=>[],
 empty:"The board is empty. Put a 3-phase panel and some parts on it, or start from a ready starter.",
 howto:["Look first. What runs, what is pulled in, what has tripped, which lights are lit? Everything that works tells you which wires are fine.",
  "The contactor doesn't pull in: look on the control side. Start at the transformer, then measure across one thing after the other while the circuit should be working. The full volts across a switch, a contact or a wire mean that it is open and the rest is fine. 0 V mean that it is closed, or that the voltage doesn't even get there.",
  "The contactor pulls in and the motor hums: a leg is missing. Measure from leg to leg, not to ground, from the panel on down until one is gone.",
  "The motor runs and trips after a while: clamp all three legs and compare them with each other, with the nameplate and with the dial.",
  "Prove it with the power off: pull one wire off the part, so that nothing else is measured along with it, and read its ohms."],
 world(B){B.world=mach3;if(!B.env)B.env=envT({})}};
