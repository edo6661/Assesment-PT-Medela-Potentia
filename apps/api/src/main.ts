import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { loadRootEnv } from './load-env.js';

loadRootEnv();

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const port = Number(process.env.API_PORT ?? 3000);
  await app.listen(port);
  console.log(`API listening on http://localhost:${port}`);
}

await bootstrap();
