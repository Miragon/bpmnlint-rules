import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Every rule of `.dependency-cruiser.cjs` still fires. The files under `test/fixtures/guardrails/layers`
 * each plant one violation, at the path in `src/` the rule applies to. They are laid over a copy of
 * the real `src/` and cruised with the real config, so everything not listed here must stay clean:
 * the shipped code and the fixture that proves what a rule may import.
 */
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const FIXTURES = path.join(REPO_ROOT, 'test/fixtures/guardrails/layers');
const DEPCRUISE = path.join(REPO_ROOT, 'node_modules/.bin/depcruise');
const COPIED_INTO_WORK_DIR = [
  '.dependency-cruiser.cjs',
  'package.json',
  'src',
  // Copied, not linked: a link resolves to a path outside the copy, which the rules would not see.
  'node_modules/bpmnlint',
  'node_modules/bpmnlint-plugin-camunda-compat',
  'node_modules/bpmnlint-utils',
  'node_modules/camunda-bpmn-moddle',
  'node_modules/zeebe-bpmn-moddle',
];

const RULE_FOLDER = 'src/rules/miragon/fixture-rule';
const CYCLE_FOLDER = 'src/rules/miragon/fixture-folder-cycle';

const EXPECTED_RULES_BY_SOURCE: Record<string, string[]> = {
  'src/core/core-is-a-leaf.ts': ['core-is-a-leaf'],
  'src/core/core-is-a-leaf-npm.ts': ['core-is-a-leaf'],
  'src/toolkit/geometry/geometry-is-pure.ts': ['geometry-is-pure'],
  'src/toolkit/geometry/geometry-is-pure-npm.ts': ['geometry-is-pure'],
  'src/toolkit/naming/toolkit-siblings.ts': ['toolkit-siblings'],
  'src/toolkit/engine/toolkit-not-upwards.ts': ['toolkit-not-upwards'],
  'src/rules/common/upstream-glue-only-core.ts': ['upstream-glue-only-core'],
  'src/rules/camunda-7/glue-sets-independent.ts': ['glue-sets-independent'],
  'src/config/composing-only-rules-core.ts': ['composing-only-rules-core'],
  'src/presets/composing-independent.ts': ['composing-independent'],
  'src/rules/miragon/rules-not-upwards.ts': ['rules-not-upwards'],
  'src/rule-folder-private.ts': ['rule-folder-private'],
  [`${RULE_FOLDER}/no-rule-to-rule.ts`]: ['no-rule-to-rule'],
  [`${RULE_FOLDER}/rule-only-toolkit-core.ts`]: ['rule-only-toolkit-core'],
  [`${RULE_FOLDER}/no-node-builtins.ts`]: ['no-node-builtins'],
  [`${RULE_FOLDER}/imports-bpmnlint.ts`]: ['bpmnlint-runtime-only-in-glue'],
  [`${RULE_FOLDER}/imports-camunda-compat.ts`]: ['bpmnlint-runtime-only-in-glue'],
  [`${RULE_FOLDER}/imports-camunda-moddle.ts`]: ['bpmnlint-runtime-only-in-glue'],
  [`${RULE_FOLDER}/imports-zeebe-moddle.ts`]: ['bpmnlint-runtime-only-in-glue'],
  // A cycle is reported once, at the module it is entered through.
  [`${RULE_FOLDER}/no-circular-first.ts`]: ['no-circular'],
  [`${CYCLE_FOLDER}/left`]: ['no-folder-cycle'],
  [`${CYCLE_FOLDER}/right`]: ['no-folder-cycle'],
};

interface Violation {
  from: string;
  rule: { name: string };
}

function cruiseFixtures(): Violation[] {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'layer-fixtures-'));
  try {
    for (const entry of COPIED_INTO_WORK_DIR) {
      fs.cpSync(path.join(REPO_ROOT, entry), path.join(workDir, entry), { recursive: true });
    }
    fs.cpSync(FIXTURES, workDir, { recursive: true });
    const args = ['src', '--config', '.dependency-cruiser.cjs', '--output-type', 'json'];
    const run = spawnSync(DEPCRUISE, args, {
      cwd: workDir,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
    });
    const report = JSON.parse(run.stdout) as { summary: { violations: Violation[] } };
    return report.summary.violations;
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

function rulesBySource(violations: Violation[]): Record<string, string[]> {
  const rules: Record<string, Set<string>> = {};
  for (const violation of violations) {
    (rules[violation.from] ??= new Set()).add(violation.rule.name);
  }
  return Object.fromEntries(
    Object.entries(rules).map(([source, names]) => [source, [...names].sort()]),
  );
}

function isFolder(source: string): boolean {
  return !source.endsWith('.ts');
}

describe('dependency-cruiser rules fire on their fixtures', () => {
  let reported: Record<string, string[]> = {};

  beforeAll(() => {
    reported = rulesBySource(cruiseFixtures());
  }, 60_000);

  it.each(Object.entries(EXPECTED_RULES_BY_SOURCE))('%s reports %j', (source, rules) => {
    expect(reported[source]).toEqual(rules);
  });

  it('reports no other file, so the shipped code and the allowed imports stay clean', () => {
    const expectedFiles = Object.keys(EXPECTED_RULES_BY_SOURCE).filter((key) => !isFolder(key));
    const reportedFiles = Object.keys(reported).filter((key) => !isFolder(key));
    expect(reportedFiles.sort()).toEqual(expectedFiles.sort());
  });

  it('proves every configured rule', () => {
    const config = createRequire(import.meta.url)(
      path.join(REPO_ROOT, '.dependency-cruiser.cjs'),
    ) as { forbidden: { name: string }[] };
    const configured = config.forbidden.map((rule) => rule.name).sort();
    const proven = new Set(Object.values(EXPECTED_RULES_BY_SOURCE).flat());
    expect([...proven].sort()).toEqual(configured);
  });
});
