import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import { USERS_PAGINATION } from '../../domain/users.constants';

export class ListWishlistQueryDto {
  @ApiPropertyOptional({ default: USERS_PAGINATION.DEFAULT_PAGE })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ default: USERS_PAGINATION.WISHLIST_DEFAULT_LIMIT })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(USERS_PAGINATION.MAX_LIMIT)
  limit?: number;
}
