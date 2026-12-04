import { useEffect, useRef } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { SectionCard } from '@/components/SectionCard';
import { CLEANING_STYLE, segmentStyle, statusStyle } from '@/lib/status';
import { formatDay, formatTime } from '@/lib/time';
import { useWords } from '@/lib/useWords';
import { boxFor, pointFor, ticks } from './geometry';
import { useTimeline } from './useTimeline';

interface Props {
  propertyId: string;
  timeZone: string;
  from: Date;
  to: Date;
  /** Start of each visible day, for the day labels. */
  days: Date[];
  now: Date;
}

const LABEL_WIDTH = 104;
const ROW_HEIGHT = 34;
const TICK_HOURS = 3;

/**
 * One row per room, one bar per hold, drawn with CSS grid and percentages (no chart library).
 * The grid has a minimum width and scrolls inside its own box, so a phone screen never scrolls
 * sideways as a whole; the room column stays in place while scrolling.
 */
export function Timeline({ propertyId, timeZone, from, to, days, now }: Props) {
  const { data, loading, error } = useTimeline(propertyId, from, to);
  const { t, intl } = useWords();
  const gridLines = ticks(from, to, TICK_HOURS);
  const nowAt = pointFor(now, from, to);

  // On a narrow screen, open the timeline at "now" instead of at midnight; only once, so the
  // view does not jump back while someone is scrolling and data refreshes.
  const scroller = useRef<HTMLDivElement>(null);
  const scrolledToNow = useRef(false);
  const hasData = !!data;
  useEffect(() => {
    const box = scroller.current;
    if (!hasData || !box || nowAt === null || scrolledToNow.current) return;
    scrolledToNow.current = true;
    const track = box.scrollWidth - LABEL_WIDTH;
    const visibleTrack = box.clientWidth - LABEL_WIDTH;
    box.scrollLeft = (track * nowAt) / 100 - visibleTrack / 4;
  }, [hasData, nowAt]);

  const nowLine = nowAt !== null && (
    <Box
      aria-hidden
      sx={{
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: `${nowAt}%`,
        width: 2,
        bgcolor: 'error.main',
        zIndex: 2,
      }}
    />
  );

  const lines = gridLines.map((t) => (
    <Box
      key={t.left}
      aria-hidden
      sx={{
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: `${t.left}%`,
        borderLeft: '1px solid',
        borderColor:
          t.left === 0 || days.some((d) => d.getTime() === t.at.getTime())
            ? 'grey.400'
            : 'grey.100',
      }}
    />
  ));

  return (
    <SectionCard
      title={t('timeline.title')}
      action={<Legend />}
      loading={loading}
      error={error}
      hasData={hasData}
    >
      <Box
        ref={scroller}
        sx={{ overflowX: 'auto', border: 1, borderColor: 'divider', borderRadius: 1 }}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: `${LABEL_WIDTH}px 1fr`,
            minWidth: 1100,
          }}
        >
          {/* Header: day names and hours */}
          <Box sx={stickyCell} />
          <Box sx={{ position: 'relative', height: 44, borderBottom: 1, borderColor: 'divider' }}>
            {days.map((day) => {
              const left = pointFor(day, from, to);
              return (
                left !== null && (
                  <Typography
                    key={day.getTime()}
                    variant="caption"
                    sx={{
                      position: 'absolute',
                      top: 2,
                      left: `calc(${left}% + 4px)`,
                      fontWeight: 700,
                    }}
                  >
                    {formatDay(day, timeZone, intl)}
                  </Typography>
                )
              );
            })}
            {gridLines.map((t) => (
              <Typography
                key={t.left}
                variant="caption"
                color="text.secondary"
                sx={{ position: 'absolute', bottom: 2, left: `calc(${t.left}% + 4px)` }}
              >
                {formatTime(t.at, timeZone)}
              </Typography>
            ))}
            {nowLine}
            {nowAt !== null && (
              <Typography
                variant="caption"
                sx={{
                  position: 'absolute',
                  top: 2,
                  left: `${nowAt}%`,
                  transform: 'translateX(-50%)',
                  px: 0.5,
                  borderRadius: 0.5,
                  bgcolor: 'error.main',
                  color: 'error.contrastText',
                  fontWeight: 700,
                  lineHeight: 1.5,
                  zIndex: 4,
                }}
              >
                {formatTime(now, timeZone)}
              </Typography>
            )}
          </Box>

          {data?.timeline.map((room, i, all) => (
            <Box key={room.roomId} sx={{ display: 'contents' }}>
              {/* A header row where the room type changes; rows come in the owner's order. */}
              {all[i - 1]?.roomType !== room.roomType && (
                <>
                  <Box sx={{ ...stickyCell, px: 1, py: 0.25, bgcolor: 'grey.50' }}>
                    <Typography
                      variant="overline"
                      color="text.secondary"
                      noWrap
                      sx={{ lineHeight: 1.6 }}
                    >
                      {room.roomType}
                    </Typography>
                  </Box>
                  <Box sx={{ bgcolor: 'grey.50', borderBottom: 1, borderColor: 'divider' }} />
                </>
              )}
              <Box
                sx={{
                  ...stickyCell,
                  height: ROW_HEIGHT,
                  px: 1,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                }}
              >
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {room.number}
                </Typography>
              </Box>
              <Box
                sx={{
                  position: 'relative',
                  height: ROW_HEIGHT,
                  borderBottom: 1,
                  borderColor: 'divider',
                }}
              >
                {lines}
                {room.segments.map((segment) => {
                  const style = segmentStyle(segment.kind);
                  const stay = boxFor(segment.start, segment.end, from, to);
                  const cleaning = boxFor(segment.end, segment.occupiedEnd, from, to);
                  const who = segment.booking
                    ? `${segment.booking.channel} · ${segment.booking.externalId}`
                    : t(`status.${segment.kind}`);
                  const title = [
                    who,
                    `${formatDay(segment.start, timeZone, intl)} ${formatTime(segment.start, timeZone)} → ${formatDay(segment.end, timeZone, intl)} ${formatTime(segment.end, timeZone)}`,
                    segment.occupiedEnd !== segment.end
                      ? t('timeline.cleaningEnds', {
                          time: formatTime(segment.occupiedEnd, timeZone),
                        })
                      : '',
                    segment.upgraded ? t('timeline.upgraded') : '',
                  ]
                    .filter(Boolean)
                    .join('\n');
                  return (
                    <Box key={`${segment.kind}-${segment.start}`} title={title}>
                      {stay && (
                        <Box
                          sx={{
                            ...bar(stay.left, stay.width),
                            bgcolor: style.bg,
                            color: style.fg,
                            borderTopLeftRadius: stay.cutStart ? 0 : 4,
                            borderBottomLeftRadius: stay.cutStart ? 0 : 4,
                            outline: segment.upgraded ? '2px dashed' : 'none',
                            outlineColor: 'warning.light',
                            outlineOffset: -2,
                          }}
                        >
                          <Typography
                            variant="caption"
                            noWrap
                            sx={{ px: 0.5, lineHeight: `${ROW_HEIGHT - 10}px` }}
                          >
                            {segment.upgraded ? '↑ ' : ''}
                            {who}
                          </Typography>
                        </Box>
                      )}
                      {cleaning && (
                        <Box
                          sx={{
                            ...bar(cleaning.left, cleaning.width),
                            background: `repeating-linear-gradient(45deg, ${CLEANING_STYLE.bg}, ${CLEANING_STYLE.bg} 4px, #fff3c4 4px, #fff3c4 8px)`,
                            borderTopRightRadius: cleaning.cutEnd ? 0 : 4,
                            borderBottomRightRadius: cleaning.cutEnd ? 0 : 4,
                          }}
                        />
                      )}
                    </Box>
                  );
                })}
                {nowLine}
              </Box>
            </Box>
          ))}
        </Box>
      </Box>
    </SectionCard>
  );
}

const stickyCell = {
  position: 'sticky',
  left: 0,
  zIndex: 3,
  bgcolor: 'background.paper',
  borderRight: 1,
  borderBottom: 1,
  borderColor: 'divider',
} as const;

function bar(left: number, width: number) {
  return {
    position: 'absolute',
    top: 5,
    bottom: 5,
    left: `${left}%`,
    width: `${width}%`,
    overflow: 'hidden',
    zIndex: 1,
  } as const;
}

function Legend() {
  const { t } = useWords();
  const kinds = ['OVERNIGHT', 'HOURLY', 'CLEANING', 'MAINTENANCE', 'STOP_SELL'] as const;
  return (
    <Stack direction="row" sx={{ gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
      {kinds.map((kind) => (
        <Stack key={kind} direction="row" sx={{ gap: 0.5, alignItems: 'center' }}>
          <Box sx={{ width: 12, height: 12, borderRadius: 0.5, bgcolor: statusStyle(kind).bg }} />
          <Typography variant="caption">{t(`status.${kind}`)}</Typography>
        </Stack>
      ))}
      <Typography variant="caption">{t('timeline.upgradeLegend')}</Typography>
    </Stack>
  );
}
