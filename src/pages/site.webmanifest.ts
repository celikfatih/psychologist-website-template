import { getSiteConfig } from '@lib/config';

export function GET(): Response {
  const site = getSiteConfig();

  const manifest = {
    name: site.title,
    short_name: site.brandName,
    description: site.description,
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#FAFAF9',
    theme_color: '#78716C',
    lang: site.locale || 'en-US',
    icons: [
      {
        src: '/favicon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
    ],
  };

  return new Response(`${JSON.stringify(manifest, null, 2)}\n`, {
    status: 200,
    headers: {
      'Content-Type': 'application/manifest+json; charset=utf-8',
    },
  });
}
