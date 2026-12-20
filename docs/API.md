# API reference (current Spring Boot routes)

All protected calls use the signed-in session cookie. Browser POST/PUT/PATCH/DELETE requests must send the CSRF token from the rendered page. JSON errors use `{ "message": "..." }`.

| Method and path | Access | Purpose / body |
|---|---|---|
| `GET /api/me` | authenticated | Current email, display name, role, profile details, `demoMode`, `millId`. |
| `GET /api/info` | public | Coarse application-up response for container health checks. |
| `GET /api/events` | authenticated | Role and ownership-filtered SSE stream. |
| `GET /api/trips` | Farmer, Logistics, Mill | Role-filtered trips. |
| `POST /api/trips` | Farmer | Create trip from `TripCreateRequest`; identity and mill pricing are server-derived. |
| `GET /api/trips/{id}` | owner, assigned transporter, linked mill | One authorized trip. |
| `GET /api/trips/{id}/bids` | trip farmer or bidding transporter | Farmer sees all bids; transporter sees own bid only. |
| `POST /api/trips/{id}/bids` | Logistics | `{ "proposedFareInr": 10000, "vehicleRegNo": "MH-...", "vehicleType": "Truck", "etaPickupHrs": 2 }`. |
| `POST /api/trips/{id}/award` | trip farmer | `{ "bidId": "..." }`. |
| `POST /api/trips/{id}/harvest-start` | trip farmer | Optional `{ "harvestedAt": "2026-12-06T08:00:00+05:30" }`; empty body means now. |
| `PATCH /api/trips/{id}/status` | accepted transporter | `{ "status": "in_transit" }`. |
| `POST /api/trips/{id}/cancel` | trip farmer | Cancel open or awarded trip. |
| `GET /api/trips/{id}/history` | authorized trip participant | Transition history. |
| `GET /api/mills` | public | Sugar mill master list. |
| `POST /api/me/mill` | Mill | `{ "millId": "MILL-KOP-01" }`. |
| `GET /api/plots`, `GET /api/vehicles` | owning role | Saved farmer plots / transporter vehicles. |
| `GET /api/mill/weighbridge` | linked mill | This mill's batches. |
| `POST /api/mill/weighbridge` | linked mill | Weighbridge and lab values, optional `tripId` and `arrivedAt`; server computes settlement. |
| `GET /api/mill/ledger`, `PUT /api/mill/ledger`, `DELETE /api/mill/ledger/{year}` | linked mill | Mill production ledger. |
| `GET /api/alerts` | authenticated | Weather and harvest-delay alerts visible to this account. |
| `POST /api/alerts/evaluate` | authenticated | Evaluate weather alerts now. |
| `GET /api/season-parameters/current`, `GET /api/pricing-policy/current` | Farmer, Logistics, Mill | Current statutory FRP and illustrative freshness policy. |
| `GET /api/weather?lat=...&lng=...`, `GET /api/route?...` | authenticated | Weather and truck route data with fallback metadata. |
| `GET /api/analytics/historical`, `GET /api/enso`, `GET /api/integration-status` | public | Historical data, cached ENSO and coarse provider status. |
| `GET /api/analytics/insights` | public | Four Pearson correlations calculated from the packaged reference dataset. |
| `GET /api/health/integrations` | Mill | Detailed integration health. |
| `POST /api/demo/reset` | dedicated demo Mill, `demo` profile | Recreate demo workflow rows. Route is unavailable outside the `demo` profile. |
| `GET /api/route-tracker/route`, `GET /api/route-tracker/risk-summary` | authenticated | Linked-list route and summary. Disrupt/reroute/reset operations are Logistics-only. |

## Manual smoke test

1. Start with `SPRING_PROFILES_ACTIVE=demo,postgres` and the three demo password environment variables documented in the README.
2. Sign in at `/login` with the matching demo email and password; use the page's CSRF-protected forms.
3. Select a mill, create/award a trip, mark harvest, move it in transit as the winning transporter, then record the arrival and lab values in the linked mill weighbridge.
4. Read `/api/trips`, `/api/trips/{id}/history`, `/api/alerts`, and `/api/mill/weighbridge` in each role session to confirm scope and transitions.

The exact DTO fields are defined in `controller/TripCreateRequest`, `BidCreateRequest`, and the Java response maps; this document intentionally does not promise unsupported request properties.
