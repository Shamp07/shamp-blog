import { GetServerSideProps } from 'next';

import { SITE_URL } from '@constants/site';
import { getPostPath, Page } from '@utilities/route';
import { escapeXml } from '@utilities/xml';

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const { getPublishedPosts, getPublishedUpdatedAt } = await import('@database/posts');
  const [posts, updatedAt] = await Promise.all([getPublishedPosts(), getPublishedUpdatedAt()]);

  const urls = [
    `<url><loc>${escapeXml(`${SITE_URL}${Page.HOME}`)}</loc></url>`,
    ...posts.map(
      (post) =>
        `<url><loc>${escapeXml(`${SITE_URL}${getPostPath(post)}`)}</loc><lastmod>${escapeXml(updatedAt.get(post.id) ?? post.publishedAt)}</lastmod></url>`,
    ),
  ];

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600');
  res.end(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`);

  return { props: {} };
};

const Sitemap = () => null;

export default Sitemap;
