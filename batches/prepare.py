# Usage: python3 batches/prepare.py mch 2     (prefix, section number: 0 fund, 1 adult, 2 mch, 3 mgmt)
# Writes /home/claude/work/in_<prefix>_NNN.json (80 questions each) + /home/claude/work/INSTRUCTIONS.md for that section
import json, os, sys
prefix, sec = sys.argv[1], int(sys.argv[2])
names = {0: "Fundamentals", 1: "Adult section: medical-surgical, critical care, psychiatric and community nursing",
         2: "Maternal-Child section: obstetrics, gynecology, pediatrics, neonatal", 3: "Management"}
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = "/home/claude/work"; os.makedirs(W, exist_ok=True)
qs = [q for q in json.load(open(f"{root}/questions.json", encoding="utf-8")) if q["s"] == sec]
for i in range(0, len(qs), 80):
    json.dump([{k: q[k] for k in ("id", "q", "o", "a")} for q in qs[i:i+80]],
              open(f"{W}/in_{prefix}_{i//80+1:03d}.json", "w", encoding="utf-8"), ensure_ascii=False)
s = open(f"{root}/batches/INSTRUCTIONS.md", encoding="utf-8").read()
s = s.replace("(Maternal-Child section: obstetrics, gynecology, pediatrics, neonatal)", f"({names[sec]})")
s = s.replace("in_mch_NNN", f"in_{prefix}_NNN").replace("work/mch_NNN", f"work/{prefix}_NNN")
s = s.replace("(the last batch has 71)", "(the last batch may be shorter)")
open(f"{W}/INSTRUCTIONS.md", "w", encoding="utf-8").write(s)
print(len(qs), "questions ->", (len(qs) + 79) // 80, "batches; already with rationale:", sum(1 for q in qs if q.get("x")))
