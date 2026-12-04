import { Controller, Get, Headers, Query } from '@nestjs/common';
import { LoginUseCase } from '../../application/use-cases/login.use-case';
import { readJwtSecret } from '../auth/read-request-auth';

@Controller('auth')
export class AuthController {
  constructor(private readonly loginUseCase: LoginUseCase) {}

  @Get('login')
  login(
    @Query('username') username: string | undefined,
    @Query('password') password: string | undefined,
    @Headers('x-jwt-secret') secret: string | string[] | undefined,
  ): Promise<{ accessToken: string }> {
    return this.loginUseCase.execute({
      username: username ?? '',
      password: password ?? '',
      secret: readJwtSecret(secret),
    });
  }
}
