import { Product } from '../../domain/entities/product';
import { ProductNotFoundError, UpcAlreadyExistsError } from '../../domain/errors/catalog-errors';
import type { ProductView } from '../../domain/entities/product-view';
import type { CategoryQuery } from '../../domain/repositories/category-query';
import type { ProductRepository } from '../../domain/repositories/product.repository';
import { parseProductWrite, type RawProductWrite } from '../product-write';

export class CreateProductUseCase {
  constructor(
    private readonly products: ProductRepository,
    private readonly categories: CategoryQuery,
  ) {}

  async execute(input: RawProductWrite): Promise<ProductView> {
    const parsed = await parseProductWrite(input, this.categories);
    const existing = await this.products.findIdsByUpc(parsed.upcCode);
    if (existing.length > 0) {
      throw new UpcAlreadyExistsError();
    }

    const id = await this.products.nextId();
    await this.products.insert(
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
