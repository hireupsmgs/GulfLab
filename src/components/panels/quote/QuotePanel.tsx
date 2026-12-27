import { ContentImage } from '@/components/common/ContentImage/ContentImage';
import { FloatingChat } from '@/components/layout/FloatingChat/FloatingChat';
import { EnquiryForm } from '@/components/panels/form/EnquiryForm';
import formStyles from '@/components/panels/form/EnquiryForm.module.css';
import { EnquiryInput } from '@/components/panels/form/EnquiryInput';
import { FormField } from '@/components/panels/form/FormField';
import { useEnquiryForm } from '@/components/panels/form/useEnquiryForm';
import { PanelDialog } from '@/components/panels/PanelDialog';
import { useContentNamespace } from '@/hooks/useContent';
import { EMPTY_QUOTE, sendQuoteRequest, validateQuote } from '@/services/quoteService';
import { quoteEmailLink } from './quoteEmail';
import styles from './QuotePanel.module.css';

export interface QuotePanelProps {
  open: boolean;
  onClose: () => void;
}

/** The dropdowns, and the content list each one offers. */
const DROPDOWNS = {
  serviceLocation: 'serviceLocations',
  serviceIndustry: 'serviceIndustries',
  enquiryType: 'enquiryTypes',
} as const;

/** "Request a quote" ("MacBook Pro 16" - 7"): a photo and the form over the blurred page. */
export function QuotePanel({ open, onClose }: QuotePanelProps) {
  const { data: tools } = useContentNamespace('tools');
  const { data: common } = useContentNamespace('common');
  const form = useEnquiryForm({
    empty: EMPTY_QUOTE,
    validate: validateQuote,
    send: sendQuoteRequest,
    onClose,
  });

  if (!tools || !common) return null;
  const text = tools.quote;
  const email = common.footer.contact.items.find((item) => item.type === 'email')?.href;

  const dropdown = (name: keyof typeof DROPDOWNS, required = false) => {
    const code = form.errors[name];
    return (
      <FormField
        label={text.fields[name]}
        required={required}
        dropdown
        error={code && text.errors[code]}
      >
        {(control) => (
          <select
            {...control}
            name={name}
            data-empty={!form.values[name]}
            value={form.values[name]}
            onChange={(event) => {
              form.change(name, event.target.value);
            }}
          >
            <option value="">{text.select}</option>
            {text[DROPDOWNS[name]].map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        )}
      </FormField>
    );
  };

  return (
    <PanelDialog
      open={open}
      label={`${text.titleLead} ${text.titleAccent}`}
      header={common.header}
      onClose={form.close}
      initialFocus={form.status === 'sent' ? form.doneRef : form.headingRef}
    >
      <div className={formStyles.overlay}>
        <div className={styles.panel}>
          <div className={styles.photo} data-theme="dark">
            <ContentImage image={text.image} fill priority sizes="(min-width: 64em) 34vw, 100vw" />
            <p className={styles.title}>
              {text.titleLead} <strong>{text.titleAccent}</strong>
            </p>
          </div>

          <div className={styles.body}>
            <EnquiryForm
              form={form}
              text={text}
              heading={text.heading}
              submitIcon="arrow-outward"
              emailLink={email && quoteEmailLink(email, form.values, text)}
            >
              <EnquiryInput form={form} text={text} name="fullName" />
              {dropdown('serviceLocation', true)}
              <EnquiryInput form={form} text={text} name="mobileNumber" />
              <EnquiryInput form={form} text={text} name="email" required />
              {dropdown('serviceIndustry')}
              {dropdown('enquiryType', true)}
              <EnquiryInput form={form} text={text} name="comments" wide />
            </EnquiryForm>
          </div>
        </div>
      </div>
      <span className={formStyles.chat}>
        <FloatingChat />
      </span>
    </PanelDialog>
  );
}
