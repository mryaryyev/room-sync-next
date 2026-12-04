import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { SectionCard } from '@/components/SectionCard';
import type { ChannelAlertKind } from '@/graphql/generated/graphql';
import { formatDateTime, formatDuration } from '@/lib/time';
import { useWords } from '@/lib/useWords';
import { useChannelHealth } from './useChannelHealth';

// Alerts are shown in desk words (`channels.alert.<KIND>`); the API's technical `detail` stays
// in the tooltip. Mode A: the channel asks us before it sells. B: it sells first, tells us after.
const alertKey = (kind: ChannelAlertKind) => `channels.alert.${kind}`;

interface Props {
  timeZone: string;
  now: Date;
}

export function ChannelHealth({ timeZone, now }: Props) {
  const words = useWords();
  const { t } = words;
  const { data, loading, error } = useChannelHealth();
  const channels = data?.channelHealth ?? [];
  const bad = channels.filter((c) => !c.ok).length;
  const when = (iso: string | null) => (iso ? formatDateTime(iso, timeZone, words.intl) : '—');

  const summary = data && (
    <Chip
      size="small"
      variant="outlined"
      color={bad > 0 ? 'error' : 'success'}
      label={bad > 0 ? t('channels.bad', { bad, all: channels.length }) : t('channels.allOk')}
    />
  );

  return (
    <SectionCard
      id="channels"
      title={t('channels.title')}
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
                {t(`channels.mode.${channel.mode}`, { defaultValue: channel.mode })}
              </Typography>
              <Typography
                variant="caption"
                sx={{ fontWeight: 600, color: channel.ok ? 'success.dark' : 'error.main' }}
              >
                {channel.ok ? t('channels.ok') : t('channels.problem')}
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
                {t(alertKey(alert.kind))} ·{' '}
                {t('channels.openedAgo', {
                  duration: formatDuration(
                    now.getTime() - new Date(alert.openedAt).getTime(),
                    words,
                  ),
                })}
              </Typography>
            ))}
            {channel.missingBookings.length > 0 && (
              <Typography variant="caption" color="error" sx={{ overflowWrap: 'anywhere' }}>
                {t('channels.missing', { list: channel.missingBookings.join(', ') })}
              </Typography>
            )}
            <Typography variant="caption" color="text.secondary">
              {t('channels.last', {
                event: when(channel.lastEventAt),
                push: when(channel.lastDeliveredAt),
              })}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </SectionCard>
  );
}
