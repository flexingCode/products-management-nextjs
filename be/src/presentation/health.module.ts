import { Module } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { GetHealthUseCase } from '../application/use-cases/get-health.use-case';
import { TypeOrmDatabaseHealthCheck } from '../infrastructure/database/typeorm/typeorm-database-health-check';
import { HealthController } from './controllers/health.controller';
import { DatabaseModule } from './database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [HealthController],
  providers: [
    {
      provide: GetHealthUseCase,
      inject: [DataSource],
      useFactory: (dataSource: DataSource) =>
        new GetHealthUseCase(new TypeOrmDatabaseHealthCheck(dataSource)),
    },
  ],
})
export class HealthModule {}
