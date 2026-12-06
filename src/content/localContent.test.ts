import { describe, expect, it } from 'vitest';
import { ContentNotFoundError, loadLocalContent } from './localContent';
import type { ContentNamespace } from './registry';

describe('loadLocalContent', () => {
  it('loads bundled JSON for a namespace', async () => {
    await expect(loadLocalContent('common', 'en')).resolves.toMatchObject({
      site: expect.any(Object) as unknown,
    });
  });

  it('falls back to the default locale when a locale has no file', async () => {
    const [arabic, english] = await Promise.all([
      loadLocalContent('pages', 'ar'),
      loadLocalContent('pages', 'en'),
    ]);

    expect(arabic).toBe(english);
  });

  it('throws ContentNotFoundError for a namespace with no bundled file', async () => {
    const error = await loadLocalContent('missing' as ContentNamespace, 'en').catch(
      (caught: unknown) => caught,
    );

    expect(error).toBeInstanceOf(ContentNotFoundError);
    expect((error as Error).name).toBe('ContentNotFoundError');
    expect((error as Error).message).toBe('No local content for namespace "missing"');
  });
});
