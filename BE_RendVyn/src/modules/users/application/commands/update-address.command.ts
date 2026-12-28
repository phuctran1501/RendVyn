import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  type IUnitOfWork,
  UNIT_OF_WORK,
} from '../../../../shared/application/unit-of-work.interface';
import {
  ADDRESS_REPOSITORY,
  AddressView,
  type IAddressRepository,
  UpdateAddressInput,
} from '../../domain/address.repository.interface';
import {
  AddressForbiddenError,
  AddressNotFoundError,
} from '../../domain/users.errors';
import { toAddressView } from '../address-view.mapper';

export class UpdateAddressCommand {
  constructor(
    public readonly userId: string,
    public readonly addressId: string,
    public readonly input: UpdateAddressInput,
  ) {}
}

@CommandHandler(UpdateAddressCommand)
export class UpdateAddressHandler implements ICommandHandler<
  UpdateAddressCommand,
  AddressView
> {
  constructor(
    @Inject(ADDRESS_REPOSITORY)
    private readonly addressRepository: IAddressRepository,
    @Inject(UNIT_OF_WORK)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(command: UpdateAddressCommand): Promise<AddressView> {
    const updated = await this.unitOfWork.runInTransaction(async (tx) => {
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

      if (command.input.isDefault === true) {
        await this.addressRepository.clearDefaultForUser(command.userId, tx);
      }

      return this.addressRepository.update(
        command.addressId,
        command.input,
        tx,
      );
    });

    return toAddressView(updated);
  }
}
