import { ProductNotFoundError } from '../../domain/errors/catalog-errors';
import type { ProductView } from '../../domain/entities/product-view';
import type { ProductRepository } from '../../domain/repositories/product.repository';

export class GetProductUseCase {
  constructor(private readonly products: ProductRepository) {}

  async execute(id: number): Promise<ProductView> {
    const product = await this.products.findById(id);
    if (!product) {
      throw new ProductNotFoundError(id);
    }
    return product;
  }
}
