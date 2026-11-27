#!/usr/bin/env python3
"""Check questions.js: structure, and that each keyed answer matches what pandas returns.

Run from the site folder:  python tools/verify_questions.py      (needs pandas)

For each question with a "check" expression, the script runs the question's
"code", evaluates "check", and prints the result next to the keyed answer,
so a person can confirm they agree. It stops with an error on structural problems.
"""
import json
import os
import re
import sys

import pandas as pd

HERE = os.path.dirname(os.path.abspath(__file__))
path = os.path.join(HERE, "..", "questions.js")
with open(path, encoding="utf-8") as f:
    text = f.read()
m = re.search(r"^window\.QUIZ_DATA\s*=\s*(\{.*\})\s*;?\s*$", text, flags=re.S | re.M)
if not m:
    sys.exit("questions.js must contain: window.QUIZ_DATA = { ... };")
quiz = json.loads(m.group(1))

qs = quiz["questions"]
problems = []
if len(qs) != 10:
    problems.append(f"expected 10 questions, found {len(qs)}")
ids = [q.get("id") for q in qs]
if len(set(ids)) != len(ids):
    problems.append("question ids are not unique")
for q in qs:
    for field in ("id", "text", "options", "answer", "explanation", "source"):
        if field not in q:
            problems.append(f"question {q.get('id')}: missing '{field}'")
    if not 0 <= q.get("answer", -1) < len(q.get("options", [])):
        problems.append(f"question {q.get('id')}: answer index out of range")
if problems:
    print("\n".join(problems))
    sys.exit(1)

print(f"status: {quiz.get('status')}   minutes: {quiz.get('minutes')}   pandas {pd.__version__}\n")
for q in qs:
    keyed = q["options"][q["answer"]]
    if not q.get("check"):
        print(f"Q{q['id']}: no check expression; keyed answer {keyed!r} (verify by hand)")
        continue
    env = {"pd": pd}
    try:
        if q.get("code"):
            exec(q["code"], env)
        got = eval(q["check"], env)
        print(f"Q{q['id']}: pandas gives {got!r:<28} keyed answer {keyed!r}")
    except Exception as e:  # noqa: BLE001 - report any failure to the person
        print(f"Q{q['id']}: ERROR running check: {type(e).__name__}: {e}")
