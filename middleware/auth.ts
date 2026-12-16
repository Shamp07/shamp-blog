import jwt from 'jsonwebtoken';
import { NextApiResponse } from 'next';

import config from '@config/jwt.config.json';
import * as T from '@types';

const authMiddleware = (
  handler: Function, type: T.Auth,
) => async (request: T.NextApiRequestToken, response: NextApiResponse) => {
  if (!('auth' in request.cookies)) {
    response.status(200).json({ user: null });
  }

  let decodedToken: T.AuthToken | undefined;
  const { auth } = request.cookies;
  if (auth) {
    try {
      decodedToken = jwt.verify(auth, config.secret) as T.AuthToken;
    } catch (e) {
      response.status(401).end();
    }
  }

  if (decodedToken) {
    request.decodedToken = decodedToken;

    if ((type === T.Auth.ADMIN && decodedToken.adminFl) || type !== T.Auth.ADMIN) {
      await handler(request, response);
    } else {
      response.status(403).end();
    }
  }
};

export default authMiddleware;
