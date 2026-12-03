import Chip from '@mui/material/Chip';
import { useReactiveVar } from '@apollo/client/react';
import { connectionVar, type ConnectionState } from '@/apollo/connection';
import { config } from '@/lib/config';

const BADGE: Record<ConnectionState, { label: string; color: 'success' | 'warning' | 'default' }> =
  {
    live: { label: 'Canlı', color: 'success' },
    fallback: { label: `Yedek (${config.fallbackPollMs / 1000} sn)`, color: 'warning' },
    connecting: { label: 'Bağlanıyor…', color: 'default' },
  };

/** Tells the desk whether changes arrive at once or with up to 10 s delay. */
export function ConnectionBadge() {
  const state = useReactiveVar(connectionVar);
  const { label, color } = BADGE[state];
  return (
    <Chip
      label={label}
      color={color}
      size="small"
      variant={state === 'live' ? 'filled' : 'outlined'}
      role="status"
      aria-live="polite"
      sx={{ fontWeight: 600 }}
    />
  );
}
