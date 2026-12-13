# Performance smoke results

Run: 2026-12-06T18:16:42.845674700Z

Environment: localhost, embedded server, SQLite in-memory database, single machine (Windows 11 10.0 / amd64, Java 21.0.11, 16 reported processors). This is a smoke measurement, not a production capacity claim.

Total HTTP errors: 0

| Endpoint | p50 ms | p95 ms | p99 ms | HTTP status |
|---|---:|---:|---:|---|
| `/api/me` | 4.94 | 6.45 | 8.65 | measured |
| `/api/trips` | 7.18 | 9.72 | 11.20 | measured |
| `/api/alerts` | 3.08 | 4.14 | 5.94 | measured |
| `/api/plots` | 1.94 | 2.79 | 3.44 | measured |
| `/api/season-parameters/current` | 2.16 | 3.08 | 3.96 | measured |
| `/api/pricing-policy/current` | 1.62 | 2.39 | 2.97 | measured |
| `/api/enso` | 2.49 | 3.71 | 7.60 | measured |
| `/api/analytics/historical` | 6.10 | 8.87 | 10.81 | measured |
