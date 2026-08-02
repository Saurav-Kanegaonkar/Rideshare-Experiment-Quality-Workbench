# Rideshare Experiment Quality Workbench

## Motivation

Marketplace growth reporting is only useful when experiment lift, rider-service outcomes, and data quality can be read together. This workbench demonstrates a compact workflow for validating source records, reporting a ride-completion experiment, and translating city-level patterns into next actions.

## What this project is

A reproducible synthetic-data analysis of 1,800 rider requests across four Bay Area markets. It pairs experiment results with cancellation and quality guardrails so an analyst can avoid optimizing a single headline metric in isolation.

## Why this problem matters

Ridesharing is a two-sided marketplace: growth requires fulfilled rider demand and healthy supply. A superficially positive test can be misleading if cancellations rise or source records are duplicated.

## Data and method

Three source-style CSV tables model trip events, experiment metrics, and validation exceptions. The Node script regenerates all tables, analysis outputs, and evidence charts without external packages. See [data_dictionary.md](data_dictionary.md), [analysis plan](analysis/analysis_plan.md), and [SQL checks](analysis/sql_checks.sql).

## Evidence

![Experiment completion comparison](docs/images/experiment_completion.svg)

The treatment-versus-control view supports the expansion decision only alongside cancellation and utilization guardrails.

![Completion rate by city](docs/images/city_completion.svg)

The city comparison identifies the first supply-coverage diagnostic: the lowest completion market merits a peak-period and driver-availability review.

## What the analysis says

The synthetic treatment improves completion modestly, while city differences remain larger than the experiment effect. High-severity duplicate identifiers must be removed before final KPI aggregation.

## Recommendations

1. Run a randomized follow-up in the lowest-completion city with cancellation and driver-utilization guardrails.
2. Block duplicate trip IDs upstream and publish an exception-count freshness check with every report.
3. Break out peak-period requests before changing marketplace incentives; availability pressure can otherwise masquerade as product lift.

## Repository structure

`data/` source-style tables · `analysis/` SQL checks, plan, findings, generated outputs · `scripts/` reproducible generator · `docs/images/` rendered evidence.

## How to run or inspect

Requires Node 18+. Run `npm run analyze`. Inspect `analysis/outputs/kpi_summary.csv` and the two rendered charts after the command completes.

## Caveats and limitations

The data is intentionally synthetic and illustrative. It does not identify causal effects, describe production operations, disclose Sidecar data, or estimate actual marketplace economics.
