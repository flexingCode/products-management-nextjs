import type { INestApplicationContext } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { LoadInitialCatalogUseCase } from '../../application/use-cases/load-initial-catalog.use-case';
import { SeedAccessUsersUseCase } from '../../application/use-cases/seed-access-users.use-case';
import { loadRootEnv } from '../../infrastructure/config/load-root-env';
import { AppDataSource } from '../../infrastructure/database/typeorm/data-source';
import { LoadModule } from '../load.module';

async function main(): Promise<void> {
  loadRootEnv();
  let app: INestApplicationContext | undefined;
  try {
    app = await NestFactory.createApplicationContext(LoadModule, {
      logger: false,
    });
    const summary = await app.get(LoadInitialCatalogUseCase).execute();
    await app.get(SeedAccessUsersUseCase).execute();
    process.stdout.write(
      `Categorías: ${summary.categories}\nSubcategorías: ${summary.subcategories}\nProductos: ${summary.products}\n`,
    );
  } finally {
    await app?.close();
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
});
