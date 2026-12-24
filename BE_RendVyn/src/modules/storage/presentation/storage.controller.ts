import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Res,
  UploadedFile,
  UseFilters,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { CurrentUser } from '../../../shared/presentation/decorators/current-user.decorator';
import { ResponseMessage } from '../../../shared/presentation/decorators/response-message.decorator';
import { JwtAuthGuard } from '../../../shared/presentation/guards/jwt-auth.guard';
import type { AuthenticatedUser } from '../../../shared/presentation/types/authenticated-request.interface';
import {
  UploadPrivateFileCommand,
  UploadPrivateFileResult,
} from '../application/commands/upload-private-file.command';
import { UploadPublicImageCommand } from '../application/commands/upload-public-image.command';
import {
  GetPrivateFileAccessQuery,
  GetPrivateFileAccessResult,
} from '../application/queries/get-private-file-access.query';
import { UploadPublicImageOutput } from '../domain/public-image-storage.interface';
import {
  MAX_STORAGE_FILE_SIZE_BYTES,
  STORAGE_MESSAGES,
} from '../domain/storage.constants';
import { UploadPrivateFileDto } from './dto/upload-private-file.dto';
import { UploadPublicImageDto } from './dto/upload-public-image.dto';
import { StorageMulterExceptionFilter } from './filters/multer-exception.filter';

@ApiTags('Storage')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@UseFilters(StorageMulterExceptionFilter)
@Controller('storage')
export class StorageController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post('public-images')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tải lên ảnh công khai (JPEG/PNG/WebP, <= 5 MB)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: { type: 'string', format: 'binary' },
        folder: {
          type: 'string',
          enum: ['products', 'shops', 'reviews', 'avatars'],
        },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_STORAGE_FILE_SIZE_BYTES },
    }),
  )
  @ResponseMessage(STORAGE_MESSAGES.UPLOAD_PUBLIC_IMAGE_SUCCESS)
  async uploadPublicImage(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body() dto: UploadPublicImageDto,
  ): Promise<UploadPublicImageOutput> {
    return this.commandBus.execute<
      UploadPublicImageCommand,
      UploadPublicImageOutput
    >(
      new UploadPublicImageCommand(
        file ? { buffer: file.buffer, size: file.size } : undefined,
        dto.folder ?? 'products',
      ),
    );
  }

  @Post('private-files')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Tải lên tệp riêng tư (JPEG/PNG/WebP/PDF, <= 5 MB)',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file', 'resourceType'],
      properties: {
        file: { type: 'string', format: 'binary' },
        resourceType: {
          type: 'string',
          enum: [
            'SHOP_VERIFICATION',
            'RETURN_EVIDENCE',
            'DISPUTE_EVIDENCE',
            'COD_REFUND_PROOF',
          ],
        },
        resourceId: { type: 'string', format: 'uuid' },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_STORAGE_FILE_SIZE_BYTES },
    }),
  )
  @ResponseMessage(STORAGE_MESSAGES.UPLOAD_PRIVATE_FILE_SUCCESS)
  async uploadPrivateFile(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body() dto: UploadPrivateFileDto,
    @CurrentUser() currentUser: AuthenticatedUser,
  ): Promise<UploadPrivateFileResult> {
    return this.commandBus.execute<
      UploadPrivateFileCommand,
      UploadPrivateFileResult
    >(
      new UploadPrivateFileCommand(
        currentUser.id,
        file ? { buffer: file.buffer, size: file.size } : undefined,
        dto.resourceType,
        dto.resourceId,
      ),
    );
  }

  @Get('private-files/:id')
  @ApiOperation({
    summary:
      'Lấy Presigned URL ngắn hạn hoặc stream tệp riêng tư sau khi check quyền',
  })
  async getPrivateFile(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser() currentUser: AuthenticatedUser,
    @Res() res: Response,
  ): Promise<void> {
    const result = await this.queryBus.execute<
      GetPrivateFileAccessQuery,
      GetPrivateFileAccessResult
    >(new GetPrivateFileAccessQuery(id, currentUser));

    if (result.mode === 'signed-url') {
      res.status(HttpStatus.OK).json({
        success: true,
        message: STORAGE_MESSAGES.GET_PRIVATE_FILE_SUCCESS,
        data: {
          signedUrl: result.signedUrl,
          expiresInSeconds: result.expiresInSeconds,
        },
      });
      return;
    }

    res.setHeader('Content-Type', result.mimeType);
    res.setHeader('Content-Length', String(result.sizeBytes));
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');

    result.stream.on('error', () => {
      if (!res.headersSent) {
        res.removeHeader('Content-Length');
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
          success: false,
          message: 'Không thể đọc tệp riêng tư',
          errorCode: 'INTERNAL_SERVER_ERROR',
        });
      } else {
        res.end();
      }
    });

    res.on('close', () => {
      if (!result.stream.destroyed) {
        result.stream.destroy();
      }
    });

    result.stream.pipe(res);
  }
}
