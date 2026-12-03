import { useState } from 'react';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { SectionCard } from '@/components/SectionCard';
import { formatDateTime } from '@/lib/time';
import { useConflicts } from './useConflicts';

interface Props {
  propertyId: string;
  timeZone: string;
}

/** Sales that got no room (room-sync records them instead of overbooking a room). */
export function ConflictList({ propertyId, timeZone }: Props) {
  const [open, setOpen] = useState(true);
  const { data, loading, error } = useConflicts(propertyId, open);
  const conflicts = data?.conflicts ?? [];

  const filter = (
    <ToggleButtonGroup
      size="small"
      exclusive
      value={open ? 'open' : 'resolved'}
      onChange={(_, value: 'open' | 'resolved' | null) => value && setOpen(value === 'open')}
      aria-label="Çakışma filtresi"
    >
      <ToggleButton value="open">Açık</ToggleButton>
      <ToggleButton value="resolved">Çözülen</ToggleButton>
    </ToggleButtonGroup>
  );

  return (
    <SectionCard
      title="Çakışmalar"
      action={filter}
      loading={loading}
      error={error}
      hasData={!!data}
    >
      {conflicts.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {open ? 'Açık çakışma yok.' : 'Çözülen çakışma yok.'}
        </Typography>
      ) : (
        <Stack divider={<Divider flexItem />} sx={{ gap: 1 }}>
          {conflicts.map((c) => (
            <Stack key={c.id} sx={{ gap: 0.25, minWidth: 0 }}>
              <Stack
                direction="row"
                sx={{ justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}
              >
                <Typography variant="body2" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>
                  {c.booking.channel} · {c.booking.externalId}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {formatDateTime(c.detectedAt, timeZone)}
                </Typography>
              </Stack>
              <Typography variant="body2">
                {c.roomType} · {c.product} · {formatDateTime(c.start, timeZone)} →{' '}
                {formatDateTime(c.end, timeZone)}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ overflowWrap: 'anywhere' }}
              >
                {c.reason}
                {c.resolvedAt &&
                  ` · çözüldü ${formatDateTime(c.resolvedAt, timeZone)}${c.resolution ? ` (${c.resolution})` : ''}`}
              </Typography>
            </Stack>
          ))}
        </Stack>
      )}
    </SectionCard>
  );
}
