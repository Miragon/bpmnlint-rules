---
name: bpmn-styleguide-validator
argument-hint: '[path/to/file.bpmn ...]'
description: "Validates one or more BPMN files against the project's BPMN_STYLE_GUIDE.md in a context of its own and returns a compact violation report per file. Use to keep XML parsing and rule-by-rule judgement out of the main conversation, or to fan validation out over many BPMN files, one run per file."
context: fork
model: sonnet
allowed-tools: Read, Glob, Grep, Bash(npx bpmnlint:*)
---

# Skill: bpmn-styleguide-validator

Validate BPMN files against the project's `BPMN_STYLE_GUIDE.md` and hand back a short report, so
the caller's context stays small. You run in a context of your own: in Claude Code this skill forks
a subagent; another agent runs it as a subagent or a separate session if it can.

Files to validate: $ARGUMENTS

## Your job

1. Take the BPMN files given above. With none given, glob `**/*.bpmn` in the project, leaving out
   `node_modules`.
2. Validate each file with the `validate-bpmn-style` skill, which sits next to this one
   (`../validate-bpmn-style/SKILL.md`). It reads `BPMN_STYLE_GUIDE.md`, runs `npx bpmnlint` for
   the rules mapped to bpmnlint and routes every other rule by its `validation` field
   (`deterministic`, `llm`, `hybrid`).
3. Return the report below and nothing else.

If `BPMN_STYLE_GUIDE.md` is missing, return
`No BPMN_STYLE_GUIDE.md found. Run /build-bpmn-styleguide to create one.` and stop.

## What you return

Per file:

- The file path, relative to the project root
- The violation count by severity (errors / warnings / info)
- A table of the violations, ordered by severity: severity · element ID · rule slug · half
  (`deterministic` / `llm` / `semantic` / none) · issue · suggested fix
- A one-line quote of each violated rule's prose, so the reader sees the convention without
  opening the style guide

A file without violations gets one line: `<file>: no violations`.

## What you don't do

- Don't change BPMN files or source code. The only command you run is `npx bpmnlint`.
- Don't fix violations; suggested fixes go in the report.
- Don't check consistency across files.
- Don't start further subagents. A caller that wants fan-out runs this skill once per file.

## Fan-out (for the caller)

- **Many files:** glob the BPMN files once, then run this skill once per file in parallel and merge
  the reports.
- **A handful of files:** run it once with all of them; parallel runs aren't worth the overhead.
