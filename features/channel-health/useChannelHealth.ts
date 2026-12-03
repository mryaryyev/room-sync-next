import { useQuery } from '@apollo/client/react';
import { graphql } from '@/graphql/generated';
import { config } from '@/lib/config';

const ChannelHealth = graphql(`
  query ChannelHealth {
    channelHealth {
      code
      mode
      ok
      lastEventAt
      lastDeliveredAt
      lastProbeOkAt
      missingBookings
      alerts {
        kind
        detail
        openedAt
      }
    }
  }
`);

/** The worker re-checks channels every 60 s, so polling at the same pace is enough, live or not. */
export function useChannelHealth() {
  return useQuery(ChannelHealth, { pollInterval: config.channelHealthPollMs });
}
