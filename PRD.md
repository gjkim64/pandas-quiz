# PRD: Pandas Quiz 1 (Computer Programming 2, 2026)

| | |
|---|---|
| Owner | Gerard J. Kim |
| Course | Computer Programming 2 (컴프2-2026) |
| Project directory | `C:\Users\kim\Desktop\class-22-26-home\컴프2-2026` |
| Source material | the `seven` folder (Python pandas lecture materials) |
| Status | Draft: open questions in section 8 |
| Date | 2026-11-27 |

## 1. Goal

Give students a web-based, timed, 10-question multiple-choice quiz on the pandas material taught in the `seven` folder. Grade it automatically, show each student the correct answers with explanations, and collect every result in one CSV file (`quiz1.csv`) that the instructor can download.

## 2. Users

- **Student (quiz taker).** Enters their identity, answers 10 questions within 20 minutes, then sees their score and the explanations.
- **Instructor.** Shares the quiz, then downloads `quiz1.csv` with all students' results.

## 3. Question content

- **C1.** 10 multiple-choice questions, each with exactly one correct option.
- **C2.** Every question, every option and every explanation comes from the materials in the `seven` folder: lecture notes, Colab notebooks and other files. No pandas behaviour that isn't covered there.
- **C3.** Each question records its source (file name and section or cell) so the instructor can check it. The source is visible to the instructor, not to students.
- **C4.** The 10 questions cover the main topics of the folder rather than clustering on one topic.
- **C5.** Each explanation says why the correct option is right. Where useful, it also says why a tempting wrong option is wrong.
- **C6.** The instructor reviews and approves the 10 questions before the quiz is used.

## 4. Functional requirements

### 4.1 Start screen
- **F1.** Ask for name, student ID and email address. All three are required.
- **F2.** Check that the email has a valid format and the ID is not empty.
- **F3.** The quiz and the timer start only when the student presses Start.

### 4.2 Quiz
- **F4.** Show the 10 questions. The student can change answers until the quiz ends.
- **F5.** Show a visible 20-minute countdown.
- **F6.** The quiz ends at whichever comes first:
  - the timer reaches 0:00, which submits automatically with the answers given so far;
  - the student presses **Done**, which asks for a confirmation first.
- **F7.** An unanswered question counts as wrong.

### 4.3 Results
- **F8.** Grade immediately when the quiz ends.
- **F9.** Show the score, then for each question:
  - the student's answer
  - the correct answer
  - the explanation

### 4.4 Recording
- **F10.** Record one row per submission in `quiz1.csv`. Columns: `name`, `id`, `email`, `score`.
- **F11.** The instructor can download `quiz1.csv` containing all submissions.

## 5. Non-functional requirements

- **N1.** Runs in a web browser with no installation for students.
- **N2.** Usable on a laptop screen. Usable on a phone if possible.
- **N3.** The timer must not reset when the page is reloaded.
- **N4.** The CSV opens correctly in Excel, including Korean names (UTF-8 with BOM).

## 6. Acceptance criteria

- **A1.** A student cannot start without a name, ID and valid email.
- **A2.** At 20:00 the quiz submits by itself, and the result is recorded.
- **A3.** Pressing Done before time runs out submits and records the result.
- **A4.** The score equals the number of correct answers, as checked against the answer key.
- **A5.** After 3 test submissions, the downloaded `quiz1.csv` holds 3 rows with the right values.
- **A6.** Every question traces to a named source in the `seven` folder.

## 7. Out of scope (this version)

- Question types other than multiple choice.
- Proctoring or cheating detection.
- Editing questions through the web page; questions are edited in the source.

## 8. Others

0. Build the site to be served by github. (https://github.com/gjkim64)
1. Create one `quiz1.csv` and record whoever takes the quiz on the local computer.
2. Show explanations after all the questions are answered at the end.
3. No retakes.
4. Same order for all students.
5. Full score should be out of 100.
6. In English