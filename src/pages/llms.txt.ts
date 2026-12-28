import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../config/site';

export const GET: APIRoute = async () => {
  const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime()
  );

  const postLines = posts.map((post) => {
    const url = `${SITE.url}/blogs/${post.id}`;
    const summary = post.data.aiDesc || post.data.description || '';
    const date = post.data.date.toISOString().slice(0, 10);
    return `- [${post.data.title}](${url}) (${date}): ${summary}`;
  });

  const body = `# ${SITE.title}

> ${SITE.description}

Author: ${SITE.author} (${SITE.portfolioUrl})
Site: ${SITE.url}/
RSS: ${SITE.url}/rss.xml
Sitemap: ${SITE.url}/sitemap.xml

## Published Articles

${postLines.join('\n')}

## Profiles

${Object.values(SITE.social)
  .map((s) => `- ${s.name}: ${s.url}`)
  .join('\n')}
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
