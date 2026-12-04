import { InvalidProductFieldError } from '../../domain/errors/catalog-errors';
import type { Product } from '../../domain/entities/product';
import type { ProductView } from '../../domain/entities/product-view';
import type { ProductRepository } from '../../domain/repositories/product.repository';
import { ListProductsUseCase } from './list-products.use-case';

class MemoryProducts implements ProductRepository {
  constructor(private readonly rows: ProductView[]) {}

  list(): Promise<ProductView[]> {
    return Promise.resolve(this.rows);
  }

  listPage(offset: number, limit: number): Promise<ProductView[]> {
    return Promise.resolve(this.rows.slice(offset, offset + limit));
  }

  count(): Promise<number> {
    return Promise.resolve(this.rows.length);
  }

  findById(): Promise<ProductView | null> {
    return Promise.resolve(null);
  }

  findIdsByUpc(): Promise<number[]> {
    return Promise.resolve([]);
  }

  nextId(): Promise<number> {
    return Promise.resolve(1);
  }

  insert(_product: Product): Promise<void> {
    return Promise.resolve();
  }

  update(_product: Product): Promise<void> {
    return Promise.resolve();
  }

  delete(): Promise<boolean> {
    return Promise.resolve(false);
  }
}

describe('ListProductsUseCase pagination', () => {
  const products = Array.from({ length: 25 }, (_, index) => view(index + 1));
  const useCase = new ListProductsUseCase(new MemoryProducts(products));

  it('returns every product when pagination is not requested', async () => {
    await expect(useCase.execute()).resolves.toHaveLength(25);
  });

  it('returns one page with total and totalPages', async () => {
    const result = await useCase.executePage({ page: '2', limit: '10' });
    expect(result.items.map((item) => item.id)).toEqual([
      11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
    ]);
    expect(result).toMatchObject({
      page: 2,
      limit: 10,
      total: 25,
      totalPages: 3,
    });
  });

  it('uses page 1 and 20 rows when only one pagination field is sent', async () => {
    const result = await useCase.executePage({ limit: '5' });
    expect(result.page).toBe(1);
    expect(result.limit).toBe(5);
    expect(result.items).toHaveLength(5);
  });

  it('rejects a page or limit that is not a positive integer', async () => {
    await expect(useCase.executePage({ page: '0' })).rejects.toBeInstanceOf(
      InvalidProductFieldError,
    );
    await expect(useCase.executePage({ limit: 'abc' })).rejects.toBeInstanceOf(
      InvalidProductFieldError,
    );
    await expect(useCase.executePage({ limit: '101' })).rejects.toBeInstanceOf(
      InvalidProductFieldError,
    );
  });
});

function view(id: number): ProductView {
  return {
    id,
    upcCode: String(100000000000 + id),
    upcDescription: `Producto ${id}`,
    categoryCode: 'BEB',
    subcategoryCode: 'BEB-JUG',
    dateAdded: new Date('2026-01-01T00:00:00Z'),
    updatedDate: new Date('2026-01-02T00:00:00Z'),
    addedBy: 'ana',
    modifiedBy: 'ana',
  };
}
