/**
 * Token DI cho dịch vụ băm mật khẩu.
 */
export const PASSWORD_HASHER = Symbol('PASSWORD_HASHER');

/**
 * Port băm và so sánh mật khẩu.
 */
export interface IPasswordHasher {
  hash(plainText: string): Promise<string>;
  compare(plainText: string, hash: string): Promise<boolean>;
}
