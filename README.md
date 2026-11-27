# Pandas Quiz 1: static quiz site for GitHub Pages

A timed, 10-question multiple-choice quiz for Computer Programming 2.

- **Built to `PRD.md`.** The look follows `design.md` (Korea University Academic Assessment design system).
- **No server needed.** It runs entirely in the browser, so GitHub Pages can serve it (PRD 8.0). It also works when you double-click `index.html` on a computer.

> **Before class:** `questions.js` currently holds SAMPLE questions for testing. They are **not** from the `seven` folder, and every page shows an amber "Sample questions" notice. See [Replacing the questions](#replacing-the-questions).

## Publish on GitHub Pages (github.com/gjkim64)

1. **Create the repository.** Sign in to GitHub, click **New repository**, name it `pandas-quiz`, choose **Public**, and click **Create repository**.
2. **Upload the files.** On the new repository's page, click **uploading an existing file**.
   - Drag in everything inside this folder: `index.html`, `quiz.html`, `admin.html`, `style.css`, `questions.js`, and the `js` and `fonts` folders.
   - `.nojekyll` is hidden on most computers. It's optional.
   - Click **Commit changes**.
3. **Turn on Pages.** Go to **Settings → Pages**. Under **Build and deployment**, set **Source** to *Deploy from a branch*, choose **Branch: main** and **/ (root)**, then click **Save**.
4. **Open the site.** After about a minute, the quiz is at **https://gjkim64.github.io/pandas-quiz/**.

To update the quiz later, upload the changed file again: usually `questions.js`. GitHub Pages republishes within a minute or two.

Alternatively, with git:

```
git init && git add . && git commit -m "Pandas Quiz 1"
git branch -M main
git remote add origin https://github.com/gjkim64/pandas-quiz.git
git push -u origin main
```

## Pages

| Page | Address on GitHub Pages | What it is |
|---|---|---|
| `index.html` | `https://gjkim64.github.io/pandas-quiz/` | Entry page (PRD 8.7): quiz facts, how it works, Start button |
| `quiz.html` | `…/quiz.html` | Details form, the 10 questions with timer, results and explanations |
| `admin.html` | `…/admin.html` | Instructor: results on this computer, **Download quiz1.csv**, clear results |

## Where results are kept (PRD 8.1)

There is no server, so results are stored in the browser (`localStorage`) **on the computer where the quiz is taken**.

- **Viewing and downloading.** Open `admin.html` **on that same computer, in the same browser** to see the results and download `quiz1.csv` (columns `name,id,email,score`, UTF-8 with BOM for Excel).
- **One computer, one file.** Students take the quiz one after another on that computer. If several computers are used, each one has its own `quiz1.csv`; download it from each.
- **Clearing.** Results stay until you clear them on the instructor page, or until someone clears the browser's site data. A private (incognito) window loses everything when it closes, so don't use one.

## How it behaves

- **Entry page.** **Start the quiz** opens a blank details form. If a quiz is running on this computer, the button becomes **Resume the quiz**.
- **Start (F1–F3).** Name, student ID and email are required, and the email format is checked. The timer starts on **Start**.
- **Timer (F5, N3).**
  - It shows 20:00 and counts down.
  - It turns gold in the last 5 minutes and white with red text in the last minute.
  - The deadline is stored, so reloading or closing the page doesn't reset it, and every answer is saved as soon as it's clicked.
- **Ending (F6).** The quiz ends at whichever comes first:
  - The student presses **Done** and confirms. The confirmation says how many questions are unanswered.
  - Time runs out. The answers so far are graded. If the page was closed, the result is recorded the next time any quiz page is opened on that computer.
- **Grading (F7, F8, 8.5).** Each correct answer is worth 10 points, so the score is out of 100. An unanswered question counts as wrong.
- **Results (F9, 8.2).** After the quiz ends, the student sees the score, then for each question their answer, the correct answer and the explanation. **Next student** returns to the entry page.
- **No retakes (8.3).** A student ID that has a recorded result on this computer can't start again. Letter case and surrounding spaces are ignored.
- **One at a time.** Only one quiz can run on a computer at a time. Entering the same ID resumes it; a different ID is refused until that quiz ends.
- **Order (8.4).** Everyone gets the same question and option order.

## Limits of a server-free site

- **Answers are in the page source.** On a public GitHub Pages site, `questions.js` holds the questions, answers and explanations. A student who opens the browser's developer tools or the repository can read them. Cheating prevention is out of scope (PRD 7). If it matters, keep the repository private until the quiz starts. Note that private repositories need a paid GitHub plan to use Pages.
- **Results are local.** Retakes are blocked per computer. Changing the computer's clock would change the timer.
- **No password.** The instructor page has no password. Anyone at the computer can open `admin.html`.

## Files

| File | Purpose |
|---|---|
| `index.html` | Entry page |
| `quiz.html`, `js/app.js` | Student quiz: details form, questions, timer, results |
| `admin.html` | Instructor page: results, download `quiz1.csv`, clear results |
| `js/quiz-core.js` | Quiz logic: validation, timer deadline, grading, retake check, CSV |
| `questions.js` | Title, time limit, and the 10 questions with answers, explanations and sources |
| `style.css` | All styling; the design tokens from `design.md` are CSS variables at the top |
| `fonts/` | Inter and JetBrains Mono (SIL Open Font License), bundled so the site needs no outside font service |
| `tests/quiz-core.test.js` | Tests for PRD acceptance criteria A1–A5, retakes, resume and CSV (`node --test`) |
| `tools/verify_questions.py` | Runs each question's code in pandas next to its keyed answer |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are |
| `PRD.md`, `design.md` | Requirements and design system |

## Replacing the questions

Edit `questions.js`. Keep the line `window.QUIZ_DATA = {` and the final `};`. Each question looks like this:

```js
{
  "id": 1,
  "text": "What does this code print?",
  "code": "s = pd.Series([10, 20, 30], index=['a', 'b', 'c'])\nprint(s['b'])",
  "options": ["10", "20", "30", "A `KeyError`"],
  "answer": 1,
  "explanation": "Why the right option is right (and why a tempting wrong one is wrong).",
  "source": "seven/<file name>, <section or cell>",
  "check": "s['b']"
}
```

- `answer` is the 0-based index of the correct option: 0 = A, 1 = B, and so on.
- Backticks in `text`, `options` and `explanation` render as code.
- `code` (optional) is shown as a code block.
- `source` (PRD C3) is for the instructor and isn't shown on the pages.
- `check` (optional) is a Python expression for `tools/verify_questions.py`.

After editing:

```
python tools/verify_questions.py   # needs pandas; compare each result with the keyed answer
node --test                        # needs Node.js; runs the acceptance tests
```

When the 10 questions are approved (PRD C6), change `"status": "sample"` to `"status": "approved"` near the top of `questions.js`. That removes the Sample questions notice.

`storage_key` names where this quiz keeps its results in the browser. Give each new quiz its own key (for example `pandasQuiz2`) so their results don't mix.
