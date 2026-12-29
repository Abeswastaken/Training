/* ============ 3-PHASE PAGE: what this page has of its own ============ (PG is explained in wire_page.js) */
const PG={k:"tb3",first:"dol",name:"3-Phase Motor Control",tag:"3-phase",file:"starter-board.json",view:"schematic",mkLad:mkSView,slH:"Around it",
 cats:["Power","Controls","Safeties","Relays","Loads","Joints"],has:t=>TPH_TYPES.has(t),ownSl:B=>[],
 empty:"The board is empty. Put a 3-phase panel and some parts on it, or start from a ready starter.",
 world(B){B.world=mach3;if(!B.env)B.env=envT({})}};
