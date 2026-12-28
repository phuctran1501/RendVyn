import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  type IUnitOfWork,
  UNIT_OF_WORK,
} from '../../../../shared/application/unit-of-work.interface';
import {
  ADDRESS_REPOSITORY,
  type IAddressRepository,
} from '../../domain/address.repository.interface';
import {
  AddressForbiddenError,
  AddressNotFoundError,
} from '../../domain/users.errors';

export class DeleteAddressCommand {
  constructor(
    public readonly userId: string,
    public readonly addressId: string,
  ) {}
}

@CommandHandler(DeleteAddressCommand)
export class DeleteAddressHandler implements ICommandHandler<
  DeleteAddressCommand,
  null
> {
  constructor(
    @Inject(ADDRESS_REPOSITORY)
    private readonly addressRepository: IAddressRepository,
    @Inject(UNIT_OF_WORK)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(command: DeleteAddressCommand): Promise<null> {
    await this.unitOfWork.runInTransaction(async (tx) => {
      const existing = await this.addressRepository.findById(
        command.addressId,
        tx,
      );
      if (!existing) {
        throw new AddressNotFoundError();
      }
      if (existing.userId !== command.userId) {
        throw new AddressForbiddenError();
      }

      await this.addressRepository.delete(command.addressId, tx);

      // Xóa đúng địa chỉ mặc định → tự đẩy địa chỉ mới nhất còn lại lên mặc định
      if (existing.isDefault) {
        const latest = await this.addressRepository.findLatestByUserId(
          command.userId,
          tx,
        );
        if (latest) {
          await this.addressRepository.setDefaultById(latest.id, tx);
        }
      }
    });

    return null;
  }
}
