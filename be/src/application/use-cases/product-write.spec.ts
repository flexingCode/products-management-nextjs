import { SubcategoryCategoryMismatchError, UpcAlreadyExistsError, InvalidProductFieldError } from '../../domain/errors/catalog-errors';
import type { Product } from '../../domain/entities/product';
import type { ProductView } from '../../domain/entities/product-view';
import type { CategoryQuery } from '../../domain/repositories/category-query';
import type { ProductRepository } from '../../domain/repositories/product.repository';
import { CreateProductUseCase } from './create-product.use-case';
import { UpdateProductUseCase } from './update-product.use-case';

const categories: CategoryQuery = {
  listCategories: () => Promise.resolve(['BEB', 'LAC']),
  listSubcategories: (categoryCode) =>
    Promise.resolve(categoryCode === 'BEB' ? ['BEB-JUG'] : ['LAC-LEC']),
  findSubcategory: (code) => {
    if (code === 'BEB-JUG') {
      return Promise.resolve({ code, categoryCode: 'BEB' });
    }
    if (code === 'LAC-LEC') {
      return Promise.resolve({ code, categoryCode: 'LAC' });
    }
    return Promise.resolve(null);
  },
};

class MemoryProducts implements ProductRepository {
  readonly rows = new Map<number, ProductView>();

  constructor(seed: ProductView[] = []) {
    for (const row of seed) {
      this.rows.set(row.id, row);
    }
  }

  list(): Promise<ProductView[]> {
    return Promise.resolve([...this.rows.values()]);
  }

  listPage(offset: number, limit: number): Promise<ProductView[]> {
    return Promise.resolve(
      [...this.rows.values()]
        .sort((left, right) => left.id - right.id)
        .slice(offset, offset + limit),
    );
  }

  count(): Promise<number> {
    return Promise.resolve(this.rows.size);
  }

  findById(id: number): Promise<ProductView | null> {
    return Promise.resolve(this.rows.get(id) ?? null);
  }

  findIdsByUpc(upcCode: string): Promise<number[]> {
    return Promise.resolve(
      [...this.rows.values()]
        .filter((row) => row.upcCode === upcCode)
        .map((row) => row.id),
    );
  }

  nextId(): Promise<number> {
    const max = Math.max(0, ...this.rows.keys());
    return Promise.resolve(max + 1);
  }

  insert(product: Product): Promise<void> {
    this.rows.set(product.id, {
      ...product,
      categoryCode: 'BEB',
    });
    return Promise.resolve();
  }

  update(product: Product): Promise<void> {
    const current = this.rows.get(product.id);
    this.rows.set(product.id, {
      ...product,
      categoryCode: current?.categoryCode ?? 'BEB',
    });
    return Promise.resolve();
  }

  delete(id: number): Promise<boolean> {
    return Promise.resolve(this.rows.delete(id));
  }
}

const valid = {
  upcCode: '123456789012',
  upcDescription: 'Nuevo',
  categoryCode: 'BEB',
  subCategoryCode: 'BEB-JUG',
  dateAdded: '2026-04-01T12:00:00Z',
  updatedDate: '2026-04-02T12:00:00Z',
  addedBy: 'ana',
  modifiedBy: 'ana',
};

const requiredFields = ['upcCode', 'categoryCode', 'subCategoryCode'] as const;

describe('product write rules', () => {
  it.each(requiredFields)(
    'rejects a missing %s when creating',
    async (field) => {
      const useCase = new CreateProductUseCase(new MemoryProducts(), categories);
      const error = await useCase
        .execute({ ...valid, [field]: ' ' })
        .then(() => {
          throw new Error('the create should have failed');
        })
        .catch((reason: unknown) => reason);
      expect(error).toBeInstanceOf(InvalidProductFieldError);
      expect((error as InvalidProductFieldError).field).toBe(field);
    },
  );

  it.each(requiredFields)(
    'rejects a missing %s when editing',
    async (field) => {
      const products = new MemoryProducts([view(1, '111111111111')]);
      const useCase = new UpdateProductUseCase(products, categories);
      const error = await useCase
        .execute(1, { ...valid, upcCode: '111111111111', [field]: '' })
        .then(() => {
          throw new Error('the update should have failed');
        })
        .catch((reason: unknown) => reason);
      expect(error).toBeInstanceOf(InvalidProductFieldError);
      expect((error as InvalidProductFieldError).field).toBe(field);
    },
  );

  it('rejects a missing required field', async () => {
    const useCase = new CreateProductUseCase(new MemoryProducts(), categories);
    await expect(
      useCase.execute({ ...valid, upcCode: ' ' }),
    ).rejects.toBeInstanceOf(InvalidProductFieldError);
  });

  it('rejects a subcategory from another category', async () => {
    const useCase = new CreateProductUseCase(new MemoryProducts(), categories);
    await expect(
      useCase.execute({ ...valid, subCategoryCode: 'LAC-LEC' }),
    ).rejects.toBeInstanceOf(SubcategoryCategoryMismatchError);
  });

  it('rejects a subcategory from another category when editing', async () => {
    const products = new MemoryProducts([view(1, '111111111111')]);
    const useCase = new UpdateProductUseCase(products, categories);
    await expect(
      useCase.execute(1, {
        ...valid,
        upcCode: '111111111111',
        categoryCode: 'BEB',
        subCategoryCode: 'LAC-LEC',
      }),
    ).rejects.toBeInstanceOf(SubcategoryCategoryMismatchError);
  });

  it('rejects a new duplicate upc and allows keeping the current one', async () => {
    const products = new MemoryProducts([
      view(9, '731135748917'),
      view(101, '731135748917'),
    ]);
    const create = new CreateProductUseCase(products, categories);
    await expect(
      create.execute({ ...valid, upcCode: '731135748917' }),
    ).rejects.toBeInstanceOf(UpcAlreadyExistsError);

    const update = new UpdateProductUseCase(products, categories);
    const saved = await update.execute(9, {
      ...valid,
      upcCode: '731135748917',
      upcDescription: 'Sigue el mismo código',
    });
    expect(saved.upcDescription).toBe('Sigue el mismo código');
    expect(saved.upcCode).toBe('731135748917');
  });

  it('rejects a code change onto another product, including a loaded duplicate', async () => {
    const products = new MemoryProducts([
      view(1, '111111111111'),
      view(9, '731135748917'),
      view(101, '731135748917'),
    ]);
    const update = new UpdateProductUseCase(products, categories);

    await expect(
      update.execute(1, { ...valid, upcCode: '731135748917' }),
    ).rejects.toBeInstanceOf(UpcAlreadyExistsError);
    await expect(
      update.execute(9, { ...valid, upcCode: '111111111111' }),
    ).rejects.toBeInstanceOf(UpcAlreadyExistsError);

    const moved = await update.execute(1, {
      ...valid,
      upcCode: '222222222222',
    });
    expect(moved.upcCode).toBe('222222222222');
    expect(products.rows.get(9)?.upcCode).toBe('731135748917');
    expect(products.rows.get(101)?.upcCode).toBe('731135748917');
  });
});

function view(id: number, upcCode: string): ProductView {
  return {
    id,
    upcCode,
    upcDescription: 'Existente',
    categoryCode: 'BEB',
    subcategoryCode: 'BEB-JUG',
    dateAdded: new Date('2026-01-01T00:00:00Z'),
    updatedDate: new Date('2026-01-02T00:00:00Z'),
    addedBy: 'ana',
    modifiedBy: 'ana',
  };
}
