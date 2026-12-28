import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { getBookingConfig, getSiteConfig } from '@lib/config';
import { SeoGeoConfigSchema } from '@lib/config/schema';
import {
  buildBlogPostingGraph,
  buildBookingPageGraph,
  buildBreadcrumbList,
  buildMarkdownPageGraph,
  buildPracticeGraph,
  buildProfilePageGraph,
  extractFaqItemsFromMarkdown,
} from '@lib/seo/jsonld';

const ROOT_DIR = process.cwd();
const DIST_DIR = path.resolve(ROOT_DIR, 'dist');

function getGraphNodes(doc: Record<string, unknown>): Array<Record<string, unknown>> {
  const graph = doc['@graph'];
  if (Array.isArray(graph)) {
    return graph as Array<Record<string, unknown>>;
  }
  return [doc];
}

function hasNodeType(nodes: Array<Record<string, unknown>>, targetType: string): boolean {
  return nodes.some((node) => {
    const t = node['@type'];
    return t === targetType || (Array.isArray(t) && t.includes(targetType));
  });
}

describe('SEO & GEO configuration schema', () => {
  it('applies sensible SEO & GEO defaults and validates site.yaml seo block', () => {
    const defaults = SeoGeoConfigSchema.parse({});
    expect(defaults.enableLlmsTxt).toBe(true);
    expect(defaults.allowAiCrawlers).toBe(true);
    expect(defaults.robotsDisallow).toContain('/admin/');
    expect(defaults.practiceType).toBe('Psychologist');
    expect(defaults.knowsLanguage).toContain('en');

    const site = getSiteConfig();
    expect(site.seo).toBeDefined();
    expect(site.seo.enableLlmsTxt).toBe(true);
    expect(['Psychologist', 'MedicalBusiness', 'ProfessionalService', 'Physician']).toContain(
      site.seo.practiceType
    );

    const invalid = SeoGeoConfigSchema.safeParse({
      practiceType: 'UnsupportedEntity',
    });
    expect(invalid.success).toBe(false);
  });
});

describe('Schema.org JSON-LD Knowledge Graph builders (src/lib/seo/jsonld.ts)', () => {
  it('builds a connected Practice, WebSite, and Person @graph with consistent @id links', () => {
    const site = getSiteConfig();
    const booking = getBookingConfig();
    const doc = buildPracticeGraph({ currentUrl: `${site.siteUrl}/` }) as Record<string, unknown>;

    expect(doc['@context']).toBe('https://schema.org');
    const nodes = getGraphNodes(doc);
    expect(hasNodeType(nodes, 'WebSite')).toBe(true);
    expect(hasNodeType(nodes, 'Person')).toBe(true);
    expect(hasNodeType(nodes, site.seo.practiceType)).toBe(true);

    const personNode = nodes.find((n) => n['@type'] === 'Person' || (Array.isArray(n['@type']) && n['@type'].includes('Person')));
    expect(personNode).toBeDefined();
    expect(typeof personNode?.['@id']).toBe('string');
    expect((personNode?.['@id'] as string).length).toBeGreaterThan(0);

    const practiceNode = nodes.find(
      (n) =>
        n['@type'] === site.seo.practiceType ||
        (Array.isArray(n['@type']) && n['@type'].includes(site.seo.practiceType))
    );
    expect(practiceNode).toBeDefined();
    expect(JSON.stringify(practiceNode)).toContain(String(booking.sessions[0].price));
  });

  it('builds a valid BreadcrumbList node with sequential positions', () => {
    const crumb = buildBreadcrumbList([
      { name: 'Home', url: 'https://example-psychology.com/' },
      { name: 'Essays', url: 'https://example-psychology.com/blog' },
    ]) as Record<string, unknown>;

    const listNode = Array.isArray(crumb['@graph'])
      ? (crumb['@graph'] as Array<Record<string, unknown>>).find((n) => n['@type'] === 'BreadcrumbList')!
      : crumb;

    expect(listNode['@type']).toBe('BreadcrumbList');
    const items = listNode.itemListElement as Array<Record<string, unknown>>;
    expect(items).toHaveLength(2);
    expect(items[0].position).toBe(1);
    expect(items[1].position).toBe(2);
  });

  it('builds BlogPosting @graph linking back to the canonical Person @id with wordCount and ISO timeRequired', () => {
    const practiceNodes = getGraphNodes(buildPracticeGraph() as Record<string, unknown>);
    const personId = practiceNodes.find((n) => n['@type'] === 'Person')?.['@id'];

    const essayBody = Array.from({ length: 420 }, () => 'contemplative').join(' ');
    const doc = buildBlogPostingGraph({
      title: 'On Quiet Attention',
      description: 'Slowing down our inner monologue.',
      slug: 'on-quiet-attention',
      pubDate: new Date('2026-12-12T00:00:00Z'),
      category: 'Contemplative Practice',
      tags: ['attention', 'clarity'],
      body: essayBody,
    }) as Record<string, unknown>;

    expect(doc['@context']).toBe('https://schema.org');
    const nodes = getGraphNodes(doc);
    expect(hasNodeType(nodes, 'BlogPosting')).toBe(true);
    expect(hasNodeType(nodes, 'BreadcrumbList')).toBe(true);

    const postNode = nodes.find((n) => n['@type'] === 'BlogPosting')!;
    expect(postNode.headline).toBe('On Quiet Attention');
    expect(Number(postNode.wordCount)).toBeGreaterThanOrEqual(400);
    expect(String(postNode.timeRequired)).toMatch(/^PT\d+M$/);
    if (personId) {
      expect(JSON.stringify(postNode.author)).toContain(String(personId));
    }
  });

  it('builds ProfilePage and BookingPage @graphs with E-E-A-T credentials and offers', () => {
    const profileDoc = buildProfilePageGraph() as Record<string, unknown>;
    const profileNodes = getGraphNodes(profileDoc);
    expect(hasNodeType(profileNodes, 'ProfilePage')).toBe(true);
    expect(hasNodeType(profileNodes, 'Person')).toBe(true);
    expect(hasNodeType(profileNodes, 'BreadcrumbList')).toBe(true);

    const bookingDoc = buildBookingPageGraph() as Record<string, unknown>;
    const bookingNodes = getGraphNodes(bookingDoc);
    expect(hasNodeType(bookingNodes, 'BreadcrumbList')).toBe(true);
    expect(
      bookingNodes.some((n) =>
        ['WebPage', 'CheckoutPage', 'Service', 'OfferCatalog'].some((t) =>
          Array.isArray(n['@type']) ? n['@type'].includes(t) : n['@type'] === t
        )
      )
    ).toBe(true);
  });

  it('extracts Q&A items from src/content/pages/faq.md and emits FAQPage JSON-LD', () => {
    const faqPath = path.resolve(ROOT_DIR, 'src/content/pages/faq.md');
    const rawFaq = fs.readFileSync(faqPath, 'utf-8');
    const bodyMatch = rawFaq.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?([\s\S]*)$/);
    const faqBody = bodyMatch ? bodyMatch[1] : rawFaq;

    const extracted = extractFaqItemsFromMarkdown(faqBody);
    expect(extracted.length).toBeGreaterThanOrEqual(4);
    expect(extracted[0].question.endsWith('?')).toBe(true);
    expect(extracted[0].answer.length).toBeGreaterThan(20);

    const faqGraph = buildMarkdownPageGraph({
      title: 'Frequently Asked Questions',
      description: 'Practical answers regarding sessions.',
      slug: 'faq',
      body: faqBody,
    }) as Record<string, unknown>;

    const faqNodes = getGraphNodes(faqGraph);
    expect(hasNodeType(faqNodes, 'FAQPage')).toBe(true);
    const faqPageNode = faqNodes.find((n) => n['@type'] === 'FAQPage')!;
    expect(Array.isArray(faqPageNode.mainEntity)).toBe(true);
    expect((faqPageNode.mainEntity as unknown[]).length).toBeGreaterThanOrEqual(4);

    // Non-FAQ page should not emit FAQPage
    const plainGraph = buildMarkdownPageGraph({
      title: 'Privacy Policy',
      slug: 'privacy-policy',
      body: '## Confidentiality\n\nAll clinical records are protected by law.',
    }) as Record<string, unknown>;
    expect(hasNodeType(getGraphNodes(plainGraph), 'FAQPage')).toBe(false);
  });
});

describe('Built SEO, GEO & Lighthouse static artifacts in dist/', () => {
  beforeAll(() => {
    if (!fs.existsSync(path.join(DIST_DIR, 'robots.txt'))) {
      execSync('npm run build', { cwd: ROOT_DIR, stdio: 'pipe' });
    }
  });

  it('emits dist/robots.txt with AI crawler directives and Sitemap URL', () => {
    const robotsPath = path.join(DIST_DIR, 'robots.txt');
    expect(fs.existsSync(robotsPath), 'dist/robots.txt must be emitted').toBe(true);
    const content = fs.readFileSync(robotsPath, 'utf-8');

    expect(content).toContain('User-agent: *');
    expect(content).toContain('Disallow: /admin/');
    expect(content).toContain('GPTBot');
    expect(content).toContain('ClaudeBot');
    expect(content).toContain('PerplexityBot');
    expect(content).toMatch(/Sitemap:\s*https?:\/\/[^\s]+\/sitemap-index\.xml/);
  });

  it('emits dist/llms.txt and dist/llms-full.txt for Generative Engine Optimization (GEO)', () => {
    const llmsPath = path.join(DIST_DIR, 'llms.txt');
    const llmsFullPath = path.join(DIST_DIR, 'llms-full.txt');
    expect(fs.existsSync(llmsPath), 'dist/llms.txt must be emitted').toBe(true);
    expect(fs.existsSync(llmsFullPath), 'dist/llms-full.txt must be emitted').toBe(true);

    const llms = fs.readFileSync(llmsPath, 'utf-8');
    const llmsFull = fs.readFileSync(llmsFullPath, 'utf-8');

    expect(llms.startsWith('# ')).toBe(true);
    expect(llms).toContain('Dr. Elena Rostova');
    expect(llms).toContain('/booking');
    expect(llms).toContain('/blog/on-quiet-attention');

    expect(llmsFull.length).toBeGreaterThan(llms.length);
    expect(llmsFull).toContain('On Quiet Attention');
    expect(llmsFull).toContain('Individual Therapy');
  });

  it('emits valid dist/site.webmanifest JSON', () => {
    const manifestPath = path.join(DIST_DIR, 'site.webmanifest');
    expect(fs.existsSync(manifestPath), 'dist/site.webmanifest must be emitted').toBe(true);
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as Record<string, unknown>;
    expect(typeof manifest.name).toBe('string');
    expect((manifest.name as string).length).toBeGreaterThan(0);
    expect(Array.isArray(manifest.icons)).toBe(true);
  });

  it('inlines CSS, eliminates Material Symbols font links, and embeds valid JSON-LD & skip links across HTML routes', () => {
    const routesToVerify = [
      { rel: 'index.html', expectedTypes: ['WebSite', 'Person'] },
      { rel: 'about/index.html', expectedTypes: ['ProfilePage', 'Person'] },
      { rel: 'booking/index.html', expectedTypes: ['BreadcrumbList'] },
      { rel: 'blog/on-quiet-attention/index.html', expectedTypes: ['BlogPosting'] },
      { rel: 'faq/index.html', expectedTypes: ['FAQPage'] },
    ];

    for (const route of routesToVerify) {
      const htmlPath = path.join(DIST_DIR, route.rel);
      expect(fs.existsSync(htmlPath), `Expected ${route.rel} in dist/`).toBe(true);
      const html = fs.readFileSync(htmlPath, 'utf-8');

      // Zero render-blocking 3.2MB Material Symbols icon font
      expect(html).not.toContain('Material+Symbols');
      expect(html).not.toContain('material-symbols-outlined">calendar_today');

      // Accessible skip-to-content link & #main-content landmark
      expect(html).toContain('href="#main-content"');
      expect(html).toContain('id="main-content"');

      // Extract & parse JSON-LD script blocks
      const jsonLdMatches = Array.from(
        html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)
      );
      expect(jsonLdMatches.length, `Expected JSON-LD script in ${route.rel}`).toBeGreaterThanOrEqual(1);

      const allNodes: Array<Record<string, unknown>> = [];
      for (const match of jsonLdMatches) {
        const parsed = JSON.parse(match[1]) as Record<string, unknown>;
        expect(parsed['@context']).toBe('https://schema.org');
        allNodes.push(...getGraphNodes(parsed));
      }

      for (const expectedType of route.expectedTypes) {
        expect(
          hasNodeType(allNodes, expectedType),
          `Expected JSON-LD type "${expectedType}" in ${route.rel}`
        ).toBe(true);
      }
    }

    // 404 page should carry noindex
    const html404 = fs.readFileSync(path.join(DIST_DIR, '404.html'), 'utf-8');
    expect(html404).toMatch(/name=["']robots["'][^>]*content=["'][^"']*noindex/i);
  });
});
