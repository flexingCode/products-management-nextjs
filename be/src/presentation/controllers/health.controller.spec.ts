import { HttpException } from '@nestjs/common';
import { GetHealthUseCase } from '../../application/use-cases/get-health.use-case';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  it('returns 200 body when the database answers', async () => {
    const controller = new HealthController(
      new GetHealthUseCase({ ping: () => Promise.resolve(true) }),
    );

    await expect(controller.show()).resolves.toEqual({
      api: 'up',
      database: 'up',
    });
  });

  it('answers 503 with both statuses when the database is down', async () => {
    const controller = new HealthController(
      new GetHealthUseCase({
        ping: () => Promise.reject(new Error('connect ECONNREFUSED')),
      }),
    );

    await expect(controller.show()).rejects.toBeInstanceOf(HttpException);
    try {
      await controller.show();
    } catch (error) {
      const httpError = error as HttpException;
      expect(httpError.getStatus()).toBe(503);
      expect(httpError.getResponse()).toEqual({
        api: 'up',
        database: 'down',
      });
    }
  });
});
