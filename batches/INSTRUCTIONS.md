# Task: write rationales for one batch of SNLE nursing exam questions (Fundamentals section)

Input: /home/claude/work/in_fund_NNN.json — a list of 80 questions: {"id", "q" (question), "o" (4 options, index 0-3), "a" (index of the currently marked answer, 0-3)}.

Output: /home/claude/work/fund_NNN.json — ONE JSON object keyed by the question id as a string:
{"2454": {"x": "...", "xa": "..."}, "2455": {"a": 2, "x": "...", "xa": "..."}, ...}
Every one of the 80 ids must be present.

## Fields
- "x" (required): English rationale, 1–2 sentences, in your OWN words (never copy from books). Explain why the correct answer is right and, briefly where useful, why the others are wrong.
- "xa" (required): one short Arabic sentence (simple, Saudi-friendly) giving the key point. Keep key English medical terms in brackets/Latin letters where helpful, e.g. "لقاح السل هو BCG."
- "a" (only if you change the answer): the new correct index 0-3. Fix wrong answers yourself, confidently, based on standard nursing references.
- "q" (only if you clean it): cleaned question text — remove page numbers, "Answer:", telegram/channel junk, pasted extra questions, fix obvious typos.
- "o" (only if you change options): the full list of exactly 4 options. Fix broken options, or replace one wrong option with the correct answer if none of the 4 is correct. Keep exactly 4.

## Fixed decisions (always apply)
- Float nurse to cardiac care: correct = patient whose care is familiar (e.g. Lasix/heparin patient).
- MERS = Contact + Droplet (+ Airborne for aerosol-generating procedures).
- RSV = Contact. Measles, varicella (chickenpox), TB = Airborne. Rubella (German measles) and mumps = Droplet.
- Hepatitis B vaccine (Saudi schedule): birth, then 2, 4, 6 months.
- Pressure ulcer: abrasion/blister/shallow crater = Stage II; exposed muscle or bone = Stage IV.
- Viral meningitis = Standard precautions only; bacterial meningitis = Droplet.

## Rules
- Write the JSON with Python (json.dump, ensure_ascii=False) so it is valid. Verify: 80 keys, every "a" in 0-3, every "o" has 4 items.
- Do not read or edit anything in /home/claude/snle-practice. Only write your own output file.
- When done, reply with ONLY: the output path, and a list of changed answers as lines: `ID,OldLetter,NewLetter` (A=0..D=3), or "no answer changes".
