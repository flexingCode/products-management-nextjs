import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { repoRoot } from './repo-root';

export function loadRootEnv(): void {
  const envPath = resolve(repoRoot(), '.env');
  if (!existsSync(envPath)) {
    return;
  }

  process.loadEnvFile(envPath);
}
