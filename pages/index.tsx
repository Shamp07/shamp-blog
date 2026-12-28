import React from 'react';
import { GetServerSideProps } from 'next';

import Home from '@components/Home';
import * as T from '@types';

interface Props {
  firstPage: T.PostPage;
}

const Page = ({ firstPage }: Props) => (
  <Home key={T.POST_STATUS.PUBLISHED} firstPage={firstPage} status={T.POST_STATUS.PUBLISHED} />
);

export const getServerSideProps: GetServerSideProps<Props> = async () => {
  const { getPostPage } = await import('@database/posts');
  const firstPage = await getPostPage(T.POST_STATUS.PUBLISHED);

  return firstPage ? { props: { firstPage } } : { notFound: true };
};

export default Page;
