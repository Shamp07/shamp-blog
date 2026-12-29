import * as T from '@types';

// 함수가 도중에 종료되면 실패를 기록하지 못하므로, 이 시간이 지나면 실패로 본다.
const PROCESSING_TIMEOUT = 6 * 60 * 1000;

export const resolveAiStatus = <P extends Pick<T.Post, 'aiStatus' | 'aiRequestedAt'>>(
  post: P,
): P => {
  if (post.aiStatus !== T.AI_STATUS.PROCESSING) return post;

  const isAlive = Date.now() - Date.parse(post.aiRequestedAt ?? '') < PROCESSING_TIMEOUT;
  return isAlive ? post : { ...post, aiStatus: T.AI_STATUS.FAILED };
};
