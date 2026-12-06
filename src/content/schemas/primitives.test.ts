import { describe, expect, it } from 'vitest';
import { imageSchema, isSafeHref } from './primitives';

describe('isSafeHref', () => {
  it.each([
    '/',
    '/ground-investigation',
    '#main',
    'https://www.mannai.com',
    'tel:+97444076187',
    'mailto:info@mannai.com.qa',
  ])('allows %s', (href) => {
    expect(isSafeHref(href)).toBe(true);
  });

  it.each([
    'javascript:alert(1)',
    'JavaScript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'http://insecure.example.com',
    '//evil.example.com',
    'ftp://files.example.com',
    'tel:alert(1)',
    'relative/path',
    '',
  ])('rejects %s', (href) => {
    expect(isSafeHref(href)).toBe(false);
  });
});

describe('imageSchema', () => {
  const valid = { src: '/images/logo.webp', alt: 'Logo', width: 100, height: 20 };

  it('accepts a valid image and an empty alt for decorative images', () => {
    expect(imageSchema.safeParse(valid).success).toBe(true);
    expect(imageSchema.safeParse({ ...valid, alt: '' }).success).toBe(true);
  });

  it('requires alt text and dimensions', () => {
    const withoutAlt: Partial<typeof valid> = { ...valid };
    delete withoutAlt.alt;
    expect(imageSchema.safeParse(withoutAlt).success).toBe(false);
    expect(imageSchema.safeParse({ ...valid, width: 0 }).success).toBe(false);
  });

  it('rejects non-https and protocol-relative image sources', () => {
    expect(imageSchema.safeParse({ ...valid, src: 'http://cdn.example.com/a.webp' }).success).toBe(
      false,
    );
    expect(imageSchema.safeParse({ ...valid, src: '//cdn.example.com/a.webp' }).success).toBe(
      false,
    );
  });
});
