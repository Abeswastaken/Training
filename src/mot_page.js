/* ============ MOTORS PAGE: what this page has of its own ============ (PG is explained in wire_page.js) */
/* no ladder diagram here: around a drive the connection diagram is what its manual shows. This stands in for it */
const noLad=svg=>{const V={svg,noLad:true,B:null,box:()=>({x:0,y:0,w:100,h:100}),hit:()=>null,at:()=>null,spots:()=>[]};["use","sync","paint","spin","setView","near"].forEach(k=>{V[k]=()=>{}});V.use=B=>{V.B=B};return V};
const PG={k:"mb",first:"fan",mkLad:noLad,name:"Motors + VFD",tag:"motors",file:"motor-board.json",view:"diagram",slH:"Around it",
 cats:["Drive","Power","Controls","Safeties","Relays","Loads","Joints"],types:[...MOT_TYPES],
 ownSl(B){const h=t=>B.parts.some(p=>p.type===t),k=B.env&&B.env.kind;return [...(k==="vav"?["vav"]:k==="loop"?["vo"]:k==="twr"?["wet","load"]:[]),...(h("fstat")&&(k==="vav"||k==="damp")?["mix"]:[]),...(h("panel3")?["l3"]:[])]},
 check:motCheck,checkT:"Runs copies of your board: with nothing calling, in Auto, in Hand and in Bypass, at another speed and to a stop, then with every safety switch open. It also holds the settings of the drive against the nameplate of its motor. Then it lists what is wrong or missing, with the reason.",
 empty:"The board is empty. Put a panel, a disconnect, a drive and a motor on it, or start from a ready system.",
 howto:["Read the keypad first. A fault with a code, a warning, or no message at all? A drive that waits for something isn't broken.",
  "Ask its two questions. May it run? DI1 and DI4 answer that. How fast? That is AI1 or AI2. The keypad shows all of them under I/O.",
  "Then measure at its terminals, what goes in and what comes out: V AC on the line side, V with the filter on the motor side, V DC for the bus and everything on the control side.",
  "Ohms, the diode test and pulling a wire need a dead drive. Switch off and wait until the DC bus is empty: the card of the drive has a button for that. Before a megger comes near, all three motor leads have to be off the drive.",
  "Choose your answer when your readings leave no other cause. If they do, you get told which one still fits."],
 readHow:"Choose what the meter measures, then tap two terminals, or one wire for Amps and mA. What the keypad shows is written down when its card is open.",
 world:motWorld};
