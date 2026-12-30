import React from 'react';
import { GetServerSideProps } from 'next';
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';

import Article from '@components/Article';
import NotExist from '@components/Article/NotExist';
import { POST_TABLE } from '@constants/database';
import * as T from '@types';
import { resolveAiStatus } from '@utilities/aiStatus';
import { getPostPath } from '@utilities/route';

interface Props {
  post?: T.Post;
  neighbors?: T.PostNeighbors;
}

const Post = ({ post, neighbors }: Props) =>
  post ? (
    // 이전 글, 다음 글로 옮겨 갔을 때 앞 글의 목차 상태가 남지 않게 한다.
    <Article key={post.id} post={post} neighbors={neighbors} />
  ) : (
    <NotExist />
  );

export const getServerSideProps: GetServerSideProps<Props> = async (context) => {
  const database = await import('@database');

  const postId = String(context.params?.postId);
  const current = await database.get<T.Post>({
    TableName: POST_TABLE,
    Key: { id: postId },
    // 제목을 고친 직후 옛 slug를 읽으면 새 주소에서 옛 주소로 되돌려 보내게 된다.
    ConsistentRead: true,
  });

  // 제목을 고치기 전 주소로 들어오면 같은 글이 여러 주소로 남지 않게 지금 주소로 보낸다.
  // slug가 빈 글은 비교할 값이 없으므로 어떤 주소로 와도 그대로 보여 준다.
  if (
    current?.postStatus === T.POST_STATUS.PUBLISHED &&
    current.slug &&
    current.slug !== context.params?.slug
  ) {
    return { redirect: { destination: getPostPath(current), permanent: false } };
  }

  try {
    const post = await database.update<T.Post>({
      TableName: POST_TABLE,
      Key: { id: postId },
      UpdateExpression: 'ADD viewCount :one',
      ConditionExpression: 'attribute_exists(id) AND postStatus = :published',
      ExpressionAttributeValues: { ':one': 1, ':published': T.POST_STATUS.PUBLISHED },
      ReturnValues: 'ALL_NEW',
    });

    if (!post) return { props: {} };

    const { getPostNeighbors } = await import('@database/posts');
    return {
      props: {
        post: resolveAiStatus(post),
        neighbors: await getPostNeighbors(post.publishedAt),
      },
    };
  } catch (error) {
    if (error instanceof ConditionalCheckFailedException) {
      context.res.statusCode = 404;
      return { props: {} };
    }
    throw error;
  }
};

export default Post;
