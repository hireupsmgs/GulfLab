import { z } from 'zod';

/**
 * Shared building blocks for content schemas. Every value from local JSON or the API is
 * validated against these before it reaches a component.
 */

export const nonEmptyText = z.string().trim().min(1, { error: 'must not be empty' });

const positiveInt = z.number().int().positive();

/** Root-relative path, but not protocol-relative ("//evil.example"). */
const SITE_PATH = /^\/(?!\/)/;
const PHONE_HREF = /^tel:\+?[\d\s()-]+$/;
const EMAIL_HREF = /^mailto:[^\s@]+@[^\s@]+$/;

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

/** Allowed link targets. Rejects javascript:, data:, http:, protocol-relative and other schemes. */
export function isSafeHref(value: string): boolean {
  return (
    SITE_PATH.test(value) ||
    value.startsWith('#') ||
    PHONE_HREF.test(value) ||
    EMAIL_HREF.test(value) ||
    isHttpsUrl(value)
  );
}

export const hrefSchema = z.string().trim().refine(isSafeHref, {
  error: 'must be a site path, #anchor, https://, tel: or mailto: link',
});

const imageSrcSchema = z
  .string()
  .trim()
  .refine((value) => SITE_PATH.test(value) || isHttpsUrl(value), {
    error: 'must be a site path or https:// URL',
  });

export const linkSchema = z.object({
  label: nonEmptyText,
  href: hrefSchema,
});

export const imageSchema = z.object({
  src: imageSrcSchema,
  /** Optional responsive candidates; `width` is the intrinsic pixel width of each file. */
  srcSet: z
    .array(z.object({ src: imageSrcSchema, width: positiveInt }))
    .min(1)
    .optional(),
  /** Required. Use "" only for purely decorative images. */
  alt: z.string(),
  /** Display size in CSS px at 1x; reserves space and prevents layout shift. */
  width: positiveInt,
  height: positiveInt,
});

export const CONTACT_TYPES = ['phone', 'fax', 'email', 'website', 'whatsapp'] as const;

export const contactItemSchema = z.object({
  type: z.enum(CONTACT_TYPES),
  /** Accessible name for the item, e.g. "Phone"; may also be shown visually. */
  label: nonEmptyText,
  value: nonEmptyText,
  href: hrefSchema.optional(),
});

export const SOCIAL_NETWORKS = ['linkedin'] as const;

export const socialLinkSchema = z.object({
  network: z.enum(SOCIAL_NETWORKS),
  label: nonEmptyText,
  href: hrefSchema,
});
