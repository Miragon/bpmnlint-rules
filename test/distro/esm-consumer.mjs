/**
 * The ESM half of the distro smoke test. `smoke.cjs` copies this file into its throwaway consumer
 * project, next to the `bad.bpmn` and `good.bpmn` fixtures, and runs it there, so every import below
 * resolves from the installed tarball through Node's own ESM loader — no bundler to paper over an
 * extension-less deep import or a JSON import without an import attribute.
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

import { Linter } from 'bpmnlint';
import { createModdle } from 'bpmnlint/lib/testers/helper.js';
import { createBundledResolver, getDefaultLintConfig } from '@miragon/bpmnlint-plugin-rules';
import noGeneratedIds from '@miragon/bpmnlint-plugin-rules/rules/no-generated-ids';

const MIRAGON_STRICT = { extends: ['bpmnlint:recommended', 'plugin:@miragon/rules/strict'] };

/** Lints a fixture next to this file through the bundled resolver alone. */
async function lint(fixture, config) {
  const xml = await readFile(new URL(fixture, import.meta.url), 'utf8');
  const { root } = await createModdle(xml, config.moddleExtensions);
  const linter = new Linter({ config, resolver: createBundledResolver() });

  return linter.lint(root);
}

const errorsOf = (reports) =>
  Object.values(reports)
    .flat()
    .filter((report) => report.category === 'error' || report.category === 'rule-error');

assert.equal(typeof noGeneratedIds, 'function', 'the rules/* subpath must export the rule factory');

const bad = await lint('./bad.bpmn', MIRAGON_STRICT);
assert.ok(
  Object.keys(bad).some((rule) => rule.endsWith('no-generated-ids')),
  `a bad model should trip no-generated-ids, got: ${JSON.stringify(Object.keys(bad))}`,
);

const good = await lint('./good.bpmn', MIRAGON_STRICT);
assert.deepEqual(errorsOf(good), [], 'a clean model should report no error');

// The engine layer: the moddle descriptor is inlined data, and each layer lints without a rule
// error.
const c8Config = getDefaultLintConfig({ engine: 'c8' });
assert.equal(
  typeof c8Config.moddleExtensions.zeebe,
  'object',
  'the zeebe descriptor must be inlined',
);
for (const extendsLayer of c8Config.extends) {
  const reports = await lint('./good.bpmn', { ...c8Config, extends: [extendsLayer] });
  const ruleErrors = Object.values(reports)
    .flat()
    .filter((report) => report.category === 'rule-error');
  assert.deepEqual(ruleErrors, [], `${extendsLayer} must lint without a rule error`);
}

console.log('  -> ESM path: import() loads the package and lints through the bundled resolver');
