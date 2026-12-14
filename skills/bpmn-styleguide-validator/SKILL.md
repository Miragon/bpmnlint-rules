---
name: bpmn-styleguide-validator
argument-hint: '[path/to/file.bpmn ...]'
description: 'Runs validate-bpmn-style in a read-only context of its own and returns only a compact violation report per file. Use when checking many BPMN files against BPMN_STYLE_GUIDE.md (run it once per file in parallel) or when the XML and rule-by-rule judgement should stay out of the main conversation; for a quick check of one file use validate-bpmn-style.'
context: fork
agent: Explore
model: sonnet
allowed-tools: Read, Glob, Grep, Bash(npx bpmnlint:*)
---

# Skill: bpmn-styleguide-validator

Validate BPMN files against the project's `BPMN_STYLE_GUIDE.md` and hand back a short report, so
the caller's context stays small. You run in a context of your own: in Claude Code this skill forks
a read-only subagent; another agent runs it as a subagent or a separate session if it can.

Files to validate: $ARGUMENTS

## Your job

Follow the `validate-bpmn-style` skill, which sits next to this one
(`../validate-bpmn-style/SKILL.md`), for the files above. It picks the files when none are given,
reads `BPMN_STYLE_GUIDE.md` and says what to do when it is missing, runs `npx bpmnlint` for the
rules mapped to bpmnlint and routes every other rule by its `validation` field.

Then return the report below and nothing else.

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
