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
    return new Response('# llms-full.txt is disabled for this site.\n', {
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
    `# ${displayName} — Complete Practice & Clinical Knowledge Corpus`,
    '',
    `> ${site.description}`,
    '',
    `- **Canonical Website**: ${baseUrl}`,
    `- **Concise Directory**: ${baseUrl}/llms.txt`,
    `- **Clinician**: ${displayName} (${profile.role})`,
    ...(profile.licenseInfo ? [`- **Licensure**: ${profile.licenseInfo}`] : []),
    ...(social.location ? [`- **Location & Telehealth**: ${social.location}`] : []),
    ...(home.contact.officeHours
      ? [`- **Office Hours**: ${home.contact.officeHours}`]
      : []),
    `- **Email**: ${social.email}`,
    ...(social.phone ? [`- **Phone**: ${social.phone}`] : []),
    '',
    '---',
    '',
    '## Clinician Biography & Philosophy',
    '',
    `Canonical URL: ${baseUrl}/about`,
    '',
    `### ${profile.aboutPage.headline}`,
    '',
    profile.aboutPage.lead,
    '',
    ...profile.aboutPage.narrative.flatMap((paragraph) => [paragraph, '']),
  ];

  if (
    profile.aboutPage.approachesSection.enabled &&
    profile.aboutPage.approachesSection.items.length > 0
  ) {
    lines.push(`### ${profile.aboutPage.approachesSection.title}`, '');
    for (const item of profile.aboutPage.approachesSection.items) {
      const tags = item.tags.length > 0 ? ` [${item.tags.join(', ')}]` : '';
      lines.push(`- **${item.title}**${tags}: ${item.description}`);
    }
    lines.push('');
  }

  if (
    profile.aboutPage.educationSection.enabled &&
    profile.aboutPage.educationSection.items.length > 0
  ) {
    lines.push(`### ${profile.aboutPage.educationSection.title}`, '');
    for (const edu of profile.aboutPage.educationSection.items) {
      const details = edu.details ? ` — ${edu.details}` : '';
      lines.push(`- **${edu.degree}**, ${edu.institution} (${edu.period})${details}`);
    }
    lines.push('');
  }

  if (
    profile.aboutPage.credentialsSection.enabled &&
    profile.aboutPage.credentialsSection.items.length > 0
  ) {
    lines.push(`### ${profile.aboutPage.credentialsSection.title}`, '');
    for (const cred of profile.aboutPage.credentialsSection.items) {
      const idPart = cred.identifier ? ` · ${cred.identifier}` : '';
      const statusPart = cred.status ? ` (${cred.status})` : '';
      lines.push(`- **${cred.title}** — ${cred.organization}${idPart}${statusPart}`);
    }
    lines.push('');
  }

  if (
    profile.aboutPage.publicationsSection.enabled &&
    profile.aboutPage.publicationsSection.items.length > 0
  ) {
    lines.push(`### ${profile.aboutPage.publicationsSection.title}`, '');
    for (const pub of profile.aboutPage.publicationsSection.items) {
      const urlPart = pub.url ? ` (${pub.url})` : '';
      lines.push(`- "${pub.title}" — ${pub.venue}, ${pub.year}${urlPart}`);
    }
    lines.push('');
  }

  if (booking.enabled && booking.sessions.length > 0) {
    lines.push(
      '---',
      '',
      '## Appointment Sessions, Fees & Scheduling',
      '',
      `Canonical URL: ${baseUrl}/booking`,
      `Timezone: ${booking.timezoneLabel} | Format: ${booking.formatBadge}`,
      ''
    );
    for (const session of booking.sessions) {
      lines.push(
        `### ${session.title} (${booking.currencySymbol}${session.price} ${booking.currencyCode})`,
        `- **Duration**: ${session.duration}`,
        `- **Format**: ${session.format}`,
        `- **Booking Link**: ${baseUrl}/booking?session=${encodeURIComponent(session.id)}`,
        `- **Description**: ${session.description}`,
        ''
      );
    }
  }

  if (pages.length > 0) {
    lines.push('---', '', '## Practice Information Pages', '');
    for (const page of pages) {
      const slug = getEntrySlug(page);
      lines.push(
        `### ${page.data.title}`,
        '',
        `Canonical URL: ${baseUrl}/${slug}`,
        ...(page.data.description ? [`Summary: ${page.data.description}`] : []),
        '',
        (page.body ?? '').trim(),
        ''
      );
    }
  }

  if (posts.length > 0) {
    lines.push('---', '', '## Published Clinical Essays (Full Text)', '');
    for (const post of posts) {
      const slug = getEntrySlug(post);
      const pubDate = formatDate(post.data.pubDate, site.locale);
      const tags = post.data.tags.length > 0 ? post.data.tags.join(', ') : 'None';
      lines.push(
        `### ${post.data.title}`,
        '',
        `Canonical URL: ${baseUrl}/blog/${slug}`,
        `Published: ${pubDate} | Category: ${post.data.category} | Tags: ${tags}`,
        `Summary: ${post.data.description}`,
        '',
        (post.body ?? '').trim(),
        ''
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
