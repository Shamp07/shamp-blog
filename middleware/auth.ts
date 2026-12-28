import jwt from 'jsonwebtoken';
import { NextApiResponse } from 'next';

import * as database from '@database';
import * as T from '@types';
import { USER_TABLE } from '@constants/database';

type TokenHandler = (request: T.NextApiRequestToken, response: NextApiResponse) => unknown;

type AuthResult =
  | { ok: true; token: T.AuthToken }
  | {
      ok: false;
      status: 401 | 403 | 500;
      reason: 'NO_TOKEN' | 'INVALID_TOKEN' | 'FORBIDDEN' | 'INTERNAL_ERROR';
    };

export const authenticate = async (
  token: string | undefined,
  role: T.UserRole,
): Promise<AuthResult> => {
  if (!token) return { ok: false, status: 401, reason: 'NO_TOKEN' };

  let decoded: T.AuthToken;
  const { JWT_SECRET } = process.env;
  if (!JWT_SECRET) return { ok: false, status: 500, reason: 'INTERNAL_ERROR' };

  try {
    decoded = jwt.verify(token, JWT_SECRET) as T.AuthToken;
  } catch {
    return { ok: false, status: 401, reason: 'INVALID_TOKEN' };
  }

  if (role !== T.USER_ROLE.ADMIN) return { ok: true, token: decoded };

  const user = await database.get<Pick<T.UserItem, 'role' | 'userStatus'>>({
    TableName: USER_TABLE,
    Key: { id: decoded.sub },
  });

  if (user?.userStatus !== T.USER_STATUS.ACTIVE || user.role !== T.USER_ROLE.ADMIN) {
    return { ok: false, status: 403, reason: 'FORBIDDEN' };
  }

  return { ok: true, token: decoded };
};

export const authMiddleware =
  (handler: TokenHandler, role: T.UserRole) =>
  async (request: T.NextApiRequestToken, response: NextApiResponse) => {
    const result = await authenticate(request.cookies.token, role);
    if (!result.ok) return response.status(result.status).end();

    request.decodedToken = result.token;
    return handler(request, response);
  };

export default authMiddleware;
