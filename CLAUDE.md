# MCAT QBank
Saved progress exists only on the user's device, so a change that loses it cannot be undone.

## Check your own work
- CI runs `sh tests/run.sh` and `sh tests/run.sh mac` on every pull request. `/verify` is the by-hand check.
- Only `fixes`, `identity`, `answer_length`, `long_use`, `endless`, `subject_tab`, `anki`, `autosave`, `data_safety`, `layout`, `stress` and the Electron ones fail on wrong behaviour. The others only fail on page errors: read their printed values, or add an assertion.
- Changed one behaviour: `sh tests/run.sh <the matching test names>`.
- Before delivering a code change: `sh tests/run.sh` once; `sh tests/run.sh mac` only if `app/` or saving changed.
- Question or wording edit: `sh tests/run.sh fixes` only. No Mac build.
- Saving, loading, backup or sync change: also run `data_safety`, `autosave`, and `mac`.

## Delivering
- Rebuild Mac zips and republish the hosted page only when the change is being shipped, because both are slow.
- Hosted page: https://claude.ai/artifact/4CdsVMGP9es2aLKvGqVxmS (read it before replacing it).
- Keep `appId` and `productName` as they are, because saved progress is filed under them (`tests/identity.js` checks).
- Write questions from scratch. UWorld and AAMC text is copyrighted.

## Content
- Science questions: one right answer, per-choice reasons, no "choice B" or "previous question" (order is shuffled).
- Keep the right answer from being the longest choice, or it can be guessed by length (`tests/answer_length.js` checks). New psych or soc questions only if asked.
