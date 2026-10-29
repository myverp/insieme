# CI, public demo and component extraction — BLA-34

2026-10-29: Added one sequential GitHub Actions job reusing existing lint, TypeScript, unit and SQL checks. The runner creates its own Supabase database; no production secrets are used. No new unit tests or duplicated edge-case suites were added.

Extracted Watchlist manager presentation and Review form/rating controls without changing operation handlers. The main component is now 914 lines. README embeds existing screenshots. The login page links to a static public `/demo` with sample films and no mutation controls or database access.

Passed locally: ESLint, TypeScript, 28 unit tests, 12 SQL assertions, existing auth integration script, anonymous HTTP 200 and sample content at `/demo`, and production build with Webpack.

The default Turbopack build failed locally when spawning its CSS-processing child process, including outside the sandbox. Webpack compiled and built successfully. CI retains the standard production build so its Linux result remains an explicit release gate. No GitHub Actions run exists for this unpushed change yet. Browser visual and interactive checks of the extracted components were not completed; API/auth integration is not a substitute for those checks. No production deployment was performed.
