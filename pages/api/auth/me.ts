import { NextApiResponse } from 'next';

import authMiddleware from '@middleware/auth';
import cors from '@middleware/cors';
import * as T from '@types';
import { USER_TABLE } from '@constants/database';
import * as database from '@database';

const handler = async (request: T.NextApiRequestToken, response: NextApiResponse) => {
  await cors(request, response);

  if (request.method === T.RequestMethod.GET) {
    const { sub: id } = request.decodedToken;

    const user = await database.get<T.UserItem>({
      TableName: USER_TABLE,
      Key: { id },
      ConsistentRead: true,
    });

    if (!user) return response.status(500).json({ code: 'USER_NOT_FOUND' });

    return response.status(200).json({ user: toUser(user) });
  }

  return response.status(405).end();
};

export const toUser = ({
  id, name, role,
}: T.UserItem): T.User => ({
  id, name, role,
});

export default authMiddleware(handler, T.USER_ROLE.USER);
