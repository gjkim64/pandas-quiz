// Pandas Quiz 1 - student page (quiz.html). Needs questions.js and js/quiz-core.js.
"use strict";

const $ = (s) => document.querySelector(s);
const QUIZ = window.QUIZ_DATA;
const Core = window.QuizCore;
let store = null;
let tick = null;
let ending = false;
let activeId = null;   // student ID of the quiz on screen

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
// escape, then render `code` spans
function fmt(s) { return esc(s).replace(/`([^`]+)`/g, "<code>$1</code>"); }

function show(id) {
  for (const s of ["start", "quiz", "results", "message"]) $("#" + s).classList.add("hidden");
  $("#" + id).classList.remove("hidden");
  window.scrollTo(0, 0);
}

function fatal(msg) {
  $("#message").innerHTML = `<p>${esc(msg)}</p>`;
  show("message");
}

// ---------------------------------------------------------------- start
function init() {
  try {
    store = Core.makeStore(window.localStorage, QUIZ.storage_key || "pandasQuiz1");
    store.get("probe", null);
  } catch (e) {
    return fatal("This browser blocks local storage, so the quiz cannot record results. Use Chrome or Edge with normal (not private) browsing.");
  }
  document.title = QUIZ.title;
  $("#start-title").textContent = QUIZ.title;
  $("#minutes").textContent = QUIZ.minutes;
  if (QUIZ.status !== "approved") $("#sample-banner").classList.remove("hidden");

  // Coming from the entry page's Start button: never show the previous student's result.
  if (new URLSearchParams(location.search).has("new")) {
    store.remove("shown");
    history.replaceState(null, "", location.pathname);
  }

  const now = Date.now();
  const expired = Core.finalizeIfExpired(store, QUIZ, now);
  if (expired) { store.set("shown", expired.id); return showResults(expired); }
  const cur = Core.current(store);
  if (cur) return beginQuiz(cur);
  const shown = store.get("shown", null);
  const rec = shown && Core.findRecord(store, shown);
  if (rec) return showResults(rec);

  show("start");
  $("#start-form [name=name]").focus();
}

$("#start-form").addEventListener("submit", (ev) => {
  ev.preventDefault();
  const el = ev.target.elements; // form.id / form.name would be the form's own attributes
  const identity = { name: el["name"].value, id: el["id"].value, email: el["email"].value };
  const res = Core.start(store, QUIZ, identity, Date.now());
  if (!res.ok) return showErrors(res.errors);
  showErrors({});
  beginQuiz(res.attempt);
});

function showErrors(errs) {
  document.querySelectorAll(".err").forEach((e) => (e.textContent = errs[e.dataset.for] || ""));
  return Object.keys(errs).length === 0;
}

// ---------------------------------------------------------------- quiz
function beginQuiz(attempt) {
  activeId = attempt.id;
  $("#who").textContent = `${attempt.name} · ${attempt.id}`;
  renderQuestions(attempt.answers);
  show("quiz");
  $("#timer").classList.remove("hidden");
  updateTimer();
  tick = setInterval(updateTimer, 250);
}

function renderQuestions(answers) {
  $("#questions").innerHTML = QUIZ.questions.map((q, i) => `
    <li class="card q" id="q-${q.id}">
      <div class="q-num meta">Question ${i + 1} of ${QUIZ.questions.length}</div>
      <div class="q-text h2">${fmt(q.text)}</div>
      ${q.code ? `<pre class="code">${esc(q.code)}</pre>` : ""}
      <div class="options">
        ${q.options.map((o, j) => `
          <label class="opt">
            <input type="radio" name="q${q.id}" value="${j}" ${answers[String(q.id)] === j ? "checked" : ""}>
            <span class="letter">${"ABCDEFGH"[j]}</span><span class="opt-text">${fmt(o)}</span>
          </label>`).join("")}
      </div>
    </li>`).join("");
  document.querySelectorAll(".opt input").forEach((inp) =>
    inp.addEventListener("change", () => {
      const ok = Core.answer(store, QUIZ, inp.name.slice(1), Number(inp.value), Date.now());
      if (!ok) return endQuiz("time");
      updateProgress();
    }));
  updateProgress();
}

function answeredCount() {
  const cur = Core.current(store);
  return cur ? Object.keys(cur.answers).length : 0;
}

function updateProgress() {
  $("#progress").textContent = `${answeredCount()} of ${QUIZ.questions.length} answered`;
}

function updateTimer() {
  const cur = Core.current(store);
  if (!cur) return endQuiz("time");          // ended in another tab
  const left = Math.max(0, (cur.deadline - Date.now()) / 1000);
  const m = Math.floor(left / 60), s = Math.floor(left % 60);
  const t = $("#timer");
  t.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  t.classList.toggle("warn", left <= 300 && left > 60);
  t.classList.toggle("danger", left <= 60);
  if (left <= 0) endQuiz("time");
}

$("#done-btn").addEventListener("click", () => {
  const n = QUIZ.questions.length - answeredCount();
  $("#confirm-text").textContent = n
    ? `You have ${n} unanswered question${n > 1 ? "s" : ""}. Unanswered questions count as wrong. You cannot change your answers after submitting.`
    : "All questions are answered. You cannot change your answers after submitting.";
  $("#confirm").classList.remove("hidden");
  $("#confirm-no").focus();
});
$("#confirm-no").addEventListener("click", () => $("#confirm").classList.add("hidden"));
$("#confirm-yes").addEventListener("click", () => endQuiz("done"));

function endQuiz(reason) {
  if (ending) return;
  ending = true;
  clearInterval(tick);
  $("#confirm").classList.add("hidden");
  const cur = Core.current(store);
  // no current attempt: it was already recorded (time ran out while answering, or another tab ended it)
  const rec = cur ? Core.finish(store, QUIZ, reason, Date.now()) : Core.findRecord(store, activeId);
  if (!rec) return fatal("The quiz could not be recorded. Tell your instructor.");
  store.set("shown", rec.id);
  showResults(rec);
}

// ---------------------------------------------------------------- results
function showResults(rec) {
  $("#timer").classList.add("hidden");
  $("#who").textContent = `${rec.name} · ${rec.id}`;
  $("#score").textContent = `${rec.score} / 100`;
  $("#score-detail").textContent =
    `${rec.correct} of ${rec.total} correct · ` + (rec.endedBy === "time" ? "time ran out" : "submitted with Done");
  $("#review").innerHTML = Core.review(QUIZ, rec.answers).map((q, i) => {
    const ok = q.chosen === q.answer;
    const opt = (j) => j === null || j === undefined ? "<i>No answer</i>"
      : `<span class="letter">${"ABCDEFGH"[j]}</span> ${fmt(q.options[j])}`;
    return `
    <li class="card q ${ok ? "right" : "wrong"}">
      <div class="q-num meta">Question ${i + 1} <span class="mark">${ok ? "✓ Correct" : "✗ Wrong"}</span></div>
      <div class="q-text h2">${fmt(q.text)}</div>
      ${q.code ? `<pre class="code">${esc(q.code)}</pre>` : ""}
      <div class="ans"><b>Your answer:</b> ${opt(q.chosen)}</div>
      ${ok ? "" : `<div class="ans correct"><b>Correct answer:</b> ${opt(q.answer)}</div>`}
      <div class="expl"><span class="meta">Explanation</span>${fmt(q.explanation)}</div>
    </li>`;
  }).join("");
  show("results");
}

$("#next-btn").addEventListener("click", () => {
  store.remove("shown");
  window.location.href = "index.html";  // back to the entry page for the next student
});

init();
