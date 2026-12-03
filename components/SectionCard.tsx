import type { ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

interface Props {
  title: string;
  /** Right side of the header (filters, counts). */
  action?: ReactNode;
  loading: boolean;
  error?: Error;
  /** False until the first answer; after that old data stays on screen during refetches. */
  hasData: boolean;
  children: ReactNode;
}

/**
 * Frame of every dashboard section. Each section shows its own loading and error state, so a
 * failing query hides only its own part of the screen.
 */
export function SectionCard({ title, action, loading, error, hasData, children }: Props) {
  return (
    <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2 }, minWidth: 0 }}>
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          mb: 1.5,
          flexWrap: 'wrap',
        }}
      >
        <Typography variant="h6" component="h2">
          {title}
        </Typography>
        {action}
      </Stack>
      {error && (
        <Alert severity={hasData ? 'warning' : 'error'} sx={{ mb: hasData ? 1.5 : 0 }}>
          {hasData ? 'Son yenileme başarısız; eski veri gösteriliyor.' : 'Veri alınamadı.'}
        </Alert>
      )}
      {!hasData && loading && <Skeleton variant="rounded" height={120} />}
      {hasData && children}
    </Paper>
  );
}
