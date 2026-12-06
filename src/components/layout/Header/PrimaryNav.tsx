import { SmartLink } from '@/components/common/SmartLink/SmartLink';
import type { LinkContent } from '@/types/content';
import { cx } from '@/utils/cx';
import styles from './PrimaryNav.module.css';

export interface PrimaryNavProps {
  links: LinkContent[];
  label: string;
  className?: string;
}

/** Inline header navigation, shown from 1280px; smaller screens use the site menu. */
export function PrimaryNav({ links, label, className }: PrimaryNavProps) {
  return (
    <nav aria-label={label} className={cx(styles.nav, className)}>
      <ul className={styles.list}>
        {links.map((link) => (
          <li key={link.href}>
            <SmartLink href={link.href} className={styles.link} nav>
              {link.label}
            </SmartLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
