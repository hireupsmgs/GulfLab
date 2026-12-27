import { LOCALE_DIRECTION } from '@/config/constants';
import { useLocale } from '@/i18n/LocaleContext';
import { ENQUIRY_LIMITS } from '@/services/enquiry';
import { FormField } from './FormField';
import type { EnquiryText } from './EnquiryForm';
import type { EnquiryFormState } from './useEnquiryForm';

interface PersonValues {
  fullName: string;
  email: string;
  mobileNumber: string;
  comments: string;
}

const INPUTS = {
  fullName: { autoComplete: 'name' },
  // Checked when the field is left. Numbers and addresses read left to right in every language.
  email: { type: 'email', autoComplete: 'email' },
  mobileNumber: { type: 'tel', autoComplete: 'tel' },
} as const;

export interface EnquiryInputProps<Values extends PersonValues> {
  form: EnquiryFormState<Values>;
  name: keyof PersonValues;
  text: EnquiryText & { fields: PersonValues };
  required?: boolean;
  wide?: boolean;
}

/** One of the text fields every form has: name, email, mobile number or comments. */
export function EnquiryInput<Values extends PersonValues>({
  form,
  name,
  text,
  required,
  wide,
}: EnquiryInputProps<Values>) {
  const locale = useLocale();
  const value = form.values[name];
  const code = form.errors[name];
  const shared = {
    name,
    value,
    maxLength: ENQUIRY_LIMITS[name],
    placeholder: text.typeHere,
    onChange: (event: { target: { value: string } }) => {
      form.change(name, event.target.value);
    },
  };

  return (
    <FormField
      label={text.fields[name]}
      required={required}
      wide={wide}
      error={code && text.errors[code]}
    >
      {(control) => {
        if (name === 'comments') return <textarea {...control} {...shared} rows={2} />;
        const input = INPUTS[name];
        return (
          <input
            {...control}
            {...shared}
            {...input}
            // The empty field's hint follows the page (browsers start phone fields at the left).
            dir={'type' in input && value ? 'ltr' : LOCALE_DIRECTION[locale]}
            onBlur={() => {
              form.check(name);
            }}
          />
        );
      }}
    </FormField>
  );
}
