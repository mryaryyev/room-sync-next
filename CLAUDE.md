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
- Screen text only in `public/locales/{ko,tr,en}/common.json` (Korean is the default, no URL prefix; `/tr`, `/en`). `lib/i18n.test.ts` fails when a language misses a key or a `{{placeholder}}`.
- Components read text through `useWords()`; pure functions (`tileText`, `labels`, `lib/time`) take `Words` as a parameter, so tests stay DOM-free (`wordsFor(locale)` in `lib/testWords.ts`).
- Every page exports `getStaticProps = withTranslations`; without it the page renders translation keys.
- Each section handles its own loading/error through `SectionCard`; no global error popups.
- No horizontal page overflow at 375 px: wide content (the timeline) scrolls inside its own box.

## Pitfalls

- `NEXT_PUBLIC_*` is inlined at build time and only when written literally (`process.env.NEXT_PUBLIC_X`).
- Rewrites (`API_URL`) are fixed at build/start time, not per request.
- `i18nConfig` (`lib/i18n.ts`) is passed to `appWithTranslation` and `serverSideTranslations` explicitly; there is no `next-i18next.config.js`.
- With locale routing the `/graphql` rewrite also answers `/tr/graphql`; adding `locale: false` to it breaks `/graphql` (404).
- Query hooks take `pollInterval` from `usePollInterval()`: 0 while live, 10 s in fallback.
- Live refetch uses query names (`Rooms`, `Timeline`, `Conflicts`); renaming an operation needs `features/live/useLiveRefetch.ts` updated.
