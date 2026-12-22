'use strict';

/**
 * Distro smoke test — does the *published* package actually work, both ways?
 *
 * Unit tests run through Vite against `src/`. This packs a real tarball, installs it into a
 * throwaway consumer next to `bpmnlint`, and checks the consumer paths end to end:
 *
 *   1. Classic `.bpmnlintrc` + `bpmnlint` CLI — `plugin:@miragon/rules/strict` resolves, a known-bad
 *      model trips a Miragon rule, a clean model stays silent. This is the path that a missing
 *      `files` entry, a non-bare rule export, or a wrong config name would silently break.
 *   2. Programmatic, `require` — the bundled resolver resolves rules from every layer and the
 *      per-engine config is shaped right.
 *   3. Programmatic, `import` — `esm-consumer.mjs` loads the ESM build through Node's own loader
 *      and lints both fixtures through the bundled resolver. A bundler accepts an extension-less
 *      deep import or a bare JSON import; Node does not, so only this path catches them.
 *   4. Types — `types.mts` uses every type member of `naming` as a type, checked by the repo's
 *      `tsc` against the ESM and the CJS declarations. A type the build re-exports as a value
 *      only fails here with TS2749.
 *
 * Run: `npm run test:distro` (after `npm run build`).
 */

const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const { name, peerDependencies } = require(path.join(REPO_ROOT, 'package.json'));

/**
 * The oldest bpmnlint the peer range admits: a consumer may still run it, so it has to load every
 * rule we bundle. The unit tests already cover the newer one from `devDependencies`.
 */
const BPMNLINT_VERSION = /^>=\s*(\d+\.\d+\.\d+)$/.exec(peerDependencies.bpmnlint)[1];

const npm = (args, cwd) =>
  execFileSync('npm', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });

const step = (message) => console.log(`  -> ${message}`);

/**
 * `npm pack --json` is an array (npm <= 11) or an object keyed by package name (npm >= 12).
 */
function packedFilename(packOutput) {
  const parsed = JSON.parse(packOutput);
  const [entry] = Array.isArray(parsed) ? parsed : Object.values(parsed);
  return entry.filename;
}

/**
 * Runs the installed bpmnlint CLI over a fixture and returns its combined output + status.
 */
function lint(project, fixture) {
  try {
    const output = execFileSync(path.join(project, 'node_modules', '.bin', 'bpmnlint'), [fixture], {
      cwd: project,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return { status: 0, output };
  } catch (error) {
    return { status: error.status, output: `${error.stdout || ''}${error.stderr || ''}` };
  }
}

function main() {
  const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), 'bpmnlint-rules-distro-'));
  const project = path.join(sandbox, 'consumer');

  try {
    step(`sandbox: ${sandbox}`);

    const filename = packedFilename(
      npm(['pack', '--json', '--pack-destination', sandbox], REPO_ROOT),
    );
    const tarball = path.join(sandbox, filename);
    step(`packed ${filename}`);

    fs.mkdirSync(project);
    fs.writeFileSync(
      path.join(project, 'package.json'),
      JSON.stringify({ name: 'consumer', version: '1.0.0', private: true }, null, 2),
    );
    fs.writeFileSync(
      path.join(project, '.bpmnlintrc'),
      JSON.stringify(
        { extends: ['bpmnlint:recommended', 'plugin:@miragon/rules/strict'] },
        null,
        2,
      ),
    );
    npm(['install', '--no-audit', '--no-fund', tarball, `bpmnlint@${BPMNLINT_VERSION}`], project);
    step('installed the tarball next to bpmnlint');

    const installedRuleDocs = path.join(project, 'node_modules', name, 'docs/rules');
    assert.ok(
      fs.existsSync(path.join(installedRuleDocs, 'async-continuations.md')),
      'the rule docs must ship in the package',
    );
    step('rule docs ship in the package');

    const installedSkills = path.join(project, 'node_modules', name, 'skills');
    const shippedSkills = fs
      .readdirSync(path.join(REPO_ROOT, 'skills'), { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
      .map((entry) => entry.name);
    for (const skill of shippedSkills) {
      assert.ok(
        fs.existsSync(path.join(installedSkills, skill, 'SKILL.md')),
        `the ${skill} skill must ship in the package as skills/${skill}/SKILL.md`,
      );
    }
    step(`agent skills ship in the package: ${shippedSkills.join(', ')}`);

    // (1) Classic path: a known-bad model trips a Miragon rule via the CLI.
    const badFixture = path.join(project, 'bad.bpmn');
    fs.copyFileSync(
      path.join(REPO_ROOT, 'test/fixtures/rules/no-generated-ids/invalid.bpmn'),
      badFixture,
    );
    const bad = lint(project, badFixture);
    assert.notEqual(bad.status, 0, `a bad model should fail the lint, got:\n${bad.output}`);
    assert.match(bad.output, /no-generated-ids/, `expected the rule in output:\n${bad.output}`);
    step('classic path: known-bad model tripped @miragon/rules/no-generated-ids');

    // And a clean model stays silent.
    const goodFixture = path.join(project, 'good.bpmn');
    fs.copyFileSync(path.join(REPO_ROOT, 'test/fixtures/valid/membership.bpmn'), goodFixture);
    const good = lint(project, goodFixture);
    assert.equal(good.status, 0, `a clean model should pass, got:\n${good.output}`);
    step('classic path: clean model reported nothing');

    // (2) Programmatic path: the bundled resolver + per-engine config, from the installed package.
    const dist = require(path.join(project, 'node_modules', name));
    const resolver = dist.createBundledResolver();
    for (const [pkg, rule] of [
      ['bpmnlint', 'label-required'],
      ['@miragon/bpmnlint-plugin-rules', 'no-generated-ids'],
      ['bpmnlint-plugin-camunda-compat', 'feel'],
    ]) {
      assert.equal(
        typeof resolver.resolveRule(pkg, rule),
        'function',
        `resolveRule(${pkg}/${rule})`,
      );
    }
    const c8Config = dist.getDefaultLintConfig({ engine: 'c8' });
    assert.ok(
      Array.isArray(c8Config.extends) &&
        c8Config.extends.includes('plugin:camunda-compat/camunda-cloud-8-11'),
      'c8 config must extend the Camunda 8 layer',
    );
    const c87 = dist.getDefaultLintConfig({ engine: 'c8', engineVersion: '8.7.0' });
    assert.ok(
      c87.extends.includes('plugin:camunda-compat/camunda-cloud-8-7'),
      'an 8.7 config must extend the 8.7 layer',
    );
    const config87 = resolver.resolveConfig('bpmnlint-plugin-camunda-compat', 'camunda-cloud-8-7');
    for (const rule of Object.keys(config87.rules).filter((name) => !name.includes('/'))) {
      assert.equal(
        typeof resolver.resolveRule('bpmnlint-plugin-camunda-compat', rule),
        'function',
        `resolveRule(bpmnlint-plugin-camunda-compat/${rule}) for camunda-cloud-8-7`,
      );
    }
    step('programmatic path: bundled resolver + c8 config OK');

    // (3) ESM path: the same checks through `import`, run from inside the consumer project.
    fs.copyFileSync(
      path.join(__dirname, 'esm-consumer.mjs'),
      path.join(project, 'esm-consumer.mjs'),
    );
    execFileSync(process.execPath, ['esm-consumer.mjs'], { cwd: project, stdio: 'inherit' });

    // (4) Types: the repo's `tsc` checks `types.mts` against both declaration builds.
    const typeChecks = ['types.mts', 'types.cts'];
    for (const file of typeChecks) {
      fs.copyFileSync(path.join(__dirname, 'types.mts'), path.join(project, file));
    }
    fs.writeFileSync(
      path.join(project, 'tsconfig.json'),
      JSON.stringify(
        {
          compilerOptions: { module: 'nodenext', strict: true, noEmit: true, skipLibCheck: false },
          files: typeChecks,
        },
        null,
        2,
      ),
    );
    execFileSync(path.join(REPO_ROOT, 'node_modules', '.bin', 'tsc'), ['-p', project], {
      cwd: project,
      stdio: 'inherit',
    });
    step(
      'types: every type member of naming is usable as a type, through ESM and CJS declarations',
    );

    console.log('distro smoke OK');
  } finally {
    fs.rmSync(sandbox, { recursive: true, force: true });
  }
}

main();
