import { useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { withTranslations } from '@/lib/withTranslations';
import { Timeline } from '@/features/timeline/Timeline';
import { useTimelineWindow } from '@/features/timeline/useTimelineWindow';

/** Planning view: every room's holds over 48 hours, on the full screen width. */
export default function TimelinePage() {
  return (
    <AppShell>
      {(property) => <TimelineView propertyId={property.id} timeZone={property.timezone} />}
    </AppShell>
  );
}

function TimelineView({ propertyId, timeZone }: { propertyId: string; timeZone: string }) {
  // null: live, around "now". A number: a chosen day, counted from today. Not kept in the URL,
  // so a reload always opens at "now".
  const [day, setDay] = useState<number | null>(null);
  const range = useTimelineWindow(timeZone, day);
  return (
    <Timeline propertyId={propertyId} timeZone={timeZone} {...range} day={day} onDay={setDay} />
  );
}

export const getStaticProps = withTranslations;
