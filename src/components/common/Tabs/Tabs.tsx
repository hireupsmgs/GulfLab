import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Icon } from '@/components/common/Icon/Icon';
import { minWidthQuery } from '@/config/breakpoints';
import { LOCALE_DIRECTION } from '@/config/constants';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useLocale } from '@/i18n/LocaleContext';
import { cx } from '@/utils/cx';
import styles from './Tabs.module.css';

export interface TabItem {
  id: string;
  label: string;
  panel: ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  /** Accessible name for the tab list, e.g. the section heading text. */
  label: string;
  defaultSelectedId?: string;
  onChange?: (id: string) => void;
  className?: string;
}

/**
 * WAI-ARIA tabs (Core Services): vertical list beside the panel from 1024px, a scrolling row
 * above it on smaller screens. Arrow keys / Home / End move between tabs with roving focus;
 * selection follows focus because panels are already rendered.
 */
export function Tabs({ items, label, defaultSelectedId, onChange, className }: TabsProps) {
  const baseId = useId();
  const locale = useLocale();
  const [selectedId, setSelectedId] = useState(defaultSelectedId ?? items[0]?.id);
  const tabRefs = useRef(new Map<string, HTMLButtonElement>());
  const isVertical = useMediaQuery(minWidthQuery('md'));

  const select = (id: string, focus = false) => {
    setSelectedId(id);
    onChange?.(id);
    if (focus) tabRefs.current.get(id)?.focus();
  };

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const last = items.length - 1;
    // In right-to-left layouts the next tab is on the left.
    const isRtl = LOCALE_DIRECTION[locale] === 'rtl';
    const nextKeys = ['ArrowDown', isRtl ? 'ArrowLeft' : 'ArrowRight'];
    const previousKeys = ['ArrowUp', isRtl ? 'ArrowRight' : 'ArrowLeft'];
    let target: number | undefined;
    if (nextKeys.includes(event.key)) target = index === last ? 0 : index + 1;
    else if (previousKeys.includes(event.key)) target = index === 0 ? last : index - 1;
    else if (event.key === 'Home') target = 0;
    else if (event.key === 'End') target = last;
    const item = target === undefined ? undefined : items[target];
    if (!item) return;
    event.preventDefault();
    select(item.id, true);
  };

  return (
    <div className={cx(styles.tabs, className)}>
      <div
        role="tablist"
        aria-label={label}
        aria-orientation={isVertical ? 'vertical' : 'horizontal'}
        className={styles.list}
      >
        {items.map((item, index) => {
          const isSelected = item.id === selectedId;
          return (
            <button
              key={item.id}
              ref={(node) => {
                if (node) tabRefs.current.set(item.id, node);
                else tabRefs.current.delete(item.id);
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${item.id}`}
              aria-selected={isSelected}
              aria-controls={`${baseId}-panel-${item.id}`}
              tabIndex={isSelected ? 0 : -1}
              className={styles.tab}
              onClick={() => {
                select(item.id);
              }}
              onKeyDown={(event) => {
                onKeyDown(event, index);
              }}
            >
              <span>{item.label}</span>
              <Icon name="arrow-forward" size="md" className={styles.arrow} />
            </button>
          );
        })}
      </div>
      {items.map((item) => (
        <div
          key={item.id}
          role="tabpanel"
          id={`${baseId}-panel-${item.id}`}
          aria-labelledby={`${baseId}-tab-${item.id}`}
          hidden={item.id !== selectedId}
          className={styles.panel}
        >
          {item.panel}
        </div>
      ))}
    </div>
  );
}
