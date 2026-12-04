import { readFile } from 'node:fs/promises';
import type { CatalogRow } from '../../domain/entities/catalog-row';
import type { CatalogSource } from '../../domain/repositories/catalog-source';
import { parseCatalogCsv } from './parse-catalog-csv';

export class CsvCatalogSource implements CatalogSource {
  constructor(private readonly filePath: string) {}

  async readRows(): Promise<CatalogRow[]> {
    const text = await readFile(this.filePath, 'utf8');
    return parseCatalogCsv(text);
  }
}
