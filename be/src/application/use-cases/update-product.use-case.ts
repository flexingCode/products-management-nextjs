import { Product } from '../../domain/entities/product';
import {
  ProductNotFoundError,
  UpcAlreadyExistsError,
} from '../../domain/errors/catalog-errors';
import type { ProductView } from '../../domain/entities/product-view';
import type { CategoryQuery } from '../../domain/repositories/category-query';
import type { ProductRepository } from '../../domain/repositories/product.repository';
import { parseProductWrite, type RawProductWrite } from '../product-write';

export class UpdateProductUseCase {
  constructor(
    private readonly products: ProductRepository,
    private readonly categories: CategoryQuery,
  ) {}

  async execute(id: number, input: RawProductWrite): Promise<ProductView> {
    const current = await this.products.findById(id);
    if (!current) {
      throw new ProductNotFoundError(id);
    }

    const parsed = await parseProductWrite(input, this.categories);
    if (parsed.upcCode !== current.upcCode) {
      const existing = await this.products.findIdsByUpc(parsed.upcCode);
      if (existing.some((otherId) => otherId !== id)) {
        throw new UpcAlreadyExistsError();
      }
    }

    await this.products.update(
      new Product(
        id,
        parsed.upcCode,
        parsed.upcDescription,
        parsed.subcategoryCode,
        parsed.dateAdded,
        parsed.updatedDate,
        parsed.addedBy,
        parsed.modifiedBy,
      ),
    );

    const saved = await this.products.findById(id);
    if (!saved) {
      throw new ProductNotFoundError(id);
    }
    return saved;
  }
}
