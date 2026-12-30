import * as database from '@database';
import { POST_TABLE, POST_VIEW_TABLE } from '@constants/database';
import * as T from '@types';

const VIEW_INTERVAL = 24 * 60 * 60;

// 24시간 안에 센 적이 없는 방문자일 때만 조회수를 올리고, 올렸는지를 돌려준다.
export const countView = async (postId: T.Post['id'], viewId: string) => {
  // TTL 속성은 초 단위여야 한다.
  const now = Math.floor(Date.now() / 1000);

  try {
    await database.transactionWrite({
      TransactItems: [
        {
          Put: {
            TableName: POST_VIEW_TABLE,
            Item: { id: viewId, expiresAt: now + VIEW_INTERVAL },
            // TTL은 만료된 뒤 며칠 늦게 지울 수 있어 시각도 직접 비교한다.
            ConditionExpression: 'attribute_not_exists(id) OR expiresAt <= :now',
            ExpressionAttributeValues: { ':now': now },
          },
        },
        {
          Update: {
            TableName: POST_TABLE,
            Key: { id: postId },
            UpdateExpression: 'ADD viewCount :one',
            ConditionExpression: 'postStatus = :published',
            ExpressionAttributeValues: { ':one': 1, ':published': T.POST_STATUS.PUBLISHED },
          },
        },
      ],
    });
    return true;
  } catch (error) {
    if (database.isTransactionConditionFailed(error)) return false;
    throw error;
  }
};
