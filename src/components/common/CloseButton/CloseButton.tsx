import { Icon } from '@/components/common/Icon/Icon';
import { cx } from '@/utils/cx';
import styles from './CloseButton.module.css';

export interface CloseButtonProps {
  label: string;
  onClick: () => void;
  className?: string;
}

/** The white "Close ×" button of the search page and the chat (124×52 at 1920). */
export function CloseButton({ label, onClick, className }: CloseButtonProps) {
  return (
    <button type="button" className={cx(styles.close, className)} onClick={onClick}>
      {label}
      <Icon name="close" size="lg" />
    </button>
  );
}
