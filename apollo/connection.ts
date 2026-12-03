import { makeVar } from '@apollo/client';

/**
 * State of the live (WebSocket) connection, shared by the badge and the query hooks.
 * `connecting` before the first answer; `live` while subscribed; `fallback` after a close
 * (the client keeps retrying in the background and queries poll meanwhile).
 */
export type ConnectionState = 'connecting' | 'live' | 'fallback';

export const connectionVar = makeVar<ConnectionState>('connecting');
