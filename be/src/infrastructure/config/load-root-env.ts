import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

export function loadRootEnv(): void {
  const envPath = resolve(__dirname, '../../../../.env');
  if (!existsSync(envPath)) {
    return;
  }

  process.loadEnvFile(envPath);
}
