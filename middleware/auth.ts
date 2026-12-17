import jwt from 'jsonwebtoken';
import { NextApiResponse } from 'next';

import config from '@config/jwt.config.json';
import * as T from '@types';

const authMiddleware = (
  handler: Function, type: T.UserRole,
) => async (request: T.NextApiRequestToken, response: NextApiResponse) => {
  if (!('token' in request.cookies)) return response.status(200).json({ user: null });

  let decodedToken: T.AuthToken | undefined;
  const { token } = request.cookies;
  if (token) {
    try {
      decodedToken = jwt.verify(token, config.secret) as T.AuthToken;
    } catch (e) {
      return response.status(401).end();
    }
  }

  if (decodedToken) {
    request.decodedToken = decodedToken;

    if (
      (type === T.USER_ROLE.ADMIN && decodedToken.role === T.USER_ROLE.ADMIN)
       || type !== T.USER_ROLE.ADMIN
    ) {
      await handler(request, response);
    } else {
      return response.status(403).end();
    }
  }

  return response.end();
};

export default authMiddleware;
