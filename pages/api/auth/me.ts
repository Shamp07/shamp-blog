import { NextApiResponse } from 'next';

import { authenticate } from '@middleware/auth';
import cors from '@middleware/cors';
import * as T from '@types';
import { USER_TABLE } from '@constants/database';
import * as database from '@database';

const handler = async (request: T.NextApiRequestToken, response: NextApiResponse) => {
  await cors(request, response);

  if (request.method === T.RequestMethod.GET) {
    const result = await authenticate(request.cookies.token, T.USER_ROLE.USER);

    if (!result.ok) {
      if (result.reason === 'NO_TOKEN') return response.status(200).json({ user: null });
      clearCookie(response);
      return response.status(result.status).end();
    }

    const user = await database.get<T.UserItem>({
      TableName: USER_TABLE,
      Key: { id: result.token.sub },
      ConsistentRead: true,
    });

    if (!user) return response.status(500).json({ code: 'USER_NOT_FOUND' });

    if (!user || user.userStatus !== T.USER_STATUS.ACTIVE) {
      clearCookie(response);
      return response.status(401).json({ code: 'ACCOUNT_UNAVAILABLE' });
    }

    return response.status(200).json({ user: toUser(user) });
  }

  return response.status(405).end();
};

const clearCookie = (response: NextApiResponse) => {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  response.setHeader('Set-Cookie', `token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`);
};

export const toUser = ({ id, name, role }: T.UserItem): T.User => ({
  id,
  name,
  role,
});

export default handler;
