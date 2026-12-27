import { Icon } from '@/components/common/Icon/Icon';
import type { IconName } from '@/components/common/Icon/icons';
import { LinkLabel } from '@/components/common/LinkLabel/LinkLabel';
import { SmartLink } from '@/components/common/SmartLink/SmartLink';
import { VisuallyHidden } from '@/components/common/VisuallyHidden/VisuallyHidden';
import type { ContactItem } from '@/types/content';
import { cx } from '@/utils/cx';
import styles from './ContactList.module.css';

const CONTACT_ICONS: Readonly<Record<ContactItem['type'], IconName>> = {
  phone: 'phone',
  fax: 'fax',
  email: 'mail',
  website: 'globe',
  whatsapp: 'phone',
};

/** In the inline (Mannai) style the design shows "Email:" and "Web:" as visible labels. */
const VISIBLE_INLINE_LABELS: readonly ContactItem['type'][] = ['email', 'website'];

export interface ContactListProps {
  items: ContactItem[];
  /** 'grid' = two-column block (Gulf Labs); 'inline' = single wrapping row (Mannai). */
  variant?: 'grid' | 'inline';
  className?: string;
}

/**
 * Phone, fax, email and website rows with yellow icons. Fax is text: it isn't diallable. The
 * values read left to right in every language.
 */
export function ContactList({ items, variant = 'grid', className }: ContactListProps) {
  return (
    <ul className={cx(styles.list, styles[variant], className)}>
      {items.map((item) => {
        const showLabel = variant === 'inline' && VISIBLE_INLINE_LABELS.includes(item.type);
        const label = `${item.label}: `;
        return (
          <li key={`${item.type}-${item.value}`} className={styles.item}>
            <Icon name={CONTACT_ICONS[item.type]} size="md" className={styles.icon} />
            {showLabel ? label : <VisuallyHidden>{label}</VisuallyHidden>}
            {item.href ? (
              <SmartLink href={item.href} className={styles.value}>
                <LinkLabel dir="ltr">{item.value}</LinkLabel>
              </SmartLink>
            ) : (
              <span className={styles.value} dir="ltr">
                {item.value}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
