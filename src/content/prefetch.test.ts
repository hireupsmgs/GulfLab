import { waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createQueryClient } from '@/app/queryClient';
import { buildRoutes } from '@/app/router';
import { DEFAULT_LOCALE } from '@/config/constants';
import * as localContent from './localContent';
import { prefetchContent } from './prefetch';
import { contentKeys } from './queryKeys';

describe('prefetchContent', () => {
  it('loads namespaces into the same cache entries useContent() reads', async () => {
    const queryClient = createQueryClient();

    prefetchContent(queryClient, ['common', 'pages'], DEFAULT_LOCALE);

    await waitFor(() => {
      expect(
        queryClient.getQueryData(contentKeys.namespace(DEFAULT_LOCALE, 'common')),
      ).toBeDefined();
      expect(
        queryClient.getQueryData(contentKeys.namespace(DEFAULT_LOCALE, 'pages')),
      ).toBeDefined();
    });
  });
});

describe('prefetchContent failures', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('are swallowed: the query records the error for the page to show, nothing is thrown', async () => {
    vi.spyOn(localContent, 'loadLocalContent').mockRejectedValue(new Error('broken'));
    const queryClient = createQueryClient();

    expect(() => {
      prefetchContent(queryClient, ['pages'], DEFAULT_LOCALE);
    }).not.toThrow();

    await waitFor(() => {
      expect(
        queryClient.getQueryState(contentKeys.namespace(DEFAULT_LOCALE, 'pages'))?.status,
      ).toBe('error');
    });
  });
});

describe('route loaders', () => {
  it('prefetch without blocking: they return immediately', () => {
    const queryClient = createQueryClient();
    const layout = buildRoutes(queryClient)[0]?.children?.[0];
    const loader = layout?.loader;

    expect(typeof loader).toBe('function');
    if (typeof loader !== 'function') return;
    expect(loader({ request: new Request('http://localhost/ar') } as never, undefined)).toBeNull();
  });

  it('are omitted when no QueryClient is given (tests render routes with their own client)', () => {
    const layout = buildRoutes()[0]?.children?.[0];

    expect(layout?.loader).toBeUndefined();
  });
});
