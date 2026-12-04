import type { Words } from '@/lib/i18n';

// The API sends these as plain strings; an unknown value is shown as it comes, not hidden.
export const productLabel = (value: string, { t }: Words) =>
  t(`conflicts.product.${value}`, { defaultValue: value });
export const reasonLabel = (value: string, { t }: Words) =>
  t(`conflicts.reason.${value}`, { defaultValue: value });
export const resolutionLabel = (value: string | null | undefined, { t }: Words) =>
  value
    ? t(`conflicts.resolution.${value}`, { defaultValue: value })
    : t('conflicts.resolution.default');
