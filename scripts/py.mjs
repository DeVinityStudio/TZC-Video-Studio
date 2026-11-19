#!/usr/bin/env node
// Cross-platform Python launcher: tries python3, python, then py (Windows).
import {spawnSync} from 'node:child_process';
const candidates = process.platform === 'win32' ? ['python', 'py', 'python3'] : ['python3', 'python'];
for (const bin of candidates) {
  const probe = spawnSync(bin, ['--version'], {encoding: 'utf8'});
  if (probe.status === 0 && /Python 3/.test(probe.stdout + probe.stderr)) {
    const r = spawnSync(bin, process.argv.slice(2), {stdio: 'inherit', env: {...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1'}});
    process.exit(r.status ?? 1);
  }
}
console.error('Hindi makita ang Python 3. I-install mula sa https://www.python.org/downloads/ (i-check ang "Add python.exe to PATH").');
process.exit(1);
