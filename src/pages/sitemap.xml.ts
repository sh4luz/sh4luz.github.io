import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../config/site';
import { extractFirstImage, resolveAbsoluteUrl } from '../lib/seo';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = async () => {
  const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime()
  );

  const latestPostDate =
    posts[0]?.data.date.toISOString() ?? new Date().toISOString();

  const staticEntries: Array<{
    loc: string;
    lastmod: string;
    changefreq: string;
    priority: string;
    image?: { loc: string; title: string };
  }> = [
    { loc: `${SITE.url}/`, lastmod: latestPostDate, changefreq: 'weekly', priority: '1.0' },
    { loc: `${SITE.url}/about/`, lastmod: latestPostDate, changefreq: 'monthly', priority: '0.7' },
    { loc: `${SITE.url}/privacy-policy.html`, lastmod: latestPostDate, changefreq: 'yearly', priority: '0.3' },
    { loc: `${SITE.url}/terms-of-service.html`, lastmod: latestPostDate, changefreq: 'yearly', priority: '0.3' },
  ];

  const postEntries = posts.map((post) => {
    const rawImg = post.data.coverImage || extractFirstImage(post.body ?? '');
    return {
      loc: `${SITE.url}/blogs/${post.id}`,
      lastmod: post.data.date.toISOString(),
      changefreq: 'monthly',
      priority: '0.9',
      image: rawImg
        ? { loc: resolveAbsoluteUrl(rawImg), title: post.data.title }
        : undefined,
    };
  });

  const urlsXml = [...staticEntries, ...postEntries]
    .map((entry) => {
      const imageBlock = entry.image
        ? `\n    <image:image>\n      <image:loc>${escapeXml(entry.image.loc)}</image:loc>\n      <image:title>${escapeXml(entry.image.title)}</image:title>\n    </image:image>`
        : '';
      return `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${escapeXml(entry.lastmod)}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>${imageBlock}
  </url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urlsXml}
</urlset>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
