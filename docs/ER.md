# Entity relationship model

```mermaid
erDiagram
  APP_USER ||--o{ TRIP : owns
  APP_USER ||--o{ BID : submits
  APP_USER ||--o{ PLOT : saves
  APP_USER ||--o{ VEHICLE : saves
  SUGAR_MILL ||--o{ TRIP : destination
  SUGAR_MILL ||--o{ APP_USER : linked_operator
  TRIP ||--o{ BID : receives
  TRIP ||--o{ TRIP_HISTORY : records
  TRIP ||--o| WEIGHBRIDGE_BATCH : received_as
  SUGAR_MILL ||--o{ WEIGHBRIDGE_BATCH : receives
  SUGAR_MILL ||--o{ MILL_PRODUCTION_RECORD : reports
  SEASON_PARAMETER {
    long id PK
    string seasonLabel
    date effectiveFrom
    decimal frpPerQuintal
    decimal baseRecoveryPct
  }
  PRICING_POLICY {
    long id PK
    double freshHours
    double graceHours
    double staleHours
    double freshBonusPerMt
    double penaltyPerHourBeyondGrace
  }
  APP_USER { long id PK; string email; string role; string millId FK }
  SUGAR_MILL { string id PK; string name; string district; double lat; double lng }
  TRIP { string tripId PK; string farmerEmail FK; string targetMillId FK; string status; datetime harvestedAt; datetime dispatchedAt; datetime arrivedAt }
  BID { string bidId PK; string tripId FK; string transporterEmail FK; double proposedFareInr; string status }
  TRIP_HISTORY { long id PK; string tripId FK; string action; datetime occurredAt }
  WEIGHBRIDGE_BATCH { string batchId PK; string tripId FK; string millId FK; double deltaTHours; string freshnessClass; double finalRatePerMt }
  MILL_PRODUCTION_RECORD { long id PK; string millEmail FK; int year; double caneCrushedMt; double sugarMt; double ethanolKl }
  PLOT { string id PK; string ownerEmail FK; string address; double lat; double lng }
  VEHICLE { string id PK; string ownerEmail FK; string regNo }
```

Reference and integration cache tables (`Location`, `SugarcaneShipment`, `EnsoSnapshot`) are not workflow relations. `SeasonParameter` and `PricingPolicy` are singleton-like parameter sets seeded only when empty.
