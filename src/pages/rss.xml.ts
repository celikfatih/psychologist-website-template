import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getSiteConfig } from '@lib/config';
import { getPublishedPosts, getEntrySlug } from '@lib/utils/content';

export async function GET(context: APIContext) {
  const siteConfig = getSiteConfig();
  const posts = await getPublishedPosts();

  return rss({
    title: siteConfig.title,
    description: siteConfig.description,
    site: context.site ?? siteConfig.siteUrl,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      categories: [post.data.category, ...post.data.tags],
      link: `/blog/${getEntrySlug(post)}/`,
    })),
    customData: `<language>${siteConfig.locale}</language>`,
  });
}
