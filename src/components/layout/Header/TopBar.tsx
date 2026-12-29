import { Icon, type IconProps } from '@/components/common/Icon/Icon';
import { LinkLabel } from '@/components/common/LinkLabel/LinkLabel';
import { SmartLink } from '@/components/common/SmartLink/SmartLink';
import { VisuallyHidden } from '@/components/common/VisuallyHidden/VisuallyHidden';
import { Container } from '@/components/layout/Container/Container';
import { withBase } from '@/config/basePath';
import type { CommonContent, ContactItem } from '@/types/content';
import { cx } from '@/utils/cx';
import { LanguageToggle } from './LanguageToggle';
import styles from './TopBar.module.css';

export interface TopBarProps {
  topBar: CommonContent['header']['topBar'];
  language: CommonContent['header']['language'];
}

const CONTACT_ICON: Partial<Record<ContactItem['type'], IconProps['name']>> = {
  phone: 'phone',
  fax: 'print',
  email: 'mail',
  website: 'globe',
};

function ContactIcon({ type }: { type: ContactItem['type'] }) {
  if (type === 'whatsapp') {
    return (
      <img
        src={withBase('/images/gl-whatsapp.png')}
        alt=""
        width={29}
        height={29}
        className={styles.whatsapp}
        decoding="async"
      />
    );
  }
  return <Icon name={CONTACT_ICON[type] ?? 'phone'} size="md" className={styles.icon} />;
}

/**
 * Dark strip above the header: address (from 1280px), phone, fax and WhatsApp numbers, and the
 * language toggle. On phones only the phone number, WhatsApp icon and the toggle remain.
 */
export function TopBar({ topBar, language }: TopBarProps) {
  const { address, contacts } = topBar;

  return (
    <div className={styles.topBar} data-theme="dark">
      <Container className={styles.inner}>
        <SmartLink href={address.href} className={cx(styles.item, styles.address)}>
          <Icon name="location" size="md" className={styles.icon} />
          <VisuallyHidden>{address.label}: </VisuallyHidden>
          <LinkLabel>{address.value}</LinkLabel>
        </SmartLink>
        <ul className={styles.contacts}>
          {contacts.map((item) => {
            const body = (
              <>
                <ContactIcon type={item.type} />
                <VisuallyHidden>{item.label}: </VisuallyHidden>
                {/* Phone numbers read left to right in every language. */}
                <LinkLabel className={styles.value} dir="ltr">
                  {item.value}
                </LinkLabel>
              </>
            );
            return (
              <li
                key={`${item.type}-${item.value}`}
                className={styles.contact}
                data-type={item.type}
              >
                {item.href ? (
                  <SmartLink href={item.href} className={styles.item}>
                    {body}
                  </SmartLink>
                ) : (
                  <span className={styles.item}>{body}</span>
                )}
              </li>
            );
          })}
        </ul>
        <LanguageToggle language={language} variant="box" className={styles.language} />
      </Container>
    </div>
  );
}
