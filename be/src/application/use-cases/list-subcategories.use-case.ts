import type { CategoryQuery } from '../../domain/repositories/category-query';

export class ListSubcategoriesUseCase {
  constructor(private readonly categories: CategoryQuery) {}

  execute(categoryCode: string): Promise<string[]> {
    return this.categories.listSubcategories(categoryCode);
  }
}
