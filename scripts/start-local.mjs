import { spawn } from 'node:child_process';
import { access } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const url = 'http://127.0.0.1:3000';
const runtime = process.env.VASUNDHARA_RUNTIME_DIR || path.join(os.homedir(), '.local', 'share', 'vasundhara-preview');
const content = process.env.VASUNDHARA_CONTENT_ROOT || path.join(os.homedir(), '.local', 'share', 'vasundhara');
const next = path.join(runtime, 'node_modules', 'next', 'dist', 'bin', 'next');

try {
  const response = await fetch(`${url}/api/plates`, { signal: AbortSignal.timeout(3000) });
  if (response.ok && Array.isArray((await response.json()).plates)) {
    console.log(`Vasundhara is already running: ${url}`);
    process.exit(0);
  }
} catch { /* Start the preview when it is not already responding. */ }

try { await access(next); }
catch {
  console.error(`The prepared local runtime is missing: ${runtime}`);
  process.exit(1);
}
const child = spawn(process.execPath, [next, 'dev', '--webpack', '--hostname', '127.0.0.1', '--port', '3000'], {
  cwd: runtime,
  env: { ...process.env, UV_THREADPOOL_SIZE: process.env.UV_THREADPOOL_SIZE || "64", VASUNDHARA_CONTENT_ROOT: content },
  stdio: 'inherit',
});
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
child.on('error', (error) => { console.error(error.message); process.exitCode = 1; });
child.on('exit', (code) => { process.exitCode = code ?? 1; });
