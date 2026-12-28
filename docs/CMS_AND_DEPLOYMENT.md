# Visual CMS, Forms & Cloud Deployment Guide

This template generates a **100% static website (`dist/`)** with zero database servers to patch or maintain, while shipping a pre-configured **Decap CMS (formerly Netlify CMS)** admin panel at `/admin` so non-technical clinicians can edit every YAML setting, blog essay, and standalone page visually in the browser.

---

## 1. Visual Editing with Decap CMS (`/admin`)

The admin interface lives in `public/admin/index.html` and `public/admin/config.yml`. It exposes three structured collections:

1. **Clinical Essays (`src/content/blog/*.md`)** — Rich Markdown editor, publication date picker, category/tag inputs, featured & draft toggles.
2. **Standalone Pages (`src/content/pages/*.md`)** — Create or edit pages like `/faq`, `/online-therapy`, or `/privacy-policy`, including Table of Contents and bottom CTA cards.
3. **Site & Practice Settings (`src/data/*.yaml`)** — Form-based visual editors for all 7 configuration files (`site.yaml`, `navigation.yaml`, `social.yaml`, `profile.yaml`, `home.yaml`, `booking.yaml`, and `ui.yaml`).

### Testing the CMS Locally (No Account Required)

`public/admin/config.yml` has `local_backend: true` enabled out of the box. You can test the visual editor directly against your local files:

```bash
# Terminal 1: Start Astro dev server
npm run dev

# Terminal 2: Start local Decap CMS proxy server
npm run cms:local
```

Open **`http://localhost:4321/admin/`** in your browser. Any edit you click **Publish** on writes directly to `src/content/` or `src/data/` on your machine and hot-reloads the preview immediately.

### Activating Decap CMS in Production on Cloudflare Workers (Built-In GitHub OAuth)

This template ships a lightweight Cloudflare Worker (`src/worker.ts`) routed **only** on `/auth` and `/callback` via `assets.run_worker_first` in `wrangler.jsonc`. All public pages, essays, and assets continue to be served directly from Cloudflare's edge with zero Worker cold starts.

1. On GitHub, go to **Settings → Developer settings → OAuth Apps → New OAuth App**:
   - **Application name:** e.g., `My Psychology Practice CMS`
   - **Homepage URL:** `https://your-domain.com` (or your `*.workers.dev` URL)
   - **Authorization callback URL:** `https://your-domain.com/callback`
2. Copy the generated **Client ID** and generate a **Client Secret**.
3. Store both securely as Cloudflare Worker secrets (never commit them to Git):
   ```bash
   npx wrangler secret put GITHUB_CLIENT_ID
   npx wrangler secret put GITHUB_CLIENT_SECRET
   ```
   *(Or add them under **Cloudflare Dashboard → Your Worker → Settings → Variables and Secrets** as encrypted secrets.)*
4. Update `public/admin/config.yml` with your GitHub repository and live URL:
   ```yaml
   backend:
     name: github
     repo: your-username/your-repo
     branch: main
     base_url: https://your-domain.com
     auth_endpoint: auth
   ```
5. Deploy (`git push` or `npm run deploy:cf`) and sign in at **`https://your-domain.com/admin/`** using **Login with GitHub**. Every save commits cleanly to `main` and triggers an automatic rebuild.

### Activating Decap CMS in Production on Netlify (Alternative)

If you deploy to Netlify instead of Cloudflare Workers:

1. Switch `backend` in `public/admin/config.yml` to `name: git-gateway` (commented out in that file) and uncomment the Netlify Identity `<script>` tag in `public/admin/index.html`.
2. In your Netlify dashboard, go to **Site configuration → Identity → Enable Identity** (set registration preferences to **Invite only**).
3. Under **Identity → Services → Git Gateway**, click **Enable Git Gateway**.
4. Invite your email under **Identity → Invite users**, set your password from the email link, and log in at `https://your-domain.com/admin/`.

### Sveltia CMS Compatibility (Fast Modern Drop-In Alternative)

Because `public/admin/config.yml` follows the standard Netlify/Decap CMS specification, it is also drop-in compatible with **[Sveltia CMS](https://github.com/sveltia/sveltia-cms)** (useful if you deploy on Cloudflare Pages, Vercel, or GitHub Pages using GitHub OAuth instead of Netlify Git Gateway). Simply swap the `<script>` tag in `public/admin/index.html` from `decap-cms` to `@sveltia/cms` and set `backend.name: github` with your `repo: owner/repo` in `public/admin/config.yml`.

---

## 2. Connecting Forms, Calendars & Payments

### General Contact Form (`src/data/home.yaml`)

Under `contact.contactForm`, set `provider` to match your hosting setup:

| `provider` | Setup Instructions |
|------------|--------------------|
| `"demo"` | Default preview mode. Validates inputs and shows the `successMessage` confirmation banner immediately in the browser without sending network requests. |
| `"netlify"` | Zero-config when hosted on Netlify! Renders `data-netlify="true"` and honeypot protection; submissions appear under **Netlify → Forms** with optional email notifications. |
| `"formspree"` | Works on any host (Vercel, Cloudflare, GitHub Pages). Create a form at [formspree.io](https://formspree.io) and paste your endpoint into `actionUrl: "https://formspree.io/f/xxxxxxx"`. |
| `"mailto"` | Opens the visitor's default email client pre-addressed to `social.email` with subject and message body pre-filled. |

### Appointment Booking & Payment Modes (`src/data/booking.yaml`)

The template supports three clinical scheduling workflows via `booking.mode`:

#### Mode A: `mode: "built_in"` (3-Step Interactive Calendar)

Uses the template's native 3-step calendar & checkout screen (`BookingWidget.astro`), respecting your `availableWeekdays`, `leadTimeDays`, `bookingWindowMonths`, `blockedDates`, and `timeSlots`.

Inside `checkout`:
- **Stripe Payment Links (`formProvider: "stripe_link"`):** Add a Stripe Payment Link URL to each session's `paymentUrl` (e.g., `paymentUrl: "https://buy.stripe.com/..."`) and set `requirePaymentCard: false`. Visitors pick their session, date, and time, enter their name/email, and are redirected straight to Stripe's PCI-compliant checkout.
- **Pay-at-Session Booking Requests (`requirePaymentCard: false` + `formProvider: "netlify"` or `"formspree"`):** Collects the visitor's chosen session, date, time slot, name, email, and scheduling notes without asking for a card upfront.

#### Mode B: `mode: "external_embed"` (Calendly / Cal.com / SimplePractice Iframe)

Set `mode: "external_embed"` and paste your scheduling widget URL into `externalUrl` (for example, `"https://cal.com/dr-rostova"` or `"https://calendly.com/dr-rostova"`). `/booking` renders your live scheduler inside a sharp, hairline-bordered container.

#### Mode C: `mode: "external_link"` (Direct External Portal Links)

Set `mode: "external_link"`. `/booking` displays your session cards with pricing and descriptions, and clicking a session button opens `session.paymentUrl` (or `booking.externalUrl`) directly.

---

## 3. Cloud Deployment Instructions

Every host uses the same standard Astro build settings:

- **Build command:** `npm run build`
- **Publish / Output directory:** `dist`
- **Node.js version:** `20` (or `22`)

### Option 1: Cloudflare Workers Static Assets (`wrangler.jsonc` + `public/_headers`)

Cloudflare's modern **Workers Static Assets** platform serves `./dist` from Cloudflare's global edge with zero cold starts, custom `404.html` handling (`not_found_handling: "404-page"`), observability traces, and automatic HTTP security/cache headers via `public/_headers` (copied into `dist/_headers` on build).

Both `wrangler.jsonc` and `public/_headers` are pre-configured in the repository. You can deploy either via Git integration or from your terminal:

#### A. Git Auto-Deploy via Cloudflare Dashboard
1. In the **Cloudflare Dashboard**, navigate to **Workers & Pages → Create → Workers → Connect to Git**.
2. Select your `psychologist-website-template` repository and configure:
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
3. Click **Save and Deploy**. Every push to `main` builds `./dist` and deploys automatically using `wrangler.jsonc`.

#### B. Direct Terminal Deployment via Wrangler CLI
```bash
# Optional: validate static asset bundle & Wrangler config without publishing
npm run deploy:cf:dry-run

# Build Astro static output and deploy to Cloudflare Workers Static Assets
npm run deploy:cf
```

### Option 2: Netlify (Recommended if using Decap CMS Git Gateway)

`netlify.toml` is already pre-configured in the root of this repository (including security headers and Node 20 build settings):

1. Import your Git repository at [app.netlify.com](https://app.netlify.com).
2. Netlify auto-detects `netlify.toml` (`npm run build` -> `dist`).
3. Update `siteUrl` in `src/data/site.yaml` to your custom domain.

### Option 3: Vercel

`vercel.json` is already pre-configured in the root of this repository:

1. Import your Git repository at [vercel.com/new](https://vercel.com/new).
2. Vercel auto-detects Astro (`npm run build` -> `dist`). Click **Deploy**.

### Option 4: GitHub Pages

`.github/workflows/deploy-pages.yml` is included out of the box:

1. In your GitHub repository, open **Settings → Pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Update `siteUrl` in `src/data/site.yaml` to your GitHub Pages URL (note: if deploying to a project subpath like `https://username.github.io/repo-name`, also add `base: '/repo-name'` in `astro.config.mjs`).
4. Push to `main`—the workflow runs `astro build` and publishes directly to GitHub Pages.
