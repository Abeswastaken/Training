// ts-sha256:679294ead1fa9d26 (generated from crossword.ts by build_xw.py; do not edit)
// Crossword word files and puzzle builder. Plain code: no AI, no network, no dependencies.
// Shared by the Obsidian plugin and the website: keep both copies identical so puzzle numbers match.
//
//   #crossword/HVAC/Pneumatics
//   Branch Line :: Air tube carrying the controller's output pressure to the actuator
//   > [[Branch Line]] · [[Book.pdf#page=5|Book, Ch 1, p. 5]]
//
// A tag line sets the deck for every entry below it until the next tag line (or heading).
export function hashString(s) {
    // FNV-1a 32-bit, twice with different seeds -> 16 hex chars (same as the Obsidian plugin)
    let h1 = 0x811c9dc5, h2 = 0x01000193 ^ 0x5bd1e995;
    for (let i = 0; i < s.length; i++) {
        const c = s.charCodeAt(i);
        h1 = Math.imul(h1 ^ c, 0x01000193);
        h2 = Math.imul(h2 ^ c, 0x5bd1e995);
    }
    return (h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0");
}
function escapeRe(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
export function letterize(answer) {
    return answer.normalize("NFD").replace(/[^A-Za-z]/g, "").toUpperCase();
}
/** Word lengths for the clue: "Branch Line" -> (6,4), "Walk-in" -> (4-2), "TXV" -> (3). */
export function enumeration(answer) {
    const parts = [];
    let cur = 0;
    for (const ch of answer.trim()) {
        if (/[A-Za-z]/.test(ch))
            cur++;
        else if (ch === " " || ch === "-") {
            if (cur)
                parts.push(String(cur));
            if (parts.length)
                parts.push(ch === " " ? "," : "-");
            cur = 0;
        }
    }
    if (cur)
        parts.push(String(cur));
    return "(" + parts.join("").replace(/[,-]$/, "") + ")";
}
/** Letter indexes (0-based) after which a word break falls. */
export function breaksOf(answer) {
    const out = [];
    let n = 0;
    for (const ch of answer.trim()) {
        if (/[A-Za-z]/.test(ch))
            n++;
        else if ((ch === " " || ch === "-") && n > 0)
            out.push(n - 1);
    }
    return [...new Set(out)];
}
export function parseEntries(text, path, rootTag = "crossword") {
    const lines = text.split(/\r?\n/);
    const out = [];
    const tagRe = new RegExp(`^#(${escapeRe(rootTag)}(?:/[^\\s#]+)*)\\s*$`);
    let start = 0;
    if (lines[0]?.trim() === "---") {
        for (let i = 1; i < lines.length; i++)
            if (lines[i].trim() === "---") {
                start = i + 1;
                break;
            }
    }
    const headings = [];
    let deck = null;
    let inFence = false;
    let last = null;
    for (let i = start; i < lines.length; i++) {
        const t = lines[i].trim();
        if (/^(```|~~~)/.test(t)) {
            inFence = !inFence;
            last = null;
            continue;
        }
        if (inFence)
            continue;
        const tm = tagRe.exec(t);
        if (tm) {
            deck = tm[1];
            last = null;
            continue;
        }
        const hm = /^(#{1,6})\s+(.*)$/.exec(t);
        if (hm) {
            const level = hm[1].length;
            while (headings.length && headings[headings.length - 1].level >= level)
                headings.pop();
            headings.push({ level, text: hm[2].trim() });
            deck = null; // a new heading needs its own tag line
            last = null;
            continue;
        }
        if (!t) {
            last = null;
            continue;
        }
        const sm = /^>\s?(.*)$/.exec(t);
        if (sm) {
            if (last)
                last.source = (last.source ? last.source + "\n" : "") + sm[1];
            continue;
        }
        const em = /^(.+?)\s*::\s*(.+)$/.exec(t);
        if (em && deck) {
            const answer = em[1].trim().replace(/^[-*]\s+/, "");
            const letters = letterize(answer);
            if (letters.length < 3) {
                last = null;
                continue;
            }
            last = {
                id: hashString(deck + "\u0000" + letters),
                deck, answer, letters, clue: em[2].trim(), source: "", path, line: i,
                context: headings.map((h) => h.text),
            };
            out.push(last);
        }
        else
            last = null;
    }
    return out;
}
// ---------- seeded random ----------
export function rng(seed) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
function shuffled(arr, r) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}
function inDeck(deck, d) {
    return d === deck || d.startsWith(deck + "/");
}
/** Chosen topics first, then sibling topics (same parent), then everything else. Each tier shuffled. */
export function buildPool(all, opts, r) {
    const sorted = all.slice().sort((a, b) => (a.deck + a.letters).localeCompare(b.deck + b.letters));
    const chosen = opts.topics.length ? opts.topics : [];
    const t1 = [], t2 = [], t3 = [];
    const parents = chosen.map((d) => d.split("/").slice(0, -1).join("/")).filter((p) => p.includes("/"));
    for (const e of sorted) {
        if (!chosen.length || chosen.some((d) => inDeck(d, e.deck)))
            t1.push(e);
        else if (parents.some((p) => inDeck(p, e.deck)))
            t2.push(e);
        else
            t3.push(e);
    }
    const seen = new Set();
    const out = [];
    const add = (list, borrowed) => {
        for (const e of shuffled(list, r)) {
            if (seen.has(e.letters))
                continue; // never the same answer twice in one grid
            seen.add(e.letters);
            out.push({ entry: e, borrowed });
        }
    };
    add(t1, false);
    if (opts.filler) {
        add(t2, true);
        add(t3, true);
    }
    return out;
}
export const SIZES = {
    S: { words: 8, max: 13, label: "Small" },
    M: { words: 15, max: 17, label: "Medium" },
    L: { words: 25, max: 21, label: "Large" },
    X: { words: 40, max: 25, label: "Max" },
};
const K = (r, c) => r + "," + c;
function bounds(g) {
    let r0 = Infinity, r1 = -Infinity, c0 = Infinity, c1 = -Infinity;
    for (const k of g.cells.keys()) {
        const [r, c] = k.split(",").map(Number);
        r0 = Math.min(r0, r);
        r1 = Math.max(r1, r);
        c0 = Math.min(c0, c);
        c1 = Math.max(c1, c);
    }
    return { r0, r1, c0, c1 };
}
/** Crossings if the word fits at (r,c,d) without touching other words side by side, else -1. */
function fits(g, word, r, c, d, maxDim, b) {
    const dr = d === "D" ? 1 : 0, dc = d === "A" ? 1 : 0;
    const n = word.length;
    const er = r + dr * (n - 1), ec = c + dc * (n - 1);
    if (Math.max(b.r1, er) - Math.min(b.r0, r) + 1 > maxDim)
        return -1;
    if (Math.max(b.c1, ec) - Math.min(b.c0, c) + 1 > maxDim)
        return -1;
    if (g.cells.has(K(r - dr, c - dc)) || g.cells.has(K(er + dr, ec + dc)))
        return -1;
    let cross = 0;
    for (let i = 0; i < n; i++) {
        const rr = r + dr * i, cc = c + dc * i;
        const have = g.cells.get(K(rr, cc));
        if (have) {
            if (have !== word[i])
                return -1;
            cross++;
        }
        else {
            // no neighbours beside a new letter (keeps words from running together)
            if (g.cells.has(K(rr + dc, cc + dr)) || g.cells.has(K(rr - dc, cc - dr)))
                return -1;
        }
    }
    return cross === n ? -1 : cross;
}
function put(g, w, r, c, d) {
    const word = w.entry.letters;
    for (let i = 0; i < word.length; i++)
        g.cells.set(K(r + (d === "D" ? i : 0), c + (d === "A" ? i : 0)), word[i]);
    g.placed.push({ w, r, c, d });
}
function attempt(pool, wanted, maxDim, r) {
    const g = { cells: new Map(), placed: [] };
    const fitting = pool.filter((p) => p.entry.letters.length <= maxDim);
    if (!fitting.length)
        return g;
    // start with a long word from the front of the pool (keeps chosen topics in the grid)
    const head = fitting.slice(0, Math.max(4, Math.min(fitting.length, wanted)));
    const first = head.reduce((a, b) => (b.entry.letters.length > a.entry.letters.length && r() < 0.7 ? b : a), head[0]);
    put(g, first, 0, 0, r() < 0.5 ? "A" : "D");
    const rest = fitting.filter((p) => p !== first);
    let skipped = [];
    for (let pass = 0; pass < 2 && g.placed.length < wanted; pass++) {
        const list = pass === 0 ? rest : skipped;
        skipped = [];
        for (const w of list) {
            if (g.placed.length >= wanted)
                break;
            const word = w.entry.letters;
            const b = bounds(g);
            let best = null;
            for (const [k, ch] of g.cells) {
                const [pr, pc] = k.split(",").map(Number);
                for (let i = 0; i < word.length; i++) {
                    if (word[i] !== ch)
                        continue;
                    for (const d of ["A", "D"]) {
                        const sr = d === "D" ? pr - i : pr, sc = d === "A" ? pc - i : pc;
                        const x = fits(g, word, sr, sc, d, maxDim, b);
                        if (x < 1)
                            continue;
                        const er = sr + (d === "D" ? word.length - 1 : 0), ec = sc + (d === "A" ? word.length - 1 : 0);
                        const area = (Math.max(b.r1, er) - Math.min(b.r0, sr) + 1) * (Math.max(b.c1, ec) - Math.min(b.c0, sc) + 1);
                        const h = Math.max(b.r1, er) - Math.min(b.r0, sr) + 1, wd = Math.max(b.c1, ec) - Math.min(b.c0, sc) + 1;
                        const s = x * 40 - area * 0.15 - Math.abs(h - wd) * 2 + r() * 6;
                        if (!best || s > best.s)
                            best = { s, r: sr, c: sc, d };
                    }
                }
            }
            if (best)
                put(g, w, best.r, best.c, best.d);
            else if (pass === 0)
                skipped.push(w);
        }
    }
    return g;
}
export function buildPuzzle(pool, size, seed, tries = 40) {
    const spec = SIZES[size] ?? SIZES.M;
    let best = null;
    for (let t = 0; t < tries; t++) {
        const r = rng(seed * 7919 + t);
        // keep tier order but let each try look a little further down the pool
        const window = pool.slice(0, Math.min(pool.length, spec.words * 3 + t * 2));
        const g = attempt(shuffledHead(window, spec.words, r), spec.words, spec.max, r);
        if (!g.placed.length)
            continue;
        const b = bounds(g);
        const area = (b.r1 - b.r0 + 1) * (b.c1 - b.c0 + 1);
        const own = g.placed.filter((p) => !p.w.borrowed).length;
        const score = g.placed.length * 1000 + own * 50 - area;
        if (!best || score > best.score)
            best = { g, score };
        if (best.g.placed.length >= spec.words && t >= 12)
            break;
    }
    const g = best?.g ?? { cells: new Map(), placed: [] };
    return finish(g, spec.words);
}
/** Shuffle lightly within the unborrowed words so tries differ, but keep borrowed words after them. */
function shuffledHead(pool, wanted, r) {
    const own = pool.filter((p) => !p.borrowed), other = pool.filter((p) => p.borrowed);
    return [...shuffled(own, r), ...other.slice(0, Math.max(0, wanted * 2))];
}
function finish(g, wanted) {
    if (!g.placed.length)
        return { rows: 0, cols: 0, cells: [], words: [], wanted, short: true };
    const b = bounds(g);
    const rows = b.r1 - b.r0 + 1, cols = b.c1 - b.c0 + 1;
    const cells = Array.from({ length: rows }, () => Array(cols).fill(null));
    for (const [k, ch] of g.cells) {
        const [r, c] = k.split(",").map(Number);
        cells[r - b.r0][c - b.c0] = ch;
    }
    const words = g.placed.map((p) => ({ word: p.w, row: p.r - b.r0, col: p.c - b.c0, dir: p.d, num: 0 }));
    // number in reading order; across and down starting on one cell share a number
    const starts = [...new Set(words.map((w) => w.row * 1000 + w.col))].sort((a, b) => a - b);
    for (const w of words)
        w.num = starts.indexOf(w.row * 1000 + w.col) + 1;
    words.sort((a, b) => a.num - b.num || (a.dir < b.dir ? -1 : 1));
    return { rows, cols, cells, words, wanted, short: words.length < wanted };
}
/** Short puzzle number from a random draw, 1000-99999. */
export function newSeed() {
    return 1000 + Math.floor(Math.random() * 99000);
}
