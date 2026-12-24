import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import type { Express } from 'express';
import helmet from 'helmet';
import * as path from 'node:path';
import {
  DEFAULT_LOCAL_STORAGE_DIR,
  DEFAULT_STORAGE_DRIVER,
  STORAGE_ENV_KEYS,
} from './modules/storage/domain/storage.constants';
import { validationExceptionFactory } from './shared/presentation/pipes/validation-exception.factory';

/**
 * Chuẩn hóa cấu hình `trust proxy` cho Express để đọc IP thật sau reverse proxy
 * mà không tin mù quáng mọi hop `X-Forwarded-For` từ client.
 */
function resolveTrustProxy(
  rawValue: string | undefined,
  nodeEnv: string | undefined,
): boolean | number | string {
  const normalized = rawValue?.trim().toLowerCase();
  if (!normalized) {
    return nodeEnv === 'production' ? 1 : false;
  }
  if (normalized === 'false' || normalized === '0') {
    return false;
  }
  if (normalized === 'true') {
    return 1;
  }
  if (/^\d+$/.test(normalized)) {
    return Number(normalized);
  }
  return rawValue!.trim();
}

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

  const trustProxy = resolveTrustProxy(
    configService.get<string>('TRUST_PROXY'),
    configService.get<string>('NODE_ENV'),
  );
  const httpInstance = app.getHttpAdapter().getInstance() as Express;
  if (typeof httpInstance.set === 'function') {
    httpInstance.set('trust proxy', trustProxy);
  }

  app.use(helmet());
  app.use(cookieParser());
  app.enableCors({
    origin: corsOrigins,
    credentials: true,
  });

  // Chỉ mở static cho 2 thư mục công khai khi STORAGE_DRIVER=local; tuyệt đối không lộ private-files/
  const storageDriver = (
    configService.get<string>(STORAGE_ENV_KEYS.DRIVER) ?? DEFAULT_STORAGE_DRIVER
  )
    .trim()
    .toLowerCase();
  if (storageDriver === 'local') {
    const expressApp = app as NestExpressApplication;
    if (typeof expressApp.useStaticAssets === 'function') {
      const localDir =
        configService.get<string>(STORAGE_ENV_KEYS.LOCAL_STORAGE_DIR) ??
        DEFAULT_LOCAL_STORAGE_DIR;
      const baseStorageDir = path.resolve(process.cwd(), localDir);

      expressApp.useStaticAssets(path.join(baseStorageDir, 'public-images'), {
        prefix: '/local-storage/public-images/',
      });
      expressApp.useStaticAssets(path.join(baseStorageDir, 'public-objects'), {
        prefix: '/local-storage/public-objects/',
      });
    }
  }

  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      exceptionFactory: validationExceptionFactory,
    }),
  );
}
