import { useQuery } from '@apollo/client/react';
import { usePollInterval } from '@/apollo/usePollInterval';
import { graphql } from '@/graphql/generated';
import { config } from '@/lib/config';

const Conflicts = graphql(`
  query Conflicts($propertyId: ID!, $open: Boolean, $limit: Int) {
    conflicts(propertyId: $propertyId, open: $open, limit: $limit) {
      id
      booking {
        channel
        externalId
      }
      roomType
      product
      start
      end
      reason
      detectedAt
      resolvedAt
      resolution
    }
  }
`);

export function useConflicts(propertyId: string, open: boolean) {
  const pollInterval = usePollInterval();
  return useQuery(Conflicts, {
    variables: { propertyId, open, limit: config.conflictLimit },
    pollInterval,
  });
}
