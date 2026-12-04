import type { DataSource } from 'typeorm';
import { TypeOrmDatabaseHealthCheck } from './typeorm-database-health-check';

describe('TypeOrmDatabaseHealthCheck', () => {
  it('runs SELECT 1 when the connection is already open', async () => {
    const query = jest.fn().mockResolvedValue([{ '?column?': 1 }]);
    const dataSource = {
      isInitialized: true,
      initialize: jest.fn(),
      query,
    } as unknown as DataSource;

    const check = new TypeOrmDatabaseHealthCheck(dataSource);

    await expect(check.ping()).resolves.toBe(true);
    expect(query).toHaveBeenCalledWith('SELECT 1');
  });

  it('returns false instead of throwing when the query fails', async () => {
    const dataSource = {
      isInitialized: true,
      initialize: jest.fn(),
      query: jest.fn().mockRejectedValue(new Error('connect ECONNREFUSED')),
    } as unknown as DataSource;

    const check = new TypeOrmDatabaseHealthCheck(dataSource);

    await expect(check.ping()).resolves.toBe(false);
  });

  it('returns false when opening the connection fails', async () => {
    const dataSource = {
      isInitialized: false,
      initialize: jest
        .fn()
        .mockRejectedValue(new Error('connect ECONNREFUSED')),
      query: jest.fn(),
    } as unknown as DataSource;

    const check = new TypeOrmDatabaseHealthCheck(dataSource);

    await expect(check.ping()).resolves.toBe(false);
  });
});
