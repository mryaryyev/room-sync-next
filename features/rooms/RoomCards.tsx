import { type ReactNode, useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { SectionCard } from '@/components/SectionCard';
import type { RoomStatus } from '@/graphql/generated/graphql';
import { bookingLabel } from '@/lib/bookingLabel';
import { STATUS_STYLES, statusStyle } from '@/lib/status';
import { formatDuration } from '@/lib/time';
import { useWords } from '@/lib/useWords';
import { gridColumns } from './gridColumns';
import { SOON_HOURS, soonFree } from './soonFree';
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
  const groups = groupByType(rooms);

  // One column count for every type: tiles have the same width in every group and line up in
  // columns (201 over 301 over 401).
  const [measure, width] = useWidth();
  const columns =
    width === null
      ? null
      : gridColumns(
          groups.map((g) => g.rooms.length),
          (width + GAP) / (TILE_MIN + GAP),
        );

  // A colour key for the statuses on screen; the counts are in the summary and the type headers.
  const present = new Set(rooms.map((room) => room.status));

  const legend = (
    <Stack direction="row" sx={{ gap: 1.5, flexWrap: 'wrap' }}>
      {(Object.keys(STATUS_STYLES) as RoomStatus[])
        .filter((status) => present.has(status))
        .map((status) => (
          <Stack key={status} direction="row" sx={{ alignItems: 'center', gap: 0.5 }}>
            <LegendTile status={status} />
            <Typography sx={{ fontSize: '0.875rem', fontWeight: 600 }}>
              {t(`status.${status}`)}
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
      <Stack ref={measure} sx={{ gap: 3.5 }}>
        <SoonFree rooms={rooms} timeZone={timeZone} now={now} />
        {groups.map((group) => (
          <Box key={group.roomType}>
            <TypeHeader roomType={group.roomType} rooms={group.rooms} />
            <TileGrid columns={columns}>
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

/** A tile in miniature (its light fill and edge), so the legend looks like what it explains. */
function LegendTile({ status }: { status: RoomStatus }) {
  const style = statusStyle(status);
  return (
    <Box
      aria-hidden
      sx={{
        width: 18,
        height: 14,
        borderRadius: '4px',
        bgcolor: style.tint,
        border: '1px solid',
        borderColor: alpha(style.bg, 0.45),
        flex: 'none',
      }}
    />
  );
}

/**
 * One line above the tiles: the rooms that become sellable within the next hours, soonest first,
 * so the desk sees them without reading every tile. Hidden when there are none.
 */
function SoonFree({ rooms, timeZone, now }: { rooms: Room[]; timeZone: string; now: Date }) {
  const words = useWords();
  const soon = soonFree(rooms, now);
  if (soon.length === 0) return null;
  return (
    <Stack
      direction="row"
      sx={{
        alignItems: 'center',
        columnGap: 1,
        rowGap: 0.75,
        flexWrap: 'wrap',
        px: 1.25,
        py: 0.75,
        borderRadius: 2,
        bgcolor: statusStyle('FOR_SALE').tint,
      }}
    >
      <Typography sx={{ fontWeight: 700, fontSize: '0.875rem' }}>
        {words.t('rooms.soon', { hours: SOON_HOURS })}
      </Typography>
      {soon.map((room) => (
        <StatusChip key={room.roomId} status={room.status}>
          <Box component="span" sx={{ fontWeight: 700 }}>
            {room.number}
          </Box>{' '}
          {tileText(room, timeZone, words).text}
        </StatusChip>
      ))}
    </Stack>
  );
}

// Chip order in the type header: what can still be sold first, then why the rest is taken.
const HEADER_ORDER: RoomStatus[] = [
  'FOR_SALE',
  'OVERNIGHT',
  'HOURLY',
  'CLEANING',
  'MAINTENANCE',
  'STOP_SELL',
];

/**
 * "Standard | 판매중 11 · 숙박 3 · 대실 1 · 15실". The name has a fixed-width column so every
 * type's chips start at the same place, and each chip has its tiles' colours, so the header
 * reads as a key to the tiles below. "For sale" always shows, even at 0 (sold out).
 */
function TypeHeader({ roomType, rooms }: { roomType: string; rooms: Room[] }) {
  const { t } = useWords();
  const count = (status: RoomStatus) => rooms.filter((r) => r.status === status).length;
  return (
    <Stack
      direction="row"
      sx={{ alignItems: 'center', columnGap: 1, rowGap: 0.75, flexWrap: 'wrap', mb: 1.25 }}
    >
      {/* Fixed width, so the chips start at the same x in every group ("5실" vs "15실"). */}
      <Stack
        direction="row"
        sx={{ alignItems: 'baseline', gap: 1, flex: 'none', width: { xs: '100%', sm: 170 } }}
      >
        <Typography
          component="h3"
          noWrap
          title={roomType}
          sx={{ fontWeight: 700, fontSize: '1.15rem', minWidth: 0 }}
        >
          {roomType}
        </Typography>
        <Typography color="text.secondary" sx={{ fontSize: '0.875rem', flex: 'none' }}>
          {t('rooms.count', { count: rooms.length })}
        </Typography>
      </Stack>
      {HEADER_ORDER.filter((status) => status === 'FOR_SALE' || count(status) > 0).map((status) => (
        <StatusChip key={status} status={status}>
          {t(`status.${status}`)} {count(status)}
        </StatusChip>
      ))}
    </Stack>
  );
}

/** A small pill in the status's colors: header counts and free-soon rooms. */
function StatusChip({ status, children }: { status: RoomStatus; children: ReactNode }) {
  const style = statusStyle(status);
  return (
    <Box
      component="span"
      sx={{
        px: 1,
        py: 0.25,
        borderRadius: 999,
        bgcolor: style.tint,
        border: '1px solid',
        borderColor: alpha(style.bg, 0.45),
        color: style.text,
        fontSize: '0.875rem',
        fontWeight: 600,
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </Box>
  );
}

const TILE_MIN = 144;
const TILE_MAX = 190;
const GAP = 8;

/**
 * Width of an element's content box, or null until it has been measured (server render).
 * A callback ref, not useRef: the list appears only once data has loaded, after the first
 * effects have run, so the observer must attach when the element itself appears.
 */
function useWidth(): [(el: HTMLElement | null) => void, number | null] {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const [width, setWidth] = useState<number | null>(null);
  useEffect(() => {
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => entry && setWidth(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);
  return [setElement, width];
}

/**
 * The tiles of one type, in the column count shared by all types. Until the width is measured
 * (server render, first paint) the grid simply fills the row.
 */
function TileGrid({ columns, children }: { columns: number | null; children: ReactNode }) {
  const template =
    columns === null
      ? `repeat(auto-fill, minmax(${TILE_MIN}px, 1fr))`
      : `repeat(${columns}, minmax(0, ${TILE_MAX}px))`;
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: template, gap: `${GAP}px` }}>{children}</Box>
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
    b && bookingLabel(b),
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
            fontSize: '1.25rem',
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
      <Typography component="p" noWrap sx={{ fontSize: '0.95rem', fontWeight: 700 }}>
        {text}
      </Typography>
    </Box>
  );
}
