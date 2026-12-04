import { resolve } from 'node:path';

export function repoRoot(): string {
  return resolve(__dirname, '../../../..');
}
