import { DEFAULT_LOCALE, type Locale } from '@/config/constants';
import { contentEndpoint } from '@/config/endpoints';
import { env } from '@/config/env';
import { loadLocalContent } from '@/content/localContent';
import { CONTENT_REGISTRY, type ContentNamespace, type ContentOf } from '@/content/registry';
import { HttpError } from './http/errors';
import { getJson, type GetJsonOptions } from './http/httpClient';

const HTTP_NOT_FOUND = 404;

export class ContentValidationError extends Error {
  override name = 'ContentValidationError';
}

export interface GetContentOptions {
  /** Cancels the API request (TanStack Query passes one per query). */
  signal?: AbortSignal;
  /** Defaults to VITE_API_BASE_URL; no value = local JSON only. */
  apiBaseUrl?: string;
  /** Total API time budget; defaults to VITE_API_TIMEOUT_MS. */
  timeoutMs?: number;
  /** Overrides for tests (fetch stub, faster retries). */
  http?: Pick<GetJsonOptions, 'fetchImpl' | 'retries' | 'baseDelayMs'>;
}

/** Validates raw content (from API or file) and maps it to the view model. */
function validateAndMap<N extends ContentNamespace>(namespace: N, raw: unknown): ContentOf<N> {
  const { schema, map } = CONTENT_REGISTRY[namespace];
  const result = schema.safeParse(raw);

  if (!result.success) {
    // Paths only (no values) so nothing from the payload leaks into logs or the UI.
    const paths = result.error.issues.map((issue) => issue.path.join('.')).join(', ');
    throw new ContentValidationError(`Content "${namespace}" is invalid at: ${paths}`);
  }

  // The schema for `namespace` just validated `result.data`, so it matches this namespace's
  // mapper; TypeScript can't correlate the two through the registry union on its own.
  const mapNamespace = map as (dto: unknown) => ContentOf<N>;
  return mapNamespace(result.data);
}

const isAbort = (error: unknown, signal?: AbortSignal) =>
  signal?.aborted === true || (error instanceof DOMException && error.name === 'AbortError');

/** API request for one locale; a locale the API doesn't have (404) falls back to the default. */
async function fetchFromApi(
  apiBaseUrl: string,
  namespace: ContentNamespace,
  locale: Locale,
  http: GetJsonOptions,
): Promise<unknown> {
  try {
    return await getJson(contentEndpoint(apiBaseUrl, locale, namespace), http);
  } catch (error) {
    if (
      error instanceof HttpError &&
      error.status === HTTP_NOT_FOUND &&
      locale !== DEFAULT_LOCALE
    ) {
      return getJson(contentEndpoint(apiBaseUrl, DEFAULT_LOCALE, namespace), http);
    }
    throw error;
  }
}

/**
 * Single entry point for content: API (when VITE_API_BASE_URL is set) → validate → map, falling
 * back to the bundled JSON if the API is unreachable, slow, erroring or returns invalid data.
 * The page therefore always renders, and never with unvalidated content. A cancelled request
 * rejects instead of falling back.
 */
export async function getContent<N extends ContentNamespace>(
  namespace: N,
  locale: Locale,
  options: GetContentOptions = {},
): Promise<ContentOf<N>> {
  const { signal, apiBaseUrl = env.apiBaseUrl, timeoutMs = env.apiTimeoutMs, http } = options;

  if (apiBaseUrl) {
    try {
      const raw = await fetchFromApi(apiBaseUrl, namespace, locale, { ...http, timeoutMs, signal });
      return validateAndMap(namespace, raw);
    } catch (error) {
      if (isAbort(error, signal)) throw error;
      if (import.meta.env.DEV) {
        const reason = error instanceof Error ? `${error.name}: ${error.message}` : 'unknown error';
        console.warn(
          `[content] "${namespace}" (${locale}) from API failed, using local JSON. ${reason}`,
        );
      }
    }
  }

  return validateAndMap(namespace, await loadLocalContent(namespace, locale));
}
