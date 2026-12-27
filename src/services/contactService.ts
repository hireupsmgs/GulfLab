import { z } from 'zod';
import { env } from '@/config/env';
import {
  findErrors,
  personFields,
  postEnquiry,
  type EnquiryDetails,
  type EnquiryErrors,
  type SendEnquiryOptions,
} from './enquiry';

export interface ContactValues {
  fullName: string;
  email: string;
  mobileNumber: string;
  comments: string;
  terms: boolean;
}

export const EMPTY_CONTACT: ContactValues = {
  fullName: '',
  email: '',
  mobileNumber: '',
  comments: '',
  terms: false,
};

/** The design marks only the email with "*"; the terms must be accepted. */
const contactSchema = z.object(personFields);

export const validateContact = (values: ContactValues): EnquiryErrors<ContactValues> =>
  findErrors(contactSchema, values);

/** Sends a valid contact form to VITE_CONTACT_API_URL. */
export async function sendContactMessage(
  values: ContactValues,
  details: EnquiryDetails,
  options: SendEnquiryOptions = {},
): Promise<void> {
  await postEnquiry(contactSchema.parse(values), details, { url: env.contactApiUrl, ...options });
}
