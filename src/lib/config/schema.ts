import { z } from 'zod';

export const ButtonConfigSchema = z.object({
  label: z.string(),
  href: z.string(),
  variant: z.enum(['primary', 'secondary', 'ghost', 'destructive']).default('primary'),
  size: z.enum(['sm', 'md', 'lg']).default('md'),
  icon: z.string().optional(),
  external: z.boolean().default(false),
  enabled: z.boolean().default(true),
});

export type ButtonConfig = z.infer<typeof ButtonConfigSchema>;

export const SeoGeoConfigSchema = z.object({
  enableLlmsTxt: z.boolean().default(true),
  allowAiCrawlers: z.boolean().default(true),
  robotsDisallow: z.array(z.string()).default(['/admin/']),
  practiceType: z
    .enum(['Psychologist', 'MedicalBusiness', 'ProfessionalService', 'Physician'])
    .default('Psychologist'),
  twitterHandle: z.string().optional(),
  priceRange: z.string().optional(),
  geoRegion: z.string().optional(),
  knowsLanguage: z.array(z.string()).default(['en']),
});

export type SeoGeoConfig = z.infer<typeof SeoGeoConfigSchema>;

export const SiteConfigSchema = z.object({
  title: z.string().min(1),
  brandName: z.string().min(1),
  tagline: z.string(),
  description: z.string(),
  siteUrl: z.string().url(),
  locale: z.string().default('en-US'),
  defaultTheme: z.enum(['light', 'dark', 'system']).default('light'),
  enableThemeToggle: z.boolean().default(true),
  enableRss: z.boolean().default(true),
  ogImage: z.string().default('/images/og-default.svg'),
  copyrightNotice: z.string(),
  crisisDisclaimer: z.object({
    enabled: z.boolean().default(true),
    text: z.string(),
  }),
  themeOverrides: z
    .object({
      light: z.record(z.string()).optional(),
      dark: z.record(z.string()).optional(),
    })
    .optional(),
  seo: SeoGeoConfigSchema.default({}),
});

export type SiteConfig = z.infer<typeof SiteConfigSchema>;

export const NavLinkSchema = z.object({
  label: z.string(),
  href: z.string(),
  external: z.boolean().default(false),
  enabled: z.boolean().default(true),
});

export type NavLink = z.infer<typeof NavLinkSchema>;

export const NavigationConfigSchema = z.object({
  header: z.object({
    links: z.array(NavLinkSchema),
    ctaButton: ButtonConfigSchema,
  }),
  footer: z.object({
    links: z.array(NavLinkSchema),
    showSocialLinks: z.boolean().default(true),
  }),
});

export type NavigationConfig = z.infer<typeof NavigationConfigSchema>;

export const SocialPlatformSchema = z.enum([
  'linkedin',
  'instagram',
  'x',
  'youtube',
  'substack',
  'spotify',
  'researchgate',
  'orcid',
  'whatsapp',
  'email',
  'website',
]);

export type SocialPlatform = z.infer<typeof SocialPlatformSchema>;

export const SharePlatformSchema = z.enum(['copy', 'linkedin', 'x', 'whatsapp', 'email']);

export type SharePlatform = z.infer<typeof SharePlatformSchema>;

export const SocialProfileSchema = z.object({
  platform: SocialPlatformSchema,
  label: z.string(),
  url: z.string(),
  enabled: z.boolean().default(true),
  showInFooter: z.boolean().default(true),
  showInContact: z.boolean().default(true),
  showInAbout: z.boolean().default(true),
});

export type SocialProfile = z.infer<typeof SocialProfileSchema>;

export const SocialConfigSchema = z.object({
  email: z.string().email(),
  phone: z.string().optional(),
  location: z.string().optional(),
  profiles: z.array(SocialProfileSchema),
  shareButtons: z.object({
    enabled: z.boolean().default(true),
    title: z.string(),
    platforms: z.array(SharePlatformSchema),
  }),
});

export type SocialConfig = z.infer<typeof SocialConfigSchema>;

export const ProfileConfigSchema = z.object({
  name: z.string().min(1),
  credentialsSuffix: z.string(),
  role: z.string(),
  licenseInfo: z.string(),
  availabilityStatus: z.object({
    enabled: z.boolean().default(true),
    label: z.string(),
    tone: z.enum(['success', 'warning', 'error']).default('success'),
  }),
  avatar: z.string(),
  shortBio: z.string(),
  aboutPage: z.object({
    overline: z.string(),
    headline: z.string(),
    lead: z.string(),
    narrative: z.array(z.string()),
    ctaButtons: z.array(ButtonConfigSchema).default([]),
    approachesSection: z.object({
      enabled: z.boolean().default(true),
      title: z.string(),
      description: z.string().optional(),
      items: z.array(
        z.object({
          title: z.string(),
          description: z.string(),
          tags: z.array(z.string()).default([]),
        }),
      ),
    }),
    educationSection: z.object({
      enabled: z.boolean().default(true),
      title: z.string(),
      items: z.array(
        z.object({
          degree: z.string(),
          institution: z.string(),
          period: z.string(),
          details: z.string().optional(),
        }),
      ),
    }),
    credentialsSection: z.object({
      enabled: z.boolean().default(true),
      title: z.string(),
      items: z.array(
        z.object({
          title: z.string(),
          organization: z.string(),
          identifier: z.string().optional(),
          status: z.string().optional(),
        }),
      ),
    }),
    publicationsSection: z.object({
      enabled: z.boolean().default(true),
      title: z.string(),
      items: z.array(
        z.object({
          title: z.string(),
          venue: z.string(),
          year: z.string(),
          url: z.string().optional(),
          buttonLabel: z.string().optional(),
        }),
      ),
    }),
  }),
});

export type ProfileConfig = z.infer<typeof ProfileConfigSchema>;

export const HomeSectionKeySchema = z.enum(['hero', 'portfolio', 'essays', 'contact']);

export type HomeSectionKey = z.infer<typeof HomeSectionKeySchema>;

export const HomeConfigSchema = z.object({
  sectionOrder: z.array(HomeSectionKeySchema).default(['hero', 'portfolio', 'essays', 'contact']),
  hero: z.object({
    enabled: z.boolean().default(true),
    overline: z.string(),
    headline: z.string(),
    description: z.string(),
    buttons: z.array(ButtonConfigSchema).default([]),
    highlights: z
      .array(
        z.object({
          icon: z.string(),
          text: z.string(),
        }),
      )
      .default([]),
  }),
  portfolio: z.object({
    enabled: z.boolean().default(true),
    overline: z.string(),
    headline: z.string(),
    description: z.string().optional(),
    specialties: z
      .array(
        z.object({
          label: z.string(),
          icon: z.string().optional(),
        }),
      )
      .default([]),
    showSessionCards: z.boolean().default(true),
    featuredWorks: z.object({
      enabled: z.boolean().default(true),
      title: z.string(),
      items: z.array(
        z.object({
          title: z.string(),
          meta: z.string(),
          description: z.string(),
          button: ButtonConfigSchema.optional(),
        }),
      ),
    }),
  }),
  essays: z.object({
    enabled: z.boolean().default(true),
    overline: z.string(),
    headline: z.string(),
    description: z.string().optional(),
    maxItems: z.number().int().positive().default(3),
    viewAllButton: ButtonConfigSchema,
  }),
  contact: z.object({
    enabled: z.boolean().default(true),
    overline: z.string(),
    headline: z.string(),
    description: z.string().optional(),
    officeHours: z.string().optional(),
    buttons: z.array(ButtonConfigSchema).default([]),
    contactForm: z.object({
      enabled: z.boolean().default(true),
      provider: z.enum(['demo', 'netlify', 'formspree', 'mailto']).default('demo'),
      actionUrl: z.string().optional(),
      submitButtonLabel: z.string(),
      privacyNote: z.string().optional(),
      successMessage: z.string(),
    }),
  }),
});

export type HomeConfig = z.infer<typeof HomeConfigSchema>;

export const BookingSessionSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  shortTitle: z.string(),
  duration: z.string(),
  shortDuration: z.string(),
  price: z.number().nonnegative(),
  format: z.string(),
  description: z.string(),
  buttonLabel: z.string().default('Select Session'),
  paymentUrl: z.string().optional(),
});

export type BookingSession = z.infer<typeof BookingSessionSchema>;

export const BookingConfigSchema = z.object({
  enabled: z.boolean().default(true),
  mode: z.enum(['built_in', 'external_embed', 'external_link']).default('built_in'),
  externalUrl: z.string().optional(),
  pageTitle: z.string(),
  pageDescription: z.string(),
  timezoneLabel: z.string(),
  formatBadge: z.string(),
  currencySymbol: z.string().default('$'),
  currencyCode: z.string().default('USD'),
  defaultSessionId: z.string(),
  sessions: z.array(BookingSessionSchema).min(1),
  availability: z.object({
    availableWeekdays: z.array(z.number().min(0).max(6)),
    leadTimeDays: z.number().int().min(0).default(1),
    bookingWindowMonths: z.number().int().min(1).default(3),
    blockedDates: z.array(z.string()).default([]),
    timeSlots: z.array(z.string()).min(1),
  }),
  checkout: z.object({
    requirePaymentCard: z.boolean().default(true),
    formProvider: z.enum(['demo', 'netlify', 'formspree', 'stripe_link']).default('demo'),
    actionUrl: z.string().optional(),
    step1Title: z.string(),
    step2Title: z.string(),
    step3Title: z.string(),
    step3Subtitle: z.string(),
    confirmButtonPrefix: z.string(),
    confirmedTitle: z.string(),
    confirmedMessage: z.string(),
  }),
});

export type BookingConfig = z.infer<typeof BookingConfigSchema>;

export const UiConfigSchema = z.object({
  backToHome: z.string().default('Back to Home'),
  readEssay: z.string().default('Read essay'),
  minRead: z.string().default('min read'),
  allCategories: z.string().default('All Essays'),
  noPostsFound: z.string().default('No essays found in this category yet.'),
  shareThisEssay: z.string().default('Share this essay'),
  copyLink: z.string().default('Copy link'),
  linkCopied: z.string().default('Link copied'),
  authorBylinePrefix: z.string().default('Written by'),
  previousEssay: z.string().default('Previous Essay'),
  nextEssay: z.string().default('Next Essay'),
  tableOfContents: z.string().default('On this page'),
  lastUpdated: z.string().default('Last updated'),
  availableTimesFor: z.string().default('Available times for'),
  previousMonth: z.string().default('Previous month'),
  nextMonth: z.string().default('Next month'),
  fullNameLabel: z.string().default('Full Name'),
  fullNamePlaceholder: z.string().default('Jane Doe'),
  emailLabel: z.string().default('Email Address'),
  emailPlaceholder: z.string().default('jane@example.com'),
  notesLabel: z.string().default('Brief Notes (Optional)'),
  notesPlaceholder: z.string().default('Any scheduling preferences or accessibility needs...'),
  paymentCardLabel: z.string().default('Payment Card'),
  encryptedLabel: z.string().default('256-bit SSL Encrypted'),
  cardNumberPlaceholder: z.string().default('4242 •••• •••• 4242'),
  expiryPlaceholder: z.string().default('MM / YY'),
  cvcPlaceholder: z.string().default('CVC'),
  messageLabel: z.string().default('Message'),
  messagePlaceholder: z.string().default('How can I assist you?'),
  subjectLabel: z.string().default('Subject'),
  subjectPlaceholder: z.string().default('Consultation inquiry'),
  toggleThemeLabel: z.string().default('Toggle color theme'),
  openMenuLabel: z.string().default('Open navigation menu'),
  closeMenuLabel: z.string().default('Close navigation menu'),
  notFoundOverline: z.string().default('Error 404'),
  notFoundTitle: z.string().default('This page could not be found'),
  notFoundDescription: z
    .string()
    .default(
      'The page or essay you are looking for may have moved, or the address may have been mistyped.',
    ),
  notFoundButtonLabel: z.string().default('Return to Home'),
});

export type UiConfig = z.infer<typeof UiConfigSchema>;
