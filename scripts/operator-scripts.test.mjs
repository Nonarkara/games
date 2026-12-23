// The operator scripts must refuse a typo instead of guessing.
import assert from 'node:assert/strict';
import { spawnSync, execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
const run = (file, ...args) => spawnSync('bash', [`scripts/${file}`, ...args], { encoding: 'utf8', timeout: 20000 });

for (const arg of ['--dry-run', '--help']) {
  const { status, stdout } = run('deploy.sh', arg);
  assert.equal(status, 2, `deploy.sh ${arg} must stop`);
  assert.equal(stdout, '', 'before doing anything');
}
assert.equal(run('push.sh', '--force').status, 2);
assert.equal(run('server-init.sh', '--reset').status, 2);

const scaffold = (id, title) => run('new-game.sh', id, 'XXX', title, 'train', 'skills', 'Skill', 'All', 'Text');
for (const id of ['research', 'chess', 'dual-n-back', '../app']) {
  assert.equal(scaffold(id, 'Title').status, 1, `new-game.sh must refuse ${id}`);
}
assert.equal(scaffold('brand-new-game', "King's Test").status, 1, 'a quote would break js/app.js');
for (const title of ['Back slash\\', 'Two\nlines', '${x}', '`x`']) {
  assert.equal(scaffold('brand-new-game', title).status, 1, `${JSON.stringify(title)} would break js/app.js`);
}
assert.equal(existsSync('js/games/brand-new-game.js'), false, 'a refusal writes nothing');
assert.ok(readFileSync('js/games/research.js', 'utf8').split('\n').length > 300);

const repo = mkdtempSync(join(tmpdir(), 'ngs-hook-'));
try {
  const git = (...args) => execFileSync('git', ['-C', repo, ...args]);
  const scan = () => spawnSync('bash', [resolve('scripts/hooks/pre-commit-secrets.sh')], { cwd: repo }).status;
  git('init', '-q');
  writeFileSync(join(repo, 'a plain file.txt'), 'nothing here');
  git('add', '.');
  assert.equal(scan(), 0, 'clean files pass');
  writeFileSync(join(repo, 'a plain file.txt'), ['AK', 'IA', 'ABCDEFGHIJKLMNOP'].join(''));
  git('add', '.');
  assert.equal(scan(), 1, 'a key is caught even when the file name has spaces');
} finally { rmSync(repo, { recursive: true, force: true }); }
console.log('Operator scripts: typos stop, games are never overwritten, keys are caught');
