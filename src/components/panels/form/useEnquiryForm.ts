import { useEffect, useRef, useState, type SyntheticEvent } from 'react';
import { useLocale } from '@/i18n/LocaleContext';
import { createRequestId, type EnquiryDetails, type EnquiryErrors } from '@/services/enquiry';
import { NotConfiguredError } from '@/services/http/errors';

export type EnquiryStatus = 'editing' | 'sending' | 'sent' | 'failed' | 'unavailable';

export interface EnquiryFormOptions<Values> {
  empty: Values;
  validate: (values: Values) => EnquiryErrors<Values>;
  send: (values: Values, details: EnquiryDetails) => Promise<void>;
  onClose: () => void;
}

/** Values, checks and sending of a form in a panel; EnquiryForm draws it. */
export function useEnquiryForm<Values extends object>({
  empty,
  validate,
  send,
  onClose,
}: EnquiryFormOptions<Values>) {
  const locale = useLocale();
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<EnquiryErrors<Values>>({});
  const [status, setStatus] = useState<EnquiryStatus>('editing');
  const [trap, setTrap] = useState('');
  /** Same id for every attempt to send one enquiry, so the server can ignore repeats. */
  const requestId = useRef('');
  const sending = useRef(false);

  const headingRef = useRef<HTMLHeadingElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (status === 'sent') doneRef.current?.focus();
  }, [status]);

  const change = <Field extends keyof Values>(field: Field, value: Values[Field]) => {
    const next = { ...values, [field]: value };
    setValues(next);
    // Changed text is a new enquiry, not a repeat of the one that failed.
    requestId.current = '';
    // A field that was marked wrong is re-checked while it is being corrected.
    if (errors[field]) setErrors({ ...errors, [field]: validate(next)[field] });
  };

  /** Checks a filled-in field when it is left; empty ones wait until the form is sent. */
  const check = (field: keyof Values) => {
    if (values[field]) setErrors({ ...errors, [field]: validate(values)[field] });
  };

  const close = () => {
    onClose();
    if (status !== 'sent') return;
    setValues(empty);
    setStatus('editing');
  };

  const submit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    // A ref, not state: a second click can arrive before React re-renders.
    if (sending.current) return;

    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setStatus('editing');
      Array.from(event.currentTarget.elements)
        .filter((element) => element instanceof HTMLElement)
        .find((element) => (element.getAttribute('name') ?? '') in found)
        ?.focus();
      return;
    }

    sending.current = true;
    requestId.current ||= createRequestId();
    setStatus('sending');
    try {
      await send(values, { locale, requestId: requestId.current, website: trap });
      requestId.current = '';
      setStatus('sent');
    } catch (error) {
      setStatus(error instanceof NotConfiguredError ? 'unavailable' : 'failed');
    } finally {
      sending.current = false;
    }
  };

  return {
    values,
    errors,
    status,
    trap,
    setTrap,
    change,
    check,
    submit,
    close,
    headingRef,
    doneRef,
  };
}

export type EnquiryFormState<Values extends object> = ReturnType<typeof useEnquiryForm<Values>>;
