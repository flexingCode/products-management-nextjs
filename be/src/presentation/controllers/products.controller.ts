import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import type { RawProductWrite } from '../../application/product-write';
import { ProductNotFoundError } from '../../domain/errors/catalog-errors';
import { AuthorizeUseCase } from '../../application/use-cases/authorize.use-case';
import { CreateProductUseCase } from '../../application/use-cases/create-product.use-case';
import { DeleteProductUseCase } from '../../application/use-cases/delete-product.use-case';
import { GetProductUseCase } from '../../application/use-cases/get-product.use-case';
import { ListProductsUseCase } from '../../application/use-cases/list-products.use-case';
import { UpdateProductUseCase } from '../../application/use-cases/update-product.use-case';
import {
  readBearer,
  readJwtSecret,
  readWriteToken,
} from '../auth/read-request-auth';
import {
  toProductDetail,
  toProductSummary,
  type ProductDetailDto,
  type ProductSummaryDto,
} from '../dto/product-response';

type ProductBody = Partial<RawProductWrite> & {
  token?: unknown;
};

@Controller('products')
export class ProductsController {
  constructor(
    private readonly listProducts: ListProductsUseCase,
    private readonly getProduct: GetProductUseCase,
    private readonly createProduct: CreateProductUseCase,
    private readonly updateProduct: UpdateProductUseCase,
    private readonly deleteProduct: DeleteProductUseCase,
    private readonly authorize: AuthorizeUseCase,
  ) {}

  @Get()
  async list(
    @Headers('x-jwt-secret') secret: string | string[] | undefined,
    @Headers('authorization') authorization: string | string[] | undefined,
  ): Promise<ProductSummaryDto[]> {
    this.authorize.read(readBearer(authorization), readJwtSecret(secret));
    const products = await this.listProducts.execute();
    return products.map(toProductSummary);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Headers('x-jwt-secret') secret: string | string[] | undefined,
    @Body() body: ProductBody,
  ): Promise<ProductDetailDto> {
    this.authorize.write(readWriteToken(body?.token), readJwtSecret(secret));
    const product = await this.createProduct.execute(toWrite(body));
    return toProductDetail(product);
  }

  @Get(':id/delete')
  async remove(
    @Param('id') id: string,
    @Headers('x-jwt-secret') secret: string | string[] | undefined,
    @Body() body: ProductBody | undefined,
    @Query('token') token: string | string[] | undefined,
  ): Promise<{ deleted: true }> {
    this.authorize.write(
      readWriteToken(body?.token, token),
      readJwtSecret(secret),
    );
    await this.deleteProduct.execute(parseId(id));
    return { deleted: true };
  }

  @Get(':id')
  async detail(
    @Param('id') id: string,
    @Headers('x-jwt-secret') secret: string | string[] | undefined,
    @Headers('authorization') authorization: string | string[] | undefined,
  ): Promise<ProductDetailDto> {
    this.authorize.read(readBearer(authorization), readJwtSecret(secret));
    const product = await this.getProduct.execute(parseId(id));
    return toProductDetail(product);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Headers('x-jwt-secret') secret: string | string[] | undefined,
    @Body() body: ProductBody,
  ): Promise<ProductDetailDto> {
    this.authorize.write(readWriteToken(body?.token), readJwtSecret(secret));
    const product = await this.updateProduct.execute(parseId(id), toWrite(body));
    return toProductDetail(product);
  }
}

function parseId(id: string): number {
  if (!/^\d+$/.test(id)) {
    throw new ProductNotFoundError(id);
  }
  return Number(id);
}

function toWrite(body: ProductBody): RawProductWrite {
  return {
    upcCode: body.upcCode,
    upcDescription: body.upcDescription,
    categoryCode: body.categoryCode,
    subCategoryCode: body.subCategoryCode,
    dateAdded: body.dateAdded,
    updatedDate: body.updatedDate,
    addedBy: body.addedBy,
    modifiedBy: body.modifiedBy,
  };
}
