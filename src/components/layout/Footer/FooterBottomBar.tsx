import { Fragment } from 'react';
import { ContentImage } from '@/components/common/ContentImage/ContentImage';
import { LinkLabel } from '@/components/common/LinkLabel/LinkLabel';
import { SmartLink } from '@/components/common/SmartLink/SmartLink';
import { Container } from '@/components/layout/Container/Container';
import type { CommonContent } from '@/types/content';
import { cx } from '@/utils/cx';
import styles from './FooterBottomBar.module.css';

export interface FooterBottomBarProps {
  bottomBar: CommonContent['footer']['bottomBar'];
}

/** Copyright, useful links and credit on the left; "Powered by" partner logo on the right. */
export function FooterBottomBar({ bottomBar }: FooterBottomBarProps) {
  const { copyright, usefulLinksLabel, usefulLinks, credit, poweredBy } = bottomBar;
  const links = [...usefulLinks, credit];

  return (
    <div className={styles.bar}>
      <Container className={styles.inner}>
        <div className={styles.legal}>
          <p>{copyright}</p>
          <Separator className={styles.joiner} />
          <p className={styles.links}>
            <span>{usefulLinksLabel}</span>
            {links.map((link, index) => (
              <Fragment key={link.label}>
                {index > 0 && <Separator />}
                <SmartLink href={link.href} className={styles.link}>
                  <LinkLabel>{link.label}</LinkLabel>
                </SmartLink>
              </Fragment>
            ))}
          </p>
        </div>
        <p className={styles.powered}>
          <span>{poweredBy.label}</span>
          <SmartLink href={poweredBy.href} className={styles.partner}>
            <ContentImage image={poweredBy.logo} />
          </SmartLink>
        </p>
      </Container>
    </div>
  );
}

function Separator({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cx(styles.separator, className)}>
      |
    </span>
  );
}
