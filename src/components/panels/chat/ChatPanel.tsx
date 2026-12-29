import { useEffect, useId, useRef, useState } from 'react';
import { CloseButton } from '@/components/common/CloseButton/CloseButton';
import { ComingSoonButton } from '@/components/common/ComingSoonButton/ComingSoonButton';
import { Icon } from '@/components/common/Icon/Icon';
import { PanelLink } from '@/components/common/PanelLink/PanelLink';
import { SmartLink } from '@/components/common/SmartLink/SmartLink';
import { playChatMorph } from '@/components/panels/chatMorph';
import { PanelDialog } from '@/components/panels/PanelDialog';
import { withBase } from '@/config/basePath';
import { minWidthQuery } from '@/config/breakpoints';
import { useContentNamespace } from '@/hooks/useContent';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useLocale } from '@/i18n/LocaleContext';
import { CHAT_MAX_LENGTH } from '@/services/chatService';
import { ChatSidebar } from './ChatSidebar';
import { useChat } from './useChat';
import styles from './ChatPanel.module.css';

export interface ChatPanelProps {
  open: boolean;
  onClose: () => void;
}

/** The first knowledge domain means "all of them". */
const ALL_DOMAINS = 'all';

/** "Gulf Labs Intelligence" ("MacBook Pro 16" - 6"): the full-window chat. */
export function ChatPanel({ open, onClose }: ChatPanelProps) {
  const locale = useLocale();
  const { data: tools } = useContentNamespace('tools');
  const { data: common } = useContentNamespace('common');

  const [domain, setDomain] = useState(ALL_DOMAINS);
  const { messages, status, send, retry, reset } = useChat(
    locale,
    domain === ALL_DOMAINS ? null : domain,
  );
  const [draft, setDraft] = useState('');

  // The options start open beside the chat on wide screens, closed on small ones.
  const isWide = useMediaQuery(minWidthQuery('md'));
  const canType = useMediaQuery('(pointer: fine)');
  const [toggled, setToggled] = useState(false);
  const sidebarOpen = isWide !== toggled;
  const sidebarId = useId();

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  // Keep the newest message in view.
  useEffect(() => {
    if (messages.length > 0) endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages.length, status]);

  if (!tools || !common) return null;
  const { chat: text, comingSoon } = tools;
  const isStarted = messages.length > 0;

  const closeOverlay = () => {
    if (!isWide) setToggled(false);
  };
  const submit = () => {
    if (send(draft)) setDraft('');
    inputRef.current?.focus();
  };

  return (
    <PanelDialog
      onToggled={playChatMorph}
      open={open}
      label={text.title}
      header={common.header}
      onClose={onClose}
      initialFocus={canType ? inputRef : headingRef}
    >
      <div className={styles.chat}>
        {sidebarOpen && (
          <ChatSidebar
            id={sidebarId}
            text={text}
            domain={domain}
            onDomain={setDomain}
            onNewConversation={() => {
              reset();
              setDraft('');
              closeOverlay();
              inputRef.current?.focus();
            }}
            onSuggestion={(question) => {
              if (send(question)) closeOverlay();
            }}
            onHide={() => {
              setToggled(!toggled);
            }}
          />
        )}

        <div className={styles.main} data-started={isStarted}>
          <div className={styles.bar} data-reveal="0.2">
            {!sidebarOpen && (
              <button
                type="button"
                className={styles.toggle}
                aria-label={text.toggleSidebar}
                aria-expanded="false"
                onClick={() => {
                  setToggled(!toggled);
                }}
              >
                <Icon name="panel-close" size="xl" className={styles.openIcon} />
              </button>
            )}
            <CloseButton label={text.close} className={styles.close} onClick={onClose} />
          </div>

          <div className={styles.scroller}>
            <div className={isStarted ? 'visually-hidden' : styles.hero} data-reveal="0.25">
              <span className={styles.watermark} aria-hidden="true" dir="ltr">
                {text.watermark}
              </span>
              <h1 ref={headingRef} tabIndex={-1} className={styles.heading}>
                {text.headingLead} <em>{text.headingAccent}</em>
              </h1>
              <p className={styles.intro}>
                {text.intro.map((piece) =>
                  piece.strong ? (
                    <strong key={piece.text}>{piece.text}</strong>
                  ) : (
                    <span key={piece.text}>{piece.text}</span>
                  ),
                )}
              </p>
            </div>

            <div
              role="log"
              aria-label={text.log}
              className={styles.log}
              hidden={!isStarted}
              data-reveal="0.25"
            >
              {messages.map((message) => (
                <div key={message.id} className={styles.message} data-from={message.from}>
                  <span className="visually-hidden">
                    {message.from === 'user' ? text.you : text.assistant}:{' '}
                  </span>
                  {message.from === 'assistant' && <Avatar />}
                  <p dir="auto" className={styles.bubble}>
                    {message.text}
                  </p>
                </div>
              ))}

              {status === 'waiting' && (
                <div className={styles.message} data-from="assistant">
                  <Avatar />
                  <p className={styles.bubble}>
                    <span className="visually-hidden">{text.typing}</span>
                    <span className={styles.dots} aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </span>
                  </p>
                </div>
              )}
              {status === 'failed' && (
                <div className={styles.notice}>
                  <p>{text.failure}</p>
                  <button type="button" className={styles.noticeButton} onClick={retry}>
                    {text.retry}
                  </button>
                </div>
              )}
              {status === 'unavailable' && (
                <div className={styles.notice}>
                  <p>{text.unavailable}</p>
                  <ul className={styles.contacts}>
                    {common.footer.contact.items
                      .filter((item) => item.href && ['phone', 'email'].includes(item.type))
                      .map((item) => (
                        <li key={item.value}>
                          <SmartLink href={item.href ?? ''}>
                            <span dir="ltr">{item.value}</span>
                          </SmartLink>
                        </li>
                      ))}
                  </ul>
                  <PanelLink panel="quote" className={styles.noticeButton}>
                    {text.review.cta}
                  </PanelLink>
                </div>
              )}
              <div ref={endRef} />
            </div>
          </div>

          <form
            className={styles.composer}
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
          >
            <div className={styles.box} data-reveal="0.3">
              <div className={styles.inputRow}>
                <Avatar animated />
                <textarea
                  ref={inputRef}
                  className={styles.input}
                  value={draft}
                  dir={draft ? 'auto' : undefined}
                  rows={isStarted ? 1 : 2}
                  maxLength={CHAT_MAX_LENGTH}
                  placeholder={text.placeholder}
                  aria-label={text.inputLabel}
                  enterKeyHint="send"
                  onChange={(event) => {
                    setDraft(event.target.value);
                  }}
                  onKeyDown={(event) => {
                    // Enter sends, Shift+Enter starts a new line; not while composing a character.
                    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) {
                      return;
                    }
                    event.preventDefault();
                    submit();
                  }}
                />
                <ComingSoonButton label={text.voice} note={comingSoon} className={styles.mic}>
                  <Icon name="mic" size="lg" />
                </ComingSoonButton>
              </div>
              <div className={styles.tools}>
                <ComingSoonButton label={text.attach} note={comingSoon} className={styles.tool}>
                  <Icon name="attachment" className={styles.smallIcon} />
                  <span className={styles.toolText}>{text.attach}</span>
                </ComingSoonButton>
                <ComingSoonButton label={text.enhance} note={comingSoon} className={styles.tool}>
                  <Icon name="wand" className={styles.smallIcon} />
                  <span className={styles.toolText}>{text.enhance}</span>
                </ComingSoonButton>
                <button
                  type="submit"
                  className={styles.send}
                  aria-disabled={status === 'waiting' || draft.trim() === ''}
                >
                  {text.send}
                  <Icon name="arrow-forward" size="lg" />
                </button>
              </div>
              <p className={styles.disclaimer}>{text.disclaimer}</p>
            </div>
          </form>
        </div>
      </div>
    </PanelDialog>
  );
}

/**
 * The emblem. Beside the message field it is the chat button's animated picture, which the opening
 * animation carries there; beside the answers it stands still.
 */
function Avatar({ animated = false }: { animated?: boolean }) {
  const still = withBase('/images/gl-chat-emblem-120.webp');
  return (
    <picture className={styles.avatar} data-morph={animated ? 'chat-avatar' : undefined}>
      {animated && <source media="(prefers-reduced-motion: reduce)" srcSet={still} />}
      <img
        src={animated ? withBase('/images/gl-hero-glow-120.webp') : still}
        alt=""
        width={120}
        height={120}
        decoding="async"
      />
    </picture>
  );
}
