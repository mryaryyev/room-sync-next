import { useReactiveVar } from '@apollo/client/react';
import { config } from '@/lib/config';
import { connectionVar } from './connection';

/**
 * pollInterval for a query: `whileLive` (0 = never) when the subscription is up, otherwise the
 * fallback interval. Apollo restarts or stops the polling when the value changes.
 */
export function usePollInterval(whileLive = 0): number {
  const state = useReactiveVar(connectionVar);
  return state === 'live' ? whileLive : config.fallbackPollMs;
}
