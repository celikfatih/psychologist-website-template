# Technical SEO, GEO (Generative Engine Optimization) & Lighthouse 95–100 Guide

This template is engineered out of the box for **clinical authority in traditional search engines (Google, Bing)**, **high-accuracy citation in AI answer engines (ChatGPT Search, Claude, Perplexity, Google AI Overviews)**, and **95–100 Google Lighthouse scores** across Performance, Accessibility, Best Practices, and SEO.

---

## 1. Quick Configuration (`src/data/site.yaml`)

All global SEO, Schema.org practice classification, and AI crawler policies live under the `seo` key in [`src/data/site.yaml`](../src/data/site.yaml):

```yaml
siteUrl: "https://example-psychology.com"
locale: "en-US"

seo:
  # Publish /llms.txt and /llms-full.txt for AI search & citation engines
  enableLlmsTxt: true

  # Allow AI search crawlers (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended)
  # Set to false to disallow AI crawlers in /robots.txt while keeping Googlebot/Bingbot allowed
  allowAiCrawlers: true

  # Paths excluded from search indexing in /robots.txt
  robotsDisallow:
    - "/admin/"

  # Schema.org organization @type for your clinical practice:
  # "Psychologist" | "MedicalBusiness" | "ProfessionalService" | "Physician"
  practiceType: "Psychologist"

  # Optional X/Twitter handle for twitter:site meta tags (e.g., "@drrostova")
  # twitterHandle: ""

  # Optional Schema.org price tier indicator ("$", "$$", "$$$")
  priceRange: "$$"

  # Optional ISO 3166-2 region code (e.g., "US-CA", "TR-34", "DE-BE")
  geoRegion: "US-CA"

  # Spoken clinical languages advertised in Schema.org Person.knowsLanguage
  knowsLanguage:
    - "en"
```

### Per-Page & Per-Essay Indexing Control (`noindex`)

Any blog essay (`src/content/blog/*.md`) or standalone Markdown page (`src/content/pages/*.md`) can opt out of search indexing individually without being unpublished:

```yaml
---
title: "Client Intake Preparation"
noindex: true
---
```

Setting `noindex: true` emits `<meta name="robots" content="noindex, nofollow" />` on that route (`404.astro` also sets `noindex` automatically).

---

## 2. Schema.org E-E-A-T Knowledge Graph (`src/lib/seo/jsonld.ts`)

Healthcare and psychology websites fall under **YMYL (Your Money or Your Life)** search evaluation guidelines, where **E-E-A-T (Experience, Expertise, Authoritativeness, and Trustworthiness)** signals matter deeply.

Instead of disconnected snippets, `src/lib/seo/jsonld.ts` emits a unified JSON-LD `@graph` connecting entities via stable `@id` URIs (`<siteUrl>/#website`, `<siteUrl>/#practice`, `<siteUrl>/#person`):

| Route | Emitted Schema.org Entities | Key E-E-A-T & Clinical Properties |
|-------|-----------------------------|-----------------------------------|
| **Homepage (`/`)** | `WebSite`, `Person`, `Psychologist` (or configured `practiceType`) | Clinician name, honorific suffix (`Psy.D.`), `jobTitle`, `hasCredential` license info, `alumniOf` degrees, `knowsAbout` therapeutic modalities, `knowsLanguage`, `sameAs` verified profiles (ORCID, ResearchGate, LinkedIn), and `hasOfferCatalog` with transparent session pricing from `booking.yaml`. |
| **About (`/about`)** | `ProfilePage`, `Person`, `ScholarlyArticle[]`, `BreadcrumbList` | Full academic credentials, board licenses, clinical affiliations, and structured `ScholarlyArticle` citations for publications & lectures. |
| **Booking (`/booking`)** | `WebPage`, `Service` / `OfferCatalog`, `BreadcrumbList` | Session types (`Initial Consultation`, `Individual Therapy`, `Couples Counseling`), durations, `Offer` prices, and `currencyCode` (`USD`, `TRY`, `EUR`). |
| **Blog Essay (`/blog/[slug]`)** | `BlogPosting`, `Person` (`@id`), `BreadcrumbList` | Headline, description, `datePublished`, `dateModified`, `wordCount`, ISO 8601 reading duration (`timeRequired`, e.g., `PT4M`), `articleSection`, `keywords`, and canonical `mainEntityOfPage`. |
| **Markdown Page (`/[...slug]`)** | `WebPage`, optional `FAQPage`, `BreadcrumbList` | Automatically appends a rich `FAQPage` (`Question` + `AcceptedAnswer`) entity whenever a page defines `faq:` in frontmatter **or** contains 2+ `### Question?` Markdown headings (such as [`src/content/pages/faq.md`](../src/content/pages/faq.md)). |

### Explicit vs. Automatic `FAQPage` Structured Data

On any standalone page in `src/content/pages/*.md`, `FAQPage` JSON-LD is generated in two ways:

1. **Zero-effort Markdown headings:** Any `###` heading ending with `?` (for example, `### Do you accept health insurance?`) followed by answer paragraphs is automatically parsed by `extractFaqItemsFromMarkdown()`.
2. **Explicit frontmatter override:** You can also provide concise structured Q&A pairs directly in frontmatter:
   ```yaml
   faq:
     - question: "Do you offer online video sessions?"
       answer: "Yes. Secure HIPAA-compliant video sessions are available across California and New York."
     - question: "What is your cancellation policy?"
       answer: "24 hours' advance notice is required to reschedule or cancel without fee."
   ```

---

## 3. Generative Engine Optimization — GEO (`/llms.txt` & `/llms-full.txt`)

Prospective therapy clients increasingly ask AI assistants (*"Find a contemplative clinical psychologist in San Francisco or online in California who works with perfectionism and relational boundaries, and list their session fees"*).

Standard HTML pages wrap clinical facts inside navigation chrome and layout markup. This template implements the **[llms.txt specification](https://llmstxt.org/)** so large language models and RAG citation engines retrieve authoritative, hallucination-free facts about your practice:

| Endpoint | Purpose |
|----------|---------|
| **`/llms.txt`** | Concise, structured Markdown directory containing the clinician's credentials, licensing jurisdictions, therapeutic modalities, session offerings with transparent fees & durations, office hours/contact links, standalone guides, and annotated links to all published clinical essays. |
| **`/llms-full.txt`** | Complete single-file Markdown knowledge corpus combining the clinician's full biography, education, credentials, publications, standalone practice pages (`/faq`, `/online-therapy`, `/privacy-policy`), and the full text of every published clinical essay with canonical citation URLs. |
| **`<head>` & `/robots.txt` Discovery** | `BaseHead.astro` advertises `<link rel="alternate" type="text/plain" title="LLM Context" href="/llms.txt" />` when `seo.enableLlmsTxt` is `true`, and `/robots.txt` includes `# LLMs: <siteUrl>/llms.txt` alongside `Sitemap: <siteUrl>/sitemap-index.xml`. |

### AI Crawler Governance (`seo.allowAiCrawlers`)

You remain in full control of AI bot access via `src/data/site.yaml`:

- **`allowAiCrawlers: true` (default):** Explicitly permits `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `PerplexityBot`, and `Google-Extended` in `/robots.txt` (while keeping `/admin/` disallowed) to maximize practice discoverability in AI search citations.
- **`allowAiCrawlers: false`:** Emits `Disallow: /` specifically for AI crawlers while continuing to allow traditional search indexing (`User-agent: *` / Googlebot / Bingbot).

---

## 4. Technical SEO Endpoints Summary

Every production build (`npm run build`) automatically compiles:

- **`/robots.txt`** (`src/pages/robots.txt.ts`) — Dynamic crawler rules + XML sitemap & `llms.txt` pointers.
- **`/sitemap-index.xml` & `/sitemap-0.xml`** (`@astrojs/sitemap`) — Complete XML sitemap of static and Markdown-generated routes.
- **`/rss.xml`** (`src/pages/rss.xml.ts`) — Full RSS 2.0 feed for journal subscribers.
- **`/llms.txt` & `/llms-full.txt`** (`src/pages/llms.txt.ts`, `src/pages/llms-full.txt.ts`) — AI citation context endpoints.
- **`/site.webmanifest`** (`src/pages/site.webmanifest.ts`) — Web App Manifest populated from `site.yaml` with the site theme colors.
- **Rich `<head>` metadata** (`src/components/layout/BaseHead.astro`) — Canonical URL, `meta[name="description"]`, `meta[name="robots"]`, `meta[name="author"]`, dual light/dark `meta[name="theme-color"]` (`#FAFAF9` / `#161412`), Open Graph (`website` & `article` types), and Twitter Summary Large Image tags.

---

## 5. Engineering Behind 95–100 Google Lighthouse Scores

This template achieves **95–100** across all four Lighthouse categories through deliberate architectural choices:

### Performance (95–100)
1. **Zero Render-Blocking Stylesheets:** `astro.config.mjs` enables `compressHTML: true` and `build: { inlineStylesheets: 'always' }`, inlining critical Tailwind CSS directly into each static HTML document (`0` extra CSS round-trips).
2. **Zero-Latency Inline SVG Icon System:** `src/components/ui/Icon.astro` renders crisp inline SVGs (`~200 bytes` per icon) instead of downloading a multi-megabyte webfont (`Material Symbols Outlined` ~3.2 MB eliminated completely).
3. **Non-Render-Blocking Editorial Fonts:** Google Fonts (`Libre Baskerville`, `Inter`, `Source Code Pro`) are trimmed strictly to used weights and loaded asynchronously (`rel="preload" as="style"` + `media="print"` `onload` swap with `<noscript>` fallback) so First Contentful Paint (`FCP`) and Largest Contentful Paint (`LCP`) never block on external font requests.
4. **Zero Cumulative Layout Shift (`CLS = 0`):** Clinician portraits include explicit `width` and `height` attributes, `fetchpriority="high"` on above-the-fold hero portraits, and `decoding="async"`.
5. **Immutable Edge Caching:** `public/_headers` (Cloudflare Workers Static Assets), `netlify.toml`, and `vercel.json` serve hashed `/_astro/*` assets with `Cache-Control: public, max-age=31536000, immutable`.

### Accessibility (100)
1. **Verified WCAG 2.1 AA/AAA Contrast:** Body copy (`#1C1917` on `#FAFAF9`, **17.4:1**) and secondary metadata (`#57534E` on `#FAFAF9`, **7.5:1**; `#A8A29E` on `#161412` dark mode, **7.3:1**) comfortably exceed WCAG AA (`4.5:1`) and AAA (`7.0:1`) thresholds. Decorative stone accents (`#A8A29E` in light mode) are never used for readable body/metadata copy on light surfaces.
2. **Keyboard Navigation & Landmarks:** Includes a focus-visible `"Skip to content"` link targeting `<main id="main-content">`, `aria-current="page"` on active links, `aria-pressed` on filter chips and booking calendar buttons, and a high-visibility double focus ring.
3. **Sequential Heading Hierarchy:** Every page renders a single `<h1>` followed strictly by `<h2>` and nested `<h3>` headings without skipped levels.

### Best Practices & SEO (100)
1. **Hardened HTTP Security Headers:** Configured out of the box in `public/_headers`, `netlify.toml`, and `vercel.json` (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options`, `Permissions-Policy`).
2. **Zero Console Errors & Zero Third-Party Trackers:** Pure static HTML + minimal vanilla `<script>` islands with zero tracking beacons or deprecated browser APIs.
