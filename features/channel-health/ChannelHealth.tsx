import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { SectionCard } from '@/components/SectionCard';
import type { ChannelAlertKind } from '@/graphql/generated/graphql';
import { formatDateTime } from '@/lib/time';
import { useChannelHealth } from './useChannelHealth';

const ALERT_LABELS: Record<ChannelAlertKind, string> = {
  UNREACHABLE: 'Ulaşılamıyor',
  MISSED_BOOKINGS: 'Kaçan rezervasyon',
  SILENT: 'Sessiz',
  PUSH_FAILING: 'Stok gönderilemiyor',
};

interface Props {
  timeZone: string;
}

export function ChannelHealth({ timeZone }: Props) {
  const { data, loading, error } = useChannelHealth();
  const when = (iso: string | null) => (iso ? formatDateTime(iso, timeZone) : '—');

  return (
    <SectionCard title="Kanal sağlığı" loading={loading} error={error} hasData={!!data}>
      <Stack divider={<Divider flexItem />} sx={{ gap: 1 }}>
        {data?.channelHealth.map((channel) => (
          <Stack key={channel.code} sx={{ gap: 0.5, minWidth: 0 }}>
            <Stack direction="row" sx={{ alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {channel.code}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {channel.mode}
              </Typography>
              <Chip
                size="small"
                label={channel.ok ? 'Sağlıklı' : 'Sorun var'}
                color={channel.ok ? 'success' : 'error'}
                variant="outlined"
              />
            </Stack>
            <Typography variant="caption" color="text.secondary">
              Son olay {when(channel.lastEventAt)} · Son stok gönderimi{' '}
              {when(channel.lastDeliveredAt)} · Son yoklama {when(channel.lastProbeOkAt)}
            </Typography>
            {channel.alerts.map((alert) => (
              <Typography
                key={`${alert.kind}-${alert.openedAt}`}
                variant="caption"
                color="error"
                sx={{ overflowWrap: 'anywhere' }}
              >
                {ALERT_LABELS[alert.kind]}: {alert.detail} ({when(alert.openedAt)})
              </Typography>
            ))}
            {channel.missingBookings.length > 0 && (
              <Typography variant="caption" color="error" sx={{ overflowWrap: 'anywhere' }}>
                Bizde olmayan rezervasyonlar: {channel.missingBookings.join(', ')}
              </Typography>
            )}
          </Stack>
        ))}
      </Stack>
    </SectionCard>
  );
}
