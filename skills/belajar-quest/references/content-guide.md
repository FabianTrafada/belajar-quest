# Writing units

Read this before writing `assets/units.js`. The starter file in a new course folder shows the exact syntax.

## Unit shape

```js
{ id: "rantai", day: 0, title: "Aturan rantai", cards: ["<p>…</p>", "<p>…</p>"], qs: [ … ] }
```

- `id`: short and stable. Progress and missed questions are stored by id and question position, so do not rename ids or reorder questions in a unit the learner has started; add new questions at the end, or make a new unit.
- `day`: which chapter of the path (index into `DAYS`). The units of a day appear in array order, and the first unfinished unit gets the MULAI bubble, so order the array by priority.
- `cards`: 1 to 3 short teaching cards shown before the questions. One idea per card, a worked example, and the trap to avoid. Use `<p class='big'>` for the key formula and `<p class='warn'>` for a warning. Cards double as the "Rumus" page and the chapter "Panduan".
- `qs`: 6 to 12 questions. Start with recognition (multiple choice), move to production (typed), end with one combined or applied question.

## Question types

| Helper | Use for | Checked by |
|---|---|---|
| `t(q, answer, v, hint)` | a math answer | value: any equivalent form counts (`6x^2-8` = `2(3x^2-4)`); `+ C` optional for integrals |
| `m(q, [right, wrong, wrong, wrong], v, hint)` | recognition, concepts, setups | the first option is right; the app shuffles |
| `w(q, [spellings…], hint)` | a word or short phrase | any listed spelling, ignoring case, accents, punctuation |

Math goes in `$…$` as plain text: `x^2`, `x^(1/2)`, `sqrt(x)`, `pi`, `e^(3x)`, `sin x`, `ln|x|`, `x_0`. Keep fraction exponents in brackets.

Wrong options should be the mistakes real learners make (forgot the inner derivative, sign error, stopped after rewriting), and all options should look alike in length and form so the format gives nothing away.

The hint is shown after a wrong answer as "Caranya: …". Write it as the method in one line, not the answer.

## Proving answer keys (`v`)

`node assets/verify.js` checks every math key numerically, and checks that no wrong multiple-choice option is also right. Give `v` whenever you can:

| `v` | Meaning |
|---|---|
| `{ d: "f" }` | answer is the derivative of f |
| `{ d2: "f" }` | second derivative |
| `{ i: "f" }` | answer is an antiderivative of f (also turns on "+ C optional") |
| `{ same: "f" }` | answer equals f |
| `{ at: ["f", a] }` | value of f′(a) |
| `{ val: ["f", a] }` | value of f(a) |
| `{ zero: "f" }` | an x where f′(x) = 0 |
| `{ root: "f" }` | an x where f(x) = 0 |
| `{ int: ["f", a, b], k, abs }` | k times the integral of f (or of abs f) from a to b |
| `{ max / min / argmax: ["f", a, b] }` | max, min, or where the max is, on [a, b] |
| `{ zeros / roots: ["f", [list]] }` (multiple choice) | the listed points are stationary points / roots |
| `{ ivp: ["f'", x0, y0] }` | antiderivative of f′ through (x0, y0) |

A question with no `v` is not proven; check those keys by hand. Never ship with verify failures: a wrong key teaches the learner something false and costs them a heart.

## A good path

- Units follow dependency order, one skill each.
- After a day's units, a paper task (`paper` and `key` on the day) from the course's own worksheets or slides, so they practise writing full solutions as in the exam.
- A "Penguatan" unit wherever the learner scored under 70%, and a "Simulasi ujian" unit at the end that mixes everything, with no cards and a 60-minute timer suggestion.
- Keep `DAYS` honest: blocks list real times, unit ids, and an optional checkbox task. The last day is exam day and gets no new units.
