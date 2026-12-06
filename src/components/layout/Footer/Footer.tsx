import { Container } from '@/components/layout/Container/Container';
import { useContent } from '@/hooks/useContent';
import { BackToTop } from './BackToTop';
import { ContactList } from './ContactList';
import { FooterBottomBar } from './FooterBottomBar';
import { FooterBrand, FooterLinks, FooterLocation, FooterSocial } from './FooterSections';
import { Watermark } from './Watermark';
import styles from './Footer.module.css';

/** Keeps roughly the footer's height while content loads, so the page doesn't jump. */
function FooterSkeleton() {
  return (
    <footer
      className={styles.footer}
      aria-hidden="true"
      data-theme="dark"
      data-testid="footer-skeleton"
    >
      <div className={styles.skeleton} />
    </footer>
  );
}

/** Site footer: brand, footer navigation, location, contacts, partner row and bottom bar. */
export function Footer() {
  const footer = useContent('common.footer');
  const a11y = useContent('common.a11y');

  if (!footer.data || !a11y.data) return <FooterSkeleton />;

  const content = footer.data;

  return (
    <footer className={styles.footer} data-theme="dark">
      <Container className={styles.main}>
        <Watermark text={content.watermark} className={styles.watermark} />
        <BackToTop label={content.backToTop} className={styles.top} />
        <FooterBrand
          logo={content.logo}
          description={content.description}
          className={styles.brand}
        />
        <FooterLinks
          columns={content.columns}
          label={a11y.data.footerNav}
          className={styles.links}
        />
        <FooterLocation location={content.location} className={styles.location} />
        <div className={styles.contact}>
          <h2 className={styles.title}>{content.contact.title}</h2>
          <ContactList items={content.contact.items} />
        </div>
        <FooterSocial social={content.social} className={styles.social} />
        <div className={styles.parent}>
          <h2 className={styles.parentTitle}>{content.parent.title}</h2>
          <ContactList items={content.parent.items} variant="inline" />
        </div>
      </Container>
      <FooterBottomBar bottomBar={content.bottomBar} />
    </footer>
  );
}
