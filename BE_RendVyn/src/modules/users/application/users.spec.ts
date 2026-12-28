import { EventBus } from '@nestjs/cqrs';
import {
  IUnitOfWork,
  TransactionContext,
} from '../../../shared/application/unit-of-work.interface';
import { Role } from '../../../shared/domain/role.enum';
import { UserStatus } from '../../../shared/domain/user-status.enum';
import {
  AddressRecord,
  IAddressRepository,
} from '../domain/address.repository.interface';
import {
  AddressForbiddenError,
  AddressNotFoundError,
  CannotChangeOwnStatusError,
  ProductNotAvailableError,
  UserStatusUnchangedError,
  WishlistItemAlreadyExistsError,
} from '../domain/users.errors';
import {
  IUserRepository,
  UserProfileRecord,
} from '../domain/user.repository.interface';
import { IWishlistRepository } from '../domain/wishlist.repository.interface';
import {
  AddWishlistItemCommand,
  AddWishlistItemHandler,
} from './commands/add-wishlist-item.command';
import {
  CreateAddressCommand,
  CreateAddressHandler,
} from './commands/create-address.command';
import {
  DeleteAddressCommand,
  DeleteAddressHandler,
} from './commands/delete-address.command';
import {
  UpdateAddressCommand,
  UpdateAddressHandler,
} from './commands/update-address.command';
import {
  UpdateUserStatusCommand,
  UpdateUserStatusHandler,
} from './commands/update-user-status.command';
import { UserStatusChangedEvent } from './events/user-status-changed.event';

function createPassthroughUow(): IUnitOfWork {
  return {
    runInTransaction: jest.fn(
      async <T>(work: (tx: TransactionContext) => Promise<T>) => work({}),
    ),
  };
}

const BASE_ADDRESS: AddressRecord = {
  id: 'addr-1',
  userId: 'user-a',
  recipientName: 'Nguyễn Văn An',
  phone: '0901234567',
  provinceCode: '79',
  districtName: null,
  wardName: 'Phường Bến Nghé',
  streetAddress: '123 Lê Lợi',
  isDefault: true,
};

const BASE_USER: UserProfileRecord = {
  id: 'user-target',
  email: 'target@example.com',
  fullName: 'Trần Văn B',
  phone: '0912345678',
  avatarUrl: null,
  roles: [Role.CUSTOMER],
  status: UserStatus.ACTIVE,
  emailVerifiedAt: new Date('2026-12-20T00:00:00.000Z'),
};

describe('Users Application Layer', () => {
  it('auto-sets isDefault=true when creating first address', async () => {
    const countByUserId = jest.fn().mockResolvedValue(0);
    const clearDefaultForUser = jest.fn();
    const create = jest.fn().mockResolvedValue(BASE_ADDRESS);
    const repo = {
      countByUserId,
      clearDefaultForUser,
      create,
    } as unknown as IAddressRepository;

    const handler = new CreateAddressHandler(repo, createPassthroughUow());
    const result = await handler.execute(
      new CreateAddressCommand('user-a', {
        recipientName: 'Nguyễn Văn An',
        phone: '0901234567',
        provinceCode: '79',
        wardName: 'Phường Bến Nghé',
        streetAddress: '123 Lê Lợi',
        isDefault: false,
      }),
    );

    expect(clearDefaultForUser).not.toHaveBeenCalled();
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({ isDefault: true, districtName: null }),
      expect.anything(),
    );
    expect(result).not.toHaveProperty('userId');
  });

  it('clears previous default when adding another default address', async () => {
    const countByUserId = jest.fn().mockResolvedValue(2);
    const clearDefaultForUser = jest.fn().mockResolvedValue(undefined);
    const create = jest
      .fn()
      .mockResolvedValue({ ...BASE_ADDRESS, id: 'addr-3' });
    const repo = {
      countByUserId,
      clearDefaultForUser,
      create,
    } as unknown as IAddressRepository;

    const handler = new CreateAddressHandler(repo, createPassthroughUow());
    await handler.execute(
      new CreateAddressCommand('user-a', {
        recipientName: 'Nguyễn Văn An',
        phone: '0901234567',
        provinceCode: '79',
        wardName: 'Phường Bến Nghé',
        streetAddress: '456 Nguyễn Huệ',
        isDefault: true,
      }),
    );

    expect(clearDefaultForUser).toHaveBeenCalledWith(
      'user-a',
      expect.anything(),
    );
  });

  it('throws 403 when updating another user address and 404 when missing', async () => {
    const findById = jest
      .fn()
      .mockResolvedValueOnce(BASE_ADDRESS)
      .mockResolvedValueOnce(null);
    const repo = { findById } as unknown as IAddressRepository;
    const handler = new UpdateAddressHandler(repo, createPassthroughUow());

    await expect(
      handler.execute(
        new UpdateAddressCommand('user-b', 'addr-1', {
          streetAddress: '999 X',
        }),
      ),
    ).rejects.toBeInstanceOf(AddressForbiddenError);

    await expect(
      handler.execute(
        new UpdateAddressCommand('user-a', 'missing', {
          streetAddress: '999 X',
        }),
      ),
    ).rejects.toBeInstanceOf(AddressNotFoundError);
  });

  it('promotes latest remaining address to default when deleting default address', async () => {
    const findById = jest.fn().mockResolvedValue(BASE_ADDRESS);
    const del = jest.fn().mockResolvedValue(undefined);
    const findLatestByUserId = jest
      .fn()
      .mockResolvedValue({ ...BASE_ADDRESS, id: 'addr-2', isDefault: false });
    const setDefaultById = jest.fn().mockResolvedValue(undefined);

    const repo = {
      findById,
      delete: del,
      findLatestByUserId,
      setDefaultById,
    } as unknown as IAddressRepository;

    const handler = new DeleteAddressHandler(repo, createPassthroughUow());
    const result = await handler.execute(
      new DeleteAddressCommand('user-a', 'addr-1'),
    );

    expect(result).toBeNull();
    expect(del).toHaveBeenCalledWith('addr-1', expect.anything());
    expect(setDefaultById).toHaveBeenCalledWith('addr-2', expect.anything());
  });

  it('rejects adding inactive product (404) or duplicate item (409) to wishlist', async () => {
    const isProductActive = jest
      .fn()
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(true);
    const exists = jest.fn().mockResolvedValue(true);
    const repo = { isProductActive, exists } as unknown as IWishlistRepository;
    const handler = new AddWishlistItemHandler(repo);

    await expect(
      handler.execute(new AddWishlistItemCommand('user-a', 'prod-inactive')),
    ).rejects.toBeInstanceOf(ProductNotAvailableError);

    await expect(
      handler.execute(new AddWishlistItemCommand('user-a', 'prod-dup')),
    ).rejects.toBeInstanceOf(WishlistItemAlreadyExistsError);
  });

  it('blocks self-status change (400), unchanged status (409), and revokes tokens + emits event on LOCKED', async () => {
    const findProfileById = jest
      .fn()
      .mockResolvedValueOnce({ ...BASE_USER, status: UserStatus.ACTIVE })
      .mockResolvedValueOnce({ ...BASE_USER, status: UserStatus.ACTIVE });
    const updateStatus = jest
      .fn()
      .mockResolvedValue({ ...BASE_USER, status: UserStatus.LOCKED });
    const revokeAllRefreshTokens = jest.fn().mockResolvedValue(undefined);
    const publish = jest.fn();

    const userRepo = {
      findProfileById,
      updateStatus,
      revokeAllRefreshTokens,
    } as unknown as IUserRepository;
    const eventBus = { publish } as unknown as EventBus;
    const handler = new UpdateUserStatusHandler(
      userRepo,
      createPassthroughUow(),
      eventBus,
    );

    await expect(
      handler.execute(
        new UpdateUserStatusCommand('admin-1', 'admin-1', UserStatus.LOCKED),
      ),
    ).rejects.toBeInstanceOf(CannotChangeOwnStatusError);

    await expect(
      handler.execute(
        new UpdateUserStatusCommand(
          'admin-1',
          'user-target',
          UserStatus.ACTIVE,
        ),
      ),
    ).rejects.toBeInstanceOf(UserStatusUnchangedError);

    const updated = await handler.execute(
      new UpdateUserStatusCommand(
        'admin-1',
        'user-target',
        UserStatus.LOCKED,
        'Vi phạm chính sách',
      ),
    );

    expect(updated.status).toBe(UserStatus.LOCKED);
    expect(revokeAllRefreshTokens).toHaveBeenCalledWith(
      'user-target',
      expect.any(Date),
      expect.anything(),
    );
    expect(publish).toHaveBeenCalledWith(
      new UserStatusChangedEvent(
        'user-target',
        UserStatus.LOCKED,
        'Vi phạm chính sách',
      ),
    );
  });
});
