# Belajar Quest

An agent skill that turns any subject you need to learn into a Duolingo-style study app, then coaches you through it until your exam.

![A learning path with two chapters, a dashed trail between lesson circles, a treasure chest, and a countdown to the exam](docs/path.png)

Tell your agent something like *"I have a physics exam on Monday, here are my slides"* (or *"aku mau belajar Kalkulus, UAS hari Jumat"*). The skill then:

1. **Interviews you first**: the subject, the exam date and time, the grade you are aiming for, what the exam covers, and how many hours a day you can study.
2. **Reads your course material**: slides, syllabus and worksheets. It looks at slides as images so formulas are not lost, and it notes errors in worked examples and topics that have no slides.
3. **Plans the days** up to the exam, weighted by what the exam covers, with the exam day kept for review.
4. **Builds the app**: a single HTML file that works offline, with a winding learning path, lessons with hearts and XP, instant feedback that says why an answer is wrong, missed questions that come back, a schedule table, and a mascot that matches the subject and changes expression when you pet it.
5. **Coaches you**: you send the one-line report from the app, and it adds practice where you are weak, explains your mistakes, and moves the schedule when plans change.

Math answers are checked by value, so `6x^2 - 8` and `2(3x^2 - 4)` both count, and every answer key is proven numerically before you see it.

The app's interface is in Indonesian. Ask your agent to translate it if you need another language.

## Install

**Claude Code plugin**

```
/plugin marketplace add FabianTrafada/belajar-quest
/plugin install belajar-quest@belajar-quest
```

**npx skills** (Claude Code, Cursor, Codex and other agents)

```bash
npx skills add FabianTrafada/belajar-quest
```

**GitHub CLI** (v2.90 or later; `gh skill` is in preview)

```bash
gh skill install FabianTrafada/belajar-quest belajar-quest
```

## Requirements

- Node.js and Python 3, to check answer keys and pack the app into one file.
- Optional: `pdftoppm` (poppler) and ImageMagick to read slide PDFs as images, and Google Chrome to test the app headlessly.

## How it is built

```
skills/belajar-quest/
├── SKILL.md                    the workflow the agent follows
├── references/content-guide.md how to write units and prove answer keys
├── scripts/new_course.sh       creates a course folder from the engine
└── assets/
    ├── engine/                 the app: path, lessons, schedule, mascot, answer checker
    └── template/               starter course.js, units.js and page
```

Each course lives in its own folder. `course.js` holds the exam date, the mascot and the storage key; `units.js` holds the lessons and the day plan.

## Not affiliated with Duolingo

This project borrows the feel of Duolingo's learning path. It is not affiliated with or endorsed by Duolingo, and it uses its own mascot and artwork.

## License

MIT. The bundled Nunito font is under the SIL Open Font License 1.1.
