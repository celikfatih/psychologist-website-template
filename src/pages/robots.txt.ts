import type { APIContext } from 'astro';
import { getSiteConfig } from '@lib/config';

const AI_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'PerplexityBot',
  'Google-Extended',
] as const;

export function GET(context: APIContext): Response {
  const site = getSiteConfig();
  const baseUrl = (context.site ? context.site.toString() : site.siteUrl).replace(
    /\/+$/,
    ''
  );

  const disallowPaths = site.seo?.robotsDisallow ?? ['/admin/'];
  const allowAiCrawlers = site.seo?.allowAiCrawlers ?? true;
  const enableLlmsTxt = site.seo?.enableLlmsTxt ?? true;

  const lines: string[] = [];

  // Default rules for traditional search engines (Googlebot, Bingbot, etc.)
  lines.push('User-agent: *');
  lines.push('Allow: /');
  for (const path of disallowPaths) {
    lines.push(`Disallow: ${path}`);
  }
  lines.push('');

  // Explicit governance for AI search and citation crawlers
  for (const bot of AI_CRAWLERS) {
    lines.push(`User-agent: ${bot}`);
    if (allowAiCrawlers) {
      lines.push('Allow: /');
      for (const path of disallowPaths) {
        lines.push(`Disallow: ${path}`);
      }
    } else {
      lines.push('Disallow: /');
    }
    lines.push('');
  }

  lines.push(`Sitemap: ${baseUrl}/sitemap-index.xml`);
  if (enableLlmsTxt) {
    lines.push(`# LLMs: ${baseUrl}/llms.txt`);
    lines.push(`# LLMs-Full: ${baseUrl}/llms-full.txt`);
  }

  return new Response(`${lines.join('\n')}\n`, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}
