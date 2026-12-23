import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const GET: APIRoute = async () => {
  const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime()
  );

  const payload = posts.map((post) => ({
    name: `${post.id}.md`,
    title: post.data.title,
    coverImage: post.data.coverImage,
    description: post.data.description,
    keywords: post.data.keywords,
    aiDesc: post.data.aiDesc,
    date: post.data.date.toISOString(),
  }));

  return new Response(JSON.stringify(payload, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
