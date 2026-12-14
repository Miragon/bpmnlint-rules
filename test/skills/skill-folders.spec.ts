import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * `skills/` ships in the npm package and is the Claude Code plugin's skill folder, so any agent
 * that reads Agent Skills (https://agentskills.io/specification) must accept every skill in it:
 * a folder per skill, its `SKILL.md` frontmatter naming the folder and saying what it does.
 */
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SKILLS_DIR = path.join(REPO_ROOT, 'skills');
const SKILL_NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_NAME_LENGTH = 64;
const MAX_DESCRIPTION_LENGTH = 1024;

function skillFolders(): string[] {
  return fs
    .readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .map((entry) => entry.name);
}

function json(file: string): Record<string, unknown> {
  return JSON.parse(fs.readFileSync(file, 'utf8')) as Record<string, unknown>;
}

function frontmatterField(skillFolder: string, field: string): string | undefined {
  const skill = fs.readFileSync(path.join(SKILLS_DIR, skillFolder, 'SKILL.md'), 'utf8');
  const frontmatter = /^---\n([\s\S]*?)\n---\n/.exec(skill)?.[1] ?? '';
  const line = new RegExp(`^${field}:\\s*(.*)$`, 'm').exec(frontmatter)?.[1]?.trim();
  return line?.replace(/^(["'])(.*)\1$/, '$2');
}

describe('skills/', () => {
  it('is the Claude Code plugin, which loads every skill folder next to its manifest', () => {
    const manifest = json(path.join(SKILLS_DIR, '.claude-plugin', 'plugin.json'));
    const marketplace = json(path.join(REPO_ROOT, '.claude-plugin', 'marketplace.json'));

    expect(manifest.skills).toEqual(['./']);
    expect(marketplace.plugins).toEqual([
      expect.objectContaining({ name: manifest.name, source: './skills' }),
    ]);
  });

  it('holds the skills the package ships', () => {
    expect(skillFolders()).toEqual([
      'bpmn-styleguide-validator',
      'build-bpmn-styleguide',
      'fix-model-layout',
      'validate-bpmn-style',
      'verify-model-visually',
    ]);
  });

  describe.each(skillFolders())('%s', (skillFolder) => {
    it('has a SKILL.md', () => {
      expect(fs.existsSync(path.join(SKILLS_DIR, skillFolder, 'SKILL.md'))).toBe(true);
    });

    it('is named after its folder', () => {
      const name = frontmatterField(skillFolder, 'name');

      expect(name).toBe(skillFolder);
      expect(name).toMatch(SKILL_NAME);
      expect(name!.length).toBeLessThanOrEqual(MAX_NAME_LENGTH);
    });

    it('says what it does and when to use it', () => {
      const description = frontmatterField(skillFolder, 'description') ?? '';

      expect(description).not.toBe('');
      expect(description, 'write it on one line, not as a YAML block scalar').not.toMatch(
        /^[>|][+-]?$/,
      );
      expect(description.length).toBeLessThanOrEqual(MAX_DESCRIPTION_LENGTH);
    });
  });
});
