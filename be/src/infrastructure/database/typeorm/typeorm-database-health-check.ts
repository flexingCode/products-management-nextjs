import { DataSource } from 'typeorm';
import type { DatabaseHealthCheck } from '../../../domain/health/database-health-check';

export class TypeOrmDatabaseHealthCheck implements DatabaseHealthCheck {
  constructor(private readonly dataSource: DataSource) {}

  async ping(): Promise<boolean> {
    try {
      if (!this.dataSource.isInitialized) {
        await this.dataSource.initialize();
      }
      await this.dataSource.query('SELECT 1');
      return true;
    } catch {
      return false;
    }
  }
}
