import { useTranslation } from 'next-i18next/pages';
import { intlLocale, type Words } from './i18n';

/** The page's language, as the translator and the Intl tag the formatting functions take. */
export function useWords(): Words {
  const { t, i18n } = useTranslation('common');
  return { t, intl: intlLocale(i18n.language) };
}
