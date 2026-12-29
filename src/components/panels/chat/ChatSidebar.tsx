import { useId, useState } from 'react';
import { Icon } from '@/components/common/Icon/Icon';
import { PanelLink } from '@/components/common/PanelLink/PanelLink';
import type { ToolsContent } from '@/types/content';
import styles from './ChatPanel.module.css';

export interface ChatSidebarProps {
  id: string;
  text: ToolsContent['chat'];
  domain: string;
  onDomain: (id: string) => void;
  onNewConversation: () => void;
  onSuggestion: (question: string) => void;
  onHide: () => void;
}

/** How many knowledge domains show before "Learn More". */
const DOMAINS_SHOWN = 3;

/** White column with the conversation options; phones and tablets open it over the chat. */
export function ChatSidebar({
  id,
  text,
  domain,
  onDomain,
  onNewConversation,
  onSuggestion,
  onHide,
}: ChatSidebarProps) {
  const domainsId = useId();
  const [showAll, setShowAll] = useState(false);

  // The chosen domain always stays visible: when it is one of the later ones, it takes the last place.
  const [lastPlace, setLastPlace] = useState(domain);
  const first = text.domains.slice(0, DOMAINS_SHOWN);
  const swapped = text.domains.slice(DOMAINS_SHOWN).find((option) => option.id === lastPlace);
  if (swapped) first[DOMAINS_SHOWN - 1] = swapped;
  const rest = text.domains.filter((option) => !first.includes(option));

  const renderDomain = (option: (typeof text.domains)[number]) => (
    <button
      key={option.id}
      type="button"
      className={styles.domain}
      aria-pressed={option.id === domain}
      onClick={() => {
        onDomain(option.id);
      }}
    >
      {option.label}
    </button>
  );

  return (
    <aside
      id={id}
      className={styles.sidebar}
      aria-label={text.toggleSidebar}
      data-reveal="0.15"
      data-reveal-from="side"
    >
      <div className={styles.sidebarTop}>
        <h2 className={styles.sidebarTitle}>{text.title}</h2>
        <button
          type="button"
          className={styles.toggle}
          aria-label={text.toggleSidebar}
          aria-expanded="true"
          aria-controls={id}
          onClick={onHide}
        >
          <Icon name="panel-close" size="xl" />
        </button>
      </div>

      <div className={styles.sidebarSection}>
        <button type="button" className={styles.newConversation} onClick={onNewConversation}>
          <Icon name="add-circle" size="lg" />
          {text.newConversation}
        </button>
      </div>

      <section className={styles.sidebarSection}>
        <h3 className={styles.sidebarLabel}>{text.domainsLabel}</h3>
        <div role="group" aria-label={text.domainsLabel}>
          <div className={styles.domains}>{first.map(renderDomain)}</div>
          {rest.length > 0 && (
            <div id={domainsId} className={styles.moreDomains} data-open={showAll} inert={!showAll}>
              <div className={styles.moreDomainsClip}>
                <div className={styles.moreDomainsList}>{rest.map(renderDomain)}</div>
              </div>
            </div>
          )}
          {rest.length > 0 && (
            <button
              type="button"
              className={styles.domainsToggle}
              aria-expanded={showAll}
              aria-controls={domainsId}
              onClick={() => {
                // Only while closing, so that no domain changes place under the pointer.
                if (showAll) setLastPlace(domain);
                setShowAll(!showAll);
              }}
            >
              {showAll ? text.domainsLess : text.domainsMore}
            </button>
          )}
        </div>
      </section>

      <section className={styles.sidebarSection}>
        <h3 className={styles.sidebarLabel}>{text.suggestionsLabel}</h3>
        <ul className={styles.suggestions}>
          {text.suggestions.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className={styles.suggestion}
                onClick={() => {
                  onSuggestion(item.title);
                }}
              >
                <Icon name={item.icon} className={styles.smallIcon} />
                <span>
                  {item.title}
                  <span className={styles.suggestionNote}>{item.subtitle}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.review} data-theme="dark">
        <h3 className={styles.reviewTitle}>{text.review.title}</h3>
        <p className={styles.reviewText}>{text.review.text}</p>
        <PanelLink panel="quote" className={styles.reviewLink}>
          {text.review.cta}
          <Icon name="arrow-forward" size="lg" />
        </PanelLink>
      </section>
    </aside>
  );
}
