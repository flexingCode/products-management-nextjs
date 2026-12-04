import { GetHealthUseCase } from './get-health.use-case';

describe('GetHealthUseCase', () => {
  it('reports the API and the database up when postgres answers', async () => {
    const useCase = new GetHealthUseCase({
      ping: () => Promise.resolve(true),
    });

    await expect(useCase.execute()).resolves.toEqual({
      api: 'up',
      database: 'up',
    });
  });

  it('keeps the API up and marks the database down when the ping fails', async () => {
    const useCase = new GetHealthUseCase({
      ping: () => Promise.resolve(false),
    });

    await expect(useCase.execute()).resolves.toEqual({
      api: 'up',
      database: 'down',
    });
  });

  it('does not throw when the database check rejects', async () => {
    const useCase = new GetHealthUseCase({
      ping: () => Promise.reject(new Error('connect ECONNREFUSED')),
    });

    await expect(useCase.execute()).resolves.toEqual({
      api: 'up',
      database: 'down',
    });
  });
});
