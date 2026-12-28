import { getCollection, type CollectionEntry } from 'astro:content';

export const RESERVED_PAGE_SLUGS: readonly string[] = [
  'about',
  'booking',
  'blog',
  '404',
  'rss.xml',
  'admin',
];

export function isReservedPageSlug(slug: string): boolean {
  const normalized = slug.replace(/^\/+|\/+$/g, '');
  return RESERVED_PAGE_SLUGS.includes(normalized) || RESERVED_PAGE_SLUGS.includes(normalized.split('/')[0] ?? '');
}

export function getEntrySlug(entry: { id: string }): string {
  return entry.id.replace(/\.mdx?$/, '');
}

export function calculateReadingTime(text?: string, wordsPerMinute = 200): number {
  if (!text) {
    return 1;
  }

  const cleaned = text
    .replace(/^---[\s\S]*?---/, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[#*_>`~\[\]()!|-]/g, ' ')
    .trim();

  if (!cleaned) {
    return 1;
  }

  const wordCount = cleaned.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(wordCount / wordsPerMinute));
}

export async function getPublishedPosts(): Promise<CollectionEntry<'blog'>[]> {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export async function getPublishedPages(): Promise<CollectionEntry<'pages'>[]> {
  const pages = await getCollection('pages', ({ data }) => !data.draft);
  return pages.filter((entry) => !isReservedPageSlug(getEntrySlug(entry)));
}
