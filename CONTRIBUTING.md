# Contributing

Thanks for your interest in `@miragon/bpmnlint-plugin-rules`! Contributions of all kinds are welcome —
bug reports, rule ideas, docs and code.

## External contributions

We're currently not accepting pull requests from outside the team. We don't have the resources to fully review and validate external contributions, so we can't guarantee that a merged change keeps the project free of bugs, free of security vulnerabilities or malicious code, and consistent with requirements that make sense for it. Pull requests opened by external contributors will be closed.

If you've found a bug or have an idea, please [open an issue](https://github.com/Miragon/bpmnlint-rules/issues/new) instead. We read every one, and it's the best way to get something onto our radar.

## Getting started

```bash
git clone https://github.com/Miragon/bpmnlint-rules.git
cd bpmnlint-rules
npm ci
npm test
```

This is a single-package TypeScript library, built with [tsup](https://tsup.egoist.dev/) and
tested with [Vitest](https://vitest.dev/). Node >= 24 is required.

## Scripts (the quality gate)

```bash
npm run typecheck     # tsc, no emit
npm run lint          # Oxlint, type-aware
npm run format:check  # Prettier, check only (npm run format to write)
npm run knip          # knip: unused files, dependencies and exports, then again without the tests
npm run lint:deps     # dependency-cruiser architecture check
npm test              # rule specs (Vitest, driving bpmnlint's RuleTester)
npm run build         # tsup build into dist/ (ESM + CJS + d.ts)
npm run bench         # build, then time every rule on its own against a large synthetic model
npm run test:distro   # pack + install the tarball, then drive the bpmnlint CLI + resolver (require + import)
```

All of these run in CI on Node 26 (`.nvmrc`) for every push and pull request. Run them locally before
opening a PR — the "Before opening a PR" section below is the exact sequence.

## How the package is laid out

```
src/rules/common/       the bpmnlint built-in rules (structural base) — static-import glue
src/rules/camunda-7/    the camunda-compat C7 engine layer — static-import glue
src/rules/camunda-8/    the camunda-compat C8 engine layer — static-import glue
src/rules/miragon/      the ONLY folder whose rule source we author (one folder <rule>/index.ts
                        per rule, next to its own helpers) + index
src/core/               the bpmnlint contract — a leaf: config + moddle types, defineRule,
                        SeverityPolicy (rule kind -> layer severity)
src/toolkit/            BPMN knowledge rules reuse: diagram/, geometry/, naming/ (public namespaces,
                        classes + utils/), engine/ (Camunda engine facts, internal)
src/resolver/           BundledResolver: merges every folder's resolver entries
src/config/             EngineConfig: getDefaultLintConfig / getRulesForEngine
src/presets/            ready-to-use recommended-for-modeling / -for-automation / all configs
test/                   RuleTester specs, the resolver integration + sync specs, and fixtures
test/skills/            checks every skill folder is a valid Agent Skill (name, description)
test/fixtures/rules/    valid.bpmn / invalid.bpmn pairs per rule (rendered to the docs SVGs)
test/bench/             the per-rule benchmark: synthetic model, target times, the benchmark itself
test/guardrails/        our own Oxlint rules, and the proof that every architecture and lint rule fires
                        on its planted violation
test/fixtures/guardrails/ those planted violations, laid out like src/; tsc, Vitest and knip skip them
docs/rules/             one documentation page per rule
skills/                 the agent skills built on the rules (style guide, layout), shipped in the npm
                        package; also the Claude Code plugin (manifest in skills/.claude-plugin/)
```

Only `src/rules/miragon/` holds rule source we author; `common`, `camunda-7` and `camunda-8` just
enumerate upstream rule modules (bpmnlint / camunda-compat) and map them to resolver cache keys —
`test/rules/camunda-sync.spec.ts` (and `bpmnlint-sync.spec.ts`) fail the build if an upstream bump adds or renames one.

The layers are enforced by `npm run lint:deps` (`.dependency-cruiser.cjs`). These boundaries matter
more than they look:

- **A rule may never import another rule.** bpmnlint resolves and instantiates every rule
  independently, so a rule-to-rule import would make one rule's behaviour depend on another's
  internals — invisible from `.bpmnlintrc`. Reusable logic goes in `src/toolkit/`. A rule
  (`src/rules/miragon/<rule>/`) may import its own folder, and nothing else may.
- **`src/core/` and `src/toolkit/` never import upwards.** `core/` imports nothing, `toolkit/` only
  `core/` and itself, and `toolkit/geometry/` is pure math with no BPMN. The helpers work over
  geometry and moddle data only. That is what makes them testable without a linter around them.
  A rule folder's helpers are private to it; everyone else goes through its `index.ts`.
- **A rule imports only `core/`, `toolkit/` and its own folder.** `toolkit/naming/` and
  `toolkit/engine/` stand alone; only `toolkit/diagram/` builds on its siblings.
- **`config/`, `presets/` and `resolver/` never import each other.** They compose the rule sets'
  `index.ts` over `core/`. The three upstream rule sets import nothing from `src/` but `core/`.
- **No Node built-ins in `src/`.** The rules also run inside a modeler. For the same reason bpmnlint,
  camunda-compat and the moddle descriptors enter only through the upstream rule sets and
  `resolver/`; `bpmnlint-utils` is fine everywhere but in the two leaves, `core/` and
  `toolkit/geometry/`, which import no package at all.

**A new guardrail comes with its proof.** Every rule in `.dependency-cruiser.cjs` has a file under
`test/fixtures/guardrails/layers/` that breaks it, and `test/guardrails/layers.spec.ts` fails when a rule
has none or no longer fires. The same holds for every rule named in `.oxlintrc.json`, with
`test/fixtures/guardrails/lint/` and `test/guardrails/lint-rules-fire.spec.ts`. An exception gets a
fixture that must stay clean.

**Where a helper lives.** Ask whether the code can be named, explained and unit-tested without
mentioning a specific rule. If yes, it is BPMN knowledge and goes to `src/toolkit/` — even with a
single rule using it today (`ExecutionEngine`, `SavePointFlag`). If it only makes sense in one rule's
terms — its options, defaults, messages or decision policy (`SavePointPolicy`, `SavePointLocator`) —
it stays next to that rule, in its folder (`src/rules/miragon/<rule>/index.ts` plus its helper
classes, imported directly, no barrel). The build emits each rule at
`dist/rules/miragon/<rule>.{js,cjs}`. Barrels exist only for the public `naming`, `diagram` and
`geometry` namespaces (`src/index.ts`).

One convention is enforced by `npm run lint` instead: **classes first.** Behaviour lives in
classes (one per file); pure helpers go to a `utils/` folder. Oxlint rejects a second class in a file
and a top-level function anywhere else in `src/`, also as a default export or inside a module-level
object or array (`encapsulation/no-free-function` in `test/guardrails/oxlint-plugin-encapsulation.mjs`). Constants,
types and re-exports need no class, and tests may use free functions.

The lint config also keeps `src/` small, closed and deterministic:

- **Limits.** Complexity 10, nesting depth 3, 4 parameters, 40 lines per function and 250 per file,
  blank lines and comments not counted. Split the code, do not raise the limit.
- **No shared state.** Every linter shares what a module or a static field holds. So no `let`, no
  writable static field and no writable `Map` or `Set` there, and an exported object, array or
  collection is closed with `as const`, a readonly type or `Object.freeze`. An array or object that
  stays inside its module is not checked: do not write to it.
- **No console, clock, randomness, locale or `process`.** The same diagram gives the same findings,
  in Node and in a modeler.

Lint rules live in `.oxlintrc.json`, exceptions as well: inline `eslint-disable` or `oxlint-disable`
comments in `src/` and `test/` fail `test/guardrails/no-lint-suppressions.spec.ts`.

`npm run knip` covers what dependency-cruiser structurally cannot: it finds a module or an
export that nobody but its own test uses, and unused dependencies in `package.json`.

## Writing a new rule

1. **Rule file.** Add `src/rules/miragon/<name>/index.ts`: a class implementing `Rule`
   (`check(node, reporter)`, see bpmnlint's
   [plugin docs](https://github.com/bpmn-io/bpmnlint/blob/main/docs/plugins/README.md)), or extending
   `PlaneRule` for a rule that decides on DI coordinates. The file's only export is
   `export default defineRule({ ruleName: '<name>', kind }, <Class>)` — the factory bpmnlint calls,
   carrying the declaration as properties, because a second export would break the bare
   `module.exports = factory` shape bpmnlint's classic resolver needs. Logic that other rules
   can reuse goes in `src/toolkit/` (typed against `ModdleElement`/`Reporter` from `src/core/moddle.ts`);
   helper classes only this rule needs sit next to `index.ts` in the rule's folder.
2. **Spec + fixtures.** Add `test/rules/<name>.spec.ts` using `bpmnlint`'s `RuleTester`, and a
   `test/fixtures/rules/<name>/{valid,invalid}.bpmn` pair (the SVGs in the docs are rendered from
   them by `npm run docs:examples`). Cover both sides: every exclusion the rule makes (a shape it
   deliberately ignores, a case it deliberately allows) needs a valid case whose geometry would
   otherwise trip it — otherwise the exclusion is untested and the next refactor silently drops it.
   Add the pair to `test/rules/examples.spec.ts` so the docs picture stays honest. The pair is also
   held to a wider bar by `test/rules/fixtures-self-lint.spec.ts` (self-enrolling from the folder):
   linted through `bpmnlint:recommended` + `plugin:@miragon/rules/strict`, `valid.bpmn` must be clean
   against **every** rule (a complete, labeled process on the `<typePrefix>_<camelCase>` id
   convention), and `invalid.bpmn` may carry only its one intentional defect — nothing flagged on any
   other element. A model that is "valid" only w.r.t. its own rule is a docs example that quietly
   teaches broken modeling.
3. **Docs page.** Add `docs/rules/<name>.md` explaining what the rule catches, why it matters, and
   the valid/invalid example pair, and a row in the README's rules table.
   `test/rules/completeness.spec.ts` fails while a rule folder has no registration, spec, example
   pair, docs page or README row.
4. **Wire it in.** Import the factory in `src/rules/miragon/index.ts` and add it to
   `ruleFactoriesByName` as `[<factory>.ruleName]: <factory>` — `miragonRuleFactories`,
   `resolverEntries` and the `MiragonRuleName` type pick it up automatically, and the bundled
   resolver with it.
5. **Severity.** Declare the rule's `kind` next to its `ruleName`; `SEVERITY_BY_KIND` in
   `src/core/SeverityPolicy.ts` turns it into its severity in every layer: `error` in `miragonStrict`,
   `warn` in `miragonRecommendedForAutomation`, and in `miragonRecommendedForModeling` `off` unless it
   is a non-blocking `layout-hint` safe on hand-drawn diagrams, which ships at `warn`. The two
   `recommended-for-*` layers stay non-blocking (only `strict` is `error`; the one exception is
   `exclusive-gateway-marker-visible`, `error` in the modeling layer because a gateway without its
   marker is misdrawn), and the modeling layer must
   never block a modeler on execution-only conventions; consumers opt in via
   `plugin:@miragon/rules/strict`, the automation layer, or per rule.
6. **Target time.** Add the rule to `targetTimeMsAt5000Nodes` in `test/bench/targets.ts`. It is
   keyed by `MiragonRuleName`, so `npm run typecheck` fails as soon as a wired-in rule has no
   target. The default is 50 ms; go higher only with a measured reason from the `npm run bench`
   table. See [The benchmark](#the-benchmark).

### The benchmark

`npm run bench` builds the package and lints a synthetic model of 500, 2,000 and 5,000 flow nodes
(`test/bench/large-model.ts`, the generator from
[Miragon/bpmn-modeler#1572](https://github.com/Miragon/bpmn-modeler/issues/1572)) through every rule
on its own, then prints the median times as one table. The rules run on a modeler's main thread
after every edit, so a slow rule is a visible lag. A Miragon rule fails the benchmark when it

- **has no target time** in `test/bench/targets.ts`,
- **exceeds its target time** at 5,000 flow nodes, or
- **scales worse than linear**: the 5,000-node time divided by the 500-node time must stay
  below 30. A linear rule lands near 10, a quadratic one near 100. The spread is wide on purpose:
  some CI runners make every rule up to 1.8× slower per element on the largest model, which a
  narrower step could not tell apart from a quadratic rule.

The target times are loose because shared CI runners are slow and noisy; the ratio is the check that
does not depend on the machine. The bundled upstream rules (`common`, `camunda-7`, `camunda-8`) are
measured and listed, not enforced: they cannot be fixed here.

### The bar for a new rule

- **Deterministic.** Decidable from the moddle tree or the DI coordinates. If it needs judgment,
  it is not a lint rule.
- **No false positives.** When in doubt, ship it as `warn`, or leave it out of the `recommended-for-*` layers.
- **Not already covered.** Check core bpmnlint and
  [`bpmnlint-plugin-camunda-compat`](https://github.com/camunda/bpmnlint-plugin-camunda-compat)
  first. Engine-compatibility rules are not this plugin's job.

## Ground rules

- **Conventional Commits.** Commit messages and PR titles follow
  [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`,
  `refactor:`, `test:`, `chore:`). Releases and the changelog are generated from them via
  [release-please](https://github.com/googleapis/release-please). Whether a change is breaking follows the
  [semantic versioning policy](#semantic-versioning-policy) below, not library intuition.
- **Exact dependency versions.** No `^`, no `~`. `.npmrc` sets `save-exact=true` and CI verifies
  it — a floating transitive bump must never be able to change what the rules catch.

## Semantic versioning policy

Only the two `recommended-for-*` layers are covered by semver. `strict` is Miragon's latest
opinion at `error` and may report more in any minor release.

| Change                                                                                          | Release   |
| ----------------------------------------------------------------------------------------------- | --------- |
| Adds an `error` finding under `recommended-for-*` (new rule at `error`, raised severity)        | **major** |
| Removes or renames a rule, preset or option; changes an option's meaning                        | **major** |
| Raises the minimum bpmnlint or Node version                                                     | **major** |
| New rule (`warn`/`off` in `recommended-for-*`, `error` in `strict`)                             | minor     |
| A rule detects more, or a default gets stricter, reported only at `warn` in `recommended-for-*` | minor     |
| Anything that only changes what `strict` reports                                                | minor     |
| Fixes a false positive, lowers a severity, docs, performance                                    | patch     |

Rules enabled at `error` in a consumer's own config follow `strict`: their detection may widen in
a minor. Rules from bundled upstream layers (`bpmnlint:recommended`, `bpmnlint-plugin-camunda-compat`)
follow upstream; a bump that changes what `recommended-for-*` reports is reviewed by hand.

Promotions — a rule raised to `error` in a `recommended-for-*` layer — are collected and shipped
together in a planned major. Each minor's changelog lists the rules queued for the next one.

## Before opening a PR

```bash
npm run typecheck
npm run lint
npm run format:check
npm run knip
npm run lint:deps
npm test
npm run build
npm run bench
npm run test:distro
```

## The release flow

Releases are automated with release-please:

1. Merge PRs with Conventional-Commit titles into `main`.
2. release-please opens (and keeps updating) a release PR that bumps the version and the
   `CHANGELOG.md` from the accumulated commits.
3. Merging that release PR tags the release and triggers the publish job, which publishes to npm
   using OIDC trusted publishing (tokenless, with provenance). No manual `npm publish` and no
   `NPM_TOKEN` are involved.

### Betas

To try a change in a real project before it is released, publish a beta: run the **Release**
workflow manually on a `beta/*` branch and give a `beta_version` such as `0.12.0-beta.0` (the
version the change will be released as, plus `-beta.N`). It lands on npm under the `beta` dist-tag
with provenance. Nothing is committed, tagged or released, and `latest` stays where it is. A
published version can never be overwritten or reused, so the next one is `-beta.1`. Add `dry_run`
to rehearse the publish. Consumers pin the exact version
(`npm i -D @miragon/bpmnlint-plugin-rules@0.12.0-beta.0`).

## Reporting bugs

Use the GitHub issue templates. For a false positive or a missed defect, attaching the `.bpmn`
file is by far the fastest path to a fix — the rules are geometric, so the coordinates _are_ the
bug report.
