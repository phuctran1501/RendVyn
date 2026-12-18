import { SetMetadata } from '@nestjs/common';

export const RESPONSE_MESSAGE_KEY = 'rendvyn:response_message';

/**
 * Gắn thông điệp phản hồi mặc định cho ResponseInterceptor khi endpoint trả về thành công.
 */
export const ResponseMessage = (message: string) =>
  SetMetadata(RESPONSE_MESSAGE_KEY, message);
