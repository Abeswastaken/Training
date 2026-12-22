/* ============ Crosswords: study puzzles built in the browser from the class word lists ============
 Uses the shared builder (crosswords/crossword.ts, inlined before this file) and XW_DATA (crosswords/words.json).
 Same puzzle number + topics + size + filler rebuild the same grid here and in the Obsidian plugin. */
(()=>{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const ROOT="crossword/";
const ENTRIES=XW_DATA.e.map(([d,answer,clue,src],i)=>{const deck=XW_DATA.decks[d];const letters=letterize(answer);
 return{id:hashString(deck+"\u0000"+letters),deck,answer,letters,clue,source:src||"",path:"",line:i,context:[]}}).filter(e=>e.letters.length>=3);
const short=d=>d.slice(ROOT.length);                       // "HVAC/Pneumatics"
const nice=d=>short(d).split("/").map(s=>s.replace(/-/g," ")).join(" › ");
/* topic tree with unique-answer counts */
const TREE={};
for(const e of ENTRIES){const [s,t]=short(e.deck).split("/");(TREE[s]=TREE[s]||{});(TREE[s][t]=TREE[s][t]||new Set()).add(e.letters)}
const SUBJ=Object.keys(TREE);
const SIZE_KEYS=["S","M","L","X"];
const LS="xw-v1",LSR="xw-recent";
let OPT={topics:[],size:"M",filler:true,breaks:true,timer:true};
try{const o=JSON.parse(localStorage.getItem(LS+"-opt")||"null");if(o)OPT={...OPT,...o}}catch(e){}
const saveOpt=()=>{try{localStorage.setItem(LS+"-opt",JSON.stringify(OPT))}catch(e){}};
let recent=[];try{recent=JSON.parse(localStorage.getItem(LSR)||"[]")}catch(e){}
let P=null;      // {seed,topics,size,filler,pz,fill,rev,wrong,elapsed,solved}
let cur={r:0,c:0,dir:"A"},tick=null,t0=0;

const XCSS=`
#lsMain .lsTabs{display:none}
.xw{--cs:34px;--cream:#f6f3ec;--cell-ink:#1d2327;--act:#e4dcf7;--cur:#c3b2f0;--curline:#5b3fc4;--bad:#c0392b;--rev:#1f5fbf;--borrow:#d9822b}
.xwSetup{display:grid;gap:14px;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);align-items:start}
@media(max-width:760px){.xwSetup{grid-template-columns:1fr}}
.xwBox{background:var(--paper);border:1px solid var(--panel-edge);border-radius:10px;padding:12px 14px}
.xwBox h3{font-family:var(--display);font-weight:700;font-size:14px;letter-spacing:.12em;text-transform:uppercase;color:var(--brass);margin:0 0 8px}
.xwBox p.note{font-size:13px;color:var(--muted);margin:4px 0 0}
.xwSubj{border-top:1px solid var(--panel-edge);padding:6px 0}
.xwSubj:first-of-type{border-top:0}
.xwSubj>summary{display:flex;align-items:center;gap:8px;list-style:none;text-transform:none;letter-spacing:0;font:600 15px var(--body);color:var(--ink)}
.xwSubj>summary::-webkit-details-marker{display:none}
.xwSubj>summary::before{content:"▸";color:var(--muted);width:12px}.xwSubj[open]>summary::before{content:"▾"}
.xwTopics{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:2px 10px;padding:4px 0 4px 20px}
.xwChk{display:flex;align-items:center;gap:8px;font-size:14px;min-height:32px;cursor:pointer}
.xwChk input{width:18px;height:18px;accent-color:var(--brass);margin:0}
.xwChk small{color:var(--muted);font-family:var(--mono);font-size:12px;margin-left:auto}
.xwSeg{display:flex;flex-wrap:wrap;gap:6px}
.xwSeg button{flex:1;min-width:70px}
.xwRow{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px}
.xwRow input[type=text]{font:500 16px var(--mono);width:8em;padding:8px;border:1px solid var(--panel-edge);border-radius:6px;background:var(--bg);color:var(--ink);min-height:40px;box-sizing:border-box}
.xwGo{width:100%;margin-top:12px;font-size:18px;min-height:48px}
.xwRecent{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:4px}
.xwRecent button{width:100%;text-align:left;text-transform:none;letter-spacing:0;font:500 13px var(--body);display:flex;gap:8px}
.xwRecent b{font-family:var(--mono)}
.xwHead{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin:0 0 8px}
.xwHead h2{margin:0;font:700 20px var(--display);letter-spacing:.04em}
.xwHead .meta{color:var(--muted);font-size:14px}
.xwTime{font:500 18px var(--mono);margin-left:auto;padding:2px 8px;border:1px solid var(--panel-edge);border-radius:6px;background:var(--paper)}
.xwBar{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}
.xwBar .btn{min-height:38px;padding:6px 10px;font-size:14px}
.xwPlay{display:grid;grid-template-columns:auto minmax(260px,1fr);gap:16px;align-items:start}
.xwPlay>div{min-width:0}
@media(max-width:900px){.xwPlay{grid-template-columns:1fr}}
.xwGridWrap{overflow:auto;max-width:100%;padding:4px 2px 8px;position:relative}
.xwGrid{display:grid;grid-template-columns:repeat(var(--cols),var(--cs));grid-auto-rows:var(--cs);width:max-content;user-select:none;-webkit-user-select:none}
.xwC{position:relative;background:var(--cream);color:var(--cell-ink);border:1px solid #2b3236;margin:0 -1px -1px 0;box-sizing:border-box;display:flex;align-items:center;justify-content:center;font:600 calc(var(--cs)*.56) var(--body);text-transform:uppercase;cursor:pointer;touch-action:manipulation}
.xwC.blk{background:none;border-color:transparent;cursor:default}
.xwC i{position:absolute;left:2px;top:0;font:600 calc(var(--cs)*.28) var(--body);font-style:normal;line-height:1.1;color:#3b4349}
.xwC.act{background:var(--act)}
.xwC.cur{background:var(--cur);outline:2px solid var(--curline);outline-offset:-2px;z-index:1}
.xwC.bad{color:var(--bad-t)}
.xwC.bad::after{content:"";position:absolute;right:2px;top:2px;width:0;height:0;border-top:7px solid var(--bad);border-left:7px solid transparent}
.xwC.rev{color:var(--rev)}
.xwC.br{border-right:4px solid #1d2327}
.xwC.bd{border-bottom:4px solid #1d2327}
.xwKey{position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;border:0;padding:0;font-size:16px;pointer-events:none}
.xwNow{position:sticky;top:0;z-index:3;background:var(--paper);border:1px solid var(--panel-edge);border-left:4px solid var(--curline);border-radius:8px;padding:8px 10px;margin:0 0 8px;font-size:15px;min-height:22px}
.xwNow b{font-family:var(--mono);margin-right:6px}
.xwClues{display:grid;gap:12px}
.xwClues h3{font-family:var(--display);font-weight:700;font-size:15px;letter-spacing:.12em;text-transform:uppercase;color:var(--brass);margin:0 0 4px}
.xwClues ol{list-style:none;margin:0;padding:0;display:grid;gap:2px}
.xwCl{display:block;padding:6px 8px;border-radius:6px;border-left:3px solid transparent;cursor:pointer;font-size:14px;line-height:1.35}
.xwCl:hover{background:color-mix(in srgb,var(--act) 50%,transparent)}
.xwCl.on{background:var(--act);color:#1d2327}
.xwCl b{font-family:var(--mono);margin-right:6px}
.xwCl .en{color:var(--muted);font-family:var(--mono);font-size:12px;white-space:nowrap}
.xwCl.on .en{color:#4b555b}
.xwCl.bor{border-left-color:var(--borrow)}
.xwCl .tag{display:inline-block;font:600 11px var(--display);letter-spacing:.06em;text-transform:uppercase;color:var(--borrow);border:1px solid var(--borrow);border-radius:4px;padding:0 4px;margin-left:6px}
.xwCl.done{opacity:.75}.xwCl.done b::after{content:" ✓";color:#2e8b57}
.xwCl .src{display:block;font-size:12px;color:var(--muted);margin-top:2px}
.xwCl.on .src{color:#4b555b}
.xwMsg{margin:0 0 10px;padding:10px 12px;border-radius:8px;border:1px solid #2e8b57;background:color-mix(in srgb,#2e8b57 14%,var(--paper));font-weight:600}
.xwMsg.warn{border-color:var(--borrow);background:color-mix(in srgb,var(--borrow) 14%,var(--paper))}
.xwFoot{font-size:12px;color:var(--muted);margin-top:14px}
@media(max-width:600px){.xwNow{position:sticky;top:0}.xwBar .btn{flex:1 1 30%}}
#xwPrint{display:none}
@media print{
 @page{size:letter;margin:.5in}
 body *{visibility:hidden}
 #xwPrint,#xwPrint *{visibility:visible;text-transform:none;letter-spacing:normal}
 #xwPrint{display:block;position:absolute;left:0;top:0;width:100%;color:#000;background:#fff;font:10.5pt Helvetica,Arial,sans-serif}
 #xwPrint h1{font:700 18pt Helvetica,Arial,sans-serif;margin:0}
 #xwPrint .pm{margin:2pt 0 6pt;font-size:10pt}
 #xwPrint .nm{margin:0 0 8pt;font-size:11pt}
 #xwPrint svg{display:block;margin:0 auto 8pt}
 #xwPrint .cols{columns:2;column-gap:18pt;font-size:9.5pt}
 #xwPrint .cols h3{font:700 10.5pt Helvetica,Arial,sans-serif;margin:0 0 3pt;break-after:avoid}
 #xwPrint .cols p{margin:0 0 2.5pt;break-inside:avoid}
 #xwPrint .fn{font-size:8.5pt;margin-top:6pt}
 #xwPrint .key{break-before:page}
 .modal,.sheet{display:none!important}}
`;
const st=document.createElement("style");st.textContent=XCSS;document.head.appendChild(st);

/* ---------- setup screen ---------- */
function mountMain(el){
 el.innerHTML=`<div class="xw" id="xwRoot"><div id="xwSetupV"></div><div id="xwPlayV" hidden></div></div><div id="xwPrint" aria-hidden="true"></div>`;
 const q=new URLSearchParams(location.search);
 const p=+q.get("p");
 if(p>=1){const t=(q.get("t")||"").split(",").map(s=>s.trim()).filter(Boolean).map(s=>ROOT+s).filter(d=>ENTRIES.some(e=>e.deck===d||e.deck.startsWith(d+"/")));
  const s=SIZE_KEYS.includes(q.get("s"))?q.get("s"):"M";const f=q.get("f")!=="0";start(p,t,s,f);return}
 let saved=null;try{saved=JSON.parse(localStorage.getItem(LS+"-cur")||"null")}catch(e){}
 if(saved&&saved.seed&&!saved.solved){resume(saved);return}
 showSetup()}
function showSetup(){
 stopTimer();$("xwPlayV").hidden=true;const v=$("xwSetupV");v.hidden=false;
 const sel=new Set(OPT.topics);
 const subjOn=s=>Object.keys(TREE[s]).every(t=>sel.has(ROOT+s+"/"+t)||sel.has(ROOT+s));
 v.innerHTML=`<div class="xwSetup">
 <div class="xwBox"><h3>Topics</h3>
  <p class="note" style="margin:0 0 6px">Tick the topics to study. Nothing ticked means everything. Numbers are how many different words each topic has.</p>
  ${SUBJ.map(s=>{const tops=Object.keys(TREE[s]);const n=new Set(tops.flatMap(t=>[...TREE[s][t]])).size;
   return `<details class="xwSubj"${tops.some(t=>sel.has(ROOT+s+"/"+t))||sel.has(ROOT+s)?" open":""}><summary><label class="xwChk" onclick="event.stopPropagation()"><input type="checkbox" data-subj="${esc(s)}"${subjOn(s)?" checked":""}> ${esc(s)}</label><small style="margin-left:auto;font-family:var(--mono);color:var(--muted)">${n}</small></summary>
   <div class="xwTopics">${tops.map(t=>`<label class="xwChk"><input type="checkbox" data-topic="${esc(s+"/"+t)}"${sel.has(ROOT+s+"/"+t)||sel.has(ROOT+s)?" checked":""}> ${esc(t.replace(/-/g," "))}<small>${TREE[s][t].size}</small></label>`).join("")}</div></details>`}).join("")}
  <p class="note" id="xwSel"></p></div>
 <div class="xwBox"><h3>Size</h3>
  <div class="xwSeg" role="group" aria-label="Puzzle size">${SIZE_KEYS.map(k=>`<button class="btn" data-size="${k}" aria-pressed="${OPT.size===k}">${SIZES[k].label}</button>`).join("")}</div>
  <p class="note">${SIZE_KEYS.map(k=>`${SIZES[k].label} about ${SIZES[k].words} words`).join(", ")}.</p>
  <h3 style="margin-top:14px">Options</h3>
  <label class="xwChk"><input type="checkbox" id="xwFill"${OPT.filler?" checked":""}> Fill from other topics when short</label>
  <label class="xwChk"><input type="checkbox" id="xwBrk"${OPT.breaks?" checked":""}> Show word breaks</label>
  <label class="xwChk"><input type="checkbox" id="xwTmr"${OPT.timer?" checked":""}> Timer</label>
  <button class="btn blue xwGo" id="xwNew">New puzzle</button>
  <h3 style="margin-top:16px">Replay a puzzle</h3>
  <div class="xwRow"><label for="xwNum" class="note" style="margin:0">Puzzle #</label><input type="text" id="xwNum" inputmode="numeric" pattern="[0-9]*" maxlength="5" placeholder="4821"><button class="btn" id="xwReplay">Replay</button></div>
  <p class="note">A number rebuilds the same grid only with the same topics and size, so set those first, or pick one below.</p>
  ${recent.length?`<ul class="xwRecent">${recent.map((r,i)=>`<li><button class="btn" data-recent="${i}"><b>#${r.seed}</b> ${esc(r.topics.length?r.topics.map(nice).join(", "):"Everything")} · ${SIZES[r.size].label}${r.filler?"":" · no fill"}</button></li>`).join("")}</ul>`:""}
 </div></div>
 <p class="xwFoot">Words and clues come from the class study notes, checked against reference sources. Spot a wrong clue? Use Feedback at the top.</p>`;
 const sync=()=>{const t=[...v.querySelectorAll("[data-topic]")].filter(x=>x.checked).map(x=>ROOT+x.dataset.topic);
  // a fully ticked subject is stored as the subject itself (same pool either way)
  const out=[];for(const s of SUBJ){const all=Object.keys(TREE[s]).map(x=>ROOT+s+"/"+x);if(all.every(d=>t.includes(d)))out.push(ROOT+s);else out.push(...all.filter(d=>t.includes(d)))}
  OPT.topics=out;saveOpt();
  v.querySelectorAll("[data-subj]").forEach(b=>{const all=Object.keys(TREE[b.dataset.subj]).map(x=>ROOT+b.dataset.subj+"/"+x);const k=all.filter(d=>t.includes(d)).length;b.checked=k===all.length;b.indeterminate=k>0&&k<all.length});
  $("xwSel").textContent=out.length?"Selected: "+out.map(nice).join(", "):"Selected: everything"};
 v.addEventListener("change",e=>{const x=e.target;
  if(x.dataset.subj){v.querySelectorAll(`[data-topic^="${CSS.escape(x.dataset.subj)}/"]`).forEach(c=>c.checked=x.checked);x.closest("details").open=true}
  if(x.id==="xwFill")OPT.filler=x.checked;if(x.id==="xwBrk")OPT.breaks=x.checked;if(x.id==="xwTmr")OPT.timer=x.checked;sync()});
 v.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
  if(b.dataset.size){OPT.size=b.dataset.size;saveOpt();v.querySelectorAll("[data-size]").forEach(x=>x.setAttribute("aria-pressed",x===b))}
  if(b.id==="xwNew")start(newSeed(),OPT.topics,OPT.size,OPT.filler);
  if(b.id==="xwReplay"){const n=parseInt($("xwNum").value,10);if(n>=1)start(n,OPT.topics,OPT.size,OPT.filler);else $("xwNum").focus()}
  if(b.dataset.recent){const r=recent[+b.dataset.recent];start(r.seed,r.topics,r.size,r.filler)}});
 $("xwNum").addEventListener("keydown",e=>{if(e.key==="Enter")$("xwReplay").click()});
 sync();history.replaceState(null,"",location.pathname)}

/* ---------- build + state ---------- */
function make(seed,topics,size,filler){const pool=buildPool(ENTRIES,{topics,filler},rng(seed));return buildPuzzle(pool,size,seed)}
function linkFor(p){const q=new URLSearchParams({p:p.seed,s:p.size,f:p.filler?1:0});if(p.topics.length)q.set("t",p.topics.map(short).join(","));return location.pathname+"?"+q.toString().replace(/%2F/g,"/").replace(/%2C/g,",")}
function start(seed,topics,size,filler){
 // Max puzzles can take a few seconds on a slow phone: show a note first, then build
 const v=$("xwSetupV");$("xwPlayV").hidden=true;v.hidden=false;v.innerHTML=`<p class="xwMsg warn">Building puzzle #${seed}…</p>`;
 setTimeout(()=>build(seed,topics,size,filler),30)}
function build(seed,topics,size,filler){
 const pz=make(seed,topics,size,filler);
 P={seed,topics,size,filler,pz,fill:pz.cells.map(r=>r.map(()=>"")),rev:{},wrong:{},elapsed:0,solved:false,revealed:0};
 recent=[{seed,topics,size,filler},...recent.filter(r=>!(r.seed===seed&&r.size===size&&r.filler===filler&&r.topics.join()===topics.join()))].slice(0,10);
 try{localStorage.setItem(LSR,JSON.stringify(recent))}catch(e){}
 const w=pz.words[0];cur=w?{r:w.row,c:w.col,dir:w.dir}:{r:0,c:0,dir:"A"};
 save();showPlay()}
function resume(s){const pz=make(s.seed,s.topics,s.size,s.filler);
 if(pz.rows!==s.fill.length||pz.cols!==(s.fill[0]||[]).length){localStorage.removeItem(LS+"-cur");showSetup();return}
 P={...s,pz};const w=pz.words[0];cur=s.cur||(w?{r:w.row,c:w.col,dir:w.dir}:cur);showPlay()}
function save(){if(!P)return;const {pz,...rest}=P;try{localStorage.setItem(LS+"-cur",JSON.stringify({...rest,cur}))}catch(e){}}
const cell=(r,c)=>P.pz.cells[r]&&P.pz.cells[r][c]||null;
function wordsAt(r,c){return P.pz.words.filter(w=>{const n=w.word.entry.letters.length;return w.dir==="A"?(w.row===r&&c>=w.col&&c<w.col+n):(w.col===c&&r>=w.row&&r<w.row+n)})}
function curWord(){const ws=wordsAt(cur.r,cur.c);return ws.find(w=>w.dir===cur.dir)||ws[0]}
function cellsOf(w){const n=w.word.entry.letters.length;return Array.from({length:n},(_,i)=>w.dir==="A"?[w.row,w.col+i]:[w.row+i,w.col])}
const right=(r,c)=>P.fill[r][c]===cell(r,c);
const wordRight=w=>cellsOf(w).every(([r,c])=>right(r,c));

/* ---------- puzzle screen ---------- */
function showPlay(){
 $("xwSetupV").hidden=true;const v=$("xwPlayV");v.hidden=false;const pz=P.pz;
 history.replaceState(null,"",linkFor(P));
 if(!pz.words.length){v.innerHTML=`<p class="xwMsg warn">No words to build a puzzle from with these topics.</p><button class="btn" id="xwBack">← Change topics</button>`;$("xwBack").onclick=()=>{P=null;localStorage.removeItem(LS+"-cur");showSetup()};return}
 const brk={};if(OPT.breaks)for(const w of pz.words)for(const i of breaksOf(w.word.entry.answer)){const [r,c]=cellsOf(w)[i];brk[r+","+c]=(brk[r+","+c]||"")+(w.dir==="A"?" br":" bd")}
 const nums={};for(const w of pz.words)nums[w.row+","+w.col]=w.num;
 const topicTxt=P.topics.length?P.topics.map(nice).join(", "):"Everything";
 v.innerHTML=`<div class="xwHead"><h2>Puzzle #${P.seed}</h2><span class="meta">${esc(topicTxt)} · ${SIZES[P.size].label}${P.filler?"":" · no fill"}</span>
  <span class="xwTime" id="xwTime"${OPT.timer?"":" hidden"}>0:00</span></div>
 ${pz.short?`<p class="xwMsg warn">Only ${pz.words.length} of ${pz.wanted} words fit${P.filler?"":". Turn on “Fill from other topics” for a fuller grid"}.</p>`:""}
 <div id="xwDone"></div>
 <div class="xwBar" role="toolbar" aria-label="Puzzle tools">
  <button class="btn" data-act="cw">Check word</button><button class="btn" data-act="cp">Check puzzle</button>
  <button class="btn" data-act="rl">Reveal letter</button><button class="btn" data-act="rw">Reveal word</button>
  <button class="btn" data-act="print">Print / PDF</button><button class="btn" data-act="share">Copy link</button>
  <button class="btn blue" data-act="new">New puzzle</button></div>
 <div class="xwPlay"><div><div class="xwNow" id="xwNow" aria-live="polite"></div>
  <div class="xwGridWrap" id="xwWrap"><div class="xwGrid" id="xwGrid" style="--cols:${pz.cols}" role="grid" aria-label="Crossword grid">${
   pz.cells.map((row,r)=>row.map((ch,c)=>ch?`<div class="xwC${brk[r+","+c]||""}" data-r="${r}" data-c="${c}" role="gridcell">${nums[r+","+c]?`<i>${nums[r+","+c]}</i>`:""}<span></span></div>`:`<div class="xwC blk"></div>`).join("")).join("")}</div>
  <input class="xwKey" id="xwKey" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" aria-label="Type answers here"></div></div>
 <div class="xwClues">${["A","D"].map(d=>`<div><h3>${d==="A"?"Across":"Down"}</h3><ol>${pz.words.filter(w=>w.dir===d).map(w=>`<li class="xwCl${w.word.borrowed?" bor":""}" data-w="${pz.words.indexOf(w)}"><b>${w.num}</b>${esc(w.word.entry.clue)} <span class="en">${enumeration(w.word.entry.answer)}</span>${w.word.borrowed?`<span class="tag">${esc(nice(w.word.entry.deck).split(" › ").pop())}</span>`:""}<span class="src" hidden></span></li>`).join("")}</ol></div>`).join("")}
  ${pz.words.some(w=>w.word.borrowed)?`<p class="xwFoot">Clues with an orange edge are borrowed from other topics to fill the grid.</p>`:""}</div></div>`;
 sizeGrid();paint();startTimer();if(P.solved)solvedMsg();
 const g=$("xwGrid"),k=$("xwKey");
 g.addEventListener("pointerdown",e=>{const x=e.target.closest(".xwC:not(.blk)");if(!x)return;e.preventDefault();const r=+x.dataset.r,c=+x.dataset.c;
  if(r===cur.r&&c===cur.c)toggleDir();else{cur.r=r;cur.c=c;if(!wordsAt(r,c).some(w=>w.dir===cur.dir))toggleDir(true)}focusKey();paint()});
 v.querySelector(".xwClues").addEventListener("click",e=>{const li=e.target.closest("[data-w]");if(!li)return;const w=pz.words[+li.dataset.w];
  const firstEmpty=cellsOf(w).find(([r,c])=>!P.fill[r][c])||cellsOf(w)[0];cur={r:firstEmpty[0],c:firstEmpty[1],dir:w.dir};focusKey();paint()});
 v.querySelector(".xwBar").addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(b)act(b.dataset.act,b)});
 // One path for typed text: the input event. Phone keyboards (Gboard and others) send a letter as keydown + beforeinput + composition,
 // so handling more than one of them doubled letters. Only the newest character counts, because a keyboard that is still
 // composing can resend the whole word so far. The field holds one zero-width space so Backspace has something to delete.
 // While a keyboard is composing, the composition text (e.data) grows one letter per key and is resent on commit: type only what is new.
 k.value="\u200b";let comp=null;
 k.addEventListener("compositionstart",()=>{comp=0});
 k.addEventListener("compositionend",()=>{comp=null;k.value="\u200b";try{k.setSelectionRange(1,1)}catch(e){}});
 k.addEventListener("input",e=>{
  if(e.isComposing||comp!==null){const d=(e.data||"").replace(/[^a-z]/gi,"");if(comp===null)comp=0;
   if(d.length>comp)for(const ch of d.slice(comp))type(ch.toUpperCase(),true);else for(let i=d.length;i<comp;i++)back(true);
   comp=d.length;return}
  const v=k.value;
  if(!v.includes("\u200b")&&!v.replace(/\s/g,""))back();
  else{const ch=v.replace(/\u200b/g,"").slice(-1);if(/[a-z]/i.test(ch))type(ch.toUpperCase());else if(ch===" "){toggleDir();paint()}}
  k.value="\u200b";try{k.setSelectionRange(1,1)}catch(e){}});
 k.addEventListener("keydown",onKey);
 window.addEventListener("resize",sizeGrid);
 focusKey(true)}
function focusKey(noScroll){const k=$("xwKey");if(!k)return;
 const x=document.querySelector(`.xwC[data-r="${cur.r}"][data-c="${cur.c}"]`);if(x){k.style.left=x.offsetLeft+"px";k.style.top=x.offsetTop+"px";
  const w=$("xwWrap"),cs=x.offsetWidth;if(x.offsetLeft<w.scrollLeft+cs)w.scrollLeft=x.offsetLeft-cs*2;else if(x.offsetLeft+cs*2>w.scrollLeft+w.clientWidth)w.scrollLeft=x.offsetLeft+cs*3-w.clientWidth}
 try{k.focus({preventScroll:true})}catch(e){k.focus()}k.value="\u200b";try{k.setSelectionRange(1,1)}catch(e){}}
function sizeGrid(){const w=$("xwWrap");if(!w||!P)return;const avail=w.clientWidth-6;const cs=Math.max(24,Math.min(40,Math.floor(avail/P.pz.cols)));w.parentNode.closest(".xw").style.setProperty("--cs",cs+"px")}
function toggleDir(force){const ws=wordsAt(cur.r,cur.c);const other=cur.dir==="A"?"D":"A";if(ws.some(w=>w.dir===other))cur.dir=other;else if(force&&ws[0])cur.dir=ws[0].dir}
function paint(){if(!P)return;const w=curWord();const inW=new Set(w?cellsOf(w).map(([r,c])=>r+","+c):[]);
 document.querySelectorAll(".xwC[data-r]").forEach(x=>{const r=+x.dataset.r,c=+x.dataset.c,k=r+","+c;
  x.querySelector("span").textContent=P.fill[r][c];x.classList.toggle("act",inW.has(k));x.classList.toggle("cur",r===cur.r&&c===cur.c);
  x.classList.toggle("bad",!!P.wrong[k]);x.classList.toggle("rev",!!P.rev[k]);
  x.setAttribute("aria-label",`Row ${r+1} column ${c+1}${P.fill[r][c]?", "+P.fill[r][c]:", empty"}`)});
 const i=w?P.pz.words.indexOf(w):-1;
 document.querySelectorAll(".xwCl").forEach(li=>{const ww=P.pz.words[+li.dataset.w];const ok=wordRight(ww);li.classList.toggle("on",+li.dataset.w===i);li.classList.toggle("done",ok);
  const s=li.querySelector(".src");const show=(ok||P.solved)&&ww.word.entry.source;s.hidden=!show;s.textContent=show?ww.word.entry.source:""});
 if(w)$("xwNow").innerHTML=`<b>${w.num}${w.dir==="A"?" Across":" Down"}</b>${esc(w.word.entry.clue)} <span style="color:var(--muted);font-family:var(--mono);font-size:12px">${enumeration(w.word.entry.answer)}</span>`;
 const on=document.querySelector(".xwCl.on");if(on&&matchMedia("(min-width:901px)").matches){const box=on.getBoundingClientRect();if(box.top<0||box.bottom>innerHeight)on.scrollIntoView({block:"nearest"})}}
function step(d){const w=curWord();if(!w)return;const cs=cellsOf(w);const i=cs.findIndex(([r,c])=>r===cur.r&&c===cur.c);const j=i+d;if(j>=0&&j<cs.length){cur.r=cs[j][0];cur.c=cs[j][1]}}
function type(ch,keep){if(P.solved)return;const k=cur.r+","+cur.c;
 if(!P.rev[k]){P.fill[cur.r][cur.c]=ch;delete P.wrong[k]}
 const w=curWord();const cs=cellsOf(w);const i=cs.findIndex(([r,c])=>r===cur.r&&c===cur.c);
 const nxt=cs.slice(i+1).find(([r,c])=>!P.fill[r][c])||cs[i+1];if(nxt){cur.r=nxt[0];cur.c=nxt[1]}
 after(keep)}
function back(keep){if(P.solved)return;const k=cur.r+","+cur.c;
 if(P.fill[cur.r][cur.c]&&!P.rev[k]){P.fill[cur.r][cur.c]="";delete P.wrong[k]}
 else{step(-1);const k2=cur.r+","+cur.c;if(!P.rev[k2]){P.fill[cur.r][cur.c]="";delete P.wrong[k2]}}
 after(keep)}
function move(dr,dc){let r=cur.r+dr,c=cur.c+dc;while(r>=0&&c>=0&&r<P.pz.rows&&c<P.pz.cols){if(cell(r,c)){cur.r=r;cur.c=c;const want=dr?"D":"A";if(wordsAt(r,c).some(w=>w.dir===want))cur.dir=want;break}r+=dr;c+=dc}paint();focusKey()}
function nextWord(d=1){const ws=P.pz.words;const i=ws.indexOf(curWord());
 for(let k=1;k<=ws.length;k++){const w=ws[(i+d*k+ws.length*2)%ws.length];const e=cellsOf(w).find(([r,c])=>!P.fill[r][c]);if(e){cur={r:e[0],c:e[1],dir:w.dir};break}}
 paint();focusKey()}
function onKey(e){if(e.ctrlKey||e.metaKey||e.altKey)return;const K=e.key;
 if(K==="Delete"){e.preventDefault();const k=cur.r+","+cur.c;if(!P.rev[k]){P.fill[cur.r][cur.c]="";delete P.wrong[k]}after();return}
 if(K==="Tab"||K==="Enter"){e.preventDefault();nextWord(e.shiftKey?-1:1);return}
 const m={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[K];if(m){e.preventDefault();move(...m)}}
function after(keep){save();paint();if(!keep)focusKey();checkSolved()}
function checkSolved(){if(P.solved)return;if(P.pz.words.every(wordRight)){P.solved=true;stopTimer();save();paint();solvedMsg()}}
function solvedMsg(){const n=Object.keys(P.rev).length;$("xwDone").innerHTML=`<p class="xwMsg">Solved in ${fmt(P.elapsed)}, ${n} letter${n===1?"":"s"} revealed.</p>`;try{localStorage.removeItem(LS+"-cur")}catch(e){}}
function act(a,b){const w=curWord();
 if(a==="cw"||a==="cp"){const cs=a==="cw"?(w?cellsOf(w):[]):P.pz.words.flatMap(cellsOf);for(const [r,c] of cs)if(P.fill[r][c]&&!right(r,c))P.wrong[r+","+c]=1;save();paint();focusKey()}
 if(a==="rl"&&!P.solved){const k=cur.r+","+cur.c;P.fill[cur.r][cur.c]=cell(cur.r,cur.c);P.rev[k]=1;delete P.wrong[k];after()}
 if(a==="rw"&&w&&!P.solved){for(const [r,c] of cellsOf(w)){if(!right(r,c)||!P.fill[r][c]){P.fill[r][c]=cell(r,c);P.rev[r+","+c]=1;delete P.wrong[r+","+c]}}after()}
 if(a==="print"){renderPrint();window.print()}
 if(a==="share"){const u=location.origin+linkFor(P);const done=()=>{b.textContent="Link copied";setTimeout(()=>b.textContent="Copy link",1600)};
  if(navigator.clipboard)navigator.clipboard.writeText(u).then(done,()=>prompt("Copy this link:",u));else prompt("Copy this link:",u)}
 if(a==="new"){if(!P.solved&&P.fill.some(r=>r.some(Boolean))&&!confirm("Start a new puzzle? This one's progress is lost (its number stays in the recent list)."))return;P=null;try{localStorage.removeItem(LS+"-cur")}catch(e){}showSetup();window.scrollTo({top:0})}}
/* ---------- timer ---------- */
const fmt=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`;
function startTimer(){stopTimer();if(P.solved){const t=$("xwTime");if(t)t.textContent=fmt(P.elapsed);return}t0=Date.now()-P.elapsed*1000;
 tick=setInterval(()=>{if(document.hidden){t0=Date.now()-P.elapsed*1000;return}P.elapsed=(Date.now()-t0)/1000;const t=$("xwTime");if(t)t.textContent=fmt(P.elapsed);if(Math.floor(P.elapsed)%5===0)save()},500)}
function stopTimer(){if(tick)clearInterval(tick);tick=null}
/* ---------- print / PDF ---------- */
function gridSvg(key){const pz=P.pz,S=Math.max(14,Math.min(32,Math.floor(520/pz.cols),Math.floor(400/pz.rows)));const W=pz.cols*S,H=pz.rows*S;
 const nums={};for(const w of pz.words)nums[w.row+","+w.col]=w.num;
 const brk=[];for(const w of pz.words)for(const i of breaksOf(w.word.entry.answer)){const [r,c]=cellsOf(w)[i];brk.push(w.dir==="A"?`<path d="M${(c+1)*S} ${r*S}V${(r+1)*S}" stroke="#000" stroke-width="3"/>`:`<path d="M${c*S} ${(r+1)*S}H${(c+1)*S}" stroke="#000" stroke-width="3"/>`)}
 let o="";pz.cells.forEach((row,r)=>row.forEach((ch,c)=>{if(!ch)return;o+=`<rect x="${c*S}" y="${r*S}" width="${S}" height="${S}" fill="#fff" stroke="#000" stroke-width="1"/>`;
  if(nums[r+","+c])o+=`<text x="${c*S+1.5}" y="${r*S+S*.32}" font-size="${S*.3}" font-family="Helvetica,Arial,sans-serif">${nums[r+","+c]}</text>`;
  if(key)o+=`<text x="${c*S+S/2}" y="${r*S+S*.78}" font-size="${S*.6}" text-anchor="middle" font-family="Helvetica,Arial,sans-serif">${ch}</text>`}));
 return `<svg width="${W+2}" height="${H+2}" viewBox="-1 -1 ${W+2} ${H+2}" xmlns="http://www.w3.org/2000/svg">${o}${OPT.breaks?brk.join(""):""}</svg>`}
function renderPrint(){const pz=P.pz,bor=pz.words.some(w=>w.word.borrowed);
 const meta=`${esc(P.topics.length?P.topics.map(nice).join(", "):"Everything")} · ${SIZES[P.size].label} · training.colvinj.com/crosswords`;
 const clues=["A","D"].map(d=>`<h3>${d==="A"?"Across":"Down"}</h3>`+pz.words.filter(w=>w.dir===d).map(w=>`<p><b>${w.num}</b> ${w.word.borrowed?"* ":""}${esc(w.word.entry.clue)} ${enumeration(w.word.entry.answer)}</p>`).join("")).join("");
 const key=["A","D"].map(d=>`<h3>${d==="A"?"Across":"Down"}</h3>`+pz.words.filter(w=>w.dir===d).map(w=>`<p><b>${w.num}</b> ${esc(w.word.entry.answer)}${w.word.entry.source?` <i>(${esc(w.word.entry.source)})</i>`:""}</p>`).join("")).join("");
 $("xwPrint").innerHTML=`<h1>Crossword #${P.seed}</h1><p class="pm">${meta}</p><p class="nm">Name: ______________________________</p>${gridSvg(false)}<div class="cols">${clues}</div>${bor?`<p class="fn">* Borrowed from another topic to fill the grid.</p>`:""}
 <div class="key"><h1>Answer key: Crossword #${P.seed}</h1><p class="pm">${meta}</p>${gridSvg(true)}<div class="cols">${key}</div></div>`}
window.addEventListener("beforeprint",()=>{if(P)renderPrint()});
window.__xw={get P(){return P},start,ENTRIES,make};

window.LESSON={id:"xw-tool",sec:"Study",secHref:"/#study",title:"Crosswords",
 lead:"Study crosswords built from the class word lists: pick topics and a size, and every puzzle is new. Share a puzzle by its number or link, and print it with an answer key.",
 tabs:[{id:"xw",label:"Crossword",mount:mountMain}]};
})();
