import type { CollectionEntry } from 'astro:content';
import { SITE } from '../config/site';

export type PageLang = 'si' | 'en';

export interface ReadingStats {
  wordCount: number;
  minutes: number;
  isoDuration: string;
}

export function detectPrimaryLang(text: string): PageLang {
  const sinhalaMatches = text.match(/[\u0D80-\u0DFF]/g);
  return sinhalaMatches && sinhalaMatches.length >= 20 ? 'si' : 'en';
}

export function estimateReadingStats(markdown: string): ReadingStats {
  const cleaned = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/\$[^$\n]+\$/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_~|-]+/g, ' ')
    .trim();

  const words = cleaned ? cleaned.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const minutes = Math.max(1, Math.ceil(wordCount / 180));

  return {
    wordCount,
    minutes,
    isoDuration: `PT${minutes}M`,
  };
}

export function extractFirstImage(markdown: string): string | null {
  const mdMatch = markdown.match(/!\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/);
  if (mdMatch?.[1]) return mdMatch[1];

  const htmlMatch = markdown.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (htmlMatch?.[1]) return htmlMatch[1];

  return null;
}

export function resolveAbsoluteUrl(pathOrUrl: string): string {
  try {
    return new URL(pathOrUrl, SITE.url).href;
  } catch {
    return SITE.ogImage;
  }
}

export function parseKeywords(keywords: string): string[] {
  return keywords
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);
}

export function serializeJsonLd(data: Record<string, unknown> | Record<string, unknown>[]): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function buildPersonSchema(): Record<string, unknown> {
  return {
    '@type': 'Person',
    '@id': `${SITE.url}/#author`,
    name: SITE.author,
    url: SITE.portfolioUrl,
    image: SITE.avatarUrl,
    sameAs: Object.values(SITE.social).map((s) => s.url),
  };
}

export function buildWebsiteSchema(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE.url}/#website`,
        url: `${SITE.url}/`,
        name: SITE.title,
        description: SITE.description,
        inLanguage: ['si', 'en'],
        publisher: { '@id': `${SITE.url}/#author` },
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${SITE.url}/?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
      buildPersonSchema(),
    ],
  };
}

export function buildBlogIndexSchema(
  posts: CollectionEntry<'blog'>[]
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    '@id': `${SITE.url}/#blog`,
    name: SITE.title,
    description: SITE.description,
    url: `${SITE.url}/`,
    inLanguage: ['si', 'en'],
    author: { '@id': `${SITE.url}/#author` },
    blogPost: posts.slice(0, 10).map((post) => ({
      '@type': 'BlogPosting',
      headline: post.data.title,
      url: `${SITE.url}/blogs/${post.id}`,
      datePublished: post.data.date.toISOString(),
      description: post.data.description || post.data.aiDesc || SITE.description,
    })),
  };
}

export function buildBreadcrumbSchema(
  items: Array<{ name: string; url: string }>
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildBlogPostingSchema(params: {
  post: CollectionEntry<'blog'>;
  url: string;
  image: string;
  lang: PageLang;
  stats: ReadingStats;
  keywordsList: string[];
}): Record<string, unknown> {
  const { post, url, image, lang, stats, keywordsList } = params;
  const isoDate = post.data.date.toISOString();

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    headline: post.data.title,
    description: post.data.description || post.data.aiDesc || SITE.description,
    abstract: post.data.aiDesc || post.data.description || undefined,
    image: [image],
    datePublished: isoDate,
    dateModified: isoDate,
    inLanguage: lang,
    wordCount: stats.wordCount,
    timeRequired: stats.isoDuration,
    keywords: keywordsList.join(', '),
    author: buildPersonSchema(),
    publisher: {
      '@type': 'Person',
      name: SITE.author,
      url: `${SITE.url}/`,
      image: SITE.avatarUrl,
    },
    isAccessibleForFree: true,
  };
}
