import { useEffect, useRef } from 'react';
import { useApolloClient, useReactiveVar, useSubscription } from '@apollo/client/react';
import { connectionVar } from '@/apollo/connection';
import { graphql } from '@/graphql/generated';
import { coalesce } from '@/lib/coalesce';

const InventoryChanged = graphql(`
  subscription InventoryChanged($propertyId: ID!) {
    inventoryChanged(propertyId: $propertyId) {
      propertyId
      changedAt
    }
  }
`);

/** Queries that show the property's holds; the signal means one of them may be stale. */
const AFFECTED = ['Rooms', 'Timeline', 'Conflicts'];

/**
 * Keeps the screen fresh while the WebSocket is up. The signal carries no data (room-sync
 * publishes only "property X changed"), so the client fetches the affected queries again.
 */
export function useLiveRefetch(propertyId: string | undefined): void {
  const client = useApolloClient();
  const state = useReactiveVar(connectionVar);

  const refetcher = useRef<ReturnType<typeof coalesce> | null>(null);
  useEffect(() => {
    refetcher.current = coalesce(() => void client.refetchQueries({ include: AFFECTED }), 1000);
    return () => refetcher.current?.cancel();
  }, [client]);

  useSubscription(InventoryChanged, {
    variables: { propertyId: propertyId ?? '' },
    skip: !propertyId,
    ignoreResults: true,
    onData: () => refetcher.current?.call(),
  });

  // Signals sent while the socket was down are lost, so fetch once when it comes back.
  const previous = useRef(state);
  useEffect(() => {
    if (previous.current === 'fallback' && state === 'live') refetcher.current?.call();
    previous.current = state;
  }, [state]);
}
