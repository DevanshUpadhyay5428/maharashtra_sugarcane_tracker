# UI redesign notes

## Workflow and evidence update (2026-12-06)

- Added role-scoped harvest-to-crush freshness timing and additive per-MT pricing adjustments, using persisted `pricing_policy` values (illustrative; calibrate with mill or VSI data).
- Farmer, logistics and mill views surface harvest clocks, crush urgency and freshness settlement lines; delayed alerts are evaluated by the alert API and scheduler.
- Added API/architecture/evaluation references, CI, container files and an isolated Playwright screenshot utility. Screenshots are generated artifacts and were not fabricated or checked in.
- Phase B test gate: `./mvnw.cmd test` passed with 51 tests (0 failures, errors or skipped).

## Baseline (2026-11-30)

- Started the app with `run.bat`; the Java HTTP server compiled and announced `http://localhost:8080`.
- The browser automation helper could not start (`The directory name is invalid`), so the visual baseline could not be observed in a browser. Notes below are from the source, not a visual inspection.
- Shared shell: fixed custom sidebar + custom topbar, numeric navigation prefixes, glyph theme/search controls, and a 36 KB custom stylesheet competing with Tailwind utility classes.
- Overview: four custom KPI cards, route chain, risk queue, two charts, and shipment table use a different visual system from daisyUI.
- Route tracker: DSA linked-node view is present and must stay recognisable; controls/tables use custom classes.
- Shipments: custom search/table and form styles; wide table needs a contained mobile scroll region.
- Locations: custom map/list/table presentation; SVG uses fixed colours.
- Alerts: custom alert grid and badge/status styles.
- State analytics (`landing.html`): historical charts/tables are stacked in custom sections; theme colours are hard-coded in chart code.
- Farmer, Logistics, and Mill portals: JavaScript-generated markup uses raw Tailwind palette classes; Mill also has a large hand-written template.
- Auth: standalone custom card styling, separate from the application shell.
- SPA views in `index.html`: `dashboard`, `shipments`, `farmer`, `logistics`, `mill`, `analytics`, `locations`, `alerts` (8 total). The Thymeleaf shell additionally has `/route-tracker`; its nav also has `/analytics` while the route is absent from the SPA nav.

## Changelog

- Baseline recorded; browser-level observation is pending a working browser automation helper.
- Phase 1: both shells now load pinned daisyUI 5.8.3, Tailwind browser 4.3.5 and Lucide 1.44.0. The old Tailwind 3 CDN/preflight override is removed. Shared CSS defines the sugarcane/amber brand tokens for light and dark while `theme.js` keeps the `data-theme`, `agriTrackTheme` and `themechange` contract.
- Phase 2: both shells use a daisyUI drawer/menu and navbar with Lucide navigation, active states, a mobile menu and light/dark/system control. Destination difference remains: Spring has Route tracker and Analytics routes; the standalone shell has eight SPA views and no route-tracker destination.
- Phase 3: shared card, stat, table, button, form, status, toast and modal patterns are in place. Toast rendering is centralized in `theme.js`; the schema dialog and mill ledger tabs use daisyUI modal/tab markup.
- Phase 4: templates and JS-rendered Farmer, Logistics and Mill portals use shared semantic theme colours and daisyUI component classes. Existing IDs, form names, handlers and API calls were preserved. Leftover inline mill colours were replaced with theme variables/classes.
- Phase 5: Chart.js charts read active theme variables and rebuild on `themechange`; the SVG route map uses theme variables and rerenders on the same event.
- Phase 6: removed the competing legacy component/palette rules from the loaded `app.css`, leaving theme tokens and layered layout/domain rules. `node --check` passes for the edited UI JavaScript, and the palette/hex grep is clean across templates, `index.html` and portal/chart/map JavaScript.
- Verification limit: `run.bat` launched the Java server, but the environment denied the local HTTP request with a socket-permissions error. Browser automation failed to start, and headless Chrome screenshot capture did not produce an image. Headless Chrome did parse the standalone `index.html`; Spring/Thymeleaf pages, console output, interactions, dark mode and the 360/768/1280/1536 visual layouts therefore remain unverified in an interactive browser.
- Follow-up polish: restored the familiar forest-green sidebar and white/mint light surfaces, plus the earlier navy/lime/cyan dark palette, with tighter corner radii. Added the English/Marathi current-language control to the shared Spring header and auth header and loaded the existing translation engine on Thymeleaf pages so the language preference applies across both shells.
- Bug follow-up: centralized the mobile drawer click/change handling to avoid competing handlers, made the route issue controls wrap within their card on narrow screens, and set every component radius to zero per user preference. Local HTTP requests confirm the server is serving the updated HTML and CSS; interactive browser automation is still unavailable.
- Web-flow update: `/` serves a public `home.html` landing page with role registration links and an optional historical climate snapshot; `/login` and `/signup` start the public account flow, and the sidebar Overview link opens `/dashboard`. The Overview adds a safe role-specific profile summary and workspace links above the retained network snapshot. Google OAuth profile lookup resolves the email to the local `AppUser` without adding the entity or credentials to the view model.
- Account-flow update: `/login` now handles role-free email/password and configured Google sign-in; `/signup` selects a role, `/signup/details` accepts Google or manual details, and `/signup/complete` collects missing Google-profile details. `/auth` redirects to the new routes. Manual signup signs users in automatically, incomplete profiles are gated to completion, and sidebar role switching is now CSRF-protected sign-out. Removed `auth.html` and `auth.js` after replacing their usage.
- Phase C: added the `perf` Maven profile and recorded localhost SQLite measurements in `docs/PERF_RESULTS.md`; added Insights correlation tests against unchanged reference JSON, API/architecture/sequence/ER docs, CI, container files and isolated screenshot tooling. The perf profile passed with 0 HTTP errors. Docker image build could not run because the Docker CLI has no available daemon.
- Phase D: the public landing page renders four theme-aware historical mini charts with mobile mini tables; State Analytics keeps static ONI reference rows separate from live NOAA CPC RONI, marks the 2026 reference snapshot, shows differences, tested Insights and source attributions. Farmers can click the Leaflet map or request device location, with non-blocking regional bounds guidance. The analytics API preserves the packaged ONI series and exposes live RONI separately. Final `./mvnw.cmd -B verify` passed (55 tests, 0 failures/errors/skips); `/api/info` returned `status=ok`. Fixed Overview stats/table mobile overflow. Full Playwright capture completed: 44 screenshots across 11 views, light/dark, desktop/mobile; overflow audit passed at 360, 768, 1280 and 1536 px on all pages with no page errors.
