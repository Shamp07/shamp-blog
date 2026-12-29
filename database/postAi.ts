import { waitUntil } from '@vercel/functions';

import * as database from '@database';
import { POST_TABLE } from '@constants/database';
import * as T from '@types';
import { resolveAiStatus } from '@utilities/aiStatus';
import { renderSummary } from '@utilities/marked';
import { polish } from '@utilities/polish';

const saveResult = async (
  id: T.Post['id'],
  requestedAt: string,
  result: Pick<T.Post, 'aiContent' | 'aiSummary'> | null,
) => {
  try {
    await database.update({
      TableName: POST_TABLE,
      Key: { id },
      UpdateExpression: result
        ? 'SET aiStatus = :status, aiContent = :content, aiSummary = :summary'
        : 'SET aiStatus = :status',
      // 그사이 글을 고쳐 다시 요청했다면 옛 본문의 결과이므로 버린다.
      ConditionExpression: 'aiRequestedAt = :requestedAt',
      ExpressionAttributeValues: {
        ':requestedAt': requestedAt,
        ':status': result ? T.AI_STATUS.DONE : T.AI_STATUS.FAILED,
        ...(result && { ':content': result.aiContent, ':summary': result.aiSummary }),
      },
    });
  } catch (error) {
    if (!database.isConditionFailed(error)) throw error;
  }
};

const polishPost = async (
  id: T.Post['id'],
  content: string,
  requestedAt: string,
  instruction?: string,
) => {
  try {
    const aiContent = await polish(content, instruction);
    await saveResult(id, requestedAt, { aiContent, aiSummary: renderSummary(aiContent) });
  } catch (error) {
    console.error('글 다듬기 실패', id, error);
    await saveResult(id, requestedAt, null).catch(console.error);
  }
};

// 응답을 보낸 뒤에도 끝날 때까지 함수를 살려 둔다. aiRequestedAt을 저장한 다음에 불러야 한다.
export const startPolish = (...args: Parameters<typeof polishPost>) => {
  waitUntil(polishPost(...args));
};

export const getPublishedPost = async (id: T.Post['id']) => {
  const post = await database.get<T.Post>({
    TableName: POST_TABLE,
    Key: { id },
    ConsistentRead: true,
  });

  return post?.postStatus === T.POST_STATUS.PUBLISHED ? resolveAiStatus(post) : undefined;
};

// 발행한 글이 없거나 그사이 바뀌었으면 undefined를 돌려준다.
export const requestPolish = async (
  id: T.Post['id'],
  instruction: string,
): Promise<T.PostAi | undefined> => {
  const post = await getPublishedPost(id);
  if (!post) return undefined;

  const { content, updatedAt, aiStatus, aiRequestedAt } = post;
  if (aiStatus === T.AI_STATUS.PROCESSING) return { aiStatus, aiRequestedAt };

  const requestedAt = new Date().toISOString();
  try {
    await database.update({
      TableName: POST_TABLE,
      Key: { id },
      UpdateExpression:
        'SET aiStatus = :processing, aiRequestedAt = :requestedAt REMOVE aiContent, aiSummary',
      ConditionExpression: 'postStatus = :published AND updatedAt = :updatedAt',
      ExpressionAttributeValues: {
        ':processing': T.AI_STATUS.PROCESSING,
        ':requestedAt': requestedAt,
        ':published': T.POST_STATUS.PUBLISHED,
        ':updatedAt': updatedAt,
      },
    });
  } catch (error) {
    if (database.isConditionFailed(error)) return undefined;
    throw error;
  }

  startPolish(id, content, requestedAt, instruction);
  return { aiStatus: T.AI_STATUS.PROCESSING, aiRequestedAt: requestedAt };
};

// 다듬는 중에 지우면 aiRequestedAt이 없어지므로 나중에 온 결과도 저장되지 않는다.
export const removeAi = async (id: T.Post['id']) => {
  try {
    await database.update({
      TableName: POST_TABLE,
      Key: { id },
      UpdateExpression: 'REMOVE aiStatus, aiRequestedAt, aiContent, aiSummary',
      ConditionExpression: 'postStatus = :published',
      ExpressionAttributeValues: { ':published': T.POST_STATUS.PUBLISHED },
    });
    return true;
  } catch (error) {
    if (database.isConditionFailed(error)) return false;
    throw error;
  }
};
