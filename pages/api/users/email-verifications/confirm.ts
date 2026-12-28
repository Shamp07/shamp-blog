import { NextApiRequest, NextApiResponse } from 'next';

import * as database from '@database';
import cors from '@middleware/cors';
import * as T from '@types';
import { USER_TABLE, USER_TABLE_EMAIL_PREFIX } from '@constants/database';
import {
  hashSignUpToken,
  isCodeFormat,
  isSecretEqual,
  MAX_ATTEMPTS,
} from '@utilities/verification';

const handler = async (request: NextApiRequest, response: NextApiResponse) => {
  await cors(request, response);

  if (request.method === T.RequestMethod.POST) {
    return verifyUser(request, response);
  }

  return response.status(405).end();
};

const verifyUser = async (
  request: NextApiRequest,
  response: NextApiResponse<T.VerificationErrorResponse>,
) => {
  const { email, code, signUpToken } = request.body;

  if (!isCodeFormat(code)) return response.status(400).json({ code: 'VERIFICATION_CODE_MISMATCH' });

  const existingEmail = await database.get<Pick<T.UserItem, 'userId'>>({
    TableName: USER_TABLE,
    Key: { id: `${USER_TABLE_EMAIL_PREFIX}${email}` },
    ConsistentRead: true,
  });

  if (!existingEmail) return response.status(500).json({ code: 'USER_NOT_FOUND' });

  const existingUser = await database.get<
    Pick<T.UserItem, 'id' | 'userStatus' | 'verification' | 'signUpTokenHash'>
  >({
    TableName: USER_TABLE,
    Key: { id: existingEmail.userId },
    ConsistentRead: true,
  });

  if (!existingUser) return response.status(500).json({ code: 'USER_DATA_INCONSISTENT' });

  const { id, userStatus, verification, signUpTokenHash } = existingUser;

  if (userStatus !== T.USER_STATUS.UNVERIFIED)
    return response.status(409).json({ code: 'EMAIL_ALREADY_VERIFIED' });
  // 마지막으로 가입을 요청한 쪽만 인증할 수 있다. 다른 사람이 비밀번호를 덮어썼다면 여기서 막힌다.
  if (
    typeof signUpToken !== 'string' ||
    !signUpTokenHash ||
    !isSecretEqual(hashSignUpToken(signUpToken), signUpTokenHash)
  )
    return response.status(409).json({ code: 'SIGN_UP_REPLACED' });
  if (!verification || verification.expiresAt <= Date.now())
    return response.status(400).json({ code: 'VERIFICATION_CODE_EXPIRED' });
  if (verification.attempts >= MAX_ATTEMPTS)
    return response.status(429).json({ code: 'VERIFICATION_ATTEMPTS_EXCEEDED' });

  try {
    // 동시에 여러 번 요청해도 제한을 넘지 못하도록, 비교하기 전에 시도 횟수부터 올린다.
    await database.update({
      TableName: USER_TABLE,
      Key: { id },
      UpdateExpression: 'SET #verification.#attempts = #verification.#attempts + :one',
      ConditionExpression:
        '#verification.#code = :issuedCode AND #verification.#attempts < :maxAttempts',
      ExpressionAttributeNames: {
        '#verification': 'verification',
        '#attempts': 'attempts',
        '#code': 'code',
      },
      ExpressionAttributeValues: {
        ':one': 1,
        ':issuedCode': verification.code,
        ':maxAttempts': MAX_ATTEMPTS,
      },
    });

    if (!isSecretEqual(verification.code, code))
      return response.status(400).json({ code: 'VERIFICATION_CODE_MISMATCH' });

    await database.update({
      TableName: USER_TABLE,
      Key: { id },
      UpdateExpression:
        'SET userStatus = :active REMOVE #verification, verificationCode, signUpTokenHash',
      ConditionExpression:
        'userStatus = :unverified AND #verification.#code = :issuedCode AND signUpTokenHash = :tokenHash',
      ExpressionAttributeNames: {
        '#verification': 'verification',
        '#code': 'code',
      },
      ExpressionAttributeValues: {
        ':active': T.USER_STATUS.ACTIVE,
        ':unverified': T.USER_STATUS.UNVERIFIED,
        ':issuedCode': verification.code,
        ':tokenHash': signUpTokenHash,
      },
    });
  } catch (error) {
    // 처리하는 사이에 인증번호가 재발급됐거나, 다시 가입했거나, 다른 요청이 남은 시도 횟수를 모두 쓴 경우
    if (database.isConditionFailed(error))
      return response.status(400).json({ code: 'VERIFICATION_CODE_MISMATCH' });
    throw error;
  }

  return response.status(204).end();
};

export default handler;
