import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { PrismaService } from '../src/shared/infrastructure/prisma/prisma.service';

describe('Health & Global HTTP Pipeline (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.JWT_ACCESS_SECRET ??= 'e2e-health-test-secret';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        $connect: jest.fn(),
        $disconnect: jest.fn(),
      })
      .compile();

    app = moduleFixture.createNestApplication({ rawBody: true });
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/health trả về 200 với envelope chuẩn và header X-Request-Id', async () => {
    const res = await request(app.getHttpServer() as App)
      .get('/api/health')
      .expect(200);

    expect(res.headers['x-request-id']).toBeTruthy();
    expect(res.body).toEqual({
      success: true,
      message: 'Hệ thống hoạt động bình thường',
      data: {
        status: 'ok',
        service: 'BE_RendVyn',
        timestamp: expect.any(String) as string,
      },
    });
  });

  it('GET /api/does-not-exist trả về 404 theo chuẩn { success: false, message }', async () => {
    const res = await request(app.getHttpServer() as App)
      .get('/api/does-not-exist')
      .set('x-request-id', 'custom-req-404')
      .expect(404);

    expect(res.headers['x-request-id']).toBe('custom-req-404');
    expect(res.body).toEqual({
      success: false,
      message: 'Không tìm thấy đường dẫn yêu cầu',
    });
  });
});
