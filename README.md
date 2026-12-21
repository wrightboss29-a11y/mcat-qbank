# MCAT QBank

A single-file (vanilla JS) MCAT question bank with spaced repetition, built to run in a browser or as a Mac app.
All questions are original; none are copied from UWorld, AAMC, Kaplan, Blueprint or any other publisher.

## What it does
- Questions organised by **subject** (Biology, Biochemistry, General Chemistry, Organic Chemistry, Physics, Psychology, Sociology, CARS), by MCAT section, by AAMC content category and by difficulty.
- Explanations for **every answer choice** on most questions, plus a short summary of the key reasoning.
- Confidence-aware spaced repetition, relearning, undo, saved-for-later, notes, error causes.
- Memory upgrades: **desired retention** (80–95%) rescales every interval; optional interval fuzz; a miss is offered again after about ten minutes ("try missed again" banner) as well as tomorrow; leeches auto-suspend.
- Anki-style tools: suspend, bury, tags (with filters), a card **Browse** tab with sorting, bulk actions, forget, set due date and per-card history, **custom study** (review ahead, forgotten recently, cram without touching the schedule), interval preview on rating buttons, day-rollover hour, daily review limit, new-question order.
- About 1,100 original questions; roughly 220 sit in passage sets with tables and experiments, in the style of the current exam.
- Section simulations (59 questions / 95 min, CARS 53 / 90 min) with flag-and-review, plus a **full-length exam** that runs all four sections in order and gives a rough score estimate (not the AAMC scale).
- An equation and constant sheet in Practice (the real exam does not provide one).
- Stats with history, retention, time tracking and per-subject, per-section and per-category breakdowns.
- Study plan, CARS daily log, Anki cloze export, weak-area focus, final-week mode.
- Import your own banks (CSV, TSV, JSON) and optional local AI (Ollama, LM Studio or Magnitude) that can write extra questions.

## Saving and recovery
- Every answer is written to the device immediately; the page also saves when the window hides or closes, every 30 seconds, and on Cmd/Ctrl+S. The footer shows when it last saved.
- An unfinished session (practice, timed block, simulation, or the break between full-length sections) is snapshotted and offered as **Resume** on Today after a close or crash. Timers pause while the app is closed.
- Two rolling automatic backups are kept in the page's storage (Bank tab: restore, copy, or download a file).
- Mac app: a second copy of progress is written by the main process (`progress.json`, restored on launch if newer), a daily file in `backups/` (14 kept), and **File → Export / Import backup**, which saves your current progress first. Window size is remembered and only one copy of the app can run.
- A damaged save is kept aside (`mcatqb_corrupt`) instead of being overwritten.

## Layout
- `index.html` — the whole app.
- `data/*.py` — authoring sources for the question sets (`oc.py`, `genchem.py`, `bc.py`, `biology.py`, `phy.py`, `psy.py`, `soc.py`, `cars2.py`, and round 6: `bio2/3.py`, `bc2/3.py`, `genchem2/3.py`, `oc2/3.py`, `phy2/3.py`, `*p.py` (passage sets), `cars3/4/5.py`, round 7 `bio4`, `phy4`, `genchem4`, `oc4`, …) and the `inject*.py` scripts (`python3 data/inject6.py <module> …`) that wrote them into `index.html`.
- `app/` — Electron wrapper for the Mac app (`npm install && npm run dist` inside `app/`).
- `tests/` — Playwright scripts, run with `node tests/<name>.js` (each prints JSON and `errs:[]` when clean). `stress.js` (large state, rapid input, bulk and hostile imports), `layout.js` (no overflow from 320 px up) and `autosave.js` (resume, corruption, storage full) exit non-zero on failure. The Mac-app checks run under Electron: `xvfb-run -a node tests/electron.js` and `tests/electron_crash.js`.

## Question format
`{id, section, subj, topic, cat, lvl, passage?, q, choices[4], answer, why, ex[4]}` where `subj` is one of `BIO BC GC OC PHY PSY SOC CARS`, `lvl` is 1–3, `cat` is an AAMC category such as `1A`, and `ex[i]` explains choice `i`.

## Sources and licensing notes
Questions are written from general subject knowledge organised by the public AAMC *What's on the MCAT Exam* outline.
OpenStax textbooks (CC BY-NC-SA 4.0) and Khan Academy (CC BY-NC-SA) are good free references for checking facts; nothing is copied from them.
Keep this project non-commercial and do not add copyrighted question text.
