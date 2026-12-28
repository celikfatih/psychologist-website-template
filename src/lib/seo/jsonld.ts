import {
  getBookingConfig,
  getProfileConfig,
  getSiteConfig,
  getSocialConfig,
  type BookingConfig,
  type ProfileConfig,
  type SiteConfig,
  type SocialConfig,
} from '../config';
import { calculateReadingTime } from '../utils/content';

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface BlogPostingInput {
  title: string;
  description: string;
  slug: string;
  pubDate: Date;
  updatedDate?: Date;
  category: string;
  tags: string[];
  body?: string;
  ogImage?: string;
  readingTimeMinutes?: number;
}

export interface MarkdownPageInput {
  title: string;
  description?: string;
  slug: string;
  updatedDate?: Date;
  body?: string;
  faq?: FaqItem[];
}

export interface JsonLdGraph {
  '@context': 'https://schema.org';
  '@graph': Array<Record<string, unknown>>;
  [key: string]: unknown;
}

function normalizeBaseUrl(siteUrl: string): string {
  return siteUrl.trim().replace(/\/+$/, '');
}

function resolveAbsoluteUrl(href: string, baseUrl: string): string {
  if (/^https?:\/\//i.test(href)) {
    return href;
  }
  const normalizedPath = href.startsWith('/') ? href : `/${href}`;
  return `${baseUrl}${normalizedPath}`;
}

function stripMarkdownFormatting(input: string): string {
  return input
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/^\s*>\s?/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function countWords(markdown?: string): number {
  if (!markdown) {
    return 0;
  }
  const withoutFrontmatter = markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');
  const plain = stripMarkdownFormatting(withoutFrontmatter);
  if (!plain) {
    return 0;
  }
  return plain.split(/\s+/).filter(Boolean).length;
}

function getEntityIds(baseUrl: string) {
  return {
    website: `${baseUrl}/#website`,
    practice: `${baseUrl}/#practice`,
    person: `${baseUrl}/#person`,
    offerCatalog: `${baseUrl}/#offer-catalog`,
  };
}

function buildWebSiteNode(baseUrl: string, site: SiteConfig): Record<string, unknown> {
  const ids = getEntityIds(baseUrl);
  return {
    '@type': 'WebSite',
    '@id': ids.website,
    url: `${baseUrl}/`,
    name: site.title,
    alternateName: site.brandName,
    description: site.description,
    inLanguage: site.locale,
    publisher: { '@id': ids.practice },
    author: { '@id': ids.person },
  };
}

function buildPersonNode(
  baseUrl: string,
  site: SiteConfig,
  profile: ProfileConfig,
  social: SocialConfig,
): Record<string, unknown> {
  const ids = getEntityIds(baseUrl);

  const sameAs = social.profiles
    .filter((p) => p.enabled && /^https?:\/\//i.test(p.url))
    .map((p) => p.url);

  const alumniOf = profile.aboutPage.educationSection.enabled
    ? profile.aboutPage.educationSection.items.map((edu) => ({
        '@type': 'CollegeOrUniversity',
        name: edu.institution,
      }))
    : [];

  const credentials: Array<Record<string, unknown>> = [];
  if (profile.aboutPage.credentialsSection.enabled) {
    for (const cred of profile.aboutPage.credentialsSection.items) {
      credentials.push({
        '@type': 'EducationalOccupationalCredential',
        credentialCategory: 'Professional License & Affiliation',
        name: cred.title,
        recognizedBy: {
          '@type': 'Organization',
          name: cred.organization,
        },
        ...(cred.identifier ? { identifier: cred.identifier } : {}),
      });
    }
  }
  if (profile.aboutPage.educationSection.enabled) {
    for (const edu of profile.aboutPage.educationSection.items) {
      credentials.push({
        '@type': 'EducationalOccupationalCredential',
        credentialCategory: 'degree',
        name: edu.degree,
        recognizedBy: {
          '@type': 'CollegeOrUniversity',
          name: edu.institution,
        },
      });
    }
  }

  const knowsAboutSet = new Set<string>();
  if (profile.aboutPage.approachesSection.enabled) {
    for (const modality of profile.aboutPage.approachesSection.items) {
      knowsAboutSet.add(modality.title);
      for (const tag of modality.tags) {
        knowsAboutSet.add(tag);
      }
    }
  }

  return {
    '@type': 'Person',
    '@id': ids.person,
    name: profile.name,
    honorificSuffix: profile.credentialsSuffix,
    jobTitle: profile.role,
    description: profile.shortBio,
    url: `${baseUrl}/about`,
    image: resolveAbsoluteUrl(profile.avatar, baseUrl),
    email: social.email,
    ...(social.phone ? { telephone: social.phone } : {}),
    knowsLanguage: site.seo.knowsLanguage,
    worksFor: { '@id': ids.practice },
    ...(sameAs.length > 0 ? { sameAs } : {}),
    ...(alumniOf.length > 0 ? { alumniOf } : {}),
    ...(credentials.length > 0 ? { hasCredential: credentials } : {}),
    ...(knowsAboutSet.size > 0 ? { knowsAbout: Array.from(knowsAboutSet) } : {}),
  };
}

function buildOfferCatalogNode(baseUrl: string, booking: BookingConfig): Record<string, unknown> {
  const ids = getEntityIds(baseUrl);
  return {
    '@type': 'OfferCatalog',
    '@id': ids.offerCatalog,
    name: booking.pageTitle,
    itemListElement: booking.sessions.map((session) => ({
      '@type': 'Offer',
      '@id': `${baseUrl}/booking#offer-${session.id}`,
      name: session.title,
      description: `${session.description} (${session.duration}, ${session.format})`,
      price: session.price,
      priceCurrency: booking.currencyCode,
      availability: 'https://schema.org/InStock',
      url: `${baseUrl}/booking?session=${encodeURIComponent(session.id)}`,
      itemOffered: {
        '@type': 'Service',
        name: session.title,
        description: session.description,
        provider: { '@id': ids.practice },
      },
    })),
  };
}

function buildPracticeNode(
  baseUrl: string,
  site: SiteConfig,
  social: SocialConfig,
  booking: BookingConfig,
): Record<string, unknown> {
  const ids = getEntityIds(baseUrl);
  return {
    '@type': site.seo.practiceType,
    '@id': ids.practice,
    name: site.title,
    alternateName: site.brandName,
    description: site.description,
    url: `${baseUrl}/`,
    image: resolveAbsoluteUrl(site.ogImage, baseUrl),
    founder: { '@id': ids.person },
    employee: [{ '@id': ids.person }],
    email: social.email,
    ...(social.phone ? { telephone: social.phone } : {}),
    ...(social.location
      ? {
          areaServed: social.location,
          address: {
            '@type': 'PostalAddress',
            addressLocality: social.location,
            ...(site.seo.geoRegion ? { addressRegion: site.seo.geoRegion } : {}),
          },
        }
      : {}),
    ...(site.seo.priceRange ? { priceRange: site.seo.priceRange } : {}),
    availableLanguage: site.seo.knowsLanguage,
    hasOfferCatalog: buildOfferCatalogNode(baseUrl, booking),
  };
}

function createBreadcrumbNode(items: BreadcrumbItem[], id?: string): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    ...(id ? { '@id': id } : {}),
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildBreadcrumbList(
  items: BreadcrumbItem[],
  id?: string,
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    ...createBreadcrumbNode(items, id),
  };
}

export function buildPracticeGraph(opts?: { currentUrl?: string }): JsonLdGraph {
  const site = getSiteConfig();
  const profile = getProfileConfig();
  const social = getSocialConfig();
  const booking = getBookingConfig();
  const baseUrl = normalizeBaseUrl(site.siteUrl);
  const ids = getEntityIds(baseUrl);

  const nodes: Array<Record<string, unknown>> = [
    buildWebSiteNode(baseUrl, site),
    buildPracticeNode(baseUrl, site, social, booking),
    buildPersonNode(baseUrl, site, profile, social),
  ];

  if (opts?.currentUrl) {
    const resolvedCurrent = resolveAbsoluteUrl(opts.currentUrl, baseUrl);
    nodes.push({
      '@type': 'WebPage',
      '@id': `${resolvedCurrent}#webpage`,
      url: resolvedCurrent,
      name: site.title,
      description: site.description,
      inLanguage: site.locale,
      isPartOf: { '@id': ids.website },
      about: { '@id': ids.practice },
      mainEntity: { '@id': ids.person },
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': nodes,
  };
}

export function buildBlogPostingGraph(post: BlogPostingInput): JsonLdGraph {
  const site = getSiteConfig();
  const profile = getProfileConfig();
  const social = getSocialConfig();
  const baseUrl = normalizeBaseUrl(site.siteUrl);
  const ids = getEntityIds(baseUrl);

  const cleanSlug = post.slug.replace(/^\/+|\/+$/g, '');
  const postUrl = `${baseUrl}/blog/${cleanSlug}`;
  const wordCount = countWords(post.body);
  const readingMinutes = post.readingTimeMinutes ?? calculateReadingTime(post.body);

  const blogPostingNode: Record<string, unknown> = {
    '@type': 'BlogPosting',
    '@id': `${postUrl}#article`,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': postUrl,
    },
    headline: post.title,
    name: post.title,
    description: post.description,
    url: postUrl,
    image: resolveAbsoluteUrl(post.ogImage ?? site.ogImage, baseUrl),
    datePublished: post.pubDate.toISOString(),
    dateModified: (post.updatedDate ?? post.pubDate).toISOString(),
    articleSection: post.category,
    keywords: post.tags,
    inLanguage: site.locale,
    ...(wordCount > 0 ? { wordCount } : {}),
    timeRequired: `PT${readingMinutes}M`,
    author: {
      '@id': ids.person,
      name: profile.name,
      url: `${baseUrl}/about`,
    },
    publisher: {
      '@id': ids.practice,
      name: site.brandName,
    },
    isPartOf: { '@id': ids.website },
    isAccessibleForFree: true,
  };

  const breadcrumbNode = createBreadcrumbNode(
    [
      { name: 'Home', url: `${baseUrl}/` },
      { name: 'Essays', url: `${baseUrl}/blog` },
      { name: post.title, url: postUrl },
    ],
    `${postUrl}#breadcrumb`,
  );

  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildWebSiteNode(baseUrl, site),
      buildPersonNode(baseUrl, site, profile, social),
      blogPostingNode,
      breadcrumbNode,
    ],
  };
}

export function buildProfilePageGraph(): JsonLdGraph {
  const site = getSiteConfig();
  const profile = getProfileConfig();
  const social = getSocialConfig();
  const booking = getBookingConfig();
  const baseUrl = normalizeBaseUrl(site.siteUrl);
  const ids = getEntityIds(baseUrl);
  const aboutUrl = `${baseUrl}/about`;

  const scholarlyArticles: Array<Record<string, unknown>> = profile.aboutPage.publicationsSection
    .enabled
    ? profile.aboutPage.publicationsSection.items.map((pub, idx) => ({
        '@type': 'ScholarlyArticle',
        '@id': `${aboutUrl}#publication-${idx + 1}`,
        headline: pub.title,
        name: pub.title,
        datePublished: pub.year,
        publisher: {
          '@type': 'Organization',
          name: pub.venue,
        },
        author: { '@id': ids.person },
        ...(pub.url ? { url: resolveAbsoluteUrl(pub.url, baseUrl) } : {}),
      }))
    : [];

  const profilePageNode: Record<string, unknown> = {
    '@type': 'ProfilePage',
    '@id': `${aboutUrl}#profilepage`,
    url: aboutUrl,
    name: `${profile.name}, ${profile.credentialsSuffix} — ${profile.aboutPage.overline}`,
    headline: profile.aboutPage.headline,
    description: profile.shortBio,
    inLanguage: site.locale,
    isPartOf: { '@id': ids.website },
    mainEntity: { '@id': ids.person },
    about: { '@id': ids.person },
  };

  const breadcrumbNode = createBreadcrumbNode(
    [
      { name: 'Home', url: `${baseUrl}/` },
      { name: 'About', url: aboutUrl },
    ],
    `${aboutUrl}#breadcrumb`,
  );

  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildWebSiteNode(baseUrl, site),
      buildPracticeNode(baseUrl, site, social, booking),
      buildPersonNode(baseUrl, site, profile, social),
      profilePageNode,
      ...scholarlyArticles,
      breadcrumbNode,
    ],
  };
}

export function buildBookingPageGraph(): JsonLdGraph {
  const site = getSiteConfig();
  const profile = getProfileConfig();
  const social = getSocialConfig();
  const booking = getBookingConfig();
  const baseUrl = normalizeBaseUrl(site.siteUrl);
  const ids = getEntityIds(baseUrl);
  const bookingUrl = `${baseUrl}/booking`;

  const serviceNode: Record<string, unknown> = {
    '@type': 'Service',
    '@id': `${bookingUrl}#service`,
    name: `${site.brandName} — Clinical Psychotherapy & Consultations`,
    description: booking.pageDescription,
    provider: { '@id': ids.practice },
    hasOfferCatalog: buildOfferCatalogNode(baseUrl, booking),
  };

  const bookingPageNode: Record<string, unknown> = {
    '@type': 'WebPage',
    '@id': `${bookingUrl}#webpage`,
    url: bookingUrl,
    name: booking.pageTitle,
    description: booking.pageDescription,
    inLanguage: site.locale,
    isPartOf: { '@id': ids.website },
    about: { '@id': ids.practice },
    mainEntity: { '@id': `${bookingUrl}#service` },
  };

  const breadcrumbNode = createBreadcrumbNode(
    [
      { name: 'Home', url: `${baseUrl}/` },
      { name: booking.pageTitle, url: bookingUrl },
    ],
    `${bookingUrl}#breadcrumb`,
  );

  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildWebSiteNode(baseUrl, site),
      buildPracticeNode(baseUrl, site, social, booking),
      buildPersonNode(baseUrl, site, profile, social),
      serviceNode,
      bookingPageNode,
      breadcrumbNode,
    ],
  };
}

export function extractFaqItemsFromMarkdown(markdown?: string): FaqItem[] {
  if (!markdown) {
    return [];
  }

  const body = markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');
  const lines = body.split(/\r?\n/);

  const items: FaqItem[] = [];
  let currentQuestion: string | null = null;
  let answerBuffer: string[] = [];
  let inCodeFence = false;

  const flushCurrent = () => {
    if (currentQuestion) {
      const cleanedAnswer = stripMarkdownFormatting(answerBuffer.join('\n'));
      if (cleanedAnswer.length > 0) {
        items.push({
          question: currentQuestion,
          answer: cleanedAnswer,
        });
      }
    }
    currentQuestion = null;
    answerBuffer = [];
  };

  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      inCodeFence = !inCodeFence;
      if (currentQuestion) {
        answerBuffer.push(line);
      }
      continue;
    }

    if (!inCodeFence) {
      const questionHeadingMatch = line.match(/^#{2,4}\s+(.+\?)\s*$/);
      if (questionHeadingMatch) {
        flushCurrent();
        currentQuestion = stripMarkdownFormatting(questionHeadingMatch[1]);
        continue;
      }

      if (/^#{1,6}\s+/.test(line) || /^---+\s*$/.test(line)) {
        flushCurrent();
        continue;
      }
    }

    if (currentQuestion) {
      answerBuffer.push(line);
    }
  }

  flushCurrent();
  return items;
}

export function buildMarkdownPageGraph(page: MarkdownPageInput): JsonLdGraph {
  const site = getSiteConfig();
  const profile = getProfileConfig();
  const social = getSocialConfig();
  const baseUrl = normalizeBaseUrl(site.siteUrl);
  const ids = getEntityIds(baseUrl);

  const cleanSlug = page.slug.replace(/^\/+|\/+$/g, '');
  const pageUrl = `${baseUrl}/${cleanSlug}`;
  const faqItems =
    page.faq && page.faq.length > 0 ? page.faq : extractFaqItemsFromMarkdown(page.body);
  const isFaqPage = faqItems.length >= 2;

  const pageNode: Record<string, unknown> = isFaqPage
    ? {
        '@type': 'FAQPage',
        '@id': `${pageUrl}#faqpage`,
        url: pageUrl,
        name: page.title,
        ...(page.description ? { description: page.description } : {}),
        inLanguage: site.locale,
        isPartOf: { '@id': ids.website },
        author: { '@id': ids.person },
        ...(page.updatedDate ? { dateModified: page.updatedDate.toISOString() } : {}),
        mainEntity: faqItems.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      }
    : {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: page.title,
        ...(page.description ? { description: page.description } : {}),
        inLanguage: site.locale,
        isPartOf: { '@id': ids.website },
        author: { '@id': ids.person },
        ...(page.updatedDate ? { dateModified: page.updatedDate.toISOString() } : {}),
      };

  const breadcrumbNode = createBreadcrumbNode(
    [
      { name: 'Home', url: `${baseUrl}/` },
      { name: page.title, url: pageUrl },
    ],
    `${pageUrl}#breadcrumb`,
  );

  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildWebSiteNode(baseUrl, site),
      buildPersonNode(baseUrl, site, profile, social),
      pageNode,
      breadcrumbNode,
    ],
  };
}
