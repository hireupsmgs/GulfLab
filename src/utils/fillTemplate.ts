/**
 * Fills `{name}` placeholders from content strings, e.g.
 * fillTemplate('Rated {value} out of {max}', { value: 5, max: 5 }) → 'Rated 5 out of 5'.
 * Unknown placeholders are left as-is so missing data is visible rather than silently blank.
 */
export function fillTemplate(template: string, values: Readonly<Record<string, string | number>>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
