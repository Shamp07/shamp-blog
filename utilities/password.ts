import { createHash, randomBytes, scrypt, timingSafeEqual } from 'crypto';

import * as T from '@types';

const ALGORITHM = 'scrypt';
const SEPARATOR = '$';
const SALT_LENGTH = 16;
const KEY_LENGTH = 64;

// OWASP 권장값 (N=2^17, r=8, p=1). 한 번 계산할 때 메모리를 약 128MB 사용한다.
const COST = 2 ** 17;
const BLOCK_SIZE = 8;
const PARALLELIZATION = 1;

const CURRENT_PREFIX = [ALGORITHM, COST, BLOCK_SIZE, PARALLELIZATION, ''].join(SEPARATOR);

const deriveKey = (password: string, salt: Buffer, N: number, r: number, p: number) =>
  new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, KEY_LENGTH, { N, r, p, maxmem: 256 * N * r }, (error, key) =>
      error ? reject(error) : resolve(key),
    );
  });

const isEqual = (a: Buffer, b: Buffer) => a.length === b.length && timingSafeEqual(a, b);

// 저장 형식: scrypt$N$r$p$salt$hash (salt와 hash는 base64)
export const hashPassword = async (password: string) => {
  const salt = randomBytes(SALT_LENGTH);
  const key = await deriveKey(password, salt, COST, BLOCK_SIZE, PARALLELIZATION);

  return `${CURRENT_PREFIX}${salt.toString('base64')}${SEPARATOR}${key.toString('base64')}`;
};

export const verifyPassword = async (
  password: string,
  { password: storedPassword, salt: legacySalt }: Pick<T.UserItem, 'password' | 'salt'>,
) => {
  if (!storedPassword.startsWith(`${ALGORITHM}${SEPARATOR}`)) {
    // scrypt 도입 전에 가입한 사용자 (SHA-512, 별도 salt 속성)
    const legacyHash = createHash('sha512').update(`${password}${legacySalt}`).digest('hex');
    return isEqual(Buffer.from(legacyHash), Buffer.from(storedPassword));
  }

  const [, N, r, p, salt, hash] = storedPassword.split(SEPARATOR);
  const key = await deriveKey(
    password,
    Buffer.from(salt, 'base64'),
    Number(N),
    Number(r),
    Number(p),
  );

  return isEqual(key, Buffer.from(hash, 'base64'));
};

export const needsRehash = (storedPassword: string) => !storedPassword.startsWith(CURRENT_PREFIX);
