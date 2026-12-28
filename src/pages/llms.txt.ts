import type { APIContext } from 'astro';
import {
  getSiteConfig,
  getProfileConfig,
  getHomeConfig,
  getBookingConfig,
  getSocialConfig,
} from '@lib/config';
import {
  getPublishedPages,
  getPublishedPosts,
  getEntrySlug,
} from '@lib/utils/content';
import { formatDate } from '@lib/utils/date';

export async function GET(context: APIContext): Promise<Response> {
  const site = getSiteConfig();
  if (site.seo?.enableLlmsTxt === false) {
    return new Response('# llms.txt is disabled for this site.\n', {
      status: 404,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }

  const profile = getProfileConfig();
  const home = getHomeConfig();
  const booking = getBookingConfig();
  const social = getSocialConfig();
  const pages = await getPublishedPages();
  const posts = await getPublishedPosts();

  const baseUrl = (context.site ? context.site.toString() : site.siteUrl).replace(
    /\/+$/,
    ''
  );
  const displayName = profile.credentialsSuffix
    ? `${profile.name}, ${profile.credentialsSuffix}`
    : profile.name;

  const lines: string[] = [
    `# ${displayName}`,
    '',
    `> ${site.description}`,
    '',
    `- **Role**: ${profile.role}`,
    ...(profile.licenseInfo ? [`- **Licensure**: ${profile.licenseInfo}`] : []),
    ...(profile.availabilityStatus.enabled
      ? [`- **Availability**: ${profile.availabilityStatus.label}`]
      : []),
    ...(social.location ? [`- **Location & Telehealth**: ${social.location}`] : []),
    ...(home.contact.officeHours
      ? [`- **Office Hours**: ${home.contact.officeHours}`]
      : []),
    `- **Contact Email**: ${social.email}`,
    ...(social.phone ? [`- **Phone**: ${social.phone}`] : []),
    `- **Full Knowledge Corpus**: ${baseUrl}/llms-full.txt`,
    '',
    '## Core Practice Pages',
    '',
    `- [Home](${baseUrl}/): ${home.hero.description}`,
    `- [About & Professional Credentials](${baseUrl}/about): ${profile.aboutPage.lead}`,
    `- [Schedule an Appointment](${baseUrl}/booking): ${booking.pageDescription}`,
    `- [Clinical Essays](${baseUrl}/blog): ${home.essays.description || home.essays.headline}`,
  ];

  for (const page of pages) {
    const slug = getEntrySlug(page);
    const summary = page.data.description || page.data.overline || page.data.title;
    lines.push(`- [${page.data.title}](${baseUrl}/${slug}): ${summary}`);
  }

  if (
    profile.aboutPage.approachesSection.enabled &&
    profile.aboutPage.approachesSection.items.length > 0
  ) {
    lines.push('', '## Therapeutic Modalities', '');
    for (const item of profile.aboutPage.approachesSection.items) {
      const tags = item.tags.length > 0 ? ` (${item.tags.join(', ')})` : '';
      lines.push(`- **${item.title}**: ${item.description}${tags}`);
    }
  }

  if (booking.enabled && booking.sessions.length > 0) {
    lines.push('', '## Session Offerings & Transparent Fees', '');
    for (const session of booking.sessions) {
      const sessionUrl = `${baseUrl}/booking?session=${encodeURIComponent(session.id)}`;
      lines.push(
        `- [${session.title}](${sessionUrl}): ${booking.currencySymbol}${session.price} ${booking.currencyCode} · ${session.duration} · ${session.format} — ${session.description}`
      );
    }
  }

  if (posts.length > 0) {
    lines.push('', '## Clinical Essays', '');
    for (const post of posts) {
      const slug = getEntrySlug(post);
      const dateStr = formatDate(post.data.pubDate, site.locale);
      lines.push(
        `- [${post.data.title}](${baseUrl}/blog/${slug}): ${post.data.description} (${post.data.category}, ${dateStr})`
      );
    }
  }

  return new Response(`${lines.join('\n')}\n`, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}
