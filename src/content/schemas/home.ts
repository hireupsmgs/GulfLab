import { z } from 'zod';
import { imageSchema, linkSchema, nonEmptyText } from './primitives';

/**
 * Home page content, one object per section, in page order.
 *
 * `status: "draft"` on a section = placeholder copy (e.g. the design's dummy testimonials):
 * shown in development, hidden in production until real content replaces it. Production builds
 * strip draft sections from the bundle entirely (vite/stripDraftContent.ts), and an API may omit
 * them, so these sections are optional.
 * `reviewPending: true` on an item = copy drafted by the dev team that the client should
 * confirm; it stays visible.
 */

const statusSchema = z.enum(['published', 'draft']).default('published');

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_RATING = 5;

const headingSchema = z.object({
  eyebrow: nonEmptyText.optional(),
  title: nonEmptyText,
  description: nonEmptyText.optional(),
});

const heroSchema = z.object({
  title: nonEmptyText,
  intro: nonEmptyText,
  image: imageSchema,
  ai: z.object({
    placeholder: nonEmptyText,
    note: nonEmptyText,
    suggestions: z.array(linkSchema).min(1),
  }),
});

const newsSchema = z.object({
  label: nonEmptyText,
  tag: nonEmptyText,
  /** e.g. "{date} | Company: {source}"; {date} is formatted for the visitor's locale. */
  metaTemplate: nonEmptyText,
  /** Accessible name of each card's arrow link, e.g. "Read more: {title}". */
  readMoreTemplate: nonEmptyText.refine((value) => value.includes('{title}'), {
    error: 'must contain {title}',
  }),
  items: z
    .array(
      z.object({
        id: nonEmptyText,
        title: nonEmptyText,
        date: z.string().regex(ISO_DATE, { error: 'must be YYYY-MM-DD' }),
        source: nonEmptyText,
        href: linkSchema.shape.href,
      }),
    )
    .min(1),
});

const splitSchema = headingSchema.extend({
  paragraphs: z.array(nonEmptyText).min(1),
  link: linkSchema,
  image: imageSchema,
});

const servicesSchema = headingSchema.extend({
  tabsLabel: nonEmptyText,
  moreLabel: nonEmptyText,
  items: z
    .array(
      z.object({
        id: nonEmptyText,
        label: nonEmptyText,
        description: nonEmptyText,
        href: linkSchema.shape.href,
        image: imageSchema,
        reviewPending: z.boolean().optional(),
      }),
    )
    .min(1),
});

const featureListSchema = headingSchema.extend({
  items: z
    .array(
      z.object({
        id: nonEmptyText,
        title: nonEmptyText,
        description: nonEmptyText,
        icon: imageSchema,
      }),
    )
    .min(1),
});

const testimonialsSchema = headingSchema.extend({
  status: statusSchema,
  carouselLabel: nonEmptyText,
  items: z
    .array(
      z.object({
        id: nonEmptyText,
        rating: z.number().int().min(1).max(MAX_RATING),
        heading: nonEmptyText,
        quote: nonEmptyText,
        name: nonEmptyText,
        subtitle: nonEmptyText,
        avatar: imageSchema,
      }),
    )
    .min(1),
});

const faqSchema = headingSchema.extend({
  status: statusSchema,
  items: z
    .array(z.object({ id: nonEmptyText, question: nonEmptyText, answer: nonEmptyText }))
    .min(1),
});

const ctaSchema = z.object({
  title: nonEmptyText,
  description: nonEmptyText,
  link: linkSchema,
});

export const homeContentSchema = z.object({
  hero: heroSchema,
  news: newsSchema,
  about: splitSchema,
  services: servicesSchema,
  values: featureListSchema,
  whyChoose: featureListSchema,
  commitment: splitSchema,
  testimonials: testimonialsSchema.optional(),
  faq: faqSchema.optional(),
  cta: ctaSchema,
});
