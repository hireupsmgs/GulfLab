/**
 * The chat button turns into the chat window, and back (shared-element animation; the search page
 * does the same in src/styles/motion.css):
 * - the window opens as a rounded shape growing out of the button's exact box
 * - the button's emblem travels to its place beside the message field
 * - the parts marked data-reveal="0…1" rise and fade in one after the other, from that point in
 *   time; data-reveal-from="side" slides in from the edge instead
 * Closing plays the same animation backwards, also from halfway. Only temporary animations are
 * used: once finished, nothing remains on the elements.
 */

interface Morph {
  animations: Animation[];
  emblem: HTMLElement | undefined;
}

const running = new WeakMap<HTMLElement, Morph>();

const isVisible = (element: Element | null): element is HTMLElement =>
  element instanceof HTMLElement && element.getBoundingClientRect().width > 0;

function createMorph(dialog: HTMLElement, launcher: HTMLElement): Morph | null {
  const style = getComputedStyle(dialog);
  // The stylesheet's duration; next to nothing for visitors who prefer reduced motion.
  const duration = parseFloat(style.transitionDuration) * 1000;
  if (!(duration > 1)) return null;
  const easing = style.getPropertyValue('--ease-morph').trim() || 'ease-in-out';

  const from = launcher.getBoundingClientRect();
  const frame = dialog.getBoundingClientRect();
  const animations: Animation[] = [];
  const animate = (element: Element, keyframes: Keyframe[], timing: string) => {
    animations.push(element.animate(keyframes, { duration, easing: timing, fill: 'both' }));
  };

  const insets = [
    from.top - frame.top,
    frame.right - from.right,
    frame.bottom - from.bottom,
    from.left - frame.left,
  ].map((value) => `${String(Math.max(0, value))}px`);
  animate(
    dialog,
    [
      { clipPath: `inset(${insets.join(' ')} round ${String(from.width / 2)}px)` },
      { clipPath: 'inset(0px 0px 0px 0px round 0px)' },
    ],
    easing,
  );
  animate(dialog, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1 }], 'linear');

  // A copy of the button's picture makes the journey; the real ones never move.
  const picture = launcher.querySelector('img');
  const target = dialog.querySelector('[data-morph="chat-avatar"]');
  const to = isVisible(target) ? target.getBoundingClientRect() : null;

  // After measuring: these move the message field.
  const side = style.direction === 'rtl' ? '100% 0' : '-100% 0';
  dialog.querySelectorAll<HTMLElement>('[data-reveal]').forEach((part) => {
    const hidden = {
      opacity: 0,
      translate: part.dataset.revealFrom === 'side' ? side : '0 1rem',
    };
    animate(
      part,
      [
        hidden,
        { ...hidden, offset: Number(part.dataset.reveal), easing: 'ease-out' },
        { opacity: 1, translate: '0 0' },
      ],
      'linear',
    );
  });

  let emblem: HTMLElement | undefined;
  if (picture && target && to) {
    emblem = picture.cloneNode() as HTMLElement;
    emblem.setAttribute('aria-hidden', 'true');
    Object.assign(emblem.style, {
      position: 'fixed',
      left: `${String(from.left - frame.left)}px`,
      top: `${String(from.top - frame.top)}px`,
      width: `${String(from.width)}px`,
      height: `${String(from.height)}px`,
      borderRadius: '50%',
      objectFit: 'cover',
      transformOrigin: '0 0',
      pointerEvents: 'none',
      zIndex: '1',
    });
    dialog.append(emblem);
    const move = `translate(${String(to.left - from.left)}px, ${String(to.top - from.top)}px)`;
    animate(
      emblem,
      [
        { transform: 'translate(0px, 0px) scale(1)' },
        { transform: `${move} scale(${String(to.width / from.width)})` },
      ],
      easing,
    );
    // They swap on arrival, so there is only ever one emblem to see.
    animate(emblem, [{ opacity: 1 }, { opacity: 1, offset: 0.95 }, { opacity: 0 }], 'linear');
    animate(target, [{ opacity: 0 }, { opacity: 0, offset: 0.9 }, { opacity: 1 }], 'linear');
  }
  return { animations, emblem };
}

/** Call right after the dialog was opened or closed. */
export function playChatMorph(dialog: HTMLElement, opening: boolean): void {
  const current = running.get(dialog);
  if (current) {
    // Changed halfway: turn around from exactly where it is.
    current.animations.forEach((animation) => {
      animation.reverse();
    });
    return;
  }

  const launcher = document.querySelector('[data-morph="chat"]');
  if (!isVisible(launcher)) return;
  const morph = createMorph(dialog, launcher);
  if (!morph) return;
  running.set(dialog, morph);
  if (!opening) {
    morph.animations.forEach((animation) => {
      animation.reverse();
    });
  }

  const clear = () => {
    running.delete(dialog);
    morph.emblem?.remove();
    morph.animations.forEach((animation) => {
      animation.cancel();
    });
  };
  morph.animations[0]?.addEventListener('finish', clear);
}
