#!/usr/bin/env bash
# Decode Tunes bug reports attached to GitHub issues (rickeyftw/Musichere).
# Usage: tools/read-bugs.sh [issue-number ...]   (no numbers = all open issues labelled "bug")
# Needs: gh (logged in), python3. Writes JSON files to ./bug-reports/
set -euo pipefail
REPO="rickeyftw/Musichere"
OUT="bug-reports"; mkdir -p "$OUT"
if [ "$#" -eq 0 ]; then
  set -- $(gh issue list -R "$REPO" --label bug --state open --limit 50 --json number --jq '.[].number')
fi
for n in "$@"; do
  gh issue view "$n" -R "$REPO" --json number,title,body,comments > "$OUT/.issue-$n.json"
  python3 - "$OUT" "$n" <<'PY'
import base64, gzip, json, re, sys
out, n = sys.argv[1], sys.argv[2]
d = json.load(open(f"{out}/.issue-{n}.json"))
texts = [d.get("body") or ""] + [c.get("body") or "" for c in d.get("comments", [])]
pat = re.compile(r"\x60\x60\x60(tunes-report|tunes-report-json)\s*\n([A-Za-z0-9+/=\s]+?)\n\x60\x60\x60")
found = 0
for t in texts:
    for kind, b64 in pat.findall(t):
        raw = base64.b64decode(re.sub(r"\s+", "", b64))
        data = json.loads(gzip.decompress(raw) if kind == "tunes-report" else raw)
        sid = data.get("sid") or (data.get("data") or {}).get("sid") or f"issue{n}-{found}"
        path = f"{out}/{sid}.json"
        json.dump(data, open(path, "w"), indent=1)
        dd = data.get("data", {})
        ctx = dd.get("context") or {}
        errs = dd.get("errors") or []
        print(f"#{n} {sid}: {path}  where={ctx.get('where') or dd.get('where')}  errors={len(errs)}  version={dd.get('version')}")
        found += 1
if not found:
    print(f"#{n}: no tunes-report block found (summary only: {d.get('title')})")
PY
  rm -f "$OUT/.issue-$n.json"
done
