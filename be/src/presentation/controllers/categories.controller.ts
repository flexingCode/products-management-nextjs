import { Controller, Get, Param } from '@nestjs/common';
import { ListCategoriesUseCase } from '../../application/use-cases/list-categories.use-case';
import { ListSubcategoriesUseCase } from '../../application/use-cases/list-subcategories.use-case';

@Controller('categories')
export class CategoriesController {
  constructor(
    private readonly listCategories: ListCategoriesUseCase,
    private readonly listSubcategories: ListSubcategoriesUseCase,
  ) {}

  @Get()
  async list(): Promise<{ code: string }[]> {
    const codes = await this.listCategories.execute();
    return codes.map((code) => ({ code }));
  }

  @Get(':categoryCode/subcategories')
  async subcategories(
    @Param('categoryCode') categoryCode: string,
  ): Promise<{ code: string }[]> {
    const codes = await this.listSubcategories.execute(categoryCode);
    return codes.map((code) => ({ code }));
  }
}
