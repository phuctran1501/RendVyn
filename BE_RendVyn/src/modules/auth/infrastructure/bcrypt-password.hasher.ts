import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AUTH_DEFAULTS } from '../domain/auth.constants';
import { IPasswordHasher } from '../domain/password-hasher.interface';

/**
 * Triển khai băm và kiểm tra mật khẩu bằng bcrypt.
 */
@Injectable()
export class BcryptPasswordHasher implements IPasswordHasher {
  async hash(plainText: string): Promise<string> {
    return bcrypt.hash(plainText, AUTH_DEFAULTS.BCRYPT_SALT_ROUNDS);
  }

  async compare(plainText: string, hash: string): Promise<boolean> {
    return bcrypt.compare(plainText, hash);
  }
}
