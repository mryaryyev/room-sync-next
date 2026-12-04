import { AppShell } from '@/components/AppShell';
import { Timeline } from '@/features/timeline/Timeline';
import { useTimelineWindow } from '@/features/timeline/useTimelineWindow';

/** Planning view: every room's holds for today and tomorrow, on the full screen width. */
export default function TimelinePage() {
  return (
    <AppShell title="Zaman çizelgesi">
      {(property) => <TimelineView propertyId={property.id} timeZone={property.timezone} />}
    </AppShell>
  );
}

function TimelineView({ propertyId, timeZone }: { propertyId: string; timeZone: string }) {
  const range = useTimelineWindow(timeZone);
  return <Timeline propertyId={propertyId} timeZone={timeZone} {...range} />;
}
