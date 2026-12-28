import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';

const FALLBACK_SITE_URL = 'https://example-psychology.com';

function resolveSiteUrl() {
  try {
    const siteConfigPath = path.resolve(process.cwd(), 'src/data/site.yaml');
    if (!fs.existsSync(siteConfigPath)) {
      return FALLBACK_SITE_URL;
    }
    const raw = fs.readFileSync(siteConfigPath, 'utf-8');
    const parsed = YAML.parse(raw);
    if (
      parsed &&
      typeof parsed === 'object' &&
      typeof parsed.siteUrl === 'string' &&
      /^https?:\/\//.test(parsed.siteUrl.trim())
    ) {
      return parsed.siteUrl.trim();
    }
  } catch {
    // Fallback gracefully if site.yaml is not yet written or invalid during bootstrap
  }
  return FALLBACK_SITE_URL;
}

export default defineConfig({
  site: resolveSiteUrl(),
  output: 'static',
  compressHTML: true,
  build: {
    inlineStylesheets: 'always',
  },
  integrations: [
    tailwind({
      applyBaseStyles: false,
    }),
    sitemap(),
  ],
});
