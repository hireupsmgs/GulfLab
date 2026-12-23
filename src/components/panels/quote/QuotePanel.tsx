import { useEffect, useRef, useState, type SyntheticEvent } from 'react';
import { Button } from '@/components/common/Button/Button';
import { ContentImage } from '@/components/common/ContentImage/ContentImage';
import { Icon } from '@/components/common/Icon/Icon';
import { FloatingChat } from '@/components/layout/FloatingChat/FloatingChat';
import { PanelDialog } from '@/components/panels/PanelDialog';
import { useContentNamespace } from '@/hooks/useContent';
import { useLocale } from '@/i18n/LocaleContext';
import { NotConfiguredError } from '@/services/http/errors';
import {
  createRequestId,
  EMPTY_QUOTE,
  QUOTE_LIMITS,
  sendQuoteRequest,
  validateQuote,
  type QuoteErrors,
  type QuoteValues,
} from '@/services/quoteService';
import { quoteEmailLink } from './quoteEmail';
import { QuoteField } from './QuoteField';
import styles from './QuotePanel.module.css';

export interface QuotePanelProps {
  open: boolean;
  onClose: () => void;
}

type Status = 'editing' | 'sending' | 'sent' | 'failed' | 'unavailable';

/** "Request a quote" ("MacBook Pro 16" - 7"): a photo and the form over the blurred page. */
export function QuotePanel({ open, onClose }: QuotePanelProps) {
  const locale = useLocale();
  const { data: tools } = useContentNamespace('tools');
  const { data: common } = useContentNamespace('common');

  const [values, setValues] = useState<QuoteValues>(EMPTY_QUOTE);
  const [errors, setErrors] = useState<QuoteErrors>({});
  const [status, setStatus] = useState<Status>('editing');
  const [trap, setTrap] = useState('');
  /** Same id for every attempt to send one enquiry, so the server can ignore repeats. */
  const requestId = useRef('');
  const sending = useRef(false);

  const formRef = useRef<HTMLFormElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (status === 'sent') doneRef.current?.focus();
  }, [status]);

  if (!tools || !common) return null;
  const text = tools.quote;
  const email = common.footer.contact.items.find((item) => item.type === 'email')?.href;

  const change = <Field extends keyof QuoteValues>(field: Field, value: QuoteValues[Field]) => {
    const next = { ...values, [field]: value };
    setValues(next);
    // Changed text is a new enquiry, not a repeat of the one that failed.
    requestId.current = '';
    // A field that was marked wrong is re-checked while it is being corrected.
    if (errors[field]) setErrors({ ...errors, [field]: validateQuote(next)[field] });
  };

  /** Checks a filled-in field when it is left; empty ones wait until the form is sent. */
  const check = (field: keyof QuoteValues) => {
    if (values[field]) setErrors({ ...errors, [field]: validateQuote(values)[field] });
  };

  const close = () => {
    onClose();
    if (status !== 'sent') return;
    setValues(EMPTY_QUOTE);
    setStatus('editing');
  };

  const submit = async (event: SyntheticEvent) => {
    event.preventDefault();
    // A ref, not state: a second click can arrive before React re-renders.
    if (sending.current) return;

    const found = validateQuote(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setStatus('editing');
      const names = Object.keys(found);
      Array.from(formRef.current?.elements ?? [])
        .filter((element) => element instanceof HTMLElement)
        .find((element) => names.includes(element.getAttribute('name') ?? ''))
        ?.focus();
      return;
    }

    sending.current = true;
    requestId.current ||= createRequestId();
    setStatus('sending');
    try {
      await sendQuoteRequest(values, { locale, requestId: requestId.current, website: trap });
      requestId.current = '';
      setStatus('sent');
    } catch (error) {
      setStatus(error instanceof NotConfiguredError ? 'unavailable' : 'failed');
    } finally {
      sending.current = false;
    }
  };

  const errorText = (field: keyof QuoteValues) => {
    const code = errors[field];
    return code && text.errors[code];
  };

  const options = (items: { id: string; label: string }[]) => (
    <>
      <option value="">{text.select}</option>
      {items.map((item) => (
        <option key={item.id} value={item.id}>
          {item.label}
        </option>
      ))}
    </>
  );

  /** Numbers and addresses read left to right; the empty field's hint follows the page. */
  const ltr = (value: string) => (value ? 'ltr' : undefined);

  return (
    <PanelDialog
      open={open}
      label={`${text.titleLead} ${text.titleAccent}`}
      header={common.header}
      onClose={close}
      initialFocus={status === 'sent' ? doneRef : headingRef}
    >
      <div className={styles.overlay}>
        <div className={styles.panel}>
          <div className={styles.photo} data-theme="dark">
            <ContentImage image={text.image} fill priority sizes="(min-width: 64em) 34vw, 100vw" />
            <p className={styles.title}>
              {text.titleLead} <strong>{text.titleAccent}</strong>
            </p>
          </div>

          <div className={styles.body}>
            <button type="button" className={styles.close} aria-label={text.close} onClick={close}>
              <Icon name="cancel" className={styles.closeIcon} />
            </button>

            {status === 'sent' ? (
              <div className={styles.sent}>
                <h2 ref={doneRef} tabIndex={-1} className={styles.heading}>
                  {text.success.title}
                </h2>
                <p role="status">{text.success.message}</p>
                <Button className={styles.submit} onClick={close}>
                  {text.success.done}
                </Button>
              </div>
            ) : (
              <form
                ref={formRef}
                noValidate
                className={styles.form}
                aria-busy={status === 'sending'}
                onSubmit={(event) => void submit(event)}
              >
                <h2 ref={headingRef} tabIndex={-1} className={styles.heading}>
                  {text.heading}
                </h2>

                <QuoteField label={text.fields.fullName}>
                  {(control) => (
                    <input
                      {...control}
                      name="fullName"
                      autoComplete="name"
                      maxLength={QUOTE_LIMITS.fullName}
                      placeholder={text.typeHere}
                      value={values.fullName}
                      onChange={(event) => {
                        change('fullName', event.target.value);
                      }}
                    />
                  )}
                </QuoteField>

                <QuoteField
                  label={text.fields.serviceLocation}
                  required
                  dropdown
                  error={errorText('serviceLocation')}
                >
                  {(control) => (
                    <select
                      {...control}
                      name="serviceLocation"
                      data-empty={!values.serviceLocation}
                      value={values.serviceLocation}
                      onChange={(event) => {
                        change('serviceLocation', event.target.value);
                      }}
                    >
                      {options(text.serviceLocations)}
                    </select>
                  )}
                </QuoteField>

                <QuoteField label={text.fields.mobileNumber} error={errorText('mobileNumber')}>
                  {(control) => (
                    <input
                      {...control}
                      name="mobileNumber"
                      type="tel"
                      dir={ltr(values.mobileNumber)}
                      autoComplete="tel"
                      maxLength={QUOTE_LIMITS.mobileNumber}
                      placeholder={text.typeHere}
                      value={values.mobileNumber}
                      onChange={(event) => {
                        change('mobileNumber', event.target.value);
                      }}
                      onBlur={() => {
                        check('mobileNumber');
                      }}
                    />
                  )}
                </QuoteField>

                <QuoteField label={text.fields.email} required error={errorText('email')}>
                  {(control) => (
                    <input
                      {...control}
                      name="email"
                      type="email"
                      dir={ltr(values.email)}
                      autoComplete="email"
                      maxLength={QUOTE_LIMITS.email}
                      placeholder={text.typeHere}
                      value={values.email}
                      onChange={(event) => {
                        change('email', event.target.value);
                      }}
                      onBlur={() => {
                        check('email');
                      }}
                    />
                  )}
                </QuoteField>

                <QuoteField label={text.fields.serviceIndustry} dropdown>
                  {(control) => (
                    <select
                      {...control}
                      name="serviceIndustry"
                      data-empty={!values.serviceIndustry}
                      value={values.serviceIndustry}
                      onChange={(event) => {
                        change('serviceIndustry', event.target.value);
                      }}
                    >
                      {options(text.serviceIndustries)}
                    </select>
                  )}
                </QuoteField>

                <QuoteField
                  label={text.fields.enquiryType}
                  required
                  dropdown
                  error={errorText('enquiryType')}
                >
                  {(control) => (
                    <select
                      {...control}
                      name="enquiryType"
                      data-empty={!values.enquiryType}
                      value={values.enquiryType}
                      onChange={(event) => {
                        change('enquiryType', event.target.value);
                      }}
                    >
                      {options(text.enquiryTypes)}
                    </select>
                  )}
                </QuoteField>

                <QuoteField label={text.fields.comments} wide>
                  {(control) => (
                    <textarea
                      {...control}
                      name="comments"
                      rows={2}
                      maxLength={QUOTE_LIMITS.comments}
                      placeholder={text.typeHere}
                      value={values.comments}
                      onChange={(event) => {
                        change('comments', event.target.value);
                      }}
                    />
                  )}
                </QuoteField>

                <div className={styles.wide}>
                  <label className={styles.terms}>
                    <input
                      type="checkbox"
                      name="terms"
                      checked={values.terms}
                      aria-required="true"
                      aria-invalid={errors.terms ? true : undefined}
                      aria-describedby={errors.terms ? 'quote-terms-error' : undefined}
                      onChange={(event) => {
                        change('terms', event.target.checked);
                      }}
                    />
                    <span>{text.terms}</span>
                  </label>
                  {errors.terms && (
                    <span id="quote-terms-error" className={styles.error}>
                      {errorText('terms')}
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
                    value={trap}
                    onChange={(event) => {
                      setTrap(event.target.value);
                    }}
                  />
                </div>

                <div role="alert" className={styles.alert}>
                  {(status === 'failed' || status === 'unavailable') && (
                    <p>
                      {status === 'failed' ? text.failure : text.unavailable}{' '}
                      {email && <a href={quoteEmailLink(email, values, text)}>{text.emailCta}</a>}
                    </p>
                  )}
                </div>

                <div className={styles.actions}>
                  <Button
                    type="submit"
                    className={styles.submit}
                    icon="arrow-outward"
                    aria-disabled={status === 'sending'}
                  >
                    {status === 'sending' ? text.sending : text.submit}
                  </Button>
                  <button type="button" className={styles.cancel} onClick={close}>
                    {text.cancel}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
      <span className={styles.chat}>
        <FloatingChat />
      </span>
    </PanelDialog>
  );
}
