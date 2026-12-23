/* eslint-disable @typescript-eslint/no-deprecated -- the option under test; see SmartLink */
import { createMemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { isSearchTransition, trackPageTransitions } from './pageTransition';

describe('isSearchTransition', () => {
  it.each([
    ['/', '/search', true],
    ['/search', '/drilling', true],
    ['/ar', '/ar/search', true],
    ['/search', '/ar/search', false],
    ['/', '/drilling', false],
    ['/', '/', false],
  ])('%s → %s: %s', (from, to, expected) => {
    expect(isSearchTransition(from, to)).toBe(expected);
  });
});

describe('trackPageTransitions', () => {
  it('marks only the search transition, also on back and forward', async () => {
    const root = document.createElement('html');
    const marked = () => root.hasAttribute('data-search-transition');
    const router = createMemoryRouter(
      ['/', '/search', '/drilling'].map((path) => ({ path, element: null })),
    );
    trackPageTransitions(router, root);

    await router.navigate('/search', { viewTransition: true });
    expect(marked()).toBe(true);

    await router.navigate('/search?panel=chat');
    await router.navigate('/search', { viewTransition: true });
    expect(marked()).toBe(false);

    await router.navigate(-3);
    await vi.waitFor(() => {
      expect(router.state.location.pathname).toBe('/');
    });
    expect(marked()).toBe(true);
  });
});
