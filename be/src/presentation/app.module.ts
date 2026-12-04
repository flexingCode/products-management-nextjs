import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { GetApiStatusUseCase } from '../application/use-cases/get-api-status.use-case';
import { RootController } from './controllers/root.controller';
import { AuthModule } from './auth.module';
import { CatalogModule } from './catalog.module';
import { TechnicalExceptionFilter } from './filters/technical-exception.filter';
import { HealthModule } from './health.module';

@Module({
  imports: [AuthModule, CatalogModule, HealthModule],
  controllers: [RootController],
  providers: [
    {
      provide: GetApiStatusUseCase,
      useFactory: () => new GetApiStatusUseCase(),
    },
    {
      provide: APP_FILTER,
      useClass: TechnicalExceptionFilter,
    },
  ],
})
export class AppModule {}
