/* ============ Crosswords: study puzzles built in the browser from the class word lists ============
 The builder is crosswords/crossword.ts (inlined before this file). The Obsidian plugin has the same one: the same number, topics, size and filler give the same grid there and here.
 XW_DATA  the words (crosswords/words.json)      XW_READ  what to read on a topic: {"HVAC/Steam":[[title,path],...]}, from TOPIC_LESSONS in part_lessons.py
 P        the puzzle on the screen: what makes it {seed,topics,size,filler,miss}, its grid pz, and how far one is
          {fill,rev letters that were revealed,giv first letters that were given,wrong,help words that needed help,elapsed,solved,gave up}
 recent   the last ten puzzles, each with its letters, so that nothing is lost when another one is started
 missed   the words that needed help, as "topic letters". A word leaves the list when it's solved without help in a later puzzle */
(()=>{
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const get=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||"null");return v==null?d:v}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const ROOT="crossword/";
const ENTRIES=XW_DATA.e.map(([d,answer,clue,src],i)=>{const deck=XW_DATA.decks[d],letters=letterize(answer);
 return{id:hashString(deck+"\u0000"+letters),deck,answer,letters,clue,source:src||"",path:"",line:i,context:[]}}).filter(e=>e.letters.length>=3);
const short=d=>d.slice(ROOT.length),/* "HVAC/Pneumatics" */ nice=d=>short(d).split("/").map(s=>s.replace(/-/g," ")).join(" › "),last=d=>nice(d).split(" › ").pop();
const keyOf=e=>short(e.deck)+" "+e.letters,pl=(n,s)=>`${n} ${s}${n===1?"":"s"}`;
/* topics, each with its different answers */
const TREE={};for(const e of ENTRIES){const [s,t]=short(e.deck).split("/");(TREE[s]=TREE[s]||{});(TREE[s][t]=TREE[s][t]||new Set()).add(e.letters)}
const SUBJ=Object.keys(TREE),SIZE_KEYS=["S","M","L","X"],TOUCH=matchMedia("(pointer:coarse)").matches;
let OPT={topics:[],size:"M",filler:true,breaks:true,timer:true,first:false,keys:TOUCH,...get("xw-v1-opt",{})};const saveOpt=()=>put("xw-v1-opt",OPT);
let recent=get("xw-recent",[]),missed=new Set(get("xw-missed",[]));
/* the page before this one kept the puzzle one was at by itself */
{const o=get("xw-v1-cur");if(o&&o.seed&&o.fill&&!o.solved){const r=recent.find(r=>same(r,o)),{seed,topics,size,filler,fill,rev,wrong,elapsed,cur}=o;const st={fill,rev:rev||{},wrong:wrong||{},elapsed:elapsed||0,cur,giv:{},help:{}};if(r)r.st=st;else recent.unshift({seed,topics,size,filler,st});put("xw-recent",recent)}if(o)try{localStorage.removeItem("xw-v1-cur")}catch(e){}}
let P=null,cur={r:0,c:0,dir:"A"},tick=null,t0=0,zoom=false,V=null;
function same(a,b){return a.seed===b.seed&&a.size===b.size&&a.filler===b.filler&&a.topics.join()===b.topics.join()&&(a.miss||[]).join()===(b.miss||[]).join()}
const nameOf=p=>p.miss?"Words to go over again":p.topics.length?p.topics.map(nice).join(", "):"Everything";
const SVG=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`,LEFT=SVG("M15 5l-7 7 7 7"),RIGHT=SVG("M9 5l7 7-7 7"),DOWN=SVG("M5 9l7 7 7-7");

/* ---------- choosing ---------- */
function mountMain(el){el.innerHTML=`<div class="xw" id="xwRoot"><div id="xwSetupV"></div><div id="xwPlayV" hidden></div></div>`;V=$("xwRoot");
 /* the sheet for the printer stands beside the page, so that the page itself can be left out on paper */
 document.body.insertAdjacentHTML("beforeend",`<div id="xwPrint" aria-hidden="true"></div>`);
 V.classList.toggle("xwT",!!OPT.keys);addEventListener("popstate",()=>route(true));addEventListener("resize",()=>{if(P&&!$("xwPlayV").hidden){sizeGrid();seeCell()}});document.addEventListener("keydown",onKey);route()}
/* what the address asks for: a puzzle from a link, or the one that isn't finished */
function route(back){const q=new URLSearchParams(location.search),p=+q.get("p");
 if(p>=1){const topics=(q.get("t")||"").split(",").map(s=>s.trim()).filter(Boolean).map(s=>ROOT+s).filter(d=>ENTRIES.some(e=>e.deck===d||e.deck.startsWith(d+"/")));
  return start({seed:p,topics,size:SIZE_KEYS.includes(q.get("s"))?q.get("s"):"M",filler:q.get("f")!=="0"},true)}
 const r=recent[0];if(!back&&r&&r.st&&!r.st.solved)return start(r,true);showSetup()}
const missList=()=>{const seen=new Set();return ENTRIES.filter(e=>{const k=keyOf(e);if(!missed.has(k)||seen.has(k))return false;seen.add(k);return true})};
const missLi=e=>`<li><b>${esc(e.answer)}</b>${esc(e.clue)} <i>${esc(e.source||last(e.deck))}</i></li>`;
function showSetup(){stopTimer();P=null;$("xwPrint").innerHTML="";$("lsMain").classList.remove("xwOn");V.classList.remove("xwEnd","xwPlaying");$("xwPlayV").hidden=true;$("xwPlayV").innerHTML="";const v=document.createElement("div");v.id="xwSetupV";$("xwSetupV").replaceWith(v);
 const sel=new Set(OPT.topics),on=(s,t)=>sel.has(ROOT+s+"/"+t)||sel.has(ROOT+s),wide=matchMedia("(min-width:821px)").matches,go=recent[0]&&recent[0].st&&!recent[0].st.solved?recent[0]:null,ml=missList();
 v.innerHTML=`${go?`<div class="xwBox xwGoOn"><p><b>Puzzle #${go.seed}</b> isn't finished: ${esc(nameOf(go))}, ${SIZES[go.size].label.toLowerCase()}${go.n?`, ${go.n[0]} of ${pl(go.n[1],"word")} done`:""}.</p><button class="btn blue" data-a="go">Go on with it</button></div>`:""}
 <div class="xwSetup"><div class="xwBox"><h2>What do you want to study?</h2><p class="note" style="margin:0 0 4px">Tick topics. With nothing ticked, the words come from everywhere. The numbers say how many different words there are.</p>
  ${SUBJ.map(s=>{const tops=Object.keys(TREE[s]);const op=wide||tops.some(t=>on(s,t));return `<div class="xwSubj"><div class="xwHd"><label class="xwChk"><input type="checkbox" data-subj="${esc(s)}"><span>${esc(s)} <small>${new Set(tops.flatMap(t=>[...TREE[s][t]])).size}</small></span></label><button type="button" data-a="open" aria-expanded="${op}">${pl(tops.length,"topic")} ${DOWN}</button></div>
   <div class="xwTopics"${op?"":" hidden"}>${tops.map(t=>`<label class="xwChk"><input type="checkbox" data-topic="${esc(s+"/"+t)}"${on(s,t)?" checked":""}><span>${esc(t.replace(/-/g," "))} <small>${TREE[s][t].size}</small></span></label>`).join("")}</div></div>`}).join("")}
  <p class="xwFoot">The words and clues come from the class study notes and were checked against reference sources. If a clue is wrong, press Feedback at the top while its puzzle is open.</p></div>
 <div class="xwSide"><div class="xwBox"><h2>Size</h2><div class="xwSeg" role="group" aria-label="Puzzle size">${SIZE_KEYS.map(k=>`<button class="btn" data-size="${k}" aria-pressed="${OPT.size===k}">${SIZES[k].label}<small>${SIZES[k].words} words</small></button>`).join("")}</div>
  <h2>Options</h2>${[["filler","Fill up with other topics when there aren't enough words"],["first","Give me the first letter of every word"],["breaks","Mark where a new word begins inside an answer"],["timer","Timer"],["keys","Letter keys on the screen"]].map(([k,t])=>`<label class="xwChk"><input type="checkbox" data-opt="${k}"${OPT[k]?" checked":""}> ${t}</label>`).join("")}
  <button class="btn blue xwGo" data-a="new">New puzzle</button><p class="note" id="xwSel" aria-live="polite"></p></div>
 ${ml.length?`<div class="xwBox"><h2>Go over these again</h2><p class="note">${ml.length===1?"One word needed help.":`${ml.length} words needed help.`} A word leaves this list when you get it by yourself in another puzzle.</p><div class="xwRow"><button class="btn" data-a="miss">Make a puzzle ${ml.length===1?"with it":"of them"}</button></div>
  <details class="xwLs"><summary>Show ${ml.length===1?"the word":"the words"}</summary><ul class="xwMiss">${ml.map(missLi).join("")}</ul><div class="xwRow"><button class="btn" data-a="clear">Empty this list</button></div></details></div>`:""}
 <div class="xwBox"><h2>Do one again</h2><div class="xwRow" style="margin-top:0"><label for="xwNum">Puzzle #</label><input type="text" id="xwNum" inputmode="numeric" pattern="[0-9]*" maxlength="5" placeholder="4821"><button class="btn" data-a="replay">Open it</button></div>
  <p class="note">A number gives the same grid only together with the same topics, size and filling, so set those first. A link has all of it in it.</p>
  ${recent.length?`<ul class="xwRecent">${recent.map((r,i)=>`<li><button class="btn" data-recent="${i}"><b>#${r.seed}</b><span>${esc(nameOf(r))} · ${SIZES[r.size].label}${r.filler||r.miss?"":" · not filled up"}</span><em>${r.st&&r.st.solved?r.st.gave?"answers shown":"solved":r.n?`${r.n[0]} of ${r.n[1]}`:""}</em></button></li>`).join("")}</ul>`:""}</div></div></div>`;
 const sync=()=>{const t=new Set([...v.querySelectorAll("[data-topic]")].filter(x=>x.checked).map(x=>ROOT+x.dataset.topic)),out=[];
  /* a subject with all its topics is kept as the subject itself: the same words either way, but the number of a puzzle belongs to what is written here */
  for(const s of SUBJ){const all=Object.keys(TREE[s]).map(x=>ROOT+s+"/"+x),k=all.filter(d=>t.has(d)),b=v.querySelector(`[data-subj="${CSS.escape(s)}"]`);if(k.length===all.length)out.push(ROOT+s);else out.push(...k);b.checked=k.length===all.length;b.indeterminate=k.length>0&&k.length<all.length}
  OPT.topics=out;saveOpt();const n=new Set(ENTRIES.filter(e=>!out.length||out.some(d=>e.deck===d||e.deck.startsWith(d+"/"))).map(e=>e.letters)).size;$("xwSel").textContent=out.length?`${out.map(nice).join(", ")}: ${pl(n,"word")}.`:`Everything: ${n} words.`};
 const open=(b,y)=>{b.setAttribute("aria-expanded",y);b.closest(".xwSubj").querySelector(".xwTopics").hidden=!y};
 v.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const a=b.dataset.a;if(a==="open")open(b,b.getAttribute("aria-expanded")!=="true");if(b.dataset.size){OPT.size=b.dataset.size;saveOpt();v.querySelectorAll("[data-size]").forEach(x=>x.setAttribute("aria-pressed",x===b))}
  const o={topics:OPT.topics.slice(),size:OPT.size,filler:OPT.filler};
  if(a==="go")start(recent[0]);if(a==="new")start({seed:newSeed(),...o});if(a==="replay"){const n=parseInt($("xwNum").value,10);if(n>=1)start({seed:n,...o});else $("xwNum").focus()}
  if(a==="miss")start({seed:newSeed(),topics:[],size:OPT.size,filler:true,miss:missList().map(keyOf)});if(b.dataset.recent)start(recent[+b.dataset.recent]);
  if(a==="clear")BK.ask({t:"Empty this list?",p:"The words stay in the puzzles, only this list is gone.",yes:"Empty it",no:"Keep it"}).then(y=>{if(y){missed.clear();put("xw-missed",[]);showSetup()}})});
 v.addEventListener("change",e=>{const x=e.target;if(x.dataset.subj){v.querySelectorAll("[data-topic]").forEach(c=>{if(c.dataset.topic.startsWith(x.dataset.subj+"/"))c.checked=x.checked});open(x.closest(".xwSubj").querySelector("[data-a=open]"),true)}
  if(x.dataset.opt){OPT[x.dataset.opt]=x.checked;V.classList.toggle("xwT",!!OPT.keys)}sync()});
 $("xwNum").addEventListener("keydown",e=>{if(e.key==="Enter")v.querySelector('[data-a="replay"]').click()});sync();if(location.search)history.replaceState(null,"",location.pathname)}

/* ---------- a puzzle ---------- */
function make(o){const r=rng(o.seed);if(!o.miss)return buildPuzzle(buildPool(ENTRIES,{topics:o.topics,filler:o.filler},r),o.size,o.seed);
 /* the words to go over again come first, then others of their topics */
 const set=new Set(o.miss),own=ENTRIES.filter(e=>set.has(keyOf(e))),decks=new Set(own.map(e=>e.deck)),rest=ENTRIES.filter(e=>decks.has(e.deck)&&!set.has(keyOf(e))),seen=new Set(),pool=[];
 [[own,false],[rest,true]].forEach(([l,borrowed])=>{const a=l.map(e=>[r(),e]).sort((x,y)=>x[0]-y[0]);a.forEach(([,entry])=>{if(!seen.has(entry.letters)){seen.add(entry.letters);pool.push({entry,borrowed})}})});return buildPuzzle(pool,o.size,o.seed)}
const linkFor=p=>{const q=new URLSearchParams({p:p.seed,s:p.size,f:p.filler?1:0});if(p.topics.length)q.set("t",p.topics.map(short).join(","));return location.pathname+"?"+q.toString().replace(/%2F/g,"/").replace(/%2C/g,",")};
/* a large one takes a phone a moment: it says so first */
function start(o,stay){stopTimer();$("xwPlayV").hidden=true;const v=$("xwSetupV");v.hidden=false;v.innerHTML=`<p class="xwWarn" role="status">Building puzzle #${o.seed}…</p>`;setTimeout(()=>build(o,stay),30)}
function build(o,stay){const old=recent.find(r=>same(r,o)),def={seed:o.seed,topics:o.topics,size:o.size,filler:o.filler,...(o.miss?{miss:o.miss}:{})},pz=make(def),ws=pz.words,s=old&&old.st,fits=s&&s.fill&&s.fill.length===pz.rows&&(s.fill[0]||[]).length===pz.cols;
 P={...def,pz,fill:pz.cells.map(r=>r.map(()=>"")),rev:{},giv:{},wrong:{},help:{},elapsed:0,solved:false,gave:false,...(fits?s:{})};
 if(!fits&&OPT.first)ws.forEach(w=>{P.fill[w.row][w.col]=pz.cells[w.row][w.col];P.giv[w.row+","+w.col]=1});
 cur=fits&&s.cur?s.cur:ws[0]?{r:ws[0].row,c:ws[0].col,dir:ws[0].dir}:{r:0,c:0,dir:"A"};zoom=false;
 if(!P.miss){const l=linkFor(P);if(location.pathname+location.search!==l)history[stay?"replaceState":"pushState"](null,"",l)}else if(!stay)history.pushState(null,"",location.pathname);
 save();showPlay();if(!P.solved){/* a phone starts at the name of the puzzle, so that the grid has the room over the keys */if(OPT.keys)document.querySelector(".xwHead").scrollIntoView({block:"start"});seeCell(true)}}
function save(){if(!P)return;const {pz,seed,topics,size,filler,miss,...st}=P,r={seed,topics,size,filler,...(miss?{miss}:{}),n:[pz.words.filter(wordRight).length,pz.words.length],st:{...st,cur}};recent=[r,...recent.filter(q=>!same(q,r))].slice(0,10);put("xw-recent",recent)}
const cell=(r,c)=>P.pz.cells[r]&&P.pz.cells[r][c]||null,right=(r,c)=>P.fill[r][c]===cell(r,c);
const cellsOf=w=>Array.from({length:w.word.entry.letters.length},(_,i)=>w.dir==="A"?[w.row,w.col+i]:[w.row+i,w.col]),wordRight=w=>cellsOf(w).every(([r,c])=>right(r,c));
const wordsAt=(r,c)=>P.pz.words.filter(w=>cellsOf(w).some(q=>q[0]===r&&q[1]===c)),curWord=()=>{const ws=wordsAt(cur.r,cur.c);return ws.find(w=>w.dir===cur.dir)||ws[0]};
/* in the order of the two lists of clues */
const inOrder=()=>[..."AD"].flatMap(d=>P.pz.words.filter(w=>w.dir===d)),nr=w=>P.pz.words.indexOf(w),clueN=w=>`${w.num} ${w.dir==="A"?"Across":"Down"}`;
const held=k=>P.rev[k]||P.giv[k];
const readOf=decks=>{const seen=new Set(),out=[];decks.forEach(d=>(XW_READ[short(d)]||[]).forEach(l=>{if(!seen.has(l[1])){seen.add(l[1]);out.push(l)}}));return out},readA=l=>`<a href="/${l[1]}/">${esc(l[0])}</a>`;

function showPlay(){const v=$("xwPlayV"),pz=P.pz,K=(ch)=>`<button type="button" data-k="${ch}">${ch}</button>`;$("xwSetupV").hidden=true;$("xwSetupV").innerHTML="";v.hidden=false;$("lsMain").classList.add("xwOn");V.classList.add("xwPlaying");V.classList.toggle("xwEnd",P.solved);
 if(!pz.words.length){v.innerHTML=`<p class="xwWarn">There are no words for a puzzle in these topics.</p><button class="btn" data-act="new">Choose others</button>`;v.onclick=e=>{if(e.target.closest("[data-act]"))showSetup()};return}
 const brk={},nums={};pz.words.forEach(w=>{nums[w.row+","+w.col]=w.num;if(OPT.breaks)breaksOf(w.word.entry.answer).forEach(i=>{const k=cellsOf(w)[i].join();brk[k]=(brk[k]||"")+(w.dir==="A"?" br":" bd")})});
 v.innerHTML=`<div class="xwHead"><h2>Puzzle #${P.seed}</h2><span class="meta">${esc(nameOf(P))} · ${SIZES[P.size].label}${P.filler||P.miss?"":" · not filled up"}</span><span class="xwN" id="xwN"></span><span class="xwTime" id="xwTime"${OPT.timer?"":" hidden"} role="timer">0:00</span></div>
 ${pz.short?`<p class="xwWarn">Only ${pz.words.length} of ${pz.wanted} words fit into one grid.${P.filler?"":" With filling from other topics it gets fuller."}</p>`:""}<div id="xwDone"></div>
 <div class="xwPlay"><div class="xwBar" role="toolbar" aria-label="Puzzle tools"><button class="btn noT" data-act="cw">Check word</button><button class="btn" data-act="cp">Check puzzle</button><button class="btn noT" data-act="rl">Reveal letter</button><button class="btn noT" data-act="rw">Reveal word</button><button class="btn" data-act="all">Show all answers</button>
  <button class="btn onlyT" data-act="zoom">Larger squares</button><button class="btn" data-act="print">Print</button>${P.miss?"":`<button class="btn" data-act="share">Copy link</button>`}<button class="btn blue" data-act="new">Another puzzle</button></div>
  <div class="xwMain"><div class="xwDock" id="xwDock"><div class="xwNow"><button type="button" class="st" data-act="prev" aria-label="Clue before">${LEFT}</button><button type="button" class="q" data-act="turn" aria-live="polite"></button><button type="button" class="st" data-act="next" aria-label="Next clue">${RIGHT}</button></div><div class="xwSay" id="xwSay" role="status"></div>
   <div class="xwKeys" role="group" aria-label="Letter keys"><div>${[..."QWERTYUIOP"].map(K).join("")}</div><div style="padding:0 5%">${[..."ASDFGHJKL"].map(K).join("")}</div><div>${[..."ZXCVBNM"].map(K).join("")}<button type="button" class="del" data-k="del" aria-label="Delete">${`<svg viewBox="0 0 24 18" aria-hidden="true"><path d="M7 1.5h15v15H7L1.500 9zM11 6l6 6M17 6l-6 6"/></svg>`}</button></div>
    <div class="wd"><button type="button" data-act="cw">Check word</button><button type="button" data-act="rl">Reveal letter</button><button type="button" data-act="rw">Reveal word</button><button type="button" class="fold" data-act="fold" aria-label="Put the keys away">${DOWN}</button></div></div></div>
  <div class="xwGridWrap" id="xwWrap"><div class="xwGrid" id="xwGrid" style="--cols:${pz.cols}" tabindex="0" role="grid" aria-label="Crossword grid. Type letters, move with the arrow keys, Tab goes to the next word">${pz.cells.map((row,r)=>row.map((ch,c)=>ch?`<div class="xwC${brk[r+","+c]||""}" data-r="${r}" data-c="${c}" role="gridcell">${nums[r+","+c]?`<i>${nums[r+","+c]}</i>`:""}<span></span></div>`:`<div class="xwC blk"></div>`).join("")).join("")}</div></div></div>
 <div class="xwClues">${[..."AD"].map(d=>`<div><h3>${d==="A"?"Across":"Down"}</h3><ol>${pz.words.filter(w=>w.dir===d).map(w=>`<li class="xwCl${w.word.borrowed?" bor":""}" data-w="${nr(w)}"><button type="button"><b>${w.num}</b>${esc(w.word.entry.clue)} <span class="xwEn">${enumeration(w.word.entry.answer)}</span>${w.word.borrowed?`<span class="tag">${esc(last(w.word.entry.deck))}</span>`:""}<span class="src" hidden></span></button><p hidden></p></li>`).join("")}</ol></div>`).join("")}
  ${pz.words.some(w=>w.word.borrowed)?`<p class="xwFoot">Clues with an orange edge come from other topics. They fill up the grid.</p>`:""}</div></div>`;
 v.onclick=e=>{const b=e.target.closest("[data-act]");if(b)return act(b.dataset.act,b);const li=e.target.closest(".xwCl>button");if(li)toWord(pz.words[+li.parentNode.dataset.w])};
 /* the letter keys answer when they are touched, not when they are let go: two thumbs are faster than that */
 v.onpointerdown=e=>{const b=e.target.closest("[data-k]");if(!b)return;e.preventDefault();press(b.dataset.k)};
 $("xwDock").addEventListener("click",e=>{const b=e.target.closest("[data-k]");if(b&&e.detail===0)press(b.dataset.k)});
 $("xwWrap").addEventListener("click",e=>{const g=$("xwGrid").getBoundingClientRect(),cs=g.width/pz.cols,x=(e.clientX-g.left)/cs,y=(e.clientY-g.top)/cs;let q=null,d0=.95;
  /* a finger beside a square means the nearest one */
  pz.cells.forEach((row,r)=>row.forEach((ch,c)=>{if(!ch)return;const d=Math.max(Math.abs(x-c-.5),Math.abs(y-r-.5));if(d<d0){d0=d;q=[r,c]}}));if(!q)return;hush();if(q[0]===cur.r&&q[1]===cur.c)turn();else{go(...q);if(!wordsAt(...q).some(w=>w.dir===cur.dir))turn(true)}$("xwGrid").focus({preventScroll:true});paint();seeCell()});
 if(window.ResizeObserver)new ResizeObserver(()=>{const d=$("xwDock");if(d)V.style.setProperty("--dock",d.offsetHeight+10+"px")}).observe($("xwDock"));
 sizeGrid();paint();startTimer();if(P.solved)showDone()}
/* squares as large as the place allows. On a phone the whole grid is in sight as long as the squares can be read, larger ones scroll sideways */
function sizeGrid(){const w=$("xwWrap");if(!w||!P)return;const fit=Math.floor((w.clientWidth-6)/P.pz.cols),b=document.querySelector('[data-act="zoom"]');let cs;
 if(innerWidth>900)cs=Math.max(26,Math.min(40,fit,OPT.keys?40:Math.floor((innerHeight-150)/P.pz.rows)));else{const small=fit>=21?Math.min(40,fit):27;cs=zoom?Math.max(36,small):small;if(b){b.hidden=small>=36;b.textContent=zoom?"Smaller squares":"Larger squares"}}
 $("xwRoot").style.setProperty("--cs",cs+"px")}
/* the square one is at stays in sight, over the keys and in a grid that scrolls sideways */
function seeCell(first){const w=curWord(),g=$("xwGrid"),wr=$("xwWrap");if(!w||!g)return;const at=([r,c])=>g.querySelector(`[data-r="${r}"][data-c="${c}"]`),l=cellsOf(w),x=at([cur.r,cur.c]),cs=x.offsetWidth;
 const L=x.offsetLeft,W=wr.clientWidth,x0=at(l[0]).offsetLeft,x1=at(l[l.length-1]).offsetLeft+cs;let sl=wr.scrollLeft;if(x1-x0<=W-cs){if(x0<sl+4)sl=x0-cs/2;else if(x1>sl+W-4)sl=x1-W+cs/2}else if(L<sl+cs)sl=L-cs*2;else if(L+cs*2>sl+W)sl=L+cs*3-W;if(Math.abs(sl-wr.scrollLeft)>1)wr.scrollLeft=sl;
 const over=OPT.keys&&!P.solved,d=$("xwDock").getBoundingClientRect(),lo=over||P.solved?8:d.height+10,hi=over&&d.left<=wr.getBoundingClientRect().left?d.top-44:innerHeight-12,a=at(l[0]).getBoundingClientRect().top,z=at(l[l.length-1]).getBoundingClientRect().bottom,t=x.getBoundingClientRect();
 let dy=0;if(first?t.top>=lo&&t.bottom<=hi:0);else if(z-a<=hi-lo){if(a<lo)dy=a-lo;else if(z>hi)dy=z-hi}else if(t.top<lo)dy=t.top-lo;else if(t.bottom>hi)dy=t.bottom-hi;if(Math.abs(dy)>1)scrollBy({top:dy,behavior:first||Math.abs(dy)<80?"auto":"smooth"})}
/* a square is open when it is empty or marked wrong. run: the squares typed in one go, which Delete takes back one by one. skip: letters that stood between the last one and this one. Whoever types the whole word may type them once more, whoever types only what is missing needn't */
let run=[],skip=[];const open=([r,c])=>!P.fill[r][c]||!!P.wrong[r+","+c],go=(r,c,sk)=>{cur.r=r;cur.c=c;run=[];skip=sk||[]};
function turn(force){const ws=wordsAt(cur.r,cur.c),o=cur.dir==="A"?"D":"A";if(ws.some(w=>w.dir===o))cur.dir=o;else if(force&&ws[0])cur.dir=ws[0].dir}
function paint(){if(!P)return;const w=curWord(),inW=new Set(w?cellsOf(w).map(q=>q.join()):[]);
 document.querySelectorAll(".xwC[data-r]").forEach(x=>{const r=+x.dataset.r,c=+x.dataset.c,k=r+","+c,f=P.fill[r][c],s=x.lastElementChild,cl=x.classList;if(s.textContent!==f)s.textContent=f;cl.toggle("act",inW.has(k));cl.toggle("cur",r===cur.r&&c===cur.c&&!P.solved);cl.toggle("bad",!!P.wrong[k]);cl.toggle("rev",!!P.rev[k]);cl.toggle("giv",!!P.giv[k]);x.setAttribute("aria-label",`Row ${r+1}, column ${c+1}, ${f||"empty"}`)});
 let done=0;document.querySelectorAll(".xwCl").forEach(li=>{const q=P.pz.words[+li.dataset.w],e=q.word.entry,ok=wordRight(q),on=q===w,s=li.querySelector(".src"),p=li.querySelector("p"),rd=on&&!ok&&!P.solved?(XW_READ[short(e.deck)]||[]):[];if(ok)done++;li.classList.toggle("on",on);li.classList.toggle("done",ok);
  s.hidden=!(ok||P.solved)||!e.source;s.textContent=e.source;const h=rd.length?"Stuck? Read: "+rd.map(readA).join(", "):"";if(p._h!==h){p._h=h;p.innerHTML=h;p.hidden=!h}});
 $("xwN").textContent=P.solved?"":`${done} of ${pl(P.pz.words.length,"word")}`;
 const q=document.querySelector(".xwNow .q");if(w&&q)q.innerHTML=`<b>${clueN(w)}</b>${esc(w.word.entry.clue)} <span class="xwEn">${enumeration(w.word.entry.answer)}</span>`;
 /* the list of clues scrolls by itself, the page stays where it is */
 const on=document.querySelector(".xwCl.on"),box=document.querySelector(".xwClues");if(on&&box.scrollHeight>box.clientHeight+4){const a=on.getBoundingClientRect(),b=box.getBoundingClientRect();if(a.top<b.top)box.scrollTop-=b.top-a.top+6;else if(a.bottom>b.bottom)box.scrollTop+=a.bottom-b.bottom+6}}
/* ---------- what one finds out ---------- */
let sayT=0;function say(t,k,more){const e=$("xwSay");if(!e)return;e.innerHTML=esc(t)+(more?" "+more:"");e.className="xwSay"+(k?" "+k:"");clearTimeout(sayT);if(OPT.keys&&!more)sayT=setTimeout(hush,4500)}
const hush=()=>{const e=$("xwSay");if(e&&e.textContent){e.textContent="";e.className="xwSay"}};
function toWord(w){toOpen(w);hush();$("xwGrid").focus({preventScroll:true});paint();seeCell();save()}
const toOpen=w=>{const cs=cellsOf(w),i=cs.findIndex(open);cur.dir=w.dir;go(...cs[i<0?0:i],i>0?cs.slice(0,i):[])};
/* the next clue whose word isn't done. When all are full, simply the next one */
function nextWord(d){const l=inOrder(),i=l.indexOf(curWord()),at=k=>l[((i+d*k)%l.length+l.length)%l.length];for(let k=1;k<=l.length;k++)if(cellsOf(at(k)).some(open))return toWord(at(k));toWord(at(1))}
const place=()=>{const cs=cellsOf(curWord());return [cs,cs.findIndex(([r,c])=>r===cur.r&&c===cur.c)]},step=d=>{const [cs,i]=place();if(cs[i+d])[cur.r,cur.c]=cs[i+d]};
/* on to the next open square of the word, or to the next one if none is open */
function onward(pre=[]){const [cs,i]=place(),rest=cs.slice(i+1),j=rest.findIndex(open);skip=[...pre,...(j>0?rest.slice(0,j):[])];if(rest.length)[cur.r,cur.c]=rest[Math.max(0,j)];return j>=0}
function press(ch){if(P.solved)return;hush();const k=()=>cur.r+","+cur.c,wipe=()=>{if(held(k())||!P.fill[cur.r][cur.c])return false;P.fill[cur.r][cur.c]="";delete P.wrong[k()];return true};
 if(ch==="del"){skip=[];if(run.length){[cur.r,cur.c]=run.pop();wipe()}else if(!wipe()){step(-1);wipe()}}
 else if(skip.length&&P.fill[skip[0][0]][skip[0][1]]===ch){const [r,c]=skip.shift(),x=document.querySelector(`.xwC[data-r="${r}"][data-c="${c}"]`);x.classList.remove("hit");void x.offsetWidth;x.classList.add("hit");return}
 else{skip=[];if(held(k())&&P.fill[cur.r][cur.c]!==ch&&!onward())return;if(!held(k())){P.fill[cur.r][cur.c]=ch;delete P.wrong[k()];const l=run[run.length-1];if(!l||l.join()!==k())run.push([cur.r,cur.c])}onward()}
 after()}
function move(dr,dc){let r=cur.r+dr,c=cur.c+dc;while(r>=0&&c>=0&&r<P.pz.rows&&c<P.pz.cols){if(cell(r,c)){go(r,c);const want=dr?"D":"A";if(wordsAt(r,c).some(w=>w.dir===want))cur.dir=want;else turn(true);break}r+=dr;c+=dc}hush();paint();seeCell()}
/* a keyboard works wherever one is on the page, except in a field or on a button that wants the key for itself */
function onKey(e){if(!P||$("xwPlayV").hidden||!P.pz.words.length||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;const t=e.target,free=t===document.body||t.id==="xwGrid";if(t.matches("input,textarea,select")||t.closest(".modal"))return;const K=e.key,go=()=>e.preventDefault();
 const m={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[K];if(P.solved)return;
 if(/^[a-z]$/i.test(K)){go();press(K.toUpperCase())}else if(K==="Backspace"){go();press("del")}else if(m){if(free||t.closest(".xwPlay,.xwBar")){go();move(...m)}}
 else if(K==="Delete"){go();const k=cur.r+","+cur.c;if(!held(k)){P.fill[cur.r][cur.c]="";delete P.wrong[k];after()}}else if(free&&(K==="Tab"||K==="Enter")){go();nextWord(e.shiftKey?-1:1)}else if(free&&K===" "){go();turn();paint()}}
function after(){save();paint();seeCell();if(P.pz.words.every(wordRight))finish(false);else if(P.fill.every((row,r)=>row.every((f,c)=>f||!cell(r,c))))say("All squares are full, but not all are right.","no",`<button type="button" class="btn" data-act="cp">Check puzzle</button>`)}
function check(all){const w=curWord();let bad=0,ok=0,typed=0;const seen=new Set();(all?P.pz.words:[w]).forEach(q=>{let b=0,e=0;cellsOf(q).forEach(([r,c])=>{const k=r+","+c;if(!P.fill[r][c])return e++;if(!held(k))typed++;if(!right(r,c)){b++;P.wrong[k]=1;if(!seen.has(k)){seen.add(k);bad++}}});if(b&&(!e||!all))P.help[nr(q)]=1;if(!b&&!e)ok++});if(cellsOf(w).some(([r,c])=>P.wrong[r+","+c]))toOpen(w);save();paint();
 if(!typed)return say("Type some letters first.");const n=P.pz.words.length,red=`${bad===1?"One letter is":bad+" letters are"} wrong, marked in red.`;
 if(all)say(`${ok} of ${n} words are right. ${bad?red:"No wrong letter so far."}`,bad?"no":"good");else if(bad)say(red,"no");else say(ok?"Right.":"Right so far.","good")}
function reveal(whole){const w=curWord();if(P.solved||!w)return;const sk=skip;run=[];skip=[];let n=0;(whole?cellsOf(w):[[cur.r,cur.c]]).forEach(([r,c])=>{const k=r+","+c;if(right(r,c))return;P.fill[r][c]=cell(r,c);P.rev[k]=1;delete P.wrong[k];n++});if(!n)return say(whole?"This word is right already.":"This letter is right already.");P.help[nr(w)]=1;hush();if(!whole)onward([...sk,[cur.r,cur.c]]);after()}
/* the end: solved, or all answers shown. Words that needed help go onto the list, the others leave it */
function finish(gave){const ws=P.pz.words;ws.forEach((w,i)=>{if(gave&&!wordRight(w))P.help[i]=1;const k=keyOf(w.word.entry);if(P.help[i])missed.add(k);else missed.delete(k)});P.n=ws.filter((w,i)=>!P.help[i]).length;
 if(gave)P.pz.cells.forEach((row,r)=>row.forEach((ch,c)=>{if(ch&&!right(r,c)){P.fill[r][c]=ch;P.rev[r+","+c]=1}}));P.solved=true;P.gave=gave;P.wrong={};stopTimer();put("xw-missed",[...missed]);save();V.classList.add("xwEnd");sizeGrid();paint();showDone();$("xwDone").scrollIntoView({block:"center",behavior:"smooth"})}
function showDone(){const ws=P.pz.words,n=ws.length,need=ws.filter((w,i)=>P.help[i]),k=P.n==null?n-need.length:P.n,rd=readOf([...new Set((need.length?need:ws.filter(w=>!w.word.borrowed)).map(w=>w.word.entry.deck))]).slice(0,6);document.querySelectorAll('[data-act="cw"],[data-act="cp"],[data-act="rl"],[data-act="rw"],[data-act="all"]').forEach(b=>{b.hidden=true});
 $("xwDone").innerHTML=`<div class="xwDone"><h3>${P.gave?"Here are the answers":`Solved in ${fmt(P.elapsed)}`}</h3><p>${k===n?`All ${n} words without help.`:`${k} of ${n} words without help.`}</p>
 ${need.length?`<h4>Go over these again</h4><ul class="xwMiss">${need.map(w=>missLi(w.word.entry)).join("")}</ul><p>${need.length===1?"It waits for you under Another puzzle, until you get it by yourself.":"They wait for you under Another puzzle, until you get them by yourself."}</p>`:""}
 ${rd.length?`<h4>Read up on it</h4><ul class="xwRead">${rd.map(l=>`<li>${readA(l)}</li>`).join("")}</ul>`:""}
 <div class="xwRow">${P.miss?"":`<button class="btn blue" data-act="more">${P.topics.length?"New puzzle, same topics":"New puzzle"}</button>`}</div></div>`}
function act(a,b){if(a==="prev"||a==="next")nextWord(a==="next"?1:-1);if(a==="turn"){turn();$("xwGrid").focus({preventScroll:true});paint();seeCell()}if(a==="cw"||a==="cp")check(a==="cp");if(a==="rl"||a==="rw")reveal(a==="rw");
 if(a==="fold"){const s=V.classList.toggle("xwShut");if(!s)seeCell()}if(a==="zoom"){zoom=!zoom;sizeGrid();seeCell()}if(a==="print"){renderPrint();window.print()}
 const was=P;if(a==="all")BK.ask({t:"Show all answers?",p:"Then this puzzle is over. The words you haven't got yet go onto your list, so that you can go over them again.",yes:"Show them",no:"Go on"}).then(y=>{if(y&&P===was)finish(true)});
 if(a==="more")start({seed:newSeed(),topics:P.topics,size:P.size,filler:P.filler});if(a==="new"){showSetup();scrollTo({top:0})}
 if(a==="share"){const u=location.origin+linkFor(P),no=()=>BK.ask({t:"Link to this puzzle",text:u,yes:"Done",no:"Close"});if(navigator.clipboard)navigator.clipboard.writeText(u).then(()=>{b.textContent="Link copied";setTimeout(()=>{b.textContent="Copy link"},1600)},no);else no()}}
/* ---------- timer ---------- */
const fmt=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`;
function startTimer(){stopTimer();const show=()=>{const t=$("xwTime");if(t)t.textContent=fmt(P.elapsed)};show();if(P.solved)return;t0=Date.now()-P.elapsed*1000;let n=0;
 tick=setInterval(()=>{if(document.hidden){t0=Date.now()-P.elapsed*1000;return}P.elapsed=(Date.now()-t0)/1000;show();if(++n%10===0)save()},500)}
function stopTimer(){if(tick)clearInterval(tick);tick=null}
/* ---------- on paper ---------- */
function gridSvg(S,key){const pz=P.pz,W=pz.cols*S,H=pz.rows*S,nums={},F='font-family="Helvetica,Arial,sans-serif"';pz.words.forEach(w=>{nums[w.row+","+w.col]=w.num});let o="";
 pz.cells.forEach((row,r)=>row.forEach((ch,c)=>{if(!ch)return;const k=r+","+c;o+=`<rect x="${c*S}" y="${r*S}" width="${S}" height="${S}" fill="#fff" stroke="#000" stroke-width="1"/>`;if(nums[k])o+=`<text x="${c*S+1.5}" y="${r*S+S*.32}" font-size="${S*.3}" ${F}>${nums[k]}</text>`;
  if(key||P.giv[k])o+=`<text x="${c*S+S/2}" y="${r*S+S*.78}" font-size="${S*.6}" text-anchor="middle" ${F}>${ch}</text>`}));
 if(OPT.breaks)pz.words.forEach(w=>breaksOf(w.word.entry.answer).forEach(i=>{const [r,c]=cellsOf(w)[i];o+=w.dir==="A"?`<path d="M${(c+1)*S} ${r*S}V${(r+1)*S}" stroke="#000" stroke-width="3"/>`:`<path d="M${c*S} ${(r+1)*S}H${(c+1)*S}" stroke="#000" stroke-width="3"/>`}));
 return `<svg width="${W+2}" height="${H+2}" viewBox="-1 -1 ${W+2} ${H+2}" xmlns="http://www.w3.org/2000/svg">${o}</svg>`}
/* the grid as large as one page with all its clues allows. The squares are 1/4 to 5/16 in., so that one can write in them */
function renderPrint(){const pz=P.pz,box=$("xwPrint"),meta=`${esc(nameOf(P))} · ${SIZES[P.size].label} · training.colvinj.com/crosswords`,list=f=>[..."AD"].map(d=>`<h3>${d==="A"?"Across":"Down"}</h3>`+pz.words.filter(w=>w.dir===d).map(w=>`<p><b>${w.num}</b> ${f(w)}</p>`).join("")).join("");
 const page=S=>`<h1>Crossword #${P.seed}</h1><p class="pm">${meta}</p><p class="nm">Name: ______________________________</p>${gridSvg(S)}<div class="cols">${list(w=>`${w.word.borrowed?"* ":""}${esc(w.word.entry.clue)} <span>${enumeration(w.word.entry.answer)}</span>`)}</div>${pz.words.some(w=>w.word.borrowed)?`<p class="fn">* From another topic, to fill up the grid.</p>`:""}`;
 const most=Math.max(24,Math.min(30,Math.floor(700/pz.cols)));let S=most;box.classList.add("fit");for(;S>=24;S--){box.innerHTML=page(S);if(box.offsetHeight<=948)break}if(S<24)S=most;box.classList.remove("fit");
 box.innerHTML=page(S)+`<div class="key"><h1>Answer key: Crossword #${P.seed}</h1><p class="pm">${meta}</p>${gridSvg(Math.max(15,Math.min(24,Math.floor(560/pz.cols),Math.floor(400/pz.rows))),true)}<div class="cols c3">${list(w=>`${esc(w.word.entry.answer)}${w.word.entry.source?` <i>(${esc(w.word.entry.source)})</i>`:""}`)}</div></div>`}
window.addEventListener("beforeprint",()=>{if(P&&P.pz.words.length)renderPrint()});
window.__xw={get P(){return P},get cur(){return cur},get missed(){return missed},get recent(){return recent},ENTRIES,READ:XW_READ,keyOf,make:(seed,topics,size,filler,miss)=>make({seed,topics,size,filler,miss})};

window.LESSON={id:"xw-tool",sec:"Study",secHref:"/#study",title:"Crosswords",lead:"Study crosswords built from the class word lists. Pick topics and a size, and every puzzle is new. Words that needed help come back later, and a puzzle can be shared by its link or printed with an answer key.",
 about:{t:"About these crosswords",html:"<p>The words and clues come from the class study notes and were checked against reference sources. A word can have more than one right meaning: the clue tells the one that is used in class.</p><p>Every puzzle has a number. With the same topics, size and filling it gives everybody the same grid. The link of a puzzle has all of that in it.</p><p>Your letters and your list of words stay in this browser. Nothing is sent anywhere.</p>"},
 /* what goes along with feedback, so that a wrong clue can be found */
 where:()=>{const w=P&&P.pz.words.length&&curWord();return P?`puzzle #${P.seed} ${P.size} ${P.miss?"words again":P.topics.map(short).join("+")||"everything"}${w?`, ${clueN(w)}: ${w.word.entry.answer} (${short(w.word.entry.deck)}): ${w.word.entry.clue}`:""}`:"choosing a puzzle"},
 tabs:[{id:"xw",label:"Crossword",mount:mountMain}]};
})();
