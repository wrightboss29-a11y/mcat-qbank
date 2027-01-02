# MCAT QBank
Saved progress exists only on the user's device, so a change that loses it cannot be undone.

## Check your own work
- CI runs `sh tests/run.sh` and `sh tests/run.sh mac` on every pull request. `/verify` is the by-hand check.
- Only `fixes`, `identity`, `answer_length`, `bank_tool`, `long_use`, `endless`, `subject_tab`, `anki`, `autosave`, `data_safety`, `layout`, `wide`, `daily`, `stress`, `fsrs`, `decks`, `stats_cards`, `keys_looks`, `autosave_backup`, `study_flow`, `learns`, `card_tools`, `more_stats`, `past_tests`, `note_review` and the Electron ones fail on wrong behaviour. The others only fail on page errors: read their printed values, or add an assertion.
- Changed one behaviour: `sh tests/run.sh <the matching test names>`.
- Before delivering a code change: `sh tests/run.sh` once; `sh tests/run.sh mac` only if `app/` or saving changed.
- Question or wording edit: `sh tests/run.sh fixes` only. No Mac build.
- Saving, loading, backup or sync change: also run `data_safety`, `autosave`, and `mac`.

## Big jobs
- When a request holds a lot of work or many tasks, run a swarm (parallel subagents): Sonnet for the work, Opus 5.6 at high effort to check it and the whole build. Wright asked for this on 2026-12-28.

## Scheduling
- FSRS-6 (`fsrs`, `plan`, `apply` in `index.html`). `tests/fsrs.js` holds reference numbers from ts-fsrs: never edit those to make it pass.
- The first gap by rating is Wright's own table (`deckDefault`). In psychology and sociology a 5 on the first try means never again (`a.fin`), a 4 a month, a 3 two weeks.
- Settings of a subject are preferences named `PSY.ret`; read them with `deck(k)` only.

## Delivering
- Rebuild Mac zips and republish the hosted page only when the change is being shipped, because both are slow.
- Wright gets Mac download zips only (signed, `npm run dist`): no web version or loose .html update file unless asked.
- Hosted page: https://claude.ai/artifact/4CdsVMGP9es2aLKvGqVxmS (read it before replacing it).
- Keep `appId` and `productName` as they are, because saved progress is filed under them (`tests/identity.js` checks).
- Write questions from scratch. UWorld and AAMC text is copyrighted.

## Content
- Science questions: one right answer, per-choice reasons, no "choice B" or "previous question" (order is shuffled).
- Keep the right answer from being the longest choice, or it can be guessed by length (`tests/answer_length.js` checks). New psych or soc questions only if asked.
- To correct questions, use `node tests/lib/bank.js` (`split` to read them in batches, `apply` to write corrections); do not edit those long lines by hand.
- A weekly scheduled check puts its corrections on branch `claude/question-check` and logs them in `data/question-check.md`. Merge that branch before building a release.
- Pictures: real ones from Wikimedia Commons only, never drawn or generated. `PICS` holds each with author, licence and source; `PIC_OF` maps question ids to the concept picture, then a wider one (`tests/pictures.js` checks).

## Adding features without losing anyone's history
Wright keeps using the app while it changes, so every release must open the data the last one saved.
- Only add to what is saved. Do not rename, remove or change the meaning of a field, because old saves still use it.
- Do not delete or reuse a question id, because history is filed under it. Add new ids to `tests/fixtures/question-ids.txt`.
- If a release changes what is saved, first add a save made by the previous release to `tests/fixtures/`. `tests/upgrade.js` opens them all.
- For a release, bump `VERSION` in `index.html` and `version` in `app/package.json` together (`tests/identity.js` checks). The app copies the data before a new version first touches it.
- Give each new feature its own test in `tests/`. A test that reloads the page opens it with `require('./lib/serve')`, not `file://`.
