import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { SectionCard } from '@/components/SectionCard';
import type { ChannelAlertKind } from '@/graphql/generated/graphql';
import { formatDateTime, formatDuration } from '@/lib/time';
import { useChannelHealth } from './useChannelHealth';

/** What each alert means for the desk; the API's technical `detail` stays in the tooltip. */
const ALERT_TEXT: Record<ChannelAlertKind, string> = {
  UNREACHABLE: 'Yoklamalara cevap vermiyor',
  MISSED_BOOKINGS: 'Bize ulaşmayan rezervasyon var',
  SILENT: 'Beklenenden uzun süredir olay gelmiyor',
  PUSH_FAILING: 'Stok güncellemeleri ulaşmıyor',
};

// A: the channel asks us before it sells. B: it sells first and tells us afterwards.
const MODE_TEXT: Record<string, string> = { A: 'önce sorar', B: 'önce satar' };

interface Props {
  timeZone: string;
  now: Date;
}

export function ChannelHealth({ timeZone, now }: Props) {
  const { data, loading, error } = useChannelHealth();
  const channels = data?.channelHealth ?? [];
  const bad = channels.filter((c) => !c.ok).length;
  const when = (iso: string | null) => (iso ? formatDateTime(iso, timeZone) : '—');

  const summary = data && (
    <Chip
      size="small"
      variant="outlined"
      color={bad > 0 ? 'error' : 'success'}
      label={bad > 0 ? `${bad} / ${channels.length} sorunlu` : 'Hepsi sağlıklı'}
    />
  );

  return (
    <SectionCard
      id="channels"
      title="Kanal sağlığı"
      action={summary}
      loading={loading}
      error={error}
      hasData={!!data}
    >
      <Stack divider={<Divider flexItem />} sx={{ gap: 1 }}>
        {channels.map((channel) => (
          <Stack key={channel.code} sx={{ gap: 0.5, minWidth: 0 }}>
            <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
              <Box
                aria-hidden
                sx={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  flex: 'none',
                  bgcolor: channel.ok ? 'success.main' : 'error.main',
                }}
              />
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {channel.code}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ mr: 'auto' }}>
                {MODE_TEXT[channel.mode] ?? channel.mode}
              </Typography>
              <Typography
                variant="caption"
                sx={{ fontWeight: 600, color: channel.ok ? 'success.dark' : 'error.main' }}
              >
                {channel.ok ? 'Sağlıklı' : 'Sorun var'}
              </Typography>
            </Stack>
            {channel.alerts.map((alert) => (
              <Typography
                key={`${alert.kind}-${alert.openedAt}`}
                variant="caption"
                color="error"
                title={alert.detail}
                sx={{ overflowWrap: 'anywhere' }}
              >
                {ALERT_TEXT[alert.kind]} ·{' '}
                {formatDuration(now.getTime() - new Date(alert.openedAt).getTime())} önce açıldı
              </Typography>
            ))}
            {channel.missingBookings.length > 0 && (
              <Typography variant="caption" color="error" sx={{ overflowWrap: 'anywhere' }}>
                Bizde olmayan rezervasyonlar: {channel.missingBookings.join(', ')}
              </Typography>
            )}
            <Typography variant="caption" color="text.secondary">
              Son olay {when(channel.lastEventAt)} · son stok {when(channel.lastDeliveredAt)}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </SectionCard>
  );
}
