import React from 'react';

import Home from '@components/Home';
import * as T from '@types';
import { GetServerSideProps } from 'next';

interface Props {
  posts: T.Post[];
}

const Page = ({ posts }: Props) => <Home posts={posts} isTemporary={false} />;

export const getServerSideProps: GetServerSideProps<Props> = async () => {
  const { query } = await import('@database');
  const { items } = await query<T.Post>({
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
