# BLA-13: flower logo and poster actions

Verified 2026-09-15 on the local production build (`next build`, then `next start`), using isolated Chromium contexts, a disposable local Supabase account, and real film data. No production data was changed.

## Passed

- Original five-petal flower and production sans-serif wordmark restored.
- Desktop 1440px, mobile emulation 320px and 390px, light and dark themes: no horizontal overflow; two mobile columns and visible add actions.
- Poster hover/focus scales within its fixed frame without shifting the card. Add strip ends at the poster bottom and remains above the details link.
- Keyboard activation sends one request. Deliberately delayed requests show Adding and prevent list switching; repeated activation does not duplicate the request.
- Injected HTTP 503 rolls back the optimistic add and shows an inline error with Retry adding. Retry makes a real successful write, verified through the authenticated API.
- Single touch adds directly, preserves the route, and shows In Watchlist. The floating Watchlist bridge is absent.
- Reduced motion disables poster transforms and action transitions. No page errors in the final production-build run.
- ESLint, all 28 existing unit tests, production build and `git diff --check` passed.

Screenshots are in `poster-actions/`. The reproducible browser script is `scripts/verify-poster-actions.mjs`; provide `DESIGN_CDP` and optionally `PLAYWRIGHT_PATH`. It uses localhost:3000 with local Supabase configured, creates a disposable account and removes its added films after successful verification.

## Limits and diagnostics

A restarted dev session produced a Turbopack HMR panic and hydration mismatch; final verification used an isolated session against the production build and passed without page errors. Mobile testing used Chromium touch emulation, not a physical phone or Safari. This follow-up has not been pushed or deployed, and no authenticated deployed-site mutation was tested. Watched-state transitions, other membership roles, invitations and cross-list persistence were not rerun in this focused follow-up. No full automated contrast audit was performed; actions retain the existing semantic theme colors.
