# Evaluation evidence

## Run record

- Date: 2026-12-07 (Asia/Kolkata)
- Runtime observed in Maven output: Java 21.0.11, Spring Boot 4.1.0, Windows workspace.
- Commit: unavailable; this workspace has no Git metadata.
- Command: `./mvnw test` (Windows equivalent: `./mvnw.cmd test`).
- `./mvnw.cmd -B verify`: 55 tests, 0 failures, 0 errors, 0 skipped; packaged JAR build passed.

## Pricing and correctness

| Case | Expected | Actual result |
|---|---:|---|
| Recovery 10.25% | ₹3,650/MT | Pass (`LegacyFrpCalculatorVectorsTest`) |
| Recovery 11.25% | ₹4,006/MT | Pass (`LegacyFrpCalculatorVectorsTest`) |
| Recovery 10.00% | ₹3,561/MT | Pass (`LegacyFrpCalculatorVectorsTest`) |
| Recovery 9.50% | ₹3,383/MT floor | Pass (`LegacyFrpCalculatorVectorsTest`) |
| Recovery 9.00% | ₹3,383/MT floor | Pass (`LegacyFrpCalculatorVectorsTest`) |
| Freshness at 12 h | +₹50/MT, `FRESH` | Pass (unit test) |
| Grace at 24 h | ₹0/MT, `OK` | Pass (unit test) |
| First penalty hour at 25 h | −₹10/MT, `AT_RISK` | Pass (unit test) |
| Penalty cap at 55 h | −₹300/MT | Pass (unit test) |
| Above 48 h | `STALE` | Pass (unit test) |
| Missing cut timestamp | no freshness adjustment; label `NOT_RECORDED` | Pass (unit test) |
| Poor recovery plus quality penalty | at least ₹3,383/MT floor | Pass (unit test) |

The freshness checks use `PricingPolicyService` defaults of 12 fresh hours, 24 grace hours, 48 stale hours, +₹50/MT fresh bonus, ₹10/MT penalty per hour beyond grace, ₹300/MT cap, and an informational 1.5% loss estimate per 24 hours. No live provider keys were used in tests.

## Performance

The separate `perf` profile ran on 2026-12-06T18:16:42Z. These are localhost smoke measurements against an embedded server and SQLite in-memory on Windows 11 10.0 / amd64, Java 21.0.11, 16 reported processors. Each endpoint received 200 requests after warmup; total HTTP errors: 0. This is a single-machine measurement, not production capacity evidence. Full per-endpoint p50/p95/p99 values are in [PERF_RESULTS.md](PERF_RESULTS.md).

The reference-data insight test reads the packaged JSON without editing it and asserts: rainfall Y vs next-season crushing `r=+0.74 (n=13)`; same-year rainfall vs crushing `r=−0.12 (n=14)`; ONI peak vs rainfall deviation `r=−0.46 (n=12)`; crushed cane vs sugar output `r=+0.97 (n=14)`, each within 0.005.

## Limitations

- Historical climate and production series are static project reference snapshots.
- Freshness coefficients are illustrative and need calibration with mill or VSI measurements.
- OpenWeather, OpenRouteService, and NOAA availability and quotas affect live updates.
- No field trial has been conducted.
