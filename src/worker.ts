/**
 * Minimal Cloudflare Worker providing GitHub OAuth endpoints (`/auth` and `/callback`)
 * for Decap CMS (formerly Netlify CMS) on `/admin/`.
 *
 * All other routes are served directly by Cloudflare Workers Static Assets (`./dist`)
 * via `assets.run_worker_first: ["/auth", "/callback"]` in `wrangler.jsonc`.
 *
 * Required secrets in Cloudflare (never commit these values):
 *   npx wrangler secret put GITHUB_CLIENT_ID
 *   npx wrangler secret put GITHUB_CLIENT_SECRET
 */

interface FetcherBinding {
  fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
}

export interface Env {
  ASSETS: FetcherBinding;
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
  /** Optional override for OAuth scopes (default: "repo,user"). */
  GITHUB_OAUTH_SCOPE?: string;
}

const STATE_COOKIE_NAME = 'decap_oauth_state';
const GITHUB_AUTHORIZE_URL = 'https://github.com/login/oauth/authorize';
const GITHUB_TOKEN_URL = 'https://github.com/login/oauth/access_token';
const PROVIDER = 'github';

function generateState(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function readCookie(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(';')) {
    const [rawKey, ...rest] = part.trim().split('=');
    if (rawKey === name) {
      return decodeURIComponent(rest.join('='));
    }
  }
  return null;
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

function renderOAuthPopupHtml(status: 'success' | 'error', payload: Record<string, string>): string {
  // Escape "<" to prevent premature </script> termination inside inline JSON
  const serializedPayload = JSON.stringify(payload).replace(/</g, '\\u003c');
  const message = `authorization:${PROVIDER}:${status}:${serializedPayload}`;
  const serializedMessage = JSON.stringify(message).replace(/</g, '\\u003c');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <title>Completing Authentication</title>
  </head>
  <body>
    <p style="font-family: -apple-system, sans-serif; color: #57534E; padding: 24px;">
      ${status === 'success' ? 'Authentication complete. You may close this window.' : 'Authentication failed. You may close this window and try again.'}
    </p>
    <script>
      (function () {
        function receiveMessage(event) {
          window.opener.postMessage(${serializedMessage}, event.origin);
          window.removeEventListener('message', receiveMessage, false);
        }
        if (window.opener) {
          window.addEventListener('message', receiveMessage, false);
          window.opener.postMessage('authorizing:${PROVIDER}', '*');
        }
      })();
    </script>
  </body>
</html>`;
}

function buildCookieHeader(value: string, url: URL, maxAgeSeconds: number): string {
  const secureFlag = url.protocol === 'https:' ? '; Secure' : '';
  return `${STATE_COOKIE_NAME}=${encodeURIComponent(value)}; HttpOnly; SameSite=Lax; Path=/callback; Max-Age=${maxAgeSeconds}${secureFlag}`;
}

function handleAuth(request: Request, env: Env): Response {
  if (!env.GITHUB_CLIENT_ID) {
    return new Response(
      'GitHub OAuth is not configured. Set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET using `wrangler secret put`.',
      {
        status: 500,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
      }
    );
  }

  const url = new URL(request.url);
  const state = generateState();
  const redirectUri = `${url.origin}/callback`;
  const scope = env.GITHUB_OAUTH_SCOPE?.trim() || 'repo,user';

  const authUrl = new URL(GITHUB_AUTHORIZE_URL);
  authUrl.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('scope', scope);
  authUrl.searchParams.set('state', state);

  return new Response(null, {
    status: 302,
    headers: {
      Location: authUrl.toString(),
      'Set-Cookie': buildCookieHeader(state, url, 600),
      'Cache-Control': 'no-store',
    },
  });
}

async function handleCallback(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const clearCookie = buildCookieHeader('', url, 0);

  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
    return new Response(
      renderOAuthPopupHtml('error', { error: 'OAuth secrets are not configured on the server.' }),
      {
        status: 500,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Set-Cookie': clearCookie,
          'Cache-Control': 'no-store',
        },
      }
    );
  }

  const oauthError = url.searchParams.get('error');
  if (oauthError) {
    const description = url.searchParams.get('error_description') || oauthError;
    return new Response(renderOAuthPopupHtml('error', { error: description }), {
      status: 400,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Set-Cookie': clearCookie,
        'Cache-Control': 'no-store',
      },
    });
  }

  const code = url.searchParams.get('code');
  const returnedState = url.searchParams.get('state');
  const expectedState = readCookie(request.headers.get('Cookie'), STATE_COOKIE_NAME);

  if (!code || !returnedState || !expectedState || !timingSafeEqual(returnedState, expectedState)) {
    return new Response(
      renderOAuthPopupHtml('error', { error: 'Invalid or expired OAuth state. Please try signing in again.' }),
      {
        status: 400,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Set-Cookie': clearCookie,
          'Cache-Control': 'no-store',
        },
      }
    );
  }

  try {
    const tokenResponse = await fetch(GITHUB_TOKEN_URL, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: env.GITHUB_CLIENT_ID,
        client_secret: env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: `${url.origin}/callback`,
      }),
    });

    const data = (await tokenResponse.json()) as {
      access_token?: string;
      error?: string;
      error_description?: string;
    };

    if (!tokenResponse.ok || !data.access_token) {
      return new Response(
        renderOAuthPopupHtml('error', {
          error: data.error_description || data.error || 'GitHub token exchange failed.',
        }),
        {
          status: 401,
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Set-Cookie': clearCookie,
            'Cache-Control': 'no-store',
          },
        }
      );
    }

    return new Response(
      renderOAuthPopupHtml('success', { token: data.access_token, provider: PROVIDER }),
      {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Set-Cookie': clearCookie,
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch {
    return new Response(
      renderOAuthPopupHtml('error', { error: 'Unable to reach GitHub OAuth service.' }),
      {
        status: 502,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Set-Cookie': clearCookie,
          'Cache-Control': 'no-store',
        },
      }
    );
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === 'GET' && url.pathname === '/auth') {
      return handleAuth(request, env);
    }

    if (request.method === 'GET' && url.pathname === '/callback') {
      return handleCallback(request, env);
    }

    return env.ASSETS.fetch(request);
  },
};
