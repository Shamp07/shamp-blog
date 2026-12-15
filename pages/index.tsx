import React from 'react';
import { GetServerSideProps } from 'next';

import Home from '@components/Home';
import * as T from '@types';

interface Props {
  posts: T.Post[];
}

const Page = ({ posts }: Props) => <Home posts={posts} isTemporary={false} />;

export const getServerSideProps: GetServerSideProps<Props> = async () => {
  const database = await import('@database');

  const { items } = await database.query<T.Post>({
    TableName: 'blog-post',
    IndexName: 'postStatus-publishedAt-index',
    KeyConditionExpression: 'postStatus = :status',
    ExpressionAttributeValues: { ':status': 'PUBLISHED' },
    ScanIndexForward: false,
    Limit: 10,
  });
  return { props: { posts: items } };
};

export default Page;
