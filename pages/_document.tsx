import React from 'react';
import { Html, Head, Main, NextScript } from 'next/document';

import { SITE_NAME } from '@constants/site';

const { GOOGLE_ANALYTICS_TRACKING_ID, GOOGLE_SITE_VERIFICATION, NAVER_SITE_VERIFICATION } =
  process.env;

const Document = () => {
  const gaScripts = GOOGLE_ANALYTICS_TRACKING_ID ? (
    <>
      <script
        async
        src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ANALYTICS_TRACKING_ID}`}
      />
      <script
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GOOGLE_ANALYTICS_TRACKING_ID}', {
              page_path: window.location.pathname,
            });
          `,
        }}
      />
    </>
  ) : null;

  return (
    <Html lang="ko">
      <Head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="alternate" type="application/rss+xml" title={SITE_NAME} href="/rss.xml" />
        {GOOGLE_SITE_VERIFICATION && (
          <meta name="google-site-verification" content={GOOGLE_SITE_VERIFICATION} />
        )}
        {NAVER_SITE_VERIFICATION && (
          <meta name="naver-site-verification" content={NAVER_SITE_VERIFICATION} />
        )}
        <script type="module" async src="/badge/shamp-badge.js" />
        {gaScripts}
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
};

export default Document;
