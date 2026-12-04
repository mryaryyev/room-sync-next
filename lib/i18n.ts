import type { TFunction } from 'i18next';
import type { UserConfig } from 'next-i18next/pages';

/** Screen languages. Korean first: the desk this dashboard is built for works in Korean. */
export const LOCALES = ['ko', 'tr', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

/**
 * One config for Next's locale routing (next.config.ts) and next-i18next (pages and _app), so
 * the two never disagree. Passed explicitly, so no next-i18next.config.js file is needed.
 * Korean is the default and has no prefix: "/" is Korean, "/tr" Turkish, "/en/timeline" English.
 */
export const i18nConfig: UserConfig = {
  i18n: { defaultLocale: 'ko', locales: [...LOCALES], localeDetection: false },
  defaultNS: 'common',
  // React escapes text itself; escaping here too would show "&amp;" on screen.
  interpolation: { escapeValue: false },
};

/** Native names for the language switch. */
export const LOCALE_NAMES: Record<Locale, string> = { ko: '한국어', tr: 'Türkçe', en: 'English' };

// Intl wants a full tag for dates ("12월 4일 (금)", "4 Ara Cum", "Fri, Dec 4").
const INTL: Record<Locale, string> = { ko: 'ko-KR', tr: 'tr-TR', en: 'en-US' };

export function intlLocale(locale: string | undefined): string {
  return INTL[locale as Locale] ?? INTL.ko;
}

/** What the pure formatting functions need: the translator and the Intl tag for dates. */
export interface Words {
  t: TFunction;
  intl: string;
}
