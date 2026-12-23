import { z } from 'zod';
import type { Locale } from '@/config/constants';
import { env } from '@/config/env';
import { NotConfiguredError } from './http/errors';
import { postJson, type PostJsonOptions } from './http/httpClient';

export interface QuoteValues {
  fullName: string;
  serviceLocation: string;
  mobileNumber: string;
  email: string;
  serviceIndustry: string;
  enquiryType: string;
  comments: string;
  terms: boolean;
}

export type QuoteField = keyof QuoteValues;
export type QuoteErrorCode = 'required' | 'email' | 'phone' | 'terms';
export type QuoteErrors = Partial<Record<QuoteField, QuoteErrorCode>>;

export const EMPTY_QUOTE: QuoteValues = {
  fullName: '',
  serviceLocation: '',
  mobileNumber: '',
  email: '',
  serviceIndustry: '',
  enquiryType: '',
  comments: '',
  terms: false,
};

/** Longest accepted input per text field (also set as maxLength on the inputs). */
export const QUOTE_LIMITS = {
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

/** Error messages here are codes; the form looks up the text in the visitor's language. */
const required = z.string().trim().min(1, { error: 'required' });

/** The design marks location, email and type of enquiry with "*"; the terms must be accepted. */
const quoteSchema = z.object({
  fullName: z.string().trim().max(QUOTE_LIMITS.fullName),
  serviceLocation: required,
  mobileNumber: z
    .string()
    .trim()
    .transform(toLatinDigits)
    .refine((value) => value === '' || isPhone(value), { error: 'phone' }),
  email: required.max(QUOTE_LIMITS.email, { error: 'email' }).pipe(z.email({ error: 'email' })),
  serviceIndustry: z.string(),
  enquiryType: required,
  comments: z.string().trim().max(QUOTE_LIMITS.comments),
  terms: z.literal(true, { error: 'terms' }),
});

/** The first problem of every invalid field; an empty object when the form can be sent. */
export function validateQuote(values: QuoteValues): QuoteErrors {
  const result = quoteSchema.safeParse(values);
  if (result.success) return {};
  const errors: QuoteErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as QuoteField;
    errors[field] ??= issue.message as QuoteErrorCode;
  }
  return errors;
}

/** A random id for one enquiry; works on plain http too, unlike crypto.randomUUID(). */
export function createRequestId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export interface QuoteDetails {
  locale: Locale;
  /** The same for every attempt to send one enquiry, so the backend can ignore repeats. */
  requestId: string;
  /** Hidden field only bots fill in: the backend should drop the enquiry when it isn't empty. */
  website: string;
}

export interface SendQuoteOptions extends Partial<PostJsonOptions> {
  /** Defaults to VITE_QUOTE_API_URL. */
  url?: string;
}

/**
 * Sends a valid form to the backend (request body: docs/FORMS_AND_CHAT_API.md). Any 2xx answer
 * means it was accepted. Rejects with NotConfiguredError while there is no backend address.
 */
export async function sendQuoteRequest(
  values: QuoteValues,
  details: QuoteDetails,
  { url = env.quoteApiUrl, timeoutMs = env.apiTimeoutMs, ...http }: SendQuoteOptions = {},
): Promise<void> {
  if (!url) throw new NotConfiguredError();
  const { terms, ...fields } = quoteSchema.parse(values);
  await postJson(url, { ...fields, acceptedTerms: terms, ...details }, { ...http, timeoutMs });
}
