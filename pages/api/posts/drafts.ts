import { NextApiResponse } from 'next';

import { getPostPage } from '@database/posts';
import authMiddleware from '@middleware/auth';
import * as T from '@types';

const handler = async (request: T.NextApiRequestToken, response: NextApiResponse) => {
  if (request.method !== T.RequestMethod.GET) return response.status(405).end();

  const { cursor } = request.query;
  const page = await getPostPage(T.POST_STATUS.DRAFT, cursor?.toString());

  if (!page) return response.status(400).end();
  return response.status(200).json(page);
};

export default authMiddleware(handler, T.USER_ROLE.ADMIN);
