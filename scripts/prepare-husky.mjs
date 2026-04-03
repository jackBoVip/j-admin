import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

const gitDir = resolve('.git');

if (!existsSync(gitDir)) {
  console.log('skip husky: no .git directory found');
  process.exit(0);
}

const result = spawnSync('pnpm', ['exec', 'husky'], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}

