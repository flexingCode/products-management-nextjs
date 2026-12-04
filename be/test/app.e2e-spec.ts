import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/presentation/app.module';

describe('RootController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('GET / returns that the API is up', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect({ message: 'API is up' });
  });

  afterEach(async () => {
    await app.close();
  });
});
