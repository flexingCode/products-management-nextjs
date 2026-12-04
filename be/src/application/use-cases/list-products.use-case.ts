import { InvalidProductFieldError } from '../../domain/errors/catalog-errors';
import type { ProductView } from '../../domain/entities/product-view';
import type { ProductRepository } from '../../domain/repositories/product.repository';

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

export type ListProductsQuery = {
  page?: string;
  limit?: string;
};

export type ProductPage = {
  items: ProductView[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export class ListProductsUseCase {
  constructor(private readonly products: ProductRepository) {}

  execute(): Promise<ProductView[]> {
    return this.products.list();
  }

  async executePage(query: ListProductsQuery): Promise<ProductPage> {
    const page = parsePositiveInt(query.page ?? '1', 'page');
    const limit = parsePositiveInt(
      query.limit ?? String(DEFAULT_PAGE_SIZE),
      'limit',
    );
    if (limit > MAX_PAGE_SIZE) {
      throw new InvalidProductFieldError(
        'limit',
        `El campo limit no puede ser mayor que ${MAX_PAGE_SIZE}`,
      );
    }

    const total = await this.products.count();
    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);
    const items = await this.products.listPage((page - 1) * limit, limit);
    return { items, page, limit, total, totalPages };
  }
}

function parsePositiveInt(value: string, field: string): number {
  if (!/^\d+$/.test(value.trim())) {
    throw new InvalidProductFieldError(
      field,
      `El campo ${field} debe ser un entero mayor que 0`,
    );
  }
  const parsed = Number(value.trim());
  if (parsed < 1) {
    throw new InvalidProductFieldError(
      field,
      `El campo ${field} debe ser un entero mayor que 0`,
    );
  }
  return parsed;
}
