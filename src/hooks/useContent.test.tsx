import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import { useContent } from './useContent';

function wrapper({ children }: { children: ReactNode }) {
  return <AppProviders>{children}</AppProviders>;
}

describe('useContent', () => {
  it('starts pending, then returns the requested slice', async () => {
    const { result } = renderHook(() => useContent('common.footer'), { wrapper });

    expect(result.current.isPending).toBe(true);
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data?.backToTop).toBe('Go to top');
  });

  it('shares one cached namespace between different slices', async () => {
    const { result } = renderHook(
      () => ({ header: useContent('common.header'), a11y: useContent('common.a11y') }),
      { wrapper },
    );

    await waitFor(() => {
      expect(result.current.a11y.isSuccess).toBe(true);
    });
    expect(result.current.header.data?.nav[0]?.label).toBe('Home');
    expect(result.current.a11y.data?.skipToContent).toBe('Skip to main content');
  });
});
