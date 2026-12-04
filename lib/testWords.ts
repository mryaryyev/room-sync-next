import i18next from 'i18next';
import en from '@/public/locales/en/common.json';
import ko from '@/public/locales/ko/common.json';
import tr from '@/public/locales/tr/common.json';
import { intlLocale, type Locale, type Words } from './i18n';

export const RESOURCES = { ko, tr, en } as const;

/** For unit tests: the real translation files, without React or Next. */
export function wordsFor(locale: Locale): Words {
  const i18n = i18next.createInstance();
  void i18n.init({
    lng: locale,
    resources: { [locale]: { common: RESOURCES[locale] } },
    defaultNS: 'common',
    interpolation: { escapeValue: false },
    initAsync: false,
  });
  return { t: i18n.t.bind(i18n), intl: intlLocale(locale) };
}
