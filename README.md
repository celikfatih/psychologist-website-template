🇬🇧 English | [🇹🇷 Türkçe](./README.tr.md)

# Psychologist Website Template — Open-Source Website, Essay Journal & Booking Template

**Psychologist Website Template** is a calm, distraction-free, configuration-driven website, clinical essay publication, and appointment scheduling template designed for **psychologists, psychotherapists, counselors, and contemplative practitioners**.

Built with **Astro 5**, **Tailwind CSS**, **Zod**, and **Decap CMS**, it lets any clinician customize every menu item, page title, button, credential, social profile, booking calendar rule, and interface translation purely through **human-friendly YAML files** and **Markdown**—without editing application code or paying monthly website-builder fees.

---

## Key Features

- **100% Declarative YAML Configuration (`src/data/*.yaml`):** Personalize site identity, header/footer menus, button labels & visibility toggles, clinical credentials, homepage section order, social/share icons, and all 37 UI microcopy strings in one place—validated at build time with **Zod**.
- **Markdown Clinical Journal & Dynamic Pages (`src/content/`):** Write long-form essays in `src/content/blog/*.md` (with automatic reading time, category filter chips, social sharing, author bio card, and `/rss.xml`) and create unlimited standalone pages like `/faq`, `/online-therapy`, or `/privacy-policy` simply by dropping `.md` files into `src/content/pages/`.
- **Flexible 3-Step Appointment Booking (`/booking`):**
  - **Built-in Interactive Calendar (`mode: "built_in"`):** Session type cards (with `?session=initial` deep-linking), dynamic weekday/lead-time/holiday-aware month calendar, selectable time slots, and instant summary checkout supporting Demo, Netlify Forms, Formspree, or **Stripe Payment Links**.
  - **External Scheduler Modes (`external_embed` / `external_link`):** Seamlessly embed or link out to **Calendly**, **Cal.com**, or **SimplePractice**.
- **Visual Browser Admin Panel (`/admin`):** Pre-configured **Decap CMS (Netlify CMS)** covering blog essays, standalone pages, and all 7 YAML settings files—including zero-account local editing via `npm run cms:local` and drop-in **Sveltia CMS** compatibility.
- **Calm Editorial Design System ([`DESIGN.md`](./DESIGN.md)):** Warm paper (`#FAFAF9`) and warm stone dark mode (`#161412`), `Libre Baskerville` editorial headings paired with `Inter` reading copy, `680px` optimal reading measure, sharp `0px` geometric edges, hairline borders, and zero drop shadows.
- **One-Language Switch Localization:** Set `locale: "tr-TR"` (or any BCP 47 locale) in `site.yaml` and translate `ui.yaml` to localize dates, calendar weekdays, and every UI string across the entire site.
- **Technical SEO, GEO & 95–100 Lighthouse Engineering:** Built-in Schema.org E-E-A-T JSON-LD Knowledge Graph (`Psychologist`, `Person`, `BlogPosting`, `FAQPage`), `/llms.txt` & `/llms-full.txt` for AI search citations, configurable AI crawler rules (`robots.txt`), inlined zero-blocking CSS, inline SVG icons, and WCAG 2.1 AA contrast.

---

## Quick Start (3 Steps)

> **Prerequisites:** Node.js `20+` and `npm`.

```bash
# 1. Clone the repository
git clone https://github.com/your-username/psychologist-website-template.git
cd psychologist-website-template

# 2. Install dependencies
npm install

# 3. Start the local development server at http://localhost:4321
npm run dev
```

### Available Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Starts local Astro development server with hot reload at `http://localhost:4321`. |
| `npm run cms:local` | Starts local Decap CMS proxy so `http://localhost:4321/admin/` edits local files directly. |
| `npm run check` | Runs `astro check` & TypeScript strict type checking across all components. |
| `npm test` | Runs Vitest test suites verifying all YAML configs, Decap CMS paths, and Markdown frontmatter. |
| `npm run build` | Compiles the production-ready static site into `dist/`. |
| `npm run preview` | Serves the compiled `dist/` directory locally for pre-deployment inspection. |
| `npm run deploy:cf` | Builds the static site and deploys it to **Cloudflare Workers Static Assets** via Wrangler (`wrangler.jsonc`). |
| `npm run deploy:cf:dry-run` | Builds the site and validates Cloudflare Workers Static Assets packaging without publishing. |

---

## Project Structure

```text
.
├── DESIGN.md                       # Visual & typographic design system specification
├── wrangler.jsonc                  # Cloudflare Workers Static Assets deployment configuration
├── docs/                           # Deep-dive configuration, authoring, CMS & architecture guides
├── public/
│   ├── _headers                    # Security, immutable asset cache & llms.txt headers for Cloudflare
│   ├── admin/                      # Decap CMS visual admin panel (index.html + config.yml)
│   └── images/                     # Minimalist SVG portrait placeholder, OG social card & uploads
├── src/
│   ├── data/                       # 7 declarative YAML files controlling the entire website
│   │   ├── site.yaml               # Brand name, SEO, locale, light/dark theme & crisis notice
│   │   ├── navigation.yaml         # Header links, primary CTA button & footer links
│   │   ├── social.yaml             # Email, phone, location, social profiles & share buttons
│   │   ├── profile.yaml            # Clinician portrait, licenses & /about credentials sections
│   │   ├── home.yaml               # Homepage section order, hero, specialties & contact form
│   │   ├── booking.yaml            # Session types, prices, calendar availability & checkout mode
│   │   └── ui.yaml                 # All 37 UI labels & placeholders for easy translation
│   ├── content/
│   │   ├── blog/                   # Markdown clinical essays -> /blog/<slug>
│   │   └── pages/                  # Standalone Markdown pages -> /<slug> (e.g., /faq)
│   ├── components/
│   │   ├── ui/                     # Reusable UI primitives (Button, Card, Chip, etc.)
│   │   ├── layout/                 # BaseHead, Header, MobileMenu, ThemeToggle, Footer
│   │   └── sections/               # Homepage sections, CredentialList & 3-step BookingWidget
│   ├── layouts/                    # BaseLayout.astro & 680px ProseLayout.astro
│   ├── lib/                        # Zod schemas, typed YAML loaders, reading-time & date helpers
│   └── pages/                      # Astro static routes (/, /about, /booking, /blog, /[...slug], /rss.xml)
└── tests/                          # Automated Vitest validation for YAML, CMS & Markdown content
```

---

## Customizing Your Practice via YAML (`src/data/*.yaml`)

You never need to hunt through `.astro` templates to edit copy, reorder homepage sections, hide a button, or adjust your office hours:

| File | What You Can Customize |
|------|------------------------|
| [`src/data/site.yaml`](./src/data/site.yaml) | Practice title, `brandName`, `tagline`, `siteUrl`, `locale` (`en-US`, `tr-TR`, etc.), `defaultTheme` (`light` / `dark` / `system`), footer crisis helpline notice, and optional `themeOverrides` hex colors. |
| [`src/data/navigation.yaml`](./src/data/navigation.yaml) | Add, reorder, or toggle (`enabled: true/false`) any top navigation link, customize the `"Book a Session"` CTA button, and manage footer links. |
| [`src/data/social.yaml`](./src/data/social.yaml) | Practice email, phone, office location, social/academic icons (`linkedin`, `orcid`, `researchgate`, `substack`, `instagram`, `whatsapp`, etc.) with independent `showInFooter`, `showInContact`, and `showInAbout` toggles. |
| [`src/data/profile.yaml`](./src/data/profile.yaml) | Clinician name, degree suffix, license numbers, `"Accepting New Clients"` status badge, portrait path, and all `/about` page sections (narrative, therapeutic modalities, degrees, affiliations, publications). |
| [`src/data/home.yaml`](./src/data/home.yaml) | Reorder homepage sections via `sectionOrder: ["hero", "portfolio", "essays", "contact"]`, toggle any section on/off, edit specialty chips, and connect Netlify Forms or Formspree. |
| [`src/data/booking.yaml`](./src/data/booking.yaml) | Session types, durations, currency (`$`, `₺`, `€`), fees, open weekdays (`availableWeekdays`), holiday `blockedDates`, daily `timeSlots`, Stripe Payment Links, or external Calendly/Cal.com embeds. |
| [`src/data/ui.yaml`](./src/data/ui.yaml) | Every interface label, calendar button, form placeholder, and 404 string for complete single-file translation. |

See **[`docs/CONFIGURATION.md`](./docs/CONFIGURATION.md)** for the exhaustive field-by-field reference and ready-to-copy localization presets.

---

## Adding Content in 30 Seconds

### 1. Publish a New Essay (`/blog/my-essay`)

Create `src/content/blog/my-essay.md`:

```markdown
---
title: "On Quiet Attention"
description: "Why slowing down our inner monologue is often the first step toward emotional clarity."
pubDate: 2026-12-12
category: "Contemplative Practice"
tags: ["attention", "mindfulness", "clarity"]
featured: true
draft: false
---

Write your essay in standard Markdown...
```

It automatically appears on the homepage, `/blog` (with category filtering and calculated reading time), and `/rss.xml`.

### 2. Add a New Standalone Page (`/supervision`)

Create `src/content/pages/supervision.md`:

```markdown
---
title: "Clinical Supervision"
description: "Reflective individual consultation for pre-licensed clinicians."
overline: "For Clinicians"
showBackLink: true
showTableOfContents: true
cta:
  enabled: true
  title: "Inquire about supervision availability"
  buttonLabel: "Book Initial Consultation"
  buttonHref: "/booking?session=initial"
---

Your Markdown content here...
```

Astro immediately builds `/supervision` using the template's `680px` reading layout. Add `{ label: "Supervision", href: "/supervision" }` to `src/data/navigation.yaml` whenever you want it in your menu.

---

## Visual CMS & Cloud Deployment

- **Visual Editing (`/admin`):** Run `npm run dev` + `npm run cms:local` locally, or enable **Netlify Identity + Git Gateway** in production to edit essays, pages, and YAML settings visually at `https://your-site.com/admin/`.
- **Cloudflare Workers Static Assets (`wrangler.jsonc` + `public/_headers`):**
  - **Git Auto-Deploy:** In **Cloudflare Dashboard → Workers & Pages → Create → Workers → Connect to Git**, set build command `npm run build` and deploy command `npx wrangler deploy`.
  - **CLI Deploy:** Run `npm run deploy:cf` directly from your terminal (or test packaging anytime with `npm run deploy:cf:dry-run`).
- **Multi-Cloud Zero-Cost Static Hosting:** Ready-to-deploy configs are also included for **Netlify** (`netlify.toml`), **Vercel** (`vercel.json`), and **GitHub Pages** (`.github/workflows/deploy-pages.yml`), plus automated CI validation (`.github/workflows/ci.yml`). See **[`docs/CMS_AND_DEPLOYMENT.md`](./docs/CMS_AND_DEPLOYMENT.md)**.

---

## Technical SEO, GEO & 95–100 Lighthouse Performance

This template is built for healthcare **E-E-A-T** search authority, **Generative Engine Optimization (GEO)** across AI answer engines (ChatGPT Search, Claude, Perplexity, Google AI Overviews), and **95–100 Google Lighthouse** scores across all four categories:

- **Schema.org E-E-A-T Knowledge Graph (`src/lib/seo/jsonld.ts`):** Connected `@graph` JSON-LD linking `WebSite`, `Psychologist` (with `hasOfferCatalog` session pricing), `Person` (degrees, board licenses, modalities, ORCID/ResearchGate `sameAs`), `ProfilePage`, `ScholarlyArticle`, `BlogPosting` (`wordCount`, ISO `timeRequired`), `BreadcrumbList`, and automatic `FAQPage` extraction on `/faq` and any Q&A Markdown page.
- **AI Search & Citation Endpoints (`/llms.txt` & `/llms-full.txt`):** Auto-generated from your YAML configs and Markdown essays so AI assistants cite your exact credentials, licensing jurisdictions, modalities, and session fees without hallucination—governed by `seo.enableLlmsTxt` and `seo.allowAiCrawlers` in `src/data/site.yaml`.
- **Complete Crawler & Metadata Suite:** Dynamic `/robots.txt` (`GPTBot`, `OAI-SearchBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended` rules), `/sitemap-index.xml`, `/rss.xml`, `/site.webmanifest`, canonical & `article:*` Open Graph metadata, and per-page `noindex` frontmatter toggles.
- **95–100 Lighthouse Architecture:** Inlined critical CSS (`inlineStylesheets: 'always'`), zero-latency inline SVG icons (0 icon-font requests), non-render-blocking Google Fonts, explicit image dimensions (`CLS = 0`), skip-to-content keyboard navigation, WCAG 2.1 AA/AAA stone contrast, and immutable `/_astro/*` cache + security headers.

Read the complete guide in **[`docs/SEO_AND_GEO.md`](./docs/SEO_AND_GEO.md)**.

---

## Documentation Index

- **[Configuration Reference (`docs/CONFIGURATION.md`)](./docs/CONFIGURATION.md)** — Every YAML field, button variant, theme override, and Turkish localization preset.
- **[Content Authoring Guide (`docs/CONTENT_AUTHORING.md`)](./docs/CONTENT_AUTHORING.md)** — Frontmatter schemas, reserved slugs, reading time, and page CTA cards.
- **[Technical SEO, GEO & Lighthouse (`docs/SEO_AND_GEO.md`)](./docs/SEO_AND_GEO.md)** — Schema.org E-E-A-T JSON-LD graph, `/llms.txt` & AI crawler controls, and 95–100 Lighthouse engineering.
- **[Visual CMS & Deployment (`docs/CMS_AND_DEPLOYMENT.md`)](./docs/CMS_AND_DEPLOYMENT.md)** — Decap CMS, Sveltia CMS, Formspree/Netlify Forms, Stripe/Calendly modes, and cloud deployment steps.
- **[Architecture & Tokens (`docs/ARCHITECTURE.md`)](./docs/ARCHITECTURE.md)** — Data flow diagram, CSS token architecture, and extending sections.
- **[Design System (`DESIGN.md`)](./DESIGN.md)** — Color palette, typography scale, spacing rhythm, and component rules.
- **[Contributing Guide (`CONTRIBUTING.md`)](./CONTRIBUTING.md)** — Code conventions, design invariants, and PR checklist.

---

## License

Released under the **[MIT License](./LICENSE)**. Free for personal, clinical practice, academic, and commercial use.
