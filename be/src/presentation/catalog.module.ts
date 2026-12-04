import { Module } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateProductUseCase } from '../application/use-cases/create-product.use-case';
import { DeleteProductUseCase } from '../application/use-cases/delete-product.use-case';
import { GetProductUseCase } from '../application/use-cases/get-product.use-case';
import { ListCategoriesUseCase } from '../application/use-cases/list-categories.use-case';
import { ListProductsUseCase } from '../application/use-cases/list-products.use-case';
import { ListSubcategoriesUseCase } from '../application/use-cases/list-subcategories.use-case';
import { UpdateProductUseCase } from '../application/use-cases/update-product.use-case';
import { TypeOrmCategoryQuery } from '../infrastructure/database/typeorm/typeorm-category.query';
import { TypeOrmProductRepository } from '../infrastructure/database/typeorm/typeorm-product.repository';
import { AuthModule } from './auth.module';
import { CategoriesController } from './controllers/categories.controller';
import { ProductsController } from './controllers/products.controller';
import { DatabaseModule } from './database.module';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [ProductsController, CategoriesController],
  providers: [
    {
      provide: ListProductsUseCase,
      inject: [DataSource],
      useFactory: (dataSource: DataSource) =>
        new ListProductsUseCase(new TypeOrmProductRepository(dataSource)),
    },
    {
      provide: GetProductUseCase,
      inject: [DataSource],
      useFactory: (dataSource: DataSource) =>
        new GetProductUseCase(new TypeOrmProductRepository(dataSource)),
    },
    {
      provide: CreateProductUseCase,
      inject: [DataSource],
      useFactory: (dataSource: DataSource) => {
        const products = new TypeOrmProductRepository(dataSource);
        const categories = new TypeOrmCategoryQuery(dataSource);
        return new CreateProductUseCase(products, categories);
      },
    },
    {
      provide: UpdateProductUseCase,
      inject: [DataSource],
      useFactory: (dataSource: DataSource) => {
        const products = new TypeOrmProductRepository(dataSource);
        const categories = new TypeOrmCategoryQuery(dataSource);
        return new UpdateProductUseCase(products, categories);
      },
    },
    {
      provide: DeleteProductUseCase,
      inject: [DataSource],
      useFactory: (dataSource: DataSource) =>
        new DeleteProductUseCase(new TypeOrmProductRepository(dataSource)),
    },
    {
      provide: ListCategoriesUseCase,
      inject: [DataSource],
      useFactory: (dataSource: DataSource) =>
        new ListCategoriesUseCase(new TypeOrmCategoryQuery(dataSource)),
    },
    {
      provide: ListSubcategoriesUseCase,
      inject: [DataSource],
      useFactory: (dataSource: DataSource) =>
        new ListSubcategoriesUseCase(new TypeOrmCategoryQuery(dataSource)),
    },
  ],
})
export class CatalogModule {}
