import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { miragonRuleFactories } from '../../src/rules/miragon';
import type { DeclaredRuleFactory } from '../../src/core/utils/defineRule';

/**
 * A rule is only finished with everything a user or the next maintainer needs: a spec, a pair of
 * example models, a documentation page and its row in the README. The folders under
 * `src/rules/miragon/` are the starting point, so a rule that was never registered shows up too.
 */
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const RULES_DIR = path.join(REPO_ROOT, 'src/rules/miragon');
const README = fs.readFileSync(path.join(REPO_ROOT, 'README.md'), 'utf8');

const ruleFolders = fs
  .readdirSync(RULES_DIR, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

function missingParts(ruleName: string): string[] {
  const missingFiles = [
    `test/rules/${ruleName}.spec.ts`,
    `test/fixtures/rules/${ruleName}/valid.bpmn`,
    `test/fixtures/rules/${ruleName}/invalid.bpmn`,
    `docs/rules/${ruleName}.md`,
  ].filter((file) => !fs.existsSync(path.join(REPO_ROOT, file)));
  const readmeRow = `| [\`@miragon/rules/${ruleName}\`](`;
  const hasReadmeRow = README.split('\n').some((line) => line.startsWith(readmeRow));
  return hasReadmeRow ? missingFiles : [...missingFiles, 'README.md: row in the rules table'];
}

describe('every rule is complete', () => {
  it('registers exactly the rules that have a folder', () => {
    expect(Object.keys(miragonRuleFactories).sort()).toEqual([...ruleFolders].sort());
  });

  it.each(ruleFolders)('%s declares its folder name as its rule name', async (folder) => {
    const rule = (await import(path.join(RULES_DIR, folder, 'index.ts'))) as {
      default: DeclaredRuleFactory;
    };
    expect(rule.default.ruleName).toBe(folder);
  });

  it.each(ruleFolders)('%s has a spec, example models, a docs page and a README row', (folder) => {
    expect(missingParts(folder)).toEqual([]);
  });

  it('names every missing part of an unfinished rule', () => {
    expect(missingParts('unfinished-rule')).toEqual([
      'test/rules/unfinished-rule.spec.ts',
      'test/fixtures/rules/unfinished-rule/valid.bpmn',
      'test/fixtures/rules/unfinished-rule/invalid.bpmn',
      'docs/rules/unfinished-rule.md',
      'README.md: row in the rules table',
    ]);
  });
});
