#!/bin/sh
# sh tests/run.sh           all browser tests, 4 at a time
# sh tests/run.sh fixes srs only those
# sh tests/run.sh mac       Electron checks (Linux, needs xvfb)
cd "$(dirname "$0")/.." || exit 1
# Noon local time: some tests backdate by minutes and failed just after midnight.
h=$(date -u +%H); export TZ="Etc/GMT$(printf %+d $((${h#0}-12)))"
out=$(mktemp -d)
T=$(command -v timeout || command -v gtimeout); T=${T:+$T 500}  # stock macOS has no timeout
if [ "$1" = mac ]; then
  [ -x app/node_modules/electron/dist/electron ] || node app/node_modules/electron/install.js  # newer Electron does not download itself on npm ci
  cp index.html app/index.html; names="electron electron_crash electron_safety electron_update electron_extras electron_data electron_loss electron_backup"; run="xvfb-run -a node"; jobs=1
else
  names=${*:-$(cd tests && ls *.js | grep -v '^electron' | sed 's/\.js$//')}; run=node; jobs=4
fi
# stress has a speed limit, so it runs alone after the others instead of sharing the CPU.
for batch in "$(printf '%s\n' $names | grep -vx stress)" "$(printf '%s\n' $names | grep -x stress)"; do
  printf '%s\n' $batch | grep . | xargs -P $jobs -I{} sh -c "$T $run tests/{}.js >$out/{}.out 2>&1 || echo FAIL >>$out/{}.out"
done
bad=0
for n in $names; do
  if tail -1 $out/$n.out | grep -q '^FAIL' || grep -q '"errs":\[[^]]' $out/$n.out; then bad=1; echo "FAIL $n"; tail -4 $out/$n.out | cut -c1-400; fi
done
rm -rf "$out"; [ $bad = 0 ] && echo "all passed"; exit $bad
