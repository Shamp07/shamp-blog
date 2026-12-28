import { createHash, randomBytes, randomInt, timingSafeEqual } from 'crypto';

import * as T from '@types';

const SECOND = 1000;
const DAY = 24 * 60 * 60 * SECOND;

const CODE_LENGTH = 6;
const CODE_TTL = 10 * 60 * SECOND;
const RESEND_COOLDOWN = 60 * SECOND;
const MAX_SENDS_PER_DAY = 10;

export const MAX_ATTEMPTS = 5;

const generateCode = () =>
  randomInt(10 ** CODE_LENGTH)
    .toString()
    .padStart(CODE_LENGTH, '0');

const isSameSendWindow = (verification: T.Verification, now: number) =>
  now - verification.windowStartedAt < DAY;

// 재전송하면 시도 횟수가 초기화되므로, 발송 횟수도 제한해야 시도 횟수 제한이 의미가 있다.
export const getSendError = (verification: T.Verification | undefined, now: number) => {
  if (!verification) return undefined;
  if (now - verification.sentAt < RESEND_COOLDOWN) return 'VERIFICATION_RESEND_COOLDOWN';
  if (isSameSendWindow(verification, now) && verification.sendCount >= MAX_SENDS_PER_DAY)
    return 'VERIFICATION_SEND_LIMIT_EXCEEDED';

  return undefined;
};

export const createVerification = (
  previous: T.Verification | undefined,
  now: number,
): T.Verification => {
  const sendWindow =
    previous && isSameSendWindow(previous, now)
      ? { sendCount: previous.sendCount + 1, windowStartedAt: previous.windowStartedAt }
      : { sendCount: 1, windowStartedAt: now };

  return {
    code: generateCode(),
    attempts: 0,
    sentAt: now,
    expiresAt: now + CODE_TTL,
    ...sendWindow,
  };
};

export const isCodeFormat = (code: unknown): code is string =>
  typeof code === 'string' && /^\d{6}$/.test(code);

export const isSecretEqual = (a: string, b: string) =>
  a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export const hashSignUpToken = (token: string) => createHash('sha256').update(token).digest('hex');

// 가입 요청마다 새로 발급한다. 인증할 때 이 토큰을 확인해서, 저장된 비밀번호를 입력한 사람만 인증할 수 있게 한다.
export const createSignUpToken = () => {
  const token = randomBytes(32).toString('base64url');
  return { token, tokenHash: hashSignUpToken(token) };
};
