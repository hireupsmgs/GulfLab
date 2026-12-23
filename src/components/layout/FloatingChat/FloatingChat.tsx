import { PanelLink } from '@/components/common/PanelLink/PanelLink';
import { useContent } from '@/hooks/useContent';
import { usePanel } from '@/hooks/usePanel';
import styles from './FloatingChat.module.css';

/**
 * The design's glowing emblem, fixed to the bottom-right corner of the window on every page
 * (bottom-left in Arabic). Opens the chat.
 */
export function FloatingChat() {
  const { data: a11y } = useContent('common.a11y');
  const { panel } = usePanel();
  if (!a11y) return null;
  return (
    <PanelLink
      panel="chat"
      className={styles.emblem}
      aria-label={a11y.openChat}
      data-open={panel === 'chat'}
    >
      <picture>
        <source media="(prefers-reduced-motion: reduce)" srcSet="/images/gl-chat-emblem-120.webp" />
        <img src="/images/gl-hero-glow-120.webp" alt="" width={120} height={120} decoding="async" />
      </picture>
    </PanelLink>
  );
}
