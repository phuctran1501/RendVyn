import { randomUUID } from 'node:crypto';
import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

export interface RequestWithId extends Request {
  requestId?: string;
}

/**
 * Gắn mã X-Request-Id cho mọi HTTP request để truy vết log và lỗi 500.
 */
@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: RequestWithId, res: Response, next: NextFunction): void {
    const incomingHeader = req.headers['x-request-id'];
    const rawId = Array.isArray(incomingHeader)
      ? incomingHeader[0]
      : incomingHeader;
    const requestId =
      typeof rawId === 'string' && rawId.trim().length > 0
        ? rawId.trim()
        : randomUUID();

    req.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);
    next();
  }
}
