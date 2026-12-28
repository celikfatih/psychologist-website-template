import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    category: z.string().default('Reflections'),
    tags: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
    noindex: z.boolean().default(false),
    readingTimeMinutes: z.number().optional(),
    ogImage: z.string().optional(),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    overline: z.string().optional(),
    updatedDate: z.coerce.date().optional(),
    showBackLink: z.boolean().default(true),
    showTableOfContents: z.boolean().default(false),
    draft: z.boolean().default(false),
    noindex: z.boolean().default(false),
    faq: z
      .array(
        z.object({
          question: z.string(),
          answer: z.string(),
        }),
      )
      .optional(),
    cta: z
      .object({
        enabled: z.boolean().default(false),
        title: z.string().optional(),
        description: z.string().optional(),
        buttonLabel: z.string(),
        buttonHref: z.string(),
        buttonVariant: z.enum(['primary', 'secondary', 'ghost']).default('primary'),
      })
      .optional(),
  }),
});

export const collections = { blog, pages };
