import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Unmount rendered components after each test (Vitest globals are disabled).
afterEach(() => {
  cleanup();
});

// jsdom lacks <dialog> methods. Minimal stand-ins: toggle `open` and fire `close` like browsers.
// Focus trapping and Esc are native browser behaviour and are checked in the browser instead.
if (typeof HTMLDialogElement.prototype.showModal !== 'function') {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    if (!this.hasAttribute('open')) return;
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
}

// jsdom lacks matchMedia. Default stand-in: no query matches (i.e. the mobile-first base layout).
// Tests that need a specific viewport can override window.matchMedia themselves.
if (typeof window.matchMedia !== 'function') {
  window.matchMedia = (query: string) =>
    Object.assign(new EventTarget(), {
      matches: false,
      media: query,
      onchange: null,
    }) as unknown as MediaQueryList;
}

// jsdom has no layout, so nothing to scroll.
if (typeof Element.prototype.scrollIntoView !== 'function') {
  Element.prototype.scrollIntoView = () => undefined;
}
