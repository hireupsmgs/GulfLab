import { cx } from '@/utils/cx';
import styles from './Button.module.css';

/** 'primary' = solid yellow; 'outline' = bordered (yellow on dark); 'chip' = small rounded pill. */
export type ButtonVariant = 'primary' | 'outline' | 'chip';

export interface ButtonStyleProps {
  variant?: ButtonVariant;
  /** Stretch to the container's width (e.g. on phones). */
  fullWidth?: boolean;
  className?: string;
}

/** Shared class list so <button> and link versions always look identical. */
export function buttonClasses({
  variant = 'primary',
  fullWidth = false,
  className,
}: ButtonStyleProps) {
  return cx(styles.button, styles[variant], fullWidth && styles.fullWidth, className);
}
