import { readFileSync } from 'node:fs';
import type { Category } from '../../domain/entities/category';
import type { Product } from '../../domain/entities/product';
import type { Subcategory } from '../../domain/entities/subcategory';
import type {
  CatalogRepository,
  LoadedCatalog,
} from '../../domain/repositories/catalog.repository';
import { LoadInitialCatalogUseCase } from '../../application/use-cases/load-initial-catalog.use-case';
import { defaultCatalogCsvPath } from '../../infrastructure/csv/default-catalog-csv-path';
import { parseCatalogCsv } from '../../infrastructure/csv/parse-catalog-csv';

class MemoryCatalogRepository implements CatalogRepository {
  readonly categories = new Map<string, Category>();
  readonly subcategories = new Map<string, Subcategory>();
  readonly products = new Map<number, Product>();

  async save(catalog: LoadedCatalog): Promise<void> {
    for (const category of catalog.categories) {
      this.categories.set(category.code, category);
    }
    for (const subcategory of catalog.subcategories) {
      this.subcategories.set(subcategory.code, subcategory);
    }
    for (const product of catalog.products) {
      this.products.set(product.id, product);
    }
  }

  countCategories(): Promise<number> {
    return Promise.resolve(this.categories.size);
  }

  countSubcategories(): Promise<number> {
    return Promise.resolve(this.subcategories.size);
  }

  countProducts(): Promise<number> {
    return Promise.resolve(this.products.size);
  }
}

describe('initial catalog file', () => {
  const rows = parseCatalogCsv(
    readFileSync(defaultCatalogCsvPath(), 'utf8'),
  );

  it('normalizes the official dirty rows without dropping ids', () => {
    const byId = new Map(rows.map((row) => [row.id, row]));
    expect(rows).toHaveLength(120);
    expect(byId.get(109)?.upcDescription).toBe(
      'Galletas de Avena, Pasas y Miel 300g',
    );
    expect(byId.get(118)?.upcDescription).toBe(
      'Cereal Maíz Azucarado 500g, Pack 2',
    );
    expect(byId.get(118)?.upcCode).toBe('930103105183');
    expect(byId.get(102)?.upcCode).toBe('10433218194');
    expect(byId.get(103)?.upcCode).toBe('10433218194');
    expect(byId.get(104)?.upcCode).toBe('424000000000');
    expect(byId.get(105)?.upcCode).toBe('328710122691');
    expect(byId.get(107)?.upcCode).toBe('863794026546');
    expect(byId.get(115)?.dateAdded).toBeNull();
    expect(byId.get(116)?.dateAdded?.toISOString()).toBe(
      '2026-03-15T10:00:00.000Z',
    );
  });

  it('loads distinct ids twice without growing the counts', async () => {
    const catalog = new MemoryCatalogRepository();
    const useCase = new LoadInitialCatalogUseCase(
      { readRows: () => Promise.resolve(rows) },
      catalog,
    );

    const first = await useCase.execute();
    const second = await useCase.execute();

    expect(first).toEqual({
      categories: 6,
      subcategories: 19,
      products: 118,
    });
    expect(second).toEqual(first);
    expect(catalog.products.get(2)?.upcDescription).toBe('Leche Entera 1L');
    expect(catalog.products.get(50)?.upcDescription).toBe(
      'Té Helado Limón 500ml',
    );
    expect(catalog.products.get(9)?.upcCode).toBe('731135748917');
    expect(catalog.products.get(101)?.upcCode).toBe('731135748917');
    expect(catalog.subcategories.get('LAC-LEC')?.categoryCode).toBe('LAC');
    expect(catalog.subcategories.get('')?.categoryCode).toBe('SNK');
    for (const subcategory of catalog.subcategories.values()) {
      expect(catalog.categories.has(subcategory.categoryCode)).toBe(true);
    }
    for (const product of catalog.products.values()) {
      expect(catalog.subcategories.has(product.subcategoryCode)).toBe(true);
    }
  });
});
