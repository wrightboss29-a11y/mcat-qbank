# MCAT QBank

A single-file (vanilla JS) MCAT question bank with spaced repetition, built to run in a browser or as a Mac app.
All questions are original; none are copied from UWorld, AAMC, Kaplan, Blueprint or any other publisher.

## What it does
- Questions organised by **subject** (Biology, Biochemistry, General Chemistry, Organic Chemistry, Physics, Psychology, Sociology, CARS), by MCAT section, by AAMC content category and by difficulty.
- Explanations for **every answer choice** on most questions, plus a short summary of the key reasoning.
- Confidence-aware spaced repetition, relearning, undo, saved-for-later, notes, error causes.
- Memory upgrades: **desired retention** (80–95%) rescales every interval; optional interval fuzz; a miss is offered again after about ten minutes ("try missed again" banner) as well as tomorrow; leeches auto-suspend.
- Anki-style tools: suspend, bury, tags (with filters), a card **Browse** tab with sorting, bulk actions, forget, set due date and per-card history, **custom study** (review ahead, forgotten recently, cram without touching the schedule), interval preview on rating buttons, day-rollover hour, daily review limit, new-question order.
- **Permanent question IDs.** History is filed under each question's ID. Import an edited question again (same ID, or the same wording with at most one choice changed) and it updates that question and keeps its history.
- **Pictures** in explanations: the concept, then the bigger picture. They come from Wikimedia Commons, are stored in the page, and keep their own licences (listed with authors in Settings).
- A **Notes** page: every note with its question and answer.
- Four flag colours, suspend from any question, and a Browse search in Anki's style (`is:due subject:bio "cell cycle" -is:new`).
- Export everything, or history and daily totals as spreadsheets.
- About 1,600 original questions; roughly 250 sit in passage sets with tables and experiments, in the style of the current exam.
- Section simulations (59 questions / 95 min, CARS 53 / 90 min) with flag-and-review, plus a **full-length exam** that runs all four sections in order and gives a rough score estimate (not the AAMC scale).
- An equation and constant sheet in Practice (the real exam does not provide one).
- **Stats** in four parts (Overview, Accuracy, Reviews, Habits) for any range and subject: accuracy over time and against the period before, by difficulty, rating, speed and AAMC category, true retention, reviews to come, pace to the exam, and study habits. Every chart has its numbers in a table. Also progress by subject, where your answering time goes, misses you turned around, time per question over time, and a daily goal.
- **Save button** at the top. Everything also saves by itself.
- **Settings** for the whole app: text size, colour, text style, opening screen, week start, how you answer (rating, shuffle, clock, topic, pictures, reasons, time target), and what you study (subjects, repeats, longest gap, quick-set size, daily goal).
- Study plan, CARS daily log, Anki cloze export, weak-area focus, final-week mode.
- Import your own banks (CSV, TSV, JSON) and optional local AI (Ollama, LM Studio or Magnitude) that can write extra questions.

## Saving and recovery
Progress is kept in several independent places, so no single failure loses it:
- **Browser/app storage**, written on every change, plus a second mirror in IndexedDB. A damaged or wiped copy is recovered from the other on launch, and the damaged text is kept for download.
- **Dated copies** (14 days) and a **safety copy before anything destructive** (reset, restore, forget, deleting questions, taking over another device's data). All restorable from the Bank tab.
- **claude.ai account** (hosted copy): compressed and split to fit the 256 KB document limit, previous version kept. Devices that changed separately are merged, not overwritten.
- **Mac app**: `progress.json` (and `.prev`), daily `backups/` (30 days) and safety files, written atomically. **File → Export everything** for a copy outside the app.
- Unfinished sessions can be resumed; timers pause while closed.

No software can promise data survives everything: if a computer is lost or its disk fails, only a copy stored elsewhere helps. **Export a backup now and then** and keep it in iCloud, Google Drive or email. Do not change `appId` or `productName` in `app/package.json`: the Mac data folder depends on them.

When merging two devices that both changed, something deleted on one (a flag, a tag) can come back.

## Layout
- `index.html` — the whole app.
- `data/*.py` — authoring sources for the question sets (`oc.py`, `genchem.py`, `bc.py`, `biology.py`, `phy.py`, `psy.py`, `soc.py`, `cars2.py`, and round 6: `bio2/3.py`, `bc2/3.py`, `genchem2/3.py`, `oc2/3.py`, `phy2/3.py`, `*p.py` (passage sets), `cars3/4/5.py`, round 7 `bio4`, `phy4`, `genchem4`, `oc4`, and `fix7.py` (content corrections), …) and the `inject*.py` scripts (`python3 data/inject6.py <module> …`) that wrote them into `index.html`.
- `app/` — Electron wrapper for the Mac app (`npm install && npm run dist` inside `app/`). The app needs macOS 13 or newer. The build signs the app for free ("ad-hoc"); off a Mac that needs `rcodesign` (`cargo install apple-codesign`). It is not notarised by Apple, so the first open is blocked until you choose System Settings → Privacy & Security → Open Anyway. If macOS says the app is "damaged" instead, run `xattr -cr "/Applications/MCAT QBank.app"` then `codesign --force --deep --sign - "/Applications/MCAT QBank.app"`.
- `tests/` — Playwright scripts, run with `sh tests/run.sh` (or `sh tests/run.sh <name>`) (each prints JSON and `errs:[]` when clean). `stress.js` (large state, rapid input, bulk and hostile imports), `layout.js` (no overflow from 320 px up), `wide.js` (full screen is filled), `daily.js` (sleep, timed blocks, coming back to your place) and `autosave.js` (resume, corruption, storage full), `fixes.js` (audit regressions), `data_safety.js` (round trips, damage, wipes, device sync) exit non-zero on failure. The Mac-app checks run under Electron: `xvfb-run -a node tests/electron.js` and `tests/electron_crash.js`, `tests/electron_safety.js`.

## Question format
`{id, section, subj, topic, cat, lvl, passage?, q, choices[4], answer, why, ex[4]}` where `subj` is one of `BIO BC GC OC PHY PSY SOC CARS`, `lvl` is 1–3, `cat` is an AAMC category such as `1A`, and `ex[i]` explains choice `i`.

## Sources and licensing notes
Questions are written from general subject knowledge organised by the public AAMC *What's on the MCAT Exam* outline.
OpenStax textbooks (CC BY-NC-SA 4.0) and Khan Academy (CC BY-NC-SA) are good free references for checking facts; nothing is copied from them.
Keep this project non-commercial and do not add copyrighted question text.

## Upgrading and adding features without losing anything
Open a Claude Code session on this repository and say what you want. When it is done:
1. File → Export everything (a copy of your own, just in case).
2. Quit the app, unzip the new one, drag it to Applications and choose Replace.
3. Open it. It says what came across: studied questions, history, notes, your own questions, flags, scores.

Why this is safe: the app holds only the program and the built-in questions. Everything you make is in a separate folder (`~/Library/Application Support/mcat-qbank`) that replacing the app does not touch.
- Progress is filed under each question's permanent ID, so questions can be corrected or added without moving your history. A removed or reused ID fails the tests.
- Before a new version first uses your data it copies it. The copy is in Settings and the Bank tab.
- New versions only add to what is saved. Going back to an older version and forward again keeps the parts it did not know.
- `tests/upgrade.js` opens real saves from older versions and compares every field. `tests/keep_everything.js`, `tests/data_safety.js`, `tests/audit_fixes.js` and `tests/electron_data.js` cover crashes, a full disk, damaged files, two windows and two devices.
- To add questions to your own bank later, import the file again under the same bank name. Changed questions update in place, new ones are added, and your own edits stay unless the file changed that question too.

With the web copy on more than one device, reload every device after an update.
