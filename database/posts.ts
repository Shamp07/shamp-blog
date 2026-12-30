import * as database from '@database';
import * as T from '@types';
import { POST_TABLE } from '@constants/database';
import { resolveAiStatus } from '@utilities/aiStatus';

const PAGE_SIZE = 10;

const LISTS = {
  [T.POST_STATUS.PUBLISHED]: { index: 'postStatus-publishedAt-v2-index', sortKey: 'publishedAt' },
  [T.POST_STATUS.DRAFT]: { index: 'postStatus-updatedAt-index', sortKey: 'updatedAt' },
} as const;

const encodeCursor = (id: string, sortValue: string) =>
  Buffer.from(JSON.stringify([id, sortValue])).toString('base64url');

const decodeCursor = (cursor: string) => {
  try {
    const decoded: unknown = JSON.parse(Buffer.from(cursor, 'base64url').toString());
    if (!Array.isArray(decoded)) return undefined;

    const [id, sortValue]: unknown[] = decoded;
    if (typeof id !== 'string' || typeof sortValue !== 'string' || !id || !sortValue)
      return undefined;

    return { id, sortValue };
  } catch {
    return undefined;
  }
};

// 커서가 올바르지 않으면 undefined를 돌려준다.
export const getPostPage = async (
  status: T.PostListStatus,
  cursor?: string,
): Promise<T.PostPage | undefined> => {
  const { index, sortKey } = LISTS[status];
  const start = cursor === undefined ? undefined : decodeCursor(cursor);
  if (cursor !== undefined && !start) return undefined;

  const { items, lastKey } = await database.query<T.Post>({
    TableName: POST_TABLE,
    IndexName: index,
    KeyConditionExpression: 'postStatus = :status',
    ExpressionAttributeValues: { ':status': status },
    // 상태는 커서에서 받지 않는다. 공개 목록의 커서로 임시 글을 읽을 수 없게 하기 위해서다.
    ExclusiveStartKey: start && { id: start.id, postStatus: status, [sortKey]: start.sortValue },
    ScanIndexForward: false,
    Limit: PAGE_SIZE,
  });

  return {
    // 목록에서는 본문을 쓰지 않으므로 브라우저로 보내지 않는다.
    posts: items.map(({ content, aiContent, ...post }) => resolveAiStatus(post)),
    nextCursor: lastKey ? encodeCursor(lastKey.id, lastKey[sortKey]) : null,
  };
};

const getNeighbor = async (
  publishedAt: string,
  direction: 'previous' | 'next',
): Promise<T.PostLink | null> => {
  const isNext = direction === 'next';
  const { index } = LISTS[T.POST_STATUS.PUBLISHED];

  const { items } = await database.query<T.Post>({
    TableName: POST_TABLE,
    IndexName: index,
    KeyConditionExpression: `postStatus = :status AND publishedAt ${isNext ? '>' : '<'} :publishedAt`,
    ExpressionAttributeValues: {
      ':status': T.POST_STATUS.PUBLISHED,
      ':publishedAt': publishedAt,
    },
    ScanIndexForward: isNext,
    Limit: 1,
  });

  if (!items.length) return null;
  const [{ id, title, slug }] = items;
  return { id, title, slug };
};

export const getPostNeighbors = async (publishedAt: string): Promise<T.PostNeighbors> => {
  const [previous, next] = await Promise.all([
    getNeighbor(publishedAt, 'previous'),
    getNeighbor(publishedAt, 'next'),
  ]);

  return { previous, next };
};

const queryAllPublished = async <P>(index: string, fields: string[]): Promise<P[]> => {
  const posts: P[] = [];
  let startKey: Record<string, unknown> | undefined;

  do {
    const { items, lastKey } = await database.query<P>({
      TableName: POST_TABLE,
      IndexName: index,
      KeyConditionExpression: 'postStatus = :status',
      ProjectionExpression: fields.map((field) => `#${field}`).join(', '),
      ExpressionAttributeNames: Object.fromEntries(fields.map((field) => [`#${field}`, field])),
      ExpressionAttributeValues: { ':status': T.POST_STATUS.PUBLISHED },
      ScanIndexForward: false,
      ExclusiveStartKey: startKey,
    });

    posts.push(...items);
    startKey = lastKey;
  } while (startKey);

  return posts;
};

type FeedPost = Pick<T.Post, 'id' | 'slug' | 'title' | 'summary' | 'aiSummary' | 'publishedAt'>;

// 사이트맵과 RSS에 넣을 공개된 모든 글. 최근에 발행한 글부터 돌려준다.
export const getPublishedPosts = () =>
  queryAllPublished<FeedPost>(LISTS[T.POST_STATUS.PUBLISHED].index, [
    'id',
    'slug',
    'title',
    'summary',
    'aiSummary',
    'publishedAt',
  ]);

// 공개된 글의 id별 수정일. 공개 글 인덱스에는 updatedAt이 없어, 이를 키로 쓰는 임시 글 인덱스에서 읽는다.
export const getPublishedUpdatedAt = async () => {
  const posts = await queryAllPublished<Pick<T.Post, 'id' | 'updatedAt'>>(
    LISTS[T.POST_STATUS.DRAFT].index,
    ['id', 'updatedAt'],
  );

  return new Map(posts.map(({ id, updatedAt }) => [id, updatedAt]));
};

// 삭제되지 않은 모든 글의 본문. 인덱스에는 발행일이나 수정일이 없는 글이 빠지므로 테이블을 직접 읽는다.
export const getLivePostContents = async (): Promise<string[]> => {
  const contents: string[] = [];
  let startKey: Record<string, unknown> | undefined;

  do {
    const { items, lastKey } = await database.scan<
      Pick<T.Post, 'content' | 'aiContent' | 'postStatus'>
    >({
      TableName: POST_TABLE,
      ProjectionExpression: 'content, aiContent, postStatus',
      ConsistentRead: true,
      ExclusiveStartKey: startKey,
    });

    for (const { content, aiContent, postStatus } of items) {
      if (postStatus === T.POST_STATUS.DELETED) continue;
      if (content) contents.push(content);
      if (aiContent) contents.push(aiContent);
    }
    startKey = lastKey;
  } while (startKey);

  return contents;
};
