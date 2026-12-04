import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonGroup from '@mui/material/ButtonGroup';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { SectionCard } from '@/components/SectionCard';
import { CLEANING_STYLE, segmentStyle, statusStyle } from '@/lib/status';
import { bookingLabel } from '@/lib/bookingLabel';
import { formatDay, formatTime, localHour } from '@/lib/time';
import { useWords } from '@/lib/useWords';
import { type LineWeight, boxFor, lineWeight, pointFor, ticks } from './geometry';
import { MAX_DAYS_AWAY } from './timelineWindow';
import { useTimeline } from './useTimeline';

interface Props {
  propertyId: string;
  timeZone: string;
  from: Date;
  to: Date;
  /** Start of each visible day, for the day labels. */
  days: Date[];
  /** The whole days asked from the API; wider than [from, to) and stable through the day. */
  fetchFrom: Date;
  fetchTo: Date;
  now: Date;
  /** null: the live view around "now"; a number: the chosen day, counted from today. */
  day: number | null;
  onDay: (day: number | null) => void;
}

const LABEL_WIDTH = 104;
const ROW_HEIGHT = 38;
const TICK_HOURS = 1;

const LINE_COLOR: Record<LineWeight, string> = {
  day: 'grey.500',
  quarter: 'grey.300',
  hour: 'grey.100',
};

/**
 * One row per room, one bar per hold, drawn with CSS grid and percentages (no chart library).
 * The grid has a minimum width and scrolls inside its own box, so a phone screen never scrolls
 * sideways as a whole; the room column stays in place while scrolling.
 */
export function Timeline({
  propertyId,
  timeZone,
  from,
  to,
  days,
  fetchFrom,
  fetchTo,
  now,
  day,
  onDay,
}: Props) {
  const { data, loading, error } = useTimeline(propertyId, fetchFrom, fetchTo);
  const { t, intl } = useWords();
  const gridLines = ticks(from, to, TICK_HOURS).map((tick) => {
    const hour = localHour(tick.at, timeZone);
    return { ...tick, hour, weight: lineWeight(hour) };
  });
  const nowAt = pointFor(now, from, to);

  const hasData = !!data;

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

  // The hours already gone are washed out, so the eye goes to what is still ahead. It lies
  // over the bars but lets the mouse through, so their hints still show.
  const past = nowAt !== null && (
    <Box
      aria-hidden
      sx={{
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: 0,
        width: `${nowAt}%`,
        bgcolor: 'rgba(255, 255, 255, 0.55)',
        pointerEvents: 'none',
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
        borderLeft: t.weight === 'day' ? '2px solid' : '1px solid',
        borderColor: LINE_COLOR[t.weight],
      }}
    />
  ));

  return (
    <SectionCard
      title={t('timeline.title')}
      action={
        <Stack direction="row" sx={{ gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <DayNav day={day} onDay={onDay} />
          <Legend />
        </Stack>
      }
      loading={loading}
      error={error}
      hasData={hasData}
    >
      <Box sx={{ overflowX: 'auto', border: 1, borderColor: 'divider', borderRadius: 1 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: `${LABEL_WIDTH}px 1fr`,
            minWidth: 1100,
          }}
        >
          {/* Header: day names and hours */}
          {/* Above the "now" time (4), which would otherwise slide over it while scrolling. */}
          <Box sx={{ ...stickyCell, zIndex: 5 }} />
          <Box sx={{ position: 'relative', height: 48, borderBottom: 1, borderColor: 'divider' }}>
            {/* Each day's name sits in a box as wide as the day and sticks to the left edge
                while the timeline scrolls, so a phone opened at "now" still shows the day. */}
            {days.map((day, i) => {
              const span = boxFor(day, days[i + 1] ?? to, from, to);
              return (
                span && (
                  <Box
                    key={day.getTime()}
                    sx={{
                      position: 'absolute',
                      top: 2,
                      left: `${span.left}%`,
                      width: `${span.width}%`,
                      // Above the "now" line (2), below the "now" time (4).
                      zIndex: 3,
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{
                        position: 'sticky',
                        left: LABEL_WIDTH + 4,
                        display: 'inline-block',
                        ml: '4px',
                        px: 0.5,
                        fontSize: '0.9rem',
                        fontWeight: 700,
                        // Sits on the hour lines, so it gets its own background.
                        bgcolor: 'background.paper',
                      }}
                    >
                      {formatDay(day, timeZone, intl)}
                    </Typography>
                  </Box>
                )
              );
            })}
            {/* Bare hours (1 … 22, 24) fit one per hour; the day above says which day they are.
                Midnight reads 24, the end of the day before, as on a front desk clock sheet.
                Each is centred on its line; the one on the left edge would be cut, so it is left
                out (the next one says the hour). */}
            {gridLines.slice(1).map((t, i, shown) =>
              // 23 would touch the 24 beside it; its line stays, only the number goes.
              shown[i + 1]?.weight === 'day' ? null : (
                <Typography
                  key={t.left}
                  variant="caption"
                  sx={{
                    position: 'absolute',
                    bottom: 2,
                    left: `${t.left}%`,
                    // 24 closes the day before, so it sits just left of the midnight line
                    // instead of being cut by it.
                    transform:
                      t.weight === 'day' ? 'translateX(calc(-100% - 3px))' : 'translateX(-50%)',
                    fontSize: '0.75rem',
                    lineHeight: 1.4,
                    color: t.weight === 'hour' ? 'text.secondary' : 'text.primary',
                    fontWeight: t.weight === 'hour' ? 400 : 700,
                  }}
                >
                  {t.hour === 0 ? 24 : t.hour}
                </Typography>
              ),
            )}
            {lines}
            {nowLine}
            {/* On the hour row, not the day row: on a phone "now" opens near the left edge,
                right where the day's name sticks. It covers only the hour it already names. */}
            {nowAt !== null && (
              <Typography
                variant="caption"
                sx={{
                  position: 'absolute',
                  bottom: 1,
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
                      noWrap
                      sx={{ lineHeight: 1.6, fontWeight: 700, fontSize: '0.85rem' }}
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
                <Typography sx={{ fontWeight: 700, fontSize: '1rem' }}>{room.number}</Typography>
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
                    ? bookingLabel(segment.booking)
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
                            sx={{
                              px: 0.5,
                              fontSize: '0.875rem',
                              lineHeight: `${ROW_HEIGHT - 10}px`,
                            }}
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
                {past}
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

/**
 * ◀ · Now · ▶. From the live view, ◀ opens today from midnight (this morning included) and ▶
 * opens tomorrow; after that each press moves one day.
 */
function DayNav({ day, onDay }: { day: number | null; onDay: (day: number | null) => void }) {
  const { t } = useWords();
  const prev = day === null ? 0 : day - 1;
  const next = day === null ? 1 : day + 1;
  return (
    <ButtonGroup size="small" variant="outlined" aria-label={t('timeline.nav')}>
      <Button
        onClick={() => onDay(prev)}
        disabled={prev < -MAX_DAYS_AWAY}
        aria-label={t('timeline.prev')}
        title={t('timeline.prev')}
      >
        ◀
      </Button>
      <Button
        onClick={() => onDay(null)}
        variant={day === null ? 'contained' : 'outlined'}
        aria-pressed={day === null}
        disableElevation
      >
        {t('timeline.now')}
      </Button>
      <Button
        onClick={() => onDay(next)}
        disabled={next > MAX_DAYS_AWAY}
        aria-label={t('timeline.next')}
        title={t('timeline.next')}
      >
        ▶
      </Button>
    </ButtonGroup>
  );
}

function Legend() {
  const { t } = useWords();
  const kinds = ['OVERNIGHT', 'HOURLY', 'CLEANING', 'MAINTENANCE', 'STOP_SELL'] as const;
  return (
    <Stack direction="row" sx={{ gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
      {kinds.map((kind) => (
        <Stack key={kind} direction="row" sx={{ gap: 0.5, alignItems: 'center' }}>
          <Box sx={{ width: 12, height: 12, borderRadius: 0.5, bgcolor: statusStyle(kind).bg }} />
          <Typography sx={{ fontSize: '0.875rem' }}>{t(`status.${kind}`)}</Typography>
        </Stack>
      ))}
    </Stack>
  );
}
