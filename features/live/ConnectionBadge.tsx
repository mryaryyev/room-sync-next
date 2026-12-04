import Box from '@mui/material/Box';
import { useReactiveVar } from '@apollo/client/react';
import { connectionVar, type ConnectionState } from '@/apollo/connection';
import { config } from '@/lib/config';
import { useWords } from '@/lib/useWords';

const BADGE: Record<ConnectionState, { key: string; color: string }> = {
  live: { key: 'connection.live', color: 'success.main' },
  fallback: { key: 'connection.fallback', color: 'warning.dark' },
  connecting: { key: 'connection.connecting', color: 'text.secondary' },
};

/** Tells the desk whether changes arrive at once or with up to 10 s delay. */
export function ConnectionBadge() {
  const state = useReactiveVar(connectionVar);
  const { t } = useWords();
  const { key, color } = BADGE[state];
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
      {t(key, { seconds: config.fallbackPollMs / 1000 })}
    </Box>
  );
}
