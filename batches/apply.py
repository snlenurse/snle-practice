# Applies every batch file in batches/*.json to questions.json
# Each batch: {"<id>": {"x": "...", "xa": "...", optional "a", "q", "o", "qa"}}  (qa = Arabic translation of the question)
import json, glob, os

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
qpath = os.path.join(root, "questions.json")
qs = json.load(open(qpath, encoding="utf-8"))
by_id = {q["id"]: q for q in qs}

done = 0
for f in sorted(glob.glob(os.path.join(root, "batches", "*.json"))):
    for k, v in json.load(open(f, encoding="utf-8")).items():
        q = by_id[int(k)]
        for field in ("q", "o", "a", "x", "xa", "qa"):
            if field in v:
                q[field] = v[field]
        assert len(q["o"]) == 4 and 0 <= q["a"] < 4, k
        done += 1

json.dump(qs, open(qpath, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print("applied", done, "| with rationale:", sum(1 for q in qs if q.get("x")))
