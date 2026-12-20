# Maharashtra Sugarcane Supply Chain Tracker (`MahaCaneGrid`)
**Unified PBL Semester 3 Project — Data Structures, Agro-Logistics & Full-Stack Architecture**

A unified, production-grade supply chain platform engineered for the **Maharashtra Sugarcane & Biofuel Agro-Industrial Ecosystem**. It solves post-harvest sucrose degradation and transport bottlenecks by coordinating farmers, freight carriers, and cooperative sugar factories across major sugarcane belts (Kolhapur, Sangli, Satara, Pune, Solapur, Ahilyanagar).

---

## 🌟 Merged Architecture: The Best of Both Platforms

This unified project consolidates the capabilities of the previous iterations into a single, cohesive codebase:

1. **Rich Domain Models & Algorithmic Services** (from `maharashtra-sugarcane-tracker`):
   - **VSI Commercial Cane Sugar (CCS / Recovery %)** & Statutory FRP calculation engine (`FrpCalculatorService.java`).
   - **Haversine Geospatial Routing Engine** (`RouteService.java`) calculating road distance, winding multipliers, and transport duration.
   - **Multi-threaded Embedded HTTP Server** (`com.mahacane.Main`) with zero external JAR dependencies.
   - Comprehensive regional datasets: ENSO anomalies (2015–2026), Maharashtra rainfall records (2012–2026), Sugar & Ethanol trends, Sugar Mills, and Plot GPS coordinates.

2. **Advanced UI Design System & Database Persistence** (from `fmcg-supply-chain-tracker`):
   - **Dark / Light Theme Toggle** with persistent CSS variables (`app.css`, `theme.js`).
   - **Interactive DSA Corridor Route Tracker** (`/route-tracker`, `route-tracker.html`) rendering connected linked-list nodes with live disruption triggers and reroute animations.
   - **Persistent Relational Storage**: PostgreSQL with Spring Data JPA.
   - **Multi-Role Portals & Operations Register**: Dedicated Farmer, Logistics, and Mill Operator workspaces, Shipments register (`/shipments`), Registered Hub Locations (`/locations`), and Climate Risk Alerts (`/alerts`).

---

## 📦 Project Structure

```text
sugarcane-supplychain-tracker/
├── pom.xml                                      # Unified Maven Build Configuration
├── run.bat                                      # 1-Click Windows Command Prompt launcher
├── run.ps1                                      # 1-Click PowerShell launcher
├── mvnw / mvnw.cmd                              # Maven Wrapper scripts
├── index.html                                   # Instant Offline SPA / Presentation Shell
├── README.md                                    # Comprehensive Project Documentation
│
├── docs/
│   ├── PRODUCT_BLUEPRINT.md                     # System specification & feature map
│   └── schema.sql                               # 12-table normalized PostgreSQL/PostGIS schema
│
├── src/main/java/
│   ├── com/mahacane/                            # Pure Java Core (Zero External Dependencies)
│   │   ├── Main.java                            # Embedded HTTP Server (Port 8080) & REST API Router
│   │   ├── model/                               # Domain Entities (Trip, Bid, WeighbridgeBatch, User, etc.)
│   │   ├── service/                             # VSI FrpCalculator, Haversine RouteService, MillService, etc.
│   │   ├── dsa/                                 # Singly Linked List (ShipmentRouteTracker, ShipmentNode)
│   │   ├── repository/                          # In-memory thread-safe DataStore
│   │   └── util/                                # Zero-dependency JSON parser & serializer
│   │
│   └── com/paarth/fmgc_supply_chain_tracker/    # Spring Boot Full-Stack Layer
│       ├── config/                              # SecurityConfig (BCrypt), CorsConfig, DataInitializer
│       ├── controller/                          # PageController, AccountController, MillProduction, etc.
│       ├── entity/                              # JPA Entities (AppUser, SugarcaneShipment, MillProduction)
│       └── repository/                          # Spring Data JPA repositories
│
├── src/main/resources/
│   ├── application.properties                   # PostgreSQL & JPA configuration
│   ├── analytics/historical-data.json          # Historical climate & production dataset
│   ├── static/                                  # Static Web Assets (CSS, JS, SVG Maps)
│   │   ├── css/                                 # app.css (Theme system), portal-components.css, main.css
│   │   └── js/                                  # map_engine.js, store.js, farmer_portal.js, etc.
│   └── templates/                               # Thymeleaf Templates (landing, farmer, logistics, mill, etc.)
│
└── src/                                         # Direct Browser Presentation Modules
    ├── components/                              # Modular UI components (farmer, logistics, mill, map, modal)
    ├── data/                                    # historical_data.js (MahaData)
    ├── db/                                      # schema.sql
    ├── state/                                   # store.js (Reactive pub/sub client)
    └── styles/                                  # main.css
```

---

## 🧮 Data Structures & Algorithms (PBL Sem 3 Curriculum)

### Singly Linked List Route Tracker (`ShipmentRouteTracker.java` & `ShipmentNode.java`)
The Maharashtra sugar transport corridor is modeled as a connected chain of transit waypoints:
$$\text{Satara Sugar Hub} \longrightarrow \text{Pune Warehouse} \longrightarrow \text{Mumbai Port (JNPT)} \longrightarrow \text{Nagpur Export Terminal}$$

- **$\mathcal{O}(1)$ Constant-Time Rerouting**:
  When monsoon floods or El Niño road blocks disrupt a node, the system immediately updates the preceding node's pointer:
  $$\text{previous}.\text{setNext}(\text{target}.\text{getNext}())$$
  bypassing the affected hub in $\mathcal{O}(1)$ time without costly array reallocation.
- **Interactive UI**: The route tracker appears to logistics users as **Corridor status** at `/route-tracker`, with live node status dots, badges, and click-to-reroute actions. The Overview shows the corridor read-only to all roles.

---

## 🚀 How to Run the Unified Application

### Java toolchain

The project targets **Java 25 LTS**. Install a JDK 25 distribution and make it active as `JAVA_HOME` (or use a Java version manager that reads `.java-version`) before running the Maven Wrapper, Windows launchers, or tests. CI and the Docker build/runtime images use Eclipse Temurin 25. For VS Code, open this project directory (the folder containing `pom.xml`) as the workspace root; its Java settings automatically import/update the Maven project. After changing JDKs, run **Java: Clean Java Language Server Workspace** from the Command Palette and reload the window if stale diagnostics remain.

### Mode 1: Full-Stack Spring Boot + PostgreSQL
Run the authenticated Spring Boot stack with BCrypt user authentication and PostgreSQL persistence. The Windows launchers run this same application:
```powershell
# PowerShell
.\run.ps1

# Command Prompt
.\run.bat

# Or invoke Maven directly
.\mvnw.cmd spring-boot:run

## Configuration

The application reads these provider and sign-in variables:

- `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` — PostgreSQL connection.
- `OPENWEATHER_API_KEY` — live weather.
- `OPENROUTESERVICE_API_KEY` — heavy-goods-vehicle routing.
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` — Google sign-in.

Set them in PowerShell before starting the application:

PowerShell:

```powershell
$env:OPENWEATHER_API_KEY = "your-openweather-key"
$env:OPENROUTESERVICE_API_KEY = "your-openrouteservice-key"
$env:GOOGLE_CLIENT_ID = "your-google-client-id"
$env:GOOGLE_CLIENT_SECRET = "your-google-client-secret"
$env:DB_URL = "jdbc:postgresql://localhost:5432/tracker"
$env:DB_USERNAME = "tracker"
$env:DB_PASSWORD = "your-database-password"
.\mvnw.cmd spring-boot:run
```

Or in bash:

```sh
export OPENWEATHER_API_KEY="your-openweather-key"
export OPENROUTESERVICE_API_KEY="your-openrouteservice-key"
export GOOGLE_CLIENT_ID="your-google-client-id"
export GOOGLE_CLIENT_SECRET="your-google-client-secret"
export DB_URL="jdbc:postgresql://localhost:5432/tracker"
export DB_USERNAME="tracker"
export DB_PASSWORD="your-database-password"
./mvnw spring-boot:run
```

PostgreSQL is the default Spring profile. Set `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` before starting the application. For Docker Compose, set `POSTGRES_PASSWORD` and run `docker compose up --build`; the compose file starts PostgreSQL and the application.

Spring Boot also reads `./config/application.properties` from the working directory. Copy `config/application.properties.example` to that local filename to configure provider keys there; the real file is ignored by Git. For Google sign-in, `application-google.properties` optionally imports `./.google-oauth.properties` from the project root. Keep that filename and copy `.google-oauth.properties.example` as a starting point. The examples contain placeholders only.

PostgreSQL stores user and workflow data. The default profile requires the three database connection variables above. Missing provider keys produce clear unavailable responses for weather and routing; provider keys remain server-side.

Never commit or ZIP real API keys, OAuth credentials, local configuration files, or the database. Rotate any credentials that have already been shared.

### Live weather and routing

The Spring Boot portals can use OpenWeather's current-weather and 5-day forecast APIs and openrouteservice's heavy-goods-vehicle routing API. When a provider key is set but its service fails, the existing fallback behavior remains available.

### Persisted portal workflows and live updates

The authenticated Spring portals use PostgreSQL-backed trips, bids, weighbridge batches, mill ledger rows, and the logged-in session profile. Demo workflow rows are seeded only in the `demo` profile; activate it together with `postgres` (for example, `SPRING_PROFILES_ACTIVE=demo,postgres`). Demo account passwords are required through `DEMO_FARMER_PASSWORD`, `DEMO_LOGISTICS_PASSWORD`, and `DEMO_MILL_PASSWORD`. `/api/demo/reset` is restricted to the dedicated demo mill account. The portals receive bid, award, trip, weighbridge, and alert updates over SSE, with 20-second polling when SSE is unavailable. Weather alerts use a 10 mm rain warning, 25 mm severe threshold, and 45 km/h wind threshold.

Freshness and transit pricing are controlled by the `pricing_policy` row. The seeded illustrative defaults are 12 fresh hours, 24 grace hours, 48 stale hours, a ₹50/MT fresh bonus, ₹10/MT per hour beyond grace, and a ₹300/MT penalty cap. The informational cane-loss estimate is 1.5% per 24 hours. These defaults are illustrative; calibrate them with mill or VSI data. The server calculates `Δt = arrival − harvest` (using dispatch time only when harvest time was not recorded) and applies an additive per-MT adjustment: statutory FRP + lab quality adjustment + freshness adjustment, with the statutory floor applied. This is an additive model; the paper's Eq. (3), `P = Wnet × R_FRP × A(Q, Δt)`, is multiplicative and its text must be aligned with the implementation before claiming parity.

`index.html` selects the legacy offline SPA by setting `window.MAHA_LEGACY_MODE = true` before loading `store.js`. Spring templates leave the flag unset and use authenticated `/api` endpoints. The offline shell continues to use the legacy `/api/state` bridge when served by the legacy Java server.

Copy `src/main/resources/application-example.properties` as a reference. Supply `OPENWEATHER_API_KEY`, `OPENROUTESERVICE_API_KEY`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET` through environment variables or the documented ignored local configuration files; do not put secrets in tracked properties.
```
- **Sign in**: `http://localhost:8080/login`
- **Create an account**: `http://localhost:8080/signup`
- **Farmer Portal**: `http://localhost:8080/portal/farmer`
- **Logistics Portal**: `http://localhost:8080/portal/logistics`
- **Sugar Mill Portal**: `http://localhost:8080/portal/mill`
- **DSA Corridor Tracker**: `http://localhost:8080/route-tracker`
- **Shipments Register**: `http://localhost:8080/shipments`

### Web flow

The public landing page is `/`. Sign in at `/login` with email/password or configured Google OAuth; create an account at `/signup`, choose a role, and continue to `/signup/details`. New accounts sign in automatically after email registration. Google signups complete their two role details at `/signup/complete` before entering the app. Existing incomplete profiles are also sent through that step. `/auth` remains a compatibility redirect to `/login` (or `/signup` when `mode=register`). Visitors can open State Analytics at `/analytics` without signing in; operational workspaces require authentication. The Overview at `/dashboard` shows the signed-in user's profile and network snapshot. State analytics uses `landing.html`; the public landing page uses `home.html`.

## API, architecture and deployment

- API routes, role access and request examples: [docs/API.md](docs/API.md), with copyable requests in [docs/api.http](docs/api.http).
- Entity relationships: [docs/ER.md](docs/ER.md). A compact Mermaid view is embedded below.
- Workflow sequence: [docs/SEQUENCE.md](docs/SEQUENCE.md).
- Built components: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
- Run results and limitations: [docs/EVALUATION.md](docs/EVALUATION.md).

```mermaid
erDiagram
  APP_USER ||--o{ TRIP : owns
  APP_USER ||--o{ BID : submits
  APP_USER ||--o{ PLOT : saves
  APP_USER ||--o{ VEHICLE : saves
  SUGAR_MILL ||--o{ TRIP : destination
  TRIP ||--o{ BID : receives
  TRIP ||--o{ TRIP_HISTORY : records
  TRIP ||--o| WEIGHBRIDGE_BATCH : received_as
  SUGAR_MILL ||--o{ WEIGHBRIDGE_BATCH : receives
  SUGAR_MILL ||--o{ MILL_PRODUCTION_RECORD : reports
```

### Container deployment

Build and launch with `POSTGRES_PASSWORD` set, then run `docker compose up --build`. Configure `OPENWEATHER_API_KEY`, `OPENROUTESERVICE_API_KEY`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET` in the host environment. PostgreSQL persists in the `postgres-data` volume. For the demo profile, set `SPRING_PROFILES_ACTIVE=demo,postgres` and provide `DEMO_FARMER_PASSWORD`, `DEMO_LOGISTICS_PASSWORD`, and `DEMO_MILL_PASSWORD`; no demo password is committed. The container health check calls public `/api/info`. Hosts such as Render, Railway or Fly can run the container with PostgreSQL connection variables; GitHub Pages can serve only the static prototype.

The screenshot tool is isolated under `tools/screenshots`; instructions and figure captions are in [docs/screenshots/README.md](docs/screenshots/README.md).

### Mode 2: Instant Offline Browser Preview
Double-click **`index.html`** to open and explore the full interactive application directly in any web browser without running any backend process.
