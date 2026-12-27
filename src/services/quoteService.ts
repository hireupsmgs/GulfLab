import { z } from 'zod';
import { env } from '@/config/env';
import {
  findErrors,
  personFields,
  postEnquiry,
  requiredText,
  type EnquiryDetails,
  type EnquiryErrors,
  type SendEnquiryOptions,
} from './enquiry';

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

/** The design marks location, email and type of enquiry with "*"; the terms must be accepted. */
const quoteSchema = z.object({
  ...personFields,
  serviceLocation: requiredText,
  serviceIndustry: z.string(),
  enquiryType: requiredText,
});

export const validateQuote = (values: QuoteValues): EnquiryErrors<QuoteValues> =>
  findErrors(quoteSchema, values);

/** Sends a valid quote form to VITE_QUOTE_API_URL. */
export async function sendQuoteRequest(
  values: QuoteValues,
  details: EnquiryDetails,
  options: SendEnquiryOptions = {},
): Promise<void> {
  await postEnquiry(quoteSchema.parse(values), details, { url: env.quoteApiUrl, ...options });
}
