import { DataSource } from 'typeorm';
import { Product } from '../../../domain/entities/product';
import type { ProductView } from '../../../domain/entities/product-view';
import type { ProductRepository } from '../../../domain/repositories/product.repository';

type ProductRow = {
  id: number;
  upc_code: string;
  upc_description: string;
  category_code: string;
  subcategory_code: string;
  date_added: Date | string | null;
  updated_date: Date | string | null;
  added_by: string;
  modified_by: string;
};

export class TypeOrmProductRepository implements ProductRepository {
  constructor(private readonly dataSource: DataSource) {}

  async list(): Promise<ProductView[]> {
    const result = await this.dataSource.query(`
      SELECT p.id, p.upc_code::text AS upc_code, p.upc_description,
             s.category_code, p.subcategory_code,
             p.date_added, p.updated_date, p.added_by, p.modified_by
      FROM products p
      INNER JOIN subcategories s ON s.code = p.subcategory_code
      ORDER BY p.id
    `);
    return rowsOf<ProductRow>(result).map(toView);
  }

  async listPage(offset: number, limit: number): Promise<ProductView[]> {
    const result = await this.dataSource.query(
      `
      SELECT p.id, p.upc_code::text AS upc_code, p.upc_description,
             s.category_code, p.subcategory_code,
             p.date_added, p.updated_date, p.added_by, p.modified_by
      FROM products p
      INNER JOIN subcategories s ON s.code = p.subcategory_code
      ORDER BY p.id
      LIMIT $1 OFFSET $2
      `,
      [limit, offset],
    );
    return rowsOf<ProductRow>(result).map(toView);
  }

  async count(): Promise<number> {
    const result = await this.dataSource.query(
      `SELECT COUNT(*)::int AS total FROM products`,
    );
    return Number(rowsOf<{ total: number }>(result)[0]?.total ?? 0);
  }

  async findById(id: number): Promise<ProductView | null> {
    const result = await this.dataSource.query(
      `
      SELECT p.id, p.upc_code::text AS upc_code, p.upc_description,
             s.category_code, p.subcategory_code,
             p.date_added, p.updated_date, p.added_by, p.modified_by
      FROM products p
      INNER JOIN subcategories s ON s.code = p.subcategory_code
      WHERE p.id = $1
      `,
      [id],
    );
    const row = rowsOf<ProductRow>(result)[0];
    return row ? toView(row) : null;
  }

  async findIdsByUpc(upcCode: string): Promise<number[]> {
    const result = await this.dataSource.query(
      `SELECT id FROM products WHERE upc_code = $1::bigint`,
      [upcCode],
    );
    return rowsOf<{ id: number }>(result).map((row) => Number(row.id));
  }

  async nextId(): Promise<number> {
    const result = await this.dataSource.query(
      `SELECT COALESCE(MAX(id), 0) + 1 AS id FROM products`,
    );
    return Number(rowsOf<{ id: number }>(result)[0]?.id ?? 1);
  }

  async insert(product: Product): Promise<void> {
    await this.dataSource.query(
      `
      INSERT INTO products (
        id, upc_code, upc_description, subcategory_code,
        date_added, updated_date, added_by, modified_by
      ) VALUES ($1, $2::bigint, $3, $4, $5, $6, $7, $8)
      `,
      productParams(product),
    );
  }

  async update(product: Product): Promise<void> {
    await this.dataSource.query(
      `
      UPDATE products SET
        upc_code = $2::bigint,
        upc_description = $3,
        subcategory_code = $4,
        date_added = $5,
        updated_date = $6,
        added_by = $7,
        modified_by = $8
      WHERE id = $1
      `,
      productParams(product),
    );
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.dataSource.query(
      `DELETE FROM products WHERE id = $1 RETURNING id`,
      [id],
    );
    return rowsOf(result).length > 0;
  }
}

function productParams(product: Product): unknown[] {
  return [
    product.id,
    product.upcCode,
    product.upcDescription,
    product.subcategoryCode,
    product.dateAdded,
    product.updatedDate,
    product.addedBy,
    product.modifiedBy,
  ];
}

function toView(row: ProductRow): ProductView {
  return {
    id: Number(row.id),
    upcCode: String(row.upc_code),
    upcDescription: row.upc_description,
    categoryCode: row.category_code,
    subcategoryCode: row.subcategory_code,
    dateAdded: asDate(row.date_added),
    updatedDate: asDate(row.updated_date),
    addedBy: row.added_by,
    modifiedBy: row.modified_by,
  };
}

function asDate(value: Date | string | null): Date | null {
  if (!value) {
    return null;
  }
  return value instanceof Date ? value : new Date(value);
}

function rowsOf<T>(result: unknown): T[] {
  if (Array.isArray(result)) {
    return result as T[];
  }
  if (
    result &&
    typeof result === 'object' &&
    'records' in result &&
    Array.isArray(result.records)
  ) {
    return result.records as T[];
  }
  return [];
}
