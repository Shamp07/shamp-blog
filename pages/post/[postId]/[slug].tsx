import React from 'react';
import { GetServerSideProps } from 'next';
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';

import Article from '@components/Article';
import * as T from '@types';

interface Props {
  post?: T.Post
}

const Post = ({ post }: Props) => <Article post={post} />;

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

    return { props: { post } };
  } catch (error) {
    if (error instanceof ConditionalCheckFailedException) {
      return { props: { post: undefined } };
    }
    throw error;
  }
};

Post.defaultProps = {
  post: undefined,
};

export default Post;
