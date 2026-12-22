import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Every lint rule `.oxlintrc.json` names still fires. Each file under `test/fixtures/guardrails/lint`
 * plants one violation, at a path the rule applies to; the `-allowed` files prove an exception and
 * must stay clean. They are linted in a temporary copy, with the real config and its plugin.
 */
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const FIXTURES = path.join(REPO_ROOT, 'test/fixtures/guardrails/lint');
const OXLINT = path.join(REPO_ROOT, 'node_modules/.bin/oxlint');
const COPIED_INTO_WORK_DIR = [
  '.oxlintrc.json',
  'test/guardrails/oxlint-plugin-encapsulation.mjs',
  'tsconfig.json',
  'package.json',
];

const RULE_BY_FIXTURE: Record<string, string> = {
  'src/await-thenable.ts': 'typescript(await-thenable)',
  'src/ban-ts-comment.ts': 'typescript(ban-ts-comment)',
  'src/complexity.ts': 'eslint(complexity)',
  'src/consistent-type-imports.ts': 'typescript(consistent-type-imports)',
  // Not named in the config: stands for the category `correctness`.
  'src/correctness-category.ts': 'eslint(use-isnan)',
  'src/curly.ts': 'eslint(curly)',
  'src/id-denylist.ts': 'eslint(id-denylist)',
  'src/id-length.ts': 'eslint(id-length)',
  'src/max-classes-per-file.ts': 'eslint(max-classes-per-file)',
  'src/max-depth.ts': 'eslint(max-depth)',
  'src/max-lines-per-function.ts': 'eslint(max-lines-per-function)',
  'src/max-lines.ts': 'eslint(max-lines)',
  'src/max-params.ts': 'eslint(max-params)',
  'src/no-array-constructor.ts': 'eslint(no-array-constructor)',
  'src/no-case-declarations.ts': 'eslint(no-case-declarations)',
  'src/no-console.ts': 'eslint(no-console)',
  'src/no-empty-object-type.ts': 'typescript(no-empty-object-type)',
  'src/no-empty.ts': 'eslint(no-empty)',
  'src/no-explicit-any.ts': 'typescript(no-explicit-any)',
  'src/no-fallthrough.ts': 'eslint(no-fallthrough)',
  'src/no-floating-promises.ts': 'typescript(no-floating-promises)',
  'src/no-free-function-array.ts': 'encapsulation(no-free-function)',
  'src/no-free-function-arrow.ts': 'encapsulation(no-free-function)',
  'src/no-free-function-assertion.ts': 'encapsulation(no-free-function)',
  'src/no-free-function-conditional.ts': 'encapsulation(no-free-function)',
  'src/no-free-function-declaration.ts': 'encapsulation(no-free-function)',
  'src/no-free-function-default-arrow.ts': 'encapsulation(no-free-function)',
  'src/no-free-function-default.ts': 'encapsulation(no-free-function)',
  'src/no-free-function-export.ts': 'encapsulation(no-free-function)',
  'src/no-free-function-expression.ts': 'encapsulation(no-free-function)',
  'src/no-free-function-object.ts': 'encapsulation(no-free-function)',
  'src/no-free-function-satisfies.ts': 'encapsulation(no-free-function)',
  'src/no-misused-promises.ts': 'typescript(no-misused-promises)',
  'src/no-module-state-collection.ts': 'encapsulation(no-module-state)',
  'src/no-module-state-frozen-map.ts': 'encapsulation(no-module-state)',
  'src/no-module-state-static-collection.ts': 'encapsulation(no-module-state)',
  'src/no-module-state-static.ts': 'encapsulation(no-module-state)',
  'src/no-module-state-variable.ts': 'encapsulation(no-module-state)',
  'src/no-namespace.ts': 'typescript(no-namespace)',
  'src/no-open-export-array.ts': 'encapsulation(no-open-export)',
  'src/no-open-export-default.ts': 'encapsulation(no-open-export)',
  'src/no-open-export-named-type.ts': 'encapsulation(no-open-export)',
  'src/no-open-export-satisfies.ts': 'encapsulation(no-open-export)',
  'src/no-open-export-specifier.ts': 'encapsulation(no-open-export)',
  'src/no-open-export.ts': 'encapsulation(no-open-export)',
  'src/no-prototype-builtins.ts': 'eslint(no-prototype-builtins)',
  'src/no-redeclare.ts': 'eslint(no-redeclare)',
  'src/no-regex-spaces.ts': 'eslint(no-regex-spaces)',
  'src/no-require-imports.ts': 'typescript(no-require-imports)',
  'src/no-restricted-globals-crypto.ts': 'eslint(no-restricted-globals)',
  'src/no-restricted-globals-date.ts': 'eslint(no-restricted-globals)',
  'src/no-restricted-globals-global-this.ts': 'eslint(no-restricted-globals)',
  'src/no-restricted-globals-global.ts': 'eslint(no-restricted-globals)',
  'src/no-restricted-globals-intl.ts': 'eslint(no-restricted-globals)',
  'src/no-restricted-globals-performance.ts': 'eslint(no-restricted-globals)',
  'src/no-restricted-globals-process.ts': 'eslint(no-restricted-globals)',
  'src/no-restricted-properties-locale.ts': 'eslint(no-restricted-properties)',
  'src/no-restricted-properties.ts': 'eslint(no-restricted-properties)',
  'src/no-unexpected-multiline.ts': 'eslint(no-unexpected-multiline)',
  'src/no-unnecessary-type-constraint.ts': 'typescript(no-unnecessary-type-constraint)',
  'src/no-unsafe-function-type.ts': 'typescript(no-unsafe-function-type)',
  'src/no-unused-vars-underscore.ts': 'eslint(no-unused-vars)',
  'src/no-unused-vars.ts': 'eslint(no-unused-vars)',
  'src/no-useless-assignment.ts': 'eslint(no-useless-assignment)',
  'src/no-var.ts': 'eslint(no-var)',
  'src/prefer-const.ts': 'eslint(prefer-const)',
  'src/prefer-rest-params.ts': 'eslint(prefer-rest-params)',
  'src/prefer-spread.ts': 'eslint(prefer-spread)',
  'src/preserve-caught-error.ts': 'eslint(preserve-caught-error)',
  'test/curly.mjs': 'eslint(curly)',
  'test/expect-expect.spec.ts': 'vitest(expect-expect)',
  'test/id-length.ts': 'eslint(id-length)',
  'test/no-disabled-tests.spec.ts': 'vitest(no-disabled-tests)',
  'test/no-focused-tests.spec.ts': 'vitest(no-focused-tests)',
  'test/no-identical-title.spec.ts': 'vitest(no-identical-title)',
  'test/no-standalone-expect.spec.ts': 'vitest(no-standalone-expect)',
  'test/no-undef.mjs': 'eslint(no-undef)',
  'test/valid-expect.spec.ts': 'vitest(valid-expect)',
  'test/valid-title.spec.ts': 'vitest(valid-title)',
};

/**
 * Only a `var` can be declared twice without a parser error, so this fixture breaks two rules.
 */
const ALSO_REPORTED: Record<string, string[]> = { 'src/no-redeclare.ts': ['eslint(no-var)'] };

interface Diagnostic {
  code: string;
  filename: string;
}

function lintFixtures(): Diagnostic[] {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lint-fixtures-'));
  try {
    fs.cpSync(FIXTURES, workDir, { recursive: true });
    for (const entry of COPIED_INTO_WORK_DIR) {
      fs.cpSync(path.join(REPO_ROOT, entry), path.join(workDir, entry), { recursive: true });
    }
    fs.symlinkSync(path.join(REPO_ROOT, 'node_modules'), path.join(workDir, 'node_modules'), 'dir');
    const run = spawnSync(OXLINT, ['--format', 'json', 'src', 'test'], {
      cwd: workDir,
      encoding: 'utf8',
    });
    return (JSON.parse(run.stdout) as { diagnostics: Diagnostic[] }).diagnostics;
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

function configuredRules(): string[] {
  const config = fs.readFileSync(path.join(REPO_ROOT, '.oxlintrc.json'), 'utf8');
  const { rules, overrides } = JSON.parse(config.replace(/^\s*\/\/.*$/gm, '')) as {
    rules: Record<string, unknown>;
    overrides: { rules: Record<string, unknown> }[];
  };
  const settings = [rules, ...overrides.map((override) => override.rules)].flatMap(Object.entries);
  const enabled = settings.filter(([, setting]) => setting !== 'off').map(([name]) => name);
  return [...new Set(enabled)].sort();
}

function nameInConfig(code: string): string {
  const [, plugin, rule] = /^(.+)\((.+)\)$/.exec(code) ?? [];
  return plugin === 'eslint' ? `${rule}` : `${plugin}/${rule}`;
}

describe('lint rules fire on their fixtures', () => {
  let diagnostics: Diagnostic[] = [];

  beforeAll(() => {
    diagnostics = lintFixtures();
  }, 60_000);

  it.each(Object.entries(RULE_BY_FIXTURE))('%s reports %s', (fixture, rule) => {
    const reported = diagnostics.filter((entry) => entry.filename === fixture);
    const codes = [...new Set(reported.map((entry) => entry.code))].sort();
    expect(codes).toEqual([rule, ...(ALSO_REPORTED[fixture] ?? [])]);
  });

  it('reports nothing else, so the allowed fixtures stay clean', () => {
    const reported = [...new Set(diagnostics.map((entry) => entry.filename))].sort();
    expect(reported).toEqual(Object.keys(RULE_BY_FIXTURE).sort());
  });

  it('proves every rule the config names', () => {
    const proven = new Set(Object.values(RULE_BY_FIXTURE).map(nameInConfig));
    expect(configuredRules().filter((rule) => !proven.has(rule))).toEqual([]);
  });
});
