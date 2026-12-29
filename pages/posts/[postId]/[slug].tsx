import React from 'react';
import { GetServerSideProps } from 'next';
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';

import Article from '@components/Article';
import NotExist from '@components/Article/NotExist';
import * as T from '@types';
import { resolveAiStatus } from '@utilities/aiStatus';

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
  try {
    const post = await database.update<T.Post>({
      TableName: 'blog-post',
      Key: { id: postId },
      UpdateExpression: 'ADD viewCount :one',
      ConditionExpression: 'attribute_exists(id) AND postStatus = :published',
      ExpressionAttributeValues: { ':one': 1, ':published': 'PUBLISHED' },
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
