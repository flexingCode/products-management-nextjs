import type { Category } from '../entities/category';
import type { Product } from '../entities/product';
import type { Subcategory } from '../entities/subcategory';

export type LoadedCatalog = {
  categories: Category[];
  subcategories: Subcategory[];
  products: Product[];
};

export interface CatalogRepository {
  save(catalog: LoadedCatalog): Promise<void>;
  countCategories(): Promise<number>;
  countSubcategories(): Promise<number>;
  countProducts(): Promise<number>;
}
