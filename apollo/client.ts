import { ApolloClient, ApolloLink, HttpLink, InMemoryCache } from '@apollo/client';
import { GraphQLWsLink } from '@apollo/client/link/subscriptions';
import { getMainDefinition } from '@apollo/client/utilities';
import { createClient } from 'graphql-ws';
import { config } from '@/lib/config';
import { connectionVar } from './connection';

/** Wait between reconnect attempts: 1 s, 2 s, 4 s, then every 8 s. */
export function retryDelayMs(attempt: number): number {
  return Math.min(1000 * 2 ** attempt, 8000);
}

function wsLink(): GraphQLWsLink {
  const client = createClient({
    url: config.graphqlWsUrl(),
    // Keep retrying for as long as the page is open; the badge shows the fallback meanwhile.
    retryAttempts: Infinity,
    shouldRetry: () => true,
    // Switching property ends one subscription and starts another; keep the socket open meanwhile.
    lazyCloseTimeout: 3000,
    retryWait: (attempt) => new Promise((resolve) => setTimeout(resolve, retryDelayMs(attempt))),
    on: {
      connected: () => connectionVar('live'),
      closed: () => connectionVar('fallback'),
    },
  });
  return new GraphQLWsLink(client);
}

/**
 * Queries over HTTP, the subscription over WebSocket (`split` picks by operation type).
 * The WebSocket exists only in the browser: Next also renders the page on the server, where
 * there is no live screen to keep fresh.
 */
export function createApolloClient(): ApolloClient {
  const http = new HttpLink({ uri: config.graphqlHttpPath });

  const link =
    typeof window === 'undefined'
      ? http
      : ApolloLink.split(
          ({ query }) => {
            const definition = getMainDefinition(query);
            return (
              definition.kind === 'OperationDefinition' && definition.operation === 'subscription'
            );
          },
          wsLink(),
          http,
        );

  return new ApolloClient({ link, cache: new InMemoryCache() });
}
