import { useQuery } from '@apollo/client/react';
import { usePollInterval } from '@/apollo/usePollInterval';
import { graphql } from '@/graphql/generated';

const Timeline = graphql(`
  query Timeline($propertyId: ID!, $from: DateTime!, $to: DateTime!) {
    timeline(propertyId: $propertyId, from: $from, to: $to) {
      roomId
      number
      roomType
      segments {
        kind
        start
        end
        occupiedEnd
        booking {
          channel
          externalId
        }
        upgraded
      }
    }
  }
`);

export function useTimeline(propertyId: string, from: Date, to: Date) {
  const pollInterval = usePollInterval();
  return useQuery(Timeline, {
    variables: { propertyId, from: from.toISOString(), to: to.toISOString() },
    pollInterval,
  });
}
