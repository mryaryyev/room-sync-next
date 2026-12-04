import Typography from '@mui/material/Typography';
import { formatTime } from '@/lib/time';
import { useNow } from '@/lib/useNow';

/** Wall clock of the property (not the browser), so the desk reads "now" in the motel's time. */
export function LocalClock({ timeZone }: { timeZone: string }) {
  const now = useNow();
  return (
    <Typography
      component="time"
      dateTime={now.toISOString()}
      title={timeZone}
      sx={{
        fontSize: 'inherit',
        fontWeight: 600,
        fontVariantNumeric: 'tabular-nums',
        flex: 'none',
      }}
    >
      {formatTime(now, timeZone)}
    </Typography>
  );
}
