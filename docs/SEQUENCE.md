# Closed-loop workflow

```mermaid
sequenceDiagram
  actor Farmer
  participant UI as Thymeleaf Farmer Portal
  participant API as Spring REST API
  participant DB as PostgreSQL/JPA
  actor Transporter
  actor Mill
  Farmer->>UI: Create harvest and transport request
  UI->>API: POST /api/trips
  API->>DB: Save trip and plot
  Transporter->>API: POST /api/trips/{id}/bids
  API->>DB: Save bid and vehicle
  Farmer->>API: POST /api/trips/{id}/award
  API->>DB: Award bid, record history
  Farmer->>API: POST /api/trips/{id}/harvest-start
  API->>DB: Save harvestedAt
  Transporter->>API: PATCH /api/trips/{id}/status
  API->>DB: Set dispatchedAt, in_transit
  Mill->>API: POST /api/mill/weighbridge
  API->>DB: Compute Δt and settlement, mark delivered then settled
  API-->>Farmer: GET /api/trips + SSE /api/events
  API-->>Transporter: GET /api/trips + SSE /api/events
  API-->>Mill: GET /api/mill/weighbridge + SSE /api/events
```
