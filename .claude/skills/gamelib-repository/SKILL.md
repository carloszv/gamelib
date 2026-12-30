---
name: gamelib-repository
description: Facts about the GameLib repository, covering structure, data flow, Contentful fields, categories and known traps. Use when starting any work in it or when asked how something in the app works.
---

# Repository: GameLib

A starting point, not a replacement for reading the code. Check a fact in the code before
relying on it, and correct this file when it is out of date.

## Stack

Next.js 16 with the Pages Router (`src/pages`, there is no `app` folder), React 19, MUI 9,
TypeScript 5.9 strict, ESLint 9, Contentful, Node 24, yarn 1. No test framework. `@/` means `src/`.

## Data flow

1. `src/lib/contentful.ts` reads Contentful with the delivery token (published entries only), on the
   server only: `getGameSummaries`, `getGameTitles`, `getGameById`.
2. Pages are static. `src/pages/api/revalidate.ts`, called by a Contentful webhook, rebuilds the four views
   and the game's page after a publish. As a fallback every page has `revalidate: 60`, where the first
   visit after a minute still gets the old copy:
   - `src/pages/[category].tsx`: `/collection`, `/wishlist`, `/games`, `/friends`, shown by
     `src/components/pages/HomePage.tsx`. Each page receives one sorted list of `GameSummary`;
     `src/util/gameLists.ts` derives the list of each view. `/` redirects to `/collection`.
   - `src/pages/game/[title].tsx` (by title slug) and `src/pages/content/[id].tsx` (by entry id, for old
     links, built on demand), shown by `src/components/pages/ContentPage.tsx` with the full `Content`.
3. The view mode comes from the route. `src/components/contexts/SearchContext.tsx` holds the search and
   the filters; `src/util/storedFilters.ts` reads and writes them in `localStorage`. Its provider is in `src/pages/_app.tsx`, so
   filters survive opening a game and coming back; inside a page they would be lost and the full list
   would flash. Lists filter by `appliedSearchQuery`, which follows the typed `searchQuery` after 300 ms.

## Views and categories

- Contentful content type `gamePage`; `category` is `Collection`, `Wishlist` or `Game`. A game
  without a category counts as `Collection`.
- The code calls the "Played Games" view `completed` and its path is `games`; `src/util/viewMode.ts`
  translates. It lists every `Game` entry plus any other entry with a rating.
- The Friends view lists games with at least one friend.
- `src/types/contentTypes.ts` describes an entry (`Content`) and its short form (`GameSummary`). A new
  field needs the Contentful model and `Content` to change together. To use it in cards or filters, add
  it to `GameSummary`, `SUMMARY_FIELDS` and `toSummary` as well.

## Traps

- Keep the pages light: never send articles or full entries to the category pages.
- Let Contentful errors throw in `getStaticProps`: Next then keeps the last good page. Catching them
  publishes an empty library or a false 404.
- Contentful's delivery API lags a little behind a publish, so the webhook route waits until it serves the
  new revision before rebuilding. Rebuilding at once could freeze the old content.
- A new route that lists games must be added to the paths in `src/pages/api/revalidate.ts`.
- The server renders the list with the default filters. When the browser has other filters stored, a
  script in `_document.tsx` (`src/util/pendingFilters.ts`) hides the list until they apply, so it does
  not flash. A new stored filter must be added there and in `storedFilters.ts`.
- Next cannot serialise `undefined` in page props; `src/lib/contentful.ts` removes it.
- A game's address comes from its title (`titleToSlug`). Renaming a game changes its link, and two
  games whose titles give the same slug collide: the first one wins.
- Titles in Contentful may have spaces at either end; trim before comparing.
- `cover.fields.file.url` has no protocol; use `convertURL`. `next/image` only accepts the hosts
  listed in `next.config.ts`.
- A platform missing from `PLATFORMS` in `src/util/constants.ts` has no filter, so its games stay
  hidden. New platforms go there, and in `DEFAULT_PLATFORMS` if shown at first.
- `src/util/funtions.ts` and `ScrollTotopButton.tsx` are misspelt: import them
  as they are and rename only when asked.

## Secrets

`.env.local` is ignored by Git. Name its variables, never print their values. Only variables that
are safe for everyone to read may start with `NEXT_PUBLIC_`.
