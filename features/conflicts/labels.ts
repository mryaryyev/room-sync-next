// The API sends these as plain strings; unknown values are shown as they come.
const PRODUCT: Record<string, string> = { OVERNIGHT: 'Gecelik', HOURLY: 'Saatlik' };
const REASON: Record<string, string> = { NO_ROOM: 'Oda yok' };
const RESOLUTION: Record<string, string> = {
  ASSIGNED: 'Odaya yerleşti',
  CANCELLED: 'İptal edildi',
};

export const productLabel = (value: string) => PRODUCT[value] ?? value;
export const reasonLabel = (value: string) => REASON[value] ?? value;
export const resolutionLabel = (value: string | null | undefined) =>
  value ? (RESOLUTION[value] ?? value) : 'Çözüldü';
