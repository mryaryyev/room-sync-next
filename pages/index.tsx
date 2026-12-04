import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { AppShell } from '@/components/AppShell';
import { withTranslations } from '@/lib/withTranslations';
import { SummaryStrip } from '@/components/SummaryStrip';
import { ChannelHealth } from '@/features/channel-health/ChannelHealth';
import { ConflictList } from '@/features/conflicts/ConflictList';
import { RoomCards } from '@/features/rooms/RoomCards';
import { useNow } from '@/lib/useNow';

/** The front desk screen: what is happening now. The timeline has its own page. */
export default function OverviewPage() {
  return (
    <AppShell>
      {(property) => <Overview propertyId={property.id} timeZone={property.timezone} />}
    </AppShell>
  );
}

function Overview({ propertyId, timeZone }: { propertyId: string; timeZone: string }) {
  const now = useNow();
  return (
    <Stack sx={{ gap: 2 }}>
      <SummaryStrip propertyId={propertyId} />
      <RoomCards propertyId={propertyId} timeZone={timeZone} now={now} />
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 3fr) minmax(0, 2fr)' },
          alignItems: 'start',
        }}
      >
        <ConflictList propertyId={propertyId} timeZone={timeZone} now={now} />
        <ChannelHealth timeZone={timeZone} now={now} />
      </Box>
    </Stack>
  );
}

export const getStaticProps = withTranslations;
