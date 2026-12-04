import { ProductNotFoundError } from '../../domain/errors/catalog-errors';
import type { ProductRepository } from '../../domain/repositories/product.repository';

export class DeleteProductUseCase {
  constructor(private readonly products: ProductRepository) {}

  async execute(id: number): Promise<void> {
    const deleted = await this.products.delete(id);
    if (!deleted) {
      throw new ProductNotFoundError(id);
    }
  }
}
