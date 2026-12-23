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
  const lines: [string, string][] = [
    [fields.fullName, values.fullName],
    [fields.serviceLocation, labelOf(text.serviceLocations, values.serviceLocation)],
    [fields.mobileNumber, values.mobileNumber],
    [fields.email, values.email],
    [fields.serviceIndustry, labelOf(text.serviceIndustries, values.serviceIndustry)],
    [fields.enquiryType, labelOf(text.enquiryTypes, values.enquiryType)],
    [fields.comments, values.comments],
  ];
  const body = lines
    .filter(([, value]) => value.trim() !== '')
    .map(([label, value]) => `${label}: ${value.trim()}`)
    .join('\r\n');
  return `${address}?subject=${encodeURIComponent(text.emailSubject)}&body=${encodeURIComponent(body)}`;
}
