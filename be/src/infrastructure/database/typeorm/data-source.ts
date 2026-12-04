import { DataSource } from 'typeorm';
import { loadRootEnv } from '../../config/load-root-env';
import { CategoryOrmEntity } from './entities/category.orm-entity';
import { ProductOrmEntity } from './entities/product.orm-entity';
import { SubcategoryOrmEntity } from './entities/subcategory.orm-entity';
import { CreateCatalog1733337600000 } from './migrations/1733337600000-create-catalog';

loadRootEnv();

function requireDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL is required');
  }
  return url;
}

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: requireDatabaseUrl(),
  entities: [CategoryOrmEntity, SubcategoryOrmEntity, ProductOrmEntity],
  migrations: [CreateCatalog1733337600000],
  synchronize: false,
});
