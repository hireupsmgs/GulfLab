import { z } from 'zod';
import { SUPPORTED_LOCALES } from '@/config/constants';
import {
  contactItemSchema,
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

const timeOfDay = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, { error: 'must be HH:MM (24h)' });

/** Opening hours of the Doha desk, in the desk's own time zone. Days without an entry are closed. */
const deskSchema = z.object({
  open: nonEmptyText,
  closed: nonEmptyText,
  timeZone: nonEmptyText.refine(
    (zone) => {
      try {
        new Intl.DateTimeFormat('en', { timeZone: zone });
        return true;
      } catch {
        return false;
      }
    },
    { error: 'must be an IANA time zone, e.g. Asia/Qatar' },
  ),
  hours: z.array(
    z
      .object({
        day: z.enum(['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']),
        open: timeOfDay,
        close: timeOfDay,
      })
      .refine((slot) => slot.open < slot.close, { error: 'open must be before close' }),
  ),
});

const topBarSchema = z.object({
  followUs: nonEmptyText,
  customerService: z.object({
    label: nonEmptyText,
    value: nonEmptyText,
    href: linkSchema.shape.href,
  }),
  desk: deskSchema,
});

/** A header link; `menuOnly` keeps it out of the inline bar (it still shows in the site menu). */
const headerNavLinkSchema = linkSchema.extend({ menuOnly: z.boolean().optional() });

const headerSchema = z.object({
  topBar: topBarSchema,
  logo: imageSchema,
  nav: z.array(headerNavLinkSchema).min(1),
  /** Customer Login button and the download button (icon only, so `label` is its accessible name). */
  actions: z.object({ login: linkSchema, download: linkSchema }),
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
