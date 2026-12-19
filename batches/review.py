# Usage: python3 batches/review.py mch 60 61 62 63  -> checks /home/claude/work/<prefix>_NNN.json, copies to batches/, logs answer changes to CSV
import json, sys, csv, shutil
W = "/home/claude/work"; R = "/home/claude/snle-practice"
L = "ABCD"
P = sys.argv[1]
csvp = f"{R}/batches/" + {"mch": "maternal", "adult": "adult", "fund": "fundamentals", "mgmt": "management"}[P] + "_answer_changes.csv"
import os
if not os.path.exists(csvp): open(csvp, "w", encoding="utf-8").write("ID,Old answer,New answer,Question\n")
logged = {row[0] for row in csv.reader(open(csvp, encoding="utf-8"))}
ok_all = True
for n in map(int, sys.argv[2:]):
    tag = f"{P}_{n:03d}"
    inp = json.load(open(f"{W}/in_{tag}.json", encoding="utf-8"))
    try:
        out = json.load(open(f"{W}/{tag}.json", encoding="utf-8"))
    except Exception as e:
        print(tag, "MISSING/INVALID", e); ok_all = False; continue
    errs = []
    ids = {str(q["id"]) for q in inp}
    if set(out) != ids:
        errs.append(f"ids missing {sorted(ids-set(out))[:5]} extra {sorted(set(out)-ids)[:5]}")
    changes = []
    for q in inp:
        v = out.get(str(q["id"]))
        if not v: continue
        if not v.get("x") or not v.get("xa"): errs.append(f"{q['id']} no x/xa")
        if "a" in v and v["a"] not in (0, 1, 2, 3): errs.append(f"{q['id']} bad a")
        if "o" in v and len(v["o"]) != 4: errs.append(f"{q['id']} o!=4")
        if "a" in v and v["a"] != q["a"]:
            changes.append([str(q["id"]), L[q["a"]], L[v["a"]], v.get("q", q["q"])])
    if errs:
        print(tag, "ERRORS:", errs[:10]); ok_all = False; continue
    shutil.copy(f"{W}/{tag}.json", f"{R}/batches/{tag}.json")
    with open(csvp, "a", encoding="utf-8", newline="") as f:
        w = csv.writer(f)
        for c in changes:
            if c[0] not in logged: w.writerow(c); logged.add(c[0])
    print(tag, "OK", len(out), "questions,", len(changes), "answer changes")
print("ALL OK" if ok_all else "SOME FAILED")
