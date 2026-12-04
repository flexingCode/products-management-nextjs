import type { DatabaseHealthCheck } from '../../domain/health/database-health-check';
import type { ServiceHealth } from '../../domain/health/service-health';

export class GetHealthUseCase {
  constructor(private readonly database: DatabaseHealthCheck) {}

  async execute(): Promise<ServiceHealth> {
    try {
      const connected = await this.database.ping();
      return { api: 'up', database: connected ? 'up' : 'down' };
    } catch {
      return { api: 'up', database: 'down' };
    }
  }
}
