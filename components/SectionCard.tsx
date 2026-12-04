import type { ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useWords } from '@/lib/useWords';

interface Props {
  /** Anchor for the summary strip's links (#rooms, #conflicts …). */
  id?: string;
  title: string;
  /** One sentence under the title that says what the section is for. */
  subtitle?: string;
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
export function SectionCard({
  id,
  title,
  subtitle,
  action,
  loading,
  error,
  hasData,
  children,
}: Props) {
  const { t } = useWords();
  return (
    <Paper
      id={id}
      variant="outlined"
      component="section"
      // The sticky header would cover a section opened from the summary strip.
      sx={{ p: { xs: 1.5, sm: 2 }, minWidth: 0, scrollMarginTop: 150 }}
    >
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          mb: subtitle ? 0.5 : 1.5,
          flexWrap: 'wrap',
        }}
      >
        <Typography variant="h6" component="h2">
          {title}
        </Typography>
        {action}
      </Stack>
      {subtitle && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          {subtitle}
        </Typography>
      )}
      {error && (
        <Alert severity={hasData ? 'warning' : 'error'} sx={{ mb: hasData ? 1.5 : 0 }}>
          {hasData ? t('section.staleData') : t('section.noData')}
        </Alert>
      )}
      {!hasData && loading && <Skeleton variant="rounded" height={120} />}
      {hasData && children}
    </Paper>
  );
}
