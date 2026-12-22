import React from 'react';
import {
  Html, Head, Main, NextScript,
} from 'next/document';

const { GOOGLE_ANALYTICS_TRACKING_ID } = process.env;

/* eslint-disable react/no-danger */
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
    <Html>
      <Head>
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
