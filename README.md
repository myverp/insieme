# Insieme

Insieme is a shared film watchlist for discovering films, saving possibilities, and deciding what to watch together.

[Read-only demo](https://insieme-watchlist.vercel.app/demo) · [CI runs](https://github.com/myverp/insieme/actions/workflows/ci.yml)

![Portfolio demo](docs/validation/portfolio-demo.png)

![Mobile demo](docs/validation/portfolio-mobile.png)

The hosted release is a self-contained, read-only portfolio demo. Open any poster to explore its film. The sample Watchlist and review are fictional. Account and workspace routes are disabled by default.

## Why it exists

Choosing a film is often harder than finding one. Insieme keeps the process in one small space: search together, keep a shared shortlist, and move films into watched history when a decision has been made.

## Full workspace features

- Search TMDb by title or filters such as genre, director, decade, minimum IMDb rating, and sort order within loaded candidates.
- Open film details with synopsis, cast, images, trailer availability, and IMDb ratings with explicit unrated and unavailable states.
- Add and remove films, undo a removal, and mark films as watched.
- Create and switch between named Watchlists, rename or delete lists as their Owner, and leave lists as a Member.
- Invite other people with private links and keep Watchlist access scoped to authenticated Members.
- Maintain initials-based profiles and write one optional 1–10 Review per watched Film in a Watchlist.

## Technical overview

- Next.js App Router, React, TypeScript, and CSS
- Supabase Auth, Postgres, Row Level Security, and Realtime updates
- TMDb for film discovery and OMDb for exact IMDb rating enrichment
- Vercel for deployment

The application uses server-side Supabase clients and `getClaims()` for authenticated requests. Database policies keep films, history, Reviews, profiles, and invitations scoped to Watchlist membership.

## Local setup

### Requirements

Node.js, pnpm, the Supabase CLI, and Docker Desktop for the local database.

### Install and configure

```powershell
pnpm install
Copy-Item .env.example .env.local
```

Set the variables in `.env.local`:

```text
INSIEME_MODE=workspace
TMDB_READ_TOKEN=...
OMDB_API_KEY=...
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
SUPABASE_SECRET_KEY=...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Never expose a Supabase secret key through a `NEXT_PUBLIC_` variable.

Start the local app with:

```powershell
supabase start
pnpm dev
```

Then open [http://localhost:3000](http://localhost:3000).

See [film discovery and ratings](docs/film-discovery.md) for pagination scope, provider limits, cache policy, and failure handling.

## Verification

The CI workflow runs lint, generated route types and TypeScript, the existing unit suite, a production build, then the existing SQL access-policy checks against a disposable local Supabase stack on the runner. It runs on pull requests and pushes to main; no hosted database credentials are required. The broader auth script remains an on-demand integration check.

`/demo` is a static, read-only sample Watchlist. It does not query private lists or expose mutation controls. The default home page shows the same demo. Set INSIEME_MODE=workspace before building and running the authenticated app. Watchlist management and Review presentation live in `app/watchlist-manager.tsx` and `app/reviews-panel.tsx`; shared synchronization and mutation handlers remain in the workspace component.

Run the checks relevant to your change:

```powershell
pnpm test
pnpm run lint
pnpm exec tsc --noEmit
pnpm run build
supabase test db
pnpm run test:auth
```

The auth check exercises signup, profiles, multiple Watchlists, invitations, shared film and watched-history operations, Reviews, logout, and outsider RLS isolation. It requires the local Supabase stack and the configured environment variables.

## Live demo

[insieme-watchlist.vercel.app](https://insieme-watchlist.vercel.app/)

Film data is provided by [TMDb](https://www.themoviedb.org/). This product uses the TMDb API but is not endorsed or certified by TMDb.
