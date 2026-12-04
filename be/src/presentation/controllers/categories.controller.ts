import { Controller, Get, Headers, Param } from '@nestjs/common';
import { AuthorizeUseCase } from '../../application/use-cases/authorize.use-case';
import { ListCategoriesUseCase } from '../../application/use-cases/list-categories.use-case';
import { ListSubcategoriesUseCase } from '../../application/use-cases/list-subcategories.use-case';
import { readBearer, readJwtSecret } from '../auth/read-request-auth';

@Controller('categories')
export class CategoriesController {
  constructor(
    private readonly listCategories: ListCategoriesUseCase,
    private readonly listSubcategories: ListSubcategoriesUseCase,
    private readonly authorize: AuthorizeUseCase,
  ) {}

  @Get()
  async list(
    @Headers('x-jwt-secret') secret: string | string[] | undefined,
    @Headers('authorization') authorization: string | string[] | undefined,
  ): Promise<{ code: string }[]> {
    this.authorize.read(readBearer(authorization), readJwtSecret(secret));
    const codes = await this.listCategories.execute();
    return codes.map((code) => ({ code }));
  }

  @Get(':categoryCode/subcategories')
  async subcategories(
    @Param('categoryCode') categoryCode: string,
    @Headers('x-jwt-secret') secret: string | string[] | undefined,
    @Headers('authorization') authorization: string | string[] | undefined,
  ): Promise<{ code: string }[]> {
    this.authorize.read(readBearer(authorization), readJwtSecret(secret));
    const codes = await this.listSubcategories.execute(categoryCode);
    return codes.map((code) => ({ code }));
  }
}
