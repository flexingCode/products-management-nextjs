import { ApiStatus } from '../../domain/entities/api-status';

export class GetApiStatusUseCase {
  execute(): ApiStatus {
    return new ApiStatus('API is up');
  }
}
