import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import {
  AUTH_COOKIE,
  AUTH_ERROR_CODES,
  AUTH_MESSAGES,
} from '../src/modules/auth/domain/auth.constants';
import { MAIL_SENDER } from '../src/modules/mail/application/mail-sender.interface';
import { OtpPurpose } from '../src/shared/domain/otp-purpose.enum';
import { UserStatus } from '../src/shared/domain/user-status.enum';
import { PrismaService } from '../src/shared/infrastructure/prisma/prisma.service';

interface MailpitMessageSummary {
  ID: string;
  To: Array<{ Address: string }>;
  Created: string;
}

interface MailpitListResponse {
  messages?: MailpitMessageSummary[];
}

interface MailpitMessageDetail {
  Text?: string;
}

interface ErrorBody {
  success: false;
  message: string;
  errorCode?: string;
}

interface LoginResponseBody {
  success: true;
  message: string;
  data: {
    accessToken: string;
    expiresInSeconds: number;
    refreshToken?: unknown;
    user: {
      id: string;
      email: string;
      roles: string[];
      status: string;
    };
  };
}

interface RefreshResponseBody {
  success: true;
  message: string;
  data: {
    accessToken: string;
    expiresInSeconds: number;
    refreshToken?: unknown;
  };
}

const MAILPIT_API_URL = process.env.MAILPIT_API_URL ?? 'http://localhost:8025';
const RUN_PREFIX = `e2e-auth-${Date.now()}-`;
const STRONG_PASSWORD = 'StrongPassword123!';
const NEW_STRONG_PASSWORD = 'NewStrongPassword456!';

function getSetCookies(headers: Record<string, unknown>): string[] {
  const raw = headers['set-cookie'];
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item));
  }
  if (typeof raw === 'string') {
    return [raw];
  }
  return [];
}

function findRefreshCookieHeader(
  headers: Record<string, unknown>,
): string | undefined {
  return getSetCookies(headers).find((cookie) =>
    cookie.startsWith(`${AUTH_COOKIE.NAME}=`),
  );
}

function extractCookiePair(setCookieHeader: string): string {
  return setCookieHeader.split(';')[0];
}

async function fetchLatestOtpFromMailpit(email: string): Promise<string> {
  const normalized = email.trim().toLowerCase();
  for (let attempt = 0; attempt < 15; attempt += 1) {
    const listRes = await fetch(`${MAILPIT_API_URL}/api/v1/messages`);
    if (listRes.ok) {
      const listData = (await listRes.json()) as MailpitListResponse;
      const matches = (listData.messages ?? []).filter((msg) =>
        msg.To?.some(
          (recipient) => recipient.Address.toLowerCase() === normalized,
        ),
      );
      if (matches.length > 0) {
        const latest = matches[0];
        const detailRes = await fetch(
          `${MAILPIT_API_URL}/api/v1/message/${latest.ID}`,
        );
        if (detailRes.ok) {
          const detail = (await detailRes.json()) as MailpitMessageDetail;
          const otpMatch = detail.Text?.match(/\b(\d{6})\b/);
          if (otpMatch) {
            return otpMatch[1];
          }
        }
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`Không tìm thấy OTP trong Mailpit cho email ${email}`);
}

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

describe('Auth Module (e2e with postgres_test + Mailpit)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  const makeEmail = (label: string) => `${RUN_PREFIX}${label}@rendvyn.test`;

  beforeAll(async () => {
    const testDatabaseUrl = resolveTestDatabaseUrl();
    if (!testDatabaseUrl) {
      throw new Error(
        'Thiếu TEST_DATABASE_URL. Hãy cấu hình biến môi trường hoặc BE_RendVyn/.env trước khi chạy E2E auth.',
      );
    }

    process.env.TEST_DATABASE_URL = testDatabaseUrl;
    process.env.DATABASE_URL = testDatabaseUrl;
    process.env.DIRECT_URL = testDatabaseUrl;

    process.env.JWT_ACCESS_SECRET ??= 'e2e-auth-test-access-secret';
    process.env.JWT_REFRESH_SECRET ??= 'e2e-auth-test-refresh-secret';
    process.env.AUTH_THROTTLE_LIMIT ??= '1000';
    process.env.AUTH_REFRESH_THROTTLE_LIMIT ??= '1000';
    process.env.MAIL_HOST ??= 'localhost';
    process.env.MAIL_PORT ??= '1025';
    process.env.MAIL_FROM ??= 'no-reply@rendvyn.local';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication({ rawBody: true });
    configureApp(app);
    await app.init();

    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    if (prisma) {
      await prisma.user.deleteMany({
        where: {
          email: {
            startsWith: RUN_PREFIX,
          },
        },
      });
    }
    if (app) {
      await app.close();
    }
  });

  it('register -> verify-email -> resend-otp -> login -> refresh rotation -> logout -> forgot/reset password', async () => {
    const server = app.getHttpServer() as App;
    const email = makeEmail('happy');

    // 1. Register validation 400
    await request(server)
      .post('/api/auth/register')
      .send({
        email: 'not-an-email',
        password: 'weak',
        fullName: 'A',
      })
      .expect(400);

    // 2. Register 201 + real OTP in Mailpit
    const registerRes = await request(server)
      .post('/api/auth/register')
      .send({
        email: `  ${email.toUpperCase()}  `,
        password: STRONG_PASSWORD,
        fullName: 'Nguyễn Văn An',
        phone: '0901234567',
      })
      .expect(201);

    expect(registerRes.body).toMatchObject({
      success: true,
      message: AUTH_MESSAGES.REGISTER_SUCCESS,
      data: {
        email,
        otpExpiresInSeconds: 300,
      },
    });

    // 3. Register duplicate email -> 409 EMAIL_ALREADY_EXISTS
    const dupRes = await request(server)
      .post('/api/auth/register')
      .send({
        email,
        password: STRONG_PASSWORD,
        fullName: 'Nguyễn Văn An',
      })
      .expect(409);
    expect((dupRes.body as ErrorBody).errorCode).toBe(
      AUTH_ERROR_CODES.EMAIL_ALREADY_EXISTS,
    );

    // 4. Login before verify -> 403 EMAIL_NOT_VERIFIED
    const unverifiedLoginRes = await request(server)
      .post('/api/auth/login')
      .send({ email, password: STRONG_PASSWORD })
      .expect(403);
    expect((unverifiedLoginRes.body as ErrorBody).errorCode).toBe(
      AUTH_ERROR_CODES.EMAIL_NOT_VERIFIED,
    );

    // 5. Resend OTP within 60s -> 429 OTP_COOLDOWN_ACTIVE
    const cooldownRes = await request(server)
      .post('/api/auth/resend-otp')
      .send({ email, purpose: OtpPurpose.VERIFY_EMAIL })
      .expect(429);
    expect((cooldownRes.body as ErrorBody).errorCode).toBe(
      AUTH_ERROR_CODES.OTP_COOLDOWN_ACTIVE,
    );

    // 6. Verify email with wrong OTP -> 400 OTP_INVALID
    const badOtpRes = await request(server)
      .post('/api/auth/verify-email')
      .send({ email, otpCode: '000000' })
      .expect(400);
    expect((badOtpRes.body as ErrorBody).errorCode).toBe(
      AUTH_ERROR_CODES.OTP_INVALID,
    );

    // 7. Verify email with real OTP from Mailpit -> 200
    const verifyOtp = await fetchLatestOtpFromMailpit(email);
    await request(server)
      .post('/api/auth/verify-email')
      .send({ email, otpCode: verifyOtp })
      .expect(200);

    // 8. Verify again -> 409 EMAIL_ALREADY_VERIFIED
    const alreadyVerifiedRes = await request(server)
      .post('/api/auth/verify-email')
      .send({ email, otpCode: verifyOtp })
      .expect(409);
    expect((alreadyVerifiedRes.body as ErrorBody).errorCode).toBe(
      AUTH_ERROR_CODES.EMAIL_ALREADY_VERIFIED,
    );

    // 9. Resend VERIFY_EMAIL after verified -> 409 EMAIL_ALREADY_VERIFIED
    const resendVerifiedRes = await request(server)
      .post('/api/auth/resend-otp')
      .send({ email, purpose: OtpPurpose.VERIFY_EMAIL })
      .expect(409);
    expect((resendVerifiedRes.body as ErrorBody).errorCode).toBe(
      AUTH_ERROR_CODES.EMAIL_ALREADY_VERIFIED,
    );

    // 10. Login with wrong password -> 401 INVALID_CREDENTIALS
    const badLoginRes = await request(server)
      .post('/api/auth/login')
      .send({ email, password: 'WrongPassword123!' })
      .expect(401);
    expect((badLoginRes.body as ErrorBody).errorCode).toBe(
      AUTH_ERROR_CODES.INVALID_CREDENTIALS,
    );

    // 11. Login 200 on device A & device B (no refreshToken in body, HttpOnly cookie set)
    const loginARes = await request(server)
      .post('/api/auth/login')
      .send({ email, password: STRONG_PASSWORD })
      .expect(200);

    const loginABody = loginARes.body as LoginResponseBody;
    expect(loginABody.data.accessToken).toBeTruthy();
    expect(loginABody.data.refreshToken).toBeUndefined();

    const cookieAHeader = findRefreshCookieHeader(loginARes.headers);
    expect(cookieAHeader).toBeDefined();
    expect(cookieAHeader).toContain('HttpOnly');
    expect(cookieAHeader).toContain('SameSite=Strict');
    expect(cookieAHeader).toContain(`Path=${AUTH_COOKIE.PATH}`);

    const cookieA = extractCookiePair(cookieAHeader!);

    const loginBRes = await request(server)
      .post('/api/auth/login')
      .send({ email, password: STRONG_PASSWORD })
      .expect(200);
    const cookieBHeader = findRefreshCookieHeader(loginBRes.headers);
    const cookieB = extractCookiePair(cookieBHeader!);

    // 12. Logout without bearer token -> 401
    await request(server).post('/api/auth/logout').expect(401);

    // 13. Logout device A -> revokes ONLY cookie A, clears cookie, device B still works
    const logoutARes = await request(server)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${loginABody.data.accessToken}`)
      .set('Cookie', cookieA)
      .expect(200);

    const clearedHeader = findRefreshCookieHeader(logoutARes.headers);
    expect(clearedHeader).toContain('Max-Age=0');
    expect(clearedHeader).toContain(`Path=${AUTH_COOKIE.PATH}`);

    // Device B refreshes cleanly (rotation)
    const refreshBRes = await request(server)
      .post('/api/auth/refresh')
      .set('Cookie', cookieB)
      .expect(200);

    const refreshBBody = refreshBRes.body as RefreshResponseBody;
    expect(refreshBBody.data.accessToken).toBeTruthy();
    expect(refreshBBody.data.refreshToken).toBeUndefined();

    const rotatedCookieBHeader = findRefreshCookieHeader(refreshBRes.headers);
    const rotatedCookieB = extractCookiePair(rotatedCookieBHeader!);

    // 14. Reuse detection: old cookie B -> 401 + revokes ALL sessions (rotatedCookieB too)
    const reuseRes = await request(server)
      .post('/api/auth/refresh')
      .set('Cookie', cookieB)
      .expect(401);
    expect((reuseRes.body as ErrorBody).errorCode).toBe(
      AUTH_ERROR_CODES.REFRESH_TOKEN_INVALID,
    );
    expect(findRefreshCookieHeader(reuseRes.headers)).toContain('Max-Age=0');

    await request(server)
      .post('/api/auth/refresh')
      .set('Cookie', rotatedCookieB)
      .expect(401);

    // 15. Forgot password for unknown email -> 200 (no email leak)
    await request(server)
      .post('/api/auth/forgot-password')
      .send({ email: makeEmail('nonexistent') })
      .expect(200);

    // 16. Forgot password -> Reset password -> login with new password
    await request(server)
      .post('/api/auth/forgot-password')
      .send({ email })
      .expect(200);

    const resetOtp = await fetchLatestOtpFromMailpit(email);
    await request(server)
      .post('/api/auth/reset-password')
      .send({ email, otpCode: resetOtp, newPassword: NEW_STRONG_PASSWORD })
      .expect(200);

    await request(server)
      .post('/api/auth/login')
      .send({ email, password: STRONG_PASSWORD })
      .expect(401);

    await request(server)
      .post('/api/auth/login')
      .send({ email, password: NEW_STRONG_PASSWORD })
      .expect(200);
  });

  it('enforces OTP expiry (400), max attempts (429), and ACCOUNT_LOCKED (403)', async () => {
    const server = app.getHttpServer() as App;
    const email = makeEmail('security');

    await request(server)
      .post('/api/auth/register')
      .send({
        email,
        password: STRONG_PASSWORD,
        fullName: 'Trần Thị Bảo',
      })
      .expect(201);

    // Force OTP expired in DB
    await prisma.otpCode.updateMany({
      where: { email, purpose: OtpPurpose.VERIFY_EMAIL },
      data: {
        expiresAt: new Date(Date.now() - 60_000),
        createdAt: new Date(Date.now() - 120_000),
      },
    });

    const expiredRes = await request(server)
      .post('/api/auth/verify-email')
      .send({ email, otpCode: '111111' })
      .expect(400);
    expect((expiredRes.body as ErrorBody).errorCode).toBe(
      AUTH_ERROR_CODES.OTP_EXPIRED,
    );

    // Resend succeeds after cooldown elapsed
    await request(server)
      .post('/api/auth/resend-otp')
      .send({ email, purpose: OtpPurpose.VERIFY_EMAIL })
      .expect(200);

    // 5 wrong attempts -> 429 OTP_MAX_ATTEMPTS
    for (let i = 0; i < 4; i += 1) {
      await request(server)
        .post('/api/auth/verify-email')
        .send({ email, otpCode: '000000' })
        .expect(400);
    }
    const maxAttemptsRes = await request(server)
      .post('/api/auth/verify-email')
      .send({ email, otpCode: '000000' })
      .expect(429);
    expect((maxAttemptsRes.body as ErrorBody).errorCode).toBe(
      AUTH_ERROR_CODES.OTP_MAX_ATTEMPTS,
    );

    // Lock account -> 403 ACCOUNT_LOCKED
    await prisma.user.update({
      where: { email },
      data: { status: UserStatus.LOCKED },
    });

    const lockedVerify = await request(server)
      .post('/api/auth/verify-email')
      .send({ email, otpCode: '000000' })
      .expect(403);
    expect((lockedVerify.body as ErrorBody).errorCode).toBe(
      AUTH_ERROR_CODES.ACCOUNT_LOCKED,
    );

    const lockedLogin = await request(server)
      .post('/api/auth/login')
      .send({ email, password: STRONG_PASSWORD })
      .expect(403);
    expect((lockedLogin.body as ErrorBody).errorCode).toBe(
      AUTH_ERROR_CODES.ACCOUNT_LOCKED,
    );

    // Verify unknown email -> 404 USER_NOT_FOUND
    const notFoundRes = await request(server)
      .post('/api/auth/verify-email')
      .send({ email: makeEmail('ghost'), otpCode: '123456' })
      .expect(404);
    expect((notFoundRes.body as ErrorBody).errorCode).toBe(
      AUTH_ERROR_CODES.USER_NOT_FOUND,
    );

    // Refresh missing cookie -> 401 REFRESH_TOKEN_INVALID + clears cookie
    const missingCookieRes = await request(server)
      .post('/api/auth/refresh')
      .expect(401);
    expect((missingCookieRes.body as ErrorBody).errorCode).toBe(
      AUTH_ERROR_CODES.REFRESH_TOKEN_INVALID,
    );
    expect(findRefreshCookieHeader(missingCookieRes.headers)).toContain(
      'Max-Age=0',
    );
  });

  it('returns 503 MAIL_DELIVERY_FAILED when MailSender fails during register', async () => {
    const failingModule: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(MAIL_SENDER)
      .useValue({
        sendOtpEmail: jest.fn().mockRejectedValue(new Error('SMTP down')),
      })
      .compile();

    const failingApp = failingModule.createNestApplication({ rawBody: true });
    configureApp(failingApp);
    await failingApp.init();

    try {
      const res = await request(failingApp.getHttpServer() as App)
        .post('/api/auth/register')
        .send({
          email: makeEmail('mail-down'),
          password: STRONG_PASSWORD,
          fullName: 'Lê Văn Lỗi',
        })
        .expect(503);

      expect((res.body as ErrorBody).errorCode).toBe(
        AUTH_ERROR_CODES.MAIL_DELIVERY_FAILED,
      );
    } finally {
      await failingApp.close();
    }
  });
});
