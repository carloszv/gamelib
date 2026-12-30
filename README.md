# GameLib

Carlos's personal game library: the games he owns, wants and has played, with his ratings, reviews
and links. A Next.js site whose content lives in Contentful.

## What it shows

| Address | View | Games in it |
|---|---|---|
| `/collection` (also `/`) | Collection | Category `Collection`, or no category |
| `/wishlist` | Wishlist | Category `Wishlist` |
| `/games` | Played Games | Category `Game`, plus any other game with a rating |
| `/friends` | Friends | Games linked to at least one friend |
| `/game/<title>` | One game | Cover, rating, review, videos and external links |

Every view has a text search and filters by platform, completed or not, and masterpiece; the Friends
view also filters by friend. The browser remembers them. PlayStation 4 and 5 are selected on the first
visit; Nintendo Switch games appear once that platform is ticked.

## Running it

Needs Node 24 (`nvm use` picks it from `.nvmrc`) and yarn 1. Create `.env.local` in the project folder (ignored by Git) with:

| Variable | Use |
|---|---|
| `CONTENTFUL_SPACE_ID` | The Contentful space |
| `CONTENTFUL_ACCESS_TOKEN` | Content Delivery API token, read only |
| `REVALIDATE_SECRET` | Long random key shared with the Contentful webhook; only needed on the live site |

```bash
yarn install
yarn dev
```

Then open http://localhost:3000.

| Command | What it does |
|---|---|
| `yarn dev` | Development server |
| `yarn verify` | Types, lint and the no-comments check |
| `yarn build` | Production build; needs access to Contentful |
| `yarn start` | Serves the production build |

`yarn check` is a built-in yarn command, not this project's checks.

## Adding a game

Create and publish a `gamePage` entry in Contentful. A webhook tells the site, which rebuilds its lists
and that game's page within seconds; reload once to see it.

| Field | Content |
|---|---|
| `title` | Name of the game; its address is made from it, so two games cannot share a title |
| `platform` | `PlayStation 4`, `PlayStation 5` or `Nintendo Switch`, written exactly like this |
| `category` | `Collection`, `Wishlist` or `Game` |
| `cover` | Cover image |
| `rating`, `masterpiece`, `article` | Rating, masterpiece mark and written review |
| `videoReview`, `videoReview2`, `videoReview3` | YouTube videos: IGN, Before You Buy, HobbyConsolas |
| `externalLink1`, `externalLink2`, `externalLink3` | HobbyConsolas, Metacritic, OpenCritic |
| `friends` | Friends linked to the game |

## Refreshing after a change

Contentful calls `POST /api/revalidate` when a game is published, unpublished or deleted. The webhook in
Contentful (Settings, Webhooks) needs:

- URL: `https://<site>/api/revalidate`, method POST
- Triggers: Entry, on Publish and Unpublish
- Filter: Content Type ID equals `gamePage`
- Secret header: `x-revalidate-secret`, with the value of `REVALIDATE_SECRET` in Vercel

If a call fails, its answer is in the webhook's activity log. Without the webhook each page still
refreshes by itself: the first visit after a minute gets the old copy and the next one the new copy. That
is also how a replaced cover image, or the old address of a renamed game, is updated.

## How it is built

Next.js 16 (Pages Router), React 19, TypeScript and MUI 9. Pages are generated from Contentful and
refreshed when something is published. If Contentful fails, the last good page stays online.

```
src/pages/            routes
src/components/       interface; pages/ holds the two screens, contexts/ the search and filters
src/lib/              Contentful access (server only)
src/util/             view rules, address and rating helpers, platforms
src/types/            Contentful entry types
scripts/              repository checks
.claude/skills/       rules and project knowledge for coding agents
```

## Code rules

No comments in code; `yarn verify` fails on them. The rest is in `CLAUDE.md` and `.claude/skills/`.
