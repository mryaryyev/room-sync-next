import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { SectionCard } from '@/components/SectionCard';
import type { RoomStatus } from '@/graphql/generated/graphql';
import { STATUS_STYLES, statusStyle } from '@/lib/status';
import { formatDateTime, formatTime } from '@/lib/time';
import { useRooms } from './useRooms';

interface Props {
  propertyId: string;
  timeZone: string;
}

export function RoomCards({ propertyId, timeZone }: Props) {
  const { data, loading, error } = useRooms(propertyId);
  const rooms = data?.rooms ?? [];

  const counts = new Map<RoomStatus, number>();
  for (const room of rooms) counts.set(room.status, (counts.get(room.status) ?? 0) + 1);

  const summary = (
    <Stack direction="row" sx={{ gap: 0.5, flexWrap: 'wrap' }}>
      {(Object.keys(STATUS_STYLES) as RoomStatus[])
        .filter((status) => counts.has(status))
        .map((status) => (
          <Chip
            key={status}
            size="small"
            label={`${statusStyle(status).label} ${counts.get(status)}`}
            sx={{ bgcolor: statusStyle(status).bg, color: statusStyle(status).fg }}
          />
        ))}
    </Stack>
  );

  return (
    <SectionCard title="Odalar" action={summary} loading={loading} error={error} hasData={!!data}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
          gap: 1,
        }}
      >
        {rooms.map((room) => {
          const style = statusStyle(room.status);
          return (
            <Box
              key={room.roomId}
              sx={{ bgcolor: style.bg, color: style.fg, borderRadius: 1, p: 1.25, minWidth: 0 }}
            >
              <Stack
                direction="row"
                sx={{ justifyContent: 'space-between', alignItems: 'baseline' }}
              >
                <Typography variant="h6" component="p" sx={{ lineHeight: 1.2 }}>
                  {room.number}
                </Typography>
                <Typography variant="caption" noWrap>
                  {room.roomType}
                </Typography>
              </Stack>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {style.label}
                {room.until && ` · bitiş ${formatTime(room.until, timeZone)}`}
              </Typography>
              {room.booking && (
                <Typography variant="caption" component="p" noWrap>
                  {room.booking.channel} · {room.booking.externalId}
                </Typography>
              )}
              {room.nextStartAt && (
                <Typography variant="caption" component="p" noWrap sx={{ opacity: 0.85 }}>
                  Sonraki: {formatDateTime(room.nextStartAt, timeZone)}
                </Typography>
              )}
            </Box>
          );
        })}
      </Box>
    </SectionCard>
  );
}
