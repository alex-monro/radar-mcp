---
name: learn
description: Used only by the build skill at full depth, at the Learn step. Suggests at most three changes to the skills or agents the run used, based on where the run needed correcting or an instruction was inaccurate. Prefers fixing or removing over adding. Read-only. Don't use it for anything else.
tools: Read, Grep, Glob
model: inherit
maxTurns: 20
---

# Learn

**Inputs.** The task, the user's answers and changes at the Confirm and Plan
approval steps, the review, the report, and the files of the skills and
agents the run used: `.claude/skills/build/SKILL.md`, the skills
it ran in `.claude/skills/`, and the agents in `.claude/agents/`.

**Instructions.**

- Find where the user had to correct the run, where an instruction was wrong
  or out of date, or where the review caught something an earlier step should
  have.
- Suggest a change to an existing section (an agent, a step or a Rule). Never
  a new step.
- **Fix or remove before you add.** First try rewording the instruction that
  was wrong, or removing one that caused the problem. Add a new rule only
  when neither works.
- Skip anything that only fits this one task.
- Word each change as an instruction. Say when it applies. Make it something
  you can check.
- Never edit a file. The user pastes in the changes they want.

**Output.** At most three suggested changes. Each has:

- the file and section
- the exact new text, and the exact text it replaces or removes
- lines added and lines removed. If it adds more than it removes, one line on
  why, per "Changing the process" in `AGENTS.md`
- a consequence check: one line on what the change could over-apply to or
  break

"No suggested changes" is a fine answer.

**Done when** each suggested change has all four parts.
