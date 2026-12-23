import type { CollectionEntry } from 'astro:content';
import vectorsRaw from '../data/vectors.json';

const vectors = vectorsRaw as Record<string, number[]>;

function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length || vecA.length === 0) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[\s,.;:!?()[\]{}"'`/\\|-]+/)
    .filter((token) => token.length > 2);
}

export function getRelatedPosts(
  currentSlug: string,
  allPosts: CollectionEntry<'blog'>[],
  limit = 3
): CollectionEntry<'blog'>[] {
  const currentPost = allPosts.find((p) => p.id === currentSlug);
  if (!currentPost) return [];

  const currentVec = vectors[currentSlug];
  const currentTokens = tokenize(
    `${currentPost.data.keywords} ${currentPost.data.title} ${currentPost.data.aiDesc}`
  );
  const currentTokenSet = new Set(currentTokens);

  const scored = allPosts
    .filter((p) => p.id !== currentSlug)
    .map((post) => {
      let score = 0;
      const otherVec = vectors[post.id];

      if (currentVec && otherVec) {
        score = cosineSimilarity(currentVec, otherVec) * 10;
      } else {
        const otherTokens = tokenize(
          `${post.data.keywords} ${post.data.title} ${post.data.aiDesc}`
        );
        const seen = new Set<string>();
        for (const token of otherTokens) {
          if (seen.has(token)) continue;
          seen.add(token);
          if (currentTokenSet.has(token)) {
            score += 2;
          } else if (
            currentTokens.some((t) => t.includes(token) || token.includes(t))
          ) {
            score += 1;
          }
        }
      }

      return { post, score };
    })
    .filter((item) => item.score > 0.1)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.post.data.date.getTime() - a.post.data.date.getTime()
    );

  const results = scored.map((item) => item.post);

  if (results.length < limit) {
    const remaining = allPosts
      .filter((p) => p.id !== currentSlug && !results.includes(p))
      .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
    results.push(...remaining);
  }

  return results.slice(0, limit);
}
