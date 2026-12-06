import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import type { PageKey } from '@/app/routes';
import { AppProviders } from '@/app/providers/AppProviders';
import { usePageMeta } from './usePageMeta';

const wrapper = ({ children }: { children: ReactNode }) => <AppProviders>{children}</AppProviders>;

describe('usePageMeta', () => {
  it('returns a route’s title, description and heading', async () => {
    const { result } = renderHook(() => usePageMeta('drilling'), { wrapper });

    await waitFor(() => {
      expect(result.current.meta?.heading).toBe('Drilling');
    });
    expect(result.current.isError).toBe(false);
  });

  it('reports an error when content has no entry for the route, and can refetch', async () => {
    const { result } = renderHook(() => usePageMeta('not-a-route' as PageKey), { wrapper });

    await waitFor(() => {
      expect(result.current.isPending).toBe(false);
    });
    expect(result.current.meta).toBeUndefined();
    expect(result.current.isError).toBe(true);

    result.current.refetch();
    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
  });
});
