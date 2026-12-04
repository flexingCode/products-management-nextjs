import type { Product } from '../entities/product';
import type { ProductView } from '../entities/product-view';

export interface ProductRepository {
  list(): Promise<ProductView[]>;
  findById(id: number): Promise<ProductView | null>;
  findIdsByUpc(upcCode: string): Promise<number[]>;
  nextId(): Promise<number>;
  insert(product: Product): Promise<void>;
  update(product: Product): Promise<void>;
  delete(id: number): Promise<boolean>;
}
