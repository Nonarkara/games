// Orchestrated browser verification runner.
// Starts a local static server on an ephemeral port, resolves playwright-core,
// runs every browser gate in sequence, prints a summary table, and exits 0 only
// when every gate passes.
//
//   node scripts/verify-browser.mjs
//   PLAYWRIGHT_MODULE=/path/to/playwright-core/index.mjs node scripts/verify-browser.mjs
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createServer } from 'node:net';
import { join } from 'node:path';

function findFreePort() {
  return new Promise((resolve, reject) => {
    const srv = createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

async function resolvePlaywright() {
  if (process.env.PLAYWRIGHT_MODULE) return process.env.PLAYWRIGHT_MODULE;
  try {
    return import.meta.resolve('playwright-core');
  } catch { /* fall through to sibling installs */ }
  const home = process.env.HOME || '';
  const candidates = [
    join(home, 'Projects/air-dnd-reliability/node_modules/playwright-core/index.mjs'),
    join(home, 'Projects/dog/node_modules/playwright-core/index.mjs'),
    join(home, 'Projects/VR/node_modules/playwright-core/index.mjs'),
    join(home, 'Projects/OTOP-registry/node_modules/playwright-core/index.mjs'),
    '/opt/homebrew/lib/node_modules/playwright-core/index.mjs'
  ];
  for (const path of candidates) {
    if (existsSync(path)) return path;
  }
  throw new Error(
    'playwright-core not found. Set PLAYWRIGHT_MODULE=/path/to/playwright-core/index.mjs and re-run.'
  );
}

async function waitForServer(url, child, timeoutMs = 10000) {
  let exitReason = null;
  const onExit = (code, signal) => { exitReason = `exit ${code ?? signal}`; };
  const onErr = err => { exitReason = err.message; };
  child.once('exit', onExit);
  child.once('error', onErr);
  try {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      if (exitReason) throw new Error(`Local server stopped early (${exitReason})`);
      try {
        const res = await fetch(url);
        if (res.ok) return;
      } catch { /* retrying */ }
      await new Promise(r => setTimeout(r, 150));
    }
    throw new Error(`Local server did not answer HTTP 200 at ${url} within ${timeoutMs}ms`);
  } finally {
    child.off('exit', onExit);
    child.off('error', onErr);
  }
}

function runGate(script, env) {
  return new Promise(resolve => {
    const start = Date.now();
    const child = spawn(process.execPath, [script], {
      env: { ...process.env, ...env },
      stdio: 'inherit'
    });
    let settled = false;
    const finish = code => { if (!settled) { settled = true; resolve({ script, code, ms: Date.now() - start }); } };
    child.on('error', err => { console.error(`${script}: ${err.message}`); finish(1); });
    child.on('exit', (code, signal) => finish(code ?? (signal ? 1 : 0)));
  });
}

function stopServer(child) {
  return new Promise(resolve => {
    if (child.exitCode !== null || child.signalCode !== null) return resolve();
    const timer = setTimeout(() => { try { child.kill('SIGKILL'); } catch {} resolve(); }, 2000);
    child.once('exit', () => { clearTimeout(timer); resolve(); });
    try { child.kill('SIGTERM'); } catch { clearTimeout(timer); resolve(); }
  });
}

const port = await findFreePort();
const baseUrl = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, ['server.js'], {
  env: { ...process.env, HOST: '127.0.0.1', PORT: String(port) },
  stdio: ['ignore', 'ignore', 'inherit']
});

const results = [];
try {
  const pw = await resolvePlaywright();
  await waitForServer(baseUrl, server);
  const gates = [
    ['scripts/geometry-audit.mjs', { GEOMETRY_URL: baseUrl }],
    ['scripts/hierarchy-browser.mjs', { HIERARCHY_URL: baseUrl, PLAYWRIGHT_MODULE: pw }],
    ['scripts/quick-play-browser.mjs', { SLICE_URL: `${baseUrl}/`, PLAYWRIGHT_MODULE: pw }],
    ['scripts/gentle-browser.mjs', { GENTLE_URL: baseUrl, PLAYWRIGHT_MODULE: pw }],
    ['scripts/cabinet-browser.mjs', { CABINET_URL: baseUrl, PLAYWRIGHT_MODULE: pw }]
  ];
  for (const [script, env] of gates) {
    console.log(`\n▶ ${script}`);
    const res = await runGate(script, env);
    results.push(res);
  }
} finally {
  await stopServer(server);
}

console.log('\n── Browser gate summary ──────────────────────────────');
for (const r of results) {
  const mark = r.code === 0 ? 'PASS' : 'FAIL';
  console.log(`  ${mark}  ${r.script.padEnd(32)} ${(r.ms / 1000).toFixed(1)}s`);
}
const failed = results.filter(r => r.code !== 0);
if (failed.length) {
  console.error(`\nverify-browser: ${failed.length} gate(s) failed`);
  process.exit(1);
}
console.log(`\nverify-browser: all ${results.length} browser gates passed`);
