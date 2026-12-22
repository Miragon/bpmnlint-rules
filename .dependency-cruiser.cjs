/**
 * Architecture guardrail for the package's module graph.
 *
 * Layering (imports only ever point "down"):
 *   index / plugin        -> presets, config, resolver, rules, core, toolkit (public surface)
 *   config / presets / resolver -> the rule-set folders' index.ts + core     (compose layers)
 *   rules/miragon/<rule>  -> toolkit/, core/, its own folder         (a rule is a check over helpers)
 *   rules/{common,camunda-7,camunda-8} -> core/, upstream packages   (static-import glue)
 *   toolkit/diagram/      -> core/, other toolkit folders            (BPMN knowledge rules reuse)
 *   toolkit/{naming,engine}/ -> core/, its own folder
 *   toolkit/geometry/     -> (leaf)                                  (pure math, no BPMN)
 *   core/                 -> (leaf)                                  (the bpmnlint contract)
 *
 * The boundaries that matter:
 *  - A rule may never import another rule — bpmnlint resolves each independently; move
 *    rule-agnostic logic to toolkit/. A rule folder's index.ts (rules/miragon/<rule>/index.ts) is
 *    its only entry; the rest of the folder is private to it.
 *  - core/ and toolkit/ never reach up into rules/config/presets/resolver.
 *  - src/ runs in a modeler as well as in Node: no Node built-ins, and the bpmnlint runtime,
 *    camunda-compat and the moddle descriptors only in the glue folders and the resolver
 *    (`bpmnlint-utils` is free to use, except in the two leaves).
 *
 * test/guardrails/layers.spec.ts plants one violation per rule and proves that it fires. Modules
 * nobody imports are knip's job.
 */
module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      comment: 'Circular dependencies make the module graph hard to reason about.',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
    {
      name: 'core-is-a-leaf',
      comment: 'core/ is the bpmnlint contract every other folder builds on; it imports nothing.',
      severity: 'error',
      from: { path: '^src/core/' },
      to: { path: ['^src/', 'node_modules/'], pathNot: '^src/core/' },
    },
    {
      name: 'toolkit-not-upwards',
      comment: 'toolkit/ holds BPMN knowledge rules reuse; it may only build on core/ and itself.',
      severity: 'error',
      from: { path: '^src/toolkit/' },
      to: { path: '^src/', pathNot: '^src/(core|toolkit)/' },
    },
    {
      name: 'geometry-is-pure',
      comment: 'toolkit/geometry/ is pure math and must not depend on BPMN knowledge.',
      severity: 'error',
      from: { path: '^src/toolkit/geometry/' },
      to: { path: ['^src/', 'node_modules/'], pathNot: '^src/toolkit/geometry/' },
    },
    {
      name: 'no-rule-to-rule',
      comment:
        'Rules are resolved independently by bpmnlint. Share code through toolkit/, never another rule.',
      severity: 'error',
      from: {
        path: '^src/rules/miragon/([^/.]+)(\\.ts$|/)',
        pathNot: '^src/rules/miragon/index\\.ts$',
      },
      to: {
        path: '^src/rules/miragon/',
        pathNot: ['^src/rules/miragon/index\\.ts$', '^src/rules/miragon/$1(\\.ts$|/)'],
      },
    },
    {
      name: 'rule-folder-private',
      comment:
        "Only a rule's own folder may import its helpers; everyone else goes through index.ts.",
      severity: 'error',
      from: { pathNot: '^src/rules/miragon/[^/]+/' },
      to: { path: '^src/rules/miragon/[^/]+/', pathNot: '^src/rules/miragon/[^/]+/index\\.ts$' },
    },
    {
      name: 'rules-not-upwards',
      comment: 'A rule must not read config/presets/resolver — those are layers built ON rules.',
      severity: 'error',
      from: { path: '^src/rules/' },
      to: { path: '^src/(config|presets|resolver)/' },
    },
    {
      name: 'upstream-glue-only-core',
      comment: 'The upstream rule sets are static-import glue: from src/ they only need core/.',
      severity: 'error',
      from: { path: '^src/rules/(common|camunda-7|camunda-8)/' },
      to: { path: '^src/', pathNot: '^src/(core|rules/(common|camunda-7|camunda-8))/' },
    },
    {
      name: 'glue-sets-independent',
      comment: 'Each upstream rule set stands alone; config/ and resolver/ combine them.',
      severity: 'error',
      from: { path: '^src/rules/(common|camunda-7|camunda-8)/' },
      to: {
        path: '^src/rules/(common|camunda-7|camunda-8)/',
        pathNot: '^src/rules/$1/',
      },
    },
    {
      name: 'rule-only-toolkit-core',
      comment: 'A rule builds on core/, toolkit/ and its own folder, never on the package surface.',
      severity: 'error',
      from: { path: '^src/rules/miragon/[^/]+/' },
      to: { path: '^src/', pathNot: '^src/(core|toolkit|rules/miragon)/' },
    },
    {
      name: 'composing-only-rules-core',
      comment: "config/, presets/ and resolver/ compose the rule sets' index.ts over core/.",
      severity: 'error',
      from: { path: '^src/(config|presets|resolver)/' },
      to: {
        path: '^src/',
        pathNot: ['^src/(core|config|presets|resolver)/', '^src/rules/[^/]+/index\\.ts$'],
      },
    },
    {
      name: 'composing-independent',
      comment: 'config/, presets/ and resolver/ are alternatives to each other, not layers.',
      severity: 'error',
      from: { path: '^src/(config|presets|resolver)/' },
      to: { path: '^src/(config|presets|resolver)/', pathNot: '^src/$1/' },
    },
    {
      name: 'toolkit-siblings',
      comment: 'toolkit/naming/ and toolkit/engine/ stand alone; only diagram/ builds on siblings.',
      severity: 'error',
      from: { path: '^src/toolkit/(naming|engine)/' },
      to: { path: '^src/toolkit/', pathNot: '^src/toolkit/$1/' },
    },
    {
      name: 'no-node-builtins',
      comment: 'Rules also run in a modeler without Node, so src/ must not need its built-ins.',
      severity: 'error',
      from: { path: '^src/' },
      to: { dependencyTypes: ['core'] },
    },
    {
      name: 'bpmnlint-runtime-only-in-glue',
      comment:
        'Upstream rules, the bpmnlint runtime and moddle descriptors enter through the glue only.',
      severity: 'error',
      from: {
        path: '^src/',
        pathNot: '^src/(rules/(common|camunda-7|camunda-8)|resolver)/',
      },
      to: {
        path: 'node_modules/(bpmnlint|bpmnlint-plugin-camunda-compat|camunda-bpmn-moddle|zeebe-bpmn-moddle)/',
      },
    },
    {
      name: 'no-folder-cycle',
      comment: 'Two folders that import each other are one module in disguise.',
      severity: 'error',
      scope: 'folder',
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    exclude: { path: '^test/' },
  },
};
