# Content Authoring Guide (Blog Essays & Standalone Pages)

This template uses **Astro 5 Content Collections** (`src/content.config.ts`) so you can publish new clinical essays or standalone practice pages simply by adding standard Markdown (`.md`) files—or by writing visually in Decap CMS (`/admin`).

All Markdown prose is automatically typeset inside the `.ts-prose` reading container: `680px` maximum reading width, `17px` Inter body copy at `1.8` line-height, `Libre Baskerville` headings, warm stone blockquotes, and hairline horizontal dividers.

---

## 1. Writing Clinical & Contemplative Blog Essays

### File Location & URL Routing

Create a `.md` file inside `src/content/blog/`:

```text
src/content/blog/my-new-essay.md  ──▶  /blog/my-new-essay
```

Published essays automatically appear on:

1. **The Blog Archive (`/blog`)** — with instant client-side category chip filtering.
2. **The Homepage (`/#essays`)** — up to `essays.maxItems` most recent posts (configured in `src/data/home.yaml`).
3. **The RSS Feed (`/rss.xml`)** — when `enableRss: true` in `src/data/site.yaml`.
4. **Previous / Next Essay Navigation** — linked chronologically at the bottom of neighboring essays.

### Blog Frontmatter Reference

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `title` | `string` | Yes | — | Essay headline rendered in `Libre Baskerville`. Prefer calm sentence case or clean title case without sensational punctuation. |
| `description` | `string` | Yes | — | 1–2 sentence summary shown on essay cards, RSS items, and SEO meta description. |
| `pubDate` | `YYYY-MM-DD` | Yes | — | Publication date (e.g., `2026-12-12`). Essays sort newest-first by `pubDate`. |
| `updatedDate` | `YYYY-MM-DD` | No | `undefined` | Optional revision date. |
| `category` | `string` | No | `"Reflections"` | Category overline and filter chip on `/blog` (e.g., `"Contemplative Practice"`, `"Relational Psychology"`, `"Life Transitions"`, `"Inner Life"`). |
| `tags` | `string[]` | No | `[]` | Topic tags for organization and metadata. |
| `featured` | `boolean` | No | `false` | Marks cornerstone essays. |
| `draft` | `boolean` | No | `false` | When `true`, excludes the essay from production builds, `/blog`, homepage cards, and `/rss.xml`. |
| `readingTimeMinutes` | `number` | No | *(auto)* | Optional manual override. When omitted, reading time is calculated automatically from word count (~200 words/minute, minimum 1 min). |
| `ogImage` | `string` | No | `site.ogImage` | Optional custom Open Graph preview image under `public/`. |
| `noindex` | `boolean` | No | `false` | Emits `<meta name="robots" content="noindex, nofollow">` when `true` while keeping the URL accessible by direct link. |

### Copy-Paste Blog Essay Template

```markdown
---
title: "Sitting With Unanswered Questions"
description: "Why psychological growth often asks us to tolerate uncertainty before reaching a clear decision."
pubDate: 2026-12-20
category: "Contemplative Practice"
tags: ["uncertainty", "reflection", "patience"]
featured: false
draft: false
---

Opening paragraph introducing the clinical observation in a warm, unhurried voice...

> "Meaningful decisions rarely ripen under constant internal interrogation."

## First major reflection

Use H2 (`##`) and H3 (`###`) headings to create natural breathing room across long-form prose.

- Bullet lists for clear observations
- Numbered lists for gentle everyday practices
```

---

## 2. Creating Standalone Markdown Pages

Need a `/faq`, `/online-therapy`, `/supervision`, `/group-therapy`, `/fees`, or `/privacy-policy` page? You never need to write `.astro` code.

### File Location & URL Routing

Create a `.md` file inside `src/content/pages/`:

```text
src/content/pages/faq.md             ──▶  /faq
src/content/pages/online-therapy.md  ──▶  /online-therapy
src/content/pages/supervision.md     ──▶  /supervision
```

Nested paths are also supported (e.g., `src/content/pages/guides/first-session.md` -> `/guides/first-session`).

### Reserved Slugs

To prevent route collisions with built-in interactive pages and system endpoints, `src/lib/utils/content.ts` reserves the following slugs (`RESERVED_PAGE_SLUGS`):

| `RESERVED_PAGE_SLUGS` (`about`, `booking`, `blog`, `404`, `rss.xml`, `admin`, etc.) |
- `about` (handled by `src/pages/about.astro` + `src/data/profile.yaml`)
- `booking` (handled by `src/pages/booking.astro` + `src/data/booking.yaml`)
- `blog` (handled by `src/pages/blog/`)
- `404` (handled by `src/pages/404.astro`)
- `rss.xml` (handled by `src/pages/rss.xml.ts`)
- `admin` (handled by Decap CMS in `public/admin/index.html`)

*(Static system files like `robots.txt`, `llms.txt`, `llms-full.txt`, and `site.webmanifest` are also served directly from `src/pages/`.)*

Automated tests in `tests/content.test.ts` verify that no Markdown file in `src/content/pages/` collides with a reserved slug.

### Standalone Page Frontmatter Reference

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `title` | `string` | Yes | — | Page H1 rendered in `Libre Baskerville`. |
| `description` | `string` | No | `undefined` | Subtitle below the H1 and SEO `<meta name="description">`. |
| `overline` | `string` | No | `undefined` | Uppercase stone label above the H1 (e.g., `"Practice Information"`, `"Telehealth Guide"`). |
| `updatedDate` | `YYYY-MM-DD` | No | `undefined` | Displays `"Last updated <formatted date>"` in page metadata when set. |
| `showBackLink` | `boolean` | No | `true` | Shows `"← Back to Home"` navigation link above the page header. |
| `showTableOfContents` | `boolean` | No | `false` | Automatically builds an `"On this page"` anchor list from your Markdown `##` and `###` headings. |
| `draft` | `boolean` | No | `false` | Hides the page from static route generation when `true`. |
| `noindex` | `boolean` | No | `false` | Emits `<meta name="robots" content="noindex, nofollow">` when `true`. |
| `faq` | `Array<{ question, answer }>` | No | *(auto from `### ...?`)* | Optional structured Q&A pairs for Schema.org `FAQPage` JSON-LD (if omitted, pages with 2+ `### Question?` headings generate `FAQPage` JSON-LD automatically). |
| `cta.enabled` | `boolean` | No | `false` | Renders a sharp-edged call-to-action card below the page prose. |
| `cta.title` | `string` | No | `undefined` | Heading inside the bottom CTA card. |
| `cta.description` | `string` | No | `undefined` | Supporting copy inside the CTA card. |
| `cta.buttonLabel` | `string` | *(if `cta` set)* | — | Button label (e.g., `"Book Initial Consultation"`). |
| `cta.buttonHref` | `string` | *(if `cta` set)* | — | Target link (e.g., `"/booking?session=initial"` — note that `?session=<id>` pre-selects that session on the booking calendar!). |
| `cta.buttonVariant` | `"primary" \| "secondary" \| "ghost"` | No | `"primary"` | Visual button style. |

### Copy-Paste Standalone Page Template

```markdown
---
title: "Clinical Supervision"
description: "Individual consultation and reflective supervision for pre-licensed clinicians."
overline: "For Clinicians"
updatedDate: 2026-12-15
showBackLink: true
showTableOfContents: true
draft: false
cta:
  enabled: true
  title: "Inquire about supervision availability"
  description: "Reach out with your licensure track and current clinical setting."
  buttonLabel: "Contact Office"
  buttonHref: "/#contact"
  buttonVariant: "primary"
---

Write your page content using standard Markdown headings, blockquotes, and lists...
```

### Linking Your New Page in the Header or Footer

Once your page file is saved, add its path to `src/data/navigation.yaml`:

```yaml
header:
  links:
    - label: "Supervision"
      href: "/supervision"
      external: false
      enabled: true
```

---

## 3. Editorial & Formatting Guidelines

To preserve a calm reading flow (`DESIGN.md`):

1. **Start body headings at H2 (`##`):** The page or essay `title` from frontmatter is already rendered as the page's sole `<h1>`.
2. **Use blockquotes (`>`) sparingly:** Pull-quotes work best once per essay to highlight a quiet clinical insight rather than repeating long paragraphs.
3. **Deep-link directly to booking sessions:** Any Markdown link or page `cta.buttonHref` can point to `/booking?session=initial`, `/booking?session=individual`, or `/booking?session=couples` (matching any session `id` defined in `src/data/booking.yaml`).
