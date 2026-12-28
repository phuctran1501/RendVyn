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
} from '../../domain/address.repository.interface';
import { toAddressView } from '../address-view.mapper';

export interface CreateAddressPayload {
  recipientName: string;
  phone: string;
  provinceCode: string;
  districtName?: string | null;
  wardName: string;
  streetAddress: string;
  isDefault?: boolean;
}

export class CreateAddressCommand {
  constructor(
    public readonly userId: string,
    public readonly payload: CreateAddressPayload,
  ) {}
}

@CommandHandler(CreateAddressCommand)
export class CreateAddressHandler implements ICommandHandler<
  CreateAddressCommand,
  AddressView
> {
  constructor(
    @Inject(ADDRESS_REPOSITORY)
    private readonly addressRepository: IAddressRepository,
    @Inject(UNIT_OF_WORK)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(command: CreateAddressCommand): Promise<AddressView> {
    const created = await this.unitOfWork.runInTransaction(async (tx) => {
      const existingCount = await this.addressRepository.countByUserId(
        command.userId,
        tx,
      );
      const isDefault =
        existingCount === 0 ? true : Boolean(command.payload.isDefault);

      if (isDefault && existingCount > 0) {
        await this.addressRepository.clearDefaultForUser(command.userId, tx);
      }

      return this.addressRepository.create(
        {
          userId: command.userId,
          recipientName: command.payload.recipientName,
          phone: command.payload.phone,
          provinceCode: command.payload.provinceCode,
          districtName: command.payload.districtName ?? null,
          wardName: command.payload.wardName,
          streetAddress: command.payload.streetAddress,
          isDefault,
        },
        tx,
      );
    });

    return toAddressView(created);
  }
}
