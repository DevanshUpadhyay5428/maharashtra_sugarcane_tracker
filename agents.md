# AGENTS.md

Guidance for AI coding agents (Codex) working in this repo. Read this fully before editing anything.

## Project

**Maharashtra Sugarcane Supply Chain Tracker (MahaCaneGrid)** is a college PBL project (Data Structures + full-stack). Three roles use it: **Farmer**, **Logistics**, **Sugar Mill**. Features: plot and harvest management, transporter bidding, FRP and CCS-recovery calculation, Haversine route distance, weighbridge logging, climate/ENSO/rainfall analytics, and a **linked-list route tracker** (the DSA demo; it must stay clearly recognisable as a chain of connected nodes).

Backend targets Java 25 LTS (Spring Boot + SQLite, and a separate zero-dependency `com.mahacane.Main` HTTP server). **Java is the leading backend language**: business logic, workflows, validations, and document/PDF exports belong in Java rather than JavaScript.

## How to run and verify

There is no frontend build step and no frontend test suite. Verify UI changes by running the app and looking at every page.

- **Easiest for visual checks (no login):** open `index.html` in a browser, or run `.\run.bat` / `.\run.ps1`, then open `http://localhost:8080`. This serves `index.html` plus `src/main/resources/static`.
- **Spring mode (Thymeleaf pages, needs login by role):** `.\mvnw.cmd spring-boot:run` on Windows, `./mvnw spring-boot:run` elsewhere, port 8080. Pages are role-protected (`SecurityConfig.java`); see `DataInitializer.java` for seeded demo data.
- **Java tests:** `./mvnw test` (a single context-load test). Run it if you touch anything under `src/main/java`.
- Running Spring mode writes to `sugarcane-supplychain.db`. Do not commit changes to that file.

## Two UI shells, one set of assets

The same assets in `src/main/resources/static/` are used by two different page shells. Visual changes must land in **both**, and they must look identical.

1. **Thymeleaf shell (Spring mode):** `src/main/resources/templates/*.html`. Shared chrome (head, sidebar, topbar, theme control, scripts) lives in `templates/fragments/common.html`. Pages: `home.html` (public landing page at `/`), `login.html`, `signup-role.html`, `signup-details.html`, `signup-complete.html`, `layout.html` (signed-in Overview at `/dashboard`), `landing.html` (State analytics at `/analytics`), `farmer-portal.html`, `logistics-portal.html`, `mill-portal.html`, `route-tracker.html`, `shipments.html`, `locations.html`, `alerts.html`.
   - **Web flow:** `/` landing → `/login` or `/signup` role selection → `/signup/details` → role portal after sign-in/profile completion → `/dashboard` profile and network overview. `/auth` remains a compatibility redirect. `landing.html` is the State analytics template; `home.html` is the public landing page.
2. **SPA shell (pure-Java mode / offline preview):** repo-root `index.html`. It duplicates the sidebar and topbar markup from `common.html` and switches `.spa-view` sections by `data-target`. It also loads `language.js` (language toggle), which the Thymeleaf pages do not.

The JS portals (`FarmerPortal`, `LogisticsPortal`, `MillPortal`) render HTML template strings into a mount root (`#app-root` in the Thymeleaf pages, `#farmer-portal-root` / `#logistics-portal-root` / `#mill-portal-root` in `index.html`). `mill-portal.html` also contains a large amount of hand-written markup.

## Where to edit (source of truth)

Edit only these:
- `src/main/resources/templates/**`
- `index.html` (repo root)
- `src/main/resources/static/css/app.css` (the only stylesheet that is actually loaded)
- `src/main/resources/static/js/` files that are loaded: `theme.js`, `app.js`, `store.js`, `historical_data.js`, `map_engine.js`, `farmer_portal.js`, `logistics_portal.js`, `mill_portal.js`, `mill-charts.js`, `landing-analytics.js`, `architecture_modal.js`, `signup.js`, `language.js`

The public account flow uses `login.html`, `signup-role.html`, `signup-details.html`, and `signup-complete.html` with `static/js/signup.js`. The former `auth.html` and `static/js/auth.js` were removed.

Do **not** edit, and do not delete without asking the user (list them in your final report instead):
- Apparently unused files: `static/css/main.css`, `static/css/portal-components.css`, `static/js/{auth_portal,landing_portal,router,standalone-app}.js`.
- Legacy copies at the repo root: `src/app.js`, `src/components/`, `src/state/`, `src/router/`, `src/styles/`, `src/data/`, `src/db/`. Some are already out of sync with `static/`.
- Build output: `bin/`, `target/`.
- Secrets and data: `.google-oauth.properties`, `src/main/resources/application-google.properties`, `sugarcane-supplychain.db`. Never print or commit their contents.

## Target UI stack: daisyUI 5 on Tailwind CSS 4 (CDN, no build)

The repo has no Node toolchain, so use the CDN setup. Put this in the `<head>` of **both** shells, replacing the current Tailwind 3 Play CDN script and its `window.tailwind = { corePlugins: { preflight: false } }` snippet:

```html
<link href="https://cdn.jsdelivr.net/npm/daisyui@5" rel="stylesheet" type="text/css" />
<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
```

Rules that follow from this setup:
- daisyUI 5 requires Tailwind 4. Tailwind 3 (`cdn.tailwindcss.com/3.4.17`) must be removed; the two cannot coexist.
- Pin exact versions before finishing (replace `@5` / `@4` with the current exact release, check npm). Never use `@latest`; the project currently loads `lucide@latest`, so pin that too.
- The Tailwind 4 browser build always applies preflight, so expect resets (for example default border colour is now `currentColor`). Set borders and colours explicitly.
- The CDN build does not include the `is-drawer-open:` / `is-drawer-close:` variants. Do not use them. `lg:drawer-open` is fine.
- Tailwind 4 uses CSS cascade layers: unlayered rules in `app.css` beat utility classes regardless of specificity. Put any remaining custom CSS in `@layer components { ... }`, or delete rules that conflict.
- Keep Chart.js. Keep the Google Fonts (Space Grotesk for UI, DM Mono for numbers) unless the user says otherwise.
- `SecurityConfig.java` permits only `/css/**`, `/js/**`, `/images/**` as public static paths. If you add any new static folder, add it to the permit list or keep assets under those paths.
- Component syntax reference: https://daisyui.com/llms.txt (use it if you have network access; otherwise rely on daisyUI 5 class names).

## Theming

- One brand, two modes. Today the light theme is green and the dark theme is navy with lime/cyan, which looks like two different products. Use one palette family in both: sugarcane green as primary, a warm amber (jaggery/sugar) as accent, and daisyUI's standard `success` / `warning` / `error` / `info` for status.
- `theme.js` is the theme engine. It sets `data-theme` (`light` or `dark`) on `<html>`, stores the preference in `localStorage` under `agriTrackTheme` (`light` / `dark` / `system`), and fires a `themechange` event. Keep that contract.
- In CDN mode a custom theme is defined by overriding daisyUI's CSS variables (`--color-primary`, `--color-base-100`, the `-content` pairs, radius and size variables) under `[data-theme="light"]` and `[data-theme="dark"]`, in a small CSS block or file loaded after daisyUI. Copy the variable structure from a built-in theme in `https://cdn.jsdelivr.net/npm/daisyui@5/themes.css`. The `@plugin "daisyui/theme"` syntax needs a build step and will not work here.
- Delete the old palette variables in `app.css` (`--lime`, `--cyan`, `--side`, `--panel`, ...) once nothing uses them.

## UI standards (what "not mismatched" means here)

**Colour:** never use raw Tailwind palette colours (`slate-*`, `gray-*`, `indigo-*`, `emerald-*`, `white`, `black`) or hex values in markup or JS strings. Use daisyUI semantic classes (`bg-base-100`, `bg-base-200`, `text-base-content`, `text-primary`, `border-base-300`, `badge-warning`, ...). This is what makes dark mode correct everywhere.

**Layout:**
- App shell: daisyUI `drawer` with a `menu` sidebar and a `navbar` topbar; the sidebar collapses to a drawer below `lg`.
- Page container: `max-w-7xl mx-auto p-4 lg:p-6`. Vertical rhythm `gap-4` inside cards, `gap-6` between sections. Do not mix other spacing values arbitrarily.
- Every page starts with the same page header: title, one-line description, actions on the right.
- Grids: 12-col or `grid-cols-1 md:grid-cols-2 xl:grid-cols-3`; cards in the same row have equal height.
- No horizontal page scroll at 360 px width. Wide tables go inside `overflow-x-auto`.

**Components (one way to do each thing):**
- Panels are `card bg-base-100 border border-base-300` with the same `card-body` padding everywhere. Headers use one pattern: `card-title` plus optional right-aligned action.
- KPIs use `stats` / `stat`. Tables use `table` (with `table-zebra` or hover), numeric columns right-aligned with `font-mono tabular-nums`.
- Buttons: one `btn-primary` per region, secondary `btn-outline` / `btn-ghost`, destructive `btn-error btn-soft`. Same size (`btn-sm` or default) within a toolbar.
- Forms: `fieldset` + `legend`/`label`, `input` / `select` / `textarea` with the same size modifier, labels above fields, two columns from `md`, one column on mobile. Show validation with `input-error` plus helper text.
- Status: `badge` with semantic colours and a fixed mapping (Low = success, Medium = warning, High = error; pending = ghost/neutral; delivered = success). Use the same mapping on every page.
- Feedback: `alert` for inline messages, `toast` for transient ones, `modal` for dialogs, `skeleton` / `loading` for loading, a consistent empty state for empty tables.
- Icons: one icon set (pinned lucide or inline SVG), same size and stroke everywhere. Do not use unicode glyphs or emoji as UI icons (the topbar and theme toggle currently use glyphs such as ◐ and ⌕).
- Units and formats are consistent: MT for tonnes, ₹ with Indian digit grouping, km, %, dates in one format.

**Charts and map:** Chart.js colours and the SVG map in `map_engine.js` must take their colours from the active theme (read CSS variables at render time) and re-render on the `themechange` event.

**Route tracker:** keep the node-chain visual with arrows between nodes, status per node, and the disrupt/reroute interaction. It may be restyled (for example with daisyUI `steps` or `timeline`), but it must still read as a linked list.

## Behaviour that must not break

The JS finds elements by id and `data-*` attribute and calls global handlers from inline `onclick` / `oninput` / `onsubmit`. When restyling:
- Keep every existing `id`, `data-*` attribute (`data-menu`, `data-search`, `data-date`, `data-sync`, `data-metric`, `data-route`, `data-signals`, `data-table`, `data-action`, `data-theme-choice`, `data-page`, `data-target`, ...), form field `name`/`id`, and handler name (`window.MillPortal.*`, `window.FarmerPortal.*`, `window.AppUI`, `window.ArchitectureModal`).
- Keep Thymeleaf attributes (`th:*`, `sec:*`), the `_csrf` meta tags, and all fetch endpoints and payload shapes.
- `language.js` (index.html only) may match on text or selectors. Read it before renaming any visible label, and update its dictionary if you do.
- Keep existing routes, roles, and security rules intact unless a feature or fix requires updating them; protect any new backend endpoints with role checks in `SecurityConfig.java` and cover them with tests.
- Keep the architecture/schema modal working. It contains descriptive text about project files; update that text only if you rename or remove a file it names.

## Working conventions

- Match the surrounding code style. Do not reformat unrelated code and do not change line endings (some files are CRLF, some LF); keep diffs reviewable.
- Make changes in small steps and check after each step by loading the pages, not only at the end.
- Do not add npm, a bundler, or a frontend framework; keep the existing frontend stack (daisyUI, Tailwind 4 browser build, Chart.js, Leaflet, lucide). Backend Java dependencies may be added in `pom.xml` when required for Java 25 LTS features, with tests verified via `./mvnw test` (`.\mvnw.cmd test` on Windows).
- Prefer deleting CSS that daisyUI now replaces over layering overrides on top of it.
- If this file conflicts with a task prompt, follow this file and mention the conflict in your report.

## Definition of done for UI work

- Every Thymeleaf page and every `index.html` view renders without console errors, in light and dark, at 360, 768, 1280 and 1536 px widths.
- Both shells look the same; sidebar, topbar, page header, cards, tables, forms and badges follow the standards above.
- `grep` finds no `slate-`, `gray-`, `indigo-`, `emerald-` colour classes and no hex colours in templates or portal JS.
- Theme toggle (light / dark / system) works and persists; charts and map recolour on toggle.
- All portal flows still work: farmer plot + bid selection, logistics bidding and route tracker disrupt/reroute, mill weighbridge pricing and charts, auth, shipments register.
- `app.css` contains only rules with no daisyUI equivalent, all using theme tokens.
- Final report lists: files changed, files you believe are dead (not deleted), anything you could not preserve, and anything you could not verify.
