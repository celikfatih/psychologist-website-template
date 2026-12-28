import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { z } from 'zod';
import { describe, expect, it, vi } from 'vitest';

vi.mock('astro:content', () => ({
  getCollection: vi.fn(async () => []),
}));

import {
  RESERVED_PAGE_SLUGS,
  calculateReadingTime,
  getEntrySlug,
} from '@lib/utils/content';
import { formatDate } from '@lib/utils/date';

const BLOG_DIR = path.resolve(process.cwd(), 'src/content/blog');
const PAGES_DIR = path.resolve(process.cwd(), 'src/content/pages');

const BlogFrontmatterSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  pubDate: z.coerce.date(),
  updatedDate: z.coerce.date().optional(),
  category: z.string().default('Reflections'),
  tags: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  draft: z.boolean().default(false),
  readingTimeMinutes: z.number().optional(),
  ogImage: z.string().optional(),
});

const PageFrontmatterSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  overline: z.string().optional(),
  updatedDate: z.coerce.date().optional(),
  showBackLink: z.boolean().default(true),
  showTableOfContents: z.boolean().default(false),
  draft: z.boolean().default(false),
  cta: z
    .object({
      enabled: z.boolean().default(false),
      title: z.string().optional(),
      description: z.string().optional(),
      buttonLabel: z.string().min(1),
      buttonHref: z.string().min(1),
      buttonVariant: z.enum(['primary', 'secondary', 'ghost']).default('primary'),
    })
    .optional(),
});

function parseMarkdownFile(filePath: string): { frontmatter: unknown; body: string } {
  const raw = fs.readFileSync(filePath, 'utf-8');
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    throw new Error(`Missing YAML frontmatter delimiter in ${filePath}`);
  }
  return {
    frontmatter: YAML.parse(match[1]),
    body: match[2].trim(),
  };
}

describe('Content & date utility helpers', () => {
  it('strips .md and .mdx extensions in getEntrySlug()', () => {
    expect(getEntrySlug({ id: 'on-quiet-attention.md' })).toBe('on-quiet-attention');
    expect(getEntrySlug({ id: 'online-therapy.mdx' })).toBe('online-therapy');
    expect(getEntrySlug({ id: 'faq' })).toBe('faq');
    expect(getEntrySlug({ id: 'nested/guide.md' })).toBe('nested/guide');
  });

  it('calculates reading time in minutes with a 1-minute floor', () => {
    expect(calculateReadingTime()).toBe(1);
    expect(calculateReadingTime('')).toBe(1);
    expect(calculateReadingTime('A brief contemplation.')).toBe(1);

    const fourHundredFiftyWords = Array.from({ length: 450 }, () => 'attention').join(' ');
    const minutes = calculateReadingTime(fourHundredFiftyWords);
    expect(minutes).toBeGreaterThanOrEqual(2);
    expect(minutes).toBeLessThanOrEqual(4);
  });

  it('formats dates cleanly across locales via formatDate()', () => {
    const date = new Date('2026-12-12T12:00:00Z');
    const enFormatted = formatDate(date, 'en-US');
    expect(enFormatted).toContain('2026');
    expect(enFormatted).toMatch(/Dec/i);

    const defaultFormatted = formatDate(date);
    expect(defaultFormatted).toBe(enFormatted);

    const trFormatted = formatDate(date, 'tr-TR');
    expect(trFormatted).toContain('2026');
  });
});

describe('Markdown content collections (blog & standalone pages)', () => {
  it('validates frontmatter and prose body for all blog essays in src/content/blog/*.md', () => {
    expect(fs.existsSync(BLOG_DIR), 'src/content/blog directory must exist').toBe(true);
    const files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith('.md'));
    expect(files.length).toBeGreaterThanOrEqual(4);
    expect(files).toContain('on-quiet-attention.md');

    for (const file of files) {
      const fullPath = path.join(BLOG_DIR, file);
      const { frontmatter, body } = parseMarkdownFile(fullPath);
      const parsed = BlogFrontmatterSchema.safeParse(frontmatter);
      expect(
        parsed.success,
        `Invalid frontmatter in src/content/blog/${file}: ${
          !parsed.success ? JSON.stringify(parsed.error.issues) : ''
        }`
      ).toBe(true);
      expect(body.length, `Expected non-empty essay body in ${file}`).toBeGreaterThan(100);
    }
  });

  it('validates frontmatter for all standalone pages in src/content/pages/*.md', () => {
    expect(fs.existsSync(PAGES_DIR), 'src/content/pages directory must exist').toBe(true);
    const files = fs.readdirSync(PAGES_DIR).filter((f) => f.endsWith('.md'));
    expect(files).toEqual(
      expect.arrayContaining(['faq.md', 'online-therapy.md', 'privacy-policy.md'])
    );

    for (const file of files) {
      const fullPath = path.join(PAGES_DIR, file);
      const { frontmatter, body } = parseMarkdownFile(fullPath);
      const parsed = PageFrontmatterSchema.safeParse(frontmatter);
      expect(
        parsed.success,
        `Invalid frontmatter in src/content/pages/${file}: ${
          !parsed.success ? JSON.stringify(parsed.error.issues) : ''
        }`
      ).toBe(true);
      expect(body.length, `Expected non-empty page body in ${file}`).toBeGreaterThan(50);
    }
  });

  it('ensures no page slug in src/content/pages/ collides with RESERVED_PAGE_SLUGS', () => {
    expect(RESERVED_PAGE_SLUGS).toEqual(
      expect.arrayContaining(['about', 'booking', 'blog', '404', 'rss.xml', 'admin'])
    );
    const reservedSet = new Set<string>(RESERVED_PAGE_SLUGS);

    const files = fs.readdirSync(PAGES_DIR).filter((f) => /\.mdx?$/.test(f));
    for (const file of files) {
      const slug = getEntrySlug({ id: file });
      expect(
        reservedSet.has(slug),
        `Page "${file}" produces reserved slug "${slug}" which collides with built-in routes`
      ).toBe(false);
    }
  });
});
