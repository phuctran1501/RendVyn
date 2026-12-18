import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';

async function bootstrap(): Promise<void> {
  // Bật rawBody để xác minh chữ ký webhook Stripe ở các module thanh toán sau này
  const app = await NestFactory.create(AppModule, { rawBody: true });
  configureApp(app);

  const configService = app.get(ConfigService);
  const nodeEnv = configService.get<string>('NODE_ENV') ?? 'development';

  if (nodeEnv !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('RENDVYN API')
      .setDescription('Tài liệu thử nghiệm API nội bộ cho Backend RENDVYN')
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document);
  }

  const port = Number(configService.get<string>('PORT') ?? 4000);
  await app.listen(port);
  Logger.log(`BE_RendVyn listening on port ${port}`, 'Bootstrap');
}

void bootstrap();
