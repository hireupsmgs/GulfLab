import { createContext, useContext } from 'react';
import { DEFAULT_LOCALE, type Locale } from '@/config/constants';

/** Provided by LocaleLayout from the current URL. */
export const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

/** The language of the page being shown. */
export function useLocale(): Locale {
  return useContext(LocaleContext);
}
