import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { playChatMorph } from './chatMorph';

/** jsdom has neither layout nor animations: both are stood in for here. */
class FakeAnimation extends EventTarget {
  reverse = vi.fn();
  cancel = vi.fn();
}

let created: { element: Element; keyframes: Keyframe[]; animation: FakeAnimation }[];
let dialog: HTMLElement;

const setUp = (duration: string) => {
  document.body.innerHTML = `
    <a data-morph="chat"><img src="/launcher.webp" alt=""></a>
    <div id="dialog" style="transition-duration: ${duration}">
      <div data-reveal="0.5"></div>
      <img data-morph="chat-avatar" src="/avatar.webp" alt="">
    </div>`;
  dialog = document.querySelector<HTMLElement>('#dialog') ?? document.body;
};

describe('playChatMorph', () => {
  beforeEach(() => {
    created = [];
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      return this.id === 'dialog' ? new DOMRect(0, 0, 1000, 800) : new DOMRect(920, 720, 60, 60);
    });
    Element.prototype.animate = function (this: Element, keyframes) {
      const animation = new FakeAnimation();
      created.push({ element: this, keyframes: keyframes as Keyframe[], animation });
      return animation as unknown as Animation;
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Reflect.deleteProperty(Element.prototype, 'animate');
    document.body.innerHTML = '';
  });

  it("opens from the button's exact box and leaves nothing behind", () => {
    setUp('0.45s');
    playChatMorph(dialog, true);
    expect(created[0]?.keyframes[0]?.clipPath).toBe('inset(720px 20px 20px 920px round 30px)');
    expect(dialog.querySelectorAll('img')).toHaveLength(2);

    created[0]?.animation.dispatchEvent(new Event('finish'));
    expect(dialog.querySelectorAll('img')).toHaveLength(1);
    created.forEach(({ animation }) => {
      expect(animation.reverse).not.toHaveBeenCalled();
      expect(animation.cancel).toHaveBeenCalledOnce();
    });
  });

  it('slides the options in from the side', () => {
    setUp('0.5s');
    const part = dialog.querySelector<HTMLElement>('[data-reveal]');
    if (part) part.dataset.revealFrom = 'side';
    playChatMorph(dialog, true);
    const reveal = created.find(({ element }) => element === part);
    expect(reveal?.keyframes[0]?.translate).toBe('-100% 0');
    expect(reveal?.keyframes.at(-1)?.translate).toBe('0 0');
  });

  it('closes with the same animation backwards', () => {
    setUp('0.45s');
    playChatMorph(dialog, false);
    created.forEach(({ animation }) => {
      expect(animation.reverse).toHaveBeenCalledOnce();
    });
  });

  it('turns around halfway instead of starting a second animation', () => {
    setUp('0.45s');
    playChatMorph(dialog, true);
    const count = created.length;
    playChatMorph(dialog, false);
    expect(created).toHaveLength(count);
    expect(created[0]?.animation.reverse).toHaveBeenCalledOnce();
  });

  it('does not animate for visitors who prefer reduced motion', () => {
    setUp('0.01ms');
    playChatMorph(dialog, true);
    expect(created).toHaveLength(0);
  });
});
