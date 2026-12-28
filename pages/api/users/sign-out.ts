import { NextApiRequest, NextApiResponse } from 'next';

import cors from '@middleware/cors';
import * as T from '@types';

const handler = async (request: NextApiRequest, response: NextApiResponse) => {
  await cors(request, response);
  if (request.method === T.RequestMethod.POST) {
    return signOut(request, response);
  }

  return response.status(405).end();
};

const signOut = async (
  request: NextApiRequest,
  response: NextApiResponse<T.SignInErrorResponse>,
) => {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  response.setHeader('Set-Cookie', `token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`);

  return response.status(204).end();
};

export default handler;
