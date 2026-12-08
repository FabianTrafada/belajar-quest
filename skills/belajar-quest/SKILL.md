---
name: belajar-quest
description: Turns any subject the user wants to learn into a Duolingo-style study app (a learning path with lessons, hearts, XP, streaks, a pettable mascot and a day-by-day study plan up to the exam), after first interviewing them about the exam, its date and their target grade. Use this whenever the user wants to learn, study, review or prepare for an exam, quiz, UTS/UAS or test in any subject (Kalkulus, Fisika, Kimia, Statistika, a language, programming, anything), says things like "ajarin aku", "aku mau belajar", "besok ujian", "bantu aku lulus", "make me a study app", or shares course slides or a syllabus to study from, even if they never mention Duolingo or an app.
---

# Belajar Quest

Build the learner a Duolingo-style web app for one subject, then coach them through it until the exam. This skill comes from a real three-day cram for a calculus exam; the engine in `assets/engine/` is that app, made subject-neutral. Everything the learner liked carries over: the winding path with dashed lines and chapter dividers, chunky buttons with hover and press states, instant green/red feedback with the right answer and a reason, missed questions coming back, hearts that refill for free, a schedule table, and a mascot that changes expression when petted.

The app matters less than what it does: get this learner to their target grade by the exam. Keep that in view when choosing what to build and when to stop building and send them back to studying.

## 1. Interview first (grilling)

Interview the learner before building anything; the answers decide the whole plan, so do not guess them. If a `grilling` skill is installed, invoke it. Otherwise run the interview the same way: rounds of numbered questions, each with your recommended answer, then wait for the replies before the next round. Round one:

1. Subject and course name (and course code, if any).
2. Is there an exam or quiz coming? Exact date and time.
3. What grade or score are they aiming for, and what counts as passing?
4. What does it cover? Ask for the materials: slides, syllabus (RPS), worksheets, past papers, or a folder path.
5. How many hours a day can they study, and which days are busy?
6. Language for the app and explanations (default: the language they write in).

Round two builds on the answers: exam format (essay, multiple choice, open or closed book, formula sheet allowed), topics they already know or fear, and the mascot (propose one, see step 4). If the user has no exam, ask what they want to be able to do instead, and plan towards that goal without a countdown.

## 2. Read the material properly

Read every file they point to. Slides lose formulas and graphs in text extraction, so render PDFs to images (`pdftoppm -r 80`, then contact sheets with `montage -tile 2x3`) and look at them. From the syllabus, find what the exam covers and its weights. Note two things in the course folder's `NOTES.md`: slide errors (worked examples are often wrong; check them before teaching) and gaps (topics the syllabus lists that no slide covers; teach these from a trusted source such as OpenStax or Paul's Online Notes and tell the learner).

## 3. Plan the days

Count the days from now to the exam. Split each study day into blocks of about two hours (25 minutes work, 5 minutes rest), ordered by exam weight and by dependency (power rule before chain rule before optimisation). The exam day itself is review only. Let the target grade set the depth: for a pass, drill the core skills that most questions use; for a high grade, add the harder techniques. Plan sleep too: a learner who stays up loses the next morning, which happened in the session this skill came from.

## 4. Build the app

```bash
sh <this-skill>/scripts/new_course.sh "<course folder>" "<Subject> Quest"
```

This copies the engine into `<course folder>/assets/` and starter files that it never overwrites. Then edit:

- `assets/course.js`: storage key (`<subject>-quest-v1`; never change it later, the learner's progress lives under it), brand, exam date and label, start date, tips, praise words, symbol keys for typed answers (empty for non-math subjects), and the mascot.
- `assets/units.js`: the units and the plan (`DAYS`). Read `references/content-guide.md` before writing content; it has the question types, the answer-checking options and what makes a unit work.

The mascot adapts per subject: a name, a body colour, a darker shade, and a shape. Use `shape: "pi"` for math-flavoured courses (a pi sign with a face), or `shape: "badge"` with a symbol on its head for anything else. Some ideas: Kalkulus π (pi, blue `#1cb0f6`/`#1899d6`), Fisika ⚡ (orange `#ff9600`/`#d97f00`), Kimia ⚗ (purple `#ce82ff`/`#a568cc`), Statistika Σ (green `#58cc02`/`#46a302`), Biologi ❦ (teal `#00cd9c`/`#00a47c`), a language Aa (red `#ff4b4b`/`#d63b3b`), programming {} (dark blue `#2b70c9`/`#1f5aa6`). Use a plain character, not an emoji, so it renders everywhere. Do not copy Duolingo's owl, logo or name.

Then check and pack:

```bash
node assets/verify.js       # proves the math answer keys numerically; fix every failure
python3 assets/bundle.py    # packs CSS, JS and the font into each page
```

Bundling is needed because sandboxed browsers (Flatpak ones such as Zen) receive only the single HTML file, so links to `../assets/` fail. Test in headless Chrome (play every unit, check for script errors, screenshot at desktop and phone widths, and in dark mode), then open `lessons/quest.html` with `xdg-open`. The UI text is Indonesian; if the learner wants another language, translate the visible strings in `app.js`.

## 5. Coach until the exam

This is most of the work. The app has a "Laporan" button that produces a one-line report.

- **Each Laporan:** copy the progress into `assets/progress.js` (the app merges it in on every load), re-bundle, and react. A unit under 70% first-try gets a short reinforcement unit ("Penguatan") at the start of the next block, built from the mistakes you saw.
- **When they send a screenshot of a wrong answer:** say what they did right first, name the exact step that went wrong, show the working as a small step table, then give one similar question for them to try. Common causes: stopping after rewriting (√x to x^(1/2)) without differentiating, forgetting the inner derivative in the chain rule, sign slips like −4 − 1, and typing `x^1/2` for `x^(1/2)`. If the app marked a right answer wrong, say so plainly and fix the checker.
- **Edits mid-lesson:** a refresh restarts the unit, so tell them to refresh after finishing the unit, not during it.
- **When plans slip** (overslept, an event came up): reschedule `DAYS` around the real hours left, cut lower-weight units rather than sleep, and keep two fixed points: bedtime and the start time of the next day. No guilt; just the new plan.
- **Progress "lost":** Flatpak browsers open the file through a portal path that can change, so the browser starts with empty storage. The data is usually still in the browser profile (Zen: `~/.var/app/app.zen_browser.zen/.zen/<profile>/storage/default/file++++run+user+...+quest.html/ls/data.sqlite`); read it, put it in `progress.js`, re-bundle and reopen. The lasting fix is giving the browser read access to the course folder (`flatpak override --user --filesystem=<folder>:ro <app-id>`, then restart the browser); ask the user before running it, it changes their app permissions.

Keep messages short and in the learner's language, and end each one with the next concrete action. When they ask for app polish close to the exam, do it quickly and send them back to the lesson.
