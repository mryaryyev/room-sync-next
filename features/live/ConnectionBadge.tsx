import Box from '@mui/material/Box';
import { useReactiveVar } from '@apollo/client/react';
import { connectionVar, type ConnectionState } from '@/apollo/connection';
import { config } from '@/lib/config';

const BADGE: Record<ConnectionState, { label: string; color: string }> = {
  live: { label: 'Canlı', color: 'success.main' },
  fallback: { label: `Yedek (${config.fallbackPollMs / 1000} sn)`, color: 'warning.dark' },
  connecting: { label: 'Bağlanıyor…', color: 'text.secondary' },
};

/** Tells the desk whether changes arrive at once or with up to 10 s delay. */
export function ConnectionBadge() {
  const state = useReactiveVar(connectionVar);
  const { label, color } = BADGE[state];
  return (
    <Box
      component="span"
      role="status"
      aria-live="polite"
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, color, fontWeight: 600 }}
    >
      <Box
        component="span"
        aria-hidden
        sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'currentColor' }}
      />
      {label}
    </Box>
  );
}
