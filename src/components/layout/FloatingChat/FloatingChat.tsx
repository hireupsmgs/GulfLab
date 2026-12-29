import { PanelLink } from '@/components/common/PanelLink/PanelLink';
import { withBase } from '@/config/basePath';
import { useContent } from '@/hooks/useContent';
import styles from './FloatingChat.module.css';

/**
 * The design's glowing emblem, fixed to the bottom-right corner of the window on every page
 * (bottom-left in Arabic). Opens the chat.
 */
export function FloatingChat() {
  const { data: a11y } = useContent('common.a11y');
  if (!a11y) return null;
  return (
    <PanelLink panel="chat" className={styles.emblem} aria-label={a11y.openChat} data-morph="chat">
      <picture>
        <source
          media="(prefers-reduced-motion: reduce)"
          srcSet={withBase('/images/gl-chat-emblem-120.webp')}
        />
        <img
          src={withBase('/images/gl-hero-glow-120.webp')}
          alt=""
          width={120}
          height={120}
          decoding="async"
        />
      </picture>
    </PanelLink>
  );
}
