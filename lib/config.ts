// Browser settings, read in one place. Next inlines NEXT_PUBLIC_* values at build time, and only
// when they are written out literally like this (process.env[name] would stay undefined).
const wsUrl = process.env.NEXT_PUBLIC_GRAPHQL_WS_URL;

export const config = {
  /** HTTP queries: this app's own path, forwarded to the API by the rewrite in next.config.ts. */
  graphqlHttpPath: '/graphql',
  /** Subscriptions connect to the API directly. */
  graphqlWsUrl(): string {
    if (!wsUrl) {
      throw new Error('NEXT_PUBLIC_GRAPHQL_WS_URL is not set (see .env.example)');
    }
    return wsUrl;
  },
  /** Query refresh while the live connection is down. */
  fallbackPollMs: 10_000,
  /** Room status depends on the clock (a cleaning buffer ends without any event). */
  clockRefreshMs: 60_000,
  /** Channel health changes on the worker's own 60 s check, not on bookings. */
  channelHealthPollMs: 60_000,
  conflictLimit: 50,
} as const;
