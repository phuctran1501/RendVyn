import {
  IUnitOfWork,
  TransactionContext,
} from '../../../shared/application/unit-of-work.interface';
import { DomainError } from '../../../shared/domain/domain.error';
import { CATALOG_ERROR_CODES } from '../domain/catalog.constants';
import { IBrandRepository } from '../domain/brand.repository.interface';
import { ICategoryRepository } from '../domain/category.repository.interface';
import { IProductReadRepository } from '../domain/product-read.repository.interface';
import { toSlug } from '../domain/slug.helper';
import { createsCategoryCycle, resolveSlug } from './catalog.helpers';
import { CreateBrandHandler } from './commands/create-brand.command';
import {
  CreateCategoryCommand,
  CreateCategoryHandler,
} from './commands/create-category.command';
import {
  DeleteBrandCommand,
  DeleteBrandHandler,
} from './commands/delete-brand.command';
import {
  DeleteCategoryCommand,
  DeleteCategoryHandler,
} from './commands/delete-category.command';
import {
  UpdateCategoryCommand,
  UpdateCategoryHandler,
} from './commands/update-category.command';
import { CreateBrandCommand } from './commands/create-brand.command';
import {
  GetProductBySlugHandler,
  GetProductBySlugQuery,
} from './queries/get-product-by-slug.query';
import {
  SearchProductsHandler,
  SearchProductsQuery,
} from './queries/search-products.query';

const ROOT_ID = '11111111-1111-4111-8111-111111111111';
const CHILD_ID = '22222222-2222-4222-8222-222222222222';
const GRANDCHILD_ID = '33333333-3333-4333-8333-333333333333';

function categoryRepoMock(): jest.Mocked<ICategoryRepository> {
  return {
    list: jest.fn(),
    findById: jest.fn(),
    existsBySlug: jest.fn(),
    listLinks: jest.fn(),
    lockHierarchy: jest.fn(),
    lockForUpdate: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    countChildren: jest.fn(),
    countProducts: jest.fn(),
    delete: jest.fn(),
  };
}

function brandRepoMock(): jest.Mocked<IBrandRepository> {
  return {
    list: jest.fn(),
    findById: jest.fn(),
    existsByNameOrSlug: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    lockForUpdate: jest.fn(),
    countProducts: jest.fn(),
    delete: jest.fn(),
  };
}

function productRepoMock(): jest.Mocked<IProductReadRepository> {
  return {
    search: jest.fn(),
    findForCompare: jest.fn(),
    findPublicBySlug: jest.fn(),
  };
}

const passThroughUnitOfWork: IUnitOfWork = {
  runInTransaction: <T>(work: (tx: TransactionContext) => Promise<T>) =>
    work({}),
};

async function expectDomainError(
  promise: Promise<unknown>,
  statusCode: number,
  errorCode: string,
): Promise<void> {
  const error = await promise.then(
    () => undefined,
    (err: unknown) => err,
  );
  expect(error).toBeInstanceOf(DomainError);
  expect((error as DomainError).statusCode).toBe(statusCode);
  expect((error as DomainError).errorCode).toBe(errorCode);
}

describe('slug.helper', () => {
  it('bỏ dấu tiếng Việt và chuẩn hóa đ/Đ', () => {
    expect(toSlug('Sofa & Ghế thư giãn')).toBe('sofa-ghe-thu-gian');
    expect(toSlug('Đèn đứng Đồng')).toBe('den-dung-dong');
  });

  it('gộp khoảng trắng, ký tự đặc biệt và cắt gạch ngang thừa ở hai đầu', () => {
    expect(toSlug('  Bàn   ăn -- 6 chỗ!!  ')).toBe('ban-an-6-cho');
  });

  it('trả chuỗi rỗng khi không còn ký tự chữ hoặc số', () => {
    expect(toSlug('!!! ---')).toBe('');
  });

  it('resolveSlug ném 400 SLUG_INVALID khi không sinh được slug', () => {
    expect(() => resolveSlug('!!!')).toThrow(DomainError);
    expect(resolveSlug('Kệ sách', 'ke-sach-go')).toBe('ke-sach-go');
  });
});

describe('createsCategoryCycle', () => {
  const links = [
    { id: ROOT_ID, parentId: null },
    { id: CHILD_ID, parentId: ROOT_ID },
    { id: GRANDCHILD_ID, parentId: CHILD_ID },
  ];

  it('phát hiện gán danh mục con cháu làm cha', () => {
    expect(createsCategoryCycle(ROOT_ID, GRANDCHILD_ID, links)).toBe(true);
  });

  it('cho phép gán danh mục không thuộc nhánh con', () => {
    expect(createsCategoryCycle(GRANDCHILD_ID, ROOT_ID, links)).toBe(false);
  });
});

describe('Category commands (BR-CATALOG-01)', () => {
  it('tạo danh mục: 404 khi parentId không tồn tại', async () => {
    const repo = categoryRepoMock();
    repo.findById.mockResolvedValue(null);
    const handler = new CreateCategoryHandler(repo);

    await expectDomainError(
      handler.execute(new CreateCategoryCommand('Sofa', ROOT_ID, true)),
      404,
      CATALOG_ERROR_CODES.CATEGORY_PARENT_NOT_FOUND,
    );
  });

  it('tạo danh mục: 409 khi trùng slug', async () => {
    const repo = categoryRepoMock();
    repo.existsBySlug.mockResolvedValue(true);
    const handler = new CreateCategoryHandler(repo);

    await expectDomainError(
      handler.execute(new CreateCategoryCommand('Sofa', null, true)),
      409,
      CATALOG_ERROR_CODES.CATEGORY_SLUG_EXISTS,
    );
    expect(repo.create.mock.calls).toHaveLength(0);
  });

  it('tạo danh mục: sinh slug từ tên', async () => {
    const repo = categoryRepoMock();
    repo.existsBySlug.mockResolvedValue(false);
    const handler = new CreateCategoryHandler(repo);

    await handler.execute(new CreateCategoryCommand('Bàn trà', null, true));

    expect(repo.create.mock.calls[0][0]).toEqual({
      name: 'Bàn trà',
      slug: 'ban-tra',
      parentId: null,
      isActive: true,
    });
  });

  it('sửa danh mục: 400 khi chọn chính nó làm cha', async () => {
    const repo = categoryRepoMock();
    repo.findById.mockResolvedValue({
      id: ROOT_ID,
      parentId: null,
      name: 'Phòng khách',
      slug: 'phong-khach',
      isActive: true,
    });
    const handler = new UpdateCategoryHandler(repo, passThroughUnitOfWork);

    await expectDomainError(
      handler.execute(
        new UpdateCategoryCommand(ROOT_ID, { parentId: ROOT_ID }),
      ),
      400,
      CATALOG_ERROR_CODES.CATEGORY_PARENT_INVALID,
    );
  });

  it('sửa danh mục: 400 khi tạo vòng lặp cha–con', async () => {
    const repo = categoryRepoMock();
    repo.findById.mockImplementation((id) =>
      Promise.resolve({
        id,
        parentId: null,
        name: 'x',
        slug: id,
        isActive: true,
      }),
    );
    repo.listLinks.mockResolvedValue([
      { id: ROOT_ID, parentId: null },
      { id: CHILD_ID, parentId: ROOT_ID },
    ]);
    const handler = new UpdateCategoryHandler(repo, passThroughUnitOfWork);

    await expectDomainError(
      handler.execute(
        new UpdateCategoryCommand(ROOT_ID, { parentId: CHILD_ID }),
      ),
      400,
      CATALOG_ERROR_CODES.CATEGORY_PARENT_INVALID,
    );
    expect(repo.update.mock.calls).toHaveLength(0);
    // Đổi danh mục cha phải khóa cây trước khi kiểm tra vòng lặp.
    expect(repo.lockHierarchy.mock.calls).toHaveLength(1);
  });

  it('sửa danh mục: chặn chọn chính nó làm cha dù client gửi UUID khác hoa thường', async () => {
    const repo = categoryRepoMock();
    // DB luôn trả id chữ thường, handler phải so sánh bằng id từ DB.
    repo.findById.mockResolvedValue({
      id: ROOT_ID,
      parentId: null,
      name: 'Phòng khách',
      slug: 'phong-khach',
      isActive: true,
    });
    repo.listLinks.mockResolvedValue([{ id: ROOT_ID, parentId: null }]);
    const handler = new UpdateCategoryHandler(repo, passThroughUnitOfWork);

    await expectDomainError(
      handler.execute(
        new UpdateCategoryCommand(ROOT_ID, {
          parentId: ROOT_ID.toUpperCase(),
        }),
      ),
      400,
      CATALOG_ERROR_CODES.CATEGORY_PARENT_INVALID,
    );
    expect(repo.update.mock.calls).toHaveLength(0);
  });

  it('xóa danh mục: 404 khi không tồn tại', async () => {
    const repo = categoryRepoMock();
    repo.lockForUpdate.mockResolvedValue(false);
    const handler = new DeleteCategoryHandler(repo, passThroughUnitOfWork);

    await expectDomainError(
      handler.execute(new DeleteCategoryCommand(ROOT_ID)),
      404,
      CATALOG_ERROR_CODES.CATEGORY_NOT_FOUND,
    );
  });

  it('xóa danh mục: 409 CATEGORY_IN_USE khi còn danh mục con hoặc sản phẩm', async () => {
    const repo = categoryRepoMock();
    repo.lockForUpdate.mockResolvedValue(true);
    repo.countChildren.mockResolvedValue(0);
    repo.countProducts.mockResolvedValue(3);
    const handler = new DeleteCategoryHandler(repo, passThroughUnitOfWork);

    await expectDomainError(
      handler.execute(new DeleteCategoryCommand(ROOT_ID)),
      409,
      CATALOG_ERROR_CODES.CATEGORY_IN_USE,
    );
    expect(repo.delete.mock.calls).toHaveLength(0);
  });
});

describe('Brand commands (BR-CATALOG-01)', () => {
  it('tạo thương hiệu: 409 khi trùng tên hoặc slug', async () => {
    const repo = brandRepoMock();
    repo.existsByNameOrSlug.mockResolvedValue(true);
    const handler = new CreateBrandHandler(repo);

    await expectDomainError(
      handler.execute(new CreateBrandCommand('Baya Studio', null)),
      409,
      CATALOG_ERROR_CODES.BRAND_ALREADY_EXISTS,
    );
  });

  it('xóa thương hiệu: 409 BRAND_IN_USE khi đang gắn sản phẩm', async () => {
    const repo = brandRepoMock();
    repo.lockForUpdate.mockResolvedValue(true);
    repo.countProducts.mockResolvedValue(1);
    const handler = new DeleteBrandHandler(repo, passThroughUnitOfWork);

    await expectDomainError(
      handler.execute(new DeleteBrandCommand(ROOT_ID)),
      409,
      CATALOG_ERROR_CODES.BRAND_IN_USE,
    );
  });
});

describe('Product queries (BR-CATALOG-03)', () => {
  it('400 PRICE_RANGE_INVALID khi minPriceVnd > maxPriceVnd', async () => {
    const repo = productRepoMock();
    const handler = new SearchProductsHandler(repo);

    await expectDomainError(
      handler.execute(
        new SearchProductsQuery({
          page: 1,
          limit: 12,
          sort: 'newest',
          minPriceVnd: 5_000_000,
          maxPriceVnd: 1_000_000,
        }),
      ),
      400,
      CATALOG_ERROR_CODES.PRICE_RANGE_INVALID,
    );
    expect(repo.search.mock.calls).toHaveLength(0);
  });

  it('tính totalPages theo total và limit', async () => {
    const repo = productRepoMock();
    repo.search.mockResolvedValue({ items: [], total: 25 });
    const handler = new SearchProductsHandler(repo);

    const result = await handler.execute(
      new SearchProductsQuery({ page: 2, limit: 12, sort: 'newest' }),
    );

    expect(result.pagination).toEqual({
      page: 2,
      limit: 12,
      total: 25,
      totalPages: 3,
    });
  });

  it('404 khi sản phẩm không công khai', async () => {
    const repo = productRepoMock();
    repo.findPublicBySlug.mockResolvedValue(null);
    const handler = new GetProductBySlugHandler(repo);

    await expectDomainError(
      handler.execute(new GetProductBySlugQuery('khong-ton-tai')),
      404,
      CATALOG_ERROR_CODES.PRODUCT_NOT_FOUND,
    );
  });
});
