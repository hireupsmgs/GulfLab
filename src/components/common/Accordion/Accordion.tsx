import { useId } from 'react';
import { Icon } from '@/components/common/Icon/Icon';
import { cx } from '@/utils/cx';
import styles from './Accordion.module.css';

export interface AccordionItem {
  id: string;
  question: string;
  answer: string;
}

export interface AccordionProps {
  items: AccordionItem[];
  /** Item open on first render (the design opens the first FAQ). */
  defaultOpenId?: string;
  /** Only one item open at a time (native <details name>); set false to allow several. */
  exclusive?: boolean;
  className?: string;
}

/**
 * FAQ-style disclosure list built on native <details>/<summary>: keyboard, screen-reader and
 * find-in-page support come from the browser, and it works without JavaScript.
 */
export function Accordion({ items, defaultOpenId, exclusive = true, className }: AccordionProps) {
  const groupName = useId();

  return (
    <div className={cx(styles.accordion, className)}>
      {items.map((item) => (
        <details
          key={item.id}
          name={exclusive ? groupName : undefined}
          // Initial state only: the prop never changes, so React leaves user toggles alone.
          open={item.id === defaultOpenId || undefined}
          className={styles.item}
        >
          <summary className={styles.summary}>
            <span className={styles.question}>{item.question}</span>
            <span aria-hidden="true" className={styles.indicator}>
              <Icon name="chevron-down" size="sm" />
            </span>
          </summary>
          <div className={styles.answer}>
            <p>{item.answer}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
