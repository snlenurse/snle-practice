# Solving the ~6,560 "needs review" bank questions (started 2026-12-21)
- items.json = 6,009 cleaned candidates (452 near-duplicates of site questions dropped automatically by sim.json >= 0.6, 99 junk dropped).
- in/NNN.txt = 40 questions per batch (151 batches, 000-150). `~site` line = closest site question (check for duplicate).
- out/NNN.txt = one line per question, TAB-separated:
  - `id  D` duplicate of a site question  ·  `id  X` junk / unanswerable (no image, garbled)
  - `id  TOPIC  ANSWER(A-D)  WARN(0/1)  cleaned-question-or-  options(o1;;o2;;o3;;o4)-or-  x  xa  qa`
  - TOPIC codes are in check.py (F*=Fundamentals s0, A*=Adult s1, M*=Maternal-Child s2, L*=Management s3)
  - WARN=1 shows "⚠️ هذه الإجابة الأقرب للصحة لاختلاف المصادر" on the site (field w)
- `python3 batches/solve/check.py NNN` validates a batch; `python3 batches/solve/merge.py` appends solved questions to the END of questions.json (never re-sort: tests are positional).

## PROGRESS
- ALL batches 000-150 solved, merged and pushed. Nothing left in this queue.

## After ANY change to questions.json (2026-12-22)
- The site no longer loads questions.json. Run `python3 publish.py`: it applies fixes.json (manual corrections, by question id) and rebuilds q/*.json (what the site loads). Then commit everything.
- Only append to questions.json, never re-sort or delete: section tests 0-3 and topic tests (q/med-0 ...) are positional, and users' progress is stored by position. Topic keys (med, psy, mat ...) are stored in progress: never rename. Do not change a question's topic `t` after publishing.
- Option order is mixed in the browser by question id (function mix in index.html); rationales must not say "option B".
- daily_plan.json fixes the Daily Challenge questions per date (about 13 months ahead; publish.py extends it).
