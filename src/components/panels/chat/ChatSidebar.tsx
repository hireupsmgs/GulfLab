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
        <div role="group" aria-label={text.domainsLabel} className={styles.domains}>
          {text.domains.map((option) => (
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
          ))}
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
          <Icon name="arrow-outward" size="lg" />
        </PanelLink>
      </section>
    </aside>
  );
}
