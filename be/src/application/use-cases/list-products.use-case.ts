import type { ProductView } from '../../domain/entities/product-view';
import type { ProductRepository } from '../../domain/repositories/product.repository';

export class ListProductsUseCase {
  constructor(private readonly products: ProductRepository) {}

  execute(): Promise<ProductView[]> {
    return this.products.list();
  }
}
