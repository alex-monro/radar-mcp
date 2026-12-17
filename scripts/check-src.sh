#!/usr/bin/env bash
# Fails if src/ breaks two rules from AGENTS.md. Run by .github/workflows/pr.yml.
#   1. Nothing in src/ prints to stdout: no process.stdout.write, and none of
#      the console calls that print there (https://nodejs.org/api/console.html):
#      log, info, debug, dir, dirxml, table, group, groupCollapsed, count,
#      timeLog and timeEnd. The server talks to the agent over stdout, so
#      they break it. console.error, warn, trace and assert go to stderr
#      and are fine.
#   2. src/findings/ imports only its own files: every import path starts
#      with ./ . That rules out packages, node: built-ins, ../scan/ and
#      ../tools/ in one go.
set -u

# A check that couldn't run is never a pass.
if [ ! -d src ]; then
  echo "No src/ folder here. Run this from the repo root: bash scripts/check-src.sh"
  exit 1
fi

found=0

# 1. Calls that print to stdout, skipping lines that are only a
#    comment. A line starting with /* or * is skipped only if it has no */ in
#    it, so code after a closed block comment is still checked. The name must
#    end there, so countReset and groupEnd, which print nothing, aren't caught.
stdout_calls='console\.(log|info|debug|dir|dirxml|table|group|groupCollapsed|count|timeLog|timeEnd)([^[:alnum:]_]|$)|process\.stdout\.write'
hits=$(grep -rnE "$stdout_calls" src | awk '{
  code = $0
  sub(/^[^:]+:[0-9]+:/, "", code)
  if (code ~ /^[[:space:]]*\/\//) next
  if (code ~ /^[[:space:]]*(\/\*|\*)/ && code !~ /\*\//) next
  print
}')
if [ -n "$hits" ]; then
  echo "Calls that print to stdout found in src/:"
  printf '%s\n' "$hits" | sed 's/^/  /'
  echo "AGENTS.md: these print to stdout and break the server. Use console.error."
  echo
  found=1
fi

# 2. Imports in src/findings/ that don't start with ./
q="[\"']"
spec="$q[^\"']+$q"
patterns=(
  "^[[:space:]]*(import|export)[^\"']*[[:space:]]from[[:space:]]*$spec" # import x from "y" / export x from "y"
  "^[[:space:]]*\}[[:space:]]*from[[:space:]]*$spec"                    # } from "y" (end of a multi-line import)
  "^[[:space:]]*import[[:space:]]*$spec"                                # import "y"
  "(^|[^.[:alnum:]_])import[[:space:]]*\([[:space:]]*$spec"             # import("y")
  "(^|[^.[:alnum:]_])require[[:space:]]*\([[:space:]]*$spec"            # require("y")
)

bad=""
if [ -d src/findings ]; then
  for pattern in "${patterns[@]}"; do
    while IFS= read -r hit; do
      [ -z "$hit" ] && continue
      path=$(printf '%s\n' "$hit" | sed -E "s/.*$q([^\"']+)$q\$/\1/")
      case "$path" in
        ./*) ;;
        *) bad="$bad$hit"$'\n' ;;
      esac
    done < <(grep -rnoE "$pattern" src/findings 2>/dev/null)
  done
fi

if [ -n "$bad" ]; then
  echo "src/findings/ imports something outside itself:"
  printf '%s' "$bad" | sort -u | sed 's/^/  /'
  echo "AGENTS.md: src/findings/ imports nothing. Only paths starting with ./ are allowed."
  echo
  found=1
fi

if [ "$found" -eq 1 ]; then
  exit 1
fi

echo "src/ follows the stdout and findings/ import rules."
