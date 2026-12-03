import Head from 'next/head';
import { useRouter } from 'next/router';
import Alert from '@mui/material/Alert';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { ChannelHealth } from '@/features/channel-health/ChannelHealth';
import { ConflictList } from '@/features/conflicts/ConflictList';
import { ConnectionBadge } from '@/features/live/ConnectionBadge';
import { useLiveRefetch } from '@/features/live/useLiveRefetch';
import { PropertySelect } from '@/features/property/PropertySelect';
import { useProperties } from '@/features/property/useProperties';
import { RoomCards } from '@/features/rooms/RoomCards';
import { Timeline } from '@/features/timeline/Timeline';
import { useTimelineWindow } from '@/features/timeline/useTimelineWindow';

/** The front desk screen. The selected property lives in the URL (?property=1) so a reload keeps it. */
export default function DashboardPage() {
  const router = useRouter();
  const { data, error } = useProperties();
  const properties = data?.properties ?? [];

  const asked = router.isReady ? router.query.property : undefined;
  const property = properties.find((p) => p.id === asked) ?? properties[0];

  useLiveRefetch(property?.id);

  const select = (id: string) =>
    void router.replace({ query: { ...router.query, property: id } }, undefined, { shallow: true });

  return (
    <>
      <Head>
        <title>{property ? `${property.name} · room-sync` : 'room-sync'}</title>
      </Head>
      <AppBar
        position="sticky"
        color="default"
        elevation={0}
        sx={{ borderBottom: 1, borderColor: 'divider' }}
      >
        <Toolbar sx={{ gap: 1.5, flexWrap: 'wrap', py: 1 }}>
          <Typography variant="h6" component="h1" sx={{ mr: 'auto' }}>
            room-sync
          </Typography>
          {properties.length > 0 && (
            <PropertySelect properties={properties} value={property?.id} onChange={select} />
          )}
          <ConnectionBadge />
        </Toolbar>
      </AppBar>
      <Container maxWidth="xl" sx={{ py: 2, px: { xs: 1.5, sm: 3 } }}>
        {error && !data && <Alert severity="error">Tesisler alınamadı. API çalışıyor mu?</Alert>}
        {!data && !error && <Skeleton variant="rounded" height={240} />}
        {data && !property && <Alert severity="info">Kayıtlı tesis yok.</Alert>}
        {property && (
          <Board key={property.id} propertyId={property.id} timeZone={property.timezone} />
        )}
      </Container>
    </>
  );
}

function Board({ propertyId, timeZone }: { propertyId: string; timeZone: string }) {
  const range = useTimelineWindow(timeZone);
  return (
    <Stack sx={{ gap: 2 }}>
      <RoomCards propertyId={propertyId} timeZone={timeZone} />
      <Timeline propertyId={propertyId} timeZone={timeZone} {...range} />
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 3fr) minmax(0, 2fr)' },
          alignItems: 'start',
        }}
      >
        <ConflictList propertyId={propertyId} timeZone={timeZone} />
        <ChannelHealth timeZone={timeZone} />
      </Box>
    </Stack>
  );
}
