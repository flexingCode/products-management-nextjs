import { Module } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { loadRootEnv } from '../infrastructure/config/load-root-env';
import { AppDataSource } from '../infrastructure/database/typeorm/data-source';

@Module({
  providers: [
    {
      provide: DataSource,
      useFactory: async (): Promise<DataSource> => {
        loadRootEnv();
        if (!AppDataSource.isInitialized) {
          await AppDataSource.initialize();
        }
        return AppDataSource;
      },
    },
  ],
  exports: [DataSource],
})
export class DatabaseModule {}
