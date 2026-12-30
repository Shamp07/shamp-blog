import React from 'react';
import { GetServerSideProps } from 'next';

import Home from '@components/Home';
import Seo from '@components/Seo';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@constants/site';
import * as T from '@types';
import { Page as Route } from '@utilities/route';

const JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  description: SITE_DESCRIPTION,
  url: `${SITE_URL}${Route.HOME}`,
  inLanguage: 'ko-KR',
};

interface Props {
  firstPage: T.PostPage;
}

const Page = ({ firstPage }: Props) => (
  <>
    <Seo path={Route.HOME} jsonLd={JSON_LD} />
    <Home key={T.POST_STATUS.PUBLISHED} firstPage={firstPage} status={T.POST_STATUS.PUBLISHED} />
  </>
);

export const getServerSideProps: GetServerSideProps<Props> = async () => {
  const { getPostPage } = await import('@database/posts');
  const firstPage = await getPostPage(T.POST_STATUS.PUBLISHED);

  return firstPage ? { props: { firstPage } } : { notFound: true };
};

export default Page;
