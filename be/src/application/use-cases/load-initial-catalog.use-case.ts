import { Category } from '../../domain/entities/category';
import type { CatalogRow } from '../../domain/entities/catalog-row';
import { Product } from '../../domain/entities/product';
import { Subcategory } from '../../domain/entities/subcategory';
import type { CatalogRepository } from '../../domain/repositories/catalog.repository';
import type { CatalogSource } from '../../domain/repositories/catalog-source';

export type LoadSummary = {
  categories: number;
  subcategories: number;
  products: number;
};

export class LoadInitialCatalogUseCase {
  constructor(
    private readonly source: CatalogSource,
    private readonly catalog: CatalogRepository,
  ) {}

  async execute(): Promise<LoadSummary> {
    const rows = await this.source.readRows();
    const productsById = new Map<number, CatalogRow>();
    const subcategoryCategory = new Map<string, string>();
    const categoryCodes = new Set<string>();

    for (const row of rows) {
      productsById.set(row.id, row);
      if (!row.categoryCode) {
        continue;
      }
      categoryCodes.add(row.categoryCode);
      subcategoryCategory.set(row.subcategoryCode, row.categoryCode);
    }

    for (const row of productsById.values()) {
      if (subcategoryCategory.has(row.subcategoryCode)) {
        continue;
      }
      if (!row.categoryCode) {
        throw new Error(
          `Product ${row.id} has no category for subcategory "${row.subcategoryCode}"`,
        );
      }
      categoryCodes.add(row.categoryCode);
      subcategoryCategory.set(row.subcategoryCode, row.categoryCode);
    }

    await this.catalog.save({
      categories: [...categoryCodes].map((code) => new Category(code)),
      subcategories: [...subcategoryCategory.entries()].map(
        ([code, categoryCode]) => new Subcategory(code, categoryCode),
      ),
      products: [...productsById.values()].map(
        (row) =>
          new Product(
            row.id,
            row.upcCode,
            row.upcDescription,
            row.subcategoryCode,
            row.dateAdded,
            row.updatedDate,
            row.addedBy,
            row.modifiedBy,
          ),
      ),
    });

    return {
      categories: await this.catalog.countCategories(),
      subcategories: await this.catalog.countSubcategories(),
      products: await this.catalog.countProducts(),
    };
  }
}
