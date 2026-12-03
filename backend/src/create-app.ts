import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module';

export async function createApp() {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.use(helmet());
  app.getHttpAdapter().getInstance().disable('x-powered-by');
  return app;
}
