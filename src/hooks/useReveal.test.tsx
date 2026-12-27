import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useReveal } from './useReveal';

type Callback = (entries: Partial<IntersectionObserverEntry>[]) => void;

let notify: Callback;
const animation = { pause: vi.fn(), play: vi.fn(), cancel: vi.fn() };
const animate = vi.fn(() => animation);

function Block() {
  return <div ref={useReveal<HTMLDivElement>()} />;
}

const setUp = (motionOk = true) => {
  vi.stubGlobal('matchMedia', () => ({ matches: motionOk }));
  render(<Block />);
};
const see = (isIntersecting: boolean, top: number, height = 200) => {
  act(() => {
    notify([{ isIntersecting, boundingClientRect: new DOMRect(0, top, 800, height) }]);
  });
};

describe('useReveal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    notify = () => {
      throw new Error('not observed');
    };
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: Callback) {
          notify = callback;
        }
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
    Object.assign(Element.prototype, { animate });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(Element.prototype, 'animate');
  });

  it('waits below the window, then plays once when scrolled into view', () => {
    setUp();
    see(false, 5000);
    expect(animation.pause).toHaveBeenCalledOnce();
    expect(animation.play).not.toHaveBeenCalled();

    see(true, 700);
    expect(animate).toHaveBeenCalledOnce();
    expect(animation.play).toHaveBeenCalledOnce();
  });

  it('never hides what is already on screen or above it', () => {
    setUp();
    see(true, 100);
    see(false, -900);
    expect(animate).not.toHaveBeenCalled();
  });

  it('shows everything for printing', () => {
    setUp();
    see(false, 5000);
    window.dispatchEvent(new Event('beforeprint'));
    expect(animation.cancel).toHaveBeenCalled();
  });

  it('does nothing when less motion is preferred', () => {
    setUp(false);
    expect(() => {
      see(false, 5000);
    }).toThrow('not observed');
  });
});
