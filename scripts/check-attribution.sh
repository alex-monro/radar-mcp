#!/usr/bin/env bash
# Reads text on stdin (commit messages, a pull request description) and fails
# if it carries agent attribution. Run by .github/workflows/attribution.yml.
# A Co-Authored-By line naming a person is fine. One naming an agent is not.
set -u

text=$(cat)
found=0

check() {
  local label=$1 pattern=$2
  local hits
  hits=$(printf '%s\n' "$text" | grep -inE -- "$pattern")
  if [ -n "$hits" ]; then
    echo "Agent attribution found ($label):"
    printf '%s\n' "$hits" | sed 's/^/  /'
    found=1
  fi
}

check "Co-Authored-By an agent" \
  '^[[:space:]]*co-authored-by:.*(anthropic|claude|openai|codex|copilot|cursor|gemini|devin|aider|\[bot\])'
check "Generated with an agent" \
  'generated (with|by).*(claude|anthropic|codex|openai|chatgpt|copilot|cursor|gemini|devin|aider)'
check "claude.ai link" 'claude\.ai/'
check "Claude-Session trailer" '^[[:space:]]*claude-session:'

if printf '%s\n' "$text" | grep -qF '🤖'; then
  echo "Agent attribution found (robot emoji)."
  found=1
fi

if [ "$found" -eq 1 ]; then
  echo
  echo "AGENTS.md: no agent attribution anywhere in git history."
  echo "Reword the commit (git commit --amend, or git rebase) or edit the"
  echo "pull request description, then push again."
  exit 1
fi

echo "No agent attribution found."
