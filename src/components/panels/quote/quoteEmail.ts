import { enquiryEmailLink } from '@/components/panels/form/enquiryEmail';
import type { QuoteValues } from '@/services/quoteService';
import type { ToolsContent } from '@/types/content';

/** A mailto: link with the filled-in form as the message, for when it can't be sent online. */
export function quoteEmailLink(
  address: string,
  values: QuoteValues,
  text: ToolsContent['quote'],
): string {
  const labelOf = (options: { id: string; label: string }[], id: string) =>
    options.find((option) => option.id === id)?.label ?? '';
  const { fields } = text;
  return enquiryEmailLink(address, text.emailSubject, [
    [fields.fullName, values.fullName],
    [fields.serviceLocation, labelOf(text.serviceLocations, values.serviceLocation)],
    [fields.mobileNumber, values.mobileNumber],
    [fields.email, values.email],
    [fields.serviceIndustry, labelOf(text.serviceIndustries, values.serviceIndustry)],
    [fields.enquiryType, labelOf(text.enquiryTypes, values.enquiryType)],
    [fields.comments, values.comments],
  ]);
}
