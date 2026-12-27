/* eslint-disable @typescript-eslint/no-deprecated -- the option under test; see SmartLink */
import { createMemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { searchTransition, trackPageTransitions } from './pageTransition';

describe('searchTransition', () => {
  it.each([
    ['/', '/search', 'open'],
    ['/search', '/drilling', 'close'],
    ['/ar', '/ar/search', 'open'],
    ['/search', '/ar/search', null],
    ['/', '/drilling', null],
    ['/', '/', null],
  ])('%s → %s: %s', (from, to, expected) => {
    expect(searchTransition(from, to)).toBe(expected);
  });
});

describe('trackPageTransitions', () => {
  it('marks only the search transition, also on back and forward', async () => {
    const root = document.createElement('html');
    const marked = () => root.dataset.searchTransition;
    const router = createMemoryRouter(
      ['/', '/search', '/drilling'].map((path) => ({ path, element: null })),
    );
    trackPageTransitions(router, root);

    await router.navigate('/search', { viewTransition: true });
    expect(marked()).toBe('open');

    await router.navigate('/search?panel=chat');
    await router.navigate('/search', { viewTransition: true });
    expect(marked()).toBeUndefined();

    await router.navigate(-3);
    await vi.waitFor(() => {
      expect(router.state.location.pathname).toBe('/');
    });
    expect(marked()).toBe('close');
  });
});
