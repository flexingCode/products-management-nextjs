import { DataSource } from 'typeorm';
import type {
  CategoryQuery,
  SubcategoryRecord,
} from '../../../domain/repositories/category-query';

export class TypeOrmCategoryQuery implements CategoryQuery {
  constructor(private readonly dataSource: DataSource) {}

  async listCategories(): Promise<string[]> {
    const result = await this.dataSource.query(
      `SELECT code FROM categories ORDER BY code`,
    );
    return rowsOf<{ code: string }>(result).map((row) => row.code);
  }

  async listSubcategories(categoryCode: string): Promise<string[]> {
    const result = await this.dataSource.query(
      `SELECT code FROM subcategories WHERE category_code = $1 ORDER BY code`,
      [categoryCode],
    );
    return rowsOf<{ code: string }>(result).map((row) => row.code);
  }

  async findSubcategory(code: string): Promise<SubcategoryRecord | null> {
    const result = await this.dataSource.query(
      `SELECT code, category_code FROM subcategories WHERE code = $1`,
      [code],
    );
    const row = rowsOf<{ code: string; category_code: string }>(result)[0];
    if (!row) {
      return null;
    }
    return { code: row.code, categoryCode: row.category_code };
  }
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
