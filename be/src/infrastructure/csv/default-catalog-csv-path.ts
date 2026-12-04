import { resolve } from 'node:path';
import { repoRoot } from '../config/repo-root';

export function defaultCatalogCsvPath(): string {
  return resolve(repoRoot(), 'data', 'productos.csv');
}
