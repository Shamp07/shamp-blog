import { NextApiRequest, NextApiResponse } from 'next';

import { countView } from '@database/postViews';
import { authenticate } from '@middleware/auth';
import * as T from '@types';
import { getViewId, isBot } from '@utilities/visitor';

const handler = async (request: NextApiRequest, response: NextApiResponse<T.PostView>) => {
  if (request.method !== T.RequestMethod.POST) return response.status(405).end();

  const { JWT_SECRET } = process.env;
  if (!JWT_SECRET) return response.status(500).end();

  if (isBot(request)) return response.status(200).json({ isCounted: false });

  // 내가 쓴 글을 확인하러 들어온 것은 조회수로 세지 않는다.
  const admin = await authenticate(request.cookies.token, T.USER_ROLE.ADMIN);
  if (admin.ok) return response.status(200).json({ isCounted: false });

  const postId = String(request.query.id);
  const isCounted = await countView(postId, getViewId(request, postId, JWT_SECRET));

  return response.status(200).json({ isCounted });
};

export default handler;
