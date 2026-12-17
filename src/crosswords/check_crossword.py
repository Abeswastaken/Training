#!/usr/bin/env python3
"""Check a crossword word file (Duet return or vault file) against the clue rules.

Usage: python3 check_crossword.py [--alt] FILE [EXISTING_VAULT_FILE ...]
Prints accepted count, and every rejected entry with the reason.
Existing files are used for the duplicate check. The same answer may appear more
than once in a topic (alternate clues: the plugin picks one at random per puzzle),
but each clue must be clearly different from the answer's other clues.
--alt: every entry must be an alternate for an answer already in the existing files.
"""
import re
import sys

BANNED = re.compile(r"\b(book|figure|fig\.?|table|page|p\.\s*\d|in class|instructor|study guide|worksheet|according to)\b", re.I)
TAG = re.compile(r"^#crossword/(\S+)\s*$")
ENTRY = re.compile(r"^(.+?)\s*::\s*(.+)$")
STOP = {"the", "a", "an", "of", "on", "in", "to", "and", "or", "for", "at", "by"}


def letters(a):
    return re.sub(r"[^A-Za-z]", "", a)


def stem(w):
    w = w.lower()
    for suf in ("ing", "ers", "er", "ed", "es", "s", "ion", "or", "al"):
        if len(w) > len(suf) + 3 and w.endswith(suf):
            return w[: -len(suf)]
    return w


def parse(path):
    tag = None
    out = []
    in_skip = False
    for n, raw in enumerate(open(path, encoding="utf-8"), 1):
        line = raw.rstrip("\n").strip()
        if line.upper() == "SKIPPED":
            in_skip = True
            continue
        m = TAG.match(line)
        if m:
            tag, in_skip = m.group(1), False
            continue
        if in_skip or not line or line.startswith((">", "#", "---")):
            continue
        m = ENTRY.match(line)
        if m:
            out.append((n, tag, m.group(1).strip(), m.group(2).strip()))
    return out


def words(clue):
    return {stem(w) for w in re.findall(r"[A-Za-z]+", clue.lower()) if w not in STOP and len(w) > 2}


def too_close(a, b):
    wa, wb = words(a), words(b)
    if not wa or not wb:
        return a.strip().lower() == b.strip().lower()
    return len(wa & wb) / min(len(wa), len(wb)) >= 0.6


def check(entries, existing, alt=False):
    clues = {}
    for _, t, a, c in existing:
        clues.setdefault((t, letters(a).upper()), []).append(c)
    had = set(clues)
    ok, bad = [], []
    for n, tag, ans, clue in entries:
        why = []
        L = letters(ans)
        if tag is None:
            why.append("no #crossword tag above it")
        if re.search(r"\d", ans):
            why.append("digit in answer")
        if not 3 <= len(L) <= 21:
            why.append(f"answer is {len(L)} letters (3-21)")
        if re.search(r"[^A-Za-z \-']", ans):
            why.append("odd character in answer")
        cw = {stem(w) for w in re.findall(r"[A-Za-z]+", clue)}
        hits = [w for w in re.findall(r"[A-Za-z]+", ans) if w.lower() not in STOP and len(w) > 2 and stem(w) in cw]
        if hits:
            why.append("answer word in clue: " + ", ".join(hits))
        if BANNED.search(clue):
            why.append("book/class reference in clue")
        if len(clue) > 140:
            why.append("clue too long")
        key = (tag, L.upper())
        if alt and key not in had:
            why.append("not an alternate: answer not in this topic yet")
        close = [c for c in clues.get(key, []) if too_close(clue, c)]
        if close:
            why.append("too close to existing clue: " + close[0])
        clues.setdefault(key, []).append(clue)
        (bad if why else ok).append((n, tag, ans, clue, why))
    return ok, bad


if __name__ == "__main__":
    args = sys.argv[1:]
    alt = "--alt" in args
    args = [a for a in args if a != "--alt"]
    if not args:
        sys.exit(__doc__)
    existing = [e for p in args[1:] for e in parse(p)]
    ok, bad = check(parse(args[0]), existing, alt)
    print(f"accepted {len(ok)}, rejected {len(bad)}")
    for n, tag, ans, clue, why in bad:
        print(f"  line {n} [{tag}] {ans} :: {clue}\n    -> {'; '.join(why)}")
