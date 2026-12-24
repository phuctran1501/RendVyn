import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import {
  MAX_STORAGE_FILE_SIZE_BYTES,
  STORAGE_ERROR_CODES,
} from '../src/modules/storage/domain/storage.constants';
import { Role } from '../src/shared/domain/role.enum';
import { UserStatus } from '../src/shared/domain/user-status.enum';
import { PrismaService } from '../src/shared/infrastructure/prisma/prisma.service';

interface ErrorResponseBody {
  success: false;
  message: string;
  errorCode?: string;
}

interface LoginResponseBody {
  success: true;
  data: {
    accessToken: string;
  };
}

interface PublicImageResponseBody {
  success: true;
  message: string;
  data: {
    url: string;
    publicId: string;
    mimeType: string;
    sizeBytes: number;
  };
}

interface PrivateFileUploadResponseBody {
  success: true;
  message: string;
  data: {
    id: string;
    resourceType: string;
    mimeType: string;
    sizeBytes: number;
    url?: unknown;
    storageKey?: unknown;
  };
}

const RUN_PREFIX = `e2e-storage-${Date.now()}-`;
const TEST_STORAGE_DIR = `local_storage/${RUN_PREFIX}files`;
const TEST_PASSWORD = 'StrongPassword123!';

const VALID_PNG = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
]);
const VALID_JPEG = Buffer.from([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
]);
const VALID_PDF = Buffer.from(
  '%PDF-1.7\n% RendVyn test private file\n',
  'ascii',
);
const FAKE_SVG = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>');

function resolveTestDatabaseUrl(): string | undefined {
  if (process.env.TEST_DATABASE_URL?.trim()) {
    return process.env.TEST_DATABASE_URL.trim();
  }

  const envFilePath = resolve(__dirname, '..', '.env');
  if (!existsSync(envFilePath)) {
    return undefined;
  }

  const lines = readFileSync(envFilePath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('TEST_DATABASE_URL=')) {
      continue;
    }
    const rawValue = trimmed.slice('TEST_DATABASE_URL='.length).trim();
    const unquoted =
      (rawValue.startsWith('"') && rawValue.endsWith('"')) ||
      (rawValue.startsWith("'") && rawValue.endsWith("'"))
        ? rawValue.slice(1, -1)
        : rawValue;
    return unquoted || undefined;
  }

  return undefined;
}

describe('Storage Module (e2e with STORAGE_DRIVER=local + postgres_test)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  let ownerId: string;
  let ownerToken: string;
  let otherUserId: string;
  let otherUserToken: string;
  let adminId: string;
  let adminToken: string;

  const createdUserIds: string[] = [];

  async function createAndLoginUser(
    label: string,
    roles: Role[],
  ): Promise<{ id: string; accessToken: string }> {
    const email = `${RUN_PREFIX}${label}@rendvyn.test`;
    const passwordHash = await bcrypt.hash(TEST_PASSWORD, 10);
    const user = await prisma.user.create({
      data: {
        email,
        fullName: `Storage Test ${label}`,
        passwordHash,
        roles,
        status: UserStatus.ACTIVE,
        emailVerifiedAt: new Date(),
      },
    });
    createdUserIds.push(user.id);

    const loginRes = await request(app.getHttpServer() as App)
      .post('/api/auth/login')
      .send({ email, password: TEST_PASSWORD })
      .expect(200);

    const body = loginRes.body as LoginResponseBody;
    return { id: user.id, accessToken: body.data.accessToken };
  }

  beforeAll(async () => {
    const testDatabaseUrl = resolveTestDatabaseUrl();
    if (!testDatabaseUrl) {
      throw new Error(
        'Thiếu TEST_DATABASE_URL. Hãy cấu hình biến môi trường hoặc BE_RendVyn/.env trước khi chạy E2E storage.',
      );
    }

    process.env.TEST_DATABASE_URL = testDatabaseUrl;
    process.env.DATABASE_URL = testDatabaseUrl;
    process.env.DIRECT_URL = testDatabaseUrl;
    process.env.STORAGE_DRIVER = 'local';
    process.env.LOCAL_STORAGE_DIR = TEST_STORAGE_DIR;
    process.env.JWT_ACCESS_SECRET ??= 'e2e-storage-test-access-secret';
    process.env.JWT_REFRESH_SECRET ??= 'e2e-storage-test-refresh-secret';
    process.env.THROTTLE_LIMIT ??= '1000';
    process.env.AUTH_THROTTLE_LIMIT ??= '1000';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();

    prisma = app.get(PrismaService);

    const owner = await createAndLoginUser('owner', [Role.CUSTOMER]);
    ownerId = owner.id;
    ownerToken = owner.accessToken;

    const other = await createAndLoginUser('other', [Role.CUSTOMER]);
    otherUserId = other.id;
    otherUserToken = other.accessToken;

    const admin = await createAndLoginUser('admin', [Role.ADMIN]);
    adminId = admin.id;
    adminToken = admin.accessToken;
  });

  afterAll(async () => {
    if (prisma && createdUserIds.length > 0) {
      await prisma.privateFile.deleteMany({
        where: { ownerId: { in: createdUserIds } },
      });
      await prisma.refreshToken.deleteMany({
        where: { userId: { in: createdUserIds } },
      });
      await prisma.user.deleteMany({
        where: { id: { in: createdUserIds } },
      });
    }

    await rm(resolve(process.cwd(), TEST_STORAGE_DIR), {
      recursive: true,
      force: true,
    });

    if (app) {
      await app.close();
    }
  });

  describe('POST /api/storage/public-images', () => {
    it('trả 401 khi chưa đăng nhập', async () => {
      await request(app.getHttpServer() as App)
        .post('/api/storage/public-images')
        .attach('file', VALID_PNG, 'sample.png')
        .expect(401);
    });

    it('trả 201 khi tải ảnh PNG hợp lệ', async () => {
      const res = await request(app.getHttpServer() as App)
        .post('/api/storage/public-images')
        .set('Authorization', `Bearer ${ownerToken}`)
        .field('folder', 'products')
        .attach('file', VALID_PNG, 'chair.png')
        .expect(201);

      const body = res.body as PublicImageResponseBody;
      expect(body.success).toBe(true);
      expect(body.data.url).toMatch(
        /^\/local-storage\/public-images\/products\/.+\.png$/,
      );
      expect(body.data.publicId).toMatch(/^rendvyn\/products\//);
      expect(body.data.mimeType).toBe('image/png');
      expect(body.data.sizeBytes).toBe(VALID_PNG.length);

      const staticRes = await request(app.getHttpServer() as App)
        .get(body.data.url)
        .buffer(true)
        .parse((res, callback) => {
          const chunks: Buffer[] = [];
          res.on('data', (chunk: Buffer) => chunks.push(chunk));
          res.on('end', () => callback(null, Buffer.concat(chunks)));
        })
        .expect(200);
      expect((staticRes.body as Buffer).equals(VALID_PNG)).toBe(true);
    });

    it('trả 400 khi giả đuôi .jpg nhưng nội dung là SVG hoặc PDF', async () => {
      const svgRes = await request(app.getHttpServer() as App)
        .post('/api/storage/public-images')
        .set('Authorization', `Bearer ${ownerToken}`)
        .attach('file', FAKE_SVG, {
          filename: 'xss.jpg',
          contentType: 'image/jpeg',
        })
        .expect(400);

      expect((svgRes.body as ErrorResponseBody).errorCode).toBe(
        STORAGE_ERROR_CODES.INVALID_FILE_TYPE,
      );

      const pdfRes = await request(app.getHttpServer() as App)
        .post('/api/storage/public-images')
        .set('Authorization', `Bearer ${ownerToken}`)
        .attach('file', VALID_PDF, {
          filename: 'doc.pdf',
          contentType: 'application/pdf',
        })
        .expect(400);

      expect((pdfRes.body as ErrorResponseBody).errorCode).toBe(
        STORAGE_ERROR_CODES.INVALID_FILE_TYPE,
      );
    });

    it('trả 413 khi tệp vượt quá 5 MB', async () => {
      const oversized = Buffer.concat([
        VALID_PNG,
        Buffer.alloc(MAX_STORAGE_FILE_SIZE_BYTES),
      ]);

      const res = await request(app.getHttpServer() as App)
        .post('/api/storage/public-images')
        .set('Authorization', `Bearer ${ownerToken}`)
        .attach('file', oversized, 'huge.png')
        .expect(413);

      expect((res.body as ErrorResponseBody).errorCode).toBe(
        STORAGE_ERROR_CODES.PAYLOAD_TOO_LARGE,
      );
    });
  });

  describe('POST /api/storage/private-files & GET /api/storage/private-files/:id', () => {
    let uploadedPdfId: string;

    it('trả 401 khi upload chưa đăng nhập', async () => {
      await request(app.getHttpServer() as App)
        .post('/api/storage/private-files')
        .field('resourceType', 'SHOP_VERIFICATION')
        .attach('file', VALID_PDF, 'license.pdf')
        .expect(401);
    });

    it('trả 201 khi upload PDF không truyền resourceId và KHÔNG lộ url/storageKey', async () => {
      const res = await request(app.getHttpServer() as App)
        .post('/api/storage/private-files')
        .set('Authorization', `Bearer ${ownerToken}`)
        .field('resourceType', 'SHOP_VERIFICATION')
        .attach('file', VALID_PDF, 'license.pdf')
        .expect(201);

      const body = res.body as PrivateFileUploadResponseBody;
      expect(body.success).toBe(true);
      expect(body.data.resourceType).toBe('SHOP_VERIFICATION');
      expect(body.data.mimeType).toBe('application/pdf');
      expect(body.data.sizeBytes).toBe(VALID_PDF.length);
      expect(body.data.url).toBeUndefined();
      expect(body.data.storageKey).toBeUndefined();

      uploadedPdfId = body.data.id;

      const dbRecord = await prisma.privateFile.findUnique({
        where: { id: uploadedPdfId },
      });
      expect(dbRecord).not.toBeNull();
      expect(dbRecord?.ownerId).toBe(ownerId);
      expect(dbRecord?.resourceId).toBeNull();
    });

    it('trả 201 khi upload JPEG có resourceId UUID hợp lệ', async () => {
      const resourceId = randomUUID();
      const res = await request(app.getHttpServer() as App)
        .post('/api/storage/private-files')
        .set('Authorization', `Bearer ${ownerToken}`)
        .field('resourceType', 'RETURN_EVIDENCE')
        .field('resourceId', resourceId)
        .attach('file', VALID_JPEG, 'damage.jpg')
        .expect(201);

      const body = res.body as PrivateFileUploadResponseBody;
      expect(body.data.mimeType).toBe('image/jpeg');

      const dbRecord = await prisma.privateFile.findUnique({
        where: { id: body.data.id },
      });
      expect(dbRecord?.resourceId).toBe(resourceId);
    });

    it('trả 400 khi resourceType sai hoặc file là SVG', async () => {
      await request(app.getHttpServer() as App)
        .post('/api/storage/private-files')
        .set('Authorization', `Bearer ${ownerToken}`)
        .field('resourceType', 'INVALID_TYPE')
        .attach('file', VALID_PDF, 'license.pdf')
        .expect(400);

      await request(app.getHttpServer() as App)
        .post('/api/storage/private-files')
        .set('Authorization', `Bearer ${ownerToken}`)
        .field('resourceType', 'DISPUTE_EVIDENCE')
        .attach('file', FAKE_SVG, 'bad.svg')
        .expect(400);
    });

    it('trả 413 khi tệp riêng tư vượt quá 5 MB', async () => {
      const oversized = Buffer.concat([
        VALID_PDF,
        Buffer.alloc(MAX_STORAGE_FILE_SIZE_BYTES),
      ]);

      const res = await request(app.getHttpServer() as App)
        .post('/api/storage/private-files')
        .set('Authorization', `Bearer ${ownerToken}`)
        .field('resourceType', 'COD_REFUND_PROOF')
        .attach('file', oversized, 'huge.pdf')
        .expect(413);

      expect((res.body as ErrorResponseBody).errorCode).toBe(
        STORAGE_ERROR_CODES.PAYLOAD_TOO_LARGE,
      );
    });

    it('trả 401 khi truy cập không có token, 400 khi sai UUID, 404 khi không tồn tại', async () => {
      await request(app.getHttpServer() as App)
        .get(`/api/storage/private-files/${uploadedPdfId}`)
        .expect(401);

      await request(app.getHttpServer() as App)
        .get('/api/storage/private-files/not-a-uuid')
        .set('Authorization', `Bearer ${ownerToken}`)
        .expect(400);

      await request(app.getHttpServer() as App)
        .get(`/api/storage/private-files/${randomUUID()}`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .expect(404);
    });

    it('trả 403 khi người dùng khác truy cập tệp riêng tư', async () => {
      expect(otherUserId).not.toBe(ownerId);
      const res = await request(app.getHttpServer() as App)
        .get(`/api/storage/private-files/${uploadedPdfId}`)
        .set('Authorization', `Bearer ${otherUserToken}`)
        .expect(403);

      expect((res.body as ErrorResponseBody).errorCode).toBe(
        STORAGE_ERROR_CODES.PRIVATE_FILE_FORBIDDEN,
      );
    });

    it('trả 200 stream nhị phân cho chủ sở hữu và ADMIN kèm header bảo mật', async () => {
      const ownerRes = await request(app.getHttpServer() as App)
        .get(`/api/storage/private-files/${uploadedPdfId}`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .buffer(true)
        .parse((res, callback) => {
          const chunks: Buffer[] = [];
          res.on('data', (chunk: Buffer) => chunks.push(chunk));
          res.on('end', () => callback(null, Buffer.concat(chunks)));
        })
        .expect(200);

      expect(ownerRes.headers['content-type']).toContain('application/pdf');
      expect(ownerRes.headers['cache-control']).toBe('private, no-store');
      expect(ownerRes.headers['x-content-type-options']).toBe('nosniff');
      expect((ownerRes.body as Buffer).equals(VALID_PDF)).toBe(true);

      expect(adminId).not.toBe(ownerId);
      await request(app.getHttpServer() as App)
        .get(`/api/storage/private-files/${uploadedPdfId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      const dbRecord = await prisma.privateFile.findUnique({
        where: { id: uploadedPdfId },
      });
      await request(app.getHttpServer() as App)
        .get(`/local-storage/private-files/${dbRecord?.storageKey}`)
        .expect(404);
    });
  });
});
