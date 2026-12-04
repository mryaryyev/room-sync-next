import { type ReactNode, useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { SectionCard } from '@/components/SectionCard';
import type { RoomStatus } from '@/graphql/generated/graphql';
import { STATUS_STYLES, statusStyle } from '@/lib/status';
import { formatDuration } from '@/lib/time';
import { useWords } from '@/lib/useWords';
import { balancedColumns } from './balancedColumns';
import { tileText } from './tileText';
import { useRooms } from './useRooms';

interface Props {
  propertyId: string;
  timeZone: string;
  /** Ticks each minute, so the "… kaldı" hint counts down without a new query. */
  now: Date;
}

type Room = NonNullable<ReturnType<typeof useRooms>['data']>['rooms'][number];

/** Consecutive rooms of the same type, in the API's order (the owner's room order). */
function groupByType(rooms: Room[]): { roomType: string; rooms: Room[] }[] {
  const groups: { roomType: string; rooms: Room[] }[] = [];
  for (const room of rooms) {
    const last = groups.at(-1);
    if (last?.roomType === room.roomType) last.rooms.push(room);
    else groups.push({ roomType: room.roomType, rooms: [room] });
  }
  return groups;
}

export function RoomCards({ propertyId, timeZone, now }: Props) {
  const { data, loading, error } = useRooms(propertyId);
  const { t } = useWords();
  const rooms = data?.rooms ?? [];

  const counts = new Map<RoomStatus, number>();
  for (const room of rooms) counts.set(room.status, (counts.get(room.status) ?? 0) + 1);

  const legend = (
    <Stack direction="row" sx={{ gap: 1.5, flexWrap: 'wrap' }}>
      {(Object.keys(STATUS_STYLES) as RoomStatus[])
        .filter((status) => counts.has(status))
        .map((status) => (
          <Stack key={status} direction="row" sx={{ alignItems: 'center', gap: 0.5 }}>
            <Box
              sx={{ width: 10, height: 10, borderRadius: '2px', bgcolor: statusStyle(status).bg }}
            />
            <Typography variant="caption">
              {t(`status.${status}`)} {counts.get(status)}
            </Typography>
          </Stack>
        ))}
    </Stack>
  );

  return (
    <SectionCard
      id="rooms"
      title={t('rooms.title')}
      action={legend}
      loading={loading}
      error={error}
      hasData={!!data}
    >
      <Stack sx={{ gap: 2 }}>
        {groupByType(rooms).map((group) => (
          <Box key={group.roomType}>
            <TypeHeader roomType={group.roomType} rooms={group.rooms} />
            <TileGrid>
              {group.rooms.map((room) => (
                <RoomCard key={room.roomId} room={room} timeZone={timeZone} now={now} />
              ))}
            </TileGrid>
          </Box>
        ))}
      </Stack>
    </SectionCard>
  );
}

// Order of the header bar: taken first, free last, so the bar reads as "how full is this type".
const BAR_ORDER: RoomStatus[] = [
  'OVERNIGHT',
  'HOURLY',
  'CLEANING',
  'MAINTENANCE',
  'STOP_SELL',
  'FOR_SALE',
];

function TypeHeader({ roomType, rooms }: { roomType: string; rooms: Room[] }) {
  const { t, intl } = useWords();
  const count = (status: RoomStatus) => rooms.filter((r) => r.status === status).length;
  // "3 occupied · 12 for sale · 1 cleaning": occupied joins overnight and hourly.
  const part = (label: string, n: number) =>
    t('rooms.part', { label: label.toLocaleLowerCase(intl), count: n });
  const parts = [
    part(t('summary.occupied'), count('OVERNIGHT') + count('HOURLY')),
    part(t('status.FOR_SALE'), count('FOR_SALE')),
  ];
  for (const status of ['CLEANING', 'MAINTENANCE', 'STOP_SELL'] as const) {
    if (count(status) > 0) parts.push(part(t(`status.${status}`), count(status)));
  }
  return (
    <Stack direction="row" sx={{ alignItems: 'center', gap: 1.25, flexWrap: 'wrap', mb: 1 }}>
      <Typography component="h3" sx={{ fontWeight: 700, fontSize: '0.95rem' }}>
        {roomType}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {t('rooms.count', { count: rooms.length })} · {parts.join(' · ')}
      </Typography>
      <Box
        aria-hidden
        sx={{
          display: 'flex',
          flex: '1 1 120px',
          maxWidth: 220,
          height: 6,
          borderRadius: 3,
          overflow: 'hidden',
          bgcolor: 'grey.200',
        }}
      >
        {BAR_ORDER.map((status) => {
          const n = count(status);
          return (
            n > 0 && (
              <Box
                key={status}
                sx={{ width: `${(n / rooms.length) * 100}%`, bgcolor: statusStyle(status).bg }}
              />
            )
          );
        })}
      </Box>
    </Stack>
  );
}

const TILE_MIN = 112;
const TILE_MAX = 168;
const GAP = 8;

/**
 * Tiles in rows of equal length. Until the width is measured (server render, first paint) the
 * grid simply fills the row; after that the column count is balanced.
 */
function TileGrid({ children }: { children: ReactNode[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number | null>(null);
  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const observer = new ResizeObserver(([entry]) => entry && setWidth(entry.contentRect.width));
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const columns =
    width === null
      ? `repeat(auto-fill, minmax(${TILE_MIN}px, 1fr))`
      : `repeat(${balancedColumns(children.length, (width + GAP) / (TILE_MIN + GAP))}, minmax(0, ${TILE_MAX}px))`;
  return (
    <Box ref={ref} sx={{ display: 'grid', gridTemplateColumns: columns, gap: `${GAP}px` }}>
      {children}
    </Box>
  );
}

function RoomCard({ room, timeZone, now }: { room: Room; timeZone: string; now: Date }) {
  const words = useWords();
  const { t } = words;
  const style = statusStyle(room.status);
  const free = room.status === 'FOR_SALE';
  const { date, text } = tileText(room, timeZone, words);

  // The tile stays short; the hover hint carries the status, time left and the booking.
  const at = free ? room.nextStartAt : room.until;
  const left = at && formatDuration(new Date(at).getTime() - now.getTime(), words);
  const b = room.booking;
  const hint = [
    `${room.number} · ${t(`status.${room.status}`)}`,
    left && t(free ? 'tile.takenIn' : 'tile.left', { duration: left }),
    // Skip the channel when the booking id already names it (ota-b1-00011).
    b && (b.externalId.startsWith(b.channel) ? b.externalId : `${b.channel} · ${b.externalId}`),
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <Box
      title={hint}
      sx={{ bgcolor: style.tint, color: style.text, borderRadius: 2, px: 1.25, py: 1, minWidth: 0 }}
    >
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
        <Typography
          component="p"
          sx={{
            fontSize: '1.1rem',
            fontWeight: 700,
            lineHeight: 1.2,
            color: free ? 'text.primary' : 'inherit',
          }}
        >
          {room.number}
        </Typography>
        <Box
          aria-hidden
          sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: style.bg, flex: 'none' }}
        />
      </Stack>
      <Typography variant="caption" component="p" noWrap sx={{ minHeight: '1.66em', mt: 0.25 }}>
        {date}
      </Typography>
      <Typography component="p" noWrap sx={{ fontSize: '0.85rem', fontWeight: 700 }}>
        {text}
      </Typography>
    </Box>
  );
}
