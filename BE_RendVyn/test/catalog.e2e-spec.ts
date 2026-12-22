import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import {
  type ITokenService,
  TOKEN_SERVICE,
} from '../src/modules/auth/domain/token-service.interface';
import { CATALOG_ERROR_CODES } from '../src/modules/catalog/domain/catalog.constants';
import { Role } from '../src/shared/domain/role.enum';
import { PrismaService } from '../src/shared/infrastructure/prisma/prisma.service';

/**
 * E2E module catalog trên postgres_test (5433). Dữ liệu có tiền tố RUN và tự dọn sau khi chạy.
 * Không cần extension pg_trgm: tìm kiếm hiện dùng FTS có sẵn + ILIKE.
 */

const RUN = `e2e-catalog-${Date.now()}`;
const MISSING_ID = '00000000-0000-4000-8000-000000000000';

interface Envelope<T> {
  success: boolean;
  message: string;
  data: T;
  errorCode?: string;
}

interface ProductListData {
  items: Array<{
    id: string;
    slug: string;
    minPriceVnd: number;
    maxPriceVnd: number;
    isInStock: boolean;
    thumbnailUrl: string | null;
    dimensionsCm: { widthCm: number; depthCm: number; heightCm: number };
    averageRating: number | null;
    reviewCount: number;
    shop: { id: string; name: string; slug: string };
  }>;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

function resolveTestDatabaseUrl(): string | undefined {
  if (process.env.TEST_DATABASE_URL?.trim()) {
    return process.env.TEST_DATABASE_URL.trim();
  }
  const envFilePath = resolve(__dirname, '..', '.env');
  if (!existsSync(envFilePath)) {
    return undefined;
  }
  for (const line of readFileSync(envFilePath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('TEST_DATABASE_URL=')) {
      continue;
    }
    const raw = trimmed.slice('TEST_DATABASE_URL='.length).trim();
    const unquoted =
      (raw.startsWith('"') && raw.endsWith('"')) ||
      (raw.startsWith("'") && raw.endsWith("'"))
        ? raw.slice(1, -1)
        : raw;
    return unquoted || undefined;
  }
  return undefined;
}

describe('Catalog Module (e2e with postgres_test)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let server: App;
  let adminToken: string;
  let customerToken: string;

  const ids = {
    rootCategory: '',
    childCategory: '',
    inactiveCategory: '',
    brand: '',
    approvedShop: '',
    suspendedShop: '',
    sofa: '',
    lamp: '',
    soldOut: '',
    pending: '',
    suspendedProduct: '',
  };
  const approvedShopSlug = `${RUN}-shop`;

  beforeAll(async () => {
    const testDatabaseUrl = resolveTestDatabaseUrl();
    if (!testDatabaseUrl) {
      throw new Error(
        'Thiếu TEST_DATABASE_URL. Hãy cấu hình biến môi trường hoặc BE_RendVyn/.env trước khi chạy E2E catalog.',
      );
    }
    process.env.TEST_DATABASE_URL = testDatabaseUrl;
    process.env.DATABASE_URL = testDatabaseUrl;
    process.env.DIRECT_URL = testDatabaseUrl;
    process.env.JWT_ACCESS_SECRET ??= 'e2e-catalog-test-access-secret';
    process.env.JWT_REFRESH_SECRET ??= 'e2e-catalog-test-refresh-secret';
    process.env.THROTTLE_LIMIT ??= '1000';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();

    prisma = app.get(PrismaService);
    server = app.getHttpServer() as App;
    const tokenService = app.get<ITokenService>(TOKEN_SERVICE);

    const makeUser = (label: string, roles: Role[]) =>
      prisma.user.create({
        data: {
          email: `${RUN}-${label}@rendvyn.test`,
          passwordHash: 'not-used-in-catalog-e2e',
          fullName: `E2E ${label}`,
          roles,
          emailVerifiedAt: new Date(),
        },
      });

    const admin = await makeUser('admin', [Role.ADMIN]);
    const customer = await makeUser('customer', [Role.CUSTOMER]);
    const seller = await makeUser('seller', [Role.CUSTOMER, Role.SELLER]);
    const seller2 = await makeUser('seller2', [Role.CUSTOMER, Role.SELLER]);

    adminToken = await tokenService.signAccessToken({
      sub: admin.id,
      email: admin.email,
      roles: [Role.ADMIN],
    });
    customerToken = await tokenService.signAccessToken({
      sub: customer.id,
      email: customer.email,
      roles: [Role.CUSTOMER],
    });

    const root = await prisma.category.create({
      data: { name: `${RUN} Phòng khách`, slug: `${RUN}-phong-khach` },
    });
    const child = await prisma.category.create({
      data: {
        name: `${RUN} Sofa`,
        slug: `${RUN}-sofa`,
        parentId: root.id,
      },
    });
    const inactive = await prisma.category.create({
      data: { name: `${RUN} Ẩn`, slug: `${RUN}-an`, isActive: false },
    });
    const brand = await prisma.brand.create({
      data: { name: `${RUN} Brand`, slug: `${RUN}-brand` },
    });
    const approvedShop = await prisma.shop.create({
      data: {
        ownerId: seller.id,
        name: `${RUN} Shop`,
        slug: approvedShopSlug,
        provinceCode: '79',
        approvalStatus: 'APPROVED',
      },
    });
    const suspendedShop = await prisma.shop.create({
      data: {
        ownerId: seller2.id,
        name: `${RUN} Shop khóa`,
        slug: `${RUN}-shop-khoa`,
        provinceCode: '79',
        approvalStatus: 'SUSPENDED',
      },
    });

    const makeProduct = (input: {
      label: string;
      name: string;
      shopId: string;
      categoryId: string;
      status: 'ACTIVE' | 'PENDING_REVIEW';
      styleTags?: string[];
      variants: Array<{
        price: number;
        size: [number, number, number];
        total: number;
        reserved: number;
        status?: 'ACTIVE' | 'INACTIVE';
      }>;
    }) =>
      prisma.product.create({
        data: {
          shopId: input.shopId,
          categoryId: input.categoryId,
          brandId: brand.id,
          name: input.name,
          slug: `${RUN}-${input.label}`,
          description: `Mô tả ${input.name}`,
          styleTags: input.styleTags ?? [],
          status: input.status,
          variants: {
            create: input.variants.map((v, index) => ({
              sku: `${RUN}-${input.label}-${index}`,
              color: 'Xám',
              material: 'Gỗ sồi',
              widthCm: v.size[0],
              depthCm: v.size[1],
              heightCm: v.size[2],
              priceVnd: v.price,
              totalStock: v.total,
              reservedStock: v.reserved,
              status: v.status ?? 'ACTIVE',
            })),
          },
          media: {
            create: [
              {
                mediaType: 'IMAGE',
                url: `https://example.com/${input.label}.webp`,
                sortOrder: 0,
              },
              {
                mediaType: 'MODEL_3D',
                url: `https://example.com/${input.label}.glb`,
                sortOrder: 1,
              },
            ],
          },
        },
      });

    const sofa = await makeProduct({
      label: 'sofa',
      name: `Sofa Nordlund ${RUN}`,
      shopId: approvedShop.id,
      categoryId: child.id,
      status: 'ACTIVE',
      styleTags: ['scandinavian'],
      variants: [
        { price: 6_900_000, size: [210, 88, 78], total: 5, reserved: 1 },
        { price: 7_500_000, size: [240, 90, 80], total: 2, reserved: 0 },
        // Biến thể INACTIVE không được tính giá hay tồn kho.
        {
          price: 1_000_000,
          size: [100, 50, 50],
          total: 99,
          reserved: 0,
          status: 'INACTIVE',
        },
      ],
    });
    const lamp = await makeProduct({
      label: 'lamp',
      name: `Đèn đứng Halo ${RUN}`,
      shopId: approvedShop.id,
      categoryId: root.id,
      status: 'ACTIVE',
      variants: [
        { price: 1_200_000, size: [40, 40, 160], total: 3, reserved: 0 },
      ],
    });
    const soldOut = await makeProduct({
      label: 'soldout',
      name: `Kệ thấp Hiên ${RUN}`,
      shopId: approvedShop.id,
      categoryId: root.id,
      status: 'ACTIVE',
      variants: [
        { price: 2_500_000, size: [120, 35, 60], total: 2, reserved: 2 },
      ],
    });
    const pending = await makeProduct({
      label: 'pending',
      name: `Bàn chờ duyệt ${RUN}`,
      shopId: approvedShop.id,
      categoryId: root.id,
      status: 'PENDING_REVIEW',
      variants: [
        { price: 3_000_000, size: [100, 60, 75], total: 4, reserved: 0 },
      ],
    });
    const suspendedProduct = await makeProduct({
      label: 'suspended',
      name: `Ghế shop khóa ${RUN}`,
      shopId: suspendedShop.id,
      categoryId: root.id,
      status: 'ACTIVE',
      variants: [{ price: 900_000, size: [50, 50, 80], total: 4, reserved: 0 }],
    });

    Object.assign(ids, {
      rootCategory: root.id,
      childCategory: child.id,
      inactiveCategory: inactive.id,
      brand: brand.id,
      approvedShop: approvedShop.id,
      suspendedShop: suspendedShop.id,
      sofa: sofa.id,
      lamp: lamp.id,
      soldOut: soldOut.id,
      pending: pending.id,
      suspendedProduct: suspendedProduct.id,
    });
  });

  afterAll(async () => {
    if (prisma) {
      await prisma.product.deleteMany({ where: { slug: { startsWith: RUN } } });
      await prisma.shop.deleteMany({ where: { slug: { startsWith: RUN } } });
      await prisma.category.deleteMany({
        where: { slug: { startsWith: RUN } },
      });
      await prisma.brand.deleteMany({ where: { slug: { startsWith: RUN } } });
      await prisma.user.deleteMany({ where: { email: { startsWith: RUN } } });
    }
    if (app) {
      await app.close();
    }
  });

  const listShopProducts = (query: Record<string, string | number>) =>
    request(server)
      .get('/api/products')
      .query({ shopSlug: approvedShopSlug, ...query });

  describe('GET /api/categories', () => {
    it('khách không thấy danh mục ẩn, kể cả khi truyền includeInactive=true', async () => {
      const res = await request(server)
        .get('/api/categories')
        .query({ includeInactive: 'true' })
        .expect(200);
      const items = (res.body as Envelope<{ items: Array<{ id: string }> }>)
        .data.items;
      const idsInList = items.map((c) => c.id);
      expect(idsInList).toContain(ids.rootCategory);
      expect(idsInList).not.toContain(ids.inactiveCategory);
    });

    it('CUSTOMER không thấy danh mục ẩn; token sai vẫn trả 200', async () => {
      const res = await request(server)
        .get('/api/categories?includeInactive=true')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(200);
      const idsInList = (
        res.body as Envelope<{ items: Array<{ id: string }> }>
      ).data.items.map((c) => c.id);
      expect(idsInList).not.toContain(ids.inactiveCategory);

      await request(server)
        .get('/api/categories')
        .set('Authorization', 'Bearer token-sai')
        .expect(200);
    });

    it('ADMIN thấy danh mục ẩn khi includeInactive=true', async () => {
      const res = await request(server)
        .get('/api/categories?includeInactive=true')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      const inactive = (
        res.body as Envelope<{
          items: Array<{
            id: string;
            parentId: string | null;
            isActive: boolean;
          }>;
        }>
      ).data.items.find((c) => c.id === ids.inactiveCategory);
      expect(inactive).toMatchObject({ isActive: false, parentId: null });
    });
  });

  describe('/api/admin/categories (BR-CATALOG-01)', () => {
    it('401 khi chưa đăng nhập, 403 với CUSTOMER', async () => {
      await request(server)
        .post('/api/admin/categories')
        .send({ name: `${RUN} Mới` })
        .expect(401);
      await request(server)
        .post('/api/admin/categories')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ name: `${RUN} Mới` })
        .expect(403);
    });

    it('400 khi tên quá ngắn, 404 khi parentId không tồn tại', async () => {
      await request(server)
        .post('/api/admin/categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'A' })
        .expect(400);
      const res = await request(server)
        .post('/api/admin/categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: `${RUN} Con mồ côi`, parentId: MISSING_ID })
        .expect(404);
      expect((res.body as Envelope<null>).errorCode).toBe(
        CATALOG_ERROR_CODES.CATEGORY_PARENT_NOT_FOUND,
      );
    });

    it('tạo 201 tự sinh slug, trùng slug 409, sửa 200, chặn vòng lặp 400, xóa 200', async () => {
      const created = await request(server)
        .post('/api/admin/categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: `${RUN} Bàn trà`, parentId: ids.rootCategory })
        .expect(201);
      const category = (
        created.body as Envelope<{ id: string; slug: string; parentId: string }>
      ).data;
      expect(category.slug).toBe(`${RUN}-ban-tra`);
      expect(category.parentId).toBe(ids.rootCategory);

      const duplicate = await request(server)
        .post('/api/admin/categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: `${RUN} Bàn trà` })
        .expect(409);
      expect((duplicate.body as Envelope<null>).errorCode).toBe(
        CATALOG_ERROR_CODES.CATEGORY_SLUG_EXISTS,
      );

      const updated = await request(server)
        .patch(`/api/admin/categories/${category.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: `${RUN} Bàn trà gỗ`, isActive: false })
        .expect(200);
      expect(
        (updated.body as Envelope<{ name: string; isActive: boolean }>).data,
      ).toMatchObject({ name: `${RUN} Bàn trà gỗ`, isActive: false });

      const cycle = await request(server)
        .patch(`/api/admin/categories/${ids.rootCategory}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ parentId: category.id })
        .expect(400);
      expect((cycle.body as Envelope<null>).errorCode).toBe(
        CATALOG_ERROR_CODES.CATEGORY_PARENT_INVALID,
      );

      // UUID viết hoa vẫn bị chặn chọn chính nó làm cha.
      const selfParent = await request(server)
        .patch(`/api/admin/categories/${category.id.toUpperCase()}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ parentId: category.id })
        .expect(400);
      expect((selfParent.body as Envelope<null>).errorCode).toBe(
        CATALOG_ERROR_CODES.CATEGORY_PARENT_INVALID,
      );

      await request(server)
        .patch(`/api/admin/categories/${MISSING_ID}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: `${RUN} Không có` })
        .expect(404);
      await request(server)
        .patch('/api/admin/categories/khong-phai-uuid')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: `${RUN} Không có` })
        .expect(400);

      const deleted = await request(server)
        .delete(`/api/admin/categories/${category.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      expect(deleted.body).toEqual({
        success: true,
        message: 'Đã xóa danh mục',
        data: null,
      });
    });

    it('409 CATEGORY_IN_USE khi xóa danh mục có danh mục con hoặc sản phẩm', async () => {
      const res = await request(server)
        .delete(`/api/admin/categories/${ids.rootCategory}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(409);
      expect((res.body as Envelope<null>).errorCode).toBe(
        CATALOG_ERROR_CODES.CATEGORY_IN_USE,
      );
    });
  });

  describe('Brands', () => {
    it('GET /api/brands công khai trả mảng { id, name, slug, logoUrl }', async () => {
      const res = await request(server).get('/api/brands').expect(200);
      const brand = (
        res.body as Envelope<
          Array<{ id: string; name: string; slug: string; logoUrl: null }>
        >
      ).data.find((b) => b.id === ids.brand);
      expect(brand).toEqual({
        id: ids.brand,
        name: `${RUN} Brand`,
        slug: `${RUN}-brand`,
        logoUrl: null,
      });
    });

    it('CRUD ADMIN: 401, 403, 400, 201, 409, 200, 404, 409 BRAND_IN_USE', async () => {
      await request(server)
        .post('/api/admin/brands')
        .send({ name: `${RUN} Baya` })
        .expect(401);
      await request(server)
        .post('/api/admin/brands')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ name: `${RUN} Baya` })
        .expect(403);
      await request(server)
        .post('/api/admin/brands')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: `${RUN} Baya`, logoUrl: 'khong-phai-url' })
        .expect(400);

      const created = await request(server)
        .post('/api/admin/brands')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: `${RUN} Baya`,
          logoUrl: 'https://res.cloudinary.com/demo/brand.webp',
        })
        .expect(201);
      const brandId = (created.body as Envelope<{ id: string }>).data.id;

      await request(server)
        .post('/api/admin/brands')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: `${RUN} baya` })
        .expect(409);

      const updated = await request(server)
        .patch(`/api/admin/brands/${brandId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ logoUrl: null })
        .expect(200);
      expect((updated.body as Envelope<{ logoUrl: null }>).data.logoUrl).toBe(
        null,
      );

      await request(server)
        .patch(`/api/admin/brands/${brandId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: `${RUN} Brand` })
        .expect(409);
      await request(server)
        .patch(`/api/admin/brands/${MISSING_ID}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: `${RUN} Không có` })
        .expect(404);

      await request(server)
        .delete(`/api/admin/brands/${brandId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      const inUse = await request(server)
        .delete(`/api/admin/brands/${ids.brand}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(409);
      expect((inUse.body as Envelope<null>).errorCode).toBe(
        CATALOG_ERROR_CODES.BRAND_IN_USE,
      );
    });
  });

  describe('GET /api/products (BR-CATALOG-03, BR-CATALOG-07)', () => {
    it('chỉ trả sản phẩm ACTIVE của shop APPROVED, đúng giá và tồn kho suy ra', async () => {
      const res = await listShopProducts({ limit: 100 }).expect(200);
      const data = (res.body as Envelope<ProductListData>).data;
      const slugs = data.items.map((p) => p.slug);

      expect(slugs).toEqual(
        expect.arrayContaining([
          `${RUN}-sofa`,
          `${RUN}-lamp`,
          `${RUN}-soldout`,
        ]),
      );
      expect(slugs).not.toContain(`${RUN}-pending`);
      expect(data.pagination).toEqual({
        page: 1,
        limit: 100,
        total: 3,
        totalPages: 1,
      });

      const sofa = data.items.find((p) => p.slug === `${RUN}-sofa`);
      expect(sofa).toMatchObject({
        minPriceVnd: 6_900_000,
        maxPriceVnd: 7_500_000,
        isInStock: true,
        thumbnailUrl: 'https://example.com/sofa.webp',
        dimensionsCm: { widthCm: 210, depthCm: 88, heightCm: 78 },
        averageRating: null,
        reviewCount: 0,
        shop: { id: ids.approvedShop, slug: approvedShopSlug },
      });
      const soldOut = data.items.find((p) => p.slug === `${RUN}-soldout`);
      expect(soldOut?.isInStock).toBe(false);
    });

    it('ẩn sản phẩm của shop SUSPENDED', async () => {
      const res = await request(server)
        .get('/api/products')
        .query({ shopSlug: `${RUN}-shop-khoa` })
        .expect(200);
      expect((res.body as Envelope<ProductListData>).data.items).toHaveLength(
        0,
      );
    });

    it('tìm theo từ khóa: FTS và gõ thiếu (ILIKE)', async () => {
      for (const q of ['Nordlund', 'nordlu', 'NORDLUND']) {
        const res = await listShopProducts({ q }).expect(200);
        const slugs = (res.body as Envelope<ProductListData>).data.items.map(
          (p) => p.slug,
        );
        expect(slugs).toEqual([`${RUN}-sofa`]);
      }
    });

    it('lọc danh mục gồm cả danh mục con, lọc thương hiệu, styleTag', async () => {
      const byRoot = await listShopProducts({
        categoryId: ids.rootCategory,
      }).expect(200);
      expect(
        (byRoot.body as Envelope<ProductListData>).data.pagination.total,
      ).toBe(3);

      const byChild = await listShopProducts({
        categoryId: ids.childCategory,
        brandId: ids.brand,
        styleTag: 'scandinavian',
      }).expect(200);
      expect(
        (byChild.body as Envelope<ProductListData>).data.items.map(
          (p) => p.slug,
        ),
      ).toEqual([`${RUN}-sofa`]);
    });

    it('lọc giá và kích thước theo biến thể ACTIVE', async () => {
      const byPrice = await listShopProducts({
        minPriceVnd: 7_000_000,
        maxPriceVnd: 8_000_000,
      }).expect(200);
      expect(
        (byPrice.body as Envelope<ProductListData>).data.items.map(
          (p) => p.slug,
        ),
      ).toEqual([`${RUN}-sofa`]);

      const bySize = await listShopProducts({
        maxWidthCm: 100,
        maxHeightCm: 100,
      }).expect(200);
      expect(
        (bySize.body as Envelope<ProductListData>).data.items,
      ).toHaveLength(0);
    });

    it('sắp xếp theo giá và phân trang', async () => {
      const asc = await listShopProducts({ sort: 'price_asc' }).expect(200);
      expect(
        (asc.body as Envelope<ProductListData>).data.items.map((p) => p.slug),
      ).toEqual([`${RUN}-lamp`, `${RUN}-soldout`, `${RUN}-sofa`]);

      const page2 = await listShopProducts({
        sort: 'price_desc',
        limit: 2,
        page: 2,
      }).expect(200);
      const data = (page2.body as Envelope<ProductListData>).data;
      expect(data.items.map((p) => p.slug)).toEqual([`${RUN}-lamp`]);
      expect(data.pagination).toEqual({
        page: 2,
        limit: 2,
        total: 3,
        totalPages: 2,
      });
    });

    it('400 khi minPriceVnd > maxPriceVnd, sort sai, limit vượt 100', async () => {
      const res = await request(server)
        .get('/api/products?minPriceVnd=5000000&maxPriceVnd=1000000')
        .expect(400);
      expect((res.body as Envelope<null>).errorCode).toBe(
        CATALOG_ERROR_CODES.PRICE_RANGE_INVALID,
      );
      await request(server).get('/api/products?sort=random').expect(400);
      await request(server).get('/api/products?limit=101').expect(400);
      await request(server).get('/api/products?categoryId=abc').expect(400);
    });
  });

  describe('GET /api/products/compare', () => {
    it('200 với 2–4 UUID, giữ thứ tự, bỏ sản phẩm không công khai', async () => {
      const res = await request(server)
        .get('/api/products/compare')
        .query({
          ids: `${ids.lamp}, ${ids.sofa},${ids.pending},${ids.suspendedProduct}`,
        })
        .expect(200);
      const items = (
        res.body as Envelope<
          Array<{
            id: string;
            variants: Array<{ priceVnd: number; availableStock: number }>;
          }>
        >
      ).data;
      expect(items.map((p) => p.id)).toEqual([ids.lamp, ids.sofa]);
      expect(items[1].variants).toEqual([
        expect.objectContaining({ priceVnd: 6_900_000, availableStock: 4 }),
        expect.objectContaining({ priceVnd: 7_500_000, availableStock: 2 }),
      ]);
    });

    it('UUID viết hoa vẫn ra đúng sản phẩm', async () => {
      const res = await request(server)
        .get('/api/products/compare')
        .query({ ids: `${ids.sofa.toUpperCase()},${ids.lamp}` })
        .expect(200);
      expect(
        (res.body as Envelope<Array<{ id: string }>>).data.map((p) => p.id),
      ).toEqual([ids.sofa, ids.lamp]);
    });

    it('400 khi ít hơn 2, nhiều hơn 4 hoặc sai định dạng UUID', async () => {
      await request(server)
        .get(`/api/products/compare?ids=${ids.sofa}`)
        .expect(400);
      await request(server)
        .get(`/api/products/compare?ids=${ids.sofa},${ids.sofa}`)
        .expect(400);
      // Tham số lặp (?ids=a&ids=a) cũng bỏ trùng như dạng dấu phẩy.
      await request(server)
        .get(
          `/api/products/compare?ids=${ids.sofa}&ids=${ids.sofa.toUpperCase()}`,
        )
        .expect(400);
      await request(server)
        .get(
          `/api/products/compare?ids=${[ids.sofa, ids.lamp, ids.soldOut, ids.pending, MISSING_ID].join(',')}`,
        )
        .expect(400);
      await request(server)
        .get(`/api/products/compare?ids=${ids.sofa},abc`)
        .expect(400);
      await request(server).get('/api/products/compare').expect(400);
    });
  });

  describe('GET /api/products/:slug', () => {
    it('200 kèm media, biến thể ACTIVE và availableStock', async () => {
      const res = await request(server)
        .get(`/api/products/${RUN}-sofa`)
        .expect(200);
      const product = (
        res.body as Envelope<{
          id: string;
          category: { id: string };
          brand: { id: string };
          shop: { id: string };
          styleTags: string[];
          media: Array<{ mediaType: string; sortOrder: number }>;
          variants: Array<{ availableStock: number; status: string }>;
          reviewCount: number;
        }>
      ).data;
      expect(product).toMatchObject({
        id: ids.sofa,
        category: { id: ids.childCategory },
        brand: { id: ids.brand },
        shop: { id: ids.approvedShop },
        styleTags: ['scandinavian'],
        reviewCount: 0,
      });
      expect(product.media.map((m) => m.mediaType)).toEqual([
        'IMAGE',
        'MODEL_3D',
      ]);
      expect(product.variants).toHaveLength(2);
      expect(product.variants.every((v) => v.status === 'ACTIVE')).toBe(true);
      expect(product.variants[0].availableStock).toBe(4);
    });

    it('404 cho sản phẩm chờ duyệt, shop SUSPENDED hoặc slug không tồn tại', async () => {
      for (const slug of [
        `${RUN}-pending`,
        `${RUN}-suspended`,
        `${RUN}-khong-ton-tai`,
      ]) {
        const res = await request(server)
          .get(`/api/products/${slug}`)
          .expect(404);
        expect((res.body as Envelope<null>).errorCode).toBe(
          CATALOG_ERROR_CODES.PRODUCT_NOT_FOUND,
        );
      }
    });
  });
});
