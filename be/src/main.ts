import { NestFactory } from '@nestjs/core';
import { EnvConfig } from './infrastructure/config/env.config';
import { loadRootEnv } from './infrastructure/config/load-root-env';
import { AppModule } from './presentation/app.module';

async function bootstrap(): Promise<void> {
  loadRootEnv();
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Jwt-Secret'],
  });
  const config = new EnvConfig();
  await app.listen(config.port);
}

void bootstrap();
