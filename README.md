# room-sync-next

Front desk dashboard for [room-sync](https://github.com/mryaryyev/room-sync): what every room is doing now, today and tomorrow on a timeline, sales that got no room, and the health of each sales channel. The screen updates itself when a booking arrives.

**Live demo: [room-sync.rovshen.dev](https://room-sync.rovshen.dev)** (read-only, simulated sales channels).

Next.js (Pages Router), Apollo Client 4, MUI 9. The only contract with the backend is room-sync's GraphQL schema.

## What is on the screen

| Section                                                | Query                                | Refreshed                                                                                                             |
| ------------------------------------------------------ | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| Room cards: status, until when, booking, next hold     | `rooms(propertyId)`                  | on every change signal, and each minute (status also changes with the clock: a cleaning buffer ends without an event) |
| Timeline, today + tomorrow in the property's time zone | `timeline(propertyId, from, to)`     | on every change signal                                                                                                |
| Conflicts, open or resolved                            | `conflicts(propertyId, open, limit)` | on every change signal                                                                                                |
| Channel health                                         | `channelHealth`                      | every 60 s (the worker checks channels at that pace)                                                                  |

The selected property is kept in the URL (`/?property=1`).

## Live updates

```mermaid
%%{init: {'sequence': {'mirrorActors': false}}}%%
sequenceDiagram
    participant W as room-sync worker
    participant A as room-sync API
    participant B as Dashboard (Apollo Client)
    W->>A: changed (Redis)
    A-->>B: inventoryChanged over WebSocket (no data, only a signal)
    B->>A: refetch Rooms, Timeline, Conflicts (HTTP, at most once a second)
    A-->>B: fresh data
    Note over B: the screen redraws
    alt WebSocket closed
        B->>A: poll the queries every 10 s
        Note over B: badge: Fallback, keeps reconnecting
    end
```

- Apollo `split` sends the subscription over `GraphQLWsLink` and queries over HTTP.
- The signal carries no data; the client fetches the affected queries again. Bursts of signals are coalesced to one refetch per second.
- While the WebSocket is closed the queries poll every 10 s and the badge shows **대체 모드** (Fallback) instead of **실시간** (Live). The client keeps reconnecting (1 s, 2 s, 4 s, then every 8 s) and refetches once when it is back, because signals sent in the gap are lost.

## Running locally

Start room-sync first (API on port 3000, worker, optionally the OTA simulator), see its README.

```bash
cp .env.example .env.local
npm ci
npm run dev        # http://localhost:3001
```

| Variable                     | Used for                                                                                 |
| ---------------------------- | ---------------------------------------------------------------------------------------- |
| `API_URL`                    | Where Next forwards `/graphql`. Rewrites are fixed when `next build` / `next dev` starts |
| `NEXT_PUBLIC_GRAPHQL_WS_URL` | WebSocket address of the API for the subscription; built into the browser bundle         |

HTTP queries go to this app's own `/graphql` and Next forwards them (`rewrites` in `next.config.ts`), so the browser makes no cross-origin request and the API needs no CORS settings. Browsers do not apply CORS to WebSockets, so the subscription connects to the API directly.

## GraphQL types

Types are generated from `graphql/schema.graphql`, never written by hand. room-sync builds its schema in code, so the file is a committed copy:

```bash
npm run schema:pull   # needs room-sync running; SCHEMA_URL overrides http://localhost:3000/graphql
npm run codegen       # writes graphql/generated/
```

CI runs `codegen --check`: a query that no longer matches the schema, or generated files that were not updated, fail the build.

## Scripts

```bash
npm run lint        # eslint + prettier --check
npm run typecheck   # next typegen + tsc --noEmit
npm test            # vitest: status colors, timeline math, time zone, signal coalescing
npm run build
```

## Layout

```
pages/          routes only: _app (providers), _document (MUI styles), index (the screen)
features/       one folder per screen section: component, data hook, its own logic and tests
  rooms/ timeline/ conflicts/ channel-health/ property/ live/
components/     UI used by several sections (SectionCard)
lib/            plain functions used by several sections (status colors, time zone, config)
apollo/         client (split link) and connection state
graphql/        schema.graphql and generated types
theme/          MUI theme
```

A file used by one section stays in that section's folder; it moves to `components/` or `lib/` when a second section needs it.

## Not included

Authentication (room-sync's read API has none yet) and actions from the screen (blocking a room, moving a guest).
