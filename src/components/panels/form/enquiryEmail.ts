/** A mailto: link with the filled-in form as the message, for when it can't be sent online. */
export function enquiryEmailLink(
  address: string,
  subject: string,
  lines: [label: string, value: string][],
): string {
  const body = lines
    .filter(([, value]) => value.trim() !== '')
    .map(([label, value]) => `${label}: ${value.trim()}`)
    .join('\r\n');
  return `${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
