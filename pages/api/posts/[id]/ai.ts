import { NextApiRequest, NextApiResponse, PageConfig } from 'next';

import { getPublishedPost, requestPolish } from '@database/postAi';
import authMiddleware from '@middleware/auth';
import * as T from '@types';

// 응답을 보낸 뒤 LLM을 기다리는 시간까지 포함한다.
export const config: PageConfig = { maxDuration: 300 };

const getAi = async (request: NextApiRequest, response: NextApiResponse) => {
  const post = await getPublishedPost(String(request.query.id));
  if (!post) return response.status(404).end();

  const { aiStatus, aiRequestedAt, aiContent, aiSummary } = post;
  const body: T.PostAi = { aiStatus, aiRequestedAt, aiContent, aiSummary };

  return response.status(200).json(body);
};

const requestAi = authMiddleware(async (request, response) => {
  const ai = await requestPolish(String(request.query.id));

  return ai ? response.status(202).json(ai) : response.status(404).end();
}, T.USER_ROLE.ADMIN);

const handler = async (request: NextApiRequest, response: NextApiResponse) => {
  // 다듬는 중인 글은 방문자 화면에서도 결과를 확인하므로 조회는 누구나 할 수 있다.
  if (request.method === T.RequestMethod.GET) return getAi(request, response);
  if (request.method === T.RequestMethod.POST) {
    return requestAi(request as T.NextApiRequestToken, response);
  }

  return response.status(405).end();
};

export default handler;
