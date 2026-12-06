import { ButtonLink } from '@/components/common/Button/Button';
import { Icon } from '@/components/common/Icon/Icon';
import type { HomeContent } from '@/types/content';
import styles from './AiPromptPreview.module.css';

export interface AiPromptPreviewProps {
  ai: HomeContent['hero']['ai'];
}

/**
 * The hero's "Ask Anything" box. There is no AI service yet (approved as visual only), so the
 * input, mic, note and send button are a decorative picture: hidden from assistive technology
 * and not focusable, so nobody meets a control that does nothing. The suggestion chips are
 * real links.
 */
export function AiPromptPreview({ ai }: AiPromptPreviewProps) {
  return (
    <div className={styles.box}>
      <div aria-hidden="true" className={styles.input}>
        <span className={styles.placeholder}>{ai.placeholder}</span>
        <span className={styles.mic}>
          <Icon name="mic" size="md" />
        </span>
      </div>
      <div className={styles.footer}>
        <ul className={styles.suggestions}>
          {ai.suggestions.map((link) => (
            <li key={link.href}>
              <ButtonLink href={link.href} variant="chip">
                {link.label}
              </ButtonLink>
            </li>
          ))}
        </ul>
        <span aria-hidden="true" className={styles.send}>
          <Icon name="arrow-forward" size="md" />
        </span>
      </div>
      <p aria-hidden="true" className={styles.note}>
        {ai.note}
      </p>
    </div>
  );
}
