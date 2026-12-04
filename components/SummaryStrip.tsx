import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { useChannelHealth } from '@/features/channel-health/useChannelHealth';
import { useConflicts } from '@/features/conflicts/useConflicts';
import { useRooms } from '@/features/rooms/useRooms';
import { config } from '@/lib/config';
import { statusStyle } from '@/lib/status';
import { useWords } from '@/lib/useWords';

interface Tile {
  label: string;
  value: string;
  /** Section the tile opens. */
  href: string;
  tone?: 'warning' | 'error';
  /** Colors of a room status, so the counts match the room cards below (green free, blue taken). */
  status?: 'FOR_SALE' | 'OVERNIGHT';
}

/**
 * Four numbers the desk looks at first. It reuses the sections' own queries (same name and
 * variables), so Apollo answers them from the cache and no extra request is made.
 */
export function SummaryStrip({ propertyId }: { propertyId: string }) {
  const { t } = useWords();
  const rooms = useRooms(propertyId).data?.rooms;
  const conflicts = useConflicts(propertyId, true).data?.conflicts;
  const channels = useChannelHealth().data?.channelHealth;

  const count = (pick: (status: string) => boolean) =>
    rooms ? String(rooms.filter((r) => pick(r.status)).length) : '–';
  const openConflicts = conflicts?.length ?? 0;
  const badChannels = channels?.filter((c) => !c.ok).length ?? 0;

  const tiles: Tile[] = [
    {
      label: t('summary.forSale'),
      value: count((s) => s === 'FOR_SALE'),
      href: '#rooms',
      status: 'FOR_SALE',
    },
    {
      label: t('summary.occupied'),
      value: count((s) => s === 'OVERNIGHT' || s === 'HOURLY'),
      href: '#rooms',
      status: 'OVERNIGHT',
    },
    {
      label: t('summary.openConflicts'),
      // The list query is capped; past the cap the exact number is unknown.
      value: !conflicts
        ? '–'
        : openConflicts >= config.conflictLimit
          ? `${config.conflictLimit}+`
          : String(openConflicts),
      href: '#conflicts',
      tone: openConflicts > 0 ? 'warning' : undefined,
    },
    {
      label: t('summary.badChannels'),
      value: channels ? `${badChannels} / ${channels.length}` : '–',
      href: '#channels',
      tone: badChannels > 0 ? 'error' : undefined,
    },
  ];

  return (
    <Box
      component="nav"
      aria-label={t('summary.label')}
      sx={{
        display: 'grid',
        gap: 1,
        gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(4, minmax(0, 1fr))' },
      }}
    >
      {tiles.map((tile) => (
        <Box
          key={tile.label}
          component="a"
          href={tile.href}
          sx={(theme) => ({
            display: 'block',
            px: 1.5,
            py: 1.25,
            textAlign: 'center',
            borderRadius: 1,
            textDecoration: 'none',
            color: tile.tone
              ? `${tile.tone}.dark`
              : tile.status
                ? statusStyle(tile.status).text
                : 'text.primary',
            bgcolor: tile.tone
              ? alpha(theme.palette[tile.tone].main, 0.1)
              : tile.status
                ? statusStyle(tile.status).tint
                : alpha(theme.palette.text.primary, 0.05),
            '&:hover': { outline: '1px solid', outlineColor: 'divider' },
          })}
        >
          <Typography
            component="p"
            sx={{ color: 'inherit', opacity: 0.85, fontSize: { xs: '0.85rem', sm: '0.95rem' } }}
          >
            {tile.label}
          </Typography>
          <Typography component="p" sx={{ fontSize: '1.75rem', fontWeight: 700, lineHeight: 1.2 }}>
            {tile.value}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}
