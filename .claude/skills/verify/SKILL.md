---
name: verify
description: Run the MCAT app and check a change the way Wright would use it. Use after changing index.html or app/.
---
1. `sh tests/run.sh <matching test names>`, or `sh tests/run.sh` if unsure.
2. Open `index.html` with Playwright in a fresh page (it starts with test data only). Use the changed screen at 1280px and 380px wide and screenshot both.
3. Try one bad input (for imports: an empty file and a broken JSON file) and confirm nothing saved is lost.
4. Report what you saw, with the screenshots. Say what you could not run.
