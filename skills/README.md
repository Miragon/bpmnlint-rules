# bpmnlint-rules agent skills

Write your team's BPMN conventions down once and enforce them everywhere. `build-bpmn-styleguide`
interviews you and writes a `BPMN_STYLE_GUIDE.md`: a handbook people can read, with YAML annotations that
tools can parse. It also writes a `.bpmnlintrc` for the rules bpmnlint can check, built on
[`@miragon/bpmnlint-plugin-rules`](https://github.com/Miragon/bpmnlint-rules). The modeler, CI and
[`@miragon/bpmn-cli`](https://github.com/Miragon/bpmn-cli) then all read the same conventions.
`validate-bpmn-style` checks models against the whole guide. That includes the conventions only
judgement can check, such as whether a task name is verb + noun. `verify-model-visually` and
`fix-model-layout` review and repair the drawing itself: bpmnlint's layout rules plus a look at the
rendered image.

## Installation

The skills ship in two ways, with the same files.

### In the npm package, for any agent

Every version of `@miragon/bpmnlint-plugin-rules` carries the skills written for its rules, in
`node_modules/@miragon/bpmnlint-plugin-rules/skills/<name>/SKILL.md`:

```bash
npm install --save-dev --save-exact @miragon/bpmnlint-plugin-rules bpmnlint
```

Copy or link the skill folders into the skills folder your agent reads, for example
`.claude/skills/` or `.agents/skills/`. Take them all: `bpmn-styleguide-validator` runs
`validate-bpmn-style` from the folder next to it. A tool such as
[skills-npm](https://github.com/antfu/skills-npm) can do that for you. The skills then move with
the version you pin.

### As a Claude Code plugin

From the Miragon marketplace:

```bash
/plugin marketplace add Miragon/skills
/plugin install bpmnlint-rules@miragon-agent-skills
```

Or straight from this repository:

```bash
/plugin marketplace add Miragon/bpmnlint-rules
/plugin install bpmnlint-rules@miragon-bpmnlint
```

The generated `.bpmnlintrc` needs the linter in the project, installed as above.

## Included skills

| Skill                       | Description                                                                                                                                                                 |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `build-bpmn-styleguide`     | Interactively create a `BPMN_STYLE_GUIDE.md` with team conventions for naming, IDs, layout and engine special cases, plus the matching `.bpmnlintrc`.                       |
| `validate-bpmn-style`       | Check BPMN files against `BPMN_STYLE_GUIDE.md`: bpmnlint for the mapped rules, regex or judgement for the rest. Reports each violation with the convention it breaks.       |
| `bpmn-styleguide-validator` | Run `validate-bpmn-style` in a context of its own, so XML parsing and rule-by-rule judgement stay out of the main conversation, or fan it out over many files, one per run. |
| `verify-model-visually`     | Review a model's drawing: `npx bpmnlint` for geometry, then the rendered image (`bpmn-to-image`) for layout that needs judgement. Reports a combined, located verdict.      |
| `fix-model-layout`          | Fix what bpmnlint or `verify-model-visually` found, in the diagram only. Uses the bpmn CLI's format commands when available; a full redraw only with approval.              |

In Claude Code:

```
/bpmnlint-rules:build-bpmn-styleguide
/bpmnlint-rules:validate-bpmn-style [path/to/file.bpmn]
/bpmnlint-rules:bpmn-styleguide-validator [path/to/file.bpmn ...]
/bpmnlint-rules:verify-model-visually [path/to/file.bpmn]
/bpmnlint-rules:fix-model-layout [path/to/file.bpmn]
```

Or describe what you need and the agent picks the skill. `bpmn-styleguide-validator` sets
`context: fork`, so Claude Code runs it in a subagent of its own.

## With bpmn-to-code

The guide doesn't depend on [bpmn-to-code](https://github.com/Miragon/bpmn-to-code). If you use it,
its `generate-rules-to-enforce-bpmn-styleguide` skill turns the guide's `pattern` rules into Kotlin tests
for `bpmn-to-code-testing`.

## Credits

Built and maintained by [Miragon](https://miragon.io/), a consultancy for process automation and software architecture. It builds on [bpmnlint](https://github.com/bpmn-io/bpmnlint) by [bpmn.io](https://bpmn.io/).

Looking for more? See [our other tools](https://miragon.io/tools/), or learn BPMN with your own processes in our [BPMN training](https://miragon.io/trainings/bpmn-training/) (in German).

## License

[MIT](../LICENSE) © Miragon GmbH
