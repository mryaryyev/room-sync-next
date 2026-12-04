# room-sync-next

Next.js 16 Pages Router dashboard for the room-sync GraphQL API. Apollo Client 4, MUI 9, Vitest.

## Commands

```bash
npm ci
cp .env.example .env.local
npm run dev            # :3001, needs room-sync API on :3000
npm run lint           # eslint + prettier --check
npm run typecheck      # next typegen + tsc --noEmit
npm test               # vitest, plain functions only (no DOM)
npm run build
npm run schema:pull    # copy the running API's schema to graphql/schema.graphql
npm run codegen        # regenerate graphql/generated/ (CI runs codegen --check)
```

## Layout

- `pages/` routes only. Every file there is a URL: never put components or tests in it.
- `features/<section>/` component + `use<Section>.ts` (query, polling) + section logic + `*.test.ts`.
- `components/` UI shared by two or more sections (`AppShell` = header, page tabs, property choice); `lib/` plain functions and small hooks (`useNow`) shared by two or more.
- `apollo/client.ts` split link (WebSocket only in the browser); `apollo/connection.ts` connection state (`makeVar`).

## Rules

- Queries are written with `graphql()` from `@/graphql/generated` inside the feature that uses them; run `npm run codegen` after changing one.
- Never hand-write API types or enums; import them from `@/graphql/generated/graphql`.
- Apollo 4: hooks come from `@apollo/client/react`, links from `@apollo/client/link/...`; `ApolloLink.split` (standalone `split` is deprecated).
- Status colors only in `lib/status.ts` (`Record<RoomStatus, …>` makes a new schema value a type error).
- Times are shown in the property's time zone (`lib/time.ts`), never the browser's.
- Each section handles its own loading/error through `SectionCard`; no global error popups.
- No horizontal page overflow at 375 px: wide content (the timeline) scrolls inside its own box.

## Pitfalls

- `NEXT_PUBLIC_*` is inlined at build time and only when written literally (`process.env.NEXT_PUBLIC_X`).
- Rewrites (`API_URL`) are fixed at build/start time, not per request.
- Query hooks take `pollInterval` from `usePollInterval()`: 0 while live, 10 s in fallback.
- Live refetch uses query names (`Rooms`, `Timeline`, `Conflicts`); renaming an operation needs `features/live/useLiveRefetch.ts` updated.
