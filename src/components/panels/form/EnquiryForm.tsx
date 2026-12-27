import { useId, type ReactNode } from 'react';
import { Button } from '@/components/common/Button/Button';
import { Icon } from '@/components/common/Icon/Icon';
import type { IconName } from '@/components/common/Icon/icons';
import { LinkLabel } from '@/components/common/LinkLabel/LinkLabel';
import type { EnquiryTextContent } from '@/types/content';
import type { EnquiryFormState } from './useEnquiryForm';
import styles from './EnquiryForm.module.css';

export type EnquiryText = EnquiryTextContent;

export interface EnquiryFormProps<Values extends { terms: boolean }> {
  form: EnquiryFormState<Values>;
  text: EnquiryText;
  heading: string;
  submitIcon: IconName;
  /** mailto: link with the filled-in form, offered when it can't be sent. */
  emailLink: string | undefined;
  /** The fields. */
  children: ReactNode;
}

/**
 * The form of a panel: close button, heading, the given fields, terms, messages and buttons; and
 * the thank-you text once it was sent. Panels adjust its spacing with the --form-… properties.
 */
export function EnquiryForm<Values extends { terms: boolean }>({
  form,
  text,
  heading,
  submitIcon,
  emailLink,
  children,
}: EnquiryFormProps<Values>) {
  const termsErrorId = useId();
  const { status, errors, headingRef, doneRef } = form;

  return (
    <>
      <button type="button" className={styles.close} aria-label={text.close} onClick={form.close}>
        <Icon name="cancel" className={styles.closeIcon} />
      </button>

      {status === 'sent' ? (
        <div className={styles.sent}>
          <h2 ref={doneRef} tabIndex={-1} className={styles.heading}>
            {text.success.title}
          </h2>
          <p role="status">{text.success.message}</p>
          <Button className={styles.submit} onClick={form.close}>
            {text.success.done}
          </Button>
        </div>
      ) : (
        <form
          noValidate
          className={styles.form}
          aria-busy={status === 'sending'}
          onSubmit={(event) => void form.submit(event)}
        >
          <h2 ref={headingRef} tabIndex={-1} className={styles.heading}>
            {heading}
          </h2>

          {children}

          <div>
            <label className={styles.terms}>
              <input
                type="checkbox"
                name="terms"
                checked={form.values.terms}
                aria-required="true"
                aria-invalid={errors.terms ? true : undefined}
                aria-describedby={errors.terms ? termsErrorId : undefined}
                onChange={(event) => {
                  form.change('terms', event.target.checked);
                }}
              />
              <span>{text.terms}</span>
            </label>
            {errors.terms && (
              <span id={termsErrorId} className={styles.error}>
                {text.errors[errors.terms]}
              </span>
            )}
            <p className={styles.privacy}>
              {text.privacyLead} <strong>{text.privacyLabel}</strong>
            </p>
          </div>

          {/* Invisible to people; bots that fill in every field give themselves away. */}
          <div className={styles.trap} aria-hidden="true">
            <input
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={form.trap}
              onChange={(event) => {
                form.setTrap(event.target.value);
              }}
            />
          </div>

          <div role="alert" className={styles.alert}>
            {(status === 'failed' || status === 'unavailable') && (
              <p>
                {status === 'failed' ? text.failure : text.unavailable}{' '}
                {emailLink && <a href={emailLink}>{text.emailCta}</a>}
              </p>
            )}
          </div>

          <div className={styles.actions}>
            <Button
              type="submit"
              className={styles.submit}
              icon={submitIcon}
              aria-disabled={status === 'sending'}
            >
              {status === 'sending' ? text.sending : text.submit}
            </Button>
            <button type="button" className={styles.cancel} onClick={form.close}>
              <LinkLabel>{text.cancel}</LinkLabel>
            </button>
          </div>
        </form>
      )}
    </>
  );
}
