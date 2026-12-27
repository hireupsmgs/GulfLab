import { z } from 'zod';
import type { Locale } from '@/config/constants';
import { env } from '@/config/env';
import { NotConfiguredError } from './http/errors';
import { postJson, type PostJsonOptions } from './http/httpClient';

/** What the "Request a quote" and "Contact with us" forms have in common. */

/** Error messages in the schemas are codes; the form looks up the text in the visitor's language. */
export type EnquiryErrorCode = 'required' | 'email' | 'phone' | 'terms';
export type EnquiryErrors<Values> = Partial<Record<keyof Values, EnquiryErrorCode>>;

/** Longest accepted input per text field (also set as maxLength on the inputs). */
export const ENQUIRY_LIMITS = {
  fullName: 100,
  mobileNumber: 25,
  email: 254,
  comments: 2000,
} as const;

const ARABIC_ZERO = 0x0660;

/** Arabic-Indic digits (٠–٩) typed on an Arabic keyboard, as 0–9. */
const toLatinDigits = (value: string) =>
  value.replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - ARABIC_ZERO));

/** 7–15 digits (the international maximum), optionally with +, spaces, dots, dashes, brackets. */
function isPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '').length;
  return /^\+?[\d\s().-]+$/.test(value) && digits >= 7 && digits <= 15;
}

export const requiredText = z.string().trim().min(1, { error: 'required' });

/** The fields both forms ask for. The design marks only the email with "*". */
export const personFields = {
  fullName: z.string().trim().max(ENQUIRY_LIMITS.fullName),
  mobileNumber: z
    .string()
    .trim()
    .transform(toLatinDigits)
    .refine((value) => value === '' || isPhone(value), { error: 'phone' }),
  email: requiredText
    .max(ENQUIRY_LIMITS.email, { error: 'email' })
    .pipe(z.email({ error: 'email' })),
  comments: z.string().trim().max(ENQUIRY_LIMITS.comments),
  terms: z.literal(true, { error: 'terms' }),
};

/** The first problem of every invalid field; an empty object when the form can be sent. */
export function findErrors<Values>(schema: z.ZodType, values: Values): EnquiryErrors<Values> {
  const result = schema.safeParse(values);
  if (result.success) return {};
  const errors: EnquiryErrors<Values> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof Values;
    errors[field] ??= issue.message as EnquiryErrorCode;
  }
  return errors;
}

/** A random id for one enquiry; works on plain http too, unlike crypto.randomUUID(). */
export function createRequestId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export interface EnquiryDetails {
  locale: Locale;
  /** The same for every attempt to send one enquiry, so the backend can ignore repeats. */
  requestId: string;
  /** Hidden field only bots fill in: the backend should drop the enquiry when it isn't empty. */
  website: string;
}

export interface SendEnquiryOptions extends Partial<PostJsonOptions> {
  /** Defaults to the form's own VITE_…_API_URL. */
  url?: string;
}

/**
 * Sends checked fields to the backend (request bodies: docs/FORMS_AND_CHAT_API.md). Any 2xx
 * answer means they were accepted. Rejects with NotConfiguredError while there is no address.
 */
export async function postEnquiry(
  { terms, ...fields }: Record<string, unknown>,
  details: EnquiryDetails,
  { url, timeoutMs = env.apiTimeoutMs, ...http }: SendEnquiryOptions,
): Promise<void> {
  if (!url) throw new NotConfiguredError();
  await postJson(url, { ...fields, acceptedTerms: terms, ...details }, { ...http, timeoutMs });
}
