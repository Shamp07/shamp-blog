import React from 'react';
import { GetServerSideProps } from 'next';

import Home from '@components/Home';
import * as T from '@types';
import { Page } from '@utilities/route';
import { authenticate } from '@middleware/auth';

interface Props {
  posts: T.Post[];
}

const DraftsPage = ({ posts }: Props) => <Home posts={posts} isDraft />;

export const getServerSideProps: GetServerSideProps = async ({ req }) => {
  const result = await authenticate(req.cookies.token, T.USER_ROLE.ADMIN);
  if (!result.ok) return { redirect: { destination: Page.HOME, permanent: false } };

  const database = await import('@database');

  const { items } = await database.query<T.Post>({
    TableName: 'blog-post',
    IndexName: 'postStatus-updatedAt-index',
    KeyConditionExpression: 'postStatus = :status',
    ExpressionAttributeValues: { ':status': 'DRAFT' },
    ScanIndexForward: false,
    Limit: 10,
  });

  return { props: { posts: items } };
};

export default DraftsPage;
