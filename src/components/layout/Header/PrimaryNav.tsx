import { LinkLabel } from '@/components/common/LinkLabel/LinkLabel';
import { SmartLink } from '@/components/common/SmartLink/SmartLink';
import type { CommonContent } from '@/types/content';
import { cx } from '@/utils/cx';
import { NavDropdown } from './NavDropdown';
import styles from './PrimaryNav.module.css';

export interface PrimaryNavProps {
  items: CommonContent['header']['primary'];
  label: string;
  className?: string;
}

/** Inline header navigation, shown from 1280px; smaller screens use the site menu. */
export function PrimaryNav({ items, label, className }: PrimaryNavProps) {
  return (
    <nav aria-label={label} className={cx(styles.nav, className)}>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.label}>
            {'children' in item ? (
              <NavDropdown label={item.label} items={item.children} feature={item.feature} />
            ) : (
              <SmartLink href={item.href} className={styles.link} nav>
                <LinkLabel>{item.label}</LinkLabel>
              </SmartLink>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
