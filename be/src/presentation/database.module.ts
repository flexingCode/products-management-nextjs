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
          try {
            await AppDataSource.initialize();
          } catch (error) {
            // The process must stay up so GET /health can report the database.
            const message =
              error instanceof Error
                ? error.message
                : 'Database connection failed';
            console.error(`Database connection failed: ${message}`);
          }
        }
        return AppDataSource;
      },
    },
  ],
  exports: [DataSource],
})
export class DatabaseModule {}
