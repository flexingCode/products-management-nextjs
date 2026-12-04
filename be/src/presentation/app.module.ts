import { Module } from '@nestjs/common';
import { GetApiStatusUseCase } from '../application/use-cases/get-api-status.use-case';
import { RootController } from './controllers/root.controller';

@Module({
  controllers: [RootController],
  providers: [
    {
      provide: GetApiStatusUseCase,
      useFactory: () => new GetApiStatusUseCase(),
    },
  ],
})
export class AppModule {}
