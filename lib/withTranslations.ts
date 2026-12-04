import type { GetStaticProps } from 'next';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { i18nConfig } from './i18n';

/**
 * getStaticProps for every page: the page stays static (built once per language) and gets the
 * translations of its language, so the first paint is already in the right language.
 */
export const withTranslations: GetStaticProps = async ({ locale }) => ({
  props: await serverSideTranslations(locale ?? 'ko', ['common'], i18nConfig),
});
