import { z } from 'zod';
import {
  API_TIMEOUT_MS,
  DEFAULT_LOCALE,
  LOCAL_DEV_HOSTNAMES,
  SUPPORTED_LOCALES,
  type Locale,
} from './constants';

/*
 * Don't let Zod probe for `new Function` (its optional JIT): our CSP forbids eval, so the probe
 * is blocked anyway and only logs a CSP issue in the browser. Set here because env.ts is the
 * first module to validate anything.
 */
z.config({ jitless: true });

/** Treat empty strings from .env files as "not set". */
const emptyToUndefined = (value: unknown): unknown => (value === '' ? undefined : value);

/** https:// anywhere, or http:// only for local development hosts. */
const isAllowedUrl = (value: string): boolean => {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:') return true;
    return url.protocol === 'http:' && LOCAL_DEV_HOSTNAMES.includes(url.hostname);
  } catch {
    return false;
  }
};

const urlSchema = z
  .string()
  .trim()
  .refine(isAllowedUrl, {
    error: 'must be an https:// URL (http:// is allowed only for localhost)',
  })
  .transform((value) => value.replace(/\/+$/, ''));

const envSchema = z.object({
  VITE_API_BASE_URL: z.preprocess(emptyToUndefined, urlSchema.optional()),
  VITE_API_TIMEOUT_MS: z.preprocess(
    emptyToUndefined,
    z.coerce
      .number({ error: 'must be a number' })
      .int({ error: 'must be a whole number' })
      .min(API_TIMEOUT_MS.MIN, { error: `must be at least ${String(API_TIMEOUT_MS.MIN)}` })
      .max(API_TIMEOUT_MS.MAX, { error: `must be at most ${String(API_TIMEOUT_MS.MAX)}` })
      .default(API_TIMEOUT_MS.DEFAULT),
  ),
  VITE_DEFAULT_LOCALE: z.preprocess(
    emptyToUndefined,
    z
      .enum(SUPPORTED_LOCALES, { error: `must be one of: ${SUPPORTED_LOCALES.join(', ')}` })
      .default(DEFAULT_LOCALE),
  ),
  VITE_QUOTE_API_URL: z.preprocess(emptyToUndefined, urlSchema.optional()),
  VITE_CONTACT_API_URL: z.preprocess(emptyToUndefined, urlSchema.optional()),
  VITE_CHAT_API_URL: z.preprocess(emptyToUndefined, urlSchema.optional()),
  VITE_SITE_URL: z.preprocess(emptyToUndefined, urlSchema.optional()),
});

export interface AppEnv {
  /** Content API base URL without trailing slash; undefined means "use local JSON". */
  readonly apiBaseUrl: string | undefined;
  /** Full URL that receives "Request a quote" submissions; undefined = not connected yet. */
  readonly quoteApiUrl: string | undefined;
  /** Full URL that receives "Contact with us" messages; undefined = not connected yet. */
  readonly contactApiUrl: string | undefined;
  /** Full URL of the chat assistant; undefined = not connected yet. */
  readonly chatApiUrl: string | undefined;
  readonly apiTimeoutMs: number;
  readonly defaultLocale: Locale;
  readonly siteUrl: string | undefined;
}

/**
 * Validates raw env values. Error messages name the variable and the rule only,
 * never the supplied value, so nothing sensitive can leak into logs.
 */
export function parseEnv(raw: Record<string, unknown>): AppEnv {
  const result = envSchema.safeParse(raw);

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.')} ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }

  const data = result.data;
  return Object.freeze({
    apiBaseUrl: data.VITE_API_BASE_URL,
    quoteApiUrl: data.VITE_QUOTE_API_URL,
    contactApiUrl: data.VITE_CONTACT_API_URL,
    chatApiUrl: data.VITE_CHAT_API_URL,
    apiTimeoutMs: data.VITE_API_TIMEOUT_MS,
    defaultLocale: data.VITE_DEFAULT_LOCALE,
    siteUrl: data.VITE_SITE_URL,
  });
}

export const env: AppEnv = parseEnv(import.meta.env);
