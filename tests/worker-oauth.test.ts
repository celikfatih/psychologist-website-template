import { describe, expect, it, vi } from 'vitest';
import worker, { type Env } from '../src/worker';

function createMockEnv(overrides: Partial<Env> = {}): Env {
  return {
    ASSETS: {
      fetch: vi.fn(async () => new Response('static asset', { status: 200 })),
    },
    GITHUB_CLIENT_ID: 'test-client-id',
    GITHUB_CLIENT_SECRET: 'test-client-secret',
    ...overrides,
  };
}

describe('Cloudflare Worker GitHub OAuth (src/worker.ts)', () => {
  it('redirects /auth to GitHub with CSRF state cookie', async () => {
    const env = createMockEnv();
    const res = await worker.fetch(new Request('https://example-psychology.com/auth'), env);

    expect(res.status).toBe(302);
    const location = new URL(res.headers.get('Location')!);
    expect(location.origin).toBe('https://github.com');
    expect(location.pathname).toBe('/login/oauth/authorize');
    expect(location.searchParams.get('client_id')).toBe('test-client-id');
    expect(location.searchParams.get('redirect_uri')).toBe('https://example-psychology.com/callback');
    expect(location.searchParams.get('scope')).toBe('repo,user');

    const state = location.searchParams.get('state');
    expect(state).toMatch(/^[a-f0-9]{32}$/);
    const setCookie = res.headers.get('Set-Cookie') ?? '';
    expect(setCookie).toContain(`decap_oauth_state=${state}`);
    expect(setCookie).toContain('HttpOnly');
    expect(setCookie).toContain('Secure');
  });

  it('returns 500 when GITHUB_CLIENT_ID is missing on /auth', async () => {
    const env = createMockEnv({ GITHUB_CLIENT_ID: undefined });
    const res = await worker.fetch(new Request('https://example-psychology.com/auth'), env);
    expect(res.status).toBe(500);
  });

  it('rejects /callback when CSRF state cookie is missing or mismatched', async () => {
    const env = createMockEnv();
    const res = await worker.fetch(
      new Request('https://example-psychology.com/callback?code=abc&state=wrong', {
        headers: { Cookie: 'decap_oauth_state=expected' },
      }),
      env
    );
    expect(res.status).toBe(400);
    const html = await res.text();
    expect(html).toContain('authorization:github:error:');
  });

  it('exchanges code for access token and posts Decap CMS success message', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ access_token: 'gho_mock_token_123' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    const env = createMockEnv();
    const res = await worker.fetch(
      new Request('https://example-psychology.com/callback?code=validcode&state=same-state', {
        headers: { Cookie: 'decap_oauth_state=same-state' },
      }),
      env
    );

    expect(res.status).toBe(200);
    expect(fetchSpy).toHaveBeenCalledOnce();
    const html = await res.text();
    expect(html).toContain("authorizing:github");
    expect(html).toContain('authorization:github:success:');
    expect(html).toContain('gho_mock_token_123');
    expect(res.headers.get('Set-Cookie')).toContain('Max-Age=0');

    fetchSpy.mockRestore();
  });

  it('delegates non-auth routes to static ASSETS binding', async () => {
    const env = createMockEnv();
    const res = await worker.fetch(new Request('https://example-psychology.com/about'), env);
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('static asset');
    expect(env.ASSETS.fetch).toHaveBeenCalledOnce();
  });
});
