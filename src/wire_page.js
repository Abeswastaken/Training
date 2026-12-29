/* ============ WIRING BOARD: what this page has of its own ============
 wiring.js is the page of the Wiring Board and of the 3-Phase page. PG says what differs between them:
  k first name tag file    letters before what is kept in the browser, the system it opens with, its name, the tag of its feedback, the file a board is saved to
  old oldTheme             where an earlier version of the page kept a board and the theme
  mkLad view               another drawing in place of the ladder diagram, and what it is called
  slH ownSl(B)             the heading over the sliders, and which of them a board of your own has
  cats has(type)           the groups of the part list, and whether a part belongs on this page
  world(B)                 the machine around a board of your own          empty   what an empty board says */
const PG={k:"wb",old:"wt-board",oldTheme:"wt-theme",first:"cond",name:"Wiring Board",tag:"Wiring",file:"wiring-board.json",view:"ladder view",slH:"Weather and room",
 cats:["Power","Controls","Safeties","Relays","Loads","Joints"],has:()=>true,ownSl:B=>B.env&&B.env.kind==="box"?["box","out"]:["room","out"],
 empty:"The board is empty. Put a breaker panel and some parts on it, or start from a ready system.",
 world(B){B.world=machine;const box=B.parts.some(p=>["boxstat","efan","dheat","lpc","clock"].includes(p.type));if(!B.env)B.env=newEnv(box?{kind:"box",Tout:90}:{});else if(box&&!B.env.kind&&!B.ofType("tstat").length)B.env.kind="box";else if(!box)delete B.env.kind;if(!B.ofType("tstat").some(p=>p.st.zone!=null))delete B.env.zones}};
