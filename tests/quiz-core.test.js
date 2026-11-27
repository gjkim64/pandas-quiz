// Tests for the PRD acceptance criteria. Run:  node --test tests/
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const Core = require("../js/quiz-core.js");

// load questions.js the way the browser does
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "questions.js"), "utf8"), ctx);
const QUIZ = ctx.window.QUIZ_DATA;
const KEY = Object.fromEntries(QUIZ.questions.map((q) => [String(q.id), q.answer]));
const MIN = 60 * 1000;
const T0 = 1_800_000_000_000;

function memoryStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
const fresh = () => Core.makeStore(memoryStorage(), "test");
const student = (n) => ({ name: `학생${n}`, id: `2026${String(n).padStart(4, "0")}`, email: `s${n}@korea.ac.kr` });

function answerAll(store, answers, now) {
  for (const [q, a] of Object.entries(answers)) assert.equal(Core.answer(store, QUIZ, q, a, now), true);
}

test("questions.js: 10 questions, valid answer indexes, 20 minutes", () => {
  assert.equal(QUIZ.questions.length, 10);
  assert.equal(QUIZ.minutes, 20);
  for (const q of QUIZ.questions) assert.ok(q.answer >= 0 && q.answer < q.options.length, `q${q.id}`);
});

test("A1: cannot start without name, ID and valid email", () => {
  const s = fresh();
  for (const bad of [{ name: "", id: "1", email: "a@b.co" }, { name: "A", id: "  ", email: "a@b.co" },
                     { name: "A", id: "1", email: "nope" }, { name: "A", id: "1", email: "a@b" }]) {
    assert.equal(Core.start(s, QUIZ, bad, T0).ok, false, JSON.stringify(bad));
  }
  assert.equal(Core.current(s), null);
  assert.equal(Core.start(s, QUIZ, student(1), T0).ok, true);
});

test("A2: time runs out -> recorded with the answers so far, even if the page was closed", () => {
  const s = fresh();
  Core.start(s, QUIZ, student(1), T0);
  Core.answer(s, QUIZ, "1", KEY["1"], T0 + 1000);
  // page closed; reopened 25 minutes later
  const rec = Core.finalizeIfExpired(s, QUIZ, T0 + 25 * MIN);
  assert.equal(rec.score, 10);
  assert.equal(rec.endedBy, "time");
  assert.equal(rec.submittedAt, T0 + 20 * MIN);
  assert.equal(Core.records(s).length, 1);
  assert.equal(Core.current(s), null);
});

test("A2: answers after the deadline are refused", () => {
  const s = fresh();
  Core.start(s, QUIZ, student(1), T0);
  assert.equal(Core.answer(s, QUIZ, "1", KEY["1"], T0 + 20 * MIN), false);
  assert.equal(Core.records(s)[0].score, 0);
});

test("A3: Done before time submits and records", () => {
  const s = fresh();
  Core.start(s, QUIZ, student(1), T0);
  answerAll(s, KEY, T0 + MIN);
  const rec = Core.finish(s, QUIZ, "done", T0 + 5 * MIN);
  assert.equal(rec.endedBy, "done");
  assert.equal(rec.score, 100);
  assert.equal(Core.records(s).length, 1);
});

test("A4 / F7: score = correct answers, unanswered = wrong, out of 100", () => {
  const answers = { ...KEY };
  answers["2"] = (KEY["2"] + 1) % 4;   // one wrong
  delete answers["3"];                 // one unanswered
  assert.deepEqual(Core.grade(QUIZ, answers), { correct: 8, total: 10, score: 80 });
});

test("A5 / F10 / N4: three submissions -> quiz1.csv with 3 rows, BOM, right columns", () => {
  const s = fresh();
  [[1, 10], [2, 5], [3, 0]].forEach(([n, k], i) => {
    Core.start(s, QUIZ, student(n), T0 + i * 30 * MIN);
    answerAll(s, Object.fromEntries(Object.entries(KEY).slice(0, k)), T0 + i * 30 * MIN + MIN);
    Core.finish(s, QUIZ, "done", T0 + i * 30 * MIN + 2 * MIN);
  });
  const csv = Core.toCSV(Core.records(s));
  assert.ok(csv.startsWith("﻿"));
  assert.equal(csv, "﻿name,id,email,score\r\n" +
    "학생1,20260001,s1@korea.ac.kr,100\r\n" +
    "학생2,20260002,s2@korea.ac.kr,50\r\n" +
    "학생3,20260003,s3@korea.ac.kr,0\r\n");
});

test("CSV escapes commas and quotes in names", () => {
  const csv = Core.toCSV([{ name: 'Kim, "MJ"', id: "1", email: "a@b.co", score: 90 }]);
  assert.ok(csv.includes('"Kim, ""MJ""",1,a@b.co,90'));
});

test("8.3 no retakes (ID case and spaces ignored)", () => {
  const s = fresh();
  Core.start(s, QUIZ, student(1), T0);
  Core.finish(s, QUIZ, "done", T0 + MIN);
  const again = Core.start(s, QUIZ, { ...student(1), id: "  20260001 " }, T0 + 2 * MIN);
  assert.equal(again.ok, false);
  assert.match(again.errors.id, /Retakes are not allowed/);
});

test("N3: reload resumes the same attempt with the same deadline and answers", () => {
  const s = fresh();
  const first = Core.start(s, QUIZ, student(1), T0);
  Core.answer(s, QUIZ, "4", 1, T0 + MIN);
  const again = Core.start(s, QUIZ, student(1), T0 + 3 * MIN);
  assert.equal(again.resumed, true);
  assert.equal(again.attempt.deadline, first.attempt.deadline);
  assert.equal(again.attempt.answers["4"], 1);
});

test("one quiz at a time on a computer", () => {
  const s = fresh();
  Core.start(s, QUIZ, student(1), T0);
  const other = Core.start(s, QUIZ, student(2), T0 + MIN);
  assert.equal(other.ok, false);
  // once the first student's time is up, the next can start
  assert.equal(Core.start(s, QUIZ, student(2), T0 + 21 * MIN).ok, true);
  assert.equal(Core.records(s).length, 1);
});

test("finishing twice records once", () => {
  const s = fresh();
  Core.start(s, QUIZ, student(1), T0);
  Core.finish(s, QUIZ, "done", T0 + MIN);
  assert.equal(Core.finish(s, QUIZ, "done", T0 + 2 * MIN), null);
  assert.equal(Core.records(s).length, 1);
});
