#!/bin/sh
# tools/release.sh — the mandatory pre-push gate for Tunes (see DESIGN.md, "Release process").
#
#   tools/release.sh                run every suite in WebKit and in Chromium; on success stamp this commit as releasable
#   tools/release.sh --install-hook install .git/hooks/pre-push, which refuses to push a commit without a passing stamp
#   tools/release.sh --quick        lint + regressions only (never counts as a release)
#
# Needs Node and Playwright (set PW_DIR to the folder whose node_modules has playwright; default /workspace/tunes-debug).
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
PORT=${PORT:-8391}; export PORT
export REPO="$ROOT" OUT="${OUT:-$ROOT/tests/out/}"; mkdir -p "$OUT"
LOGS=$(mktemp -d); TMP=$(mktemp -d); export SITE_WD="$TMP/"; ln -s "$ROOT" "$TMP/site"
node tests/serve.mjs "$TMP/site" "$PORT" >/dev/null 2>&1 & SP=$!
trap 'kill $SP 2>/dev/null; rm -rf "$TMP"' EXIT
sleep 1
FAILED=""; PASSED=0
step() { # name, engine, command...
  n="$1"; e="$2"; shift 2
  if [ "$e" = "chromium" ]; then FORCE_ENGINE=chromium; else FORCE_ENGINE=webkit; fi; export FORCE_ENGINE
  printf '%-34s' "$n [$e]"
  if timeout 900 "$@" > "$LOGS/$n-$e.log" 2>&1; then echo ok; PASSED=$((PASSED+1)); else echo FAILED; FAILED="$FAILED '$n/$e'"; tail -12 "$LOGS/$n-$e.log" | sed 's/^/      /'; cp "$LOGS/$n-$e.log" "$OUT/FAILED-$(echo "$n" | tr ' ' '_')-$e.log" 2>/dev/null; fi
}
echo "== Tunes release gate: $(git rev-parse --short HEAD) =="
if [ -n "$(git status --porcelain | grep -v 'tests/out/')" ]; then echo "working tree is not clean: commit first"; git status --short | head; exit 2; fi
step "raw-fetch lint"        webkit   node tests/lint10.mjs
step "regression corpus"     chromium node tests/regressions/run.mjs chromium
step "regression corpus"     webkit   node tests/regressions/run.mjs webkit
if [ "$QUICK" = 0 ]; then
for E in webkit chromium; do
  step "iPhone 17 fill (no letterbox)" $E node tests/fit11.mjs $E
  step "performance budget" $E node tests/perf12.mjs $E --budget
  step "artist network corpus" $E node tests/artist10.mjs $E
  step "context menu"          $E node tests/menu10.mjs $E
  step "stuck-state sweep"     $E node tests/sweep10.mjs $E
  step "layout + audio"        $E node tests/suites/layout.mjs
  step "motion"                $E node tests/suites/motion.mjs
  step "sheets + gestures"     $E node tests/suites/sheets.mjs
  step "pipeline + onboarding" $E node tests/suites/pipeline.mjs all $E
  step "identify + lyrics"     $E node tests/suites/identify.mjs
done
step "upgrade chain (library kept)" webkit node tests/suites/upgrade.mjs
step "now playing"           webkit   node tests/suites/nowplaying.mjs
fi
echo
if [ -n "$FAILED" ]; then echo "RELEASE GATE FAILED: $FAILED"; echo "logs: $LOGS"; rm -f "$(git rev-parse --git-dir)/release-ok"; exit 1; fi
if [ "$QUICK" = 1 ]; then echo "quick run passed ($PASSED steps). Not a release: run without --quick."; exit 0; fi
git rev-parse 'HEAD^{tree}' > "$(git rev-parse --git-dir)/release-ok"
echo "RELEASE GATE PASSED ($PASSED steps in WebKit and Chromium). Commit $(git rev-parse --short HEAD) may be pushed."
