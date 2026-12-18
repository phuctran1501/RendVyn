import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import { validationExceptionFactory } from './shared/presentation/pipes/validation-exception.factory';

/**
 * Áp dụng cấu hình HTTP dùng chung cho cả bootstrap ứng dụng và môi trường E2E test.
 */
export function configureApp(app: INestApplication): void {
  const configService = app.get(ConfigService);
  const rawCorsOrigin =
    configService.get<string>('CORS_ORIGIN') ?? 'http://localhost:3000';
  const corsOrigins = rawCorsOrigin
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);

  app.use(helmet());
  app.enableCors({
    origin: corsOrigins,
    credentials: true,
  });
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      exceptionFactory: validationExceptionFactory,
    }),
  );
}
