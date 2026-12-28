import { NextApiRequest, NextApiResponse } from 'next';
import jwt from 'jsonwebtoken';

import * as database from '@database';
import cors from '@middleware/cors';
import * as T from '@types';
import { USER_TABLE, USER_TABLE_EMAIL_PREFIX } from '@constants/database';
import { hashPassword, needsRehash, verifyPassword } from '@utilities/password';

const { JWT_SECRET } = process.env;
const MAX_AGE = 30000;

const handler = async (request: NextApiRequest, response: NextApiResponse) => {
  await cors(request, response);
  if (request.method === T.RequestMethod.POST) {
    return signIn(request, response);
  }

  return response.status(405).end();
};

const signIn = async (
  request: NextApiRequest,
  response: NextApiResponse<T.SignInErrorResponse>,
) => {
  const { email, password } = request.body;

  if (typeof password !== 'string')
    return response.status(401).json({ code: 'INVALID_CREDENTIALS' });

  const existingEmail = await database.get<Pick<T.UserItem, 'userId'>>({
    TableName: USER_TABLE,
    Key: { id: `${USER_TABLE_EMAIL_PREFIX}${email}` },
    ConsistentRead: true,
  });

  if (!existingEmail) return response.status(401).json({ code: 'INVALID_CREDENTIALS' });

  const existingUser = await database.get<
    Pick<T.UserItem, 'userStatus' | 'salt' | 'password' | 'role' | 'id'>
  >({
    TableName: USER_TABLE,
    Key: { id: existingEmail.userId },
    ConsistentRead: true,
  });

  if (!existingUser) return response.status(500).json({ code: 'USER_DATA_INCONSISTENT' });

  const { id, userStatus, password: existingPassword, role } = existingUser;

  if (!(await verifyPassword(password, existingUser)))
    return response.status(401).json({ code: 'INVALID_CREDENTIALS' });
  if (userStatus === 'DELETED') return response.status(403).json({ code: 'ACCOUNT_DELETED' });
  if (userStatus === 'UNVERIFIED') return response.status(403).json({ code: 'EMAIL_NOT_VERIFIED' });

  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';

  if (!JWT_SECRET) return response.status(500).end();

  if (needsRehash(existingPassword)) await upgradePassword(id, password, existingPassword);

  const token = jwt.sign({ sub: id, role }, JWT_SECRET, { expiresIn: MAX_AGE });

  response.setHeader(
    'Set-Cookie',
    `token=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${MAX_AGE}${secure}`,
  );

  return response.status(204).end();
};

// 이전 방식으로 저장된 비밀번호를 새 해시로 바꾼다. 실패해도 로그인은 막지 않고 다음 로그인 때 다시 시도한다.
const upgradePassword = async (id: T.User['id'], password: string, existingPassword: string) => {
  try {
    await database.update({
      TableName: USER_TABLE,
      Key: { id },
      UpdateExpression: 'SET #password = :password REMOVE salt',
      ConditionExpression: '#password = :existingPassword',
      ExpressionAttributeNames: {
        '#password': 'password',
      },
      ExpressionAttributeValues: {
        ':password': await hashPassword(password),
        ':existingPassword': existingPassword,
      },
    });
  } catch (error) {
    console.error(error);
  }
};

export default handler;
