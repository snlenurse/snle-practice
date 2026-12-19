# Adds the compilation date ("d", YYYY-MM-DD) to every question in questions.json, from data/SNLE_question_bank.csv ("Last seen").
# Run after apply.py whenever the question bank changes:  python3 batches/add_meta.py
import csv, json, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bank = {int(r["\ufeffID"]): r for r in csv.DictReader(open(f"{root}/data/SNLE_question_bank.csv", encoding="utf-8"))}
qp = f"{root}/questions.json"
qs = json.load(open(qp, encoding="utf-8"))
n = 0
for q in qs:
    d = bank.get(q["id"], {}).get("Last seen", "")
    if d:
        q["d"] = d; n += 1
    else:
        q.pop("d", None)
json.dump(qs, open(qp, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print("questions with a date:", n, "of", len(qs))
