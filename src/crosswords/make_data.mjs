// Reads crossword word files (exported study notes) and prints the stripped word list as JSON.
// Usage: node make_data.mjs <compiled crossword.js> <file.md> ...  (files in the order given)
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const [mod, ...files] = process.argv.slice(2);
const X = await import(pathToFileURL(mod).href);
const label = (src, answer) => {
  // "[[Note]] · [[Book.pdf#page=6|Book, Ch 7, p. 88]]" -> "Book, Ch 7, p. 88"; note names equal to the answer are dropped
  const parts = [];
  for (const m of src.matchAll(/\[\[([^\]|]*)(?:\|([^\]]*))?\]\]/g)) {
    const t = (m[2] ?? m[1].replace(/#.*$/, "").replace(/\.(pdf|md)$/i, "")).trim();
    if (t && X.letterize(t) !== X.letterize(answer) && !parts.includes(t)) parts.push(t);
  }
  return parts.join(" · ");
};
const decks = [], out = [];
for (const f of files) {
  for (const e of X.parseEntries(readFileSync(f, "utf8"), f)) {
    let d = decks.indexOf(e.deck);
    if (d < 0) { d = decks.length; decks.push(e.deck); }
    out.push([d, e.answer, e.clue, label(e.source, e.answer)]);
  }
}
process.stdout.write(JSON.stringify({ decks, e: out }));
