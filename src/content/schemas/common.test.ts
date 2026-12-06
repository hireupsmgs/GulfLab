import { describe, expect, it } from 'vitest';
import { loadLocalContent } from '@/content/localContent';
import { commonContentSchema } from './common';

describe('commonContentSchema', () => {
  it('accepts the English seed content', async () => {
    const seed = await loadLocalContent('common', 'en');
    const result = commonContentSchema.safeParse(seed);

    expect(result.error?.issues ?? []).toEqual([]);
  });

  it('rejects an unsafe link anywhere in the navigation', async () => {
    const seed = (await loadLocalContent('common', 'en')) as {
      header: { nav: { label: string; href: string }[] };
    };
    const tampered = structuredClone(seed);
    tampered.header.nav[0] = { label: 'Home', href: 'javascript:alert(1)' };

    const result = commonContentSchema.safeParse(tampered);

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['header', 'nav', 0, 'href']);
  });
});
