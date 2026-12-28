import type { APIRoute } from 'astro';
import vectors from '../data/vectors.json';

export const GET: APIRoute = async () => {
  return new Response(JSON.stringify(vectors), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
