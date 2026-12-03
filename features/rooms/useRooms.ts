import { useQuery } from '@apollo/client/react';
import { usePollInterval } from '@/apollo/usePollInterval';
import { graphql } from '@/graphql/generated';
import { config } from '@/lib/config';

// No `at` argument: the API uses its own "now", so every poll asks about the current moment.
const Rooms = graphql(`
  query Rooms($propertyId: ID!) {
    rooms(propertyId: $propertyId) {
      roomId
      number
      roomType
      status
      until
      booking {
        channel
        externalId
      }
      nextStartAt
    }
  }
`);

export function useRooms(propertyId: string) {
  // Even when live, a status can change with no event (a cleaning buffer ends), so poll each minute.
  const pollInterval = usePollInterval(config.clockRefreshMs);
  return useQuery(Rooms, { variables: { propertyId }, pollInterval });
}
