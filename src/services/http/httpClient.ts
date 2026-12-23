import { HttpError, InvalidResponseError, NetworkError, TimeoutError } from './errors';

export const RETRY_DEFAULTS = {
  /** Extra attempts after the first (3 attempts in total). */
  RETRIES: 2,
  BASE_DELAY_MS: 300,
  /** Upper bound for any single wait, including a server's Retry-After. */
  MAX_DELAY_MS: 2_000,
} as const;

const MS_PER_SECOND = 1_000;
const BACKOFF_FACTOR = 3;
const HTTP_REQUEST_TIMEOUT = 408;
const HTTP_TOO_MANY_REQUESTS = 429;
const HTTP_SERVER_ERROR_MIN = 500;

export interface GetJsonOptions {
  /** Total time for all attempts and waits together; then TimeoutError. */
  timeoutMs: number;
  /** Caller cancellation (e.g. TanStack Query when a component unmounts). */
  signal?: AbortSignal;
  retries?: number;
  baseDelayMs?: number;
  /** Injectable for tests. */
  fetchImpl?: typeof fetch;
}

const isRetryableStatus = (status: number) =>
  status === HTTP_REQUEST_TIMEOUT ||
  status === HTTP_TOO_MANY_REQUESTS ||
  status >= HTTP_SERVER_ERROR_MIN;

/** Exponential backoff with jitter, or the server's Retry-After (seconds), capped. */
function delayFor(attempt: number, baseDelayMs: number, retryAfter: string | null): number {
  const retryAfterSeconds = retryAfter === null ? Number.NaN : Number(retryAfter);
  const delay = Number.isFinite(retryAfterSeconds)
    ? retryAfterSeconds * MS_PER_SECOND
    : baseDelayMs * BACKOFF_FACTOR ** attempt + Math.random() * baseDelayMs;
  return Math.min(Math.max(delay, 0), RETRY_DEFAULTS.MAX_DELAY_MS);
}

function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    // Already cancelled (e.g. just as an attempt finished): the 'abort' event won't fire again.
    if (signal.aborted) {
      reject(signal.reason as Error);
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(signal.reason as Error);
      },
      { once: true },
    );
  });
}

export interface PostJsonOptions {
  timeoutMs: number;
  signal?: AbortSignal;
  /** Injectable for tests. */
  fetchImpl?: typeof fetch;
}

/**
 * POST a JSON body once. Never retried: a lost answer may still have been processed, and a retry
 * would send it twice. Sends no cookies. Resolves to the JSON answer, or null if the server
 * accepted the request without sending JSON (e.g. 204).
 */
export async function postJson(
  url: string,
  body: unknown,
  { timeoutMs, signal, fetchImpl = fetch }: PostJsonOptions,
): Promise<unknown> {
  signal?.throwIfAborted();
  const budget = new AbortController();
  const timer = setTimeout(() => {
    budget.abort(new TimeoutError());
  }, timeoutMs);
  const onCallerAbort = () => {
    budget.abort(signal?.reason);
  };
  signal?.addEventListener('abort', onCallerAbort, { once: true });

  try {
    const response = await fetchImpl(url, {
      method: 'POST',
      signal: budget.signal,
      credentials: 'omit',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!response.ok) throw new HttpError(response.status);
    if (!(response.headers.get('Content-Type') ?? '').includes('json')) return null;
    const text = await response.text();
    try {
      return JSON.parse(text) as unknown;
    } catch {
      throw new InvalidResponseError('Malformed JSON response');
    }
  } catch (error) {
    if (budget.signal.aborted) throw budget.signal.reason as Error;
    if (error instanceof HttpError || error instanceof InvalidResponseError) throw error;
    throw new NetworkError();
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onCallerAbort);
  }
}

/**
 * GET a JSON document with a total time budget, retries for transient failures (network,
 * timeout, 408/429/5xx) and immediate failure for everything else. Sends no cookies or
 * credentials: content is public. Rejects with the caller's abort reason if cancelled.
 */
export async function getJson(url: string, options: GetJsonOptions): Promise<unknown> {
  const {
    timeoutMs,
    signal,
    retries = RETRY_DEFAULTS.RETRIES,
    baseDelayMs = RETRY_DEFAULTS.BASE_DELAY_MS,
    fetchImpl = fetch,
  } = options;

  signal?.throwIfAborted();
  const budget = new AbortController();
  const timer = setTimeout(() => {
    budget.abort(new TimeoutError());
  }, timeoutMs);
  const onCallerAbort = () => {
    budget.abort(signal?.reason);
  };
  signal?.addEventListener('abort', onCallerAbort, { once: true });

  try {
    for (let attempt = 0; ; attempt += 1) {
      try {
        const response = await fetchImpl(url, {
          signal: budget.signal,
          credentials: 'omit',
          headers: { Accept: 'application/json' },
        });

        if (!response.ok) {
          if (!isRetryableStatus(response.status) || attempt >= retries) {
            throw new HttpError(response.status);
          }
          const retryAfter = response.headers.get('Retry-After');
          await wait(delayFor(attempt, baseDelayMs, retryAfter), budget.signal);
          continue;
        }

        if (!(response.headers.get('Content-Type') ?? '').includes('json')) {
          throw new InvalidResponseError('Expected a JSON response');
        }
        try {
          return (await response.json()) as unknown;
        } catch {
          throw new InvalidResponseError('Malformed JSON response');
        }
      } catch (error) {
        // Timeout or caller abort always wins, whatever the attempt was doing.
        if (budget.signal.aborted) throw budget.signal.reason as Error;
        if (error instanceof HttpError || error instanceof InvalidResponseError) throw error;
        if (attempt >= retries) throw new NetworkError();
        await wait(delayFor(attempt, baseDelayMs, null), budget.signal);
      }
    }
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onCallerAbort);
  }
}
