import { FloatingChat } from '@/components/layout/FloatingChat/FloatingChat';
import { HeaderBar } from '@/components/layout/Header/HeaderBar';
import { enquiryEmailLink } from '@/components/panels/form/enquiryEmail';
import { EnquiryForm } from '@/components/panels/form/EnquiryForm';
import formStyles from '@/components/panels/form/EnquiryForm.module.css';
import { EnquiryInput } from '@/components/panels/form/EnquiryInput';
import { useEnquiryForm } from '@/components/panels/form/useEnquiryForm';
import { PanelDialog } from '@/components/panels/PanelDialog';
import { useContentNamespace } from '@/hooks/useContent';
import { EMPTY_CONTACT, sendContactMessage, validateContact } from '@/services/contactService';
import { cx } from '@/utils/cx';
import styles from './ContactPanel.module.css';

export interface ContactPanelProps {
  open: boolean;
  onClose: () => void;
}

/** "Contact with us" ("MacBook Pro 16" - 8"): the form over the blurred page, under the header. */
export function ContactPanel({ open, onClose }: ContactPanelProps) {
  const { data: tools } = useContentNamespace('tools');
  const { data: common } = useContentNamespace('common');
  const form = useEnquiryForm({
    empty: EMPTY_CONTACT,
    validate: validateContact,
    send: sendContactMessage,
    onClose,
  });

  if (!tools || !common) return null;
  const text = tools.contact;
  const { fields } = text;
  const { values } = form;
  const email = common.footer.contact.items.find((item) => item.type === 'email')?.href;

  return (
    <PanelDialog
      open={open}
      label={text.title}
      header={common.header}
      onClose={form.close}
      initialFocus={form.status === 'sent' ? form.doneRef : form.headingRef}
    >
      <div className={styles.stage}>
        <HeaderBar solid={false} inPanel className={styles.header} />
        <div className={cx(formStyles.overlay, styles.overlay)}>
          <div className={styles.panel}>
            <EnquiryForm
              form={form}
              text={text}
              heading={text.title}
              submitIcon="arrow-forward"
              emailLink={
                email &&
                enquiryEmailLink(email, text.emailSubject, [
                  [fields.fullName, values.fullName],
                  [fields.email, values.email],
                  [fields.mobileNumber, values.mobileNumber],
                  [fields.comments, values.comments],
                ])
              }
            >
              <EnquiryInput form={form} text={text} name="fullName" wide />
              <EnquiryInput form={form} text={text} name="email" required />
              <EnquiryInput form={form} text={text} name="mobileNumber" />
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
