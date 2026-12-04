import { Controller, Get } from '@nestjs/common';
import { GetApiStatusUseCase } from '../../application/use-cases/get-api-status.use-case';
import type { ApiStatusResponseDto } from '../dto/api-status-response.dto';

@Controller()
export class RootController {
  constructor(private readonly getApiStatus: GetApiStatusUseCase) {}

  @Get()
  getRoot(): ApiStatusResponseDto {
    const status = this.getApiStatus.execute();
    return { message: status.message };
  }
}
