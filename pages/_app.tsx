import React, { useState } from 'react';
import Head from 'next/head';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { config } from '@fortawesome/fontawesome-svg-core';
import { AppProps } from 'next/app';
import '@fortawesome/fontawesome-svg-core/styles.css';

import Layout from '@components/Layout';

config.autoAddCss = false;

const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
      },
    },
  });

const MyApp = ({ Component, pageProps }: AppProps) => {
  // 모듈 전역에 두면 서버에서 모든 요청이 같은 캐시를 쓰게 되므로 렌더링마다 따로 만든다.
  const [queryClient] = useState(createQueryClient);

  return (
    <>
      <Head>
        <title>Shamp Blog</title>
        <meta name="viewport" content="user-scalable=no, width=device-width, initial-scale=1.0" />
        <meta property="title" content="Shamp Blog" key="title" />
        <meta property="og:title" content="Shamp Blog" key="og-title" />
        <meta
          name="description"
          content="저의 개발스토리와 일상을 공유하는 블로그입니다."
          key="description"
        />
        <meta
          property="og:description"
          content="저의 개발스토리와 일상을 공유하는 블로그입니다."
          key="og-description"
        />
        <meta property="og:type" content="website" key="og-type" />
        <meta property="og:locale" content="ko_KR" />
        <meta
          property="og:image"
          content="https://ko.gravatar.com/userimage/201440531/c7eb1d92694dfbcf00f7a79ea61811bf.png?size=512"
          key="og-image"
        />
        <meta property="og:site_name" content="Shamp Blog" />
      </Head>
      <QueryClientProvider client={queryClient}>
        <Layout>
          <Component {...pageProps} />
        </Layout>
      </QueryClientProvider>
    </>
  );
};

export default MyApp;
