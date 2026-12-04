import { Module } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AuthorizeUseCase } from '../application/use-cases/authorize.use-case';
import { LoginUseCase } from '../application/use-cases/login.use-case';
import { HmacAccessToken } from '../infrastructure/auth/hmac-access-token';
import { TypeOrmUserRepository } from '../infrastructure/database/typeorm/typeorm-user.repository';
import { AuthController } from './controllers/auth.controller';
import { DatabaseModule } from './database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [AuthController],
  providers: [
    {
      provide: LoginUseCase,
      inject: [DataSource],
      useFactory: (dataSource: DataSource) =>
        new LoginUseCase(
          new TypeOrmUserRepository(dataSource),
          new HmacAccessToken(),
        ),
    },
    {
      provide: AuthorizeUseCase,
      useFactory: () => new AuthorizeUseCase(new HmacAccessToken()),
    },
  ],
  exports: [AuthorizeUseCase],
})
export class AuthModule {}
