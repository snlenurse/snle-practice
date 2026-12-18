SNLE question bank tools (made 2026-12-18)
Order: parse.py (extract questions from PDFs' text) -> dedupe.py (remove duplicates)
-> build.py (classify + build bank) -> sections.py (official SCFHS sections + stars).
To add new files: extract their text the same way, then dedupe against SNLE_question_bank.json
so existing questions keep their IDs, and append only new questions.
