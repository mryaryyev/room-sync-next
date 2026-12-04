import { describe, expect, it } from 'vitest';
import type { RoomStatus } from '@/graphql/generated/graphql';
import { LOCALES } from './i18n';
import { RESOURCES } from './testWords';

/** "a.b.c" paths of every string in a translation file. */
function keys(node: unknown, prefix = ''): string[] {
  if (typeof node !== 'object' || node === null) return [prefix];
  return Object.entries(node).flatMap(([k, v]) => keys(v, prefix ? `${prefix}.${k}` : k));
}

const STATUSES: RoomStatus[] = [
  'FOR_SALE',
  'OVERNIGHT',
  'HOURLY',
  'CLEANING',
  'MAINTENANCE',
  'STOP_SELL',
];

describe('translations', () => {
  const korean = keys(RESOURCES.ko).sort();

  it('has the same keys in every language, so no text falls back to a key', () => {
    for (const locale of LOCALES) expect(keys(RESOURCES[locale]).sort(), locale).toEqual(korean);
  });

  it('names every room status in every language', () => {
    for (const locale of LOCALES) {
      for (const status of STATUSES) {
        expect(RESOURCES[locale].status[status], `${locale} ${status}`).toBeTruthy();
      }
    }
  });

  it('keeps the same placeholders in every language', () => {
    const slots = (s: string) => [...s.matchAll(/{{(\w+)}}/g)].map((m) => m[1]).sort();
    const at = (locale: (typeof LOCALES)[number], path: string) =>
      path
        .split('.')
        .reduce<unknown>((n, k) => (n as Record<string, unknown>)[k], RESOURCES[locale]);
    for (const path of korean) {
      for (const locale of LOCALES) {
        expect(slots(String(at(locale, path))), `${locale} ${path}`).toEqual(
          slots(String(at('ko', path))),
        );
      }
    }
  });
});
