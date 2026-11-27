/* Pandas Quiz 1 - core logic (no server).
 *
 * Everything is kept in the browser's localStorage on the computer where the quiz is taken:
 *   <prefix>.records  finished attempts (one per student ID)  -> quiz1.csv
 *   <prefix>.current  the attempt in progress, if any (deadline, answers)
 *
 * Works in the browser (window.QuizCore) and in Node for tests (module.exports).
 */
(function (root) {
  "use strict";

  const CSV_COLUMNS = ["name", "id", "email", "score"];
  const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

  // ---------------------------------------------------------------- storage
  function makeStore(storage, prefix) {
    const k = (name) => `${prefix}.${name}`;
    return {
      get(name, fallback) {
        try {
          const raw = storage.getItem(k(name));
          return raw === null ? fallback : JSON.parse(raw);
        } catch (e) { return fallback; }
      },
      set(name, value) { storage.setItem(k(name), JSON.stringify(value)); },
      remove(name) { storage.removeItem(k(name)); },
    };
  }

  // ---------------------------------------------------------------- helpers
  function normId(id) { return String(id || "").trim().toLowerCase(); }

  function validate(identity) {
    const name = String(identity.name || "").trim();
    const id = String(identity.id || "").trim();
    const email = String(identity.email || "").trim();
    const errors = {};
    if (!name) errors.name = "Enter your name.";
    if (!id) errors.id = "Enter your student ID.";
    if (!EMAIL_RE.test(email)) errors.email = "Enter a valid email address.";
    return { errors, clean: { name, id, email } };
  }

  /** answers: {questionId: optionIndex}. Unanswered = wrong. Score out of 100. */
  function grade(quiz, answers) {
    const qs = quiz.questions;
    const correct = qs.filter((q) => answers[String(q.id)] === q.answer).length;
    return { correct, total: qs.length, score: Math.round((100 * correct) / qs.length) };
  }

  function review(quiz, answers) {
    return quiz.questions.map((q) => ({
      id: q.id, text: q.text, code: q.code || "", options: q.options,
      chosen: answers[String(q.id)], answer: q.answer, explanation: q.explanation,
    }));
  }

  function csvCell(v) {
    const s = String(v == null ? "" : v);
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }

  /** CSV text with a UTF-8 BOM so Excel shows Korean names correctly (N4). */
  function toCSV(records) {
    const lines = [CSV_COLUMNS.join(",")];
    for (const r of records) lines.push(CSV_COLUMNS.map((c) => csvCell(r[c])).join(","));
    return "﻿" + lines.join("\r\n") + "\r\n";
  }

  // ---------------------------------------------------------------- attempts
  function records(store) { return store.get("records", []); }
  function current(store) { return store.get("current", null); }

  function hasTaken(store, id) {
    return records(store).some((r) => normId(r.id) === normId(id));
  }

  /** Record the current attempt if its time ran out (also after the browser was closed). */
  function finalizeIfExpired(store, quiz, now) {
    const cur = current(store);
    if (cur && now >= cur.deadline) return finish(store, quiz, "time", now);
    return null;
  }

  /**
   * Start a quiz, or resume the one in progress for the same ID.
   * Returns {ok:true, attempt, resumed} or {ok:false, errors}.
   */
  function start(store, quiz, identity, now) {
    const { errors, clean } = validate(identity);
    if (Object.keys(errors).length) return { ok: false, errors };
    finalizeIfExpired(store, quiz, now);
    if (hasTaken(store, clean.id)) {
      return { ok: false, errors: { id: `Student ID ${clean.id} has already taken this quiz. Retakes are not allowed.` } };
    }
    const cur = current(store);
    if (cur) {
      if (normId(cur.id) === normId(clean.id)) return { ok: true, attempt: cur, resumed: true };
      return { ok: false, errors: { id: `${cur.name} (${cur.id}) is taking the quiz on this computer. Their quiz must end first.` } };
    }
    const attempt = {
      name: clean.name, id: clean.id, email: clean.email,
      startedAt: now, deadline: now + quiz.minutes * 60 * 1000, answers: {},
    };
    store.set("current", attempt);
    return { ok: true, attempt, resumed: false };
  }

  /** Save one answer. Returns false if time is up (the attempt is then recorded). */
  function answer(store, quiz, questionId, choice, now) {
    const cur = current(store);
    if (!cur) return false;
    if (now >= cur.deadline) { finish(store, quiz, "time", now); return false; }
    if (choice === null || choice === undefined) delete cur.answers[String(questionId)];
    else cur.answers[String(questionId)] = Number(choice);
    store.set("current", cur);
    return true;
  }

  /** End the attempt (reason "done" or "time"), grade it, and record it once. */
  function finish(store, quiz, reason, now) {
    const cur = current(store);
    if (!cur) return null;
    const late = now >= cur.deadline;
    const g = grade(quiz, cur.answers);
    const rec = {
      name: cur.name, id: cur.id, email: cur.email, score: g.score, correct: g.correct, total: g.total,
      answers: cur.answers, startedAt: cur.startedAt,
      submittedAt: late ? cur.deadline : now, endedBy: late ? "time" : reason,
    };
    const all = records(store);
    if (!all.some((r) => normId(r.id) === normId(rec.id))) {
      all.push(rec);
      store.set("records", all);
    }
    store.remove("current");
    return rec;
  }

  function findRecord(store, id) {
    return records(store).find((r) => normId(r.id) === normId(id)) || null;
  }

  function clearAll(store) {
    store.remove("records");
    store.remove("current");
  }

  const api = {
    CSV_COLUMNS, makeStore, normId, validate, grade, review, toCSV,
    records, current, hasTaken, finalizeIfExpired, start, answer, finish, findRecord, clearAll,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.QuizCore = api;
})(typeof window !== "undefined" ? window : globalThis);
