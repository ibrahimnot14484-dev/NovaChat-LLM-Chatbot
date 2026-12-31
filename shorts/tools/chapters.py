"""Splits a long film's one script (stories/<film>/film.txt) into chapters that build like Shorts.

    python tools/chapters.py duck-universe      writes script.txt, cuts.json and marks.json into stories/<film>/<chapter>/
"""
import json
import re
import sys
from pathlib import Path

film = Path(__file__).resolve().parent.parent / "stories" / sys.argv[1]
head = "# voice: bm_george\n# speed: 1.14\n# Made from film.txt by tools/chapters.py. Edit that file, not this one.\n\n"
chapters, name = {}, None
for raw in (film / "film.txt").read_text().splitlines():
    if raw.startswith("== "):
        name = raw[3:].strip()
        chapters[name] = []
    elif raw.strip() and not raw.startswith("#"):
        chapters[name].append(raw)
for name, lines in chapters.items():
    out, cuts, marks = [], {}, {}
    for n, raw in enumerate(lines):
        w, text = 0, []
        raw = re.sub(r"([\[<][\w]+[\]>])", r" \1 ", raw)
        held = {}  # {a|b c} counts as one word
        raw = re.sub(r"\{[^}]*\}\S*", lambda m: held.setdefault(f"@{len(held)}@", m[0]) and f"@{len(held) - 1}@", raw)
        for tok in raw.split():
            if m := re.fullmatch(r"\[(\w+)\]", tok):
                assert m[1] not in cuts, f"two shots called {m[1]} in {name}"
                cuts[m[1]] = [n, w, -.1 if cuts else -1]
            elif m := re.fullmatch(r"<(\w+)>", tok):
                assert m[1] not in marks, f"two marks called {m[1]} in {name}"
                marks[m[1]] = [n, w]
            else:
                text.append(held.get(tok, tok))
                w += tok != "/" and not re.fullmatch(r"~[\d.]+", tok)
        out.append(" ".join(text))
    d = film / name
    d.mkdir(exist_ok=True)
    (d / "script.txt").write_text(head + "\n".join(out) + "\n")
    (d / "cuts.json").write_text(json.dumps(cuts))
    (d / "marks.json").write_text(json.dumps(marks))
print(" ".join(chapters))
