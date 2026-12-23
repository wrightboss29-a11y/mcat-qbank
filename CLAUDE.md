# MCAT QBank
Single-file app (`index.html`), Electron wrapper in `app/`. User data lives in the browser and must never be lost.

## Check your own work
- Only `fixes`, `anki`, `autosave`, `data_safety`, `layout`, `stress` and the Electron ones fail on wrong behaviour. The others only fail on page errors: read their printed values, or add an assertion.
- Changed one behaviour: `sh tests/run.sh <the matching test names>`.
- Before delivering a code change: `sh tests/run.sh` once; `sh tests/run.sh mac` only if `app/` or saving changed.
- Question or wording edit: `sh tests/run.sh fixes` only. No Mac build.
- Saving, loading, backup or sync change: also run `data_safety`, `autosave`, and `mac`.

## Delivering
- Rebuild Mac zips and republish the hosted page only when the change is being shipped, not per edit.
- Hosted page: https://claude.ai/artifact/4CdsVMGP9es2aLKvGqVxmS (read it before replacing it).
- Never change `appId` or `productName`. No copied UWorld or AAMC question text.

## Content
- Science questions: one right answer, per-choice reasons, no "choice B" or "previous question" (order is shuffled).
- Do not let the right answer be the longest choice. New psych or soc questions only if asked.
