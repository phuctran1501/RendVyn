import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  ADDRESS_REPOSITORY,
  AddressView,
  type IAddressRepository,
} from '../../domain/address.repository.interface';
import { toAddressView } from '../address-view.mapper';

export class ListMyAddressesQuery {
  constructor(public readonly userId: string) {}
}

@QueryHandler(ListMyAddressesQuery)
export class ListMyAddressesHandler implements IQueryHandler<
  ListMyAddressesQuery,
  AddressView[]
> {
  constructor(
    @Inject(ADDRESS_REPOSITORY)
    private readonly addressRepository: IAddressRepository,
  ) {}

  async execute(query: ListMyAddressesQuery): Promise<AddressView[]> {
    const records = await this.addressRepository.listByUserId(query.userId);
    return records.map(toAddressView);
  }
}
