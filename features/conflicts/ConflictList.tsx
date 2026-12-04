import { useState } from 'react';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { SectionCard } from '@/components/SectionCard';
import { config } from '@/lib/config';
import { dayLabel, formatTime } from '@/lib/time';
import { useWords } from '@/lib/useWords';
import { productLabel, reasonLabel, resolutionLabel } from './labels';
import { useConflicts } from './useConflicts';

interface Props {
  propertyId: string;
  timeZone: string;
  now: Date;
}

/** Rows shown before "더 보기": the nearest arrivals, enough to act on without a long page. */
const FIRST_ROWS = 5;

type Conflict = NonNullable<ReturnType<typeof useConflicts>['data']>['conflicts'][number];

/** "12" or "50+": the list query is capped, so past the cap the exact number is unknown. */
const countLabel = (list: unknown[] | undefined) =>
  list === undefined
    ? ''
    : list.length >= config.conflictLimit
      ? `${config.conflictLimit}+`
      : `${list.length}`;

/** Sales that got no room (room-sync records them instead of overbooking a room). */
export function ConflictList({ propertyId, timeZone, now }: Props) {
  const words = useWords();
  const { t } = words;
  const [open, setOpen] = useState(true);
  const [channel, setChannel] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  // Both lists are asked for so each tab can show its count; the live refetch updates both.
  const openQuery = useConflicts(propertyId, true);
  const resolvedQuery = useConflicts(propertyId, false);
  const { data, loading, error } = open ? openQuery : resolvedQuery;
  const all = data?.conflicts ?? [];

  const channels = [...new Set(all.map((c) => c.booking.channel))].sort();
  const shown = all.filter((c) => channel === null || c.booking.channel === channel);

  const tabs = (
    <ToggleButtonGroup
      size="small"
      exclusive
      value={open ? 'open' : 'resolved'}
      onChange={(_, value: 'open' | 'resolved' | null) => {
        if (!value) return;
        setOpen(value === 'open');
        setChannel(null);
        setExpanded(false);
      }}
      aria-label={t('conflicts.stateLabel')}
    >
      <ToggleButton value="open">
        {t('conflicts.open', { count: countLabel(openQuery.data?.conflicts) })}
      </ToggleButton>
      <ToggleButton value="resolved">
        {t('conflicts.resolved', { count: countLabel(resolvedQuery.data?.conflicts) })}
      </ToggleButton>
    </ToggleButtonGroup>
  );

  // Open ones by arrival (what to handle first); resolved ones newest decision first.
  const at = (c: Conflict) => (open ? c.start : (c.resolvedAt ?? c.detectedAt));
  const ordered = [...shown].sort((x, y) =>
    open ? at(x).localeCompare(at(y)) : at(y).localeCompare(at(x)),
  );
  // Grouped from the whole list, so a day's count stays right while only its first rows show.
  const allGroups: { day: string; items: Conflict[] }[] = [];
  for (const c of ordered) {
    const day = dayLabel(at(c), now, timeZone, words);
    const last = allGroups.at(-1);
    if (last?.day === day) last.items.push(c);
    else allGroups.push({ day, items: [c] });
  }
  let left = expanded ? ordered.length : FIRST_ROWS;
  const groups = allGroups.flatMap((g) => {
    const items = g.items.slice(0, left);
    left -= items.length;
    return items.length > 0 ? [{ ...g, total: g.items.length, items }] : [];
  });

  return (
    <SectionCard
      id="conflicts"
      title={t('conflicts.title')}
      subtitle={t('conflicts.subtitle')}
      action={tabs}
      loading={loading}
      error={error}
      hasData={!!data}
    >
      {channels.length > 1 && (
        <Stack
          direction="row"
          sx={{ gap: 0.5, flexWrap: 'wrap', mb: 1.5 }}
          aria-label={t('conflicts.channelFilter')}
        >
          {[null, ...channels].map((code) => (
            <Chip
              key={code ?? 'all'}
              size="small"
              label={code ?? t('conflicts.all')}
              color={channel === code ? 'primary' : 'default'}
              variant={channel === code ? 'filled' : 'outlined'}
              onClick={() => {
                setChannel(code);
                setExpanded(false);
              }}
            />
          ))}
        </Stack>
      )}
      {shown.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {open ? t('conflicts.noneOpen') : t('conflicts.noneResolved')}
        </Typography>
      ) : (
        <Stack sx={{ gap: 2 }}>
          {groups.map((group) => (
            <Stack key={group.day} sx={{ gap: 1 }}>
              <Typography
                variant="overline"
                component="h3"
                color="text.secondary"
                sx={{ lineHeight: 1.5 }}
              >
                {group.day} · {group.total}
              </Typography>
              <Stack divider={<Divider flexItem />} sx={{ gap: 1 }}>
                {group.items.map((c) => (
                  <ConflictRow key={c.id} conflict={c} timeZone={timeZone} now={now} />
                ))}
              </Stack>
            </Stack>
          ))}
          {ordered.length > FIRST_ROWS && (
            <Button
              size="small"
              onClick={() => setExpanded((e) => !e)}
              aria-expanded={expanded}
              sx={{ alignSelf: 'center', textTransform: 'none', fontWeight: 600 }}
            >
              {expanded ? t('conflicts.less') : t('conflicts.more')}
            </Button>
          )}
        </Stack>
      )}
    </SectionCard>
  );
}

function ConflictRow({
  conflict: c,
  timeZone,
  now,
}: {
  conflict: Conflict;
  timeZone: string;
  now: Date;
}) {
  const words = useWords();
  const startDay = dayLabel(c.start, now, timeZone, words);
  const endDay = dayLabel(c.end, now, timeZone, words);
  const end =
    endDay === startDay
      ? formatTime(c.end, timeZone)
      : `${endDay.toLocaleLowerCase(words.intl)} ${formatTime(c.end, timeZone)}`;
  return (
    <Stack sx={{ gap: 0.25, minWidth: 0 }}>
      <Stack
        direction="row"
        sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}
      >
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {c.roomType} · {productLabel(c.product, words)}
        </Typography>
        <Chip
          size="small"
          variant="outlined"
          color={c.resolvedAt ? 'default' : 'warning'}
          label={c.resolvedAt ? resolutionLabel(c.resolution, words) : reasonLabel(c.reason, words)}
        />
      </Stack>
      <Typography variant="caption" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>
        {formatTime(c.start, timeZone)} → {end} · {c.booking.channel} #{c.booking.externalId}
      </Typography>
    </Stack>
  );
}
