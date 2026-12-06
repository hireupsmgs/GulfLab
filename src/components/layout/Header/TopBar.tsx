import { useEffect, useState } from 'react';
import { Icon } from '@/components/common/Icon/Icon';
import { SmartLink } from '@/components/common/SmartLink/SmartLink';
import { Container } from '@/components/layout/Container/Container';
import type { CommonContent } from '@/types/content';
import { isDeskOpen } from './deskStatus';
import styles from './TopBar.module.css';

export interface TopBarProps {
  topBar: CommonContent['header']['topBar'];
  social: CommonContent['footer']['social']['links'];
}

/** Re-checks the opening hours every minute so the status flips without a reload. */
function useDeskOpen(desk: TopBarProps['topBar']['desk']) {
  const [open, setOpen] = useState(() => isDeskOpen(desk, new Date()));
  useEffect(() => {
    const update = () => {
      setOpen(isDeskOpen(desk, new Date()));
    };
    update();
    const timer = window.setInterval(update, 60_000);
    return () => {
      window.clearInterval(timer);
    };
  }, [desk]);
  return open;
}

/** Blue strip above the header bar: social links, customer service number and desk status. */
export function TopBar({ topBar, social }: TopBarProps) {
  const open = useDeskOpen(topBar.desk);
  const { customerService } = topBar;

  return (
    <div className={styles.topBar} data-theme="dark">
      <Container className={styles.inner}>
        <div className={styles.follow}>
          <span className={styles.followLabel}>{topBar.followUs}</span>
          <ul className={styles.socialList}>
            {social.map((link) => (
              <li key={link.network}>
                <SmartLink href={link.href} className={styles.iconLink} aria-label={link.label}>
                  <Icon name={link.network} size="md" />
                </SmartLink>
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.info}>
          <SmartLink href={customerService.href} className={styles.phone}>
            <Icon name="phone" size="sm" />
            <span className={styles.phoneLabel}>{customerService.label}</span>
            <span>{customerService.value}</span>
          </SmartLink>
          <p className={styles.status} data-open={open}>
            <span className={styles.dot} aria-hidden="true" />
            <span className={styles.statusText}>
              {open ? topBar.desk.open : topBar.desk.closed}
            </span>
          </p>
        </div>
      </Container>
    </div>
  );
}
