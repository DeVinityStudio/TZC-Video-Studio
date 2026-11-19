#!/usr/bin/env node
// Cross-platform Python launcher.
// Windows: the "py" launcher first. It picks the installed Python (python.org or winget), so a bundled
// Python from Laragon or other tools that sits earlier in PATH can't hijack it (that one usually lacks
// the studio's packages). Falls back to python, then python3. Others: python3, then python.
import {spawnSync} from 'node:child_process';
const candidates = process.platform === 'win32' ? ['py', 'python', 'python3'] : ['python3', 'python'];
for (const bin of candidates) {
  const probe = spawnSync(bin, ['--version'], {encoding: 'utf8'});
  if (probe.status === 0 && /Python 3/.test(probe.stdout + probe.stderr)) {
    const r = spawnSync(bin, process.argv.slice(2), {stdio: 'inherit', env: {...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1'}});
    process.exit(r.status ?? 1);
  }
}
console.error(process.platform === 'win32'
  ? 'Hindi makita ang Python 3. Sa terminal: winget install -e --id Python.Python.3.13, i-off ang python.exe at python3.exe sa App execution aliases, tapos i-restart ang VS Code (tingnan ang SETUP.md).'
  : 'Hindi makita ang Python 3. I-install mula sa https://www.python.org/downloads/');
process.exit(1);
