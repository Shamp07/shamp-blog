import { NextApiRequest, NextApiResponse } from 'next';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

import * as database from '@database';
import cors from '@middleware/cors';
import * as T from '@types';
import { USER_TABLE, USER_TABLE_EMAIL_PREFIX } from '@constants/database';

const { JWT_SECRET } = process.env;
const MAX_AGE = 30000;

const handler = async (request: NextApiRequest, response: NextApiResponse) => {
  await cors(request, response);
  if (request.method === T.RequestMethod.POST) {
    await signIn(request, response);
  }
};

const signIn = async (
  request: NextApiRequest,
  response: NextApiResponse<T.SignInErrorResponse>,
) => {
  const { email, password } = request.body;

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

  const { id, userStatus, salt, password: existingPassword, role } = existingUser;

  const hashPassword = crypto
    .createHash('sha512')
    .update(password + salt)
    .digest('hex');

  if (hashPassword !== existingPassword)
    return response.status(401).json({ code: 'INVALID_CREDENTIALS' });
  if (userStatus === 'DELETED') return response.status(403).json({ code: 'ACCOUNT_DELETED' });
  if (userStatus === 'UNVERIFIED') return response.status(403).json({ code: 'EMAIL_NOT_VERIFIED' });

  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';

  if (!JWT_SECRET) return response.status(500).end();

  const token = jwt.sign({ sub: id, role }, JWT_SECRET, { expiresIn: MAX_AGE });

  response.setHeader(
    'Set-Cookie',
    `token=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${MAX_AGE}${secure}`,
  );

  return response.status(204).end();
};

export default handler;
