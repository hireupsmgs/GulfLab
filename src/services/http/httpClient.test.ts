import { describe, expect, it, vi } from 'vitest';
import { contentEndpoint } from '@/config/endpoints';
import { HttpError, InvalidResponseError, NetworkError, TimeoutError } from './errors';
import { getJson } from './httpClient';

const URL = 'https://api.example.com/content/en/common';
const FAST = { timeoutMs: 1_000, baseDelayMs: 1 };

function jsonResponse(body: unknown, init: ResponseInit = {}) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    ...init,
  });
}

/** A fetch that never answers until its signal aborts (simulates a hung server). */
function hangingFetch(): typeof fetch {
  return (_input, init) =>
    new Promise((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => {
        reject(init.signal?.reason as Error);
      });
    });
}

describe('getJson', () => {
  it('returns parsed JSON, sends no credentials and asks for JSON', async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({ ok: true }));

    await expect(getJson(URL, { ...FAST, fetchImpl })).resolves.toEqual({ ok: true });
    const [, init] = fetchImpl.mock.calls[0] ?? [];
    expect(init?.credentials).toBe('omit');
    expect(init?.headers).toEqual({ Accept: 'application/json' });
  });

  it.each([500, 503, 408])('retries a transient %i and then succeeds', async (status) => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status }))
      .mockResolvedValueOnce(jsonResponse({ ok: true }));

    await expect(getJson(URL, { ...FAST, fetchImpl })).resolves.toEqual({ ok: true });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it('honours Retry-After on 429', async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 429, headers: { 'Retry-After': '0' } }))
      .mockResolvedValueOnce(jsonResponse({ ok: true }));

    await expect(getJson(URL, { ...FAST, fetchImpl })).resolves.toEqual({ ok: true });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it.each([400, 401, 403, 404])('fails at once on %i without retrying', async (status) => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status }));

    const error = await getJson(URL, { ...FAST, fetchImpl }).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(HttpError);
    expect((error as HttpError).status).toBe(status);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('gives up with HttpError after the last retry of a 5xx', async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 502 }));

    await expect(getJson(URL, { ...FAST, retries: 2, fetchImpl })).rejects.toBeInstanceOf(
      HttpError,
    );
    expect(fetchImpl).toHaveBeenCalledTimes(3);
  });

  it('retries network failures, then reports NetworkError', async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockRejectedValue(new TypeError('Failed to fetch'));

    await expect(getJson(URL, { ...FAST, retries: 2, fetchImpl })).rejects.toBeInstanceOf(
      NetworkError,
    );
    expect(fetchImpl).toHaveBeenCalledTimes(3);
  });

  it('stops with TimeoutError when the total budget runs out', async () => {
    await expect(getJson(URL, { timeoutMs: 20, fetchImpl: hangingFetch() })).rejects.toBeInstanceOf(
      TimeoutError,
    );
  });

  it('stops waiting between retries as soon as the caller aborts', async () => {
    const controller = new AbortController();
    const fetchImpl = vi.fn<typeof fetch>().mockImplementation(() => {
      // Abort while the client waits (Retry-After: 30s) before its second attempt.
      queueMicrotask(() => {
        controller.abort();
      });
      return Promise.resolve(new Response(null, { status: 503, headers: { 'Retry-After': '30' } }));
    });

    await expect(
      getJson(URL, { ...FAST, timeoutMs: 60_000, signal: controller.signal, fetchImpl }),
    ).rejects.toMatchObject({ name: 'AbortError' });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('rejects with the caller’s abort and makes no further attempts', async () => {
    const controller = new AbortController();
    const fetchImpl = vi.fn(hangingFetch());
    const request = getJson(URL, { ...FAST, signal: controller.signal, fetchImpl });

    controller.abort();

    await expect(request).rejects.toMatchObject({ name: 'AbortError' });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('refuses non-JSON and malformed JSON responses', async () => {
    const html = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        new Response('<html></html>', { status: 200, headers: { 'Content-Type': 'text/html' } }),
      );
    await expect(getJson(URL, { ...FAST, fetchImpl: html })).rejects.toBeInstanceOf(
      InvalidResponseError,
    );

    const broken = vi.fn<typeof fetch>().mockResolvedValue(
      new Response('{ not json', {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    await expect(getJson(URL, { ...FAST, fetchImpl: broken })).rejects.toBeInstanceOf(
      InvalidResponseError,
    );
  });

  it('never puts the response body in error messages', async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response('secret-token-123', { status: 403 }));

    const error = await getJson(URL, { ...FAST, fetchImpl }).catch((caught: unknown) => caught);
    expect((error as Error).message).not.toContain('secret-token-123');
  });
});

describe('contentEndpoint', () => {
  it('builds /content/{locale}/{namespace} and tolerates a trailing slash', () => {
    expect(contentEndpoint('https://api.example.com/v1', 'en', 'home')).toBe(
      'https://api.example.com/v1/content/en/home',
    );
    expect(contentEndpoint('https://api.example.com/v1/', 'ar', 'common')).toBe(
      'https://api.example.com/v1/content/ar/common',
    );
  });
});
