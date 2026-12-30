/* ============ MOTORS PAGE: what this page has of its own ============ (PG is explained in wire_page.js) */
/* no ladder diagram here: around a drive the connection diagram is what its manual shows. This stands in for it */
const noLad=svg=>{const V={svg,noLad:true,B:null,box:()=>({x:0,y:0,w:100,h:100}),hit:()=>null,at:()=>null,spots:()=>[]};["use","sync","paint","spin","setView","near"].forEach(k=>{V[k]=()=>{}});V.use=B=>{V.B=B};return V};
const PG={k:"mb",first:"fan",mkLad:noLad,name:"Motors + VFD",tag:"motors",file:"motor-board.json",view:"diagram",slH:"Around it",
 cats:["Drive","Power","Controls","Safeties","Relays","Loads","Joints"],types:[...MOT_TYPES],
 ownSl:()=>[],check:boardCheck,checkT:"",empty:"The board is empty. Put a panel, a disconnect and a drive on it, or start from a ready system.",howto:[],
 readHow:"Choose what the meter measures, then tap two terminals, or one wire for Amps and mA. What the keypad shows is written down when its card is open.",
 world:B=>{if(!B.env)B.env=envM({});B.world=motW}};
