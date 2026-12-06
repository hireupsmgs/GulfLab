import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadLocalContent } from '@/content/localContent';
import type { CommonContentDto } from '@/types/content';
import { getContent, type GetContentOptions } from './contentService';

const API = 'https://api.example.com/v1';
const LOCAL_NAME = 'Gulf Laboratories Co. WLL';
const API_NAME = 'Gulf Laboratories (from API)';

/** Valid `common` content as the API would send it (local file with a recognisable name). */
async function apiCommon() {
  const local = (await loadLocalContent('common', 'en')) as CommonContentDto;
  const copy = structuredClone(local);
  copy.site.name = API_NAME;
  return copy;
}

/** The URL a fetch stub was called with, whatever form it came in. */
const urlOf = (input: RequestInfo | URL) =>
  typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function options(
  fetchImpl: typeof fetch,
  extra: Partial<GetContentOptions> = {},
): GetContentOptions {
  return { apiBaseUrl: API, timeoutMs: 1_000, http: { fetchImpl, baseDelayMs: 1 }, ...extra };
}

describe('getContent with an API configured', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('uses only local JSON when no API base URL is set', async () => {
    const fetchImpl = vi.fn<typeof fetch>();

    const content = await getContent('common', 'en', {
      ...options(fetchImpl),
      apiBaseUrl: undefined,
    });

    expect(content.site.name).toBe(LOCAL_NAME);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('serves validated, mapped content from the API', async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(json(await apiCommon()));

    const content = await getContent('common', 'en', options(fetchImpl));

    expect(content.site.name).toBe(API_NAME);
    expect(content.footer.bottomBar.copyright).not.toContain('{year}'); // mapper ran
    expect(fetchImpl).toHaveBeenCalledWith(`${API}/content/en/common`, expect.anything());
  });

  it('falls back to local JSON when the API sends invalid or unsafe content', async () => {
    const tampered = await apiCommon();
    tampered.header.nav = [
      { label: 'Home', href: 'javascript:alert(1)' },
      ...tampered.header.nav.slice(1),
    ];
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(json(tampered));

    const content = await getContent('common', 'en', options(fetchImpl));

    expect(content.site.name).toBe(LOCAL_NAME);
    expect(console.warn).toHaveBeenCalledWith(expect.stringMatching(/ContentValidationError/));
  });

  it('falls back to local JSON when the API is down (after retrying)', async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 503 }));

    const content = await getContent('common', 'en', options(fetchImpl));

    expect(content.site.name).toBe(LOCAL_NAME);
    expect(fetchImpl).toHaveBeenCalledTimes(3);
  });

  it('falls back to local JSON when the API is too slow', async () => {
    const hanging: typeof fetch = (_url, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          reject(init.signal?.reason as Error);
        });
      });

    const content = await getContent('common', 'en', options(hanging, { timeoutMs: 20 }));

    expect(content.site.name).toBe(LOCAL_NAME);
    expect(console.warn).toHaveBeenCalledWith(expect.stringMatching(/TimeoutError/));
  });

  it('asks the API for the default locale when a locale is missing (404)', async () => {
    const body = await apiCommon();
    const fetchImpl = vi.fn<typeof fetch>((url) =>
      Promise.resolve(
        urlOf(url).includes('/content/ar/') ? new Response(null, { status: 404 }) : json(body),
      ),
    );

    const content = await getContent('common', 'ar', options(fetchImpl));

    expect(content.site.name).toBe(API_NAME);
    expect(fetchImpl.mock.calls.map(([url]) => urlOf(url))).toEqual([
      `${API}/content/ar/common`,
      `${API}/content/en/common`,
    ]);
  });

  it('rejects (no fallback) when the request is cancelled', async () => {
    const controller = new AbortController();
    const hanging: typeof fetch = (_url, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          reject(init.signal?.reason as Error);
        });
      });
    const request = getContent('common', 'en', options(hanging, { signal: controller.signal }));

    controller.abort();

    await expect(request).rejects.toMatchObject({ name: 'AbortError' });
  });
});
