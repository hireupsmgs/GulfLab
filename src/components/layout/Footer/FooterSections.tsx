import { ContentImage } from '@/components/common/ContentImage/ContentImage';
import { Icon } from '@/components/common/Icon/Icon';
import { LinkLabel } from '@/components/common/LinkLabel/LinkLabel';
import { SmartLink } from '@/components/common/SmartLink/SmartLink';
import type { CommonContent } from '@/types/content';
import { cx } from '@/utils/cx';
import styles from './FooterSections.module.css';

type FooterContent = CommonContent['footer'];

/** Lets the footer grid place each block by name. */
interface Placeable {
  className?: string;
}

const FOOTER_LOGO_SIZES = '(min-width: 80em) 357px, 240px';

/** Footer logo and the company description. */
export function FooterBrand({
  logo,
  description,
  className,
}: Pick<FooterContent, 'logo' | 'description'> & Placeable) {
  return (
    <div className={cx(styles.brand, className)}>
      <ContentImage image={logo} sizes={FOOTER_LOGO_SIZES} className={styles.logo} />
      <p className={styles.description}>{description}</p>
    </div>
  );
}

/** "Follow us on" + social icon links (the network name is each link's accessible name). */
export function FooterSocial({ social, className }: Pick<FooterContent, 'social'> & Placeable) {
  return (
    <div className={cx(styles.social, className)}>
      <h2 className={styles.inlineTitle}>{social.title}</h2>
      <ul className={styles.socialList}>
        {social.links.map((link) => (
          <li key={link.network}>
            <SmartLink href={link.href} className={styles.socialLink} aria-label={link.label}>
              <Icon name={link.network} size="lg" />
            </SmartLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

export interface FooterLinksProps extends Pick<FooterContent, 'columns'>, Placeable {
  label: string;
}

/** Site map and activity columns inside one footer navigation landmark. */
export function FooterLinks({ columns, label, className }: FooterLinksProps) {
  return (
    <nav aria-label={label} className={cx(styles.links, className)}>
      {columns.map((column) => (
        <div key={column.title}>
          <h2 className={styles.title}>{column.title}</h2>
          <ul className={styles.linkList}>
            {column.links.map((link) => (
              <li key={link.href + link.label}>
                <SmartLink href={link.href} className={styles.link}>
                  <LinkLabel>{link.label}</LinkLabel>
                </SmartLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Address and the outlined "Get direction" button (opens maps in a new tab). */
export function FooterLocation({
  location,
  className,
}: Pick<FooterContent, 'location'> & Placeable) {
  return (
    <div className={cx(styles.location, className)}>
      <h2 className={styles.title}>{location.title}</h2>
      <address className={styles.address}>{location.address}</address>
      <SmartLink href={location.directions.href} className={styles.directions}>
        {location.directions.label}
        <Icon name="distance" size="lg" />
      </SmartLink>
    </div>
  );
}
