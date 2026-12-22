import { z } from 'zod';
import { SUPPORTED_LOCALES } from '@/config/constants';
import {
  contactItemSchema,
  hrefSchema,
  imageSchema,
  linkSchema,
  nonEmptyText,
  socialLinkSchema,
} from './primitives';

/** Site-wide content: header, footer, accessibility labels, UI states and the 404 page. */

const a11ySchema = z.object({
  skipToContent: nonEmptyText,
  homeLink: nonEmptyText,
  primaryNav: nonEmptyText,
  menu: nonEmptyText,
  footerNav: nonEmptyText,
  openMenu: nonEmptyText,
  closeMenu: nonEmptyText,
  opensInNewTab: nonEmptyText,
  /** Template: {value} and {max} are filled in, e.g. "Rated {value} out of {max}". */
  ratingLabel: nonEmptyText.refine((value) => value.includes('{value}'), {
    error: 'must contain {value}',
  }),
  /** Name of a carousel's page-dot group. */
  carouselPagination: nonEmptyText,
  /** Template for each page dot: {page} and {total} are filled in. */
  carouselPage: nonEmptyText.refine((value) => value.includes('{page}'), {
    error: 'must contain {page}',
  }),
});

const topBarSchema = z.object({
  address: z.object({ label: nonEmptyText, value: nonEmptyText, href: hrefSchema }),
  /** Phone, fax and WhatsApp, in the order shown. */
  contacts: z.array(contactItemSchema).min(1),
});

/** Icons of the Activity mega menu (Figma Material Symbols, in public/images/gl-activity-*.svg). */
export const NAV_ICONS = ['stacks', 'engineering', 'science', 'remove-selection'] as const;

/** A dropdown link; the description and icon show in the Activity mega menu. */
const headerNavChildSchema = linkSchema.extend({
  description: nonEmptyText.optional(),
  icon: z.enum(NAV_ICONS).optional(),
});

/** The mega menu's yellow feature card. */
const headerNavFeatureSchema = z.object({
  badge: nonEmptyText.optional(),
  title: nonEmptyText,
  description: nonEmptyText,
  link: linkSchema,
});

const headerNavItemSchema = z.union([
  linkSchema,
  /**
   * A dropdown (e.g. "Activity"): the label opens its links. With a `feature` card it is the
   * design's mega menu (feature card + a grid of described links); without, a plain list.
   */
  z.object({
    label: nonEmptyText,
    children: z.array(headerNavChildSchema).min(1),
    feature: headerNavFeatureSchema.optional(),
  }),
]);

const headerSchema = z.object({
  topBar: topBarSchema,
  logo: imageSchema,
  /** The inline desktop navigation (from 1280px). */
  primary: z.array(headerNavItemSchema).min(1),
  /** "Log in" dropdown. */
  login: z.object({ label: nonEmptyText, items: z.array(linkSchema).min(1) }),
  search: z.object({
    label: nonEmptyText,
    placeholder: nonEmptyText,
    /** Shown when nothing matches; {query} is replaced with what the visitor typed. */
    empty: nonEmptyText.refine((value) => value.includes('{query}'), {
      error: 'must contain {query}',
    }),
    close: nonEmptyText,
  }),
  quote: linkSchema,
  /** Customer Login and the company profile download, listed in the site menu. */
  actions: z.object({ login: linkSchema, download: linkSchema }),
  /** Every page, for the site menu (below 1280px) and site search. */
  nav: z.array(linkSchema).min(1),
  language: z.object({
    label: nonEmptyText,
    comingSoon: nonEmptyText,
    options: z
      .array(
        z.object({
          locale: z.enum(SUPPORTED_LOCALES),
          label: nonEmptyText,
          available: z.boolean(),
        }),
      )
      .min(1),
  }),
});

const footerSchema = z.object({
  logo: imageSchema,
  description: nonEmptyText,
  social: z.object({ title: nonEmptyText, links: z.array(socialLinkSchema) }),
  columns: z.array(z.object({ title: nonEmptyText, links: z.array(linkSchema).min(1) })).min(1),
  location: z.object({
    title: nonEmptyText,
    address: nonEmptyText,
    directions: linkSchema,
  }),
  contact: z.object({ title: nonEmptyText, items: z.array(contactItemSchema).min(1) }),
  parent: z.object({ title: nonEmptyText, items: z.array(contactItemSchema).min(1) }),
  backToTop: nonEmptyText,
  watermark: nonEmptyText,
  bottomBar: z.object({
    /** `{year}` is replaced with the current year by the mapper. */
    copyright: nonEmptyText,
    usefulLinksLabel: nonEmptyText,
    usefulLinks: z.array(linkSchema),
    credit: linkSchema,
    poweredBy: z.object({ label: nonEmptyText, logo: imageSchema, href: linkSchema.shape.href }),
  }),
});

const statesSchema = z.object({
  loading: nonEmptyText,
  errorTitle: nonEmptyText,
  error: nonEmptyText,
  retry: nonEmptyText,
  empty: nonEmptyText,
});

const notFoundSchema = z.object({
  title: nonEmptyText,
  message: nonEmptyText,
  cta: linkSchema,
});

export const commonContentSchema = z.object({
  site: z.object({ name: nonEmptyText, shortName: nonEmptyText }),
  a11y: a11ySchema,
  header: headerSchema,
  footer: footerSchema,
  states: statesSchema,
  notFound: notFoundSchema,
});
