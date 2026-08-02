# Data Dictionary

All records are synthetic but shaped as source-style marketplace reporting tables. `trip_events` is the grain of one rider request; `experiment_daily_metrics` is city × variant aggregation; `data_quality_exceptions` records pre-aggregation validation failures.

| Table | Key fields | Purpose |
|---|---|---|
| `trip_events.csv` | `trip_id`, `city`, `variant`, `trip_outcome` | Request, completion, and cancellation analysis |
| `experiment_daily_metrics.csv` | `city`, `variant` | Experiment lift and guardrail reporting |
| `data_quality_exceptions.csv` | `exception_id`, `trip_id`, `severity` | Traceable data-validation queue |

Gross fare is a synthetic proxy, not revenue. Driver utilization is an indexed, simulated signal and is not a wage or driver-performance measurement.
