import { Module } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { LoadInitialCatalogUseCase } from '../application/use-cases/load-initial-catalog.use-case';
import { SeedAccessUsersUseCase } from '../application/use-cases/seed-access-users.use-case';
import { CsvCatalogSource } from '../infrastructure/csv/csv-catalog-source';
import { defaultCatalogCsvPath } from '../infrastructure/csv/default-catalog-csv-path';
import { TypeOrmCatalogRepository } from '../infrastructure/database/typeorm/typeorm-catalog.repository';
import { TypeOrmUserRepository } from '../infrastructure/database/typeorm/typeorm-user.repository';
import { AppDataSource } from '../infrastructure/database/typeorm/data-source';

@Module({
  providers: [
    {
      provide: DataSource,
      useFactory: async (): Promise<DataSource> => {
        if (!AppDataSource.isInitialized) {
          await AppDataSource.initialize();
        }
        return AppDataSource;
      },
    },
    {
      provide: LoadInitialCatalogUseCase,
      inject: [DataSource],
      useFactory: (dataSource: DataSource): LoadInitialCatalogUseCase =>
        new LoadInitialCatalogUseCase(
          new CsvCatalogSource(defaultCatalogCsvPath()),
          new TypeOrmCatalogRepository(dataSource),
        ),
    },
    {
      provide: SeedAccessUsersUseCase,
      inject: [DataSource],
      useFactory: (dataSource: DataSource): SeedAccessUsersUseCase =>
        new SeedAccessUsersUseCase(new TypeOrmUserRepository(dataSource)),
    },
  ],
})
export class LoadModule {}
