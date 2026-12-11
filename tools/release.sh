#!/bin/sh
# tools/release.sh — the mandatory pre-push gate for Tunes (see DESIGN.md, "Release process").
#
#   tools/release.sh                run every suite in WebKit and in Chromium; on success stamp this commit as releasable
#   tools/release.sh --install-hook install .git/hooks/pre-push, which refuses to push a commit without a passing stamp
#   tools/release.sh --quick        lint + regressions only (never counts as a release)
#
# Suites run in 5 parallel lanes, each with its own site folder and server port (suites re-point a "site" symlink,
# so lanes never share one). Timing-sensitive performance budgets run last, alone, so other lanes cannot skew them.
# Needs Node and Playwright (PW_DIR = folder whose node_modules has playwright; default /workspace/tunes-debug).
# Commit first, then run this: the stamp is the hash of HEAD's tree and the working tree must be clean.
set -u
ROOT=$(cd "$(dirname "$0")/.." && pwd)
cd "$ROOT"
if [ "${1:-}" = "--install-hook" ]; then
  H="$(git rev-parse --git-dir)/hooks/pre-push"
  cat > "$H" <<'HOOK'
#!/bin/sh
G=$(git rev-parse --git-dir)
T=$(git rev-parse 'HEAD^{tree}')
if [ -f "$G/release-ok" ] && [ "$(cat "$G/release-ok")" = "$T" ]; then exit 0; fi
echo "push refused: tools/release.sh has not passed for this exact commit. Run it, fix every failure, then push." >&2
exit 1
HOOK
  chmod +x "$H"; echo "installed $H"; exit 0
fi
QUICK=0; [ "${1:-}" = "--quick" ] && QUICK=1
BASEPORT=${PORT:-8391}
export REPO="$ROOT" OUT="${OUT:-$ROOT/tests/out/}"; mkdir -p "$OUT"
LOGS=$(mktemp -d); WORK=$(mktemp -d); PIDS=""
cleanup() { for p in $PIDS; do kill "$p" 2>/dev/null; done; rm -rf "$WORK"; }
trap cleanup EXIT
T0=$(date +%s)
echo "== Tunes release gate: $(git rev-parse --short HEAD) =="
if [ -n "$(git status --porcelain | grep -v 'tests/out/')" ]; then echo "working tree is not clean: commit first"; git status --short | head; exit 2; fi
# lane N: its own site folder and server port, then runs "name|engine|command" lines from stdin; results go to $LOGS/laneN.res
lane() {
  n="$1"; port=$((BASEPORT+n)); d="$WORK/l$n"; mkdir -p "$d"; ln -s "$ROOT" "$d/site"
  node tests/serve.mjs "$d/site" "$port" >/dev/null 2>&1 & sp=$!
  i=0; while [ $i -lt 50 ] && ! curl -sf -o /dev/null "http://localhost:$port/Musichere/"; do sleep .2; i=$((i+1)); done
  : > "$LOGS/lane$n.res"
  while IFS='|' read -r nm e cmd; do
    [ -z "$nm" ] && continue
    if [ "$e" = "chromium" ]; then fe=chromium; else fe=webkit; fi
    s=$(date +%s)
    if PORT=$port SITE_WD="$d/" FORCE_ENGINE=$fe timeout 900 sh -c "$cmd" > "$LOGS/$nm-$e.log" 2>&1; then r=ok; else r=FAILED; cp "$LOGS/$nm-$e.log" "$OUT/FAILED-$(echo "$nm" | tr ' ' '_')-$e.log" 2>/dev/null; fi
    echo "$r|$nm|$e|$(( $(date +%s)-s ))s" >> "$LOGS/lane$n.res"
  done
  kill $sp 2>/dev/null
}
printf '%s\n' "raw-fetch lint|webkit|node tests/lint10.mjs" "regression corpus|chromium|node tests/regressions/run.mjs chromium" "regression corpus|webkit|node tests/regressions/run.mjs webkit" | lane 0
cat "$LOGS/lane0.res" > "$LOGS/all.res"
if [ "$QUICK" = 0 ]; then
  printf '%s\n' "iPhone 17 fill (no letterbox)|webkit|node tests/fit11.mjs webkit" "artist network corpus|webkit|node tests/artist10.mjs webkit" "context menu|webkit|node tests/menu10.mjs webkit" "stuck-state sweep|webkit|node tests/sweep10.mjs webkit" "layout + audio|webkit|node tests/suites/layout.mjs" | lane 1 & PIDS="$PIDS $!"
  printf '%s\n' "pipeline + onboarding|webkit|node tests/suites/pipeline.mjs all webkit" "motion|webkit|node tests/suites/motion.mjs" "sheets + gestures|webkit|node tests/suites/sheets.mjs" "identify + lyrics|webkit|node tests/suites/identify.mjs" "clean screens + symbol buttons|webkit|node tests/clean13.mjs webkit" "Genius tab (fixtures)|webkit|node tests/genius14.mjs webkit" "media session + playback + drag reorder|webkit|node tests/grok15.mjs webkit" "touch response, scrubber, carousel, lyrics, gestures|webkit|node tests/grok16.mjs webkit" "iOS touch drag, sheet clip, carousel preload|webkit|node tests/grok16b.mjs webkit" "sheet vs drag, shuffle, repeat, tap latency|webkit|node tests/grok16c.mjs webkit" | lane 2 & PIDS="$PIDS $!"
  printf '%s\n' "iPhone 17 fill (no letterbox)|chromium|node tests/fit11.mjs chromium" "context menu|chromium|node tests/menu10.mjs chromium" "stuck-state sweep|chromium|node tests/sweep10.mjs chromium" "layout + audio|chromium|node tests/suites/layout.mjs" "artist network corpus|chromium|node tests/artist10.mjs chromium" | lane 3 & PIDS="$PIDS $!"
  printf '%s\n' "motion|chromium|node tests/suites/motion.mjs" "sheets + gestures|chromium|node tests/suites/sheets.mjs" "pipeline + onboarding|chromium|node tests/suites/pipeline.mjs all chromium" "identify + lyrics|chromium|node tests/suites/identify.mjs" "clean screens + symbol buttons|chromium|node tests/clean13.mjs chromium" "Genius tab (fixtures)|chromium|node tests/genius14.mjs chromium" "media session + playback + drag reorder|chromium|node tests/grok15.mjs chromium" "touch response, scrubber, carousel, lyrics, gestures|chromium|node tests/grok16.mjs chromium" "iOS touch drag, sheet clip, carousel preload|chromium|node tests/grok16b.mjs chromium" "sheet vs drag, shuffle, repeat, tap latency|chromium|node tests/grok16c.mjs chromium" | lane 4 & PIDS="$PIDS $!"
  printf '%s\n' "upgrade chain (library kept)|webkit|node tests/suites/upgrade.mjs" "now playing|webkit|node tests/suites/nowplaying.mjs" "song info live smoke (retries)|webkit|node tests/genius14-live.mjs webkit" | lane 5 & PIDS="$PIDS $!"
  wait
  PIDS=""
  cat "$LOGS"/lane[1-5].res >> "$LOGS/all.res"
  # performance budgets alone, after everything else has finished
  printf '%s\n' "performance budget|webkit|node tests/perf12.mjs webkit --budget" "performance budget|chromium|node tests/perf12.mjs chromium --budget" "battery idle-work budget|chromium|node tests/idle15.mjs --budget" "library scroll frame budget|chromium|node tests/scroll15.mjs --budget" | lane 6
  cat "$LOGS/lane6.res" >> "$LOGS/all.res"
fi
echo
FAILED=""; PASSED=0
while IFS='|' read -r r nm e t; do
  printf '%-34s %-7s %s\n' "$nm [$e]" "$r" "$t"
  if [ "$r" = ok ]; then PASSED=$((PASSED+1)); else FAILED="$FAILED '$nm/$e'"; tail -12 "$LOGS/$nm-$e.log" | sed 's/^/      /'; fi
done < "$LOGS/all.res"
echo "elapsed $(( $(date +%s)-T0 ))s"
if [ -n "$FAILED" ]; then echo "RELEASE GATE FAILED: $FAILED"; echo "logs: $LOGS"; rm -f "$(git rev-parse --git-dir)/release-ok"; exit 1; fi
if [ "$QUICK" = 1 ]; then echo "quick run passed ($PASSED steps). Not a release: run without --quick."; exit 0; fi
EXP=40; if [ "$PASSED" -lt "$EXP" ]; then echo "RELEASE GATE FAILED: only $PASSED of $EXP steps reported"; rm -f "$(git rev-parse --git-dir)/release-ok"; exit 1; fi
git rev-parse 'HEAD^{tree}' > "$(git rev-parse --git-dir)/release-ok"
echo "RELEASE GATE PASSED ($PASSED steps in WebKit and Chromium). Commit $(git rev-parse --short HEAD) may be pushed."
