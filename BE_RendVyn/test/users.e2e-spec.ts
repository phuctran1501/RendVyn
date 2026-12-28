import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import {
  ProductStatus as PrismaProductStatus,
  ProductVariantStatus as PrismaVariantStatus,
  ShopApprovalStatus,
} from '@prisma/client';
import * as bcrypt from 'bcrypt';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { AUTH_COOKIE } from '../src/modules/auth/domain/auth.constants';
import { USERS_ERROR_CODES } from '../src/modules/users/domain/users.constants';
import { Role } from '../src/shared/domain/role.enum';
import { UserStatus } from '../src/shared/domain/user-status.enum';
import { PrismaService } from '../src/shared/infrastructure/prisma/prisma.service';

interface Envelope<T> {
  success: boolean;
  message: string;
  errorCode?: string;
  data: T;
}

interface LoginData {
  accessToken: string;
}

interface AddressData {
  id: string;
  recipientName: string;
  phone: string;
  provinceCode: string;
  districtName: string | null;
  wardName: string;
  streetAddress: string;
  isDefault: boolean;
}

interface WishlistListData {
  items: Array<{
    id: string;
    productId: string;
    product: {
      id: string;
      name: string;
      slug: string;
      thumbnailUrl: string | null;
      minPriceVnd: number | null;
      isInStock: boolean;
      status: string;
      shop: { id: string; name: string; slug: string };
    };
  }>;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface AdminUsersListData {
  items: Array<{
    id: string;
    email: string;
    roles: string[];
    status: string;
    passwordHash?: unknown;
  }>;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const RUN_PREFIX = `e2e-users-${Date.now()}-`;
const TEST_PASSWORD = 'StrongPassword123!';
const NON_EXISTENT_UUID = '00000000-0000-4000-8000-000000000999';

function extractCookiePair(headers: Record<string, unknown>): string {
  const raw = headers['set-cookie'];
  const list = Array.isArray(raw)
    ? raw.map((item) => String(item))
    : typeof raw === 'string'
      ? [raw]
      : [];
  const header = list.find((c) => c.startsWith(`${AUTH_COOKIE.NAME}=`));
  return header ? header.split(';')[0] : '';
}

describe('Users Module (e2e with postgres_test)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  let adminId = '';
  let adminToken = '';
  let customerAId = '';
  let customerAToken = '';
  let customerBId = '';
  let customerBToken = '';
  let customerBCookie = '';
  let sellerId = '';
  let shopId = '';
  let categoryId = '';
  let activeProductId = '';
  let inactiveProductId = '';

  const makeEmail = (name: string) => `${RUN_PREFIX}${name}@rendvyn.test`;

  async function loginAs(
    email: string,
  ): Promise<{ token: string; cookie: string }> {
    const res = await request(app.getHttpServer() as App)
      .post('/api/auth/login')
      .send({ email, password: TEST_PASSWORD })
      .expect(200);
    const body = res.body as Envelope<LoginData>;
    return {
      token: body.data.accessToken,
      cookie: extractCookiePair(res.headers),
    };
  }

  beforeAll(async () => {
    process.env.JWT_ACCESS_SECRET ??= 'e2e-users-test-access-secret';
    process.env.JWT_REFRESH_SECRET ??= 'e2e-users-test-refresh-secret';
    process.env.AUTH_THROTTLE_LIMIT ??= '1000';

    if (process.env.TEST_DATABASE_URL) {
      process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
      process.env.DIRECT_URL = process.env.TEST_DATABASE_URL;
    }

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication({ rawBody: true });
    configureApp(app);
    await app.init();

    prisma = app.get(PrismaService);

    const passwordHash = await bcrypt.hash(TEST_PASSWORD, 10);
    const verifiedAt = new Date();

    const [admin, customerA, customerB, seller] = await Promise.all([
      prisma.user.create({
        data: {
          email: makeEmail('admin'),
          passwordHash,
          fullName: 'Quản trị viên E2E',
          roles: [Role.ADMIN],
          status: UserStatus.ACTIVE,
          emailVerifiedAt: verifiedAt,
        },
      }),
      prisma.user.create({
        data: {
          email: makeEmail('customer-a'),
          passwordHash,
          fullName: 'Nguyễn Khách A',
          roles: [Role.CUSTOMER],
          status: UserStatus.ACTIVE,
          emailVerifiedAt: verifiedAt,
        },
      }),
      prisma.user.create({
        data: {
          email: makeEmail('customer-b'),
          passwordHash,
          fullName: 'Trần Khách B',
          roles: [Role.CUSTOMER],
          status: UserStatus.ACTIVE,
          emailVerifiedAt: verifiedAt,
        },
      }),
      prisma.user.create({
        data: {
          email: makeEmail('seller'),
          passwordHash,
          fullName: 'Lê Chủ Shop',
          roles: [Role.CUSTOMER, Role.SELLER],
          status: UserStatus.ACTIVE,
          emailVerifiedAt: verifiedAt,
        },
      }),
    ]);

    adminId = admin.id;
    customerAId = customerA.id;
    customerBId = customerB.id;
    sellerId = seller.id;

    const category = await prisma.category.create({
      data: {
        name: 'Ghế E2E',
        slug: `${RUN_PREFIX}cat`,
        isActive: true,
      },
    });
    categoryId = category.id;

    const shop = await prisma.shop.create({
      data: {
        ownerId: sellerId,
        name: 'Nội thất E2E',
        slug: `${RUN_PREFIX}shop`,
        provinceCode: '79',
        approvalStatus: ShopApprovalStatus.APPROVED,
      },
    });
    shopId = shop.id;

    const activeProduct = await prisma.product.create({
      data: {
        shopId,
        categoryId,
        name: 'Sofa E2E Active',
        slug: `${RUN_PREFIX}sofa-active`,
        description: 'Sản phẩm test còn hàng',
        status: PrismaProductStatus.ACTIVE,
        media: {
          create: {
            mediaType: 'IMAGE',
            url: 'https://example.com/sofa.webp',
            sortOrder: 0,
          },
        },
        variants: {
          create: [
            {
              sku: `${RUN_PREFIX}SKU-1`,
              color: 'Xanh',
              material: 'Vải',
              widthCm: 180,
              depthCm: 80,
              heightCm: 75,
              priceVnd: 5_000_000,
              totalStock: 10,
              reservedStock: 2,
              status: PrismaVariantStatus.ACTIVE,
            },
            {
              sku: `${RUN_PREFIX}SKU-2`,
              color: 'Xám',
              material: 'Vải',
              widthCm: 200,
              depthCm: 85,
              heightCm: 75,
              priceVnd: 3_500_000,
              totalStock: 5,
              reservedStock: 5,
              status: PrismaVariantStatus.ACTIVE,
            },
          ],
        },
      },
    });
    activeProductId = activeProduct.id;

    const inactiveProduct = await prisma.product.create({
      data: {
        shopId,
        categoryId,
        name: 'Bàn E2E Inactive',
        slug: `${RUN_PREFIX}table-inactive`,
        description: 'Sản phẩm test ngừng bán',
        status: PrismaProductStatus.INACTIVE,
      },
    });
    inactiveProductId = inactiveProduct.id;

    adminToken = (await loginAs(makeEmail('admin'))).token;
    customerAToken = (await loginAs(makeEmail('customer-a'))).token;
    const customerBLogin = await loginAs(makeEmail('customer-b'));
    customerBToken = customerBLogin.token;
    customerBCookie = customerBLogin.cookie;
  });

  afterAll(async () => {
    if (prisma) {
      await prisma.wishlistItem.deleteMany({
        where: { userId: { in: [customerAId, customerBId] } },
      });
      await prisma.product.deleteMany({
        where: { id: { in: [activeProductId, inactiveProductId] } },
      });
      await prisma.shop.deleteMany({ where: { id: shopId } });
      await prisma.category.deleteMany({ where: { id: categoryId } });
      await prisma.user.deleteMany({
        where: { id: { in: [adminId, customerAId, customerBId, sellerId] } },
      });
    }
    if (app) {
      await app.close();
    }
  });

  it('handles GET/PATCH /api/users/me safely without leaking passwordHash or allowing privilege escalation', async () => {
    const server = app.getHttpServer() as App;

    await request(server).get('/api/users/me').expect(401);

    const meRes = await request(server)
      .get('/api/users/me')
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(200);

    const meData = (meRes.body as Envelope<Record<string, unknown>>).data;
    expect(meData.email).toBe(makeEmail('customer-a'));
    expect(meData).not.toHaveProperty('passwordHash');

    await request(server)
      .patch('/api/users/me')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ phone: '123' })
      .expect(400);

    const patchRes = await request(server)
      .patch('/api/users/me')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        fullName: 'Nguyễn Khách A Mới',
        phone: '0987654321',
        avatarUrl: 'https://example.com/avatar.webp',
        roles: [Role.ADMIN],
        status: UserStatus.LOCKED,
      })
      .expect(200);

    const updated = (patchRes.body as Envelope<Record<string, unknown>>).data;
    expect(updated.fullName).toBe('Nguyễn Khách A Mới');
    expect(updated.phone).toBe('0987654321');
    expect(updated.roles).toEqual([Role.CUSTOMER]);
    expect(updated.status).toBe(UserStatus.ACTIVE);
    expect(updated).not.toHaveProperty('passwordHash');
  });

  it('handles 2-level addresses CRUD, ownership checks, and default promotion', async () => {
    const server = app.getHttpServer() as App;

    // Pure ADMIN does not have CUSTOMER role
    await request(server)
      .get('/api/users/me/addresses')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(403);

    // Invalid UUID param -> 400
    await request(server)
      .patch('/api/users/me/addresses/not-a-uuid')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ streetAddress: '999 Đường Mới' })
      .expect(400);

    // First address auto becomes default
    const addr1Res = await request(server)
      .post('/api/users/me/addresses')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        recipientName: 'Nguyễn Văn A',
        phone: '0901234567',
        provinceCode: '79',
        districtName: null,
        wardName: 'Phường Bến Nghé',
        streetAddress: '123 Lê Lợi',
        isDefault: false,
      })
      .expect(201);
    const addr1 = (addr1Res.body as Envelope<AddressData>).data;
    expect(addr1.isDefault).toBe(true);
    expect(addr1.districtName).toBeNull();

    // Second address with isDefault=true clears addr1
    const addr2Res = await request(server)
      .post('/api/users/me/addresses')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        recipientName: 'Nguyễn Văn A',
        phone: '0901234567',
        provinceCode: '01',
        wardName: 'Phường Tràng Tiền',
        streetAddress: '45 Hai Bà Trưng',
        isDefault: true,
      })
      .expect(201);
    const addr2 = (addr2Res.body as Envelope<AddressData>).data;
    expect(addr2.isDefault).toBe(true);

    // List returns default first
    const listRes = await request(server)
      .get('/api/users/me/addresses')
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(200);
    const list = (listRes.body as Envelope<AddressData[]>).data;
    expect(list[0].id).toBe(addr2.id);
    expect(list[1].id).toBe(addr1.id);
    expect(list[1].isDefault).toBe(false);

    // Customer B cannot update or delete Customer A's address -> 403
    const forbidPatch = await request(server)
      .patch(`/api/users/me/addresses/${addr1.id}`)
      .set('Authorization', `Bearer ${customerBToken}`)
      .send({ streetAddress: 'Đường khác' })
      .expect(403);
    expect((forbidPatch.body as Envelope<null>).errorCode).toBe(
      USERS_ERROR_CODES.ADDRESS_FORBIDDEN,
    );

    await request(server)
      .delete(`/api/users/me/addresses/${addr1.id}`)
      .set('Authorization', `Bearer ${customerBToken}`)
      .expect(403);

    // Missing address -> 404
    await request(server)
      .patch(`/api/users/me/addresses/${NON_EXISTENT_UUID}`)
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ streetAddress: 'Đường khác' })
      .expect(404);

    // Deleting default addr2 promotes addr1 to default
    await request(server)
      .delete(`/api/users/me/addresses/${addr2.id}`)
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(200);

    const afterDeleteRes = await request(server)
      .get('/api/users/me/addresses')
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(200);
    const afterList = (afterDeleteRes.body as Envelope<AddressData[]>).data;
    expect(afterList).toHaveLength(1);
    expect(afterList[0].id).toBe(addr1.id);
    expect(afterList[0].isDefault).toBe(true);
  });

  it('handles wishlist add, duplicate 409, inactive 404, joined list, and remove', async () => {
    const server = app.getHttpServer() as App;

    // Inactive product -> 404
    await request(server)
      .post('/api/users/me/wishlist')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ productId: inactiveProductId })
      .expect(404);

    // Add active product -> 201
    await request(server)
      .post('/api/users/me/wishlist')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ productId: activeProductId })
      .expect(201);

    // Duplicate -> 409
    const dupRes = await request(server)
      .post('/api/users/me/wishlist')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ productId: activeProductId })
      .expect(409);
    expect((dupRes.body as Envelope<null>).errorCode).toBe(
      USERS_ERROR_CODES.WISHLIST_ITEM_ALREADY_EXISTS,
    );

    // List returns minPriceVnd, isInStock, thumbnailUrl, shop
    const listRes = await request(server)
      .get('/api/users/me/wishlist?page=1&limit=10')
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(200);
    const wishlistData = (listRes.body as Envelope<WishlistListData>).data;
    expect(wishlistData.pagination.total).toBe(1);
    expect(wishlistData.items[0].product).toMatchObject({
      id: activeProductId,
      thumbnailUrl: 'https://example.com/sofa.webp',
      minPriceVnd: 3_500_000,
      isInStock: true,
      status: PrismaProductStatus.ACTIVE,
      shop: {
        id: shopId,
        name: 'Nội thất E2E',
      },
    });

    // Remove -> 200, second remove -> 404
    await request(server)
      .delete(`/api/users/me/wishlist/${activeProductId}`)
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(200);

    await request(server)
      .delete(`/api/users/me/wishlist/${activeProductId}`)
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(404);
  });

  it('handles ADMIN list/filter users and LOCKED/ACTIVE status revocation', async () => {
    const server = app.getHttpServer() as App;

    // Customer cannot call admin endpoints
    await request(server)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(403);

    // Admin filters by search & role & status
    const listRes = await request(server)
      .get(`/api/admin/users?search=${RUN_PREFIX}&role=CUSTOMER&status=ACTIVE`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    const listData = (listRes.body as Envelope<AdminUsersListData>).data;
    expect(listData.items.length).toBeGreaterThanOrEqual(2);
    expect(listData.items[0]).not.toHaveProperty('passwordHash');

    // Cannot lock self -> 400
    await request(server)
      .patch(`/api/admin/users/${adminId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: UserStatus.LOCKED })
      .expect(400);

    // Unchanged status -> 409
    await request(server)
      .patch(`/api/admin/users/${customerBId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: UserStatus.ACTIVE })
      .expect(409);

    // Lock customerB -> revokes refresh tokens & blocks /users/me with 403
    const lockRes = await request(server)
      .patch(`/api/admin/users/${customerBId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: UserStatus.LOCKED, reason: 'Kiểm thử khóa tài khoản' })
      .expect(200);
    expect((lockRes.body as Envelope<{ status: string }>).data.status).toBe(
      UserStatus.LOCKED,
    );

    await request(server)
      .get('/api/users/me')
      .set('Authorization', `Bearer ${customerBToken}`)
      .expect(403);

    await request(server)
      .post('/api/auth/refresh')
      .set('Cookie', customerBCookie)
      .expect(401);

    // Unlock customerB -> ACTIVE
    const unlockRes = await request(server)
      .patch(`/api/admin/users/${customerBId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: UserStatus.ACTIVE })
      .expect(200);
    expect((unlockRes.body as Envelope<{ status: string }>).data.status).toBe(
      UserStatus.ACTIVE,
    );
  });
});
