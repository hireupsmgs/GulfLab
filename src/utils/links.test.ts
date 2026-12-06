import { describe, expect, it } from 'vitest';
import { isExternalHref } from './links';

const SITE = 'https://gulflaboratories.com';

describe('isExternalHref', () => {
  it.each([
    ['https://www.mannai.com', true],
    ['https://gulflaboratories.com/news', false],
    ['/drilling', false],
    ['#main', false],
    ['tel:+97444076187', false],
    ['mailto:info@mannai.com.qa', false],
    ['http://example.com', false],
    ['https://', false], // malformed: URL() throws, treated as not external
  ])('%s → %s', (href, expected) => {
    expect(isExternalHref(href, SITE)).toBe(expected);
  });
});
