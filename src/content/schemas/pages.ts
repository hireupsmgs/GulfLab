import { z } from 'zod';
import { linkSchema, nonEmptyText } from './primitives';

/** Search engines show roughly this many characters of a meta description. */
const META_DESCRIPTION_MAX = 160;

const pageMetaSchema = z.object({
  /** Browser tab / search result title (the template adds the site name). */
  title: nonEmptyText,
  description: nonEmptyText.max(META_DESCRIPTION_MAX),
  /** Visible <h1>. */
  heading: nonEmptyText,
});

/** Per-route titles, meta descriptions and headings, plus the shared placeholder copy. */
export const pagesContentSchema = z.object({
  /** e.g. "{title} | Gulf Laboratories"; the home page uses the site name alone. */
  titleTemplate: nonEmptyText.refine((value) => value.includes('{title}'), {
    error: 'must contain {title}',
  }),
  routes: z.record(z.string(), pageMetaSchema),
  placeholder: z.object({
    message: nonEmptyText,
    links: z.array(linkSchema).min(1),
  }),
});
