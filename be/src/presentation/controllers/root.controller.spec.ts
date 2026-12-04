import { Test, TestingModule } from '@nestjs/testing';
import { GetApiStatusUseCase } from '../../application/use-cases/get-api-status.use-case';
import { RootController } from './root.controller';

describe('RootController', () => {
  let controller: RootController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RootController],
      providers: [
        {
          provide: GetApiStatusUseCase,
          useFactory: () => new GetApiStatusUseCase(),
        },
      ],
    }).compile();

    controller = module.get(RootController);
  });

  it('returns that the API is up', () => {
    expect(controller.getRoot()).toEqual({ message: 'API is up' });
  });
});
