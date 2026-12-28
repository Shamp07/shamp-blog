import React from 'react';
import { GetServerSideProps } from 'next';

import Home from '@components/Home';
import * as T from '@types';
import { Page } from '@utilities/route';
import { authenticate } from '@middleware/auth';

interface Props {
  firstPage: T.PostPage;
}

const DraftsPage = ({ firstPage }: Props) => (
  <Home key={T.POST_STATUS.DRAFT} firstPage={firstPage} status={T.POST_STATUS.DRAFT} />
);

export const getServerSideProps: GetServerSideProps<Props> = async ({ req }) => {
  const result = await authenticate(req.cookies.token, T.USER_ROLE.ADMIN);
  if (!result.ok) return { redirect: { destination: Page.HOME, permanent: false } };

  const { getPostPage } = await import('@database/posts');
  const firstPage = await getPostPage(T.POST_STATUS.DRAFT);

  return firstPage ? { props: { firstPage } } : { notFound: true };
};

export default DraftsPage;
