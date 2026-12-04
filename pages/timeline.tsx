import { AppShell } from '@/components/AppShell';
import { withTranslations } from '@/lib/withTranslations';
import { Timeline } from '@/features/timeline/Timeline';
import { useTimelineWindow } from '@/features/timeline/useTimelineWindow';

/** Planning view: every room's holds for today and tomorrow, on the full screen width. */
export default function TimelinePage() {
  return (
    <AppShell>
      {(property) => <TimelineView propertyId={property.id} timeZone={property.timezone} />}
    </AppShell>
  );
}

function TimelineView({ propertyId, timeZone }: { propertyId: string; timeZone: string }) {
  const range = useTimelineWindow(timeZone);
  return <Timeline propertyId={propertyId} timeZone={timeZone} {...range} />;
}

export const getStaticProps = withTranslations;
