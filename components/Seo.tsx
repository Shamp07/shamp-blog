import React from 'react';
import Head from 'next/head';

import { SITE_DESCRIPTION, SITE_IMAGE, SITE_NAME, SITE_URL } from '@constants/site';

interface Props {
  title?: string;
  description?: string;
  // 검색엔진에 알릴 대표 주소. 쿼리스트링 없이 /로 시작하는 경로만 넣는다.
  path?: string;
  image?: string;
  article?: { publishedAt: string; updatedAt: string; tags: string[] };
  jsonLd?: object;
  noIndex?: boolean;
}

// _app의 기본값을 각 페이지의 값이 덮어쓰도록 모든 태그에 key를 붙인다.
const Seo = ({
  title,
  description = SITE_DESCRIPTION,
  path,
  image,
  article,
  jsonLd,
  noIndex,
}: Props) => {
  const url = path && `${SITE_URL}${path}`;
  const shareTitle = title ?? SITE_NAME;
  const shareImage = image || SITE_IMAGE;

  return (
    <Head>
      <title key="title">{title ? `${title} - ${SITE_NAME}` : SITE_NAME}</title>
      <meta name="description" content={description} key="description" />
      {noIndex && <meta name="robots" content="noindex" key="robots" />}
      {url && <link rel="canonical" href={url} key="canonical" />}

      <meta property="og:site_name" content={SITE_NAME} key="og-site-name" />
      <meta property="og:locale" content="ko_KR" key="og-locale" />
      <meta property="og:type" content={article ? 'article' : 'website'} key="og-type" />
      <meta property="og:title" content={shareTitle} key="og-title" />
      <meta property="og:description" content={description} key="og-description" />
      <meta property="og:image" content={shareImage} key="og-image" />
      {url && <meta property="og:url" content={url} key="og-url" />}

      <meta
        name="twitter:card"
        content={image ? 'summary_large_image' : 'summary'}
        key="twitter-card"
      />
      <meta name="twitter:title" content={shareTitle} key="twitter-title" />
      <meta name="twitter:description" content={description} key="twitter-description" />
      <meta name="twitter:image" content={shareImage} key="twitter-image" />

      {article && (
        <meta
          property="article:published_time"
          content={article.publishedAt}
          key="published-time"
        />
      )}
      {article && (
        <meta property="article:modified_time" content={article.updatedAt} key="modified-time" />
      )}
      {article?.tags.map((tag) => (
        <meta property="article:tag" content={tag} key={`article-tag-${tag}`} />
      ))}

      {jsonLd && (
        <script
          type="application/ld+json"
          // 제목 등에 </script>가 있어도 태그가 닫히지 않게 <를 이스케이프한다.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
          key="json-ld"
        />
      )}
    </Head>
  );
};

export default Seo;
