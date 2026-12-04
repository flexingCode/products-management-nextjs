import { Controller, Get, HttpException, HttpStatus } from '@nestjs/common';
import { GetHealthUseCase } from '../../application/use-cases/get-health.use-case';
import type { ServiceHealth } from '../../domain/health/service-health';

@Controller('health')
export class HealthController {
  constructor(private readonly getHealth: GetHealthUseCase) {}

  @Get()
  async show(): Promise<ServiceHealth> {
    const health = await this.getHealth.execute();
    if (health.database !== 'up') {
      throw new HttpException(health, HttpStatus.SERVICE_UNAVAILABLE);
    }
    return health;
  }
}
