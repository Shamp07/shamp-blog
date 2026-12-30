import React, { useState } from 'react';
import Head from 'next/head';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { config } from '@fortawesome/fontawesome-svg-core';
import { AppProps } from 'next/app';
import '@fortawesome/fontawesome-svg-core/styles.css';

import Layout from '@components/Layout';
import Seo from '@components/Seo';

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
        <meta name="viewport" content="width=device-width, initial-scale=1.0" key="viewport" />
      </Head>
      <Seo />
      <QueryClientProvider client={queryClient}>
        <Layout>
          <Component {...pageProps} />
        </Layout>
      </QueryClientProvider>
    </>
  );
};

export default MyApp;
