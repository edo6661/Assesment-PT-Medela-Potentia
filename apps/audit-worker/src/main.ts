import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { loadRootEnv } from './load-env.js';

loadRootEnv();

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  app.enableShutdownHooks();
  console.log('Audit worker started (scaffold idle)');
  setInterval(() => undefined, 60_000);
}

bootstrap().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
