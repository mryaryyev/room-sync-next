/**
 * Short name of a booking. Booking ids usually start with the channel (ota-b1-00011), so the
 * channel is only added when the id does not already name it.
 */
export function bookingLabel(b: { channel: string; externalId: string }): string {
  return b.externalId.startsWith(b.channel) ? b.externalId : `${b.channel} · ${b.externalId}`;
}
