# Sugarcane Supply Chain Tracker — MVP blueprint

## Implemented in this pass

- Public Maharashtra landing page with the four supplied historical tables and calculated deviations/categories.
- Farmer, logistics, and mill account registration; BCrypt password hashing; server-side role redirects and portal/API access rules; CSRF-protected forms and session login/logout.
- Role-specific portal entry pages. Existing shipment, route, location, and alert pages remain the demo operations screens.

## Domain model to add for operational workflows

Keep identity separate from supply-chain records. The current `app_users` table is an account/profile MVP; normalize profiles when verification and account administration are introduced.

| Table | Main fields and relationships |
|---|---|
| `farmer_profiles` | `user_id` PK/FK, `farmer_registration_id` unique, `display_name`, `phone`, `village`, `taluka`, `district`, `state`, `created_at` |
| `plots` | `id`, `farmer_id` FK, `name`, `latitude`, `longitude`, `address`, `village`, `taluka`, `district`, `area_hectares`, `created_at` |
| `trip_requests` | `id`, `farmer_id` FK, `plot_id` FK, `mill_id` FK, `quantity_tonnes`, `harvest_date`, `status`, `notes`, `created_at`; index `(status, harvest_date)` |
| `transporter_profiles` | `user_id` PK/FK, `contractor_name`, `vehicle_registration` unique, `vehicle_capacity_tonnes`, `license_reference` |
| `transport_bids` | `id`, `trip_id` FK, `transporter_id` FK, `fare_amount`, `currency`, `valid_until`, `status`, `created_at`; unique `(trip_id, transporter_id)` |
| `mills` | `id`, `operator_id` FK, `name`, `license_number` unique, `address`, `latitude`, `longitude`, `district` |
| `trip_events` | `id`, `trip_id` FK, `actor_id` FK, `event_type`, `latitude`, `longitude`, `notes`, `recorded_at`; append-only movement/audit history |
| `mill_receptions` | `id`, `trip_id` FK unique, `gross_kg`, `tare_kg`, `net_kg`, `trash_deduction_kg`, `pol_percent`, `brix_percent`, `reducing_sugars`, `dextran`, `received_at`, `accepted_by` FK |
| `frp_rates` | `id`, `season`, `state`, `rate_per_tonne`, `effective_from`, `effective_to`, `source_url`, `verified_by`; store effective-dated official rates instead of hard-coding one |
| `farmer_payments` | `id`, `reception_id` FK unique, `frp_rate_id` FK, `base_amount`, `quality_adjustment`, `deductions`, `final_amount`, `calculated_at`, `approved_by` FK |
| `production_years` | `id`, `mill_id` FK, `season` unique per mill, `sugarcane_crushed_tonnes`, `sugar_tonnes`, `ethanol_kilolitres`, `bagasse_tonnes`, `molasses_tonnes`, `updated_at`; enforce non-negative quantities |
| `climate_observations` | `id`, `source`, `period_start`, `period_end`, `region_code`, `metric`, `value`, `unit`, `provisional`, `source_url`; unique `(source, period_start, region_code, metric)` |

Use decimal types for currency, weights, percentages, and coordinates. Keep units in column/API names; do not mix tonnes with quintals or litres with kilolitres. Use foreign keys and unique constraints for identity, bids, and one reception/payment per trip.

## Routing and permissions

| Route | Access | Purpose |
|---|---|---|
| `GET /` | Public | Historical context and project entry |
| `GET /auth`, `POST /register`, `POST /login`, `POST /logout` | Public / authenticated | Role selection, registration, session lifecycle |
| `/portal/farmer/**` | `FARMER` | Plots, trip requests, bids, tracking |
| `/portal/logistics/**` | `LOGISTICS` | Marketplace, bids, accepted trips, dispatch |
| `/portal/mill/**` | `MILL` | Reception, quality, pricing, production ledger |
| `GET/POST /api/trip-requests/**` | Farmer creates; logistics/mill read scoped records | Trip marketplace |
| `POST /api/trip-requests/{id}/bids` | `LOGISTICS` | Submit a quote |
| `POST /api/trip-requests/{id}/accept-bid` | Owning `FARMER` | Select transporter |
| `/api/mill-receptions/**`, `/api/production-years/**` | `MILL` | Gate, lab, pricing, production data |

Enforce ownership in service queries (farmer can only edit their plots/trips; transporter only their bids; mill only its reception and ledger). Do not rely on hiding UI controls for authorization.

## UI/workflow map

- **Farmer:** plot registration → trip request with harvest date/quantity/mill → compare transporter bids → accept one → track trip events.
- **Logistics:** open trip queue → inspect pickup/destination → submit fare and validity → dispatch accepted jobs → record movement events.
- **Mill:** weigh gross/tare → record lab values and trash deduction → calculate net accepted weight and a reviewable price breakdown → approve payment → maintain annual input/output ledger.
- **Mill analytics:** separate series for cane input, sugar, ethanol, bagasse, and molasses, with year on X and explicitly labeled units on Y; inline edits update the graph only after save succeeds.
- **Landing analytics:** keep supplied historical series visibly marked as unverified until source links and methodology are checked. A YTD rainfall total is not directly comparable with a full-year total.

## Integration boundaries

- Maps and road distance/time require a routing provider (for example, Google Maps Platform or an OpenStreetMap-based service), a key/usage policy, and geocoding. Straight-line distance must not be presented as driving distance.
- Current weather and 3–4 day forecasts require a weather provider and location coordinates. Cache provider responses and show the observation/forecast time.
- FRP is season-specific and official. Import a verified rate with source and effective dates, then store the rate used with each calculation. Make any quality premium/deduction rule explicit and mill-configured; do not infer a formula from Pol/Brix alone.
- Production figures and ENSO/rainfall observations need named authoritative sources, units, and provisional/final status before publication.

## Suggested delivery order

1. Persist and validate plots, trip requests, and ownership rules.
2. Add transporter bids and farmer selection with a status transition history.
3. Add mill reception/lab records and a configurable, auditable pricing breakdown.
4. Add the production ledger and charts from saved data.
5. Connect maps/weather after provider and key choices; import verified historical datasets with provenance.
