import { Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Readable } from 'node:stream';
import { Role } from '../../../../shared/domain/role.enum';
import { AuthenticatedUser } from '../../../../shared/presentation/types/authenticated-request.interface';
import {
  DEFAULT_SIGNED_URL_TTL_SECONDS,
  PRIVATE_FILE_REPOSITORY,
  PRIVATE_FILE_STORAGE,
  STORAGE_ENV_KEYS,
} from '../../domain/storage.constants';
import {
  PrivateFileForbiddenError,
  PrivateFileNotFoundError,
} from '../../domain/storage.errors';
import { type IPrivateFileRepository } from '../../domain/private-file.repository.interface';
import { type IPrivateFileStorage } from '../../domain/private-file-storage.interface';

export type GetPrivateFileAccessResult =
  | {
      mode: 'signed-url';
      signedUrl: string;
      expiresInSeconds: number;
    }
  | {
      mode: 'stream';
      stream: Readable;
      mimeType: string;
      sizeBytes: number;
    };

export class GetPrivateFileAccessQuery {
  constructor(
    public readonly fileId: string,
    public readonly currentUser: AuthenticatedUser,
  ) {}
}

function parseTtlSeconds(raw: string | undefined): number {
  if (!raw) {
    return DEFAULT_SIGNED_URL_TTL_SECONDS;
  }
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed > 0
    ? parsed
    : DEFAULT_SIGNED_URL_TTL_SECONDS;
}

@QueryHandler(GetPrivateFileAccessQuery)
export class GetPrivateFileAccessHandler implements IQueryHandler<
  GetPrivateFileAccessQuery,
  GetPrivateFileAccessResult
> {
  constructor(
    @Inject(PRIVATE_FILE_REPOSITORY)
    private readonly privateFileRepository: IPrivateFileRepository,
    @Inject(PRIVATE_FILE_STORAGE)
    private readonly privateFileStorage: IPrivateFileStorage,
    private readonly configService: ConfigService,
  ) {}

  async execute(
    query: GetPrivateFileAccessQuery,
  ): Promise<GetPrivateFileAccessResult> {
    const file = await this.privateFileRepository.findById(query.fileId);
    if (!file) {
      throw new PrivateFileNotFoundError();
    }

    const isAdmin = query.currentUser.roles.includes(Role.ADMIN);
    const isOwner = file.ownerId === query.currentUser.id;
    const isRelated =
      !isAdmin && !isOwner
        ? await this.privateFileRepository.canAccessResource(
            file,
            query.currentUser.id,
          )
        : false;

    if (!isAdmin && !isOwner && !isRelated) {
      throw new PrivateFileForbiddenError();
    }

    const expiresInSeconds = parseTtlSeconds(
      this.configService.get<string>(
        STORAGE_ENV_KEYS.S3_PRESIGNED_URL_TTL_SECONDS,
      ),
    );

    const signedUrl = await this.privateFileStorage.getSignedUrl(
      file.storageKey,
      expiresInSeconds,
    );

    if (signedUrl) {
      return {
        mode: 'signed-url',
        signedUrl,
        expiresInSeconds,
      };
    }

    const stream = await this.privateFileStorage.getStream(file.storageKey);
    return {
      mode: 'stream',
      stream,
      mimeType: file.mimeType,
      sizeBytes: file.sizeBytes,
    };
  }
}
