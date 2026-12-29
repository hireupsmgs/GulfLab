import { z } from 'zod';
import { imageSchema, nonEmptyText } from './primitives';

/** Text of the search page, the "Request a quote" and "Contact with us" forms and the chat. */

const withToken = (token: string) =>
  nonEmptyText.refine((value) => value.includes(token), { error: `must contain ${token}` });

/** `id` is sent to the backend and is the same in every language; `label` is shown. */
const optionsSchema = z.array(z.object({ id: nonEmptyText, label: nonEmptyText })).min(1);

const searchSchema = z.object({
  placeholder: nonEmptyText,
  submit: nonEmptyText,
  clear: nonEmptyText,
  close: nonEmptyText,
  voice: nonEmptyText,
  sortLabel: nonEmptyText,
  byRelevance: nonEmptyText,
  byDate: nonEmptyText,
  countTemplate: withToken('{count}'),
  emptyTemplate: withToken('{query}'),
  emptyHint: nonEmptyText,
  askChat: nonEmptyText,
  types: z.object({
    page: nonEmptyText,
    service: nonEmptyText,
    news: nonEmptyText,
    award: nonEmptyText,
  }),
  watermark: nonEmptyText,
});

/** Text around the fields of the quote and contact forms. */
const enquiryText = {
  close: nonEmptyText,
  typeHere: nonEmptyText,
  terms: nonEmptyText,
  privacyLead: nonEmptyText,
  privacyLabel: nonEmptyText,
  submit: nonEmptyText,
  sending: nonEmptyText,
  cancel: nonEmptyText,
  errors: z.object({
    required: nonEmptyText,
    email: nonEmptyText,
    phone: nonEmptyText,
    terms: nonEmptyText,
  }),
  success: z.object({ title: nonEmptyText, message: nonEmptyText, done: nonEmptyText }),
  failure: nonEmptyText,
  /** Shown while the form's API address is not set. */
  unavailable: nonEmptyText,
  emailCta: nonEmptyText,
  emailSubject: nonEmptyText,
};

export const enquiryTextSchema = z.object(enquiryText);

const quoteSchema = z.object({
  ...enquiryText,
  titleLead: nonEmptyText,
  titleAccent: nonEmptyText,
  heading: nonEmptyText,
  image: imageSchema,
  fields: z.object({
    fullName: nonEmptyText,
    serviceLocation: nonEmptyText,
    mobileNumber: nonEmptyText,
    email: nonEmptyText,
    serviceIndustry: nonEmptyText,
    enquiryType: nonEmptyText,
    comments: nonEmptyText,
  }),
  select: nonEmptyText,
  serviceLocations: optionsSchema,
  serviceIndustries: optionsSchema,
  enquiryTypes: optionsSchema,
});

const contactSchema = z.object({
  ...enquiryText,
  title: nonEmptyText,
  fields: z.object({
    fullName: nonEmptyText,
    email: nonEmptyText,
    mobileNumber: nonEmptyText,
    comments: nonEmptyText,
  }),
});

const chatSchema = z.object({
  title: nonEmptyText,
  close: nonEmptyText,
  toggleSidebar: nonEmptyText,
  newConversation: nonEmptyText,
  domainsLabel: nonEmptyText,
  /** Shows the domains after the first few, and hides them again. */
  domainsMore: nonEmptyText,
  domainsLess: nonEmptyText,
  /** The first option means "no filter". */
  domains: optionsSchema,
  suggestionsLabel: nonEmptyText,
  suggestions: z.array(
    z.object({
      id: nonEmptyText,
      icon: z.enum(['shield', 'engineering', 'stacks', 'schedule']),
      title: nonEmptyText,
      subtitle: nonEmptyText,
    }),
  ),
  review: z.object({ title: nonEmptyText, text: nonEmptyText, cta: nonEmptyText }),
  watermark: nonEmptyText,
  headingLead: nonEmptyText,
  headingAccent: nonEmptyText,
  /** One sentence in pieces; `strong` pieces are bold. Spaces at the ends matter. */
  intro: z.array(z.object({ text: z.string().min(1), strong: z.boolean().optional() })).min(1),
  placeholder: nonEmptyText,
  inputLabel: nonEmptyText,
  voice: nonEmptyText,
  attach: nonEmptyText,
  enhance: nonEmptyText,
  send: nonEmptyText,
  disclaimer: nonEmptyText,
  log: nonEmptyText,
  you: nonEmptyText,
  assistant: nonEmptyText,
  typing: nonEmptyText,
  failure: nonEmptyText,
  retry: nonEmptyText,
  /** Shown while VITE_CHAT_API_URL is not set. */
  unavailable: nonEmptyText,
});

export const toolsContentSchema = z.object({
  search: searchSchema,
  quote: quoteSchema,
  contact: contactSchema,
  chat: chatSchema,
  /** Note on controls that are drawn in the design but have no service behind them yet. */
  comingSoon: nonEmptyText,
});
