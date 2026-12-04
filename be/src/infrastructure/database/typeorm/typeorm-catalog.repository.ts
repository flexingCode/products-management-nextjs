import type { EntityManager } from 'typeorm';
import { DataSource } from 'typeorm';
import type { Category } from '../../../domain/entities/category';
import type { Product } from '../../../domain/entities/product';
import type { Subcategory } from '../../../domain/entities/subcategory';
import type {
  CatalogRepository,
  LoadedCatalog,
} from '../../../domain/repositories/catalog.repository';
import { CategoryOrmEntity } from './entities/category.orm-entity';
import { ProductOrmEntity } from './entities/product.orm-entity';
import { SubcategoryOrmEntity } from './entities/subcategory.orm-entity';

export class TypeOrmCatalogRepository implements CatalogRepository {
  constructor(private readonly dataSource: DataSource) {}

  async save(catalog: LoadedCatalog): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      await upsertCategories(manager, catalog.categories);
      await upsertSubcategories(manager, catalog.subcategories);
      await upsertProducts(manager, catalog.products);
    });
  }

  countCategories(): Promise<number> {
    return this.dataSource.getRepository(CategoryOrmEntity).count();
  }

  countSubcategories(): Promise<number> {
    return this.dataSource.getRepository(SubcategoryOrmEntity).count();
  }

  countProducts(): Promise<number> {
    return this.dataSource.getRepository(ProductOrmEntity).count();
  }
}

async function upsertCategories(
  manager: EntityManager,
  categories: Category[],
): Promise<void> {
  await upsert(
    manager,
    'INSERT INTO "categories" ("code") VALUES',
    'ON CONFLICT ("code") DO UPDATE SET "code" = EXCLUDED."code"',
    categories.map((category) => [category.code]),
  );
}

async function upsertSubcategories(
  manager: EntityManager,
  subcategories: Subcategory[],
): Promise<void> {
  await upsert(
    manager,
    'INSERT INTO "subcategories" ("code", "category_code") VALUES',
    'ON CONFLICT ("code") DO UPDATE SET "category_code" = EXCLUDED."category_code"',
    subcategories.map((subcategory) => [
      subcategory.code,
      subcategory.categoryCode,
    ]),
  );
}

async function upsertProducts(
  manager: EntityManager,
  products: Product[],
): Promise<void> {
  await upsert(
    manager,
    `INSERT INTO "products" (
      "id", "upc_code", "upc_description", "subcategory_code",
      "date_added", "updated_date", "added_by", "modified_by"
    ) VALUES`,
    `ON CONFLICT ("id") DO UPDATE SET
      "upc_code" = EXCLUDED."upc_code",
      "upc_description" = EXCLUDED."upc_description",
      "subcategory_code" = EXCLUDED."subcategory_code",
      "date_added" = EXCLUDED."date_added",
      "updated_date" = EXCLUDED."updated_date",
      "added_by" = EXCLUDED."added_by",
      "modified_by" = EXCLUDED."modified_by"`,
    products.map((product) => [
      product.id,
      product.upcCode,
      product.upcDescription,
      product.subcategoryCode,
      product.dateAdded,
      product.updatedDate,
      product.addedBy,
      product.modifiedBy,
    ]),
  );
}

async function upsert(
  manager: EntityManager,
  insertSql: string,
  conflictSql: string,
  rows: unknown[][],
): Promise<void> {
  if (rows.length === 0) {
    return;
  }
  const width = rows[0].length;
  const params: unknown[] = [];
  const tuples = rows.map((row) => {
    const placeholders = row.map((value) => {
      params.push(value);
      return `$${params.length}`;
    });
    if (placeholders.length !== width) {
      throw new Error('Catalog upsert rows must have the same width');
    }
    return `(${placeholders.join(', ')})`;
  });
  await manager.query(
    `${insertSql} ${tuples.join(', ')} ${conflictSql}`,
    params,
  );
}
