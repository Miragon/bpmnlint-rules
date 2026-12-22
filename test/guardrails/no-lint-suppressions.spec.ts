import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * No inline lint suppressions in `src/` and `test/`: Oxlint honours them and cannot be told not to.
 * An exception belongs in `.oxlintrc.json`, where it is reviewed. The TypeScript directives are
 * covered by the lint rule `ban-ts-comment`.
 */
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const FIXTURES = path.join(REPO_ROOT, 'test/fixtures/guardrails/suppressions');
const PLANTED_VIOLATIONS = 'test/fixtures/guardrails/';
const SOURCE_FILE = /\.[cm]?[jt]s$/;
const SUPPRESSION = /(?:es|ox)lint-(?:disable|enable)/;

function sourceFiles(root: string): string[] {
  return ['src', 'test'].flatMap((folder) =>
    fs
      .readdirSync(path.join(root, folder), { recursive: true, encoding: 'utf8' })
      .filter((file) => SOURCE_FILE.test(file))
      .map((file) => path.posix.join(folder, file))
      .filter((file) => !file.startsWith(PLANTED_VIOLATIONS)),
  );
}

function suppressedFiles(root: string): string[] {
  return sourceFiles(root).filter((file) =>
    SUPPRESSION.test(fs.readFileSync(path.join(root, file), 'utf8')),
  );
}

describe('inline lint suppressions', () => {
  it('are used nowhere', () => {
    expect(suppressedFiles(REPO_ROOT)).toEqual([]);
  });

  it('are found in the fixtures', () => {
    expect(suppressedFiles(FIXTURES)).toEqual(['src/eslint-comment.ts', 'test/oxlint-comment.ts']);
  });
});
