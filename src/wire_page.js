/* ============ WIRING BOARD: what this page has of its own ============
 wiring.js is the page of the Wiring Board and of the 3-Phase page. PG says what differs between them:
  k first name tag file    letters before what is kept in the browser, the system it opens with, its name, the tag of its feedback, the file a board is saved to
  old oldTheme             where an earlier version of the page kept a board and the theme
  oldLad oldOwn(d)         where it kept a ladder, which only the Ladder Builder can read, and whether that is more than one of its examples
  mkLad view               another drawing in place of the ladder diagram, and what it is called
  slH ownSl(B)             the heading over the sliders, and which of them a board of your own has
  cats types               the groups of the part list, and the parts of this page in the order of the list, if it isn't all of them
  world(B)                 the machine around a board of your own          empty   what an empty board says
  howto                    how to go about a service call, step by step
  check(B) checkT          what looks a board of your own over, if not boardCheck, and what the Check tab says about it. It may take its time (async) */
const PG={k:"wb",old:"wt-board",oldTheme:"wt-theme",first:"cond",name:"Wiring Board",tag:"Wiring",file:"wiring-board.json",view:"ladder view",slH:"Weather and room",
 cats:["Power","Controls","Safeties","Relays","Loads","Joints"],ownSl:B=>B.env&&B.env.kind==="box"?["box","out"]:["room","out"],
 checkT:"Runs a copy of your board, with every call and with each safety switch open. Then it lists shorts, wrong voltages, parts that get no power, and fuses and safety switches that are missing.",
 empty:"The board is empty. Put a breaker panel and some parts on it, or start from a ready system.",
 howto:["Look first. What runs, what is pulled in, what does the thermostat ask for? Everything that works tells you which wires are fine.",
  "Follow the call from the thermostat to the part that should run, and see to it that it should be running right now.",
  "On that way measure volts across one thing after the other. The full volts across a switch, a contact or a wire mean that it is open and the rest of the circuit is fine. 0 V mean that it is closed, or that the voltage doesn't even get there.",
  "A coil or a motor that gets its full volts and does nothing is bad itself, or something holds it.",
  "Prove it with the power off: pull one wire off the part, so that nothing else is measured along with it, and read its ohms."],
 world(B){B.world=machine;const box=B.parts.some(p=>["boxstat","efan","dheat","lpc","clock"].includes(p.type));if(!B.env)B.env=newEnv(box?{kind:"box",Tout:90}:{});else if(box&&!B.env.kind&&!B.ofType("tstat").length)B.env.kind="box";else if(!box)delete B.env.kind;if(!B.ofType("tstat").some(p=>p.st.zone!=null))delete B.env.zones}};
