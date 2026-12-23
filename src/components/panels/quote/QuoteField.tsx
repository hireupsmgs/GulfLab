import { useId, type ReactNode } from 'react';
import { Icon } from '@/components/common/Icon/Icon';
import { cx } from '@/utils/cx';
import styles from './QuotePanel.module.css';

/** Attributes the control inside a field needs to be connected to its label and error. */
export interface ControlProps {
  id: string;
  className: string | undefined;
  'aria-required': true | undefined;
  'aria-invalid': true | undefined;
  'aria-describedby': string | undefined;
}

export interface QuoteFieldProps {
  label: string;
  required?: boolean;
  error?: string;
  wide?: boolean;
  /** Adds the dropdown arrow. */
  dropdown?: boolean;
  children: (control: ControlProps) => ReactNode;
}

/** Label, control and error message of one form field. */
export function QuoteField({ label, required, error, wide, dropdown, children }: QuoteFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className={cx(styles.field, wide && styles.wide)}>
      <label htmlFor={id} className={styles.label}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      <span className={styles.controlBox}>
        {children({
          id,
          className: styles.control,
          'aria-required': required ? true : undefined,
          'aria-invalid': error ? true : undefined,
          'aria-describedby': error ? errorId : undefined,
        })}
        {dropdown && <Icon name="expand-more" size="lg" className={styles.arrow} />}
      </span>
      {error && (
        <span id={errorId} className={styles.error}>
          {error}
        </span>
      )}
    </div>
  );
}
