import { afterEach, describe, expect, it, vi } from 'vitest';
import * as localContent from '@/content/localContent';
import { ContentValidationError, getContent } from './contentService';

describe('getContent', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads, validates and maps local content', async () => {
    const content = await getContent('common', 'en');

    expect(content.site.name).toBe('Gulf Laboratories Co. WLL');
    expect(content.footer.bottomBar.copyright).toContain(String(new Date().getFullYear()));
    expect(content.footer.bottomBar.copyright).not.toContain('{year}');
  });

  it('falls back to the default locale when a locale has no file yet', async () => {
    const content = await getContent('common', 'ar');

    expect(content.header.nav.length).toBeGreaterThan(0);
  });

  it('throws a validation error naming paths but never values', async () => {
    const secret = 'javascript:steal("token-123")';
    vi.spyOn(localContent, 'loadLocalContent').mockResolvedValue({ site: { name: secret } });

    const error = await getContent('common', 'en').catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ContentValidationError);
    expect((error as Error).message).toMatch(/Content "common" is invalid at: /);
    expect((error as Error).message).not.toContain('token-123');
  });
});
