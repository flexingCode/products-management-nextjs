import type { CategoryQuery } from '../../domain/repositories/category-query';

export class ListCategoriesUseCase {
  constructor(private readonly categories: CategoryQuery) {}

  execute(): Promise<string[]> {
    return this.categories.listCategories();
  }
}
