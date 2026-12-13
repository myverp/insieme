# Discovery and film action UI — BLA-39

The discovery toolbar groups the existing decade, minimum IMDb rating, sorting and genre controls beside title search. Director search is under Other. Changing a select applies the current filters; title and director searches use explicit submit buttons. Mobile puts title search above a two-column filter grid. The reference service filter would require provider support and is outside this UI change.

Corrected the existing rating labels and highest-rated option to use IMDb and `imdb_rating.desc`, matching the current API. Discovery coverage and provider behavior are unchanged.

Film actions now stay in normal document flow below the sticky site navigation, with a primary watched action and a distinct remove action. Sonner dismiss buttons have equal dimensions and an expanded hit area.

## Local verification

- ESLint and TypeScript passed. All 28 existing unit tests and the production Webpack build passed.
- Browser verification used a new local-only Supabase account and real provider responses on port 3002.
- Desktop toolbar and film action presentation inspected. Scrolling kept the header at the top above film content.
- Mobile widths 390 and 320 had no horizontal overflow. Mobile selects and search submit have 44px minimum height.
- Title search updated the URL to `?query=Inception`. Changing decade and highest-rated sorting updated it to `?decade=2010&sort=imdb_rating.desc`.
- The production build also passed genre selection and Reset in the browser with no reported JavaScript errors.
- Other supports Escape with focus returned to its summary. Adding a film and marking it watched succeeded. The resulting toast dismiss control measured 24x24px with 50% radius and responded to click.
- Some live IMDb lookups reported temporary unavailability, which the existing status message displayed.

No production data or deployment was changed.

## Review refinements

All native selects, Other, the Watchlist switcher, and Watchlist manager disclosures share one chevron geometry. Open disclosures rotate it upward. History and Watchlist headings no longer collapse their contents. Discovery omits result counts and the general partial-rating warning, while individual films retain their rating availability labels and API responses retain the unavailable count.

The film return link stays below the sticky navigation while scrolling. A ResizeObserver tracks header height so it also clears the taller mobile navigation. Browser checks confirmed 12px clearance on desktop (header bottom 76px, link top 88px) and mobile (181px and 193px), no mobile horizontal overflow, and successful return to `/?view=history`.

## Watchlist hover action and undo

Watchlist cards expose Mark as watched on hover or keyboard focus. Touch layouts always display the action below the film information. The success toast offers Undo for eight seconds, including when marking watched from film details. Toast surfaces, icons, close controls and actions follow the site palette in both themes.

Undo clears only the matching watched timestamp on the existing film row, preserving identifiers, reviews, personal scores and added order. The request names the original Watchlist and verifies membership independently of the current selection cookie. A repeated undo of an already-restored film succeeds; a stale timestamp after another watch transition returns 409. No migration is required.

The auth integration script now covers invalid timestamps, stale undo, repeated undo, non-member rejection, a changed selection cookie and retained review/rating data. It passed against local Supabase. Browser checks covered desktop hover, moving Inception to History, restoring it through Undo, mobile always-visible action, light/dark toast surfaces, a 44px mobile Undo button and no horizontal overflow or browser JavaScript errors. ESLint, TypeScript and all 28 unit tests passed.
