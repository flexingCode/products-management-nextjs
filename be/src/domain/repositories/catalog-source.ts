import type { CatalogRow } from '../entities/catalog-row';

export interface CatalogSource {
  readRows(): Promise<CatalogRow[]>;
}
