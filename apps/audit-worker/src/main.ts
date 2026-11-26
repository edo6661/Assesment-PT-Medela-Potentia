import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { loadRootEnv } from './load-env.js';

loadRootEnv();

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  app.enableShutdownHooks();
  Logger.log('Audit worker is running', 'AuditWorker');
}

bootstrap().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
