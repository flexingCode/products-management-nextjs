import type { CatalogRow } from '../../domain/entities/catalog-row';
import type { Category } from '../../domain/entities/category';
import type { Product } from '../../domain/entities/product';
import type { Subcategory } from '../../domain/entities/subcategory';
import type {
  CatalogRepository,
  LoadedCatalog,
} from '../../domain/repositories/catalog.repository';
import type { CatalogSource } from '../../domain/repositories/catalog-source';
import { LoadInitialCatalogUseCase } from './load-initial-catalog.use-case';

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

function row(overrides: Partial<CatalogRow> & Pick<CatalogRow, 'id'>): CatalogRow {
  return {
    upcDescription: 'Item',
    upcCode: '731135748917',
    categoryCode: 'BEB',
    subcategoryCode: 'BEB-JUG',
    dateAdded: new Date('2026-01-01T00:00:00Z'),
    updatedDate: new Date('2026-01-02T00:00:00Z'),
    addedBy: 'ana',
    modifiedBy: 'ana',
    ...overrides,
  };
}

describe('LoadInitialCatalogUseCase', () => {
  it('keeps one row per id and both products when the UPC is repeated', async () => {
    const source: CatalogSource = {
      readRows: () =>
        Promise.resolve([
          row({ id: 2, upcDescription: 'Primera', upcCode: '778100434956' }),
          row({ id: 2, upcDescription: 'Segunda', upcCode: '778100434956' }),
          row({ id: 9, upcCode: '731135748917', upcDescription: 'Pack' }),
          row({ id: 101, upcCode: '731135748917', upcDescription: 'Natural' }),
        ]),
    };
    const catalog = new MemoryCatalogRepository();
    const summary = await new LoadInitialCatalogUseCase(source, catalog).execute();

    expect(summary.products).toBe(3);
    expect(catalog.products.get(2)?.upcDescription).toBe('Segunda');
    expect(catalog.products.get(9)?.upcCode).toBe('731135748917');
    expect(catalog.products.get(101)?.upcCode).toBe('731135748917');
  });

  it('does not replace a subcategory category with an empty one', async () => {
    const source: CatalogSource = {
      readRows: () =>
        Promise.resolve([
          row({ id: 1, categoryCode: 'LIM', subcategoryCode: 'LIM-PAP' }),
          row({ id: 2, categoryCode: '', subcategoryCode: 'LIM-PAP' }),
        ]),
    };
    const catalog = new MemoryCatalogRepository();
    await new LoadInitialCatalogUseCase(source, catalog).execute();

    expect(catalog.subcategories.get('LIM-PAP')?.categoryCode).toBe('LIM');
    expect(catalog.categories.has('')).toBe(false);
  });
});
