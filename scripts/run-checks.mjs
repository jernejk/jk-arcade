import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fast = process.argv.includes('--fast');

function run(command, args, cwd = root) {
  console.log(`\n==> (${path.relative(root, cwd) || '.'}) ${command} ${args.join(' ')}`);
  const result = spawnSync(command, args, { cwd, stdio: 'inherit' });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

const scriptsDir = path.join(root, 'scripts');
const checks = readdirSync(scriptsDir)
  .filter((name) => /^check-.*\.mjs$/.test(name))
  .sort();

for (const check of checks) {
  run(process.execPath, [path.join('scripts', check)]);
}

const rootTestDir = path.join(root, 'test');
if (existsSync(rootTestDir)) {
  const testFiles = readdirSync(rootTestDir)
    .filter((name) => /\.test\.m?js$/.test(name))
    .sort()
    .map((name) => path.join('test', name));
  if (testFiles.length) run(process.execPath, ['--test', ...testFiles]);
}

if (!fast) {
  const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
  if (pkg.scripts?.lint) {
    run('npm', ['run', 'lint']);
  }

  for (const entry of readdirSync(root, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!entry.isDirectory() || entry.name.startsWith('.') || entry.name === 'node_modules') continue;
    const gamePkgPath = path.join(root, entry.name, 'package.json');
    if (!existsSync(gamePkgPath)) continue;
    const gamePkg = JSON.parse(readFileSync(gamePkgPath, 'utf8'));
    if (gamePkg.scripts?.test) {
      run('npm', ['test'], path.join(root, entry.name));
    }
  }
}
