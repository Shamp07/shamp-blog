import { GetServerSideProps } from 'next';

import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@constants/site';
import { getPostPath, Page } from '@utilities/route';
import { escapeXml } from '@utilities/xml';

const MAX_ITEMS = 50;

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const { getPublishedPosts } = await import('@database/posts');
  const posts = await getPublishedPosts();

  const items = posts.slice(0, MAX_ITEMS).map((post) => {
    const url = escapeXml(`${SITE_URL}${getPostPath(post)}`);

    // 제목을 고치면 주소가 바뀌므로 구독 앱이 새 글로 보지 않게 guid는 글 id로 둔다.
    return `<item>
<title>${escapeXml(post.title)}</title>
<link>${url}</link>
<guid isPermaLink="false">${escapeXml(post.id)}</guid>
<pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>
<description>${escapeXml((post.aiSummary ?? post.summary ?? '').trim())}</description>
</item>`;
  });

  res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600');
  res.end(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${escapeXml(SITE_NAME)}</title>
<link>${escapeXml(`${SITE_URL}${Page.HOME}`)}</link>
<description>${escapeXml(SITE_DESCRIPTION)}</description>
<language>ko</language>
<atom:link href="${escapeXml(`${SITE_URL}/rss.xml`)}" rel="self" type="application/rss+xml" />
${items.join('\n')}
</channel>
</rss>
`);

  return { props: {} };
};

const Rss = () => null;

export default Rss;
