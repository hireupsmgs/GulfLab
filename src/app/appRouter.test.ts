import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { withBase } from '@/config/basePath';
import { createAppRouter } from './router';

describe('createAppRouter', () => {
  it('finds pages inside the site folder and keeps redirects and links in it', async () => {
    window.history.replaceState(null, '', withBase('/ar/contact'));
    const router = createAppRouter(new QueryClient());
    await vi.waitFor(() => {
      expect(window.location.pathname + window.location.search).toBe(withBase('/ar?panel=contact'));
    }, 5_000);

    await router.navigate('/drilling');
    expect(window.location.pathname).toBe(withBase('/drilling'));
    expect(router.state.errors).toBeNull();
    expect(router.state.matches.at(-1)?.route.path).toBe('/drilling');
    router.dispose();
  });
});
